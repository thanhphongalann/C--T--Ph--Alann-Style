import { useEffect, useState } from 'react';
import type { GameState, PlayerState } from '@shared/types';
import { DICE_REVEAL_MS, DICE_SPIN_MS, planSteps } from '@shared/turnTiming';
import { soundEngine } from '../utils/soundEngine';

interface Step {
  playerId: string;
  position: number;
  current: number;
  total: number;
  duration: number;
  transfer: boolean;
}

export type TurnAnimationState = ReturnType<typeof useTurnAnimation>;

export function useTurnAnimation(game: GameState, players: PlayerState[]) {
  const roll = game.dice.rollCount;
  const move = game.moveSeq ?? 0;
  // Initial snapshots (including a reconnect) should never replay a past turn.
  const [seen, setSeen] = useState({ roll, move });
  const [rolling, setRolling] = useState(false);
  const [step, setStep] = useState<Step | null>(null);
  const pendingRoll = roll > seen.roll;
  const pendingMove = move > seen.move;
  const { lastMoveFrom, lastMovedPlayerId, lastMovePath } = game;

  useEffect(() => {
    if (seen.roll === roll && seen.move === move) return;
    // Committing the revision also releases the pending frame when motion is skipped.
    setSeen({ roll, move });
    setStep(null);
    setRolling(false);
    if ((!pendingRoll && !pendingMove) || document.hidden ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const timers: number[] = [];
    const schedule = (at: number, fn: () => void) => {
      timers.push(window.setTimeout(fn, at));
    };
    const delay = pendingRoll ? DICE_SPIN_MS + DICE_REVEAL_MS : 0;
    if (pendingRoll) {
      soundEngine.playDiceRoll(DICE_SPIN_MS);
      setRolling(true);
      schedule(delay, () => setRolling(false));
    }
    if (pendingMove && lastMovedPlayerId && lastMovePath.length) {
      const { steps, total } = planSteps(lastMoveFrom, lastMovePath);
      const playerId = lastMovedPlayerId;
      setStep({
        position: lastMoveFrom ?? steps[0].position, playerId,
        current: 0, total: steps.length, duration: 0, transfer: false,
      });
      steps.forEach(({ start, position, duration, transfer }, index) => {
        schedule(delay + start, () => {
          setStep({ playerId, position, current: index + 1, total: steps.length, duration, transfer });
          soundEngine.playStepHop(index + 1);
        });
      });
      schedule(delay + total, () => setStep(null));
    }

    const cancel = () => timers.forEach(id => window.clearTimeout(id));
    const onHide = () => {
      if (!document.hidden) return;
      cancel();
      setRolling(false);
      setStep(null);
    };
    document.addEventListener('visibilitychange', onHide);
    return () => {
      cancel();
      document.removeEventListener('visibilitychange', onHide);
    };
    // The socket also sends fresh arrays for chat and profile updates mid-move.
    // Only a new roll or movement sequence may replace this timeline.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roll, move]);

  const displayPositions: Record<string, number> = Object.fromEntries(
    players.map(p => [p.id, p.position]),
  );
  if (pendingMove && lastMovedPlayerId && lastMoveFrom !== null) {
    displayPositions[lastMovedPlayerId] = lastMoveFrom;
  } else if (step) {
    displayPositions[step.playerId] = step.position;
  }

  const isRollingDice = pendingRoll || rolling;
  const hop = !isRollingDice && !pendingMove && step && step.current > 0 ? step : null;
  return {
    displayPositions,
    isRollingDice,
    isAnimating: isRollingDice || pendingMove || Boolean(step),
    isHopping: Boolean(hop),
    hoppingPlayerId: hop?.playerId ?? null,
    hopProgress: hop,
    hopStepCount: hop?.current ?? 0,
    stepDurationMs: hop?.duration ?? 0,
    trailTileIndex: hop?.position ?? null,
  };
}
