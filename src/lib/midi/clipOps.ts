import type { MidiClip } from '@/types/project';
import { uid } from '@/lib/utils';

export function renameMidiClip(clip: MidiClip, name: string): MidiClip {
  const next = name.trim().slice(0, 100);
  return next ? { ...clip, name: next } : clip;
}

/** Moves a clip by a number of seconds. The start never goes below zero. */
export function nudgeMidiClip(clip: MidiClip, deltaSeconds: number): MidiClip {
  if (!Number.isFinite(deltaSeconds)) return clip;
  return { ...clip, start: Math.max(0, clip.start + deltaSeconds) };
}

/** Copies a clip (new clip id and new note ids) directly after the original. */
export function duplicateMidiClip(clip: MidiClip, beatSeconds: number): MidiClip {
  const safeBeat = Number.isFinite(beatSeconds) && beatSeconds > 0 ? beatSeconds : 0.5;
  return {
    ...clip,
    id: uid(),
    name: (clip.name + ' copy').slice(0, 100),
    start: clip.start + clip.durationBeats * safeBeat,
    notes: clip.notes.map(note => ({ ...note, id: uid() })),
  };
}

export function removeMidiClip(clips: MidiClip[], id: string): MidiClip[] {
  return clips.filter(clip => clip.id !== id);
}

/** Start time (seconds) of a clip dragged by dxPixels, snapped to the interval and never below zero. */
export function dragMidiClipStart(originalStart: number, dxPixels: number, pixelsPerSecond: number, snapInterval: number): number {
  if (!Number.isFinite(originalStart) || !Number.isFinite(dxPixels) || !Number.isFinite(pixelsPerSecond) || pixelsPerSecond <= 0) return Math.max(0, Number.isFinite(originalStart) ? originalStart : 0);
  const raw = Math.max(0, originalStart + dxPixels / pixelsPerSecond);
  return Number.isFinite(snapInterval) && snapInterval > 0 ? Math.max(0, Math.round(raw / snapInterval) * snapInterval) : raw;
}
