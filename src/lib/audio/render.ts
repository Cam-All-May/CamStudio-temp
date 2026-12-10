import type { Project,Track } from '@/types/project';
import { engine } from '@/lib/audio/engine';
import { trackGraph } from '@/lib/audio/graph';
import { dbToGain } from '@/lib/utils';
import { encodeWav,measure } from '@/lib/audio/wav';

export function selectRenderTracks(tracks:Track[],trackId?:string):Track[] {
  const selected=trackId?tracks.filter(track=>track.id===trackId):tracks;
  if(trackId&&!selected.length)throw new Error('The selected track no longer exists.');
  return selected;
}

export function isRenderTrackAudible(track:Track,renderTracks:Track[]):boolean {
  const solo=renderTracks.some(item=>item.solo);
  return !track.mute&&(!solo||track.solo);
}

export function renderTailSeconds(track:Track):number {
  if(track.chain.bypass)return 0;
  const reverb=track.chain.reverb?track.chain.decay:0;
  const delay=track.chain.delay
    ? track.chain.delayTime*Math.ceil(Math.log(.001)/Math.log(Math.max(.001,Math.min(.999,track.chain.feedback))))
    : 0;
  return Math.min(30,reverb+Math.min(20,delay));
}

export async function renderMix(p:Project,rate=48000,bits:16|24=24,trackId?:string,range?:{start:number;end:number}){
  const renderTracks=selectRenderTracks(p.tracks,trackId);
  const clips=p.clips.filter(clip=>!trackId||clip.trackId===trackId);
  if(!clips.length)throw new Error('Import or record audio before rendering.');
  const start=range?range.start:0;
  const tail=Math.max(0,...renderTracks.map(renderTailSeconds));
  const projectEnd=Math.max(...clips.map(clip=>clip.start+clip.duration));
  const end=range?range.end:projectEnd+tail;
  if(!Number.isFinite(start)||!Number.isFinite(end)||start<0||end<=start)throw new Error('Render range must have a finite start and an end after the start.');
  const duration=end-start;
  if(duration>600)throw new Error('Render range must not exceed ten minutes.');
  const activeClips=clips.filter(clip=>Math.min(end,clip.start+clip.duration)>Math.max(start,clip.start));
  if(!activeClips.length)throw new Error('No audio clips overlap the selected render range.');

  const previousPinned=new Set(engine.pinned);
  const graphs=new Map<string,ReturnType<typeof trackGraph>>();
  try{
    engine.pinned=new Set(activeClips.map(clip=>clip.assetId));
    for(const id of engine.pinned)await engine.buffer(id);
    const ctx=new OfflineAudioContext(2,Math.ceil(duration*rate),rate);
    for(const track of renderTracks)graphs.set(track.id,trackGraph(ctx,track,ctx.destination,isRenderTrackAudible(track,renderTracks)));
    for(const clip of activeClips){
      const from=Math.max(start,clip.start),to=Math.min(end,clip.start+clip.duration);
      if(to<=from)continue;
      const source=ctx.createBufferSource(),gain=ctx.createGain();
      source.buffer=engine.buffers.get(clip.assetId)!;
      const at=from-start,length=to-from,level=dbToGain(clip.gain);
      const fadeIn=Math.min(clip.fadeIn,length/2),fadeOut=Math.min(Math.max(.003,clip.fadeOut),length/2);
      gain.gain.setValueAtTime(fadeIn?0:level,at);
      if(fadeIn)gain.gain.linearRampToValueAtTime(level,at+fadeIn);
      gain.gain.setValueAtTime(level,at+length-Math.max(.003,fadeOut));
      gain.gain.linearRampToValueAtTime(0,at+length);
      source.connect(gain);
      const graph=graphs.get(clip.trackId);
      if(!graph)throw new Error('A clip references a track that is not available for this render.');
      gain.connect(graph.input);
      source.start(at,clip.offset+from-clip.start,length);
    }
    const buffer=await ctx.startRendering();
    const report=measure(buffer);
    if(report.invalid)throw new Error('Render contains invalid samples; no file was created.');
    return{blob:encodeWav(buffer,bits),buffer,report,duration,rate,bits,channels:2};
  }finally{
    for(const graph of graphs.values())graph.dispose();
    engine.pinned=previousPinned;
  }
}
