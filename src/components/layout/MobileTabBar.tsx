import { useEffect,useState } from 'react';
import { NavLink } from 'react-router-dom';
import { House,AudioLines,Mic,SlidersHorizontal,FolderOpen,Plus,Play,Pause,FileDown,Save } from 'lucide-react';
import { toast } from 'sonner';
import { useSession } from '@/hooks/useSession';
import { engine } from '@/lib/audio/engine';
interface Props{onAction:(action:string)=>void}
const tabs=[{to:'/home',name:'Home',Icon:House},{to:'/studio',name:'Studio',Icon:AudioLines},{to:'/record',name:'Record',Icon:Mic},{to:'/mixer',name:'Mixer',Icon:SlidersHorizontal},{to:'/library',name:'Library',Icon:FolderOpen}];
export default function MobileTabBar({onAction}:Props){
 const s=useSession(),[playState,setPlayState]=useState(engine.state);
 useEffect(()=>engine.subscribe(()=>setPlayState(engine.state)),[]);
 const togglePlayback=()=>{if(s.recording||s.busy||playState==='PREPARING')return;if(engine.state==='PLAYING'){engine.pause();return;}void engine.play(s.project,engine.position,{owner:'studio',label:'Studio arrangement'}).catch(error=>toast.error(error instanceof Error?error.message:'Unable to start playback.'));};
 return <>
  <div className="mobile-edge-actions" aria-label="Quick actions">
   <button className="mobile-edge-action mobile-play-action" onClick={togglePlayback} disabled={s.recording||s.busy||playState==='PREPARING'} aria-label={playState==='PLAYING'?'Pause session':'Play session'} title={playState==='PLAYING'?'Pause session':'Play session'}>{playState==='PLAYING'?<Pause size={19}/>:<Play size={19} fill="currentColor"/>}<span>{playState==='PLAYING'?'Pause':'Play'}</span></button>
   <button className="mobile-edge-action mobile-save-action" onClick={()=>s.save().then(()=>toast.success('Project saved and verified locally.')).catch(error=>toast.error(error instanceof Error?error.message:'Unable to save project.'))} disabled={s.recording||s.busy} aria-label="Save project" title="Save project"><Save size={18}/><span>Save</span></button>
   <button className="mobile-edge-action mobile-export-action" onClick={()=>onAction('export')} disabled={s.recording||s.busy} aria-label="Export mix" title="Export mix"><FileDown size={18}/><span>Export</span></button>
  </div>
  <div className="desktop-edge-actions" aria-label="Primary actions">
   <button className="desktop-edge-action desktop-play-action" onClick={togglePlayback} disabled={s.recording||s.busy||playState==='PREPARING'} aria-label={playState==='PLAYING'?'Pause session':'Play session'} title={playState==='PLAYING'?'Pause session':'Play session'}>{playState==='PLAYING'?<Pause size={18}/>:<Play size={18} fill="currentColor"/>}<span>{playState==='PLAYING'?'Pause':'Play'}</span></button>
   <button className="desktop-edge-action" onClick={()=>s.save().then(()=>toast.success('Project saved and verified locally.')).catch(error=>toast.error(error instanceof Error?error.message:'Unable to save project.'))} disabled={s.recording||s.busy} aria-label="Save project" title="Save project"><Save size={18}/><span>Save</span></button>
   <button className="desktop-edge-action" onClick={()=>onAction('export')} disabled={s.recording||s.busy} aria-label="Export mix" title="Export mix"><FileDown size={18}/><span>Export</span></button>
  </div>
  <nav className="mobile-tab-bar" aria-label="Main navigation">
   {tabs.slice(0,2).map(({to,name,Icon})=><NavLink key={to} to={to} className={({isActive})=>`mobile-tab-link ${isActive?'active':''}`}><Icon size={20} strokeWidth={1.8}/><span>{name}</span></NavLink>)}
   <button className="mobile-tab-new" onClick={()=>onAction('new')} aria-label="New project" title="New project"><Plus size={23}/></button>
   {tabs.slice(2).map(({to,name,Icon})=><NavLink key={to} to={to} className={({isActive})=>`mobile-tab-link ${isActive?'active':''}`}><Icon size={20} strokeWidth={1.8}/><span>{name}</span></NavLink>)}
  </nav>
 </>;
}
