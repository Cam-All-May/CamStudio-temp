# CAM Studio beta.14 — Release readiness and deployment evidence

**Target release:** `0.1.0-beta.14`  
**Status:** Candidate; production release is not complete until the main-branch CI, mirror synchronization, Cloudflare build, and live-bundle smoke test all pass.

## Repository and deployment ownership

- **Source and verification:** `ClassicBrandCo/CamStudio`, branch `main`.
- **Production mirror:** `Classic4440/CamStudio`, branch `main`.
- **Production runtime:** Cloudflare Worker `camstudio` in the `Cam` Cloudflare account, served at `https://camstudio.uwon.workers.dev`.
- Source CI validates the source commit before transferring that exact commit to the production mirror. The mirror is not a second development repository.
- Cloudflare Workers Builds watches the production mirror. GitHub Actions does not run Wrangler deployment itself.

## Dependency and supply-chain remediation

The beta.13 build audit reported 11 advisories, including one critical and five high findings. The beta.14 dependency refresh removed the unused `jspdf` and `xlsx` dependencies; the source code build did not require either package. The unused Tailwind typography package was also removed because `tailwind.config.ts` has no typography plugin configured.

The supported dependency set was updated and regression-tested:

- React Router DOM `7.18.7`
- Zod `4.6.7` and `@hookform/resolvers` `7.0.15`
- Vite `8.4.2` and `@vitejs/plugin-react` `6.3.1`
- Wrangler `4.173.1`, pinned exactly in `devDependencies` and `package-lock.json`
- npm overrides pin patched `tar` `8.1.7` and `postcss-selector-parser` `6.1.5`

The Zod 4 migration updates the comp dialog form typing to distinguish `z.input` from `z.output`; coerced numeric fields remain numbers in the validated submit payload.

**Verified in the dependency-refresh workflow:** npm audit reports **0 info, 0 low, 0 moderate, 0 high, and 0 critical vulnerabilities**. TypeScript, ESLint, the Node test suite, the Vite production build, and the generated-artifact smoke test passed. The release CI repeats these checks against the final beta.14 commit.

## Build-artifact smoke checks

`scripts/smoke-build.mjs` verifies the production `dist` output rather than relying on a successful Vite exit code alone. It checks:

- the built application entry point, favicon, offline service worker, and PWA manifest;
- that the entry point references built JavaScript and CSS assets that actually exist;
- that the manifest has app identity and icons;
- that the service worker contains the CAM Studio precache namespace.

The source CI runs this check after `vite build`. Cloudflare Workers Builds runs the same check as part of its configured build command:

```sh
npm run build && node scripts/smoke-build.mjs
```

## Cloudflare production configuration

The Worker deployment command is pinned to:

```sh
npx --yes wrangler@4.173.1 deploy
```

The pin is also committed in the application dependency manifest and lockfile, so the build tool is reproducible in both the repository and Cloudflare build environment.

Worker observability is enabled and verified through the Cloudflare API:

- persistent invocation logs enabled;
- persistent traces enabled;
- 10% head sampling for requests, logs, and traces;
- query strings redacted from logs and traces.

The matching `observability` configuration is committed in `wrangler.jsonc`, so a future Worker upload retains the settings rather than relying only on a one-time dashboard/API change.

## Post-deploy live smoke test

After the exact source commit is pushed to `Classic4440/CamStudio:main`, the source workflow waits for Cloudflare Workers Builds and checks the live Worker for:

1. HTTP 200 from the application root;
2. the application root element in the returned HTML;
3. HTTP 200 for the referenced JavaScript and CSS assets;
4. the expected beta.14 version string in the served JavaScript bundle.

The check retries for up to ten minutes to allow the Cloudflare build and deployment to complete. A successful source CI run alone is not treated as proof of a successful Cloudflare deployment.

The live URL was not directly readable through the current web inspection client during this audit. The new GitHub Actions live smoke test is the authoritative runtime check for this release and must pass before beta.14 is marked deployed.

## Historical Cloudflare build review

The inspected Cloudflare build history contained 103 records: 59 successful, 8 failed, and 36 skipped.

The skipped records inspected had no initialization or running timestamp. Several were grouped around rapid successive pushes and stopped at the same time as a later build. Cloudflare's build-detail response did not expose a specific skip reason, so they are recorded as **not executed**, not reclassified as successful or as deployment failures. They do not require blind retries: the release gate is the newest exact production-mirror commit and its resulting build/deployment.

The eight historical failures were associated with earlier configuration states: stale/deleted build-token use, invalid `_redirects` loops, and a Vite auto-configuration incompatibility. The active production build token is the currently configured `CamStudio Workers Builds - 2026-12-09 23:09`; no token value is stored in this document.

## Explicitly not claimed

- The beta.14 production deployment is **not** complete until the final main-branch CI, mirror sync, Cloudflare build, and live smoke test have all passed.
- No physical Android device, Windows device, accessibility, microphone, or audio-listening acceptance is claimed by this release-engineering check.
- Android APK and OTA packaging remain paused and are not part of beta.14.
- A passing web build does not replace manual recording, playback, import/export, and real-device regression testing.
