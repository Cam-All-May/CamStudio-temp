import { useEffect, useState } from 'react';
import type { Session as SupabaseSession } from '@supabase/supabase-js';
import { toast } from 'sonner';
import { Cloud, CloudDownload, CloudUpload, LogIn, LogOut, RefreshCw, ShieldCheck, UserPlus } from 'lucide-react';
import { useSession } from '@/hooks/useSession';
import { supabase, supabaseConfigured } from '@/lib/supabase';
import { listCloudProjects, restoreCloudProject, saveCloudProject, type CloudProjectRow } from '@/lib/cloud';
import { SharedAssetLibraryPanel } from './SharedAssetLibraryPanel';
import Modal from '@/components/features/Modal';

function formatTransferSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export default function CloudAccountPanel() {
  const s = useSession();
  const [session, setSession] = useState<SupabaseSession | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [projects, setProjects] = useState<CloudProjectRow[]>([]);
  const [showSignup, setShowSignup] = useState(false);
  const [pendingSave,setPendingSave]=useState(false);
  const [pendingRestore,setPendingRestore]=useState<CloudProjectRow|null>(null);

  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    supabase.auth.getSession().then(({ data }) => { if (alive) setSession(data.session); });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      if (alive) { setSession(next); if (!next) setProjects([]); }
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, []);

  const refresh = async () => {
    if (!session?.user) return;
    setBusy(true);
    try { setProjects(await listCloudProjects()); }
    catch (error) { toast.error(error instanceof Error ? error.message : 'Could not load cloud projects.'); }
    finally { setBusy(false); }
  };

  useEffect(() => {
    if (!session?.user) return;
    let active = true;
    listCloudProjects().then(rows => { if (active) setProjects(rows); })
      .catch(error => { if (active) toast.error(error instanceof Error ? error.message : 'Could not load cloud projects.'); });
    return () => { active = false; };
  }, [session?.user?.id]);

  const authenticate = async () => {
    if (!supabase || !email.trim() || password.length < 8) {
      toast.error('Enter a valid email and a password with at least 8 characters.');
      return;
    }
    setBusy(true);
    try {
      if (showSignup) {
        const username = `cam_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(), password, options: { data: { username }, emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        if (!data.session) toast.success('Account created. Check your email to confirm, then sign in.');
        else toast.success('Account created and signed in.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        toast.success('Signed in. Local projects remain on this device until you choose to sync them.');
      }
      setPassword('');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Authentication failed.');
    } finally { setBusy(false); }
  };

  const estimatedBytes = [...s.assets.values()].reduce((total, asset) => total + Math.max(0, asset.size), 0);

  const saveCloud = () => {
    if (!session?.user || busy || s.recording || s.busy) return;
    setPendingSave(true);
  };

  const confirmSaveCloud = async () => {
    const user = session?.user;
    if (!user || busy || s.recording || s.busy) return;
    setPendingSave(false);
    setBusy(true);
    try {
      await s.save();
      const result = await saveCloudProject(user, s.project, s.assets);
      toast.success(`Cloud snapshot saved · revision ${result.revision} · ${result.sourceCount} sources verified.`);
      setProjects(await listCloudProjects());
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Cloud save failed. Your local project remains available.');
    } finally { setBusy(false); }
  };

  const restore = (row: CloudProjectRow) => {
    if (!session?.user || busy || s.recording || s.busy) return;
    setPendingRestore(row);
  };

  const confirmRestore = async () => {
    const user = session?.user;
    if (!user || !pendingRestore || busy || s.recording || s.busy) return;
    const row = pendingRestore;
    setPendingRestore(null);
    setBusy(true);
    try {
      const project = await restoreCloudProject(row, user.id);
      await s.open(project);
      toast.success('Verified cloud project restored as a separate local copy.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Cloud restore failed. Existing projects remain unchanged.');
    } finally { setBusy(false); }
  };

  if (!supabaseConfigured || !supabase) return <section className="surface p-6">
    <div className="mb-3 flex items-center gap-2"><Cloud size={18} className="text-subtle"/><h2 className="text-base font-semibold">Optional cloud account</h2></div>
    <span className="tag">NOT CONFIGURED</span>
    <p className="mt-4 text-xs leading-relaxed text-subtle">Local recording, editing and CAMX backups work without an account. To enable sign-in and private cloud snapshots, configure VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY (or legacy VITE_SUPABASE_ANON_KEY) in the build environment, then rebuild. Only the public publishable/anon key belongs in this browser application.</p>
  </section>;

  if (!session?.user) return <section className="surface p-6">
    <div className="mb-3 flex items-center gap-2"><Cloud size={18} className="text-primary"/><h2 className="text-base font-semibold">Optional cloud account</h2></div>
    <p className="mb-4 text-xs leading-relaxed text-subtle">Sign in to save a private project snapshot and source media. Local autosave remains active whether you sign in or not.</p>
    <label className="field mb-3">Email<input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label>
    <label className="field mb-4">Password<input type="password" autoComplete={showSignup?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters"/></label>
    <button className="btn-primary w-full" disabled={busy} onClick={()=>void authenticate()}>{showSignup?<UserPlus size={14}/>:<LogIn size={14}/>} {busy?'Please wait…':showSignup?'Create account':'Sign in'}</button>
    <button className="mt-3 min-h-[40px] text-xs text-primary" onClick={()=>setShowSignup(v=>!v)}>{showSignup?'Already have an account? Sign in':'New here? Create an account'}</button>
  </section>;

  return <section className="surface p-6">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-2"><Cloud size={18} className="text-primary"/><h2 className="text-base font-semibold">Private cloud</h2></div><button className="btn min-h-[36px]" disabled={busy} onClick={()=>{if(!supabase)return;void supabase.auth.signOut().then(({error})=>error?toast.error(error.message):toast.success('Signed out. Local projects remain on this device.'));}}><LogOut size={13}/>Sign out</button></div>
    <div className="mb-4 flex items-center gap-2 text-xs text-subtle"><ShieldCheck size={14} className="text-signal"/>Signed in as {session.user.email}</div>
    <p className="mb-4 text-xs leading-relaxed text-subtle">Cloud saving is manual. Original media is uploaded to the shared private creative asset library and verified by SHA-256. Local copies are retained. A revision conflict stops the overwrite and protects both copies.</p>
    <div className="mb-5 flex flex-wrap gap-2"><button className="btn-primary" disabled={busy||s.busy||s.recording} onClick={()=>void saveCloud()}><CloudUpload size={14}/>{busy?'Working…':'Save current project to cloud'}</button><button className="btn" disabled={busy} onClick={()=>void refresh()}><RefreshCw size={14}/>Refresh</button></div>
    <div className="border-t pt-4"><div className="mb-3 flex items-center justify-between"><h3 className="text-sm font-semibold">Your cloud projects</h3><span className="text-[10px] text-subtle">{projects.length} snapshots</span></div>
      {projects.length?projects.map(row=><div key={row.id} className="mb-2 flex flex-wrap items-center gap-3 rounded border p-3"><div className="min-w-0 flex-1"><p className="truncate text-xs font-medium">{row.project_name}</p><p className="mt-1 text-[10px] text-subtle">Revision {row.revision} · {new Date(row.updated_at).toLocaleString()}</p></div><button className="btn min-h-[36px] px-3 text-xs" disabled={busy||s.busy||s.recording} onClick={()=>void restore(row)}><CloudDownload size={13}/>Restore copy</button></div>):<p className="text-xs text-subtle">No cloud projects found. Save the current project to create your first snapshot.</p>}
    </div>
    <SharedAssetLibraryPanel />
    <p className="mt-4 text-[10px] leading-relaxed text-subtle">Cloud storage is not a replacement for an external CAMX backup. Sign-out stops cloud access but does not delete local data or revoke already downloaded copies.</p>
    <Modal open={pendingSave} onClose={()=>setPendingSave(false)} title="Save a private cloud snapshot?" description="This is a manual upload. Local autosave remains active and original local media is retained.">
      <div className="space-y-4"><p className="text-sm">Project: <strong>{s.project.name}</strong></p><p className="text-xs text-subtle">Up to {formatTransferSize(estimatedBytes)} of original source audio may upload. This uses your internet data and Supabase storage quota. SHA-256 checks are performed on the uploaded sources.</p><div className="flex justify-end gap-2"><button className="btn" onClick={()=>setPendingSave(false)}>Cancel</button><button className="btn-primary" onClick={()=>void confirmSaveCloud()} disabled={busy||s.recording||s.busy}>Upload private snapshot</button></div></div>
    </Modal>
    <Modal open={!!pendingRestore} onClose={()=>setPendingRestore(null)} title="Restore cloud project as a separate copy?" description="The existing local project will not be overwritten. A verified copy will be created and opened locally.">
      {pendingRestore&&<div className="space-y-4"><p className="text-sm font-medium">{pendingRestore.project_name}</p><div className="flex justify-end gap-2"><button className="btn" onClick={()=>setPendingRestore(null)}>Cancel</button><button className="btn-primary" onClick={()=>void confirmRestore()} disabled={busy||s.recording||s.busy}>Restore separate copy</button></div></div>}
    </Modal>
  </section>;
}
