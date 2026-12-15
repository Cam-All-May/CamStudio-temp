import type { MidiClip,MidiNote } from '@/types/project';
export function midiBeatSeconds(bpm:number,timeSignature:string):number {const denominator=Number(timeSignature.split('/')[1]);if(!Number.isFinite(bpm)||bpm<=0||!Number.isFinite(denominator)||denominator<=0)throw new Error('Invalid tempo or time signature.');return 60/bpm*4/denominator;}
export function midiFrequency(pitch:number):number {if(!Number.isInteger(pitch)||pitch<0||pitch>127)throw new Error('MIDI pitch must be an integer from 0 to 127.');return 440*Math.pow(2,(pitch-69)/12);}
export function midiNoteWindow(start:number,duration:number,clipStart:number,clipEnd:number){if(![start,duration,clipStart,clipEnd].every(Number.isFinite)||duration<=0||clipEnd<=clipStart)throw new Error('Invalid MIDI note window.');const from=Math.max(start,clipStart),to=Math.min(start+duration,clipEnd);return to>from?{start:from,duration:to-from,offset:from-start}:null;}

export function midiClipNoteWindow(noteStartBeat:number,noteDurationBeats:number,clipStart:number,clipDurationBeats:number,beatSeconds:number,loopStart?:number,loopEnd?:number){if(![noteStartBeat,noteDurationBeats,clipStart,clipDurationBeats,beatSeconds].every(Number.isFinite)||noteStartBeat<0||noteDurationBeats<=0||clipDurationBeats<=0||beatSeconds<=0)throw new Error('Invalid MIDI clip note timing.');const clipEnd=clipStart+clipDurationBeats*beatSeconds;const start=loopStart===undefined?clipStart:Math.max(clipStart,loopStart);const end=loopEnd===undefined?clipEnd:Math.min(clipEnd,loopEnd);if(end<=start)return null;return midiNoteWindow(clipStart+noteStartBeat*beatSeconds,noteDurationBeats*beatSeconds,start,end);}

export interface MidiScheduleEvent {note:MidiNote;start:number;duration:number;offset:number}
export function midiClipScheduleEvents(clip:MidiClip,beatSeconds:number,loop?:{start:number;end:number},cycle=0):MidiScheduleEvent[]{
 if(!Number.isFinite(beatSeconds)||beatSeconds<=0||!Number.isInteger(cycle)||cycle<0)throw new Error('Invalid MIDI scheduler timing.');
 if(loop&&(!Number.isFinite(loop.start)||!Number.isFinite(loop.end)||loop.end<=loop.start))throw new Error('Invalid MIDI loop window.');
 if(clip.muted||!clip.notes.length)return [];
 const clipStart=clip.start,clipEnd=clipStart+clip.durationBeats*beatSeconds;
 const windowStart=loop?Math.max(clipStart,loop.start):clipStart;
 const windowEnd=loop?Math.min(clipEnd,loop.end):clipEnd;
 if(windowEnd<=windowStart)return [];
 const cycleOffset=loop?cycle*(loop.end-loop.start):0;
 return clip.notes.flatMap(note=>{
  const window=midiNoteWindow(clipStart+note.startBeat*beatSeconds,note.durationBeats*beatSeconds,windowStart,windowEnd);
  return window?[{note,start:window.start+cycleOffset,duration:window.duration,offset:window.offset}]:[];
 });
}
