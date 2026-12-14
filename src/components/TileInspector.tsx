import React from 'react';
import {
  COLOR_GROUP_META,
  ISLAND_META,
  MAX_HOUSE_LEVEL,
  formatMoney,
} from '@shared/constants';
import { LANDMARK_BY_ID } from '@shared/landmarksData';
import {
  calculateCityTakeoverCost,
  calculateIslandTakeoverCost,
  calculateTileRent,
} from '@shared/rules';
import type { GameState, PlayerState, TileDefinition } from '@shared/types';
import { HOUSE_ASSET_SLOTS, getTileAssetUrl } from '../assets/assetRegistry';

interface TileInspectorProps {
  tile: TileDefinition | null;
  game: GameState;
  players: PlayerState[];
}

export const TileInspector: React.FC<TileInspectorProps> = ({
  tile,
  game,
  players,
}) => {
  if (!tile) {
    return (
      <div className="inspector-empty">
        <p>Chạm vào bất kỳ ô nào trên bàn cờ 3D để xem thông tin chi tiết, giá thuê và trạng thái Sự kiện ×2.</p>
      </div>
    );
  }

  const prop = game.properties[tile.stt];
  const owner = prop?.ownerId
    ? players.find((p) => p.id === prop.ownerId) ?? null
    : null;
  const colorMeta = tile.colorGroup ? COLOR_GROUP_META[tile.colorGroup] : null;
  const islandMeta = tile.islandId ? ISLAND_META[tile.islandId] : null;
  const landmark = tile.landmarkId ? LANDMARK_BY_ID[tile.landmarkId] : null;
  const eventMult = prop?.eventMultiplier ?? 1;
  const currentRent = calculateTileRent(tile.stt, game.properties);
  const takeoverCost =
    owner && tile.type === 'island'
      ? calculateIslandTakeoverCost(tile.stt, game.properties)
      : owner && tile.type === 'city' && (prop?.houseLevel ?? 0) < MAX_HOUSE_LEVEL
        ? calculateCityTakeoverCost(tile.stt, game.properties)
        : null;

  const heroArtUrl = getTileAssetUrl(tile);

  return (
    <div className="tile-inspector">
      <div
        className="ti-banner has-thumb"
        style={
          {
            '--ti-accent':
              colorMeta?.hex ?? islandMeta?.accent ?? '#38bdf8',
          } as React.CSSProperties
        }
      >
        <div className="ti-hero-thumb">
          <img src={heroArtUrl} alt={tile.name} />
        </div>
        <div className="ti-banner-content">
          <div className="ti-badge-row">
            <span className="ti-stt">Ô #{tile.stt}</span>
            <span className="ti-cat">{tile.categoryLabel}</span>
            {colorMeta && <span className="ti-group">{colorMeta.label}</span>}
            {eventMult > 1 && (
              <span
                className="ti-group"
                style={{ background: '#be185d', color: '#fef08a' }}
              >
                🎉 Sự kiện ×{eventMult}
              </span>
            )}
          </div>
          <h3>{tile.name}</h3>
          <p className="ti-func">{tile.functionDesc}</p>
        </div>
      </div>

      {/* Ownership & Economy */}
      {(tile.type === 'city' || tile.type === 'island') && (
        <div className="ti-section">
          <div className="ti-kv">
            <span>Chủ sở hữu</span>
            <strong>
              {owner ? (
                <span style={{ color: owner.color }}>{owner.name}</span>
              ) : (
                'Chưa có chủ'
              )}
            </strong>
          </div>
          {tile.price && (
            <div className="ti-kv">
              <span>Giá mua</span>
              <strong>{formatMoney(tile.price)}</strong>
            </div>
          )}
          {owner && (
            <div className="ti-kv highlight">
              <span>
                Phí thuê hiện tại
                {eventMult > 1 ? ` (🎉 ×${eventMult})` : ''}
              </span>
              <strong>{formatMoney(currentRent)}</strong>
            </div>
          )}
          {takeoverCost !== null && (
            <div className="ti-kv">
              <span>Chi phí mua lại</span>
              <strong>{formatMoney(takeoverCost)}</strong>
            </div>
          )}
          {tile.type === 'city' && (prop?.houseLevel ?? 0) >= MAX_HOUSE_LEVEL && (
            <div className="ti-kv">
              <span>Bảo vệ Kỳ quan</span>
              <strong style={{ color: '#6ee7b7' }}>Không thể mua lại ✓</strong>
            </div>
          )}
        </div>
      )}

      {/* City Rent Progression */}
      {tile.type === 'city' && tile.baseRent && (
        <div className="ti-section">
          <h5>
            Bảng giá thuê &amp; Biểu tượng ({prop?.houseLevel ?? 0}/4)
          </h5>
          <div className="ti-rent-table">
            {[1, 2, 3, 4].map((lv) => {
              const mult = [1, 1.5, 3.5, 6.5, 12][lv];
              const isCurr = prop?.houseLevel === lv;
              const label =
                lv === 4
                  ? `🏛️ ${landmark?.name ?? tile.groupLabel} (Cấp 4)`
                  : lv === 1
                    ? '🏠 Mua lần 1 — Cấp 1 (3D)'
                    : `${HOUSE_ASSET_SLOTS[lv]?.label} (3D)`;
              return (
                <div key={lv} className={isCurr ? 'active-row' : ''}>
                  <span>{label}</span>
                  <strong>{formatMoney(Math.round(tile.baseRent! * mult * eventMult))}</strong>
                </div>
              );
            })}
          </div>
          {tile.houseCost && (
            <p className="ti-note">
              Đủ bộ màu cùng cụm được cộng thêm <strong>×1.3 tiền thuê</strong>. Chi phí nâng cấp mỗi cấp (Cấp 2 → 3 → Biểu tượng):{' '}
              <strong>{formatMoney(tile.houseCost)}</strong>. Khi dừng ở góc <strong>Sự kiện &amp; Xây biểu tượng (#21)</strong> bạn có thể chọn thành phố này để ×2 giá thuê hoặc nâng cấp / dựng Biểu tượng ngay!
            </p>
          )}
        </div>
      )}

      {tile.type === 'tax' && tile.taxAmount && (
        <div className="ti-section">
          <div className="ti-kv">
            <span>Mức thuế</span>
            <strong className="text-danger">-{formatMoney(tile.taxAmount)}</strong>
          </div>
        </div>
      )}
    </div>
  );
};
