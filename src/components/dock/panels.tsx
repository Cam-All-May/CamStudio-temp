import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Send, Sparkles } from 'lucide-react';
import { useSession } from '@/hooks/useSession';
import Inspector from '@/components/features/Inspector';
import Meter from '@/components/features/Meter';
import { engine } from '@/lib/audio/engine';
import { setMidiSelection, useMidiSelection } from '@/lib/midi/selection';
import { getCommand } from '@/lib/commands/registry';
import { runCommand } from '@/lib/commands/run';
import { localCommandProvider, validateProposals, type Proposal } from '@/lib/assistant/provider';
import type { DockPanelId } from '@/lib/dock/layout';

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
  }
}
