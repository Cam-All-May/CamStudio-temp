import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { engine, COUNT_IN_KEY, METRONOME_LEVEL_KEY, clampLevel } from '@/lib/audio/engine';
import { bpmFromTaps, registerTap } from '@/lib/timeline/tapTempo';
import { useSession } from '@/hooks/useSession';

/** Tap tempo: the estimate shows while tapping and is committed once, 1.2 s after the last tap. */
export function useTapTempo() {
  const s = useSession();
  const taps = useRef<number[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const [tapBpm, setTapBpm] = useState<number | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const tap = () => {
    if (s.recording) return;
    taps.current = registerTap(taps.current, performance.now());
    const bpm = bpmFromTaps(taps.current);
    setTapBpm(bpm);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (bpm !== null && bpm !== s.project.bpm) s.commit('Tap tempo', { bpm });
      taps.current = [];
      setTapBpm(null);
    }, 1200);
  };
  return { tap, tapBpm };
}

/** Count-in and metronome level, persisted and applied to the shared engine. */
export function useClickSettings() {
  const [countIn, setCountInState] = useState(engine.countIn);
  const [level, setLevelState] = useState(engine.metronomeLevel);
  const [metronome, setMetronomeState] = useState(engine.metronome);
  const setCountIn = (next: boolean) => { engine.countIn = next; setCountInState(next); try { localStorage.setItem(COUNT_IN_KEY, String(next)); } catch { /* storage blocked */ } };
  const setLevel = (next: number) => { const v = clampLevel(next); engine.metronomeLevel = v; setLevelState(v); try { localStorage.setItem(METRONOME_LEVEL_KEY, String(v)); } catch { /* storage blocked */ } };
  const setMetronome = (next: boolean) => { engine.metronome = next; setMetronomeState(next); };
  return { countIn, setCountIn, level, setLevel, metronome, setMetronome };
}

/** Shared Play/Pause behaviour for every control that plays the Studio arrangement. */
export function useSessionPlayback() {
  const s = useSession();
  const [state, setState] = useState(engine.state);
  useEffect(() => engine.subscribe(() => setState(engine.state)), []);
  const playing = state === 'PLAYING';
  const disabled = s.recording || s.busy || state === 'PREPARING';
  const toggle = () => {
    if (disabled) return;
    if (engine.state === 'PLAYING') { engine.pause(); return; }
    void engine.play(s.project, engine.position, { owner: 'studio', label: 'Studio arrangement' }).catch(error => toast.error(error instanceof Error ? error.message : 'Unable to start playback.'));
  };
  return { playing, disabled, toggle };
}

export function useIsPhone(): boolean {
  const query = '(max-width: 767px)';
  const [phone, setPhone] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const list = window.matchMedia(query);
    const update = () => setPhone(list.matches);
    update();
    list.addEventListener('change', update);
    return () => list.removeEventListener('change', update);
  }, []);
  return phone;
}
