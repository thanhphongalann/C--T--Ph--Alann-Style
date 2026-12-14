import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import {
  sanitizeCharacter,
  type CharacterConfig,
} from '../../shared/characterData.js';
import type {
  MatchHistoryRecord,
  PlayerStatsRecord,
} from '../../shared/types.js';
import type {
  AccountRecord,
  PersistedRoomRecord,
  PlayerMatchDelta,
  StorageAdapter,
} from './types.js';

export interface SupabaseAdapterConfig {
  url?: string;
  key?: string;
}

interface SupabaseRoomRow {
  code: string;
  status: PersistedRoomRecord['status'];
  state: PersistedRoomRecord['state'];
  decks: PersistedRoomRecord['decks'];
  token_map: Record<string, string>;
  updated_at: string;
}

interface SupabaseMatchRow {
  id: string;
  room_code: string;
  winner_id: string;
  winner_name: string;
  win_condition: MatchHistoryRecord['winCondition'];
  win_title: string;
  win_summary: string;
  total_turns: number;
  duration_seconds: number;
  built_landmarks_count: number;
  rankings: MatchHistoryRecord['rankings'];
  finished_at: string;
}

interface SupabasePlayerStatsRow {
  player_key: string;
  display_name: string;
  avatar: string;
  character?: CharacterConfig | null;
  games_played: number;
  wins: number;
  total_landmarks_built: number;
  best_net_worth: number;
  last_played_at: string;
}

interface SupabaseAccountRow {
  username: string;
  display_name: string;
  password_hash: string;
  character: CharacterConfig;
  created_at: string;
  updated_at: string;
}

export class SupabaseAdapter implements StorageAdapter {
  public readonly name = 'supabase' as const;
  private client: SupabaseClient | null = null;
  private url: string;
  private key: string;

  constructor(config?: SupabaseAdapterConfig) {
    this.url = (config?.url ?? process.env.SUPABASE_URL ?? '').trim();
    this.key = (
      config?.key ??
      process.env.SUPABASE_SECRET_KEY ??
      process.env.SUPABASE_SERVICE_ROLE_KEY ??
      process.env.SUPABASE_ANON_KEY ??
      ''
    ).trim();
  }

  public isConfigured(): boolean {
    return Boolean(this.url && this.key);
  }

  private getClient(): SupabaseClient {
    if (!this.isConfigured()) {
      throw new Error('Supabase chưa được cấu hình (thiếu SUPABASE_URL hoặc SUPABASE_SECRET_KEY/SERVICE_ROLE_KEY/ANON_KEY).');
    }
    if (!this.client) {
      this.client = createClient(this.url, this.key, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      });
    }
    return this.client;
  }

  public async init(): Promise<void> {
    if (!this.isConfigured()) return;
    this.getClient();
  }

  public async ping(): Promise<{ ok: boolean; latencyMs: number; error?: string }> {
    if (!this.isConfigured()) {
      return { ok: false, latencyMs: 0, error: 'Chưa cấu hình biến môi trường Supabase' };
    }
    const start = Date.now();
    try {
      const client = this.getClient();
      const { error } = await client
        .from('rooms')
        .select('code', { count: 'exact', head: true });
      if (error) {
        return { ok: false, latencyMs: Date.now() - start, error: error.message };
      }
      return { ok: true, latencyMs: Date.now() - start };
    } catch (err) {
      return {
        ok: false,
        latencyMs: Date.now() - start,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }

  public async upsertRoom(record: PersistedRoomRecord): Promise<void> {
    const client = this.getClient();
    const row: SupabaseRoomRow = {
      code: record.code,
      status: record.status,
      state: record.state,
      decks: record.decks,
      token_map: record.tokenMap,
      updated_at: new Date(record.updatedAt).toISOString(),
    };
    const { error } = await client
      .from('rooms')
      .upsert(row, { onConflict: 'code' });
    if (error) throw new Error(`Supabase upsertRoom failed: ${error.message}`);
  }

  public async getRoom(code: string): Promise<PersistedRoomRecord | null> {
    const client = this.getClient();
    const { data, error } = await client
      .from('rooms')
      .select('code, status, state, decks, token_map, updated_at')
      .eq('code', code.toUpperCase())
      .maybeSingle<SupabaseRoomRow>();

    if (error) throw new Error(`Supabase getRoom failed: ${error.message}`);
    if (!data) return null;

    return {
      code: data.code,
      status: data.status,
      state: data.state,
      decks: data.decks,
      tokenMap: data.token_map ?? {},
      updatedAt: new Date(data.updated_at).getTime(),
    };
  }

  public async deleteRoom(code: string): Promise<void> {
    const client = this.getClient();
    const { error } = await client
      .from('rooms')
      .delete()
      .eq('code', code.toUpperCase());
    if (error) throw new Error(`Supabase deleteRoom failed: ${error.message}`);
  }

  public async listRooms(limit = 20): Promise<PersistedRoomRecord[]> {
    const client = this.getClient();
    const { data, error } = await client
      .from('rooms')
      .select('code, status, state, decks, token_map, updated_at')
      .order('updated_at', { ascending: false })
      .limit(limit)
      .returns<SupabaseRoomRow[]>();

    if (error) throw new Error(`Supabase listRooms failed: ${error.message}`);
    return (data ?? []).map((row) => ({
      code: row.code,
      status: row.status,
      state: row.state,
      decks: row.decks,
      tokenMap: row.token_map ?? {},
      updatedAt: new Date(row.updated_at).getTime(),
    }));
  }

  public async insertMatchHistory(record: MatchHistoryRecord): Promise<void> {
    const client = this.getClient();
    const row: SupabaseMatchRow = {
      id: record.id,
      room_code: record.roomCode,
      winner_id: record.winnerId,
      winner_name: record.winnerName,
      win_condition: record.winCondition,
      win_title: record.winTitle,
      win_summary: record.winSummary,
      total_turns: record.totalTurns,
      duration_seconds: record.durationSeconds,
      built_landmarks_count: record.builtLandmarksCount,
      rankings: record.rankings,
      finished_at: new Date(record.finishedAt).toISOString(),
    };
    const { error } = await client
      .from('match_history')
      .upsert(row, { onConflict: 'id' });
    if (error) {
      throw new Error(`Supabase insertMatchHistory failed: ${error.message}`);
    }
  }

  public async listMatchHistory(limit = 20): Promise<MatchHistoryRecord[]> {
    const client = this.getClient();
    const { data, error } = await client
      .from('match_history')
      .select('*')
      .order('finished_at', { ascending: false })
      .limit(limit)
      .returns<SupabaseMatchRow[]>();

    if (error) {
      throw new Error(`Supabase listMatchHistory failed: ${error.message}`);
    }
    return (data ?? []).map((row) => ({
      id: row.id,
      roomCode: row.room_code,
      winnerId: row.winner_id,
      winnerName: row.winner_name,
      winCondition: row.win_condition,
      winTitle: row.win_title,
      winSummary: row.win_summary,
      totalTurns: row.total_turns,
      durationSeconds: row.duration_seconds,
      builtLandmarksCount: row.built_landmarks_count,
      rankings: row.rankings ?? [],
      finishedAt: new Date(row.finished_at).getTime(),
    }));
  }

  public async applyPlayerMatchDelta(delta: PlayerMatchDelta): Promise<void> {
    const client = this.getClient();
    const { data: existing, error: fetchErr } = await client
      .from('player_stats')
      .select('*')
      .eq('player_key', delta.playerKey)
      .maybeSingle<SupabasePlayerStatsRow>();

    if (fetchErr) {
      throw new Error(`Supabase fetch player_stats failed: ${fetchErr.message}`);
    }

    const nextRow: SupabasePlayerStatsRow = {
      player_key: delta.playerKey,
      display_name: delta.displayName,
      avatar: delta.avatar,
      character: delta.character ?? existing?.character ?? null,
      games_played: (existing?.games_played ?? 0) + 1,
      wins: (existing?.wins ?? 0) + (delta.won ? 1 : 0),
      total_landmarks_built:
        (existing?.total_landmarks_built ?? 0) + delta.landmarksBuilt,
      best_net_worth: Math.max(existing?.best_net_worth ?? 0, delta.netWorth),
      last_played_at: new Date(delta.playedAt).toISOString(),
    };

    const { error } = await client
      .from('player_stats')
      .upsert(nextRow, { onConflict: 'player_key' });
    if (error) {
      throw new Error(`Supabase upsert player_stats failed: ${error.message}`);
    }
  }

  public async listLeaderboard(limit = 20): Promise<PlayerStatsRecord[]> {
    const client = this.getClient();
    const { data, error } = await client
      .from('player_stats')
      .select('*')
      .order('wins', { ascending: false })
      .order('best_net_worth', { ascending: false })
      .limit(limit)
      .returns<SupabasePlayerStatsRow[]>();

    if (error) {
      throw new Error(`Supabase listLeaderboard failed: ${error.message}`);
    }

    return (data ?? []).map((row) => ({
      playerKey: row.player_key,
      displayName: row.display_name,
      avatar: row.avatar,
      character: row.character ? sanitizeCharacter(row.character) : undefined,
      gamesPlayed: row.games_played,
      wins: row.wins,
      totalLandmarksBuilt: row.total_landmarks_built,
      bestNetWorth: row.best_net_worth,
      lastPlayedAt: new Date(row.last_played_at).getTime(),
    }));
  }

  public async upsertAccount(account: AccountRecord): Promise<void> {
    const client = this.getClient();
    const row: SupabaseAccountRow = {
      username: account.username.toLowerCase(),
      display_name: account.displayName,
      password_hash: account.passwordHash,
      character: sanitizeCharacter(account.character),
      created_at: new Date(account.createdAt).toISOString(),
      updated_at: new Date(account.updatedAt).toISOString(),
    };
    const { error } = await client
      .from('accounts')
      .upsert(row, { onConflict: 'username' });
    if (error) {
      throw new Error(`Supabase upsertAccount failed: ${error.message}`);
    }
  }

  public async getAccount(username: string): Promise<AccountRecord | null> {
    const client = this.getClient();
    const { data, error } = await client
      .from('accounts')
      .select('*')
      .eq('username', username.toLowerCase())
      .maybeSingle<SupabaseAccountRow>();
    if (error) {
      throw new Error(`Supabase getAccount failed: ${error.message}`);
    }
    if (!data) return null;
    return {
      username: data.username,
      displayName: data.display_name,
      passwordHash: data.password_hash,
      character: sanitizeCharacter(data.character),
      createdAt: new Date(data.created_at).getTime(),
      updatedAt: new Date(data.updated_at).getTime(),
    };
  }

  public async close(): Promise<void> {
    this.client = null;
  }
}
