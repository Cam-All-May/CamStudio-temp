# CAM Studio handover

## 1. Product and architecture

Creator-owned local browser studio for recording, arrangement, non-destructive editing, native vocal processing and portable delivery. React/Vite/TypeScript UI; Tailwind 3 with HSL semantic tokens; browser Web Audio and IndexedDB. No mandatory backend, sample pack, model or GPU. Advanced pages are route-lazy-loaded. All recordings/imports are user-initiated. This initial release is not full v5 master-spec completion; see BUILD_LEDGER.md.

Directory boundaries: `types/project.ts` domain; `constants` factory data; `lib/storage` durable local records; `lib/audio` engine/DSP/recording/render/encoding; `hooks/useSession` application history and persistence; `components/features` editor/processor controls; `components/layout` shell; `pages` workspace routes; `tests` unit contracts; `docs` handover. Read-only UI/package files were not changed.

## 2. Workspace / navigation map

- Home: current session, project search/filter/pin/rename/copy/archive/restore, editable track templates.
- Studio / Edit: shared multitrack timeline, selection, clip move/split/duplicate/lock, numeric source slip/trim/gain/fades, markers, loop, inspector.
- Record: input enumeration, explicit permission/capture, real input meter, independent take tracks and basic three-region comp builder.
- Vocals: actual waveform, six-band EQ and native response/spectrum, compressor/reduction, insert ordering/bypass, soft saturation, filtered delay, original synthetic reverb, dry/processed toggle.
- Mixer: actual track fader/pan/mute/solo/arm, insert navigation and real sample-peak output. Track-to-master routing only.
- FX: 52 factory presets, user copies, category/name search, favorites, schema-validated JSON import/export; truthful native registry and unavailable effects list.
- Library: current-project originals, takes, demo and renders; raw preview/download, label rename, timeline reference, checksum verification.
- Bridge: user-controlled CAMX backup/restore and local transfer history; Settings provides optional private cloud snapshots.
- Settings: ten themes, spacing, low-power display, storage/persistence, optional Supabase Auth/cloud snapshots, recording recovery, diagnostics and executable numerical self-tests.

Topbar: project menu, save state, undo/redo, command search and local/audio states. Bottom transport remains visible. Ctrl/Cmd+K is executable command search; selection-dependent operations validate or explain their prerequisite. Shortcuts ignore text fields and dialogs. Mobile is review/quick-capture oriented, not presented as full precision DAW.

## 3. Design tokens

Material metaphor: matte layered console. Fine borders, charcoal depth and compact numeric hierarchy; INK signature gold and restrained track identity. All surfaces use HSL custom properties: `--background`, `--panel`, `--raised`, `--foreground`, `--subtle`, `--border`, `--primary`, `--primary-foreground`, `--danger`, `--signal`, `--track-a` through `--track-d`. Lucide outline icons only. No external font/image/sample download.

INK is default; MIDNIGHT cool dark; GRAPHITE neutral; PAPER warm light; GOLDLINE gold `#D4AF37` represented in HSL; ROYAL uses `#002395`-equivalent active background with lighter accessible text/focus accent. PORCELAIN is warm light ceramic; CHAMPAGNE is dark luxury with restrained gold; SAPPHIRE is deep blue; FOREST is botanical green. `data-theme` updates immediately; localStorage persists before any sign-in. Preview tiles inherit each theme. `data-density` changes work-surface spacing. Reduced motion follows browser preference; optional low-power display throttles meters/playhead/EQ visuals, never the audio clock.

## 4. Audio engine lifecycle and graph

One lazily created `AudioContext`, resumed after a user action. Engine owns cached decoded buffers, track graphs, playback sources, generation token, timeline anchor, state and scheduled keys. `AudioContext.currentTime` is authoritative. UI playhead and meters use throttled rAF. Scheduler uses an 80 ms pump with a 300 ms AudioContext-time horizon; loop cycles map shared project-time regions. Stop cancels pending scheduling and active source nodes; generation tokens prevent stale asynchronous prepares from restarting stopped playback. Background playback pauses deliberately; hidden recording is stopped/committed.

Signal: source → clip GainNode / linear fades → ordered insert graph → track GainNode → StereoPannerNode → track AnalyserNode → master AnalyserNode → default output. Mute/solo govern actual track gain. Meter reads are sample peak; FFT overlay is post-chain/post-fader. No buses, sends, master insert graph or automation in v1.

Real-time and offline share `graph.ts`. Native EQ coefficients are calculated by the actual filter node for the UI response. Non-fader parameter commits rebuild/reschedule playback; this is not continuous sample-accurate automation. Cache caps are conservative; pinned session assets are never silently evicted to make playback appear complete. Oversized sessions fail with a shorter-stem instruction.

Recording: `getUserMedia` requested after Record with processing requested off → dry stream to MediaRecorder. Supported codec selected at runtime, actual MIME disclosed. Separate input analyser and optional headphone monitoring through the armed track's native chain; monitoring can be toggled during capture and preset selection rebuilds that monitor chain without interrupting MediaRecorder. The saved source remains dry and the track chain processes playback. Capture chunks journal every second in separate IndexedDB; Stop waits for final data, decoded source validation, verified blob persistence and project save before deleting journal. MediaStream tracks/nodes are stopped/disconnected. Every take gets a new role=`take` track; older take tracks muted. Background/permission/device interruption recovery requires manual tests. No claim of PCM, zero latency or sample-accurate recording placement.

## 5. Project schema / migrations

`format: cam-studio`, `version: 1`, UUID id, name/timestamps, BPM/signature, render-rate preference, tracks, clips, asset references, markers, loop region, notes and archive flag. A track has id/name/role/identity/gain/pan/mute/solo/arm/native chain. A clip stores source asset ID, track ID, timeline start, source offset, duration, gain, linear fades and lock. Audio assets store immutable source Blob, original/label name, MIME, size, SHA-256, decoded duration/rate/channels, origin and persisted stereo min/max peaks.

Trim/slip/move modify metadata only. Duplicate clip references the same source. Original recordings stay separate from rendered assets. Schema bounds reject non-finite/invalid parameters. Unknown top-level and chain fields and unsupported versions are rejected, not migrated silently. No v2 migration exists; future formats must back up first and supply tested migrations. No source or user credential is embedded in project JSON.

## 6. Persistence and recovery

`cam-studio` IndexedDB stores projects, separate recovery manifests, assets and transfers. Metadata saves are serialized; project and media writes wait for transaction completion and read-back verification. Structural autosave debounces 650 ms, does not repeatedly write source audio. Explicit save reuses the queue. `cam-recording-recovery` holds incomplete compressed take journals. Settings recovery only restores into an owning project, verifies a new source, saves references before removing the journal and retains failed journals.

Browser quota/eviction still applies; `navigator.storage.estimate` and optional `persist` are reported honestly. Archived manifests are recoverable. Permanent project removal keeps source blobs; no automatic orphan cleanup. External CAMX backups are required for important work. LocalStorage stores themes, density, preferred input, monitor preference, favorites, pins, user preset JSON and actual test reports—not passwords or tokens.

## 7. Effect registry / parameters

`constants/effects.ts` is the source of registry metadata: ID, name, category, version, native implementation, processor, parameter bounds, real-time/offline support, channel behavior, automation=false, source/license and CPU=not profiled.

- EQ: six native BiquadFilterNodes; supported standard shapes; 20–20,000 Hz UI, clamped below Nyquist; ±18 dB; Q .1–20; per-band enable, reset and numeric/graph controls; native HP/LP slope 12 dB/octave.
- Compressor: DynamicsCompressorNode, threshold -100–0 dB data bounds, ratio 1–20, attack 0–1 s, release .001–1 s, knee 0–40 dB; makeup GainNode. No sidechain/parallel wet-dry.
- Saturation: original normalized tanh WaveShaper curve, drive 1–8, actual 2× oversampling. Not a tape/tube emulation or limiter.
- Delay: DelayNode, low-pass repeat filter and feedback GainNode; .01–2 s; feedback/mix ≤.7. Stereo-preserving, not ping-pong/tempo-synced.
- Reverb: ConvolverNode with original deterministic two-channel noise/decay impulse, .1–4 s, wet mix ≤.7. No copyrighted IR, unsupported early-reflection/pre-delay controls or external assets.

Gate, dynamic de-esser, lookahead limiter, pitch/formant, restoration, modulation and mid-side width are unavailable—not active plugins. Every chain uses schema-bound, versioned JSON. CPU and latency cost were not profiled.

## 8. Preset catalogue and templates

`constants/presets.ts` contains all 52 authored rows and the complete parameter mapping. Stable IDs cam-factory-001…052, v1, descriptions, tags, category, ordered immutable chains. Different HPF, low-mid/presence/air settings, band centers, threshold/ratio/timing, saturation, delay, IR decay and ordering create reproducible native chains. Loading/duplication clones immutable factory data. Save chain creates user data and downloads JSON.

Catalogue:
- Clean 01–10: Clean Lead, Warm Natural, Intimate Close Mic, Bright Presence, Soft Air, Radio Clean, Smooth Low Register, Clear High Register, Spoken Word, Natural Double.
- Rap 11–20: Modern Rap Lead, Tight Dry Rap, Aggressive Rap, Dark Trap Lead, Melodic Rap, Wide Hook Ambience, Doubled Rap, Ad-lib Throw, Gritty Verse, Clean Punch.
- Pop 21–28: Pop Lead, Airy Pop, Glossy Pop, Soft Emotional Lead, Big Chorus, Bright Topline, Intimate Verse, Layered Pop Stack.
- R&B 29–36: Warm R&B, Silky R&B, Soulful Lead, Falsetto Support, Late-night Vocal, Close Harmony, Velvet Double, Gentle Soul Bus (single-track chain; no actual bus).
- Dark 37–44: Dark Atmosphere, Emo Trap Lead, Haunted Double, Distant Memory, Broken Radio, Dreamy Washed Vocal, Shadow Verse, Glassy Melancholy.
- Creative 45–52: Telephone, Vintage Tape, Lo-fi Bandwidth, Wide Whisper Ambience, Megaphone, Slapback Throw, Distorted Backing, Clean Vocal Bus (single-track chain; no actual bus).

These are honest native adaptations, not the exact 60 advanced specification chains. Names refer to intended starting tone, not emulation, pitch correction, generated doubles or unimplemented de-essing. Subjective validation on clean/dark/sibilant vocals is NOT RUN. Synthetic numerical differentiation test is executable, not pre-passed. Fourteen project template choices create actual editable audio tracks; many share structural defaults. Complete routing/stack/bus/layout/export template depth is deferred.

## 9. Export formats / limitations

Actual interleaved RIFF/WAVE PCM encoder supports 16 and 24 bits at 44.1/48 kHz. Current render output is stereo only; internally float32. Full mix, selected wet/dry track and loop range use OfflineAudioContext with the shared insert graph. Source files are downloaded unchanged from Library; wet render can be committed as a new asset. No destructive source replacement.

Output report contains actual size/header, channels, rate, depth, duration, sample peak/RMS-derived measurement and non-finite count. No normalization, dither, true-peak limiting, integrated loudness or compliance claims. Over-range samples are clamped in PCM and warned before download; lower levels and re-render. Render progress is indeterminate; cancellation unavailable once native rendering begins. Render range up to ten minutes; no batch stem/MIDI/mono export.

## 10. CAMX specification

ZIP container with stored, unencrypted entries only: `manifest.json`, `checksums.json`, `audio/<UUID>`. JSON fields: package_format=camx, package_version=1, created_at, strict native project object, asset entries (id, canonical relative path, filename, MIME, size, SHA-256, optional origin). Complete v1 chains/clip references/notes live inside native project metadata. No fake credits, source ownership or artist information.

Import preflights central/local ZIP bounds, method/encryption, duplicate/unsafe paths, count and cumulative expansion, then validates schema/IDs/size/checksums/clip references. Maximum 150 MB expanded and 300 entries; per source 40 MB. Unsupported compressed/encrypted/future-version packages fail clearly. Sources are decoded/verified and copied to new asset IDs; a new project ID/name prevents replacement. Metadata validation/decode failures may retain harmless unreferenced originals rather than risk cleanup of user data. No imported script or HTML is executed. Download receipt on the user's disk cannot be proved by browser code.

## 11. Supabase Auth, cloud snapshots and environment

The application includes an optional browser Supabase client in `src/lib/supabase.ts`, enabled only when both `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are present at build time. Local-first mode remains active without them. Only a public publishable/anon key is permitted in the client bundle.

Settings exposes email/password sign-up, sign-in and sign-out. Cloud project snapshots are manual. The client targets the existing CAM Studio tables and private `cam-studio-media` bucket; no schema or Storage mutation is performed by the app.

Cloud manifests contain project metadata only and must remain under the existing 100 KiB database limit. Source assets are uploaded separately to the private bucket using the database-constrained path `<user>/<project>/<asset>/<sha256>`. The client verifies local bytes, creates pending metadata, uploads without overwrite, checks interrupted existing objects by download/hash and marks complete only after the object is present. Restore verifies byte size and SHA-256, creates new local asset IDs, remaps clips and saves as a separate project.

Updates use the server revision and a per-browser known revision as an optimistic concurrency guard. A missing or stale known revision stops the write; no automatic last-write-wins merge is attempted. Local autosave and CAMX backup remain independent and are never disabled by cloud errors.

The database inventory, RLS/Storage contract, security warnings and remaining live tests are documented in SUPABASE_PLAN.md. Auth, owner isolation, private transfer, conflict and restore behavior remain NOT RUN against a real browser/account.

## 12. Test report / safe fixtures

See BUILD_LEDGER.md. Node's built-in test runner covers schema versions/bounds/NaN/Infinity, factory uniqueness/immutability, dB conversion and actual PCM header/frame sizes. Run `node --test scripts/run-tests.mjs` on Node 22; the existing Vite loader transforms TypeScript and resolves aliases without a separate test-framework dependency. Settings self-tests use deterministic silence, 100/1,000 Hz stereo sine, impulse and noise through supported processors, real OfflineAudioContext output, bypass identity, finite sample/channel/duration checks, unique factory output signatures and IndexedDB metadata verification. No third-party recordings. Three vocal source-condition tests require authorized user recordings; they remain NOT RUN. Speaker, recording, package, stress, accessibility, CI and deployment are NOT RUN.

## 13. Backup / restore guide

Save first. Bridge → Export current project. Check actual archive was downloaded to disk; duplicate it to external storage. Never clear browser data until a restored copy has been opened and listened to. Bridge → Import CAMX creates a new project after validation/confirmation. Inspect tracks/notes/media, compare SHA-256 and audition. Failed import must leave old project unchanged. Interrupted recording: reopen owning project → Settings → recovery journal → Recover captured audio → audition → export backup. Compressed partial streams may fail; journals stay available for later investigation.

## 14. Deployment / export guide

The current Cloudflare build is configured as Vite: `npm run build`, output `dist`, deploy `npx wrangler deploy`. The repository includes `wrangler.jsonc` with Worker name `camstudio`, static assets directory `./dist` and SPA fallback. This explicit configuration avoids Wrangler's Vite auto-configuration path that rejected the old Vite 5 project.

Cloudflare currently builds/deploys directly from the repository. GitHub Actions runs verification; it is not a second deployment pipeline. The actual Cloudflare production deployment must be confirmed from the Cloudflare dashboard/logs.

For optional cloud functionality, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as build-time variables in Cloudflare and GitHub. A Vite `VITE_*` value is embedded in the browser bundle and must contain only public configuration. Never supply service-role/secret keys or database passwords. Rebuild after changing variables. If absent, local mode remains available.

Use HTTPS for microphone, Auth redirects and browser storage features. Deep SPA routes require the configured fallback. See README.md and SUPABASE_PLAN.md.

## 15. CI workflow scope

`.github/workflows/ci.yml` runs Node 22 typecheck, lint, built-in Node tests and Vite production build. Cloudflare direct deployment is separate. The CI build reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from GitHub Repository Variables, falling back to placeholders so local-first builds can still run without cloud configuration.

Existing `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` repository secrets are not needed by this CI-only workflow. They are only needed if a separate authorized workflow deploys through the Cloudflare API. No secret values belong in source or logs.

A workflow file is not proof of execution. The latest commit's Actions result and the Cloudflare deployment result must be checked separately.

## 16. Known limitations and next validation gate

Data preservation and honest scope take priority over decorative plugin count. The first gate is listening to an imported source, capture/reopen of a real microphone take, unchanged source checksum after editing, externally opened WAV and a downloaded/restored CAMX round-trip on the target laptop. Then complete automated build checks and performance/accessibility/device failure regressions. Further engineering is needed for the deferred master-spec processors, buses/sends, precision comp/crossfades, PCM capture, cloud preset sync, larger streaming sessions and deeper conflict/offline queue handling. None is silently called complete.


## 12. Repository ownership, CI and Cloudflare deployment

The project uses the same source/production-mirror pattern as NoteLab:

1. ClassicBrandCo/CamStudio is the only development source of truth. Work is proposed through pull requests; GitHub Actions verifies type safety, lint, unit tests, production build, offline-worker output and release metadata.
2. After a successful push to source main, a gated job transfers the exact GITHUB_SHA to Classic4440/CamStudio:main. It authenticates using the source repository secret CLASSIC4440_SYNC_TOKEN.
3. The transfer is fast-forward-only. It checks that the destination main is an ancestor of the tested source SHA. Divergence fails closed; no force push, cherry-pick or untested file copy is permitted.
4. Cloudflare Workers Builds is connected to Classic4440/CamStudio, branch main, and owns production build/deploy. The source repository contains no Cloudflare credentials and no Wrangler deploy job.
5. The destination GitHub Actions CI is verification-only. It must not run a parallel Cloudflare deployment.

Production Worker: camstudio; config: wrangler.jsonc; assets: ./dist; SPA fallback enabled. The release is live only after the Classic4440 commit is present, Cloudflare's corresponding build succeeds, and the production Worker responds with the expected app shell.


## beta.14 release-engineering contract

- Keep `ClassicBrandCo/CamStudio:main` as the only development and CI source. Transfer only the exact validated commit to `Classic4440/CamStudio:main`; use fast-forward-only synchronization.
- Cloudflare Workers Builds remains the production deploy owner. Wrangler is pinned to `4.173.1` in the package manifest/lockfile and in the Cloudflare deploy command.
- Cloudflare build must run `npm run build && node scripts/smoke-build.mjs` before deployment. The smoke script validates the generated app entry, referenced JS/CSS files, favicon, PWA manifest and offline worker.
- The Worker uses persistent invocation logs and traces with 10% sampling and query-string redaction. Keep the matching `observability` block in `wrangler.jsonc` so deployments preserve the setting.
- After the exact commit is mirrored, source CI waits for the Cloudflare Worker and checks HTTP 200 for the root HTML, referenced JS and CSS, plus the expected app version in the served JavaScript.
- Do not mark a release complete from GitHub CI alone. Require the mirror sync, Cloudflare build/deployment and live-bundle smoke test to pass.
- See [beta.14 release readiness](RELEASE_READINESS_BETA14.md) for dependency audit results, historical build counts, and explicit verification boundaries.
