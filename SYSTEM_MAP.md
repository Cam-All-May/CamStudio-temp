# CAM Studio — system map

**Last source review:** 16 December 2026  
**Source application version:** `0.1.0-beta.35` (candidate including beta.34, beta.33, beta.32 and beta.31; CI, mirror and production promotion pending)
**Verified production application version:** `0.1.0-beta.27`  
**Beta.27 release commit:** `8194f31687b20f456999a83fa496513453b94410` (source and production mirror main refs match)

## 1. Repository and deployment topology

```text
ClassicBrandCo/CamStudio:main
  └─ canonical development + GitHub Actions CI
       └─ gated, fast-forward-only transfer
            └─ Classic4440/CamStudio:main
                 └─ Cloudflare Workers Builds
                      └─ Worker: camstudio
                           └─ https://camstudio.uwon.workers.dev
```

- Source/CI repository: `ClassicBrandCo/CamStudio`.
- Production mirror: `Classic4440/CamStudio`.
- Sync direction: source → mirror only. The source workflow uses `CLASSIC4440_SYNC_TOKEN` to push the exact CI-approved SHA. It refuses non-fast-forward mirror updates.
- Cloudflare deployment owner: Workers Builds connected to the production mirror's `main`. GitHub Actions does not deploy directly to Cloudflare.
- Beta.27 production verification (15 December): Worker version 96, version ID `e8955d9c-baf6-4f63-b448-2837ac2446fc`, deployment ID `dd4a05a8-e31a-4461-b31b-5745d6c6520e`, 100% traffic. Workers Build `e3038ad5-c835-4893-9431-74bcb7b94a8f` succeeded from the exact Classic4440 main merge commit; the source workflow verified the live beta.27 JavaScript/CSS bundle.
- The beta.24 source/mirror history was reconciled on 15 December by fast-forwarding source `main` to the existing mirror head. All 20 mirror commits were preserved. Subsequent documentation-only commits are transferred through the same source-to-mirror CI gate; inspect both live `main` refs for the current shared head.

## 2. Runtime stack

- React 18, TypeScript, Vite, Tailwind CSS and Lucide icons.
- React Router route-based workspaces with lazy-loaded page modules.
- Browser Web Audio API for playback, processing and rendering.
- MediaRecorder for browser-native compressed dry microphone capture; the actual MIME type is disclosed.
- IndexedDB for local project metadata, source blobs, takes, recovery journals and transfer history.
- Optional Supabase Auth and explicit manual cloud snapshots. Cloud sync is not automatic and local storage remains primary.
- Cloudflare Worker static assets with SPA fallback; the Worker is not the source of truth for project media.

## 3. UI and route map

`src/App.tsx` owns the global application shell:
- `Sidebar`: desktop/tablet workspace navigation and persisted collapse state. Eight destinations since beta.36 (Edit and Import & Backup removed; see routes).
- `Topbar`: project-level controls and workspace actions. Desktop also has a registry-driven `MenuBar` (File, Edit; `src/components/dock/MenuBar.tsx`) next to the View menu.
- `Transport`: tablet/desktop compact transport row. `PhoneTransport`: phone-only in-flow dock with a More bottom sheet (beta.33). Shared hooks: `src/hooks/useTransportSettings.ts`.
- `MobileTabBar`: five mobile destinations plus New Project (navigation only). Play, Save and Export live in the top bar on desktop and in the phone dock/More sheet; there are no floating action pills.
- Routed `main.workspace`: independent route viewport with lazy-loaded pages.

Routes:
- `/home`: project overview and project management.
- `/studio`: multitrack arrangement with an Arrange / Edit mode switch (`/studio?mode=edit`). `/edit` is kept only as a redirect to `/studio?mode=edit` so old links and bookmarks still work (beta.36).
- `/record`: microphone capture, take management and recording recovery.
- `/vocals`: vocal chain editing and native processing.
- `/mixer`: track controls and master metering.
- `/fx`: factory/user effect chains and preset management.
- `/library`: source/take/render asset browser.
- `/bridge`: CAMX import/export and backup/restore. No longer in the sidebar (beta.36); reach it from File menu > Open Import & Backup workspace, the Command center, or the Home page.
- `/settings`: themes, local storage, diagnostics and optional cloud settings.

Responsive breakpoints: phone below 768px; compact tablet rail 768–1023px; desktop rail from 1024px. Desktop Home/Mixer panels use bounded grid regions and independent scroll. Mobile transport sits above the safe-area-aware bottom navigation; floating actions remain in the thumb zone.

## 4. Source directory boundaries

- `src/types/`: project and domain contracts.
- `src/constants/`: effect registry, factory presets and static configuration.
- `src/lib/audio/`: audio graph, engine, audio/MIDI scheduling, recording, DSP, render and encoding.
- `src/lib/midi/`: beat-relative MIDI clip/note model and immutable editing operations.
- `src/lib/storage/`: IndexedDB persistence, media assets, recovery and transfer records.
- `src/hooks/`: session, application actions, themes and reusable UI state.
- `src/components/layout/`: shell, sidebar, topbar, transport and navigation.
- `src/components/features/`: timeline, recording, processing, export and dialogs.
- `src/pages/`: routed workspace pages.
- `tests/`: Node unit/domain tests.
- `e2e/`: Playwright browser acceptance.
- `scripts/`: test runner, build smoke and asset utilities.
- `docs/`: architecture, release evidence, acceptance plans and known gaps.

## 5. Audio and persistence data flow

Playback: source Blob → decoded buffer cache → clip gain/fades → ordered native insert chain → track gain → stereo pan → track analyser → master analyser → audio output. The shared engine owns playback sources and scheduling; workspaces request playback through that owner rather than constructing competing engines. Beat-relative MIDI notes are converted using project tempo/time signature and scheduled as short oscillator voices into the same track graph; stop/pause/seek dispose or rebuild active voices with the shared engine lifecycle. Beat-relative MIDI notes are converted using project tempo/time signature and scheduled as short oscillator voices into the same track graph; stop/pause/seek dispose or rebuild active voices with the shared engine lifecycle.

Recording: explicit user action → microphone permission → MediaRecorder dry stream → periodic recovery journal → stop/finalize/decode/verify → persisted source asset → take track/project save → journal removal. Optional headphone monitoring is a separate path through the armed track chain; the saved recording remains dry.

Persistence: project metadata and media blobs live in IndexedDB. Structural autosave is serialized and source media is kept separate from metadata. Browser storage can be evicted; external CAMX backups remain necessary.

Cloud snapshots: optional, explicit user action; metadata and private media are uploaded/verified against the existing Supabase schema and revision checks. No automatic upload or background cloud synchronization is implied.

## 6. CI and release workflow

Canonical workflow: `.github/workflows/ci.yml`.

Required source jobs:
1. TypeScript, ESLint, Node unit tests, Vite production build, artifact smoke and offline-worker verification.
2. Playwright responsive Chromium suite plus E2E typecheck and dependency audit.
3. Release version, lockfile and changelog validation.
4. On a successful push to source `main`, transfer the exact tested SHA to the production mirror using a fast-forward-only push, then wait for the live Cloudflare bundle check.

Other workflows under `.github/workflows/` handle dependency refresh, icon generation and Playwright lock preparation. Inspect their triggers and permissions before changing them.

## 7. Cloudflare runtime boundary

- Worker name: `camstudio`.
- Public URL: `https://camstudio.uwon.workers.dev`.
- Configuration: `wrangler.jsonc`; static build output is `dist` with SPA fallback.
- Current production release: beta.26 / Worker version 95 / 100% traffic.
- The 12 December account audit reported no Worker secrets or resource bindings for CamStudio. The 15 December settings inspection confirms no bindings, with persisted invocation logs and traces enabled at 10% sampling and query-string redaction. These settings match `wrangler.jsonc`. The Worker serves static assets; optional Supabase credentials belong to the app's configured public runtime environment and must never include service-role secrets in client bundles.
- R2 was not enabled in the audited account; this app's current local-first release does not depend on R2.

## 8. Current validation boundary

Beta.31 candidate adds pointer-captured piano-roll note movement (beat/pitch) and right-edge duration resizing, while preserving numeric property controls. New Playwright acceptance targets 390px phone, 768px tablet, 1366px desktop and 3440px ultrawide CSS viewports. This remains browser pointer emulation; physical touch, stylus, native Windows scaling, keyboard-only/screen-reader operation and actual MIDI hardware remain NOT RUN. The candidate must not be treated as production until exact source CI, fast-forward mirror sync, Cloudflare Workers Build and live bundle version are verified.



Production beta.26 canonical CI run #120 passed TypeScript, ESLint, unit tests, production build, release metadata and responsive Playwright acceptance on exact commit `ddd4a186ca84c66902bb10f7bdcd183616b1efc4`. The exact SHA is now present on both ClassicBrandCo/CamStudio:main and Classic4440/CamStudio:main. Cloudflare Workers Build `5c86860b-f707-41d1-af34-97e2cb922879` succeeded; Worker version 94 received 100% traffic and the live beta.25 HTML/JavaScript/CSS bundle was verified.

Still separate NOT RUN gates: physical Android/iOS, actual Windows scaling/input, tablet rotation, complete screen-reader and keyboard traversal, measured contrast, physical microphone/device switching, monitoring latency and human listening. Product gaps such as MIDI file I/O, hardware input, selectable instruments, buses/sends, automation and advanced mastering are tracked in `docs/RELEASE_GAPS.md`; this app must not be described as a complete professional DAW.


## Shell notes (beta.28)
- Arrangement track column width is the CSS variable `--track-col` (`src/index.css`): 220 px at 768 px and up, 140 px below. `Timeline.tsx` and `TrackHeader.tsx` read it; do not reintroduce a numeric literal.
- Transport is `role="toolbar"` (`data-app-transport`); loop and metronome show on all breakpoints.
- Timeline snap preference lives in `localStorage` key `cam-timeline-snap` (`src/lib/timeline/snapPref.ts`). MIDI clip edits go through `src/lib/midi/clipOps.ts`.
- Loop window is edited through the timeline "Set loop range" dialog (`src/lib/timeline/loopRange.ts`); phones hide the Studio header Play group (`hide-on-phone`) because the edge dock owns Play there.
- Tempo can be set by tapping (`src/lib/timeline/tapTempo.ts`, button in `Transport.tsx`); the change is committed once after 1.2 s of no taps.
- MIDI files: `src/lib/midi/smf.ts` (pure reader/writer). MIDI clip selection is a small shared store (`src/lib/midi/selection.ts`) used by `Timeline.tsx` and `Inspector.tsx`; drag math is `dragMidiClipStart` in `clipOps.ts`.
- Engine: `engine.countIn` (one bar before arrangement playback, `cam-count-in`) and `engine.metronomeLevel` (`cam-metronome-level`); all clicks go through `engine.click()` and are cancelled by `stop()`.

## Dock, commands and assistant (beta.35)
- `src/lib/dock/layout.ts`: pure dock model (zones left/right/bottom, floating rects, presets, `sanitizeLayout`, `effectiveSizes`). `src/lib/dock/store.ts`: external store persisted at `localStorage` key `cam-dock-layout-v1`.
- `src/components/dock/DockHost.tsx` wraps `<main class="workspace">` in `App.tsx` on tablet/desktop only (phone renders children unchanged). `ViewMenu.tsx` is in the top bar. `panels.tsx` holds six panels: Inspector, Browser, Meters, CoProducer, Mixer (bottom dock) and FX Browser.
- `src/lib/commands/registry.ts` and `run.ts`: one command list used by the Command center, the CoProducer panel and (planned) menus and shortcuts. `src/lib/assistant/provider.ts`: proposal-only provider boundary; only the local offline matcher exists.
- Plans: `docs/STUDIO_TRANSITION_PLAN.md`, `docs/AI_INTEGRATION_ARCHITECTURE.md`.
