/**
 * Pitch-synchronous overlap-add (TD-PSOLA) resynthesis with an independent formant ratio.
 *
 * For every synthesis pulse (spaced at the target period) one grain is cut from the nearest analysis pitch mark,
 * resampled by the formant ratio (>1 moves the spectral envelope up, <1 down) and overlap-added.
 * Pitch comes from the pulse spacing, formants from the grain resampling, so the two are independent.
 * Unvoiced stretches (breaths, "s", "t") pass through untouched unless `voicedOnly` is set.
 */
import { butterLowpass, zeroPhase } from './filters';
import { PitchTrack, voicedRuns } from './pitch';

export interface ResynthOptions {
  /** Spectral-envelope (formant) ratio. 1 = unchanged. */
  formant: number;
  /** true: output only the voiced, resynthesised parts (used for harmony layers). */
  voicedOnly: boolean;
}

function cubic(x: Float32Array, pos: number): number {
  const i = Math.floor(pos), t = pos - i, n = x.length;
  const g = (k: number) => (k < 0 || k >= n ? 0 : x[k]);
  const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
  return p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0)));
}

function valueAt(arr: Float32Array, hop: number, sr: number, sample: number): number {
  const p = sample / (sr * hop);
  const i = Math.floor(p), f = p - i;
  const v0 = arr[Math.min(Math.max(i, 0), arr.length - 1)];
  const v1 = arr[Math.min(Math.max(i + 1, 0), arr.length - 1)];
  if (v0 > 0 && v1 > 0) return v0 + (v1 - v0) * f;
  return v0 > 0 ? v0 : v1 > 0 ? v1 : 0;
}

/** Pitch marks (sample indices) for one voiced run. */
function findMarks(y: Float32Array, track: PitchTrack, sr: number, a: number, b: number): number[] {
  let lastF = 0;
  const periodAt = (s: number) => {
    const f = valueAt(track.f0, track.hop, sr, s);
    if (f > 0) lastF = f;
    return lastF > 0 ? sr / lastF : sr / 150;
  };
  let maxPos = -Infinity, minNeg = Infinity;
  for (let i = a; i < b; i++) { if (y[i] > maxPos) maxPos = y[i]; if (y[i] < minNeg) minNeg = y[i]; }
  const pol = maxPos >= -minNeg ? 1 : -1;
  const peak = (lo: number, hi: number) => {
    let best = Math.max(0, Math.floor(lo)), bv = -Infinity;
    for (let i = best; i <= Math.min(y.length - 1, Math.ceil(hi)); i++) {
      const v = pol * y[i];
      if (v > bv) { bv = v; best = i; }
    }
    return best;
  };
  const marks: number[] = [];
  marks.push(peak(a, a + periodAt(a)));
  for (;;) {
    const prev = marks[marks.length - 1];
    const P = periodAt(prev);
    const t = prev + P;
    if (t > b) break;
    const next = peak(Math.max(prev + 0.5 * P, t - 0.3 * P), t + 0.3 * P);
    if (next <= prev) break;
    marks.push(next);
  }
  return marks;
}

export function resynthesize(
  x: Float32Array,
  sr: number,
  track: PitchTrack,
  target: Float32Array,
  o: ResynthOptions,
): Float32Array {
  const n = x.length;
  const out = o.voicedOnly ? new Float32Array(n) : Float32Array.from(x);
  const y = zeroPhase(x, butterLowpass(900, 4, sr));
  const fade = Math.max(1, Math.round(0.008 * sr));
  const s = Math.min(Math.max(o.formant, 0.5), 2);

  for (const run of voicedRuns(track.f0, 2)) {
    const a = Math.max(0, Math.floor(run.start * track.hop * sr));
    const b = Math.min(n - 1, Math.floor(run.end * track.hop * sr));
    if (b - a < sr * 0.03) continue;
    const marks = findMarks(y, track, sr, a, b);
    if (marks.length < 3) continue;
    const first = marks[0], last = marks[marks.length - 1];
    const lo = Math.max(0, first - Math.round(sr / 60));
    const hi = Math.min(n, last + Math.round(sr / 60));
    const acc = new Float32Array(hi - lo);
    const wsum = new Float32Array(hi - lo);

    let ts = first, mi = 0, lastF = 0;
    while (ts <= last) {
      const fT = valueAt(target, track.hop, sr, ts);
      const fA = valueAt(track.f0, track.hop, sr, ts);
      const f = fT > 0 ? fT : fA > 0 ? fA : lastF > 0 ? lastF : 150;
      lastF = f;
      const Ps = sr / f;
      while (mi + 1 < marks.length && Math.abs(marks[mi + 1] - ts) <= Math.abs(marks[mi] - ts)) mi++;
      const m = marks[mi];
      const p0 = marks[Math.max(0, mi - 1)], p1 = marks[Math.min(marks.length - 1, mi + 1)];
      const Pa = p1 > p0 ? (p1 - p0) / (Math.min(marks.length - 1, mi + 1) - Math.max(0, mi - 1)) : Ps;
      const H = Math.max(2, Math.round(Math.max(Ps, Pa / s)));
      const start = Math.round(ts) - H;
      for (let j = 0; j < 2 * H; j++) {
        const idx = start + j - lo;
        if (idx < 0 || idx >= acc.length) continue;
        const w = 0.5 - 0.5 * Math.cos((Math.PI * j) / H);
        acc[idx] += cubic(x, m + (j - H) * s) * w;
        wsum[idx] += w;
      }
      ts += Ps;
    }

    for (let i = first; i <= last && i < n; i++) {
      const k = i - lo;
      if (k < 0 || k >= acc.length) continue;
      const ws = wsum[k];
      const wet = ws > 1e-6 ? acc[k] / ws : 0;
      const edge = Math.min(1, (i - first) / fade, (last - i) / fade);
      const wgt = Math.max(0, edge) * Math.min(1, ws / 0.5);
      out[i] = o.voicedOnly ? wet * wgt : x[i] * (1 - wgt) + wet * wgt;
    }
  }
  return out;
}
