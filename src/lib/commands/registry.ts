import { PANEL_IDS, PANEL_META, PRESETS, type DockPanelId } from '@/lib/dock/layout';

/** Single source of truth for everything the user, the palette, shortcuts and (later) an AI assistant may trigger. */
export type CommandKind = 'action' | 'panel' | 'layout' | 'fullscreen';
export interface Command {
  id: string;
  title: string;
  group: 'Session' | 'Edit' | 'Go to' | 'View' | 'Panels' | 'Layout' | 'Help';
  keywords: string[];
  kind: CommandKind;
  /** kind 'action': the string handed to the app's onAction router. */
  action?: string;
  panel?: DockPanelId;
  preset?: string;
  /** Anything that deletes or overwrites user work must be confirmed by a human, even when an assistant proposes it. */
  destructive?: boolean;
}

const act = (id: string, title: string, group: Command['group'], action: string, keywords: string[] = [], destructive = false): Command => ({ id, title, group, action, keywords, kind: 'action', destructive });
const WORKSPACES: Array<[string, string]> = [['Home', 'home'], ['Studio (Arrange)', 'studio'], ['Record', 'record'], ['Studio in Edit mode', 'edit'], ['Vocals', 'vocals'], ['Mixer', 'mixer'], ['FX', 'fx'], ['Library', 'library'], ['Import & Backup', 'bridge'], ['Settings', 'settings']];

export const COMMANDS: readonly Command[] = [
  act('session.new', 'Create a new session', 'Session', 'new', ['project', 'blank']),
  act('session.save', 'Save project locally', 'Session', 'save', ['store']),
  act('session.saveAs', 'Duplicate session / Save as', 'Session', 'save-as', ['copy']),
  act('session.import', 'Import audio', 'Session', 'import', ['file', 'wav', 'mp3']),
  act('session.importPackage', 'Restore from CAMX backup', 'Session', 'import-package', ['camx', 'restore', 'open project', 'zip']),
  act('session.export', 'Export stereo mix', 'Session', 'export', ['bounce', 'render', 'wav']),
  act('session.backup', 'Export project backup (.camx)', 'Session', 'backup', ['camx', 'archive']),
  act('session.record', 'Record / stop dry take', 'Session', 'record-toggle', ['mic', 'capture']),
  act('session.enable', 'Enable audio engine', 'Session', 'enable', ['audio', 'start', 'unlock']),
  act('edit.addTrack', 'Add audio track', 'Edit', 'add-track', ['lane']),
  act('edit.split', 'Split selected clip at playhead', 'Edit', 'split', ['cut']),
  act('edit.duplicate', 'Duplicate selected clip', 'Edit', 'duplicate', ['copy']),
  act('edit.delete', 'Delete selected clip', 'Edit', 'delete', ['remove'], true),
  act('edit.loop', 'Toggle loop', 'Edit', 'loop', ['repeat']),
  act('edit.undo', 'Undo', 'Edit', 'undo'),
  act('edit.redo', 'Redo', 'Edit', 'redo'),
  ...WORKSPACES.map(([name, to]) => act(`go.${to}`, `Open ${name} workspace`, 'Go to', to, ['navigate', 'page'])),
  act('help.theme', 'Change theme', 'View', 'settings', ['colour', 'color', 'appearance', 'dark', 'light']),
  act('help.help', 'Help, diagnostics & shortcuts', 'Help', 'help', ['keys', 'about']),
  ...PANEL_IDS.map((id): Command => ({ id: `panel.${id}`, title: `Toggle ${PANEL_META[id].title} panel`, group: 'Panels', kind: 'panel', panel: id, keywords: ['dock', 'window', 'float', PANEL_META[id].title.toLowerCase()] })),
  ...PRESETS.map((p): Command => ({ id: `layout.${p.id}`, title: `Layout: ${p.name}`, group: 'Layout', kind: 'layout', preset: p.id, keywords: ['workspace', 'arrange', 'dock', p.name.toLowerCase()] })),
  { id: 'view.fullscreen', title: 'Toggle full screen', group: 'View', kind: 'fullscreen', keywords: ['maximize', 'maximise', 'kiosk'] },
];

export function getCommand(id: string): Command | undefined { return COMMANDS.find(c => c.id === id); }

export interface Match { command: Command; score: number }
/** Deterministic, offline ranking. Every query token must hit the title, group or a keyword. */
export function searchCommands(query: string, limit = 8): Match[] {
  const tokens = query.toLowerCase().split(/[^a-z0-9.]+/).filter(Boolean);
  if (!tokens.length) return COMMANDS.slice(0, limit).map(command => ({ command, score: 0 }));
  const out: Match[] = [];
  for (const command of COMMANDS) {
    const title = command.title.toLowerCase(), group = command.group.toLowerCase(), words = title.split(/[^a-z0-9.]+/);
    let score = 0, ok = true;
    for (const t of tokens) {
      if (title.startsWith(t)) score += 6;
      else if (words.some(w => w.startsWith(t))) score += 4;
      else if (title.includes(t)) score += 2;
      else if (command.keywords.some(k => k === t)) score += 3;
      else if (command.keywords.some(k => k.startsWith(t))) score += 2;
      else if (group.includes(t)) score += 1;
      else { ok = false; break; }
    }
    if (ok) out.push({ command, score });
  }
  return out.sort((a, b) => b.score - a.score || a.command.title.localeCompare(b.command.title)).slice(0, limit);
}

/** Machine-readable catalogue for a future tool-calling assistant. Contains no user data. */
export function describeForAgents(): Array<{ id: string; title: string; group: string; destructive: boolean; requiresHumanConfirmation: boolean }> {
  return COMMANDS.map(c => ({ id: c.id, title: c.title, group: c.group, destructive: !!c.destructive, requiresHumanConfirmation: !!c.destructive || c.id === 'session.new' || c.id === 'session.import' || c.id === 'session.importPackage' }));
}

/** Menus are data: every item is a registry command id, so menus, palette, CoProducer and (later) shortcuts cannot drift apart. */
export const FILE_MENU: readonly string[] = ['session.new', 'session.save', 'session.saveAs', '-', 'session.import', 'session.importPackage', 'session.export', '-', 'session.backup', 'go.bridge', '-', 'go.home', 'go.settings', 'help.help'];
export const EDIT_MENU: readonly string[] = ['edit.undo', 'edit.redo', '-', 'edit.addTrack', 'edit.split', 'edit.duplicate', 'edit.delete', '-', 'edit.loop', 'session.record'];

