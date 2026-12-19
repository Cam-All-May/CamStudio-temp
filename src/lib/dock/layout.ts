// Pure dock layout model for the desktop studio. No DOM, no storage: everything here is unit-testable.
export type DockZone = 'left' | 'right' | 'bottom';
export type DockPanelId = 'inspector' | 'browser' | 'meters' | 'assistant' | 'mixer' | 'fx';
export type Placement = 'hidden' | 'docked' | 'floating';
export interface Rect { x: number; y: number; w: number; h: number }
export interface PanelState { placement: Placement; zone: DockZone; rect: Rect; z: number }
export interface ZoneState { size: number; active: DockPanelId | null }
export interface DockLayout { version: 1; panels: Record<DockPanelId, PanelState>; zones: Record<DockZone, ZoneState>; zCounter: number }
export interface Bounds { width: number; height: number }

export const PANEL_IDS: readonly DockPanelId[] = ['inspector', 'browser', 'meters', 'assistant', 'mixer', 'fx'];
export const ZONES: readonly DockZone[] = ['left', 'right', 'bottom'];
export const PANEL_META: Record<DockPanelId, { title: string; zone: DockZone; w: number; h: number; hint: string }> = {
  inspector: { title: 'Inspector', zone: 'right', w: 320, h: 460, hint: 'Exact values for the selected track, clip or MIDI clip' },
  browser: { title: 'Browser', zone: 'left', w: 280, h: 460, hint: 'Tracks and clips in this session; click to select' },
  meters: { title: 'Meters', zone: 'right', w: 280, h: 220, hint: 'Master output level' },
  assistant: { title: 'CoProducer', zone: 'right', w: 360, h: 420, hint: 'Type what you want; runs the same commands as the palette' },
  mixer: { title: 'Mixer', zone: 'bottom', w: 760, h: 280, hint: 'Level, pan, mute, solo and arm for every track' },
  fx: { title: 'FX Browser', zone: 'left', w: 300, h: 460, hint: 'Search factory and user presets and load one on the selected track' },
};
export const ZONE_LIMITS: Record<DockZone, { min: number; max: number; fallback: number }> = {
  left: { min: 200, max: 560, fallback: 280 },
  right: { min: 240, max: 600, fallback: 320 },
  bottom: { min: 120, max: 520, fallback: 300 },
};
export const MIN_FLOAT = { w: 220, h: 140 };
const TITLE_GRAB = 80; // px of a floating title bar that must stay reachable

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const num = (v: unknown, fallback: number) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);

function defaultRect(id: DockPanelId): Rect {
  const i = PANEL_IDS.indexOf(id);
  return { x: 96 + i * 84, y: 64 + i * 40, w: PANEL_META[id].w, h: PANEL_META[id].h };
}

export function defaultLayout(): DockLayout {
  const panels = {} as Record<DockPanelId, PanelState>;
  PANEL_IDS.forEach((id, i) => { panels[id] = { placement: 'hidden', zone: PANEL_META[id].zone, rect: defaultRect(id), z: i + 1 }; });
  const zones = {} as Record<DockZone, ZoneState>;
  ZONES.forEach(z => { zones[z] = { size: ZONE_LIMITS[z].fallback, active: null }; });
  return { version: 1, panels, zones, zCounter: PANEL_IDS.length + 1 };
}

export function clampRect(r: Rect, b: Bounds): Rect {
  const w = clamp(r.w, MIN_FLOAT.w, Math.max(MIN_FLOAT.w, b.width));
  const h = clamp(r.h, MIN_FLOAT.h, Math.max(MIN_FLOAT.h, b.height));
  return { w, h, x: clamp(r.x, TITLE_GRAB - w, Math.max(TITLE_GRAB - w, b.width - TITLE_GRAB)), y: clamp(r.y, 0, Math.max(0, b.height - 32)) };
}

export function clampZoneSize(zone: DockZone, size: number, b: Bounds): number {
  const lim = ZONE_LIMITS[zone];
  const host = zone === 'bottom' ? b.height * 0.6 : b.width * 0.45;
  return Math.round(clamp(size, lim.min, Math.max(lim.min, Math.min(lim.max, host))));
}

function fixActive(l: DockLayout, zone: DockZone): DockLayout {
  const docked = PANEL_IDS.filter(id => l.panels[id].placement === 'docked' && l.panels[id].zone === zone);
  const cur = l.zones[zone].active;
  const active = cur && docked.includes(cur) ? cur : docked[docked.length - 1] ?? null;
  return active === cur ? l : { ...l, zones: { ...l.zones, [zone]: { ...l.zones[zone], active } } };
}
const normalise = (l: DockLayout): DockLayout => ZONES.reduce(fixActive, l);

export const MIN_CENTER = 420;
const SIDE_FLOOR = 160;
/** Rendered sizes: side docks shrink together so the page in the middle always keeps MIN_CENTER px when the window is narrow. */
export function effectiveSizes(l: DockLayout, b: Bounds): Record<DockZone, number> {
  const has = (z: DockZone) => PANEL_IDS.some(id => l.panels[id].placement === 'docked' && l.panels[id].zone === z);
  let left = has('left') ? clampZoneSize('left', l.zones.left.size, b) : 0;
  let right = has('right') ? clampZoneSize('right', l.zones.right.size, b) : 0;
  const bottom = has('bottom') ? clampZoneSize('bottom', l.zones.bottom.size, b) : 0;
  const avail = Math.max(0, b.width - MIN_CENTER), total = left + right;
  if (total > avail && total > 0) {
    const k = avail / total;
    if (left) left = Math.max(SIDE_FLOOR, Math.floor(left * k));
    if (right) right = Math.max(SIDE_FLOOR, Math.floor(right * k));
  }
  return { left, right, bottom };
}

export function dockedIn(l: DockLayout, zone: DockZone): DockPanelId[] {
  return PANEL_IDS.filter(id => l.panels[id].placement === 'docked' && l.panels[id].zone === zone);
}
export function floating(l: DockLayout): DockPanelId[] {
  return PANEL_IDS.filter(id => l.panels[id].placement === 'floating').sort((a, b) => l.panels[a].z - l.panels[b].z);
}
export const isOpen = (l: DockLayout, id: DockPanelId) => l.panels[id].placement !== 'hidden';

export function dockPanel(l: DockLayout, id: DockPanelId, zone: DockZone): DockLayout {
  const p = l.panels[id];
  const next: DockLayout = { ...l, panels: { ...l.panels, [id]: { ...p, placement: 'docked', zone } }, zones: { ...l.zones, [zone]: { ...l.zones[zone], active: id } } };
  return normalise(next);
}
export function floatPanel(l: DockLayout, id: DockPanelId, rect: Rect | undefined, b: Bounds): DockLayout {
  const p = l.panels[id];
  const z = l.zCounter;
  const r = clampRect(rect ?? p.rect, b);
  return normalise({ ...l, zCounter: z + 1, panels: { ...l.panels, [id]: { ...p, placement: 'floating', rect: r, z } } });
}
export function closePanel(l: DockLayout, id: DockPanelId): DockLayout {
  return normalise({ ...l, panels: { ...l.panels, [id]: { ...l.panels[id], placement: 'hidden' } } });
}
export function openPanel(l: DockLayout, id: DockPanelId): DockLayout {
  const p = l.panels[id];
  if (p.placement === 'floating') return focusPanel(l, id);
  if (p.placement === 'docked') return dockPanel(l, id, p.zone);
  return dockPanel(l, id, p.zone);
}
export function togglePanel(l: DockLayout, id: DockPanelId): DockLayout {
  return isOpen(l, id) ? closePanel(l, id) : openPanel(l, id);
}
export function focusPanel(l: DockLayout, id: DockPanelId): DockLayout {
  const p = l.panels[id];
  if (p.placement === 'floating') {
    if (p.z === l.zCounter - 1) return l;
    return { ...l, zCounter: l.zCounter + 1, panels: { ...l.panels, [id]: { ...p, z: l.zCounter } } };
  }
  if (p.placement === 'docked') return { ...l, zones: { ...l.zones, [p.zone]: { ...l.zones[p.zone], active: id } } };
  return l;
}
export function moveFloat(l: DockLayout, id: DockPanelId, x: number, y: number, b: Bounds): DockLayout {
  const p = l.panels[id];
  return { ...l, panels: { ...l.panels, [id]: { ...p, rect: clampRect({ ...p.rect, x, y }, b) } } };
}
export function resizeFloat(l: DockLayout, id: DockPanelId, w: number, h: number, b: Bounds): DockLayout {
  const p = l.panels[id];
  return { ...l, panels: { ...l.panels, [id]: { ...p, rect: clampRect({ ...p.rect, w, h }, b) } } };
}
export function resizeZone(l: DockLayout, zone: DockZone, size: number, b: Bounds): DockLayout {
  return { ...l, zones: { ...l.zones, [zone]: { ...l.zones[zone], size: clampZoneSize(zone, size, b) } } };
}
/** Which edge a floating window is hovering near (for drop-to-dock hints), or null. */
export function edgeHit(px: number, py: number, b: Bounds, threshold = 48): DockZone | null {
  if (px <= threshold) return 'left';
  if (px >= b.width - threshold) return 'right';
  if (py >= b.height - threshold) return 'bottom';
  return null;
}

export interface Preset { id: string; name: string; description: string; build: () => DockLayout }
function preset(spec: Partial<Record<DockPanelId, { zone: DockZone } | 'float'>>, sizes: Partial<Record<DockZone, number>> = {}): DockLayout {
  let l = defaultLayout();
  (Object.keys(spec) as DockPanelId[]).forEach(id => {
    const s = spec[id]!;
    l = s === 'float' ? { ...l, panels: { ...l.panels, [id]: { ...l.panels[id], placement: 'floating' } } } : dockPanel(l, id, s.zone);
  });
  (Object.keys(sizes) as DockZone[]).forEach(z => { l = { ...l, zones: { ...l.zones, [z]: { ...l.zones[z], size: sizes[z]! } } }; });
  return normalise(l);
}
export const PRESETS: readonly Preset[] = [
  { id: 'clean', name: 'Clean', description: 'Only the page. No docked panels.', build: defaultLayout },
  { id: 'compose', name: 'Compose', description: 'Browser on the left, Inspector on the right.', build: () => preset({ browser: { zone: 'left' }, inspector: { zone: 'right' } }) },
  { id: 'mix', name: 'Mix', description: 'Mixer along the bottom, Inspector and Meters right, Browser left.', build: () => preset({ browser: { zone: 'left' }, inspector: { zone: 'right' }, meters: { zone: 'right' }, mixer: { zone: 'bottom' } }) },
  { id: 'sound', name: 'Sound design', description: 'FX Browser left, Inspector right, Mixer along the bottom.', build: () => preset({ fx: { zone: 'left' }, inspector: { zone: 'right' }, mixer: { zone: 'bottom' } }) },
  { id: 'assist', name: 'Assist', description: 'CoProducer on the right with the Browser on the left.', build: () => preset({ browser: { zone: 'left' }, assistant: { zone: 'right' } }) },
  { id: 'float', name: 'Floating', description: 'Inspector, Meters and CoProducer as free windows.', build: () => preset({ inspector: 'float', meters: 'float', assistant: 'float' }) },
];
export function applyPreset(id: string): DockLayout | null {
  const p = PRESETS.find(x => x.id === id);
  return p ? p.build() : null;
}

/** Validate untrusted stored data. Anything malformed falls back to the default for that field. */
export function sanitizeLayout(raw: unknown): DockLayout {
  const base = defaultLayout();
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as { version?: unknown; panels?: Record<string, Partial<PanelState>>; zones?: Record<string, Partial<ZoneState>>; zCounter?: unknown };
  if (r.version !== 1) return base;
  const out = defaultLayout();
  PANEL_IDS.forEach(id => {
    const p = r.panels?.[id];
    if (!p || typeof p !== 'object') return;
    const placement: Placement = p.placement === 'docked' || p.placement === 'floating' ? p.placement : 'hidden';
    const zone: DockZone = ZONES.includes(p.zone as DockZone) ? (p.zone as DockZone) : PANEL_META[id].zone;
    const rr = (p.rect ?? {}) as Partial<Rect>;
    const d = base.panels[id].rect;
    out.panels[id] = { placement, zone, z: Math.max(1, Math.round(num(p.z, base.panels[id].z))), rect: { x: num(rr.x, d.x), y: num(rr.y, d.y), w: clamp(num(rr.w, d.w), MIN_FLOAT.w, 4000), h: clamp(num(rr.h, d.h), MIN_FLOAT.h, 4000) } };
  });
  ZONES.forEach(z => {
    const s = r.zones?.[z]; const lim = ZONE_LIMITS[z];
    out.zones[z] = { size: Math.round(clamp(num(s?.size, lim.fallback), lim.min, lim.max)), active: PANEL_IDS.includes(s?.active as DockPanelId) ? (s!.active as DockPanelId) : null };
  });
  out.zCounter = Math.max(PANEL_IDS.length + 1, Math.round(num(r.zCounter, 0)), ...PANEL_IDS.map(id => out.panels[id].z + 1));
  return normalise(out);
}
