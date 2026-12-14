import React, { memo, useSyncExternalStore } from 'react';
import { BOARD_TILES } from '@shared/boardData';
import {
  COLOR_GROUP_META, ISLAND_META, MAX_HOUSE_LEVEL, TRAVEL_TILE_STT, formatMoney,
} from '@shared/constants';
import type { PlayerState, PropertyState, TileDefinition } from '@shared/types';
import { getOwnedHouseAssetUrl, getTileAssetUrl } from '../assets/assetRegistry';
import type { Board3DProps } from './Board3D';
import { tileAmount } from '../utils/tileAmount';
import { CharacterAvatar } from './CharacterAvatar';
import { Dice3D } from './Dice3D';
import { ViewportLandscapeBackdrop } from './VietnameseLandscape';

type Point = { col: number; row: number };

// Fold long edges into a continuous path. The last column connects back to Start.
function foldedTrack(columns: number, rows: number, transpose = false) {
  const path: Point[] = [];
  const add = (col: number, row: number) => path.push(transpose ? { col: row, row: col } : { col, row });
  add(columns - 1, rows - 1);
  for (let row = rows - 1; row >= 0; row--) {
    for (let i = 0; i < columns - 1; i++) {
      add(row % 2 ? columns - 2 - i : i, row);
    }
  }
  for (let row = 0; row < rows - 1; row++) add(columns - 1, row);
  return { columns: transpose ? rows : columns, rows: transpose ? columns : rows, path };
}

const classic = { columns: 11, rows: 11, path: BOARD_TILES.map(t => t.grid) };
const phone = foldedTrack(5, 8);
const landscape = foldedTrack(10, 4);
const tablet = foldedTrack(5, 8, true);
const layouts = [
  { query: matchMedia('(min-width: 980px) and (min-height: 700px)'), board: classic },
  { query: matchMedia('(min-aspect-ratio: 17/10)'), board: landscape },
  { query: matchMedia('(min-aspect-ratio: 1/1)'), board: tablet },
];
function subscribe(resize: () => void) {
  layouts.forEach(({ query }) => query.addEventListener('change', resize));
  return () => layouts.forEach(({ query }) => query.removeEventListener('change', resize));
}
function currentLayout() {
  return layouts.find(({ query }) => query.matches)?.board ?? phone;
}

const Avatar = memo(CharacterAvatar);
const Landscape = memo(ViewportLandscapeBackdrop);
const tileInfo = BOARD_TILES.map(tile => ({
  image: getTileAssetUrl(tile),
  amount: tileAmount(tile),
  accent: tile.colorGroup ? COLOR_GROUP_META[tile.colorGroup].hex
    : tile.islandId ? ISLAND_META[tile.islandId].accent : undefined,
}));

// A hop changes only the previous and next tiles. Leave the other artwork intact.
const RouteTile = memo(function RouteTile({
  tile, path, prop, owner, active, target, picking, festivalPickMode, spotlightUseVoucher, onActivate,
}: {
  tile: TileDefinition;
  path: Point[];
  prop?: PropertyState;
  owner?: PlayerState;
  active: boolean;
  target?: boolean;
  picking: boolean;
  festivalPickMode: Board3DProps['festivalPickMode'];
  spotlightUseVoucher?: boolean;
  onActivate: (tile: TileDefinition) => void;
}) {
  const index = tile.index;
  const { col, row } = path[index];
  const next = path[(index + 1) % path.length];
  const direction = next.col === col ? (next.row > row ? 'down' : 'up')
    : next.col > col ? 'right' : 'left';
  const { amount, image, accent } = tileInfo[index];
  const level = prop?.houseLevel ?? 0;
  const event = prop?.eventMultiplier ?? 1;
  const building = target && festivalPickMode === 'build_landmark';
  const cost = Math.round((tile.houseCost ?? 120) * (spotlightUseVoucher ? 0.5 : 1));
  const cue = building ? formatMoney(cost) : target && festivalPickMode === 'festival'
    ? '×' + Math.min(4, event * 2) : '';
  const visibleAmount = cue || amount;
  const isBuiltCity = tile.type === 'city' && Boolean(owner) && level > 0;
  const isOwnedIsland = tile.type === 'island' && Boolean(owner);
  const isBuilt3D = isBuiltCity || isOwnedIsland;
  const isLandmark = isBuiltCity && level >= MAX_HOUSE_LEVEL;
  const art = owner && level > 0 && level < MAX_HOUSE_LEVEL
    ? getOwnedHouseAssetUrl(level, owner.color) : image;
  return (
    <button type="button" data-tile={tile.stt}
      aria-label={[`Ô ${tile.stt}, ${tile.name}`, building ? 'Xây' : '', visibleAmount,
        owner?.name, level > 0 ? 'Cấp ' + level : ''].filter(Boolean).join(' ')}
      className={[
        'route-tile',
        `route-${tile.type}`,
        active ? 'is-current' : '',
        target ? 'is-target' : '',
        owner ? 'is-owned' : '',
        isBuilt3D ? 'is-built' : '',
        isLandmark ? 'is-landmark-built' : '',
        level > 0 ? `is-lv-${level}` : '',
      ].filter(Boolean).join(' ')}
      style={{ gridRow: row + 1, gridColumn: col + 1, '--group': accent,
        '--owner': owner?.color } as React.CSSProperties}
      disabled={picking && !target}
      onClick={() => onActivate(tile)}>
      <span className={`route-face${isBuilt3D ? ' is-built' : ''}${isLandmark ? ' is-landmark-built' : ''}`}>
        <span className="route-mark" aria-hidden="true">
          {tile.stt}<i className={direction} />
        </span>
        <span className="route-picture">
          {isBuilt3D ? (
            <span className={`route-built-3d${isLandmark ? ' is-landmark' : ''}`} aria-hidden="true">
              <span className="route-pedestal-3d" />
              <span key={`b-${tile.stt}-${level}-${owner?.id}`} className="route-monument-3d">
                <span className="route-flag-3d" />
                <img src={art} alt="" decoding="async" draggable={false} />
              </span>
            </span>
          ) : <img src={art} alt="" decoding="async" draggable={false} />}
        </span>
        <span className="route-name">{tile.type === 'travel' ? tile.name : tile.shortName}</span>
        {visibleAmount && <strong className="route-amount">{visibleAmount}</strong>}
        {owner && <span className="route-owner" title={owner.name}>
          {isLandmark ? '🏛️' : level > 0 ? `C${level}` : '◆'}{event > 1 && `×${event}`}
        </span>}
      </span>
    </button>
  );
});

export function ClearBoard({
  game, players, anim, onSelectTile, travelTargetMode, onPickTravelTarget,
  festivalEligibleStts, festivalPickMode, onPickFestivalTarget, spotlightUseVoucher,
  canRollDice, onRollDice, activePlayerId, latestLog, onOpenLog,
}: Board3DProps & {
  activePlayerId?: string;
  latestLog?: string;
  onOpenLog: () => void;
}) {
  const layout = useSyncExternalStore(subscribe, currentLayout);
  const { columns, rows, path } = layout;
  const picking = travelTargetMode || Boolean(festivalEligibleStts?.length);
  const activate = React.useCallback((tile: TileDefinition) => {
    if (travelTargetMode) onPickTravelTarget?.(tile.stt);
    else if (picking) onPickFestivalTarget?.(tile.stt);
    else onSelectTile(tile);
  }, [picking, travelTargetMode, onPickTravelTarget, onPickFestivalTarget, onSelectTile]);
  const pieces = players.filter(p => !p.bankrupt).map(player => ({
    player, index: anim.displayPositions[player.id] ?? player.position,
  }));
  const activeIndex = pieces.find(p => p.player.id === activePlayerId)?.index;
  const byId = new Map(players.map(p => [p.id, p]));
  return (
    <div className="clear-board" role="group" aria-label="Bàn cờ 40 ô"
      style={{ '--columns': columns, '--rows': rows } as React.CSSProperties}>
      {layout === classic && (
        <div className="board-scenery">
          <Landscape />
          <img className="board-crest" src="/assets/logo-co-phong-phu.jpg" alt="Cờ Phong Phú" />
          <Dice3D dice={game.dice} canRoll={canRollDice && !anim.isAnimating}
            isRolling={anim.isRollingDice} isExtraRoll={game.canRollAgain} onRoll={onRollDice} />
          <button type="button" onClick={onOpenLog} className="board-news">
            {latestLog || 'Nhật ký phòng'}
          </button>
        </div>
      )}
      {BOARD_TILES.map(tile => {
        const prop = game.properties[tile.stt];
        const target = travelTargetMode ? tile.stt !== TRAVEL_TILE_STT
          : festivalEligibleStts?.includes(tile.stt);
        return (
          <RouteTile key={tile.stt} tile={tile} path={path} prop={prop}
            owner={prop?.ownerId ? byId.get(prop.ownerId) : undefined}
            active={activeIndex === tile.index} target={target} picking={picking}
            festivalPickMode={festivalPickMode} spotlightUseVoucher={spotlightUseVoucher}
            onActivate={activate} />
        );
      })}
      {pieces.map(({ player, index }) => {
        const { col, row } = path[index];
        const group = pieces.filter(p => p.index === index);
        const slot = group.findIndex(p => p.player === player);
        return (
          <div key={player.id} aria-hidden="true"
            className={`route-piece${player.id === activePlayerId ? ' is-turn' : ''}`}
            style={{
              transform: `translate(${col * 100}%, ${row * 100}%)`,
              transitionDuration: anim.hoppingPlayerId === player.id ? `${anim.stepDurationMs * 0.82}ms` : '0ms',
              '--player': player.color,
              '--offset': (slot - (group.length - 1) / 2) * Math.min(24, 54 / group.length) + '%',
              '--stack': group.length > 2 ? '24cqw' : '40cqw',
            } as React.CSSProperties}>
            <span><Avatar variant="head" character={player.character} size="100%" /></span>
          </div>
        );
      })}
    </div>
  );
}
