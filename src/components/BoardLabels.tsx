import React, { useEffect, useMemo, useState } from 'react';
import { BOARD_TILES } from '@shared/boardData';
import { TRAVEL_TILE_STT } from '@shared/constants';
import type { TileDefinition } from '@shared/types';
import { getTileLocalCenter, PERSPECTIVE, type CameraState } from '../hooks/useBoardCamera';
import { tileAmount } from '../utils/tileAmount';

interface Props {
  camera: CameraState;
  size: { width: number; height: number; full: boolean };
  dragging: boolean;
  position: number;
  animating: boolean;
  travel: boolean;
  eligible: number[] | null;
  pickLabels: Record<number, string>;
  onSelect: (tile: TileDefinition) => void;
}

const tiles = BOARD_TILES.map(tile => ({
  tile, amount: tileAmount(tile), center: getTileLocalCenter(tile.index),
}));

// Project each tile's centre through the same rotations and perspective as the
// camera. Only the anchors move in 3D. Text is rendered at native screen size.
function projectLabels(camera: CameraState, size: Props['size']) {
  const { width, height, full } = size;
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

    if (full) {
      // Finish on the outward edge of this tile, not the adjacent model.
      const corner = row === 0 || Math.abs(row) === 10;
      const edgeX = left + side * zoom * scale * (corner ? 47 : 30);
      const edgeY = top + zoom * scale * (
        (corner ? 0 : Math.sign(row) * 27 * Math.cos(tilt)) - (corner ? 22 : 14) * Math.sin(tilt)
      );
      lines += `M${Math.round(outside)} ${Math.round(labelTop)} L${Math.round(edgeX)} ${Math.round(edgeY)}`;
    }

    // Keep numbered markers outside the models in the compact view.
    const numberX = left + x * zoom * scale * .115;
    const numberY = top + y * zoom * scale * Math.cos(tilt) * .15 - 2;
    return {
      left: Math.round(full ? outside : numberX),
      top: Math.round(full ? labelTop - labelHeight / 2 : numberY - 8),
      transform: full ? (onLeft ? 'translateX(-100%)' : undefined) : 'translateX(-50%)',
    };
  });
  return { anchors, lines, labelHeight, fontSize };
}

export const BoardLabels = React.memo(function BoardLabels({
  camera, size, dragging, position, animating, travel, eligible, pickLabels, onSelect,
}: Props) {
  const { full } = size;
  const { anchors, lines, labelHeight, fontSize } = useMemo(
    () => projectLabels(camera, size), [camera, size],
  );
  const focus = Math.floor((eligible?.length ? eligible[0] - 1 : position) / 10);
  const [page, setPage] = useState(focus);
  useEffect(() => {
    if (!animating) setPage(focus);
  }, [animating, focus, eligible]);

  function label({ tile, amount: price }: typeof tiles[number]) {
    const amount = pickLabels[tile.stt] ?? price;
    const target = travel ? tile.stt !== TRAVEL_TILE_STT : eligible?.includes(tile.stt);
    const name = tile.type === 'tax' || tile.type === 'travel' ? tile.name : tile.shortName;
    return (
      <button key={tile.stt} type="button" className="tile-caption"
        data-stt={tile.stt} aria-label={`Ô ${tile.stt}, ${tile.name} ${amount}`}
        aria-current={tile.index === position ? 'step' : undefined}
        disabled={target === false} onClick={() => onSelect(tile)}
        style={full ? anchors[tile.index] : undefined}>
        {!full && <small>{tile.stt}</small>}
        <span>{name}</span>
        {amount && <b className={tile.taxAmount ? 'tax' : undefined}>{amount}</b>}
      </button>
    );
  }

  return (
    <>
      <div className={`scene-labels${dragging ? ' is-moving' : ''}`}
        style={{ '--row-height': labelHeight + 'px', fontSize } as React.CSSProperties}>
        {full && (
          <svg width="100%" height="100%" aria-hidden="true" fill="none" strokeLinecap="round">
            <path d={lines} stroke="#16465c" strokeOpacity=".56" strokeWidth="3" />
            <path d={lines} stroke="#fffdf3" strokeWidth="1.5" />
          </svg>
        )}
        {full ? tiles.map(label) : tiles.map(({ tile, amount }) => (
          <button key={tile.stt} type="button" className="scene-index"
            aria-label={`Ô ${tile.stt}, ${tile.name} ${pickLabels[tile.stt] ?? amount}`}
            disabled={travel ? tile.stt === TRAVEL_TILE_STT : !!eligible && !eligible.includes(tile.stt)}
            data-highlight={tile.index === position || eligible?.includes(tile.stt)}
            onClick={() => onSelect(tile)}
            style={anchors[tile.index]}>{tile.stt}</button>
        ))}
      </div>
      {!full && (
        <section className="tile-directory" aria-label="Tên và giá các ô">
          <div className="directory-nav">
            {[0, 1, 2, 3].map(n => (
              <button key={n} type="button" aria-pressed={page === n}
                data-eligible={eligible?.some(stt => Math.floor((stt - 1) / 10) === n)}
                onClick={() => setPage(n)}> {n * 10 + 1}–{n * 10 + 10} </button>
            ))}
          </div>
          <div className="directory-rows">{tiles.slice(page * 10, page * 10 + 10).map(label)}</div>
        </section>
      )}
    </>
  );
});
