# CAM Studio beta.15 — release evidence

**Release:** `0.1.0-beta.15`  
**Status:** Deployed and live; manual device acceptance remains outstanding.

## Source and production identity

- Source: `ClassicBrandCo/CamStudio:main`
- Production mirror: `Classic4440/CamStudio:main`
- Beta.15 runtime release commit: `958e07f47a91493ee89e7f6b2bce81ba46b4c44d`.
- A subsequent documentation-only closeout was also synchronized through the same source-to-mirror pipeline. Use the latest `main` refs and Cloudflare build metadata for the current deployment SHA rather than treating the runtime commit as the current repository head.
- Runtime release GitHub Actions run: [49073585905](https://github.com/ClassicBrandCo/CamStudio/actions/runs/49073585905).
- Documentation closeout GitHub Actions run: [49073815475](https://github.com/ClassicBrandCo/CamStudio/actions/runs/49073815475); all checks, mirror sync and live smoke passed.
- Pull request: [#6](https://github.com/ClassicBrandCo/CamStudio/pull/6)

## CI evidence

PASS:
- Release version and lockfile metadata validation.
- TypeScript typecheck.
- ESLint.
- Unit tests.
- Vite production build.
- Generated artifact smoke test.
- Offline service-worker and manifest verification.
- Fast-forward-only transfer of the exact approved commit to the production mirror.
- Post-deployment live HTTP, app-shell, JavaScript, CSS and version smoke test.

## Cloudflare deployment

- Account: `Cam`
- Worker: `camstudio`
- URL: https://camstudio.uwon.workers.dev
- Workers Build: `9aca86c7-21c4-4ca4-8a28-6e44b07c0162`
- Build outcome: success.
- Build commit: `958e07f47a91493ee89e7f6b2bce81ba46b4c44d`
- Build command: `npm run build && node scripts/smoke-build.mjs`
- Deploy command: `npx --yes wrangler@4.173.1 deploy`
- Runtime release Worker version: 65 (`9e2dea1a-304e-466e-940f-b70e91d0a7bc`), 100% traffic.
- Documentation closeout build: `b7f3979c-d8fe-4268-81c9-e14090abd3a0`, successful; Worker version 66 (`343ac638-7ecb-4592-88cf-c519ce580dda`) received 100% traffic.

Cloudflare invocation logs and traces are enabled and persisted, with 10% head sampling and query-string redaction. The same configuration is committed in `wrangler.jsonc`.

## Security and build-toolchain findings

- npm audit: zero vulnerabilities across all severities.
- Wrangler is pinned to `4.173.1`.
- The beta.14 Vite native config-loader warning was caused by extensionless local TypeScript imports. Beta.15 adds explicit `.ts` extensions. The beta.15 Cloudflare log contains no repeat of that warning.
- npm still emits upstream deprecation notices for `crypto-js`, `three-mesh-bvh`, `recharts`, ESLint and `node-domexception`. These are not npm vulnerability findings. Replacements and major upgrades are separate maintenance work and must be usage-checked and regression-tested before changing production dependencies.

## Acceptance boundaries

NOT RUN:
- Physical Android/iOS recording, playback and device-loss acceptance.
- Windows desktop browser acceptance across laptop, standard desktop and ultrawide viewports.
- Accessibility keyboard/screen-reader review.
- Human listening review of recording, monitoring, vocal chains, export and CAMX restore.

APK and OTA packaging remain paused. A successful web CI/deployment does not imply these manual acceptance checks passed.
