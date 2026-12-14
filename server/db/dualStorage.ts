import type {
  DbQueryEnvelope,
  MatchHistoryRecord,
  PlayerStatsRecord,
  StorageAdapterStatus,
  StorageStatusSummary,
} from '../../shared/types.js';
import type {
  AccountRecord,
  DualWriteResult,
  IDualStorage,
  PersistedRoomRecord,
  PlayerMatchDelta,
  StorageAdapter,
} from './types.js';

export interface DualStorageOptions {
  readTimeoutMs?: number;
  writeTimeoutMs?: number;
}

function getErrorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  label: string,
): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  const timeoutPromise = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      reject(new Error(`${label} timeout sau ${timeoutMs}ms`));
    }, timeoutMs);
  });
  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/**
 * DualStorage orchestrates:
 * 1. PARALLEL DUAL-WRITE to Supabase + MongoDB simultaneously (`Promise.allSettled`).
 * 2. PRIMARY-FALLBACK READ: queries Supabase first; if Supabase errors, times out,
 *    is unconfigured, or misses a record (e.g. written during an outage), automatically
 *    falls back to MongoDB and can self-heal missing rooms back into Supabase.
 */
export class DualStorage implements IDualStorage {
  private supabase: StorageAdapter;
  private mongodb: StorageAdapter;
  private readTimeoutMs: number;
  private writeTimeoutMs: number;

  private metrics: {
    fallbackCount: number;
    supabase: StorageAdapterStatus;
    mongodb: StorageAdapterStatus;
  };

  // Per-room latest-wins queue so concurrent mutations never overwrite newer state out-of-order
  private roomWriteInFlight = new Set<string>();
  private roomWritePending = new Map<string, PersistedRoomRecord>();
  // In-memory account store fallback when running locally before .env is configured
  private memoryAccounts = new Map<string, AccountRecord>();

  constructor(
    supabase: StorageAdapter,
    mongodb: StorageAdapter,
    options?: DualStorageOptions,
  ) {
    this.supabase = supabase;
    this.mongodb = mongodb;
    this.readTimeoutMs =
      options?.readTimeoutMs ?? Number(process.env.DB_READ_TIMEOUT_MS ?? 3500);
    this.writeTimeoutMs =
      options?.writeTimeoutMs ?? Number(process.env.DB_WRITE_TIMEOUT_MS ?? 5000);

    this.metrics = {
      fallbackCount: 0,
      supabase: {
        configured: supabase.isConfigured(),
        connected: false,
        latencyMs: null,
        lastError: null,
        writesSucceeded: 0,
        writesFailed: 0,
        readsServed: 0,
      },
      mongodb: {
        configured: mongodb.isConfigured(),
        connected: false,
        latencyMs: null,
        lastError: null,
        writesSucceeded: 0,
        writesFailed: 0,
        readsServed: 0,
      },
    };
  }

  public async init(): Promise<void> {
    const tasks: Array<Promise<void>> = [];

    if (this.supabase.isConfigured()) {
      tasks.push(
        withTimeout(this.supabase.init(), this.writeTimeoutMs, 'Supabase init')
          .then(async () => {
            const p = await withTimeout(
              this.supabase.ping(),
              this.readTimeoutMs,
              'Supabase ping',
            );
            this.metrics.supabase.connected = p.ok;
            this.metrics.supabase.latencyMs = p.latencyMs;
            this.metrics.supabase.lastError = p.error ?? null;
          })
          .catch((err) => {
            this.metrics.supabase.connected = false;
            this.metrics.supabase.lastError = getErrorMessage(err);
            console.warn(
              `[DualStorage] Supabase khởi tạo thất bại (sẽ tự dự phòng bằng MongoDB): ${this.metrics.supabase.lastError}`,
            );
          }),
      );
    }

    if (this.mongodb.isConfigured()) {
      tasks.push(
        withTimeout(this.mongodb.init(), this.writeTimeoutMs, 'MongoDB init')
          .then(async () => {
            const p = await withTimeout(
              this.mongodb.ping(),
              this.readTimeoutMs,
              'MongoDB ping',
            );
            this.metrics.mongodb.connected = p.ok;
            this.metrics.mongodb.latencyMs = p.latencyMs;
            this.metrics.mongodb.lastError = p.error ?? null;
          })
          .catch((err) => {
            this.metrics.mongodb.connected = false;
            this.metrics.mongodb.lastError = getErrorMessage(err);
            console.warn(
              `[DualStorage] MongoDB khởi tạo thất bại: ${this.metrics.mongodb.lastError}`,
            );
          }),
      );
    }

    await Promise.allSettled(tasks);
  }

  private async runParallelWrite(
    label: string,
    supabaseOp: () => Promise<void>,
    mongoOp: () => Promise<void>,
  ): Promise<DualWriteResult> {
    const supaConfigured = this.supabase.isConfigured();
    const mongoConfigured = this.mongodb.isConfigured();

    const [supaRes, mongoRes] = await Promise.allSettled([
      supaConfigured
        ? withTimeout(supabaseOp(), this.writeTimeoutMs, `Supabase ${label}`)
        : Promise.reject(new Error('Supabase chưa cấu hình')),
      mongoConfigured
        ? withTimeout(mongoOp(), this.writeTimeoutMs, `MongoDB ${label}`)
        : Promise.reject(new Error('MongoDB chưa cấu hình')),
    ]);

    let supabaseOk = false;
    let supabaseError: string | undefined;
    if (supaRes.status === 'fulfilled') {
      supabaseOk = true;
      this.metrics.supabase.connected = true;
      this.metrics.supabase.lastError = null;
      this.metrics.supabase.writesSucceeded += 1;
    } else if (supaConfigured) {
      supabaseError = getErrorMessage(supaRes.reason);
      this.metrics.supabase.lastError = supabaseError;
      this.metrics.supabase.writesFailed += 1;
      console.warn(`[DualStorage] Ghi Supabase (${label}) thất bại: ${supabaseError}`);
    }

    let mongoOk = false;
    let mongoError: string | undefined;
    if (mongoRes.status === 'fulfilled') {
      mongoOk = true;
      this.metrics.mongodb.connected = true;
      this.metrics.mongodb.lastError = null;
      this.metrics.mongodb.writesSucceeded += 1;
    } else if (mongoConfigured) {
      mongoError = getErrorMessage(mongoRes.reason);
      this.metrics.mongodb.lastError = mongoError;
      this.metrics.mongodb.writesFailed += 1;
      console.warn(`[DualStorage] Ghi MongoDB (${label}) thất bại: ${mongoError}`);
    }

    return { supabaseOk, mongoOk, supabaseError, mongoError };
  }

  private async readSupabaseFirstFallbackMongo<T>(
    label: string,
    supabaseOp: () => Promise<T>,
    mongoOp: () => Promise<T>,
    isMissingOrEmpty: (val: T) => boolean,
    emptyFallback: T,
    onBackfillSupabase?: (valueFromMongo: T) => Promise<void>,
  ): Promise<DbQueryEnvelope<T>> {
    const start = Date.now();
    let supabaseError: string | undefined;
    let supabaseAttempted = false;
    let supabaseHealthy = false;
    let supabaseEmptyResult: T | undefined;

    // STEP 1: Always query Supabase FIRST
    if (this.supabase.isConfigured()) {
      supabaseAttempted = true;
      try {
        const supaData = await withTimeout(
          supabaseOp(),
          this.readTimeoutMs,
          `Supabase ${label}`,
        );
        this.metrics.supabase.connected = true;
        this.metrics.supabase.lastError = null;
        supabaseHealthy = true;

        if (!isMissingOrEmpty(supaData)) {
          this.metrics.supabase.readsServed += 1;
          return {
            data: supaData,
            source: 'supabase',
            fallbackUsed: false,
            latencyMs: Date.now() - start,
          };
        }
        // Supabase succeeded but returned null/empty — check MongoDB in case data was written during a Supabase outage
        supabaseEmptyResult = supaData;
      } catch (err) {
        supabaseError = getErrorMessage(err);
        this.metrics.supabase.connected = false;
        this.metrics.supabase.lastError = supabaseError;
        console.warn(
          `[DualStorage] Truy vấn Supabase (${label}) lỗi (${supabaseError}) → chuyển sang MongoDB!`,
        );
      }
    }

    // STEP 2: Fallback to MongoDB
    let mongoError: string | undefined;
    if (this.mongodb.isConfigured()) {
      try {
        const mongoData = await withTimeout(
          mongoOp(),
          this.readTimeoutMs,
          `MongoDB ${label}`,
        );
        this.metrics.mongodb.connected = true;
        this.metrics.mongodb.lastError = null;

        const hasData = !isMissingOrEmpty(mongoData);
        if (hasData || supabaseError || !supabaseAttempted) {
          this.metrics.mongodb.readsServed += 1;
          const fallbackUsed = supabaseAttempted;
          if (fallbackUsed) this.metrics.fallbackCount += 1;

          // Self-heal missing record back to Supabase if Supabase was healthy
          if (hasData && supabaseHealthy && onBackfillSupabase) {
            onBackfillSupabase(mongoData).catch(() => {});
          }

          return {
            data: mongoData,
            source: 'mongodb',
            fallbackUsed,
            latencyMs: Date.now() - start,
            supabaseError,
          };
        }
      } catch (err) {
        mongoError = getErrorMessage(err);
        this.metrics.mongodb.connected = false;
        this.metrics.mongodb.lastError = mongoError;
        console.warn(`[DualStorage] Dự phòng MongoDB (${label}) lỗi: ${mongoError}`);
      }
    }

    // If Supabase succeeded cleanly with empty result and MongoDB also had nothing
    if (supabaseHealthy && supabaseEmptyResult !== undefined) {
      this.metrics.supabase.readsServed += 1;
      return {
        data: supabaseEmptyResult,
        source: 'supabase',
        fallbackUsed: false,
        latencyMs: Date.now() - start,
        mongoError,
      };
    }

    return {
      data: emptyFallback,
      source: 'none',
      fallbackUsed: supabaseAttempted,
      latencyMs: Date.now() - start,
      supabaseError,
      mongoError,
    };
  }

  public async saveRoom(record: PersistedRoomRecord): Promise<DualWriteResult> {
    const code = record.code.toUpperCase();
    // Coalesce rapid updates for the same room so writes stay ordered
    if (this.roomWriteInFlight.has(code)) {
      this.roomWritePending.set(code, record);
      return { supabaseOk: true, mongoOk: true };
    }

    this.roomWriteInFlight.add(code);
    let lastResult: DualWriteResult = { supabaseOk: false, mongoOk: false };
    let current: PersistedRoomRecord | undefined = record;

    try {
      while (current) {
        const snapshot = current;
        lastResult = await this.runParallelWrite(
          `saveRoom:${code}`,
          () => this.supabase.upsertRoom(snapshot),
          () => this.mongodb.upsertRoom(snapshot),
        );
        current = this.roomWritePending.get(code);
        this.roomWritePending.delete(code);
      }
    } finally {
      this.roomWriteInFlight.delete(code);
    }
    return lastResult;
  }

  public async deleteRoom(code: string): Promise<DualWriteResult> {
    const upper = code.toUpperCase();
    this.roomWritePending.delete(upper);
    return this.runParallelWrite(
      `deleteRoom:${upper}`,
      () => this.supabase.deleteRoom(upper),
      () => this.mongodb.deleteRoom(upper),
    );
  }

  public async loadRoom(
    code: string,
  ): Promise<DbQueryEnvelope<PersistedRoomRecord | null>> {
    const upper = code.toUpperCase();
    return this.readSupabaseFirstFallbackMongo<PersistedRoomRecord | null>(
      `loadRoom:${upper}`,
      () => this.supabase.getRoom(upper),
      () => this.mongodb.getRoom(upper),
      (val) => val === null,
      null,
      async (foundInMongo) => {
        if (foundInMongo) {
          await this.supabase.upsertRoom(foundInMongo);
        }
      },
    );
  }

  public async listRooms(
    limit = 20,
  ): Promise<DbQueryEnvelope<PersistedRoomRecord[]>> {
    return this.readSupabaseFirstFallbackMongo<PersistedRoomRecord[]>(
      'listRooms',
      () => this.supabase.listRooms(limit),
      () => this.mongodb.listRooms(limit),
      (arr) => arr.length === 0,
      [],
    );
  }

  public async saveMatchHistory(
    record: MatchHistoryRecord,
    playerDeltas: PlayerMatchDelta[],
  ): Promise<DualWriteResult> {
    return this.runParallelWrite(
      `saveMatch:${record.roomCode}`,
      async () => {
        await this.supabase.insertMatchHistory(record);
        for (const delta of playerDeltas) {
          await this.supabase.applyPlayerMatchDelta(delta);
        }
      },
      async () => {
        await this.mongodb.insertMatchHistory(record);
        for (const delta of playerDeltas) {
          await this.mongodb.applyPlayerMatchDelta(delta);
        }
      },
    );
  }

  public async listMatchHistory(
    limit = 20,
  ): Promise<DbQueryEnvelope<MatchHistoryRecord[]>> {
    return this.readSupabaseFirstFallbackMongo<MatchHistoryRecord[]>(
      'listMatchHistory',
      () => this.supabase.listMatchHistory(limit),
      () => this.mongodb.listMatchHistory(limit),
      (arr) => arr.length === 0,
      [],
    );
  }

  public async listLeaderboard(
    limit = 20,
  ): Promise<DbQueryEnvelope<PlayerStatsRecord[]>> {
    return this.readSupabaseFirstFallbackMongo<PlayerStatsRecord[]>(
      'listLeaderboard',
      () => this.supabase.listLeaderboard(limit),
      () => this.mongodb.listLeaderboard(limit),
      (arr) => arr.length === 0,
      [],
    );
  }

  public async saveAccount(account: AccountRecord): Promise<DualWriteResult> {
    const normalized: AccountRecord = {
      ...account,
      username: account.username.toLowerCase(),
    };
    const result = await this.runParallelWrite(
      `saveAccount:${normalized.username}`,
      () => this.supabase.upsertAccount(normalized),
      () => this.mongodb.upsertAccount(normalized),
    );
    const memoryOnly = !this.supabase.isConfigured() && !this.mongodb.isConfigured();
    if (memoryOnly || result.supabaseOk || result.mongoOk) {
      this.memoryAccounts.set(normalized.username, structuredClone(normalized));
    }
    return result;
  }

  public async getAccount(
    username: string,
  ): Promise<DbQueryEnvelope<AccountRecord | null>> {
    const key = username.trim().toLowerCase();
    if (!this.supabase.isConfigured() && !this.mongodb.isConfigured()) {
      const mem = this.memoryAccounts.get(key) ?? null;
      return {
        data: mem ? structuredClone(mem) : null,
        source: 'memory',
        fallbackUsed: false,
        latencyMs: 0,
      };
    }

    const res = await this.readSupabaseFirstFallbackMongo<AccountRecord | null>(
      `getAccount:${key}`,
      () => this.supabase.getAccount(key),
      () => this.mongodb.getAccount(key),
      (val) => val === null,
      null,
      async (foundInMongo) => {
        if (foundInMongo) {
          await this.supabase.upsertAccount(foundInMongo);
        }
      },
    );

    if (res.data) {
      this.memoryAccounts.set(key, structuredClone(res.data));
      return res;
    }

    if (res.source === 'none') {
      const mem = this.memoryAccounts.get(key) ?? null;
      if (mem) {
        return {
          ...res,
          data: structuredClone(mem),
          source: 'memory',
        };
      }
    }
    return res;
  }

  public async getStatus(): Promise<StorageStatusSummary> {
    const [supaPing, mongoPing] = await Promise.all([
      this.supabase.isConfigured()
        ? withTimeout(this.supabase.ping(), this.readTimeoutMs, 'Supabase ping').catch(
            (err) => ({ ok: false, latencyMs: this.readTimeoutMs, error: getErrorMessage(err) }),
          )
        : Promise.resolve({ ok: false, latencyMs: 0, error: 'Chưa cấu hình SUPABASE_URL/KEY' }),
      this.mongodb.isConfigured()
        ? withTimeout(this.mongodb.ping(), this.readTimeoutMs, 'MongoDB ping').catch(
            (err) => ({ ok: false, latencyMs: this.readTimeoutMs, error: getErrorMessage(err) }),
          )
        : Promise.resolve({ ok: false, latencyMs: 0, error: 'Chưa cấu hình MONGODB_URI' }),
    ]);

    this.metrics.supabase.configured = this.supabase.isConfigured();
    this.metrics.supabase.connected = supaPing.ok;
    this.metrics.supabase.latencyMs = this.supabase.isConfigured()
      ? supaPing.latencyMs
      : null;
    if (!supaPing.ok && supaPing.error) {
      this.metrics.supabase.lastError = supaPing.error;
    } else if (supaPing.ok) {
      this.metrics.supabase.lastError = null;
    }

    this.metrics.mongodb.configured = this.mongodb.isConfigured();
    this.metrics.mongodb.connected = mongoPing.ok;
    this.metrics.mongodb.latencyMs = this.mongodb.isConfigured()
      ? mongoPing.latencyMs
      : null;
    if (!mongoPing.ok && mongoPing.error) {
      this.metrics.mongodb.lastError = mongoPing.error;
    } else if (mongoPing.ok) {
      this.metrics.mongodb.lastError = null;
    }

    const sCfg = this.metrics.supabase.configured;
    const mCfg = this.metrics.mongodb.configured;
    const mode: StorageStatusSummary['mode'] =
      sCfg && mCfg
        ? 'dual-parallel'
        : sCfg
          ? 'supabase-only'
          : mCfg
            ? 'mongodb-only'
            : 'memory-only';

    return {
      mode,
      readPolicy: 'supabase-first-fallback-mongodb',
      fallbackCount: this.metrics.fallbackCount,
      supabase: { ...this.metrics.supabase },
      mongodb: { ...this.metrics.mongodb },
    };
  }

  public async close(): Promise<void> {
    await Promise.allSettled([this.supabase.close(), this.mongodb.close()]);
  }
}
