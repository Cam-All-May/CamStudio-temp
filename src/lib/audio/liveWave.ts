// Pure helpers for the live recording wave. No DOM, no Web Audio: everything here
// can be unit-tested under Node. The canvas renderer lives in
// src/components/features/LiveWave.tsx.

export const WAVE_STYLES = ['bars', 'ribbon', 'pulse'] as const;
export type WaveStyle = (typeof WAVE_STYLES)[number];

export const WAVE_STYLE_LABELS: Record<WaveStyle, string> = {
  bars: 'Bars',
  ribbon: 'Ribbon',
  pulse: 'Pulse',
};

export const WAVE_STYLE_KEY = 'cam-wave-style';

interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function isWaveStyle(value: unknown): value is WaveStyle {
  return typeof value === 'string' && (WAVE_STYLES as readonly string[]).includes(value);
}

/** Read the saved style; any missing, corrupt or blocked storage falls back to bars. */
export function loadWaveStyle(storage?: StorageLike): WaveStyle {
  try {
    const raw = (storage ?? globalThis.localStorage)?.getItem(WAVE_STYLE_KEY);
    return isWaveStyle(raw) ? raw : 'bars';
  } catch {
    return 'bars';
  }
}

export function saveWaveStyle(style: WaveStyle, storage?: StorageLike): void {
  try {
    (storage ?? globalThis.localStorage)?.setItem(WAVE_STYLE_KEY, style);
  } catch {
    /* private mode or blocked storage: the style simply is not remembered */
  }
}

export function nextWaveStyle(current: WaveStyle): WaveStyle {
  return WAVE_STYLES[(WAVE_STYLES.indexOf(current) + 1) % WAVE_STYLES.length];
}

/** Sample peak and RMS of one analyser frame. Non-finite samples are ignored. */
export function frameLevels(samples: ArrayLike<number>): { peak: number; rms: number } {
  let peak = 0;
  let sum = 0;
  let n = 0;
  for (let i = 0; i < samples.length; i++) {
    const x = samples[i];
    if (!Number.isFinite(x)) continue;
    const a = Math.abs(x);
    if (a > peak) peak = a;
    sum += x * x;
    n++;
  }
  return { peak, rms: n ? Math.sqrt(sum / n) : 0 };
}

/** Map a linear RMS level to a 0..1 drawing height on a -55..0 dBFS scale. */
export function levelToHeight(rms: number): number {
  if (!Number.isFinite(rms) || rms <= 0) return 0;
  const db = 20 * Math.log10(Math.max(rms, 1e-5));
  return Math.min(1, Math.max(0, (db + 55) / 55));
}

/** Fixed-capacity history of recent levels, oldest first. */
export class LevelHistory {
  private readonly buf: Float32Array;
  private count = 0;
  private head = 0;

  constructor(readonly capacity: number) {
    if (!Number.isInteger(capacity) || capacity < 1) throw new RangeError('capacity must be a positive integer');
    this.buf = new Float32Array(capacity);
  }

  get length(): number {
    return this.count;
  }

  push(value: number): void {
    this.buf[this.head] = Number.isFinite(value) ? value : 0;
    this.head = (this.head + 1) % this.capacity;
    if (this.count < this.capacity) this.count++;
  }

  /** i = 0 is the newest value. */
  fromNewest(i: number): number {
    if (i < 0 || i >= this.count) return 0;
    return this.buf[(this.head - 1 - i + this.capacity * 2) % this.capacity];
  }

  clear(): void {
    this.count = 0;
    this.head = 0;
    this.buf.fill(0);
  }
}

export type Mood = 'idle' | 'quiet' | 'good' | 'hot' | 'clip';

export const MOOD_LINES: Record<Mood, readonly string[]> = {
  idle: ['Tap record when the vibe is right.'],
  quiet: ['Come closer to the mic.', 'Mic is listening. Give it something.', 'Not hearing you yet. Louder.'],
  good: ['Sounding good. Keep going.', 'Nice level. Ride it out.', 'That is the take. Stay in it.'],
  hot: ['Hot! Back off the mic a touch.', 'Loud and proud. Watch the peaks.'],
  clip: ['Clipping! Step back or lower the input gain.'],
};

export function moodLine(mood: Mood, tick: number): string {
  const lines = MOOD_LINES[mood];
  return lines[Math.abs(Math.trunc(tick)) % lines.length];
}

const QUIET_PEAK = 10 ** (-48 / 20); // about 0.004
const QUIET_AFTER_MS = 2500;
const HOT_PEAK = 0.85;
const CLIP_PEAK = 0.99;
const HOT_HOLD_MS = 600;
const CLIP_HOLD_MS = 800;

/**
 * Turns a stream of per-frame peaks into a stable mood. Time is passed in so the
 * logic is deterministic under test. Holds stop the label flickering frame to frame.
 */
export class MoodTracker {
  private started = -1;
  private lastHeard = 0;
  private hotUntil = 0;
  private clipUntil = 0;

  update(peak: number, now: number): Mood {
    if (this.started < 0) {
      this.started = now;
      this.lastHeard = now;
    }
    const p = Number.isFinite(peak) ? peak : 0;
    if (p >= CLIP_PEAK) this.clipUntil = now + CLIP_HOLD_MS;
    if (p >= HOT_PEAK) this.hotUntil = now + HOT_HOLD_MS;
    if (p >= QUIET_PEAK) this.lastHeard = now;
    if (now < this.clipUntil) return 'clip';
    if (now < this.hotUntil) return 'hot';
    if (now - this.lastHeard > QUIET_AFTER_MS) return 'quiet';
    return 'good';
  }

  reset(): void {
    this.started = -1;
    this.lastHeard = 0;
    this.hotUntil = 0;
    this.clipUntil = 0;
  }
}
