import { useState } from 'react';
import { Pause, Play, Square, Repeat, MoreHorizontal, Save, FileDown, Timer, Headphones, HelpCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useClock } from '@/hooks/useClock';
import { useSession } from '@/hooks/useSession';
import { useClickSettings, useSessionPlayback, useTapTempo } from '@/hooks/useTransportSettings';
import { BUILD } from '@/lib/buildInfo';
import { engine } from '@/lib/audio/engine';
import { time } from '@/lib/utils';

interface Props { onAction: (action: string) => void }

/**
 * Phone transport: one in-flow strip above the tab bar (no floating overlay), with the less-used controls in a "More" sheet.
 * Play, Stop, time, tempo and loop stay one tap away on every workspace.
 */
export default function PhoneTransport({ onAction }: Props) {
  const s = useSession(), clock = useClock(), playback = useSessionPlayback(), { tap, tapBpm } = useTapTempo(), click = useClickSettings();
  const [sheet, setSheet] = useState(false);
  const n = Number(s.project.signature.split('/')[0]), den = Number(s.project.signature.split('/')[1]);
  const beat = clock.time / (60 / s.project.bpm * 4 / den), bar = Math.floor(beat / n) + 1;
  const sessionControls = !engine.playbackOwner || ['studio', 'edit', 'mixer', 'record'].includes(engine.playbackOwner);
  const commitBpm = (value: string) => { const bpm = Math.min(300, Math.max(30, Number(value) || 120)); if (bpm !== s.project.bpm) s.commit('Change tempo', { bpm }); };
  const save = () => s.save().then(() => toast.success('Project saved and verified locally.')).catch(error => toast.error(error instanceof Error ? error.message : 'Unable to save project.'));
  const closeAnd = (fn: () => void) => () => { setSheet(false); fn(); };
  return <>
    <div role="toolbar" aria-label="Transport" data-app-transport className="phone-dock">
      <button className="phone-dock-play" onClick={playback.toggle} disabled={playback.disabled} aria-label={playback.playing ? 'Pause session' : 'Play session'} title={playback.playing ? 'Pause session' : 'Play session'}>{playback.playing ? <Pause size={20} /> : <Play size={20} fill="currentColor" />}</button>
      <button className="icon-btn text-danger" onClick={() => engine.stop()} disabled={engine.state === 'STOPPED'} aria-label="Emergency stop playback" title="Emergency stop the active playback source."><Square size={16} /></button>
      <div className="phone-dock-time" aria-label="Playback position"><span className="numeric">{time(clock.time)}</span>{sessionControls && <span className="phone-dock-bar">{String(bar).padStart(3, '0')}.{Math.floor(beat % n) + 1}</span>}</div>
      {sessionControls && <label className="phone-dock-bpm narrow-hide" aria-label="Tempo BPM chip"><input key={s.project.bpm} type="number" defaultValue={s.project.bpm} min="30" max="300" inputMode="numeric" aria-label="Tempo BPM" className="numeric" onBlur={e => commitBpm(e.target.value)} disabled={s.recording} /></label>}
      {sessionControls && <button aria-pressed={s.project.loop.enabled} className={s.project.loop.enabled ? 'icon-btn text-primary bg-primary/10' : 'icon-btn'} aria-label="Toggle arrangement loop" title="Arrangement loop" onClick={() => s.commit('Toggle loop', { loop: { ...s.project.loop, enabled: !s.project.loop.enabled } })} disabled={s.recording}><Repeat size={17} /></button>}
      <button className="icon-btn" aria-label="More transport controls" aria-haspopup="dialog" aria-expanded={sheet} onClick={() => setSheet(true)}><MoreHorizontal size={20} /></button>
    </div>
    <Dialog open={sheet} onOpenChange={setSheet}>
      <DialogContent className="mobile-inspector-sheet !left-0 !top-auto !bottom-0 !translate-x-0 !translate-y-0 !w-full !max-w-none !rounded-t-2xl !border-x-0 !border-b-0 !p-0 !gap-0">
        <DialogTitle className="sr-only">More transport controls</DialogTitle>
        <div className="max-h-[78dvh] space-y-4 overflow-y-auto p-4" data-more-transport>
          <div className="eyebrow">Session</div>
          <div className="grid grid-cols-2 gap-2">
            <button className="btn" onClick={closeAnd(() => void save())} disabled={s.recording || s.busy} aria-label="Save project"><Save size={16} />Save</button>
            <button className="btn" onClick={closeAnd(() => onAction('export'))} disabled={s.recording || s.busy} aria-label="Export mix"><FileDown size={16} />Export</button>
          </div>
          {sessionControls && <>
            <div className="eyebrow">Tempo and click</div>
            <div className="grid grid-cols-2 gap-2">
              <label className="field"><span>BPM</span><input key={'sheet' + s.project.bpm} type="number" defaultValue={s.project.bpm} min="30" max="300" inputMode="numeric" aria-label="Tempo BPM (sheet)" className="numeric" onBlur={e => commitBpm(e.target.value)} disabled={s.recording} /></label>
              <label className="field"><span>Signature</span><select value={s.project.signature} onChange={e => s.commit('Time signature', { signature: e.target.value })} disabled={s.recording} aria-label="Time signature">{['4/4', '3/4', '6/8'].map(v => <option key={v}>{v}</option>)}</select></label>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button className="btn font-semibold" onClick={tap} disabled={s.recording} aria-label="Tap tempo">{tapBpm ? <span className="numeric">{tapBpm}</span> : 'TAP'}</button>
              <button className={click.metronome ? 'btn text-primary' : 'btn'} aria-pressed={click.metronome} aria-label="Toggle metronome" onClick={() => click.setMetronome(!click.metronome)}><Timer size={16} />Click</button>
              <button className={click.countIn ? 'btn text-primary' : 'btn'} aria-pressed={click.countIn} aria-label="Toggle count-in" onClick={() => click.setCountIn(!click.countIn)}>Count-in</button>
            </div>
            <label className="field"><span>Metronome level</span><input type="range" min="0" max="25" step="1" aria-label="Metronome level" value={Math.round(click.level * 100)} onChange={e => click.setLevel(Number(e.target.value) / 100)} className="accent-[hsl(var(--primary))]" /></label>
          </>}
          <div className="grid grid-cols-2 gap-2">
            <button className="btn" onClick={closeAnd(() => onAction('settings'))} aria-label="Audio settings"><Headphones size={16} />Audio settings</button>
            <button className="btn" onClick={closeAnd(() => onAction('help'))} aria-label="Shortcuts and help"><HelpCircle size={16} />Help</button>
          </div>
          <p className="text-[11px] text-subtle">CAM Studio · local-first · {BUILD.version}{engine.playbackContext ? ' · ' + engine.playbackContext : ''}</p>
        </div>
      </DialogContent>
    </Dialog>
  </>;
}
