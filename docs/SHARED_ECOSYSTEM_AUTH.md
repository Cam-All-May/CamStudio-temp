# CAM ecosystem identity and domain boundaries

Status: repository audit on 2026-11-30. Production origins confirmed by the owner.

## Production applications

| Application | Production origin | Current identity implementation |
|---|---|---|
| LANES | https://lanes.uwon.workers.dev | App-local Better Auth + brokered identity; migration to shared Supabase is pending |
| NoteLab2 | https://notelab.uwon.workers.dev | Supabase Auth project `adglpnjjavgohrriieme` |
| CAM Studio | https://camstudio.uwon.workers.dev | Supabase Auth project `adglpnjjavgohrriieme` |
| CAM OS | https://camos.uwon.workers.dev | Separate app-local Better Auth / owner identity boundary |

CAM OS is the central private operating system. Its owner session, vault, authenticator codes and privileged workflows must remain isolated. Never add its origin to the creative-app Supabase Auth allow-list or copy its session credentials into another app.

Cam Leinad's artist site/backend is separate and is not part of this shared Supabase Auth group.

## Current Supabase Auth URL configuration

The shared Supabase Auth project currently serves **NoteLab2 and CAM Studio only**. LANES is not yet using this Supabase Auth project: its source currently runs Better Auth at same-origin `/api/auth/*`, backed by its own configured database and federated through the Grok identity broker.

Recommended Site URL fallback:

`https://camstudio.uwon.workers.dev`

Allowed production Redirect URL patterns for the current Supabase Auth members:

```text
https://notelab.uwon.workers.dev/**
https://camstudio.uwon.workers.dev/**
```

Retain exact root origins as needed. Remove LANES from this Supabase allow-list until its migration is implemented. Do not add:

```text
https://camos.uwon.workers.dev/**
```

The Site URL is only the fallback when an auth request does not supply a redirect target. Each application using this Supabase project must pass its own origin explicitly for email confirmation, password recovery and OAuth/magic-link flows.

The user's dashboard screenshot showed CAM OS as Site URL and three exact redirect origins (LANES, NoteLab, CAM Studio). The Site URL should be changed from CAM OS to CAM Studio. The LANES redirect should be removed until the app's authentication migration is complete. The NoteLab and CAM Studio redirects should remain.

## Current code behavior and migration blockers

### CAM Studio
- Reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- Sign-up email confirmation now targets `window.location.origin`.
- Current production Supabase project URL is `https://adglpnjjavgohrriieme.supabase.co`.

### NoteLab2
- Uses the same Supabase project.
- Sign-up confirmation now targets `window.location.origin`.
- Current sign-in UI maps usernames to synthetic addresses (`<username>@notelab.com`). This is not a deliverable email address and is not yet a compatible common credential contract with CAM Studio's email/password flow. Do not claim a fully unified account experience until this is redesigned and tested.

### LANES
- Current source uses Better Auth, not the shared Supabase Auth client.
- It has an app-local Better Auth server/session and brokered OAuth identity.
- Adding the LANES domain to Supabase Redirect URLs does not migrate its identity or session.
- Migration requires a deliberate plan for sign-in providers, user ID mapping, server-side session verification, database ownership, RLS and existing user data. Do not replace its auth runtime with a shallow URL/config change.

### CAM OS
- Separate central operating system and separate identity/session boundary.
- Do not share its privileged sessions or include its origin in the creative-app redirect allow-list.

## Data and secret boundaries

- Shared Supabase Auth does not grant cross-app access to tables, Storage objects or APIs.
- Keep app-specific data access protected by RLS and least-privilege server APIs.
- Keep private Storage buckets private.
- Never put service-role keys, database passwords or privileged credentials in Vite `VITE_*` variables.
- Cross-app file transfer must use explicit scoped APIs or signed URLs, not copied browser tokens.

## Dashboard procedure

1. Open project `adglpnjjavgohrriieme` → Authentication → URL Configuration.
2. Set Site URL to `https://camstudio.uwon.workers.dev` (fallback only).
3. Keep/add `https://notelab.uwon.workers.dev/**` and `https://camstudio.uwon.workers.dev/**`.
4. Remove `https://lanes.uwon.workers.dev` until LANES migration is complete.
5. Keep CAM OS out of this allow-list.
6. Test signup confirmation, recovery and sign-in separately on NoteLab2 and CAM Studio.

The repository changes document the configuration but do not mutate Supabase Auth URL settings. The available connected Supabase actions are read-only for this Auth URL Configuration. Live confirmation and cross-app login tests remain outstanding.

## Status summary

- Production URLs: owner-confirmed.
- Supabase project and current NoteLab2/CAM Studio usage: inspected.
- LANES Better Auth architecture: inspected from active repository.
- CAM OS separate identity boundary: owner-confirmed and documented.
- Supabase dashboard writes: pending user action.
- LANES migration to Supabase Auth: not implemented.
- NoteLab username/email identity unification: not implemented.
- Live cross-app sign-in verification: not run.


A shared Supabase user identity means the same credentials can authenticate against both NoteLab2 and CAM Studio. It does not automatically create a browser-wide SSO session across separate origins; each app maintains its own browser session and may require a separate sign-in. Legacy NoteLab synthetic-email accounts are excluded from the new-account compatibility until migrated.
