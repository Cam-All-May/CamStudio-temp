import { NavLink } from 'react-router-dom';
import { House,AudioLines,Mic,SlidersHorizontal,FolderOpen,Plus } from 'lucide-react';
interface Props{onAction:(action:string)=>void}
const tabs=[{to:'/home',name:'Home',Icon:House},{to:'/studio',name:'Studio',Icon:AudioLines},{to:'/record',name:'Record',Icon:Mic},{to:'/mixer',name:'Mixer',Icon:SlidersHorizontal},{to:'/library',name:'Library',Icon:FolderOpen}];
/** Phone navigation only. Play, Save and Export live in PhoneTransport (phone) and the Topbar (tablet and desktop). */
export default function MobileTabBar({onAction}:Props){
 return <nav className="mobile-tab-bar" aria-label="Main navigation">
  {tabs.slice(0,2).map(({to,name,Icon})=><NavLink key={to} to={to} className={({isActive})=>`mobile-tab-link ${isActive?'active':''}`}><Icon size={20} strokeWidth={1.8}/><span>{name}</span></NavLink>)}
  <button className="mobile-tab-new" onClick={()=>onAction('new')} aria-label="New project" title="New project"><Plus size={23}/></button>
  {tabs.slice(2).map(({to,name,Icon})=><NavLink key={to} to={to} className={({isActive})=>`mobile-tab-link ${isActive?'active':''}`}><Icon size={20} strokeWidth={1.8}/><span>{name}</span></NavLink>)}
 </nav>;
}
