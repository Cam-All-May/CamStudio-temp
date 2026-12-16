export const TAP_RESET_MS = 2000;
export const TAP_WINDOW = 6;
export const MIN_BPM = 30;
export const MAX_BPM = 300;

/** Returns the new tap list: starts over when the gap since the previous tap exceeds the reset time or time goes backwards. */
export function registerTap(taps: readonly number[], now: number): number[] {
  const last = taps[taps.length - 1];
  const fresh = last === undefined || now <= last || now - last > TAP_RESET_MS ? [now] : [...taps, now];
  return fresh.slice(-TAP_WINDOW);
}

/** Average-interval tempo from at least two taps, clamped to the supported range; null until two taps exist. */
export function bpmFromTaps(taps: readonly number[]): number | null {
  if (taps.length < 2) return null;
  const average = (taps[taps.length - 1] - taps[0]) / (taps.length - 1);
  if (!Number.isFinite(average) || average <= 0) return null;
  return Math.min(MAX_BPM, Math.max(MIN_BPM, Math.round(60000 / average)));
}
