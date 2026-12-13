import { NavLink } from 'react-router-dom';
import { BUILD } from '@/lib/buildInfo';
import { House,AudioLines,Mic,Scissors,MicVocal,SlidersHorizontal,WandSparkles,FolderOpen,ArrowLeftRight,Settings2,PanelLeftClose,PanelLeftOpen } from 'lucide-react';
const items=[{to:'home',name:'Home',Icon:House},{to:'studio',name:'Studio',Icon:AudioLines},{to:'record',name:'Record',Icon:Mic},{to:'edit',name:'Edit',Icon:Scissors},{to:'vocals',name:'Vocal Studio',Icon:MicVocal},{to:'mixer',name:'Mixer',Icon:SlidersHorizontal},{to:'fx',name:'Effects',Icon:WandSparkles},{to:'library',name:'Library',Icon:FolderOpen},{to:'bridge',name:'Import & Backup',Icon:ArrowLeftRight}];
interface Props{collapsed:boolean;onToggle:()=>void}
export default function Sidebar({collapsed,onToggle}:Props){
 return <aside data-desktop-sidebar data-collapsed={collapsed} className={`app-sidebar z-30 hidden shrink-0 flex-col border-r bg-panel transition-[width] duration-200 ease-out md:flex ${collapsed?'app-sidebar-collapsed':'app-sidebar-expanded'}`}>
  <div className="flex h-[68px] shrink-0 items-center justify-between border-b px-4">
   <NavLink to="/home" aria-label="CAM Studio home" className="app-brand flex min-w-0 items-center text-[20px] font-bold tracking-[-.06em] text-primary"><span>CAM<span className="mb-3 ml-0.5 text-[8px]">®</span></span><span className="app-brand-meta ml-2 mt-1 truncate text-[9px] font-medium tracking-normal text-subtle">{BUILD.version}</span></NavLink>
   <button className="sidebar-collapse-button icon-btn h-9 w-9" onClick={onToggle} aria-label={collapsed?'Expand sidebar':'Collapse sidebar'} title={collapsed?'Expand sidebar':'Collapse sidebar'}>{collapsed?<PanelLeftOpen size={17}/>:<PanelLeftClose size={17}/>}</button>
  </div>
  <div className="sidebar-section-label px-5 pb-2 pt-5"><p className="eyebrow">Workspace</p></div>
  <nav aria-label="Workspaces" className="flex-1 overflow-y-auto overscroll-contain py-3 md:px-2 lg:px-3">{items.map(({to,name,Icon})=><NavLink key={to} to={`/${to}`} title={collapsed?name:undefined} className={({isActive})=>`app-nav-link group my-1 flex min-h-[48px] items-center justify-center gap-3 rounded-xl border border-transparent px-3 text-subtle transition-colors hover:bg-raised hover:text-foreground ${collapsed?'sidebar-link-collapsed':'sidebar-link-expanded'} ${isActive?'nav-active':''}`}><Icon size={19} strokeWidth={1.7}/><span className="sidebar-link-label text-[13px] font-medium">{name}</span></NavLink>)}</nav>
  <NavLink to="/settings" title={collapsed?'Settings':undefined} className={({isActive})=>`app-settings-link flex min-h-[58px] shrink-0 items-center justify-center gap-3 border-t px-4 text-subtle hover:bg-raised hover:text-foreground ${collapsed?'sidebar-link-collapsed':'sidebar-link-expanded'} ${isActive?'text-primary':''}`}><Settings2 size={19}/><span className="sidebar-link-label text-[13px]">Settings</span></NavLink>
 </aside>;
}
