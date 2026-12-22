// Use the same timeline for the dice, footsteps and the bot's next action.
export const DICE_SPIN_MS = 1450;
export const DICE_REVEAL_MS = 180;
export const LANDING_MS = 290;

export function planSteps(from: number | null, path: number[]) {
  const pace = Math.max(92, Math.min(218, Math.round(2350 / path.length)));
  let elapsed = 0;
  const steps = path.map((position, index) => {
    const previous = index === 0 ? from : path[index - 1];
    const distance = previous === null ? 1 : Math.abs(previous - position);
    // An island transfer can cross the board in one jump. 40 ↔ 1 is an ordinary step.
    const transfer = distance > 1 && distance !== 39;
    const duration = transfer ? 540
      : index === path.length - 1 ? 270
      : index === 0 ? pace + 32 : pace;
    const start = elapsed;
    elapsed += duration;
    return { position, start, duration, transfer };
  });
  return { steps, total: elapsed + (steps.length ? LANDING_MS : 0) };
}
