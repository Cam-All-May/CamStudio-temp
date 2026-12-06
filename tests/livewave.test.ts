import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  LevelHistory,
  MoodTracker,
  WAVE_STYLES,
  frameLevels,
  levelToHeight,
  loadWaveStyle,
  moodLine,
  MOOD_LINES,
  nextWaveStyle,
  saveWaveStyle,
} from '@/lib/audio/liveWave';

const memory = (seed: Record<string, string> = {}) => {
  const data = { ...seed };
  return {
    getItem: (k: string) => (k in data ? data[k] : null),
    setItem: (k: string, v: string) => {
      data[k] = v;
    },
    data,
  };
};

describe('live recording wave helpers', () => {
  it('measures peak and RMS and ignores non-finite samples', () => {
    const { peak, rms } = frameLevels([0.5, -0.5, 0.5, -0.5]);
    assert.equal(peak, 0.5);
    assert.ok(Math.abs(rms - 0.5) < 1e-9);
    const dirty = frameLevels([NaN, Infinity, 0.25, -0.25]);
    assert.equal(dirty.peak, 0.25);
    assert.ok(Math.abs(dirty.rms - 0.25) < 1e-9);
    assert.deepEqual(frameLevels([]), { peak: 0, rms: 0 });
  });

  it('maps RMS to a bounded 0..1 height on a -55..0 dBFS scale', () => {
    assert.equal(levelToHeight(0), 0);
    assert.equal(levelToHeight(NaN), 0);
    assert.equal(levelToHeight(1), 1);
    assert.equal(levelToHeight(5), 1);
    assert.ok(Math.abs(levelToHeight(10 ** (-27.5 / 20)) - 0.5) < 1e-9);
    assert.ok(levelToHeight(0.1) > levelToHeight(0.01));
  });

  it('keeps a ring history, newest first, and survives wrap-around', () => {
    const h = new LevelHistory(3);
    assert.equal(h.length, 0);
    assert.equal(h.fromNewest(0), 0);
    [1, 2, 3, 4, 5].forEach(v => h.push(v));
    assert.equal(h.length, 3);
    assert.deepEqual([h.fromNewest(0), h.fromNewest(1), h.fromNewest(2), h.fromNewest(3)], [5, 4, 3, 0]);
    h.push(NaN);
    assert.equal(h.fromNewest(0), 0);
    h.clear();
    assert.equal(h.length, 0);
    assert.throws(() => new LevelHistory(0), RangeError);
  });

  it('classifies mood with holds and a quiet timeout', () => {
    const m = new MoodTracker();
    assert.equal(m.update(0.2, 0), 'good');
    assert.equal(m.update(0.0, 1000), 'good');
    assert.equal(m.update(0.0, 2600), 'quiet');
    assert.equal(m.update(0.3, 2700), 'good');
    assert.equal(m.update(0.9, 3000), 'hot');
    assert.equal(m.update(0.2, 3300), 'hot', 'hot is held briefly to stop flicker');
    assert.equal(m.update(0.2, 3700), 'good');
    assert.equal(m.update(1.0, 4000), 'clip');
    assert.equal(m.update(0.2, 4700), 'clip', 'clip is held for 800 ms');
    assert.equal(m.update(0.2, 4900), 'good', 'hot hold (600 ms) has already expired by then');
    m.reset();
    assert.equal(m.update(0, 100000), 'good', 'a fresh take never starts as quiet');
  });

  it('never reports quiet in the first 2.5 seconds of silence', () => {
    const m = new MoodTracker();
    for (let t = 0; t <= 2500; t += 100) assert.equal(m.update(0, t), 'good');
    assert.equal(m.update(0, 2600), 'quiet');
  });

  it('always returns a line for every mood and any tick', () => {
    for (const mood of Object.keys(MOOD_LINES) as (keyof typeof MOOD_LINES)[]) {
      for (const tick of [0, 1, 7, -3, 2.9]) assert.ok(moodLine(mood, tick).length > 0);
    }
  });

  it('cycles wave styles and persists the choice defensively', () => {
    assert.deepEqual([...WAVE_STYLES], ['bars', 'ribbon', 'pulse']);
    assert.equal(nextWaveStyle('bars'), 'ribbon');
    assert.equal(nextWaveStyle('pulse'), 'bars');
    const store = memory();
    assert.equal(loadWaveStyle(store), 'bars');
    saveWaveStyle('pulse', store);
    assert.equal(loadWaveStyle(store), 'pulse');
    assert.equal(loadWaveStyle(memory({ 'cam-wave-style': 'garbage' })), 'bars');
    const blocked = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    };
    assert.equal(loadWaveStyle(blocked), 'bars');
    assert.doesNotThrow(() => saveWaveStyle('ribbon', blocked));
  });
});
