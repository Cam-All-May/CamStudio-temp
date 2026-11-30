# Shared application identity and Supabase Auth domains

Status: domain inventory confirmed from the user's Cloudflare/Supabase dashboard screenshot, 30 November 2026.

## Application topology

The shared Supabase project is `adglpnjjavgohrriieme` (`Lanes-NoteLab-CamOS-CamStudio`). Despite the project display name, the user's confirmed identity boundary is:

| Application | Production origin | Identity boundary |
|---|---|---|
| LANES | https://lanes.uwon.workers.dev | Separate Better Auth today; planned migration to shared Supabase Auth |
| NoteLab | https://notelab.uwon.workers.dev | Shared Supabase Auth |
| CAM Studio | https://camstudio.uwon.workers.dev | Shared Supabase Auth |
| CAM OS | https://camos.uwon.workers.dev | Separate authentication / central operating system |

CAM OS is the user's central operating system and handles a different class of workflows and sensitive user information. It must NOT be added to this creative-app shared Auth allow-list or assumed to share its sessions. CAM OS's own authentication, session and secret-storage architecture must be reviewed independently. Never copy CAM OS session secrets, access tokens, or privileged credentials into these applications.

Cam Leinad's artist site/backend is also a separate application/backend and is not part of this three-site shared Auth configuration.

## Shared Auth URL Configuration

The shared Auth project currently serves NoteLab2 and CAM Studio. LANES still uses Better Auth and is not yet a member of this Supabase identity boundary. The Site URL should be a current shared-auth app, not CAM OS or LANES. Recommended fallback Site URL:

`https://camstudio.uwon.workers.dev`

The Site URL is only the fallback when an auth request does not supply a redirect target. Each application must explicitly set its own redirect target during sign-up, recovery and OAuth/passwordless flows.

Keep the NoteLab2 and CAM Studio exact root origins already shown in the dashboard, and add these path patterns for nested auth callback routes. Remove LANES from this Supabase allow-list until its authentication migration is complete:

```text
https://notelab.uwon.workers.dev/**
https://camstudio.uwon.workers.dev/**
```

Retain both the exact root entries and these origin-scoped wildcard entries; they are not a wildcard for all `workers.dev` sites. They allow nested callback routes on the two currently approved applications while excluding LANES (until migration), CAM OS and unrelated Workers sites. Supabase supports `**` as a globstar matching nested path segments. For stricter deployment-specific control, replace each pattern with the exact callback paths used by that app after inspecting its implementation.

Do not add `https://camos.uwon.workers.dev/**` to this shared project unless the user deliberately changes the identity boundary and completes a separate security review.

Local development: add only the exact localhost origin and port each app actually uses, with a path wildcard if needed. CAM Studio's Vite default is commonly `http://localhost:5173/**`, but verify the local dev port before adding it. Do not add broad localhost or provider-wide wildcards.

## Dashboard procedure

1. Open Supabase project `adglpnjjavgohrriieme` → Authentication → URL Configuration.
2. Change Site URL from `https://camos.uwon.workers.dev` to `https://camstudio.uwon.workers.dev`.
3. Keep/add the two current production Redirect URL entries above.
4. Remove the CAM OS origin if it appears in this shared project's redirect allow-list.
5. Save changes.
6. Test sign-up confirmation, password recovery and sign-in independently from NoteLab2 and CAM Studio. LANES requires a separate auth migration first.

This repository update documents the correct configuration; it does not change the Supabase dashboard. The connected Supabase tools available for this task can inspect database resources but do not expose an Auth URL Configuration write action.

## Required app behavior

Every app using this Supabase Auth project must pass its own origin explicitly as the redirect target for:
- Email sign-up confirmation (`emailRedirectTo`). CAM Studio now uses `window.location.origin` for its email confirmation redirect. NoteLab2 has also been updated to do this.
- Password recovery (`redirectTo`).
- OAuth or magic-link flows (`redirectTo`).

Email templates that construct confirmation links must use Supabase's `{{ .RedirectTo }}` when a redirect target is supplied, rather than always hardcoding `{{ .SiteURL }}`.

The shared Supabase project's Site URL is a fallback, not a way to identify which application initiated authentication.

## Identity and data isolation

Sharing the Auth project means one Supabase Auth user identity can be recognized by NoteLab2 and CAM Studio. It does NOT mean the applications should share unrestricted access to each other's data.

- Keep application data in app-specific tables and schemas.
- Enforce ownership and app-specific authorization with RLS.
- Keep Storage buckets private unless public distribution is intentional.
- Never trust client-supplied user IDs for ownership checks; use `auth.uid()`.
- Do not place service-role keys, database passwords or privileged secrets in Vite `VITE_*` variables.
- A shared Auth user is not an authorization grant to every application or every file.

## Verified CAM Studio runtime variables

CAM Studio currently reads only:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Both are public browser configuration values. Use the shared project's URL and publishable key. The legacy variable name `VITE_SUPABASE_ANON_KEY` is retained by the current code even when its value is a modern `sb_publishable_...` key.

No separate `VITE_LANES_*`, `VITE_NOTELAB_*`, or `VITE_CAMOS_*` variable is currently consumed by CAM Studio. Adding unused variables does not implement cross-app file transfer or API integration.

## Verification status

- Domain names above: confirmed by the user's screenshot.
- Shared-vs-separate identity boundary: confirmed by the user.
- Database schema and CAM Studio Storage policies: inspected read-only.
- Supabase Auth Site URL / Redirect URL dashboard changes: NOT performed by this repository update.
- Live cross-app sign-in and redirect tests: NOT RUN.
- Cross-app data sharing: not implied by shared authentication; requires explicit APIs/storage contracts and authorization checks.


## Corrected implementation reality

The original three-app shared-auth recommendation was premature. Repository inspection on 2026-11-30 established that LANES uses its own Better Auth server and brokered identity, while NoteLab2 and CAM Studio use Supabase Auth project `adglpnjjavgohrriieme`. Until LANES is migrated and its data/session ownership is reviewed, do not include its origin in this Supabase project's Redirect URLs or claim it has the same Supabase login. The current active shared-auth pair is NoteLab2 + CAM Studio. CAM OS remains separate.
