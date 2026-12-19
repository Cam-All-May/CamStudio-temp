import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Send, Sparkles } from 'lucide-react';
import { useSession } from '@/hooks/useSession';
import Inspector from '@/components/features/Inspector';
import Meter from '@/components/features/Meter';
import { engine } from '@/lib/audio/engine';
import { setMidiSelection, useMidiSelection } from '@/lib/midi/selection';
import { getCommand } from '@/lib/commands/registry';
import { runCommand } from '@/lib/commands/run';
import { localCommandProvider, validateProposals, type Proposal } from '@/lib/assistant/provider';
import { BUILT_IN_PRESETS } from '@/constants/allPresets';
import type { DockPanelId } from '@/lib/dock/layout';
import type { Preset } from '@/types/project';

function BrowserPanel() {
  const s = useSession(); const midiSel = useMidiSelection();
  const p = s.project; const midi = p.midiClips ?? [];
  return <div className="dock-browser" data-testid="panel-browser">
    <p className="dock-hint">Click a track or clip to select it. Selection drives the Inspector.</p>
    {p.tracks.length === 0 && <p className="dock-empty">No tracks yet. Add an audio track from the Studio.</p>}
    <ul className="dock-tree">
      {p.tracks.map(t => {
        const clips = p.clips.filter(c => c.trackId === t.id), mclips = midi.filter(c => c.trackId === t.id);
        return <li key={t.id}>
          <button type="button" className="dock-row dock-row-track" aria-pressed={s.selectedTrack === t.id && !s.selectedClip && !midiSel} onClick={() => { s.selectClip(''); setMidiSelection(''); s.selectTrack(t.id); }}>
            <span className="dock-dot" style={{ background: t.color }} aria-hidden /> <span className="truncate">{t.name}</span><span className="dock-meta">{clips.length + mclips.length}</span>
          </button>
          <ul>
            {clips.map(c => <li key={c.id}><button type="button" className="dock-row dock-row-clip" aria-pressed={s.selectedClip === c.id} onClick={() => { setMidiSelection(''); s.selectTrack(t.id); s.selectClip(c.id); }}><span className="truncate">{c.name}</span><span className="dock-meta">{c.duration.toFixed(1)}s</span></button></li>)}
            {mclips.map(c => <li key={c.id}><button type="button" className="dock-row dock-row-clip" aria-pressed={midiSel === c.id} onClick={() => { s.selectClip(''); s.selectTrack(t.id); setMidiSelection(c.id); }}><span className="truncate">{c.name}</span><span className="dock-meta">MIDI</span></button></li>)}
          </ul>
        </li>;
      })}
    </ul>
  </div>;
}

function MetersPanel() {
  return <div className="dock-meters" data-testid="panel-meters">
    <div className="dock-meter-label"><span>MASTER OUTPUT</span></div>
    <Meter getAnalyser={() => engine.master} label />
    <p className="dock-hint">Live from the shared audio engine. Silent until audio plays.</p>
  </div>;
}

/** Range input that previews locally and commits once on release, so a drag is one undo step and keyboard focus is never lost. */
function CommitRange({ value, min, max, step, label, disabled, onCommit }: { value: number; min: number; max: number; step: number; label: string; disabled?: boolean; onCommit: (v: number) => void }) {
  const [local, setLocal] = useState(value); const dragging = useRef(false);
  useEffect(() => { if (!dragging.current) setLocal(value); }, [value]);
  const commit = () => { dragging.current = false; if (local !== value) onCommit(local); };
  return <input type="range" min={min} max={max} step={step} value={local} aria-label={label} disabled={disabled}
    onPointerDown={() => { dragging.current = true; }} onChange={e => setLocal(Number(e.target.value))}
    onPointerUp={e => { dragging.current = false; const v = Number(e.currentTarget.value); if (v !== value) onCommit(v); }}
    onKeyUp={commit} onBlur={commit} />;
}

function MixerPanel() {
  const s = useSession(); const tracks = s.project.tracks;
  return <div className="dock-mixer" data-testid="panel-mixer">
    {tracks.length === 0 && <p className="dock-empty">No tracks yet.</p>}
    {tracks.map(t => {
      const selected = s.selectedTrack === t.id;
      return <div key={t.id} className="dock-strip" role="group" aria-label={`${t.name} channel`}>
        <button type="button" className="dock-strip-name" aria-pressed={selected} onClick={() => s.selectTrack(t.id)}><span className="dock-dot" style={{ background: t.color }} aria-hidden /><span className="truncate">{t.name}</span></button>
        <div className="dock-strip-toggles">
          <button type="button" aria-pressed={t.mute} aria-label={`Mute ${t.name}`} disabled={s.recording} onClick={() => s.updateTrack(t.id, { mute: !t.mute })}>M</button>
          <button type="button" aria-pressed={t.solo} aria-label={`Solo ${t.name}`} disabled={s.recording} onClick={() => s.updateTrack(t.id, { solo: !t.solo })}>S</button>
          <button type="button" aria-pressed={t.arm} aria-label={`Arm ${t.name}`} disabled={s.recording} onClick={() => s.updateTrack(t.id, { arm: !t.arm })}>R</button>
        </div>
        <label className="dock-strip-field"><span>Level <output>{t.gain.toFixed(1)} dB</output></span>
          <CommitRange value={t.gain} min={-60} max={12} step={0.1} label={`${t.name} level in decibels`} disabled={s.recording} onCommit={v => s.updateTrack(t.id, { gain: v })} /></label>
        <label className="dock-strip-field"><span>Pan <output>{t.pan === 0 ? 'C' : `${Math.round(Math.abs(t.pan) * 100)}${t.pan < 0 ? 'L' : 'R'}`}</output></span>
          <CommitRange value={t.pan} min={-1} max={1} step={0.01} label={`${t.name} pan`} disabled={s.recording} onCommit={v => s.updateTrack(t.id, { pan: v })} /></label>
      </div>;
    })}
  </div>;
}

function FxBrowserPanel() {
  const s = useSession(); const [query, setQuery] = useState(''); const [category, setCategory] = useState('All');
  const users = useMemo<Preset[]>(() => { try { const v = JSON.parse(localStorage.getItem('cam-user-presets') || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } }, []);
  const all = useMemo(() => [...BUILT_IN_PRESETS, ...users], [users]);
  const categories = useMemo(() => ['All', ...Array.from(new Set(all.map(p => p.category)))], [all]);
  const q = query.trim().toLowerCase();
  const found = all.filter(p => (category === 'All' || p.category === category) && (!q || `${p.name} ${p.tags.join(' ')} ${p.description}`.toLowerCase().includes(q)));
  const shown = found.slice(0, 80);
  const target = s.project.tracks.find(t => t.id === s.selectedTrack) ?? s.project.tracks[0];
  const load = (p: Preset) => {
    if (!target || s.recording) return;
    if (!window.confirm(`Replace the insert chain on "${target.name}" with "${p.name}"? Source recordings stay unchanged. Undo restores the previous chain.`)) return;
    s.updateTrack(target.id, { chain: structuredClone(p.chain) });
  };
  return <div className="dock-fx" data-testid="panel-fx">
    <div className="dock-fx-controls">
      <input type="search" aria-label="Search presets" placeholder="Search presets" value={query} onChange={e => setQuery(e.target.value)} autoComplete="off" />
      <select aria-label="Preset category" value={category} onChange={e => setCategory(e.target.value)}>{categories.map(c => <option key={c}>{c}</option>)}</select>
    </div>
    <p className="dock-hint">{target ? <>Loads onto <strong>{target.name}</strong>. </> : 'Add a track first. '}{found.length} match{found.length === 1 ? '' : 'es'}{found.length > shown.length ? `, showing ${shown.length}` : ''}.</p>
    <ul className="dock-tree" aria-label="Presets">
      {shown.map(p => <li key={p.id}><button type="button" className="dock-row" title={p.description} disabled={!target || s.recording} aria-label={`Load ${p.name} on ${target?.name ?? 'track'}`} onClick={() => load(p)}><span className="truncate">{p.name}</span><span className="dock-meta">{p.category}</span></button></li>)}
    </ul>
  </div>;
}

function AssistantPanel({ onAction }: { onAction: (a: string) => void }) {
  const [input, setInput] = useState(''); const [proposals, setProposals] = useState<Proposal[]>([]); const [confirm, setConfirm] = useState(''); const [note, setNote] = useState('');
  const seq = useRef(0);
  useEffect(() => {
    const id = ++seq.current;
    if (!input.trim()) { setProposals([]); return; }
    void localCommandProvider.propose(input).then(raw => { if (id === seq.current) setProposals(validateProposals(raw)); });
  }, [input]);
  const run = (commandId: string) => {
    const cmd = getCommand(commandId); if (!cmd) return;
    if (cmd.destructive && confirm !== commandId) { setConfirm(commandId); setNote(`"${cmd.title}" changes your work. Press it again to confirm.`); return; }
    setConfirm(''); setNote(`Ran: ${cmd.title}`); runCommand(cmd, onAction); setInput('');
  };
  return <div className="dock-assistant" data-testid="panel-assistant">
    <form onSubmit={e => { e.preventDefault(); if (proposals[0]) run(proposals[0].commandId); }} className="dock-ask">
      <Sparkles size={15} aria-hidden />
      <input aria-label="Ask CoProducer" placeholder="Try: export mix, open mixer, float inspector" value={input} onChange={e => { setInput(e.target.value); setConfirm(''); setNote(''); }} autoComplete="off" spellCheck={false} />
      <button type="submit" className="icon-btn" aria-label="Run top suggestion" disabled={!proposals.length}><Send size={15} /></button>
    </form>
    <ul className="dock-suggest" aria-label="Suggestions">
      {proposals.map(p => { const c = getCommand(p.commandId)!; return <li key={p.commandId}><button type="button" className="dock-row" onClick={() => run(p.commandId)}><span className="truncate">{c.title}</span><span className="dock-meta">{confirm === p.commandId ? 'confirm' : c.group}</span></button></li>; })}
    </ul>
    <p className="dock-hint" role="status">{note || `${localCommandProvider.label}. Nothing leaves this device.`}</p>
  </div>;
}

export function PanelContent({ id, onAction }: { id: DockPanelId; onAction: (a: string) => void }): ReactNode {
  switch (id) {
    case 'inspector': return <Inspector docked />;
    case 'browser': return <BrowserPanel />;
    case 'meters': return <MetersPanel />;
    case 'assistant': return <AssistantPanel onAction={onAction} />;
    case 'mixer': return <MixerPanel />;
    case 'fx': return <FxBrowserPanel />;
  }
}
