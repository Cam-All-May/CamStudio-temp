# CAM Studio beta.14 — Release readiness and deployment evidence

**Target release:** `0.1.0-beta.14`  
**Status:** Deployed and verified on 12 December 2026. The source CI, exact mirror synchronization, Cloudflare build, 100% Worker deployment and live-bundle smoke test all passed.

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

**Live smoke test PASS:** GitHub Actions run `48989228694` received HTTP 200 from the Worker root, verified the root application element, fetched the referenced JavaScript and CSS assets with HTTP 200, and confirmed the served JavaScript contains `0.1.0-beta.14`. The test passed on attempt 7 (after six polling intervals).

## Historical Cloudflare build review

The inspected Cloudflare build history before beta.14 contained 103 records: 59 successful, 8 failed, and 36 skipped. Beta.14 adds one successful build (104 records total at release completion).

The skipped records inspected had no initialization or running timestamp. Several were grouped around rapid successive pushes and stopped at the same time as a later build. Cloudflare's build-detail response did not expose a specific skip reason, so they are recorded as **not executed**, not reclassified as successful or as deployment failures. They do not require blind retries: the release gate is the newest exact production-mirror commit and its resulting build/deployment.

The eight historical failures were associated with earlier configuration states: stale/deleted build-token use, invalid `_redirects` loops, and a Vite auto-configuration incompatibility. The active production build token is the currently configured `CamStudio Workers Builds - 2026-12-09 23:09`; no token value is stored in this document.

## Final beta.14 deployment evidence

- Initial beta.14 promotion commit in both `ClassicBrandCo/CamStudio:main` and `Classic4440/CamStudio:main`: `308dd3d1d2c3e1f733f37d5b304477a4c5e20e99`; the exact fast-forward-only sync succeeded. Later documentation-only evidence commits are also transferred by the same source CI gate and do not change the beta.14 application bundle.
- GitHub Actions run `48989228694`: overall **success**, including version validation, TypeScript, ESLint, unit tests, production build, artifact smoke test, offline-worker check, mirror sync and live smoke test.
- Cloudflare Workers Build `45be0357-56f3-49c5-bb03-088da2e37b1b`: **success**, triggered from the exact mirror SHA.
- Initial beta.14 Worker version `3224e8fa-547b-4457-954a-382b43a1af2e`: **100% traffic** immediately after the first promotion. Subsequent documentation-only promotions can create a newer Worker version with the same beta.14 bundle.
- Cloudflare build ran `npm run build && node scripts/smoke-build.mjs`, then `npx --yes wrangler@4.173.1 deploy`; both commands completed successfully.
- Cloudflare build audit: 662 packages audited, **0 vulnerabilities**.
- Worker observability was verified after deployment: persistent invocation logs and traces enabled, 10% sampling, query strings redacted.

## Remaining maintenance warnings (not release blockers)

The successful Cloudflare build still reports upstream deprecation/support warnings for `crypto-js@4.2.0`, `three-mesh-bvh@0.7.8`, `recharts@2.15.4`, `eslint@9.39.5`, and transitive `node-domexception@1.0.0`. These are not npm audit vulnerabilities and did not fail the build. Track migration/upgrade work separately; do not force major UI/chart/3D dependency changes into this deployed beta.14 patch.

Vite 8 also reports a non-fatal native config-loader warning for extensionless imports in `vite.config.ts`; production build and deployment completed successfully. This can be cleaned up in a later maintenance patch.

## Explicitly not claimed

- The beta.14 production deployment is **not** complete until the final main-branch CI, mirror sync, Cloudflare build, and live smoke test have all passed.
- No physical Android device, Windows device, accessibility, microphone, or audio-listening acceptance is claimed by this release-engineering check.
- Android APK and OTA packaging remain paused and are not part of beta.14.
- A passing web build does not replace manual recording, playback, import/export, and real-device regression testing.
