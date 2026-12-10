import { useState } from 'react';
import { ArrowUp,ArrowDown,Power,Save } from 'lucide-react';
import { toast } from 'sonner';
import { useSession } from '@/hooks/useSession';
import { download,uid } from '@/lib/utils';
import { normalizeProjectName } from '@/lib/projectLibrary';
import { presetSchema } from '@/lib/validations';
import type { Chain,Preset } from '@/types/project';
import Modal from '@/components/features/Modal';

const controls:Record<string,{key:keyof Chain;name:string;min:number;max:number;step:number;unit:string}[]>={
  saturation:[{key:'drive',name:'Drive',min:1,max:8,step:.1,unit:'×'}],
  delay:[{key:'delayTime',name:'Delay time',min:.01,max:2,step:.01,unit:'s'},{key:'feedback',name:'Feedback',min:0,max:.7,step:.01,unit:'ratio'},{key:'delayMix',name:'Wet mix',min:0,max:.7,step:.01,unit:'ratio'}],
  reverb:[{key:'decay',name:'IR decay',min:.1,max:4,step:.1,unit:'s'},{key:'reverbMix',name:'Wet mix',min:0,max:.7,step:.01,unit:'ratio'}],
};

export default function ChainRack(){
  const s=useSession();
  const track=s.project.tracks.find(t=>t.id===s.selectedTrack)||s.project.tracks[0];
  const [saveOpen,setSaveOpen]=useState(false);
  const [presetName,setPresetName]=useState('');
  if(!track)return null;
  const chain=track.chain;
  const reorder=(index:number,dir:number)=>{
    const order=[...chain.order];
    [order[index],order[index+dir]]=[order[index+dir],order[index]];
    s.updateTrack(track.id,{chain:{...chain,order}});
  };
  const save=()=>{
    let name:string;
    try{name=normalizeProjectName(presetName);}catch(error){toast.warning(error instanceof Error?error.message:'Enter a valid preset name.');return;}
    let list:Preset[]=[];
    try{
      const parsed:unknown=JSON.parse(localStorage.getItem('cam-user-presets')||'[]');
      if(Array.isArray(parsed))list=parsed.flatMap(item=>{const result=presetSchema.safeParse(item);return result.success?[result.data]:[];});
    }catch{list=[];}
    if(list.some(p=>p.name.toLowerCase()===name.toLowerCase())){toast.warning('A user preset with that name already exists.');return;}
    const preset:Preset={id:uid(),version:1,name,category:'User',description:'User-authored chain. Original sources unchanged.',chain:structuredClone(chain),factory:false,tags:['user']};
    try{
      localStorage.setItem('cam-user-presets',JSON.stringify([...list,preset]));
      download(new Blob([JSON.stringify(preset,null,2)],{type:'application/json'}),`${preset.name}.campreset.json`);
      toast.success('User preset saved locally; backup JSON offered for download.');
      setSaveOpen(false);
      setPresetName('');
    }catch(error){toast.error(error instanceof Error?error.message:'Preset could not be saved to local storage.');}
  };
  return <>
    <aside className="surface overflow-hidden">
      <div className="flex items-center justify-between border-b p-4"><div><p className="eyebrow">Signal path</p><h2 className="mt-1 text-sm font-semibold">Vocal insert chain</h2></div><button className="icon-btn" aria-label="Save chain as user preset" title="Save user preset and download JSON" onClick={()=>{setPresetName(`${track.name} chain`);setSaveOpen(true);}} disabled={s.recording}><Save size={15}/></button></div>
      <div className="space-y-3 p-4">
        <div className="flex items-center gap-2 text-[10px] text-subtle"><span className="h-1.5 w-1.5 rounded-full bg-signal"/>DRY SOURCE → INSERTS → FADER → MASTER</div>
        {chain.order.map((kind,index)=><section key={kind} className="rounded-md border bg-background">
          <div className="flex items-center gap-2 px-3 py-1"><span className="font-mono text-[10px] text-subtle">0{index+1}</span><span className="flex-1 text-xs font-semibold capitalize">{kind==='eq'?'Parametric EQ':kind==='reverb'?'Studio ambience':kind==='saturation'?'Soft saturation':kind}</span><button className="h-9 w-7 text-subtle hover:text-primary disabled:opacity-20" aria-label={`Move ${kind} up`} disabled={index===0||s.recording} onClick={()=>reorder(index,-1)}><ArrowUp size={12}/></button><button className="h-9 w-7 text-subtle hover:text-primary disabled:opacity-20" aria-label={`Move ${kind} down`} disabled={index===chain.order.length-1||s.recording} onClick={()=>reorder(index,1)}><ArrowDown size={12}/></button><button className={`h-9 w-8 ${chain[kind as 'eq']?'text-primary':'text-subtle'}`} aria-label={`Toggle ${kind}`} aria-pressed={!!chain[kind as 'eq']} onClick={()=>s.updateTrack(track.id,{chain:{...chain,[kind]:!chain[kind as 'eq']}})} disabled={s.recording}><Power size={13}/></button></div>
          {controls[kind]&&<div className="space-y-3 border-t px-3 py-3">{controls[kind].map(parameter=><label className="field gap-1" key={parameter.key}><span className="flex justify-between text-[10px]">{parameter.name}<span className="font-mono text-foreground">{Number(chain[parameter.key]).toFixed(2)} {parameter.unit}</span></span><input key={`${track.id}-${parameter.key}-${chain[parameter.key]}`} type="range" min={parameter.min} max={parameter.max} step={parameter.step} defaultValue={Number(chain[parameter.key])} onPointerUp={e=>s.updateTrack(track.id,{chain:{...chain,[parameter.key]:Number(e.currentTarget.value)}})} onKeyUp={e=>s.updateTrack(track.id,{chain:{...chain,[parameter.key]:Number(e.currentTarget.value)}})} disabled={s.recording}/></label>)}</div>}
        </section>)}
        <p className="text-[10px] leading-relaxed text-subtle">Reverb uses an original synthesized stereo impulse. Delay feedback is limited to 70%. Advanced repair and pitch tools are not implemented.</p>
      </div>
    </aside>
    <Modal open={saveOpen} onClose={()=>setSaveOpen(false)} title="Save user vocal preset" description="Save a reusable copy of this track's current insert chain. The source recordings are not changed.">
      <form onSubmit={event=>{event.preventDefault();save();}}>
        <label className="field"><span>Preset name</span><input autoFocus maxLength={100} required value={presetName} onChange={event=>setPresetName(event.target.value)} placeholder="Name this vocal chain"/></label>
        <div className="mt-5 flex justify-end gap-2"><button type="button" className="btn" onClick={()=>setSaveOpen(false)}>Cancel</button><button type="submit" className="btn-primary" disabled={!presetName.trim()}>Save preset</button></div>
      </form>
    </Modal>
  </>;
}
