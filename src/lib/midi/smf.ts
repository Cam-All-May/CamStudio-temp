import type { MidiClip } from '@/types/project';
import { createMidiClip, createMidiNote } from '@/lib/midi/model';

/** Standard MIDI File reader/writer for one clip. Pure and dependency-free. */
export const SMF_PPQ = 480;
export const SMF_MAX_BYTES = 1_000_000;
export const SMF_MAX_NOTES = 5000;

function denominatorOf(signature: string): number {
  const d = Number(signature.split('/')[1]);
  return Number.isFinite(d) && d > 0 ? d : 4;
}
function vlq(value: number): number[] {
  let v = Math.max(0, Math.floor(value));
  const out = [v & 0x7f];
  while ((v >>= 7) > 0) out.unshift((v & 0x7f) | 0x80);
  return out;
}
const u32 = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
const u16 = (n: number) => [(n >>> 8) & 255, n & 255];
const ascii = (s: string) => Array.from(s, c => c.charCodeAt(0) & 0x7f);

/** Writes a format 0 file with tempo, time signature, clip name and the clip's notes. Beats are 1/denominator notes, as everywhere in CamStudio. */
export function writeMidiFile(clip: MidiClip, bpm: number, signature: string): Uint8Array {
  if (!Number.isFinite(bpm) || bpm <= 0) throw new Error('Tempo must be positive to export MIDI.');
  const den = denominatorOf(signature);
  const num = Math.min(255, Math.max(1, Math.floor(Number(signature.split('/')[0])) || 4));
  const ticksPerBeat = (SMF_PPQ * 4) / den;
  const quarterBpm = (bpm * 4) / den;
  const tempo = Math.max(1, Math.min(0xffffff, Math.round(60_000_000 / quarterBpm)));
  const events: { tick: number; order: number; bytes: number[] }[] = [];
  for (const n of clip.notes) {
    const on = Math.round(n.startBeat * ticksPerBeat);
    const off = Math.max(on + 1, Math.round((n.startBeat + n.durationBeats) * ticksPerBeat));
    const ch = n.channel & 15;
    events.push({ tick: on, order: 1, bytes: [0x90 | ch, n.pitch & 127, n.velocity & 127] });
    events.push({ tick: off, order: 0, bytes: [0x80 | ch, n.pitch & 127, 0] });
  }
  events.sort((a, b) => a.tick - b.tick || a.order - b.order);
  const name = ascii(clip.name.slice(0, 100));
  const body: number[] = [
    0, 0xff, 0x51, 3, (tempo >>> 16) & 255, (tempo >>> 8) & 255, tempo & 255,
    0, 0xff, 0x58, 4, num, Math.round(Math.log2(den)), 24, 8,
    0, 0xff, 0x03, ...vlq(name.length), ...name,
  ];
  let last = 0;
  for (const e of events) { body.push(...vlq(e.tick - last), ...e.bytes); last = e.tick; }
  const endTick = Math.max(last, Math.round(clip.durationBeats * ticksPerBeat));
  body.push(...vlq(endTick - last), 0xff, 0x2f, 0);
  return Uint8Array.from([...ascii('MThd'), ...u32(6), ...u16(0), ...u16(1), ...u16(SMF_PPQ), ...ascii('MTrk'), ...u32(body.length), ...body]);
}

export interface ParsedMidi { name: string; bpm: number | null; signature: string | null; notes: { pitch: number; startTick: number; durationTicks: number; velocity: number; channel: number }[]; ticksPerQuarter: number; endTick: number }

/** Reads format 0 or 1 files with PPQ timing. Throws a readable Error for anything it cannot trust. */
export function parseMidiFile(data: Uint8Array): ParsedMidi {
  if (data.length > SMF_MAX_BYTES) throw new Error('MIDI file is larger than 1 MB.');
  let p = 0;
  const need = (n: number) => { if (p + n > data.length) throw new Error('MIDI file is truncated or damaged.'); };
  const read8 = () => { need(1); return data[p++]; };
  const read16 = () => (read8() << 8) | read8();
  const read32 = () => ((read8() * 2 ** 24) + (read8() << 16) + (read8() << 8) + read8());
  const tag = () => { need(4); const s = String.fromCharCode(data[p], data[p + 1], data[p + 2], data[p + 3]); p += 4; return s; };
  if (tag() !== 'MThd') throw new Error('Not a Standard MIDI File.');
  const headLen = read32(); const format = read16(); const trackCount = read16(); const division = read16();
  if (headLen < 6) throw new Error('MIDI header is damaged.');
  p += headLen - 6;
  if (format > 1) throw new Error('Only MIDI format 0 and 1 files are supported.');
  if (division & 0x8000 || division === 0) throw new Error('SMPTE-timed MIDI files are not supported.');
  const result: ParsedMidi = { name: '', bpm: null, signature: null, notes: [], ticksPerQuarter: division, endTick: 0 };
  for (let t = 0; t < trackCount; t += 1) {
    if (tag() !== 'MTrk') throw new Error('MIDI track header is damaged.');
    const len = read32(); need(len);
    const end = p + len; let tick = 0; let running = 0;
    const open = new Map<number, { startTick: number; velocity: number }>();
    while (p < end) {
      let delta = 0; for (let i = 0; i < 4; i += 1) { const b = read8(); delta = (delta << 7) | (b & 0x7f); if (!(b & 0x80)) break; }
      tick += delta;
      let status = read8();
      if (status < 0x80) { if (!running) throw new Error('MIDI data is damaged.'); p -= 1; status = running; }
      if (status === 0xff) {
        const type = read8(); let l = 0; for (let i = 0; i < 4; i += 1) { const b = read8(); l = (l << 7) | (b & 0x7f); if (!(b & 0x80)) break; }
        need(l);
        if (type === 0x51 && l === 3 && result.bpm === null) result.bpm = 60_000_000 / ((data[p] << 16) | (data[p + 1] << 8) | data[p + 2]);
        else if (type === 0x58 && l >= 2 && result.signature === null) result.signature = `${data[p]}/${2 ** data[p + 1]}`;
        else if (type === 0x03 && !result.name) result.name = String.fromCharCode(...data.slice(p, p + Math.min(l, 100))).replace(/[^\x20-\x7e]/g, '').trim();
        p += l; if (type === 0x2f) break;
      } else if (status === 0xf0 || status === 0xf7) {
        let l = 0; for (let i = 0; i < 4; i += 1) { const b = read8(); l = (l << 7) | (b & 0x7f); if (!(b & 0x80)) break; }
        need(l); p += l;
      } else {
        running = status; const kind = status & 0xf0; const ch = status & 15;
        const a = read8(); const b = kind === 0xc0 || kind === 0xd0 ? 0 : read8();
        const key = ch * 128 + a;
        if (kind === 0x90 && b > 0) {
          if (!open.has(key)) open.set(key, { startTick: tick, velocity: b });
        } else if (kind === 0x80 || kind === 0x90) {
          const o = open.get(key);
          if (o) {
            open.delete(key);
            if (result.notes.length >= SMF_MAX_NOTES) throw new Error(`MIDI file has more than ${SMF_MAX_NOTES} notes.`);
            result.notes.push({ pitch: a, startTick: o.startTick, durationTicks: Math.max(1, tick - o.startTick), velocity: o.velocity, channel: ch });
          }
        }
      }
    }
    p = end; result.endTick = Math.max(result.endTick, tick);
  }
  return result;
}

/** Converts parsed data into a clip on a track, in the project's beat unit. Notes outside the supported range are dropped, not guessed. */
export function midiClipFromParsed(parsed: ParsedMidi, trackId: string, signature: string, start: number, fallbackName: string): { clip: MidiClip; dropped: number } {
  const ticksPerBeat = (parsed.ticksPerQuarter * 4) / denominatorOf(signature);
  const lastBeat = parsed.notes.reduce((m, n) => Math.max(m, (n.startTick + n.durationTicks) / ticksPerBeat), parsed.endTick / ticksPerBeat);
  const length = Math.min(256, Math.max(4, Math.ceil(lastBeat / 4) * 4));
  const clip = createMidiClip(trackId, parsed.name || fallbackName, length, start);
  let dropped = 0;
  for (const n of parsed.notes) {
    const startBeat = Math.round((n.startTick / ticksPerBeat) * 1000) / 1000;
    const dur = Math.max(1 / 64, Math.round((n.durationTicks / ticksPerBeat) * 1000) / 1000);
    if (startBeat + dur > length + 1e-7) { dropped += 1; continue; }
    try { clip.notes.push(createMidiNote(n.pitch, startBeat, dur, Math.min(127, Math.max(1, n.velocity)), n.channel)); } catch { dropped += 1; }
  }
  return { clip, dropped };
}
