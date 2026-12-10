import { useRef,useState } from 'react';
import { Search,Star,ArrowRight,Download,Upload } from 'lucide-react';
import { toast } from 'sonner';
import { useSession } from '@/hooks/useSession';
import { BUILT_IN_PRESETS } from '@/constants/allPresets';
import { EFFECT_REGISTRY,UNAVAILABLE_EFFECTS } from '@/constants/effects';
import { presetSchema } from '@/lib/validations';
import { normalizeProjectName } from '@/lib/projectLibrary';
import { download,uid } from '@/lib/utils';
import WorkspaceTransport from '@/components/features/WorkspaceTransport';
import Modal from '@/components/features/Modal';
import type { Preset } from '@/types/project';
interface Props {onAction:(a:string)=>void}

function readUserPresets():Preset[]{
  try{
    const value:unknown=JSON.parse(localStorage.getItem('cam-user-presets')||'[]');
    if(!Array.isArray(value))return [];
    return value.flatMap(item=>{const parsed=presetSchema.safeParse(item);return parsed.success?[parsed.data]:[];});
  }catch{return [];}
}
function readFavorites():string[]{
  try{const value:unknown=JSON.parse(localStorage.getItem('cam-favorite-presets')||'[]');return Array.isArray(value)?value.filter((id):id is string=>typeof id==='string'):[];}catch{return [];}
}

export default function Effects({onAction}:Props){
  const s=useSession();
  const [tab,setTab]=useState('presets');
  const [query,setQuery]=useState('');
  const [category,setCategory]=useState('All');
  const [users,setUsers]=useState<Preset[]>(readUserPresets);
  const [favorites,setFavorites]=useState<string[]>(readFavorites);
  const [active,setActive]=useState<Preset>(BUILT_IN_PRESETS[0]);
  const [saveMode,setSaveMode]=useState<'current'|'duplicate'|null>(null);
  const [presetName,setPresetName]=useState('');
  const [pendingLoad,setPendingLoad]=useState<Preset|null>(null);
  const input=useRef<HTMLInputElement>(null);
  const presets=[...BUILT_IN_PRESETS,...users].filter(p=>(category==='All'||category==='Favorites'&&favorites.includes(p.id)||p.category===category)&& (p.name+' '+p.tags.join(' ')).toLowerCase().includes(query.toLowerCase()));
  const track=s.project.tracks.find(t=>t.id===s.selectedTrack)||s.project.tracks[0];
  const sourceClip=s.project.clips.find(c=>c.id===s.selectedClip)||s.project.clips.find(c=>c.trackId===track?.id);
  const auditionTrack=track?{...track,chain:structuredClone(active.chain)}:undefined;
  const auditionProject=track&&sourceClip?{...s.project,id:'fx-preview:'+s.project.id+':'+active.id+':'+sourceClip.id,tracks:[auditionTrack!],clips:[{...sourceClip,start:0}],loop:{enabled:false,start:0,end:sourceClip.duration}}:null;

  const saveCurrent=()=>{
    if(!track)return;
    setSaveMode('current');
    setPresetName(track.name+' — custom chain');
  };
  const duplicateAsUser=()=>{
    setSaveMode('duplicate');
    setPresetName(active.name+' — my version');
  };
  const saveUserPreset=()=>{
    if(!saveMode)return;
    let name:string;
    try{name=normalizeProjectName(presetName);}catch(error){toast.warning(error instanceof Error?error.message:'Enter a valid preset name.');return;}
    if(saveMode==='current'&&!track){toast.warning('Select a track before saving its chain.');return;}
    if(users.some(p=>p.name.toLowerCase()===name.toLowerCase())){toast.warning('A user preset with that name already exists.');return;}
    const source=saveMode==='current'?track!.chain:active.chain;
    const description=saveMode==='current'
      ?'Saved from '+track!.name+' on '+new Date().toLocaleDateString()+'. Edit the source track and update this preset whenever needed.'
      :'Editable user copy of '+active.name+'. Original source recordings are unchanged.';
    const copy:Preset={id:uid(),version:1,name,category:'User',description,chain:structuredClone(source),factory:false,tags:['user','custom','vocal']};
    const next=[...users,copy];
    try{
      localStorage.setItem('cam-user-presets',JSON.stringify(next));
      setUsers(next);
      setActive(copy);
      setSaveMode(null);
      setPresetName('');
      toast.success(saveMode==='current'?'Current vocal chain saved as an editable user preset.':'Editable user preset copy created.');
    }catch(error){toast.error(error instanceof Error?error.message:'Preset could not be saved locally.');}
  };
  const updateActive=()=>{
    if(!track||active.factory)return;
    const next=users.map(p=>p.id===active.id?{...p,chain:structuredClone(track.chain),description:'Updated from '+track.name+' on '+new Date().toLocaleDateString()+'.'}:p);
    try{
      localStorage.setItem('cam-user-presets',JSON.stringify(next));
      setUsers(next);
      setActive(next.find(p=>p.id===active.id)||active);
      toast.success('Your user preset was updated from the selected track.');
    }catch(error){toast.error(error instanceof Error?error.message:'Preset update failed.');}
  };
  const load=(preset:Preset)=>{if(track)setPendingLoad(preset);};
  const confirmLoad=()=>{
    if(!pendingLoad||!track)return;
    s.updateTrack(track.id,{chain:structuredClone(pendingLoad.chain)});
    setActive(pendingLoad);
    setPendingLoad(null);
    toast.success(pendingLoad.name+' loaded on '+track.name+'. Undo restores the previous chain.');
  };
  const importPreset=async(file?:File)=>{
    if(!file)return;
    if(file.size>1048576){toast.error('Preset JSON limit: 1 MB.');return;}
    try{
      const preset=presetSchema.parse(JSON.parse(await file.text()));
      const copy:Preset={...preset,id:uid(),category:'User',factory:false};
      const next=[...users,copy];
      localStorage.setItem('cam-user-presets',JSON.stringify(next));
      setUsers(next);
      setActive(copy);
      toast.success('Validated preset imported as a user copy.');
    }catch(error){toast.error(error instanceof Error?error.message:'Invalid preset JSON.');}
  };
  const toggleFavorite=(id:string)=>{
    const next=favorites.includes(id)?favorites.filter(value=>value!==id):[...favorites,id];
    try{localStorage.setItem('cam-favorite-presets',JSON.stringify(next));setFavorites(next);}
    catch(error){toast.error(error instanceof Error?error.message:'Favorite could not be saved.');}
  };

  return <div className="h-full overflow-auto p-5 md:p-6">
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div><p className="eyebrow mb-1">A starting point, not a substitute for listening</p><h1 className="text-2xl font-semibold tracking-tight">Vocal palette</h1></div>
      <div className="flex flex-wrap gap-2"><WorkspaceTransport workspace="fx" label={'FX audition · '+active.name+' · '+(sourceClip?.name||'no source selected')} project={auditionProject} trackIds={track?[track.id]:[]} clipIds={sourceClip?[sourceClip.id]:[]} startAt={0} normalizeClipStart compact/><button className="btn-primary" onClick={saveCurrent} disabled={!track||s.recording}>Save current track chain</button><button className="btn" onClick={()=>input.current?.click()}><Upload size={14}/>Import preset JSON</button></div>
      <input ref={input} type="file" className="hidden" accept=".json" onChange={e=>{void importPreset(e.target.files?.[0]);e.target.value='';}}/>
    </div>
    <div className="workspace-section-tabs mb-5 flex gap-4 border-b">{[['Factory & user presets','presets'],['Effect registry','registry']].map(([name,key])=><button className={'min-h-[44px] border-b-2 px-2 text-sm '+(tab===key?'border-primary text-primary':'border-transparent text-subtle')} key={key} onClick={()=>setTab(key)}>{name}</button>)}</div>
    {tab==='registry'?<div className="space-y-4">
      {EFFECT_REGISTRY.map(effect=><article key={effect.id} className="surface p-5"><div className="flex justify-between"><h2 className="text-base font-semibold">{effect.name}</h2><span className="tag text-signal">{effect.implementation}</span></div><p className="mt-2 text-sm text-subtle">{effect.processor}</p><p className="mt-3 text-xs text-subtle">{effect.bounds}</p><p className="mt-3 text-[10px] text-subtle">Real-time + offline · {effect.channels} · CPU: {effect.cpu} · automated parameters: unavailable · {effect.license}</p><button className="mt-3 min-h-[44px] text-xs text-primary" onClick={()=>onAction('vocals')}>Open actual chain controls <ArrowRight className="ml-2 inline" size={12}/></button></article>)}
      <div className="rounded border border-dashed p-5"><h2 className="mb-3 text-sm font-semibold">Unavailable — not active plugins</h2><p className="text-xs leading-loose text-subtle">{UNAVAILABLE_EFFECTS.join(' · ')}</p></div>
    </div>:<div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_290px]">
      <div>
        <div className="mb-4 flex gap-3"><label className="flex flex-1 items-center gap-2 rounded border bg-panel px-3"><Search size={14} className="text-subtle"/><span className="sr-only">Search presets</span><input className="w-full border-0 bg-transparent text-sm" placeholder={'Search '+BUILT_IN_PRESETS.length+' built-in chains…'} value={query} onChange={e=>setQuery(e.target.value)}/></label><label className="field"><span className="sr-only">Preset category</span><select className="text-xs" value={category} onChange={e=>setCategory(e.target.value)}>{[...new Set(['All',...BUILT_IN_PRESETS.map(p=>p.category),'User','Favorites'])].map(value=><option key={value}>{value}</option>)}</select></label></div>
        <div className="space-y-2">
          {presets.map(preset=><article key={preset.id} className={'surface flex items-center gap-3 p-3 '+(active.id===preset.id?'border-primary/40 bg-primary/5':'')}><button className="icon-btn" aria-label={'Favorite '+preset.name} aria-pressed={favorites.includes(preset.id)} onClick={()=>toggleFavorite(preset.id)}><Star size={14} className={favorites.includes(preset.id)?'text-primary':''} fill={favorites.includes(preset.id)?'currentColor':'none'}/></button><button className="min-h-[44px] flex-1 text-left" onClick={()=>setActive(preset)}><h3 className="text-sm font-semibold">{preset.name}</h3><p className="mt-1 text-[10px] text-subtle">{preset.category} · {preset.chain.order.filter(key=>preset.chain[key as 'eq']).length} processors · {preset.factory?'factory · immutable':'user copy'}</p></button><button className="btn min-h-[36px] px-3 text-xs" onClick={()=>load(preset)} disabled={s.recording||!track}>Load</button></article>)}
          {!presets.length&&<p className="surface p-6 text-sm text-subtle">No matching presets.</p>}
        </div>
      </div>
      <aside className="surface p-5">
        <p className="eyebrow mb-3">Chain preview</p><h2 className="mb-3 text-lg font-semibold">{active.name}</h2><p className="text-xs leading-relaxed text-subtle">{active.description}</p>
        <ol className="my-5 space-y-2">{active.chain.order.map((key,index)=><li key={key} className="flex justify-between rounded border p-2.5 text-xs"><span><span className="mr-2 font-mono text-[9px] text-subtle">0{index+1}</span><span className="capitalize">{key}</span></span><span className={active.chain[key as 'eq']?'text-signal':'text-subtle'}>{active.chain[key as 'eq']?'Active':'Bypassed'}</span></li>)}</ol>
        <label className="field mb-4">Apply to track<select value={track?.id} onChange={e=>s.selectTrack(e.target.value)}>{s.project.tracks.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        <button className="btn-primary w-full" onClick={()=>load(active)} disabled={s.recording||!track}>Load chain <ArrowRight size={14}/></button>
        {!active.factory&&<button className="btn mt-2 w-full" onClick={updateActive} disabled={!track||s.recording}>Update this user preset from track</button>}
        <button className="btn mt-2 w-full" onClick={()=>download(new Blob([JSON.stringify(active,null,2)],{type:'application/json'}),active.name+'.campreset.json')}><Download size={14}/>Export preset JSON</button>
        <button className="mt-3 min-h-[44px] w-full text-xs text-subtle hover:text-primary" onClick={duplicateAsUser}>Duplicate as user preset</button>
        <p className="mt-4 border-t pt-4 text-[10px] leading-relaxed text-subtle">{BUILT_IN_PRESETS.length} built-in native chains. Bounds and uniqueness are testable in diagnostics. Subjective tests on three vocal conditions: NOT RUN.</p>
      </aside>
    </div>}
    {tab==='presets'&&<><div className="h-24 md:hidden" aria-hidden="true"/><div className="record-mobile-dock" data-testid="preset-dock"><div><strong>{active.name}</strong><span>{active.category} · {s.recording?'stop recording to load':track?'loads onto '+track.name:'no track selected'}</span></div><button className="btn-primary" onClick={()=>load(active)} disabled={s.recording||!track}>Load</button></div></>}

    <Modal open={saveMode!==null} onClose={()=>setSaveMode(null)} title={saveMode==='current'?'Save current track chain':'Duplicate as user preset'} description="Create a reusable editable copy. Factory presets remain immutable, and source recordings are unchanged.">
      <form onSubmit={event=>{event.preventDefault();saveUserPreset();}}>
        <label className="field"><span>Preset name</span><input autoFocus maxLength={100} required value={presetName} onChange={event=>setPresetName(event.target.value)} placeholder="Name this vocal chain"/></label>
        <div className="mt-5 flex justify-end gap-2"><button type="button" className="btn" onClick={()=>setSaveMode(null)}>Cancel</button><button type="submit" className="btn-primary" disabled={!presetName.trim()}>Save preset</button></div>
      </form>
    </Modal>
    <Modal open={!!pendingLoad} onClose={()=>setPendingLoad(null)} title="Replace the track insert chain?" description="This replaces the selected track's current insert chain. Source recordings and clips remain unchanged; Undo restores the previous chain.">
      {pendingLoad&&<div className="space-y-4"><p className="text-sm font-medium">{pendingLoad.name} → {track?.name}</p><div className="flex justify-end gap-2"><button className="btn" onClick={()=>setPendingLoad(null)}>Cancel</button><button className="btn-primary" onClick={confirmLoad} disabled={!track||s.recording}>Load preset</button></div></div>}
    </Modal>
  </div>;
}
