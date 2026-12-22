import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { ChevronLeft, ChevronRight, Route } from 'lucide-react';
import { BOARD_TILES } from '@shared/boardData';
import { COLOR_GROUP_META, ISLAND_META, MAX_HOUSE_LEVEL, TRAVEL_TILE_STT } from '@shared/constants';
import { TileSymbol, hasTileSymbol } from './TileSymbol';
import { getOwnedHouseAssetUrl, getTileAssetUrl } from '../assets/assetRegistry';
import type { GameState, PlayerState, TileDefinition } from '@shared/types';
import { getTileLocalCenter, PERSPECTIVE, type CameraState } from '../hooks/useBoardCamera';
import { tileAmount } from '../utils/tileAmount';

interface Props {
  camera: CameraState;
  size: { width: number; height: number; full: boolean };
  dragging: boolean;
  position: number;
  properties: GameState['properties'];
  players: PlayerState[];
  moving: boolean;
  travel: boolean;
  eligible: number[] | null;
  pickLabels: Record<number, string>;
  onSelect: (tile: TileDefinition) => void;
}

const tiles = BOARD_TILES.map(tile => ({
  tile, amount: tileAmount(tile), center: getTileLocalCenter(tile.index),
  art: getTileAssetUrl(tile),
  accent: tile.colorGroup ? COLOR_GROUP_META[tile.colorGroup].hex
    : tile.islandId ? ISLAND_META[tile.islandId].accent : undefined,
}));

// Project each tile's centre through the same rotations and perspective as the
// camera. Only the anchors move in 3D. Text is rendered at native screen size.
function projectLabels(camera: CameraState, size: Props['size']) {
  const { width, height } = size;
  const { panX, panY, zoom } = camera;
  const yaw = camera.yaw * Math.PI / 180;
  const tilt = camera.tilt * Math.PI / 180;
  const naturalStep = 80 / Math.SQRT2 * zoom * Math.cos(tilt);
  const spacing = Math.max(naturalStep, Math.min(17, (height - 8) / 21));
  const labelHeight = Math.min(29, Math.floor(spacing) - (spacing >= 20 ? 2 : 1));
  const fontSize = Math.max(11, Math.min(15, labelHeight - 4));
  let lines = '';
  const anchors = tiles.map(({ center }) => {
    const x = center.x * Math.cos(yaw) - center.y * Math.sin(yaw);
    const y = center.x * Math.sin(yaw) + center.y * Math.cos(yaw);
    const scale = 1 / (1 - y * Math.sin(tilt) * zoom / PERSPECTIVE);
    const left = width / 2 + (panX + x * zoom) * scale;
    const top = height / 2 + (panY + y * zoom * Math.cos(tilt)) * scale;
    const onLeft = Math.abs(x) < 1 ? y > 0 : x < 0;
    const side = onLeft ? -1 : 1;
    // The diamond has ten equal steps per edge, with slightly larger corners.
    // Spread the rows a little on short screens so adjacent names never overlap.
    const row = Math.round(y / (408 * Math.SQRT2) * 10);
    // The far side also needs clearance for figures on the preceding tile.
    const clearance = row < 0 ? Math.min(168, 675 - Math.abs(x)) : 92;
    const outside = left + side * (zoom * scale * clearance + 4);
    const labelTop = spacing > naturalStep
      ? height / 2 + row * spacing
      : height / 2 + panY + row * spacing - 12 * zoom;

    // Finish on the outward edge of this tile, not the adjacent model.
    const corner = row === 0 || Math.abs(row) === 10;
    const edgeX = left + side * zoom * scale * (corner ? 47 : 30);
    const edgeY = top + zoom * scale * (
      (corner ? 0 : Math.sign(row) * 27 * Math.cos(tilt)) - (corner ? 22 : 14) * Math.sin(tilt)
    );
    lines += `M${Math.round(outside)} ${Math.round(labelTop)} L${Math.round(edgeX)} ${Math.round(edgeY)}`;

    return {
      left: Math.round(outside),
      top: Math.round(labelTop - labelHeight / 2),
      transform: onLeft ? 'translateX(-100%)' : undefined,
    };
  });
  return { anchors, lines, labelHeight, fontSize };
}

function TileStrip({ position, travel, eligible, pickLabels, onSelect, players, properties, moving, size }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const list = eligible ? tiles.filter(({ tile }) => eligible.includes(tile.stt)) : tiles;
  const target = eligible ? list[0]?.tile.index : position;
  const vertical = window.matchMedia('(orientation: landscape) and (max-height: 599px)').matches;

  useLayoutEffect(() => {
    const el = track.current;
    const item = el?.querySelector<HTMLElement>('[data-stt="' + ((target ?? 0) + 1) + '"]');
    if (!el || !item) return;
    // Scroll the strip only. An instant reset at the start avoids rewinding through 40 tiles.
    const offset = vertical ? item.offsetTop - (el.clientHeight - item.offsetHeight) / 2
      : item.offsetLeft - (el.clientWidth - item.offsetWidth) / 2;
    const distance = Math.abs((vertical ? el.scrollTop : el.scrollLeft) - offset);
    const smooth = moving && distance < 190 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ left: vertical ? 0 : offset, top: vertical ? offset : 0, behavior: smooth ? 'smooth' : 'instant' });
  }, [target, moving, vertical, size.width, size.height]);

  function page(direction: number) {
    const el = track.current;
    if (!el) return;
    el.scrollBy({ left: vertical ? 0 : direction * el.clientWidth * .8,
      top: vertical ? direction * el.clientHeight * .8 : 0, behavior: 'auto' });
  }

  return (
    <nav className="tile-strip" aria-label="Lộ trình bàn cờ">
      <div className="strip-head">
        <Route size={16} />
        <strong>{travel || eligible ? 'Chọn điểm đến' : 'Lộ trình'}</strong>
        <button type="button" aria-label="Xem các ô trước" onClick={() => page(-1)}><ChevronLeft size={20} /></button>
        <button type="button" aria-label="Xem các ô tiếp theo" onClick={() => page(1)}><ChevronRight size={20} /></button>
      </div>
      <div ref={track} className="strip-items">
        {list.map(({ tile, art, accent, amount }) => {
          const prop = properties[tile.stt];
          const owner = prop?.ownerId && players.find(p => p.id === prop.ownerId);
          const level = prop?.houseLevel ?? 0;
          const image = owner && tile.type === 'city' && level && level < MAX_HOUSE_LEVEL
            ? getOwnedHouseAssetUrl(level, owner.color) : art;
          const value = pickLabels[tile.stt] ?? amount;
          const name = tile.type === 'travel' ? tile.name : tile.shortName;
          return (
            <button key={tile.stt} type="button" className={'strip-tile strip-' + tile.type}
              data-stt={tile.stt}
              style={{ '--accent': accent, '--owner': owner ? owner.color : undefined } as React.CSSProperties}
              aria-current={tile.index === position ? 'step' : undefined}
              aria-label={[`Ô ${tile.stt}, ${tile.name}`, value, owner && owner.name].filter(Boolean).join(' ')}
              disabled={travel && tile.stt === TRAVEL_TILE_STT}
              onClick={() => onSelect(tile)}>
              <small>{tile.stt}</small>
              {owner && <i title={owner.name}>{level || '◆'}</i>}
              {hasTileSymbol(tile.type)
                ? <TileSymbol type={tile.type} />
                : <img src={image} alt="" draggable={false} />}
              <span>{name}</span>
              {value && <b className={tile.taxAmount ? 'tax' : undefined}>{value}</b>}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export const BoardLabels = React.memo(function BoardLabels(props: Props) {
  const { camera, size, dragging, position, travel, eligible, pickLabels, onSelect } = props;
  const { full } = size;
  const { anchors, lines, labelHeight, fontSize } = useMemo(
    () => (full ? projectLabels(camera, size) : { anchors: [], lines: '', labelHeight: 0, fontSize: 12 }),
    [camera, size, full],
  );

  if (!full) return <TileStrip {...props} />;

  function label({ tile, amount: price }: typeof tiles[number]) {
    const amount = pickLabels[tile.stt] ?? price;
    const target = travel ? tile.stt !== TRAVEL_TILE_STT : eligible?.includes(tile.stt);
    const name = tile.type === 'tax' || tile.type === 'travel' ? tile.name : tile.shortName;
    return (
      <button key={tile.stt} type="button" className="tile-caption"
        data-stt={tile.stt} aria-label={`Ô ${tile.stt}, ${tile.name} ${amount}`}
        aria-current={tile.index === position ? 'step' : undefined}
        disabled={target === false} onClick={() => onSelect(tile)}
        style={anchors[tile.index]}>
        <span>{name}</span>
        {amount && <b className={tile.taxAmount ? 'tax' : undefined}>{amount}</b>}
      </button>
    );
  }

  return (
    <div className={`scene-labels${dragging ? ' is-moving' : ''}`}
      style={{ '--row-height': labelHeight + 'px', fontSize } as React.CSSProperties}>
      <svg width="100%" height="100%" aria-hidden="true" fill="none" strokeLinecap="round">
        <path d={lines} stroke="#16465c" strokeOpacity=".56" strokeWidth="3" />
        <path d={lines} stroke="#fffdf3" strokeWidth="1.5" />
      </svg>
      {tiles.map(label)}
    </div>
  );
});
