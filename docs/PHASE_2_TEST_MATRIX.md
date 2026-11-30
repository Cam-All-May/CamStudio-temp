# CAM Studio — Phase 2 acceptance test matrix

Baseline: 30 November 2026. GitHub Actions run [46359588971](https://github.com/Classic4440/CAMStudio/actions/runs/46359588971) passed typecheck, ESLint, unit tests and Vite build on commit `894aca7`. All browser, Auth, cloud security, media transfer and Cloudflare deployment tests remain NOT RUN.

For every test, record UTC time, commit SHA, browser/version, OS, exact steps, observed result and sanitized evidence. Never record credentials, tokens or private audio.

## Automated checks

| ID | Check | Command | Current result |
|---|---|---|---|
| CI-01 | TypeScript | `npx tsc -p cam.typecheck.json` | PASS — Actions run 46359588971, commit 894aca7 |
| CI-02 | ESLint | `npx eslint src tests --config eslint.config.mjs` | PASS — Actions run 46359588971, commit 894aca7 |
| CI-03 | Unit tests | `node --test scripts/run-tests.mjs` | PASS — Actions run 46359588971, commit 894aca7 |
| CI-04 | Production build | `npx vite build` | PASS — Actions run 46359588971, commit 894aca7 |
| CI-05 | Wrangler config validation/deploy | `npx wrangler deploy --dry-run --config wrangler.jsonc` then Cloudflare deploy | NOT RUN |

## Local project safety

| ID | Procedure | Expected result | Status |
|---|---|---|---|
| LOC-01 | Edit project then immediately switch to another | Previous project save completes before switch | NOT RUN |
| LOC-02 | Undo/redo then reload | Restored state persists exactly | NOT RUN |
| LOC-03 | Add tracks rapidly | No lost track updates or duplicate names | NOT RUN |
| LOC-04 | IndexedDB quota/write failure | No false Saved status; error and backup path shown | NOT RUN |
| LOC-05 | Offline edit/save/reload | Local project and media remain available | NOT RUN |
| LOC-06 | Edit clip and compare source SHA-256 | Original media unchanged | NOT RUN |

## Audio / recording / export

| ID | Procedure | Expected result | Status |
|---|---|---|---|
| AUD-01 | Import mono/stereo fixtures and play/seek/loop | Correct duration, routing and transport state | NOT RUN |
| AUD-02 | Record actual microphone take and stop | Browser codec disclosed; take persisted and replayable | NOT RUN |
| AUD-03 | Deny microphone, unplug device, hide tab | Clear failure/recovery; tracks/nodes stopped | NOT RUN |
| AUD-04 | Exercise EQ, compressor, saturation, delay and reverb | Finite output; bypass and realtime/offline behavior match | NOT RUN |
| AUD-05 | Export 16/24-bit WAV at 44.1/48 kHz | Correct RIFF metadata and independently playable audio | NOT RUN |
| AUD-06 | Full CAMX export/import round-trip | Separate project, correct clip references, matching SHA-256 | NOT RUN |
| AUD-07 | Corrupt/oversized/path traversal CAMX | Rejected safely; active project unchanged | NOT RUN |
| AUD-08 | Play imported lead/beat while recording a new take | Playback continues during capture; take starts at actual timeline position; source tracks remain unchanged | NOT RUN |
| AUD-09 | Record backing vocals against selected reference tracks | Reference waveforms visible; mute/solo selects guide material; new take lands on its own track | NOT RUN |
| PRE-01 | Apply genre vocal and quick EQ presets | Correct track chain changes; source audio remains unchanged; EQ bands update visibly | NOT RUN |
| PRE-02 | Save current chain, update user preset, reload and export/import | User preset persists in browser and validates after round-trip | NOT RUN |
| PRE-03 | Search/filter presets in the Record page and apply one to the armed track | Selected chain updates; source audio is untouched; user presets are visible | NOT RUN |
| AUD-10 | Enable processed monitoring and record through an armed preset chain | Headphones hear the armed track chain; saved MediaRecorder take remains dry; no feedback at safe headphone level | NOT RUN |

## Supabase Auth and cloud

| ID | Procedure | Expected result | Status |
|---|---|---|---|
| SB-01 | Build with actual public VITE variables | Settings recognizes cloud configuration | NOT RUN |
| SB-02 | Sign up with email/password | Confirmation/session behavior matches project Auth settings | NOT RUN |
| SB-03 | Sign in, reload, token refresh, sign out | Session restored/cleared correctly; local projects retained | NOT RUN |
| SB-04 | Save new cloud project | Row created at revision 1; local project unchanged | NOT RUN |
| SB-05 | Upload source media | Pending row, private object, hash/size verification, complete status | NOT RUN |
| SB-06 | Save changed project | Revision increments once and history remains readable | NOT RUN |
| SB-07 | Simulate stale revision | Update rejected; no silent overwrite | NOT RUN |
| SB-08 | Restore cloud project | New local project and new local asset IDs; media verified | NOT RUN |
| SB-09 | Test with second account and anon | Cannot read/write another user's rows or private objects | NOT RUN |
| SB-10 | Interrupt upload and retry | No overwritten original; local source remains intact | NOT RUN |

## Deployment and UI

| ID | Procedure | Expected result | Status |
|---|---|---|---|
| DEP-01 | Push to main and inspect GitHub Actions | Typecheck, lint, tests and build pass | NOT RUN |
| DEP-02 | Inspect Cloudflare direct build/deploy | Wrangler accepts explicit config; production asset deployment succeeds | NOT RUN |
| UI-01 | Test all six themes, refresh and navigation | Theme persistence and no broken route | NOT RUN |
| UI-02 | Keyboard/focus/screen-reader checks | Controls named, focus visible, shortcuts avoid text inputs | NOT RUN |
| UI-03 | Desktop, tablet and mobile layout | No clipped essential controls; mobile limits disclosed | NOT RUN |
| UI-04 | Target Windows laptop performance | Stable playback and memory under documented limits | NOT RUN |

## Release rule

A source change, workflow file or successful compile is not equivalent to a passed functional test. Do not mark any item PASS without the corresponding execution evidence. Local-first mode must remain usable when Supabase variables, network or Auth are unavailable.


## Transport and session editing regression — 30 November 2026

| ID | Acceptance test | Automated status | Manual status |
|---|---|---|---|
| UX-TR-01 | Transport identifies workspace, playback context, project and active clip names | PASS — GitHub Actions run 46368358727 | NOT RUN |
| UX-TR-02 | Record reference playback and global transport share one engine/context | PASS — GitHub Actions run 46368358727 | NOT RUN |
| UX-TR-03 | Play is disabled while audio buffers are preparing | PASS — GitHub Actions run 46368358727 | NOT RUN |
| UX-ED-01 | New session is persisted before dialog close/navigation | PASS — GitHub Actions run 46368358727 | NOT RUN |
| UX-ED-02 | Failed project persistence prevents project switch | PASS — GitHub Actions run 46368358727 | NOT RUN |
| UX-ED-03 | Edit workspace exposes save and return-to-Studio actions | PASS — GitHub Actions run 46368358727 | NOT RUN |

Cloudflare deployment confirmation for this commit: NOT VERIFIED. Browser playback, recording-device and screen-reader tests: NOT RUN.


## Workspace playback ownership regression — 30 November 2026

| ID | Procedure | Expected result | Automated status | Manual status |
|---|---|---|---|---|
| UX-TR-04 | Request a single-track/single-clip preview while the project contains unrelated tracks | Only the requested track and clip enter the playback graph; source project is not mutated | PASS — scope filtering and clip-start normalization unit tests; Actions run 46371470761 | NOT RUN |
| UX-TR-05 | Press Studio, Edit and Mixer Play controls | Each starts its declared arrangement source and owns its pause/stop actions | Source compiled and linted; functional browser test NOT RUN | NOT RUN |
| UX-TR-06 | Play reference in Record with muted/solo reference tracks | Only declared reference tracks are scheduled; Record controls cannot stop another owner | Source compiled and linted; functional browser test NOT RUN | NOT RUN |
| UX-TR-07 | Preview selected take in Vocals and selected preset in FX | Only selected clip/track is heard through the intended chain | Source compiled and linted; functional browser test NOT RUN | NOT RUN |
| UX-TR-08 | Preview a Library source or recorded take | Preview uses the shared engine; footer reports its source and emergency Stop stops it | Source compiled and linted; functional browser test NOT RUN | NOT RUN |
| UX-TR-09 | Trigger Space/Enter/R/S/Delete from unrelated workspaces | No arbitrary project playback, stop, recording or editing occurs | Source compiled and linted; functional browser test NOT RUN | NOT RUN |
| UX-TR-10 | Rapidly start playback in two workspaces | Previous request is cancelled, graph nodes are disposed, only the latest owner is audible | Browser test not implemented | NOT RUN |
| UX-TR-11 | Switch route during playback and then use another workspace's Stop | The new workspace cannot stop or pause the previous owner's playback | Browser test not implemented | NOT RUN |
