import { randomUUID } from 'node:crypto';
import {
  sanitizeCharacter,
  type CharacterConfig,
} from '../shared/characterData.js';
import {
  DEFAULT_ROOM_SETTINGS,
  PLAYER_AVATARS,
  PLAYER_COLORS,
  TRAVEL_TILE_STT,
} from '../shared/constants.js';
import { TILE_BY_STT } from '../shared/boardData.js';
import { MAX_HELD_CARDS } from '../shared/cardsData.js';
import type {
  ActionPrompt,
  ActionResponsePayload,
  CreateRoomPayload,
  JoinRoomPayload,
  MatchHistoryRecord,
  PlayerState,
  ReconnectRoomPayload,
  RoomSettings,
  RoomState,
} from '../shared/types.js';
import type {
  IDualStorage,
  PersistedRoomRecord,
  PlayerMatchDelta,
} from './db/types.js';
import {
  advanceTurn,
  createInitialGameState,
  createRoomDecks,
  handleEndTurn,
  handleRollDice,
  handleSubmitAction,
  handleUseHeldCard,
  pushLog,
  type RoomDecks,
} from './gameEngine.js';

interface InternalRoom {
  state: RoomState;
  decks: RoomDecks;
  botActionTimer?: NodeJS.Timeout;
  tokenToPlayerId: Map<string, string>;
  socketToPlayerId: Map<string, string>;
  matchRecorded: boolean;
  cleanupTimer?: NodeJS.Timeout;
}

interface SocketSession {
  roomCode: string;
  playerId: string;
}

type BotMove =
  | { payload: ActionResponsePayload }
  | { heldCardIndex: number };

const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const BOT_THINK_MIN_MS = 650;
const BOT_THINK_MAX_MS = 1100;

function chooseRandom<T>(items: T[]): T | undefined {
  if (items.length === 0) return undefined;
  return items[Math.floor(Math.random() * items.length)];
}

function normalizePlayerKey(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'player';
}

export class RoomManager {
  private rooms = new Map<string, InternalRoom>();
  private socketSessions = new Map<string, SocketSession>();
  private onRoomBroadcast: (roomCode: string, state: RoomState) => void;
  private storage?: IDualStorage;

  constructor(
    onRoomBroadcast: (roomCode: string, state: RoomState) => void,
    storage?: IDualStorage,
  ) {
    this.onRoomBroadcast = onRoomBroadcast;
    this.storage = storage;

  }

  private toPersistedRecord(internal: InternalRoom): PersistedRoomRecord {
    return {
      code: internal.state.code,
      status: internal.state.status,
      state: structuredClone(internal.state),
      decks: structuredClone(internal.decks),
      tokenMap: Object.fromEntries(internal.tokenToPlayerId.entries()),
      updatedAt: Date.now(),
    };
  }

  private persistRoom(code: string, internal?: InternalRoom): void {
    if (!this.storage) return;
    const target = internal ?? this.rooms.get(code.toUpperCase());
    if (!target) return;
    const snapshot = this.toPersistedRecord(target);
    this.storage.saveRoom(snapshot).catch((err) => {
      console.warn(`[RoomManager] Lỗi lưu phòng ${code}:`, err);
    });
  }

  private persistDeleteRoom(code: string): void {
    if (!this.storage) return;
    this.storage.deleteRoom(code.toUpperCase()).catch((err) => {
      console.warn(`[RoomManager] Lỗi xóa phòng ${code}:`, err);
    });
  }

  private persistMatchIfFinished(internal: InternalRoom): void {
    if (!this.storage) return;
    const { state } = internal;
    const game = state.game;
    const win = game?.winner;
    if (
      state.status !== 'finished' ||
      !game ||
      !win ||
      internal.matchRecorded
    ) {
      return;
    }

    internal.matchRecorded = true;
    const finishedAt = Date.now();
    const durationSeconds = Math.max(
      1,
      Math.round((finishedAt - game.startedAt) / 1000),
    );

    const matchRecord: MatchHistoryRecord = {
      id: `${state.code}-${finishedAt}-${randomUUID().slice(0, 6)}`,
      roomCode: state.code,
      winnerId: win.winnerId,
      winnerName: win.winnerName,
      winCondition: win.condition,
      winTitle: win.title,
      winSummary: win.summary,
      totalTurns: game.turnNumber,
      durationSeconds,
      builtLandmarksCount: game.builtLandmarks.length,
      rankings: win.rankings,
      finishedAt,
    };

    const playerById = new Map(state.players.map((p) => [p.id, p]));
    const deltas: PlayerMatchDelta[] = win.rankings
      .filter((r) => !playerById.get(r.playerId)?.isBot)
      .map((r) => {
        const p = playerById.get(r.playerId);
        return {
          playerKey: p?.accountUsername || normalizePlayerKey(r.name),
          displayName: r.name,
          avatar: p?.avatar ?? PLAYER_AVATARS[0],
          character: p?.character ? sanitizeCharacter(p.character) : undefined,
          won: r.playerId === win.winnerId,
          landmarksBuilt: r.landmarksCount,
          netWorth: r.netWorth,
          playedAt: finishedAt,
        };
      });

    this.storage.saveMatchHistory(matchRecord, deltas).catch((err) => {
      console.warn(`[RoomManager] Lỗi lưu lịch sử trận ${state.code}:`, err);
    });
  }

  /**
   * If room isn't in RAM (e.g. server rebooted), restores it by querying
   * Supabase first -> falling back to MongoDB via DualStorage.
   */
  public async ensureRoomLoaded(code: string): Promise<InternalRoom | null> {
    const upper = code.trim().toUpperCase();
    const existing = this.rooms.get(upper);
    if (existing) return existing;
    if (!this.storage) return null;

    const loaded = await this.storage.loadRoom(upper);
    if (!loaded.data) return null;

    // Re-check in case another request hydrated it concurrently
    const raceExisting = this.rooms.get(upper);
    if (raceExisting) return raceExisting;

    const rec = loaded.data;
    for (const p of rec.state.players) {
      p.connected = Boolean(p.isBot);
      p.character = sanitizeCharacter(p.character);
      p.heldCards = Array.isArray(p.heldCards) ? p.heldCards : [];
    }
    if (rec.state.game) {
      rec.state.game.moveSeq = rec.state.game.moveSeq ?? 0;
      rec.state.game.lastMovedPlayerId =
        rec.state.game.lastMovedPlayerId ?? null;
      rec.state.game.lastMoveFrom = rec.state.game.lastMoveFrom ?? null;
      rec.state.game.lastStartBonus = rec.state.game.lastStartBonus ?? null;
      rec.state.game.hasRolledThisTurn =
        rec.state.game.hasRolledThisTurn ??
        Boolean(
          rec.state.game.activePrompt &&
            rec.state.game.activePrompt.type !== 'deserted_escape',
        );
      if (
        rec.state.status === 'playing' &&
        rec.state.game.phase === 'waiting_end_turn' &&
        !rec.state.game.activePrompt
      ) {
        advanceTurn(rec.state);
      }
    }

    const hydrated: InternalRoom = {
      state: rec.state,
      decks: rec.decks ?? createRoomDecks(),
      tokenToPlayerId: new Map(Object.entries(rec.tokenMap ?? {})),
      socketToPlayerId: new Map(),
      matchRecorded: rec.status === 'finished',
    };

    pushLog(
      hydrated.state,
      'system',
      `♻️ Đã khôi phục phòng ${upper} từ ${
        loaded.source === 'supabase' ? 'Supabase' : 'MongoDB (dự phòng)'
      }.`,
    );

    this.rooms.set(upper, hydrated);
    return hydrated;
  }

  public getInMemoryRooms(): RoomState[] {
    return Array.from(this.rooms.values()).map((r) => r.state);
  }

  private generateRoomCode(): string {
    for (let attempt = 0; attempt < 40; attempt++) {
      let code = '';
      for (let i = 0; i < 6; i++) {
        code +=
          ROOM_CODE_ALPHABET[
            Math.floor(Math.random() * ROOM_CODE_ALPHABET.length)
          ];
      }
      if (!this.rooms.has(code)) return code;
    }
    return randomUUID().slice(0, 6).toUpperCase();
  }

  private pickAvailableColor(players: PlayerState[]): string {
    const used = new Set(players.map((p) => p.color));
    return (
      PLAYER_COLORS.find((c) => !used.has(c)) ??
      PLAYER_COLORS[players.length % PLAYER_COLORS.length]
    );
  }

  private sanitizeName(raw: string): string {
    const trimmed = raw.trim().slice(0, 18);
    return trimmed || 'Người chơi';
  }

  private sanitizeAvatar(raw: string): string {
    return PLAYER_AVATARS.includes(raw) ? raw : PLAYER_AVATARS[0];
  }

  public getRoomState(roomCode: string): RoomState | null {
    return this.rooms.get(roomCode.toUpperCase())?.state ?? null;
  }

  public getSession(socketId: string): SocketSession | undefined {
    return this.socketSessions.get(socketId);
  }

  public createRoom(
    socketId: string,
    payload: CreateRoomPayload,
  ): { room: RoomState; playerId: string } {
    this.leaveRoom(socketId);

    const code = this.generateRoomCode();
    const playerId = randomUUID();
    const player: PlayerState = {
      id: playerId,
      name: this.sanitizeName(payload.playerName),
      avatar: this.sanitizeAvatar(payload.avatar),
      character: sanitizeCharacter(payload.character),
      accountUsername: payload.accountUsername?.trim().toLowerCase() || undefined,
      color: PLAYER_COLORS[0],
      connected: true,
      isHost: true,
      ready: true,
      position: 0,
      cash: DEFAULT_ROOM_SETTINGS.startingCash,
      bankrupt: false,
      maroonedTurns: 0,
      escapeCards: 0,
      buildDiscountVouchers: 0,
      heldCards: [],
      consecutiveDoubles: 0,
    };

    const state: RoomState = {
      code,
      status: 'lobby',
      hostId: playerId,
      settings: { ...DEFAULT_ROOM_SETTINGS },
      players: [player],
      game: null,
      logs: [],
      createdAt: Date.now(),
    };

    pushLog(state, 'system', `🎉 Phòng ${code} đã được tạo bởi ${player.name}.`);

    if (payload.vsComputer) {
      const bot: PlayerState = {
        id: randomUUID(),
        name: 'Máy Alann',
        avatar: PLAYER_AVATARS[3],
        character: sanitizeCharacter(),
        isBot: true,
        color: PLAYER_COLORS[1],
        connected: true,
        isHost: false,
        ready: true,
        position: 0,
        cash: state.settings.startingCash,
        bankrupt: false,
        maroonedTurns: 0,
        escapeCards: 0,
        buildDiscountVouchers: 0,
        heldCards: [],
        consecutiveDoubles: 0,
      };
      state.players.push(bot);
      state.status = 'playing';
      const game = createInitialGameState(state);
      game.currentPlayerIndex = Math.random() < 0.5 ? 0 : 1;
      state.game = game;
      pushLog(
        state,
        'system',
        `🎲 ${player.name} đấu với ${bot.name}. Bốc thăm lượt đầu: ${state.players[game.currentPlayerIndex].name}. Kết quả tùy từng ván!`,
      );
    }

    const internal: InternalRoom = {
      state,
      decks: createRoomDecks(),
      tokenToPlayerId: new Map([[payload.playerToken, playerId]]),
      socketToPlayerId: new Map([[socketId, playerId]]),
      matchRecorded: false,
    };

    this.rooms.set(code, internal);
    this.socketSessions.set(socketId, { roomCode: code, playerId });
    this.persistRoom(code, internal);
    this.scheduleBotTurn(code, internal);

    return { room: state, playerId };
  }

  public async joinRoom(
    socketId: string,
    payload: JoinRoomPayload,
  ): Promise<{ room?: RoomState; playerId?: string; error?: string }> {
    const code = payload.roomCode.trim().toUpperCase();
    const internal = await this.ensureRoomLoaded(code);
    if (!internal) {
      return {
        error: `Không tìm thấy phòng "${code}". Vui lòng kiểm tra lại mã phòng.`,
      };
    }

    if (internal.cleanupTimer) {
      clearTimeout(internal.cleanupTimer);
      internal.cleanupTimer = undefined;
    }

    // Reconnect if same playerToken already exists in this room
    const existingPlayerId = internal.tokenToPlayerId.get(payload.playerToken);
    if (existingPlayerId) {
      const existingPlayer = internal.state.players.find(
        (p) => p.id === existingPlayerId,
      );
      if (existingPlayer) {
        this.bindSocketToPlayer(socketId, code, internal, existingPlayer);
        pushLog(
          internal.state,
          'system',
          `🔌 ${existingPlayer.name} đã kết nối lại phòng.`,
          existingPlayer,
        );
        this.persistRoom(code, internal);
        this.scheduleBotTurn(code, internal);
        return { room: internal.state, playerId: existingPlayer.id };
      }
    }

    if (internal.state.status !== 'lobby') {
      return {
        error: 'Phòng này đang chơi hoặc đã kết thúc, không thể tham gia mới.',
      };
    }

    if (internal.state.players.length >= internal.state.settings.maxPlayers) {
      return {
        error: `Phòng đã đủ ${internal.state.settings.maxPlayers} người chơi.`,
      };
    }

    this.leaveRoom(socketId);

    const playerId = randomUUID();
    const player: PlayerState = {
      id: playerId,
      name: this.sanitizeName(payload.playerName),
      avatar: this.sanitizeAvatar(payload.avatar),
      character: sanitizeCharacter(payload.character),
      accountUsername: payload.accountUsername?.trim().toLowerCase() || undefined,
      color: this.pickAvailableColor(internal.state.players),
      connected: true,
      isHost: false,
      ready: false,
      position: 0,
      cash: internal.state.settings.startingCash,
      bankrupt: false,
      maroonedTurns: 0,
      escapeCards: 0,
      buildDiscountVouchers: 0,
      heldCards: [],
      consecutiveDoubles: 0,
    };

    internal.state.players.push(player);
    internal.tokenToPlayerId.set(payload.playerToken, playerId);
    internal.socketToPlayerId.set(socketId, playerId);
    this.socketSessions.set(socketId, { roomCode: code, playerId });

    pushLog(internal.state, 'system', `👋 ${player.name} đã vào phòng.`, player);
    this.persistRoom(code, internal);
    return { room: internal.state, playerId };
  }

  public async reconnectRoom(
    socketId: string,
    payload: ReconnectRoomPayload,
  ): Promise<{ room?: RoomState; playerId?: string; error?: string }> {
    const code = payload.roomCode.trim().toUpperCase();
    const internal = await this.ensureRoomLoaded(code);
    if (!internal) return { error: 'Phòng không còn tồn tại.' };

    const existingPlayerId = internal.tokenToPlayerId.get(payload.playerToken);
    if (!existingPlayerId) {
      return { error: 'Phiên người chơi không tồn tại trong phòng.' };
    }

    const player = internal.state.players.find((p) => p.id === existingPlayerId);
    if (!player) return { error: 'Người chơi đã rời phòng.' };

    if (internal.cleanupTimer) {
      clearTimeout(internal.cleanupTimer);
      internal.cleanupTimer = undefined;
    }

    this.bindSocketToPlayer(socketId, code, internal, player);
    this.persistRoom(code, internal);
    this.scheduleBotTurn(code, internal);
    return { room: internal.state, playerId: player.id };
  }

  private bindSocketToPlayer(
    socketId: string,
    code: string,
    internal: InternalRoom,
    player: PlayerState,
  ): void {
    for (const [sid, pid] of internal.socketToPlayerId.entries()) {
      if (pid === player.id && sid !== socketId) {
        internal.socketToPlayerId.delete(sid);
        this.socketSessions.delete(sid);
      }
    }
    player.connected = true;
    internal.socketToPlayerId.set(socketId, player.id);
    this.socketSessions.set(socketId, { roomCode: code, playerId: player.id });
  }

  public handleDisconnect(socketId: string): string | null {
    const session = this.socketSessions.get(socketId);
    if (!session) return null;

    const internal = this.rooms.get(session.roomCode);
    this.socketSessions.delete(socketId);
    if (!internal) return null;

    internal.socketToPlayerId.delete(socketId);
    const player = internal.state.players.find((p) => p.id === session.playerId);
    if (player) {
      player.connected = false;
      pushLog(
        internal.state,
        'system',
        `📡 ${player.name} tạm mất kết nối (có thể tải lại trang để vào lại).`,
        player,
      );
    }

    this.persistRoom(session.roomCode, internal);
    this.scheduleCleanupIfEmpty(session.roomCode, internal);
    return session.roomCode;
  }

  public leaveRoom(socketId: string): string | null {
    const session = this.socketSessions.get(socketId);
    if (!session) return null;

    const internal = this.rooms.get(session.roomCode);
    this.socketSessions.delete(socketId);
    if (!internal) return null;

    internal.socketToPlayerId.delete(socketId);
    const playerIdx = internal.state.players.findIndex(
      (p) => p.id === session.playerId,
    );
    if (playerIdx === -1) return null;

    const player = internal.state.players[playerIdx];

    if (internal.state.status === 'lobby') {
      internal.state.players.splice(playerIdx, 1);
      for (const [token, pid] of internal.tokenToPlayerId.entries()) {
        if (pid === player.id) internal.tokenToPlayerId.delete(token);
      }
      pushLog(internal.state, 'system', `🚪 ${player.name} đã rời phòng.`);

      if (
        internal.state.players.length === 0 ||
        !internal.state.players.some((p) => !p.isBot)
      ) {
        this.rooms.delete(session.roomCode);
        this.persistDeleteRoom(session.roomCode);
        return null;
      }

      if (internal.state.hostId === player.id) {
        const nextHost = internal.state.players[0];
        nextHost.isHost = true;
        nextHost.ready = true;
        internal.state.hostId = nextHost.id;
        pushLog(
          internal.state,
          'system',
          `👑 ${nextHost.name} trở thành chủ phòng mới.`,
          nextHost,
        );
      }
      this.persistRoom(session.roomCode, internal);
    } else {
      player.connected = false;
      pushLog(internal.state, 'system', `🚪 ${player.name} rời màn hình trận đấu.`);
      this.persistRoom(session.roomCode, internal);
      this.scheduleCleanupIfEmpty(session.roomCode, internal);
    }

    return session.roomCode;
  }

  private scheduleCleanupIfEmpty(code: string, internal: InternalRoom): void {
    const anyConnected = internal.state.players.some((p) => p.connected);
    if (!anyConnected && !internal.cleanupTimer) {
      // Keep room in RAM for 10 min; even after RAM eviction it remains recoverable from Supabase/MongoDB!
      internal.cleanupTimer = setTimeout(() => {
        const current = this.rooms.get(code);
        if (current && !current.state.players.some((p) => p.connected)) {
          this.rooms.delete(code);
        }
      }, 10 * 60 * 1000);
    }
  }

  private scheduleBotTurn(
    roomCode: string,
    internal: InternalRoom,
    requestedDelayMs?: number,
  ): void {
    const { state } = internal;
    const game = state.game;
    const current = game ? state.players[game.currentPlayerIndex] : null;
    if (
      state.status !== 'playing' ||
      !game ||
      !current?.isBot ||
      !state.players.some((player) => !player.isBot && player.connected) ||
      internal.botActionTimer
    ) {
      return;
    }

    const delay =
      requestedDelayMs ??
      BOT_THINK_MIN_MS +
        Math.floor(Math.random() * (BOT_THINK_MAX_MS - BOT_THINK_MIN_MS + 1));
    internal.botActionTimer = setTimeout(() => {
      internal.botActionTimer = undefined;
      this.runBotStep(roomCode, internal);
    }, delay);
  }

  private runBotStep(roomCode: string, internal: InternalRoom): void {
    if (this.rooms.get(roomCode) !== internal) return;
    const { state } = internal;
    const game = state.game;
    if (
      state.status !== 'playing' ||
      !game ||
      !state.players.some((player) => !player.isBot && player.connected)
    ) {
      return;
    }

    const bot = state.players[game.currentPlayerIndex];
    if (!bot?.isBot || bot.bankrupt) return;
    if (game.activePrompt && game.activePrompt.playerId !== bot.id) return;

    const previousRollCount = game.dice.rollCount;
    const previousMoveSeq = game.moveSeq;
    let error: string | null = null;
    if (game.activePrompt) {
      const move = this.chooseBotPromptMove(state, bot, game.activePrompt);
      if (move && 'heldCardIndex' in move) {
        error = handleUseHeldCard(
          state,
          bot.id,
          move.heldCardIndex,
          internal.decks,
        );
      } else if (move) {
        error = handleSubmitAction(
          state,
          bot.id,
          move.payload,
          internal.decks,
        );
      } else {
        error = 'Máy không tìm được hành động cho lượt này.';
      }
    } else if (game.phase === 'waiting_roll') {
      error = handleRollDice(state, bot.id, internal.decks);
    } else if (game.phase === 'waiting_end_turn') {
      error = handleEndTurn(state, bot.id);
    } else {
      error = 'Lượt máy đang ở trạng thái không hợp lệ.';
    }

    if (error) {
      console.warn(`[RoomManager] Lượt của máy ${bot.name} gặp lỗi: ${error}`);
      const prompt = game.activePrompt;
      if (prompt?.playerId === bot.id) {
        const fallback = this.getBotFallbackPayload(state, bot, prompt);
        if (fallback) {
          error = handleSubmitAction(state, bot.id, fallback, internal.decks);
        }
      } else if (game.phase === 'waiting_end_turn') {
        error = handleEndTurn(state, bot.id);
      } else if (game.phase === 'waiting_roll') {
        error = handleRollDice(state, bot.id, internal.decks);
      }

      if (error) {
        console.warn(`[RoomManager] Bỏ qua lượt lỗi của máy: ${error}`);
        advanceTurn(state);
      }
    }

    this.persistRoom(roomCode, internal);
    this.persistMatchIfFinished(internal);
    this.onRoomBroadcast(roomCode, state);
    this.scheduleBotTurn(
      roomCode,
      internal,
      this.getBotDelayAfterAction(game, previousRollCount, previousMoveSeq),
    );
  }

  private getBotDelayAfterAction(
    game: NonNullable<RoomState['game']>,
    previousRollCount: number,
    previousMoveSeq: number,
  ): number {
    const pathLength = game.lastMovePath.length;
    const stepMs =
      pathLength <= 10
        ? 230
        : pathLength <= 16
          ? 175
          : pathLength <= 24
            ? 130
            : 95;
    const movementDuration = pathLength * stepMs + 280 + 180;

    if (game.dice.rollCount > previousRollCount) {
      return 5000 + movementDuration;
    }
    if (game.moveSeq > previousMoveSeq) {
      return movementDuration;
    }
    return (
      BOT_THINK_MIN_MS +
      Math.floor(Math.random() * (BOT_THINK_MAX_MS - BOT_THINK_MIN_MS + 1))
    );
  }

  private shouldBotBuy(cash: number, price: number): boolean {
    if (cash < price) return false;
    const remainingCash = cash - price;
    const chance =
      remainingCash >= 1500
        ? 0.88
        : remainingCash >= 800
          ? 0.7
          : remainingCash >= 350
            ? 0.5
            : 0.28;
    return Math.random() < chance;
  }

  private chooseBotPromptMove(
    room: RoomState,
    bot: PlayerState,
    prompt: ActionPrompt,
  ): BotMove | null {
    const game = room.game;
    if (!game) return null;

    switch (prompt.type) {
      case 'buy_island':
        return {
          payload: {
            kind: 'buy_island',
            accept: this.shouldBotBuy(bot.cash, prompt.price),
          },
        };
      case 'takeover_island':
        return {
          payload: {
            kind: 'takeover_island',
            accept:
              bot.cash >= prompt.takeoverCost &&
              Math.random() < (bot.cash - prompt.takeoverCost > 900 ? 0.48 : 0.24),
          },
        };
      case 'buy_city': {
        const targetLevel =
          prompt.canBuyLevel3 && Math.random() < 0.28 ? 3 : 1;
        const totalCost =
          prompt.price +
          (targetLevel - 1) * (TILE_BY_STT[prompt.tileStt]?.houseCost ?? 120);
        return {
          payload: {
            kind: 'buy_city',
            accept: this.shouldBotBuy(bot.cash, totalCost),
            targetLevel,
          },
        };
      }
      case 'takeover_city':
        return {
          payload: {
            kind: 'takeover_city',
            accept:
              bot.cash >= prompt.takeoverCost &&
              Math.random() < (bot.cash - prompt.takeoverCost > 900 ? 0.4 : 0.2),
          },
        };
      case 'upgrade_city': {
        const targetLevel =
          prompt.canUpgradeToLevel3 && Math.random() < 0.32
            ? 3
            : prompt.currentLevel + 1;
        const useVoucher =
          bot.buildDiscountVouchers > 0 &&
          (bot.cash < prompt.upgradeCost + 500 || Math.random() < 0.45);
        const baseCost =
          prompt.upgradeCost * (targetLevel - prompt.currentLevel);
        const cost = useVoucher
          ? Math.round(baseCost * 0.5)
          : baseCost;
        return {
          payload: {
            kind: 'upgrade_city',
            accept:
              bot.cash >= cost &&
              Math.random() < (bot.cash - cost > 900 ? 0.52 : 0.28),
            useVoucher,
            targetLevel,
          },
        };
      }
      case 'festival_select': {
        const builds = prompt.buildableCityStts
          .map((tileStt) => {
            const tile = TILE_BY_STT[tileStt];
            const baseCost = tile?.houseCost ?? 120;
            const useVoucher =
              bot.buildDiscountVouchers > 0 &&
              (bot.cash < baseCost + 400 || Math.random() < 0.5);
            const cost = useVoucher ? Math.round(baseCost * 0.5) : baseCost;
            return { tileStt, useVoucher, cost };
          })
          .filter((build) => bot.cash >= build.cost);
        const build =
          builds.length > 0 &&
          (prompt.eligibleTileStts.length === 0 || Math.random() < 0.32)
            ? chooseRandom(builds)
            : undefined;
        if (build) {
          return {
            payload: {
              kind: 'festival_select',
              mode: 'build_landmark',
              targetStt: build.tileStt,
              useVoucher: build.useVoucher,
            },
          };
        }
        const festivalTarget = chooseRandom(prompt.eligibleTileStts);
        if (festivalTarget) {
          return {
            payload: {
              kind: 'festival_select',
              mode: 'festival',
              targetStt: festivalTarget,
            },
          };
        }
        const fallbackBuild = chooseRandom(builds);
        return fallbackBuild
          ? {
              payload: {
                kind: 'festival_select',
                mode: 'build_landmark',
                targetStt: fallbackBuild.tileStt,
                useVoucher: fallbackBuild.useVoucher,
              },
            }
          : { payload: { kind: 'festival_select', skip: true } };
      }
      case 'travel_select': {
        const destinations = Array.from({ length: 40 }, (_, index) => index + 1)
          .filter((tileStt) => tileStt !== TRAVEL_TILE_STT);
        return {
          payload: {
            kind: 'travel_select',
            targetStt: chooseRandom(destinations),
          },
        };
      }
      case 'card_reveal':
        return {
          payload: {
            kind: 'card_ack',
            keep:
              bot.heldCards.length < MAX_HELD_CARDS && Math.random() < 0.24,
          },
        };
      case 'deserted_escape': {
        const method =
          bot.escapeCards > 0 && Math.random() < 0.72
            ? 'use_card'
            : bot.cash >= prompt.bailCost && Math.random() < 0.4
              ? 'pay_bail'
              : 'roll';
        return { payload: { kind: 'deserted_escape', method } };
      }
      case 'jail_card_offer':
        return {
          payload: {
            kind: 'jail_card_offer',
            useCard: bot.escapeCards > 0 && Math.random() < 0.55,
          },
        };
      case 'liquidation': {
        const cashCardIndex = bot.heldCards.findIndex(
          (card) =>
            (card.effect === 'money_delta' && (card.amount ?? 0) > 0) ||
            card.effect === 'collect_all',
        );
        if (cashCardIndex >= 0 && Math.random() < 0.75) {
          return { heldCardIndex: cashCardIndex };
        }
        const ownedAssets = Object.entries(game.properties)
          .filter(([, property]) => property.ownerId === bot.id)
          .map(([tileStt]) => Number(tileStt));
        const tileStt = chooseRandom(ownedAssets);
        return tileStt
          ? { payload: { kind: 'sell_asset', tileStt } }
          : { payload: { kind: 'declare_bankruptcy' } };
      }
      default:
        return null;
    }
  }

  private getBotFallbackPayload(
    room: RoomState,
    bot: PlayerState,
    prompt: ActionPrompt,
  ): ActionResponsePayload | null {
    switch (prompt.type) {
      case 'buy_island':
        return { kind: 'buy_island', accept: false };
      case 'takeover_island':
        return { kind: 'takeover_island', accept: false };
      case 'buy_city':
        return { kind: 'buy_city', accept: false };
      case 'takeover_city':
        return { kind: 'takeover_city', accept: false };
      case 'upgrade_city':
        return { kind: 'upgrade_city', accept: false };
      case 'festival_select':
        return { kind: 'festival_select', skip: true };
      case 'travel_select':
        return { kind: 'travel_select', skip: true };
      case 'card_reveal':
        return { kind: 'card_ack', keep: false };
      case 'deserted_escape':
        return { kind: 'deserted_escape', method: 'roll' };
      case 'jail_card_offer':
        return { kind: 'jail_card_offer', useCard: false };
      case 'liquidation': {
        const tileStt = Number(
          Object.entries(room.game?.properties ?? {}).find(
            ([, property]) => property.ownerId === bot.id,
          )?.[0],
        );
        return tileStt
          ? { kind: 'sell_asset', tileStt }
          : { kind: 'declare_bankruptcy' };
      }
      default:
        return null;
    }
  }

  public toggleReady(socketId: string): { roomCode?: string; error?: string } {
    const ctx = this.resolveContext(socketId);
    if (!ctx) return { error: 'Bạn chưa ở trong phòng.' };
    if (ctx.internal.state.status !== 'lobby') {
      return { error: 'Trận đấu đã bắt đầu.' };
    }
    if (ctx.player.isHost) {
      ctx.player.ready = true;
      return { roomCode: ctx.roomCode };
    }
    ctx.player.ready = !ctx.player.ready;
    this.persistRoom(ctx.roomCode, ctx.internal);
    return { roomCode: ctx.roomCode };
  }

  public updateSettings(
    socketId: string,
    patch: Partial<RoomSettings>,
  ): { roomCode?: string; error?: string } {
    const ctx = this.resolveContext(socketId);
    if (!ctx) return { error: 'Bạn chưa ở trong phòng.' };
    if (!ctx.player.isHost) {
      return { error: 'Chỉ chủ phòng mới được chỉnh cài đặt.' };
    }
    if (ctx.internal.state.status !== 'lobby') {
      return { error: 'Không thể đổi cài đặt khi đang chơi.' };
    }

    const s = ctx.internal.state.settings;
    if (typeof patch.maxPlayers === 'number') {
      s.maxPlayers = Math.max(
        Math.max(2, ctx.internal.state.players.length),
        Math.min(6, Math.round(patch.maxPlayers)),
      );
    }
    if (typeof patch.startingCash === 'number') {
      s.startingCash = Math.max(
        1000,
        Math.min(10000, Math.round(patch.startingCash)),
      );
    }
    if (typeof patch.passGoBonus === 'number') {
      s.passGoBonus = Math.max(100, Math.min(1000, Math.round(patch.passGoBonus)));
    }
    this.persistRoom(ctx.roomCode, ctx.internal);
    return { roomCode: ctx.roomCode };
  }

  public updateProfile(
    socketId: string,
    payload: {
      name?: string;
      avatar?: string;
      color?: string;
      character?: CharacterConfig;
    },
  ): { roomCode?: string; error?: string } {
    const ctx = this.resolveContext(socketId);
    if (!ctx) return { error: 'Bạn chưa ở trong phòng.' };
    if (ctx.internal.state.status !== 'lobby') {
      return { error: 'Chỉ có thể đổi thông tin trong phòng chờ.' };
    }
    if (payload.name) ctx.player.name = this.sanitizeName(payload.name);
    if (payload.avatar) ctx.player.avatar = this.sanitizeAvatar(payload.avatar);
    if (payload.character) {
      ctx.player.character = sanitizeCharacter(payload.character);
    }
    if (payload.color && PLAYER_COLORS.includes(payload.color)) {
      const taken = ctx.internal.state.players.some(
        (p) => p.id !== ctx.player.id && p.color === payload.color,
      );
      if (!taken) ctx.player.color = payload.color;
    }
    this.persistRoom(ctx.roomCode, ctx.internal);
    return { roomCode: ctx.roomCode };
  }

  public kickPlayer(
    socketId: string,
    targetPlayerId: string,
  ): { roomCode?: string; kickedSocketIds?: string[]; error?: string } {
    const ctx = this.resolveContext(socketId);
    if (!ctx) return { error: 'Bạn chưa ở trong phòng.' };
    if (!ctx.player.isHost) return { error: 'Chỉ chủ phòng mới có quyền mời ra.' };
    if (ctx.internal.state.status !== 'lobby') {
      return { error: 'Trận đấu đã bắt đầu.' };
    }
    if (targetPlayerId === ctx.player.id) {
      return { error: 'Không thể tự kích bản thân.' };
    }

    const idx = ctx.internal.state.players.findIndex(
      (p) => p.id === targetPlayerId,
    );
    if (idx === -1) return { error: 'Không tìm thấy người chơi.' };
    if (ctx.internal.state.players[idx].isBot) {
      return { error: 'Không thể mời đối thủ máy ra khỏi phòng.' };
    }

    const [removed] = ctx.internal.state.players.splice(idx, 1);
    const kickedSocketIds: string[] = [];
    for (const [sid, pid] of ctx.internal.socketToPlayerId.entries()) {
      if (pid === targetPlayerId) {
        kickedSocketIds.push(sid);
        ctx.internal.socketToPlayerId.delete(sid);
        this.socketSessions.delete(sid);
      }
    }
    for (const [token, pid] of ctx.internal.tokenToPlayerId.entries()) {
      if (pid === targetPlayerId) ctx.internal.tokenToPlayerId.delete(token);
    }

    pushLog(ctx.internal.state, 'system', `🚫 ${removed.name} đã rời khỏi phòng.`);
    this.persistRoom(ctx.roomCode, ctx.internal);
    return { roomCode: ctx.roomCode, kickedSocketIds };
  }

  public startGame(socketId: string): { roomCode?: string; error?: string } {
    const ctx = this.resolveContext(socketId);
    if (!ctx) return { error: 'Bạn chưa ở trong phòng.' };
    if (!ctx.player.isHost) {
      return { error: 'Chỉ chủ phòng mới được bắt đầu trận.' };
    }
    if (ctx.internal.state.status !== 'lobby') {
      return { error: 'Trận đấu đã bắt đầu.' };
    }
    if (ctx.internal.state.players.length < 2) {
      return { error: 'Cần ít nhất 2 người chơi trong phòng để bắt đầu.' };
    }
    const unready = ctx.internal.state.players.filter((p) => !p.isHost && !p.ready);
    if (unready.length > 0) {
      return {
        error: `Còn ${unready.map((p) => p.name).join(', ')} chưa bấm Sẵn sàng.`,
      };
    }

    ctx.internal.decks = createRoomDecks();
    ctx.internal.matchRecorded = false;
    ctx.internal.state.status = 'playing';
    const game = createInitialGameState(ctx.internal.state);
    if (ctx.internal.state.players.some((player) => player.isBot)) {
      game.currentPlayerIndex = Math.floor(
        Math.random() * ctx.internal.state.players.length,
      );
    }
    ctx.internal.state.game = game;
    pushLog(
      ctx.internal.state,
      'system',
      `🚀 Trận đấu bắt đầu! Lượt đầu tiên thuộc về ${ctx.internal.state.players[game.currentPlayerIndex].name}.`,
    );
    this.persistRoom(ctx.roomCode, ctx.internal);
    this.scheduleBotTurn(ctx.roomCode, ctx.internal);
    return { roomCode: ctx.roomCode };
  }

  public rollDice(socketId: string): { roomCode?: string; error?: string } {
    const ctx = this.resolveContext(socketId);
    if (!ctx) return { error: 'Bạn chưa ở trong phòng.' };
    const err = handleRollDice(
      ctx.internal.state,
      ctx.player.id,
      ctx.internal.decks,
    );
    if (err) return { error: err };
    this.persistRoom(ctx.roomCode, ctx.internal);
    this.persistMatchIfFinished(ctx.internal);
    this.scheduleBotTurn(ctx.roomCode, ctx.internal);
    return { roomCode: ctx.roomCode };
  }

  public submitAction(
    socketId: string,
    payload: ActionResponsePayload,
  ): { roomCode?: string; error?: string } {
    const ctx = this.resolveContext(socketId);
    if (!ctx) return { error: 'Bạn chưa ở trong phòng.' };
    const err = handleSubmitAction(
      ctx.internal.state,
      ctx.player.id,
      payload,
      ctx.internal.decks,
    );
    if (err) return { error: err };
    this.persistRoom(ctx.roomCode, ctx.internal);
    this.persistMatchIfFinished(ctx.internal);
    this.scheduleBotTurn(ctx.roomCode, ctx.internal);
    return { roomCode: ctx.roomCode };
  }

  public useHeldCard(
    socketId: string,
    cardIndex: number,
  ): { roomCode?: string; error?: string } {
    const ctx = this.resolveContext(socketId);
    if (!ctx) return { error: 'Bạn chưa ở trong phòng.' };
    const err = handleUseHeldCard(
      ctx.internal.state,
      ctx.player.id,
      cardIndex,
      ctx.internal.decks,
    );
    if (err) return { error: err };
    this.persistRoom(ctx.roomCode, ctx.internal);
    this.persistMatchIfFinished(ctx.internal);
    this.scheduleBotTurn(ctx.roomCode, ctx.internal);
    return { roomCode: ctx.roomCode };
  }

  public endTurn(socketId: string): { roomCode?: string; error?: string } {
    const ctx = this.resolveContext(socketId);
    if (!ctx) return { error: 'Bạn chưa ở trong phòng.' };
    const err = handleEndTurn(ctx.internal.state, ctx.player.id);
    if (err) return { error: err };
    this.persistRoom(ctx.roomCode, ctx.internal);
    this.persistMatchIfFinished(ctx.internal);
    this.scheduleBotTurn(ctx.roomCode, ctx.internal);
    return { roomCode: ctx.roomCode };
  }

  public sendChat(
    socketId: string,
    text: string,
  ): { roomCode?: string; error?: string } {
    const ctx = this.resolveContext(socketId);
    if (!ctx) return { error: 'Bạn chưa ở trong phòng.' };
    const clean = text.trim().slice(0, 180);
    if (!clean) return { error: 'Tin nhắn trống.' };
    pushLog(ctx.internal.state, 'chat', clean, ctx.player);
    this.persistRoom(ctx.roomCode, ctx.internal);
    return { roomCode: ctx.roomCode };
  }

  public rematchLobby(socketId: string): { roomCode?: string; error?: string } {
    const ctx = this.resolveContext(socketId);
    if (!ctx) return { error: 'Bạn chưa ở trong phòng.' };
    if (!ctx.player.isHost) {
      return { error: 'Chỉ chủ phòng mới có thể tạo ván mới.' };
    }

    ctx.internal.state.status = 'lobby';
    ctx.internal.state.game = null;
    ctx.internal.matchRecorded = false;
    for (const p of ctx.internal.state.players) {
      p.ready = p.isHost || Boolean(p.isBot);
      p.bankrupt = false;
      p.position = 0;
      p.cash = ctx.internal.state.settings.startingCash;
      p.maroonedTurns = 0;
      p.escapeCards = 0;
      p.buildDiscountVouchers = 0;
      p.heldCards = [];
      p.consecutiveDoubles = 0;
    }
    pushLog(
      ctx.internal.state,
      'system',
      '🔄 Chủ phòng đã mở lại phòng chờ cho ván mới!',
    );
    this.persistRoom(ctx.roomCode, ctx.internal);
    return { roomCode: ctx.roomCode };
  }

  private resolveContext(socketId: string): {
    roomCode: string;
    internal: InternalRoom;
    player: PlayerState;
  } | null {
    const session = this.socketSessions.get(socketId);
    if (!session) return null;
    const internal = this.rooms.get(session.roomCode);
    if (!internal) return null;
    const player = internal.state.players.find((p) => p.id === session.playerId);
    if (!player) return null;
    return { roomCode: session.roomCode, internal, player };
  }

  public dispose(): void {
    for (const internal of this.rooms.values()) {
      if (internal.botActionTimer) clearTimeout(internal.botActionTimer);
    }
  }
}
