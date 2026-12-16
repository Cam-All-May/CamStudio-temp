export const MIN_LOOP_SECONDS = 0.25;
export const MAX_LOOP_SECONDS = 36000;

export type LoopRangeResult = { ok: true; start: number; end: number } | { ok: false; error: string };

/** Validates a user-entered loop window in seconds and rounds to millisecond precision. */
export function parseLoopRange(startInput: string | number, endInput: string | number): LoopRangeResult {
  if (typeof startInput === 'string' && !startInput.trim() || typeof endInput === 'string' && !endInput.trim()) return { ok: false, error: 'Enter numbers for loop start and end.' };
  const start = typeof startInput === 'number' ? startInput : Number(String(startInput).trim());
  const end = typeof endInput === 'number' ? endInput : Number(String(endInput).trim());
  if (!Number.isFinite(start) || !Number.isFinite(end)) return { ok: false, error: 'Enter numbers for loop start and end.' };
  if (start < 0) return { ok: false, error: 'Loop start cannot be negative.' };
  if (end > MAX_LOOP_SECONDS) return { ok: false, error: 'Loop end is beyond the supported range.' };
  if (end - start < MIN_LOOP_SECONDS) return { ok: false, error: `Loop must be at least ${MIN_LOOP_SECONDS} seconds long.` };
  return { ok: true, start: Math.round(start * 1000) / 1000, end: Math.round(end * 1000) / 1000 };
}
