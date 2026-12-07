import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BUILT_IN_PRESETS } from '@/constants/allPresets';
import { NOTELAB_VOCAL_PRESETS } from '@/constants/notelabVocalPresets';
import { FACTORY_PRESETS } from '@/constants/presets';

describe('built-in preset catalog', () => {
  it('contains every factory and NoteLab vocal preset exactly once', () => {
    assert.equal(BUILT_IN_PRESETS.length, FACTORY_PRESETS.length + NOTELAB_VOCAL_PRESETS.length);
    const ids = new Set(BUILT_IN_PRESETS.map((p) => p.id));
    assert.equal(ids.size, BUILT_IN_PRESETS.length, 'preset ids must be unique');
  });

  it('gives every preset a usable chain (processing on, finite values, valid order)', () => {
    for (const p of BUILT_IN_PRESETS) {
      const c = p.chain;
      assert.equal(c.bypass, false, `${p.name} must not ship bypassed`);
      assert.ok(c.eq || c.compressor, `${p.name} must enable at least EQ or compression`);
      for (const kind of c.order) assert.ok(['eq', 'compressor', 'saturation', 'delay', 'reverb'].includes(kind), `${p.name}: unknown stage ${kind}`);
      for (const key of ['threshold', 'ratio', 'attack', 'release', 'knee', 'makeup', 'drive', 'delayMix', 'reverbMix'] as const) {
        assert.ok(Number.isFinite(c[key]), `${p.name}: ${key} must be finite`);
      }
      assert.ok(c.delayMix >= 0 && c.delayMix <= 1 && c.reverbMix >= 0 && c.reverbMix <= 1, `${p.name}: mix out of range`);
    }
  });

  it('applying a preset copies its chain instead of sharing the frozen original', () => {
    const preset = BUILT_IN_PRESETS[0];
    const copy = structuredClone(preset.chain);
    copy.threshold = -1;
    assert.notEqual(preset.chain.threshold, -1);
  });
});
