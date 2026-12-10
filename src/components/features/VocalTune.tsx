import { useMemo, useState } from 'react';
import { AudioWaveform, WandSparkles, ScanSearch, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { useSession } from '@/hooks/useSession';
import { importAudio } from '@/lib/audio/media';
import { encodeWav } from '@/lib/audio/wav';
import { makeTrack } from '@/constants/defaults';
import { uid } from '@/lib/utils';
import { tuneChannels } from '@/lib/vocal/dsp/snapService';
import { estimateKey, NOTE_NAMES, SCALE_INTERVALS, trackPitch } from '@/lib/vocal/dsp/pitch';
import type { SnapScaleName } from '@/lib/vocal/dsp/snapEngine';

const SCALE_LABELS:Record<SnapScaleName,string>={chromatic:'Chromatic',major:'Major',minor:'Minor',dorian:'Dorian',phrygian:'Phrygian',lydian:'Lydian',mixolydian:'Mixolydian',locrian:'Locrian','harmonic minor':'Harmonic minor','melodic minor':'Melodic minor',pentatonic:'Minor pentatonic',blues:'Blues'};
const ROOTS=NOTE_NAMES;
const cents=(a:number,b:number)=>1200*Math.log2(a/b);

export default function VocalTune(){
 const s=useSession();
 const track=s.project.tracks.find(t=>t.id===s.selectedTrack)||s.project.tracks[0];
 const clips=s.project.clips.filter(c=>c.trackId===track?.id);
 const clip=clips.find(c=>c.id===s.selectedClip)||clips[0];
 const [root,setRoot]=useState(0),[scale,setScale]=useState<SnapScaleName>('major'),[strength,setStrength]=useState(82),[retune,setRetune]=useState(24),[busy,setBusy]=useState(false),[detected,setDetected]=useState('');
 const scales=useMemo(()=>Object.keys(SCALE_LABELS) as SnapScaleName[],[]);
 const detect=async()=>{
  if(!clip){toast.error('Select a vocal take first.');return;}
  const asset=s.assets.get(clip.assetId);if(!asset){toast.error('The source audio is not available in local storage.');return;}
  setBusy(true);
  try{
   const ctx=new OfflineAudioContext(1,1,asset.sampleRate||44100);
   const decoded=await ctx.decodeAudioData(await asset.blob.arrayBuffer());
   const start=Math.max(0,Math.floor(clip.offset*decoded.sampleRate)),end=Math.min(decoded.length,Math.ceil((clip.offset+clip.duration)*decoded.sampleRate));
   if(end<=start)throw new Error('The selected clip range is empty.');
   const mono=new Float32Array(end-start);
   for(let c=0;c<decoded.numberOfChannels;c++){const data=decoded.getChannelData(c);for(let i=start;i<end;i++)mono[i-start]+=data[i]/decoded.numberOfChannels;}
   const estimate=estimateKey(trackPitch(mono,decoded.sampleRate));
   if(!estimate||!estimate.confident){setDetected('Low confidence · choose the key manually');toast.warning('Could not confidently identify the song key. Select it manually.');return;}
   const parts=estimate.key.split(' '),index=ROOTS.indexOf(parts[0] as typeof ROOTS[number]);
   if(index>=0){setRoot(index);setScale(parts[1] as SnapScaleName);setDetected(estimate.key+' · '+Math.round(estimate.correlation*100)+'% confidence');toast.success('Suggested key: '+estimate.key);}
  }catch(error){toast.error(error instanceof Error?error.message:'Key detection failed.');}
  finally{setBusy(false);}
 };
 const apply=async()=>{
  if(!track||!clip){toast.error('Select a vocal track and take first.');return;}
  if(s.recording||s.busy){toast.warning('Stop recording and wait for the current session operation.');return;}
  const asset=s.assets.get(clip.assetId);if(!asset){toast.error('The source audio is missing.');return;}
  setBusy(true);
  try{
   const ctx=new OfflineAudioContext(1,1,asset.sampleRate||44100);
   const decoded=await ctx.decodeAudioData(await asset.blob.arrayBuffer());
   const start=Math.max(0,Math.floor(clip.offset*decoded.sampleRate)),end=Math.min(decoded.length,Math.ceil((clip.offset+clip.duration)*decoded.sampleRate));
   if(end<=start)throw new Error('The selected clip range is empty.');
   const channels=Array.from({length:Math.min(2,decoded.numberOfChannels)},(_,channel)=>decoded.getChannelData(channel).slice(start,end));
   const tuned=await tuneChannels(channels,decoded.sampleRate,{root,scale,strength:strength/100,retuneMs:retune});
   const output=new OfflineAudioContext(tuned.length, tuned[0].length, decoded.sampleRate).createBuffer(tuned.length,tuned[0].length,decoded.sampleRate);
   tuned.forEach((samples,index)=>output.copyToChannel(samples,index));
   const blob=encodeWav(output,24);
   const name=clip.name.replace(/\.[^.]+$/,'')+' · Tuned.wav';
   const rendered=await importAudio(blob,name,'rendered');
   const newTrack={...makeTrack((track.name+' · Tuned').slice(0,80),'take',s.project.tracks.length),id:uid(),chain:structuredClone(track.chain),solo:true};
   const newClip={...clip,id:uid(),trackId:newTrack.id,assetId:rendered.id,name,start:clip.start,offset:0,duration:tuned[0].length/decoded.sampleRate,gain:clip.gain};
   s.commit('Snap vocal to scale',{tracks:[...s.project.tracks.map(t=>({...t,solo:false})),newTrack],clips:[...s.project.clips,newClip],assetIds:[...new Set([...s.project.assetIds,rendered.id])]});
   s.selectTrack(newTrack.id);s.selectClip(newClip.id);
   toast.success('Tuned take created. Original audio remains untouched; Undo restores the previous session.');
  }catch(error){toast.error(error instanceof Error?error.message:'Snap to Scale could not process this take.');}
  finally{setBusy(false);}
 };
 return <section className="surface p-4 space-y-4">
  <div className="flex items-start justify-between gap-3"><div><p className="eyebrow mb-1">Pitch correction · non-destructive</p><h2 className="flex items-center gap-2 text-lg font-semibold"><AudioWaveform size={18} className="text-primary"/>Snap to Scale</h2><p className="mt-1 text-xs text-subtle">Tune a selected vocal take to its musical key. The dry source is never overwritten.</p></div><span className="rounded-full border px-2 py-1 text-[10px] text-subtle">Offline render</span></div>
  <div className="grid gap-3 sm:grid-cols-2">
   <label className="field">Root note<select value={root} onChange={e=>setRoot(Number(e.target.value))}>{ROOTS.map((name,index)=><option key={name} value={index}>{name}</option>)}</select></label>
   <label className="field">Scale<select value={scale} onChange={e=>setScale(e.target.value as SnapScaleName)}>{scales.map(name=><option key={name} value={name}>{SCALE_LABELS[name]}</option>)}</select></label>
  </div>
  <div className="flex items-center justify-between gap-3"><div><p className="text-sm font-medium">Correction strength</p><p className="text-[11px] text-subtle">Lower values retain more of the singer's natural pitch movement.</p></div><strong className="tabular-nums text-sm">{strength}%</strong></div>
  <input aria-label="Correction strength" className="w-full accent-primary" type="range" min="0" max="100" step="1" value={strength} onChange={e=>setStrength(Number(e.target.value))}/>
  <div className="flex items-center justify-between gap-3"><div><p className="text-sm font-medium">Retune speed</p><p className="text-[11px] text-subtle">Fast = tighter tuning; slower = smoother transitions.</p></div><strong className="tabular-nums text-sm">{retune} ms</strong></div>
  <input aria-label="Retune speed" className="w-full accent-primary" type="range" min="2" max="120" step="1" value={retune} onChange={e=>setRetune(Number(e.target.value))}/>
  <div className="flex flex-wrap gap-2"><button className="btn" type="button" onClick={()=>void detect()} disabled={busy||!clip}><ScanSearch size={14}/> {busy?'Analyzing…':'Detect key'}</button><button className="btn btn-primary" type="button" onClick={()=>void apply()} disabled={busy||!clip||!track||strength===0}><WandSparkles size={14}/>{busy?'Processing…':'Create tuned take'}</button></div>
  {detected&&<p className="text-xs text-subtle">{detected}</p>}
  <div className="rounded-lg border p-3 text-xs leading-relaxed text-subtle"><div className="mb-1 flex items-center gap-2 font-medium text-foreground"><ShieldCheck size={14} className="text-primary"/>Source-safe processing</div>CAM Studio analyzes the vocal, tracks its pitch contour, snaps voiced notes with hysteresis and resynthesizes them using pitch-synchronous overlap-add. Stereo channels share one pitch map; breaths and unvoiced consonants are retained. A new WAV take is created on a separate track for A/B comparison. This workspace tunes completed clips; it does not claim to provide live input pitch correction yet.</div>
  {!clip&&<p className="text-xs text-subtle">Select a recorded or imported vocal clip to enable tuning.</p>}
 </section>;
}
