import { randomUUID } from 'node:crypto';
import { BOARD_TILES, TILE_BY_STT } from '../shared/boardData.js';
import {
  CHANCE_CARDS,
  COMMUNITY_CARDS,
  MAX_HELD_CARDS,
  getCardKeepMode,
} from '../shared/cardsData.js';
import {
  COLOR_SETS_TO_WIN,
  DESERTED_BAIL_COST,
  DESERTED_TILE_STT,
  FESTIVAL_EMPTY_BONUS,
  ISLAND_META,
  LAND_GO_EXACT_BONUS,
  MAX_HOUSE_LEVEL,
  MAX_MAROONED_TURNS,
  PARKING_BASE_REWARD,
  TRAVEL_TILE_STT,
  formatMoney,
} from '../shared/constants.js';
import { LANDMARK_BY_ID } from '../shared/landmarksData.js';
import {
  calculateCityTakeoverCost,
  calculateIslandTakeoverCost,
  calculatePlayerNetWorth,
  calculatePropertySellValue,
  calculateTileRent,
  getPlayerBuiltLandmarkCount,
  getPlayerOwnedColorSets,
  getPlayerOwnedIslands,
  getPlayerOwnedProperties,
  playerHasFullColorSet,
} from '../shared/rules.js';
import type {
  ActionResponsePayload,
  CardDeckType,
  CardDefinition,
  GameState,
  LogEntry,
  PlayerState,
  PropertyState,
  RoomState,
  WinConditionType,
  WinResult,
} from '../shared/types.js';

export interface RoomDecks {
  chance: CardDefinition[];
  community: CardDefinition[];
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function createRoomDecks(): RoomDecks {
  return {
    chance: shuffle(CHANCE_CARDS),
    community: shuffle(COMMUNITY_CARDS),
  };
}

function drawCard(decks: RoomDecks, deckType: CardDeckType): CardDefinition {
  const deck = deckType === 'chance' ? decks.chance : decks.community;
  if (deck.length === 0) {
    const fresh = shuffle(
      deckType === 'chance' ? CHANCE_CARDS : COMMUNITY_CARDS,
    );
    if (deckType === 'chance') {
      decks.chance = fresh;
    } else {
      decks.community = fresh;
    }
    return fresh.pop()!;
  }
  return deck.pop()!;
}

export function pushLog(
  room: RoomState,
  kind: LogEntry['kind'],
  text: string,
  player?: PlayerState,
): void {
  room.logs.push({
    id: randomUUID(),
    timestamp: Date.now(),
    kind,
    playerId: player?.id,
    playerName: player?.name,
    playerColor: player?.color,
    text,
  });
  if (room.logs.length > 120) {
    room.logs.splice(0, room.logs.length - 120);
  }
}

export function createInitialGameState(room: RoomState): GameState {
  const properties: Record<number, PropertyState> = {};
  for (const tile of BOARD_TILES) {
    if (tile.type === 'island' || tile.type === 'city') {
      properties[tile.stt] = {
        tileStt: tile.stt,
        ownerId: null,
        houseLevel: 0,
        eventMultiplier: 1,
        landmarkIds: [],
      };
    }
  }

  for (const p of room.players) {
    p.lapsCompleted = 0;
    p.position = 0;
    p.cash = room.settings.startingCash;
    p.bankrupt = false;
    p.maroonedTurns = 0;
    p.escapeCards = 0;
    p.buildDiscountVouchers = 0;
    p.heldCards = [];
    p.consecutiveDoubles = 0;
  }

  const now = Date.now();
  return {
    phase: 'waiting_roll',
    turnNumber: 1,
    currentPlayerIndex: 0,
    dice: {
      die1: 1,
      die2: 1,
      isDouble: false,
      rollCount: 0,
      rolledByPlayerId: null,
    },
    moveSeq: 0,
    lastMovedPlayerId: null,
    lastMoveFrom: null,
    lastMovePath: [],
    lastStartBonus: null,
    parkingPool: PARKING_BASE_REWARD,
    properties,
    builtLandmarks: [],
    activePrompt: null,
    canRollAgain: false,
    hasRolledThisTurn: false,
    startedAt: now,
    winner: null,
  };
}

function getCurrentPlayer(room: RoomState): PlayerState | null {
  if (!room.game) return null;
  return room.players[room.game.currentPlayerIndex] ?? null;
}

function buildRankings(room: RoomState): WinResult['rankings'] {
  const game = room.game!;
  return room.players
    .map((p) => ({
      playerId: p.id,
      name: p.name,
      color: p.color,
      cash: p.cash,
      netWorth: calculatePlayerNetWorth(p, game),
      islandsCount: getPlayerOwnedIslands(game.properties, p.id).length,
      colorPairsCount: getPlayerOwnedColorSets(game.properties, p.id).length,
      landmarksCount: getPlayerBuiltLandmarkCount(game.properties, p.id),
      bankrupt: p.bankrupt,
    }))
    .sort((a, b) => {
      if (a.bankrupt !== b.bankrupt) return a.bankrupt ? 1 : -1;
      return b.netWorth - a.netWorth;
    });
}

function finishGame(
  room: RoomState,
  winner: PlayerState,
  condition: WinConditionType,
  title: string,
  summary: string,
): void {
  if (!room.game) return;
  room.status = 'finished';
  room.game.activePrompt = null;
  room.game.phase = 'waiting_end_turn';
  room.game.winner = {
    winnerId: winner.id,
    winnerName: winner.name,
    condition,
    title,
    summary,
    rankings: buildRankings(room),
  };
  pushLog(room, 'system', `🏆 ${winner.name} chiến thắng (${title})! ${summary}`);
}

export function checkWinConditions(room: RoomState): boolean {
  const game = room.game;
  if (!game || room.status !== 'playing') return false;

  // 1. Đủ 4 Đảo du lịch
  for (const player of room.players) {
    if (player.bankrupt) continue;
    const islands = getPlayerOwnedIslands(game.properties, player.id);
    if (islands.length === 4) {
      finishGame(
        room,
        player,
        'four_islands',
        'Đủ 4 Đảo du lịch',
        `${player.name} đã thâu tóm trọn bộ 4 đảo chính (Lam, San Hô, Gió, Mây)!`,
      );
      return true;
    }
  }

  // 2. Đủ 3 Bộ màu tỉnh thành
  for (const player of room.players) {
    if (player.bankrupt) continue;
    const sets = getPlayerOwnedColorSets(game.properties, player.id);
    if (sets.length >= COLOR_SETS_TO_WIN) {
      finishGame(
        room,
        player,
        'three_color_sets',
        'Đủ 3 Bộ màu tỉnh thành',
        `${player.name} đã hoàn thành trọn vẹn ${sets.length} cụm màu thành phố Việt Nam!`,
      );
      return true;
    }
  }

  // 3. Đối thủ phá sản
  const activePlayers = room.players.filter((p) => !p.bankrupt);
  if (activePlayers.length === 1) {
    const sole = activePlayers[0];
    finishGame(
      room,
      sole,
      'last_standing',
      'Đối thủ phá sản',
      `Tất cả đối thủ đã phá sản. ${sole.name} là tỷ phú cuối cùng trụ vững!`,
    );
    return true;
  }

  return false;
}

function finalizeStepOrAllowNext(room: RoomState): void {
  const game = room.game;
  if (!game || room.status !== 'playing') return;
  if (checkWinConditions(room)) return;

  if (game.activePrompt) {
    game.phase = 'resolving_action';
    return;
  }

  const player = getCurrentPlayer(room);
  if (!player || player.bankrupt) {
    advanceTurn(room);
    return;
  }

  if (!game.hasRolledThisTurn && player.maroonedTurns === 0) {
    // Người chơi vừa dùng thẻ đã giữ trước khi tung xúc xắc -> vẫn giữ quyền tung xúc xắc lượt này!
    game.phase = 'waiting_roll';
    return;
  }

  if (game.canRollAgain && player.maroonedTurns === 0) {
    game.phase = 'waiting_roll';
    pushLog(
      room,
      'action',
      `${player.name} đổ đôi nên được tung xúc xắc thêm lượt!`,
      player,
    );
  } else {
    // Không còn hành động hoặc lượt tung tiếp theo -> tự động chuyển lượt ngay!
    advanceTurn(room);
  }
}

function awardStartTileBonus(
  room: RoomState,
  player: PlayerState,
  mode: 'pass' | 'land',
): void {
  const game = room.game;
  if (!game) return;
  if (mode === 'pass' || (mode === 'land' && game.lastMoveFrom === 39)) {
    player.lapsCompleted = (player.lapsCompleted ?? 0) + 1;
  }
  const amount =
    mode === 'land' ? LAND_GO_EXACT_BONUS : room.settings.passGoBonus;
  player.cash += amount;
  const nextSeq = (game.lastStartBonus?.seq ?? 0) + 1;
  game.lastStartBonus = {
    seq: nextSeq,
    playerId: player.id,
    amount,
    mode,
  };
  pushLog(
    room,
    'money',
    mode === 'land'
      ? `🎉 ${player.name} dừng đúng góc Bắt đầu (#1), nhận thưởng +${formatMoney(amount)}!`
      : `🏁 ${player.name} đi qua Bắt đầu (#1) nhận +${formatMoney(amount)}!`,
    player,
  );
}

function sendPlayerToDesertedIsland(
  room: RoomState,
  player: PlayerState,
  reason: string,
  appendToCurrentPath = false,
): void {
  const game = room.game!;
  const desertIdx = DESERTED_TILE_STT - 1; // index 10 = STT #11 (Góc 2: Đảo hoang)
  const startPos = player.position;
  player.position = desertIdx;
  player.maroonedTurns = MAX_MAROONED_TURNS;
  player.consecutiveDoubles = 0;
  game.canRollAgain = false;

  if (
    appendToCurrentPath &&
    game.lastMovedPlayerId === player.id &&
    game.lastMovePath.length > 0
  ) {
    if (startPos !== desertIdx) {
      game.lastMovePath.push(desertIdx);
    }
  } else {
    game.moveSeq += 1;
    game.lastMovedPlayerId = player.id;
    game.lastMoveFrom = startPos;
    game.lastMovePath = startPos === desertIdx ? [] : [desertIdx];
  }

  pushLog(
    room,
    'action',
    `🏝️ ${player.name} bị đưa đến góc Đảo hoang (#${DESERTED_TILE_STT}) — ${reason}`,
    player,
  );

  // Nếu người chơi đang giữ Thẻ Miễn ra tù -> lập tức hỏi có muốn dùng để thoát ngay không!
  if (player.escapeCards > 0) {
    game.activePrompt = {
      type: 'jail_card_offer',
      playerId: player.id,
      escapeCardsCount: player.escapeCards,
      reason,
    };
    game.phase = 'resolving_action';
  }
}

function chargePlayer(
  room: RoomState,
  payer: PlayerState,
  amount: number,
  creditorId: string | null,
  reason: string,
  addToParkingPool = false,
): boolean {
  const game = room.game!;
  if (amount <= 0) return true;

  if (payer.cash >= amount) {
    payer.cash -= amount;
    if (creditorId) {
      const creditor = room.players.find((p) => p.id === creditorId);
      if (creditor && !creditor.bankrupt) {
        creditor.cash += amount;
      }
    } else if (addToParkingPool) {
      game.parkingPool += amount;
    }
    pushLog(
      room,
      'money',
      `${payer.name} thanh toán ${formatMoney(amount)} (${reason}).`,
      payer,
    );
    return true;
  }

  const ownedAssets = getPlayerOwnedProperties(game.properties, payer.id);
  if (ownedAssets.length === 0) {
    executeBankruptcy(room, payer, creditorId, reason);
    return false;
  }

  game.activePrompt = {
    type: 'liquidation',
    playerId: payer.id,
    amountOwed: amount,
    creditorId,
    reason,
  };
  game.phase = 'resolving_action';
  pushLog(
    room,
    'money',
    `⚠️ ${payer.name} thiếu tiền trả ${formatMoney(amount)} (${reason}) — cần thanh lý tài sản!`,
    payer,
  );
  return false;
}

function executeBankruptcy(
  room: RoomState,
  player: PlayerState,
  creditorId: string | null,
  reason: string,
): void {
  const game = room.game!;
  const remainingCash = Math.max(0, player.cash);
  if (creditorId) {
    const creditor = room.players.find((p) => p.id === creditorId);
    if (creditor && !creditor.bankrupt) {
      creditor.cash += remainingCash;
    }
  } else {
    game.parkingPool += remainingCash;
  }

  player.cash = 0;
  player.bankrupt = true;
  player.maroonedTurns = 0;
  player.heldCards = [];
  game.canRollAgain = false;

  for (const prop of Object.values(game.properties)) {
    if (prop.ownerId === player.id) {
      prop.ownerId = null;
      prop.houseLevel = 0;
      prop.eventMultiplier = 1;
      if (prop.landmarkIds.length > 0) {
        const removed = new Set(prop.landmarkIds);
        game.builtLandmarks = game.builtLandmarks.filter(
          (bl) => !removed.has(bl.landmarkId),
        );
        prop.landmarkIds = [];
      }
    }
  }

  game.activePrompt = null;
  pushLog(
    room,
    'system',
    `💥 ${player.name} đã tuyên bố PHÁ SẢN (${reason})! Toàn bộ tài sản được trả lại thị trường.`,
    player,
  );

  if (!checkWinConditions(room)) {
    advanceTurn(room);
  }
}

function movePlayerSteps(
  room: RoomState,
  player: PlayerState,
  steps: number,
  decks: RoomDecks,
): void {
  const game = room.game!;
  const startPos = player.position;
  const path: number[] = [];
  let pos = startPos;
  let passedStart = false;

  if (steps >= 0) {
    for (let i = 0; i < steps; i++) {
      pos = (pos + 1) % 40;
      path.push(pos);
      if (pos === 0 && i < steps - 1) {
        passedStart = true;
      }
    }
  } else {
    for (let i = 0; i < Math.abs(steps); i++) {
      pos = (pos - 1 + 40) % 40;
      path.push(pos);
    }
  }

  player.position = pos;
  game.moveSeq += 1;
  game.lastMovedPlayerId = player.id;
  game.lastMoveFrom = startPos;
  game.lastMovePath = path;

  if (passedStart) {
    awardStartTileBonus(room, player, 'pass');
  }

  resolveLanding(room, player, decks);
}

function movePlayerToStt(
  room: RoomState,
  player: PlayerState,
  targetStt: number,
  awardPassGo: boolean,
  decks: RoomDecks,
): void {
  const startPos = player.position;
  const targetIdx = targetStt - 1;
  const steps = (targetIdx - startPos + 40) % 40;
  if (steps === 0) {
    resolveLanding(room, player, decks);
    return;
  }
  const game = room.game!;
  const path: number[] = [];
  let pos = startPos;
  let passedStart = false;
  for (let i = 0; i < steps; i++) {
    pos = (pos + 1) % 40;
    path.push(pos);
    if (pos === 0 && i < steps - 1) {
      passedStart = true;
    }
  }
  player.position = pos;
  game.moveSeq += 1;
  game.lastMovedPlayerId = player.id;
  game.lastMoveFrom = startPos;
  game.lastMovePath = path;

  if (awardPassGo && passedStart) {
    awardStartTileBonus(room, player, 'pass');
  }

  resolveLanding(room, player, decks);
}

function resolveLanding(
  room: RoomState,
  player: PlayerState,
  decks: RoomDecks,
): void {
  const game = room.game!;
  const stt = player.position + 1;
  const tile = TILE_BY_STT[stt];
  if (!tile) {
    finalizeStepOrAllowNext(room);
    return;
  }

  pushLog(
    room,
    'action',
    `${player.name} dừng tại ô #${tile.stt} — ${tile.name}${
      tile.type === 'city' ? ` (${tile.groupLabel})` : ''
    }.`,
    player,
  );

  switch (tile.type) {
    case 'start': {
      awardStartTileBonus(room, player, 'land');
      finalizeStepOrAllowNext(room);
      return;
    }

    case 'deserted_island': {
      sendPlayerToDesertedIsland(
        room,
        player,
        'Dừng tại góc Đảo hoang (#11) — thực hiện luật đảo hoang.',
        true,
      );
      finalizeStepOrAllowNext(room);
      return;
    }

    case 'go_to_deserted': {
      sendPlayerToDesertedIsland(
        room,
        player,
        'Dừng tại ô Đi đến Đảo hoang (#30).',
        true,
      );
      finalizeStepOrAllowNext(room);
      return;
    }

    case 'festival': {
      const ownedProps = getPlayerOwnedProperties(game.properties, player.id);
      if (ownedProps.length === 0) {
        player.cash += FESTIVAL_EMPTY_BONUS;
        pushLog(
          room,
          'money',
          `🎉 ${player.name} ghé góc Sự kiện & Xây biểu tượng (#21) chưa có thành phố nên nhận quỹ tài trợ +${formatMoney(FESTIVAL_EMPTY_BONUS)}!`,
          player,
        );
        finalizeStepOrAllowNext(room);
        return;
      }

      const buildableCityStts = ownedProps
        .filter((p) => {
          const t = TILE_BY_STT[p.tileStt];
          return t?.type === 'city' && p.houseLevel < MAX_HOUSE_LEVEL;
        })
        .map((p) => p.tileStt);

      game.activePrompt = {
        type: 'festival_select',
        playerId: player.id,
        tileStt: tile.stt,
        eligibleTileStts: ownedProps.map((p) => p.tileStt),
        buildableCityStts,
      };
      game.phase = 'resolving_action';
      return;
    }

    case 'travel': {
      game.activePrompt = {
        type: 'travel_select',
        playerId: player.id,
        tileStt: tile.stt,
      };
      game.phase = 'resolving_action';
      return;
    }

    case 'island': {
      const prop = game.properties[tile.stt];
      if (!prop || !tile.islandId) {
        finalizeStepOrAllowNext(room);
        return;
      }
      if (!prop.ownerId) {
        game.activePrompt = {
          type: 'buy_island',
          playerId: player.id,
          tileStt: tile.stt,
          islandId: tile.islandId,
          price: tile.price ?? 260,
        };
        game.phase = 'resolving_action';
        return;
      }
      if (prop.ownerId === player.id) {
        pushLog(
          room,
          'island',
          `🏝️ ${player.name} ghé thăm ${tile.name} thuộc quyền sở hữu của mình.`,
          player,
        );
        finalizeStepOrAllowNext(room);
        return;
      }

      const owner = room.players.find((p) => p.id === prop.ownerId);
      const rent = calculateTileRent(tile.stt, game.properties);
      const paid = chargePlayer(
        room,
        player,
        rent,
        prop.ownerId,
        `Phí tham quan ${tile.name}${
          prop.eventMultiplier > 1 ? ` (Sự kiện ×${prop.eventMultiplier})` : ''
        } của ${owner?.name ?? 'đối thủ'}`,
      );
      if (!paid || player.bankrupt) return;

      const takeoverCost = calculateIslandTakeoverCost(
        tile.stt,
        game.properties,
      );
      game.activePrompt = {
        type: 'takeover_island',
        playerId: player.id,
        tileStt: tile.stt,
        islandId: tile.islandId,
        ownerId: prop.ownerId,
        rentPaid: rent,
        takeoverCost,
      };
      game.phase = 'resolving_action';
      return;
    }

    case 'city': {
      const prop = game.properties[tile.stt];
      if (!prop) {
        finalizeStepOrAllowNext(room);
        return;
      }
      if (!prop.ownerId) {
        game.activePrompt = {
          type: 'buy_city',
          playerId: player.id,
          tileStt: tile.stt,
          price: tile.price ?? 180,
          canBuyLevel3: (player.lapsCompleted ?? 0) > 0,
        };
        game.phase = 'resolving_action';
        return;
      }

      if (prop.ownerId === player.id) {
        const hasFullSet = tile.colorGroup
          ? playerHasFullColorSet(game.properties, player.id, tile.colorGroup)
          : false;
        if (prop.houseLevel < MAX_HOUSE_LEVEL) {
          const cost = tile.houseCost ?? 120;
          game.activePrompt = {
            type: 'upgrade_city',
            playerId: player.id,
            tileStt: tile.stt,
            currentLevel: prop.houseLevel,
            upgradeCost: cost,
            discountedCost:
              player.buildDiscountVouchers > 0
                ? Math.round(cost * 0.5)
                : undefined,
            hasFullColorSet: hasFullSet,
            canUpgradeToLevel3:
              (player.lapsCompleted ?? 0) > 0 && prop.houseLevel === 1,
          };
          game.phase = 'resolving_action';
          return;
        }
        pushLog(
          room,
          'landmark',
          `🏛️ ${tile.name} đã hoàn thiện Biểu tượng ${tile.groupLabel} (Cấp tối đa)!`,
          player,
        );
        finalizeStepOrAllowNext(room);
        return;
      }

      // Owned by opponent -> pay rent (with Sự kiện x2 if active!), then allow takeover if < Lv4 Landmark
      const owner = room.players.find((p) => p.id === prop.ownerId);
      const rent = calculateTileRent(tile.stt, game.properties);
      const paid = chargePlayer(
        room,
        player,
        rent,
        prop.ownerId,
        `Tiền thuê ${tile.name}${
          prop.eventMultiplier > 1 ? ` (🎉 Sự kiện ×${prop.eventMultiplier}!)` : ''
        } của ${owner?.name ?? 'đối thủ'}`,
      );
      if (!paid || player.bankrupt) return;

      // Cities below Level 4 Landmark can be taken over! Level 4 Vietnamese Landmarks are protected!
      if (prop.houseLevel < MAX_HOUSE_LEVEL) {
        const takeoverCost = calculateCityTakeoverCost(
          tile.stt,
          game.properties,
        );
        game.activePrompt = {
          type: 'takeover_city',
          playerId: player.id,
          tileStt: tile.stt,
          ownerId: prop.ownerId,
          rentPaid: rent,
          takeoverCost,
        };
        game.phase = 'resolving_action';
        return;
      }

      finalizeStepOrAllowNext(room);
      return;
    }

    case 'chance':
    case 'community': {
      const card = drawCard(decks, tile.type);
      game.activePrompt = {
        type: 'card_reveal',
        playerId: player.id,
        card,
        resultText: card.description,
      };
      game.phase = 'resolving_action';
      pushLog(
        room,
        'card',
        `🃏 ${player.name} rút thẻ ${
          tile.type === 'chance' ? 'Cơ hội' : 'Quỹ chung'
        }: "${card.title}"`,
        player,
      );
      return;
    }

    case 'tax': {
      const tax = tile.taxAmount ?? 150;
      const paid = chargePlayer(
        room,
        player,
        tax,
        null,
        `Nộp ${tile.name} tại ô #${tile.stt}`,
        true,
      );
      if (paid) {
        finalizeStepOrAllowNext(room);
      }
      return;
    }
  }
}

export function handleRollDice(
  room: RoomState,
  playerId: string,
  decks: RoomDecks,
): string | null {
  const game = room.game;
  if (!game || room.status !== 'playing') return 'Trận đấu chưa bắt đầu.';
  const player = getCurrentPlayer(room);
  if (!player || player.id !== playerId) return 'Chưa đến lượt của bạn.';
  if (game.activePrompt) return 'Vui lòng hoàn thành hành động hiện tại trước.';
  if (game.phase !== 'waiting_roll') return 'Không thể tung xúc xắc lúc này.';

  if (player.maroonedTurns > 0) {
    game.activePrompt = {
      type: 'deserted_escape',
      playerId: player.id,
      turnsLeft: player.maroonedTurns,
      bailCost: DESERTED_BAIL_COST,
      hasEscapeCard: player.escapeCards > 0,
    };
    game.phase = 'resolving_action';
    return null;
  }

  const die1 = 1 + Math.floor(Math.random() * 6);
  const die2 = 1 + Math.floor(Math.random() * 6);
  const isDouble = die1 === die2;

  game.hasRolledThisTurn = true;
  game.dice = {
    die1,
    die2,
    isDouble,
    rollCount: game.dice.rollCount + 1,
    rolledByPlayerId: player.id,
  };

  if (isDouble) {
    player.consecutiveDoubles += 1;
    if (player.consecutiveDoubles >= 3) {
      pushLog(
        room,
        'action',
        `🎲 ${player.name} tung đôi ${die1}+${die2} lần thứ 3 liên tiếp!`,
        player,
      );
      sendPlayerToDesertedIsland(room, player, 'Đổ đôi 3 lần liên tiếp.');
      finalizeStepOrAllowNext(room);
      return null;
    }
    game.canRollAgain = true;
  } else {
    player.consecutiveDoubles = 0;
    game.canRollAgain = false;
  }

  pushLog(
    room,
    'action',
    `🎲 ${player.name} tung được ${die1} + ${die2} = ${die1 + die2}${
      isDouble ? ' (ĐỔI ĐÔI!)' : ''
    }.`,
    player,
  );

  movePlayerSteps(room, player, die1 + die2, decks);
  return null;
}

export function handleSubmitAction(
  room: RoomState,
  playerId: string,
  payload: ActionResponsePayload,
  decks: RoomDecks,
): string | null {
  const game = room.game;
  if (!game || room.status !== 'playing') return 'Trận đấu không hoạt động.';
  const prompt = game.activePrompt;
  if (!prompt) return 'Không có hành động nào đang chờ.';
  if (prompt.playerId !== playerId) return 'Hành động này không phải của bạn.';
  const player = room.players.find((p) => p.id === playerId);
  if (!player || player.bankrupt) return 'Người chơi không hợp lệ.';

  switch (payload.kind) {
    case 'buy_island': {
      if (prompt.type !== 'buy_island') return 'Loại hành động không khớp.';
      if (payload.accept) {
        if (player.cash < prompt.price) return 'Không đủ tiền mua đảo.';
        const prop = game.properties[prompt.tileStt];
        player.cash -= prompt.price;
        prop.ownerId = player.id;
        pushLog(
          room,
          'island',
          `🏝️ ${player.name} đã MUA ${ISLAND_META[prompt.islandId].name} (#${prompt.tileStt}) với giá ${formatMoney(prompt.price)}!`,
          player,
        );
      } else {
        pushLog(
          room,
          'action',
          `${player.name} bỏ qua việc mua ${ISLAND_META[prompt.islandId].name}.`,
          player,
        );
      }
      game.activePrompt = null;
      finalizeStepOrAllowNext(room);
      return null;
    }

    case 'takeover_island': {
      if (prompt.type !== 'takeover_island') return 'Loại hành động không khớp.';
      if (payload.accept) {
        if (player.cash < prompt.takeoverCost) return 'Không đủ tiền chiếm đảo.';
        const prop = game.properties[prompt.tileStt];
        const prevOwner = room.players.find((p) => p.id === prop.ownerId);
        player.cash -= prompt.takeoverCost;
        if (prevOwner && !prevOwner.bankrupt) {
          prevOwner.cash += prompt.takeoverCost;
        }
        prop.ownerId = player.id;
        pushLog(
          room,
          'island',
          `⚔️ ${player.name} CHIẾM ĐẢO ${ISLAND_META[prompt.islandId].name} từ ${prevOwner?.name ?? 'đối thủ'} với giá ${formatMoney(prompt.takeoverCost)}!`,
          player,
        );
      } else {
        pushLog(
          room,
          'action',
          `${player.name} không chiếm ${ISLAND_META[prompt.islandId].name}.`,
          player,
        );
      }
      game.activePrompt = null;
      finalizeStepOrAllowNext(room);
      return null;
    }

    case 'buy_city': {
      if (prompt.type !== 'buy_city') return 'Loại hành động không khớp.';
      const tile = TILE_BY_STT[prompt.tileStt];
      if (payload.accept) {
        const targetLevel = payload.targetLevel ?? 1;
        if (targetLevel !== 1 && !(targetLevel === 3 && prompt.canBuyLevel3)) {
          return 'Cấp mua không hợp lệ.';
        }
        const totalCost =
          prompt.price +
          (targetLevel - 1) * (tile.houseCost ?? 120);
        if (player.cash < totalCost) return 'Không đủ tiền mua thành phố.';
        player.cash -= totalCost;
        const prop = game.properties[prompt.tileStt];
        prop.ownerId = player.id;
        prop.houseLevel = targetLevel;
        pushLog(
          room,
          'money',
          `🏠 ${player.name} MUA ${tile.name} (${tile.groupLabel}) với giá ${formatMoney(totalCost)} — dựng ngay công trình Cấp ${targetLevel} nổi 3D!`,
          player,
        );
      } else {
        pushLog(room, 'action', `${player.name} không mua ${tile.name}.`, player);
      }
      game.activePrompt = null;
      finalizeStepOrAllowNext(room);
      return null;
    }

    case 'takeover_city': {
      if (prompt.type !== 'takeover_city') return 'Loại hành động không khớp.';
      const tile = TILE_BY_STT[prompt.tileStt];
      if (payload.accept) {
        if (player.cash < prompt.takeoverCost) {
          return 'Không đủ tiền mua lại thành phố.';
        }
        const prop = game.properties[prompt.tileStt];
        const prevOwner = room.players.find((p) => p.id === prop.ownerId);
        player.cash -= prompt.takeoverCost;
        if (prevOwner && !prevOwner.bankrupt) {
          prevOwner.cash += prompt.takeoverCost;
        }
        prop.ownerId = player.id;
        pushLog(
          room,
          'island',
          `⚔️ ${player.name} MUA LẠI thành phố ${tile.name} từ ${prevOwner?.name ?? 'đối thủ'} với giá ${formatMoney(prompt.takeoverCost)}!`,
          player,
        );
      }
      game.activePrompt = null;
      finalizeStepOrAllowNext(room);
      return null;
    }

    case 'upgrade_city': {
      if (prompt.type !== 'upgrade_city') return 'Loại hành động không khớp.';
      const tile = TILE_BY_STT[prompt.tileStt];
      if (payload.accept) {
        const targetLevel = payload.targetLevel ?? prompt.currentLevel + 1;
        if (
          targetLevel !== prompt.currentLevel + 1 &&
          !(targetLevel === 3 && prompt.canUpgradeToLevel3)
        ) {
          return 'Cấp nâng cấp không hợp lệ.';
        }
        const useVoucher =
          Boolean(payload.useVoucher) && player.buildDiscountVouchers > 0;
        const baseCost =
          prompt.upgradeCost * (targetLevel - prompt.currentLevel);
        const cost = useVoucher
          ? Math.round(baseCost * 0.5)
          : baseCost;
        if (player.cash < cost) return 'Không đủ tiền nâng cấp công trình.';
        player.cash -= cost;
        if (useVoucher) player.buildDiscountVouchers -= 1;
        const prop = game.properties[prompt.tileStt];
        prop.houseLevel = targetLevel;

        if (prop.houseLevel === MAX_HOUSE_LEVEL && tile.landmarkId) {
          if (!prop.landmarkIds.includes(tile.landmarkId)) {
            prop.landmarkIds.push(tile.landmarkId);
          }
          const lm = LANDMARK_BY_ID[tile.landmarkId];
          if (!game.builtLandmarks.some((b) => b.landmarkId === tile.landmarkId)) {
            game.builtLandmarks.push({
              landmarkId: tile.landmarkId,
              tileStt: tile.stt,
              builtByPlayerId: player.id,
              builtAtTurn: game.turnNumber,
            });
          }
          pushLog(
            room,
            'landmark',
            `🏛️ ${player.name} DỰNG BIỂU TƯỢNG ${lm?.name ?? tile.groupLabel} tại ${tile.name} (${formatMoney(cost)}${
              useVoucher ? ' — Phiếu -50%' : ''
            }) — Bảo vệ khỏi mua lại!`,
            player,
          );
        } else {
          pushLog(
            room,
            'landmark',
            `🏗️ ${player.name} nâng cấp ${tile.name} lên Nhà Cấp ${prop.houseLevel} (${formatMoney(cost)}${
              useVoucher ? ' — Phiếu -50%' : ''
            })!`,
            player,
          );
        }
      }
      game.activePrompt = null;
      finalizeStepOrAllowNext(room);
      return null;
    }

    case 'festival_select': {
      if (prompt.type !== 'festival_select') return 'Loại hành động không khớp.';
      if (payload.skip || !payload.targetStt) {
        pushLog(
          room,
          'action',
          `${player.name} tạm bỏ qua hành động tại góc Sự kiện & Xây biểu tượng (#21).`,
          player,
        );
        game.activePrompt = null;
        finalizeStepOrAllowNext(room);
        return null;
      }
      const targetStt = payload.targetStt;
      const mode = payload.mode ?? 'festival';
      const prop = game.properties[targetStt];
      const targetTile = TILE_BY_STT[targetStt];
      if (!prop || !targetTile || prop.ownerId !== player.id) {
        return 'Bạn không sở hữu ô này.';
      }

      if (mode === 'build_landmark') {
        if (targetTile.type !== 'city') {
          return 'Chỉ các tỉnh/thành phố mới có thể nâng cấp & xây biểu tượng.';
        }
        if (prop.houseLevel >= MAX_HOUSE_LEVEL) {
          return `${targetTile.name} đã hoàn thiện Biểu tượng cấp tối đa rồi.`;
        }
        const baseCost = targetTile.houseCost ?? 120;
        const useVoucher =
          Boolean(payload.useVoucher) && player.buildDiscountVouchers > 0;
        const cost = useVoucher ? Math.round(baseCost * 0.5) : baseCost;
        if (player.cash < cost) {
          return `Không đủ tiền nâng cấp ${targetTile.name} (cần ${formatMoney(cost)}).`;
        }
        player.cash -= cost;
        if (useVoucher) player.buildDiscountVouchers -= 1;
        prop.houseLevel += 1;

        if (prop.houseLevel === MAX_HOUSE_LEVEL && targetTile.landmarkId) {
          if (!prop.landmarkIds.includes(targetTile.landmarkId)) {
            prop.landmarkIds.push(targetTile.landmarkId);
          }
          const lm = LANDMARK_BY_ID[targetTile.landmarkId];
          if (
            !game.builtLandmarks.some(
              (b) => b.landmarkId === targetTile.landmarkId,
            )
          ) {
            game.builtLandmarks.push({
              landmarkId: targetTile.landmarkId,
              tileStt: targetTile.stt,
              builtByPlayerId: player.id,
              builtAtTurn: game.turnNumber,
            });
          }
          pushLog(
            room,
            'landmark',
            `🏛️ Từ góc #21, ${player.name} DỰNG BIỂU TƯỢNG ${lm?.name ?? targetTile.groupLabel} tại ${targetTile.name} (${formatMoney(cost)}${
              useVoucher ? ' — Phiếu -50%' : ''
            }) — Bảo vệ khỏi mua lại!`,
            player,
          );
        } else {
          pushLog(
            room,
            'landmark',
            `🏗️ Từ góc #21, ${player.name} nâng cấp ${targetTile.name} lên Nhà Cấp ${prop.houseLevel} (${formatMoney(cost)}${
              useVoucher ? ' — Phiếu -50%' : ''
            })!`,
            player,
          );
        }
        game.activePrompt = null;
        finalizeStepOrAllowNext(room);
        return null;
      }

      if (!prompt.eligibleTileStts.includes(targetStt)) {
        return 'Thành phố được chọn không thuộc quyền sở hữu của bạn.';
      }

      // Organize Festival -> x2 rent (or if already x2, boost to x4!)
      const nextMult = prop.eventMultiplier < 2 ? 2 : Math.min(4, prop.eventMultiplier * 2);
      prop.eventMultiplier = nextMult;
      const newRent = calculateTileRent(targetStt, game.properties);
      pushLog(
        room,
        'landmark',
        `🎉 ${player.name} TỔ CHỨC SỰ KIỆN tại ${targetTile.name} (#${targetStt}) — GIÁ THUÊ ×${nextMult} (hiện tại ${formatMoney(newRent)})!`,
        player,
      );
      game.activePrompt = null;
      finalizeStepOrAllowNext(room);
      return null;
    }

    case 'travel_select': {
      if (prompt.type !== 'travel_select') return 'Loại hành động không khớp.';
      if (payload.skip) {
        pushLog(room, 'action', `${player.name} nghỉ chân tại góc Du lịch (#31).`, player);
        game.activePrompt = null;
        finalizeStepOrAllowNext(room);
        return null;
      }
      const targetStt = payload.targetStt;
      if (
        !targetStt ||
        targetStt < 1 ||
        targetStt > 40 ||
        targetStt === TRAVEL_TILE_STT
      ) {
        return 'Hãy chọn 1 ô đích hợp lệ (1–40, khác ô #31).';
      }
      const destTile = TILE_BY_STT[targetStt];
      game.activePrompt = null;
      pushLog(
        room,
        'action',
        `✈️ ${player.name} cất cánh Du lịch từ góc #31 tới ô #${targetStt} — ${destTile.name}!`,
        player,
      );
      movePlayerToStt(room, player, targetStt, true, decks);
      return null;
    }

    case 'card_ack': {
      if (prompt.type !== 'card_reveal') return 'Loại hành động không khớp.';
      const card = prompt.card;
      const keepMode = getCardKeepMode(card);
      const wantsKeep =
        keepMode === 'keep_only' ||
        (Boolean(payload.keep) && keepMode === 'optional_keep');

      if (wantsKeep) {
        if (card.effect === 'escape_island_card') {
          player.escapeCards += 1;
          pushLog(
            room,
            'card',
            `🎒 ${player.name} đã cất Thẻ Miễn ra tù vào túi (đang có ${player.escapeCards} thẻ) — sẽ hỏi dùng khi vào tù / Đảo hoang!`,
            player,
          );
          game.activePrompt = null;
          finalizeStepOrAllowNext(room);
          return null;
        }
        if (card.effect === 'build_discount_voucher') {
          player.buildDiscountVouchers += 1;
          pushLog(
            room,
            'card',
            `🎒 ${player.name} đã cất Phiếu giảm 50% xây dựng vào túi (đang có ${player.buildDiscountVouchers} phiếu)!`,
            player,
          );
          game.activePrompt = null;
          finalizeStepOrAllowNext(room);
          return null;
        }
        player.heldCards = player.heldCards ?? [];
        if (player.heldCards.length >= MAX_HELD_CARDS) {
          return `Túi thẻ đã đầy (tối đa ${MAX_HELD_CARDS} thẻ). Hãy dùng thẻ này ngay!`;
        }
        player.heldCards.push(card);
        pushLog(
          room,
          'card',
          `🎒 ${player.name} đã giữ lại thẻ "${card.title}" (${card.badgeText}) để sử dụng sau!`,
          player,
        );
        game.activePrompt = null;
        finalizeStepOrAllowNext(room);
        return null;
      }

      game.activePrompt = null;
      applyCardEffect(room, player, card, decks);
      return null;
    }

    case 'jail_card_offer': {
      if (prompt.type !== 'jail_card_offer') return 'Loại hành động không khớp.';
      if (payload.useCard) {
        if (player.escapeCards <= 0) return 'Bạn không còn Thẻ Miễn ra tù.';
        player.escapeCards -= 1;
        player.maroonedTurns = 0;
        pushLog(
          room,
          'action',
          `🎫 ${player.name} dùng ngay Thẻ Miễn ra tù thoát khỏi Đảo hoang (#11) (còn ${player.escapeCards} thẻ)!`,
          player,
        );
      } else {
        pushLog(
          room,
          'action',
          `🎒 ${player.name} giữ lại Thẻ Miễn ra tù, tạm ở Đảo hoang (#11) (${player.maroonedTurns} lượt).`,
          player,
        );
      }
      game.activePrompt = null;
      finalizeStepOrAllowNext(room);
      return null;
    }

    case 'deserted_escape': {
      if (prompt.type !== 'deserted_escape') return 'Loại hành động không khớp.';
      if (payload.method === 'use_card') {
        if (player.escapeCards <= 0) return 'Bạn không có Thẻ Miễn ra tù.';
        player.escapeCards -= 1;
        player.maroonedTurns = 0;
        game.activePrompt = null;
        game.phase = 'waiting_roll';
        pushLog(
          room,
          'action',
          `🎫 ${player.name} dùng Thẻ Miễn ra tù thoát khỏi Đảo hoang (#11) và được tung xúc xắc!`,
          player,
        );
        return null;
      }
      if (payload.method === 'pay_bail') {
        if (player.cash < prompt.bailCost) return 'Không đủ tiền nộp phí cứu hộ.';
        player.cash -= prompt.bailCost;
        game.parkingPool += prompt.bailCost;
        player.maroonedTurns = 0;
        game.activePrompt = null;
        game.phase = 'waiting_roll';
        pushLog(
          room,
          'money',
          `🚤 ${player.name} nộp ${formatMoney(prompt.bailCost)} rời Đảo hoang (#11) và sẵn sàng tung xúc xắc!`,
          player,
        );
        return null;
      }

      const die1 = 1 + Math.floor(Math.random() * 6);
      const die2 = 1 + Math.floor(Math.random() * 6);
      const isDouble = die1 === die2;
      game.hasRolledThisTurn = true;
      game.dice = {
        die1,
        die2,
        isDouble,
        rollCount: game.dice.rollCount + 1,
        rolledByPlayerId: player.id,
      };
      game.activePrompt = null;
      game.canRollAgain = false;

      if (isDouble) {
        player.maroonedTurns = 0;
        pushLog(
          room,
          'action',
          `🎲 ${player.name} đổ đôi ${die1}+${die2}, thoát khỏi Đảo hoang (#11) thành công!`,
          player,
        );
        movePlayerSteps(room, player, die1 + die2, decks);
        return null;
      }

      player.maroonedTurns = Math.max(0, player.maroonedTurns - 1);
      pushLog(
        room,
        'action',
        `🎲 ${player.name} đổ ${die1}+${die2} (chưa đôi). ${
          player.maroonedTurns === 0
            ? 'Đã hết thời gian kẹt đảo, lượt sau sẽ đi bình thường!'
            : `Còn ${player.maroonedTurns} lượt trên Đảo hoang.`
        }`,
        player,
      );
      advanceTurn(room);
      return null;
    }

    case 'sell_asset': {
      if (prompt.type !== 'liquidation') return 'Không ở trạng thái thanh lý.';
      const prop = game.properties[payload.tileStt];
      const tile = TILE_BY_STT[payload.tileStt];
      if (!prop || !tile || prop.ownerId !== player.id) {
        return 'Bạn không sở hữu tài sản này.';
      }
      const value = calculatePropertySellValue(payload.tileStt, prop);
      player.cash += value;

      if (tile.type === 'city' && prop.houseLevel > 1) {
        if (prop.houseLevel === MAX_HOUSE_LEVEL && prop.landmarkIds.length > 0) {
          const removed = new Set(prop.landmarkIds);
          game.builtLandmarks = game.builtLandmarks.filter(
            (bl) => !removed.has(bl.landmarkId),
          );
          prop.landmarkIds = [];
        }
        prop.houseLevel -= 1;
        pushLog(
          room,
          'money',
          `🏚️ ${player.name} bán 1 cấp công trình tại ${tile.name} (còn Cấp ${prop.houseLevel}) thu về +${formatMoney(value)}.`,
          player,
        );
      } else {
        prop.ownerId = null;
        prop.houseLevel = 0;
        prop.eventMultiplier = 1;
        prop.landmarkIds = [];
        pushLog(
          room,
          'money',
          `📉 ${player.name} bán ${tile.name} về ngân hàng thu về +${formatMoney(value)}.`,
          player,
        );
      }

      if (player.cash >= prompt.amountOwed) {
        player.cash -= prompt.amountOwed;
        if (prompt.creditorId) {
          const creditor = room.players.find((p) => p.id === prompt.creditorId);
          if (creditor && !creditor.bankrupt) {
            creditor.cash += prompt.amountOwed;
          }
        } else {
          game.parkingPool += prompt.amountOwed;
        }
        pushLog(
          room,
          'money',
          `✅ ${player.name} đã thanh toán xong khoản nợ ${formatMoney(prompt.amountOwed)}!`,
          player,
        );
        game.activePrompt = null;
        finalizeStepOrAllowNext(room);
        return null;
      }

      const stillOwned = getPlayerOwnedProperties(game.properties, player.id);
      if (stillOwned.length === 0) {
        executeBankruptcy(room, player, prompt.creditorId, prompt.reason);
      }
      return null;
    }

    case 'declare_bankruptcy': {
      if (prompt.type !== 'liquidation') {
        return 'Không thể tuyên bố phá sản lúc này.';
      }
      executeBankruptcy(room, player, prompt.creditorId, prompt.reason);
      return null;
    }
  }
}

function applyCardEffect(
  room: RoomState,
  player: PlayerState,
  card: CardDefinition,
  decks: RoomDecks,
): void {
  const game = room.game!;
  switch (card.effect) {
    case 'money_delta': {
      const amount = card.amount ?? 0;
      if (amount >= 0) {
        player.cash += amount;
        pushLog(
          room,
          'money',
          `💰 ${player.name} nhận +${formatMoney(amount)} từ thẻ "${card.title}".`,
          player,
        );
        finalizeStepOrAllowNext(room);
      } else {
        const paid = chargePlayer(
          room,
          player,
          Math.abs(amount),
          null,
          `Thẻ "${card.title}"`,
          true,
        );
        if (paid) finalizeStepOrAllowNext(room);
      }
      return;
    }

    case 'collect_all': {
      const perPlayer = card.amount ?? 50;
      let total = 0;
      for (const other of room.players) {
        if (other.id === player.id || other.bankrupt) continue;
        const paid = Math.min(other.cash, perPlayer);
        other.cash -= paid;
        total += paid;
      }
      player.cash += total;
      pushLog(
        room,
        'money',
        `🎁 ${player.name} thu tổng cộng +${formatMoney(total)} từ các người chơi khác!`,
        player,
      );
      finalizeStepOrAllowNext(room);
      return;
    }

    case 'pay_all': {
      const perPlayer = card.amount ?? 50;
      const others = room.players.filter(
        (p) => p.id !== player.id && !p.bankrupt,
      );
      const total = perPlayer * others.length;
      if (player.cash >= total) {
        player.cash -= total;
        for (const other of others) {
          other.cash += perPlayer;
        }
        pushLog(
          room,
          'money',
          `🤝 ${player.name} trả mỗi người chơi ${formatMoney(perPlayer)} (tổng ${formatMoney(total)}).`,
          player,
        );
        finalizeStepOrAllowNext(room);
      } else {
        chargePlayer(room, player, total, null, `Thẻ "${card.title}"`, true);
      }
      return;
    }

    case 'move_to_tile': {
      const targetStt = card.targetStt ?? 1;
      movePlayerToStt(room, player, targetStt, true, decks);
      return;
    }

    case 'move_steps': {
      movePlayerSteps(room, player, card.steps ?? 0, decks);
      return;
    }

    case 'go_to_deserted': {
      sendPlayerToDesertedIsland(room, player, `Thẻ "${card.title}"`);
      finalizeStepOrAllowNext(room);
      return;
    }

    case 'escape_island_card': {
      player.escapeCards += 1;
      pushLog(
        room,
        'card',
        `🎫 ${player.name} nhận 1 Thẻ Miễn ra tù (hiện có ${player.escapeCards}).`,
        player,
      );
      finalizeStepOrAllowNext(room);
      return;
    }

    case 'build_discount_voucher': {
      player.buildDiscountVouchers += 1;
      pushLog(
        room,
        'card',
        `🏷️ ${player.name} nhận 1 Phiếu giảm giá xây dựng -50% (hiện có ${player.buildDiscountVouchers}).`,
        player,
      );
      finalizeStepOrAllowNext(room);
      return;
    }

    case 'property_maintenance': {
      let houses = 0;
      let hotels = 0;
      for (const prop of Object.values(game.properties)) {
        if (prop.ownerId === player.id) {
          if (prop.houseLevel === MAX_HOUSE_LEVEL) {
            hotels += 1;
          } else if (prop.houseLevel > 0) {
            houses += prop.houseLevel;
          }
        }
      }
      const total =
        houses * (card.perHouse ?? 45) + hotels * (card.perHotel ?? 90);
      if (total === 0) {
        pushLog(
          room,
          'action',
          `${player.name} chưa có nhà hay khách sạn cần sửa chữa (0K).`,
          player,
        );
        finalizeStepOrAllowNext(room);
        return;
      }
      const paid = chargePlayer(
        room,
        player,
        total,
        null,
        `Phí sửa chữa (${houses} nhà, ${hotels} biểu tượng/khách sạn)`,
        true,
      );
      if (paid) finalizeStepOrAllowNext(room);
      return;
    }
  }
}

export function handleUseHeldCard(
  room: RoomState,
  playerId: string,
  cardIndex: number,
  decks: RoomDecks,
): string | null {
  const game = room.game;
  if (!game || room.status !== 'playing') return 'Trận đấu không hoạt động.';
  const player = room.players.find((p) => p.id === playerId);
  if (!player || player.bankrupt) return 'Người chơi không hợp lệ.';

  player.heldCards = player.heldCards ?? [];
  if (
    !Number.isInteger(cardIndex) ||
    cardIndex < 0 ||
    cardIndex >= player.heldCards.length
  ) {
    return 'Không tìm thấy thẻ bạn muốn sử dụng.';
  }

  const card = player.heldCards[cardIndex];

  // Emergency cash card usage during Liquidation prompt!
  if (
    game.activePrompt?.type === 'liquidation' &&
    game.activePrompt.playerId === playerId
  ) {
    const isCashCard =
      (card.effect === 'money_delta' && (card.amount ?? 0) > 0) ||
      card.effect === 'collect_all';
    if (!isCashCard) {
      return 'Khi đang thanh lý nợ, chỉ có thể dùng các thẻ cộng tiền!';
    }
    player.heldCards.splice(cardIndex, 1);
    if (card.effect === 'money_delta') {
      const amount = card.amount ?? 0;
      player.cash += amount;
      pushLog(
        room,
        'money',
        `🎴 ${player.name} kích hoạt thẻ dự phòng "${card.title}" nhận +${formatMoney(amount)}!`,
        player,
      );
    } else if (card.effect === 'collect_all') {
      const perPlayer = card.amount ?? 50;
      let total = 0;
      for (const other of room.players) {
        if (other.id === player.id || other.bankrupt) continue;
        const paid = Math.min(other.cash, perPlayer);
        other.cash -= paid;
        total += paid;
      }
      player.cash += total;
      pushLog(
        room,
        'money',
        `🎴 ${player.name} kích hoạt thẻ dự phòng "${card.title}" thu +${formatMoney(total)}!`,
        player,
      );
    }

    const liq = game.activePrompt;
    if (player.cash >= liq.amountOwed) {
      player.cash -= liq.amountOwed;
      if (liq.creditorId) {
        const creditor = room.players.find((p) => p.id === liq.creditorId);
        if (creditor && !creditor.bankrupt) {
          creditor.cash += liq.amountOwed;
        }
      } else {
        game.parkingPool += liq.amountOwed;
      }
      pushLog(
        room,
        'money',
        `✅ ${player.name} đã dùng thẻ dự phòng để thanh toán đủ khoản nợ ${formatMoney(liq.amountOwed)}!`,
        player,
      );
      game.activePrompt = null;
      finalizeStepOrAllowNext(room);
    }
    return null;
  }

  // Standard turn usage: current player before rolling dice
  const current = getCurrentPlayer(room);
  if (!current || current.id !== playerId) {
    return 'Chỉ có thể sử dụng thẻ đã giữ trong lượt của bạn.';
  }
  if (game.activePrompt) {
    return 'Vui lòng hoàn thành hành động hiện tại trước khi dùng thẻ.';
  }
  if (player.maroonedTurns > 0) {
    return 'Bạn đang ở Đảo hoang (#11), hãy thoát đảo trước khi dùng thẻ này.';
  }
  if (game.phase !== 'waiting_roll') {
    return 'Chỉ có thể dùng thẻ trước khi tung xúc xắc.';
  }

  player.heldCards.splice(cardIndex, 1);
  pushLog(
    room,
    'card',
    `🎴 ${player.name} sử dụng thẻ đã giữ: "${card.title}" (${card.badgeText})!`,
    player,
  );
  applyCardEffect(room, player, card, decks);
  return null;
}

export function handleEndTurn(room: RoomState, playerId: string): string | null {
  const game = room.game;
  if (!game || room.status !== 'playing') return 'Trận đấu không hoạt động.';
  const player = getCurrentPlayer(room);
  if (!player || player.id !== playerId) return 'Chưa đến lượt của bạn.';
  if (game.activePrompt) return 'Vui lòng hoàn thành hành động đang mở.';
  if (game.phase !== 'waiting_end_turn') {
    return 'Bạn cần tung xúc xắc trước khi kết thúc lượt.';
  }

  advanceTurn(room);
  return null;
}

export function advanceTurn(room: RoomState): void {
  const game = room.game;
  if (!game || room.status !== 'playing') return;
  if (checkWinConditions(room)) return;

  const totalPlayers = room.players.length;
  let nextIdx = game.currentPlayerIndex;
  for (let i = 0; i < totalPlayers; i++) {
    nextIdx = (nextIdx + 1) % totalPlayers;
    if (!room.players[nextIdx].bankrupt) {
      break;
    }
  }

  game.currentPlayerIndex = nextIdx;
  game.turnNumber += 1;
  game.canRollAgain = false;
  game.hasRolledThisTurn = false;
  game.activePrompt = null;
  const nextPlayer = room.players[nextIdx];
  if (nextPlayer) {
    nextPlayer.consecutiveDoubles = 0;
    if (nextPlayer.maroonedTurns > 0) {
      game.activePrompt = {
        type: 'deserted_escape',
        playerId: nextPlayer.id,
        turnsLeft: nextPlayer.maroonedTurns,
        bailCost: DESERTED_BAIL_COST,
        hasEscapeCard: nextPlayer.escapeCards > 0,
      };
      game.phase = 'resolving_action';
    } else {
      game.phase = 'waiting_roll';
    }
    pushLog(
      room,
      'system',
      `➡️ Lượt #${game.turnNumber}: Đến lượt ${nextPlayer.name}.`,
      nextPlayer,
    );
  }
}
