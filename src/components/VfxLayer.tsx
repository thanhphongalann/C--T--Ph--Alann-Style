import React, { useEffect, useRef, useState } from 'react';
import { ISLAND_META, formatMoney } from '@shared/constants';
import { LANDMARK_BY_ID } from '@shared/landmarksData';
import { TILE_BY_STT } from '@shared/boardData';
import type { GameState, LogEntry, PlayerState, RoomState } from '@shared/types';
import {
  HOUSE_ASSET_SLOTS,
  LANDMARK_ASSET_SLOTS,
  getTileAssetUrl,
} from '../assets/assetRegistry';

interface VfxLayerProps {
  room: RoomState;
  game: GameState;
  players: PlayerState[];
  isAnimatingMove: boolean;
}

interface FloatingMoneyFx {
  id: string;
  playerName: string;
  color: string;
  delta: number;
}

interface CenterBannerFx {
  id: string;
  kind: 'jail' | 'port' | 'landmark' | 'house' | 'takeover' | 'jackpot';
  title: string;
  subtitle: string;
  imageUrl?: string | null;
  accent?: string;
}

export const VfxLayer: React.FC<VfxLayerProps> = ({
  room,
  game,
  players,
  isAnimatingMove,
}) => {
  const [moneyPopups, setMoneyPopups] = useState<FloatingMoneyFx[]>([]);
  const [banner, setBanner] = useState<CenterBannerFx | null>(null);

  const prevCashRef = useRef<Record<string, number>>(
    Object.fromEntries(players.map((p) => [p.id, p.cash])),
  );
  const prevMaroonedRef = useRef<Record<string, number>>(
    Object.fromEntries(players.map((p) => [p.id, p.maroonedTurns])),
  );
  const prevLandmarksCountRef = useRef(game.builtLandmarks.length);
  const prevHouseLevelsRef = useRef<Record<number, number>>(
    Object.fromEntries(
      Object.entries(game.properties).map(([stt, p]) => [Number(stt), p.houseLevel]),
    ),
  );
  const prevEventMultRef = useRef<Record<number, number>>(
    Object.fromEntries(
      Object.entries(game.properties).map(([stt, p]) => [
        Number(stt),
        p.eventMultiplier ?? 1,
      ]),
    ),
  );
  const prevIslandOwnersRef = useRef<Record<number, string | null>>(
    Object.fromEntries(
      Object.values(ISLAND_META).map((m) => [
        m.tileStt,
        game.properties[m.tileStt]?.ownerId ?? null,
      ]),
    ),
  );
  const prevLogIdRef = useRef<string | null>(
    room.logs[room.logs.length - 1]?.id ?? null,
  );

  const triggerBanner = (next: Omit<CenterBannerFx, 'id'>, durationMs = 2300) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setBanner({ ...next, id });
    window.setTimeout(() => {
      setBanner((curr) => (curr?.id === id ? null : curr));
    }, durationMs);
  };

  // Trigger visual effects once pawn finishes hopping/dice finish rolling!
  useEffect(() => {
    if (isAnimatingMove) return;

    // 1. Floating money gain / loss popups
    const newPopups: FloatingMoneyFx[] = [];
    for (const p of players) {
      const prev = prevCashRef.current[p.id];
      if (prev !== undefined && p.cash !== prev) {
        const delta = p.cash - prev;
        if (Math.abs(delta) >= 20) {
          newPopups.push({
            id: `${Date.now()}-${p.id}-${Math.random().toString(36).slice(2, 5)}`,
            playerName: p.name,
            color: p.color,
            delta,
          });
        }
      }
      prevCashRef.current[p.id] = p.cash;
    }
    if (newPopups.length > 0) {
      setMoneyPopups((prev) => [...prev.slice(-4), ...newPopups]);
      window.setTimeout(() => {
        const ids = new Set(newPopups.map((n) => n.id));
        setMoneyPopups((curr) => curr.filter((x) => !ids.has(x.id)));
      }, 1750);
    }

    // 2. Jail / Deserted Island Slam VFX
    for (const p of players) {
      const prevM = prevMaroonedRef.current[p.id] ?? 0;
      if (prevM === 0 && p.maroonedTurns > 0) {
        triggerBanner(
          {
            kind: 'jail',
            title: 'VÀO ĐẢO HOANG!',
            subtitle: `${p.name} bị mắc kẹt (${p.maroonedTurns} lượt) tại góc Đảo hoang #11`,
            imageUrl: '/assets/tiles/tile-jail-deserted.jpg',
            accent: '#f43f5e',
          },
          2400,
        );
      }
      prevMaroonedRef.current[p.id] = p.maroonedTurns;
    }

    // 3. New Vietnamese Landmark Built VFX (City Level 4)
    if (game.builtLandmarks.length > prevLandmarksCountRef.current) {
      const latest = game.builtLandmarks[game.builtLandmarks.length - 1];
      const lm = latest ? LANDMARK_BY_ID[latest.landmarkId] : null;
      const city = latest ? TILE_BY_STT[latest.tileStt] : null;
      if (lm && city) {
        triggerBanner(
          {
            kind: 'landmark',
            title: `🏛️ DỰNG ${lm.name.toUpperCase()}!`,
            subtitle: `${city.name} (${lm.region}) — Kỳ quan Cấp 4 không thể mua lại!`,
            imageUrl: LANDMARK_ASSET_SLOTS[lm.id]?.imageUrl ?? null,
            accent: '#fbbf24',
          },
          2600,
        );
      }
    }
    prevLandmarksCountRef.current = game.builtLandmarks.length;

    // 3b. Festival x2 Event Organized VFX
    for (const [sttStr, prop] of Object.entries(game.properties)) {
      const stt = Number(sttStr);
      const prevMult = prevEventMultRef.current[stt] ?? 1;
      const currMult = prop.eventMultiplier ?? 1;
      if (currMult > prevMult) {
        const city = TILE_BY_STT[stt];
        if (city) {
          triggerBanner(
            {
              kind: 'jackpot',
              title: `🎉 SỰ KIỆN ×${currMult} TẠI ${city.name.toUpperCase()}!`,
              subtitle: `Giá thuê tại ${city.name} đã tăng gấp ${currMult} lần!`,
              imageUrl: getTileAssetUrl(city),
              accent: '#ec4899',
            },
            2500,
          );
        }
      }
      prevEventMultRef.current[stt] = currMult;
    }

    // 4. Island Takeover Clash VFX
    for (const meta of Object.values(ISLAND_META)) {
      const prevOwner = prevIslandOwnersRef.current[meta.tileStt];
      const currOwner = game.properties[meta.tileStt]?.ownerId ?? null;
      if (prevOwner && currOwner && prevOwner !== currOwner) {
        const newOwner = players.find((p) => p.id === currOwner);
        triggerBanner(
          {
            kind: 'takeover',
            title: `⚔️ CHIẾM ${meta.name.toUpperCase()}!`,
            subtitle: `${newOwner?.name ?? 'Người chơi'} đã thâu tóm toàn bộ hòn đảo!`,
            imageUrl: `/assets/tiles/${meta.id}-main.jpg`,
            accent: meta.accent,
          },
          2400,
        );
      }
      prevIslandOwnersRef.current[meta.tileStt] = currOwner;
    }

    // 5. Color Land House / Villa Upgrade VFX (Lv 1-3; Lv 4 shows Landmark banner above!)
    for (const [sttStr, prop] of Object.entries(game.properties)) {
      const stt = Number(sttStr);
      const prevLv = prevHouseLevelsRef.current[stt] ?? 0;
      if (prop.houseLevel > prevLv && prop.houseLevel < 4) {
        const tile = TILE_BY_STT[stt];
        const slot = HOUSE_ASSET_SLOTS[prop.houseLevel];
        triggerBanner(
          {
            kind: 'house',
            title:
              prop.houseLevel === 1
                ? `🏠 DỰNG NHÀ CẤP 1 — ${tile?.shortName?.toUpperCase() ?? ''}!`
                : `🏗️ NÂNG CẤP ${slot?.label?.toUpperCase() ?? `CẤP ${prop.houseLevel}`}!`,
            subtitle: `${tile?.name ?? `Ô #${stt}`} đã nổi công trình 3D Cấp ${prop.houseLevel}`,
            imageUrl: slot?.imageUrl ?? null,
            accent: '#f59e0b',
          },
          2100,
        );
      }
      prevHouseLevelsRef.current[stt] = prop.houseLevel;
    }

    // 6. Travel Corner Flight VFX via latest logs
    const latestLog: LogEntry | undefined = room.logs[room.logs.length - 1];
    if (latestLog && latestLog.id !== prevLogIdRef.current) {
      prevLogIdRef.current = latestLog.id;
      if (latestLog.text.includes('cất cánh Du lịch')) {
        triggerBanner(
          {
            kind: 'port',
            title: '✈️ CHUYẾN BAY DU LỊCH!',
            subtitle: latestLog.text,
            imageUrl: '/assets/tiles/tile-trade-port.jpg',
            accent: '#2dd4bf',
          },
          2100,
        );
      }
    }
  }, [
    isAnimatingMove,
    players,
    game.builtLandmarks,
    game.properties,
    room.logs,
  ]);

  const showConfetti = room.status === 'finished' && Boolean(game.winner);

  return (
    <div className="vfx-root" aria-hidden="true">
      {/* Floating Money Transfer Popups */}
      {moneyPopups.length > 0 && (
        <div className="vfx-money-stack">
          {moneyPopups.map((fx) => {
            const positive = fx.delta > 0;
            return (
              <div
                key={fx.id}
                className={`vfx-money-pill ${positive ? 'gain' : 'loss'}`}
              >
                <span
                  className="vfx-money-dot"
                  style={{ backgroundColor: fx.color }}
                />
                <span className="vfx-money-name">{fx.playerName}</span>
                <strong className="vfx-money-amt">
                  {positive ? `+${formatMoney(fx.delta)}` : formatMoney(fx.delta)}
                </strong>
                <span className="vfx-coin-burst">{positive ? '🪙✨' : '💸'}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Dramatic Event Banner VFX (Jail Bars, Airport/Port Flight, Landmark Build, Takeover) */}
      {banner && (
        <div
          key={banner.id}
          className={`vfx-banner-stage kind-${banner.kind}`}
          style={{ '--vfx-accent': banner.accent ?? '#38bdf8' } as React.CSSProperties}
        >
          {banner.kind === 'jail' && (
            <div className="vfx-jail-bars-overlay">
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
          )}

          {banner.kind === 'port' && <div className="vfx-flight-streak" />}

          <div className="vfx-banner-card">
            {banner.imageUrl && (
              <div className="vfx-banner-thumb">
                <img
                  src={banner.imageUrl}
                  alt=""
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.display = 'none';
                  }}
                />
              </div>
            )}
            <div className="vfx-banner-text">
              <strong>{banner.title}</strong>
              <span>{banner.subtitle}</span>
            </div>
          </div>
        </div>
      )}

      {/* Victory Confetti Cannon */}
      {showConfetti && (
        <div className="vfx-confetti-field">
          {Array.from({ length: 28 }).map((_, idx) => (
            <span
              key={idx}
              className={`confetti-piece cp-${(idx % 6) + 1}`}
              style={
                {
                  left: `${(idx * 3.6 + (idx % 3) * 2) % 98}%`,
                  animationDelay: `${(idx % 9) * 0.22}s`,
                  animationDuration: `${2.6 + (idx % 4) * 0.55}s`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}
    </div>
  );
};
