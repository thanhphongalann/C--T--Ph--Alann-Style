import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Crown,
  Bot,
  LogIn,
  LogOut,
  Music,
  Palette,
  Play,
  Send,
  Settings2,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { CharacterConfig } from '@shared/characterData';
import {
  PLAYER_AVATARS,
  PLAYER_COLORS,
  WIN_CONDITIONS_META,
  formatMoney,
} from '@shared/constants';
import { BOARD_SUMMARY_STATS } from '@shared/boardData';
import type {
  AccountPublicProfile,
  RoomSettings,
  RoomState,
} from '@shared/types';
import { getSavedPlayerProfile } from '../hooks/useGameSocket';
import { AccountAuthModal } from './AccountAuthModal';
import { ChanceDeckGallery } from './ChanceDeckGallery';
import { CharacterAvatar } from './CharacterAvatar';
import { CharacterCreatorModal } from './CharacterCreatorModal';
import { DatabaseHistoryPanel } from './DatabaseHistoryPanel';
import { ViewportLandscapeBackdrop } from './VietnameseLandscape';
import { soundEngine } from '../utils/soundEngine';

interface LobbyScreenProps {
  connected: boolean;
  room: RoomState | null;
  myPlayerId: string | null;
  account: AccountPublicProfile | null;
  character: CharacterConfig;
  authLoading: boolean;
  onRegister: (payload: {
    username: string;
    password: string;
    displayName: string;
    character: CharacterConfig;
  }) => Promise<{ ok: boolean; error?: string }>;
  onLogin: (payload: {
    username: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  onLogout: () => void;
  onSaveCharacter: (
    nextChar: CharacterConfig,
    displayName?: string,
  ) => Promise<{ ok: boolean; syncedToAccount: boolean; error?: string }>;
  onCreateRoom: (
    name: string,
    avatar: string,
    character?: CharacterConfig,
    accountUsername?: string,
    vsComputer?: boolean,
  ) => void;
  onJoinRoom: (
    code: string,
    name: string,
    avatar: string,
    character?: CharacterConfig,
    accountUsername?: string,
  ) => void;
  onLeaveRoom: () => void;
  onToggleReady: () => void;
  onUpdateSettings: (settings: Partial<RoomSettings>) => void;
  onUpdateProfile: (payload: {
    name?: string;
    avatar?: string;
    color?: string;
    character?: CharacterConfig;
  }) => void;
  onKickPlayer: (targetId: string) => void;
  onStartGame: () => void;
  onSendChat: (text: string) => void;
}

export const LobbyScreen: React.FC<LobbyScreenProps> = ({
  connected,
  room,
  myPlayerId,
  account,
  character,
  authLoading,
  onRegister,
  onLogin,
  onLogout,
  onSaveCharacter,
  onCreateRoom,
  onJoinRoom,
  onLeaveRoom,
  onToggleReady,
  onUpdateSettings,
  onUpdateProfile,
  onKickPlayer,
  onStartGame,
  onSendChat,
}) => {
  const saved = useMemo(() => getSavedPlayerProfile(), []);
  const urlRoomCode = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return (params.get('room') ?? '').toUpperCase().slice(0, 6);
  }, []);

  const [playerName, setPlayerName] = useState(
    account?.displayName || saved.name || '',
  );
  const [avatar] = useState(saved.avatar || PLAYER_AVATARS[0]);
  const [joinCode, setJoinCode] = useState(urlRoomCode);
  const [entryMode, setEntryMode] = useState<'create' | 'join' | 'computer'>(
    urlRoomCode ? 'join' : 'create',
  );
  const [copied, setCopied] = useState<'code' | 'link' | null>(null);
  const [chatText, setChatText] = useState('');
  const [showBoardSpec, setShowBoardSpec] = useState(false);
  const [showCreator, setShowCreator] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [bgmOn, setBgmOn] = useState(() => soundEngine.isBgmEnabled());
  const [sfxOn, setSfxOn] = useState(() => soundEngine.isSfxEnabled());

  useEffect(() => {
    return soundEngine.subscribe(() => {
      setBgmOn(soundEngine.isBgmEnabled());
      setSfxOn(soundEngine.isSfxEnabled());
    });
  }, []);

  // Sync display name automatically when signing into an account
  useEffect(() => {
    if (account?.displayName) {
      setPlayerName(account.displayName);
    }
  }, [account?.displayName]);

  const me = room?.players.find((p) => p.id === myPlayerId) ?? null;

  const handleSaveCustomCharacter = async (nextChar: CharacterConfig) => {
    await onSaveCharacter(nextChar, playerName.trim() || undefined);
    if (room && me) {
      onUpdateProfile({ character: nextChar });
    }
    setShowCreator(false);
  };

  const copyInvite = async (type: 'code' | 'link') => {
    if (!room) return;
    const url = new URL(window.location.href);
    url.searchParams.set('room', room.code);
    const text = type === 'code' ? room.code : url.toString();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(type);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      window.prompt(
        type === 'code' ? 'Sao chép mã phòng:' : 'Sao chép link mời bạn bè:',
        text,
      );
    }
  };

  // --- VIEW 1: Landing (Account + Character + Create/Join Online Room) ---
  if (!room) {
    const canSubmit = connected && playerName.trim().length > 0;
    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!canSubmit) return;
      if (entryMode === 'create' || entryMode === 'computer') {
        onCreateRoom(
          playerName.trim(),
          avatar,
          character,
          account?.username,
          entryMode === 'computer',
        );
      } else if (joinCode.trim().length >= 4) {
        onJoinRoom(
          joinCode.trim(),
          playerName.trim(),
          avatar,
          character,
          account?.username,
        );
      }
    };

    return (
      <div className="lobby-page">
        <ViewportLandscapeBackdrop variant="lobby" />
        <div className="lobby-shell">
          <header className="lobby-hero">
            <div className="hero-badge-row">
              <span className={`conn-pill ${connected ? 'online' : 'offline'}`}>
                <span className="conn-dot" />
                {connected ? 'Máy chủ Online' : 'Đang kết nối...'}
              </span>
              <span className="hero-tag">CSS 3D • Mobile &amp; PC</span>
              <button
                type="button"
                className={`chip-btn ${bgmOn ? 'accent' : ''}`}
                onClick={() => {
                  soundEngine.toggleBgm();
                  soundEngine.playClick();
                }}
                title={bgmOn ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
              >
                <Music size={13} /> {bgmOn ? 'Nhạc: Bật' : 'Nhạc: Tắt'}
              </button>
              <button
                type="button"
                className={`chip-btn ${sfxOn ? 'accent' : ''}`}
                onClick={() => {
                  const next = soundEngine.toggleSfx();
                  if (next) soundEngine.playClick();
                }}
                title={sfxOn ? 'Tắt hiệu ứng âm thanh' : 'Bật hiệu ứng âm thanh'}
              >
                {sfxOn ? <Volume2 size={13} /> : <VolumeX size={13} />}
                {sfxOn ? 'Âm thanh' : 'Tắt SFX'}
              </button>
            </div>
            <div className="hero-logo-wrap">
              <img
                src="/assets/logo-co-phong-phu.jpg"
                alt="Cờ Phong Phú"
                className="hero-logo-img"
              />
            </div>
            <h1 className="hero-title sr-only-title">Cờ Phong Phú</h1>
            <p className="hero-sub">
              Phòng chơi trực tuyến • 40 ô • 4 Góc chuẩn • 22 Biểu tượng VN • Nhân vật 3D
            </p>
          </header>

          {/* Account + Custom Character Card */}
          <section className="lobby-profile-banner">
            <button
              type="button"
              className="lobby-char-preview-btn"
              onClick={() => setShowCreator(true)}
              title="Chạm để tùy chỉnh nhân vật"
            >
              <CharacterAvatar character={character} variant="full" />
            </button>

            <div className="lobby-profile-info">
              <div className="lobby-profile-top">
                {account ? (
                  <>
                    <strong>{account.displayName}</strong>
                    <span className="mini-tag me">@{account.username}</span>
                  </>
                ) : (
                  <strong>Nhân vật của bạn</strong>
                )}
              </div>
              <span className="lobby-profile-sub">
                {account
                  ? 'Đã đồng bộ nhân vật (Supabase + MongoDB)'
                  : 'Chọn 10 kiểu tóc, mắt, mũi, miệng, áo, quần...'}
              </span>
              <div className="lobby-profile-actions">
                <button
                  type="button"
                  className="chip-btn accent"
                  onClick={() => setShowCreator(true)}
                >
                  <Palette size={13} /> Tạo / Sửa nhân vật
                </button>
                {account ? (
                  <button
                    type="button"
                    className="chip-btn"
                    onClick={onLogout}
                  >
                    <LogOut size={13} /> Đăng xuất
                  </button>
                ) : (
                  <button
                    type="button"
                    className="chip-btn"
                    onClick={() => setShowAuth(true)}
                  >
                    <LogIn size={13} /> Đăng nhập / Đăng ký
                  </button>
                )}
              </div>
            </div>
          </section>

          <form className="lobby-card" onSubmit={handleSubmit}>
            <div className="mode-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={entryMode === 'create'}
                className={`mode-tab ${entryMode === 'create' ? 'active' : ''}`}
                onClick={() => setEntryMode('create')}
              >
                <Sparkles size={16} />
                Tạo phòng mới
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={entryMode === 'computer'}
                className={`mode-tab ${entryMode === 'computer' ? 'active' : ''}`}
                onClick={() => setEntryMode('computer')}
              >
                <Bot size={16} />
                Đấu với máy
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={entryMode === 'join'}
                className={`mode-tab ${entryMode === 'join' ? 'active' : ''}`}
                onClick={() => setEntryMode('join')}
              >
                <UserPlus size={16} />
                Vào bằng mã
              </button>
            </div>

            {entryMode === 'computer' && (
              <p className="mode-hint">
                Đấu 1–1 với máy. Lượt đầu bốc thăm; mỗi ván diễn biến khác nhau.
              </p>
            )}

            <div className="form-group">
              <label htmlFor="player-name-input">Tên hiển thị của bạn</label>
              <input
                id="player-name-input"
                type="text"
                maxLength={18}
                placeholder="VD: Alann, Minh, Linh..."
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                required
              />
            </div>

            {entryMode === 'join' && (
              <div className="form-group">
                <label htmlFor="room-code-input">Mã phòng (6 ký tự)</label>
                <input
                  id="room-code-input"
                  type="text"
                  maxLength={6}
                  className="code-input"
                  placeholder="VD: ALN482"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  required
                />
              </div>
            )}

            <button
              type="submit"
              className="primary-cta"
              disabled={
                !canSubmit ||
                (entryMode === 'join' && joinCode.trim().length < 4)
              }
            >
              {entryMode === 'create'
                ? 'Tạo phòng & Lấy link mời'
                : entryMode === 'computer'
                  ? 'Bắt đầu ván với máy'
                  : 'Tham gia phòng ngay'}
            </button>
          </form>

          {/* Compact overview of game rules & 40-tile spec */}
          <section className="lobby-spec-strip">
            <button
              type="button"
              className="spec-toggle-btn"
              onClick={() => setShowBoardSpec((v) => !v)}
            >
              <span>📋 Cấu trúc bàn cờ (40 ô • 3 Điều kiện thắng • 22 Biểu tượng VN)</span>
              <span>{showBoardSpec ? 'Ẩn ▲' : 'Xem ▼'}</span>
            </button>

            {showBoardSpec && (
              <div className="spec-drawer">
                <div className="spec-block">
                  <h4>3 Điều kiện chiến thắng</h4>
                  <ul>
                    {WIN_CONDITIONS_META.map((w) => (
                      <li key={w.key}>
                        <strong>
                          {w.stt}. {w.title}:
                        </strong>{' '}
                        {w.description}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="spec-block">
                  <h4>Phân bổ 40 ô chuẩn</h4>
                  <div className="spec-pills">
                    {BOARD_SUMMARY_STATS.map((item) => (
                      <span key={item.label} className="spec-pill">
                        {item.label}: <strong>{item.count}</strong>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </section>

          <ChanceDeckGallery />
          <DatabaseHistoryPanel />
        </div>

        {showCreator && (
          <CharacterCreatorModal
            initialCharacter={character}
            accountUsername={account?.username}
            saving={authLoading}
            onSave={handleSaveCustomCharacter}
            onOpenAuth={() => {
              setShowCreator(false);
              setShowAuth(true);
            }}
            onClose={() => setShowCreator(false)}
          />
        )}

        {showAuth && (
          <AccountAuthModal
            currentCharacter={character}
            initialDisplayName={playerName}
            loading={authLoading}
            onLogin={onLogin}
            onRegister={onRegister}
            onClose={() => setShowAuth(false)}
          />
        )}
      </div>
    );
  }

  // --- VIEW 2: Inside Waiting Room ---
  const isHost = me?.isHost ?? false;
  const everyoneReady =
    room.players.length >= 2 &&
    room.players.every((p) => p.isHost || p.ready);

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatText.trim()) return;
    onSendChat(chatText.trim());
    setChatText('');
  };

  return (
    <div className="lobby-page in-room">
      <ViewportLandscapeBackdrop variant="lobby" />
      <div className="waiting-shell">
        <header className="waiting-topbar">
          <div className="room-code-box">
            <span className="room-code-label">MÃ PHÒNG ONLINE</span>
            <div className="room-code-row">
              <strong className="room-code-value">{room.code}</strong>
              <button
                type="button"
                className="chip-btn"
                onClick={() => copyInvite('code')}
              >
                {copied === 'code' ? <Check size={14} /> : <Copy size={14} />}
                {copied === 'code' ? 'Đã chép' : 'Mã'}
              </button>
              <button
                type="button"
                className="chip-btn accent"
                onClick={() => copyInvite('link')}
              >
                {copied === 'link' ? <Check size={14} /> : <Copy size={14} />}
                {copied === 'link' ? 'Đã chép link!' : 'Link mời'}
              </button>
            </div>
          </div>

          <div className="waiting-topbar-actions" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button
              type="button"
              className={`chip-btn ${bgmOn ? 'accent' : ''}`}
              onClick={() => {
                soundEngine.toggleBgm();
                soundEngine.playClick();
              }}
              title={bgmOn ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
            >
              <Music size={14} /> {bgmOn ? 'Nhạc' : 'Tắt nhạc'}
            </button>
            <button
              type="button"
              className={`chip-btn ${sfxOn ? 'accent' : ''}`}
              onClick={() => {
                const next = soundEngine.toggleSfx();
                if (next) soundEngine.playClick();
              }}
              title={sfxOn ? 'Tắt hiệu ứng âm thanh' : 'Bật hiệu ứng âm thanh'}
            >
              {sfxOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
            </button>
            <button
              type="button"
              className="ghost-btn danger"
              onClick={onLeaveRoom}
            >
              <LogOut size={16} />
              <span>Rời phòng</span>
            </button>
          </div>
        </header>

        <div className="waiting-grid">
          {/* Left: Players & Color/Character Picker */}
          <section className="waiting-card">
            <div className="card-head">
              <h3>
                <Users size={18} /> Người chơi ({room.players.length}/
                {room.settings.maxPlayers})
              </h3>
              <span className="hint-badge">Cần tối thiểu 2 người</span>
            </div>

            <div className="waiting-players-list">
              {room.players.map((p) => (
                <div
                  key={p.id}
                  className={`waiting-player-row ${
                    p.id === myPlayerId ? 'is-me' : ''
                  }`}
                >
                  <div
                    className="wp-avatar"
                    style={{
                      borderColor: p.color,
                      boxShadow: `0 0 12px ${p.color}55`,
                    }}
                  >
                    <CharacterAvatar
                      character={p.character}
                      variant="head"
                      size={36}
                    />
                  </div>
                  <div className="wp-info">
                    <div className="wp-name-line">
                      <strong>{p.name}</strong>
                      {p.id === myPlayerId && (
                        <span className="mini-tag me">Bạn</span>
                      )}
                      {p.isBot && (
                        <span className="mini-tag bot">
                          <Bot size={11} /> Máy
                        </span>
                      )}
                      {p.isHost && (
                        <span className="mini-tag host">
                          <Crown size={11} /> Chủ phòng
                        </span>
                      )}
                      {!p.connected && (
                        <span className="mini-tag offline">Mất kết nối</span>
                      )}
                    </div>
                    <span className="wp-status">
                      {p.isHost
                        ? 'Sẵn sàng mở ván'
                        : p.ready
                          ? '✅ Đã sẵn sàng'
                          : '⏳ Đang chờ sẵn sàng'}
                    </span>
                  </div>
                  {isHost && !p.isHost && !p.isBot && (
                    <button
                      type="button"
                      className="icon-kick-btn"
                      onClick={() => onKickPlayer(p.id)}
                      title="Mời ra khỏi phòng"
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Customize my color & character right inside Waiting Room */}
            {me && (
              <div className="my-style-picker">
                <div className="color-dots">
                  {PLAYER_COLORS.map((hex) => {
                    const takenByOther = room.players.some(
                      (p) => p.id !== me.id && p.color === hex,
                    );
                    return (
                      <button
                        key={hex}
                        type="button"
                        className={`color-dot-btn ${
                          me.color === hex ? 'selected' : ''
                        }`}
                        style={{ backgroundColor: hex }}
                        disabled={takenByOther}
                        onClick={() => onUpdateProfile({ color: hex })}
                        aria-label={`Chọn màu ${hex}`}
                      />
                    );
                  })}
                </div>
                <button
                  type="button"
                  className="chip-btn accent"
                  onClick={() => setShowCreator(true)}
                >
                  <Palette size={13} /> Đổi nhân vật
                </button>
              </div>
            )}
          </section>

          {/* Right: Room Settings + Lobby Chat */}
          <div className="waiting-right-col">
            <section className="waiting-card">
              <div className="card-head">
                <h3>
                  <Settings2 size={18} /> Cài đặt trận đấu
                </h3>
                {!isHost && (
                  <span className="hint-badge">Chủ phòng điều chỉnh</span>
                )}
              </div>

              <div className="settings-grid">
                <label className="setting-item">
                  <span>Số người tối đa</span>
                  <select
                    value={room.settings.maxPlayers}
                    disabled={!isHost}
                    onChange={(e) =>
                      onUpdateSettings({ maxPlayers: Number(e.target.value) })
                    }
                  >
                    {[2, 3, 4, 5, 6].map((n) => (
                      <option
                        key={n}
                        value={n}
                        disabled={n < room.players.length}
                      >
                        {n} người
                      </option>
                    ))}
                  </select>
                </label>

                <label className="setting-item">
                  <span>Tiền khởi điểm</span>
                  <select
                    value={room.settings.startingCash}
                    disabled={!isHost}
                    onChange={(e) =>
                      onUpdateSettings({ startingCash: Number(e.target.value) })
                    }
                  >
                    {[2000, 2500, 3500, 5000].map((v) => (
                      <option key={v} value={v}>
                        {formatMoney(v)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="setting-item">
                  <span>Qua Xuất phát (#1)</span>
                  <select
                    value={room.settings.passGoBonus}
                    disabled={!isHost}
                    onChange={(e) =>
                      onUpdateSettings({ passGoBonus: Number(e.target.value) })
                    }
                  >
                    {[200, 300, 400, 500].map((v) => (
                      <option key={v} value={v}>
                        +{formatMoney(v)}
                      </option>
                    ))}
                  </select>
                </label>

              </div>
            </section>

            <section className="waiting-card lobby-chat-card">
              <div className="card-head">
                <h3>💬 Trò chuyện phòng chờ</h3>
              </div>
              <div className="lobby-chat-list">
                {room.logs.slice(-14).map((log) => (
                  <div key={log.id} className={`chat-line kind-${log.kind}`}>
                    {log.kind === 'chat' && (
                      <strong style={{ color: log.playerColor }}>
                        {log.playerName}:{' '}
                      </strong>
                    )}
                    <span>{log.text}</span>
                  </div>
                ))}
              </div>
              <form className="lobby-chat-form" onSubmit={handleSendChat}>
                <input
                  type="text"
                  placeholder="Nhắn với bạn bè..."
                  value={chatText}
                  onChange={(e) => setChatText(e.target.value)}
                  maxLength={180}
                />
                <button type="submit" aria-label="Gửi tin nhắn">
                  <Send size={16} />
                </button>
              </form>
            </section>
          </div>
        </div>

        {/* Sticky Bottom Action Bar */}
        <footer className="waiting-footer">
          {isHost ? (
            <button
              type="button"
              className="primary-cta large"
              disabled={!everyoneReady}
              onClick={onStartGame}
            >
              <Play size={18} />
              {room.players.length < 2
                ? 'Đang chờ thêm bạn bè vào phòng...'
                : !everyoneReady
                  ? 'Đang chờ mọi người bấm Sẵn sàng...'
                  : 'Bắt đầu trận đấu!'}
            </button>
          ) : (
            <button
              type="button"
              className={`primary-cta large ${me?.ready ? 'is-ready' : ''}`}
              onClick={onToggleReady}
            >
              <ShieldCheck size={18} />
              {me?.ready ? 'Đã sẵn sàng (Nhấn để hủy)' : 'Bấm Sẵn sàng'}
            </button>
          )}
        </footer>
      </div>

      {showCreator && (
        <CharacterCreatorModal
          initialCharacter={me?.character ?? character}
          accountUsername={account?.username}
          saving={authLoading}
          onSave={handleSaveCustomCharacter}
          onClose={() => setShowCreator(false)}
        />
      )}
    </div>
  );
};
