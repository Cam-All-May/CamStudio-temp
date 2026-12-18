import { useSyncExternalStore } from 'react';
import { defaultLayout, sanitizeLayout, type DockLayout } from './layout';

export const DOCK_STORAGE_KEY = 'cam-dock-layout-v1';
let layout: DockLayout = load();
const listeners = new Set<() => void>();

function load(): DockLayout {
  try { const raw = typeof localStorage === 'undefined' ? null : localStorage.getItem(DOCK_STORAGE_KEY); return raw ? sanitizeLayout(JSON.parse(raw)) : defaultLayout(); } catch { return defaultLayout(); }
}
export function getDockLayout(): DockLayout { return layout; }
export function setDockLayout(next: DockLayout | ((cur: DockLayout) => DockLayout)): void {
  const value = typeof next === 'function' ? next(layout) : next;
  if (value === layout) return;
  layout = value;
  try { localStorage.setItem(DOCK_STORAGE_KEY, JSON.stringify(layout)); } catch { /* private mode or quota: layout still works for this session */ }
  listeners.forEach(fn => fn());
}
function subscribe(fn: () => void) { listeners.add(fn); return () => { listeners.delete(fn); }; }
export function useDockLayout(): DockLayout { return useSyncExternalStore(subscribe, getDockLayout, getDockLayout); }
