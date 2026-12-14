import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_CHARACTER,
  sanitizeCharacter,
  type CharacterConfig,
} from '@shared/characterData';
import type { AccountPublicProfile, DbReadSource } from '@shared/types';

const AUTH_TOKEN_KEY = 'alann_monopoly_auth_token';
const CHARACTER_LOCAL_KEY = 'alann_monopoly_character';

function loadLocalCharacter(): CharacterConfig {
  try {
    const raw = localStorage.getItem(CHARACTER_LOCAL_KEY);
    if (!raw) return { ...DEFAULT_CHARACTER };
    return sanitizeCharacter(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_CHARACTER };
  }
}

export function useAccount() {
  const [account, setAccount] = useState<AccountPublicProfile | null>(null);
  const [character, setCharacter] = useState<CharacterConfig>(() =>
    loadLocalCharacter(),
  );
  const [authLoading, setAuthLoading] = useState(false);
  const [lastDbSource, setLastDbSource] = useState<DbReadSource | null>(null);

  // Restore logged-in account on boot via GET /api/auth/me (Supabase first -> MongoDB fallback)
  useEffect(() => {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (!token) return;

    let cancelled = false;
    fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (!res.ok) {
          if (res.status === 401) localStorage.removeItem(AUTH_TOKEN_KEY);
          return;
        }
        const data = (await res.json()) as {
          account: AccountPublicProfile;
          source?: DbReadSource;
        };
        if (cancelled) return;
        setAccount(data.account);
        const safeChar = sanitizeCharacter(data.account.character);
        setCharacter(safeChar);
        localStorage.setItem(CHARACTER_LOCAL_KEY, JSON.stringify(safeChar));
        if (data.source) setLastDbSource(data.source);
      })
      .catch(() => {
        // Offline — keep local cached character
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const register = useCallback(
    async (payload: {
      username: string;
      password: string;
      displayName: string;
      character: CharacterConfig;
    }): Promise<{ ok: boolean; error?: string }> => {
      setAuthLoading(true);
      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error ?? 'Đăng ký thất bại.' };
        }
        localStorage.setItem(AUTH_TOKEN_KEY, data.token);
        const safeChar = sanitizeCharacter(data.account.character);
        localStorage.setItem(CHARACTER_LOCAL_KEY, JSON.stringify(safeChar));
        setAccount(data.account);
        setCharacter(safeChar);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Không thể kết nối máy chủ.' };
      } finally {
        setAuthLoading(false);
      }
    },
    [],
  );

  const login = useCallback(
    async (payload: {
      username: string;
      password: string;
    }): Promise<{ ok: boolean; error?: string; source?: DbReadSource }> => {
      setAuthLoading(true);
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error ?? 'Đăng nhập thất bại.' };
        }
        localStorage.setItem(AUTH_TOKEN_KEY, data.token);
        const safeChar = sanitizeCharacter(data.account.character);
        localStorage.setItem(CHARACTER_LOCAL_KEY, JSON.stringify(safeChar));
        setAccount(data.account);
        setCharacter(safeChar);
        if (data.source) setLastDbSource(data.source);
        return { ok: true, source: data.source };
      } catch {
        return { ok: false, error: 'Không thể kết nối máy chủ.' };
      } finally {
        setAuthLoading(false);
      }
    },
    [],
  );

  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    setAccount(null);
    setLastDbSource(null);
  }, []);

  const saveCharacter = useCallback(
    async (
      nextChar: CharacterConfig,
      displayName?: string,
    ): Promise<{ ok: boolean; syncedToAccount: boolean; error?: string }> => {
      const safe = sanitizeCharacter(nextChar);
      setCharacter(safe);
      localStorage.setItem(CHARACTER_LOCAL_KEY, JSON.stringify(safe));

      const token = localStorage.getItem(AUTH_TOKEN_KEY);
      if (!token || !account) {
        return { ok: true, syncedToAccount: false };
      }

      setAuthLoading(true);
      try {
        const res = await fetch('/api/account/character', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            character: safe,
            displayName: displayName ?? account.displayName,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          return {
            ok: false,
            syncedToAccount: false,
            error: data.error ?? 'Không lưu được nhân vật lên tài khoản.',
          };
        }
        setAccount(data.account);
        return { ok: true, syncedToAccount: true };
      } catch {
        return {
          ok: false,
          syncedToAccount: false,
          error: 'Lỗi mạng khi đồng bộ tài khoản.',
        };
      } finally {
        setAuthLoading(false);
      }
    },
    [account],
  );

  return {
    account,
    character,
    authLoading,
    lastDbSource,
    register,
    login,
    logout,
    saveCharacter,
  };
}
