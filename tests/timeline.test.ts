import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getSnapInterval, snapPosition } from '@/lib/timeline/snap';

describe('timeline grid snapping', () => {
  it('calculates bar and beat intervals from tempo and time signature', () => {
    assert.equal(getSnapInterval(120, '4/4', 'bar'), 2);
    assert.equal(getSnapInterval(120, '4/4', 'half-bar'), 1);
    assert.equal(getSnapInterval(120, '4/4', 'beat'), 0.5);
    assert.equal(getSnapInterval(120, '4/4', 'half-beat'), 0.25);
    assert.equal(getSnapInterval(120, '4/4', 'quarter-beat'), 0.125);
  });

  it('respects non-4/4 meters', () => {
    assert.equal(getSnapInterval(120, '3/4', 'bar'), 1.5);
    assert.equal(getSnapInterval(120, '6/8', 'bar'), 1.5);
  });

  it('falls back safely for invalid tempo and meter', () => {
    assert.equal(getSnapInterval(Number.NaN, 'invalid', 'bar'), 2);
  });

  it('snaps positions to the nearest grid without returning negative time', () => {
    assert.equal(snapPosition(1.12, 0.5), 1);
    assert.equal(snapPosition(1.38, 0.5), 1.5);
    assert.equal(snapPosition(-0.2, 0.5), 0);
  });

  it('leaves positions unchanged when snapping is disabled', () => {
    assert.equal(snapPosition(1.234, 0), 1.234);
  });
});
