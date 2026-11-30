import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import Modal from '@/components/features/Modal';
import { newProjectSchema } from '@/lib/validations';
import { TEMPLATES,makeProject } from '@/constants/defaults';
import { useSession } from '@/hooks/useSession';
interface Props {open:boolean;onClose:()=>void;template?:string;onCreated:()=>void}
export default function NewProjectDialog({open,onClose,template='Blank Session',onCreated}:Props){const session=useSession();const {register,handleSubmit,formState:{errors}}=useForm<z.infer<typeof newProjectSchema>>({resolver:zodResolver(newProjectSchema),values:{name:'Untitled session',template}});return <Modal open={open} onClose={onClose} title="A new beginning" description="Create an editable local session. Templates contain tracks, never fake recordings."><form className="space-y-5" onSubmit={handleSubmit(async v=>{try{await session.open(makeProject(v.name,v.template));onClose();onCreated();}catch(e){toast.error(e instanceof Error?e.message:'Could not open the new session. Your current session is preserved.');}})}><label className="field">Session name<input autoFocus {...register('name')}/></label>{errors.name&&<p className="flex gap-2 text-sm text-danger"><AlertCircle size={16}/>{errors.name.message}</p>}<label className="field">Starting template<select {...register('template')}>{TEMPLATES.map(t=><option key={t}>{t}</option>)}</select></label><p className="text-xs leading-relaxed text-subtle">Files stay in this browser. Export a CAMX backup for important work; browser storage can be evicted.</p><div className="flex justify-end gap-3"><button type="button" className="btn" onClick={onClose}>Cancel</button><button className="btn-primary" disabled={session.busy||session.recording}>Create session</button></div></form></Modal>;}
