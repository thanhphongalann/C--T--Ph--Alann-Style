import { useCallback, useEffect, useState } from 'react';
import type { CharacterConfig } from '@shared/characterData';
import type {
  ActionResponsePayload,
  RoomSettings,
  RoomState,
} from '@shared/types';
import { getGameSocket } from '../socket';

const TOKEN_STORAGE_KEY = 'alann_monopoly_player_token';
const ROOM_STORAGE_KEY = 'alann_monopoly_room_code';
const NAME_STORAGE_KEY = 'alann_monopoly_player_name';
const AVATAR_STORAGE_KEY = 'alann_monopoly_player_avatar';

function getOrCreateTabToken(): string {
  let token = sessionStorage.getItem(TOKEN_STORAGE_KEY);
  if (!token) {
    token =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `tok-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
  }
  return token;
}

export function getSavedPlayerProfile(): { name: string; avatar: string } {
  return {
    name: localStorage.getItem(NAME_STORAGE_KEY) ?? '',
    avatar: localStorage.getItem(AVATAR_STORAGE_KEY) ?? '🧭',
  };
}

export function savePlayerProfile(name: string, avatar: string): void {
  localStorage.setItem(NAME_STORAGE_KEY, name);
  localStorage.setItem(AVATAR_STORAGE_KEY, avatar);
}

export function useGameSocket() {
  const [connected, setConnected] = useState(false);
  const [room, setRoom] = useState<RoomState | null>(null);
  const [myPlayerId, setMyPlayerId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const clearError = useCallback(() => setErrorMsg(null), []);

  useEffect(() => {
    const socket = getGameSocket();
    const playerToken = getOrCreateTabToken();

    const tryAutoReconnect = () => {
      const savedRoom = sessionStorage.getItem(ROOM_STORAGE_KEY);
      if (savedRoom) {
        socket.emit('reconnect_room', {
          roomCode: savedRoom,
          playerToken,
        });
      }
    };

    const handleConnect = () => {
      setConnected(true);
      tryAutoReconnect();
    };

    const handleDisconnect = () => {
      setConnected(false);
    };

    const handleRoomState = (nextState: RoomState) => {
      setRoom(nextState);
    };

    const handleYouJoined = ({
      roomCode,
      playerId,
    }: {
      roomCode: string;
      playerId: string;
    }) => {
      setMyPlayerId(playerId);
      sessionStorage.setItem(ROOM_STORAGE_KEY, roomCode);
      const url = new URL(window.location.href);
      url.searchParams.set('room', roomCode);
      window.history.replaceState({}, '', url.toString());
    };

    const handleRoomLeft = () => {
      setRoom(null);
      setMyPlayerId(null);
      sessionStorage.removeItem(ROOM_STORAGE_KEY);
      const url = new URL(window.location.href);
      url.searchParams.delete('room');
      window.history.replaceState({}, '', url.toString());
    };

    const handleRoomError = ({ message }: { message: string }) => {
      setErrorMsg(message);
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('room_state', handleRoomState);
    socket.on('you_joined', handleYouJoined);
    socket.on('room_left', handleRoomLeft);
    socket.on('room_error', handleRoomError);

    if (socket.connected) {
      handleConnect();
    }

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('room_state', handleRoomState);
      socket.off('you_joined', handleYouJoined);
      socket.off('room_left', handleRoomLeft);
      socket.off('room_error', handleRoomError);
    };
  }, []);

  // Auto-dismiss transient error toasts after 4.5s
  useEffect(() => {
    if (!errorMsg) return;
    const timer = window.setTimeout(() => setErrorMsg(null), 4500);
    return () => window.clearTimeout(timer);
  }, [errorMsg]);

  const createRoom = useCallback(
    (
      playerName: string,
      avatar: string,
      character?: CharacterConfig,
      accountUsername?: string,
      vsComputer = false,
    ) => {
      savePlayerProfile(playerName, avatar);
      getGameSocket().emit('create_room', {
        playerName,
        avatar,
        character,
        accountUsername,
        vsComputer,
        playerToken: getOrCreateTabToken(),
      });
    },
    [],
  );

  const joinRoom = useCallback(
    (
      roomCode: string,
      playerName: string,
      avatar: string,
      character?: CharacterConfig,
      accountUsername?: string,
    ) => {
      savePlayerProfile(playerName, avatar);
      getGameSocket().emit('join_room', {
        roomCode: roomCode.trim().toUpperCase(),
        playerName,
        avatar,
        character,
        accountUsername,
        playerToken: getOrCreateTabToken(),
      });
    },
    [],
  );

  const leaveRoom = useCallback(() => {
    getGameSocket().emit('leave_room');
  }, []);

  const toggleReady = useCallback(() => {
    getGameSocket().emit('toggle_ready');
  }, []);

  const updateSettings = useCallback((settings: Partial<RoomSettings>) => {
    getGameSocket().emit('update_settings', settings);
  }, []);

  const updateProfile = useCallback(
    (payload: {
      name?: string;
      avatar?: string;
      color?: string;
      character?: CharacterConfig;
    }) => {
      getGameSocket().emit('update_profile', payload);
    },
    [],
  );

  const kickPlayer = useCallback((targetPlayerId: string) => {
    getGameSocket().emit('kick_player', { targetPlayerId });
  }, []);

  const startGame = useCallback(() => {
    getGameSocket().emit('start_game');
  }, []);

  const rollDice = useCallback(() => {
    getGameSocket().emit('roll_dice');
  }, []);

  const submitAction = useCallback((payload: ActionResponsePayload) => {
    getGameSocket().emit('submit_action', payload);
  }, []);

  const useHeldCard = useCallback((cardIndex: number) => {
    getGameSocket().emit('use_held_card', { cardIndex });
  }, []);

  const endTurn = useCallback(() => {
    getGameSocket().emit('end_turn');
  }, []);

  const sendChat = useCallback((text: string) => {
    getGameSocket().emit('send_chat', { text });
  }, []);

  const rematchLobby = useCallback(() => {
    getGameSocket().emit('rematch_lobby');
  }, []);

  return {
    connected,
    room,
    myPlayerId,
    errorMsg,
    clearError,
    createRoom,
    joinRoom,
    leaveRoom,
    toggleReady,
    updateSettings,
    updateProfile,
    kickPlayer,
    startGame,
    rollDice,
    submitAction,
    useHeldCard,
    endTurn,
    sendChat,
    rematchLobby,
  };
}
