import { useEffect, useRef, useState } from 'react';
import type { GameState, PlayerState } from '@shared/types';
import { soundEngine } from '../utils/soundEngine';

export interface TurnAnimationState {
  displayPositions: Record<string, number>;
  isRollingDice: boolean;
  isHopping: boolean;
  isAnimating: boolean;
  hoppingPlayerId: string | null;
  hopStepCount: number;
  hopProgress: { current: number; total: number } | null;
  stepDurationMs: number;
  trailTileIndex: number | null;
}

const DICE_SPIN_DURATION_MS = 5000;
const LANDING_SETTLE_MS = 280;

function computeStepDurationMs(steps: number): number {
  if (steps <= 10) return 230;
  if (steps <= 16) return 175;
  if (steps <= 24) return 130;
  return 95;
}

/**
 * Coordinates the visual presentation of each turn:
 * 1. Dice aerial tumble & spin (~5000ms) while character stays on starting tile
 * 2. Step-by-step hopping across every tile in `game.lastMovePath`
 * 3. Brief settle pause before revealing ActionModal / CardRevealOverlay
 */
export function useTurnAnimation(
  game: GameState,
  players: PlayerState[],
): TurnAnimationState {
  const [displayPositions, setDisplayPositions] = useState<
    Record<string, number>
  >(() => Object.fromEntries(players.map((p) => [p.id, p.position])));
  const [isRollingDice, setIsRollingDice] = useState(false);
  const [isHopping, setIsHopping] = useState(false);
  const [hoppingPlayerId, setHoppingPlayerId] = useState<string | null>(null);
  const [hopStepCount, setHopStepCount] = useState(0);
  const [hopProgress, setHopProgress] = useState<{
    current: number;
    total: number;
  } | null>(null);
  const [stepDurationMs, setStepDurationMs] = useState(230);
  const [trailTileIndex, setTrailTileIndex] = useState<number | null>(null);

  // Track last handled rollCount & moveSeq (initialized to current so page refresh doesn't replay old moves)
  const seenRollRef = useRef(game.dice.rollCount);
  const seenMoveSeqRef = useRef(game.moveSeq ?? 0);
  const timersRef = useRef<number[]>([]);
  const playersRef = useRef(players);
  playersRef.current = players;

  const clearAllTimers = () => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  };

  useEffect(() => {
    const rollCount = game.dice.rollCount;
    const moveSeq = game.moveSeq ?? 0;

    const rollChanged = rollCount > seenRollRef.current;
    const moveChanged = moveSeq > seenMoveSeqRef.current;

    if (!rollChanged && !moveChanged) {
      // Keep non-animating players' positions synced (e.g. player joins/bankrupts)
      if (!isRollingDice && !isHopping) {
        setDisplayPositions(
          Object.fromEntries(players.map((p) => [p.id, p.position])),
        );
      }
      return;
    }

    seenRollRef.current = rollCount;
    seenMoveSeqRef.current = moveSeq;
    clearAllTimers();

    const moverId = game.lastMovedPlayerId;
    const path = game.lastMovePath ?? [];
    const fromPos = game.lastMoveFrom;

    // Sync everyone EXCEPT the currently moving player (who stays at fromPos until hopping begins)
    setDisplayPositions((prev) => {
      const next: Record<string, number> = { ...prev };
      for (const p of playersRef.current) {
        if (moveChanged && moverId && p.id === moverId && fromPos !== null) {
          next[p.id] = fromPos;
        } else if (next[p.id] === undefined) {
          next[p.id] = p.position;
        } else if (!moveChanged || p.id !== moverId) {
          next[p.id] = p.position;
        }
      }
      return next;
    });

    const startHopSequence = () => {
      if (!moveChanged || !moverId || path.length === 0) {
        setIsRollingDice(false);
        setIsHopping(false);
        setHoppingPlayerId(null);
        setHopProgress(null);
        setTrailTileIndex(null);
        setDisplayPositions(
          Object.fromEntries(playersRef.current.map((p) => [p.id, p.position])),
        );
        return;
      }

      const stepMs = computeStepDurationMs(path.length);
      setStepDurationMs(stepMs);
      setIsHopping(true);
      setHoppingPlayerId(moverId);
      setHopProgress({ current: 0, total: path.length });

      path.forEach((tileIdx, idx) => {
        const tId = window.setTimeout(() => {
          soundEngine.playStepHop(idx + 1);
          setDisplayPositions((prev) => ({
            ...prev,
            [moverId]: tileIdx,
          }));
          setHopStepCount((c) => c + 1);
          setHopProgress({ current: idx + 1, total: path.length });
          setTrailTileIndex(tileIdx);
        }, idx * stepMs + 25);
        timersRef.current.push(tId);
      });

      const endId = window.setTimeout(() => {
        setIsHopping(false);
        setHoppingPlayerId(null);
        setHopProgress(null);
        setTrailTileIndex(null);
        setDisplayPositions(
          Object.fromEntries(playersRef.current.map((p) => [p.id, p.position])),
        );
      }, path.length * stepMs + LANDING_SETTLE_MS);
      timersRef.current.push(endId);
    };

    if (rollChanged) {
      soundEngine.playDiceRoll();
      setIsRollingDice(true);
      setIsHopping(false);
      setHoppingPlayerId(null);
      setTrailTileIndex(null);

      const spinEndId = window.setTimeout(() => {
        setIsRollingDice(false);
        startHopSequence();
      }, DICE_SPIN_DURATION_MS);
      timersRef.current.push(spinEndId);
    } else {
      // Non-dice movement (Chance card / Trade Port sail / Go to jail)
      setIsRollingDice(false);
      startHopSequence();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.dice.rollCount, game.moveSeq]);

  useEffect(() => {
    return () => clearAllTimers();
  }, []);

  // Prevent 1-frame flicker before useEffect kicks in on fresh state arrival
  const hasPendingAnim =
    game.dice.rollCount > seenRollRef.current ||
    (game.moveSeq ?? 0) > seenMoveSeqRef.current;

  return {
    displayPositions,
    isRollingDice: isRollingDice || game.dice.rollCount > seenRollRef.current,
    isHopping,
    isAnimating: isRollingDice || isHopping || hasPendingAnim,
    hoppingPlayerId,
    hopStepCount,
    hopProgress,
    stepDurationMs,
    trailTileIndex,
  };
}
