import { useEffect,useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { useSession } from '@/hooks/useSession';
import { engine } from '@/lib/audio/engine';

export function useShortcuts(onAction:(a:string)=>void){
  const s=useSession(),location=useLocation();
  const ref=useRef({s,onAction,pathname:location.pathname});
  ref.current={s,onAction,pathname:location.pathname};
  useEffect(()=>{
    const down=(e:KeyboardEvent)=>{
      const target=e.target as HTMLElement;
      if(target.closest('input,textarea,select,button,[role=button],[contenteditable=true]')||document.querySelector('[role=dialog]'))return;
      const {s,onAction,pathname}=ref.current;
      const key=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey;
      if(mod&&key==='k'){e.preventDefault();onAction('commands');return;}
      if(mod&&key==='s'){e.preventDefault();onAction('save');return;}
      if(mod&&key==='o'){e.preventDefault();onAction('import');return;}
      if(mod&&key==='z'){e.preventDefault();if(e.shiftKey)s.redo();else s.undo();return;}
      if(mod&&key==='y'){e.preventDefault();s.redo();return;}
      if(e.altKey&&(key==='arrowup'||key==='arrowdown')&&(pathname==='/studio'||pathname==='/edit')){\n        e.preventDefault();\n        const index=s.project.tracks.findIndex(track=>track.id===s.selectedTrack);\n        const target=s.project.tracks[index+(key==='arrowup'?-1:1)];\n        if(index>=0&&target)s.reorderTrack(s.selectedTrack,target.id);\n        return;\n      }\n      if(mod)return;
      if(key===' '){
        e.preventDefault();
        if(engine.state==='PLAYING'){engine.pause(pathname.slice(1)||'studio');return;}
        if(!s.busy){
          const owner=pathname.slice(1)||'studio';
          void engine.play(s.project,engine.time,{owner,label:owner==='edit'?'Edit arrangement':owner==='mixer'?'Mixer session playback':'Studio arrangement'}).catch(error=>toast.error(error instanceof Error?error.message:'Playback could not start.'));
        }
        return;
      }
      if(key==='enter'){if(engine.state==='PLAYING')engine.stop(true,pathname.slice(1)||'studio');return;}
      if(key==='r'&&pathname==='/record')onAction('record-toggle');
      if(key==='s'&&(pathname==='/studio'||pathname==='/edit'))s.split();
      if((key==='delete'||key==='backspace')&&(pathname==='/studio'||pathname==='/edit')){e.preventDefault();s.deleteClip();}
      if(key==='home'&&(pathname==='/studio'||pathname==='/edit')){e.preventDefault();engine.seek(0,pathname.slice(1));}
      if(key==='end'&&(pathname==='/studio'||pathname==='/edit')){e.preventDefault();engine.seek(Math.max(0,...s.project.clips.map(c=>c.start+c.duration)),pathname.slice(1));}
    };
    window.addEventListener('keydown',down);
    return()=>window.removeEventListener('keydown',down);
  },[]);
}
