import type { MidiClip,MidiNote } from '@/types/project';
import { uid } from '@/lib/utils';

export const MIDI_PITCH_MIN=0;
export const MIDI_PITCH_MAX=127;
export const MIDI_VELOCITY_MIN=1;
export const MIDI_VELOCITY_MAX=127;
export const MIDI_MIN_NOTE_DURATION=1/64;

export function quantizeBeat(beat:number,division=0.25):number {
  if(!Number.isFinite(beat)||!Number.isFinite(division)||division<=0)throw new Error('Beat and quantization division must be finite; division must be positive.');
  return Math.max(0,Math.round(beat/division)*division);
}
export function createMidiNote(pitch:number,startBeat:number,durationBeats:number,velocity=100,channel=0):MidiNote {
  if(!Number.isInteger(pitch)||pitch<MIDI_PITCH_MIN||pitch>MIDI_PITCH_MAX)throw new Error('MIDI pitch must be an integer from 0 to 127.');
  if(!Number.isFinite(startBeat)||startBeat<0)throw new Error('MIDI note start must be a non-negative beat position.');
  if(!Number.isFinite(durationBeats)||durationBeats<MIDI_MIN_NOTE_DURATION)throw new Error('MIDI note duration must be at least 1/64 beat.');
  if(!Number.isInteger(velocity)||velocity<MIDI_VELOCITY_MIN||velocity>MIDI_VELOCITY_MAX)throw new Error('MIDI velocity must be an integer from 1 to 127.');
  if(!Number.isInteger(channel)||channel<0||channel>15)throw new Error('MIDI channel must be an integer from 0 to 15.');
  return {id:uid(),pitch,startBeat,durationBeats,velocity,channel};
}
export function moveMidiNote(note:MidiNote,patch:{startBeat?:number;pitch?:number},clipDuration:number):MidiNote {
  const next={...note,...patch};
  if(!Number.isFinite(next.startBeat)||next.startBeat<0||next.startBeat+next.durationBeats>clipDuration+1e-7)throw new Error('Moved note must remain inside its MIDI clip.');
  if(!Number.isInteger(next.pitch)||next.pitch<0||next.pitch>127)throw new Error('MIDI pitch must be an integer from 0 to 127.');
  return next;
}
export function resizeMidiNote(note:MidiNote,durationBeats:number,clipDuration:number):MidiNote {
  if(!Number.isFinite(durationBeats)||durationBeats<MIDI_MIN_NOTE_DURATION||note.startBeat+durationBeats>clipDuration+1e-7)throw new Error('Resized note must remain inside its MIDI clip and be at least 1/64 beat.');
  return {...note,durationBeats};
}
export function setMidiVelocity(note:MidiNote,velocity:number):MidiNote {
  if(!Number.isInteger(velocity)||velocity<1||velocity>127)throw new Error('MIDI velocity must be an integer from 1 to 127.');
  return {...note,velocity};
}
export function createMidiClip(trackId:string,name='MIDI Clip',durationBeats=16,start=0):MidiClip {
  if(!Number.isFinite(durationBeats)||durationBeats<.25||!Number.isFinite(start)||start<0)throw new Error('MIDI clip length and start are outside supported bounds.');
  return {id:uid(),trackId,name:name.trim().slice(0,100)||'MIDI Clip',start,durationBeats,notes:[],muted:false};
}
export function replaceMidiNote(clip:MidiClip,note:MidiNote):MidiClip {
  if(note.startBeat+note.durationBeats>clip.durationBeats+1e-7)throw new Error('MIDI note exceeds its clip boundary.');
  const exists=clip.notes.some(item=>item.id===note.id);
  return {...clip,notes:exists?clip.notes.map(item=>item.id===note.id?note:item):[...clip.notes,note]};
}
export function removeMidiNote(clip:MidiClip,noteId:string):MidiClip {
  return {...clip,notes:clip.notes.filter(note=>note.id!==noteId)};
}
