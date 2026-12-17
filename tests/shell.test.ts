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

import { midiClipFromParsed, parseMidiFile, writeMidiFile } from '@/lib/midi/smf';
describe('beta.32 standard MIDI file round trip', () => {
  const build = () => {
    let clip = createMidiClip('t1', 'Keys 1', 8, 0);
    clip = replaceMidiNote(clip, createMidiNote(60, 0, 1, 100));
    clip = replaceMidiNote(clip, createMidiNote(64, 1.5, 0.5, 80, 2));
    clip = replaceMidiNote(clip, createMidiNote(67, 4, 2, 127));
    return clip;
  };
  it('writes a valid format 0 header and parses it back with tempo, signature, name and notes', () => {
    const bytes = writeMidiFile(build(), 96, '4/4');
    assert.equal(String.fromCharCode(...bytes.slice(0, 4)), 'MThd');
    const parsed = parseMidiFile(bytes);
    assert.equal(Math.round(parsed.bpm ?? 0), 96);
    assert.equal(parsed.signature, '4/4');
    assert.equal(parsed.name, 'Keys 1');
    assert.equal(parsed.notes.length, 3);
    const { clip, dropped } = midiClipFromParsed(parsed, 't2', '4/4', 3, 'x');
    assert.equal(dropped, 0);
    assert.equal(clip.trackId, 't2');
    assert.equal(clip.start, 3);
    const sorted = [...clip.notes].sort((a, b) => a.startBeat - b.startBeat);
    assert.deepEqual(sorted.map(n => [n.pitch, n.startBeat, n.durationBeats, n.velocity, n.channel]), [[60, 0, 1, 100, 0], [64, 1.5, 0.5, 80, 2], [67, 4, 2, 127, 0]]);
  });
  it('keeps beat positions in 6/8 where a beat is an eighth note', () => {
    const parsed = parseMidiFile(writeMidiFile(build(), 120, '6/8'));
    assert.equal(parsed.signature, '6/8');
    const { clip } = midiClipFromParsed(parsed, 't', '6/8', 0, 'x');
    assert.equal([...clip.notes].sort((a, b) => a.startBeat - b.startBeat)[2].startBeat, 4);
  });
  it('rejects garbage, truncated, SMPTE and oversized input with readable errors', () => {
    assert.throws(() => parseMidiFile(new Uint8Array([1, 2, 3, 4])), /Not a Standard MIDI File|truncated/);
    const good = writeMidiFile(build(), 120, '4/4');
    assert.throws(() => parseMidiFile(good.slice(0, good.length - 6)), /truncated|damaged/);
    const smpte = Uint8Array.from(good); smpte[12] = 0xe7;
    assert.throws(() => parseMidiFile(smpte), /SMPTE/);
    assert.throws(() => parseMidiFile(new Uint8Array(1_000_001)), /1 MB/);
    assert.throws(() => writeMidiFile(build(), 0, '4/4'), /Tempo/);
  });
  it('handles running status and note-on velocity zero as note-off', () => {
    const body = [0, 0xff, 0x2f, 0];
    const track = [0, 0x90, 60, 100, 120, 60, 0, 0, 0xff, 0x2f, 0];
    const bytes = Uint8Array.from([0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, 1, 0xe0, 0x4d, 0x54, 0x72, 0x6b, 0, 0, 0, track.length, ...track]);
    void body;
    const parsed = parseMidiFile(bytes);
    assert.equal(parsed.notes.length, 1);
    assert.equal(parsed.notes[0].durationTicks, 120);
  });
});

import { dragMidiClipStart } from '@/lib/midi/clipOps';
describe('beta.32 MIDI clip drag', () => {
  it('snaps, clamps at zero and tolerates bad input', () => {
    assert.equal(dragMidiClipStart(2, 100, 50, 0.5), 4);
    assert.equal(dragMidiClipStart(2, 26, 50, 0.5), 2.5);
    assert.equal(dragMidiClipStart(1, -500, 50, 0.5), 0);
    assert.equal(dragMidiClipStart(1, 25, 50, 0), 1.5);
    assert.equal(dragMidiClipStart(3, Number.NaN, 50, 0.5), 3);
    assert.equal(dragMidiClipStart(3, 10, 0, 0.5), 3);
  });
});
