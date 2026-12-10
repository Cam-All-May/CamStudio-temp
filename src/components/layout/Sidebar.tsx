import { NavLink } from 'react-router-dom';
import { BUILD } from '@/lib/buildInfo';
import { House,AudioLines,Mic,Scissors,MicVocal,SlidersHorizontal,WandSparkles,FolderOpen,ArrowLeftRight,Settings2 } from 'lucide-react';
const items=[{to:'home',name:'Home',Icon:House},{to:'studio',name:'Studio',Icon:AudioLines},{to:'record',name:'Record',Icon:Mic},{to:'edit',name:'Edit',Icon:Scissors},{to:'vocals',name:'Vocals',Icon:MicVocal},{to:'mixer',name:'Mixer',Icon:SlidersHorizontal},{to:'fx',name:'FX',Icon:WandSparkles},{to:'library',name:'Library',Icon:FolderOpen},{to:'bridge',name:'Bridge',Icon:ArrowLeftRight}];
export default function Sidebar({collapsed=false}:{collapsed?:boolean}){
  return <aside className={`app-sidebar z-30 flex shrink-0 flex-col border-r bg-panel transition-[width] duration-150 ${collapsed?'w-14':'w-16 md:w-[76px]'}`}>
    <NavLink to="/home" aria-label="CAM Studio home" title="CAM Studio home" className="flex h-[64px] flex-col items-center justify-center border-b text-[20px] font-bold tracking-[-.06em] text-primary">
      <span>CAM<span className="mb-3 ml-0.5 text-[8px]">®</span></span>
      {!collapsed&&<span className="mt-0.5 text-[8px] font-medium tracking-normal text-subtle">{BUILD.version}</span>}
    </NavLink>
    <nav aria-label="Workspaces" className="flex-1 overflow-y-auto py-3">
      {items.map(({to,name,Icon})=><NavLink key={to} to={`/${to}`} title={collapsed?name:undefined} aria-label={name} className={({isActive})=>`group my-1 flex min-h-[54px] flex-col items-center justify-center gap-1.5 border-l-2 border-transparent text-subtle transition-colors hover:text-foreground ${isActive?'nav-active':''}`}>
        <Icon size={19} strokeWidth={1.6}/>{!collapsed&&<span className="text-[10px] font-medium">{name}</span>}
      </NavLink>)}
    </nav>
    <NavLink to="/settings" title={collapsed?'Settings':undefined} aria-label="Settings" className={({isActive})=>`flex h-[64px] flex-col items-center justify-center gap-2 border-t text-subtle hover:text-foreground ${isActive?'text-primary':''}`}>
      <Settings2 size={19}/>{!collapsed&&<span className="text-[10px]">Settings</span>}
    </NavLink>
  </aside>;
}
