import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Compass,
  Layers,
  Landmark,
  SlidersHorizontal,
  Focus,
  Minus,
  Plus,
  RotateCcw,
  RotateCw,
} from 'lucide-react';
import { BOARD_TILES } from '@shared/boardData';
import {
  ALL_ISLAND_IDS,
  ISLAND_META,
  MAX_HOUSE_LEVEL,
  TRAVEL_TILE_STT,
  formatMoney,
} from '@shared/constants';
import type { GameState, PlayerState, TileDefinition } from '@shared/types';
import { SPECIAL_TILE_ASSET_SLOTS } from '../assets/assetRegistry';
import { GameTitle } from './GameTitle';
import { BoardLabels } from './BoardLabels';
import { getTileLocalCenter, PERSPECTIVE, useBoardCamera } from '../hooks/useBoardCamera';
import type { TurnAnimationState } from '../hooks/useTurnAnimation';
import { CharacterAvatar } from './CharacterAvatar';
import { Dice3D } from './Dice3D';
import { Tile3D } from './Tile3D';
import {
  BoardTerrainSkirt3D,
  ViewportLandscapeBackdrop,
} from './VietnameseLandscape';

const MemoTile = React.memo(Tile3D);
const Terrain = React.memo(BoardTerrainSkirt3D);
const Backdrop = React.memo(ViewportLandscapeBackdrop);

export interface Board3DProps {
  players: PlayerState[];
  game: GameState;
  anim: TurnAnimationState;
  canRollDice: boolean;
  onRollDice: () => void;
  selectedTileStt: number | null;
  onSelectTile: (tile: TileDefinition) => void;
  travelTargetMode?: boolean;
  onPickTravelTarget?: (stt: number) => void;
  festivalEligibleStts?: number[] | null;
  festivalPickMode?: 'festival' | 'build_landmark' | null;
  spotlightUseVoucher?: boolean;
  onPickFestivalTarget?: (stt: number) => void;
}

// Arrange players sharing a tile across the screen, even after a quarter turn.
function pawnOffset(index: number, count: number, yaw: number) {
  if (count < 2) return { dx: 0, dy: 0 };
  const row = Math.floor(index / 3);
  const columns = Math.min(count - row * 3, 3);
  const across = (index % 3 - (columns - 1) / 2) * (columns === 2 ? 48 : 34);
  const depth = count <= 3 ? 10 : row === 0 ? -16 : 20;
  const angle = yaw * Math.PI / 180;
  return {
    dx: across * Math.cos(angle) + depth * Math.sin(angle),
    dy: depth * Math.cos(angle) - across * Math.sin(angle),
  };
}

const PawnAvatar = React.memo(CharacterAvatar);

export const Board3D: React.FC<Board3DProps> = ({
  players,
  game,
  anim,
  canRollDice,
  onRollDice,
  selectedTileStt,
  onSelectTile,
  travelTargetMode = false,
  onPickTravelTarget,
  festivalEligibleStts = null,
  festivalPickMode = null,
  spotlightUseVoucher = false,
  onPickFestivalTarget,
}) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const {
    camera,
    size,
    isDragging,
    autoFollow,
    setAutoFollow,
    wasDragRef,
    resetView,
    toggle2D3D,
    rotateBy,
    zoomBy,
    focusTile,
    handlers,
  } = useBoardCamera(viewportRef);
  const [toolsOpen, setToolsOpen] = useState(false);

  const isSpotlightPick = Boolean(
    travelTargetMode ||
      (festivalEligibleStts && festivalEligibleStts.length > 0),
  );

  // Make every destination visible if a selection starts while zoomed in.
  useEffect(() => {
    if (isSpotlightPick) {
      resetView(camera.yaw);
      setToolsOpen(false);
    }
  }, [isSpotlightPick, camera.yaw, resetView]);

  const currentPlayer = players[game.currentPlayerIndex];
  const visualPlayer =
    (anim.isRollingDice && game.dice.rolledByPlayerId
      ? players.find((p) => p.id === game.dice.rolledByPlayerId)
      : anim.hoppingPlayerId
        ? players.find((p) => p.id === anim.hoppingPlayerId)
        : null) ?? currentPlayer;

  const activeVisualPos = visualPlayer
    ? anim.displayPositions[visualPlayer.id] ?? visualPlayer.position
    : null;

  // Apply a step before paint so a pending follow cannot undo a resize.
  useLayoutEffect(() => {
    if (!isSpotlightPick && autoFollow && !anim.isRollingDice && activeVisualPos !== null) {
      focusTile(activeVisualPos);
    }
  }, [isSpotlightPick, autoFollow, anim.isRollingDice, activeVisualPos, focusTile]);

  const walked = anim.hopProgress
    ? [game.lastMoveFrom, ...game.lastMovePath.slice(0, anim.hopProgress.current - 1)].slice(-3)
    : [];
  const destination = anim.isHopping ? game.lastMovePath.at(-1) : null;
  const playerById = Object.fromEntries(players.map((p) => [p.id, p]));

  // Compute slot index for overlapping pawns based on CURRENT VISUAL positions
  const livingPlayers = players.filter((p) => !p.bankrupt);
  const tileGroups = new Map<number, string[]>();
  for (const p of livingPlayers) {
    const vPos = anim.displayPositions[p.id] ?? p.position;
    const arr = tileGroups.get(vPos) ?? [];
    arr.push(p.id);
    tileGroups.set(vPos, arr);
  }

  const handleTileClick = React.useCallback((tile: TileDefinition) => {
    if (travelTargetMode && onPickTravelTarget) {
      if (tile.stt !== TRAVEL_TILE_STT) {
        onPickTravelTarget(tile.stt);
      }
      return;
    }
    if (festivalEligibleStts && onPickFestivalTarget) {
      if (festivalEligibleStts.includes(tile.stt)) {
        onPickFestivalTarget(tile.stt);
      }
      // During Spotlight pick, ignore clicks on dimmed non-owned tiles
      return;
    }
    onSelectTile(tile);
  }, [travelTargetMode, onPickTravelTarget, festivalEligibleStts, onPickFestivalTarget, onSelectTile]);

  const pickLabels = React.useMemo(() => {
    const captions: Record<number, string> = {};
    for (const stt of festivalEligibleStts ?? []) {
      if (festivalPickMode === 'build_landmark') {
        const cost = BOARD_TILES[stt - 1].houseCost ?? 120;
        captions[stt] = formatMoney(spotlightUseVoucher ? Math.round(cost / 2) : cost);
      } else {
        const mult = game.properties[stt]?.eventMultiplier ?? 1;
        captions[stt] = '×' + Math.min(4, mult * 2);
      }
    }
    return captions;
  }, [festivalEligibleStts, festivalPickMode, game.properties, spotlightUseVoucher]);

  return (
    <div
      className={[
        'board3d-wrapper',
        size.full ? 'has-side-labels' : 'compact-board',
        camera.yaw % 90 === 0 ? 'square-view' : 'diamond-view',
        camera.zoom >= .8 ? 'is-close' : '',
        isSpotlightPick ? 'is-spotlight-pick' : '',
        travelTargetMode
          ? 'spotlight-travel'
          : festivalPickMode === 'build_landmark'
            ? 'spotlight-build'
            : festivalEligibleStts
              ? 'spotlight-festival'
              : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {camera.yaw % 90 !== 0 && <Backdrop variant="game" />}

      {/* Interactive 3D Viewport */}
      <div
        ref={viewportRef}
        className={`board3d-viewport ${autoFollow ? 'is-following' : ''} ${isDragging ? 'is-dragging' : ''}`}
        {...handlers}
        onClickCapture={e => {
          if (e.detail && wasDragRef.current) e.stopPropagation();
        }}
        style={{
          // Orthographic projection keeps the far edge legible in portrait and
          // avoids clipping adjacent figures when following a corner close up.
          perspective: camera.yaw % 90 === 0 ? 'none' : `${PERSPECTIVE}px`,
          '--cam-x': `${camera.panX}px`,
          '--cam-y': `${camera.panY}px`,
          '--cam-zoom': camera.zoom,
          '--cam-tilt': `${camera.tilt}deg`,
          '--cam-yaw': `${camera.yaw}deg`,
        } as React.CSSProperties}
      >
        <div className="board3d-camera">
          {/* 3D Isometric Vietnamese Valley: Rivers, Streams, Bridges, Terraces & Karst Peaks */}
          {camera.yaw % 90 !== 0 && <Terrain />}

          {/* Board base and 11 × 11 playing surface */}
          <div className="board3d-plinth">
            <div className="plinth-wall plinth-south" aria-hidden="true" />
            <div className="plinth-wall plinth-north" aria-hidden="true" />
            <div className="plinth-wall plinth-east" aria-hidden="true" />
            <div className="plinth-wall plinth-west" aria-hidden="true" />
            <div className="plinth-shadow" aria-hidden="true" />

            <div className="board3d-grid">
              {BOARD_TILES.map((tile) => {
                const prop = game.properties[tile.stt];
                const owner = prop?.ownerId ? playerById[prop.ownerId] : undefined;
                const isActiveHere =
                  anim.trailTileIndex !== null
                    ? anim.trailTileIndex === tile.index
                    : visualPlayer && !visualPlayer.bankrupt
                      ? activeVisualPos === tile.index
                      : false;

                const isTargetable =
                  (travelTargetMode && tile.stt !== TRAVEL_TILE_STT) ||
                  Boolean(
                    festivalEligibleStts &&
                      festivalEligibleStts.includes(tile.stt),
                  );

                let spotlightCue: string | null = null;
                if (festivalEligibleStts && isTargetable) {
                  if (festivalPickMode === 'build_landmark') {
                    const nextLv = (prop?.houseLevel ?? 0) + 1;
                    spotlightCue =
                      nextLv >= MAX_HOUSE_LEVEL
                        ? `🏛️ BIỂU TƯỢNG (${pickLabels[tile.stt]})`
                        : `🏗️ Cấp ${nextLv} (${pickLabels[tile.stt]})`;
                  } else {
                    spotlightCue = `✨ SỰ KIỆN ${pickLabels[tile.stt]}`;
                  }
                }

                const isStartBurst =
                  tile.stt === 1 && anim.trailTileIndex === 0;

                return (
                  <MemoTile
                    key={tile.stt}
                    tile={tile}
                    property={prop}
                    owner={owner}
                    isSelected={selectedTileStt === tile.stt}
                    isActivePlayerHere={isActiveHere}
                    trail={walked.includes(tile.index) ? walked.length - walked.indexOf(tile.index) : 0}
                    isDestination={tile.index === destination}
                    isSelectableTarget={isTargetable}
                    spotlightCue={spotlightCue}
                    isStartBurst={isStartBurst}
                    onSelect={handleTileClick}
                  />
                );
              })}

              <div className="board3d-center">
                <div className="board-bay" aria-hidden="true" />
                <div className="board-center-content">
                  <GameTitle />
                  <span className="wonder-count">
                    <Landmark size={24} /> Kỳ quan {game.builtLandmarks.length}/22
                  </span>
                  <div className="center-dice-stage">
                    <Dice3D
                      dice={game.dice}
                      canRoll={canRollDice && !anim.isAnimating}
                      isRolling={anim.isRollingDice}
                      isExtraRoll={game.canRollAgain}
                      onRoll={onRollDice}
                    />
                  </div>
                  <div className="center-islands-sanctuary">
                    {ALL_ISLAND_IDS.map(id => {
                      const meta = ISLAND_META[id];
                      const prop = game.properties[meta.tileStt];
                      const owner = prop?.ownerId ? playerById[prop.ownerId] : null;
                      const event = prop?.eventMultiplier ?? 1;
                      return (
                        <button
                          key={id}
                          type="button"
                          className="sanctuary-card"
                          style={{ '--island-accent': owner?.color ?? meta.accent } as React.CSSProperties}
                          title={meta.name + ' · ' + (owner?.name ?? 'Chưa có chủ')}
                          onClick={() => handleTileClick(BOARD_TILES[meta.tileStt - 1])}
                          disabled={isSpotlightPick && !travelTargetMode && !festivalEligibleStts?.includes(meta.tileStt)}
                        >
                          <img src={SPECIAL_TILE_ASSET_SLOTS[id + '-main']?.imageUrl ?? undefined} alt="" />
                          <span>{meta.name}{event > 1 && ' ×' + event}</span>
                          {owner && <b>{owner.name}</b>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Persistent Standing 3D Pawns — smoothly hop tile-by-tile! */}
              <div className="board3d-pawns-layer" aria-hidden="true">
                {livingPlayers.map((player) => {
                  const vPos = anim.displayPositions[player.id] ?? player.position;
                  const center = getTileLocalCenter(vPos);
                  const group = tileGroups.get(vPos) ?? [player.id];
                  const slotIdx = Math.max(0, group.indexOf(player.id));
                  const offset = pawnOffset(slotIdx, group.length, camera.yaw);
                  const isCurrent = visualPlayer?.id === player.id;
                  const isHoppingMe = anim.hoppingPlayerId === player.id;

                  return (
                    <div
                      key={player.id}
                      className={[
                        'pawn3d',
                        isCurrent ? 'is-turn' : '',
                        isHoppingMe ? 'is-hopping' : '',
                        isHoppingMe && anim.hopProgress?.transfer ? 'is-transfer' : '',
                        group.length > 1 ? 'is-sharing' : '',
                        player.maroonedTurns > 0 ? 'is-marooned' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      style={
                        {
                          '--pawn-color': player.color,
                          '--pawn-scale': group.length > 3 ? .64 : group.length === 3 ? .78 : 1,
                          '--pawn-x': `${center.x + 456}px`,
                          '--pawn-y': `${center.y + 456}px`,
                          '--pawn-dx': `${offset.dx}px`,
                          '--pawn-dy': `${offset.dy}px`,
                          '--hop-ms': `${anim.stepDurationMs}ms`,
                        } as React.CSSProperties
                      }
                    >
                      <div className="pawn3d-ground-shadow" />
                      <div
                        className={`pawn3d-hop-arc ${
                          isHoppingMe && anim.hopStepCount > 0
                            ? anim.hopStepCount % 2 === 1
                              ? 'hop-odd'
                              : 'hop-even'
                            : ''
                        }`}
                      >
                        <div className="pawn3d-token-disc" />

                        <div className="pawn3d-standee">
                          <span className="pawn3d-tag">{player.name}</span>
                          <div className="pawn3d-character-standee">
                            <div className="pawn3d-hd-render">
                              <PawnAvatar
                                character={player.character}
                                variant="full"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      <BoardLabels
        camera={camera}
        size={size}
        dragging={isDragging}
        position={activeVisualPos ?? 0}
        moving={anim.isHopping}
        properties={game.properties}
        players={players}
        travel={travelTargetMode}
        eligible={festivalEligibleStts}
        pickLabels={pickLabels}
        onSelect={handleTileClick}
      />

      {/* Floating Mobile-Friendly Camera Controls */}
      <div className={`camera-fab-stack${toolsOpen ? ' is-open' : ''}`} aria-label="Điều khiển góc nhìn 3D">
        <button type="button" className="cam-btn" aria-expanded={toolsOpen}
          onClick={() => setToolsOpen(v => !v)} aria-label="Công cụ góc nhìn">
          <SlidersHorizontal size={18} />
        </button>
        <button
          type="button"
          className="cam-btn"
          onClick={() => zoomBy(1.18)}
          title="Phóng to"
          aria-label="Phóng to"
        >
          <Plus size={18} />
        </button>
        <button
          type="button"
          className="cam-btn"
          onClick={() => zoomBy(0.84)}
          title="Thu nhỏ"
          aria-label="Thu nhỏ"
        >
          <Minus size={18} />
        </button>
        <button
          type="button"
          className="cam-btn"
          onClick={() => rotateBy(-90)}
          title="Xoay trái 90°"
          aria-label="Xoay trái 90 độ"
        >
          <RotateCcw size={17} />
        </button>
        <button
          type="button"
          className="cam-btn"
          onClick={() => rotateBy(90)}
          title="Xoay phải 90°"
          aria-label="Xoay phải 90 độ"
        >
          <RotateCw size={17} />
        </button>
        <button
          type="button"
          className={`cam-btn ${camera.tilt < 15 ? 'is-active' : ''}`}
          onClick={toggle2D3D}
          title={camera.tilt < 15 ? 'Chuyển góc 3D nghiêng' : 'Chuyển góc 2D phẳng'}
          aria-pressed={camera.tilt < 15}
          aria-label="Chuyển đổi 3D và 2D"
        >
          <Layers size={17} />
        </button>
        <button
          type="button"
          className={`cam-btn ${autoFollow ? 'is-active' : ''}`}
          onClick={() => autoFollow ? resetView(camera.yaw) : setAutoFollow(true)}
          title={autoFollow ? 'Đang tự bám theo lượt' : 'Bật bám theo lượt'}
          aria-pressed={autoFollow}
          aria-label="Bám theo người chơi đang đi"
        >
          <Focus size={17} />
        </button>
        <button
          type="button"
          className="cam-btn"
          onClick={() => resetView()}
          title="Đưa về toàn cảnh 3D"
          aria-label="Đưa về toàn cảnh 3D"
        >
          <Compass size={17} />
        </button>
      </div>
    </div>
  );
};
