import type { RecordingProvenance } from '@/types/project';
export interface CaptureJournal {id:string;name:string;trackId:string;projectId:string;start:number;mime:string;chunks:Blob[];updatedAt:string;provenance?:RecordingProvenance}
const db=()=>new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open('cam-recording-recovery',1);r.onupgradeneeded=()=>r.result.createObjectStore('takes',{keyPath:'id'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
async function op<T>(mode:IDBTransactionMode,fn:(s:IDBObjectStore)=>IDBRequest){const d=await db();return new Promise<T>((resolve,reject)=>{const t=d.transaction('takes',mode),r=fn(t.objectStore('takes'));t.oncomplete=()=>{resolve(r.result);d.close();};t.onerror=()=>{reject(t.error);d.close();};t.onabort=()=>{reject(t.error);d.close();};});}
export const saveJournal=(j:CaptureJournal)=>op('readwrite',s=>s.put(j));
export const deleteJournal=(id:string)=>op('readwrite',s=>s.delete(id));
export const pendingTakes=()=>op<CaptureJournal[]>('readonly',s=>s.getAll());
