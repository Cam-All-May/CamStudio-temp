import { describe,it } from 'node:test';
import assert from 'node:assert/strict';
import { makeProject } from '@/constants/defaults';
import { renderTailSeconds } from '@/lib/audio/render';

describe('offline render tail calculation',()=>{
  it('adds the active reverb decay and feedback delay tail',()=>{
    const track=makeProject('Render tail').tracks[0];
    track.chain.bypass=false;
    track.chain.reverb=true;
    track.chain.decay=2;
    track.chain.delay=true;
    track.chain.delayTime=.5;
    track.chain.feedback=.5;
    assert.equal(renderTailSeconds(track),7);
  });
  it('does not add tails for bypassed chains',()=>{
    const track=makeProject('Render bypass').tracks[0];
    track.chain.bypass=true;
    track.chain.reverb=true;
    track.chain.delay=true;
    assert.equal(renderTailSeconds(track),0);
  });
  it('caps pathological accumulated effect tails',()=>{
    const track=makeProject('Render bound').tracks[0];
    track.chain.bypass=false;
    track.chain.reverb=true;
    track.chain.decay=4;
    track.chain.delay=true;
    track.chain.delayTime=2;
    track.chain.feedback=.7;
    assert.ok(renderTailSeconds(track)<=30);
  });
});
