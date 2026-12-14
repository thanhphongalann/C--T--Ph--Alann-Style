import { MongoClient, type Db } from 'mongodb';
import { sanitizeCharacter } from '../../shared/characterData.js';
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

export interface MongoAdapterConfig {
  uri?: string;
  dbName?: string;
  timeoutMs?: number;
}

interface MongoRoomDoc extends PersistedRoomRecord {
  _id: string;
}

interface MongoMatchDoc extends MatchHistoryRecord {
  _id: string;
}

interface MongoPlayerStatsDoc extends PlayerStatsRecord {
  _id: string;
}

interface MongoAccountDoc extends AccountRecord {
  _id: string;
}

export class MongoAdapter implements StorageAdapter {
  public readonly name = 'mongodb' as const;
  private uri: string;
  private dbName: string;
  private timeoutMs: number;
  private client: MongoClient | null = null;
  private db: Db | null = null;
  private connectingPromise: Promise<Db> | null = null;
  private indexesCreated = false;

  constructor(config?: MongoAdapterConfig) {
    this.uri = (config?.uri ?? process.env.MONGODB_URI ?? '').trim();
    this.dbName = (
      config?.dbName ??
      process.env.MONGODB_DB_NAME ??
      'co_ty_phu_alann'
    ).trim();
    this.timeoutMs = config?.timeoutMs ?? Number(process.env.DB_READ_TIMEOUT_MS ?? 3500);
  }

  public isConfigured(): boolean {
    return Boolean(this.uri);
  }

  private async getDb(): Promise<Db> {
    if (!this.isConfigured()) {
      throw new Error('MongoDB chưa được cấu hình (thiếu MONGODB_URI).');
    }
    if (this.db) return this.db;
    if (this.connectingPromise) return this.connectingPromise;

    this.connectingPromise = (async () => {
      const client = new MongoClient(this.uri, {
        serverSelectionTimeoutMS: this.timeoutMs,
        connectTimeoutMS: this.timeoutMs,
        socketTimeoutMS: Math.max(this.timeoutMs * 2, 7000),
      });
      await client.connect();
      const db = client.db(this.dbName);
      this.client = client;
      this.db = db;

      if (!this.indexesCreated) {
        this.indexesCreated = true;
        await Promise.allSettled([
          db.collection<MongoRoomDoc>('rooms').createIndex({ updatedAt: -1 }),
          db.collection<MongoMatchDoc>('match_history').createIndex({ finishedAt: -1 }),
          db
            .collection<MongoPlayerStatsDoc>('player_stats')
            .createIndex({ wins: -1, bestNetWorth: -1 }),
        ]);
      }
      return db;
    })();

    try {
      return await this.connectingPromise;
    } catch (err) {
      this.connectingPromise = null;
      this.client = null;
      this.db = null;
      throw err;
    }
  }

  public async init(): Promise<void> {
    if (!this.isConfigured()) return;
    await this.getDb();
  }

  public async ping(): Promise<{ ok: boolean; latencyMs: number; error?: string }> {
    if (!this.isConfigured()) {
      return { ok: false, latencyMs: 0, error: 'Chưa cấu hình biến môi trường MongoDB' };
    }
    const start = Date.now();
    try {
      const db = await this.getDb();
      await db.command({ ping: 1 });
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
    const db = await this.getDb();
    const doc: MongoRoomDoc = {
      ...record,
      _id: record.code.toUpperCase(),
      code: record.code.toUpperCase(),
    };
    await db
      .collection<MongoRoomDoc>('rooms')
      .replaceOne({ _id: doc._id }, doc, { upsert: true });
  }

  public async getRoom(code: string): Promise<PersistedRoomRecord | null> {
    const db = await this.getDb();
    const doc = await db
      .collection<MongoRoomDoc>('rooms')
      .findOne({ _id: code.toUpperCase() });
    if (!doc) return null;
    const { _id: _ignore, ...rest } = doc;
    return rest;
  }

  public async deleteRoom(code: string): Promise<void> {
    const db = await this.getDb();
    await db
      .collection<MongoRoomDoc>('rooms')
      .deleteOne({ _id: code.toUpperCase() });
  }

  public async listRooms(limit = 20): Promise<PersistedRoomRecord[]> {
    const db = await this.getDb();
    const docs = await db
      .collection<MongoRoomDoc>('rooms')
      .find({})
      .sort({ updatedAt: -1 })
      .limit(limit)
      .toArray();
    return docs.map(({ _id: _ignore, ...rest }) => rest);
  }

  public async insertMatchHistory(record: MatchHistoryRecord): Promise<void> {
    const db = await this.getDb();
    const doc: MongoMatchDoc = {
      ...record,
      _id: record.id,
    };
    await db
      .collection<MongoMatchDoc>('match_history')
      .replaceOne({ _id: doc._id }, doc, { upsert: true });
  }

  public async listMatchHistory(limit = 20): Promise<MatchHistoryRecord[]> {
    const db = await this.getDb();
    const docs = await db
      .collection<MongoMatchDoc>('match_history')
      .find({})
      .sort({ finishedAt: -1 })
      .limit(limit)
      .toArray();
    return docs.map(({ _id: _ignore, ...rest }) => rest);
  }

  public async applyPlayerMatchDelta(delta: PlayerMatchDelta): Promise<void> {
    const db = await this.getDb();
    const setFields: Partial<MongoPlayerStatsDoc> = {
      playerKey: delta.playerKey,
      displayName: delta.displayName,
      avatar: delta.avatar,
      lastPlayedAt: delta.playedAt,
    };
    if (delta.character) {
      setFields.character = sanitizeCharacter(delta.character);
    }
    await db.collection<MongoPlayerStatsDoc>('player_stats').updateOne(
      { _id: delta.playerKey },
      {
        $set: setFields,
        $inc: {
          gamesPlayed: 1,
          wins: delta.won ? 1 : 0,
          totalLandmarksBuilt: delta.landmarksBuilt,
        },
        $max: {
          bestNetWorth: delta.netWorth,
        },
      },
      { upsert: true },
    );
  }

  public async listLeaderboard(limit = 20): Promise<PlayerStatsRecord[]> {
    const db = await this.getDb();
    const docs = await db
      .collection<MongoPlayerStatsDoc>('player_stats')
      .find({})
      .sort({ wins: -1, bestNetWorth: -1 })
      .limit(limit)
      .toArray();
    return docs.map(({ _id: _ignore, ...rest }) => rest);
  }

  public async upsertAccount(account: AccountRecord): Promise<void> {
    const db = await this.getDb();
    const username = account.username.toLowerCase();
    const doc: MongoAccountDoc = {
      ...account,
      _id: username,
      username,
      character: sanitizeCharacter(account.character),
    };
    await db
      .collection<MongoAccountDoc>('accounts')
      .replaceOne({ _id: doc._id }, doc, { upsert: true });
  }

  public async getAccount(username: string): Promise<AccountRecord | null> {
    const db = await this.getDb();
    const doc = await db
      .collection<MongoAccountDoc>('accounts')
      .findOne({ _id: username.toLowerCase() });
    if (!doc) return null;
    const { _id: _ignore, ...rest } = doc;
    return {
      ...rest,
      character: sanitizeCharacter(rest.character),
    };
  }

  public async close(): Promise<void> {
    if (this.client) {
      await this.client.close();
    }
    this.client = null;
    this.db = null;
    this.connectingPromise = null;
  }
}
