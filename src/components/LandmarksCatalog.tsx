import React, { useState } from 'react';
import { CITY_TILE_BY_LANDMARK_ID } from '@shared/boardData';
import { COLOR_GROUP_META, formatMoney } from '@shared/constants';
import { VIETNAMESE_LANDMARKS } from '@shared/landmarksData';
import type { GameState, LandmarkRegion, PlayerState } from '@shared/types';
import { LANDMARK_ASSET_SLOTS } from '../assets/assetRegistry';

interface LandmarksCatalogProps {
  game: GameState;
  players: PlayerState[];
}

const REGION_FILTERS: Array<'Tất cả' | LandmarkRegion> = [
  'Tất cả',
  'Miền Bắc',
  'Miền Trung',
  'Miền Nam',
];

export const LandmarksCatalog: React.FC<LandmarksCatalogProps> = ({
  game,
  players,
}) => {
  const [region, setRegion] = useState<'Tất cả' | LandmarkRegion>('Tất cả');
  const playerById = Object.fromEntries(players.map((p) => [p.id, p]));

  const filtered =
    region === 'Tất cả'
      ? VIETNAMESE_LANDMARKS
      : VIETNAMESE_LANDMARKS.filter((lm) => lm.region === region);

  return (
    <div className="catalog-panel">
      <div className="catalog-header">
        <div>
          <h4>22 Tỉnh/Thành &amp; Biểu tượng Việt Nam</h4>
          <p className="muted-sub">
            Kỳ quan Cấp 4 đã dựng: <strong>{game.builtLandmarks.length}/22</strong>
          </p>
        </div>
      </div>

      <div className="region-tabs">
        {REGION_FILTERS.map((r) => (
          <button
            key={r}
            type="button"
            className={`region-tab ${region === r ? 'active' : ''}`}
            onClick={() => setRegion(r)}
          >
            {r}
          </button>
        ))}
      </div>

      <div className="catalog-list">
        {filtered.map((lm) => {
          const cityTile = CITY_TILE_BY_LANDMARK_ID[lm.id];
          const prop = cityTile ? game.properties[cityTile.stt] : undefined;
          const owner = prop?.ownerId ? playerById[prop.ownerId] : null;
          const colorHex = cityTile?.colorGroup
            ? COLOR_GROUP_META[cityTile.colorGroup].hex
            : '#38bdf8';
          const isMonument = (prop?.houseLevel ?? 0) >= 4;
          const lmImg = LANDMARK_ASSET_SLOTS[lm.id]?.imageUrl;

          return (
            <div
              key={lm.id}
              className={`catalog-item ${isMonument ? 'is-built' : ''}`}
            >
              <div className="ci-glyph-box has-img">
                {lmImg ? (
                  <img src={lmImg} alt={lm.name} loading="lazy" />
                ) : (
                  <span>{lm.placeholderGlyph}</span>
                )}
                <small>{cityTile ? `Ô #${cityTile.stt}` : `#${lm.stt}`}</small>
              </div>
              <div className="ci-body">
                <div className="ci-title-row">
                  <strong>
                    {lm.province} — {lm.name}
                  </strong>
                  <span
                    className={`diff-tag ${
                      lm.difficulty === 'Trung bình' ? 'mid' : 'easy'
                    }`}
                  >
                    {lm.difficulty}
                  </span>
                </div>
                <div className="ci-loc">{lm.region}</div>
                <div className="ci-desc">{lm.visualDesc}</div>
                <div className="ci-footer">
                  <span>
                    Giá mua:{' '}
                    <strong>{formatMoney(cityTile?.price ?? lm.buildCost)}</strong>
                  </span>
                  {owner ? (
                    <span
                      className="built-pill"
                      style={{ borderColor: owner.color }}
                    >
                      {owner.name} • Cấp {prop?.houseLevel ?? 0}
                      {(prop?.eventMultiplier ?? 1) > 1
                        ? ` 🎉×${prop!.eventMultiplier}`
                        : ''}
                    </span>
                  ) : (
                    <span
                      className="built-pill"
                      style={{ borderColor: colorHex, opacity: 0.75 }}
                    >
                      Chưa có chủ
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
