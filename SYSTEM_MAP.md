# CAM Studio — system map

**Last verified:** 15 December 2026  
**Source application version:** `0.1.0-beta.25` (beta.26 candidate on feature branch)  
**Verified production application version:** `0.1.0-beta.24`  
**Beta.24 release-evidence baseline commit:** `28d012140a94ddc55682c17b5237b4f35ce23ee3` (later documentation-only closeouts may advance the shared `main` head without changing the app version)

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
- Initial beta.24 production verification (15 December): Worker version 90, version ID `519535bb-0056-4041-af5d-3efd6038ee3f`, deployment ID `308453ea-88ab-44fe-a775-5447020ee65d`, 100% traffic. Later documentation-only deployments can advance the Worker version without changing the application version; check the latest Cloudflare deployment before reporting the current Worker version.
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
- `Sidebar`: desktop/tablet workspace navigation and persisted collapse state.
- `Topbar`: project-level controls and workspace actions.
- `Transport`: shared playback status, emergency stop, BPM and desktop monitoring controls.
- `MobileTabBar`: five mobile destinations plus New Project and the mobile/desktop Play/Save/Export action docks.
- Routed `main.workspace`: independent route viewport with lazy-loaded pages.

Routes:
- `/home`: project overview and project management.
- `/studio` and `/edit`: multitrack arrangement and non-destructive editing.
- `/record`: microphone capture, take management and recording recovery.
- `/vocals`: vocal chain editing and native processing.
- `/mixer`: track controls and master metering.
- `/fx`: factory/user effect chains and preset management.
- `/library`: source/take/render asset browser.
- `/bridge`: CAMX import/export and backup/restore.
- `/settings`: themes, local storage, diagnostics and optional cloud settings.

Responsive breakpoints: phone below 768px; compact tablet rail 768–1023px; desktop rail from 1024px. Desktop Home/Mixer panels use bounded grid regions and independent scroll. Mobile transport sits above the safe-area-aware bottom navigation; floating actions remain in the thumb zone.

## 4. Source directory boundaries

- `src/types/`: project and domain contracts.
- `src/constants/`: effect registry, factory presets and static configuration.
- `src/lib/audio/`: audio graph, engine, scheduling, recording, DSP, render and encoding.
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

Playback: source Blob → decoded buffer cache → clip gain/fades → ordered native insert chain → track gain → stereo pan → track analyser → master analyser → audio output. The shared engine owns playback sources and scheduling; workspaces request playback through that owner rather than constructing competing engines.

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
- Current production release: beta.24 / Worker version 90 / 100% traffic.
- The 12 December account audit reported no Worker secrets or resource bindings for CamStudio. The 15 December settings inspection confirms no bindings, with persisted invocation logs and traces enabled at 10% sampling and query-string redaction. These settings match `wrangler.jsonc`. The Worker serves static assets; optional Supabase credentials belong to the app's configured public runtime environment and must never include service-role secrets in client bundles.
- R2 was not enabled in the audited account; this app's current local-first release does not depend on R2.

## 8. Current validation boundary

Production beta.24 canonical CI run #102 passed 31/31 Playwright tests, TypeScript, ESLint, unit tests, production build, artifact/offline-worker smoke, release metadata and npm audit (zero vulnerabilities). The live Worker served the beta.24 HTML/JavaScript/CSS bundle successfully. Beta.25 is merged to ClassicBrandCo source main at `71065b09ef6c5ca9bfc03be1f51c3d43f82fd87a`; source CI run #111 has passed the main verify and release-metadata jobs, with responsive browser acceptance still in progress at this checkpoint. Classic4440 production mirror remains at `7ac8fd07525031bc45f69f2b3b55e7e56e5a9945`; beta.25 synchronization and Cloudflare promotion are pending.

Still separate NOT RUN gates: physical Android/iOS, actual Windows scaling/input, tablet rotation, complete screen-reader and keyboard traversal, measured contrast, physical microphone/device switching, monitoring latency and human listening. Product gaps such as MIDI editing, buses/sends, automation and advanced mastering are tracked in `docs/RELEASE_GAPS.md`; this app must not be described as a complete professional DAW.
