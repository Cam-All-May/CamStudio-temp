import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { makeProject, DEFAULT_CHAIN } from '@/constants/defaults';
import { FACTORY_PRESETS } from '@/constants/presets';
import { chainSchema, presetSchema, projectSchema } from '@/lib/validations';
import { dbToGain, safeName } from '@/lib/utils';
import { encodeWav } from '@/lib/audio/wav';
import { scopePlaybackProject } from '@/lib/audio/engine';
import { isSupabaseConfigUsable } from '@/lib/supabase-config';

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
  it('rejects an empty or unrelated playback scope', () => {
    const project=makeProject('Empty playback fixture');
    assert.throws(()=>scopePlaybackProject(project,{owner:'fx',label:'FX audition',trackIds:['missing']}),/No audio clips/);
  });
});

describe('Supabase build configuration', () => {
  it('rejects CI placeholder values instead of enabling a fake cloud client', () => {
    assert.equal(isSupabaseConfigUsable('https://placeholder.supabase.co', 'placeholder-anon-key'), false);
    assert.equal(isSupabaseConfigUsable('https://your-project-ref.supabase.co', 'your-anon-key'), false);
  });

  it('accepts a valid HTTPS project URL and a configured public key', () => {
    assert.equal(isSupabaseConfigUsable('https://example-project.supabase.co', 'sb_publishable_example_key'), true);
  });

  it('accepts local Supabase development URLs but rejects malformed or insecure remote URLs', () => {
    assert.equal(isSupabaseConfigUsable('http://127.0.0.1:54321', 'local-anon-key'), true);
    assert.equal(isSupabaseConfigUsable('http://example-project.supabase.co', 'public-key'), false);
    assert.equal(isSupabaseConfigUsable('not-a-url', 'public-key'), false);
  });
});
