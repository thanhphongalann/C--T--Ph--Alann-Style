import React, { useEffect, useRef, useState } from 'react';
import {
  Compass,
  Layers,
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

/**
 * Lush stylized 3D cartoon central park & sparkling lagoon courtyard
 * embedded seamlessly inside the 40-tile boardwalk (ZERO boxy frames!).
 */
const CenterCartoonParkBg: React.FC = () => (
  <svg
    className="center-park-bg"
    viewBox="0 0 700 700"
    fill="none"
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="parkLawn" cx="46%" cy="42%" r="60%">
        <stop offset="0%" stopColor="#b5ed72" />
        <stop offset="58%" stopColor="#82d452" />
        <stop offset="100%" stopColor="#58b344" />
      </radialGradient>
      <radialGradient id="parkPond" cx="42%" cy="38%" r="60%">
        <stop offset="0%" stopColor="#85f4ff" />
        <stop offset="55%" stopColor="#35cbe0" />
        <stop offset="100%" stopColor="#1ca2c4" />
      </radialGradient>
      <radialGradient id="plazaStone" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#fffdf6" stopOpacity="0.92" />
        <stop offset="76%" stopColor="#f3ebd8" stopOpacity="0.86" />
        <stop offset="100%" stopColor="#e5d7ba" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Soft lush green cartoon park meadow */}
    <rect x="0" y="0" width="700" height="700" rx="20" fill="url(#parkLawn)" />

    {/* Curved creamy-white stone garden pathways connecting the 4 directions */}
    <path
      d="M 85 615 Q 250 470 350 350 Q 450 230 615 85"
      stroke="#fff6e0"
      strokeOpacity="0.62"
      strokeWidth="44"
      strokeLinecap="round"
    />
    <path
      d="M 85 85 Q 230 230 350 350 Q 470 470 615 615"
      stroke="#fff6e0"
      strokeOpacity="0.54"
      strokeWidth="38"
      strokeLinecap="round"
    />

    {/* Sparkling Miniature Park Lagoon + Pink Lotus Pads */}
    <path
      d="M 48 395 C 45 315, 118 282, 185 305 C 245 326, 232 420, 178 465 C 122 512, 50 470, 48 395 Z"
      fill="url(#parkPond)"
      stroke="#fff2c8"
      strokeWidth="10"
    />
    <path d="M 88 375 Q 124 366 158 378" stroke="#ffffff" strokeOpacity="0.68" strokeWidth="3.5" strokeLinecap="round" />
    <circle cx="106" cy="415" r="14" fill="#4cc75c" />
    <circle cx="108" cy="413" r="5" fill="#ff7eb6" />
    <circle cx="148" cy="436" r="12" fill="#5ed66b" />
    <circle cx="149" cy="434" r="4.5" fill="#ffa8d0" />

    {/* Second Sunny Pond Cove on East Side */}
    <path
      d="M 522 252 C 565 215, 648 232, 654 298 C 660 364, 595 404, 540 375 C 488 348, 482 288, 522 252 Z"
      fill="url(#parkPond)"
      stroke="#fff2c8"
      strokeWidth="9"
    />
    <path d="M 550 296 Q 585 288 618 298" stroke="#ffffff" strokeOpacity="0.68" strokeWidth="3.5" strokeLinecap="round" />
    <circle cx="602" cy="342" r="12" fill="#4cc75c" />
    <circle cx="603" cy="340" r="4.5" fill="#ff7eb6" />

    {/* Soft Sunny Cobblestone Plaza Center Circle */}
    <circle cx="350" cy="355" r="205" fill="url(#plazaStone)" />

    {/* Cute Puffy Cartoon Park Bushes & Tiny Blossoms tucked in corners */}
    <g>
      <circle cx="52" cy="52" r="28" fill="#3ca64b" />
      <circle cx="45" cy="44" r="18" fill="#82de5c" />
      <circle cx="88" cy="44" r="18" fill="#4ab852" />
      <circle cx="648" cy="52" r="28" fill="#3ca64b" />
      <circle cx="640" cy="44" r="18" fill="#82de5c" />
      <circle cx="608" cy="46" r="18" fill="#4ab852" />
      <circle cx="54" cy="648" r="26" fill="#3ca64b" />
      <circle cx="48" cy="640" r="16" fill="#82de5c" />
      <circle cx="646" cy="648" r="26" fill="#3ca64b" />
      <circle cx="640" cy="640" r="16" fill="#82de5c" />
      {/* Tiny sunny meadow flowers */}
      <circle cx="118" cy="192" r="5" fill="#fff59d" />
      <circle cx="136" cy="206" r="4" fill="#ff9eb8" />
      <circle cx="576" cy="492" r="5" fill="#fff59d" />
      <circle cx="556" cy="510" r="4" fill="#ffffff" />
    </g>
  </svg>
);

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

  // Following is opt-in. Move once at the end of a turn, never on each hop.
  useEffect(() => {
    if (autoFollow && !anim.isAnimating && activeVisualPos !== null) {
      focusTile(activeVisualPos);
    }
  }, [autoFollow, anim.isAnimating, activeVisualPos, focusTile]);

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
        size.full ? 'has-side-labels' : '',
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
      {/* Full-bleed sunlit Vietnamese mountains & rivers horizon behind the 3D scene */}
      <Backdrop variant="game" />

      {/* Interactive 3D Viewport */}
      <div
        ref={viewportRef}
        className={`board3d-viewport ${isDragging ? 'is-dragging' : ''}`}
        {...handlers}
        onClickCapture={e => {
          if (e.detail && wasDragRef.current) e.stopPropagation();
        }}
        style={{
          perspective: `${PERSPECTIVE}px`,
          '--cam-x': `${camera.panX}px`,
          '--cam-y': `${camera.panY}px`,
          '--cam-zoom': camera.zoom,
          '--cam-tilt': `${camera.tilt}deg`,
          '--cam-yaw': `${camera.yaw}deg`,
        } as React.CSSProperties}
      >
        <div className="board3d-camera">
          {/* 3D Isometric Vietnamese Valley: Rivers, Streams, Bridges, Terraces & Karst Peaks */}
          <Terrain />

          {/* Main 11x11 Carved Lacquered Rosewood Tabletop Plinth */}
          <div className="board3d-plinth">
            <div className="plinth-wall plinth-south" aria-hidden="true" />
            <div className="plinth-wall plinth-north" aria-hidden="true" />
            <div className="plinth-wall plinth-east" aria-hidden="true" />
            <div className="plinth-wall plinth-west" aria-hidden="true" />
            <div className="plinth-shadow" aria-hidden="true" />

            {/* 11x11 Grid holding all 40 tiles + 9x9 Silk-Parchment Center Courtyard */}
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
                    isSelectableTarget={isTargetable}
                    spotlightCue={spotlightCue}
                    isStartBurst={isStartBurst}
                    onSelect={handleTileClick}
                  />
                );
              })}

              {/* 9x9 Lush Cartoon Park & Lagoon Center Courtyard */}
              <div className="board3d-center">
                <CenterCartoonParkBg />

                {/* Top Center: Lacquer Card Decks + Heritage Crest */}
                <div className="center-header-row">
                  <div
                    className={`center-deck-stack deck-chance ${
                      !anim.isAnimating &&
                      game.activePrompt?.type === 'card_reveal' &&
                      game.activePrompt.card.deck === 'chance'
                        ? 'is-drawing'
                        : ''
                    }`}
                  >
                    <span className="deck-badge">❓ CƠ HỘI</span>
                    <span className="deck-sub">10 thẻ đặc biệt</span>
                  </div>

                  <div className="center-emblem">
                    <div className="center-logo-crest">
                      <img
                        src="/assets/logo-co-phong-phu.jpg"
                        alt="Cờ Phong Phú"
                        className="center-logo-img"
                      />
                    </div>
                    <div className="center-jackpot-pill">
                      <span>🏛️ Kỳ quan đã dựng:</span>
                      <strong>{game.builtLandmarks.length}/22</strong>
                    </div>
                  </div>

                  <div
                    className={`center-deck-stack deck-community ${
                      !anim.isAnimating &&
                      game.activePrompt?.type === 'card_reveal' &&
                      game.activePrompt.card.deck === 'community'
                        ? 'is-drawing'
                        : ''
                    }`}
                  >
                    <span className="deck-badge">📦 QUỸ CHUNG</span>
                    <span className="deck-sub">Lộc chung cả làng</span>
                  </div>
                </div>

                {/* Middle Center: Carved Wood & Emerald Velvet Felt Dice Tray */}
                <div className="center-dice-stage">
                  <Dice3D
                    dice={game.dice}
                    canRoll={canRollDice && !anim.isAnimating}
                    isRolling={anim.isRollingDice}
                    isExtraRoll={game.canRollAgain}
                    onRoll={onRollDice}
                  />
                </div>

                {/* Bottom Center: 4 Islands Carved Plaques */}
                <div className="center-islands-sanctuary">
                  {ALL_ISLAND_IDS.map((islandId) => {
                    const meta = ISLAND_META[islandId];
                    const prop = game.properties[meta.tileStt];
                    const owner = prop?.ownerId
                      ? playerById[prop.ownerId]
                      : null;
                    const islandImg =
                      SPECIAL_TILE_ASSET_SLOTS[`${islandId}-main`]?.imageUrl;
                    const eventMult = prop?.eventMultiplier ?? 1;
                    return (
                      <div
                        key={islandId}
                        className="sanctuary-card"
                        style={
                          {
                            '--island-accent': meta.accent,
                            '--owner-color': owner?.color ?? '#a18253',
                          } as React.CSSProperties
                        }
                        onClick={() =>
                          handleTileClick(BOARD_TILES[meta.tileStt - 1])
                        }
                      >
                        <div className="sanctuary-head">
                          <span className="sanctuary-name">
                            {islandImg && (
                              <img
                                src={islandImg}
                                alt=""
                                className="sanctuary-mini-thumb"
                              />
                            )}
                            {meta.name}
                          </span>
                          <span className="sanctuary-stt">
                            {eventMult > 1 ? `🎉×${eventMult}` : `#${meta.tileStt}`}
                          </span>
                        </div>
                        <div className="sanctuary-owner">
                          {owner ? (
                            <>
                              <CharacterAvatar
                                character={owner.character}
                                variant="head"
                                size={18}
                              />
                              <span>{owner.name}</span>
                            </>
                          ) : (
                            <span className="unowned-text">Chưa có chủ</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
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
                        player.maroonedTurns > 0 ? 'is-marooned' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      style={
                        {
                          '--pawn-color': player.color,
                          '--pawn-x': `${center.x + 456}px`,
                          '--pawn-y': `${center.y + 456}px`,
                          '--pawn-dx': `${offset.dx}px`,
                          '--pawn-dy': `${offset.dy}px`,
                          '--hop-ms': `${anim.stepDurationMs}ms`,
                        } as React.CSSProperties
                      }
                    >
                      <div
                        className={`pawn3d-hop-arc ${
                          isHoppingMe && anim.hopStepCount > 0
                            ? anim.hopStepCount % 2 === 1
                              ? 'hop-odd'
                              : 'hop-even'
                            : ''
                        }`}
                      >
                        {/* Smooth Circular Glowing Board-Game Token Disc (NO boxy CSS cube!) */}
                        <div className="pawn3d-ground-shadow" />
                        <div className="pawn3d-token-disc" />

                        {/* Upright Hi-DPI Supersampled 3D Figurine Standing Directly on the Token Disc */}
                        <div className="pawn3d-standee">
                          <span className="pawn3d-tag">{player.name}</span>
                          <div className="pawn3d-character-standee">
                            <div className="pawn3d-hd-render">
                              <CharacterAvatar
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
          aria-label="Chuyển đổi 3D và 2D"
        >
          <Layers size={17} />
        </button>
        <button
          type="button"
          className={`cam-btn ${autoFollow ? 'is-active' : ''}`}
          onClick={() => setAutoFollow(!autoFollow)}
          title={autoFollow ? 'Đang tự bám theo lượt' : 'Bật bám theo lượt'}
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
