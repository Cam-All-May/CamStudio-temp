import { ChevronDown,Undo2,Redo2,Search,HardDrive,Check,Menu,PanelLeftClose,Maximize2,LayoutGrid,Save,RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useSession } from '@/hooks/useSession';
import { useClock } from '@/hooks/useClock';
import type { WorkspaceLayout } from '@/lib/workspace';
interface Props {
  onAction:(action:string)=>void;
  workspace:WorkspaceLayout;
  hasSavedWorkspace:boolean;
  onToggleSidebar:()=>void;
  onToggleFocus:()=>void;
  onApplyPreset:(preset:string)=>void;
  onSaveWorkspace:()=>void;
  onRestoreWorkspace:()=>boolean;
  onResetWorkspace:()=>void;
}
export default function Topbar({onAction,workspace,hasSavedWorkspace,onToggleSidebar,onToggleFocus,onApplyPreset,onSaveWorkspace,onRestoreWorkspace,onResetWorkspace}:Props){
  const s=useSession(),clock=useClock(),[menu,setMenu]=useState(false),[layoutMenu,setLayoutMenu]=useState(false);
  return <header className="relative z-40 flex h-16 shrink-0 items-center gap-3 border-b bg-panel px-3 lg:px-6">
    <div className="relative min-w-0">
      <button className="flex min-h-[44px] min-w-0 items-center gap-2 text-sm font-semibold" onClick={()=>setMenu(!menu)} aria-expanded={menu}>
        <span className="max-w-[120px] truncate lg:max-w-[300px]">{s.project.name}</span><ChevronDown size={14} className="shrink-0 text-subtle"/>
      </button>
      {menu&&<div className="absolute left-0 top-12 z-50 w-56 space-y-1 rounded-lg border bg-raised p-2 shadow-lg" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setMenu(false);}}>
        { [['New session','new'],['Open projects','home'],['Save locally','save'],['Duplicate session','save-as'],['Import audio','import'],['Export mix','export'],['Project backup (.camx)','backup'],['Help & shortcuts','help']].map(([name,a])=><button key={a} className="flex min-h-[44px] w-full items-center rounded px-3 text-left text-sm hover:bg-panel" onClick={()=>{onAction(a);setMenu(false);}}>{name}</button>)}
      </div>}
    </div>
    <div className="desktop-only flex items-center gap-1.5 text-[11px] text-subtle" role="status"><Check size={12} className={s.saveState==='Saved locally'?'text-signal':'text-subtle'}/>{s.saveState}</div>
    <div className="desktop-only mx-1 h-6 border-l"/>
    <div className="desktop-only flex">
      <button className="icon-btn" aria-label="Undo" title="Undo · Ctrl+Z" disabled={!s.canUndo||s.recording} onClick={s.undo}><Undo2 size={16}/></button>
      <button className="icon-btn" aria-label="Redo" title="Redo · Ctrl+Shift+Z" disabled={!s.canRedo||s.recording} onClick={s.redo}><Redo2 size={16}/></button>
    </div>
    <div className="ml-auto flex items-center gap-1.5">
      <span className="desktop-only mr-2 flex items-center gap-1.5 text-[10px] text-subtle"><span className={`h-1.5 w-1.5 rounded-full ${clock.context==='running'?'bg-signal':'bg-subtle'}`}/>{clock.context==='running'?'Audio ready':'Audio standby'}</span>
      <button className="icon-btn" aria-label={workspace.sidebarCollapsed?'Expand navigation':'Collapse navigation'} title={workspace.sidebarCollapsed?'Expand navigation':'Collapse navigation'} aria-pressed={workspace.sidebarCollapsed} onClick={onToggleSidebar}><PanelLeftClose size={17}/></button>
      <div className="relative">
        <button className="icon-btn" aria-label="Workspace layouts" title="Workspace layouts" aria-expanded={layoutMenu} onClick={()=>setLayoutMenu(v=>!v)}><LayoutGrid size={17}/></button>
        {layoutMenu&&<div className="absolute right-0 top-12 z-50 w-60 rounded-lg border bg-raised p-2 shadow-xl" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setLayoutMenu(false);}}>
          <p className="eyebrow px-3 pb-2 pt-1">Workspace presets</p>
          { [['Default arrangement','default'],['Editing · wide inspector','editing'],['Mixing · bottom dock','mixing'],['Compact navigation','compact'],['Focus · hide chrome','focus']].map(([label,preset])=><button key={preset} className="flex min-h-[42px] w-full items-center rounded px-3 text-left text-xs hover:bg-panel" onClick={()=>{onApplyPreset(preset);setLayoutMenu(false);}}>{label}</button>)}
          <div className="my-2 border-t"/>
          <button className="flex min-h-[42px] w-full items-center gap-2 rounded px-3 text-left text-xs hover:bg-panel" onClick={()=>{onSaveWorkspace();setLayoutMenu(false);}}><Save size={14}/>Save current layout</button>
          <button className="flex min-h-[42px] w-full items-center gap-2 rounded px-3 text-left text-xs hover:bg-panel" disabled={!hasSavedWorkspace} onClick={()=>{if(!onRestoreWorkspace())toast.error('No saved workspace layout exists on this device.');setLayoutMenu(false);}}><RotateCcw size={14}/>Restore saved layout</button>
          <button className="flex min-h-[42px] w-full items-center gap-2 rounded px-3 text-left text-xs text-subtle hover:bg-panel" onClick={()=>{onResetWorkspace();setLayoutMenu(false);}}>Restore defaults</button>
        </div>}
      </div>
      <button className="icon-btn" aria-label={workspace.focusMode?'Exit focus mode':'Enter focus mode'} title={workspace.focusMode?'Exit focus mode':'Enter focus mode'} aria-pressed={workspace.focusMode} onClick={onToggleFocus}><Maximize2 size={17}/></button>
      <button className="desktop-only flex min-h-[40px] items-center gap-2 rounded-md border px-3 text-xs text-subtle hover:text-foreground" onClick={()=>onAction('commands')}><Search size={14}/><span>Find anything</span><kbd className="ml-2 text-[10px]">Ctrl K</kbd></button>
      <span className="desktop-only flex items-center gap-1.5 border-l pl-3 text-[10px] text-subtle" title="Cloud not configured. Media is local."><HardDrive size={13}/>LOCAL</span>
      <button className="btn min-h-[36px] px-3" onClick={()=>s.save().then(()=>toast.success('Project saved and read back locally.')).catch(e=>toast.error(e.message))} disabled={s.busy||s.recording}>Save</button>
      <button className="icon-btn md:hidden" aria-label="Command menu" onClick={()=>onAction('commands')}><Menu size={20}/></button>
    </div>
  </header>;
}
