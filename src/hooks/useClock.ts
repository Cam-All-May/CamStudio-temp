import { useEffect,useState } from 'react';
import { engine } from '@/lib/audio/engine';
import { capture } from '@/lib/audio/recorder';
export function useClock(){const [clock,setClock]=useState({time:0,state:'STOPPED',context:'Not enabled'});useEffect(()=>{let frame=0,last=0;const tick=(t:number)=>{if(t-last>(localStorage.getItem('cam-low-power')==='true'?150:50)){last=t;setClock({time:capture.recording?(capture.journal?.start||0)+(engine.context!.currentTime-capture.started):engine.time,state:capture.recording?'RECORDING':engine.state,context:engine.context?.state||'Not enabled'});}frame=requestAnimationFrame(tick);};frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame);},[]);return clock;}
