import type { SnapDivision } from '@/lib/timeline/snap';

export type SnapChoice = SnapDivision | 'off';
export const SNAP_STORAGE_KEY = 'cam-timeline-snap';
export const DEFAULT_SNAP: SnapChoice = 'quarter-beat';
const VALID: readonly SnapChoice[] = ['bar', 'half-bar', 'beat', 'half-beat', 'quarter-beat', 'off'];

/** Parses a stored value; anything unknown falls back to the default instead of throwing. */
export function parseSnapChoice(value: string | null | undefined): SnapChoice {
  return VALID.includes(value as SnapChoice) ? (value as SnapChoice) : DEFAULT_SNAP;
}

export function readSnapChoice(): SnapChoice {
  try { return parseSnapChoice(localStorage.getItem(SNAP_STORAGE_KEY)); } catch { return DEFAULT_SNAP; }
}

export function writeSnapChoice(choice: SnapChoice): void {
  try { localStorage.setItem(SNAP_STORAGE_KEY, choice); } catch { /* storage may be blocked; the in-memory choice still applies */ }
}
