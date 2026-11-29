# Proposed optional Supabase integration — not applied

Status: **BLOCKED / NOT CONFIGURED**. No connection, authorization, schema inspection, auth, SQL, bucket, policy, upload or database operation has been performed. Local production uses IndexedDB and ordinary downloads independently.

## Approval gates

1. User explicitly authorizes the intended Supabase project through the OnSpace connection control; do not guess identifiers or create a replacement backend.
2. Inspect only that authorized project and document existing tables, policies, grants, buckets and limits without mutation.
3. Present an additive, versioned migration/RLS/private-storage proposal and retention behavior. Obtain explicit approval before SQL, policies, buckets or data changes.
4. Use the official Supabase client with browser publishable/anon key only. Secure configuration names: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`. Never store service-role keys, passwords or access tokens in manifests, source, logs or diagnostics.
5. Test owner read/write and cross-account denial before enabling any connected/synced label. Do not bypass RLS or make unreleased audio public.

## Additive schema proposal

- `profiles`: UUID id linked to auth.users, display_name, created_at, updated_at.
- `studio_projects`: UUID id, owner_id FK, name, description, project_format_version, manifest JSONB, revision bigint, timestamps, archived_at nullable. Owner/revision indexes; avoid destructive audio cascades.
- `studio_assets`: UUID id, owner_id, project_id, storage_path, original_filename, media_kind, MIME, byte_size, checksum, decoded duration/rate/channels, optional bit depth/source_asset_id, lifecycle status pending/complete/failed, timestamps. Unique owner/path and stable asset ID. Retention explicit before deletion.
- `studio_presets`: UUID id, nullable owner for approved factory assets, name/category/version, preset_json, is_factory, timestamps. Factory user writes denied; imported/user preset copies owned by user.
- `studio_project_revisions`: UUID id, owner_id, project_id, revision_number bigint, manifest JSONB, created_at; unique project/revision; recoverable revision retention policy approved separately.

Constraints, grants, indexes, RLS and foreign-key deletion behavior must be proposed against the real existing database, not blindly applied from this document.

## RLS proposal

Enable RLS on every exposed user table. Owner identity is auth.uid(), enforced server-side on SELECT/INSERT/UPDATE/DELETE; INSERT/UPDATE checks ownership and existing project ownership. Factory presets read-only. Revision/asset/project relationships must validate matching owner, not trust client user IDs. Test valid owner operations and attempted other-account access to every table and private object. Keep policies/grants in versioned approved migrations.

## Private storage proposal

Private buckets for user project media, exports and backups if approved. Paths `<auth-user-id>/<project-id>/<asset-id>`; Storage policies enforce authenticated ownership and project access. Time-limited signed URLs for downloads. No permanent public private-audio URLs. Actual project/subscription/file/bucket quotas inspected before UI limits are promised.

Small files: standard uploads. Larger/unreliable hotspot transfers: evaluate authorized TUS resumable upload support with real bytes/progress, retry, pause/cancel and safe cleanup. Do not claim unlimited storage or bypass limits.

Upload: authenticate → verify project ownership → pending asset record → authorized object path → real transfer → verify object existence/size/checksum where feasible → complete asset/revision → retain local source until verification. Download: authorized signed URL → actual transfer → verify expected bytes/hash → durable local commit. Expired URL/auth/network failures must retain source and explain retry.

## Conflict and offline model

Local and remote revisions tracked separately. Conditional revision update prevents stale writes; offer keep-local, keep-cloud, inspect or duplicate-as-new, never silently discard local edits. Queue explicit opt-in transfers offline with exponential backoff and stable IDs; no automatic audio upload. Show total estimated bytes before cloud backup. Browser connection type is not a reliable Wi-Fi guarantee. Disconnection preserves local projects and pending work.

## Required test evidence before phase completion

Authorized sign-in/out and session refresh; legitimate owner CRUD; cross-account RLS/Storage denial; private upload existence/size/hash; signed URL expiry; resumable interruption/retry; revision conflict; offline local work; account disconnect with pending transfer warning; no privileged secrets in client bundle. All tests currently **NOT RUN**. No migration or cloud integration code should be generated until the user connects and approves the proposal.
