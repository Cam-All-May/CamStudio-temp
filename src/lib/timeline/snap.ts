export type SnapDivision = 'bar' | 'half-bar' | 'beat' | 'half-beat' | 'quarter-beat';

export function getSnapInterval(
  bpm: number,
  signature: string,
  division: SnapDivision,
): number {
  const safeBpm = Number.isFinite(bpm) && bpm > 0 ? bpm : 120;
  const [rawNumerator, rawDenominator] = signature.split('/').map(Number);
  const numerator = Number.isInteger(rawNumerator) && rawNumerator > 0 ? rawNumerator : 4;
  const denominator = [1, 2, 4, 8, 16, 32].includes(rawDenominator) ? rawDenominator : 4;
  const beatSeconds = 60 / safeBpm * 4 / denominator;
  const barSeconds = beatSeconds * numerator;

  switch (division) {
    case 'bar': return barSeconds;
    case 'half-bar': return barSeconds / 2;
    case 'beat': return beatSeconds;
    case 'half-beat': return beatSeconds / 2;
    case 'quarter-beat': return beatSeconds / 4;
    default: return beatSeconds / 4;
  }
}

export function snapPosition(position: number, interval: number): number {
  if (!Number.isFinite(position)) return 0;
  if (!Number.isFinite(interval) || interval <= 0) return Math.max(0, position);
  return Math.max(0, Math.round(position / interval) * interval);
}
