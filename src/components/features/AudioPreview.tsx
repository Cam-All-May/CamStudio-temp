import { useMemo } from 'react';
import type { Asset,Clip } from '@/types/project';
import { makeProject,makeTrack } from '@/constants/defaults';
import { uid } from '@/lib/utils';
import WorkspaceTransport from '@/components/features/WorkspaceTransport';
export default function AudioPreview({asset}:{asset:Asset}){
 const project=useMemo(()=>{
  const p=makeProject('Source preview'),track=makeTrack('Dry source preview','audio',0);
  track.chain.bypass=true;
  const clip:Clip={id:uid(),trackId:track.id,assetId:asset.id,name:asset.name,start:0,offset:0,duration:asset.duration,gain:0,fadeIn:0,fadeOut:0,locked:true};
  return{...p,name:asset.name,tracks:[track],clips:[clip],assetIds:[asset.id],loop:{enabled:false,start:0,end:asset.duration}};
 },[asset.id,asset.name,asset.duration]);
 return <WorkspaceTransport workspace={'asset:'+asset.id} label={'Source preview · '+asset.name} project={project} startAt={0} normalizeClipStart compact confirmReplace/>;
}