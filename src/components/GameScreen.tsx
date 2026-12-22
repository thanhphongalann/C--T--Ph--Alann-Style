import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Backpack,
  Coins,
  ChevronRight,
  Check,
  Copy,
  Dices,
  Dice1, Dice2, Dice3, Dice4, Dice5, Dice6,
  Flag,
  Landmark,
  LogOut,
  MapPin,
  MessageSquare,
  Music,
  Maximize,
  Menu,
  Users,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { BOARD_TILES, TILE_BY_STT } from '@shared/boardData';
import { formatMoney } from '@shared/constants';
import { tileAmount } from '../utils/tileAmount';
import type {
  ActionResponsePayload,
  RoomState,
  TileDefinition,
} from '@shared/types';
import { useTurnAnimation } from '../hooks/useTurnAnimation';
import { soundEngine } from '../utils/soundEngine';
import { Board3D } from './Board3D';
import { ActionModal } from './ActionModal';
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

const diceFaces = [Dice1, Dice2, Dice3, Dice4, Dice5, Dice6];
const PlayerAvatar = React.memo(CharacterAvatar);
type DrawerTab = 'menu' | null | 'players' | 'tile' | 'log' | 'landmarks' | 'cards';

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
  const [festivalTargetMode, setFestivalTargetMode] = useState<
    'festival' | 'build_landmark' | null
  >(null);
  const [spotlightUseVoucher, setSpotlightUseVoucher] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);
  const [lastSeenLogCount, setLastSeenLogCount] = useState(room.logs.length);
  const [bgmOn, setBgmOn] = useState(() => soundEngine.isBgmEnabled());
  const [sfxOn, setSfxOn] = useState(() => soundEngine.isSfxEnabled());

  useEffect(() => {
    return soundEngine.subscribe(() => {
      setBgmOn(soundEngine.isBgmEnabled());
      setSfxOn(soundEngine.isSfxEnabled());
    });
  }, []);
  const [fullscreen, setFullscreen] = useState(Boolean(document.fullscreenElement));

  useEffect(() => {
    const update = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, []);

  const toggleFullscreen = async () => {
    setDrawerTab(null);
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      // Some embedded browsers don't allow fullscreen. Keep the responsive layout.
    }
  };

  const me = room.players.find((p) => p.id === myPlayerId) ?? null;
  const currentPlayer = room.players[game.currentPlayerIndex] ?? null;
  const isMyTurn = Boolean(
    me && currentPlayer && me.id === currentPlayer.id && !me.bankrupt,
  );
  const anim = useTurnAnimation(game, room.players);

  useEffect(() => {
    soundEngine.setMoving(anim.isHopping);
  }, [anim.isHopping]);

  useEffect(() => {
    return () => {
      soundEngine.setMoving(false);
    };
  }, []);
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

  // Synchronous 3D Board Spotlight Selection for Corner #21 Sự kiện & Corner #31 Du lịch (zero modal flash!)
  const travelTargetMode = Boolean(myActivePrompt?.type === 'travel_select');
  const effectiveFestivalMode: 'festival' | 'build_landmark' | null =
    myActivePrompt?.type === 'festival_select'
      ? festivalTargetMode ?? 'festival'
      : null;

  useEffect(() => {
    if (!myActivePrompt) {
      setPromptMinimized(false);
      setFestivalTargetMode(null);
      return;
    }
    if (myActivePrompt.type === 'festival_select') {
      setFestivalTargetMode('festival');
      setPromptMinimized(true);
      setDrawerTab(null);
      setSpotlightUseVoucher((me?.buildDiscountVouchers ?? 0) > 0);
      return;
    }
    if (myActivePrompt.type === 'travel_select') {
      setFestivalTargetMode(null);
      setPromptMinimized(true);
      setDrawerTab(null);
      return;
    }
    setPromptMinimized(false);
    setFestivalTargetMode(null);
  }, [myActivePrompt?.type, game.moveSeq, me?.buildDiscountVouchers]);

  useEffect(() => {
    if (drawerTab === 'log') {
      setLastSeenLogCount(room.logs.length);
    }
  }, [drawerTab, room.logs.length]);

  const unreadLogs = Math.max(0, room.logs.length - lastSeenLogCount);

  const selectedTile: TileDefinition | null = selectedTileStt
    ? TILE_BY_STT[selectedTileStt] ?? null
    : null;

  const handleSelectTile = useCallback((tile: TileDefinition) => {
    setSelectedTileStt(tile.stt);
    setDrawerTab('tile');
  }, []);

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

  const handlePickTravelTarget = useCallback((stt: number) => {
    soundEngine.playClick();
    onSubmitAction({
      kind: 'travel_select',
      targetStt: stt,
    });
  }, [onSubmitAction]);

  const handlePickFestivalTarget = useCallback((stt: number) => {
    soundEngine.playClick();
    const mode = effectiveFestivalMode ?? 'festival';
    onSubmitAction({
      kind: 'festival_select',
      mode,
      targetStt: stt,
      useVoucher:
        mode === 'build_landmark' &&
        spotlightUseVoucher &&
        (me?.buildDiscountVouchers ?? 0) > 0,
    });
  }, [effectiveFestivalMode, spotlightUseVoucher, me?.buildDiscountVouchers, onSubmitAction]);

  const festivalEligibleStts =
    effectiveFestivalMode && myActivePrompt?.type === 'festival_select'
      ? effectiveFestivalMode === 'build_landmark'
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

  const turnPosition = visualTurnPlayer
    ? anim.displayPositions[visualTurnPlayer.id] ?? visualTurnPlayer.position : 0;
  const turnTile = BOARD_TILES[turnPosition];
  const currentChip = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const chip = currentChip.current;
    const row = chip?.parentElement;
    if (!chip || !row) return;
    row.scrollLeft = chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2;
  }, [visualTurnPlayer?.id]);

  const selfFirst = me ? [me, ...room.players.filter(p => p !== me)] : room.players;

  return (
    <div className="game-shell responsive-match">
      <main className={`match-stage viewing-3d${isMapPickingMode ? ' is-picking' : ''}`}>
        <Board3D
          players={room.players}
          game={game}
          anim={anim}
          canRollDice={canRollNow}
          onRollDice={onRollDice}
          selectedTileStt={drawerTab === 'tile' ? selectedTileStt : null}
          onSelectTile={handleSelectTile}
          travelTargetMode={travelTargetMode}
          onPickTravelTarget={handlePickTravelTarget}
          festivalEligibleStts={festivalEligibleStts}
          festivalPickMode={effectiveFestivalMode}
          spotlightUseVoucher={spotlightUseVoucher && (me?.buildDiscountVouchers ?? 0) > 0}
          onPickFestivalTarget={handlePickFestivalTarget}
        />

        {/* SPOTLIGHT SELECTION CONTROL BAR (#21 Sự kiện ×2 / Xây biểu tượng & #31 Du lịch) */}
        {isMapPickingMode && myActivePrompt && (
          <div className="spotlight-control-bar" role="region" aria-label="Chọn ô trên bàn cờ">
            {myActivePrompt.type === 'festival_select' ? (
              <>
                <div className="spotlight-title">
                  {effectiveFestivalMode === 'build_landmark'
                    ? 'Chọn ô sáng để xây'
                    : 'Chọn ô sáng để tổ chức sự kiện'}
                </div>
                <div className="spotlight-actions">
                  <button
                    type="button"
                    className={`spotlight-mode-btn ${
                      effectiveFestivalMode === 'festival' ? 'is-active' : ''
                    }`}
                    onClick={() => {
                      soundEngine.playClick();
                      setFestivalTargetMode('festival');
                    }}
                  >
                    Sự kiện ×2
                  </button>
                  {myActivePrompt.buildableCityStts.length > 0 && (
                    <button
                      type="button"
                      className={`spotlight-mode-btn ${
                        effectiveFestivalMode === 'build_landmark' ? 'is-active' : ''
                      }`}
                      onClick={() => {
                        soundEngine.playClick();
                        setFestivalTargetMode('build_landmark');
                      }}
                    >
                      Xây ({myActivePrompt.buildableCityStts.length})
                    </button>
                  )}
                  {effectiveFestivalMode === 'build_landmark' &&
                    (me?.buildDiscountVouchers ?? 0) > 0 && (
                      <button
                        type="button"
                        className={`spotlight-mode-btn is-voucher ${
                          spotlightUseVoucher ? 'is-active' : ''
                        }`}
                        onClick={() => {
                          soundEngine.playClick();
                          setSpotlightUseVoucher((v) => !v);
                        }}
                      >
                        🏷️ -50% {spotlightUseVoucher ? '✓' : ''}
                      </button>
                    )}
                  <button
                    type="button"
                    className="spotlight-skip-btn"
                    onClick={() => {
                      soundEngine.playClick();
                      onSubmitAction({
                        kind: 'festival_select',
                        mode: effectiveFestivalMode ?? 'festival',
                        skip: true,
                      });
                    }}
                  >
                    Bỏ qua
                  </button>
                </div>
              </>
            ) : myActivePrompt.type === 'travel_select' ? (
              <>
                <div className="spotlight-title">
                  Du lịch · Chạm ô muốn đến
                </div>
                <div className="spotlight-actions">
                  <button
                    type="button"
                    className="spotlight-skip-btn"
                    onClick={() => {
                      soundEngine.playClick();
                      onSubmitAction({
                        kind: 'travel_select',
                        skip: true,
                      });
                    }}
                  >
                    Bỏ qua
                  </button>
                </div>
              </>
            ) : null}
          </div>
        )}

        <header className="match-tools">
          <button type="button" className="tool-btn" aria-label="Menu phòng" onClick={() => setDrawerTab('menu')}>
            <Menu size={21} />
            {!connected && <i className="unread-dot" />}
          </button>
          <button type="button" className="tool-btn wide-tool" onClick={handleCopyInvite} title="Chép link mời phòng">
            {room.code} {copiedLink ? <Check size={15} /> : <Copy size={15} />}
          </button>
          <span className="turn-number"><Flag size={14} /> Lượt {game.turnNumber}</span>
          <div className="match-players">
            {selfFirst.map(p => (
              <button type="button" key={p.id} ref={p.id === visualTurnPlayer?.id ? currentChip : null} onClick={() => setDrawerTab('players')}
                className={`match-player${p.id === visualTurnPlayer?.id ? ' is-turn' : ''}`}
                style={{ '--player': p.color } as React.CSSProperties}
                aria-label={`${p.name}, ${formatMoney(p.cash)}${p.id === visualTurnPlayer?.id ? ', đang đi' : ''}`}>
                <span className="match-avatar"><PlayerAvatar character={p.character} variant="head" size="100%" /></span>
                <span className="player-data">
                  <span>{p.name}</span>
                  <strong>{!p.bankrupt && <Coins size={13} aria-hidden="true" />}{p.bankrupt ? 'Phá sản' : formatMoney(p.cash)}</strong>
                </span>
              </button>
            ))}
          </div>
          {document.fullscreenEnabled && (
            <button type="button" className="tool-btn fullscreen-tool" aria-label={fullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
              onClick={toggleFullscreen}><Maximize size={18} /></button>
          )}
          <button type="button" className="tool-btn chat-tool" aria-label="Chat và Nhật ký" onClick={() => setDrawerTab('log')}>
            <MessageSquare size={19} />
            {unreadLogs > 0 && <i className="unread-dot" />}
          </button>
        </header>

        <footer className="turn-bar">
          <button type="button" className="turn-location" onClick={() => handleSelectTile(turnTile)}>
            <span>{visualTurnPlayer?.id === myPlayerId ? 'Lượt của bạn' : `Lượt ${visualTurnPlayer?.name}`} · Ô {turnTile.stt}</span>
            <strong>{turnTile.shortName} <b>{tileAmount(turnTile)}</b><ChevronRight size={16} /></strong>
          </button>
          <div className={`turn-dice${anim.isRollingDice ? ' rolling' : ''}`}
            aria-label={anim.isRollingDice ? 'Đang tung xúc xắc' : `Xúc xắc ${game.dice.die1} và ${game.dice.die2}`}>
            {[game.dice.die1, game.dice.die2].map((die, i) => {
              const Face = anim.isRollingDice ? Dices : diceFaces[die - 1] ?? Dice1;
              return <Face key={i} aria-hidden="true" />;
            })}
          </div>
          {anim.isRollingDice ? (
            <div className="waiting-turn-pill anim-live-pill">
              Đang tung…
            </div>
          ) : anim.isHopping && anim.hopProgress ? (
            <div className="waiting-turn-pill anim-live-pill">
              {anim.hopProgress.transfer ? 'Ra đảo' : `Bước ${anim.hopProgress.current}/${anim.hopProgress.total}`}
              <progress value={anim.hopProgress.current} max={anim.hopProgress.total} />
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
              onClick={() => {
                soundEngine.playClick();
                onRollDice();
              }}
            >
              <Dices size={19} />
              {game.canRollAgain ? 'Tung tiếp' : 'Tung xúc xắc'}
            </button>
          ) : isMyTurn &&
            game.phase === 'waiting_end_turn' &&
            !game.activePrompt &&
            !anim.isAnimating ? (
            <button
              type="button"
              className="primary-cta end-turn-cta"
              onClick={() => {
                soundEngine.playClick();
                onEndTurn();
              }}
            >
              <Flag size={17} /> Kết thúc lượt
            </button>
          ) : (
            <div className="waiting-turn-pill">
              <span>{isMyTurn ? 'Đang chờ…' : 'Chờ đến lượt'}</span>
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
              <span>{savedCardCount}</span>
            </button>
          )}
        </footer>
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
                {drawerTab === 'menu' && `Phòng ${room.code}`}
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
              {drawerTab === 'menu' && (
                <div className="match-menu">
                  <button onClick={handleCopyInvite}>{copiedLink ? <Check /> : <Copy />}{copiedLink ? 'Đã chép link' : 'Chép link mời'}</button>
                  {document.fullscreenEnabled && <button onClick={toggleFullscreen}><Maximize />{fullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}</button>}
                  <button onClick={() => setDrawerTab('players')}><Users />Người chơi</button>
                  <button onClick={() => setDrawerTab('log')}><MessageSquare />Chat và nhật ký</button>
                  <button onClick={() => setDrawerTab('landmarks')}><Landmark />Biểu tượng</button>
                  <button onClick={() => setDrawerTab('tile')}><MapPin />Ô đã xem</button>
                  <button onClick={() => setDrawerTab('cards')}><Backpack />Túi thẻ ({savedCardCount})</button>
                  <button onClick={() => soundEngine.toggleBgm()}><Music />Nhạc nền {bgmOn ? 'bật' : 'tắt'}</button>
                  <button onClick={() => soundEngine.toggleSfx()}>{sfxOn ? <Volume2 /> : <VolumeX />}Âm thanh {sfxOn ? 'bật' : 'tắt'}</button>
                  <button onClick={() => { if (window.confirm('Bạn muốn rời khỏi trận đấu?')) onLeaveRoom(); }}><LogOut />Rời phòng</button>
                </div>
              )}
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
                                    soundEngine.playCelebrate3s();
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
    </div>
  );
};
