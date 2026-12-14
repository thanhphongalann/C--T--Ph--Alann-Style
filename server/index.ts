import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import { createServer } from 'node:http';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import { Server } from 'socket.io';
import type {
  ClientToServerEvents,
  ServerToClientEvents,
} from '../shared/types.js';
import { sanitizeCharacter } from '../shared/characterData.js';
import {
  hashPassword,
  normalizeUsername,
  signSessionToken,
  toPublicAccount,
  verifyPassword,
  verifySessionToken,
} from './auth.js';
import { DualStorage } from './db/dualStorage.js';
import { MongoAdapter } from './db/mongoAdapter.js';
import { SupabaseAdapter } from './db/supabaseAdapter.js';
import { RoomManager } from './roomManager.js';

const PORT = Number(process.env.PORT ?? 3001);
const app = express();
app.use(cors());
app.use(express.json());

// Initialize Dual-Write (Supabase + MongoDB) with Supabase-first -> MongoDB fallback reads
const supabaseAdapter = new SupabaseAdapter();
const mongoAdapter = new MongoAdapter();
const dualStorage = new DualStorage(supabaseAdapter, mongoAdapter);

const httpServer = createServer(app);
const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
  pingInterval: 15000,
  pingTimeout: 30000,
});

const roomManager = new RoomManager((roomCode, state) => {
  io.to(roomCode).emit('room_state', state);
}, dualStorage);

// --- REST API Endpoints (All reads query Supabase first, fallback to MongoDB) ---
app.get('/api/health', async (_req, res) => {
  const status = await dualStorage.getStatus();
  res.json({
    ok: true,
    service: 'co-ty-phu-alann-style',
    storage: {
      mode: status.mode,
      readPolicy: status.readPolicy,
      supabaseConnected: status.supabase.connected,
      mongodbConnected: status.mongodb.connected,
    },
  });
});

app.get('/api/db/status', async (_req, res) => {
  const status = await dualStorage.getStatus();
  res.json(status);
});

app.get('/api/rooms', async (_req, res) => {
  const result = await dualStorage.listRooms(20);
  if (result.source === 'none') {
    const inMemory = roomManager.getInMemoryRooms().map((r) => ({
      code: r.code,
      status: r.status,
      playersCount: r.players.length,
      maxPlayers: r.settings.maxPlayers,
      updatedAt: r.createdAt,
    }));
    res.json({
      data: inMemory,
      source: 'memory',
      fallbackUsed: false,
      latencyMs: result.latencyMs,
    });
    return;
  }

  res.json({
    ...result,
    data: result.data.map((r) => ({
      code: r.code,
      status: r.status,
      playersCount: r.state.players.length,
      maxPlayers: r.state.settings.maxPlayers,
      updatedAt: r.updatedAt,
    })),
  });
});

app.get('/api/matches', async (req, res) => {
  const limit = Math.max(1, Math.min(50, Number(req.query.limit ?? 15) || 15));
  const result = await dualStorage.listMatchHistory(limit);
  res.json(result);
});

app.get('/api/leaderboard', async (req, res) => {
  const limit = Math.max(1, Math.min(50, Number(req.query.limit ?? 15) || 15));
  const result = await dualStorage.listLeaderboard(limit);
  res.json(result);
});

// --- Account & Custom Character Auth Endpoints (Dual-Write + Supabase-First -> MongoDB Fallback) ---
function extractBearerUsername(req: express.Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return verifySessionToken(header.slice(7).trim());
}

app.post('/api/auth/register', async (req, res) => {
  try {
    const rawUser = String(req.body?.username ?? '');
    const password = String(req.body?.password ?? '');
    const rawDisplay = String(req.body?.displayName ?? '').trim();
    const username = normalizeUsername(rawUser);

    if (username.length < 3 || username.length > 20) {
      res.status(400).json({
        error: 'Tên đăng nhập phải từ 3–20 ký tự (chữ không dấu, số, _, -, .).',
      });
      return;
    }
    if (password.length < 4 || password.length > 64) {
      res.status(400).json({ error: 'Mật khẩu phải từ 4 ký tự trở lên.' });
      return;
    }

    const existing = await dualStorage.getAccount(username);
    if (existing.data) {
      res.status(409).json({
        error: `Tài khoản "${username}" đã tồn tại. Hãy đăng nhập hoặc chọn tên khác.`,
      });
      return;
    }

    const now = Date.now();
    const account = {
      username,
      displayName: (rawDisplay || username).slice(0, 18),
      passwordHash: hashPassword(password),
      character: sanitizeCharacter(req.body?.character),
      createdAt: now,
      updatedAt: now,
    };

    const writeRes = await dualStorage.saveAccount(account);
    const token = signSessionToken(username);
    res.status(201).json({
      token,
      account: toPublicAccount(account),
      storageWrite: writeRes,
    });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Lỗi đăng ký tài khoản.',
    });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const username = normalizeUsername(String(req.body?.username ?? ''));
    const password = String(req.body?.password ?? '');
    if (!username || !password) {
      res.status(400).json({ error: 'Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.' });
      return;
    }

    const lookup = await dualStorage.getAccount(username);
    if (!lookup.data) {
      res.status(401).json({ error: 'Không tìm thấy tài khoản này.' });
      return;
    }

    if (!verifyPassword(password, lookup.data.passwordHash)) {
      res.status(401).json({ error: 'Mật khẩu không chính xác.' });
      return;
    }

    const token = signSessionToken(lookup.data.username);
    res.json({
      token,
      account: toPublicAccount(lookup.data),
      source: lookup.source,
      fallbackUsed: lookup.fallbackUsed,
    });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Lỗi đăng nhập.',
    });
  }
});

app.get('/api/auth/me', async (req, res) => {
  const username = extractBearerUsername(req);
  if (!username) {
    res.status(401).json({ error: 'Phiên đăng nhập không hợp lệ.' });
    return;
  }
  const lookup = await dualStorage.getAccount(username);
  if (!lookup.data) {
    res.status(404).json({ error: 'Tài khoản không tồn tại.' });
    return;
  }
  res.json({
    account: toPublicAccount(lookup.data),
    source: lookup.source,
    fallbackUsed: lookup.fallbackUsed,
  });
});

app.put('/api/account/character', async (req, res) => {
  try {
    const username = extractBearerUsername(req);
    if (!username) {
      res.status(401).json({ error: 'Bạn cần đăng nhập để lưu nhân vật.' });
      return;
    }

    const lookup = await dualStorage.getAccount(username);
    if (!lookup.data) {
      res.status(404).json({ error: 'Không tìm thấy tài khoản.' });
      return;
    }

    const nextDisplay = String(
      req.body?.displayName ?? lookup.data.displayName,
    )
      .trim()
      .slice(0, 18);

    const updated = {
      ...lookup.data,
      displayName: nextDisplay || lookup.data.displayName,
      character: sanitizeCharacter(req.body?.character),
      updatedAt: Date.now(),
    };

    const writeRes = await dualStorage.saveAccount(updated);
    res.json({
      account: toPublicAccount(updated),
      storageWrite: writeRes,
    });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Lỗi lưu nhân vật.',
    });
  }
});

// Serve built client when running production server
const clientDistDir = path.resolve(process.cwd(), 'dist', 'client');
if (fs.existsSync(clientDistDir)) {
  app.use(express.static(clientDistDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/socket.io') || req.path.startsWith('/api')) {
      return next();
    }
    res.sendFile(path.join(clientDistDir, 'index.html'));
  });
}

function broadcastRoom(roomCode: string): void {
  const state = roomManager.getRoomState(roomCode);
  if (state) {
    io.to(roomCode).emit('room_state', state);
  }
}

io.on('connection', (socket) => {
  socket.on('create_room', (payload) => {
    const prevSession = roomManager.getSession(socket.id);
    if (prevSession) socket.leave(prevSession.roomCode);

    const { room, playerId } = roomManager.createRoom(socket.id, payload);
    socket.join(room.code);
    socket.emit('you_joined', { roomCode: room.code, playerId });
    broadcastRoom(room.code);
  });

  socket.on('join_room', async (payload) => {
    try {
      const prevSession = roomManager.getSession(socket.id);
      if (prevSession) socket.leave(prevSession.roomCode);

      const result = await roomManager.joinRoom(socket.id, payload);
      if (result.error || !result.room || !result.playerId) {
        socket.emit('room_error', {
          message: result.error ?? 'Không thể vào phòng.',
        });
        return;
      }
      socket.join(result.room.code);
      socket.emit('you_joined', {
        roomCode: result.room.code,
        playerId: result.playerId,
      });
      broadcastRoom(result.room.code);
    } catch (err) {
      socket.emit('room_error', {
        message:
          err instanceof Error ? err.message : 'Lỗi máy chủ khi tham gia phòng.',
      });
    }
  });

  socket.on('reconnect_room', async (payload) => {
    try {
      const result = await roomManager.reconnectRoom(socket.id, payload);
      if (result.error || !result.room || !result.playerId) {
        socket.emit('room_left');
        return;
      }
      socket.join(result.room.code);
      socket.emit('you_joined', {
        roomCode: result.room.code,
        playerId: result.playerId,
      });
      broadcastRoom(result.room.code);
    } catch {
      socket.emit('room_left');
    }
  });

  socket.on('leave_room', () => {
    const session = roomManager.getSession(socket.id);
    const roomCode = roomManager.leaveRoom(socket.id);
    if (session) socket.leave(session.roomCode);
    socket.emit('room_left');
    if (roomCode) broadcastRoom(roomCode);
  });

  socket.on('toggle_ready', () => {
    const res = roomManager.toggleReady(socket.id);
    if (res.error) socket.emit('room_error', { message: res.error });
    else if (res.roomCode) broadcastRoom(res.roomCode);
  });

  socket.on('update_settings', (settings) => {
    const res = roomManager.updateSettings(socket.id, settings);
    if (res.error) socket.emit('room_error', { message: res.error });
    else if (res.roomCode) broadcastRoom(res.roomCode);
  });

  socket.on('update_profile', (profile) => {
    const res = roomManager.updateProfile(socket.id, profile);
    if (res.error) socket.emit('room_error', { message: res.error });
    else if (res.roomCode) broadcastRoom(res.roomCode);
  });

  socket.on('kick_player', ({ targetPlayerId }) => {
    const res = roomManager.kickPlayer(socket.id, targetPlayerId);
    if (res.error) {
      socket.emit('room_error', { message: res.error });
      return;
    }
    if (res.kickedSocketIds) {
      for (const sid of res.kickedSocketIds) {
        const kickedSocket = io.sockets.sockets.get(sid);
        if (kickedSocket && res.roomCode) {
          kickedSocket.leave(res.roomCode);
          kickedSocket.emit('room_error', {
            message: 'Bạn đã được chủ phòng mời ra khỏi phòng.',
          });
          kickedSocket.emit('room_left');
        }
      }
    }
    if (res.roomCode) broadcastRoom(res.roomCode);
  });

  socket.on('start_game', () => {
    const res = roomManager.startGame(socket.id);
    if (res.error) socket.emit('room_error', { message: res.error });
    else if (res.roomCode) broadcastRoom(res.roomCode);
  });

  socket.on('roll_dice', () => {
    const res = roomManager.rollDice(socket.id);
    if (res.error) socket.emit('room_error', { message: res.error });
    else if (res.roomCode) broadcastRoom(res.roomCode);
  });

  socket.on('submit_action', (payload) => {
    const res = roomManager.submitAction(socket.id, payload);
    if (res.error) socket.emit('room_error', { message: res.error });
    else if (res.roomCode) broadcastRoom(res.roomCode);
  });

  socket.on('use_held_card', ({ cardIndex }) => {
    const res = roomManager.useHeldCard(socket.id, cardIndex);
    if (res.error) socket.emit('room_error', { message: res.error });
    else if (res.roomCode) broadcastRoom(res.roomCode);
  });

  socket.on('end_turn', () => {
    const res = roomManager.endTurn(socket.id);
    if (res.error) socket.emit('room_error', { message: res.error });
    else if (res.roomCode) broadcastRoom(res.roomCode);
  });

  socket.on('send_chat', ({ text }) => {
    const res = roomManager.sendChat(socket.id, text);
    if (res.error) socket.emit('room_error', { message: res.error });
    else if (res.roomCode) broadcastRoom(res.roomCode);
  });

  socket.on('rematch_lobby', () => {
    const res = roomManager.rematchLobby(socket.id);
    if (res.error) socket.emit('room_error', { message: res.error });
    else if (res.roomCode) broadcastRoom(res.roomCode);
  });

  socket.on('disconnect', () => {
    const roomCode = roomManager.handleDisconnect(socket.id);
    if (roomCode) broadcastRoom(roomCode);
  });
});

function getLocalNetworkUrls(port: number): string[] {
  const urls: string[] = [];
  const ifaces = os.networkInterfaces();
  for (const entries of Object.values(ifaces)) {
    if (!entries) continue;
    for (const addr of entries) {
      if (addr.family === 'IPv4' && !addr.internal) {
        urls.push(`http://${addr.address}:${port}`);
      }
    }
  }
  return urls;
}

async function boot() {
  await dualStorage.init();
  const dbStatus = await dualStorage.getStatus();

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`\n🎲 Cờ Tỷ Phú Alann Style Server đang chạy trên port ${PORT}`);
    console.log(`   Local:    http://localhost:${PORT}`);
    for (const url of getLocalNetworkUrls(PORT)) {
      console.log(`   LAN:      ${url}`);
    }
    console.log(
      `   Storage:  ${dbStatus.mode} (Đọc: Supabase ưu tiên -> dự phòng MongoDB)`,
    );
    console.log(
      `   Supabase: ${
        dbStatus.supabase.configured
          ? dbStatus.supabase.connected
            ? `OK (${dbStatus.supabase.latencyMs}ms)`
            : `LỖI (${dbStatus.supabase.lastError})`
          : 'Chưa cấu hình (.env)'
      }`,
    );
    console.log(
      `   MongoDB:  ${
        dbStatus.mongodb.configured
          ? dbStatus.mongodb.connected
            ? `OK (${dbStatus.mongodb.latencyMs}ms)`
            : `LỖI (${dbStatus.mongodb.lastError})`
          : 'Chưa cấu hình (.env)'
      }\n`,
    );
  });
}

const shutdown = async () => {
  roomManager.dispose();
  await dualStorage.close();
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

boot().catch((err) => {
  console.error('Lỗi khởi động server:', err);
  process.exit(1);
});
