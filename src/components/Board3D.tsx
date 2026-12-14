import React, { useEffect, useRef } from 'react';
import {
  Compass,
  Focus,
  Layers,
  Minus,
  Plus,
  RotateCcw,
  RotateCw,
} from 'lucide-react';
import { BOARD_TILES } from '@shared/boardData';
import {
  ALL_ISLAND_IDS,
  ISLAND_META,
  TRAVEL_TILE_STT,
} from '@shared/constants';
import type { GameState, PlayerState, TileDefinition } from '@shared/types';
import { SPECIAL_TILE_ASSET_SLOTS } from '../assets/assetRegistry';
import { useBoardCamera } from '../hooks/useBoardCamera';
import type { TurnAnimationState } from '../hooks/useTurnAnimation';
import { CharacterAvatar } from './CharacterAvatar';
import { Dice3D } from './Dice3D';
import { Tile3D } from './Tile3D';
import {
  BoardTerrainSkirt3D,
  ViewportLandscapeBackdrop,
} from './VietnameseLandscape';

interface Board3DProps {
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
  onPickFestivalTarget?: (stt: number) => void;
  virtualLandscape?: boolean;
}

const PAWN_OFFSETS: Array<{ dx: number; dy: number }> = [
  { dx: -17, dy: -13 },
  { dx: 17, dy: -13 },
  { dx: -17, dy: 13 },
  { dx: 17, dy: 13 },
  { dx: 0, dy: -22 },
  { dx: 0, dy: 22 },
];

function getTileCenterPx(tileIndex: number): { x: number; y: number } {
  const tile = BOARD_TILES[tileIndex];
  if (!tile) return { x: 456, y: 456 };
  const axisCenter = (gridIdx: number) => {
    if (gridIdx === 0) return 48;
    if (gridIdx === 10) return 96 + 9 * 80 + 48;
    return 96 + (gridIdx - 1) * 80 + 40;
  };
  return {
    x: axisCenter(tile.grid.col),
    y: axisCenter(tile.grid.row),
  };
}

/**
 * Hand-etched Đông Sơn bronze drum sunburst & traditional Vietnamese corner cloud border
 * rendered subtly on the silk-parchment center courtyard.
 */
const DongSonParchmentWatermark: React.FC = () => (
  <svg
    className="center-dongson-bg"
    viewBox="0 0 700 700"
    fill="none"
    aria-hidden="true"
  >
    {/* Double vintage parchment frame border */}
    <rect x="8" y="8" width="684" height="684" rx="14" stroke="#9e7437" strokeWidth="2.5" strokeOpacity="0.45" />
    <rect x="18" y="18" width="664" height="664" rx="10" stroke="#9e7437" strokeWidth="1.2" strokeDasharray="8 6" strokeOpacity="0.4" />

    {/* Traditional Vietnamese corner scrolls */}
    <g stroke="#8e652a" strokeWidth="2.2" strokeOpacity="0.45" fill="none">
      <path d="M26 62 C26 36 36 26 62 26 M26 46 C38 46 46 38 46 26" />
      <path d="M674 62 C674 36 664 26 638 26 M674 46 C662 46 654 38 654 26" />
      <path d="M26 638 C26 664 36 674 62 674 M26 654 C38 654 46 662 46 674" />
      <path d="M674 638 C674 664 664 674 638 674 M674 654 C662 654 654 662 654 674" />
    </g>

    {/* Đông Sơn Bronze Drum Concentric Medallion */}
    <g transform="translate(350 350)" stroke="#8b6226" strokeOpacity="0.22">
      <circle r="248" strokeWidth="2" />
      <circle r="232" strokeWidth="1.5" strokeDasharray="6 8" />
      <circle r="196" strokeWidth="2.2" />
      <circle r="154" strokeWidth="1.5" strokeDasharray="10 6" />
      <circle r="112" strokeWidth="2" />
      <circle r="68" strokeWidth="1.5" />
      {/* 12-ray Đông Sơn Sun Star */}
      {Array.from({ length: 12 }).map((_, i) => {
        const deg = i * 30;
        return (
          <g key={i} transform={`rotate(${deg})`}>
            <path d="M0 -68 L11 -110 L0 -152 L-11 -110 Z" fill="#9c7232" fillOpacity="0.12" stroke="none" />
            <line x1="0" y1="-156" x2="0" y2="-194" strokeWidth="1.8" />
            <circle cx="0" cy="-214" r="4" fill="#9c7232" fillOpacity="0.18" stroke="none" />
          </g>
        );
      })}
    </g>

    {/* Soft S-curve Vietnam compass rose watermark line */}
    <path
      d="M 110 560 C 210 530 280 570 350 545 C 420 520 490 565 590 535"
      stroke="#2d7d76"
      strokeOpacity="0.18"
      strokeWidth="5"
      strokeLinecap="round"
    />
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
  onPickFestivalTarget,
  virtualLandscape = false,
}) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const {
    camera,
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
  } = useBoardCamera(viewportRef, { virtualLandscape });

  const currentPlayer = players[game.currentPlayerIndex];
  const activeVisualPos = currentPlayer
    ? anim.displayPositions[currentPlayer.id] ?? currentPlayer.position
    : null;

  // Center camera on the dice tray while dice roll, then follow character step-by-step while hopping
  useEffect(() => {
    if (!autoFollow) return;
    if (anim.isRollingDice) {
      resetView('iso');
      return;
    }
    if (anim.hoppingPlayerId) {
      const hopPos = anim.displayPositions[anim.hoppingPlayerId];
      if (hopPos !== undefined) {
        focusTile(hopPos);
      }
      return;
    }
    if (currentPlayer && game.dice.rollCount > 0 && activeVisualPos !== null) {
      focusTile(activeVisualPos);
    }
  }, [
    autoFollow,
    anim.isRollingDice,
    anim.hoppingPlayerId,
    anim.hopStepCount,
    activeVisualPos,
    currentPlayer,
    game.dice.rollCount,
    focusTile,
    resetView,
  ]);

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

  const handleTileClick = (tile: TileDefinition) => {
    if (wasDragRef.current) return;
    if (travelTargetMode && onPickTravelTarget && tile.stt !== TRAVEL_TILE_STT) {
      onPickTravelTarget(tile.stt);
      return;
    }
    if (
      festivalEligibleStts &&
      onPickFestivalTarget &&
      festivalEligibleStts.includes(tile.stt)
    ) {
      onPickFestivalTarget(tile.stt);
      return;
    }
    onSelectTile(tile);
  };

  const handleDiceClick = () => {
    if (wasDragRef.current) return;
    onRollDice();
  };

  return (
    <div className="board3d-wrapper">
      {/* Full-bleed sunlit Vietnamese mountains & rivers horizon behind the 3D scene */}
      <ViewportLandscapeBackdrop variant="game" />

      {travelTargetMode && (
        <div className="sail-banner">
          ✈️ Góc Du lịch: Chạm trực tiếp 1 ô bất kỳ trên bàn cờ 3D để bay tới!
        </div>
      )}
      {festivalEligibleStts && (
        <div className="sail-banner festival-banner">
          {festivalPickMode === 'build_landmark'
            ? '🏛️ Góc #21 Xây biểu tượng: Chạm 1 tỉnh đang phát sáng để nâng cấp / dựng Biểu tượng!'
            : '🎉 Góc #21 Sự kiện: Chạm 1 thành phố bạn đang sở hữu (đang phát sáng) để ×2 giá thuê!'}
        </div>
      )}

      {/* Interactive 3D Viewport */}
      <div
        ref={viewportRef}
        className={`board3d-viewport ${isDragging ? 'is-dragging' : ''}`}
        {...handlers}
      >
        <div
          className="board3d-camera"
          style={
            {
              '--cam-x': `${camera.panX}px`,
              '--cam-y': `${camera.panY}px`,
              '--cam-zoom': camera.zoom,
              '--cam-tilt': `${camera.tilt}deg`,
              '--cam-yaw': `${camera.yaw}deg`,
            } as React.CSSProperties
          }
        >
          {/* 3D Isometric Vietnamese Valley: Rivers, Streams, Bridges, Terraces & Karst Peaks */}
          <BoardTerrainSkirt3D />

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
                    : currentPlayer && !currentPlayer.bankrupt
                      ? activeVisualPos === tile.index
                      : false;

                const isTargetable =
                  (travelTargetMode && tile.stt !== TRAVEL_TILE_STT) ||
                  Boolean(
                    festivalEligibleStts &&
                      festivalEligibleStts.includes(tile.stt),
                  );

                return (
                  <Tile3D
                    key={tile.stt}
                    tile={tile}
                    property={prop}
                    owner={owner}
                    isSelected={selectedTileStt === tile.stt}
                    isActivePlayerHere={isActiveHere}
                    isSelectableTarget={isTargetable}
                    onSelect={handleTileClick}
                  />
                );
              })}

              {/* 9x9 Traditional Silk-Parchment & Đông Sơn Center Courtyard */}
              <div className="board3d-center">
                <DongSonParchmentWatermark />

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
                    onRoll={handleDiceClick}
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
                  const center = getTileCenterPx(vPos);
                  const group = tileGroups.get(vPos) ?? [player.id];
                  const slotIdx = Math.max(0, group.indexOf(player.id));
                  const offset =
                    group.length === 1
                      ? { dx: 0, dy: 0 }
                      : PAWN_OFFSETS[slotIdx % PAWN_OFFSETS.length];
                  const isCurrent = currentPlayer?.id === player.id;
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
                          '--pawn-x': `${center.x}px`,
                          '--pawn-y': `${center.y}px`,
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
                        {/* Real 3D Extruded Chess Figurine Pedestal (rises 12px off tile!) */}
                        <div className="pawn3d-ground-shadow" />
                        <div className="pawn3d-pedestal-3d">
                          <span className="ped-top" />
                          <span className="ped-wall ped-south" />
                          <span className="ped-wall ped-north" />
                          <span className="ped-wall ped-west" />
                          <span className="ped-wall ped-east" />
                        </div>

                        {/* Upright Hi-DPI Supersampled 3D Figurine Standing ON TOP of Pedestal */}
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

      {/* Floating Mobile-Friendly Camera Controls */}
      <div className="camera-fab-stack" aria-label="Điều khiển góc nhìn 3D">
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
          onClick={() => rotateBy(-45)}
          title="Xoay trái 45°"
          aria-label="Xoay trái 45 độ"
        >
          <RotateCcw size={17} />
        </button>
        <button
          type="button"
          className="cam-btn"
          onClick={() => rotateBy(45)}
          title="Xoay phải 45°"
          aria-label="Xoay phải 45 độ"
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
          onClick={() => {
            const next = !autoFollow;
            setAutoFollow(next);
            if (next && activeVisualPos !== null) focusTile(activeVisualPos);
          }}
          title={autoFollow ? 'Đang tự bám theo lượt' : 'Bật bám theo lượt'}
          aria-label="Bám theo người chơi đang đi"
        >
          <Focus size={17} />
        </button>
        <button
          type="button"
          className="cam-btn"
          onClick={() => resetView('iso')}
          title="Đưa về toàn cảnh 3D"
          aria-label="Đưa về toàn cảnh 3D"
        >
          <Compass size={17} />
        </button>
      </div>
    </div>
  );
};
