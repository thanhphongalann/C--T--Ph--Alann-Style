import React from 'react';
import {
  COLOR_GROUP_META,
  ISLAND_META,
  MAX_HOUSE_LEVEL,
  formatMoney,
} from '@shared/constants';
import { LANDMARK_BY_ID } from '@shared/landmarksData';
import type {
  PlayerState,
  PropertyState,
  TileDefinition,
} from '@shared/types';
import {
  HOUSE_ASSET_SLOTS,
  LANDMARK_ASSET_SLOTS,
  getOwnedHouseAssetUrl,
  getTileAssetUrl,
} from '../assets/assetRegistry';
import { TileSymbol, hasTileSymbol } from './TileSymbol';
import { CharacterAvatar } from './CharacterAvatar';

interface Tile3DProps {
  tile: TileDefinition;
  property?: PropertyState;
  owner?: PlayerState;
  isSelected: boolean;
  isActivePlayerHere: boolean;
  trail: number;
  isDestination: boolean;
  isSelectableTarget?: boolean;
  spotlightCue?: string | null;
  isStartBurst?: boolean;
  onSelect: (tile: TileDefinition) => void;
}

export const Tile3D: React.FC<Tile3DProps> = ({
  tile,
  property,
  owner,
  isSelected,
  isActivePlayerHere,
  trail,
  isDestination,
  isSelectableTarget,
  spotlightCue,
  isStartBurst,
  onSelect,
}) => {
  const colorMeta = tile.colorGroup ? COLOR_GROUP_META[tile.colorGroup] : null;
  const islandMeta = tile.islandId ? ISLAND_META[tile.islandId] : null;

  const isElevated =
    tile.isSpecialTile || tile.type === 'island' || tile.grid.isPhysicalCorner;

  // Keep each tile's original board region/group color (NEVER tint the whole tile square by owner!)
  const accentColor =
    colorMeta?.hex ??
    islandMeta?.accent ??
    (tile.type === 'festival'
      ? '#be185d'
      : tile.type === 'travel'
        ? '#0f766e'
        : tile.type === 'deserted_island'
          ? '#b91c1c'
          : tile.type === 'start'
            ? '#15803d'
            : tile.type === 'chance'
              ? '#b45309'
              : tile.type === 'community'
                ? '#0369a1'
                : tile.type === 'tax'
                  ? '#9f1239'
                  : '#8b5e34');

  const houseLevel = property?.houseLevel ?? 0;
  const eventMult = property?.eventMultiplier ?? 1;
  const landmark = tile.landmarkId ? LANDMARK_BY_ID[tile.landmarkId] : null;
  const landmarkImg = tile.landmarkId
    ? LANDMARK_ASSET_SLOTS[tile.landmarkId]?.imageUrl
    : null;

  const tileArtUrl = getTileAssetUrl(tile);

  // Lv 1..3 houses use owner-colored roofs; Lv 4 uses the city's unique 3D Landmark miniature
  const risingCityArt =
    houseLevel >= MAX_HOUSE_LEVEL
      ? landmarkImg ?? tileArtUrl
      : getOwnedHouseAssetUrl(houseLevel, owner?.color);

  const risingCityLabel =
    houseLevel >= MAX_HOUSE_LEVEL
      ? landmark?.name ?? tile.groupLabel
      : `Cấp ${houseLevel}`;

  // 4 Corners, 4 Islands & #30 always display their floating 3D transparent miniature diorama directly on the tile!
  const hasAlways3DDiorama =
    tile.grid.isPhysicalCorner ||
    tile.type === 'island' ||
    tile.type === 'go_to_deserted';

  const hasOwnedCity3D = tile.type === 'city' && houseLevel >= 1;

  return (
    <div
      role="button"
      data-tile={tile.stt}
      data-trail={trail || undefined}
      aria-current={isActivePlayerHere ? 'step' : undefined}
      tabIndex={0}
      aria-label={[`Ô ${tile.stt}, ${tile.name}`, tile.price && formatMoney(tile.price), owner?.name, spotlightCue].filter(Boolean).join(' ')}
      className={[
        'tile3d',
        `tile-type-${tile.type}`,
        `tile-edge-${tile.grid.edge}`,
        tile.grid.isPhysicalCorner ? 'is-physical-corner' : '',
        tile.isSpecialTile ? 'is-special-tile' : '',
        isElevated ? 'is-elevated' : '',
        isSelected ? 'is-selected' : '',
        isActivePlayerHere ? 'is-active-here' : '',
        isDestination ? 'is-destination' : '',
        isSelectableTarget ? 'is-targetable' : '',
        isStartBurst ? 'is-start-burst' : '',
        owner ? 'is-owned' : '',
        houseLevel > 0 ? `has-building-lv-${houseLevel}` : '',
        eventMult > 1 ? 'has-festival' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={
        {
          gridRow: tile.grid.row + 1,
          gridColumn: tile.grid.col + 1,
          '--tile-accent': accentColor,
          '--owner-color': owner?.color ?? 'transparent',
        } as React.CSSProperties
      }
      onClick={(e) => {
        e.stopPropagation();
        onSelect(tile);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(tile);
        }
      }}
    >
      {/* 3D Extruded carved stone/wood tile base edges */}
      <span className="tile3d-side tile3d-side-south" aria-hidden="true" />
      <span className="tile3d-side tile3d-side-east" aria-hidden="true" />
      <span className="tile3d-side tile3d-side-west" aria-hidden="true" />
      <span className="tile3d-side tile3d-side-north" aria-hidden="true" />

      {/* Warm Tactile Ivory-Parchment Tile Surface (NO boxy dark cards!) */}
      <div className="tile3d-top has-heritage-craft">
        <div className="tile3d-face-flow">
          {/* Header Band for Cities & Islands */}
          {colorMeta || islandMeta ? (
            <div className="tile3d-band">
              <span className="tile3d-stt">{tile.stt}</span>
              <span className="tile3d-group-tag">{tile.groupLabel}</span>
            </div>
          ) : (
            <div className="tile3d-top-meta">
              <span className="tile3d-stt-pill">#{tile.stt}</span>
              {tile.grid.isPhysicalCorner && (
                <span className="tile3d-corner-crest" aria-hidden="true">❖</span>
              )}
            </div>
          )}

          {/* Compact 4-Tier Heritage Level Bar (Lv 1 -> Lv 2 -> Lv 3 -> Landmark Lv 4) */}
          {tile.type === 'city' && (
            <div
              className="tile3d-level-pips"
              title={
                houseLevel === MAX_HOUSE_LEVEL
                  ? `Biểu tượng ${landmark?.name ?? tile.groupLabel} (Cấp 4 — Không thể mua lại)`
                  : houseLevel > 0
                    ? `${HOUSE_ASSET_SLOTS[houseLevel]?.label ?? `Cấp ${houseLevel}`} nổi 3D`
                    : `${tile.name} — Chưa có chủ`
              }
            >
              {[1, 2, 3, 4].map((lv) => (
                <span
                  key={lv}
                  className={`lv-pip ${houseLevel >= lv ? 'is-lit' : ''} ${
                    lv === 4 ? 'is-crown' : ''
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* A close-up has space for the name and price below the model. */}
        <div className="tile3d-body">
          <span className="tile3d-name">{tile.shortName}</span>
          {tile.price && (
            <span className="tile3d-price">{formatMoney(tile.price)}</span>
          )}
          {tile.taxAmount && (
            <span className="tile3d-price is-tax">
              -{formatMoney(tile.taxAmount)}
            </span>
          )}
        </div>

        {/* Open Transparent Miniature Preview (kept unrotated in 3D space outside tile3d-face-flow) */}
        <div
          className={`tile3d-art-stage ${
            hasAlways3DDiorama || hasOwnedCity3D ? 'is-replaced-by-3d' : ''
          }`}
          aria-hidden="true"
        >
          {!hasAlways3DDiorama && !hasOwnedCity3D && (
            hasTileSymbol(tile.type) ? <TileSymbol type={tile.type} /> :
              <img src={tileArtUrl} alt="" loading="lazy" decoding="async" />
          )}
        </div>

        {/* =======================================================
            PURE TRANSPARENT 3D MINIATURE DIORAMA CUTOUTS — ZERO CSS BOXES/CUBES!
            1) Owned Cities: Lv1 Cottage -> Lv2 Blender House -> Lv3 Blender Royal Hotel -> Lv4 VN Landmark!
        ======================================================= */}
        {hasOwnedCity3D && (
          <div className="tile3d-monument-anchor" aria-hidden="true">
            <div
              key={`city-lv-${houseLevel}`}
              className={`diorama3d-rise-wrap dio-lv-${houseLevel}`}
            >
              <div className="diorama3d-ground-shadow" />
              {owner && (
                <div className="diorama3d-plinth-3d">
                  <span className="plinth3d-wall" />
                  <span className="plinth3d-cap" />
                </div>
              )}
              <div className="diorama3d-standee">
                {owner && <span className="diorama3d-owner-flag" />}
                <img
                  src={risingCityArt}
                  alt={risingCityLabel}
                  className="diorama3d-sprite"
                />
                <span
                  className="diorama3d-badge is-house-owner-badge"
                  style={
                    owner
                      ? {
                          borderColor:
                            houseLevel === MAX_HOUSE_LEVEL ? '#fde047' : '#ffffff',
                          boxShadow: `0 3px 12px ${owner.color}88`,
                        }
                      : undefined
                  }
                >
                  {owner && (
                    <i
                      className="owner-flag-dot"
                      style={{ backgroundColor: owner.color }}
                    />
                  )}
                  {houseLevel === MAX_HOUSE_LEVEL
                    ? `🏛️ ${risingCityLabel}`
                    : risingCityLabel}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* 2) 4 Corners (#1, #11, #21, #31), 4 Islands (#6, #16, #26, #36) & #30: Pure Floating 3D Diorama Models! */}
        {hasAlways3DDiorama && (
          <div className="tile3d-monument-anchor is-corner-or-island" aria-hidden="true">
            <div
              key={`special-${tile.stt}-${owner?.id ?? 'free'}`}
              className={`diorama3d-rise-wrap ${
                tile.grid.isPhysicalCorner
                  ? 'dio-corner'
                  : owner
                    ? 'dio-island-owned'
                    : 'dio-island'
              }`}
            >
              <div className="diorama3d-ground-shadow" />
              {tile.type === 'island' && owner && (
                <div className="diorama3d-plinth-3d is-island-plinth">
                  <span className="plinth3d-wall" />
                  <span className="plinth3d-cap" />
                </div>
              )}
              <div className="diorama3d-standee">
                {tile.type === 'island' && owner && (
                  <span className="diorama3d-owner-flag" />
                )}
                <img
                  src={tileArtUrl}
                  alt={tile.name}
                  className="diorama3d-sprite"
                />
                {tile.type === 'island' && owner && (
                  <span className="diorama3d-badge is-owner-pill">
                    🏝️ {owner.name}
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Floating Spotlight Selection Pill on glowing eligible tiles (#21 Sự kiện / #31 Du lịch) */}
        {isSelectableTarget && spotlightCue && (
          <div className="tile3d-spotlight-anchor" aria-hidden="true">
            <span className="tile3d-spotlight-cue">{spotlightCue}</span>
          </div>
        )}

        {isDestination && <span className="landing-marker" aria-hidden="true" />}

        {/* Start Tile (#1) Golden Pass/Land Shockwave Ring */}
        {isStartBurst && (
          <span className="tile3d-start-shockwave" aria-hidden="true" />
        )}

        {/* Festival Event Multiplier Floating Badge (x2 / x4) */}
        {eventMult > 1 && (
          <div
            className="tile3d-festival-badge"
            title={`Sự kiện lễ hội đang diễn ra: ×${eventMult} tiền thuê!`}
          >
            🎉×{eventMult}
          </div>
        )}

        {/* Owner Wax-Seal Medallion */}
        {owner && (
          <div
            className="tile3d-owner-ribbon"
            title={`Chủ sở hữu: ${owner.name}`}
          >
            <CharacterAvatar
              character={owner.character}
              variant="head"
              size={18}
            />
          </div>
        )}
      </div>
    </div>
  );
};
