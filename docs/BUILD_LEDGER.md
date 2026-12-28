## Release candidate 0.1.0-beta.37 — 27 December 2026

- Authored by: OpenAI ChatGPT (GPT-6) for the project owner. Why: independent account-backed take saves, a cross-device Cloud Library entry point, persisted recording provenance and a coherent compact-density layer across the workstation. How: reuse the existing private shared asset bucket and RLS registry; extend local recording journal metadata with armed track and monitor-chain provenance; expose capture details in the Cloud Library; add verified per-take upload/download/restore/delete functions and UI; add responsive acceptance and release documentation.
- Scope: `src/types/project.ts`, `src/lib/audio/captureJournal.ts`, `src/lib/audio/recorder.ts`, `src/hooks/useSession.tsx`, `src/lib/cloud.ts`, `src/pages/Record.tsx`, `src/pages/Library.tsx`, `src/components/features/CloudTakeLibraryPanel.tsx`, `src/index.css`, `e2e/responsive.spec.ts`; package version/lockfile and release docs. No database migration, table/bucket creation, service-role key, engine or DSP change.
- Cloud safety: per-take saves are explicit; downloads verify byte size and SHA-256; cloud deletion is separately confirmed and checks for project-snapshot references; local IndexedDB copies are not deleted.
- CI budget: one coherent beta.37 release batch is intended to consume one source-main CI run, one exact-SHA mirror transfer and one Cloudflare build after branch acceptance. PR validation is a separate pre-merge gate.
- PASS (read-only audit): source/mirror main both at `a3a21bd80957449329a32c70dcaaff2ee205ff41`; source Actions run #149 succeeded; Supabase project is ACTIVE_HEALTHY; existing owner-scoped shared registry and private bucket are present; Cloudflare Worker deployment `e466f663-a6a6-46fb-8b05-0093577b41be` serves Worker version `c71b22b1-6e9e-4e3b-86cc-a1cca5a1723a` at 100% traffic.
- PENDING: app and e2e TypeScript, ESLint, unit tests, Playwright, npm audit, build, smoke, PR CI, main CI, mirror SHA equality, Cloudflare build and live bundle.
- NOT RUN: real cross-device sign-in/upload/download/delete, physical Android/iOS, real microphones, Windows native scaling, screen readers, processed-variant generation, human audio acceptance.

## Release candidate 0.1.0-beta.36 — 19 December 2026

- Authored by: Claude (Anthropic model `claude-sonnet-5-5`, via a Claude Code session) for the owner, DanielMac. Why: the owner approved the menu proposals (merge Studio and Edit, Import & Backup into File) and asked for the Mixer dock, FX Browser and a heavy batch. How: built on the beta.35 registry and dock model, tests per behaviour, full local gate, one push to ClassicBrandCo main.
- Back-fill: beta.35 CI run 50410445313 on `77cf7e3` passed all four jobs including the mirror transfer. Cloudflare IDs not observable from the sandbox.
- Scope: Arrange/Edit switch and `/edit` redirect, registry-driven File and Edit menu bar, Mixer and FX Browser panels, Mix and Sound design layouts, themed menu surfaces, top-bar overlap fix, docs (plan statuses, system map, responsive acceptance list). No schema, engine, dependency or CAMX change; phone unchanged.
- Bugs caught by tests or screenshots during this batch: unstyled (transparent) dropdown menus; project-name button overlapping the new menus at 1024 to 1600 px; a keyboard-focus-loss design in my first fader (replaced by a commit-on-release control that keeps focus); two beta.35 tests that became ambiguous once "FX Browser" existed (tests tightened).
- PASS (local): TypeScript (app and e2e), ESLint, 91 unit tests, 102 Playwright tests, npm audit (0), build, artifact smoke (run just before the push).
- CI budget: one CI run, one mirror transfer, one Cloudflare build expected. This is the largest batch so far: 6 new/changed UI surfaces, 11 new tests.
- PENDING: CI run and SHA, mirror sync, Cloudflare build. NOT RUN: Safari, Firefox, touch, screen readers, multi-monitor, human look-and-feel review. Not done: Record/Vocals/Library/Settings as panels, live-sounding fader in the Mixer panel, Track/Tools/Help menus, any language model.

## Release candidate 0.1.0-beta.35 — 19 December 2026

- Authored by: Claude (Anthropic model `claude-sonnet-5-5`, via a Claude Code session) for the owner, DanielMac. Why: the owner asked for a dockable, floating, customizable desktop studio, a rethink of menus and an AI-ready core. How: pure tested layout model, dock UI, shared command registry, offline CoProducer panel, plans written as docs, then tests and the full local gate, one push to ClassicBrandCo main.
- Back-fill: beta.34 CI run 50111994807 on `d5fc86e` passed. Mirror SHA and Cloudflare IDs not observable from the sandbox.
- Scope: `src/lib/dock/*`, `src/components/dock/*`, `src/lib/commands/*`, `src/lib/assistant/provider.ts`, Command center rewired to the registry, Studio hides its embedded inspector only while the docked one is open, View menu in the top bar, `docs/STUDIO_TRANSITION_PLAN.md`, `docs/AI_INTEGRATION_ARCHITECTURE.md`. No schema, engine, dependency or route change; phone unchanged.
- Bugs caught by tests during this batch: side docks squeezed the page to 192 px at 1024 px (fixed with `effectiveSizes`); an `isolation:isolate` on the dock host trapped modals under the transport and broke the piano-roll close button in 6 existing tests (removed; all pass).
- PASS (local): TypeScript (app and e2e), ESLint, 89 unit tests (13 new), 93 Playwright tests (9 new in `e2e/dock.spec.ts`), npm audit (0), build, artifact smoke.
- CI budget: one CI run, one mirror transfer, one Cloudflare build expected.
- PENDING: CI run and SHA, mirror sync, Cloudflare build. NOT RUN: Safari, Firefox, touch dragging, screen readers, multi-monitor, human judgement of look and feel. Not done: page-to-panel conversion, menu merge (awaiting owner decision), new themes, any language-model provider.

## Release candidate 0.1.0-beta.34 — 17 December 2026

- Authored by: Claude (Anthropic model `claude-sonnet-5-5`, via a Claude Code session) for the owner, DanielMac. Why: remaining phone page density after beta.33. How: measured, class hooks plus one CSS layer, four new Playwright tests, full local gate, one push to ClassicBrandCo main.
- Back-fill: beta.33 CI run 50015954339 on `f585ad0` passed all four jobs including the mirror transfer. Cloudflare IDs not observable from the sandbox.
- Scope: Mixer strip row, compact theme grid, icon-only in-page Play/Stop, in-flow Record dock. No schema, engine or dependency change.
- Measured (390x844): mixer strip 518 -> 394 px (1 -> 3 strips visible); theme picker 441 -> 236 px.
- PASS (local): TypeScript (app and e2e), ESLint, 76 unit tests, 84 Playwright tests, npm audit, build, smoke.
- CI budget: one CI run, one mirror transfer, one Cloudflare build expected.
- PENDING: CI run and SHA, mirror sync, Cloudflare build. NOT RUN: physical devices, touch feel, screen reader, Windows scaling, human visual review. Desktop and other page redesigns not done.

## Release candidate 0.1.0-beta.33 — 17 December 2026

- Authored by: Claude (Anthropic model `claude-sonnet-5-5`, via a Claude Code session) for the owner, DanielMac. Why: shell layout fix for phone and desktop after beta.32 went live. How: measured beta.32, moved chrome into flow, re-targeted tests, re-measured, full local gate, one push to ClassicBrandCo main.
- Back-fill: beta.32 CI run 49953155987 on `af763bd` was green and the owner reported beta.32 live. Mirror SHA and Cloudflare IDs are not observable from the sandbox.
- Scope: phone dock plus More sheet, compact desktop transport, top-bar actions, no floating pills, navigation-only tab bar. No schema, engine or dependency change.
- Measured: phone fixed chrome 194 px -> 121 px in flow; desktop chrome 174 px -> 114 px.
- PASS (local): TypeScript (app and e2e), ESLint, 76 unit tests, 80 Playwright tests, npm audit (0), build, artifact smoke.
- CI budget: one CI run, one mirror transfer, one Cloudflare build expected.
- PENDING: CI run and SHA, mirror sync, Cloudflare build. NOT RUN: physical devices, touch, screen reader, Windows scaling, audio listening. Per-page density redesigns not done or verified.

## Release candidate 0.1.0-beta.32 (includes beta.31) — 16 December 2026

- Authored by: Claude (Anthropic model `claude-sonnet-5-5`, via a Claude Code session) for the owner, DanielMac; beta.31 piano-roll gestures by OpenAI ChatGPT (GPT-6). Why: one heavy batch per the CI budget rule; close MIDI and transport gaps. How: fast-forward merge of the beta.31 branch, repair of its e2e test, new pure helpers with unit tests, UI wiring, Playwright acceptance, full local gate, one push to ClassicBrandCo main.
- Branch evidence: beta.31 branch CI run 49730705313 on `cfa338f` failed at the e2e typecheck step; mirror transfer correctly skipped. Nothing from that run reached `main` or production.
- Scope: smf.ts, clipOps drag helper, MIDI selection store, MIDI inspector, count-in and metronome level in the engine/transport, timeline drag/import/export. No schema, DSP or dependency change; no new network use.
- PASS (local): TypeScript (app and e2e), ESLint, 76 unit tests, 73 Playwright tests, npm audit (0 vulnerabilities), build, artifact smoke.
- CI budget: this batch is expected to consume one CI run, one mirror transfer and one Cloudflare build.
- PENDING: source CI run and SHA, mirror sync, Cloudflare build and Worker version.
- NOT RUN: physical devices, audio output measurement of count-in/metronome, screen reader, MIDI hardware, human listening.

## Release candidate 0.1.0-beta.31 — 16 December 2026

- Authored by: OpenAI ChatGPT (GPT-6) for the project owner. Why: remove the numeric-only piano-roll interaction gap and validate the MIDI editing workflow across phone, tablet, desktop and ultrawide layouts. How: pointer-captured note move/resize, retain numeric properties, add viewport-parameterized Playwright coverage and update product/system documentation.
- Scope: PianoRoll.tsx, responsive.spec.ts, app version and lockfile root version, release and acceptance docs. No audio engine, DSP, recording lifecycle, project schema, IndexedDB or CAMX format change.
- CI budget: one coherent beta.31 batch is intended to consume one source CI run, one mirror transfer and one Cloudflare build; no main push has been made.
- PENDING: source CI run and exact SHA, mirror SHA equality, Cloudflare Workers Build, Worker version/deployment and live bundle version.
- NOT RUN: physical Android/iOS, Windows native scaling and trackpad, tablet rotation, assistive technology, MIDI hardware, audio device switching and human listening.
- Browser automation simulates pointer gestures at 390, 768, 1366 and 3440 CSS px; it is not physical touch certification.

## Release candidate 0.1.0-beta.30 — 16 December 2026

- PASS: source CI run [#49720398426](https://github.com/ClassicBrandCo/CamStudio/actions/runs/49720398426) on commit `7fb07ff` — all jobs including the mirror transfer. Owner-reported live status not yet given for beta.30.
- CI budget: beta.28, a ledger-only commit, beta.29 and beta.30 were pushed separately within about one hour (four CI runs, four mirror transfers, four Cloudflare builds). That breached the intent of the batching rule and is why `AGENTS.md` now has a strict "CI and build budget" section. Future work ships as one heavy batch per push.

- Authored by: Claude (Anthropic model `claude-sonnet-5-5`, via a Claude Code session) for the owner, DanielMac. Why: tap tempo (B1 first part). How: helper + unit tests, transport button, Playwright acceptance, full local gate, one push to ClassicBrandCo main.
- Scope: `tapTempo.ts` and a transport Tap button. No engine, DSP, schema or dependency change.
- PASS (local): TypeScript, ESLint, 71 unit tests, Playwright suite, npm audit, build, artifact smoke (63 Playwright tests passed locally).
- PENDING: source CI run and SHA, mirror sync, Cloudflare build.
- NOT RUN: physical devices, real touch tapping, screen reader, hardware, listening.

## Release 0.1.0-beta.29 — 16 December 2026

- PASS: source CI run [#49718941826](https://github.com/ClassicBrandCo/CamStudio/actions/runs/49718941826) — typecheck/lint/test/build, release metadata, responsive acceptance and the mirror transfer job.
- Owner-reported: the owner saw beta.29 in the live web app. Worker version and deployment IDs not observed by the authoring session; PENDING.

- Authored by: Claude (Anthropic model `claude-sonnet-5-5`, via a Claude Code session) for the owner, DanielMac. Why: close remaining shell gaps (duplicate phone Play controls, no numeric loop editing). How: validator + unit tests, UI wiring, Playwright acceptance, full local gate; one push to ClassicBrandCo main.
- Scope: `hide-on-phone` Studio workspace transport, loop-range dialog, `loopRange.ts`. No audio engine, DSP, schema or dependency change.
- PASS (local): TypeScript, ESLint, 68 unit tests, 59 Playwright tests, npm audit (0 vulnerabilities), build, artifact smoke.
- PENDING: source CI run and SHA, mirror sync, Cloudflare build and Worker version.
- NOT RUN: physical devices, screen reader, hardware, listening.

## Release 0.1.0-beta.28 — 16 December 2026

- Authored by: Claude (Anthropic model `claude-sonnet-5-5`, via a Claude Code session) for the owner, DanielMac. Why: device compatibility of the shell. How: see `docs/CHANGELOG.md`.
- Owner-reported: the owner saw beta.28 live in production on 16 December. Exact Workers Build ID, Worker version and deployment ID were not observed by the authoring session and remain PENDING.

- Scope: phone/tablet/desktop shell coherence (track-column variable and 140 px phone header, phone Undo/Redo/Loop/Metronome and save dot, project-menu access to Vocals/FX/Bridge/Settings, transport toolbar role, MIDI clip select/rename/duplicate/nudge/delete, accessible clip menu, marker dialogs, persisted snap). No audio engine, DSP, schema or dependency change.
- PASS (local): TypeScript, ESLint, 66 unit tests, 57 Playwright tests (34 existing + 23 new), npm audit (0 vulnerabilities), production build, artifact smoke.
- PASS: source CI run [#49712222853](https://github.com/ClassicBrandCo/CamStudio/actions/runs/49712222853) on commit `e6638c4d215f36d69c02aaa6424fdd525c62513b` — typecheck/lint/test/build, release metadata, responsive acceptance and the "Transfer CI-approved commit to production mirror" job all succeeded.
- PENDING (not observed from the authoring session, which has no access to the mirror or the live host): exact mirror ref comparison, Cloudflare Workers Build ID, Worker version and live-bundle check.
- NOT RUN: physical Android/iOS, Windows scaling, tablet rotation, screen reader, real audio/MIDI hardware, human listening. Not production until the pending items are recorded.

## Documentation change — 16 December 2026 (application version unchanged: 0.1.0-beta.27)

- Scope: add `docs/UI_UX_TRANSITION_AUDIT.md` (second docs-only commit, 16 December); add `docs/DAW_REFERENCE_RESEARCH.md`; update `README.md` handover list, `docs/AI_COPRODUCER_WORKSTATION_ROADMAP.md` baseline and cross-link, and `docs/CHANGELOG.md`. No runtime, dependency, asset, lockfile or build-output change.
- PENDING: source CI run number and exact commit SHA, source-to-mirror sync, Cloudflare Workers Build and Worker version (a docs-only deployment may advance the Worker version without changing the app version).
- NOT RUN: runtime behavior (none changed); physical devices, real audio/MIDI hardware and human listening acceptance.

## Production release 0.1.0-beta.27 — 15 December 2026

- Scope: backward-compatible MIDI clip/note model, strict validation, immutable editing primitives, 16-beat piano roll, oscillator-backed shared-engine note scheduling, MIDI-only playback and tempo/time-signature-aware loop windows.
- Scheduler correction: the initial playable-MIDI UI candidate exposed a voice scheduler method but did not call it from the transport pump. Commit `72e8d8b6a64900d49a4ddfe0519461ed0c2c1a36` integrated note scheduling and passed source CI run #128.
- PASS: run #127 on `ec2e014572614a0f8bbaf5c0428d3b8d22f4f377` — TypeScript, ESLint, unit tests, production build, artifact smoke, offline worker, release metadata and responsive browser acceptance.
- PASS: run #128 on `72e8d8b6a64900d49a4ddfe0519461ed0c2c1a36` — TypeScript, ESLint, unit tests, production build, artifact smoke, offline worker, release metadata and responsive browser acceptance.
- PASS: run #131 on `ede0bed78e031db2c11426f771ddc91b86091938` — 61 unit tests and 34 Playwright tests, including MIDI clip/note creation and local save/reload.
- PASS: run #133 on `32f682ad04e63e249bcec3c8510d45eb20d6370e` — TypeScript, ESLint, 61 unit tests, production build, artifact smoke, offline worker, release metadata and 34 Playwright tests, including MIDI-only transport, oscillator creation and Stop-to-idle.
- PASS: final main-branch CI run #135 on merge commit `8194f31687b20f456999a83fa496513453b94410` — TypeScript, ESLint, 61 unit tests, production build, artifact smoke, offline worker, release metadata, 34 Playwright tests and mirror/live-deployment verification all passed.
- PASS: exact merge commit fast-forward-synced to `Classic4440/CamStudio:main`; source and mirror main refs match.
- PASS: Cloudflare Workers Build `e3038ad5-c835-4893-9431-74bcb7b94a8f` from Classic4440/CamStudio:main; Worker `camstudio` version 96, version ID `e8955d9c-baf6-4f63-b448-2837ac2446fc`, deployment ID `dd4a05a8-e31a-4461-b31b-5745d6c6520e`, 100% traffic. Live index, JavaScript and CSS assets served beta.27.
- NOT RUN: MIDI hardware input, MIDI file import/export, selectable instruments, drum sequencer, sampler, physical devices and human listening acceptance. Not production.

## Production release 0.1.0-beta.26 — 15 December 2026

- Scope: persistent Library source-preview dock with shared AudioEngine pause/resume/stop/seek, route persistence and explicit playback replacement confirmation.
- PASS: canonical GitHub Actions run #120 on exact source commit `ddd4a186ca84c66902bb10f7bdcd183616b1efc4` — TypeScript, ESLint, unit tests, production build, artifact smoke, offline-worker verification, release metadata and responsive Playwright acceptance.
- PASS: exact source commit synchronized fast-forward-only to `Classic4440/CamStudio:main`; both main refs match.
- PASS: source-to-mirror workflow live Cloudflare bundle verification completed successfully.
- PASS: Worker `camstudio` version 95, ID `c4249e9a-41fd-4417-af66-088fce38a809`, deployment `91952264-6c9c-45d5-a770-2c40d1f6a835`, 100% traffic.
- NOT RUN: physical Android/iOS, actual Windows scaling/input, tablet rotation, external MIDI/audio hardware and human listening acceptance.

## Release candidate 0.1.0-beta.26 — 15 December 2026

- Scope: persistent asset-preview dock across routes, shared-engine pause/resume/stop/seek controls and explicit confirmation before replacing another active playback source.
- No second AudioContext/audio engine, media duplication, project schema change, CAMX change or automatic upload.
- PENDING: source CI, responsive browser acceptance, source-to-mirror synchronization, Cloudflare Workers Build and live bundle verification.
- NOT RUN: physical devices, real audio/MIDI hardware and human listening acceptance.

## Production release 0.1.0-beta.25 — 15 December 2026

- Scope: selectable timeline snap grid (1 Bar, 1/2 Bar, 1 Beat, 1/2 Beat, 1/4 Beat, Free), calculated from project BPM and time signature and applied to clip dragging and keyboard nudging.
- Runtime changes are limited to the timeline interaction layer and a pure snap-interval helper. No audio engine, recording, project schema, IndexedDB or CAMX changes.
- Regression tests cover tempo/meter conversion, 3/4 and 6/8 timing, invalid-input fallback, nearest-grid behavior and free movement. Playwright acceptance verifies the visible snap selector, all six options and Free-mode selection.
- PASS: canonical source CI run [#111](https://github.com/ClassicBrandCo/CamStudio/actions/runs/49567769282) — TypeScript, ESLint, unit tests, production build, release metadata and responsive Playwright acceptance.
- PASS: exact source commit `71065b09ef6c5ca9bfc03be1f51c3d43f82fd87a` synchronized to Classic4440/CamStudio:main; both main refs match.
- PASS: Cloudflare Workers Build `5c86860b-f707-41d1-af34-97e2cb922879`.
- PASS: Worker `camstudio` version 94 (`5a8897c2-54d0-4af3-ab6b-aa46696c7c47`), deployment `85806205-f06e-4caf-9c87-f742da4b4d5e`, 100% traffic.
- PASS: live HTML/JavaScript/CSS smoke; served JavaScript contains `0.1.0-beta.25`.
- NOT RUN: physical Android/iOS, actual Windows scaling/input, tablet rotation, external MIDI/audio hardware, screen-reader review and human audio acceptance.

# CAM Studio — build ledger

## Production release 0.1.0-beta.24 — 14 December 2026 (verified 15 December 2026)

- Scope: Apple HIG responsive workstation controls — sticky desktop transport, mobile transport and editable BPM in the safe-area-aware thumb zone, mobile and desktop Play/Save/Export action docks, 44×44px interaction targets, and independently scrollable Home/Mixer dashboard panels.
- Runtime code commit: `5ed3569335b191bd9032f81188f67dfea2ebdf2e`; final production mirror head after the release-evidence documentation commit: `28d012140a94ddc55682c17b5237b4f35ce23ee3`.
- PASS: canonical source CI run [#102](https://github.com/ClassicBrandCo/CamStudio/actions/runs/49543861342) on the exact final SHA — TypeScript, ESLint, unit tests, production build, artifact smoke, offline-worker check and release metadata.
- PASS: Playwright Chromium — 31/31 tests across ten workspace routes and 15 viewport profiles (320px phone through 5120px 5K, including short landscape and Windows scaling approximations).
- PASS: `npm audit --audit-level=low` — zero vulnerabilities.
- PASS: history reconciliation — source `main` fast-forwarded to the existing mirror `main`; all 20 mirror commits were preserved. Both repositories now point to `28d012140a94ddc55682c17b5237b4f35ce23ee3`.
- PASS: Cloudflare Worker `camstudio`, version 90 (`519535bb-0056-4041-af5d-3efd6038ee3f`), deployment `308453ea-88ab-44fe-a775-5447020ee65d`, 100% traffic.
- PASS: live production HTML, JavaScript and CSS returned HTTP 200; the JavaScript bundle contains `0.1.0-beta.24`.
- NOT RUN: physical Android/iOS, actual Windows display scaling/input, tablet rotation, full screen-reader review, real microphone/device switching, monitoring latency and human audio acceptance.

## Historical candidate 0.1.0-beta.20 — 13 December 2026 (superseded)

- Scope: touch-first Studio inspector, timeline touch targets, mobile-tab keyboard navigation, short-landscape shell fit, dynamic build label and Windows scaling/landscape acceptance.
- This candidate was not independently promoted to production. Its responsive interaction work was carried forward into subsequent workstation releases and is covered by the beta.24 acceptance suite.
- No separate beta.20 deployment or independent production verification is claimed.

## Production release 0.1.0-beta.19 — 13 December 2026

- Scope: remove unused direct `crypto-js@4.2.0`; no application source, audio engine, recording, vocal DSP, project persistence or CAMX behavior is intentionally changed.
- Source commit: `3852b5f91955c8fc2e58c18f6b9047a962218a0e`; GitHub Actions run `49089483512` passed.
- Package manifest and lockfile root both report `0.1.0-beta.19`; no `crypto-js` package remains in the lockfile.
- Playwright: 18/18 tests; ten workspace routes across eleven viewport profiles (320×640 to 5120×2880), accessibility smoke and synthetic microphone capture/commit.
- npm audit: zero vulnerabilities.
- Exact source commit synchronized to `Classic4440/CamStudio:main`.
- Cloudflare Workers Build `9078d1c4-1486-4c1b-a499-d7a34d8d0fe0` succeeded.
- Worker version 81, ID `bd93f35a-71a8-46da-b56c-b4c13f521cc8`, deployment `db03a051-fe13-4a6b-8703-57e4c134140a`, 100% traffic.
- Live smoke: beta.19 HTML, versioned JavaScript and CSS assets served.
- Physical-device, real audio-hardware, screen-reader and full manual accessibility acceptance remain NOT RUN.

## Production release 0.1.0-beta.18 — 13 December 2026

- Scope: establish shared theme-aware visual foundations across the workspace and extend responsive acceptance to 5120 × 2880; preserve the ten existing themes and audio/project runtime behavior.
- PR: [#17 — unified workstation visual system and 5K acceptance](https://github.com/ClassicBrandCo/CamStudio/pull/17), merged as runtime commit 6ea9a7690905d1dfa42f79e700cc49126e2e733c.
- Follow-on test/documentation commit: 42a3eda2c0586eb59a40924e490bc94afd09dbfb. This adds synthetic-microphone capture acceptance and is the current exact source/production mirror SHA.
- PASS: source CI run 49088256515 — TypeScript, ESLint, unit tests, Vite production build, artifact smoke, offline-worker and release metadata gates.
- PASS: Playwright 18/18, including all ten workspace routes at eleven viewport sizes (320–5120 CSS px), accessibility smoke checks, reduced-motion and phone-tab behavior, plus fake-microphone capture/commit.
- PASS: npm audit — zero vulnerabilities.
- PASS: exact current source commit synchronized to Classic4440/CamStudio:main.
- PASS: Cloudflare build 6337fa6b-74bf-40ab-9bbb-bf993f8808ca; Worker version 79 at 100% traffic; production live HTML/JavaScript/CSS smoke passed.
- NOT RUN: physical Android/iOS, real Windows browser scaling/input, tablet rotation, screen-reader/full keyboard traversal, contrast measurement, physical microphone/device switching, monitoring latency and human listening.
- No APK/OTA packaging was included. No audio engine, recording, DSP, project persistence, vocal preset or CAMX behavior was intentionally changed.

## Release candidate 0.1.0-beta.17 — 13 December 2026

- Scope: add automated accessible-name checks for visible buttons/links on all ten workspace routes and a keyboard Tab-entry smoke check for Studio.
- Release identity is bumped because the repository release gate requires every non-documentation source/test change to advance SemVer.
- No audio engine, recording, vocal preset, DSP, project persistence or CAMX format behavior is intentionally changed.
- PASS: source CI run 49086955874; Playwright 16/16; npm audit zero vulnerabilities; exact source/mirror commit match; Cloudflare build 5c33a6d7-9562-49c9-b207-8f5c904fcece; Worker version 75 at 100%; live HTTP/version/asset smoke passed. Manual device, audio and full accessibility acceptance remain NOT RUN.
- Manual screen-reader, full keyboard traversal, contrast, Android/iOS, Windows and real audio-device acceptance remain separate gates.


## Current repository review — 30 November 2026

This ledger supersedes earlier statements that the Supabase project was disconnected or that the CAM Studio schema did not exist. The live database was inspected read-only during this review. No database mutation was performed.

### Current implementation

| Area | Repository state | Verification state |
|---|---|---|
| React/Vite studio shell and ten themes | Implemented | Build must be rerun after this update |
| Local project metadata / IndexedDB source storage | Implemented | Browser quota and reload tests still required |
| Multitrack import, playback, clip editing, undo/redo | Implemented with documented limitations | Manual playback/edit regression NOT RUN |
| Microphone capture | Browser MediaRecorder dry source; optional processed headphone monitoring through the armed track’s native vocal chain; timeline overdub playback and reference-track monitor controls | Microphone/device-loss and overdub alignment tests NOT RUN |
| Vocal processing | Native six-band EQ, compressor, saturation, delay and synthetic reverb | Live monitor routing and subjective vocal tests NOT RUN |
| Factory/user presets | 71 authored native starting chains across Clean, Rap, Hip-Hop, Trap, Drill, Pop, R&B, Afro and Female Rap categories; custom save/update/import/export | Human listening validation NOT RUN |
| Mixer | Track gain/pan/mute/solo and master sample-peak meter | No buses/sends/automation/master inserts |
| WAV export | Offline stereo PCM 16/24-bit encoder | External DAW/player validation NOT RUN |
| CAMX | Local ZIP backup/restore with path/schema/checksum checks | Full browser round-trip NOT RUN |
| Supabase Auth | Optional email/password client and Settings UI added | Live sign-up/sign-in NOT RUN |
| Supabase cloud snapshots | Manual project metadata + private source upload/download added | Live RLS/storage/revision tests NOT RUN |
| GitHub CI | Typecheck, lint, Node tests and Vite build workflow | PASS on commit 894aca7 (Actions run 46359588971) |
| Cloudflare | Explicit `wrangler.jsonc` static-asset/SPA configuration | Deployment must be confirmed from Cloudflare run |

### Important correctness repairs in this update

- Project switching now waits for the current local save to complete before changing the active session.
- Undo and redo update the authoritative project reference before persistence.
- Track creation reads the latest project state instead of a potentially stale render snapshot.
- Supabase integration now targets the existing CAM Studio-specific schema and private `cam-studio-media` bucket; it does not create or mutate schema.
- Cloud sync is opt-in/manual and preserves local-first behavior.
- Cloud updates use the server revision as an optimistic concurrency guard. A mismatch stops the update rather than silently overwriting a newer cloud version.
- Cloud media uses the exact database-constrained path and SHA-256 verification.
- Cloud restore creates a new local project and remaps its media references.
- Build configuration now reads public Supabase values from GitHub Repository Variables, not from secrets.

### Database inspection

Inspected project health, tables/columns/constraints, migration history, RLS policies, table grants, relevant triggers/functions, Storage bucket settings and security advisors. The existing CAM Studio tables are:
- `cam_studio_projects`
- `cam_studio_project_revisions`
- `cam_studio_assets`
- `cam_studio_presets`

The private bucket is `cam-studio-media`. No SQL or Storage configuration was changed. See [SUPABASE_PLAN.md](SUPABASE_PLAN.md) for the verified contract and outstanding tests.

### CI / deployment contract

The permanent release architecture is a two-repository pipeline:

- ClassicBrandCo/CamStudio is the development/source repository. GitHub Actions runs TypeScript, ESLint, unit tests, production Vite build, offline-worker verification and release metadata validation on pull requests and pushes to main.
- Only after all required source checks pass does the source workflow transfer the exact tested commit to Classic4440/CamStudio:main.
- Transfer uses the ClassicBrandCo repository secret CLASSIC4440_SYNC_TOKEN, a Classic4440-owned GitHub token with write access to the destination repository. The workflow uses a fast-forward-only push; it must stop if destination history has diverged. It never force-pushes.
- Classic4440/CamStudio is the production mirror. Cloudflare Workers Builds must be connected to this repository, branch main, and Worker camstudio. The build/deploy process is owned by Cloudflare Workers Builds, not by GitHub Actions.
- The source repository must not contain a Cloudflare deploy job or Cloudflare API token. The destination GitHub Actions workflow also performs verification only; it must not run a second Wrangler deployment.
- Wrangler configuration is wrangler.jsonc, Worker name camstudio, assets directory ./dist, SPA fallback. Cloudflare Workers Builds should install locked dependencies, run npm run build, and deploy using the repository's Wrangler configuration.
- Public Supabase build values remain GitHub Repository Variables / Cloudflare build variables as appropriate; CI placeholders do not prove live cloud connectivity.

No production release is considered deployed until source CI passes, the exact commit appears on Classic4440/main, the corresponding Cloudflare Workers Build succeeds, and https://camstudio.uwon.workers.dev/ returns the expected application shell.

### Outstanding verification gates

The new code must not be described as production-verified until:
1. GitHub Actions typecheck, lint, tests and build all pass on the new commit.
2. Cloudflare completes a deployment using the explicit Wrangler configuration.
3. A real test account completes Auth sign-up/sign-in/sign-out.
4. Owner-only project CRUD and cross-account RLS denial are tested.
5. Private media upload, download, checksum verification and interrupted retry are tested.
6. A deliberate stale-revision write is rejected without changing either copy.
7. Microphone capture, device removal, browser reload, playback, WAV export and CAMX round-trip are tested on target browsers/devices.

## Explicitly incomplete product capabilities

These are not silently represented as complete: PCM microphone capture, MIDI authoring/editing, count-in, sample-accurate automation, comp crossfades, buses/sends/returns, master insert chain, pitch/formant correction, dynamic de-esser, gate/expander, noise restoration, lookahead limiter, true-peak/integrated-loudness metering, large streaming projects and fully featured mobile editing. They require separate engineering and validation phases.

No test result is changed from NOT RUN to PASS without a recorded execution result.

### Recording-room vocal preset browser — implementation update

- The Record page now exposes the same factory and locally saved user preset library used by Vocal Palette, with category filtering and search.
- Applying a preset replaces the armed track's insert chain using the existing undoable track-update path.
- Optional microphone monitoring now routes through that track's native chain. MediaRecorder still records the untouched microphone stream, preserving a dry source for later editing.
- This is processed headphone monitoring, not destructive wet capture. Monitoring latency, subjective preset quality and real-device feedback behavior remain to be tested.


### Global transport and session-edit reliability pass — 30 November 2026

- Global transport now records a human-readable playback context (session playback, edit-session playback or recording-room reference) and displays the current workspace, active clip names and project name. The Record-page reference control uses the same explicit playback context as the global transport.
- Playback controls expose session-specific accessible labels and prevent a second Play action while the engine is preparing audio.
- Opening a project now persists and reads back the incoming project before activating it; a failed write prevents the switch and leaves the current project active.
- New-session creation now awaits the project-open transaction before closing the dialog or navigating. Failures are surfaced to the user.
- Edit workspace now has an explicit return-to-Studio action and a direct save action. Timeline editing remains non-destructive and shares the same project model.
- Automated browser/audio-device regression and human listening checks remain NOT RUN until executed on a real browser/device.

- GitHub Actions verification for commit `5c860e5de7fea5d67fdf5c3794396409e617c729` passed: TypeScript, ESLint, unit tests and production Vite build (run `46368358727`). Cloudflare deployment for this commit was not independently observable from the connected deployment tools and is not marked verified.


### Workspace-owned playback architecture — 30 November 2026

- Replaced the footer's universal Play/Record triggers with a source-status footer and an emergency Stop action. Tempo, signature, loop and metronome remain session settings.
- Added an explicit playback intent contract: workspace owner, human-readable source label, optional track scope and optional clip scope.
- The shared AudioEngine now creates a filtered, immutable playback project for each request and rejects empty/unrelated scopes. Owner-scoped pause, stop and seek prevent one workspace's controls from silently controlling another workspace's playback.
- Studio and Edit have their own arrangement transport; Mixer has its own session transport; Record's reference transport now requests only the reference tracks; Vocals previews the selected clip through its track chain; FX auditions the selected clip through the selected preset chain.
- Library and Record take previews now use the same AudioEngine instead of independent native HTML audio controls. This makes preview playback visible to the shared source status and emergency Stop.
- Global Space/Enter no longer starts or stops arbitrary audio. R is scoped to Record; split/delete/home/end shortcuts are scoped to Studio/Edit.
- Added domain tests for clip/track playback isolation and rejection of empty scopes. Browser-level audio ownership, concurrent request cancellation, route changes, audio-device behavior and audible verification remain NOT RUN until executed.
- Export-result preview has not yet been implemented; no separate HTML audio preview was added to the export dialog.

- Verification update for commit `b3a578dc80d7eed2b3606c3bb721c51034fcfc7c`: GitHub Actions run [46371470761](https://github.com/Classic4440/CAMStudio/actions/runs/46371470761) passed TypeScript, ESLint, unit tests and production build. This proves static/domain checks and bundle compilation, not browser playback or audible source isolation. Cloudflare deployment for this commit is NOT VERIFIED.


### Shared ecosystem Auth domain correction — 30 November 2026

- Recorded the user's confirmed production origins: LANES `https://lanes.uwon.workers.dev`, NoteLab `https://notelab.uwon.workers.dev`, CAM Studio `https://camstudio.uwon.workers.dev`, and CAM OS `https://camos.uwon.workers.dev`.
- Corrected the identity topology: LANES, NoteLab and CAM Studio share the Supabase Auth project `adglpnjjavgohrriieme`; CAM OS is the central operating system but uses a separate identity boundary and must not be included in the shared Auth allow-list. Cam Leinad's artist backend is separate too.
- Added `docs/SHARED_ECOSYSTEM_AUTH.md` with recommended Site URL (`https://lanes.uwon.workers.dev` as fallback), three origin-scoped production redirect patterns, local-development caution, dashboard steps and data-isolation rules.
- The screenshot showed CAM OS as Site URL and the three shared apps as bare Redirect URLs. The repository cannot mutate the Supabase Auth URL Configuration through the available connected Supabase actions; dashboard changes remain pending user action. No Auth settings or database policies were changed.
- Shared login does not imply cross-app data access. RLS, private Storage and explicit integration APIs remain required. Live redirect and cross-app login tests are NOT RUN.


### Recording preset and monitor control correction — 7 December 2026

- Preset selection now applies the selected native chain to the armed track immediately, including before recording. Applying during recording updates the existing monitor graph without stopping the MediaRecorder stream or capture journal.
- Processed headphone monitoring can now be enabled or muted during an active take. The monitor gain is ramped through the active AudioContext; it no longer remains locked to the checkbox value captured at Record start.
- The dry MediaRecorder source remains the preserved original. Processing is audible through the optional headphone monitor and is applied to the take's track chain during playback; the compressed source file itself is not destructively processed.
- Added a regression test for live monitor enable/mute. PASS: CI run `47910440142` (TypeScript, ESLint, unit tests, production build, offline-worker verification); release gate `47910440386` passed; Android APK run `47910645156` published the beta.4 APK.
- Cloudflare deployment in CI run `47910645142` FAILED at Wrangler deploy with `No access to the specified service` for Worker `camstudio`. The production Worker health check was skipped; beta.4 is not verified live on the website.
- Real microphone/headphone listening and Android install/update-over-install acceptance remain NOT RUN. The next acceptance priority is a real recording with processed monitoring enabled, switching presets during capture, toggling monitoring off/on, then stopping and confirming the saved take remains dry while playback uses the selected chain.

## 0.1.0-beta.5 (8 December 2026)
- Presets wired through Record, Vocals, Effects and the Settings self-test via one catalog (`src/constants/allPresets.ts`). Checked by script against the strict preset schema bounds: 97 presets, 97 unique ids, 0 violations.
- Chromium (fake mic, numbers only, not by ear): all built-in chains alter a speech-like signal; processed live monitor differs from the dry input, toggles and rebuilds during capture.
- NOT RUN: listening on a real phone with headphones, Android update-over-install.


### Vocal pitch-correction integration — 10 December 2026

- Beta.8 adds a non-destructive Snap to Scale workflow in Vocal Studio for completed clips. It uses YIN pitch tracking, confidence/voicing cleanup, note snapping with hysteresis and retune smoothing, then pitch-synchronous overlap-add resynthesis.
- The pitch-analysis contour is shared across stereo channels; unvoiced regions retain the source signal. Processing uses a Web Worker where supported and falls back to the same pure DSP module on the main thread.
- Output is a new rendered WAV asset on a separate soloed track. Original source media is retained; session undo restores the previous track/clip state.
- Key detection is a suggestion only and requires a confidence threshold; ambiguous keys are not silently selected.
- **Not implemented in beta.8:** live microphone pitch correction. Existing capture monitoring still applies the native track chain. A real-time AudioWorklet tuner is a separate task and must meet bounded processing, latency, glitch and physical-device acceptance criteria before being called live.
- **PASS:** main CI run `48608827618` on merge commit `bac5961` (TypeScript, ESLint, unit tests, production build, offline-worker verification); release gate `48608827675`.
- **PASS:** Android APK run `48608827845` published `CAM-Studio-debug.apk` to the `android-latest` pre-release.
- **SKIPPED:** Cloudflare deploy job because `GITHUB_CLOUDFLARE_DEPLOY` is not enabled. Production website is not verified as beta.8.
- **NOT RUN:** real-phone listening, latency, A/B audition, and subjective formant/artifact acceptance.


### Desktop and large-screen workspace refinement — 12 December 2026 (beta.9)

- Expanded the desktop navigation rail to a labelled 224px workspace sidebar at XL widths; tablet and phone navigation retain the existing compact icon rail.
- Added direct desktop Import Audio and Export Mix actions to the top bar and added CAMX project import to the existing project action menu. All actions reuse the established app action handlers.
- Refined system typography, full-width root layout, surface treatment, translucent top bar and large-screen workspace gutters.
- Added Porcelain, Champagne, Sapphire and Forest themes while retaining all six existing theme IDs and the local theme persistence contract.
- Verification pending: CI, desktop browser visual acceptance, Cloudflare deployment and live build identity check. No audio-engine or source-media behavior changed.


### Desktop and large-screen workspace refinement — 12 December 2026 (beta.10)

- Expanded desktop navigation to a labelled 224px workspace sidebar at XL widths; tablet and phone navigation retain the compact icon rail.
- Added direct desktop Import Audio and Export Mix actions to the top bar and CAMX project import to the existing project action menu. All actions reuse established app action handlers.
- Refined system typography, full-width root layout, surface treatment, translucent top bar and large-screen workspace gutters.
- Added Porcelain, Champagne, Sapphire and Forest themes while retaining all six existing theme IDs and local theme persistence.
- APK workflow disabled temporarily as requested; Android packaging is not part of this release.
- Verification pending: CI, desktop browser visual acceptance, Cloudflare deployment and live build identity check. No audio-engine or source-media behavior changed.


### Beta.11 release metadata correction — 12 December 2026

- Corrected both root package version fields in package-lock.json to match package.json at 0.1.0-beta.11. The previous beta.10 update left the nested root package entry at beta.8, which the release-specification gate correctly rejected.
- The Android APK workflow has been removed temporarily while APK/OTA work is paused.
- Latest verification remains pending; prior failures are not represented as passing.


## Desktop UX and dual-repository pipeline — 12 December 2026 (beta.12)

### Implemented desktop interface changes
- Sidebar expands to a labelled 224px workspace rail at XL desktop widths; compact phone/tablet navigation is retained.
- Import Audio and Export Mix are surfaced as direct desktop top-bar actions; CAMX project import is also available in the project actions menu.
- Added system-font stack, full-width application root, calmer desktop spacing, translucent top bar and wider large-screen workspace gutters.
- Theme catalogue now contains ten identifiers: Ink, Midnight, Graphite, Paper, Goldline, Royal, Porcelain, Champagne, Sapphire and Forest. Existing six identifiers remain stable.

### Scope preserved
- No audio-engine/DSP, recording capture, source media persistence, project schema, CAMX format or existing import/export processing was intentionally changed by this desktop-shell pass.
- Android APK/OTA workflow remains paused; no APK artifact is part of beta.12.

### Repository ownership
- Development and CI: ClassicBrandCo/CamStudio.
- Production mirror: Classic4440/CamStudio.
- Source CI must pass TypeScript, ESLint, unit tests, Vite build, offline-worker and release-spec checks before transferring the exact tested commit.
- Transfer is fast-forward-only and uses CLASSIC4440_SYNC_TOKEN stored only in ClassicBrandCo repository secrets.
- Cloudflare Workers Builds watches Classic4440/CamStudio:main; GitHub Actions does not deploy to Cloudflare.
- Current verification state: pending until the new source workflow runs, mirror sync is observed, and Cloudflare build and live Worker check succeed.


## 2026-12-12 — beta.14 release-readiness hardening

- Candidate version: `0.1.0-beta.14`; package manifest and lockfile root metadata must match.
- Security refresh: removed unused jsPDF, SheetJS and Tailwind typography packages; upgraded React Router DOM, Zod, form resolver, Vite and React plugin; exact Wrangler pin `4.173.1`; patched `tar` and `postcss-selector-parser` overrides.
- Dependency-refresh workflow passed TypeScript, ESLint, unit tests, Vite build, artifact smoke checks and `npm audit`: **0 vulnerabilities** in every severity class.
- Added `scripts/smoke-build.mjs` and `npm run smoke:build`; Cloudflare build command runs the smoke check before deploy.
- Cloudflare Worker observability enabled: persistent invocation logs and traces, 10% sampling, query-string redaction; equivalent settings are in `wrangler.jsonc`.
- Wrangler production deploy command pinned to `npx --yes wrangler@4.173.1 deploy`.
- Source CI now performs post-mirror live HTTP checks for the expected app version and its JS/CSS assets, waiting up to ten minutes for Cloudflare.
- Historical Cloudflare build review: 103 records (59 successful, 8 failed, 36 skipped). Skipped records inspected did not enter initialization or execution; no explicit skip reason was exposed by the API.
- Final release gate remains: source main CI PASS → exact fast-forward mirror sync PASS → Cloudflare build/deployment PASS → live bundle smoke PASS.
- Real-device audio acceptance and Android APK/OTA remain outside this release-engineering verification.

See [beta.14 release readiness and deployment evidence](RELEASE_READINESS_BETA14.md).


### beta.14 production deployment — verified

- Initial beta.14 promotion commit in source `ClassicBrandCo/CamStudio:main` and production mirror `Classic4440/CamStudio:main`: `308dd3d1d2c3e1f733f37d5b304477a4c5e20e99`; exact fast-forward sync succeeded. Later documentation-only commits follow the same CI sync gate and do not alter the app bundle.
- GitHub Actions run `48989228694`: overall PASS; source build/test, release metadata, mirror sync and live deployment smoke all succeeded.
- Cloudflare build `45be0357-56f3-49c5-bb03-088da2e37b1b`: success.
- Initial beta.14 Worker version `3224e8fa-547b-4457-954a-382b43a1af2e`: 100% traffic immediately after first promotion.
- Live smoke: HTTP 200 root, JS and CSS; bundle version `0.1.0-beta.14` confirmed.
- npm audit: zero vulnerabilities; Cloudflare install audited 662 packages and reported zero.
- Persistent logs/traces, 10% sampling and query-string redaction confirmed after deployment.
- Remaining non-blocking warnings (deprecated upstream packages and Vite config-loader warning) are documented in `RELEASE_READINESS_BETA14.md`; device/audio acceptance and APK/OTA remain separate work.



## Beta.15 build-toolchain cleanup — 13 December 2026

- Beta.14 production release is confirmed live on Cloudflare Worker `camstudio`, with source and production mirror at the same commit and Worker version 64 receiving 100% traffic.
- Cloudflare observability is enabled: persistent invocation logs and traces, 10% head sampling, and query-string redaction.
- The beta.14 Cloudflare build reported zero npm vulnerabilities and passed the generated-artifact smoke test.
- Follow-up candidate beta.15 adds explicit `.ts` extensions to Vite config imports to remove the native-config-loader compatibility warning.
- Remaining deprecation notices for `crypto-js`, `three-mesh-bvh`, `recharts`, and ESLint are non-vulnerability maintenance items. They are not being blindly upgraded in this patch; each requires import/usage and compatibility review.
- Beta.15 verification and deployment are pending. No device/browser acceptance is inferred from CI.


## Beta.15 release verification — 13 December 2026

- Beta.15 runtime release commit: `958e07f47a91493ee89e7f6b2bce81ba46b4c44d`.
- That runtime release commit was transferred to `Classic4440/CamStudio:main`. A subsequent documentation-only closeout was also synced through the same pipeline; consult the latest `main` refs for the current shared head rather than pinning a moving branch to an older SHA.
- GitHub Actions run `49073585905` passed release metadata validation, TypeScript, ESLint, unit tests, production build, artifact smoke test and offline-worker verification. The mirror transfer and live deployment smoke step also passed.
- Documentation closeout run `49073815475` also passed all source checks, fast-forward mirror synchronization and live deployment smoke.
- Cloudflare Workers Build `9aca86c7-21c4-4ca4-8a28-6e44b07c0162` succeeded using Node 22.24.0, npm 10.9.2, `npm run build && node scripts/smoke-build.mjs`, and pinned `wrangler@4.173.1`.
- npm audit reported zero vulnerabilities. The Vite 8 native config-loader warning from beta.14 is absent after adding explicit `.ts` extensions in `vite.config.ts`.
- Cloudflare deployed runtime Worker version 65 (`9e2dea1a-304e-466e-940f-b70e91d0a7bc`) with 100% traffic. The subsequent documentation closeout build `b7f3979c-d8fe-4268-81c9-e14090abd3a0` also succeeded and deployed Worker version 66 (`343ac638-7ecb-4592-88cf-c519ce580dda`) with 100% traffic.
- Persistent invocation logs and traces remain enabled at 10% sampling, with query-string redaction.
- Upstream deprecation notices for `crypto-js`, `three-mesh-bvh`, `recharts`, ESLint and `node-domexception` remain non-blocking maintenance work. They are not counted as npm security vulnerabilities; major replacements require separate usage and regression review.
- Physical Android/iOS, Windows desktop browser, accessibility and human audio acceptance remain NOT RUN. APK/OTA remain paused.


## Beta.16 release verification — responsive browser acceptance — 13 December 2026

- Add Playwright 1.66.0 with a Chromium-only end-to-end suite.
- Cover all ten workspace routes at ten viewport profiles from 320px phone width through 3440px ultrawide.
- Check document/workspace horizontal overflow, expected 64/76/224px sidebar breakpoints, phone-only Record/Settings controls, and that route loading does not request microphone capture.
- Check reduced-motion behavior and mobile section-tab interactions.
- Make the responsive job a required dependency of the production mirror sync job. A failing viewport test therefore blocks production promotion.
- This suite is browser automation, not proof of physical device, audio hardware, Windows native, accessibility or human listening acceptance.
- Runtime release commit 2fb05a56c70aafe8d0b8f1a41e02a3c8b7c8fae3 passed source CI, responsive browser acceptance, exact production mirror synchronization and live Cloudflare smoke.
- Cloudflare Workers Build d38195fc-0db5-4135-a910-a7d5a3f4c52b succeeded; Worker version 70 (5f20022e-a5fd-4c56-afb8-00623747e5b6) receives 100% traffic.
- Playwright result: 14 passed; all ten routes across ten viewport profiles. npm audit: zero vulnerabilities.
- Manual Android/iOS, actual Windows, screen-reader, keyboard-only, hardware audio and human listening acceptance remain outstanding.
