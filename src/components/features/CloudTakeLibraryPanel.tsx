import { useCallback,useEffect,useState } from 'react';
import { Cloud,Download,RefreshCw,Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useSession } from '@/hooks/useSession';
import { supabase } from '@/lib/supabase';
import { deleteCloudTake,downloadCloudTake,listCloudTakes,type CloudTakeRow } from '@/lib/cloud';
import { importAudio } from '@/lib/audio/media';
import { putAsset } from '@/lib/storage';
import { bytes,download } from '@/lib/utils';
import type { Asset } from '@/types/project';

const LOCAL_RESTORE_LIMIT=40*1024*1024;

export function CloudTakeLibraryPanel({onAction}:{onAction:(action:string)=>void}) {
  const s=useSession();
  const [rows,setRows]=useState<CloudTakeRow[]>([]);
  const [loading,setLoading]=useState(false);
  const [signedIn,setSignedIn]=useState(false);
  const [checked,setChecked]=useState(false);
  const [active,setActive]=useState('');

  const refresh=useCallback(async()=>{
    if(!supabase){setSignedIn(false);setChecked(true);setRows([]);return;}
    setLoading(true);
    try {
      const {data,error}=await supabase.auth.getUser();
      if(error)throw error;
      setSignedIn(!!data.user);
      setChecked(true);
      if(!data.user){setRows([]);return;}
      try { setRows(await listCloudTakes()); }
      catch(error) { setRows([]); toast.error(error instanceof Error?error.message:'Could not load Cloud Library.'); }
    } catch(error) {
      setChecked(true);
      setSignedIn(false);
      setRows([]);
      toast.error(error instanceof Error?error.message:'Could not check the cloud account.');
    } finally {setLoading(false);}
  },[]);

  useEffect(()=>{void refresh();},[refresh]);

  const downloadOriginal=async(row:CloudTakeRow)=>{
    setActive(row.id);
    try {
      const blob=await downloadCloudTake(row);
      download(blob,row.file_name);
      toast.success('Original downloaded and SHA-256 verified.');
    } catch(error) {
      toast.error(error instanceof Error?error.message:'Cloud download failed.');
    } finally {setActive('');}
  };

  const restoreLocal=async(row:CloudTakeRow)=>{
    if(row.byte_size>LOCAL_RESTORE_LIMIT){toast.warning('This take is over the 40 MB in-app decode limit. Download the original, then import it when you need it.');return;}
    if(s.busy||s.recording)return;
    setActive(row.id);
    try {
      const blob=await downloadCloudTake(row);
      const origin=row.metadata.origin==='recorded'?'recorded':'imported';
      const imported=await importAudio(blob,row.file_name,origin);
      const provenance=row.metadata.provenance as Asset['provenance']|undefined;
      const restored:Asset={...imported,provenance};
      if(provenance)await putAsset(restored);
      s.commit('Restore verified cloud take',{assetIds:[...new Set([...s.project.assetIds,restored.id])]});
      toast.success('Verified take restored to this device’s local Library. It was not added to the timeline.');
    } catch(error) {
      toast.error(error instanceof Error?error.message:'Could not restore this take. Existing local work is unchanged.');
    } finally {setActive('');}
  };

  const removeCloudCopy=async(row:CloudTakeRow)=>{
    if(!window.confirm('Permanently delete this cloud copy from your account? The local take on this device will not be deleted.'))return;
    setActive(row.id);
    try {
      await deleteCloudTake(row);
      setRows(current=>current.filter(item=>item.id!==row.id));
      toast.success('Cloud copy deleted. Local media was left untouched.');
    } catch(error) {
      toast.error(error instanceof Error?error.message:'Cloud deletion failed. The local take is unchanged.');
    } finally {setActive('');}
  };

  return <section className="surface mt-6 p-4 md:p-5" data-testid="cloud-take-library">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2"><Cloud size={16} className="text-primary"/><div><h2 className="text-sm font-semibold">Cloud Library</h2><p className="text-[10px] text-subtle">Your account’s saved dry takes · available across devices</p></div></div>
      <button className="btn min-h-[44px] px-3 text-xs md:min-h-[36px]" disabled={loading||!supabase} onClick={()=>void refresh()}><RefreshCw size={12}/>{loading?'Refreshing…':'Refresh'}</button>
    </div>
    {!checked&&<p className="py-3 text-xs text-subtle">Checking cloud account…</p>}
    {checked&&!supabase&&<p className="py-3 text-xs text-subtle">Cloud is not configured in this build. Local recording and playback remain available.</p>}
    {checked&&supabase&&!signedIn&&<div className="rounded border border-dashed p-4"><p className="text-xs text-subtle">Sign in to see takes saved to your account on other devices.</p><button className="btn mt-3 min-h-[44px] px-3 text-xs md:min-h-[36px]" onClick={()=>onAction('settings')}>Open Settings</button></div>}
    {signedIn&&rows.length===0&&!loading&&<p className="py-4 text-xs text-subtle">No cloud takes yet. Use “Save to cloud” on any original take in the Recording Room.</p>}
    <div className="max-h-[420px] space-y-2 overflow-y-auto">
      {rows.map(row=>{const provenance=row.metadata.provenance as Asset['provenance']|undefined;return <article key={row.id} className="flex min-w-0 flex-wrap items-center gap-3 rounded-lg border p-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium">{row.file_name}</p>
          <p className="mt-1 text-[10px] text-subtle">{row.metadata.variant==='processed'?'Processed variant':'Dry original'} · {row.metadata.duration?Number(row.metadata.duration).toFixed(1)+' s · ':''}{row.mime_type} · {bytes(row.byte_size)} · {new Date(row.updated_at).toLocaleDateString()}</p>
          <p className="mt-1 truncate font-mono text-[9px] text-subtle">SHA-256 {row.sha256?.slice(0,16)||'unavailable'}…</p>
          <details className="mt-2 text-[10px]">
            <summary className="min-h-[44px] cursor-pointer py-3 text-primary">Recording details</summary>
            <div className="space-y-1 border-l pl-3 text-subtle">
              {provenance?.capturedAt&&<p>Captured: {new Date(provenance.capturedAt).toLocaleString()} · {provenance.timeZone||'timezone unavailable'}</p>}
              {provenance?.deviceLabel&&<p>Input: {provenance.deviceLabel}</p>}
              {provenance?.trackName&&<p>Track: {provenance.trackName}</p>}
              {provenance?.platform&&<p>Platform: {provenance.platform}</p>}
              {provenance?.userAgent&&<p className="break-all">Browser / OS: {provenance.userAgent}</p>}
              {provenance?.appVersion&&<p>App build: {provenance.appVersion}</p>}
              {provenance?.sampleRate&&<p>Capture rate: {provenance.sampleRate.toLocaleString()} Hz · {provenance.channels||'unknown'} channel(s)</p>}
              {provenance?.processingChain&&<p>Monitor chain at capture: {provenance.processingChain.bypass?'Bypassed':provenance.processingChain.order.join(' → ')||'No inserts'}</p>}
            </div>
          </details>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          <button className="btn min-h-[44px] px-2 text-[11px] md:min-h-[36px]" disabled={!!active} onClick={()=>void restoreLocal(row)} title={row.byte_size>LOCAL_RESTORE_LIMIT?'Over the in-app restore limit; download the file instead.':'Verify and restore into this device’s local Library.'}><Download size={12}/>Restore</button>
          <button className="btn min-h-[44px] px-2 text-[11px] md:min-h-[36px]" disabled={!!active} onClick={()=>void downloadOriginal(row)}><Download size={12}/>Download</button>
          <button className="icon-btn h-11 w-11 text-danger md:h-9 md:w-9" aria-label={'Delete cloud copy of '+row.file_name} title="Delete cloud copy only" disabled={!!active} onClick={()=>void removeCloudCopy(row)}><Trash2 size={14}/></button>
        </div>
      </article>})}
    </div>
  </section>;
}
