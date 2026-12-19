import { lazy,Suspense,useEffect,useState } from 'react';
import { Routes,Route,Navigate,useLocation } from 'react-router-dom';
import { AnimatePresence,motion,useReducedMotion } from 'framer-motion';
import { Toaster } from 'sonner';
import { useSession } from '@/hooks/useSession';
import { useTheme } from '@/hooks/useTheme';
import { useAppActions } from '@/hooks/useAppActions';
import { useShortcuts } from '@/hooks/useShortcuts';
import Sidebar from '@/components/layout/Sidebar';
import MobileTabBar from '@/components/layout/MobileTabBar';
import Topbar from '@/components/layout/Topbar';
import Transport from '@/components/layout/Transport';
import PhoneTransport from '@/components/layout/PhoneTransport';
import { useIsPhone } from '@/hooks/useTransportSettings';
import NewProjectDialog from '@/components/features/NewProjectDialog';
import ExportDialog from '@/components/features/ExportDialog';
import CommandPalette from '@/components/features/CommandPalette';
import HelpDialog from '@/components/features/HelpDialog';
import DockHost from '@/components/dock/DockHost';
import AssetPreviewDock from '@/components/features/AssetPreviewDock';
const Home=lazy(()=>import('@/pages/Home')),Studio=lazy(()=>import('@/pages/Studio')),Record=lazy(()=>import('@/pages/Record')),Vocals=lazy(()=>import('@/pages/Vocals')),Mixer=lazy(()=>import('@/pages/Mixer')),Effects=lazy(()=>import('@/pages/Effects')),Library=lazy(()=>import('@/pages/Library')),Bridge=lazy(()=>import('@/pages/Bridge')),Settings=lazy(()=>import('@/pages/Settings')),NotFound=lazy(()=>import('@/pages/NotFound'));
export default function App(){
 const s=useSession(),a=useAppActions(),location=useLocation(),reduceMotion=useReducedMotion(),phone=useIsPhone();
 const [sidebarCollapsed,setSidebarCollapsed]=useState(()=>localStorage.getItem('cam-sidebar-collapsed')==='true');
 useTheme();useShortcuts(a.onAction);
 useEffect(()=>{document.documentElement.dataset.density=localStorage.getItem('cam-density')||'compact';document.documentElement.classList.toggle('reduced',localStorage.getItem('cam-low-power')==='true');},[]);
 const toggleSidebar=()=>setSidebarCollapsed(value=>{localStorage.setItem('cam-sidebar-collapsed',String(!value));return !value;});
 return <div data-app-shell data-sidebar-collapsed={sidebarCollapsed} className="flex h-[100dvh] min-h-0 overflow-hidden bg-background">
  <Sidebar collapsed={sidebarCollapsed} onToggle={toggleSidebar}/>
  <div className="flex min-h-0 min-w-0 flex-1 flex-col">
   <Topbar onAction={a.onAction}/>
   {!phone&&<Transport onAction={a.onAction}/>}
   {a.working&&<div className="shrink-0 border-b bg-primary/10 px-6 py-2 text-xs text-primary" role="status">{a.working} Indeterminate progress; original files remain unchanged.</div>}
   <DockHost onAction={a.onAction}>
   <AnimatePresence mode="wait" initial={false}>
    <motion.main key={location.pathname} className="workspace min-h-0 flex-1 overflow-hidden" initial={reduceMotion?false:{opacity:0,y:7}} animate={{opacity:1,y:0}} exit={reduceMotion?undefined:{opacity:0,y:-4}} transition={{duration:reduceMotion?0:.18,ease:[.2,.75,.25,1]}}>
     <Suspense fallback={<div className="flex h-full items-center justify-center text-sm text-subtle">Opening workspace…</div>}>
      <Routes location={location}>
       <Route path="/" element={<Navigate to="/studio" replace/>}/>
       <Route path="/home" element={<Home onAction={a.onAction}/>}/>
       <Route path="/studio" element={<Studio onAction={a.onAction}/>}/>
       <Route path="/edit" element={<Navigate to="/studio?mode=edit" replace/>}/>
       <Route path="/record" element={<Record onAction={a.onAction}/>}/>
       <Route path="/vocals" element={<Vocals onAction={a.onAction}/>}/>
       <Route path="/mixer" element={<Mixer onAction={a.onAction}/>}/>
       <Route path="/fx" element={<Effects onAction={a.onAction}/>}/>
       <Route path="/library" element={<Library onAction={a.onAction}/>}/>
       <Route path="/bridge" element={<Bridge onAction={a.onAction}/>}/>
       <Route path="/settings" element={<Settings onAction={a.onAction}/>}/>
       <Route path="*" element={<NotFound/>}/>
      </Routes>
     </Suspense>
    </motion.main>
   </AnimatePresence>
   </DockHost>
   <AssetPreviewDock />
   {phone&&<PhoneTransport onAction={a.onAction}/>}
   <MobileTabBar onAction={a.onAction}/>
  </div>
  <input type="file" multiple accept="audio/*,.wav,.mp3,.flac,.m4a,.ogg,.webm" className="hidden" ref={a.audioInput} onChange={e=>{if(e.target.files)void s.importFiles(e.target.files);e.target.value='';}}/>
  <input type="file" accept=".camx,.zip" className="hidden" ref={a.packageInput} onChange={e=>{void a.importPackage(e.target.files?.[0]);e.target.value='';}}/>
  <NewProjectDialog open={a.dialog==='new'} template={a.template} onClose={a.close} onCreated={()=>a.onAction('studio')}/>
  {a.dialog==='export'&&<ExportDialog open selected={a.exportSelected} onClose={a.close}/>}
  <CommandPalette open={a.dialog==='commands'} onClose={a.close} onAction={a.onAction}/>
  <HelpDialog open={a.dialog==='help'} onClose={a.close}/>
  <Toaster position="top-right" toastOptions={{style:{background:'hsl(var(--raised))',color:'hsl(var(--foreground))',border:'1px solid hsl(var(--border))'}}}/>
 </div>;
}
