import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Square, Volume2 } from 'lucide-react';
import { toast } from 'sonner';
import { engine } from '@/lib/audio/engine';
import { useClock } from '@/hooks/useClock';
import { getPlaybackDuration, isAssetPreviewOwner } from '@/lib/audio/preview';
import { time } from '@/lib/utils';

export default function AssetPreviewDock() {
  const [snapshot, setSnapshot] = useState({ state: engine.state, owner: engine.playbackOwner, label: engine.playbackContext });
  useEffect(() => engine.subscribe(() => {
    setSnapshot({ state: engine.state, owner: engine.playbackOwner, label: engine.playbackContext });
  }), []);
  if (!isAssetPreviewOwner(snapshot.owner) || snapshot.state === 'STOPPED' || snapshot.state === 'ERROR') return null;
  return <AssetPreviewDockActive owner={snapshot.owner} label={snapshot.label} state={snapshot.state}/>;
}

function AssetPreviewDockActive({ owner, label, state }: { owner: string; label: string; state: string }) {
  const clock = useClock();
  const [draft, setDraft] = useState<number | null>(null);
  const draftRef = useRef<number | null>(null);
  const project = engine.sourceProject;
  const duration = getPlaybackDuration(project);
  const current = Math.min(duration, Math.max(0, clock.time));
  const position = draft ?? current;
  const playing = state === 'PLAYING';
  const preparing = state === 'PREPARING';
  const playPause = () => {
    if (playing) { engine.pause(owner); return; }
    if (!project || !engine.playbackIntent) return;
    void engine.play(project, engine.position, engine.playbackIntent).catch((error) => toast.error(error instanceof Error ? error.message : 'Preview could not resume.'));
  };
  const commitSeek = () => {
    const target = draftRef.current;
    draftRef.current = null;
    setDraft(null);
    if (target !== null) void engine.seek(target, owner);
  };
  return (
    <section data-asset-preview-dock role="region" aria-label="Persistent audio preview" className="z-20 shrink-0 border-t bg-panel/95 px-3 py-2 backdrop-blur-xl sm:px-5">
      <div className="mx-auto flex max-w-screen-2xl flex-wrap items-center gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:min-w-[190px] sm:flex-none sm:w-[260px]">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border bg-raised text-primary"><Volume2 size={16}/></div>
          <div className="min-w-0"><p className="truncate text-xs font-semibold">{label.replace(/^Source preview · /, '') || 'Audio preview'}</p><p className="text-[10px] text-subtle">{preparing ? 'Preparing preview…' : playing ? 'Preview playing' : 'Preview paused'} · {time(current)} / {time(duration)}</p></div>
        </div>
        <div className="order-3 flex min-w-0 flex-1 items-center gap-2 sm:order-2"><span className="hidden font-mono text-[10px] text-subtle sm:inline">{time(position)}</span><input aria-label="Preview position" type="range" min={0} max={Math.max(.01, duration)} step={.01} value={Math.min(duration, position)} onChange={(event) => {const next=Number(event.target.value);draftRef.current=next;setDraft(next);}} onPointerUp={commitSeek} onKeyUp={commitSeek} onBlur={commitSeek} className="min-w-0 flex-1 accent-[hsl(var(--primary))]"/><span className="hidden font-mono text-[10px] text-subtle sm:inline">{time(duration)}</span></div>
        <div className="order-2 flex shrink-0 items-center gap-1 sm:order-3"><button type="button" className="icon-btn min-h-[40px] min-w-[40px]" onClick={playPause} disabled={preparing || !project} aria-label={playing ? 'Pause preview' : 'Resume preview'} title={playing ? 'Pause preview' : 'Resume preview'}>{playing ? <Pause size={16}/> : <Play size={16}/>}</button><button type="button" className="icon-btn min-h-[40px] min-w-[40px]" onClick={() => engine.stop(true, owner)} aria-label="Stop preview" title="Stop preview"><Square size={15}/></button></div>
      </div>
    </section>
  );
}
