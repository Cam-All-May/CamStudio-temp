import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SNAP, parseSnapChoice } from '@/lib/timeline/snapPref';
import { duplicateMidiClip, nudgeMidiClip, removeMidiClip, renameMidiClip } from '@/lib/midi/clipOps';
import { createMidiClip, createMidiNote, replaceMidiNote } from '@/lib/midi/model';

describe('beta.28 shell helpers', () => {
  it('parses stored snap values and falls back safely', () => {
    for (const v of ['bar', 'half-bar', 'beat', 'half-beat', 'quarter-beat', 'off']) assert.equal(parseSnapChoice(v), v);
    for (const v of [null, undefined, '', 'nonsense', '1/8']) assert.equal(parseSnapChoice(v as string | null), DEFAULT_SNAP);
  });
  it('renames a MIDI clip, trims, caps length and ignores blank names', () => {
    const clip = createMidiClip('t1', 'A', 16, 0);
    assert.equal(renameMidiClip(clip, '  Hook  ').name, 'Hook');
    assert.equal(renameMidiClip(clip, '   ').name, 'A');
    assert.equal(renameMidiClip(clip, 'x'.repeat(300)).name.length, 100);
  });
  it('nudges a MIDI clip but never below zero or by a non-finite amount', () => {
    const clip = createMidiClip('t1', 'A', 16, 1);
    assert.equal(nudgeMidiClip(clip, 0.5).start, 1.5);
    assert.equal(nudgeMidiClip(clip, -5).start, 0);
    assert.equal(nudgeMidiClip(clip, Number.NaN), clip);
  });
  it('duplicates a MIDI clip after the original with fresh ids and the same notes', () => {
    const base = replaceMidiNote(createMidiClip('t1', 'Keys', 8, 2), createMidiNote(60, 0, 1, 90));
    const copy = duplicateMidiClip(base, 0.5);
    assert.notEqual(copy.id, base.id);
    assert.notEqual(copy.notes[0].id, base.notes[0].id);
    assert.equal(copy.start, 2 + 8 * 0.5);
    assert.equal(copy.notes[0].pitch, 60);
    assert.equal(copy.notes[0].velocity, 90);
    assert.equal(base.notes.length, 1);
  });
  it('removes only the requested MIDI clip', () => {
    const a = createMidiClip('t1', 'A'), b = createMidiClip('t1', 'B');
    assert.deepEqual(removeMidiClip([a, b], a.id).map(c => c.name), ['B']);
    assert.equal(removeMidiClip([a], 'missing').length, 1);
  });
});

import { parseLoopRange } from '@/lib/timeline/loopRange';
describe('beta.29 loop range', () => {
  it('accepts a valid window and rounds to milliseconds', () => {
    assert.deepEqual(parseLoopRange('1.2344', ' 5 '), { ok: true, start: 1.234, end: 5 });
  });
  it('rejects non-numeric, negative, too-short, reversed and huge ranges', () => {
    for (const [a, b] of [['x', '4'], ['', '4'], ['-1', '4'], ['2', '2.1'], ['5', '2'], ['0', '99999999']] as const) assert.equal(parseLoopRange(a, b).ok, false, `${a}-${b}`);
  });
});

import { bpmFromTaps, registerTap } from '@/lib/timeline/tapTempo';
describe('beta.30 tap tempo', () => {
  it('needs two taps and computes bpm from the average interval', () => {
    assert.equal(bpmFromTaps([]), null);
    assert.equal(bpmFromTaps([1000]), null);
    assert.equal(bpmFromTaps([0, 500, 1000, 1500]), 120);
    assert.equal(bpmFromTaps([0, 600, 1200]), 100);
  });
  it('clamps extreme tempos to 30..300', () => {
    assert.equal(bpmFromTaps([0, 10]), 300);
    assert.equal(bpmFromTaps([0, 1999]), 30);
  });
  it('restarts after a long pause or a backwards clock and keeps only the latest six taps', () => {
    assert.deepEqual(registerTap([0, 500], 3000), [3000]);
    assert.deepEqual(registerTap([100, 600], 50), [50]);
    let taps: number[] = [];
    for (let i = 0; i < 10; i += 1) taps = registerTap(taps, i * 500);
    assert.equal(taps.length, 6);
    assert.equal(bpmFromTaps(taps), 120);
  });
});
