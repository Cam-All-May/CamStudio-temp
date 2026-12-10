import { useEffect,useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Track } from '@/types/project';
import { useSession } from '@/hooks/useSession';
import { engine } from '@/lib/audio/engine';
import { dbToGain } from '@/lib/utils';
import Meter from '@/components/features/Meter';
interface Props {track:Track;compact?:boolean}
type ToggleKey='mute'|'solo'|'arm';
export default function ChannelStrip({track,compact=false}:Props){
  const s=useSession(),navigate=useNavigate(),[level,setLevel]=useState(track.gain);
  useEffect(()=>setLevel(track.gain),[track.gain]);
  const commit=()=>{if(level!==track.gain)s.updateTrack(track.id,{gain:level});};
  const toggle=(key:ToggleKey)=>{
    if(key==='arm')s.commit('Arm track',{tracks:s.project.tracks.map(t=>({...t,arm:t.id===track.id?!track.arm:false}))});
    else s.updateTrack(track.id,{[key]:!track[key]});
  };
  const updateLevel=(value:number)=>{
    setLevel(value);
    const graph=engine.graphs.get(track.id);
    if(graph&&engine.context&&!track.mute&&(!s.project.tracks.some(t=>t.solo)||track.solo))graph.gain.gain.setTargetAtTime(dbToGain(value),engine.context.currentTime,.015);
  };
  const controls=(compactMode:boolean)=><div className="flex justify-center gap-1">
    {(['mute','solo','arm'] as const).map(key=><button key={key} className={`rounded border text-[9px] font-semibold hover:bg-raised ${compactMode?'h-7 w-8':'h-8 w-8'} ${track[key]?key==='arm'?'border-danger/50 text-danger':'border-primary/50 text-primary':'text-subtle'}`} aria-label={`${key} ${track.name}`} aria-pressed={track[key]} onClick={()=>toggle(key)} disabled={s.recording||s.busy}>{key==='arm'?'R':key[0].toUpperCase()}</button>)}
  </div>;
  if(compact)return <article className="surface flex h-full min-w-[158px] shrink-0 flex-col gap-2 overflow-hidden p-2">
    <div className="flex min-h-7 items-center justify-between gap-2"><button className={`min-w-0 truncate text-left text-[10px] font-semibold ${track.color}`} onClick={()=>s.selectTrack(track.id)}>{track.name}</button><span className="shrink-0 font-mono text-[9px] text-subtle">{track.gain.toFixed(1)}</span></div>
    <Meter getAnalyser={()=>engine.graphs.get(track.id)?.analyser}/>
    {controls(true)}
    <label className="flex items-center gap-2 text-[9px] text-subtle">Pan<input className="min-w-0 flex-1" type="range" min="-1" max="1" step=".01" defaultValue={track.pan} key={`${track.id}-dock-pan-${track.pan}`} onPointerUp={e=>s.updateTrack(track.id,{pan:Number(e.currentTarget.value)})} onKeyUp={e=>s.updateTrack(track.id,{pan:Number(e.currentTarget.value)})} disabled={s.recording||s.busy}/></label>
    <label className="flex items-center gap-2 text-[9px] text-subtle">Level<input className="min-w-0 flex-1" type="range" min="-60" max="12" step=".5" value={level} onPointerDown={()=>setLevel(track.gain)} onChange={e=>updateLevel(Number(e.target.value))} onPointerUp={commit} onKeyUp={commit} disabled={s.recording||s.busy}/></label>
  </article>;
  return <article className={`surface min-w-[154px] overflow-hidden ${s.selectedTrack===track.id?'border-primary/40':''}`}>
    <div className={`h-1 bg-current ${track.color}`}/>
    <button className="flex min-h-[44px] w-full items-center justify-center px-3 text-xs font-semibold hover:bg-raised" onClick={()=>s.selectTrack(track.id)}>{track.name}</button>
    <div className="space-y-4 px-4 pb-4">
      <div className="text-center text-[9px] tracking-widest text-subtle">AUDIO → MASTER</div>
      <Meter label getAnalyser={()=>engine.graphs.get(track.id)?.analyser}/>
      {controls(false)}
      <label className="field gap-1 text-center">Pan<input type="range" min="-1" max="1" step=".01" defaultValue={track.pan} key={`${track.id}-${track.pan}`} onPointerUp={e=>s.updateTrack(track.id,{pan:Number(e.currentTarget.value)})} onKeyUp={e=>s.updateTrack(track.id,{pan:Number(e.currentTarget.value)})} disabled={s.recording||s.busy}/><span className="font-mono text-[10px]">{track.pan===0?'C':`${Math.round(Math.abs(track.pan)*100)}${track.pan<0?'L':'R'}`}</span></label>
      <div className="flex justify-center gap-3">
        <label className="flex flex-col items-center gap-2"><span className="sr-only">{track.name} fader in decibels</span><input className="vertical-slider" style={{height:150}} type="range" min="-60" max="12" step=".5" value={level} onPointerDown={()=>setLevel(track.gain)} onChange={e=>updateLevel(Number(e.target.value))} onPointerUp={commit} onKeyUp={commit} disabled={s.recording||s.busy}/><span className="font-mono text-xs">{track.gain.toFixed(1)} dB</span></label>
        <div className="flex flex-col justify-between py-1 font-mono text-[9px] text-subtle" style={{height:150}}>{['+12','0','−12','−24','−48','−60'].map(n=><span key={n}>{n}</span>)}</div>
      </div>
      <button className="btn min-h-[36px] w-full px-2 text-[10px]" onClick={()=>{s.selectTrack(track.id);navigate('/vocals');}}><SlidersHorizontal size={12}/>Inserts ({track.chain.order.filter(k=>track.chain[k as 'eq']).length})</button>
    </div>
  </article>;
}
