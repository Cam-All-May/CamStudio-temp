/**
 * Snap to Scale engine: YIN pitch tracking -> nearest scale note (with hysteresis) -> PSOLA retune.
 * Pure function on mono Float32Array, so it works in a worker, on the main thread and in tests.
 *
 * Long takes are processed in chunks cut at the quietest nearby frame, so peak memory stays bounded
 * and the joins fall in silence (unvoiced audio passes through untouched, so there is nothing to blend).
 */
import { SCALE_INTERVALS, snapContour, trackPitch } from './pitch';
import { resynthesize } from './psola';

export type SnapScaleName = keyof typeof SCALE_INTERVALS;

export interface SnapEngineOptions {
  /** Pitch class of the key, 0 = C ... 11 = B. */
  root: number;
  scale: SnapScaleName;
  /** 0..1: how much of the correction is applied. */
  strength: number;
  /** Retune time in milliseconds. Defaults to 20 (tight, still sounds sung). */
  retuneMs?: number;
  /** Chunk length for long takes. Defaults to 60 s. */
  chunkSeconds?: number;
}

function snapChunk(x: Float32Array, sr: number, scale: number[], strength: number, retuneMs: number): Float32Array {
  const track = trackPitch(x, sr);
  if (!track.f0.some((f) => f > 0)) return x;
  const target = snapContour(track, { scale, retune: Math.max(0.001, retuneMs / 1000), strength });
  return resynthesize(x, sr, track, target, { formant: 1, voicedOnly: false });
}

/** Index of the quietest 20 ms frame centre inside [from, to). */
function quietestPoint(cum: Float64Array, from: number, to: number, frame: number): number {
  let best = from, bestE = Infinity;
  const step = Math.max(1, Math.round(frame / 2));
  for (let i = from; i + frame <= to; i += step) {
    const e = cum[i + frame] - cum[i];
    if (e < bestE) { bestE = e; best = i + (frame >> 1); }
  }
  return best;
}

export function snapSamples(x: Float32Array, sr: number, o: SnapEngineOptions): Float32Array {
  const strength = Math.min(1, Math.max(0, o.strength));
  if (strength <= 0 || x.length === 0) return x;
  const scale = SCALE_INTERVALS[o.scale].map((i) => (((o.root + i) % 12) + 12) % 12).sort((a, b) => a - b);
  const retuneMs = o.retuneMs ?? 20;
  const chunk = Math.round((o.chunkSeconds ?? 60) * sr);
  if (x.length <= chunk * 1.5) return snapChunk(x, sr, scale, strength, retuneMs);

  const cum = new Float64Array(x.length + 1);
  for (let i = 0; i < x.length; i++) cum[i + 1] = cum[i] + x[i] * x[i];
  const frame = Math.max(1, Math.round(0.02 * sr));
  const cuts: number[] = [0];
  while (x.length - cuts[cuts.length - 1] > chunk * 1.5) {
    const last = cuts[cuts.length - 1];
    const target = last + chunk;
    cuts.push(quietestPoint(cum, target - Math.round(chunk * 0.25), target + Math.round(chunk * 0.25), frame));
  }
  cuts.push(x.length);

  const out = new Float32Array(x.length);
  const pad = Math.round(0.4 * sr);
  for (let k = 0; k + 1 < cuts.length; k++) {
    const a = cuts[k], b = cuts[k + 1];
    const start = Math.max(0, a - pad), end = Math.min(x.length, b + pad);
    const y = snapChunk(x.slice(start, end), sr, scale, strength, retuneMs);
    out.set(y.subarray(a - start, a - start + (b - a)), a);
  }
  return out;
}


/** Tune linked channels from one shared mono pitch analysis, preserving stereo image and timing. */
export function snapChannels(channels: Float32Array[], sr: number, options: SnapEngineOptions): Float32Array[] {
  if (!channels.length) throw new Error('At least one audio channel is required.');
  const length = channels[0].length;
  if (channels.some((channel) => channel.length !== length)) throw new Error('Audio channels must have matching lengths.');
  if (!Number.isFinite(sr) || sr < 8000 || sr > 192000) throw new Error('Unsupported sample rate.');
  if (!Number.isFinite(options.root) || options.root < 0 || options.root > 11) throw new Error('Key root must be between C and B.');
  if (!SCALE_INTERVALS[options.scale]) throw new Error('Unsupported musical scale.');
  if (!Number.isFinite(options.strength)) throw new Error('Correction strength must be finite.');
  if (!length || options.strength <= 0) return channels;
  const strength = Math.min(1, Math.max(0, options.strength));
  const scale = SCALE_INTERVALS[options.scale].map((interval) => (options.root + interval) % 12);
  const retune = Math.max(0.001, (options.retuneMs ?? 20) / 1000);
  const chunkSamples = Math.round(Math.min(120, Math.max(10, options.chunkSeconds ?? 60)) * sr);
  const processChunk = (a: number, b: number): Float32Array[] => {
    const source = channels.map((channel) => channel.slice(a, b));
    const mono = new Float32Array(b - a);
    for (const channel of source) for (let i = 0; i < mono.length; i++) mono[i] += channel[i] / source.length;
    const track = trackPitch(mono, sr);
    if (!track.f0.some((f) => f > 0)) return source;
    const target = snapContour(track, { scale, retune, strength });
    return source.map((channel) => resynthesize(channel, sr, track, target, { formant: 1, voicedOnly: false }));
  };
  if (length <= chunkSamples * 1.5) return processChunk(0, length);
  // Bound pitch-tracker memory and keep joins in the quietest nearby 20 ms region.
  const monoEnergy = new Float64Array(length + 1);
  for (let i = 0; i < length; i++) {
    let sample = 0;
    for (const channel of channels) sample += channel[i] / channels.length;
    monoEnergy[i + 1] = monoEnergy[i] + sample * sample;
  }
  const frame = Math.max(1, Math.round(0.02 * sr));
  const cuts = [0];
  while (length - cuts[cuts.length - 1] > chunkSamples * 1.5) {
    const targetCut = cuts[cuts.length - 1] + chunkSamples;
    cuts.push(quietestPoint(monoEnergy, targetCut - Math.round(chunkSamples * 0.25), targetCut + Math.round(chunkSamples * 0.25), frame));
  }
  cuts.push(length);
  const output = channels.map(() => new Float32Array(length));
  const pad = Math.round(0.4 * sr);
  for (let k = 0; k + 1 < cuts.length; k++) {
    const a = cuts[k], b = cuts[k + 1], from = Math.max(0, a - pad), to = Math.min(length, b + pad);
    const rendered = processChunk(from, to);
    for (let channel = 0; channel < output.length; channel++) output[channel].set(rendered[channel].subarray(a - from, a - from + b - a), a);
  }
  return output;
}
