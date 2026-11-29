import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
export const cn=(...inputs:ClassValue[])=>twMerge(clsx(inputs));
export const uid=()=>crypto.randomUUID();
export const dbToGain=(db:number)=>Math.pow(10,db/20);
export const time=(s:number)=>`${Math.floor(s/60).toString().padStart(2,'0')}:${(s%60).toFixed(2).padStart(5,'0')}`;
export const bytes=(n:number)=>n<1048576?`${(n/1024).toFixed(1)} KB`:`${(n/1048576).toFixed(1)} MB`;
export const safeName=(s:string)=>s.replace(/[^a-zA-Z0-9 _.-]/g,'_').slice(0,100)||'untitled';
export function download(blob:Blob,name:string){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=safeName(name);a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);}
