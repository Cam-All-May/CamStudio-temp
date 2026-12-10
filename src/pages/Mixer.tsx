import { useState } from 'react';
import { Volume2,Activity,ArrowRight,SlidersHorizontal } from 'lucide-react';
import MobileTabs from '@/components/features/MobileTabs';
import { useSession } from '@/hooks/useSession';
import ChannelStrip from '@/components/features/ChannelStrip';
import Meter from '@/components/features/Meter';
import { engine } from '@/lib/audio/engine';
import WorkspaceTransport from '@/components/features/WorkspaceTransport';
interface Props {onAction:(a:string)=>void;docked?:boolean}
export default function Mixer({onAction,docked=false}:Props){
  const [section,setSection]=useState('tracks'),s=useSession();
  if(docked)return <div className="flex h-full min-h-0 flex-col p-3">
    <div className="mb-2 flex shrink-0 items-center gap-3">
      <div><p className="eyebrow">Channel desk</p><h2 className="text-sm font-semibold">Track mixer</h2></div>
      <span className="text-[10px] text-subtle">{s.project.tracks.length} channels</span>
      <div className="ml-auto flex items-center gap-3">
        <div className="w-28"><Meter label getAnalyser={()=>engine.master}/></div>
        <button className="btn min-h-[34px] px-2 text-[10px]" onClick={()=>onAction('export')}>Export mix <ArrowRight size={12}/></button>
      </div>
    </div>
    <div className="flex min-h-0 flex-1 gap-3 overflow-x-auto overflow-y-hidden pb-1">
      {s.project.tracks.map(track=><ChannelStrip key={track.id} track={track} compact/> )}
    </div>
  </div>;
  return <div className="h-full overflow-auto p-5 md:p-6">
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div><p className="eyebrow mb-1">Every layer has a place</p><h1 className="text-2xl font-semibold">Session mixer</h1></div>
      <div className="flex flex-wrap items-center gap-2"><WorkspaceTransport workspace="mixer" label="Mixer session playback" project={s.project} compact/><button className="btn" onClick={()=>onAction('export')}>Export stereo mix <ArrowRight size={14}/></button></div>
    </div>
    <div className="mb-6 flex flex-wrap items-center gap-3 rounded border bg-panel px-4 py-3 text-xs text-subtle"><Activity size={14} className="text-primary"/><span>Source → clip gain / fades → inserts → track fader → stereo pan → master → output</span></div>
    <MobileTabs label="Mixer sections" value={section} onChange={setSection} tabs={[{id:'tracks',label:'Tracks',icon:<SlidersHorizontal size={15}/>},{id:'master',label:'Master',icon:<Volume2 size={15}/>}]}/>
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_230px]">
      <div data-mpanel="tracks" data-active={section==='tracks'} className="grid grid-cols-2 items-start gap-3 sm:grid-cols-3 lg:grid-cols-4">{s.project.tracks.map(track=><ChannelStrip key={track.id} track={track}/>)}</div>
      <aside data-mpanel="master" data-active={section==='master'} className="surface self-start p-5"><p className="eyebrow mb-3">Stereo output</p><h2 className="mb-6 flex items-center gap-2 text-base font-semibold"><Volume2 size={18} className="text-primary"/>Master</h2><Meter label getAnalyser={()=>engine.master}/><div className="mt-6 space-y-3 text-xs"><div className="flex justify-between"><span className="text-subtle">Output</span><span>System default</span></div><div className="flex justify-between"><span className="text-subtle">Measurement</span><span>Sample peak</span></div><div className="flex justify-between"><span className="text-subtle">Routing</span><span>Track → master</span></div></div><p className="mt-6 border-t pt-4 text-[11px] leading-relaxed text-subtle">Leave headroom. Peaks at or above 0 dBFS can clip the WAV export. This is not a true-peak or integrated-loudness meter.</p><p className="mt-4 text-[11px] leading-relaxed text-subtle">Buses, sends, returns, master inserts and automation are not implemented. No inactive routing controls are exposed.</p><button className="btn mt-5 w-full" onClick={()=>onAction('help')}>Gain-staging guide</button></aside>
    </div>
  </div>;
}
