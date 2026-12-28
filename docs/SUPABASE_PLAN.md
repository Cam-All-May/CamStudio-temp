# Supabase integration — CAM Studio

## Current integration status

The application has an optional browser Supabase client, email/password authentication, manual project snapshots, per-take cloud saves, a private account-wide Cloud Library, verified download/restore, SHA-256 checks and optimistic project revision checks. Local IndexedDB remains the primary working copy.

The intended existing project is the connected CAM Studio database. The inspected project is healthy and already contains the CAM Studio-specific schema and private Storage bucket. **No database migration, table creation, policy change, bucket change or destructive SQL was performed during this code update.**

## Existing database contract inspected

Project tables:
- `public.cam_studio_projects`: UUID project ID, owner `user_id`, project name, format version 1, JSON manifest, server-managed revision and timestamps. The manifest limit is 102,400 bytes.
- `public.cam_studio_project_revisions`: append-only snapshots populated by the database trigger. Browser inserts/updates/deletes are denied.
- `public.cam_studio_assets`: owner/project/local asset mapping, immutable checksum and storage path, source metadata, pending/complete/failed state.
- `public.cam_studio_presets`: user-owned preset copies. Factory presets remain immutable application data.
- `public.profiles`: Auth user profile row referenced by CAM Studio tables.

Private Storage buckets observed in the live project:
- creative-shared-assets — the current CAM Studio upload path and shared cross-app registry; private, owner-folder RLS, 150 MiB maximum.
- cam-studio-media — legacy CAM Studio media bucket with its own pending-asset-row checks; private, 150 MiB maximum.
- vocal-takes — existing private bucket; it is not the current browser Cloud Library upload target.

The current browser cloud upload code writes to creative-shared-assets, not cam-studio-media. The app must not silently switch buckets or create a duplicate storage schema.

The shared asset storage path uses:

`<auth-user-id>/<project-id>/<local-asset-id>/<sha256>`

The cam_studio_assets project-snapshot path records pending/complete/failed metadata and is protected by owner/project RLS. The independent per-take save uses creative_shared_assets as its owner-scoped registry and the private creative-shared-assets bucket; storage policies require the first path segment to equal auth.uid(). Client uploads are SHA-256 checked before and after transfer. The app never uses a service-role key.


## Independent take saves and Cloud Library

- Each recorded take remains a dry original in IndexedDB. The Record workspace exposes an explicit **Save to cloud** action on each take; no recording is uploaded automatically.
- A successful save writes the original Blob to the private creative-shared-assets bucket and registers it in creative_shared_assets with source_app='camstudio', project/local asset IDs, SHA-256, MIME type, byte size, duration, sample rate, channels, original-variant marker and available capture provenance.
- The account-wide Cloud Library in the Library workspace lists only CAM Studio take rows. Downloads are checked against both recorded byte size and SHA-256 before a file is offered or restored.
- Restore-to-local imports a verified file as a new local source; it does not overwrite the current project or insert a timeline clip. The in-app decode/restore limit remains 40 MiB. Larger cloud files can be downloaded unchanged but are not decoded into the current in-app Library.
- Cloud deletion is a separate, confirmed action and never deletes the local IndexedDB copy. It refuses to remove an object that is still referenced by cam_studio_assets; immutable shared revision paths remain protected by Storage RLS.
- Capture provenance is optional metadata: capture timestamp, time zone, input label, platform, browser user-agent, app build, actual audio-context sample rate and channel count, armed track identity and monitor processing chain active when recording began. The Cloud Library displays these details on demand. No GPS/location or persistent input-device ID is collected.
- This candidate saves dry originals only. Rendering and uploading processed variants, variant comparison/playback and a complete two-device acceptance pass remain pending; do not claim those are implemented.
- No database migration is required for this candidate; it reuses the existing registry, bucket and owner-scoped policies.

## Runtime configuration

The browser bundle reads only:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Use the project URL and the public publishable key (preferred) or legacy anon key. These are public client configuration values, not privileged secrets. Add them as GitHub Repository Variables for GitHub Actions builds and as Cloudflare Pages/Workers build environment variables for Cloudflare's own build. Rebuild after changing them.

Never add a service-role key, secret API key, database password or personal access token to Vite variables, source code, client storage or browser diagnostics.

When either variable is absent, CAM Studio stays in local-first mode and does not initialize Auth or cloud features.

## Shared ecosystem identity boundary

The confirmed shared-auth applications are LANES (`https://lanes.uwon.workers.dev`), NoteLab (`https://notelab.uwon.workers.dev`) and CAM Studio (`https://camstudio.uwon.workers.dev`). CAM OS (`https://camos.uwon.workers.dev`) is the central operating system but has a separate identity boundary and is intentionally excluded from this project's Auth redirect allow-list. Cam Leinad's artist site/backend is also separate. See [SHARED_ECOSYSTEM_AUTH.md](SHARED_ECOSYSTEM_AUTH.md) for the domain inventory, recommended Site URL, exact redirect patterns, dashboard procedure and isolation rules.

Recommended shared-project Auth Site URL is `https://lanes.uwon.workers.dev` as a fallback. Allow only `https://lanes.uwon.workers.dev/**`, `https://notelab.uwon.workers.dev/**` and `https://camstudio.uwon.workers.dev/**` in Redirect URLs. Do not add CAM OS. Each app must pass its own redirect target explicitly; the current CAM Studio sign-up/recovery flows still require live redirect validation and possible implementation follow-up.

## Auth behavior

- Email/password sign-up and sign-in are available in Settings.
- Sign-up supplies a generated, constraint-safe profile username to the existing profile trigger.
- Email confirmation behavior follows the project's Auth settings. If confirmation is enabled, the user must confirm before signing in. The deployed site URL and Auth redirect allow-list must include the actual production domain.
- Auth sessions are managed by the official Supabase JS client and its persisted browser session.
- Sign-out does not delete local projects, local recordings, downloaded files or external CAMX backups.
- No service-role key or custom privileged function is used by the browser.

## Cloud snapshot behavior

Cloud sync is intentionally manual; local autosave remains primary.

1. Save the local project metadata.
2. Enforce the 100 KiB manifest limit.
3. Insert a new cloud project at revision 1, or update an existing project only when the revision saved in this browser matches the current server revision.
4. For each local source, calculate SHA-256 and verify the local Blob size.
5. Insert a pending asset row using the exact constrained Storage path.
6. Upload the source to the private bucket without overwrite.
7. Verify an interrupted upload by downloading the existing object and comparing its SHA-256.
8. Mark the asset complete; the database trigger verifies object existence and byte size.
9. On restore, download each complete asset, verify size and SHA-256, import as new local assets, remap clip references and save as a separate local project.

Cloud restore never overwrites the current local project. Local sources remain available after sign-out or a failed upload. User preset synchronization is not implemented yet even though the owner-scoped preset table exists. CAMX remains the portable external backup format.

## Security and verification

Observed policies restrict project, asset and preset rows to the authenticated owner. Revision rows are read-only to authenticated clients and populated by a trigger. The private bucket uses owner/path/asset-row checks. The browser never trusts a user-supplied owner ID for authorization; RLS uses `auth.uid()`.

The current database security advisor also reports pre-existing warnings for two callable SECURITY DEFINER functions and disabled leaked-password protection. Those functions are not required by CAM Studio's browser integration and were not modified because they are outside this app's data path. Review and remediate them separately in the database security settings.

Still required before calling cloud production-ready:
- Build with the actual public environment variables.
- Test sign-up, email confirmation (if enabled), sign-in, token refresh and sign-out with a real account.
- Test project insert/update and revision-conflict rejection.
- Test per-take save, download, restore and cloud-only delete on two separate devices with the same account.
- Test that a cloud take referenced by a project snapshot cannot be deleted.
- Test upload and download of each supported source MIME type.
- Test cross-account denial for project rows, shared registry rows and private Storage objects.
- Test interrupted upload retry and partial cloud-save recovery.
- Confirm the browser bundle contains no privileged key.

All of these runtime tests remain NOT RUN until performed against the live deployment with an authorized test account.
