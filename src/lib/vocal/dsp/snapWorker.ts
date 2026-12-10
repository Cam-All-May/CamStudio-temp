import { snapChannels, type SnapEngineOptions } from './snapEngine';
interface Request { id:number; channels:Float32Array[]; sampleRate:number; options:SnapEngineOptions }
const scope=self as unknown as {addEventListener:(type:'message',fn:(event:MessageEvent<Request>)=>void)=>void;postMessage:(value:unknown,transfer?:Transferable[])=>void};
scope.addEventListener('message',(event)=>{const {id,channels,sampleRate,options}=event.data;try{const result=snapChannels(channels,sampleRate,options);scope.postMessage({id,channels:result},result.map(channel=>channel.buffer as ArrayBuffer));}catch(error){scope.postMessage({id,error:error instanceof Error?error.message:'Snap to Scale failed.'});}});
