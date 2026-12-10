import { clampInspectorWidth } from '@/lib/projectLibrary';

export interface WorkspaceLayout {
  sidebarCollapsed: boolean;
  focusMode: boolean;
  inspectorVisible: boolean;
  inspectorWidth: number;
}

export const DEFAULT_WORKSPACE_LAYOUT: WorkspaceLayout = {
  sidebarCollapsed: false,
  focusMode: false,
  inspectorVisible: true,
  inspectorWidth: 280,
};

const ACTIVE_KEY = 'cam-workspace-layout';
const SAVED_KEY = 'cam-workspace-saved';
type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export function normalizeWorkspaceLayout(value: unknown): WorkspaceLayout {
  if (!value || typeof value !== 'object') return { ...DEFAULT_WORKSPACE_LAYOUT };
  const candidate = value as Partial<WorkspaceLayout>;
  return {
    sidebarCollapsed: typeof candidate.sidebarCollapsed === 'boolean' ? candidate.sidebarCollapsed : false,
    focusMode: typeof candidate.focusMode === 'boolean' ? candidate.focusMode : false,
    inspectorVisible: typeof candidate.inspectorVisible === 'boolean' ? candidate.inspectorVisible : true,
    inspectorWidth: clampInspectorWidth(Number(candidate.inspectorWidth ?? 280)),
  };
}

function read(storage: StorageLike, key: string): WorkspaceLayout | null {
  try {
    const raw = storage.getItem(key);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    return normalizeWorkspaceLayout(parsed);
  } catch {
    return null;
  }
}

export function clampMixerHeight(value: number): number {\n  if (!Number.isFinite(value)) return 220;\n  return Math.round(Math.max(140, Math.min(420, value)));\n}\n\nexport function readWorkspaceLayout(storage: StorageLike = localStorage): WorkspaceLayout {
  const active = read(storage, ACTIVE_KEY);
  if (active) return active;
  return normalizeWorkspaceLayout({
    inspectorVisible: storage.getItem('cam-inspector') !== 'false',
    inspectorWidth: Number(storage.getItem('cam-inspector-width') ?? 280),
    sidebarCollapsed: storage.getItem('cam-sidebar-collapsed') === 'true',
    focusMode: storage.getItem('cam-focus-mode') === 'true',
  });
}

export function readSavedWorkspaceLayout(storage: StorageLike = localStorage): WorkspaceLayout | null {
  return read(storage, SAVED_KEY);
}

export function writeWorkspaceLayout(layout: WorkspaceLayout, storage: StorageLike = localStorage): WorkspaceLayout {
  const safe = normalizeWorkspaceLayout(layout);
  storage.setItem(ACTIVE_KEY, JSON.stringify(safe));
  storage.setItem('cam-inspector', String(safe.inspectorVisible));
  storage.setItem('cam-inspector-width', String(safe.inspectorWidth));
  storage.setItem('cam-sidebar-collapsed', String(safe.sidebarCollapsed));
  storage.setItem('cam-focus-mode', String(safe.focusMode));\n  storage.setItem('cam-mixer-visible', String(safe.mixerVisible));\n  storage.setItem('cam-mixer-height', String(safe.mixerHeight));
  return safe;
}

export function saveWorkspaceLayout(layout: WorkspaceLayout, storage: StorageLike = localStorage): WorkspaceLayout {
  const safe = normalizeWorkspaceLayout(layout);
  storage.setItem(SAVED_KEY, JSON.stringify(safe));
  return safe;
}
