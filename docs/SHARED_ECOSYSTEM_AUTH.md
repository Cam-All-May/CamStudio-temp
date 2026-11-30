# CAM ecosystem identity and domain boundaries

Status: implementation update 2026-11-30. Production origins confirmed by the owner and repository code inspected.

## Production applications

| Application | Production origin | Identity implementation |
|---|---|---|
| LANES | https://lanes.uwon.workers.dev | Shared Supabase Auth project `adglpnjjavgohrriieme`; Better Auth/Grok remains for platform gate and connector integration |
| NoteLab2 | https://notelab.uwon.workers.dev | Shared Supabase Auth project `adglpnjjavgohrriieme` |
| CAM Studio | https://camstudio.uwon.workers.dev | Shared Supabase Auth project `adglpnjjavgohrriieme` |
| CAM OS | https://camos.uwon.workers.dev | Separate private operating-system identity/session boundary |

Cam Leinad's public artist site and backend are separate and are not part of this shared Supabase Auth group.

## Shared Supabase Auth URL configuration

Recommended fallback Site URL:

`https://camstudio.uwon.workers.dev`

Allowed production Redirect URL patterns:

```text
https://lanes.uwon.workers.dev/**
https://notelab.uwon.workers.dev/**
https://camstudio.uwon.workers.dev/**
```

Retain exact root origins if desired. Do not add CAM OS:

```text
https://camos.uwon.workers.dev/**
```

The Site URL is only the fallback when an auth request does not supply a redirect target. Each application passes its own origin for email confirmation and password recovery.

The earlier instruction to remove LANES from the allow-list is superseded: LANES now has a Supabase Auth account control and requires its own redirect entry. Supabase dashboard URL settings still require manual verification; repository pushes do not change the dashboard.

## Application configuration

All three creative applications use the same Supabase project URL:

`https://adglpnjjavgohrriieme.supabase.co`

LANES requires these Cloudflare build variables:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY` (preferred) or `VITE_SUPABASE_ANON_KEY` (legacy fallback)

NoteLab2 and CAM Studio also use their public Supabase URL and publishable/legacy anon key. Never put a service-role key, secret API key, database password, OAuth client secret, or privileged credential in a `VITE_*` variable.

## Authentication behavior and limitations

### LANES
- Added an email/password account control in the production navigation.
- New sign-ups attach a username as user metadata and redirect email confirmation to `window.location.origin`.
- Password recovery also redirects to the current origin.
- Project ownership helpers use the verified Supabase Auth user ID.
- The Better Auth/Grok integration remains for platform gate identity and connector access; it is not the shared creative-app identity.
- The DAW controller syncs versioned project manifests to `lanes_projects` with optimistic revisions and a 15-second idle debounce plus explicit manual sync. Original audio remains local by default; users can explicitly upload/download audio through the private `creative-shared-assets` bucket and `creative_shared_assets` table, with a transfer-size confirmation.

### NoteLab2
- New sign-ups use a real email plus a separate username.
- Email sign-in accepts the real email; legacy username-derived accounts remain supported through their old synthetic email convention.
- Legacy users need a deliberate account-link/migration path before they become the same Supabase identity as an existing CAM Studio or LANES account.

### CAM Studio
- Sign-up confirmation explicitly targets the current app origin.
- Its cloud integration uses the shared project, with RLS-protected per-user project/asset records.

## Identity vs browser SSO

The same Supabase Auth project means the same user credentials and user ID can be used across LANES, NoteLab2 and CAM Studio. It does not automatically create a shared browser cookie/session across different domains; each app keeps its own browser session and may require sign-in separately.

## CAM OS security boundary

CAM OS is the central private operating system. Its owner session, vault, authenticator codes and privileged workflows remain isolated. Never add its origin to the creative apps' Supabase Auth redirect allow-list, reuse its session credentials, or expose its privileged data to the creative apps.

The owner desk may orchestrate app links and file hand-offs only through explicit, scoped APIs and least-privilege authorization.

## Database and storage boundaries

- Shared Supabase Auth does not grant cross-app access to tables, Storage objects or APIs.
- Every exposed table must retain RLS and per-user ownership policies.
- Private audio buckets remain private. New CAM Studio cloud media is stored in the shared private `creative-shared-assets` bucket and indexed in `creative_shared_assets`; legacy `cam-studio-media` objects are migrated on the next explicit cloud save.
- Cross-app file transfer must use explicit scoped APIs or signed URLs, not copied browser tokens.
- Do not use user-editable `user_metadata` for authorization decisions; use `auth.uid()`, RLS ownership, or trusted server-side authorization.

## Verification status

- Repository account-control changes: pushed to LANES main.
- NoteLab2 and CAM Studio latest CI runs: passed.
- LANES required typecheck/lint/build workflow: current verification run pending.
- Supabase project: active and database schema inspected.
- Two public SECURITY DEFINER functions: execution revoked from anon/authenticated and verified.
- Supabase Auth URL dashboard: still needs LANES redirect restored and live confirmation tested.
- Shared sign-in across the three apps: code path is implemented for LANES + existing NoteLab2/CAM Studio, but live cross-app credential verification has not yet been performed.
- LANES project manifest sync and explicit audio transfer are wired to the DAW controller; live browser/device verification remains outstanding.


## Shared database security maintenance

The shared Supabase project has applied and versioned migrations for internal SECURITY DEFINER function execution restrictions, LANES owner-policy optimization, and consolidation of duplicate/inefficient RLS policies across the creative-app tables. The latest advisor scan reports no warning-level RLS-init-plan or duplicate-policy findings. One dashboard-level warning remains: leaked-password protection is disabled; enable it under Authentication → Settings → Password Security.


For confirmation and password-recovery email templates, use Supabase's `{{ .RedirectTo }}` value for the destination instead of hardcoding `{{ .SiteURL }}`. The applications explicitly supply `emailRedirectTo` / `redirectTo` for their own origin; the dashboard allow-list must permit each origin. Verify the rendered links before considering the redirect setup complete.


## Cross-app file storage foundation

The shared project now has a private `creative-shared-assets` bucket (150 MiB/object) and owner-scoped `creative_shared_assets` metadata table. Storage object paths are rooted under the Supabase Auth user UUID; RLS applies to both metadata and object operations. This is a common storage foundation for LANES, NoteLab2 and CAM Studio. LANES now uploads and restores its project audio through this bucket and records asset metadata. NoteLab2 and CAM Studio still need adapters that register their own exports/media in the shared library, plus shared-library browsing/import UI, before cross-app transfer is complete. CAM OS remains excluded.
