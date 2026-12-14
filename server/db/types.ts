import type { CharacterConfig } from '../../shared/characterData.js';
import type {
  DbQueryEnvelope,
  MatchHistoryRecord,
  PlayerStatsRecord,
  RoomState,
  StorageStatusSummary,
} from '../../shared/types.js';
import type { RoomDecks } from '../gameEngine.js';

export interface PersistedRoomRecord {
  code: string;
  status: RoomState['status'];
  state: RoomState;
  decks: RoomDecks;
  tokenMap: Record<string, string>; // playerToken -> playerId
  updatedAt: number;
}

export interface AccountRecord {
  username: string; // normalized lowercase unique handle
  displayName: string;
  passwordHash: string; // salt:scryptHex
  character: CharacterConfig;
  createdAt: number;
  updatedAt: number;
}

export interface PlayerMatchDelta {
  playerKey: string;
  displayName: string;
  avatar: string;
  character?: CharacterConfig;
  won: boolean;
  landmarksBuilt: number;
  netWorth: number;
  playedAt: number;
}

export interface DualWriteResult {
  supabaseOk: boolean;
  mongoOk: boolean;
  supabaseError?: string;
  mongoError?: string;
}

export interface StorageAdapter {
  readonly name: 'supabase' | 'mongodb';
  isConfigured(): boolean;
  init(): Promise<void>;
  ping(): Promise<{ ok: boolean; latencyMs: number; error?: string }>;
  upsertRoom(record: PersistedRoomRecord): Promise<void>;
  getRoom(code: string): Promise<PersistedRoomRecord | null>;
  deleteRoom(code: string): Promise<void>;
  listRooms(limit?: number): Promise<PersistedRoomRecord[]>;
  insertMatchHistory(record: MatchHistoryRecord): Promise<void>;
  listMatchHistory(limit?: number): Promise<MatchHistoryRecord[]>;
  applyPlayerMatchDelta(delta: PlayerMatchDelta): Promise<void>;
  listLeaderboard(limit?: number): Promise<PlayerStatsRecord[]>;
  upsertAccount(account: AccountRecord): Promise<void>;
  getAccount(username: string): Promise<AccountRecord | null>;
  close(): Promise<void>;
}

export interface IDualStorage {
  init(): Promise<void>;
  saveRoom(record: PersistedRoomRecord): Promise<DualWriteResult>;
  deleteRoom(code: string): Promise<DualWriteResult>;
  loadRoom(code: string): Promise<DbQueryEnvelope<PersistedRoomRecord | null>>;
  listRooms(limit?: number): Promise<DbQueryEnvelope<PersistedRoomRecord[]>>;
  saveMatchHistory(
    record: MatchHistoryRecord,
    playerDeltas: PlayerMatchDelta[],
  ): Promise<DualWriteResult>;
  listMatchHistory(limit?: number): Promise<DbQueryEnvelope<MatchHistoryRecord[]>>;
  listLeaderboard(limit?: number): Promise<DbQueryEnvelope<PlayerStatsRecord[]>>;
  saveAccount(account: AccountRecord): Promise<DualWriteResult>;
  getAccount(username: string): Promise<DbQueryEnvelope<AccountRecord | null>>;
  getStatus(): Promise<StorageStatusSummary>;
  close(): Promise<void>;
}
