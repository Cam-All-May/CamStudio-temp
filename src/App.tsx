import { lazy,Suspense,useEffect,useState } from 'react';
import { Routes,Route,Navigate } from 'react-router-dom';
import { Toaster,toast } from 'sonner';
import { useSession } from '@/hooks/useSession';
import { useTheme } from '@/hooks/useTheme';
import { useAppActions } from '@/hooks/useAppActions';
import { useShortcuts } from '@/hooks/useShortcuts';
import Sidebar from '@/components/layout/Sidebar';
import Topbar from '@/components/layout/Topbar';
import Transport from '@/components/layout/Transport';
import NewProjectDialog from '@/components/features/NewProjectDialog';
import ExportDialog from '@/components/features/ExportDialog';
import CommandPalette from '@/components/features/CommandPalette';
import HelpDialog from '@/components/features/HelpDialog';
import Modal from '@/components/features/Modal';
import { DEFAULT_WORKSPACE_LAYOUT,readWorkspaceLayout,readSavedWorkspaceLayout,writeWorkspaceLayout,saveWorkspaceLayout,type WorkspaceLayout } from '@/lib/workspace';
const Home=lazy(()=>import('@/pages/Home')),Studio=lazy(()=>import('@/pages/Studio')),Record=lazy(()=>import('@/pages/Record')),Vocals=lazy(()=>import('@/pages/Vocals')),Mixer=lazy(()=>import('@/pages/Mixer')),Effects=lazy(()=>import('@/pages/Effects')),Library=lazy(()=>import('@/pages/Library')),Bridge=lazy(()=>import('@/pages/Bridge')),Settings=lazy(()=>import('@/pages/Settings')),NotFound=lazy(()=>import('@/pages/NotFound'));

export default function App(){
  const s=useSession(),a=useAppActions();
  const [workspace,setWorkspace]=useState<WorkspaceLayout>(()=>readWorkspaceLayout());
  const [hasSavedWorkspace,setHasSavedWorkspace]=useState(()=>!!readSavedWorkspaceLayout());
  useTheme();
  useShortcuts(a.onAction);
  useEffect(()=>{
    const sync=(event:Event)=>{const detail=(event as CustomEvent<WorkspaceLayout>).detail;if(detail)setWorkspace(detail);};
    window.addEventListener('cam-workspace-layout-change',sync);
    return()=>window.removeEventListener('cam-workspace-layout-change',sync);
  },[]);
  useEffect(()=>{
    document.documentElement.dataset.density=localStorage.getItem('cam-density')||'compact';
    document.documentElement.classList.toggle('reduced',localStorage.getItem('cam-low-power')==='true');
  },[]);
  const applyWorkspace=(next:WorkspaceLayout)=>{
    const safe=writeWorkspaceLayout(next);
    setWorkspace(safe);
    window.dispatchEvent(new CustomEvent<WorkspaceLayout>('cam-workspace-layout-change',{detail:safe}));
  };
  const saveWorkspace=()=>{
    saveWorkspaceLayout(workspace);
    setHasSavedWorkspace(true);
    toast.success('Workspace layout saved on this device.');
  };
  const restoreWorkspace=()=>{
    const saved=readSavedWorkspaceLayout();
    if(!saved)return false;
    applyWorkspace(saved);
    toast.success('Saved workspace restored.');
    return true;
  };
  const applyPreset=(preset:string)=>{
    if(preset==='editing')applyWorkspace({...DEFAULT_WORKSPACE_LAYOUT,inspectorWidth:340});
    else if(preset==='mixing')applyWorkspace({...DEFAULT_WORKSPACE_LAYOUT,inspectorVisible:false,mixerVisible:true,mixerHeight:280});
    else if(preset==='focus')applyWorkspace({...DEFAULT_WORKSPACE_LAYOUT,sidebarCollapsed:true,focusMode:true,inspectorVisible:false,mixerVisible:false});
    else if(preset==='compact')applyWorkspace({...DEFAULT_WORKSPACE_LAYOUT,sidebarCollapsed:true,inspectorWidth:260});
    else applyWorkspace({...DEFAULT_WORKSPACE_LAYOUT});
  };
  const resetWorkspace=()=>{
    applyWorkspace({...DEFAULT_WORKSPACE_LAYOUT});
    toast.success('Default workspace restored.');
  };
  return <div className="flex h-[100dvh] min-h-[540px] overflow-hidden bg-background">
    {!workspace.focusMode&&<Sidebar collapsed={workspace.sidebarCollapsed} width={workspace.sidebarWidth} onWidthChange={width=>applyWorkspace({...workspace,sidebarWidth:width})}/>}
    <div className="flex min-w-0 flex-1 flex-col">
      <Topbar
        onAction={a.onAction}
        workspace={workspace}
        hasSavedWorkspace={hasSavedWorkspace}
        onToggleSidebar={()=>applyWorkspace({...workspace,sidebarCollapsed:!workspace.sidebarCollapsed})}
        onToggleFocus={()=>applyWorkspace({...workspace,focusMode:!workspace.focusMode})}
        onApplyPreset={applyPreset}
        onSaveWorkspace={saveWorkspace}
        onRestoreWorkspace={restoreWorkspace}
        onResetWorkspace={resetWorkspace}
      />
      {a.working&&<div className="shrink-0 border-b bg-primary/10 px-6 py-2 text-xs text-primary" role="status">{a.working} Indeterminate progress; original files remain unchanged.</div>}
      <main className="workspace min-h-0 flex-1 overflow-hidden">
        <Suspense fallback={<div className="flex h-full items-center justify-center text-sm text-subtle">Opening workspace…</div>}>
          <Routes>
            <Route path="/" element={<Navigate to="/studio" replace/>}/>
            <Route path="/home" element={<Home onAction={a.onAction}/>}/>
            <Route path="/studio" element={<Studio onAction={a.onAction}/>}/>
            <Route path="/edit" element={<Studio editing onAction={a.onAction}/>}/>
            <Route path="/record" element={<Record onAction={a.onAction}/>}/>
            <Route path="/vocals" element={<Vocals onAction={a.onAction}/>}/>
            <Route path="/mixer" element={<Mixer onAction={a.onAction}/>}/>
            <Route path="/fx" element={<Effects onAction={a.onAction}/>}/>
            <Route path="/library" element={<Library onAction={a.onAction}/>}/>
            <Route path="/bridge" element={<Bridge onAction={a.onAction}/>}/>
            <Route path="/settings" element={<Settings onAction={a.onAction}/>}/>
            <Route path="*" element={<NotFound/>}/>
          </Routes>
        </Suspense>
      </main>
      {!workspace.focusMode&&<Transport onAction={a.onAction}/>}
    </div>
    <input type="file" multiple accept="audio/*,.wav,.mp3,.flac,.m4a,.ogg,.webm" className="hidden" ref={a.audioInput} onChange={e=>{if(e.target.files)void s.importFiles(e.target.files);e.target.value='';}}/>
    <input type="file" accept=".camx,.zip" className="hidden" ref={a.packageInput} onChange={e=>{void a.importPackage(e.target.files?.[0]);e.target.value='';}}/>
    <NewProjectDialog open={a.dialog==='new'} template={a.template} onClose={a.close} onCreated={()=>a.onAction('studio')}/>
    {a.dialog==='export'&&<ExportDialog open selected={a.exportSelected} onClose={a.close}/>}
    <CommandPalette open={a.dialog==='commands'} onClose={a.close} onAction={a.onAction}/>
    <HelpDialog open={a.dialog==='help'} onClose={a.close}/>
    <Modal open={a.dialog==='demo'} onClose={a.close} title="Create a separate demo session?" description="CAM Studio will save your current project, then create a new session using original synthesized tones. Your existing project and recordings remain unchanged.">
      <div className="flex justify-end gap-2"><button className="btn" onClick={a.close}>Cancel</button><button className="btn-primary" onClick={()=>a.onAction('create-demo')} disabled={s.busy||s.recording}>Create demo session</button></div>
    </Modal>
    <Toaster position="top-right" toastOptions={{style:{background:'hsl(var(--raised))',color:'hsl(var(--foreground))',border:'1px solid hsl(var(--border))'}}}/>
  </div>;
}
