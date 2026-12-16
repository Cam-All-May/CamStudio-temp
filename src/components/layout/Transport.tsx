import { useEffect,useRef,useState } from 'react';
import { Square,Volume2,Timer,Headphones } from 'lucide-react';
import { bpmFromTaps,registerTap } from '@/lib/timeline/tapTempo';
import { useClock } from '@/hooks/useClock';
import { BUILD } from '@/lib/buildInfo';
import { useSession } from '@/hooks/useSession';
import { engine } from '@/lib/audio/engine';
import { time } from '@/lib/utils';
import Meter from '@/components/features/Meter';
interface Props {onAction:(a:string)=>void}
export default function Transport({onAction}:Props){
 const s=useSession(),clock=useClock(),n=Number(s.project.signature.split('/')[0]),den=Number(s.project.signature.split('/')[1]),beat=clock.time/(60/s.project.bpm*4/den),bar=Math.floor(beat/n)+1;
 const taps=useRef<number[]>([]),tapTimer=useRef<ReturnType<typeof setTimeout>>(),[tapBpm,setTapBpm]=useState<number|null>(null);
 useEffect(()=>()=>{if(tapTimer.current)clearTimeout(tapTimer.current);},[]);
 const tap=()=>{if(s.recording)return;taps.current=registerTap(taps.current,performance.now());const bpm=bpmFromTaps(taps.current);setTapBpm(bpm);if(tapTimer.current)clearTimeout(tapTimer.current);tapTimer.current=setTimeout(()=>{if(bpm!==null&&bpm!==s.project.bpm)s.commit('Tap tempo',{bpm});taps.current=[];setTapBpm(null);},1200);};
 const sessionControls=!engine.playbackOwner||['studio','edit','mixer','record'].includes(engine.playbackOwner);
 return <div role="toolbar" aria-label="Transport" data-app-transport className="app-transport z-30 shrink-0 border-t bg-panel">
  <div className="flex min-h-[68px] flex-wrap items-center gap-3 px-3 py-2 lg:gap-5 lg:px-6">
   <button className="btn min-h-[36px] border-danger/30 text-danger" onClick={()=>engine.stop()} disabled={engine.state==='STOPPED'} title="Emergency stop the active playback source. Recording capture is controlled in Record." aria-label="Emergency stop playback"><Square size={14}/><span className="transport-label">Stop playback</span></button>
   <div className="min-w-[130px]"><div className="font-mono text-lg tracking-wide numeric">{time(clock.time)}{sessionControls&&<span className="ml-2 text-xs text-subtle">{String(bar).padStart(3,'0')}.{Math.floor(beat%n)+1}</span>}</div><div className="mt-1 text-[9px] font-medium tracking-[.12em] text-subtle">{s.recording?'RECORDING':clock.state}{sessionControls?' · '+s.project.name:''}</div></div>
   {sessionControls&&<div className="flex items-center gap-1"><button aria-pressed={s.project.loop.enabled} className={s.project.loop.enabled?'icon-btn text-primary bg-primary/10':'icon-btn'} aria-label="Toggle arrangement loop" title="Arrangement loop" onClick={()=>s.commit('Toggle loop',{loop:{...s.project.loop,enabled:!s.project.loop.enabled}})} disabled={s.recording}><span className="text-xs">LOOP</span></button><button aria-pressed={engine.metronome} className={engine.metronome?'icon-btn text-primary':'icon-btn'} aria-label="Toggle metronome" title="Arrangement metronome" onClick={()=>{engine.metronome=!engine.metronome;}}><Timer size={17}/></button></div>}
   {sessionControls&&<label className="transport-tempo field gap-0 text-[9px] tracking-wider">BPM<input key={s.project.bpm} type="number" defaultValue={s.project.bpm} min="30" max="300" inputMode="numeric" aria-label="Tempo BPM" className="numeric w-[76px] border-0 bg-transparent p-0 font-mono text-base" onBlur={e=>{const bpm=Math.min(300,Math.max(30,Number(e.target.value)||120));if(bpm!==s.project.bpm)s.commit('Change tempo',{bpm});}} disabled={s.recording}/></label>}
   {sessionControls&&<button className="btn min-h-[44px] px-2 text-[11px] font-semibold" onClick={tap} disabled={s.recording} aria-label="Tap tempo" title="Tap at least twice to set the tempo; applied after you stop tapping">{tapBpm?<span className="numeric">{tapBpm}</span>:'TAP'}</button>}
   {sessionControls&&<label className="desktop-only field gap-0 text-[9px] tracking-wider">SIGNATURE<select value={s.project.signature} className="border-0 bg-transparent p-0 font-mono text-base" onChange={e=>s.commit('Time signature',{signature:e.target.value})} disabled={s.recording}>{['4/4','3/4','6/8'].map(v=><option key={v}>{v}</option>)}</select></label>}
   <div className="desktop-only ml-auto w-36"><div className="mb-2 flex items-center justify-between text-[9px] tracking-widest text-subtle"><span>MASTER</span><Volume2 size={12}/></div><Meter getAnalyser={()=>engine.master}/></div>
   <button className="desktop-only icon-btn" aria-label="Audio settings" title="Audio settings" onClick={()=>onAction('settings')}><Headphones size={19}/></button>
  </div>
  <div className="flex h-6 items-center justify-between border-t px-4 text-[9px] text-subtle lg:px-6"><span>CAM STUDIO <span className="ml-2 opacity-60">LOCAL-FIRST · {BUILD.version}</span></span><span className="hidden min-w-0 truncate sm:inline">{engine.playbackContext?engine.playbackContext+' · '+engine.playbackOwner:'No active playback source'}{sessionControls?' · '+s.project.name:''}</span><button className="hover:text-primary" onClick={()=>onAction('help')}>Shortcuts & help</button></div>
 </div>;
}