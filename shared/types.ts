import type { CharacterConfig } from './characterData.js';

export type TileType =
  | 'start'
  | 'city'
  | 'island'
  | 'chance'
  | 'community'
  | 'tax'
  | 'deserted_island'
  | 'go_to_deserted'
  | 'festival'
  | 'travel';

export type IslandId = 'island-1' | 'island-2' | 'island-3' | 'island-4';
export type ColorGroupId =
  | 'teal'
  | 'sky'
  | 'pink'
  | 'orange'
  | 'red'
  | 'yellow'
  | 'green'
  | 'purple';
export type BoardEdge = 'bottom' | 'left' | 'top' | 'right';
export type LandmarkRegion = 'Miền Bắc' | 'Miền Trung' | 'Miền Nam';
export type LandmarkDifficulty = 'Dễ' | 'Trung bình';

export interface GridCoord {
  row: number; // 0..10 (0 is top, 10 is bottom)
  col: number; // 0..10 (0 is left, 10 is right)
  edge: BoardEdge;
  isPhysicalCorner: boolean;
}

export interface TileDefinition {
  stt: number; // 1..40
  index: number; // 0..39
  name: string; // e.g. 'Hà Nội', 'Đà Nẵng', 'Sự kiện', 'Du lịch'
  shortName: string;
  categoryLabel: string; // 'Góc', 'Miền Bắc', 'Miền Trung', 'Miền Nam', 'Đảo', ...
  groupLabel: string; // e.g. 'Khuê Văn Các', 'Đảo 1', '-'
  functionDesc: string;
  type: TileType;
  islandId?: IslandId;
  landmarkId?: string; // Links city tile directly to one of the 22 Vietnamese landmarks
  region?: LandmarkRegion;
  colorGroup?: ColorGroupId;
  isSpecialTile: boolean; // True for 4 corners (#1, #11, #21, #31) & #30
  price?: number;
  baseRent?: number;
  houseCost?: number;
  taxAmount?: number;
  assetSlotId: string;
  grid: GridCoord;
}

export interface LandmarkDefinition {
  id: string;
  stt: number; // 1..22
  region: LandmarkRegion;
  province: string;
  name: string;
  visualDesc: string;
  difficulty: LandmarkDifficulty;
  buildCost: number;
  rentBonus: number;
  assetValue: number;
  assetSlotId: string; // Future artwork binding key e.g. 'landmark-01'
  placeholderGlyph: string;
}

export interface BuiltLandmarkInstance {
  landmarkId: string;
  tileStt: number; // City tile STT where the landmark monument was completed (Lv 4)
  builtByPlayerId: string;
  builtAtTurn: number;
}

export interface PropertyState {
  tileStt: number;
  ownerId: string | null;
  houseLevel: number; // 0..4 for city (1-3 = nhà, 4 = Biểu tượng / Kỳ quan tỉnh!)
  eventMultiplier: number; // 1 = normal, 2 = Sự kiện x2, 4 = Sự kiện x4!
  landmarkIds: string[]; // Contains city's landmarkId once houseLevel === 4
}

export type CardDeckType = 'chance' | 'community';

export type CardEffectType =
  | 'money_delta'
  | 'collect_all'
  | 'pay_all'
  | 'move_to_tile'
  | 'move_steps'
  | 'go_to_deserted'
  | 'escape_island_card'
  | 'build_discount_voucher'
  | 'property_maintenance';

export type CardTheme = 'reward' | 'penalty' | 'move' | 'warn' | 'danger' | 'special';

export type CardArtKey =
  | 'reward'
  | 'fine'
  | 'go'
  | 'move'
  | 'back3'
  | 'jail'
  | 'escape'
  | 'repair'
  | 'collect_all'
  | 'pay_all'
  | 'community_money'
  | 'community_voucher';

export interface CardDefinition {
  id: string;
  deck: CardDeckType;
  title: string;
  effectLabel: string; // Short effect line matching design table
  description: string;
  badgeText: string; // Clear impact badge e.g. '+250K', 'LÙI 3 Ô', 'GIỮ THẺ'
  theme: CardTheme;
  artKey: CardArtKey;
  effect: CardEffectType;
  amount?: number;
  targetStt?: number;
  steps?: number;
  perHouse?: number;
  perHotel?: number;
  perLandmark?: number;
}

export type WinConditionType =
  | 'four_islands'
  | 'three_color_sets'
  | 'last_standing';

export interface WinResult {
  winnerId: string;
  winnerName: string;
  condition: WinConditionType;
  title: string;
  summary: string;
  rankings: Array<{
    playerId: string;
    name: string;
    color: string;
    cash: number;
    netWorth: number;
    islandsCount: number;
    colorPairsCount: number;
    landmarksCount: number;
    bankrupt: boolean;
  }>;
}

export interface PlayerState {
  id: string;
  name: string;
  avatar: string;
  character: CharacterConfig;
  isBot?: boolean;
  accountUsername?: string;
  color: string;
  connected: boolean;
  isHost: boolean;
  ready: boolean;
  position: number; // 0..39 (index, stt = position + 1)
  cash: number;
  bankrupt: boolean;
  lapsCompleted?: number;
  maroonedTurns: number; // >0 means stuck on Đảo hoang / Nhà tù (#11)
  escapeCards: number;
  buildDiscountVouchers: number; // 50% off next landmark/house build
  heldCards: CardDefinition[]; // Beneficial Chance/Community cards saved to use later
  consecutiveDoubles: number;
}

export interface RoomSettings {
  maxPlayers: number;
  startingCash: number;
  passGoBonus: number;
}

export type TurnPhase =
  | 'waiting_roll'
  | 'rolling'
  | 'resolving_action'
  | 'waiting_end_turn';

export type ActionPrompt =
  | {
      type: 'buy_island';
      playerId: string;
      tileStt: number;
      islandId: IslandId;
      price: number;
    }
  | {
      type: 'takeover_island';
      playerId: string;
      tileStt: number;
      islandId: IslandId;
      ownerId: string;
      rentPaid: number;
      takeoverCost: number;
    }
  | {
      type: 'buy_city';
      playerId: string;
      tileStt: number;
      price: number;
      canBuyLevel3?: boolean;
    }
  | {
      type: 'takeover_city';
      playerId: string;
      tileStt: number;
      ownerId: string;
      rentPaid: number;
      takeoverCost: number;
    }
  | {
      type: 'upgrade_city';
      playerId: string;
      tileStt: number;
      currentLevel: number;
      upgradeCost: number;
      discountedCost?: number;
      hasFullColorSet: boolean;
      canUpgradeToLevel3?: boolean;
    }
  | {
      type: 'festival_select';
      playerId: string;
      tileStt: number;
      eligibleTileStts: number[];
      buildableCityStts: number[];
    }
  | {
      type: 'travel_select';
      playerId: string;
      tileStt: number;
    }
  | {
      type: 'card_reveal';
      playerId: string;
      card: CardDefinition;
      resultText: string;
    }
  | {
      type: 'deserted_escape';
      playerId: string;
      turnsLeft: number;
      bailCost: number;
      hasEscapeCard: boolean;
    }
  | {
      type: 'jail_card_offer';
      playerId: string;
      escapeCardsCount: number;
      reason: string;
    }
  | {
      type: 'liquidation';
      playerId: string;
      amountOwed: number;
      creditorId: string | null; // null = bank
      reason: string;
    };

export interface DiceState {
  die1: number;
  die2: number;
  isDouble: boolean;
  rollCount: number; // Increments every roll to trigger 3D CSS animation cleanly
  rolledByPlayerId: string | null;
}

export interface LogEntry {
  id: string;
  timestamp: number;
  kind: 'system' | 'action' | 'money' | 'landmark' | 'island' | 'card' | 'chat';
  playerId?: string;
  playerName?: string;
  playerColor?: string;
  text: string;
}

export interface StartBonusEvent {
  seq: number;
  playerId: string;
  amount: number;
  mode: 'pass' | 'land';
}

export interface GameState {
  phase: TurnPhase;
  turnNumber: number;
  currentPlayerIndex: number;
  dice: DiceState;
  moveSeq: number; // Increments on every movement (dice, card, port sail, jail)
  lastMovedPlayerId: string | null;
  lastMoveFrom: number | null; // Starting tile index before lastMovePath
  lastMovePath: number[]; // Sequence of tile indices for step-by-step hop animation
  lastStartBonus?: StartBonusEvent | null;
  parkingPool: number;
  properties: Record<number, PropertyState>; // Keyed by tile STT (1..40)
  builtLandmarks: BuiltLandmarkInstance[];
  activePrompt: ActionPrompt | null;
  canRollAgain: boolean;
  hasRolledThisTurn?: boolean;
  startedAt: number;
  winner: WinResult | null;
}

export interface RoomState {
  code: string;
  status: 'lobby' | 'playing' | 'finished';
  hostId: string;
  settings: RoomSettings;
  players: PlayerState[];
  game: GameState | null;
  logs: LogEntry[];
  createdAt: number;
}

export interface CreateRoomPayload {
  playerName: string;
  avatar: string;
  character?: CharacterConfig;
  accountUsername?: string;
  vsComputer?: boolean;
  playerToken: string;
}

export interface JoinRoomPayload {
  roomCode: string;
  playerName: string;
  avatar: string;
  character?: CharacterConfig;
  accountUsername?: string;
  playerToken: string;
}

export interface ReconnectRoomPayload {
  roomCode: string;
  playerToken: string;
}

export type ActionResponsePayload =
  | { kind: 'buy_island'; accept: boolean }
  | { kind: 'takeover_island'; accept: boolean }
  | { kind: 'buy_city'; accept: boolean; targetLevel?: 1 | 3 }
  | { kind: 'takeover_city'; accept: boolean }
  | {
      kind: 'upgrade_city';
      accept: boolean;
      useVoucher?: boolean;
      targetLevel?: number;
    }
  | {
      kind: 'festival_select';
      mode?: 'festival' | 'build_landmark';
      targetStt?: number;
      useVoucher?: boolean;
      skip?: boolean;
    }
  | { kind: 'travel_select'; targetStt?: number; skip?: boolean }
  | { kind: 'card_ack'; keep?: boolean }
  | { kind: 'deserted_escape'; method: 'roll' | 'pay_bail' | 'use_card' }
  | { kind: 'jail_card_offer'; useCard: boolean }
  | { kind: 'sell_asset'; tileStt: number }
  | { kind: 'declare_bankruptcy' };

export interface ServerToClientEvents {
  room_state: (state: RoomState) => void;
  room_error: (payload: { message: string }) => void;
  you_joined: (payload: { roomCode: string; playerId: string }) => void;
  room_left: () => void;
}

export interface ClientToServerEvents {
  create_room: (payload: CreateRoomPayload) => void;
  join_room: (payload: JoinRoomPayload) => void;
  reconnect_room: (payload: ReconnectRoomPayload) => void;
  leave_room: () => void;
  toggle_ready: () => void;
  update_settings: (settings: Partial<RoomSettings>) => void;
  update_profile: (payload: {
    name?: string;
    avatar?: string;
    color?: string;
    character?: CharacterConfig;
  }) => void;
  kick_player: (payload: { targetPlayerId: string }) => void;
  start_game: () => void;
  roll_dice: () => void;
  submit_action: (payload: ActionResponsePayload) => void;
  use_held_card: (payload: { cardIndex: number }) => void;
  end_turn: () => void;
  send_chat: (payload: { text: string }) => void;
  rematch_lobby: () => void;
}

/* =====================================================
   PERSISTENCE & ANALYTICS TYPES (SUPABASE + MONGODB)
===================================================== */
export type DbReadSource = 'supabase' | 'mongodb' | 'memory' | 'none';

export interface MatchHistoryRecord {
  id: string;
  roomCode: string;
  winnerId: string;
  winnerName: string;
  winCondition: WinConditionType;
  winTitle: string;
  winSummary: string;
  totalTurns: number;
  durationSeconds: number;
  builtLandmarksCount: number;
  rankings: WinResult['rankings'];
  finishedAt: number;
}

export interface AccountPublicProfile {
  username: string;
  displayName: string;
  character: CharacterConfig;
  createdAt: number;
  updatedAt: number;
}

export interface PlayerStatsRecord {
  playerKey: string;
  displayName: string;
  avatar: string;
  character?: CharacterConfig;
  gamesPlayed: number;
  wins: number;
  totalLandmarksBuilt: number;
  bestNetWorth: number;
  lastPlayedAt: number;
}

export interface StorageAdapterStatus {
  configured: boolean;
  connected: boolean;
  latencyMs: number | null;
  lastError: string | null;
  writesSucceeded: number;
  writesFailed: number;
  readsServed: number;
}

export interface StorageStatusSummary {
  mode: 'dual-parallel' | 'supabase-only' | 'mongodb-only' | 'memory-only';
  readPolicy: 'supabase-first-fallback-mongodb';
  fallbackCount: number;
  supabase: StorageAdapterStatus;
  mongodb: StorageAdapterStatus;
}

export interface DbQueryEnvelope<T> {
  data: T;
  source: DbReadSource;
  fallbackUsed: boolean;
  latencyMs: number;
  supabaseError?: string;
  mongoError?: string;
}

