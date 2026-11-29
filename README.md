# CAM Studio

A local-first React/Vite browser studio for real source import, dry compressed microphone capture, non-destructive multitrack editing, native vocal effects, 52 authored starting chains, stereo PCM WAV rendering and portable CAMX backup/restore.

**Initial release 0.1, not full master-spec completion.** No Supabase backend is connected. Build, microphone, speaker and browser regression tests were not executable by the editor and remain NOT RUN until actual evidence is recorded.

## Start

Open Studio → import a short supported audio source → Play. Record → arm one track → Record → Stop & keep dry take. Vocals → select track → enable Audio for native EQ response → edit or load a preset. Save writes metadata locally. Bridge exports a verified-source CAMX archive; save it outside browser storage and test restore.

## Checks in an exported workspace

- `npx tsc -p cam.typecheck.json`
- `npx eslint src tests --config eslint.config.mjs`
- `node --test scripts/run-tests.mjs` (Node 22; built-in test runner with the existing Vite TypeScript loader)
- `npx vite build`
- Settings → Run local self-tests; then run the manual microphone/speaker/WAV/CAMX checklist.

Use the platform-generated package/lockfile; no protected package source was edited. The test suite requires no Vitest dependency: Node's built-in runner uses Vite to load the TypeScript source and `@/` aliases. CI file is provided, not executed. HTTPS and microphone permission are required. Browser storage may be evicted; external backups remain necessary.

## Handover

- [Architecture, workflow, tokens, audio graph, schema, full preset catalogue, export/backup/deployment guides](docs/ARCHITECTURE.md)
- [Build ledger, acceptance evidence, unrun tests and known limitations](docs/BUILD_LEDGER.md)
- [Optional Supabase authorization / schema / RLS / private Storage proposal](docs/SUPABASE_PLAN.md)

No external samples, artist presets, mandatory models, automatic audio uploads, paid AI dependency or fabricated cloud state. Unimplemented processors and routing are marked unavailable rather than exposed as fake controls.
