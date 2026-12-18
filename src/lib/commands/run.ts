import { applyPreset, togglePanel } from '@/lib/dock/layout';
import { setDockLayout } from '@/lib/dock/store';
import type { Command } from './registry';

export function toggleFullscreen(): void {
  try {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen();
  } catch { /* browsers may refuse outside a user gesture */ }
}
/** Runs a registry command. `onAction` is the app router for session/navigation actions. */
export function runCommand(command: Command, onAction: (action: string) => void): void {
  if (command.kind === 'action' && command.action) onAction(command.action);
  else if (command.kind === 'panel' && command.panel) setDockLayout(l => togglePanel(l, command.panel!));
  else if (command.kind === 'layout' && command.preset) { const next = applyPreset(command.preset); if (next) setDockLayout(next); }
  else if (command.kind === 'fullscreen') toggleFullscreen();
}
