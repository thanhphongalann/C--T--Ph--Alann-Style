import React, { useEffect, useMemo, useState } from 'react';
import {
  Backpack,
  Check,
  Copy,
  Dices,
  Flag,
  Landmark,
  LogOut,
  MapPin,
  MessageSquare,
  RotateCw,
  Smartphone,
  X,
  Zap,
} from 'lucide-react';
import { TILE_BY_STT } from '@shared/boardData';
import { formatMoney } from '@shared/constants';
import { calculatePlayerNetWorth } from '@shared/rules';
import type {
  ActionResponsePayload,
  PlayerState,
  RoomState,
  TileDefinition,
} from '@shared/types';
import { useTurnAnimation } from '../hooks/useTurnAnimation';
import { ActionModal } from './ActionModal';
import { Board3D } from './Board3D';
import { ChanceCardArt } from './ChanceCardArt';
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
  onUseHeldCard: (cardIndex: number) => void;
  onEndTurn: () => void;
  onSendChat: (text: string) => void;
  onLeaveRoom: () => void;
  onRematchLobby: () => void;
}

type DrawerTab = null | 'players' | 'tile' | 'log' | 'landmarks' | 'cards';
type CornerSlot = 'tl' | 'tr' | 'bl' | 'br';

export const GameScreen: React.FC<GameScreenProps> = ({
  room,
  myPlayerId,
  connected,
  onRollDice,
  onSubmitAction,
  onUseHeldCard,
  onEndTurn,
  onSendChat,
  onLeaveRoom,
  onRematchLobby,
}) => {
  const game = room.game!;
  const [selectedTileStt, setSelectedTileStt] = useState<number | null>(1);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>(null);
  const [promptMinimized, setPromptMinimized] = useState(false);
  const [travelTargetMode, setTravelTargetMode] = useState(false);
  const [festivalTargetMode, setFestivalTargetMode] = useState<
    'festival' | 'build_landmark' | null
  >(null);
  const [spotlightUseVoucher, setSpotlightUseVoucher] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);
  const [lastSeenLogCount, setLastSeenLogCount] = useState(room.logs.length);
  const [vpSize, setVpSize] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1200,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));
  const [virtualLandscape, setVirtualLandscape] = useState(false);
  const [dismissedRotateTip, setDismissedRotateTip] = useState(false);

  useEffect(() => {
    const syncVp = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      setVpSize({ w, h });
      if (w > h && h <= 540) {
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

  const me = room.players.find((p) => p.id === myPlayerId) ?? null;
  const currentPlayer = room.players[game.currentPlayerIndex] ?? null;
  const isMyTurn = Boolean(
    me && currentPlayer && me.id === currentPlayer.id && !me.bankrupt,
  );
  const anim = useTurnAnimation(game, room.players);
  const visualTurnPlayer =
    (anim.isRollingDice && game.dice.rolledByPlayerId
      ? room.players.find((p) => p.id === game.dice.rolledByPlayerId)
      : anim.isHopping && anim.hoppingPlayerId
        ? room.players.find((p) => p.id === anim.hoppingPlayerId)
        : null) ?? currentPlayer;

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

  // Automatically enter 3D Board Spotlight Selection for Corner #21 Sự kiện & Corner #31 Du lịch!
  useEffect(() => {
    if (!myActivePrompt) {
      setPromptMinimized(false);
      setTravelTargetMode(false);
      setFestivalTargetMode(null);
      return;
    }
    if (myActivePrompt.type === 'festival_select') {
      setFestivalTargetMode('festival');
      setTravelTargetMode(false);
      setPromptMinimized(true);
      setDrawerTab(null);
      setSpotlightUseVoucher((me?.buildDiscountVouchers ?? 0) > 0);
      return;
    }
    if (myActivePrompt.type === 'travel_select') {
      setTravelTargetMode(true);
      setFestivalTargetMode(null);
      setPromptMinimized(true);
      setDrawerTab(null);
      return;
    }
    setPromptMinimized(false);
    setTravelTargetMode(false);
    setFestivalTargetMode(null);
  }, [myActivePrompt, me?.buildDiscountVouchers]);

  useEffect(() => {
    if (drawerTab === 'log') {
      setLastSeenLogCount(room.logs.length);
    }
  }, [drawerTab, room.logs.length]);

  const unreadLogs = Math.max(0, room.logs.length - lastSeenLogCount);

  const selectedTile: TileDefinition | null = selectedTileStt
    ? TILE_BY_STT[selectedTileStt] ?? null
    : null;

  // Map players cleanly to the 4 screen corners: Bottom-Right (br) is ALWAYS self!
  const cornerSeats = useMemo(() => {
    const seats: Record<CornerSlot, PlayerState[]> = {
      tl: [],
      tr: [],
      bl: [],
      br: [],
    };
    if (room.players.length === 0) return seats;

    const myIdx = Math.max(
      0,
      room.players.findIndex((p) => p.id === myPlayerId),
    );
    const selfPlayer = room.players[myIdx];
    seats.br.push(selfPlayer);

    // Order remaining players clockwise starting right after self
    const others: PlayerState[] = [];
    for (let offset = 1; offset < room.players.length; offset += 1) {
      others.push(room.players[(myIdx + offset) % room.players.length]);
    }

    if (others.length === 1) {
      seats.tl.push(others[0]);
    } else if (others.length === 2) {
      seats.tl.push(others[0]);
      seats.tr.push(others[1]);
    } else if (others.length >= 3) {
      seats.bl.push(others[0]);
      seats.tl.push(others[1]);
      seats.tr.push(others[2]);
      // Any 5th-6th player tucks neatly into top corners
      others.slice(3).forEach((extra, idx) => {
        if (idx % 2 === 0) seats.tl.push(extra);
        else seats.tr.push(extra);
      });
    }

    return seats;
  }, [room.players, myPlayerId]);

  const handleSelectTile = (tile: TileDefinition) => {
    setSelectedTileStt(tile.stt);
    setDrawerTab('tile');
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
    onSubmitAction({
      kind: 'travel_select',
      targetStt: stt,
    });
  };

  const handlePickFestivalTarget = (stt: number) => {
    const mode = festivalTargetMode ?? 'festival';
    onSubmitAction({
      kind: 'festival_select',
      mode,
      targetStt: stt,
      useVoucher:
        mode === 'build_landmark' &&
        spotlightUseVoucher &&
        (me?.buildDiscountVouchers ?? 0) > 0,
    });
  };

  const festivalEligibleStts =
    festivalTargetMode && myActivePrompt?.type === 'festival_select'
      ? festivalTargetMode === 'build_landmark'
        ? myActivePrompt.buildableCityStts
        : myActivePrompt.eligibleTileStts
      : null;

  const isMapPickingMode = Boolean(
    travelTargetMode ||
      (festivalEligibleStts && festivalEligibleStts.length > 0),
  );
  const myHeldCards = me?.heldCards ?? [];
  const savedCardCount =
    (me?.escapeCards ?? 0) +
    (me?.buildDiscountVouchers ?? 0) +
    myHeldCards.length;
  const latestLog = room.logs[room.logs.length - 1];

  const renderCornerPlayerCard = (p: PlayerState, isSelfSlot: boolean) => {
    const netWorth = calculatePlayerNetWorth(p, game);

    return (
      <div
        key={p.id}
        className={[
          'corner-player-card',
          isSelfSlot ? 'is-self' : '',
          p.bankrupt ? 'is-out' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        style={{ '--p-color': p.color } as React.CSSProperties}
      >
        <span className="cpc-avatar">
          <CharacterAvatar character={p.character} variant="head" size={32} />
        </span>
        <div className="cpc-info">
          <span className="cpc-name">{p.name}</span>
          <strong className="cpc-cash">
            {formatMoney(p.cash)}
          </strong>
          <span className="cpc-total">
            Tổng: {formatMoney(netWorth)}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div
      className={[
        'game-shell',
        'is-clean-hud',
        isMapPickingMode ? 'is-spotlight-active' : '',
        isMobileLandscapeMode ? 'is-mobile-landscape' : '',
        virtualLandscape ? 'is-virtual-landscape' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* FULL-CANVAS 100% 3D BOARD STAGE */}
      <main className="center-stage full-canvas-stage">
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
          spotlightUseVoucher={
            spotlightUseVoucher && (me?.buildDiscountVouchers ?? 0) > 0
          }
          onPickFestivalTarget={handlePickFestivalTarget}
          virtualLandscape={virtualLandscape}
        />

        {/* SPOTLIGHT SELECTION CONTROL BAR (#21 Sự kiện ×2 / Xây biểu tượng & #31 Du lịch) */}
        {isMapPickingMode && myActivePrompt && (
          <div className="spotlight-control-bar" role="region" aria-label="Chọn ô trên bàn cờ">
            {myActivePrompt.type === 'festival_select' ? (
              <>
                <div className="spotlight-title">
                  {festivalTargetMode === 'build_landmark'
                    ? '🏛️ Chạm 1 tỉnh đang sáng trên bàn cờ để nâng cấp / dựng Biểu tượng'
                    : '🎉 Chạm 1 căn đang sáng trên bàn cờ để tổ chức Sự kiện (×2 giá thuê)'}
                </div>
                <div className="spotlight-actions">
                  <button
                    type="button"
                    className={`spotlight-mode-btn ${
                      festivalTargetMode === 'festival' ? 'is-active' : ''
                    }`}
                    onClick={() => setFestivalTargetMode('festival')}
                  >
                    🎉 Sự kiện ×2 (Miễn phí)
                  </button>
                  {myActivePrompt.buildableCityStts.length > 0 && (
                    <button
                      type="button"
                      className={`spotlight-mode-btn ${
                        festivalTargetMode === 'build_landmark' ? 'is-active' : ''
                      }`}
                      onClick={() => setFestivalTargetMode('build_landmark')}
                    >
                      🏛️ Xây biểu tượng ({myActivePrompt.buildableCityStts.length})
                    </button>
                  )}
                  {festivalTargetMode === 'build_landmark' &&
                    (me?.buildDiscountVouchers ?? 0) > 0 && (
                      <button
                        type="button"
                        className={`spotlight-mode-btn is-voucher ${
                          spotlightUseVoucher ? 'is-active' : ''
                        }`}
                        onClick={() => setSpotlightUseVoucher((v) => !v)}
                      >
                        🏷️ -50% {spotlightUseVoucher ? '✓' : ''}
                      </button>
                    )}
                  <button
                    type="button"
                    className="spotlight-skip-btn"
                    onClick={() =>
                      onSubmitAction({
                        kind: 'festival_select',
                        mode: festivalTargetMode ?? 'festival',
                        skip: true,
                      })
                    }
                  >
                    Bỏ qua
                  </button>
                </div>
              </>
            ) : myActivePrompt.type === 'travel_select' ? (
              <>
                <div className="spotlight-title">
                  ✈️ Góc Du lịch: Chạm trực tiếp 1 ô đang sáng trên bàn cờ để bay tới!
                </div>
                <div className="spotlight-actions">
                  <button
                    type="button"
                    className="spotlight-skip-btn"
                    onClick={() =>
                      onSubmitAction({
                        kind: 'travel_select',
                        skip: true,
                      })
                    }
                  >
                    Nghỉ chân (Bỏ qua)
                  </button>
                </div>
              </>
            ) : null}
          </div>
        )}

        {/* TOP-CENTER MINIMAL FLOATING UTILITY BAR */}
        <header className="hud-top-pill">
          <img
            src="/assets/logo-co-phong-phu.jpg"
            alt="Cờ Phong Phú"
            className="topbar-brand-logo"
          />

          <button
            type="button"
            className="room-pill-btn"
            onClick={handleCopyInvite}
            title="Chạm để chép link mời phòng"
          >
            <span className={`dot-live ${connected ? 'on' : 'off'}`} />
            <strong>{room.code}</strong>
            {copiedLink ? <Check size={12} /> : <Copy size={12} />}
          </button>

          <div className="hud-top-actions">
            <button
              type="button"
              className={`topbar-icon-btn ${drawerTab === 'tile' ? 'is-active' : ''}`}
              onClick={() => setDrawerTab((t) => (t === 'tile' ? null : 'tile'))}
              title={`Thông tin ô #${selectedTileStt ?? 1}`}
              aria-label="Thông tin ô"
            >
              <MapPin size={15} />
            </button>

            <button
              type="button"
              className={`topbar-icon-btn ${drawerTab === 'landmarks' ? 'is-active' : ''}`}
              onClick={() =>
                setDrawerTab((t) => (t === 'landmarks' ? null : 'landmarks'))
              }
              title="22 Biểu tượng Việt Nam"
              aria-label="22 Biểu tượng Việt Nam"
            >
              <Landmark size={15} />
            </button>

            <button
              type="button"
              className={`topbar-icon-btn ${drawerTab === 'log' ? 'is-active' : ''}`}
              onClick={() => setDrawerTab((t) => (t === 'log' ? null : 'log'))}
              title="Chat & Nhật ký"
              aria-label="Chat và Nhật ký"
            >
              <span className="dock-badge-wrap">
                <MessageSquare size={15} />
                {unreadLogs > 0 && <i className="unread-dot" />}
              </span>
            </button>

            {(isMobilePortrait || isMobileLandscapeMode) && (
              <button
                type="button"
                className={`topbar-icon-btn mobile-rotate-btn ${
                  isMobileLandscapeMode ? 'is-active' : ''
                }`}
                onClick={
                  isMobileLandscapeMode
                    ? handleExitLandscape
                    : handleEnterLandscape
                }
                title={
                  isMobileLandscapeMode
                    ? 'Thoát chế độ xoay ngang'
                    : 'Xoay ngang toàn màn hình'
                }
                aria-label="Xoay ngang điện thoại"
              >
                <RotateCw size={15} />
              </button>
            )}

            <button
              type="button"
              className="topbar-icon-btn"
              onClick={() => {
                if (window.confirm('Bạn muốn rời khỏi trận đấu?')) {
                  onLeaveRoom();
                }
              }}
              title="Rời phòng"
              aria-label="Rời phòng"
            >
              <LogOut size={15} />
            </button>
          </div>
        </header>

        {/* SUBTLE LIVE TICKER RIGHT UNDER TOP PILL */}
        {!isMapPickingMode &&
          (anim.isRollingDice || anim.isHopping || latestLog) && (
            <div
              className="stage-live-toast clean-ticker"
              onClick={() => setDrawerTab('log')}
            >
              <span>
                {anim.isRollingDice
                  ? `🎲 ${visualTurnPlayer?.name ?? 'Người chơi'} đang tung xúc xắc...`
                  : anim.isHopping && anim.hopProgress
                    ? `👣 ${visualTurnPlayer?.name ?? 'Người chơi'} bước ${anim.hopProgress.current}/${anim.hopProgress.total}`
                    : latestLog?.text}
              </span>
            </div>
          )}

        {/* =====================================================
            4-CORNER PLAYERS HUD
            Bottom-Right (slot-br) is ALWAYS SELF!
            Only Avatar + Name + Cash + Total Net Worth!
        ===================================================== */}
        {cornerSeats.tl.length > 0 && (
          <div className="corner-hud-slot slot-tl">
            {cornerSeats.tl.map((p) => renderCornerPlayerCard(p, false))}
          </div>
        )}

        {cornerSeats.tr.length > 0 && (
          <div className="corner-hud-slot slot-tr">
            {cornerSeats.tr.map((p) => renderCornerPlayerCard(p, false))}
          </div>
        )}

        {cornerSeats.bl.length > 0 && (
          <div className="corner-hud-slot slot-bl">
            {cornerSeats.bl.map((p) => renderCornerPlayerCard(p, false))}
          </div>
        )}

        {cornerSeats.br.length > 0 && (
          <div className="corner-hud-slot slot-br">
            {cornerSeats.br.map((p) => renderCornerPlayerCard(p, true))}
          </div>
        )}

        {/* BOTTOM-CENTER CLEAN PRIMARY ACTION CTA */}
        <div className="hud-bottom-cta">
          {anim.isRollingDice ? (
            <div className="waiting-turn-pill anim-live-pill">
              🎲 Đang tung xúc xắc...
            </div>
          ) : anim.isHopping && anim.hopProgress ? (
            <div className="waiting-turn-pill anim-live-pill">
              👣 Bước {anim.hopProgress.current}/{anim.hopProgress.total}...
            </div>
          ) : isMapPickingMode ? (
            <div className="waiting-turn-pill spotlight-bottom-hint">
              👆 Chạm trực tiếp vào 1 ô đang sáng trên bàn cờ 3D
            </div>
          ) : myActivePrompt && promptMinimized ? (
            <button
              type="button"
              className="primary-cta pulse-cta"
              onClick={() => setPromptMinimized(false)}
            >
              <Zap size={17} /> Mở hành động
            </button>
          ) : canRollNow ? (
            <button
              type="button"
              className="primary-cta pulse-cta"
              onClick={onRollDice}
            >
              <Dices size={19} />
              {game.canRollAgain ? 'Đổ đôi — Tung tiếp!' : 'Tung xúc xắc'}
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
              <Flag size={17} /> Kết thúc lượt
            </button>
          ) : (
            <div className="waiting-turn-pill">
              <span>Đang chờ...</span>
            </div>
          )}

          {savedCardCount > 0 && !isMapPickingMode && (
            <button
              type="button"
              className={`card-bag-pill-btn ${drawerTab === 'cards' ? 'is-active' : ''}`}
              onClick={() =>
                setDrawerTab((t) => (t === 'cards' ? null : 'cards'))
              }
              title="Mở Túi thẻ đã giữ của bạn"
            >
              <Backpack size={16} />
              <span>Thẻ ({savedCardCount})</span>
            </button>
          )}
        </div>
      </main>

      {/* SLIDE-OVER DRAWER (Opens only when inspecting a tile / 22 Landmarks / Chat / Details / Card Bag) */}
      {drawerTab && (
        <div
          className="mobile-sheet-backdrop hud-drawer-backdrop"
          onClick={() => setDrawerTab(null)}
        >
          <div
            className="mobile-sheet hud-drawer-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sheet-handle" />
            <div className="sheet-header">
              <strong>
                {drawerTab === 'players' && 'Chi tiết người chơi & Luật thắng'}
                {drawerTab === 'tile' &&
                  `Chi tiết Ô #${selectedTile?.stt ?? ''}`}
                {drawerTab === 'landmarks' && '22 Biểu tượng Việt Nam'}
                {drawerTab === 'log' && 'Nhật ký & Chat phòng'}
                {drawerTab === 'cards' && `🎒 Túi thẻ của bạn (${savedCardCount})`}
              </strong>
              <button
                type="button"
                className="sheet-close-btn"
                onClick={() => setDrawerTab(null)}
                aria-label="Đóng"
              >
                <X size={18} />
              </button>
            </div>
            <div className="sheet-body">
              {drawerTab === 'players' && (
                <PlayersPanel
                  players={room.players}
                  game={game}
                  myPlayerId={myPlayerId}
                />
              )}
              {drawerTab === 'tile' && (
                <TileInspector
                  tile={selectedTile}
                  game={game}
                  players={room.players}
                />
              )}
              {drawerTab === 'landmarks' && (
                <LandmarksCatalog game={game} players={room.players} />
              )}
              {drawerTab === 'log' && (
                <LogChatPanel logs={room.logs} onSendChat={onSendChat} />
              )}
              {drawerTab === 'cards' && me && (
                <div className="held-cards-drawer">
                  {savedCardCount === 0 ? (
                    <p className="muted-empty">
                      Bạn chưa cất giữ thẻ chức năng nào. Khi rút được thẻ Cơ hội / Quỹ chung có lợi, bấm &ldquo;Giữ dùng sau&rdquo; để lưu tại đây!
                    </p>
                  ) : (
                    <>
                      {me.escapeCards > 0 && (
                        <div className="held-utility-card is-escape">
                          <div className="held-util-icon">🎫</div>
                          <div className="held-util-body">
                            <strong>
                              Thẻ Miễn ra tù ×{me.escapeCards}
                            </strong>
                            <span>
                              Tự động hỏi bạn có muốn dùng để thoát ngay khi bước vào Đảo hoang / Nhà tù (#11).
                            </span>
                          </div>
                        </div>
                      )}

                      {me.buildDiscountVouchers > 0 && (
                        <div className="held-utility-card is-voucher">
                          <div className="held-util-icon">🏷️</div>
                          <div className="held-util-body">
                            <strong>
                              Phiếu giảm 50% xây dựng ×{me.buildDiscountVouchers}
                            </strong>
                            <span>
                              Chọn áp dụng trực tiếp khi nâng cấp nhà hoặc dựng Biểu tượng tỉnh!
                            </span>
                          </div>
                        </div>
                      )}

                      {myHeldCards.length > 0 && (
                        <div className="held-action-list">
                          <div className="held-section-label">
                            Thẻ chức năng kích hoạt trước khi tung xúc xắc
                          </div>
                          {myHeldCards.map((card, idx) => (
                            <div
                              key={`${card.id}-${idx}`}
                              className={`held-action-card theme-${card.theme}`}
                            >
                              <div className="held-card-thumb">
                                <ChanceCardArt artKey={card.artKey} />
                              </div>
                              <div className="held-card-info">
                                <div className="held-card-head">
                                  <strong>{card.title}</strong>
                                  <span className="held-card-badge">
                                    {card.badgeText}
                                  </span>
                                </div>
                                <p>{card.description}</p>
                                <button
                                  type="button"
                                  className="primary-cta held-use-btn"
                                  disabled={!canRollNow}
                                  onClick={() => {
                                    setDrawerTab(null);
                                    onUseHeldCard(idx);
                                  }}
                                >
                                  <Zap size={14} />
                                  {canRollNow
                                    ? 'Sử dụng thẻ ngay'
                                    : 'Chờ đến lượt bạn (trước khi tung)'}
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* REAL-TIME GAME VISUAL EFFECTS */}
      <VfxLayer
        room={room}
        game={game}
        players={room.players}
        isAnimatingMove={anim.isAnimating}
        trailTileIndex={anim.trailTileIndex}
      />

      {/* CONTEXTUAL ACTION MODAL & VICTORY SCREEN */}
      <ActionModal
        room={room}
        game={game}
        me={me}
        prompt={anim.isAnimating ? null : game.activePrompt}
        minimized={promptMinimized || isMapPickingMode}
        onMinimize={() => setPromptMinimized(true)}
        onSubmitAction={onSubmitAction}
        onUseHeldCard={onUseHeldCard}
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
              Ở chế độ <strong>màn hình ngang</strong>, bàn cờ 3D phóng to gấp đôi, nhìn rõ 4 góc người chơi, tên tỉnh thành &amp; giá tiền.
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
