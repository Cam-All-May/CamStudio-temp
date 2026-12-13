# CAM Studio

A local-first React/Vite browser studio for real source import, dry compressed microphone capture, non-destructive multitrack editing, native vocal effects, 52 authored starting chains, stereo PCM WAV rendering and portable CAMX backup/restore.

**Current production release: 0.1.0-beta.18.** Beta.18 is live on `camstudio.uwon.workers.dev` (Worker version 79, 100% traffic). Source CI run 49088256515 passed 18/18 Chromium tests across ten workspace routes and eleven viewport profiles through 5120 × 2880, including accessible-name, keyboard and synthetic-microphone capture/commit checks. npm audit reported zero vulnerabilities. Physical Android/iOS, Windows scaling, real microphone/device switching, measured latency, human audio review and full manual accessibility remain separate acceptance gates. **Beta.19 candidate:** removes the unused direct `crypto-js` dependency; npm has regenerated the lockfile and the package is absent from it, but beta.19 still requires source CI, audit, mirror sync and Cloudflare deployment. See [beta.18 release evidence](docs/RELEASE_READINESS_BETA18.md), [beta.19 release evidence](docs/RELEASE_READINESS_BETA19.md), [unified workstation visual system](docs/WORKSTATION_VISUAL_SYSTEM.md), [responsive acceptance](docs/RESPONSIVE_ACCEPTANCE.md) and [dependency maintenance audit](docs/DEPENDENCY_MAINTENANCE.md).
## Start

Open Studio → import a short supported audio source → Play. Record → arm one track → Record (a live wave moves behind the panel; tap its "Wave" tag to switch style) → Stop & keep dry take. Vocals → select track → enable Audio for native EQ response → edit or load a preset. Save writes metadata locally. Settings provides optional email authentication and manual cloud snapshots when configured. Bridge exports a verified-source CAMX archive; save it outside browser storage and test restore.

**Offline:** after one online visit every page works without a connection. New versions wait for you to press Reload, so an update never interrupts a recording. Implemented and unit-tested; real-browser verification is NOT RUN. See [docs/OFFLINE.md](docs/OFFLINE.md).

## Checks in an exported workspace

- `npx tsc -p cam.typecheck.json`
- `npx eslint src tests --config eslint.config.mjs`
- `node --test scripts/run-tests.mjs` (Node 22; built-in test runner with the existing Vite TypeScript loader)
- `npx vite build` (also writes `dist/sw.js`, the offline worker)
- `npm run smoke:build` (validates the built app entry, referenced assets, manifest, favicon and offline worker)
- Settings → Run local self-tests; then run the manual microphone/speaker/WAV/CAMX checklist.

Use the platform-generated package/lockfile; no protected package source was edited. The test suite requires no Vitest dependency: Node's built-in runner uses Vite to load the TypeScript source and `@/` aliases. GitHub Actions in ClassicBrandCo/CamStudio runs typecheck, lint, unit tests, production build and release-spec validation. A successful push to main fast-forward-syncs the exact tested commit to Classic4440/CamStudio. The source sync disables the mirror repository's GitHub Actions workflows before the production push, so ClassicBrandCo alone consumes GitHub Actions minutes. Cloudflare Workers Builds watches Classic4440/CamStudio and owns production build/deployment; GitHub Actions does not deploy to Cloudflare. After mirror sync, the source workflow waits for the Worker and validates the live HTML, versioned JavaScript bundle and CSS response. HTTPS and microphone permission are required. Browser storage may be evicted; external backups remain necessary.

## Handover

- [Unified workstation visual system, tokens, breakpoints and device acceptance](docs/WORKSTATION_VISUAL_SYSTEM.md)
- [Architecture, workflow, tokens, audio graph, schema, full preset catalogue, export/backup/deployment guides](docs/ARCHITECTURE.md)
- [Build ledger, acceptance evidence, unrun tests and known limitations](docs/BUILD_LEDGER.md)
- [Offline mode: what is cached, how updates work, how to verify](docs/OFFLINE.md)
- [Android app (APK): how to get and install it, what is bundled, known limits](docs/ANDROID.md)
- [Icons: the mark, its sources and how the PNG/ICO files are rendered](docs/ICONS.md)
- [Supabase configuration, existing schema contract, Auth/cloud sync and security notes](docs/SUPABASE_PLAN.md)
- [Shared ecosystem domains, identity boundaries and Supabase Auth redirect configuration](docs/SHARED_ECOSYSTEM_AUTH.md)
- [Known gaps and verification gate](docs/RELEASE_GAPS.md)

No external samples, artist presets, mandatory models, automatic audio uploads, paid AI dependency or fabricated cloud state. Unimplemented processors and routing are marked unavailable rather than exposed as fake controls.


## Repository ownership and release flow

- Development / CI: ClassicBrandCo/CamStudio. Pull requests and pushes run the full verification and release-spec gates.
- Production mirror: Classic4440/CamStudio. Only the exact CI-approved source commit is transferred, using a fast-forward-only push.
- Cloudflare: Workers Builds is connected to Classic4440/CamStudio on main; it builds and deploys the Worker from that repository. No Cloudflare API token is required in the ClassicBrandCo source repository.
- Required source-repository secret: CLASSIC4440_SYNC_TOKEN, a Classic4440-owned GitHub token with write access to Classic4440/CamStudio (and workflow permission when workflow files are transferred). It is used only by the mirror-sync job.
- Never force-push the production mirror. If the histories diverge, synchronization stops for reconciliation rather than overwriting production.
