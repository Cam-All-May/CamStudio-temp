import { useRef,useState } from 'react';
import { Plus,Import,Scissors,Copy,Magnet,ZoomIn,ZoomOut,Flag,AudioLines,MousePointer2,Maximize } from 'lucide-react';
import { toast } from 'sonner';
import { useSession } from '@/hooks/useSession';
import { useClock } from '@/hooks/useClock';
import { engine } from '@/lib/audio/engine';
import { uid,download } from '@/lib/utils';
import ClipRegion from '@/components/features/ClipRegion';
import TrackHeader from '@/components/features/TrackHeader';
import Modal from '@/components/features/Modal';
interface Props {onAction:(a:string)=>void;workspace:'studio'|'edit'}
export default function Timeline({onAction,workspace}:Props){
  const s=useSession(),clock=useClock();
  const [zoom,setZoom]=useState(1),[snap,setSnap]=useState(true),[menu,setMenu]=useState<{x:number;y:number}|null>(null);
  const [markerOpen,setMarkerOpen]=useState(false),[markerName,setMarkerName]=useState('Verse');
  const viewport=useRef<HTMLDivElement>(null);
  const pps=40*zoom;
  const denominator=Number(s.project.signature.split('/')[1])||4;
  const numerator=Number(s.project.signature.split('/')[0])||4;
  const beat=60/s.project.bpm*4/denominator,bar=beat*numerator;
  const end=Math.max(20,...s.project.clips.map(c=>c.start+c.duration+4));
  const width=Math.max(320,(viewport.current?.clientWidth??1000)-220,end*pps),bars=Math.ceil(width/(pps*bar));
  const selected=s.project.clips.find(c=>c.id===s.selectedClip);
  const addMarker=()=>{
    const name=markerName.trim().replace(/\s+/g,' ').slice(0,100);
    if(!name){toast.warning('Enter a marker name.');return;}
    s.commit('Add marker',{markers:[...s.project.markers,{id:uid(),name,time:Math.max(0,engine.time)}]});
    setMarkerOpen(false);
    setMarkerName('Verse');
  };
  const fitTimeline=()=>{
    const available=Math.max(320,(viewport.current?.clientWidth||800)-240);
    setZoom(Math.max(.25,Math.min(4,available/(Math.max(20,end)*40))));
  };
  return <>
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border bg-panel">
      <div className="flex h-[52px] shrink-0 items-center gap-1 border-b px-3">
        <span className="mr-2 flex items-center gap-2 text-xs font-medium text-subtle"><MousePointer2 size={14}/>Arrange</span>
        <button className="icon-btn" aria-label="Add audio track" title="Add audio track" onClick={s.addTrack} disabled={s.recording||s.busy}><Plus size={16}/></button>
        <button className="icon-btn" aria-label="Import audio" title="Import audio" onClick={()=>onAction('import')} disabled={s.busy||s.recording}><Import size={16}/></button>
        <span className="mx-1 h-5 border-l"/>
        <button className="icon-btn" aria-label="Split selected clip" title="Split at playhead · S" onClick={s.split} disabled={s.recording||!selected}><Scissors size={16}/></button>
        <button className="icon-btn" aria-label="Duplicate clip" title="Duplicate clip" onClick={s.duplicate} disabled={s.recording||!selected}><Copy size={16}/></button>
        <button className={`icon-btn ${snap?'text-primary':''}`} title="Snap to sixteenth-note grid" aria-label="Toggle grid snap" aria-pressed={snap} onClick={()=>setSnap(!snap)}><Magnet size={16}/></button>
        <span className="desktop-only ml-1 text-[10px] text-subtle">{snap?'1/16 grid':'Free'}</span>
        <div className="ml-auto flex items-center">
          <button className="icon-btn" aria-label="Add marker" title="Add marker at playhead" onClick={()=>setMarkerOpen(true)} disabled={s.recording}><Flag size={15}/></button>
          <button className="icon-btn" aria-label="Zoom out" title="Zoom out" onClick={()=>setZoom(z=>Math.max(.25,z/1.25))}><ZoomOut size={15}/></button>
          <span className="w-10 text-center font-mono text-[9px] text-subtle">{zoom.toFixed(2)}×</span>
          <button className="icon-btn" aria-label="Zoom in" title="Zoom in" onClick={()=>setZoom(z=>Math.min(4,z*1.25))}><ZoomIn size={15}/></button>
          <button className="icon-btn" aria-label="Fit timeline to window" title="Fit timeline to window" onClick={fitTimeline}><Maximize size={14}/></button>
        </div>
      </div>
      <div ref={viewport} className="relative min-h-0 flex-1 overflow-auto" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();void s.importFiles(e.dataTransfer.files);}}>
        <div style={{width:220+width,minHeight:'100%'}}>
          <div className="sticky top-0 z-30 flex h-11 border-b bg-panel">
            <div className="sticky left-0 z-40 flex w-[220px] shrink-0 items-center justify-between border-r bg-panel px-4"><span className="eyebrow">Tracks</span><span className="text-[10px] text-subtle">BARS / BEATS</span></div>
            <div className="relative flex" style={{width}}>
              {Array.from({length:bars},(_,i)=><button key={i} className="relative h-11 shrink-0 border-r pl-2 pt-2 text-left font-mono text-[10px] text-subtle hover:bg-raised" style={{width:bar*pps}} onClick={()=>engine.seek(i*bar,workspace)} aria-label={`Seek to bar ${i+1}`} disabled={s.recording}>{String(i+1).padStart(2,'0')}<span className="absolute bottom-1 left-2 text-[8px] opacity-60">{(i*bar).toFixed(1)}s</span></button>)}
              {s.project.markers.map(m=><button key={m.id} className="absolute top-0 z-10 h-5 max-w-[120px] truncate rounded-b bg-primary/15 px-1 text-[9px] text-primary" style={{left:m.time*pps}} title={m.name+' · click to seek · right-click to delete'} onClick={()=>engine.seek(m.time,workspace)} onContextMenu={e=>{e.preventDefault();s.commit('Remove marker',{markers:s.project.markers.filter(x=>x.id!==m.id)});toast.info('Marker removed. Undo restores it.');}}>{m.name}</button>)}
            </div>
          </div>
          <div className="relative">
            {s.project.tracks.map((track,i)=><div key={track.id} className="flex">
              <TrackHeader track={track} index={i}/>
              <div className="timeline-grid relative h-[108px] border-b" style={{width,'--beat-width':`${beat*pps}px`} as React.CSSProperties} onDoubleClick={e=>{if(e.target===e.currentTarget&&!s.recording)engine.seek((e.clientX-e.currentTarget.getBoundingClientRect().left)/pps,workspace);}}>
                {s.project.clips.filter(c=>c.trackId===track.id).map(c=><ClipRegion key={c.id} clip={c} asset={s.assets.get(c.assetId)} pps={pps} snap={snap} color={track.color} onMenu={(x,y)=>setMenu({x,y})}/>)}
              </div>
            </div>)}
            {s.project.loop.enabled&&<div className="pointer-events-none absolute inset-y-0 border-x border-primary/30 bg-primary/5" style={{left:220+s.project.loop.start*pps,width:(s.project.loop.end-s.project.loop.start)*pps}}/>}
            <div className="pointer-events-none absolute inset-y-0 z-20 w-px bg-primary" style={{left:220+clock.time*pps}}><span className="absolute -top-2 -left-1 h-2 w-2 rotate-45 bg-primary"/></div>
            {!s.project.clips.length&&<div className="absolute left-[240px] right-6 top-16 z-10 flex max-w-xl flex-col items-center rounded-lg border border-dashed bg-background/90 p-8 text-center"><AudioLines size={28} strokeWidth={1} className="mb-4 text-primary"/><h2 className="text-xl font-semibold tracking-tight">Make room for your next idea.</h2><p className="mb-5 mt-2 max-w-sm text-sm leading-relaxed text-subtle">Drop an audio file into the timeline, or arm a track and capture your first take. Your sound stays yours.</p><div className="flex gap-2"><button className="btn-primary" onClick={()=>onAction('import')} disabled={s.busy}><Import size={15}/>Import audio</button><button className="btn" onClick={()=>onAction('record')} disabled={s.busy||s.recording}>Set up recording</button></div><button className="mt-5 min-h-[44px] text-xs text-subtle underline underline-offset-4 hover:text-primary" onClick={()=>onAction('demo')} disabled={s.busy}>Explore an original synthetic demo</button></div>}
          </div>
          <button className="sticky left-0 flex h-14 w-[220px] items-center gap-2 px-4 text-[11px] text-subtle hover:text-primary" onClick={s.addTrack} disabled={s.recording||s.busy}><Plus size={14}/>Add audio track</button>
        </div>
      </div>
      <div className="flex h-8 shrink-0 items-center justify-between border-t px-4 text-[10px] text-subtle"><span>{s.project.tracks.length} tracks <span className="mx-2">·</span>{s.project.clips.length} clips</span><span>Drag clips to move · drag track headers to reorder · double-click grid to seek</span></div>
      {menu&&<div className="fixed z-50 w-52 rounded-lg border bg-raised p-2 shadow-lg" style={{left:Math.max(8,Math.min(menu.x,window.innerWidth-220)),top:Math.max(8,Math.min(menu.y,window.innerHeight-330))}} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setMenu(null);}}>
        {[['Split at playhead',()=>s.split()],['Duplicate',()=>s.duplicate()],['Lock / unlock',()=>selected&&s.updateClip(selected.id,{locked:!selected.locked})],['Download original source',()=>{const asset=selected&&s.assets.get(selected.assetId);if(asset)download(asset.blob,asset.name);}],['Remove clip (source kept)',()=>s.deleteClip()]].map(([name,fn])=><button key={String(name)} autoFocus={name==='Split at playhead'} className="min-h-[44px] w-full rounded px-3 text-left text-xs hover:bg-panel" onClick={()=>{(fn as ()=>void)();setMenu(null);}}>{String(name)}</button>)}
        <button className="min-h-[36px] w-full text-xs text-subtle" onClick={()=>setMenu(null)}>Close menu</button>
      </div>}
    </section>
    <Modal open={markerOpen} onClose={()=>setMarkerOpen(false)} title="Add timeline marker" description="Create a named navigation point at the current playhead position.">
      <form onSubmit={e=>{e.preventDefault();addMarker();}}>
        <label className="field"><span>Marker name</span><input autoFocus maxLength={100} value={markerName} onChange={e=>setMarkerName(e.target.value)} placeholder="Verse, chorus, bridge…"/></label>
        <div className="mt-5 flex justify-end gap-2"><button type="button" className="btn" onClick={()=>setMarkerOpen(false)}>Cancel</button><button type="submit" className="btn-primary" disabled={!markerName.trim()}>Add marker</button></div>
      </form>
    </Modal>
  </>;
}
