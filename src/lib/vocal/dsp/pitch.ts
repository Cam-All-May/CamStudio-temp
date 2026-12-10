/**
 * Pitch tracking (YIN), scale snapping ("auto-tune" target contour) and key estimation.
 */
import { butterLowpass, zeroPhase } from './filters';

export interface PitchTrack {
  /** Seconds between frames. */
  hop: number;
  /** Hz per frame, 0 = unvoiced. */
  f0: Float32Array;
}

export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;

export const SCALE_INTERVALS: Record<string, number[]> = {
  chromatic: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  locrian: [0, 1, 3, 5, 6, 8, 10],
  'harmonic minor': [0, 2, 3, 5, 7, 8, 11],
  'melodic minor': [0, 2, 3, 5, 7, 9, 11],
  pentatonic: [0, 2, 4, 7, 9],
  blues: [0, 3, 5, 6, 7, 10],
};

export const hzToMidi = (hz: number) => 69 + 12 * Math.log2(hz / 440);
export const midiToHz = (m: number) => 440 * 2 ** ((m - 69) / 12);
export const midiName = (m: number) => `${NOTE_NAMES[((Math.round(m) % 12) + 12) % 12]}${Math.floor(Math.round(m) / 12) - 1}`;

/** "A minor", "C# major" or "chromatic" -> allowed pitch classes. Throws on bad input. */
export function parseKey(key: string): number[] {
  const k = key.trim().toLowerCase();
  if (k === 'chromatic') return SCALE_INTERVALS.chromatic;
  const [rootRaw, mode] = key.trim().split(/\s+/);
  const root = NOTE_NAMES.indexOf(rootRaw.toUpperCase() as typeof NOTE_NAMES[number]);
  const intervals = SCALE_INTERVALS[(mode ?? '').toLowerCase()];
  if (root < 0 || !intervals || mode?.toLowerCase() === 'chromatic') throw new Error(`Unknown key "${key}"`);
  return intervals.map((i) => (root + i) % 12).sort((a, b) => a - b);
}

export interface PitchOptions { fmin?: number; fmax?: number; hopSec?: number }

/** YIN pitch tracker on a decimated copy of the signal. */
export function trackPitch(x: Float32Array, sr: number, opts: PitchOptions = {}): PitchTrack {
  const fmin = opts.fmin ?? 65, fmax = opts.fmax ?? 500, hop = opts.hopSec ?? 0.01;
  const D = Math.max(1, Math.floor(sr / 11025));
  const lp = D > 1 ? zeroPhase(x, butterLowpass(Math.min(1800, (0.45 * sr) / D), 4, sr)) : x;
  const nd = Math.floor(x.length / D);
  const xd = new Float32Array(nd);
  for (let i = 0; i < nd; i++) xd[i] = lp[i * D];
  const srd = sr / D;
  const tauMin = Math.max(2, Math.floor(srd / fmax));
  const tauMax = Math.ceil(srd / fmin);
  const W = Math.max(tauMax + 1, Math.round(0.032 * srd));
  const frames = Math.max(0, Math.floor(x.length / sr / hop));
  const f0 = new Float32Array(frames);
  const rmsArr = new Float32Array(frames);
  const d = new Float64Array(tauMax + 2);
  const cm = new Float64Array(tauMax + 2);
  const span = W + tauMax;

  for (let f = 0; f < frames; f++) {
    const center = Math.round(f * hop * srd);
    const s = center - (span >> 1);
    if (s < 0 || s + span >= nd) continue;
    let e = 0;
    for (let j = 0; j < W; j++) e += xd[s + j] * xd[s + j];
    rmsArr[f] = Math.sqrt(e / W);
    for (let tau = 1; tau <= tauMax; tau++) {
      let sum = 0;
      for (let j = 0; j < W; j++) { const diff = xd[s + j] - xd[s + j + tau]; sum += diff * diff; }
      d[tau] = sum;
    }
    cm[0] = 1;
    let run = 0;
    for (let tau = 1; tau <= tauMax; tau++) { run += d[tau]; cm[tau] = run > 0 ? (d[tau] * tau) / run : 1; }
    let tau = -1;
    for (let t = tauMin; t < tauMax; t++) {
      if (cm[t] < 0.15) { while (t + 1 < tauMax && cm[t + 1] < cm[t]) t++; tau = t; break; }
    }
    if (tau < 0) {
      let best = tauMin;
      for (let t = tauMin; t <= tauMax; t++) if (cm[t] < cm[best]) best = t;
      if (cm[best] < 0.3) tau = best;
    }
    if (tau < 0) continue;
    let tf = tau;
    if (tau > 1 && tau < tauMax) {
      const a = cm[tau - 1], b = cm[tau], c = cm[tau + 1];
      const den = a - 2 * b + c;
      if (Math.abs(den) > 1e-12) tf = tau + (0.5 * (a - c)) / den;
    }
    f0[f] = srd / tf;
  }

  // voicing gate relative to the loud part of the take
  const sorted = Array.from(rmsArr).filter((v) => v > 0).sort((a, b) => a - b);
  const loud = sorted[Math.floor(sorted.length * 0.95)] ?? 0;
  for (let f = 0; f < frames; f++) if (rmsArr[f] < loud * 0.018) f0[f] = 0;

  return { hop, f0: cleanTrack(f0) };
}

function median(values: number[]): number {
  const v = values.slice().sort((a, b) => a - b);
  return v[v.length >> 1];
}

/** Octave-error repair, then drop voiced runs shorter than 30 ms. */
function cleanTrack(f0: Float32Array): Float32Array {
  const n = f0.length;
  const out = Float32Array.from(f0);
  for (let i = 0; i < n; i++) {
    if (out[i] <= 0) continue;
    const near: number[] = [];
    for (let j = Math.max(0, i - 4); j <= Math.min(n - 1, i + 4); j++) if (f0[j] > 0) near.push(f0[j]);
    if (near.length < 4) continue;
    const m = median(near);
    const r = out[i] / m;
    if (r > 1.8 && r < 2.25) out[i] /= 2;
    else if (r > 0.44 && r < 0.56) out[i] *= 2;
  }
  let i = 0;
  while (i < n) {
    if (out[i] <= 0) { i++; continue; }
    let j = i;
    while (j < n && out[j] > 0) j++;
    if (j - i < 3) for (let k = i; k < j; k++) out[k] = 0;
    i = j;
  }
  return out;
}

export interface VoicedRun { start: number; end: number } // end exclusive, in frames

export function voicedRuns(f0: ArrayLike<number>, maxGap = 2): VoicedRun[] {
  const runs: VoicedRun[] = [];
  const n = f0.length;
  let i = 0;
  while (i < n) {
    if (!(f0[i] > 0)) { i++; continue; }
    let j = i + 1, gap = 0, last = i;
    while (j < n && gap <= maxGap) {
      if (f0[j] > 0) { last = j; gap = 0; } else gap++;
      j++;
    }
    runs.push({ start: i, end: last + 1 });
    i = last + 1;
  }
  return runs;
}

/** Fill unvoiced gaps inside a run by linear interpolation (in MIDI space). */
function fillRun(f0: ArrayLike<number>, run: VoicedRun): Float64Array {
  const len = run.end - run.start;
  const m = new Float64Array(len).fill(NaN);
  for (let i = 0; i < len; i++) { const v = f0[run.start + i]; if (v > 0) m[i] = hzToMidi(v); }
  for (let i = 0; i < len; i++) {
    if (!Number.isNaN(m[i])) continue;
    let a = i - 1, b = i + 1;
    while (a >= 0 && Number.isNaN(m[a])) a--;
    while (b < len && Number.isNaN(m[b])) b++;
    m[i] = a >= 0 && b < len ? m[a] + ((m[b] - m[a]) * (i - a)) / (b - a) : a >= 0 ? m[a] : m[b];
  }
  return m;
}

function medianFilter(m: Float64Array, size = 5): Float64Array {
  const out = new Float64Array(m.length);
  const h = size >> 1;
  for (let i = 0; i < m.length; i++) {
    const w: number[] = [];
    for (let j = Math.max(0, i - h); j <= Math.min(m.length - 1, i + h); j++) w.push(m[j]);
    out[i] = median(w);
  }
  return out;
}

export interface SnapOptions {
  scale: number[];
  /** Retune time constant in seconds: ~0.003 = hard, ~0.08 = natural. */
  retune: number;
  /** Semitones added to the input before snapping (transposition that stays in key). */
  semitones?: number;
  /** 0..1: how much of the correction is applied (1 = fully on the note). */
  strength?: number;
}

/**
 * Build the target pitch contour (Hz per frame, 0 = unvoiced). Within each voiced run the sung pitch is
 * median-filtered, snapped to the nearest scale note with hysteresis, and the correction is smoothed
 * with a one-pole filter whose time constant is the retune time.
 */
export function snapContour(track: PitchTrack, o: SnapOptions): Float32Array {
  const target = new Float32Array(track.f0.length);
  const allowed: number[] = [];
  for (let n = 0; n < 128; n++) if (o.scale.includes(n % 12)) allowed.push(n);
  const a = Math.exp(-track.hop / Math.max(o.retune, 1e-4));
  const shift = o.semitones ?? 0;
  const strength = Math.min(1, Math.max(0, o.strength ?? 1));
  for (const run of voicedRuns(track.f0)) {
    const raw = fillRun(track.f0, run);
    for (let i = 0; i < raw.length; i++) raw[i] += shift;
    const sm = medianFilter(raw, 5);
    let cur = -1;
    let prev = 0;
    for (let i = 0; i < raw.length; i++) {
      let nearest = allowed[0], best = Infinity;
      for (const n of allowed) { const dist = Math.abs(n - sm[i]); if (dist < best) { best = dist; nearest = n; } }
      if (cur < 0 || Math.abs(sm[i] - cur) > 0.65) cur = nearest;
      const corr = (cur - raw[i]) * strength;
      prev = i === 0 ? corr : a * prev + (1 - a) * corr;
      target[run.start + i] = midiToHz(raw[i] + prev);
    }
  }
  return target;
}

/** Transposition without snapping (used when auto-tune is off). */
export function shiftContour(track: PitchTrack, semitones: number): Float32Array {
  const out = new Float32Array(track.f0.length);
  const ratio = 2 ** (semitones / 12);
  for (let i = 0; i < out.length; i++) out[i] = track.f0[i] > 0 ? track.f0[i] * ratio : 0;
  return out;
}

/** Harmony contour: every frame moves `steps` scale degrees away from the (already tuned) target. */
export function harmonyContour(target: Float32Array, scale: number[], steps: number, detuneCents = 0): Float32Array {
  const allowed: number[] = [];
  for (let n = 0; n < 128; n++) if (scale.includes(n % 12)) allowed.push(n);
  const out = new Float32Array(target.length);
  for (let i = 0; i < target.length; i++) {
    if (!(target[i] > 0)) continue;
    const m = hzToMidi(target[i]);
    let idx = 0, best = Infinity;
    for (let j = 0; j < allowed.length; j++) { const dist = Math.abs(allowed[j] - m); if (dist < best) { best = dist; idx = j; } }
    const to = Math.min(allowed.length - 1, Math.max(0, idx + steps));
    out[i] = midiToHz(m + (allowed[to] - allowed[idx]) + detuneCents / 100);
  }
  return out;
}

export interface KeyEstimate { key: string; correlation: number; margin: number; confident: boolean }

const KS_MAJOR = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
const KS_MINOR = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];

function pearson(a: number[], b: number[]): number {
  const n = a.length;
  const ma = a.reduce((s, v) => s + v, 0) / n, mb = b.reduce((s, v) => s + v, 0) / n;
  let num = 0, da = 0, db = 0;
  for (let i = 0; i < n; i++) { num += (a[i] - ma) * (b[i] - mb); da += (a[i] - ma) ** 2; db += (b[i] - mb) ** 2; }
  return da > 0 && db > 0 ? num / Math.sqrt(da * db) : 0;
}

/** Krumhansl-Schmuckler key estimate from the voiced pitch-class histogram. `confident` is deliberately strict. */
export function estimateKey(track: PitchTrack): KeyEstimate | null {
  const hist = new Array(12).fill(0);
  let total = 0;
  for (const f of track.f0) {
    if (!(f > 0)) continue;
    hist[((Math.round(hzToMidi(f)) % 12) + 12) % 12]++;
    total++;
  }
  if (total < 100) return null;
  const scores: { key: string; r: number }[] = [];
  for (let root = 0; root < 12; root++) {
    for (const [mode, prof] of [['major', KS_MAJOR], ['minor', KS_MINOR]] as const) {
      const rotated = prof.map((_, i) => prof[(i - root + 12) % 12]);
      scores.push({ key: `${NOTE_NAMES[root]} ${mode}`, r: pearson(hist, rotated) });
    }
  }
  scores.sort((a, b) => b.r - a.r);
  const margin = scores[0].r - scores[1].r;
  return { key: scores[0].key, correlation: scores[0].r, margin, confident: scores[0].r > 0.75 && margin > 0.08 };
}
