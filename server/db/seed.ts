import 'dotenv/config';
import { sanitizeCharacter } from '../../shared/characterData.js';
import type { MatchHistoryRecord } from '../../shared/types.js';
import { hashPassword } from '../auth.js';
import { DualStorage } from './dualStorage.js';
import { MongoAdapter } from './mongoAdapter.js';
import { SupabaseAdapter } from './supabaseAdapter.js';
import type { AccountRecord, PlayerMatchDelta } from './types.js';

const NOW = Date.now();

const SEED_ACCOUNTS: Array<{
  username: string;
  displayName: string;
  password: string;
  character: ReturnType<typeof sanitizeCharacter>;
}> = [
  {
    username: 'alann',
    displayName: 'Alann',
    password: '123456',
    character: sanitizeCharacter({
      skin: 2,
      hair: 1,
      hairColor: 0,
      eyes: 2,
      nose: 0,
      mouth: 1,
      shirt: 3,
      pants: 2,
      accessory: 1, // Vương miện Tỷ phú
    }),
  },
  {
    username: 'phongphu',
    displayName: 'Phong Phú',
    password: '123456',
    character: sanitizeCharacter({
      skin: 3,
      hair: 2,
      hairColor: 1,
      eyes: 0,
      nose: 1,
      mouth: 0,
      shirt: 5,
      pants: 1,
      accessory: 4, // Nón lá Việt Nam
    }),
  },
  {
    username: 'linhchi',
    displayName: 'Linh Chi',
    password: '123456',
    character: sanitizeCharacter({
      skin: 1,
      hair: 6,
      hairColor: 2,
      eyes: 3,
      nose: 0,
      mouth: 2,
      shirt: 7,
      pants: 3,
      accessory: 6, // Nơ đỏ
    }),
  },
  {
    username: 'minhkhanh',
    displayName: 'Minh Khánh',
    password: '123456',
    character: sanitizeCharacter({
      skin: 4,
      hair: 0,
      hairColor: 0,
      eyes: 1,
      nose: 2,
      mouth: 3,
      shirt: 2,
      pants: 0,
      accessory: 5, // Tai nghe
    }),
  },
];

const SEED_MATCHES: Array<{
  record: MatchHistoryRecord;
  deltas: PlayerMatchDelta[];
}> = [
  {
    record: {
      id: 'seed-match-cpp-01',
      roomCode: 'CPP001',
      winnerId: 'seed-alann',
      winnerName: 'Alann',
      winCondition: 'four_islands',
      winTitle: 'Đủ 4 Đảo du lịch',
      winSummary:
        'Alann đã thâu tóm trọn 4 Đảo du lịch (Lam, San Hô, Gió, Mây) cùng 3 Kỳ quan Việt Nam!',
      totalTurns: 26,
      durationSeconds: 785,
      builtLandmarksCount: 5,
      rankings: [
        {
          playerId: 'seed-alann',
          name: 'Alann',
          color: '#f43f5e',
          cash: 2480,
          netWorth: 5680,
          islandsCount: 4,
          colorPairsCount: 2,
          landmarksCount: 3,
          bankrupt: false,
        },
        {
          playerId: 'seed-phongphu',
          name: 'Phong Phú',
          color: '#38bdf8',
          cash: 1620,
          netWorth: 3890,
          islandsCount: 0,
          colorPairsCount: 2,
          landmarksCount: 2,
          bankrupt: false,
        },
        {
          playerId: 'seed-linhchi',
          name: 'Linh Chi',
          color: '#f59e0b',
          cash: 940,
          netWorth: 2510,
          islandsCount: 0,
          colorPairsCount: 1,
          landmarksCount: 0,
          bankrupt: false,
        },
      ],
      finishedAt: NOW - 1000 * 60 * 90,
    },
    deltas: [
      {
        playerKey: 'alann',
        displayName: 'Alann',
        avatar: '👑',
        character: SEED_ACCOUNTS[0].character,
        won: true,
        landmarksBuilt: 3,
        netWorth: 5680,
        playedAt: NOW - 1000 * 60 * 90,
      },
      {
        playerKey: 'phong phu',
        displayName: 'Phong Phú',
        avatar: '🧭',
        character: SEED_ACCOUNTS[1].character,
        won: false,
        landmarksBuilt: 2,
        netWorth: 3890,
        playedAt: NOW - 1000 * 60 * 90,
      },
      {
        playerKey: 'linh chi',
        displayName: 'Linh Chi',
        avatar: '🏯',
        character: SEED_ACCOUNTS[2].character,
        won: false,
        landmarksBuilt: 0,
        netWorth: 2510,
        playedAt: NOW - 1000 * 60 * 90,
      },
    ],
  },
  {
    record: {
      id: 'seed-match-cpp-02',
      roomCode: 'CPP002',
      winnerId: 'seed-phongphu',
      winnerName: 'Phong Phú',
      winCondition: 'three_color_sets',
      winTitle: 'Đủ 3 Bộ màu tỉnh thành',
      winSummary:
        'Phong Phú sở hữu trọn 3 cụm tỉnh thành Việt Nam (Thủ Đô & Vịnh, Di Sản Miền Trung, Trung Tâm Phía Nam)!',
      totalTurns: 31,
      durationSeconds: 940,
      builtLandmarksCount: 6,
      rankings: [
        {
          playerId: 'seed-phongphu',
          name: 'Phong Phú',
          color: '#38bdf8',
          cash: 1920,
          netWorth: 4920,
          islandsCount: 2,
          colorPairsCount: 3,
          landmarksCount: 4,
          bankrupt: false,
        },
        {
          playerId: 'seed-minhkhanh',
          name: 'Minh Khánh',
          color: '#10b981',
          cash: 1350,
          netWorth: 3640,
          islandsCount: 1,
          colorPairsCount: 1,
          landmarksCount: 2,
          bankrupt: false,
        },
        {
          playerId: 'seed-alann',
          name: 'Alann',
          color: '#f43f5e',
          cash: 880,
          netWorth: 2740,
          islandsCount: 1,
          colorPairsCount: 1,
          landmarksCount: 0,
          bankrupt: false,
        },
      ],
      finishedAt: NOW - 1000 * 60 * 25,
    },
    deltas: [
      {
        playerKey: 'phong phu',
        displayName: 'Phong Phú',
        avatar: '🧭',
        character: SEED_ACCOUNTS[1].character,
        won: true,
        landmarksBuilt: 4,
        netWorth: 4920,
        playedAt: NOW - 1000 * 60 * 25,
      },
      {
        playerKey: 'minh khanh',
        displayName: 'Minh Khánh',
        avatar: '🐉',
        character: SEED_ACCOUNTS[3].character,
        won: false,
        landmarksBuilt: 2,
        netWorth: 3640,
        playedAt: NOW - 1000 * 60 * 25,
      },
      {
        playerKey: 'alann',
        displayName: 'Alann',
        avatar: '👑',
        character: SEED_ACCOUNTS[0].character,
        won: false,
        landmarksBuilt: 0,
        netWorth: 2740,
        playedAt: NOW - 1000 * 60 * 25,
      },
    ],
  },
];

async function runSeed() {
  const supabase = new SupabaseAdapter();
  const mongodb = new MongoAdapter();
  const storage = new DualStorage(supabase, mongodb);

  await storage.init();
  const initialStatus = await storage.getStatus();

  const report: Record<string, unknown> = {
    mode: initialStatus.mode,
    supabase: {
      configured: initialStatus.supabase.configured,
      connected: initialStatus.supabase.connected,
      latencyMs: initialStatus.supabase.latencyMs,
      lastError: initialStatus.supabase.lastError,
    },
    mongodb: {
      configured: initialStatus.mongodb.configured,
      connected: initialStatus.mongodb.connected,
      latencyMs: initialStatus.mongodb.latencyMs,
      lastError: initialStatus.mongodb.lastError,
    },
    accountsSeeded: [] as Array<{
      username: string;
      status: string;
      supabaseOk?: boolean;
      mongoOk?: boolean;
      supabaseError?: string;
      mongoError?: string;
    }>,
    matchesSeeded: [] as Array<{
      id: string;
      status: string;
      supabaseOk?: boolean;
      mongoOk?: boolean;
      supabaseError?: string;
      mongoError?: string;
    }>,
  };

  // 1. Seed accounts idempotently (never overwrite existing user accounts)
  for (const item of SEED_ACCOUNTS) {
    const existing = await storage.getAccount(item.username);
    if (existing.data) {
      // Ensure both stores have this existing record mirrored if one was missing
      const syncRes = await storage.saveAccount(existing.data);
      (report.accountsSeeded as unknown[]).push({
        username: item.username,
        status: 'exists_synced',
        ...syncRes,
      });
      continue;
    }

    const record: AccountRecord = {
      username: item.username,
      displayName: item.displayName,
      passwordHash: hashPassword(item.password),
      character: item.character,
      createdAt: NOW,
      updatedAt: NOW,
    };
    const res = await storage.saveAccount(record);
    (report.accountsSeeded as unknown[]).push({
      username: item.username,
      status: 'inserted',
      ...res,
    });
  }

  // 2. Seed match history + leaderboard stats idempotently
  const existingMatches = await storage.listMatchHistory(50);
  const existingIds = new Set(existingMatches.data.map((m) => m.id));

  for (const entry of SEED_MATCHES) {
    if (existingIds.has(entry.record.id)) {
      (report.matchesSeeded as unknown[]).push({
        id: entry.record.id,
        status: 'already_exists',
      });
      continue;
    }
    const res = await storage.saveMatchHistory(entry.record, entry.deltas);
    (report.matchesSeeded as unknown[]).push({
      id: entry.record.id,
      status: 'inserted',
      ...res,
    });
  }

  // 3. Verify read-back (Supabase-first, failover MongoDB)
  const matchesAfter = await storage.listMatchHistory(10);
  const leaderboardAfter = await storage.listLeaderboard(10);
  const alannAcc = await storage.getAccount('alann');

  report.readVerification = {
    matchesSource: matchesAfter.source,
    matchesCount: matchesAfter.data.length,
    leaderboardSource: leaderboardAfter.source,
    leaderboardCount: leaderboardAfter.data.length,
    accountReadSource: alannAcc.source,
    accountFound: Boolean(alannAcc.data),
  };

  await storage.close();
  console.log(JSON.stringify(report, null, 2));
}

runSeed().catch((err) => {
  console.error('Seed error:', err instanceof Error ? err.message : String(err));
  process.exit(1);
});
