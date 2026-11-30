# CAM Studio — Phase 2 repository and backend audit

Review date: 30 November 2026. This is a source/database inventory and implementation review, not production certification.

## Repository inspected

Private repository: `Classic4440/CAMStudio`, default branch `main`. The source tree, package manifest/lockfile, UI routes, local session/storage, audio engine, recorder, render/export, CAMX, presets, Settings, Bridge, CI workflow and Wrangler configuration were inspected through the authorized GitHub connection.

The existing application is a React 18 / Vite 5 / TypeScript local-first browser studio. Its UI is substantially implemented, but the product is explicitly not full master-spec completion. The architecture and remaining gaps are documented in [ARCHITECTURE.md](ARCHITECTURE.md) and [RELEASE_GAPS.md](RELEASE_GAPS.md).

## Confirmed defects/gaps identified

1. Project switching did not await the active project's debounced local save. Rapid navigation could abandon the newest edits.
2. Track creation used the render's project snapshot rather than the latest project reference.
3. Undo/redo changed React state but did not synchronously update the authoritative reference used by queued persistence.
4. Settings and Bridge claimed Supabase was not configured even though a CAM Studio database schema and private bucket already existed.
5. The application had no Supabase client/Auth/cloud snapshot implementation.
6. CI's Supabase values were read from Secrets even though these are public Vite build-time settings; Repository Variables are the correct place.
7. Documentation still described a disconnected/unavailable backend and an unconfirmed deployment path.
8. Wrangler needed an explicit static-assets/SPA configuration to avoid automatic Vite configuration failure.

## Existing Supabase project inspected read-only

Project ref: `adglpnjjavgohrriieme`
Status: `ACTIVE_HEALTHY`
Database engine: PostgreSQL 17.

Existing CAM Studio tables:
- `public.cam_studio_projects`
- `public.cam_studio_project_revisions`
- `public.cam_studio_assets`
- `public.cam_studio_presets`

Existing private Storage bucket: `cam-studio-media`, 150 MiB object limit, audio MIME allow-list. The database enforces the canonical path `<user-id>/<project-id>/<asset-id>/<sha256>`, pending asset metadata before upload, immutable original media identity and complete-object byte-size verification.

RLS is enabled on the CAM Studio tables. Inspected policies restrict project, asset and preset operations to the authenticated owner; revision history is owner-readable and direct browser writes are denied. Storage policies use owner/path/asset-row checks. These policy definitions were inspected but have not yet been tested with two real Auth accounts.

No database schema, policy, trigger, function, bucket or data was changed during this review.

## Database security advisor observations

The live security advisor reported:
- Two existing SECURITY DEFINER functions callable by anon/authenticated roles.
- Leaked-password protection disabled.

These are database-level findings, not requirements for the CAM Studio client. They were not modified in this pass because changing unrelated functions/Auth security settings requires a separately reviewed operation. See the remediation links in the Supabase dashboard/advisor.

## Changes prepared in this repository

- Optional Supabase browser client and Auth UI.
- Manual cloud snapshot save/list/restore against the existing CAM Studio schema.
- Private asset upload/download with SHA-256 and byte-size verification.
- Revision conflict rejection rather than silent overwrite.
- Project switching waits for local persistence.
- Undo/redo and track creation use the latest authoritative state.
- Settings/Bridge copy updated to reflect optional cloud configuration.
- CI reads public Supabase build values from GitHub Repository Variables.
- README, architecture, backend plan, build ledger and acceptance matrix updated.
- Explicit Wrangler static-asset and SPA fallback configuration retained.

## What has not been proven

The GitHub Actions run [46359588971](https://github.com/Classic4440/CAMStudio/actions/runs/46359588971) passed TypeScript, ESLint, unit tests and the Vite production build on commit `894aca7`. The runner's `npm ci` reported 9 dependency vulnerabilities (5 moderate, 3 high, 1 critical); dependency remediation remains open. A successful Cloudflare deployment is not yet confirmed. A real user must test sign-up, email confirmation (if enabled), sign-in, owner-only row access, cross-account denial, private upload/download, checksum validation, interrupted retry, revision conflicts and restore. Microphone, playback, WAV, CAMX, mobile, accessibility and target-device performance tests remain NOT RUN.

The cloud UI must not be described as production-ready until those tests pass. Local-first projects and CAMX backups remain available independently of cloud configuration.
