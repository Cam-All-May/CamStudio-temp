# CAM Studio

A local-first React/Vite browser studio for real source import, dry compressed microphone capture, non-destructive multitrack editing, native vocal effects, 52 authored starting chains, stereo PCM WAV rendering and portable CAMX backup/restore.

**Current source candidate: 0.1.0-beta.36 (Studio and Edit merged into one workspace, File and Edit menu bar, Mixer and FX Browser dock panels; beta.35 dockable and floating desktop panels with a View menu, a shared command registry and an offline CoProducer panel; beta.34 (compact phone Mixer, Settings and Record; beta.33 in-flow phone dock with More sheet, compact desktop transport and top-bar actions, no floating pills; includes beta.32 MIDI files and beta.31 gestures; promotion pending).**  
The production app version must be confirmed from the live JavaScript bundle after source-to-mirror and Cloudflare release gates; do not infer it from the source package version.  
Beta.28 ("Shell coherence") is live per the owner; its exact deployment IDs are still to be recorded. Beta.29 (single Play control on phones, numeric loop range) is also live per the owner. Beta.31 adds direct piano-roll note move/resize with viewport-parameterized browser acceptance. Physical device and audio-hardware gates remain separate.  
Beta.27 source merge commit `8194f31687b20f456999a83fa496513453b94410` passed canonical GitHub Actions run [#135](https://github.com/ClassicBrandCo/CamStudio/actions/runs/49605750872), synchronized exactly to `Classic4440/CamStudio:main`, and deployed through Cloudflare Worker `camstudio` version 96 (version ID `e8955d9c-baf6-4f63-b448-2837ac2446fc`, deployment `dd4a05a8-e31a-4461-b31b-5745d6c6520e`, 100% traffic). The source-to-mirror job verified the live beta.27 HTML, JavaScript and CSS bundle. MIDI hardware input, Standard MIDI File import/export, selectable instruments, drum sequencing, sampler workflows, physical Android/iOS, actual Windows scaling, tablet rotation, full screen-reader review and real audio-hardware acceptance remain separate NOT RUN gates. See [the changelog](docs/CHANGELOG.md), [build ledger](docs/BUILD_LEDGER.md), [responsive acceptance](docs/RESPONSIVE_ACCEPTANCE.md), [workstation visual system](docs/WORKSTATION_VISUAL_SYSTEM.md) and [remaining product gaps](docs/RELEASE_GAPS.md).
## Start

Open Studio → import a short supported audio source → Play. Record → arm one track → Record (a live wave moves behind the panel; tap its "Wave" tag to switch style) → Stop & keep dry take. Vocals → select track → enable Audio for native EQ response → edit or load a preset. Save writes metadata locally. Settings provides optional email authentication and manual cloud snapshots when configured. Bridge exports a verified-source CAMX archive; save it outside browser storage and test restore.

**Offline:** after one online visit every page works without a connection. New versions wait for you to press Reload, so an update never interrupts a recording. Implemented and unit-tested; real-browser verification is NOT RUN. See [docs/OFFLINE.md](docs/OFFLINE.md).

## Checks in an exported workspace

- `npx tsc -p cam.typecheck.json`
- `npx eslint src tests e2e playwright.config.ts --config eslint.config.mjs`
- `node --test scripts/run-tests.mjs` (Node 22; built-in test runner with the existing Vite TypeScript loader)
- `npx vite build` (also writes `dist/sw.js`, the offline worker)
- `npm run smoke:build` (validates the built app entry, referenced assets, manifest, favicon and offline worker)
- Settings → Run local self-tests; then run the manual microphone/speaker/WAV/CAMX checklist.

Use the platform-generated package/lockfile; no protected package source was edited. The test suite requires no Vitest dependency: Node's built-in runner uses Vite to load the TypeScript source and `@/` aliases. GitHub Actions in ClassicBrandCo/CamStudio runs typecheck, lint, unit tests, production build and release-spec validation. A successful push to main fast-forward-syncs the exact tested commit to Classic4440/CamStudio. Mirror workflow jobs are guarded by repository identity, so ClassicBrandCo remains the only repository that runs the canonical verification jobs. Cloudflare Workers Builds watches Classic4440/CamStudio and owns production build/deployment; GitHub Actions does not deploy to Cloudflare. After mirror sync, the source workflow waits for the Worker and validates the live HTML, versioned JavaScript bundle and CSS response. HTTPS and microphone permission are required. Browser storage may be evicted; external backups remain necessary.

## Handover

- [Agent instructions](AGENTS.md)
- [System map](SYSTEM_MAP.md)
- [Unified workstation visual system, tokens, breakpoints and device acceptance](docs/WORKSTATION_VISUAL_SYSTEM.md)
- [Architecture, workflow, tokens, audio graph, schema, full preset catalogue, export/backup/deployment guides](docs/ARCHITECTURE.md)
- [Build ledger, acceptance evidence, unrun tests and known limitations](docs/BUILD_LEDGER.md)
- [Offline mode: what is cached, how updates work, how to verify](docs/OFFLINE.md)
- [Android app (APK): how to get and install it, what is bundled, known limits](docs/ANDROID.md)
- [Icons: the mark, its sources and how the PNG/ICO files are rendered](docs/ICONS.md)
- [Supabase configuration, existing schema contract, Auth/cloud sync and security notes](docs/SUPABASE_PLAN.md)
- [Shared ecosystem domains, identity boundaries and Supabase Auth redirect configuration](docs/SHARED_ECOSYSTEM_AUTH.md)
- [Known gaps and verification gate](docs/RELEASE_GAPS.md)
- [Studio transition plan: dockable panels, menu rethink, themes, phases and honest status](docs/STUDIO_TRANSITION_PLAN.md)
- [AI integration architecture: command registry, proposal-only assistant, local-first rules](docs/AI_INTEGRATION_ARCHITECTURE.md)
- [DAW reference research, evidence labels and brick plan](docs/DAW_REFERENCE_RESEARCH.md)
- [UI/UX transition audit and beta.28 plan](docs/UI_UX_TRANSITION_AUDIT.md)

No external samples, artist presets, mandatory models, automatic audio uploads, paid AI dependency or fabricated cloud state. Unimplemented processors and routing are marked unavailable rather than exposed as fake controls.


## Repository ownership and release flow

- Development / CI: ClassicBrandCo/CamStudio. Pull requests and pushes run the full verification and release-spec gates.
- Production mirror: Classic4440/CamStudio. Only the exact CI-approved source commit is transferred, using a fast-forward-only push.
- Cloudflare: Workers Builds is connected to Classic4440/CamStudio on main; it builds and deploys the Worker from that repository. No Cloudflare API token is required in the ClassicBrandCo source repository.
- Required source-repository secret: CLASSIC4440_SYNC_TOKEN, a Classic4440-owned GitHub token with write access to Classic4440/CamStudio (and workflow permission when workflow files are transferred). It is used only by the mirror-sync job.
- Never force-push the production mirror. If the histories diverge, synchronization stops for reconciliation rather than overwriting production.
