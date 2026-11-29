import { useEffect,useState } from 'react';
import type { Asset } from '@/types/project';
export default function AudioPreview({asset}:{asset:Asset}){const [url,setUrl]=useState('');useEffect(()=>{const u=URL.createObjectURL(asset.blob);setUrl(u);return()=>URL.revokeObjectURL(u);},[asset.blob]);return <audio aria-label={`Preview ${asset.name}`} src={url||undefined} controls preload="none" className="h-10 w-full max-w-md"/>;}
