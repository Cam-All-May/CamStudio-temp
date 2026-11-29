import type { Asset,Project,Transfer } from '@/types/project';
const open=()=>new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open('cam-studio',1);r.onupgradeneeded=()=>{for(const s of ['projects','assets','recovery','transfers'])r.result.createObjectStore(s,{keyPath:'id'});};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
async function operation<T>(store:string,mode:IDBTransactionMode,fn:(s:IDBObjectStore)=>IDBRequest):Promise<T>{const db=await open();return new Promise((resolve,reject)=>{const tx=db.transaction(store,mode);const r=fn(tx.objectStore(store));tx.oncomplete=()=>{resolve(r.result as T);db.close();};tx.onerror=()=>{reject(tx.error);db.close();};tx.onabort=()=>{reject(tx.error||new Error('Storage write aborted'));db.close();};});}
export const listProjects=()=>operation<Project[]>('projects','readonly',s=>s.getAll());
export const getProject=(id:string)=>operation<Project|undefined>('projects','readonly',s=>s.get(id));
export async function saveProject(p:Project){await operation('recovery','readwrite',s=>s.put(p));await operation('projects','readwrite',s=>s.put(p));const saved=await getProject(p.id);if(saved?.updatedAt!==p.updatedAt)throw new Error('Project verification failed');}
export const recoverProject=(id:string)=>operation<Project|undefined>('recovery','readonly',s=>s.get(id));
export const getAsset=(id:string)=>operation<Asset|undefined>('assets','readonly',s=>s.get(id));
export async function putAsset(a:Asset){if(!a.size||!a.blob.size)throw new Error('Empty media cannot be committed');await operation('assets','readwrite',s=>s.put(a));const stored=await getAsset(a.id);if(stored?.blob.size!==a.size)throw new Error('Media persistence verification failed');}
export const saveTransfer=(t:Transfer)=>operation('transfers','readwrite',s=>s.put(t));
export const listTransfers=()=>operation<Transfer[]>('transfers','readonly',s=>s.getAll());
export const purgeProject=async(id:string)=>{await operation('projects','readwrite',s=>s.delete(id));await operation('recovery','readwrite',s=>s.delete(id));};
export const hash=async(blob:Blob)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer()))).map(b=>b.toString(16).padStart(2,'0')).join('');
