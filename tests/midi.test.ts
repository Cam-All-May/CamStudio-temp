import { describe,it } from 'node:test';
import assert from 'node:assert/strict';
import { makeProject } from '@/constants/defaults';
import { midiClipSchema,projectSchema } from '@/lib/validations';
import { midiBeatSeconds,midiFrequency,midiNoteWindow,midiClipNoteWindow,midiClipScheduleEvents } from '@/lib/audio/midi';
import { createMidiClip,createMidiNote,moveMidiNote,resizeMidiNote,setMidiVelocity,quantizeBeat,replaceMidiNote,removeMidiNote } from '@/lib/midi/model';

describe('MIDI event model',()=>{
  it('converts MIDI timing and pitch to audio-safe values',()=>{assert.equal(midiBeatSeconds(120,'4/4'),.5);assert.equal(midiBeatSeconds(120,'6/8'),.25);assert.equal(midiFrequency(69),440);assert.deepEqual(midiNoteWindow(1,2,2,4),{start:2,duration:1,offset:1});assert.equal(midiNoteWindow(1,1,3,4),null);assert.deepEqual(midiClipNoteWindow(2,1,10,16,.5),{start:11,duration:.5,offset:0});assert.deepEqual(midiClipNoteWindow(0,2,10,16,.5,10.5,11),{start:10.5,duration:.5,offset:.5});assert.equal(midiClipNoteWindow(0,1,10,16,.5,20,22),null);assert.throws(()=>midiFrequency(128));});

  it('schedules overlapping MIDI notes, clips them to loop bounds and advances loop cycles',()=>{
    const clip=createMidiClip('00000000-0000-4000-8000-000000000001','Schedule',8,10);
    const first=createMidiNote(60,0,2),second=createMidiNote(64,1,1);
    const populated=replaceMidiNote(replaceMidiNote(clip,first),second);
    const events=midiClipScheduleEvents(populated,.5);
    assert.deepEqual(events.map(e=>({start:e.start,duration:e.duration,offset:e.offset})),[{start:10,duration:1,offset:0},{start:10.5,duration:.5,offset:0}]);
    const looped=midiClipScheduleEvents(populated,.5,{start:10.5,end:11},1);
    assert.deepEqual(looped.map(e=>({start:e.start,duration:e.duration,offset:e.offset})),[{start:11.5,duration:.5,offset:.5},{start:11.5,duration:.5,offset:0}]);
    assert.equal(midiClipScheduleEvents({...populated,muted:true},.5).length,0);
    assert.throws(()=>midiClipScheduleEvents(populated,.5,undefined,-1),/scheduler timing/);
  });
  it('quantizes beats without allowing negative positions',()=>{
    assert.equal(quantizeBeat(1.12,.25),1);assert.equal(quantizeBeat(1.14,.25),1.25);assert.equal(quantizeBeat(-.2,.25),0);assert.throws(()=>quantizeBeat(1,0),/positive/);
  });
  it('creates bounded notes and rejects invalid MIDI data without coercion',()=>{
    const n=createMidiNote(60,0,1,100,0);assert.equal(n.pitch,60);assert.equal(n.velocity,100);
    assert.throws(()=>createMidiNote(128,0,1),/pitch/);assert.throws(()=>createMidiNote(60.4,0,1),/pitch/);assert.throws(()=>createMidiNote(60,-1,1),/start/);assert.throws(()=>createMidiNote(60,0,0),/duration/);assert.throws(()=>createMidiNote(60,0,.01),/duration/);assert.throws(()=>createMidiNote(60,0,1,0),/velocity/);assert.throws(()=>createMidiNote(60,0,1,100.5),/velocity/);assert.throws(()=>createMidiNote(60,0,1,100,16),/channel/);
  });
  it('moves, resizes and changes velocity without mutating the source note',()=>{
    const n=createMidiNote(60,1,1,90);const moved=moveMidiNote(n,{startBeat:2,pitch:64},8);const resized=resizeMidiNote(moved,2,8);const louder=setMidiVelocity(resized,112);
    assert.equal(n.startBeat,1);assert.equal(n.pitch,60);assert.equal(moved.pitch,64);assert.equal(resized.durationBeats,2);assert.equal(louder.velocity,112);assert.throws(()=>moveMidiNote(n,{startBeat:8},8),/inside/);assert.throws(()=>resizeMidiNote(n,8,8),/inside/);
  });
  it('adds, replaces and removes events immutably',()=>{
    const clip=createMidiClip('00000000-0000-4000-8000-000000000001');const a=createMidiNote(60,0,1),b=createMidiNote(64,1,1);const withA=replaceMidiNote(clip,a),withB=replaceMidiNote(withA,b),changed=replaceMidiNote(withB,{...a,velocity:70});
    assert.equal(withA.notes.length,1);assert.equal(withB.notes.length,2);assert.equal(changed.notes[0].velocity,70);assert.equal(removeMidiNote(changed,a.id).notes.length,1);assert.throws(()=>replaceMidiNote(clip,createMidiNote(60,16,1)),/boundary/);
  });
  it('validates clip bounds, channels, velocity, minimum duration and note counts',()=>{
    const clip=createMidiClip('00000000-0000-4000-8000-000000000001');const note=createMidiNote(60,0,1);
    assert.equal(midiClipSchema.safeParse({...clip,notes:[note]}).success,true);assert.equal(midiClipSchema.safeParse({...clip,notes:[{...note,pitch:128}]}).success,false);assert.equal(midiClipSchema.safeParse({...clip,notes:[{...note,velocity:0}]}).success,false);assert.equal(midiClipSchema.safeParse({...clip,notes:[{...note,channel:16}]}).success,false);assert.equal(midiClipSchema.safeParse({...clip,notes:[{...note,startBeat:16}]}).success,false);assert.equal(midiClipSchema.safeParse({...clip,notes:[{...note,durationBeats:.01}]}).success,false);
  });
  it('rejects MIDI clips that reference missing tracks',()=>{
    const project=makeProject('Track reference test'),clip=createMidiClip(project.tracks[0].id);assert.equal(projectSchema.safeParse({...project,midiClips:[clip]}).success,true);assert.equal(projectSchema.safeParse({...project,midiClips:[{...clip,trackId:'00000000-0000-4000-8000-000000000099'}]}).success,false);
  });
  it('loads legacy version-one projects without a MIDI field',()=>{
    const project=makeProject('Legacy project');delete (project as Partial<typeof project>).midiClips;const parsed=projectSchema.parse(project);assert.deepEqual(parsed.midiClips,[]);const withMidi={...parsed,midiClips:[createMidiClip(parsed.tracks[0].id)]};assert.equal(projectSchema.parse(withMidi).midiClips.length,1);
  });
});
