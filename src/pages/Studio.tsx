import { Mic,Headphones,PanelRightClose,Save,Scissors,GripVertical } from 'lucide-react';
import { useEffect,useState } from 'react';
import { useSession } from '@/hooks/useSession';
import Timeline from '@/components/features/Timeline';
import Inspector from '@/components/features/Inspector';
import WorkspaceTransport from '@/components/features/WorkspaceTransport';
import { clampInspectorWidth } from '@/lib/projectLibrary';
import { readWorkspaceLayout,writeWorkspaceLayout,type WorkspaceLayout } from '@/lib/workspace';
interface Props {onAction:(a:string)=>void;editing?:boolean}
export default function Studio({onAction,editing=false}:Props){
  const s=useSession();
  const [inspector,setInspector]=useState(()=>localStorage.getItem('cam-inspector')!=='false');
  const [inspectorWidth,setInspectorWidth]=useState(()=>clampInspectorWidth(Number(localStorage.getItem('cam-inspector-width')||280)));
  useEffect(()=>{
    const apply=(event:Event)=>{
      const detail=(event as CustomEvent<WorkspaceLayout>).detail;
      if(!detail)return;
      setInspector(detail.inspectorVisible);
      setInspectorWidth(clampInspectorWidth(detail.inspectorWidth));
    };
    window.addEventListener('cam-workspace-layout-change',apply);
    return()=>window.removeEventListener('cam-workspace-layout-change',apply);
  },[]);
  const persistWorkspace=(patch:Partial<WorkspaceLayout>)=>{
    const current=readWorkspaceLayout();
    const next=writeWorkspaceLayout({...current,...patch});
    window.dispatchEvent(new CustomEvent<WorkspaceLayout>('cam-workspace-layout-change',{detail:next}));
  };
  const resize=(delta:number)=>setInspectorWidth(width=>clampInspectorWidth(width+delta));
  const persistWidth=()=>persistWorkspace({inspectorWidth});
  const toggleInspector=()=>{
    const next=!inspector;
    setInspector(next);
    persistWorkspace({inspectorVisible:next});
  };
  return <div className="flex h-full min-h-0 flex-col p-3 md:p-5 lg:p-6">
    <div className="mb-5 flex shrink-0 items-center justify-between gap-3">
      <div className="min-w-0"><div className="eyebrow mb-1">{editing?'Non-destructive editing':'Your sound. Your studio.'}</div><h1 className="truncate text-2xl font-semibold tracking-tight">{editing?'Edit session':'Session studio'}<span className="ml-3 rounded border px-2 py-0.5 align-middle text-[9px] font-medium tracking-wider text-subtle">LOCAL</span></h1></div>
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <WorkspaceTransport workspace={editing?'edit':'studio'} label={editing?'Edit arrangement':'Studio arrangement'} project={s.project}/>
        {editing&&<button className="btn" onClick={()=>onAction('save')} disabled={s.recording||s.busy}><Save size={14}/>Save session</button>}
        <button className="desktop-only btn" onClick={()=>onAction(editing?'studio':'edit')}><Scissors size={14}/>{editing?'Back to Studio':'Edit session'}</button>
        <button className="desktop-only btn" onClick={()=>onAction('record')} disabled={s.recording||s.busy}><Mic size={14}/>Record a take</button>
        <button className="desktop-only btn" onClick={()=>onAction('mixer')}><Headphones size={14}/>Mixer</button>
        <button className="icon-btn" title={inspector?'Hide inspector':'Show inspector'} aria-label={inspector?'Hide inspector':'Show inspector'} aria-pressed={inspector} onClick={toggleInspector}><PanelRightClose size={18}/></button>
      </div>
    </div>
    <div className="mb-3 rounded border border-primary/20 bg-primary/5 px-3 py-2 text-xs text-subtle md:hidden">Mobile is for playback, file review and quick takes. Precision editing needs a desktop.</div>
    <div className="flex min-h-0 flex-1 gap-0">
      <Timeline onAction={onAction} workspace={editing?'edit':'studio'}/>
      {inspector&&<>
        <button
          type="button"
          className="desktop-only mx-1 flex w-3 shrink-0 cursor-col-resize touch-none items-center justify-center rounded text-subtle hover:bg-primary/10 hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
          role="separator"
          aria-label="Resize inspector panel"
          aria-controls="studio-inspector"
          aria-orientation="vertical"
          aria-valuemin={220}
          aria-valuemax={420}
          aria-valuenow={inspectorWidth}
          title="Drag to resize · use arrow keys"
          onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);}}
          onPointerMove={e=>{if(e.buttons===1)resize(-e.movementX);}}
          onPointerUp={persistWidth}
          onPointerCancel={persistWidth}
          onKeyDown={e=>{
            if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
              e.preventDefault();
              const next=clampInspectorWidth(inspectorWidth+(e.key==='ArrowLeft'?16:-16));
              setInspectorWidth(next);
              persistWorkspace({inspectorWidth:next});
            }else if(e.key==='Home'||e.key==='End'){
              e.preventDefault();
              const next=e.key==='Home'?220:420;
              setInspectorWidth(next);
              persistWorkspace({inspectorWidth:next});
            }
          }}
          style={{touchAction:'none'}}
        ><GripVertical size={14}/></button>
        <div id="studio-inspector" className="desktop-only min-h-0 shrink-0" style={{width:inspectorWidth}}><Inspector/></div>
      </>}
    </div>
    <div className="desktop-only mt-4 flex shrink-0 items-center gap-6"><div className="flex items-center gap-2 text-[10px] text-subtle"><span className="h-1.5 w-1.5 rounded-full bg-signal"/>Original audio preserved · {editing?'Non-destructive edit mode':'Session arrangement'}</div><span className="text-[10px] text-subtle">{s.saveState}</span><button className="ml-auto min-h-[24px] text-[10px] text-subtle hover:text-primary" onClick={()=>onAction('bridge')}>Take your session anywhere <span className="ml-2">↗</span></button></div>
  </div>;
}
