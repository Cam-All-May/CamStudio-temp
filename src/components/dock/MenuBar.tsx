import { Fragment } from 'react';
import { Files, Scissors } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { EDIT_MENU, FILE_MENU, getCommand } from '@/lib/commands/registry';
import { runCommand } from '@/lib/commands/run';

function Menu({ label, icon: Icon, items, onAction }: { label: string; icon: typeof Files; items: readonly string[]; onAction: (a: string) => void }) {
  return <DropdownMenu>
    <DropdownMenuTrigger asChild><button type="button" className="topbar-action menubar-trigger" aria-label={`${label} menu`}><Icon size={15} aria-hidden /><span className="menubar-label">{label}</span></button></DropdownMenuTrigger>
    <DropdownMenuContent align="start" className="dock-menu w-64">
      {items.map((id, i) => {
        if (id === '-') return <DropdownMenuSeparator key={`s${i}`} />;
        const c = getCommand(id); if (!c) return null;
        return <Fragment key={id}><DropdownMenuItem onSelect={() => runCommand(c, onAction)}>{c.title}</DropdownMenuItem></Fragment>;
      })}
    </DropdownMenuContent>
  </DropdownMenu>;
}

export default function MenuBar({ onAction }: { onAction: (a: string) => void }) {
  return <nav className="desktop-only menubar flex shrink-0 items-center gap-1" aria-label="Menu bar">
    <Menu label="File" icon={Files} items={FILE_MENU} onAction={onAction} />
    <Menu label="Edit" icon={Scissors} items={EDIT_MENU} onAction={onAction} />
  </nav>;
}
