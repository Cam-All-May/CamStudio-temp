import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { snapChannels, snapSamples } from '@/lib/vocal/dsp/snapEngine';
import { trackPitch } from '@/lib/vocal/dsp/pitch';
const SR=44100;
function voice(hz:number,seconds=1.2){const n=Math.round(SR*seconds),x=new Float32Array(n);let phase=0;for(let i=0;i<n;i++){phase+=2*Math.PI*hz/SR;let sample=0;for(let h=1;h<=18&&h*hz<SR/2.2;h++)sample+=(Math.sin(h*phase)/h)*(h===1?1:h<5?.45:.15);x[i]=.12*sample*Math.min(1,i/500,(n-i)/500);}return x;}
function medianHz(x:Float32Array){const a=Array.from(trackPitch(x,SR).f0).filter(v=>v>0).sort((p,q)=>p-q);return a[a.length>>1]||0;}
const cents=(a:number,b:number)=>1200*Math.log2(a/b);
describe('CAM Studio Snap to Scale DSP',()=>{
 it('corrects a sharp A3 to A while preserving duration and finite samples',()=>{const x=voice(220*2**(.35/12));const y=snapSamples(x,SR,{root:9,scale:'minor',strength:1,retuneMs:20});assert.equal(y.length,x.length);assert.ok(Math.abs(cents(medianHz(y),220))<12,'pitch correction should land near A3');assert.ok(Array.from(y).every(Number.isFinite));});
 it('preserves the original reference when strength is zero',()=>{const x=voice(220);assert.equal(snapSamples(x,SR,{root:0,scale:'major',strength:0}),x);});
 it('leaves silence unchanged',()=>{const x=new Float32Array(SR);assert.equal(snapSamples(x,SR,{root:0,scale:'major',strength:1}),x);});
 it('uses one shared pitch contour for stereo and keeps both channels finite',()=>{const left=voice(220*2**(.3/12)),right=Float32Array.from(left,v=>v*.7);const [l,r]=snapChannels([left,right],SR,{root:9,scale:'minor',strength:1});assert.equal(l.length,left.length);assert.equal(r.length,right.length);assert.ok(Math.abs(cents(medianHz(l),220))<15);assert.ok(Array.from(r).every(Number.isFinite));});
});
