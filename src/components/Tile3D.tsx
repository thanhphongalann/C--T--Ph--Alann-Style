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
  getTileAssetUrl,
} from '../assets/assetRegistry';
import { CharacterAvatar } from './CharacterAvatar';

interface Tile3DProps {
  tile: TileDefinition;
  property?: PropertyState;
  owner?: PlayerState;
  isSelected: boolean;
  isActivePlayerHere: boolean;
  isSelectableTarget?: boolean;
  onSelect: (tile: TileDefinition) => void;
}

export const Tile3D: React.FC<Tile3DProps> = ({
  tile,
  property,
  owner,
  isSelected,
  isActivePlayerHere,
  isSelectableTarget,
  onSelect,
}) => {
  const colorMeta = tile.colorGroup ? COLOR_GROUP_META[tile.colorGroup] : null;
  const islandMeta = tile.islandId ? ISLAND_META[tile.islandId] : null;

  const isElevated =
    tile.isSpecialTile || tile.type === 'island' || tile.grid.isPhysicalCorner;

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

  // Every Vietnamese city & special tile displays its illustrated artwork inside a real collector frame
  const tileArtUrl = getTileAssetUrl(tile);
  const isRasterDiorama = tileArtUrl.endsWith('.jpg') || tileArtUrl.endsWith('.png');

  // Rising 3D model artwork for Lv 1, Lv 2, Lv 3 houses AND Lv 4 Vietnamese Landmark
  const risingCityArt =
    houseLevel >= MAX_HOUSE_LEVEL
      ? landmarkImg ?? tileArtUrl
      : HOUSE_ASSET_SLOTS[houseLevel]?.imageUrl ?? tileArtUrl;

  const risingCityLabel =
    houseLevel >= MAX_HOUSE_LEVEL
      ? landmark?.name ?? tile.groupLabel
      : `Cấp ${houseLevel}`;

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`Ô ${tile.stt}: ${tile.name}`}
      className={[
        'tile3d',
        `tile-type-${tile.type}`,
        `tile-edge-${tile.grid.edge}`,
        tile.grid.isPhysicalCorner ? 'is-physical-corner' : '',
        tile.isSpecialTile ? 'is-special-tile' : '',
        isElevated ? 'is-elevated' : '',
        isSelected ? 'is-selected' : '',
        isActivePlayerHere ? 'is-active-here' : '',
        isSelectableTarget ? 'is-targetable' : '',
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
      {/* 3D Extruded carved stone/wood tile side walls */}
      <span className="tile3d-side tile3d-side-south" aria-hidden="true" />
      <span className="tile3d-side tile3d-side-east" aria-hidden="true" />
      <span className="tile3d-side tile3d-side-west" aria-hidden="true" />
      <span className="tile3d-side tile3d-side-north" aria-hidden="true" />

      {/* Embossed warm parchment / handcrafted Vietnamese board tile face */}
      <div className="tile3d-top has-heritage-craft">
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

        {/* Inset Wooden/Gold Framed Artwork Window */}
        <div
          className={`tile3d-art-frame ${isRasterDiorama ? 'is-enamel-medallion' : ''}`}
          aria-hidden="true"
        >
          <img src={tileArtUrl} alt="" loading="lazy" decoding="async" />
        </div>

        {/* Printed Name & Price Stamp on Warm Ivory Parchment */}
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

        {/* =======================================================
            TRUE 3D RISING BUILDING / LANDMARK MONUMENT (Lv 1..4!)
            Rises right out of the tile in 3D on 1st purchase & every upgrade!
        ======================================================= */}
        {tile.type === 'city' && houseLevel >= 1 && (
          <div className="tile3d-monument-anchor" aria-hidden="true">
            <div
              key={`city-lv-${houseLevel}`}
              className={`building3d-rise-wrap bld-lv-${houseLevel}`}
            >
              <div className="building3d-aura" />

              {/* True CSS 3D Extruded Architectural Building Base (5 real 3D faces) */}
              <div className="building3d-prism">
                <span className="prism-top" />
                <span className="prism-wall prism-south" />
                <span className="prism-wall prism-north" />
                <span className="prism-wall prism-west" />
                <span className="prism-wall prism-east" />
              </div>

              {/* Upright Counter-Rotated 3D Model Rising Above the Extruded Base */}
              <div className="building3d-standee">
                <div className="building3d-model-frame">
                  <img src={risingCityArt} alt={risingCityLabel} />
                  {houseLevel === MAX_HOUSE_LEVEL && (
                    <span className="building3d-crown-gem">🏛️</span>
                  )}
                </div>
                <span className="building3d-badge">{risingCityLabel}</span>
              </div>
            </div>
          </div>
        )}

        {/* TRUE 3D RISING ISLAND CREST WHEN AN ISLAND IS PURCHASED */}
        {tile.type === 'island' && owner && (
          <div className="tile3d-monument-anchor" aria-hidden="true">
            <div
              key={`island-owner-${owner.id}`}
              className="building3d-rise-wrap bld-island"
            >
              <div className="building3d-aura" />
              <div className="building3d-prism">
                <span className="prism-top" />
                <span className="prism-wall prism-south" />
                <span className="prism-wall prism-north" />
                <span className="prism-wall prism-west" />
                <span className="prism-wall prism-east" />
              </div>
              <div className="building3d-standee">
                <div className="building3d-model-frame">
                  <img src={tileArtUrl} alt={tile.name} />
                </div>
                <span className="building3d-badge">🏝️ {owner.name}</span>
              </div>
            </div>
          </div>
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
