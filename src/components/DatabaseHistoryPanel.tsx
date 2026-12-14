import React, { useCallback, useEffect, useState } from 'react';
import {
  Database,
  History,
  RefreshCw,
  Trophy,
} from 'lucide-react';
import { formatMoney } from '@shared/constants';
import type {
  DbQueryEnvelope,
  DbReadSource,
  MatchHistoryRecord,
  PlayerStatsRecord,
  StorageStatusSummary,
} from '@shared/types';
import { CharacterAvatar } from './CharacterAvatar';

async function fetchData<T>(path: string): Promise<T> {
  const response = await fetch(path);
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('API unavailable');
  }
  return response.json();
}

function formatSourceLabel(source: DbReadSource, fallbackUsed: boolean): string {
  if (source === 'supabase') return 'Supabase (Ưu tiên)';
  if (source === 'mongodb') {
    return fallbackUsed ? 'MongoDB (Tự chuyển dự phòng)' : 'MongoDB';
  }
  if (source === 'memory') return 'Bộ nhớ tạm';
  return 'Chưa cấu hình DB';
}

export const DatabaseHistoryPanel: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'status' | 'matches' | 'leaderboard'>('status');
  const [loading, setLoading] = useState(false);
  const [dbStatus, setDbStatus] = useState<StorageStatusSummary | null>(null);
  const [matchesRes, setMatchesRes] = useState<
    DbQueryEnvelope<MatchHistoryRecord[]> | null
  >(null);
  const [leaderRes, setLeaderRes] = useState<
    DbQueryEnvelope<PlayerStatsRecord[]> | null
  >(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [status, matches, leaderboard] = await Promise.allSettled([
        fetchData<StorageStatusSummary>('/api/db/status'),
        fetchData<DbQueryEnvelope<MatchHistoryRecord[]>>('/api/matches?limit=10'),
        fetchData<DbQueryEnvelope<PlayerStatsRecord[]>>('/api/leaderboard?limit=10'),
      ]);
      setDbStatus(status.status === 'fulfilled' ? status.value : null);
      setMatchesRes(matches.status === 'fulfilled' ? matches.value : null);
      setLeaderRes(leaderboard.status === 'fulfilled' ? leaderboard.value : null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open) {
      loadData();
    }
  }, [open, loadData]);

  const emptyMessage = loading
    ? 'Đang tải dữ liệu...'
    : 'Không tải được dữ liệu từ máy chủ. Hãy kiểm tra kết nối rồi bấm làm mới.';

  return (
    <section className="lobby-spec-strip db-panel-strip">
      <button
        type="button"
        className="spec-toggle-btn"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="db-toggle-title">
          <Database size={15} />
          Lưu trữ song song (Supabase + MongoDB) &amp; Lịch sử
        </span>
        <span>{open ? 'Ẩn ▲' : 'Mở ▼'}</span>
      </button>

      {open && (
        <div className="db-drawer">
          <div className="db-tabs-bar">
            <div className="db-tab-group">
              <button
                type="button"
                className={`db-tab ${tab === 'status' ? 'active' : ''}`}
                onClick={() => setTab('status')}
              >
                <Database size={13} /> Trạng thái DB
              </button>
              <button
                type="button"
                className={`db-tab ${tab === 'matches' ? 'active' : ''}`}
                onClick={() => setTab('matches')}
              >
                <History size={13} /> Lịch sử
              </button>
              <button
                type="button"
                className={`db-tab ${tab === 'leaderboard' ? 'active' : ''}`}
                onClick={() => setTab('leaderboard')}
              >
                <Trophy size={13} /> Xếp hạng
              </button>
            </div>

            <button
              type="button"
              className="db-refresh-btn"
              onClick={loadData}
              disabled={loading}
              aria-label="Làm mới dữ liệu"
            >
              <RefreshCw size={14} className={loading ? 'spin' : ''} />
            </button>
          </div>

          {/* TAB 1: Dual Storage Telemetry */}
          {tab === 'status' && (
            <div className="db-status-body">
              {dbStatus ? (
                <>
                  <div className="db-policy-banner">
                    <span>
                      Ghi: <strong>Song song Supabase &amp; MongoDB</strong>
                    </span>
                    <span>
                      Đọc: <strong>Supabase trước → Dự phòng MongoDB</strong>
                    </span>
                  </div>

                  <div className="db-nodes-grid">
                    <div
                      className={`db-node-card ${
                        dbStatus.supabase.connected ? 'ok' : 'down'
                      }`}
                    >
                      <div className="db-node-head">
                        <strong>Supabase (Ưu tiên)</strong>
                        <span className="db-dot-tag">
                          {dbStatus.supabase.connected
                            ? `OK • ${dbStatus.supabase.latencyMs ?? 0}ms`
                            : dbStatus.supabase.configured
                              ? 'Lỗi / Offline'
                              : 'Chưa cấu hình'}
                        </span>
                      </div>
                      <div className="db-node-stats">
                        <span>Ghi OK: {dbStatus.supabase.writesSucceeded}</span>
                        <span>Đọc: {dbStatus.supabase.readsServed}</span>
                      </div>
                      {dbStatus.supabase.lastError && (
                        <p className="db-err-text">{dbStatus.supabase.lastError}</p>
                      )}
                    </div>

                    <div
                      className={`db-node-card ${
                        dbStatus.mongodb.connected ? 'ok' : 'down'
                      }`}
                    >
                      <div className="db-node-head">
                        <strong>MongoDB (Song song / Dự phòng)</strong>
                        <span className="db-dot-tag">
                          {dbStatus.mongodb.connected
                            ? `OK • ${dbStatus.mongodb.latencyMs ?? 0}ms`
                            : dbStatus.mongodb.configured
                              ? 'Lỗi / Offline'
                              : 'Chưa cấu hình'}
                        </span>
                      </div>
                      <div className="db-node-stats">
                        <span>Ghi OK: {dbStatus.mongodb.writesSucceeded}</span>
                        <span>Đọc: {dbStatus.mongodb.readsServed}</span>
                      </div>
                      {dbStatus.mongodb.lastError && (
                        <p className="db-err-text">{dbStatus.mongodb.lastError}</p>
                      )}
                    </div>
                  </div>

                  <div className="db-failover-note">
                    Số lần tự động chuyển sang MongoDB (Failover):{' '}
                    <strong>{dbStatus.fallbackCount}</strong>
                  </div>
                </>
              ) : (
                <p className="muted-empty">{emptyMessage}</p>
              )}
            </div>
          )}

          {/* TAB 2: Match History */}
          {tab === 'matches' && (
            <div className="db-list-body">
              {matchesRes && (
                <div className="db-source-bar">
                  <span>
                    Nguồn truy vấn:{' '}
                    <strong className={`src-${matchesRes.source}`}>
                      {formatSourceLabel(
                        matchesRes.source,
                        matchesRes.fallbackUsed,
                      )}
                    </strong>
                  </span>
                  <span>{matchesRes.latencyMs}ms</span>
                </div>
              )}

              {!matchesRes ? (
                <p className="muted-empty">{emptyMessage}</p>
              ) : matchesRes.data.length === 0 ? (
                <p className="muted-empty">
                  Chưa có trận đấu nào được lưu. Kết thúc 1 ván để dữ liệu lưu song song vào Supabase &amp; MongoDB!
                </p>
              ) : (
                <div className="history-cards">
                  {matchesRes.data.map((m) => (
                    <div key={m.id} className="history-card">
                      <div className="hc-top">
                        <strong>🏆 {m.winnerName}</strong>
                        <span className="hc-badge">{m.winTitle}</span>
                      </div>
                      <div className="hc-meta">
                        Phòng {m.roomCode} • {m.totalTurns} lượt •{' '}
                        {m.builtLandmarksCount} biểu tượng •{' '}
                        {new Date(m.finishedAt).toLocaleString('vi-VN')}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Leaderboard */}
          {tab === 'leaderboard' && (
            <div className="db-list-body">
              {leaderRes && (
                <div className="db-source-bar">
                  <span>
                    Nguồn truy vấn:{' '}
                    <strong className={`src-${leaderRes.source}`}>
                      {formatSourceLabel(
                        leaderRes.source,
                        leaderRes.fallbackUsed,
                      )}
                    </strong>
                  </span>
                  <span>{leaderRes.latencyMs}ms</span>
                </div>
              )}

              {!leaderRes ? (
                <p className="muted-empty">{emptyMessage}</p>
              ) : leaderRes.data.length === 0 ? (
                <p className="muted-empty">
                  Chưa có dữ liệu bảng xếp hạng người chơi.
                </p>
              ) : (
                <div className="history-cards">
                  {leaderRes.data.map((p, idx) => (
                    <div key={p.playerKey} className="history-card leader-row">
                      <span className="leader-rank">#{idx + 1}</span>
                      <span className="leader-avatar">
                        {p.character ? (
                          <CharacterAvatar
                            character={p.character}
                            variant="head"
                            size={30}
                          />
                        ) : (
                          p.avatar
                        )}
                      </span>
                      <div className="leader-info">
                        <strong>{p.displayName}</strong>
                        <span>
                          {p.wins} thắng / {p.gamesPlayed} trận • 🏛️{' '}
                          {p.totalLandmarksBuilt}
                        </span>
                      </div>
                      <strong className="leader-worth">
                        {formatMoney(p.bestNetWorth)}
                      </strong>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
