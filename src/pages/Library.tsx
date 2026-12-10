import { useState } from 'react';
import { Search,Download,Import,ShieldCheck,Plus,FolderOpen,Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useSession } from '@/hooks/useSession';
import { hash,putAsset } from '@/lib/storage';
import { bytes,uid,download } from '@/lib/utils';
import { normalizeProjectName } from '@/lib/projectLibrary';
import type { Asset,Clip } from '@/types/project';
import AudioPreview from '@/components/features/AudioPreview';
import Modal from '@/components/features/Modal';
interface Props {onAction:(a:string)=>void}

export default function Library({onAction}:Props){
  const s=useSession();
  const [query,setQuery]=useState('');
  const [kind,setKind]=useState('all');
  const [preview,setPreview]=useState('');
  const [checking,setChecking]=useState('');
  const [renameTarget,setRenameTarget]=useState<Asset|null>(null);
  const [renameValue,setRenameValue]=useState('');
  const [renaming,setRenaming]=useState(false);
  const [pendingRemove,setPendingRemove]=useState<Asset|null>(null);
  const assets=[...s.assets.values()].filter(a=>a.name.toLowerCase().includes(query.toLowerCase())&&(kind==='all'||a.origin===kind));
  const total=[...s.assets.values()].reduce((n,a)=>n+a.size,0);

  const add=(asset:Asset)=>{
    const track=s.project.tracks.find(t=>t.id===s.selectedTrack)||s.project.tracks[0];
    if(!track)return;
    const clip:Clip={id:uid(),trackId:track.id,assetId:asset.id,name:asset.name,start:0,offset:0,duration:asset.duration,gain:0,fadeIn:.003,fadeOut:.003,locked:false};
    s.commit('Add source to timeline',{clips:[...s.project.clips,clip]});
    s.selectClip(clip.id);
    toast.success(`Source referenced on ${track.name}; no media duplication.`);
  };
  const closeRename=()=>{if(!renaming){setRenameTarget(null);setRenameValue('');}};
  const submitRename=async(event:React.FormEvent<HTMLFormElement>)=>{
    event.preventDefault();
    if(!renameTarget||renaming)return;
    let name:string;
    try{name=normalizeProjectName(renameValue);}catch(error){toast.warning(error instanceof Error?error.message:'Enter a valid source label.');return;}
    if(name===renameTarget.name){closeRename();return;}
    setRenaming(true);
    try{
      await putAsset({...renameTarget,name});
      await s.refreshAssets();
      setRenameTarget(null);
      setRenameValue('');
      toast.success('Source label saved. Original media bytes and checksum are unchanged.');
    }catch(error){toast.error(error instanceof Error?error.message:'Source label could not be saved.');}
    finally{setRenaming(false);}
  };
  const removeReference=()=>{
    if(!pendingRemove)return;
    if(s.project.clips.some(clip=>clip.assetId===pendingRemove.id)){toast.warning('This source is now used by a timeline clip. Remove the clip first.');setPendingRemove(null);return;}
    s.commit('Remove asset reference',{assetIds:s.project.assetIds.filter(id=>id!==pendingRemove.id)});
    toast.success('Source removed from this project manifest. Stored original bytes are retained.');
    setPendingRemove(null);
  };

  return <div className="h-full overflow-auto p-5 md:p-6" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();void s.importFiles(e.dataTransfer.files);}}>
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div><p className="eyebrow mb-1">Every source has a story</p><h1 className="text-2xl font-semibold">Media library</h1><p className="mt-2 text-xs text-subtle">{s.assets.size} sources · {bytes(total)} in this project · local only</p></div>
      <button className="btn-primary" onClick={()=>onAction('import')} disabled={s.busy||s.recording}><Import size={15}/>Import audio</button>
    </div>
    <div className="mb-5 flex flex-wrap gap-3">
      <label className="flex min-w-[200px] flex-1 items-center gap-2 rounded border bg-panel px-3"><Search size={14} className="text-subtle"/><span className="sr-only">Search project media</span><input className="w-full border-0 bg-transparent text-sm" placeholder="Find a source file…" value={query} onChange={e=>setQuery(e.target.value)}/></label>
      <label className="field"><span className="sr-only">Media origin</span><select value={kind} className="text-xs" onChange={e=>setKind(e.target.value)}>{['all','imported','recorded','rendered','demo'].map(v=><option key={v} value={v}>{v==='all'?'All sources':v.charAt(0).toUpperCase()+v.slice(1)}</option>)}</select></label>
    </div>
    <div className="space-y-3">
      {assets.map(asset=><article key={asset.id} className="surface p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded border bg-raised"><FolderOpen size={18} className="text-subtle"/></div>
          <button className="min-h-[44px] min-w-[180px] flex-1 text-left" onClick={()=>setPreview(preview===asset.id?'':asset.id)}><h2 className="text-sm font-semibold">{asset.name}</h2><p className="mt-1.5 text-[10px] text-subtle">{asset.mime} · {bytes(asset.size)} · {asset.duration.toFixed(2)} s · {asset.sampleRate/1000} kHz decoded · {asset.channels} ch <span className="ml-2 tag">{asset.origin}</span></p></button>
          <div className="flex gap-1">
            <button className="icon-btn" title="Add to selected track at time zero" aria-label={`Add ${asset.name} to timeline`} onClick={()=>add(asset)} disabled={s.recording}><Plus size={15}/></button>
            <button className="icon-btn" title="Rename asset label (source bytes unchanged)" aria-label={`Rename ${asset.name}`} onClick={()=>{setRenameTarget(asset);setRenameValue(asset.name);}} disabled={s.recording}><span className="text-[11px]">Aa</span></button>
            <button className="icon-btn" title="Verify stored SHA-256" aria-label={`Verify ${asset.name}`} disabled={checking===asset.id} onClick={()=>{setChecking(asset.id);hash(asset.blob).then(value=>{if(value!==asset.checksum)throw new Error('Checksum mismatch; restore a known-good backup.');toast.success('Stored media checksum verified.');}).catch(error=>toast.error(error instanceof Error?error.message:'Checksum verification failed.')).finally(()=>setChecking(''));}}><ShieldCheck size={15}/></button>
            <button className="icon-btn" title="Download unchanged original" aria-label={`Download ${asset.name}`} onClick={()=>download(asset.blob,asset.name)}><Download size={15}/></button>
            <button className="icon-btn text-danger" title="Remove unreferenced file from project; retain stored media" aria-label={`Remove ${asset.name} from project`} onClick={()=>{if(s.project.clips.some(clip=>clip.assetId===asset.id)){toast.warning('Source is used by timeline clips. Remove those clips first; originals remain recoverable.');return;}setPendingRemove(asset);}} disabled={s.recording}><Trash2 size={15}/></button>
          </div>
        </div>
        {preview===asset.id&&<div className="mt-4 border-t pt-4"><AudioPreview asset={asset}/><p className="mt-3 break-all font-mono text-[9px] leading-relaxed text-subtle">SHA-256 {asset.checksum}</p></div>}
      </article>)}
      {!assets.length&&<div className="surface flex flex-col items-center p-10 text-center"><FolderOpen size={30} strokeWidth={1} className="mb-4 text-primary"/><h2 className="text-lg font-semibold">Bring your sounds with you.</h2><p className="mt-2 max-w-md text-sm leading-relaxed text-subtle">Imported files, dry takes and wet renders live here. Drag audio onto this workspace or use Import audio.</p><button className="btn mt-5" onClick={()=>onAction('import')}>Choose an audio file</button></div>}
    </div>
    <p className="mt-6 text-[11px] leading-relaxed text-subtle">Current import limits: 40 MB per source, 10 minutes, 180 MB decoded memory per file. Formats depend on browser decoding support. MIDI import and arbitrary file folders are not implemented.</p>

    <Modal open={!!renameTarget} onClose={closeRename} title="Rename source label" description="Only the library label changes. Original media bytes and checksum remain unchanged.">
      <form onSubmit={submitRename}>
        <label className="field"><span>Source label</span><input autoFocus autoComplete="off" maxLength={100} required value={renameValue} onChange={e=>setRenameValue(e.target.value)} placeholder="Name this source"/></label>
        <div className="mt-5 flex justify-end gap-2"><button type="button" className="btn" onClick={closeRename} disabled={renaming}>Cancel</button><button type="submit" className="btn-primary" disabled={renaming||!renameValue.trim()}>{renaming?'Saving…':'Save label'}</button></div>
      </form>
    </Modal>
    <Modal open={!!pendingRemove} onClose={()=>setPendingRemove(null)} title="Remove source from project?" description="This removes only the project manifest reference. Stored original media bytes remain in local storage and are not permanently deleted.">
      {pendingRemove&&<div className="space-y-4"><p className="text-sm font-medium">{pendingRemove.name}</p><div className="flex justify-end gap-2"><button className="btn" onClick={()=>setPendingRemove(null)}>Cancel</button><button className="btn-primary" onClick={removeReference}>Remove reference</button></div></div>}
    </Modal>
  </div>;
}
