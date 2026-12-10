import { useState } from 'react';
import { Search,ArrowUpRight } from 'lucide-react';
import Modal from '@/components/features/Modal';
import { useSession } from '@/hooks/useSession';
interface Props {open:boolean;onClose:()=>void;onAction:(a:string)=>void}
export default function CommandPalette({open,onClose,onAction}:Props){
  const [query,setQuery]=useState('');
  const s=useSession();
  const commands=[
    ['Play / pause arrangement','play-toggle'],['Stop playback','stop-playback'],
    ['Create a new session','new'],['Save project locally','save'],['Duplicate session / Save as','save-as'],
    ['Import audio','import'],['Export stereo mix','export'],['Export project backup (.camx)','backup'],
    ['Record / stop dry take','record-toggle'],['Add audio track','add-track'],['Split selected clip at playhead','split'],
    ['Duplicate selected clip','duplicate'],['Delete selected clip','delete'],['Toggle loop','loop'],['Enable audio engine','enable'],
    ['Undo','undo'],['Redo','redo'],...['Home','Studio','Record','Edit','Vocals','Mixer','FX','Library','Bridge','Settings'].map(w=>[`Open ${w} workspace`,w.toLowerCase()]),
    ['Help, diagnostics & shortcuts','help'],
  ];
  const normalized=query.trim().toLowerCase();
  const results=commands.filter(([name])=>name.toLowerCase().includes(normalized));
  const tracks=s.project.tracks.filter(track=>track.name.toLowerCase().includes(normalized));
  return <Modal open={open} onClose={onClose} title="Command center" description="Search actions, workspaces and tracks. Enter runs the first matching command.">
    <label className="field mb-4"><span className="sr-only">Search executable commands and tracks</span><div className="flex items-center gap-3 rounded border bg-background px-3"><Search size={18} className="text-subtle"/><input autoFocus className="w-full border-0" placeholder="Search actions, workspaces or tracks…" value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&results[0]){onAction(results[0][1]);onClose();}else if(e.key==='Enter'&&!results.length&&tracks[0]){s.selectTrack(tracks[0].id);onAction('vocals');onClose();}}}/></div></label>
    <p className="eyebrow mb-2">Actions</p>
    <div className="max-h-[360px] space-y-1 overflow-y-auto">
      {results.map(([name,action])=><button key={`${name}-${action}`} className="flex min-h-[44px] w-full items-center justify-between rounded px-3 text-left text-sm hover:bg-raised" onClick={()=>{onAction(action);onClose();}}>{name}<ArrowUpRight size={13} className="text-subtle"/></button>)}
      {tracks.map(track=><button key={track.id} className="flex min-h-[44px] w-full items-center gap-3 rounded px-3 text-sm hover:bg-raised" onClick={()=>{s.selectTrack(track.id);onAction('vocals');onClose();}}><span className={track.color}>●</span>{track.name}<span className="ml-auto text-xs text-subtle">Track</span></button>)}
      {!results.length&&!tracks.length&&<p className="p-3 text-sm text-subtle">No matching action or track. Try “record”, “play” or “export”.</p>}
    </div>
    <p className="mt-4 border-t pt-3 text-[11px] text-subtle">Space plays or pauses · Enter stops · Alt + ↑ / ↓ reorders the selected track · Ctrl / Cmd + K opens this command center.</p>
  </Modal>;
}
