import { Square,Volume2,Timer,Headphones } from 'lucide-react';
import { useClock } from '@/hooks/useClock';
import { useSession } from '@/hooks/useSession';
import { useClickSettings,useTapTempo } from '@/hooks/useTransportSettings';
import { engine } from '@/lib/audio/engine';
import { time } from '@/lib/utils';
import Meter from '@/components/features/Meter';
interface Props {onAction:(a:string)=>void}
/** Desktop and tablet transport: one compact row. The phone uses PhoneTransport instead. */
export default function Transport({onAction}:Props){
 const s=useSession(),clock=useClock(),{tap,tapBpm}=useTapTempo(),click=useClickSettings(),n=Number(s.project.signature.split('/')[0]),den=Number(s.project.signature.split('/')[1]),beat=clock.time/(60/s.project.bpm*4/den),bar=Math.floor(beat/n)+1;
 const sessionControls=!engine.playbackOwner||['studio','edit','mixer','record'].includes(engine.playbackOwner);
 const source=engine.playbackContext?engine.playbackContext+' · '+engine.playbackOwner:'No active playback source';
 return <div role="toolbar" aria-label="Transport" data-app-transport className="app-transport z-30 shrink-0 border-t bg-panel">
  <div className="flex min-h-[56px] flex-wrap items-center gap-3 px-3 py-1.5 lg:px-6">
   <button className="btn min-h-[36px] border-danger/30 text-danger" onClick={()=>engine.stop()} disabled={engine.state==='STOPPED'} title="Emergency stop the active playback source. Recording capture is controlled in Record." aria-label="Emergency stop playback"><Square size={14}/><span className="transport-label">Stop playback</span></button>
   <div className="min-w-[130px]" title={source+(sessionControls?' · '+s.project.name:'')}><div className="font-mono text-lg tracking-wide numeric">{time(clock.time)}{sessionControls&&<span className="ml-2 text-xs text-subtle">{String(bar).padStart(3,'0')}.{Math.floor(beat%n)+1}</span>}</div><div className="mt-0.5 text-[9px] font-medium tracking-[.12em] text-subtle">{s.recording?'RECORDING':clock.state}{sessionControls?' · '+s.project.name:''}</div></div>
   {sessionControls&&<div className="flex items-center gap-1"><button aria-pressed={s.project.loop.enabled} className={s.project.loop.enabled?'icon-btn text-primary bg-primary/10':'icon-btn'} aria-label="Toggle arrangement loop" title="Arrangement loop" onClick={()=>s.commit('Toggle loop',{loop:{...s.project.loop,enabled:!s.project.loop.enabled}})} disabled={s.recording}><span className="text-xs">LOOP</span></button><button aria-pressed={click.metronome} className={click.metronome?'icon-btn text-primary':'icon-btn'} aria-label="Toggle metronome" title="Arrangement metronome" onClick={()=>click.setMetronome(!click.metronome)}><Timer size={17}/></button><button aria-pressed={click.countIn} className={click.countIn?'icon-btn text-primary':'icon-btn'} aria-label="Toggle count-in" title="Count-in: one bar of clicks before arrangement playback" onClick={()=>click.setCountIn(!click.countIn)}><span className="text-[10px] font-semibold">IN</span></button><input type="range" min="0" max="25" step="1" className="w-16 accent-[hsl(var(--primary))]" aria-label="Metronome level" title={`Metronome level ${Math.round(click.level*400)}%`} value={Math.round(click.level*100)} onChange={e=>click.setLevel(Number(e.target.value)/100)}/></div>}
   {sessionControls&&<label className="transport-tempo field gap-0 text-[9px] tracking-wider">BPM<input key={s.project.bpm} type="number" defaultValue={s.project.bpm} min="30" max="300" inputMode="numeric" aria-label="Tempo BPM" className="numeric w-[76px] border-0 bg-transparent p-0 font-mono text-base" onBlur={e=>{const bpm=Math.min(300,Math.max(30,Number(e.target.value)||120));if(bpm!==s.project.bpm)s.commit('Change tempo',{bpm});}} disabled={s.recording}/></label>}
   {sessionControls&&<button className="btn min-h-[44px] px-2 text-[11px] font-semibold" onClick={tap} disabled={s.recording} aria-label="Tap tempo" title="Tap at least twice to set the tempo; applied after you stop tapping">{tapBpm?<span className="numeric">{tapBpm}</span>:'TAP'}</button>}
   {sessionControls&&<label className="field gap-0 text-[9px] tracking-wider">SIGNATURE<select value={s.project.signature} className="border-0 bg-transparent p-0 font-mono text-base" onChange={e=>s.commit('Time signature',{signature:e.target.value})} disabled={s.recording}>{['4/4','3/4','6/8'].map(v=><option key={v}>{v}</option>)}</select></label>}
   <div className="ml-auto hidden w-36 lg:block"><div className="mb-2 flex items-center justify-between text-[9px] tracking-widest text-subtle"><span>MASTER</span><Volume2 size={12}/></div><Meter getAnalyser={()=>engine.master}/></div>
   <button className="icon-btn" aria-label="Audio settings" title="Audio settings" onClick={()=>onAction('settings')}><Headphones size={19}/></button>
  </div>
 </div>;
}
