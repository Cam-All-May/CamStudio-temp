# CAM Studio — Phase 2 acceptance execution matrix

Baseline: 29 November 2026. **All functional tests below are NOT RUN.** This is a procedure, not execution evidence. Run on a supported target Windows desktop browser with headphones, a permitted microphone, two authorized test accounts and a disposable small audio fixture. No production account/data may be reset for testing.

Record for every run: UTC timestamp, build identifier, browser/version, OS, device/permission availability, exact action/assertion, observed result, sanitized evidence and known limitation. Do not include credentials, tokens, private URLs or audio content in reports. Capture failures before fixing; record retests separately. Package/CI checks must use the exported project's actual lockfile.

## Unit/serialization gates

| ID | Command/assertion | Result | Evidence required |
|---|---|---|---|
| U01 | npx tsc -p cam.typecheck.json | NOT RUN | Exit code and diagnostics |
| U02 | npx eslint src tests --config eslint.config.mjs | NOT RUN | Exit code and diagnostics |
| U03 | node --test scripts/run-tests.mjs (Node 22) | NOT RUN | TAP results, failed assertions |
| U04 | npx vite build | NOT RUN | Exit code and dist artifact inventory |
| U05 | Project schema round-trip; reject future format/non-finite parameters/invalid references | NOT RUN | Exact input fixture, validated restored document |
| U06 | Clip split/move/trim/slip/duplicate/gain/fades; undo/redo preserve checksum | NOT RUN | Before/after metadata and SHA-256 equality |
| U07 | Every preset validates, has unique ID/content, immutable factory record, editable user copy | NOT RUN | Numerical test report plus catalogue consistency |
| U08 | Sync stale-write/unchanged-hash/owner-switch/conflict decisions | NOT RUN | Two-document/revision fixtures and zero discarded local versions |
| U09 | Workflow YAML parsing, documented branch/variable/secret references | NOT RUN | Parser/check result; names only, no values |

## Local browser persistence

| ID | Procedure/assertion | Result | Evidence required |
|---|---|---|---|
| L01 | Create -> add track -> save -> reload -> reopen; compare full serialized state | NOT RUN | IndexedDB read-back and equivalent tracks/tempo/signature |
| L02 | Import short fixture -> edit -> save -> reload -> play; compare original SHA-256 | NOT RUN | Decoded media, waveform, timing and heard source |
| L03 | Edit then immediately open/create another project before debounce; reopen original | NOT RUN | Both project states persist; failed save blocks switch |
| L04 | Simulate IndexedDB write/quota failure; no Saved locally label; source/journal retained | NOT RUN | Actionable error and recoverable original |
| L05 | Disconnect network; edit/save/reload; optional cloud failure cannot block save | NOT RUN | Local document/media intact; cloud error separate |
| L06 | Unsupported/corrupt persisted manifest is rejected before activation; backup retained | NOT RUN | Failure message and untouched previous project |

## Real audio and recording

| ID | Procedure/assertion | Result | Evidence required |
|---|---|---|---|
| A01 | Enable from gesture; suspended context resumes; stop/pause/seek produces no duplicate/stuck output | NOT RUN | Context state and listener observations |
| A02 | Multiple overlapping mono/stereo clips; loop edge/tempo change; fader/pan/mute/solo | NOT RUN | Heard routing changes; real analyser sample peak |
| A03 | Record small dry take -> Stop/finalize -> reload -> play original | NOT RUN | Nonempty actual codec, duration/channels, persisted take and audible replay |
| A04 | Permission denied/no device/unplug/revocation/tab interruption | NOT RUN | Correct failure/finalization, stopped media tracks, durable available chunks |
| A05 | Record without monitor then with headphones monitor; no printed FX/metronome/UI sounds | NOT RUN | Source path audit and actual dry capture comparison |
| A06 | Seek/export inside existing fade, overlap comp boundaries; compare realtime/offline envelopes | NOT RUN | Correct original-envelope evaluation, no source mutation |
| A07 | Render stereo 16/24-bit, 44.1/48 kHz; independently decode/download/play output | NOT RUN | RIFF fields, exact frame/byte count, decoded duration/channels, audible file |
| A08 | Selected dry/wet stem with unrelated solo/mute; isolated export scope is explicit | NOT RUN | Intended isolated content only; no silent empty stem |
| A09 | Silence/sine/impulse/noise/L-only/R-only/dual-mono/clipped/transient fixtures through each processor | NOT RUN | Input/output peak/RMS, finite output, channel/frame count, bypass identity |

A browser automation runner without physical input/output must mark physical microphone/speaker tests BLOCKED, not synthesize a successful take. Deterministic injected fixtures must be labeled synthetic and may not count as user microphone capture.

## Vocal preset validation

For every stable factory ID, record chain/version/ordered parameters, input fixture/provenance, sample rate/channels, active vs bypass measurement, clipping/finite-output result, offline parity where expected, and listening notes. Numerical noise differentiation alone is not tonal suitability.

Three source conditions per preset: clean close microphone, dark/low register, bright/sibilant. Use owner-provided or documented licensed vocals only. Until those sources and playback execution are available, keep subjective validation NOT RUN. Do not claim de-essing, pitch/formant correction, leveling A/B, limiter protection or noise restoration for the current native chain.

## Supabase/authentication/security

| ID | Procedure/assertion | Result | Evidence required |
|---|---|---|---|
| S01 | Correct workspace project + configured public client -> real auth getUser -> owner-protected metadata read | NOT RUN | Sanitized project identifier, authenticated identity result, actual read status |
| S02 | Signup gate + OTP/password setup; login/reload/token refresh/logout | NOT RUN | Real enabled Auth settings and email delivery; no fake session |
| S03 | Password reset if configured; expired/invalid token/network error feedback | NOT RUN | Real email/reset completion and recoverable local mode |
| D01 | Apply approved migration; inspect columns/constraints/indexes/RLS/grants/trigger behaviour | NOT RUN | Actual SQL tool execution result; catalog checks |
| D02 | A create/read/update/archive; B cannot read/update/delete A project/revision/asset/preset | NOT RUN | Row counts and before/after owner snapshots; empty result must be asserted |
| D03 | Anon cannot read/write private tables; user cannot change owner/project/path identity | NOT RUN | Expected SQLSTATE/denial and intact original rows |
| D04 | Snapshot revision increments once; stale conditional update denied; prior snapshot remains readable | NOT RUN | Observed server revisions and preserved manifests |
| T01 | Explicit upload small original; pending row -> object -> owner download -> SHA-256 -> complete | NOT RUN | Actual object/size/hash and committed metadata; local source unchanged |
| T02 | B/anon cannot list/get/sign/update/delete A media; private public URL denied | NOT RUN | Actual Storage denial and unchanged object |
| T03 | Abort/network failure/session expiry; retry stable path; existing original cannot be overwritten | NOT RUN | Cancelled/failed queue state, verified retry, no uncontrolled duplicate assets |
| T04 | Restore to NEW local project; never overwrite newer local version/media | NOT RUN | Separate IDs; checksums; restored playback |
| C01 | Metadata-only snapshot reports media omitted/incomplete; unchanged docs avoid writes | NOT RUN | Verified remote hash/revision and explicit media state |
| C02 | Offline explicit queue persists; backoff bounded; re-login owner only; account switch isolates queue | NOT RUN | Owner-scoped queue state and no cross-account transfers |
| C03 | Conflict keeps both versions; keep-local/keep-cloud/save-both is explicit and recoverable | NOT RUN | Both original manifests/assets remain recoverable |

Do not infer policy security from RLS flags. Use two real authorized test accounts, or a separately authorized SQL transaction that sets role/JWT claims and rolls back all test fixtures. SQL tests must assert actual row counts, not merely that a query did not throw. No service-role key belongs in browser fixtures.

## CAMX and delivery

| ID | Procedure/assertion | Result | Evidence required |
|---|---|---|---|
| X01 | Full-media CAMX export -> fresh import -> compare tracks/clip edits/FX/hash -> playback | NOT RUN | Source checksum equality and independently opened new session |
| X02 | Reject corrupt/path traversal/duplicate/local-central header mismatch/oversized/unsupported archives | NOT RUN | Exact safe failure and unchanged active project |
| X03 | Structure-only package and missing-media report; explicit inclusion choice | NOT RUN | Omission report, restorable metadata, not a false complete session |
| X04 | Cancellation/retry does not corrupt source or activate partial destination | NOT RUN | Queue state and preserved originals |
| G01 | Commit/export workflow files to authorized repository; run CI | NOT RUN | Actual Actions run URL and successful check outcomes |
| F01 | Confirm existing Pages project and production branch; verify secret names configured | NOT RUN | Owner-approved non-secret target; never secret values |
| F02 | CI passes -> guarded production deploy -> deployed main/deep routes load | NOT RUN | Actual deployment URL/build identifier and browser network/console results |
| F03 | Deployed HTTPS recording/auth redirect/offline local workflow | NOT RUN | Real deployed browser observations and correct redirect configuration |
| Q01 | All six themes persist; focus/keyboard/text-input shortcuts/transport/desktop scaling | NOT RUN | Observed accessible interaction, no layout coverage |
| Q02 | Moderate session on target i5/8 GB Windows machine and hotspot-safe operation | NOT RUN | Measured memory/CPU/responsiveness and no hidden upload traffic |

## Release gate

A source implementation or generated workflow does not satisfy any execution gate. Keep release **NOT PRODUCTION READY** until build, local reload, real capture/playback/export, CAMX round-trip, configured auth, owner/other-user/anon security, cloud conflict/offline safety and actual CI/deployment gates have evidence. Unconfigured cloud must never block the local studio.
