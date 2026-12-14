import React, { useState } from 'react';
import { LogIn, UserPlus, X } from 'lucide-react';
import type { CharacterConfig } from '@shared/characterData';
import { CharacterAvatar } from './CharacterAvatar';

interface AccountAuthModalProps {
  currentCharacter: CharacterConfig;
  initialDisplayName: string;
  loading: boolean;
  onLogin: (payload: {
    username: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  onRegister: (payload: {
    username: string;
    password: string;
    displayName: string;
    character: CharacterConfig;
  }) => Promise<{ ok: boolean; error?: string }>;
  onClose: () => void;
}

export const AccountAuthModal: React.FC<AccountAuthModalProps> = ({
  currentCharacter,
  initialDisplayName,
  loading,
  onLogin,
  onRegister,
  onClose,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (mode === 'login') {
      const res = await onLogin({ username, password });
      if (!res.ok) setError(res.error ?? 'Đăng nhập thất bại.');
      else onClose();
    } else {
      const res = await onRegister({
        username,
        password,
        displayName: displayName.trim() || username.trim(),
        character: currentCharacter,
      });
      if (!res.ok) setError(res.error ?? 'Đăng ký thất bại.');
      else onClose();
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="action-modal auth-modal" onClick={(e) => e.stopPropagation()}>
        <div className="auth-modal-head">
          <h3>Tài khoản Cờ Tỷ Phú</h3>
          <button
            type="button"
            className="sheet-close-btn"
            onClick={onClose}
            aria-label="Đóng"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mode-tabs">
          <button
            type="button"
            className={`mode-tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => {
              setMode('register');
              setError(null);
            }}
          >
            <UserPlus size={15} /> Đăng ký mới
          </button>
          <button
            type="button"
            className={`mode-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => {
              setMode('login');
              setError(null);
            }}
          >
            <LogIn size={15} /> Đăng nhập
          </button>
        </div>

        {mode === 'register' && (
          <div className="auth-char-banner">
            <CharacterAvatar character={currentCharacter} variant="head" size={52} />
            <div>
              <strong>Nhân vật hiện tại sẽ gắn liền với tài khoản</strong>
              <span>Lưu song song trên Supabase &amp; MongoDB</span>
            </div>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="auth-username">Tên đăng nhập (không dấu)</label>
            <input
              id="auth-username"
              type="text"
              placeholder="vd: alann2026"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              minLength={3}
              maxLength={20}
              required
            />
          </div>

          {mode === 'register' && (
            <div className="form-group">
              <label htmlFor="auth-displayname">Tên hiển thị trong game</label>
              <input
                id="auth-displayname"
                type="text"
                placeholder="vd: Alann"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={18}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="auth-password">Mật khẩu (tối thiểu 4 ký tự)</label>
            <input
              id="auth-password"
              type="password"
              placeholder="••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={4}
              maxLength={64}
              required
            />
          </div>

          {error && <p className="auth-error-box">{error}</p>}

          <button type="submit" className="primary-cta large" disabled={loading}>
            {loading
              ? 'Đang xử lý...'
              : mode === 'register'
                ? 'Tạo tài khoản & Lưu nhân vật'
                : 'Đăng nhập ngay'}
          </button>
        </form>
      </div>
    </div>
  );
};
