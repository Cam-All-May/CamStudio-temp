import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
interface Props {open:boolean;onClose:()=>void;title:string;description?:string;children:ReactNode}
export default function Modal({open,onClose,title,description,children}:Props){return <Dialog.Root open={open} onOpenChange={v=>{if(!v)onClose();}}><Dialog.Portal><Dialog.Overlay className="modal-overlay"><Dialog.Content className="modal-content surface p-6" aria-describedby={description?'modal-description':undefined}><div className="mb-5 flex items-center justify-between"><Dialog.Title className="text-xl font-semibold">{title}</Dialog.Title><Dialog.Close className="icon-btn" aria-label="Close dialog"><X size={18}/></Dialog.Close></div>{description&&<Dialog.Description id="modal-description" className="mb-5 text-sm leading-relaxed text-subtle">{description}</Dialog.Description>}{children}</Dialog.Content></Dialog.Overlay></Dialog.Portal></Dialog.Root>;}
