import { useEffect, useRef } from 'react';
import { LevelHistory, MoodTracker, frameLevels, levelToHeight, type Mood, type WaveStyle } from '@/lib/audio/liveWave';

interface Props {
  /** Draw and listen only while true. When false the canvas is cleared and no frames run. */
  active: boolean;
  getAnalyser: () => AnalyserNode | undefined;
  waveStyle: WaveStyle;
  onMood?: (mood: Mood) => void;
}

interface Ring {
  r: number;
  a: number;
}

const BAR_W = 3;
const BAR_GAP = 2;

/**
 * Decorative live waveform that sits behind a panel. It is absolutely positioned and
 * ignores pointer events, so it never changes layout. It also writes a smoothed 0..1
 * level to the parent's --lvl custom property so siblings can react without re-rendering.
 */
export default function LiveWave({ active, getAnalyser, waveStyle, onMood }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const getter = useRef(getAnalyser);
  const moodCb = useRef(onMood);
  getter.current = getAnalyser;
  moodCb.current = onMood;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const parent = canvas.parentElement;

    const clear = () => ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!active) {
      clear();
      parent?.style.setProperty('--lvl', '0');
      return;
    }

    let w = 0;
    let h = 0;
    const resize = () => {
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(w * ratio));
      canvas.height = Math.max(1, Math.floor(h * ratio));
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    // Theme colours are CSS variables holding "H S% L%". Refresh when the theme changes.
    const palette = { primary: '', danger: '', signal: '' };
    const readPalette = () => {
      const style = getComputedStyle(document.documentElement);
      palette.primary = style.getPropertyValue('--primary').trim();
      palette.danger = style.getPropertyValue('--danger').trim();
      palette.signal = style.getPropertyValue('--signal').trim();
    };
    readPalette();
    const themeObserver = new MutationObserver(readPalette);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const hsl = (v: string, alpha = 1) => `hsl(${v} / ${alpha})`;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const lowPower = (() => {
      try {
        return localStorage.getItem('cam-low-power') === 'true';
      } catch {
        return false;
      }
    })();
    const interval = reduced || lowPower ? 100 : 33;

    const history = new LevelHistory(600);
    const moods = new MoodTracker();
    const rings: Ring[] = [];
    let data = new Float32Array(2048);
    let lastDraw = 0;
    let lastRing = 0;
    let lastMood: Mood | null = null;
    let smooth = 0;
    let frame = 0;

    const tick = (t: number) => {
      frame = requestAnimationFrame(tick);
      if (t - lastDraw < interval) return;
      lastDraw = t;

      const analyser = getter.current();
      let peak = 0;
      let rms = 0;
      if (analyser) {
        if (data.length !== analyser.fftSize) data = new Float32Array(analyser.fftSize);
        analyser.getFloatTimeDomainData(data);
        ({ peak, rms } = frameLevels(data));
      } else {
        data.fill(0);
      }

      const height = levelToHeight(rms);
      history.push(height);
      smooth = Math.max(height, smooth * 0.82);
      parent?.style.setProperty('--lvl', smooth.toFixed(3));

      const mood = moods.update(peak, t);
      if (mood !== lastMood) {
        lastMood = mood;
        moodCb.current?.(mood);
      }

      ctx.clearRect(0, 0, w, h);
      const mid = h / 2;
      const tone = (level: number) => (level >= 0.92 ? palette.danger : level >= 0.55 ? palette.primary : palette.signal);

      if (waveStyle === 'bars') {
        const step = BAR_W + BAR_GAP;
        const count = Math.min(history.length, Math.ceil(w / step));
        for (let i = 0; i < count; i++) {
          const v = history.fromNewest(i);
          const bar = Math.max(2, v * h * 0.8);
          ctx.fillStyle = hsl(tone(v), 0.35 + 0.65 * v);
          ctx.fillRect(w - (i + 1) * step, mid - bar / 2, BAR_W, bar);
        }
      } else if (waveStyle === 'ribbon') {
        const n = Math.min(data.length, 512);
        const stride = data.length / n;
        const gain = 1.8;
        const path = new Path2D();
        for (let i = 0; i < n; i++) {
          const x = (i / (n - 1)) * w;
          const y = mid - Math.max(-1, Math.min(1, data[Math.floor(i * stride)] * gain)) * h * 0.4;
          if (i === 0) path.moveTo(x, y);
          else path.lineTo(x, y);
        }
        ctx.lineJoin = 'round';
        ctx.lineWidth = 8;
        ctx.strokeStyle = hsl(tone(smooth), 0.14);
        ctx.stroke(path);
        ctx.lineWidth = 2;
        ctx.strokeStyle = hsl(tone(smooth), 0.9);
        ctx.stroke(path);
      } else {
        const cx = w / 2;
        const cy = h * 0.4;
        const maxR = Math.hypot(w, h) * 0.55;
        if (height > 0.08 && t - lastRing > 260 - height * 170) {
          lastRing = t;
          rings.push({ r: 36, a: 0.25 + height * 0.5 });
        }
        for (let i = rings.length - 1; i >= 0; i--) {
          const ring = rings[i];
          ring.r += 3 + height * 6;
          const fade = 1 - ring.r / maxR;
          if (fade <= 0) {
            rings.splice(i, 1);
            continue;
          }
          ctx.beginPath();
          ctx.arc(cx, cy, ring.r, 0, Math.PI * 2);
          ctx.lineWidth = 2;
          ctx.strokeStyle = hsl(tone(height), ring.a * fade);
          ctx.stroke();
        }
      }
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      clear();
      parent?.style.setProperty('--lvl', '0');
      moodCb.current?.('idle');
    };
  }, [active, waveStyle]);

  return <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full opacity-60" aria-hidden="true" />;
}
