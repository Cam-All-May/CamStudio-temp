import { useEffect,useState } from 'react';
import { Plus,Search,ArrowUpRight,FolderOpen,Clock,HardDrive,Archive,Copy,Trash2,Star,AudioLines,LayoutGrid,List,Check } from 'lucide-react';
import { toast } from 'sonner';
import { useSession } from '@/hooks/useSession';
import { listProjects,saveProject,purgeProject } from '@/lib/storage';
import { TEMPLATES } from '@/constants/defaults';
import { uid } from '@/lib/utils';
import { normalizeProjectName,parsePinnedProjects,sortProjects } from '@/lib/projectLibrary';
import Modal from '@/components/features/Modal';
import type { Project } from '@/types/project';

interface Props {onAction:(a:string)=>void}
type PendingProjectAction={project:Project;action:'archive'|'purge'};

export default function Home({onAction}:Props){
  const s=useSession();
  const [list,setList]=useState<Project[]>([]);
  const [query,setQuery]=useState('');
  const [filter,setFilter]=useState('recent');
  const [refresh,setRefresh]=useState(0);
  const [pinned,setPinned]=useState<string[]>(()=>parsePinnedProjects(localStorage.getItem('cam-pinned')));
  const [layout,setLayout]=useState<'list'|'grid'>(()=>localStorage.getItem('cam-project-layout')==='grid'?'grid':'list');
  const [renameTarget,setRenameTarget]=useState<Project|null>(null);
  const [renameValue,setRenameValue]=useState('');
  const [renaming,setRenaming]=useState(false);
  const [pendingAction,setPendingAction]=useState<PendingProjectAction|null>(null);

  useEffect(()=>{let active=true;listProjects().then(items=>{if(active)setList(items);}).catch(e=>toast.error(e.message));return()=>{active=false;};},[refresh,s.saveState]);

  const visibleProjects=[...list.filter(p=>p.id!==s.project.id),s.project]
    .filter(p=>(filter==='archived'?p.archived:!p.archived)
      &&p.name.toLowerCase().includes(query.trim().toLowerCase())
      &&(filter!=='pinned'||pinned.includes(p.id)));
  const projects=sortProjects(visibleProjects,filter==='name'?'name':filter==='oldest'?'oldest':'recent');

  const beginRename=(p:Project)=>{setRenameTarget(p);setRenameValue(p.name);};
  const closeRename=()=>{if(!renaming){setRenameTarget(null);setRenameValue('');}};
  const submitRename=async(e:React.FormEvent<HTMLFormElement>)=>{
    e.preventDefault();
    if(!renameTarget||renaming)return;
    let name:string;
    try{name=normalizeProjectName(renameValue);}catch(error){toast.warning(error instanceof Error?error.message:'Enter a valid project name.');return;}
    if(name===renameTarget.name){closeRename();return;}
    setRenaming(true);
    try{
      const next={...renameTarget,name,updatedAt:new Date().toISOString()};
      if(next.id===s.project.id)s.commit('Rename project',{name:next.name});
      else await saveProject(next);
      setRefresh(v=>v+1);
      setRenameTarget(null);
      setRenameValue('');
      toast.success('Project renamed and saved. Project identity and source media are unchanged.');
    }catch(error){toast.error(error instanceof Error?error.message:'Project rename failed.');}
    finally{setRenaming(false);}
  };

  const confirmProjectAction=async()=>{
    if(!pendingAction)return;
    if(s.recording||s.busy){toast.warning('Finish the active audio operation first.');return;}
    const pending=pendingAction;
    setPendingAction(null);
    try{
      if(pending.action==='purge'){
        await purgeProject(pending.project.id);
        setRefresh(value=>value+1);
        toast.success('Project manifest removed. Original media bytes remain stored.');
      }else{
        const next={...pending.project,archived:!pending.project.archived,updatedAt:new Date().toISOString()};
        if(next.id===s.project.id)s.commit('Archive / restore',{archived:next.archived});
        else await saveProject(next);
        setRefresh(value=>value+1);
        toast.success(next.archived?'Project archived. Source media is unchanged.':'Project restored.');
      }
    }catch(error){toast.error(error instanceof Error?error.message:'Project action failed.');}
  };

  const act=(p:Project,action:string)=>{
    if(s.recording||s.busy){toast.warning('Finish the active audio operation first.');return;}
    if(action==='pin'){
      const next=pinned.includes(p.id)?pinned.filter(id=>id!==p.id):[...pinned,p.id];
      setPinned(next);localStorage.setItem('cam-pinned',JSON.stringify(next));return;
    }
    if(action==='rename'){beginRename(p);return;}
    if(action==='duplicate'){
      const copy={...structuredClone(p),id:uid(),name:`${p.name} (copy)`.slice(0,100),updatedAt:new Date().toISOString(),archived:false};
      saveProject(copy).then(()=>{setRefresh(r=>r+1);toast.success('Independent project copy saved. Source media references are retained safely.');}).catch(e=>toast.error(e.message));return;
    }
    if(action==='purge'){
      if(p.id===s.project.id){toast.info('Open a different project before permanently deleting this project manifest.');return;}
      setPendingAction({project:p,action:'purge'});
      return;
    }
    if(action==='archive'){setPendingAction({project:p,action:'archive'});return;}
  };

  const layoutButton=(next:'list'|'grid')=>{setLayout(next);localStorage.setItem('cam-project-layout',next);};
  const projectActions=(p:Project)=><div className="flex items-center gap-1">
    <button className={`icon-btn ${pinned.includes(p.id)?'text-primary':''}`} aria-label={`${pinned.includes(p.id)?'Unpin':'Pin'} ${p.name}`} title="Pin session" onClick={()=>act(p,'pin')}><Star size={14} fill={pinned.includes(p.id)?'currentColor':'none'}/></button>
    <button className="icon-btn" title="Rename session" aria-label={`Rename ${p.name}`} onClick={()=>act(p,'rename')}><span className="text-[11px]">Aa</span></button>
    <button className="icon-btn" title="Duplicate session" aria-label={`Duplicate ${p.name}`} onClick={()=>act(p,'duplicate')}><Copy size={14}/></button>
    <button className="icon-btn" title={p.archived?'Restore session':'Archive session'} aria-label={`${p.archived?'Restore':'Archive'} ${p.name}`} onClick={()=>act(p,'archive')}><Archive size={14}/></button>
    {p.archived&&<button className="icon-btn text-danger" title="Permanently remove manifest (retain media)" aria-label={`Permanently delete ${p.name}`} onClick={()=>act(p,'purge')}><Trash2 size={14}/></button>}
  </div>;

  return <div className="relative h-full overflow-auto p-5 md:p-8">
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div><p className="eyebrow mb-2">A space for what comes next</p><h1 className="text-3xl font-semibold tracking-tight">Welcome to your studio.</h1><p className="mt-2 text-sm text-subtle">Record the idea. Shape the performance. Keep every file.</p></div>
      <button className="btn-primary" onClick={()=>onAction('new')} disabled={s.recording||s.busy}><Plus size={16}/>New session</button>
    </div>
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
      <div>
        <section className="mb-7 overflow-hidden rounded-lg border border-primary/25 bg-panel">
          <div className="flex items-center justify-between border-b px-5 py-3"><span className="eyebrow text-primary">On the desk</span><span className="flex items-center gap-2 text-[10px] text-subtle"><HardDrive size={12}/>LOCAL SESSION</span></div>
          <div className="flex items-center gap-6 p-6">
            <div className="hidden h-20 w-20 items-center justify-center rounded-lg border border-primary/20 bg-primary/5 sm:flex"><AudioLines size={35} strokeWidth={1} className="text-primary"/></div>
            <div className="min-w-0 flex-1"><h2 className="mb-2 truncate text-xl font-semibold">{s.project.name}</h2><p className="text-xs text-subtle">{s.project.tracks.length} tracks · {s.project.clips.length} audio clips · {s.project.bpm} BPM · {s.project.signature}</p><p className="mt-2 text-[11px] text-subtle">{s.saveState} · no media leaves your browser</p></div>
            <button className="icon-btn border border-primary/30 text-primary" title="Open current studio" aria-label="Open current studio" onClick={()=>onAction('studio')}><ArrowUpRight size={22}/></button>
          </div>
        </section>
        <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-base font-semibold">Your sessions</h2><span className="text-xs text-subtle">{projects.length} {projects.length===1?'session':'sessions'}</span></div>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <label className="flex min-w-[180px] flex-1 items-center gap-2 rounded-md border bg-panel px-3"><Search size={15} className="text-subtle"/><span className="sr-only">Search sessions</span><input className="w-full border-0 bg-transparent text-sm" placeholder="Find a session…" value={query} onChange={e=>setQuery(e.target.value)}/></label>
          <label className="field"><span className="sr-only">Sort and filter sessions</span><select value={filter} onChange={e=>setFilter(e.target.value)} className="text-xs"><option value="recent">Recently updated</option><option value="oldest">Least recent</option><option value="name">Name A–Z</option><option value="pinned">Pinned</option><option value="archived">Archived</option></select></label>
          <div className="flex rounded-md border bg-panel p-1" aria-label="Project layout">
            <button className={`icon-btn h-9 w-9 ${layout==='list'?'bg-raised text-primary':''}`} aria-label="List view" aria-pressed={layout==='list'} onClick={()=>layoutButton('list')}><List size={15}/></button>
            <button className={`icon-btn h-9 w-9 ${layout==='grid'?'bg-raised text-primary':''}`} aria-label="Grid view" aria-pressed={layout==='grid'} onClick={()=>layoutButton('grid')}><LayoutGrid size={15}/></button>
          </div>
        </div>
        <div className={layout==='grid'?'grid gap-3 sm:grid-cols-2 xl:grid-cols-3':'space-y-3'}>
          {projects.map(p=><article key={p.id} className={`group surface min-w-0 ${layout==='grid'?'flex flex-col p-4':'flex flex-wrap items-center gap-4 p-4'} transition-colors hover:border-primary/30`}>
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-md border bg-raised text-subtle ${layout==='grid'?'mb-3':''}`}><FolderOpen size={20} strokeWidth={1.4}/></div>
            <button className={`min-h-[44px] min-w-0 flex-1 text-left ${layout==='grid'?'w-full':''}`} onClick={()=>{void s.open(p).then(()=>onAction('studio')).catch(e=>toast.error(e.message));}} disabled={s.recording||s.busy}>
              <h3 className="truncate text-sm font-semibold group-hover:text-primary">{p.name}</h3>
              <p className="mt-1.5 flex flex-wrap items-center gap-2 text-[10px] text-subtle"><Clock size={10}/>{new Date(p.updatedAt).toLocaleString()} <span>·</span>{p.bpm} BPM <span>·</span>{p.tracks.length} tracks <span>·</span>Local</p>
            </button>
            <div className={layout==='grid'?'mt-3 flex justify-end border-t pt-2':'flex items-center gap-1'}>{projectActions(p)}</div>
          </article>)}
          {!projects.length&&<div className="surface p-8 text-center text-sm text-subtle">No sessions match. Try a different filter or create a new session.</div>}
        </div>
      </div>
      <aside>
        <div className="surface"><div className="border-b p-4"><p className="eyebrow mb-2">Start with a direction</p><h2 className="text-base font-semibold">Session templates</h2></div><div className="p-2">{TEMPLATES.map((t,i)=><button key={t} className="flex min-h-[44px] w-full items-center gap-3 rounded px-3 text-left text-xs hover:bg-raised" onClick={()=>onAction(`new:${t}`)} disabled={s.recording||s.busy}><span className="font-mono text-[9px] text-subtle">{String(i+1).padStart(2,'0')}</span>{t}<Plus size={12} className="ml-auto text-subtle"/></button>)}</div></div>
        <div className="mt-5 border-t pt-5"><p className="eyebrow mb-3">Creator-owned, by design</p><p className="text-xs leading-relaxed text-subtle">Local storage is not a backup. Download a portable CAMX archive after a good session, and keep a copy outside this browser.</p><button className="mt-3 min-h-[44px] text-xs text-primary hover:opacity-80" onClick={()=>onAction('bridge')}>Open file exchange <ArrowUpRight size={12} className="ml-1 inline"/></button></div>
      </aside>
    </div>

    <Modal open={!!renameTarget} onClose={closeRename} title="Rename session" description="Only the project label changes. Project ID, clips and source media stay intact.">
      <form onSubmit={submitRename}>
        <label className="field"><span>Session name</span><input autoFocus autoComplete="off" maxLength={100} required value={renameValue} onChange={e=>setRenameValue(e.target.value)} placeholder="Give this session a name"/></label>
        <div className="mt-5 flex justify-end gap-2"><button type="button" className="btn" onClick={closeRename} disabled={renaming}>Cancel</button><button type="submit" className="btn-primary" disabled={renaming||!renameValue.trim()}>{renaming?'Saving…':<><Check size={15}/>Save name</>}</button></div>
      </form>
    </Modal>
    <Modal
      open={!!pendingAction}
      onClose={()=>setPendingAction(null)}
      title={pendingAction?.action==='purge'?'Remove project manifest?':pendingAction?.project.archived?'Restore archived session?':'Archive session?'}
      description={pendingAction?.action==='purge'?'This removes the project manifest and recovery record only. Original source media bytes remain stored; export a CAMX backup first.':'Archiving hides this session from the active list. You can restore it later; source media is not deleted.'}
    >
      {pendingAction&&<div className="space-y-4"><p className="text-sm font-medium">{pendingAction.project.name}</p><div className="flex justify-end gap-2"><button className="btn" onClick={()=>setPendingAction(null)}>Cancel</button><button className="btn-primary" onClick={()=>void confirmProjectAction()} disabled={s.busy||s.recording}>{pendingAction.action==='purge'?'Remove manifest':pendingAction.project.archived?'Restore session':'Archive session'}</button></div></div>}
    </Modal>
  </div>;
}
