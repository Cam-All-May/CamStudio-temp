import { FACTORY_PRESETS } from '@/constants/presets';
import { NOTELAB_VOCAL_PRESETS } from '@/constants/notelabVocalPresets';
import type { Preset } from '@/types/project';

/** Every built-in preset: the six-band factory chains plus the NoteLab vocal styles. Used by Record, Vocals and Effects. */
export const BUILT_IN_PRESETS: Preset[] = [...NOTELAB_VOCAL_PRESETS, ...FACTORY_PRESETS];

export function readUserPresets(): Preset[] {
  try {
    const parsed = JSON.parse(localStorage.getItem('cam-user-presets') || '[]');
    return Array.isArray(parsed) ? (parsed as Preset[]) : [];
  } catch {
    return [];
  }
}
