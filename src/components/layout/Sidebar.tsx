import { useEffect,useState } from 'react';
import { NavLink } from 'react-router-dom';
import { BUILD } from '@/lib/buildInfo';
import { clampSidebarWidth } from '@/lib/workspace';
import { House,AudioLines,Mic,Scissors,MicVocal,SlidersHorizontal,WandSparkles,FolderOpen,ArrowLeftRight,Settings2,GripVertical } from 'lucide-react';
const items=[{to:'home',name:'Home',Icon:House},{to:'studio',name:'Studio',Icon:AudioLines},{to:'record',name:'Record',Icon:Mic},{to:'edit',name:'Edit',Icon:Scissors},{to:'vocals',name:'Vocals',Icon:MicVocal},{to:'mixer',name:'Mixer',Icon:SlidersHorizontal},{to:'fx',name:'FX',Icon:WandSparkles},{to:'library',name:'Library',Icon:FolderOpen},{to:'bridge',name:'Bridge',Icon:ArrowLeftRight}];
interface Props {collapsed?:boolean;width:number;onWidthChange:(width:number)=>void}
export default function Sidebar({collapsed=false,width,onWidthChange}:Props){
  const [currentWidth,setCurrentWidth]=useState(()=>clampSidebarWidth(width));
  useEffect(()=>setCurrentWidth(clampSidebarWidth(width)),[width]);
  const compact=collapsed||currentWidth<72;
  const resize=(delta:number)=>setCurrentWidth(value=>clampSidebarWidth(value+delta));
  const commit=()=>onWidthChange(currentWidth);
  return <aside className="app-sidebar relative z-30 flex shrink-0 flex-col border-r bg-panel transition-[width] duration-100" style={{width:collapsed?56:currentWidth}}>
    <NavLink to="/home" aria-label="CAM Studio home" title="CAM Studio home" className="flex h-[64px] flex-col items-center justify-center border-b text-[20px] font-bold tracking-[-.06em] text-primary">
      <span>CAM<span className="mb-3 ml-0.5 text-[8px]">®</span></span>
      {!compact&&<span className="mt-0.5 text-[8px] font-medium tracking-normal text-subtle">{BUILD.version}</span>}
    </NavLink>
    <nav aria-label="Workspaces" className="flex-1 overflow-y-auto py-3">
      {items.map(({to,name,Icon})=><NavLink key={to} to={`/${to}`} title={compact?name:undefined} aria-label={name} className={({isActive})=>`group my-1 flex min-h-[54px] flex-col items-center justify-center gap-1.5 border-l-2 border-transparent text-subtle transition-colors hover:text-foreground ${isActive?'nav-active':''}`}>
        <Icon size={19} strokeWidth={1.6}/>{!compact&&<span className="text-[10px] font-medium">{name}</span>}
      </NavLink>)}
    </nav>
    <NavLink to="/settings" title={compact?'Settings':undefined} aria-label="Settings" className={({isActive})=>`flex h-[64px] flex-col items-center justify-center gap-2 border-t text-subtle hover:text-foreground ${isActive?'text-primary':''}`}>
      <Settings2 size={19}/>{!compact&&<span className="text-[10px]">Settings</span>}
    </NavLink>
    {!collapsed&&<button
      type="button"
      className="absolute -right-[3px] top-0 z-50 flex h-full w-1 cursor-col-resize items-center justify-center bg-transparent text-transparent hover:bg-primary/30 hover:text-primary focus-visible:bg-primary/30 focus-visible:text-primary"
      role="separator"
      aria-label="Resize navigation panel"
      aria-orientation="vertical"
      aria-valuemin={64}
      aria-valuemax={240}
      aria-valuenow={currentWidth}
      title="Drag to resize navigation · use arrow keys"
      onPointerDown={e=>e.currentTarget.setPointerCapture(e.pointerId)}
      onPointerMove={e=>{if(e.buttons===1)resize(e.movementX);}}
      onPointerUp={commit}
      onPointerCancel={commit}
      onKeyDown={e=>{
        if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
          e.preventDefault();
          const next=clampSidebarWidth(currentWidth+(e.key==='ArrowRight'?12:-12));
          setCurrentWidth(next);
          onWidthChange(next);
        }else if(e.key==='Home'||e.key==='End'){
          e.preventDefault();
          const next=e.key==='Home'?64:240;
          setCurrentWidth(next);
          onWidthChange(next);
        }
      }}
      style={{touchAction:'none'}}
    ><GripVertical size={12}/></button>}
  </aside>;
}
