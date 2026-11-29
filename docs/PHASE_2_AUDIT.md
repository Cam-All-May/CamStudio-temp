# CAM Studio — Phase 2 baseline audit and approval gate

Date: 29 November 2026. This continues the existing workspace; no application source, local project, recording, preset, backend resource or workflow was changed during this audit. This document is an audit, not a release certification.

## Evidence and execution boundary

- Actual workspace source was read for the application entry point, routes, session provider, local storage, project/asset contracts, engine, recording, capture journal, media import, render, WAV encoder, timeline, clip region, inspector, comp workflow, effects, presets, mixer, home, settings, bridge, actions, diagnostics and numerical test runner.
- Vite configuration, TypeScript checking configuration, existing Node test source/runner, CI source and public-variable example were inspected. The file tool refused access to `package.json`; dependency versions, package scripts and the installed/frozen lockfile cannot be independently confirmed here. No attempt was made to bypass that restriction.
- The provided platform stack is React 18.3.1, Vite 5.4.1, TypeScript 5.5.3 and Tailwind 3.4.11. These are platform facts, not a verified installed-package inventory.
- Live Preview network diagnostics returned `No network requests found`. This is neither a successful authenticated request nor a build/browser test.
- Available tools can read/write workspace files, fetch documentation and submit approved SQL. They do not provide a shell, microphone/speakers, browser automation, authenticated test accounts, arbitrary database queries, Auth-settings inspection, GitHub workflow execution or Cloudflare deployment execution.
- No actual typecheck, lint, unit, browser, numerical audio, storage, auth, security, CI or deployment test was run. NOT RUN is not PASS.
- Secret values were not read, copied or printed. No unrelated repository/application was inspected.

## Existing architecture

- `src/main.tsx`: BrowserRouter, ErrorBoundary and SessionProvider wrap the app.
- `src/App.tsx`: lazy-loaded Home, Studio/Edit, Record, Vocals, Mixer, FX, Library, Bridge and Settings routes; persistent sidebar/topbar/transport; catch-all NotFound.
- `src/hooks/useSession.tsx`: context + local React state, semantic patch history, queued saves, import/capture orchestration. No cloud state/client exists.
- `src/types/project.ts`, `src/lib/validations.ts`: version-1 `cam-studio` manifest, non-destructive source references, six-band chains, ordered processors, tempo/signature, loop, markers and notes. No future-version migration exists.
- `src/lib/storage.ts`: IndexedDB `cam-studio` stores projects, recovery manifests, asset blobs and transfer history. Source blobs are not stored in localStorage. Presets and preferences currently use localStorage.
- `src/lib/audio/engine.ts`: one gesture-enabled AudioContext, shared-clock scheduling, bounded decoded-buffer cache, per-track graph, mute/solo/pan and real master analyser. Scheduling timers are lookahead pumps, not the audio clock.
- `src/lib/audio/recorder.ts`, `captureJournal.ts`: getUserMedia after Record, native MediaRecorder runtime codec selection, dry compressed chunks, independent durable recovery database, optional latency-bearing browser monitor. Not PCM capture.
- `src/lib/audio/graph.ts`: native six-band biquad EQ, DynamicsCompressor, 2x-oversampled tanh saturation, filtered feedback delay and original deterministic-noise convolution IR. No gate, dynamic de-esser, limiter, duration-preserving pitch correction or formant processor.
- `src/lib/audio/render.ts`, `wav.ts`: OfflineAudioContext stereo mix/track/range render, actual 16/24-bit PCM encoder, sample-peak/RMS report. No LUFS/true-peak, mono/dither/limiter or batch stem delivery.
- `src/lib/packages.ts`: bounded, stored-entry ZIP CAMX v1; pre-extraction path/entry/size checks; source SHA-256; new-project import and clip/source bounds checks. Structure-only packages and running-operation cancellation are not implemented.
- `src/constants/presets.ts`: 52 immutable factory records; authored EQ/dynamics/tone/time values; stable IDs; explicit NOT RUN subjective-vocal disclaimer. Numerical tests exist but have not run. These are not the entire original 60-chain specification.
- `tests/domain.test.ts` + `scripts/run-tests.mjs`: Node's built-in runner via Vite's TypeScript/alias loader; no Vitest dependency. Existing in-browser numerical runner is under Settings.

## Baseline feature ledger

Statuses describe source implementation only. The result column describes executed acceptance tests, not code review.

### Local application and persistence

| ID | Feature | Status | Files inspected | Test performed | Result | Evidence | Blocker/next action |
|---|---|---|---|---|---|---|---|
| L01 | Create/open/rename/duplicate/archive/restore/pin | IMPLEMENTED — NOT VERIFIED | Home, defaults, useAppActions, useSession | Source audit only | NOT RUN | Actions mutate/save real manifest data | Exercise reload and independent-copy behaviour |
| L02 | Project deletion retaining media | IMPLEMENTED — NOT VERIFIED | Home, storage | Source audit only | NOT RUN | Archived manifest can be purged; blobs retained | Verify confirmation and recovery expectations |
| L03 | Save and read-back | IMPLEMENTED — NOT VERIFIED | storage, useSession | Source audit only | NOT RUN | Writes and compares saved updatedAt | Full content/reference comparison and failed-write test needed |
| L04 | Safe project switching | FAIL | Home, useSession | Static defect identification, no runtime retest | NOT RUN | Home calls synchronous open without awaiting the current debounce/queued save | Flush current project before switching; update latest ref synchronously; preserve both states if saving fails |
| L05 | Recovery and version migration | IN PROGRESS | storage, validations, captureJournal, Settings | Source audit only | NOT RUN | Separate recovery manifests/chunks; only v1 accepted | Validate recovered manifests and explicitly reject unsupported versions before activation |
| L06 | Original source preservation | IMPLEMENTED — NOT VERIFIED | media, useSession, packages, render | Source audit only | NOT RUN | Edits reference immutable source IDs; wet render creates new asset | Compare checksums after edit/render/reload |
| L07 | Offline local editing | IMPLEMENTED — NOT VERIFIED | useSession, storage | Source audit only | NOT RUN | Current local operations have no backend dependency | Offline/reload browser test |

### Audio engine and recording

| ID | Feature | Status | Files inspected | Test performed | Result | Evidence | Blocker/next action |
|---|---|---|---|---|---|---|---|
| A01 | Import/decode/waveform | IMPLEMENTED — NOT VERIFIED | media, engine, Waveform callers | Source audit only | NOT RUN | Real decode and min/max peaks; 40 MB source limit | Signature checks, async peak generation, corrupt-file test |
| A02 | Transport/seek/loop/metronome/output meter | IMPLEMENTED — NOT VERIFIED | engine, Timeline | Source audit only | NOT RUN | AudioContext scheduling and actual analyser | Hear playback; boundary/interruption/tempo tests |
| A03 | Record/input selection/arm/monitor/takes | IMPLEMENTED — NOT VERIFIED | recorder, Record, useSession | Source audit only | NOT RUN | Real getUserMedia and native codec chunks | Physical microphone and denial/unplug/refresh tests unavailable here |
| A04 | Recording finalization/recovery | IN PROGRESS | recorder, captureJournal, Settings | Source audit only | NOT RUN | Journal retained until media+manifest commits | Device/error events can leave UI state waiting for manual Stop; hard termination can lose final chunk |
| A05 | Decoded-memory safeguards | IN PROGRESS | engine, media | Source audit only | NOT RUN | 220 MB engine cache and 180 MB source cap | Concurrent same-source decode is not deduplicated; import checks occur after decoding |

### Editing and mixer

| ID | Feature | Status | Files inspected | Test performed | Result | Evidence | Blocker/next action |
|---|---|---|---|---|---|---|---|
| E01 | Add/select tracks; mute/solo/arm/fader/pan | IMPLEMENTED — NOT VERIFIED | Timeline, Record, Mixer, graph, useSession | Source audit only | NOT RUN | Controls affect domain state/real graph | Hear level and stereo changes; save/reopen |
| E02 | Clip move/snap/nudge/split/duplicate/delete/trim/slip/gain | IMPLEMENTED — NOT VERIFIED | ClipRegion, Inspector, useSession | Source audit only | NOT RUN | Pointer/numeric edits update non-destructive metadata | Bounds, shortcut, undo and original-checksum tests |
| E03 | Undo/redo | IMPLEMENTED — NOT VERIFIED | useSession | Source audit only | NOT RUN | Semantic partial-project patches, 100-entry cap | Atomic gestures and interleaving tests |
| E04 | Linear fades and three-region comp | IN PROGRESS | engine, render, Inspector, CompDialog | Source audit only | NOT RUN | Real gain automation; comp creates new clips | Seeks/range exports restart fades rather than evaluating original fade envelope; crossfades not implemented |
| E05 | Bus/send/return/master inserts/automation | NOT STARTED | Mixer, project, graph | Source audit only | NOT RUN | Track-to-master only; limitations visible | Add only after existing graph is regression-tested |
| E06 | Stereo mix, dry/wet selected track, loop-range export | IMPLEMENTED — NOT VERIFIED | render, wav, ExportDialog | Source audit only | NOT RUN | Real OfflineAudioContext and PCM header | Decode/play external WAV; selected stem inherits session mute/solo; batch stems unavailable |

### Vocal processing and presets

| ID | Feature | Status | Files inspected | Test performed | Result | Evidence | Blocker/next action |
|---|---|---|---|---|---|---|---|
| V01 | EQ/compressor/saturation/delay/reverb/order/bypass | IMPLEMENTED — NOT VERIFIED | graph, ChainRack, validations | Source audit only | NOT RUN | Native audio nodes and real ordered graph | Bypass/active/parameter/finite-output/render-parity tests |
| V02 | 52 immutable distinct factory chains | IMPLEMENTED — NOT VERIFIED | presets, domain tests, selfTests | Source audit only | NOT RUN | Unique authored rows; frozen records; bounds/identity assertions exist | Run numerical checks; then three authorized vocal-source listening conditions |
| V03 | User preset save/load/import/export/favorites | IMPLEMENTED — NOT VERIFIED | Effects, ChainRack | Source audit only | NOT RUN | Local JSON copies; factory records not overwritten | Durable IndexedDB preset service and versioned per-preset documentation |
| V04 | Gate/de-esser/limiter/pitch/formant/level-matched A/B | NOT STARTED | graph, registry, preset descriptions | Source audit only | NOT RUN | No credible processors for these capabilities | Do not claim or enable them as tested effects |

### CAMX packages

| ID | Feature | Status | Files inspected | Test performed | Result | Evidence | Blocker/next action |
|---|---|---|---|---|---|---|---|
| X01 | Full-media export/import and integrity | IMPLEMENTED — NOT VERIFIED | packages, useAppActions | Source audit only | NOT RUN | SHA-256 checks and new project IDs | Real audio round-trip and playback |
| X02 | Path/version/entry/size/clip-reference validation | IN PROGRESS | packages, validations | Source audit only | NOT RUN | Stored ZIP only, 150 MB expansion/300 entries | Test inconsistent central/local headers, corrupt archive, duplicates and omitted media |
| X03 | Structure-only package, cancellation/retry | NOT STARTED | packages, Bridge | Source audit only | NOT RUN | Existing export requires all referenced media | Add explicit omission reports; no fake percent/resume |

### Supabase authentication

| ID | Feature | Status | Files inspected | Test performed | Result | Evidence | Blocker/next action |
|---|---|---|---|---|---|---|---|
| S01 | Workspace project identity | IMPLEMENTED — NOT VERIFIED | Authorized Backend Context | Workspace metadata inspection, no browser auth | NOT RUN | Workspace identifies project adglpnjjavgohrriieme, ACTIVE_HEALTHY | Browser authenticated access remains unverified |
| S02 | Application public configuration and client | BLOCKED | .env.example, cloud source search, supplied variable inventory | Source/config-name inspection | BLOCKED | No Supabase client/imports; available client-variable inventory reports none | Supply VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY through platform environment settings; never paste secrets into chat |
| S03 | OTP/password/signup/reset/session restoration | NOT STARTED | main, App, Settings | Source audit only | NOT RUN | No AuthProvider/account forms | Auth configuration/OTP length/email delivery/test account are not exposed by current tools; preserve existing settings |

### Database and RLS

| ID | Feature | Status | Files inspected | Test performed | Result | Evidence | Blocker/next action |
|---|---|---|---|---|---|---|---|
| D01 | Existing schema compatibility | IN PROGRESS | Authorized Backend Context, project contracts | Metadata inspection only | NOT RUN | Existing cam_studio_projects and profiles are compatible base resources; project revision trigger is listed | Function bodies/grants/authenticated access cannot be inspected through current tools |
| D02 | Additive assets/revisions/user-presets migration | BLOCKED | Backend Context and this proposal | Not executed | BLOCKED | New CAM-only resources proposed; existing Lanes/NoteLab tables excluded | Review SQL; approval/application feedback required before application integration |
| D03 | Ownership and cross-user isolation | NOT RUN | Supplied policy descriptions | No real accounts/SQL test executor | NOT RUN | Existing CAM project policies are owner-scoped and RLS-enabled | Test actual grants plus user A/B/anon outcomes; presence of RLS is not proof |

### Storage and media transfer

| ID | Feature | Status | Files inspected | Test performed | Result | Evidence | Blocker/next action |
|---|---|---|---|---|---|---|---|
| T01 | Existing private/public buckets | IN PROGRESS | Authorized Backend Context | Metadata inspection only | NOT RUN | vocal-takes private WAV/JSON only; notelab-exports public | Neither bucket is suitable for unchanged compressed/MP3/FLAC originals; do not change them |
| T02 | Dedicated private CAM media and ownership | BLOCKED | Backend Context and proposal | Not executed | BLOCKED | Dedicated cam-studio-media bucket proposed | Approval required; upload/download/checksum/two-user tests afterward |
| T03 | Upload/download/progress/TUS/cancel/retry | NOT STARTED | Bridge, cloud source search | Source audit only | NOT RUN | No cloud transfer code | Explicit bytes/consent; preserve local blobs; verify actual object not just metadata |

### Cloud sync

| ID | Feature | Status | Files inspected | Test performed | Result | Evidence | Blocker/next action |
|---|---|---|---|---|---|---|---|
| C01 | Snapshot save/retrieve/CAS/conflicts | NOT STARTED | useSession, Backend Context | Source audit only | NOT RUN | Existing server revision field can be reused | Verify trigger semantics; account-scoped mapping and conditional writes |
| C02 | Persistent owner-isolated offline queue | NOT STARTED | storage, Bridge | Source audit only | NOT RUN | Existing transfer history is not a resumable sync queue | New local cloud store, bounded backoff, sign-out isolation and explicit opt-in |

### GitHub Actions CI

| ID | Feature | Status | Files inspected | Test performed | Result | Evidence | Blocker/next action |
|---|---|---|---|---|---|---|---|
| G01 | Existing CI | IMPLEMENTED — NOT VERIFIED | .github/workflows/ci.yml | Source inspection | NOT RUN | Checkout/setup-node; npm ci; typecheck/lint/Node tests/Vite build; Node 22 | Exact package/lockfile and primary branch unconfirmed; broad triggers currently exist |
| G02 | YAML validation and CI execution | BLOCKED | Existing CI/runner/config | No executor available | BLOCKED | Workspace file authoring is available; repository/Actions run APIs are not | Export/commit workflows through authorized platform workflow; run and record actual URL |

### Cloudflare deployment

| ID | Feature | Status | Files inspected | Test performed | Result | Evidence | Blocker/next action |
|---|---|---|---|---|---|---|---|
| F01 | Build/output/deployment target | IN PROGRESS | vite.config.ts, CI, project structure | Source inspection | NOT RUN | Existing command npx vite build; Vite default output dist; no custom output configured | package scripts unavailable; Pages project/production branch/repository not supplied |
| F02 | Secrets/workflow/deployment | BLOCKED | Owner report, own workspace workflows | No secrets or Cloudflare API inspected | BLOCKED | Owner reports CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN; no deploy workflow exists | Secret presence unverified; require CLOUDFLARE_PAGES_PROJECT and CAM_DEPLOY_BRANCH; no production deployment until confirmed and CI passes |

### Browser and end-to-end QA

| ID | Feature | Status | Files inspected | Test performed | Result | Evidence | Blocker/next action |
|---|---|---|---|---|---|---|---|
| Q01 | Themes, navigation, keyboard, transport and accessibility | IMPLEMENTED — NOT VERIFIED | App, useTheme, Home, Timeline, Settings | Source inspection | NOT RUN | Six token-based themes and persisted preferences | Target Windows browser/focus/contrast tests; compact controls need tap-target review |
| Q02 | Typecheck/lint/unit/build/audio/security/deployment gates | NOT RUN | Existing test sources and CI | None executable here | NOT RUN | Runnable checks provided, not executed | Never substitute a source audit for PASS |

## Connected backend inventory and scope

The authorized workspace context identifies Supabase project `adglpnjjavgohrriieme`, URL `https://adglpnjjavgohrriieme.supabase.co`, status `ACTIVE_HEALTHY`. This is workspace metadata, **not an authenticated CAM Studio connection**.

Resources relevant to CAM:

- `public.cam_studio_projects`: UUID id; user_id -> profiles.id; project_name; project_format_version; manifest JSONB; revision default 1; created_at/updated_at; owner select/insert/update/delete policies; RLS enabled. The `cam_studio_projects_update_metadata` trigger and `cam_studio_projects_before_update` function are listed, but their bodies are not available here.
- `public.profiles`: id -> auth.users.id, unique username, created_at, owner read/create/update policies. Reuse it; do not create duplicate profiles or alter the existing signup trigger.
- `public.site_settings`: public allow_public_signups flag. Reuse this frontend signup restriction; it does not prove server Auth configuration/email delivery.
- `vocal-takes`: private, 150 MB file limit, only WAV and JSON MIME types. Existing policies enforce first-folder user identity. It cannot store the app's unchanged compressed originals without conversion or policy changes.
- `notelab-exports`: public, 50 MB, ZIP/MIDI only. Do not put private CAM recordings there.
- Existing Lanes, NoteLab, downloads, users, policies, buckets and functions are outside this migration's mutation scope.

## Minimum additive SQL proposal

Reuse `cam_studio_projects`, `profiles`, existing project revision metadata and the public signup setting. Add only:

1. `cam_studio_project_revisions`: append-only server-captured snapshots, unique project/revision, owner SELECT only; no direct browser writes. Backfill current CAM snapshots without changing source manifests. An added AFTER trigger captures future writes and rejects unexpected revision/identity changes, leaving the existing BEFORE trigger unchanged. If its semantics are incompatible, the transaction fails rather than losing history.
2. `cam_studio_assets`: pending/complete/failed metadata; original filename, format, bytes, checksum, decoded metadata, source origin; immutable owner/project/asset/path/content identity; stable owner/project/local-asset uniqueness for retry. Project ownership is enforced in policies. Complete status requires a matching Storage object/size, but actual SHA-256 download verification still must occur in the client/test pipeline.
3. `cam_studio_presets`: user copies only, versioned JSON, owner/local-ID uniqueness, conditional revision field, owner CRUD. Factory presets remain immutable application data; no claim that they were listening-tested.
4. `cam-studio-media`: a new **private** bucket, 150 MB object ceiling, supported source-audio MIME types. Canonical path user/project/asset/checksum; uploads require matching owned pending asset metadata. Originals are append-only: object UPDATE/overwrite denied; retries verify an existing object instead. Explicit owner deletion permitted; no automatic garbage collection.

No existing profiles, project manifests, auth settings, other tables or buckets are reset. New resource-name collisions abort rather than silently reusing incompatible resources. No original audio is deleted. Cloud project deletion is blocked while retained metadata references exist; archive projects instead. Account deletion is not exposed.

RLS and grants are paired. Anonymous access is revoked on new tables; separate operation/role policies are used. Scoped restrictive Storage guards protect the new bucket even if unrelated permissive policies exist, without granting/restricting access to other buckets beyond their existing rules.

Approval is necessary before applying this proposal. Application client/auth/sync implementation follows approval feedback; no cloud success badge should appear before authenticated read-back and actual transfer verification.

## Required non-secret deployment/configuration inputs

- Client platform environment names: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (public anon/publishable key only). Their actual availability is not confirmed by this audit.
- GitHub repository variables to establish before deployment: `CLOUDFLARE_PAGES_PROJECT`, `CAM_DEPLOY_BRANCH`; optional build environment uses the two VITE names above. Do not invent a repository, branch or Pages project.
- Existing secret names only: `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`. Never paste their values into chat or code.
- Existing target must be confirmed; workflow scaffolding must not create a new Cloudflare project or deploy untrusted PR code to production.

## Documentation rechecked

Official documentation fetched on 29 November 2026:

- https://supabase.com/docs/guides/database/postgres/row-level-security — use operation-specific policies together with least-privilege grants; real allow/deny tests required.
- https://supabase.com/docs/guides/storage/security/access-control — private object operations use storage.objects RLS; upsert needs SELECT/UPDATE; service credentials bypass RLS and must never reach the browser.
- https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/ — deploy prebuilt assets through Wrangler Pages with the named Actions secrets and an explicitly supplied existing Pages project.

## Current release decision and exact next actions

**NOT PRODUCTION READY.** Functional acceptance gates remain NOT RUN/BLOCKED. Source review identified a project-switching preservation defect; it must be repaired before broad cloud operations. Next: approve additive SQL; record actual SQL result; flush/validate local session transitions; implement one optional client/AuthProvider; implement verified account-scoped snapshot/media transfers and conflict queue; expand documented vocal fixtures/catalogue without invented listening results; author guarded CI/Cloudflare workflows; run the documented checks in an executable environment and a real target browser.

The requested A–P final release report can only be issued after those operations have actual results. No authenticated cloud request, upload, security test, CI run or deployment has yet occurred in this phase.
