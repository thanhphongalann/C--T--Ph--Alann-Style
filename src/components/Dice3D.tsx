import React from 'react';
import type { DiceState } from '@shared/types';

interface Dice3DProps {
  dice: DiceState;
  canRoll: boolean;
  isRolling: boolean;
  isExtraRoll?: boolean;
  onRoll: () => void;
}

const FACE_ROTATIONS: Record<number, { x: number; y: number }> = {
  1: { x: 0, y: 0 },
  2: { x: 0, y: -90 },
  3: { x: -90, y: 0 },
  4: { x: 90, y: 0 },
  5: { x: 0, y: 90 },
  6: { x: 180, y: 0 },
};

const PIP_LAYOUTS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

function DieFace({ value, faceClass }: { value: number; faceClass: string }) {
  const active = PIP_LAYOUTS[value] ?? [4];
  return (
    <div className={`die3d-face ${faceClass}`}>
      {Array.from({ length: 9 }).map((_, idx) => (
        <span
          key={idx}
          className={`die3d-pip ${active.includes(idx) ? 'on' : ''} ${
            value === 1 ? 'accent' : ''
          }`}
        />
      ))}
    </div>
  );
}

function SingleDie3D({
  value,
  rollCount,
  offsetSpin,
}: {
  value: number;
  rollCount: number;
  offsetSpin: number;
}) {
  const base = FACE_ROTATIONS[value] ?? FACE_ROTATIONS[1];
  // Vigorous multi-axis spin (3 full rotations X + 2 full rotations Y on every roll!)
  const spinX = base.x + rollCount * 1080 * (offsetSpin === 0 ? 1 : -1);
  const spinY = base.y + rollCount * 720 * (offsetSpin === 0 ? 1 : -1);
  const spinZ = rollCount * 360 * (offsetSpin === 0 ? 1 : -1);
  const bouncePhase =
    rollCount === 0 ? '' : rollCount % 2 === 1 ? 'bounce-odd' : 'bounce-even';

  return (
    <div className={`die3d-slot die-idx-${offsetSpin}`}>
      {/* Shadow shrinks & fades softly while die launches into the air (never unmounted!) */}
      <div className={`die3d-shadow ${bouncePhase}`} />
      {/* Aerial arc hopper (alternating class replays keyframe without unmounting die3d-cube!) */}
      <div className={`die3d-arc ${bouncePhase}`}>
        <div
          className="die3d-cube"
          style={{
            transform: `translateZ(26px) rotateX(${spinX}deg) rotateY(${spinY}deg) rotateZ(${spinZ}deg)`,
          }}
        >
          <DieFace value={1} faceClass="face-1" />
          <DieFace value={2} faceClass="face-2" />
          <DieFace value={3} faceClass="face-3" />
          <DieFace value={4} faceClass="face-4" />
          <DieFace value={5} faceClass="face-5" />
          <DieFace value={6} faceClass="face-6" />
        </div>
      </div>
    </div>
  );
}

export const Dice3D: React.FC<Dice3DProps> = ({
  dice,
  canRoll,
  isRolling,
  isExtraRoll = false,
  onRoll,
}) => {
  const handleTrigger = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (canRoll && !isRolling) {
      onRoll();
    }
  };

  return (
    <div
      role={canRoll ? 'button' : undefined}
      tabIndex={canRoll ? 0 : undefined}
      aria-label={canRoll ? 'Bấm vào xúc xắc để tung' : 'Khu vực xúc xắc 3D'}
      className={[
        'dice3d-arena',
        canRoll ? 'is-clickable' : '',
        isRolling ? 'is-rolling' : '',
        !isRolling && dice.isDouble && dice.rollCount > 0 ? 'is-double' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      onClick={handleTrigger}
      onKeyDown={(e) => {
        if (canRoll && !isRolling && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onRoll();
        }
      }}
    >
      <div className="dice3d-pair">
        <SingleDie3D value={dice.die1} rollCount={dice.rollCount} offsetSpin={0} />
        <SingleDie3D value={dice.die2} rollCount={dice.rollCount} offsetSpin={1} />
      </div>

      <div className="dice3d-readout">
        {isRolling ? (
          <span className="dice3d-rolling-text">✨ Đang tung xúc xắc...</span>
        ) : canRoll ? (
          <span className="dice3d-tap-cta">
            🎲 {isExtraRoll ? 'CHẠM TUNG TIẾP (ĐÔI!)' : 'CHẠM XÚC XẮC ĐỂ TUNG'}
          </span>
        ) : dice.rollCount > 0 ? (
          <>
            <span className="dice3d-sum">
              {dice.die1} + {dice.die2} = {dice.die1 + dice.die2}
            </span>
            {dice.isDouble && <span className="dice3d-double-tag">ĐÔI!</span>}
          </>
        ) : (
          <span className="dice3d-ready">Chờ đến lượt tung</span>
        )}
      </div>
    </div>
  );
};
