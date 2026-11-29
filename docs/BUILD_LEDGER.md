# CAM Studio — build ledger

## Phase 2 continuation: baseline audit, 29 November 2026

The existing application and original media are preserved. See [PHASE_2_AUDIT.md](PHASE_2_AUDIT.md) for the current operation-by-operation ledger, exact inspected modules, backend inventory, static defects, permission/configuration blockers and additive SQL approval proposal.

Current workspace metadata identifies Supabase project `adglpnjjavgohrriieme` as ACTIVE_HEALTHY. This supersedes the historical workspace-disconnected statement below, but does **not** establish application credentials, authenticated access, cloud sync or tested RLS/Storage. No client variables are listed in the supplied inventory; no Supabase client/auth code exists. Package source inspection was refused by the file tool. Preview network diagnostics returned no requests. No executable test environment, Auth-settings inspector, authorized test account, Actions runner or deployment tool is available.

| ID | Feature | Status | Files changed | Test performed | Result | Evidence | Blocker/next action |
|---|---|---|---|---|---|---|---|
| P2-00 | Existing-workspace baseline | IMPLEMENTED — NOT VERIFIED | docs/PHASE_2_AUDIT.md; this ledger | Workspace source and authorized metadata audit only | NOT RUN | Exact source/inventory findings documented; no application mutation | Functional tests still require execution |
| P2-01 | Local project switch preservation | FAIL | None yet; defect recorded | Static review of Home/open/save/debounce interaction | NOT RUN | Home opens another project without awaiting the current save | Repair and run rapid-edit/switch/reload regression before cloud sync |
| P2-02 | Additive CAM cloud schema/private bucket | BLOCKED | Proposal only | No SQL executed | BLOCKED | Reuses existing CAM projects/profiles; adds CAM-only revisions/assets/user presets/private media | User SQL review and application feedback required |
| P2-03 | Client/Auth/cloud queue/verified media | NOT STARTED | None yet | No authenticated request | NOT RUN | Cloud source search finds no implementation | Public client variables, approved schema, real auth/media/security tests |
| P2-04 | Vocal preset quality evidence | IMPLEMENTED — NOT VERIFIED | None yet | Source review of 52 immutable chains and existing tests | NOT RUN | Numerical and three-condition vocal listening results absent | Expand reproducible documentation/fixtures, then run tests; never label untested presets well-tested |
| P2-05 | CI/Cloudflare delivery | BLOCKED | No workflow changes yet | Existing CI/Vite source review | NOT RUN | npx vite build; default dist; no deployment target or execution access | Confirm Pages project/deploy branch; secret existence owner-reported only |

No historical failure or NOT RUN result has been erased. The following initial-release sections are retained as dated history; their disconnected-backend statements describe the earlier release, not the current workspace connection.

## Historical initial local release

Date: 29 November 2026. Build: 0.1. Project format: v1. This is an implemented local-first initial release, **not full master-spec completion or a production-readiness certification**.

## Evidence boundary

The editor can author workspace files but has no shell, microphone, speaker, browser automation, database connection or CI execution tool. Network diagnostics returned no preview requests; that is not a build test. No runtime tests were executed in this session. Every result below is **NOT RUN**, not PASS. The in-app Settings self-test runner records actual results only after the user runs it. Numerical PASS does not imply audible playback, microphone correctness or a tested portable archive.

## Capability report / phase 0

- Provided platform stack: React 18, Vite, TypeScript, Tailwind 3; browser application only.
- Code export and OnSpace publishing are platform toolbar capabilities; no export/download/deployment was executed or verified by the editor.
- IndexedDB and Web Audio implementations are local browser capabilities with runtime failures surfaced; support is not guaranteed inside every embedded preview.
- MediaRecorder codec selection checks isTypeSupported at recording time. getUserMedia requires a secure context, browser permission and an iframe permission policy that allows capture.
- Supabase is NOT CONNECTED; no authenticated project, schema, bucket, policies, SQL, auth, uploads or remote sync were created or tested.
- Native ASIO/drivers, explicit hardware buffers, guaranteed latency, native plugins and a traditional server runtime are not available.
- Current workspace read-only package/configuration constraints were preserved. Package/source check execution and existing scaffold inspection were unavailable. Required packages are referenced normally for platform dependency handling.

## Phase ledger

| Phase / acceptance criterion | Modules | Implementation state | Test / result | Known limitation / user action |
|---|---|---|---|---|
| 0 Capability check and architecture | this ledger; ARCHITECTURE.md | PARTIAL | Platform facts reviewed; browser/hosting checks NOT RUN | Run on target Windows Chromium; export code and validate hosting |
| 1 Functional shell, workspaces, themes, executable commands | App.tsx, layout/*, useTheme, CommandPalette, Modal, Home, Settings | PARTIAL | Theme persistence, keyboard/focus, mobile layout: NOT RUN | Six themes and persistent transport implemented; no resizable panels or complete top-menu inventory |
| 2 Local save, reopen, original sources | types/project.ts, storage.ts, validations.ts, useSession, media.ts | PARTIAL | IndexedDB save/read-back routine implemented; actual reload test NOT RUN | Autosave metadata and verified blob commit; external backup required; no migration beyond v1 |
| 3 Real multitrack clip editing | Timeline, ClipRegion, Waveform, Inspector | PARTIAL | Move/trim/split/duplicate/lock/delete/undo/seek/fades NOT RUN | Linear fades only; no crossfade handles, transient grid, grouped editing, clipboard or automation; peak cache is single-resolution, not a pyramid |
| 4 Dry capture and recoverable takes | recorder.ts, captureJournal.ts, Record, CompDialog | PARTIAL | Permission, stop/commit/reopen, unplug/recovery NOT RUN | Browser-compressed capture; independent take tracks; journal snapshots rewrite current compressed chunk list; no PCM worklet recording, timeline accompaniment, punch, count-in or sample-accurate recording alignment |
| 5 Real vocal processing | audio/graph.ts, effects.ts, Equalizer, EQGraph, Compressor, ChainRack | PARTIAL | Synthetic fixtures runnable in Settings; results NOT RUN | Six-band native EQ, native compressor, tanh saturation, filtered delay and original synthetic IR reverb; gate, dynamic de-esser, limiter, pitch/formant, restoration and modulation unavailable |
| 6 Distinct factory presets and editable copies | presets.ts, Effects, ChainRack, validations.ts | PARTIAL | 52 IDs/chain bounds/immutability and numerical differentiation tests authored; NOT RUN | Native adaptations, not exact 60 requested chains. Three varied vocal-condition subjective tests NOT RUN. User presets use localStorage plus JSON export, not cloud |
| 7 Mixer and output | ChannelStrip, Mixer, engine.ts, render.ts, wav.ts | PARTIAL | Actual fader/pan/mute/solo/meter and offline output tests NOT RUN | Track-to-master only. No buses, sends, returns, master inserts, reference matching, LUFS, true peak or automation |
| 8 Local library and CAMX | Library, Bridge, packages.ts, useAppActions | PARTIAL | SHA-256, safe archive/manifest/ref validation, CAMX round-trip NOT RUN | Audio-only interchange; stored unencrypted ZIP entries only; 150 MB expansion/300 entries; no MIDI parsing, arbitrary folders, transfer resume/cancel or scripts |
| 9 Supabase | .env.example; SUPABASE_PLAN.md | BLOCKED | NOT RUN | Requires explicit user authorization and connection; no integration code or backend mutations attempted |
| 10 File exchange hardening | packages.ts; tests/domain.test.ts | PARTIAL | Malicious archive, interrupted transfer, cross-browser round-trip NOT RUN | Client ZIP materialization has a bounded memory/size limit; download receipt on disk cannot be verified |
| 11 Deterministic assistance | wav.ts measure; selfTests; in-app guides | PARTIAL | Peak/RMS measurements in actual offline renders: NOT RUN | No AI, audio upload, auto-mastering, noise-floor estimator or silence-region detector |
| 12 Hardening and release | tests/*; selfTests; cam.typecheck.json; .github/workflows/ci.yml; docs | PARTIAL | Typecheck, lint, unit tests, production build, accessibility, stress/regression: NOT RUN | CI file created only; no run URL, deployment result or target performance measurements available |

## Acceptance tests supplied

1. `npx tsc -p cam.typecheck.json` — NOT RUN.
2. `npx eslint src tests --config eslint.config.mjs` — NOT RUN.
3. `node --test scripts/run-tests.mjs` (Node 22, built-in test runner using Vite's TypeScript loader) — NOT RUN.
4. `npx vite build` — NOT RUN.
5. Settings → Run local self-tests: preset schemas/IDs/unique chain data; version rejection; IndexedDB exact metadata read-back; real 16-/24-bit WAV headers; bypass identity; silence/stereo sine/impulse through each supported processor; finite stereo output; actual numerical factory-chain differences — NOT RUN.
6. Manual audio checklist below — NOT RUN.

## Required first manual session

- Import a short WAV. Confirm waveform matches source, listen on speakers/headphones, seek/pause/stop and ensure no stuck/duplicate playback.
- Import another source on another track; overlap, pan, mute/solo and change fader. Hear the changes, not merely see meters.
- Move/split/trim/slip by source offset; undo/redo; add numeric fades. Original checksum must remain unchanged.
- Reload and reopen; sources and edits must survive.
- Record a dry take; stop and wait for source commit. Audition the native compressed original; record a second take, inspect independent tracks and muted older take.
- Test permission denial, missing/busy/unplugged input, tab hiding and interrupted recording journals. A failed file must not be called recorded.
- Apply preset; audition EQ/compression/delay/reverb/saturation and bypass. Confirm curve uses native response and reduction follows the compressor.
- Render WAV, inspect header, peak and duration, download and open in an external audio player. 24-bit must really be 24-bit PCM.
- Export CAMX to disk; import it as a new project; compare settings, metadata, source checksums and playback. Verify rejection of unsafe/corrupt/oversized packages.
- Test all six themes, keyboard focus, typing safety and mobile review layout.
- Keep an external backup; do not clear site data.

## Explicit limitations and risk notes

- **Unverified build/audio runtime:** no available execution tool; source review is not a test.
- Memory budget: 220 MB cached decoded samples; 180 MB per decoded source; files up to 40 MB / ten minutes. Imported blobs and current recordings/package preparation can consume additional memory. No claim of an 8 GB performance benchmark.
- Web Audio scheduling uses AudioContext time with an 80 ms lookahead pump, not the UI clock. Background playback is paused intentionally. Loop, seek and repeated graph rebuilds require real regression tests.
- Parametric edits rebuild/reschedule the chain; live fader/pan gain changes use ramps. No claim of click-free all-parameter modulation or perfect offline parity at edited boundaries.
- Capture is dry but compressed. Decoded sample rate is the AudioContext rate, not proof of original device/file rate. Per-take driver/channel/latency provenance is incomplete. Continuous compressed journal snapshots are not an append-only PCM recorder.
- Recording stops when the tab becomes hidden; hard browser termination can lose the final uncommitted chunk. Some interrupted compressed streams may not decode. Recovery retains failed journals.
- Render is stereo; mono export, selected-clip consolidation, simultaneous stem batches, dither, limiter and true-peak/loudness compliance are unavailable. PCM encoding clamps over-range samples, so the report warns before download.
- Project deletion removes manifests only; original source blobs are conservatively retained. User-controlled permanent media deletion and orphan cleanup are not exposed.
- CAMX supports this v1 manifest and stored ZIP entries, not arbitrary external DAWs or compressed/encrypted archives. Unknown top-level/chain fields and future versions are rejected. No general migration or unknown-field preservation guarantee.
- Transfer states reflect real operations, never fabricated percentages; cancellation/resumption is unavailable after synchronous ZIP work or offline rendering starts. Navigation during operations should be avoided.
- Complete undo for drag parameters is supported by commit-on-release in timeline/faders/effects; UI history is limited to 100 structural patches. History is not durable across reload.
- No studio-grade repair, artist imitation, fake AI, fake demo user recordings or cloud success state exists.

## Build compatibility correction

- Reported failure: OnSpace's dependency compatibility installer could not parse Vitest npm peer metadata (`cannot unmarshal string into ... npmVersionPeerInfo`). This is an installer failure, not an audio test result.
- Changed files: removed `vitest.config.ts`; converted `tests/domain.test.ts` to `node:test` and `node:assert/strict`; added `scripts/run-tests.mjs` using the existing Vite loader; updated CI, README and architecture/test instructions.
- Implementation: Vitest imports and the CI Vitest install command are removed. Existing preset/schema/filename/gain and 16-/24-bit WAV assertions are retained. Protected package/lockfiles and application/audio data are unchanged.
- Test: installer retry, production build and Node test execution — **NOT RUN**; no execution tool is available. User action: allow the preview to rebuild and run the documented checks in an exported workspace. No PASS result is claimed.

## Release decision

Code is provided for a useful local first slice with substantial vocal, editing and exchange workflows. **Release acceptance remains pending.** Do not label all specification phases done until the missing tests and deferred modules have real evidence. Run local checks, then the microphone/speaker/backup round-trip checklist on the target laptop.
