# CAM Studio

A local-first React/Vite browser studio for real source import, dry compressed microphone capture, non-destructive multitrack editing, native vocal effects, 52 authored starting chains, stereo PCM WAV rendering and portable CAMX backup/restore.

**Initial release 0.1, not full master-spec completion.** Supabase client integration is implemented as optional manual cloud snapshots against the existing CAM Studio tables and private media bucket. GitHub Actions run [46481234502](https://github.com/Classic4440/CamStudio/actions/runs/46481234502) passed typecheck, lint, unit tests and production build on commit `de00bfd`. Cloudflare deployment, live Auth, RLS, private upload/download and conflict tests remain unverified. Local mode remains the default when build-time Supabase variables are absent.

## Start

Open Studio → import a short supported audio source → Play. Record → arm one track → Record → Stop & keep dry take. Vocals → select track → enable Audio for native EQ response → edit or load a preset. Save writes metadata locally. Settings provides optional email authentication and manual cloud snapshots when configured. Bridge exports a verified-source CAMX archive; save it outside browser storage and test restore.

## Checks in an exported workspace

- `npx tsc -p cam.typecheck.json`
- `npx eslint src tests --config eslint.config.mjs`
- `node --test scripts/run-tests.mjs` (Node 22; built-in test runner with the existing Vite TypeScript loader)
- `npx vite build`
- Settings → Run local self-tests; then run the manual microphone/speaker/WAV/CAMX checklist.

Use the platform-generated package/lockfile; no protected package source was edited. The test suite requires no Vitest dependency: Node's built-in runner uses Vite to load the TypeScript source and `@/` aliases. CI runs typecheck, lint, unit tests and the production build on pushes and pull requests. The latest recorded run is linked above. HTTPS and microphone permission are required. Browser storage may be evicted; external backups remain necessary.

## Handover

- [Architecture, workflow, tokens, audio graph, schema, full preset catalogue, export/backup/deployment guides](docs/ARCHITECTURE.md)
- [Build ledger, acceptance evidence, unrun tests and known limitations](docs/BUILD_LEDGER.md)
- [Supabase configuration, existing schema contract, Auth/cloud sync and security notes](docs/SUPABASE_PLAN.md)
- [Shared ecosystem domains, identity boundaries and Supabase Auth redirect configuration](docs/SHARED_ECOSYSTEM_AUTH.md)
- [Known gaps and verification gate](docs/RELEASE_GAPS.md)

No external samples, artist presets, mandatory models, automatic audio uploads, paid AI dependency or fabricated cloud state. Unimplemented processors and routing are marked unavailable rather than exposed as fake controls.
