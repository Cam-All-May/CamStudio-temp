import { useEffect,useState } from 'react';
import { Pause,Play,Square } from 'lucide-react';
import { toast } from 'sonner';
import { engine,hasPlayableContent } from '@/lib/audio/engine';
import type { PlaybackIntent } from '@/lib/audio/engine';
import type { Project } from '@/types/project';
interface Props { workspace:string; label:string; project:Project|null; trackIds?:string[]; clipIds?:string[]; startAt?:number; normalizeClipStart?:boolean; compact?:boolean; confirmReplace?:boolean }
export default function WorkspaceTransport({workspace,label,project,trackIds,clipIds,startAt,normalizeClipStart=false,compact=false,confirmReplace=false}:Props){
 const [snapshot,setSnapshot]=useState({state:engine.state,owner:engine.playbackOwner});
 useEffect(()=>engine.subscribe(()=>setSnapshot({state:engine.state,owner:engine.playbackOwner})),[]);
 const playable=hasPlayableContent(project);
 const owned=snapshot.owner===workspace,playing=owned&&snapshot.state==='PLAYING',preparing=owned&&snapshot.state==='PREPARING',paused=owned&&snapshot.state==='PAUSED';
 const intent:PlaybackIntent={owner:workspace,label,trackIds,clipIds,normalizeClipStart};
 const play=()=>{if(!project||!playable){toast.info('Add an audio clip or MIDI notes before previewing.');return;}if(playing){engine.pause(workspace);return;}if(confirmReplace&&!owned&&engine.playbackOwner&&['PLAYING','PREPARING','PAUSED'].includes(engine.state)){const current=engine.playbackContext||'the active audio source';if(!window.confirm(`Stop ${current} and audition ${label}?`))return;}const position=owned?engine.position:(startAt??engine.position);void engine.play(project,position,intent).catch(e=>toast.error(e instanceof Error?e.message:'Playback could not start.'));};
 const stop=()=>engine.stop(true,workspace);
 return <div className="workspace-transport flex items-center gap-2" aria-label={label}>
  <button className={compact?'btn min-h-[36px] px-3':'btn-primary min-h-[40px]'} onClick={play} disabled={!playable||preparing} title={playing?'Pause this workspace source':paused?'Resume this workspace source':'Play this workspace source'} aria-label={playing?'Pause '+label:'Play '+label}>{playing?<Pause size={14}/>:<Play size={14}/>}<span className="wt-label">{preparing?'Preparing…':playing?'Pause':paused?'Resume':'Play'}</span></button>
  <button className="btn min-h-[36px] px-3" onClick={stop} disabled={!owned||snapshot.state==='STOPPED'} title={'Stop '+label} aria-label={'Stop '+label}><Square size={13}/><span className="wt-label">Stop</span></button>
  <span className={compact?"wt-status hidden sm:inline text-[10px] text-subtle":"wt-status text-[10px] text-subtle"} role="status">{owned?snapshot.state:'Workspace source'}</span>
 </div>;
}