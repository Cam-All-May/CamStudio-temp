import { toast } from 'sonner';

// Offline support: registers the worker built by build/offlinePlugin.ts (dist/sw.js).
// Updates are never applied automatically. CAM Studio records microphone takes, and a surprise
// reload would interrupt one, so a new version waits until the user presses Reload.

const READY_KEY = 'cam-offline-ready-shown';
const UPDATE_TOAST_ID = 'cam-update-ready';
const CHECK_INTERVAL_MS = 60 * 60 * 1000;

function readFlag(key: string): boolean {
  try { return localStorage.getItem(key) === '1'; } catch { return false; }
}

function writeFlag(key: string): void {
  try { localStorage.setItem(key, '1'); } catch { /* storage unavailable: the notice may repeat */ }
}

function announceReady(): void {
  if (readFlag(READY_KEY)) return;
  writeFlag(READY_KEY);
  toast.success('Ready to work offline', {
    description: 'Every page is saved on this device.',
    duration: 6000,
  });
}

function applyUpdate(registration: ServiceWorkerRegistration): void {
  const waiting = registration.waiting;
  if (!waiting) { window.location.reload(); return; }
  navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), { once: true });
  waiting.postMessage({ type: 'SKIP_WAITING' });
}

function promptReload(registration: ServiceWorkerRegistration): void {
  toast('A new version of CAM Studio is ready', {
    id: UPDATE_TOAST_ID,
    duration: Infinity,
    description: 'Reload when you are not recording.',
    action: { label: 'Reload', onClick: () => applyUpdate(registration) },
  });
}

async function register(): Promise<void> {
  try {
    const registration = await navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' });

    // A new version may already be waiting from an earlier visit.
    if (registration.waiting && navigator.serviceWorker.controller) promptReload(registration);

    registration.addEventListener('updatefound', () => {
      const worker = registration.installing;
      if (!worker) return;
      worker.addEventListener('statechange', () => {
        if (worker.state !== 'installed') return;
        // A controller means this is an update; no controller means the very first install.
        if (navigator.serviceWorker.controller) promptReload(registration);
        else announceReady();
      });
    });

    window.setInterval(() => {
      if (navigator.onLine) void registration.update().catch(() => undefined);
    }, CHECK_INTERVAL_MS);
  } catch (error) {
    console.warn('CAM Studio could not enable offline mode.', error);
  }
}

/**
 * True inside the Capacitor Android shell, where every asset is already bundled in the
 * installed app. The service worker must stay off there: a worker cache that survives an
 * APK update would keep serving the previous version's files.
 */
export function isNativeShell(): boolean {
  const cap = (globalThis as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
  try {
    return Boolean(cap?.isNativePlatform?.());
  } catch {
    return false;
  }
}

export function registerOffline(): void {
  if (!import.meta.env.PROD) return;
  if (isNativeShell()) return;
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => { void register(); });
}
