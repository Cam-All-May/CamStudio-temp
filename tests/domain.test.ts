import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { makeProject, DEFAULT_CHAIN } from '@/constants/defaults';
import { FACTORY_PRESETS } from '@/constants/presets';
import { chainSchema, presetSchema, projectSchema } from '@/lib/validations';
import { dbToGain, safeName } from '@/lib/utils';
import { encodeWav } from '@/lib/audio/wav';
import { scopePlaybackProject,hasPlayableContent } from '@/lib/audio/engine';
import { getPlaybackDuration, isAssetPreviewOwner } from '@/lib/audio/preview';

describe('CAM project and preset contracts', () => {
  it('validates all factory presets and distinct chains', () => {
    assert.ok(FACTORY_PRESETS.length >= 70, 'factory preset library must contain at least 70 entries');
    assert.equal(new Set(FACTORY_PRESETS.map(p => p.id)).size, FACTORY_PRESETS.length);
    for (const category of ['Clean','Rap','Hip-Hop','Trap','Drill','Pop','R&B','Afro','Female Rap']) {
      assert.ok(FACTORY_PRESETS.some(p => p.category === category), `missing ${category} vocal preset category`);
    }
    assert.equal(new Set(FACTORY_PRESETS.map(p => JSON.stringify(p.chain))).size, FACTORY_PRESETS.length);
    FACTORY_PRESETS.forEach(p => assert.equal(presetSchema.safeParse(p).success, true));
  });

  it('factory data is immutable and a copy is editable', () => {
    assert.equal(Object.isFrozen(FACTORY_PRESETS[0].chain), true);
    const copy = structuredClone(FACTORY_PRESETS[0]);
    copy.chain.threshold = -40;
    assert.notEqual(FACTORY_PRESETS[0].chain.threshold, -40);
  });

  it('rejects non-finite values and unsafe bounds', () => {
    for (const value of [NaN, Infinity, -101, 1]) {
      assert.equal(chainSchema.safeParse({ ...DEFAULT_CHAIN, threshold: value }).success, false);
    }
    assert.equal(chainSchema.safeParse({ ...DEFAULT_CHAIN, feedback: .71 }).success, false);
  });

  it('versioned project round-trips and rejects unsupported versions', () => {
    const project = makeProject('Fixture');
    assert.deepEqual(projectSchema.parse(JSON.parse(JSON.stringify(project))), project);
    assert.equal(projectSchema.safeParse({ ...project, version: 2 }).success, false);
  });

  it('dB conversion is finite and has unity at zero', () => {
    assert.equal(dbToGain(0), 1);
    assert.ok(Math.abs(dbToGain(-6) - .501187) < .000005);
  });

  it('sanitizes export filenames', () => {
    assert.equal(safeName('<script>/voice.wav').includes('/'), false);
  });
});

describe('actual PCM encoding', () => {
  for (const bits of [16, 24] as const) {
    it(`encodes a ${bits}-bit stereo header and exact frame size`, async () => {
      const samples = [new Float32Array([-.5, 0, .5]), new Float32Array([0, .25, 0])];
      const buffer = {
        numberOfChannels: 2,
        length: 3,
        sampleRate: 48000,
        getChannelData: (channel: number) => samples[channel],
      } as unknown as AudioBuffer;
      const blob = encodeWav(buffer, bits);
      const view = new DataView(await blob.arrayBuffer());
      assert.equal(blob.size, 44 + 3 * 2 * bits / 8);
      assert.equal(view.getUint16(34, true), bits);
      assert.equal(view.getUint16(22, true), 2);
      assert.equal(view.getUint32(24, true), 48000);
      assert.equal(view.getUint32(40, true), 3 * 2 * bits / 8);
    });
  }
});


describe('workspace playback ownership', () => {
  it('limits a workspace preview to its declared track and clip', () => {
    const project=makeProject('Playback fixture'),[a,b]=project.tracks;
    const clipA={id:'clip-a',trackId:a.id,assetId:'asset-a',name:'Lead',start:0,offset:0,duration:2,gain:0,fadeIn:0,fadeOut:0,locked:false};
    const clipB={id:'clip-b',trackId:b.id,assetId:'asset-b',name:'Beat',start:0,offset:0,duration:3,gain:0,fadeIn:0,fadeOut:0,locked:false};
    const source={...project,clips:[clipA,clipB],assetIds:['asset-a','asset-b']};
    const scoped=scopePlaybackProject(source,{owner:'vocals',label:'Vocal preview',trackIds:[a.id],clipIds:[clipA.id],normalizeClipStart:true});
    assert.deepEqual(scoped.tracks.map(t=>t.id),[a.id]);
    assert.deepEqual(scoped.clips.map(c=>c.id),['clip-a']);
    assert.equal(scoped.clips[0].start,0);
    assert.deepEqual(source.clips.map(c=>c.id),['clip-a','clip-b'],'source project must not be mutated');
  });
  it('plays MIDI-only sessions but rejects clips whose only notes are muted', () => {
    const project=makeProject('MIDI-only playback fixture');
    const note={id:'00000000-0000-4000-8000-000000000011',pitch:60,startBeat:0,durationBeats:1,velocity:100,channel:0};
    const clip={id:'00000000-0000-4000-8000-000000000012',trackId:project.tracks[0].id,name:'MIDI',start:0,durationBeats:16,notes:[note],muted:false};
    const midiOnly={...project,clips:[],midiClips:[clip]};
    assert.equal(hasPlayableContent(midiOnly),true);assert.equal(scopePlaybackProject(midiOnly,{owner:'studio',label:'MIDI'}).midiClips?.length,1);
    assert.equal(hasPlayableContent({...midiOnly,midiClips:[{...clip,muted:true}]}),false);assert.throws(()=>scopePlaybackProject({...midiOnly,midiClips:[{...clip,muted:true}]},{owner:'studio',label:'Muted MIDI'}),/No playable audio or MIDI clips/);
  });
  it('rejects an empty or unrelated playback scope', () => {
    const project=makeProject('Empty playback fixture');
    assert.throws(()=>scopePlaybackProject(project,{owner:'fx',label:'FX audition',trackIds:['missing']}),/No playable audio or MIDI clips/);
  });
});


describe('persistent asset preview contracts', () => {
  it('recognizes only non-empty asset playback owners', () => {
    assert.equal(isAssetPreviewOwner('asset:source-1'), true);
    assert.equal(isAssetPreviewOwner('asset:'), false);
    assert.equal(isAssetPreviewOwner('studio'), false);
  });
  it('derives preview duration from the final clip boundary', () => {
    const project = makeProject('Preview duration fixture');
    project.clips = [
      { id: 'a', trackId: project.tracks[0].id, assetId: 'asset-a', name: 'A', start: 0, offset: 0, duration: 2, gain: 0, fadeIn: 0, fadeOut: 0, locked: true },
      { id: 'b', trackId: project.tracks[0].id, assetId: 'asset-b', name: 'B', start: 3, offset: 0, duration: 4, gain: 0, fadeIn: 0, fadeOut: 0, locked: true },
    ];
    assert.equal(getPlaybackDuration(project), 7);
    assert.equal(getPlaybackDuration(null), 0);
  });
});
