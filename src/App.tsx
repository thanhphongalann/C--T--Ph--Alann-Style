import React, { useEffect } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { LobbyScreen } from './components/LobbyScreen';
import { useAccount } from './hooks/useAccount';
import { useGameSocket } from './hooks/useGameSocket';
import { soundEngine } from './utils/soundEngine';

const GameScreen = React.lazy(async () => ({ default: (await import('./components/GameScreen')).GameScreen }));

export const App: React.FC = () => {
  useEffect(() => {
    const unlockAudio = () => {
      soundEngine.unlock();
    };
    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('keydown', unlockAudio, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, []);
  const {
    account,
    character,
    authLoading,
    register,
    login,
    logout,
    saveCharacter,
  } = useAccount();

  const {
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
  } = useGameSocket();

  const inActiveMatch = Boolean(
    room && (room.status === 'playing' || room.status === 'finished') && room.game,
  );

  useEffect(() => {
    soundEngine.setInMatch(inActiveMatch);
  }, [inActiveMatch]);

  return (
    <>
      {errorMsg && (
        <div className="global-toast" role="alert">
          <AlertCircle size={17} />
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={clearError}
            aria-label="Đóng thông báo"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {inActiveMatch && room ? (
        <React.Suspense fallback={<div className="match-loading" role="status">Đang mở bàn cờ…</div>}>
          <GameScreen
            room={room}
            myPlayerId={myPlayerId}
            connected={connected}
            onRollDice={rollDice}
            onSubmitAction={submitAction}
            onUseHeldCard={useHeldCard}
            onEndTurn={endTurn}
            onSendChat={sendChat}
            onLeaveRoom={leaveRoom}
            onRematchLobby={rematchLobby}
          />
        </React.Suspense>
      ) : (
        <LobbyScreen
          connected={connected}
          room={room}
          myPlayerId={myPlayerId}
          account={account}
          character={character}
          authLoading={authLoading}
          onRegister={register}
          onLogin={login}
          onLogout={logout}
          onSaveCharacter={saveCharacter}
          onCreateRoom={createRoom}
          onJoinRoom={joinRoom}
          onLeaveRoom={leaveRoom}
          onToggleReady={toggleReady}
          onUpdateSettings={updateSettings}
          onUpdateProfile={updateProfile}
          onKickPlayer={kickPlayer}
          onStartGame={startGame}
          onSendChat={sendChat}
        />
      )}
    </>
  );
};

export default App;
