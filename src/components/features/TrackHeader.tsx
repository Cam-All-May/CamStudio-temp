import { Mic,MoreHorizontal,AudioLines,ArrowUp,ArrowDown } from 'lucide-react';
import type { DragEvent } from 'react';
import type { Track } from '@/types/project';
import { useSession } from '@/hooks/useSession';
import Meter from '@/components/features/Meter';
import { engine } from '@/lib/audio/engine';
interface Props {track:Track;index:number}
export default function TrackHeader({track,index}:Props){
  const s=useSession();
  const move=(direction:-1|1)=>{
    const target=s.project.tracks[index+direction];
    if(target)s.reorderTrack(track.id,target.id);
  };
  const startDrag=(event:DragEvent<HTMLButtonElement>)=>{
    event.dataTransfer.effectAllowed='move';
    event.dataTransfer.setData('application/x-cam-track',track.id);
    event.dataTransfer.setData('text/plain',track.id);
  };
  const drop=(event:DragEvent<HTMLDivElement>)=>{
    event.preventDefault();
    const id=event.dataTransfer.getData('application/x-cam-track')||event.dataTransfer.getData('text/plain');
    if(id)s.reorderTrack(id,track.id);
  };
  return <div
    className={`sticky left-0 z-20 flex h-[108px] w-[220px] shrink-0 flex-col justify-center border-b border-r bg-panel px-3 ${s.selectedTrack===track.id?'bg-raised':''}`}
    draggable={!s.recording&&!s.busy}
    onDragStart={startDrag}
    onDragOver={e=>e.preventDefault()}
    onDrop={drop}
    onClick={()=>s.selectTrack(track.id)}
  >
    <div className="mb-2 flex items-center gap-1.5">
      <span className={`text-[10px] font-mono ${track.color}`}>{String(index+1).padStart(2,'0')}</span>
      <button draggable={!s.recording&&!s.busy} onDragStart={startDrag} title="Drag to reorder track" className="flex min-h-[28px] min-w-0 flex-1 items-center gap-2 truncate text-left text-xs font-semibold" onClick={()=>{s.selectTrack(track.id);s.selectClip('');}}>
        <span className={track.color}><AudioLines size={13}/></span><span className="truncate">{track.name}</span>
      </button>
      <button className="icon-btn h-7 w-6" aria-label={`Move ${track.name} up`} title="Move track up" disabled={s.recording||s.busy||index===0} onClick={()=>move(-1)}><ArrowUp size={12}/></button>
      <button className="icon-btn h-7 w-6" aria-label={`Move ${track.name} down`} title="Move track down" disabled={s.recording||s.busy||index===s.project.tracks.length-1} onClick={()=>move(1)}><ArrowDown size={12}/></button>
      <button className="icon-btn h-7 w-6" aria-label={`Inspect ${track.name}`} title="Inspect track" onClick={()=>{s.selectTrack(track.id);s.selectClip('');}}><MoreHorizontal size={14}/></button>
    </div>
    <div className="mb-3 flex items-center gap-1.5">
      { [['M',track.mute,'mute'],['S',track.solo,'solo'],['R',track.arm,'arm']].map(([letter,active,key])=><button key={String(key)} className={`h-7 w-8 rounded border text-[10px] font-semibold hover:bg-background ${active?key==='arm'?'border-danger/60 bg-danger/15 text-danger':'border-primary/40 bg-primary/15 text-primary':'text-subtle'}`} title={`${key} ${track.name}`} aria-label={`${key} ${track.name}`} aria-pressed={!!active} disabled={s.recording||s.busy} onClick={e=>{e.stopPropagation();if(key==='arm')s.commit('Arm track',{tracks:s.project.tracks.map(t=>({...t,arm:t.id===track.id?!track.arm:false}))});else s.updateTrack(track.id,{[String(key)]:!active});}}>{String(letter)}</button>)}
      <span className="ml-auto font-mono text-[10px] text-subtle">{track.gain.toFixed(1)} dB</span>
    </div>
    <Meter getAnalyser={()=>engine.graphs.get(track.id)?.analyser}/>
  </div>;
}
