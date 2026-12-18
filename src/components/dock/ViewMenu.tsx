import { LayoutPanelLeft } from 'lucide-react';
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { applyPreset, isOpen, PANEL_IDS, PANEL_META, PRESETS, togglePanel } from '@/lib/dock/layout';
import { defaultLayout } from '@/lib/dock/layout';
import { setDockLayout, useDockLayout } from '@/lib/dock/store';
import { toggleFullscreen } from '@/lib/commands/run';

export default function ViewMenu() {
  const layout = useDockLayout();
  return <DropdownMenu>
    <DropdownMenuTrigger asChild><button type="button" className="topbar-action" aria-label="View and layout" title="Panels, layouts and full screen"><LayoutPanelLeft size={16} /><span className="topbar-action-label">View</span></button></DropdownMenuTrigger>
    <DropdownMenuContent align="end" className="dock-menu w-64">
      <DropdownMenuLabel>Panels</DropdownMenuLabel>
      {PANEL_IDS.map(id => <DropdownMenuCheckboxItem key={id} checked={isOpen(layout, id)} onCheckedChange={() => setDockLayout(l => togglePanel(l, id))} title={PANEL_META[id].hint}>{PANEL_META[id].title}</DropdownMenuCheckboxItem>)}
      <DropdownMenuSeparator />
      <DropdownMenuLabel>Layouts</DropdownMenuLabel>
      {PRESETS.map(p => <DropdownMenuItem key={p.id} title={p.description} onSelect={() => { const next = applyPreset(p.id); if (next) setDockLayout(next); }}>{p.name}</DropdownMenuItem>)}
      <DropdownMenuItem onSelect={() => setDockLayout(defaultLayout())}>Reset layout</DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem onSelect={toggleFullscreen}>Full screen</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>;
}
