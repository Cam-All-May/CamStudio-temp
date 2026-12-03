# Offline mode

After one online visit, every CAM Studio page opens and works without a connection: Home, Studio, Edit, Record, Vocals, Mixer, Effects, Library, Bridge and Settings. Recording a take, editing, vocal effects, WAV render and CAMX export all run in the browser, so they need no network.

**Status: implemented and unit-tested. Real-browser verification is NOT RUN** (see the checklist below).

## What needs a connection

- The first visit, so the app can save itself to the device. CAM Studio shows "Ready to work offline" once, when that finishes.
- Optional email sign-in and manual cloud snapshots (Supabase). Local mode is unaffected.
- Loading a new version.

Projects and audio live in browser storage, not in the offline cache. Browsers can still evict storage, so keep CAMX backups outside the browser (see Bridge).

## How it works

| Piece | File | Job |
|---|---|---|
| Build step | `build/offlinePlugin.ts` | After `vite build`, lists every built file, hashes it and writes `dist/sw.js`. |
| Worker | `build/sw.template.js` | The code that runs in the browser. The build fills in the file list and a version. |
| Registration | `src/lib/offline.ts` | Registers the worker in production and shows the update prompt. |
| Manifest | `public/manifest.webmanifest` | Lets the app be installed and opened full screen. |
| Headers | `public/_headers` | Keeps `sw.js` from being cached and sets the manifest type. |

- **Install:** every built file goes into one cache named `cam-studio-precache-<version>`. If any file fails, the whole install fails, so a half-saved app is never used.
- **Pages:** any page request is answered with the saved app shell, so every route, including a refresh on `/record`, opens offline.
- **Files:** scripts, styles and icons are answered from the cache first.
- **Untouched:** other origins (Supabase) and anything that is not a GET request go straight to the network.
- **Version:** a hash of the built files. An unchanged build keeps its cache. Older `cam-studio-precache-*` caches are deleted when a new version takes over.

## Updates never interrupt a recording

A new version downloads in the background and then waits. A message appears: "A new version of CAM Studio is ready. Reload when you are not recording." Pressing **Reload** switches to the new version. Nothing reloads by itself, because a reload during a take would stop it. If the message is ignored, the new version takes over the next time every CAM Studio tab has been closed.

## Why no PWA plugin

NoteLab2 uses `vite-plugin-pwa`. Adding it here means a new dependency, which needs a regenerated `package-lock.json`, and a package.json that does not match the lockfile breaks `npm ci` and the Cloudflare build. The plugin here is about 120 lines, has no dependencies, and leaves `package.json` and the lockfile unchanged.

## Checks

- `tests/offline.test.ts` (run by `node --test scripts/run-tests.mjs`) covers the file list, the version, install, offline page and file answers, cross-origin and POST requests, cache cleanup, and the update message. It runs the real worker against a fake cache.
- CI step "Verify offline worker" fails if `dist/sw.js` or the manifest is missing after the build. The build itself never fails over offline support; it prints `cam-offline: offline worker NOT generated` instead.

## Manual checklist (NOT RUN)

1. Open the deployed site online and wait for "Ready to work offline".
2. DevTools → Application → Service Workers shows an activated worker; Cache Storage holds `cam-studio-precache-<version>`.
3. Switch the browser to Offline, then reload and visit every page from the sidebar. Record a take and render a WAV.
4. Deploy a change, reopen the app online, and confirm the update message appears and Reload applies it.
5. Confirm the previous `cam-studio-precache-*` cache is gone after the update.

## Limits

- Browsers may clear site data for sites that are not used for a while (Safari is stricter). Installing the app to the home screen reduces this.
- Files above 8 MB are left out of the cache and reported in the build output.
- The worker file is generated; edit `build/sw.template.js`, never `dist/sw.js`.
