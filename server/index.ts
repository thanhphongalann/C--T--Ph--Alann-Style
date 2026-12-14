import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { app, dualStorage, httpServer, roomManager } from './app.js';

const PORT = Number(process.env.PORT ?? 3001);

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
