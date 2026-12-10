/** Biquad filters (RBJ cookbook) used by the Vocal Repair cleanup chain. */

export interface Biquad { b0: number; b1: number; b2: number; a1: number; a2: number }

function norm(b0: number, b1: number, b2: number, a0: number, a1: number, a2: number): Biquad {
  return { b0: b0 / a0, b1: b1 / a0, b2: b2 / a0, a1: a1 / a0, a2: a2 / a0 };
}

export function highpass(fc: number, q: number, sr: number): Biquad {
  const w0 = (2 * Math.PI * fc) / sr, c = Math.cos(w0), al = Math.sin(w0) / (2 * q);
  return norm((1 + c) / 2, -(1 + c), (1 + c) / 2, 1 + al, -2 * c, 1 - al);
}

export function lowpass(fc: number, q: number, sr: number): Biquad {
  const w0 = (2 * Math.PI * fc) / sr, c = Math.cos(w0), al = Math.sin(w0) / (2 * q);
  return norm((1 - c) / 2, 1 - c, (1 - c) / 2, 1 + al, -2 * c, 1 - al);
}

export function peaking(fc: number, gainDb: number, q: number, sr: number): Biquad {
  const A = 10 ** (gainDb / 40), w0 = (2 * Math.PI * fc) / sr, c = Math.cos(w0), al = Math.sin(w0) / (2 * q);
  return norm(1 + al * A, -2 * c, 1 - al * A, 1 + al / A, -2 * c, 1 - al / A);
}

export function highShelf(fc: number, gainDb: number, sr: number): Biquad {
  const A = 10 ** (gainDb / 40), w0 = (2 * Math.PI * fc) / sr, c = Math.cos(w0);
  const al = (Math.sin(w0) / 2) * Math.SQRT2;
  const sq = 2 * Math.sqrt(A) * al;
  return norm(
    A * ((A + 1) + (A - 1) * c + sq),
    -2 * A * ((A - 1) + (A + 1) * c),
    A * ((A + 1) + (A - 1) * c - sq),
    (A + 1) - (A - 1) * c + sq,
    2 * ((A - 1) - (A + 1) * c),
    (A + 1) - (A - 1) * c - sq,
  );
}

/** Butterworth sections: 2nd order = one section, 4th order = two sections. */
const BUTTER_Q: Record<number, number[]> = { 2: [Math.SQRT1_2], 4: [0.5411961, 1.3065630] };

export function butterHighpass(fc: number, order: 2 | 4, sr: number): Biquad[] {
  return BUTTER_Q[order].map((q) => highpass(fc, q, sr));
}

export function butterLowpass(fc: number, order: 2 | 4, sr: number): Biquad[] {
  return BUTTER_Q[order].map((q) => lowpass(fc, q, sr));
}

/** Direct-form I, single pass. Returns a new array. */
export function runBiquad(x: ArrayLike<number>, c: Biquad): Float32Array {
  const n = x.length;
  const y = new Float32Array(n);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < n; i++) {
    const xi = x[i];
    const yi = c.b0 * xi + c.b1 * x1 + c.b2 * x2 - c.a1 * y1 - c.a2 * y2;
    x2 = x1; x1 = xi; y2 = y1; y1 = yi;
    y[i] = yi;
  }
  return y;
}

export function runChain(x: ArrayLike<number>, sections: Biquad[]): Float32Array {
  let y: ArrayLike<number> = x;
  for (const s of sections) y = runBiquad(y, s);
  return y instanceof Float32Array ? y : Float32Array.from(y);
}

function reversed(x: Float32Array): Float32Array {
  const n = x.length, r = new Float32Array(n);
  for (let i = 0; i < n; i++) r[i] = x[n - 1 - i];
  return r;
}

/** Zero-phase filtering (forward then backward). Doubles the order, removes phase shift. */
export function zeroPhase(x: ArrayLike<number>, sections: Biquad[]): Float32Array {
  const fwd = runChain(x, sections);
  return reversed(runChain(reversed(fwd), sections));
}
