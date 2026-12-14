import React, { useEffect, useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  Dices,
  Flag,
  Landmark,
  LogOut,
  MapPin,
  MessageSquare,
  RotateCw,
  Smartphone,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { TILE_BY_STT } from '@shared/boardData';
import { formatMoney } from '@shared/constants';
import {
  getPlayerOwnedColorPairs,
  getPlayerOwnedIslands,
} from '@shared/rules';
import type {
  ActionResponsePayload,
  RoomState,
  TileDefinition,
} from '@shared/types';
import { useTurnAnimation } from '../hooks/useTurnAnimation';
import { ActionModal } from './ActionModal';
import { Board3D } from './Board3D';
import { CharacterAvatar } from './CharacterAvatar';
import { LandmarksCatalog } from './LandmarksCatalog';
import { LogChatPanel } from './LogChatPanel';
import { PlayersPanel } from './PlayersPanel';
import { TileInspector } from './TileInspector';
import { VfxLayer } from './VfxLayer';

interface GameScreenProps {
  room: RoomState;
  myPlayerId: string | null;
  connected: boolean;
  onRollDice: () => void;
  onSubmitAction: (payload: ActionResponsePayload) => void;
  onEndTurn: () => void;
  onSendChat: (text: string) => void;
  onLeaveRoom: () => void;
  onRematchLobby: () => void;
}

type DesktopTab = 'tile' | 'log' | 'landmarks';
type MobileSheet = null | 'players' | 'tile' | 'log' | 'landmarks';

function formatCountdown(msRemaining: number): string {
  const sec = Math.max(0, Math.floor(msRemaining / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const GameScreen: React.FC<GameScreenProps> = ({
  room,
  myPlayerId,
  connected,
  onRollDice,
  onSubmitAction,
  onEndTurn,
  onSendChat,
  onLeaveRoom,
  onRematchLobby,
}) => {
  const game = room.game!;
  const [selectedTileStt, setSelectedTileStt] = useState<number | null>(1);
  const [desktopTab, setDesktopTab] = useState<DesktopTab>('log');
  const [mobileSheet, setMobileSheet] = useState<MobileSheet>(null);
  const [promptMinimized, setPromptMinimized] = useState(false);
  const [travelTargetMode, setTravelTargetMode] = useState(false);
  const [festivalTargetMode, setFestivalTargetMode] = useState<
    'festival' | 'build_landmark' | null
  >(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [lastSeenLogCount, setLastSeenLogCount] = useState(room.logs.length);
  const [vpSize, setVpSize] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1200,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));
  const [virtualLandscape, setVirtualLandscape] = useState(false);
  const [dismissedRotateTip, setDismissedRotateTip] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const syncVp = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      setVpSize({ w, h });
      if (w > h && h <= 540) {
        // Native hardware landscape achieved -> turn off CSS virtual rotation automatically
        setVirtualLandscape(false);
      }
    };
    window.addEventListener('resize', syncVp);
    window.addEventListener('orientationchange', syncVp);
    return () => {
      window.removeEventListener('resize', syncVp);
      window.removeEventListener('orientationchange', syncVp);
    };
  }, []);

  const isNativeMobileLandscape = vpSize.w > vpSize.h && vpSize.h <= 540;
  const isMobilePortrait = vpSize.w < 768 && vpSize.h > vpSize.w;
  const isMobileLandscapeMode = isNativeMobileLandscape || virtualLandscape;
  const showPortraitRotatePrompt =
    isMobilePortrait && !virtualLandscape && !dismissedRotateTip;

  const handleEnterLandscape = async () => {
    setDismissedRotateTip(true);
    let lockedNative = false;
    try {
      if (
        document.documentElement.requestFullscreen &&
        !document.fullscreenElement
      ) {
        await document.documentElement.requestFullscreen();
      }
      const orient = screen.orientation as ScreenOrientation & {
        lock?: (orientation: string) => Promise<void>;
      };
      if (orient?.lock) {
        await orient.lock('landscape');
        lockedNative = true;
      }
    } catch {
      lockedNative = false;
    }
    if (!lockedNative) {
      setVirtualLandscape(true);
    }
  };

  const handleExitLandscape = async () => {
    setVirtualLandscape(false);
    try {
      const orient = screen.orientation as ScreenOrientation & {
        unlock?: () => void;
      };
      orient?.unlock?.();
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // ignore if not fullscreen
    }
  };

  // Re-open prompt whenever a new prompt arrives
  useEffect(() => {
    setPromptMinimized(false);
    setTravelTargetMode(false);
    setFestivalTargetMode(null);
  }, [game.activePrompt]);

  useEffect(() => {
    if (mobileSheet === 'log') {
      setLastSeenLogCount(room.logs.length);
    }
  }, [mobileSheet, room.logs.length]);

  const me = room.players.find((p) => p.id === myPlayerId) ?? null;
  const currentPlayer = room.players[game.currentPlayerIndex] ?? null;
  const isMyTurn = Boolean(me && currentPlayer && me.id === currentPlayer.id && !me.bankrupt);
  const anim = useTurnAnimation(game, room.players);
  const canRollNow = Boolean(
    isMyTurn &&
      game.phase === 'waiting_roll' &&
      !game.activePrompt &&
      !anim.isAnimating,
  );
  const myActivePrompt =
    !anim.isAnimating &&
    game.activePrompt &&
    me &&
    game.activePrompt.playerId === me.id
      ? game.activePrompt
      : null;

  const timeRemainingMs = Math.max(0, game.endsAt - nowMs);
  const isTimeLow = timeRemainingMs < 120_000;
  const unreadLogs = Math.max(0, room.logs.length - lastSeenLogCount);

  const selectedTile: TileDefinition | null = selectedTileStt
    ? TILE_BY_STT[selectedTileStt] ?? null
    : null;

  const handleSelectTile = (tile: TileDefinition) => {
    setSelectedTileStt(tile.stt);
    setDesktopTab('tile');
    if (isMobileLandscapeMode || window.innerWidth < 1024) {
      setMobileSheet('tile');
    }
  };

  const handleCopyInvite = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set('room', room.code);
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      window.prompt('Link mời vào phòng:', url.toString());
    }
  };

  const handlePickTravelTarget = (stt: number) => {
    setTravelTargetMode(false);
    onSubmitAction({
      kind: 'travel_select',
      targetStt: stt,
    });
  };

  const handlePickFestivalTarget = (stt: number) => {
    const mode = festivalTargetMode ?? 'festival';
    setFestivalTargetMode(null);
    onSubmitAction({
      kind: 'festival_select',
      mode,
      targetStt: stt,
    });
  };

  const festivalEligibleStts =
    festivalTargetMode && myActivePrompt?.type === 'festival_select'
      ? festivalTargetMode === 'build_landmark'
        ? myActivePrompt.buildableCityStts
        : myActivePrompt.eligibleTileStts
      : null;

  const isMapPickingMode = travelTargetMode || Boolean(festivalEligibleStts);

  const latestLog = room.logs[room.logs.length - 1];

  return (
    <div
      className={[
        'game-shell',
        isMobileLandscapeMode ? 'is-mobile-landscape' : '',
        virtualLandscape ? 'is-virtual-landscape' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* TOP BAR (Shared PC + Mobile, compact floating pill in Mobile Landscape) */}
      <header className="game-topbar">
        <div className="topbar-left">
          <img
            src="/assets/logo-co-phong-phu.jpg"
            alt="Cờ Phong Phú"
            className="topbar-brand-logo"
          />
          <button
            type="button"
            className="room-pill-btn"
            onClick={handleCopyInvite}
            title="Nhấn để sao chép link mời phòng"
          >
            <span className={`dot-live ${connected ? 'on' : 'off'}`} />
            <strong>{room.code}</strong>
            {copiedLink ? <Check size={13} /> : <Copy size={13} />}
          </button>

          <div className={`timer-pill ${isTimeLow ? 'is-low' : ''}`}>
            <Clock size={14} />
            <span>{formatCountdown(timeRemainingMs)}</span>
          </div>
        </div>

        {/* Desktop center ticker */}
        <div className="topbar-center-ticker">
          {currentPlayer && (
            <span className="turn-pill">
              <span
                className="turn-dot"
                style={{ backgroundColor: currentPlayer.color }}
              />
              Lượt #{game.turnNumber}: <strong>{currentPlayer.name}</strong>
              {isMyTurn && <em className="you-badge">Lượt của bạn!</em>}
            </span>
          )}
        </div>

        <div className="topbar-right">
          <span className="parking-mini-pill" title="Số Kỳ quan/Biểu tượng Việt Nam đã dựng">
            🏛️ {game.builtLandmarks.length}/22
          </span>
          {(isMobilePortrait || isMobileLandscapeMode) && (
            <button
              type="button"
              className={`topbar-icon-btn mobile-rotate-btn ${
                isMobileLandscapeMode ? 'is-active' : ''
              }`}
              onClick={
                isMobileLandscapeMode ? handleExitLandscape : handleEnterLandscape
              }
              title={
                isMobileLandscapeMode
                  ? 'Thoát chế độ xoay ngang'
                  : 'Xoay ngang toàn màn hình'
              }
              aria-label="Chuyển đổi xoay ngang điện thoại"
            >
              <RotateCw size={15} />
            </button>
          )}
          <button
            type="button"
            className="topbar-icon-btn"
            onClick={() => {
              if (window.confirm('Bạn muốn rời khỏi màn hình trận đấu?')) {
                onLeaveRoom();
              }
            }}
            title="Rời phòng"
            aria-label="Rời phòng"
          >
            <LogOut size={16} />
          </button>
        </div>
      </header>

      {/* MOBILE COMPACT PLAYER STRIP (Only shown < 1024px) */}
      <div className="mobile-players-strip" aria-label="Danh sách người chơi">
        {room.players.map((p) => {
          const isTurn = currentPlayer?.id === p.id && !p.bankrupt;
          const islands = getPlayerOwnedIslands(game.properties, p.id).length;
          const pairs = getPlayerOwnedColorPairs(game.properties, p.id).length;
          return (
            <button
              key={p.id}
              type="button"
              className={`m-player-chip ${isTurn ? 'is-turn' : ''} ${
                p.id === myPlayerId ? 'is-me' : ''
              } ${p.bankrupt ? 'is-out' : ''}`}
              style={{ '--p-color': p.color } as React.CSSProperties}
              onClick={() => setMobileSheet('players')}
            >
              <span className="mp-avatar">
                <CharacterAvatar
                  character={p.character}
                  variant="head"
                  size={24}
                />
              </span>
              <div className="mp-text">
                <span className="mp-name">{p.name}</span>
                <strong className="mp-cash">
                  {p.bankrupt ? 'Phá sản' : formatMoney(p.cash)}
                </strong>
              </div>
              <span className="mp-progress">
                🏝️{islands} 🎨{pairs}
              </span>
            </button>
          );
        })}
      </div>

      {/* MAIN 3-COLUMN WORKSPACE (Mobile collapses to Full-Bleed 3D Stage!) */}
      <div className="game-workspace">
        {/* LEFT SIDEBAR (PC only) */}
        <aside className="desktop-sidebar left-sidebar">
          <PlayersPanel
            players={room.players}
            game={game}
            myPlayerId={myPlayerId}
          />
        </aside>

        {/* CENTER 3D STAGE */}
        <main className="center-stage">
          {/* Live subtle activity banner on top of board (no spoiler while dice spin / pawn hops!) */}
          {!isMapPickingMode &&
            (anim.isRollingDice || anim.isHopping || latestLog) && (
              <div
                className="stage-live-toast"
                onClick={() => setMobileSheet('log')}
              >
                <span>
                  {anim.isRollingDice
                    ? `🎲 ${currentPlayer?.name ?? 'Người chơi'} đang tung xúc xắc...`
                    : anim.isHopping && anim.hopProgress
                      ? `👣 ${currentPlayer?.name ?? 'Người chơi'} đang nhảy từng ô (${anim.hopProgress.current}/${anim.hopProgress.total})...`
                      : latestLog?.text}
                </span>
              </div>
            )}

          <Board3D
            players={room.players}
            game={game}
            anim={anim}
            canRollDice={canRollNow}
            onRollDice={onRollDice}
            selectedTileStt={selectedTileStt}
            onSelectTile={handleSelectTile}
            travelTargetMode={travelTargetMode}
            onPickTravelTarget={handlePickTravelTarget}
            festivalEligibleStts={festivalEligibleStts}
            festivalPickMode={festivalTargetMode}
            onPickFestivalTarget={handlePickFestivalTarget}
            virtualLandscape={virtualLandscape}
          />

          {/* PC FLOATING ACTION BAR */}
          <div className="desktop-action-bar">
            {anim.isRollingDice ? (
              <div className="waiting-turn-pill anim-live-pill">
                🎲 Đang tung xúc xắc...
              </div>
            ) : anim.isHopping && anim.hopProgress ? (
              <div className="waiting-turn-pill anim-live-pill">
                👣 Đang di chuyển bước {anim.hopProgress.current}/
                {anim.hopProgress.total}...
              </div>
            ) : isMapPickingMode ? (
              <button
                type="button"
                className="secondary-btn"
                onClick={() => {
                  setTravelTargetMode(false);
                  setFestivalTargetMode(null);
                  setPromptMinimized(false);
                }}
              >
                Quay lại bảng chọn
              </button>
            ) : myActivePrompt && promptMinimized ? (
              <button
                type="button"
                className="primary-cta pulse-cta"
                onClick={() => setPromptMinimized(false)}
              >
                <Zap size={18} /> Mở lại bảng hành động
              </button>
            ) : canRollNow ? (
              <button
                type="button"
                className="primary-cta pulse-cta"
                onClick={onRollDice}
              >
                <Dices size={20} />
                {game.canRollAgain ? 'Tung xúc xắc (Thưởng đôi!)' : 'Tung xúc xắc'}
              </button>
            ) : isMyTurn &&
              game.phase === 'waiting_end_turn' &&
              !game.activePrompt &&
              !anim.isAnimating ? (
              <button
                type="button"
                className="primary-cta end-turn-cta"
                onClick={onEndTurn}
              >
                <Flag size={18} /> Kết thúc lượt
              </button>
            ) : (
              <div className="waiting-turn-pill">
                {currentPlayer ? (
                  <>
                    <span>{currentPlayer.avatar}</span>
                    <span>
                      {isMyTurn
                        ? 'Đang xử lý hành động...'
                        : `Đang chờ ${currentPlayer.name}...`}
                    </span>
                  </>
                ) : (
                  <span>Trận đấu đã kết thúc</span>
                )}
              </div>
            )}
          </div>
        </main>

        {/* RIGHT SIDEBAR (PC only) */}
        <aside className="desktop-sidebar right-sidebar">
          <div className="sidebar-tabs">
            <button
              type="button"
              className={`sb-tab ${desktopTab === 'log' ? 'active' : ''}`}
              onClick={() => setDesktopTab('log')}
            >
              <MessageSquare size={15} /> Log &amp; Chat
            </button>
            <button
              type="button"
              className={`sb-tab ${desktopTab === 'tile' ? 'active' : ''}`}
              onClick={() => setDesktopTab('tile')}
            >
              <MapPin size={15} /> Chi tiết ô
            </button>
            <button
              type="button"
              className={`sb-tab ${desktopTab === 'landmarks' ? 'active' : ''}`}
              onClick={() => setDesktopTab('landmarks')}
            >
              <Landmark size={15} /> 22 Biểu tượng
            </button>
          </div>
          <div className="sidebar-tab-body">
            {desktopTab === 'log' && (
              <LogChatPanel logs={room.logs} onSendChat={onSendChat} />
            )}
            {desktopTab === 'tile' && (
              <TileInspector
                tile={selectedTile}
                game={game}
                players={room.players}
              />
            )}
            {desktopTab === 'landmarks' && (
              <LandmarksCatalog game={game} players={room.players} />
            )}
          </div>
        </aside>
      </div>

      {/* MOBILE THUMB-ZONE BOTTOM DOCK (< 1024px) */}
      <nav className="mobile-bottom-dock" aria-label="Thanh thao tác nhanh">
        <div className="dock-icon-group">
          <button
            type="button"
            className={`dock-nav-btn ${mobileSheet === 'players' ? 'active' : ''}`}
            onClick={() =>
              setMobileSheet((s) => (s === 'players' ? null : 'players'))
            }
          >
            <Users size={19} />
            <span>Người chơi</span>
          </button>
          <button
            type="button"
            className={`dock-nav-btn ${mobileSheet === 'tile' ? 'active' : ''}`}
            onClick={() => setMobileSheet((s) => (s === 'tile' ? null : 'tile'))}
          >
            <MapPin size={19} />
            <span>Ô #{selectedTileStt ?? 1}</span>
          </button>
          <button
            type="button"
            className={`dock-nav-btn ${mobileSheet === 'landmarks' ? 'active' : ''}`}
            onClick={() =>
              setMobileSheet((s) => (s === 'landmarks' ? null : 'landmarks'))
            }
          >
            <Landmark size={19} />
            <span>22 BT</span>
          </button>
          <button
            type="button"
            className={`dock-nav-btn ${mobileSheet === 'log' ? 'active' : ''}`}
            onClick={() => setMobileSheet((s) => (s === 'log' ? null : 'log'))}
          >
            <span className="dock-badge-wrap">
              <MessageSquare size={19} />
              {unreadLogs > 0 && <i className="unread-dot" />}
            </span>
            <span>Chat/Log</span>
          </button>
        </div>

        <div className="dock-primary-slot">
          {anim.isRollingDice ? (
            <div className="dock-wait-chip anim-live-pill">🎲 Đang tung...</div>
          ) : anim.isHopping && anim.hopProgress ? (
            <div className="dock-wait-chip anim-live-pill">
              👣 Bước {anim.hopProgress.current}/{anim.hopProgress.total}
            </div>
          ) : isMapPickingMode ? (
            <button
              type="button"
              className="dock-cta secondary"
              onClick={() => {
                setTravelTargetMode(false);
                setFestivalTargetMode(null);
                setPromptMinimized(false);
              }}
            >
              Mở lại bảng
            </button>
          ) : myActivePrompt && promptMinimized ? (
            <button
              type="button"
              className="dock-cta active pulse-cta"
              onClick={() => setPromptMinimized(false)}
            >
              <Zap size={18} /> Xử lý
            </button>
          ) : canRollNow ? (
            <button
              type="button"
              className="dock-cta active pulse-cta"
              onClick={onRollDice}
            >
              <Dices size={19} />
              {game.canRollAgain ? 'Tung tiếp!' : 'Tung xúc xắc'}
            </button>
          ) : isMyTurn &&
            game.phase === 'waiting_end_turn' &&
            !game.activePrompt &&
            !anim.isAnimating ? (
            <button
              type="button"
              className="dock-cta end"
              onClick={onEndTurn}
            >
              <Flag size={18} /> Hết lượt
            </button>
          ) : (
            <div className="dock-wait-chip">
              <span>{currentPlayer?.avatar ?? '⏳'}</span>
              <span>
                {isMyTurn
                  ? 'Đang xử lý'
                  : `Lượt ${currentPlayer?.name ?? '...'}`}
              </span>
            </div>
          )}
        </div>
      </nav>

      {/* MOBILE BOTTOM SHEET DRAWER */}
      {mobileSheet && (
        <div
          className="mobile-sheet-backdrop"
          onClick={() => setMobileSheet(null)}
        >
          <div
            className="mobile-sheet"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sheet-handle" />
            <div className="sheet-header">
              <strong>
                {mobileSheet === 'players' && 'Người chơi & 4 Điều kiện thắng'}
                {mobileSheet === 'tile' &&
                  `Chi tiết Ô #${selectedTile?.stt ?? ''}`}
                {mobileSheet === 'landmarks' && '22 Biểu tượng Việt Nam'}
                {mobileSheet === 'log' && 'Nhật ký & Chat phòng'}
              </strong>
              <button
                type="button"
                className="sheet-close-btn"
                onClick={() => setMobileSheet(null)}
                aria-label="Đóng"
              >
                <X size={18} />
              </button>
            </div>
            <div className="sheet-body">
              {mobileSheet === 'players' && (
                <PlayersPanel
                  players={room.players}
                  game={game}
                  myPlayerId={myPlayerId}
                />
              )}
              {mobileSheet === 'tile' && (
                <TileInspector
                  tile={selectedTile}
                  game={game}
                  players={room.players}
                />
              )}
              {mobileSheet === 'landmarks' && (
                <LandmarksCatalog game={game} players={room.players} />
              )}
              {mobileSheet === 'log' && (
                <LogChatPanel logs={room.logs} onSendChat={onSendChat} />
              )}
            </div>
          </div>
        </div>
      )}

      {/* REAL-TIME GAME VISUAL EFFECTS (Money popups, Jail slam, Airport flight, Landmark burst, Confetti) */}
      <VfxLayer
        room={room}
        game={game}
        players={room.players}
        isAnimatingMove={anim.isAnimating}
      />

      {/* CONTEXTUAL ACTION MODAL & VICTORY SCREEN (waits until dice spin & step-by-step hop finish!) */}
      <ActionModal
        room={room}
        game={game}
        me={me}
        prompt={anim.isAnimating ? null : game.activePrompt}
        minimized={promptMinimized || isMapPickingMode}
        onMinimize={() => setPromptMinimized(true)}
        onSubmitAction={onSubmitAction}
        onEnterTravelMapMode={() => {
          setTravelTargetMode(true);
          setPromptMinimized(true);
        }}
        onEnterFestivalMapMode={(mode) => {
          setFestivalTargetMode(mode);
          setPromptMinimized(true);
        }}
        onRematchLobby={onRematchLobby}
      />

      {/* MOBILE PORTRAIT -> LANDSCAPE PROMPT OVERLAY */}
      {showPortraitRotatePrompt && (
        <div className="portrait-rotate-overlay" role="dialog" aria-modal="true">
          <div className="portrait-rotate-card">
            <img
              src="/assets/logo-co-phong-phu.jpg"
              alt="Cờ Phong Phú"
              className="rotate-card-logo"
            />
            <div className="rotate-phone-anim" aria-hidden="true">
              <Smartphone size={36} />
            </div>
            <h3>Xoay ngang điện thoại để chơi nét hơn!</h3>
            <p>
              Ở chế độ <strong>màn hình ngang</strong>, bàn cờ 3D phóng to gấp đôi, nhìn rõ tên 22 tỉnh thành, giá tiền &amp; cảnh đồng lúa sông núi.
            </p>
            <div className="rotate-card-actions">
              <button
                type="button"
                className="primary-cta large pulse-cta"
                onClick={handleEnterLandscape}
              >
                <RotateCw size={18} /> Xoay ngang toàn màn hình ngay
              </button>
              <button
                type="button"
                className="ghost-btn"
                onClick={() => setDismissedRotateTip(true)}
              >
                Tiếp tục màn hình dọc
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
