import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent as RKeyEvent, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
import { ArrowDownToLine, ArrowLeftToLine, ArrowRightToLine, AppWindow, X } from 'lucide-react';
import { useIsPhone } from '@/hooks/useTransportSettings';
import { clampRect, closePanel, dockedIn, dockPanel, edgeHit, effectiveSizes, floatPanel, floating, focusPanel, moveFloat, PANEL_META, resizeFloat, resizeZone, ZONE_LIMITS, ZONES, type Bounds, type DockPanelId, type DockZone } from '@/lib/dock/layout';
import { getDockLayout, setDockLayout, useDockLayout } from '@/lib/dock/store';
import { PanelContent } from './panels';

const ZONE_ICON = { left: ArrowLeftToLine, right: ArrowRightToLine, bottom: ArrowDownToLine } as const;
const STEP = 16;

interface Props { children: ReactNode; onAction: (a: string) => void }
type DragState = { kind: 'move'; id: DockPanelId; sx: number; sy: number; offX: number; offY: number; fromDock: boolean; active: boolean } | { kind: 'resize'; id: DockPanelId; sx: number; sy: number; w: number; h: number } | { kind: 'zone'; zone: DockZone; start: number; sx: number; sy: number };

export default function DockHost({ children, onAction }: Props) {
  const phone = useIsPhone(); const layout = useDockLayout();
  const hostRef = useRef<HTMLDivElement>(null);
  const [bounds, setBounds] = useState<Bounds>({ width: 1200, height: 700 });
  const [hint, setHint] = useState<DockZone | null>(null);
  const drag = useRef<DragState | null>(null);

  useLayoutEffect(() => {
    const el = hostRef.current; if (!el) return;
    const measure = () => { const r = el.getBoundingClientRect(); setBounds(b => (Math.round(r.width) === b.width && Math.round(r.height) === b.height ? b : { width: Math.round(r.width), height: Math.round(r.height) })); };
    measure(); const ro = new ResizeObserver(measure); ro.observe(el); return () => ro.disconnect();
  }, [phone]);

  const hostBox = () => hostRef.current?.getBoundingClientRect() ?? { left: 0, top: 0, width: bounds.width, height: bounds.height };

  const onMove = useCallback((e: PointerEvent) => {
    const d = drag.current; if (!d) return;
    const hb = hostBox();
    const b: Bounds = { width: hb.width, height: hb.height };
    if (d.kind === 'move') {
      if (!d.active) {
        if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 8) return;
        d.active = true;
        if (d.fromDock) { const m = PANEL_META[d.id]; d.offX = 48; d.offY = 14; setDockLayout(l => floatPanel(l, d.id, { x: e.clientX - hb.left - d.offX, y: e.clientY - hb.top - d.offY, w: m.w, h: m.h }, b)); }
      }
      setDockLayout(l => moveFloat(l, d.id, e.clientX - hb.left - d.offX, e.clientY - hb.top - d.offY, b));
      setHint(edgeHit(e.clientX - hb.left, e.clientY - hb.top, b));
    } else if (d.kind === 'resize') {
      setDockLayout(l => resizeFloat(l, d.id, d.w + e.clientX - d.sx, d.h + e.clientY - d.sy, b));
    } else {
      const delta = d.zone === 'left' ? e.clientX - d.sx : d.zone === 'right' ? d.sx - e.clientX : d.sy - e.clientY;
      setDockLayout(l => resizeZone(l, d.zone, d.start + delta, b));
    }
  }, []);

  const onUp = useCallback((e: PointerEvent) => {
    const d = drag.current; drag.current = null;
    window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); window.removeEventListener('pointercancel', onUp);
    document.body.classList.remove('dock-dragging');
    if (d?.kind === 'move' && d.active) {
      const hb = hostBox(); const z = edgeHit(e.clientX - hb.left, e.clientY - hb.top, { width: hb.width, height: hb.height });
      if (z) setDockLayout(l => dockPanel(l, d.id, z));
    }
    setHint(null);
  }, [onMove]);

  const begin = (state: DragState, e: RPointerEvent) => {
    e.preventDefault(); drag.current = state; document.body.classList.add('dock-dragging');
    window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp); window.addEventListener('pointercancel', onUp);
  };
  useEffect(() => () => { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); window.removeEventListener('pointercancel', onUp); document.body.classList.remove('dock-dragging'); }, [onMove, onUp]);

  const startMove = (id: DockPanelId, e: RPointerEvent) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest('button')) return;
    const p = getDockLayout().panels[id]; const hb = hostBox();
    setDockLayout(l => focusPanel(l, id));
    begin({ kind: 'move', id, sx: e.clientX, sy: e.clientY, offX: p.placement === 'floating' ? e.clientX - hb.left - p.rect.x : 0, offY: p.placement === 'floating' ? e.clientY - hb.top - p.rect.y : 0, fromDock: p.placement === 'docked', active: false }, e);
  };
  const startResize = (id: DockPanelId, e: RPointerEvent) => { if (e.button !== 0) return; const r = getDockLayout().panels[id].rect; begin({ kind: 'resize', id, sx: e.clientX, sy: e.clientY, w: r.w, h: r.h }, e); };
  const startZone = (zone: DockZone, e: RPointerEvent) => { if (e.button !== 0) return; begin({ kind: 'zone', zone, start: getDockLayout().zones[zone].size, sx: e.clientX, sy: e.clientY }, e); };

  const titleKeys = (id: DockPanelId, e: RKeyEvent) => {
    const k = e.key; const l = getDockLayout(); const p = l.panels[id]; const b = bounds; const big = e.shiftKey;
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k as 'ArrowLeft'];
    if (p.placement === 'floating' && d) { e.preventDefault(); if (big) setDockLayout(resizeFloat(l, id, p.rect.w + d[0] * STEP, p.rect.h + d[1] * STEP, b)); else setDockLayout(moveFloat(l, id, p.rect.x + d[0] * STEP, p.rect.y + d[1] * STEP, b)); }
    else if (k === 'Enter') { e.preventDefault(); setDockLayout(p.placement === 'floating' ? dockPanel(l, id, p.zone) : floatPanel(l, id, undefined, b)); }
    else if (k === 'Escape') setDockLayout(closePanel(l, id));
  };

  if (phone) return <>{children}</>;

  const Actions = ({ id }: { id: DockPanelId }) => {
    const p = layout.panels[id]; const title = PANEL_META[id].title;
    return <div className="dock-actions">
      {ZONES.filter(z => !(p.placement === 'docked' && p.zone === z)).map(z => { const Icon = ZONE_ICON[z]; return <button key={z} type="button" className="dock-btn" aria-label={`Dock ${title} ${z}`} title={`Dock ${z}`} onClick={() => setDockLayout(l => dockPanel(l, id, z))}><Icon size={14} /></button>; })}
      {p.placement === 'docked' && <button type="button" className="dock-btn" aria-label={`Float ${title}`} title="Float as a window" onClick={() => setDockLayout(l => floatPanel(l, id, { x: 80 + Math.random() * 40, y: 60 + Math.random() * 40, w: PANEL_META[id].w, h: PANEL_META[id].h }, bounds))}><AppWindow size={14} /></button>}
      <button type="button" className="dock-btn" aria-label={`Close ${title}`} title="Close" onClick={() => setDockLayout(l => closePanel(l, id))}><X size={14} /></button>
    </div>;
  };

  const sizes = effectiveSizes(layout, bounds);
  const zoneView = (zone: DockZone) => {
    const ids = dockedIn(layout, zone); if (!ids.length) return null;
    const active = layout.zones[zone].active ?? ids[ids.length - 1]; const size = sizes[zone];
    const lim = ZONE_LIMITS[zone]; const vertical = zone === 'bottom';
    const style = vertical ? { height: size } : { width: size };
    const splitter = <div role="separator" tabIndex={0} aria-orientation={vertical ? 'horizontal' : 'vertical'} aria-label={`Resize ${zone} dock`} aria-valuemin={lim.min} aria-valuemax={lim.max} aria-valuenow={size} className={`dock-splitter dock-splitter-${zone}`}
      onPointerDown={e => startZone(zone, e)}
      onKeyDown={e => { const grow = zone === 'left' ? 'ArrowRight' : zone === 'right' ? 'ArrowLeft' : 'ArrowUp'; const shrink = zone === 'left' ? 'ArrowLeft' : zone === 'right' ? 'ArrowRight' : 'ArrowDown'; const step = e.shiftKey ? 64 : STEP; if (e.key === grow) { e.preventDefault(); setDockLayout(resizeZone(getDockLayout(), zone, size + step, bounds)); } else if (e.key === shrink) { e.preventDefault(); setDockLayout(resizeZone(getDockLayout(), zone, size - step, bounds)); } else if (e.key === 'Home') { e.preventDefault(); setDockLayout(resizeZone(getDockLayout(), zone, lim.min, bounds)); } else if (e.key === 'End') { e.preventDefault(); setDockLayout(resizeZone(getDockLayout(), zone, lim.max, bounds)); } }} />;
    return <section data-dock-zone={zone} aria-label={`${zone} dock`} className={`dock-zone dock-zone-${zone}`} style={style}>
      {splitter}
      <div className="dock-tabs" role="tablist" aria-label={`${zone} dock panels`} onPointerDown={e => { if (!(e.target as HTMLElement).closest('button')) startMove(active, e); }}>
        {ids.map(id => <button key={id} type="button" role="tab" id={`dock-tab-${id}`} aria-selected={id === active} aria-controls={`dock-body-${id}`} className="dock-tab" onClick={() => setDockLayout(l => focusPanel(l, id))}>{PANEL_META[id].title}</button>)}
        <span className="dock-grip" aria-hidden title="Drag to float" />
        <Actions id={active} />
      </div>
      <div className="dock-body" role="tabpanel" id={`dock-body-${active}`} aria-labelledby={`dock-tab-${active}`} data-dock-panel={active}><PanelContent id={active} onAction={onAction} /></div>
    </section>;
  };

  return <div ref={hostRef} data-dock-host className="dock-host relative flex min-h-0 min-w-0 flex-1">
    {zoneView('left')}
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">{children}{zoneView('bottom')}</div>
    {zoneView('right')}
    <div className="dock-float-layer" aria-label="Floating panels">
      {floating(layout).map(id => {
        const p = layout.panels[id]; const r = clampRect(p.rect, bounds);
        return <div key={id} role="group" aria-label={`${PANEL_META[id].title} window`} data-dock-float={id} className="dock-window" style={{ left: r.x, top: r.y, width: r.w, height: r.h, zIndex: 20 + p.z }} onPointerDown={() => setDockLayout(l => focusPanel(l, id))}>
          <div className="dock-title" tabIndex={0} aria-label={`${PANEL_META[id].title} title bar. Arrow keys move, Shift plus arrows resize, Enter docks, Escape closes.`} onPointerDown={e => startMove(id, e)} onKeyDown={e => titleKeys(id, e)} onDoubleClick={() => setDockLayout(l => dockPanel(l, id, l.panels[id].zone))}>
            <span className="dock-title-text">{PANEL_META[id].title}</span><Actions id={id} />
          </div>
          <div className="dock-body" data-dock-panel={id}><PanelContent id={id} onAction={onAction} /></div>
          <div className="dock-resize" aria-hidden onPointerDown={e => { e.stopPropagation(); startResize(id, e); }} />
        </div>;
      })}
    </div>
    {hint && <div className={`dock-drop-hint dock-drop-${hint}`} aria-hidden>Dock {hint}</div>}
  </div>;
}
