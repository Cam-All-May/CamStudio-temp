# CAM Studio beta.16 — release evidence

**Release:** 0.1.0-beta.16  
**Status:** Deployed and live. Manual device/audio/accessibility acceptance remains outstanding.

## Source and production identity

- Source repository: ClassicBrandCo/CamStudio
- Production mirror: Classic4440/CamStudio
- Runtime release commit: 2fb05a56c70aafe8d0b8f1a41e02a3c8b7c8fae3
- Pull request: https://github.com/ClassicBrandCo/CamStudio/pull/7
- Main CI run: https://github.com/ClassicBrandCo/CamStudio/actions/runs/49075271764
- The exact runtime release commit was synchronized to the production mirror. The subsequent documentation closeout is also gated through the same main CI/mirror/Cloudflare pipeline; use the current main refs for the latest shared head.

## CI and responsive acceptance

PASS:
- Release SemVer, package-lock root version and changelog validation.
- TypeScript, ESLint, unit tests, Vite production build and generated-artifact smoke.
- Offline service-worker and manifest verification.
- E2E TypeScript check and ESLint coverage for Playwright sources.
- npm audit at low severity: zero vulnerabilities.
- Chromium responsive suite: 14/14 tests passed.
- Exact production mirror fast-forward and post-deployment live HTTP/version/JavaScript/CSS smoke.

## Browser viewport coverage

The 14-test suite covered all ten workspace routes at all ten viewport profiles:
- 320 × 640, 360 × 800, 390 × 844, 430 × 932
- 768 × 1024, 1024 × 768, 1366 × 768
- 1920 × 1080, 2560 × 1440, 3440 × 1440

Assertions covered document/workspace horizontal overflow, sidebar widths at the 768px and 1024px breakpoints, phone-only Record/Settings controls, tablet/desktop import/export controls, Record/Settings tab interaction, no getUserMedia call during route loading, and reduced-motion animation behavior.

The first run identified a 349px min-content width in Studio on small phones. The fix added min-width containment to the Studio flex layout, compact mobile transport controls, and a touch-scrollable timeline toolbar. All phone profiles passed on the subsequent run.

## Cloudflare deployment

- Account: Cam
- Worker: camstudio
- URL: https://camstudio.uwon.workers.dev
- Build ID: d38195fc-0db5-4135-a910-a7d5a3f4c52b
- Build commit: 2fb05a56c70aafe8d0b8f1a41e02a3c8b7c8fae3
- Build outcome: success
- Build command: npm run build && node scripts/smoke-build.mjs
- Deploy command: npx --yes wrangler@4.173.1 deploy
- Runtime release version: 70, initially allocated 100% traffic.
- Documentation closeout build: `10ad875c-4b59-443e-a56b-63c2f1dd3b33` (commit `a2337aef5e9377c6042f386e49c4907dae8cc3cf`), outcome success.
- Latest Worker version after closeout: 71; version ID `fdbddc85-54af-4adf-aa84-3251ce1b64b3`; traffic allocation 100%.

Invocation logs and traces remain enabled and persisted, with 10% sampling and query-string redaction.

## Dependency and build status

- npm audit: zero vulnerabilities.
- Wrangler pinned at 4.173.1.
- Vite 8 native config-loader extension warning remains resolved.
- Upstream deprecation notices for node-domexception, crypto-js, three-mesh-bvh, recharts and ESLint remain non-blocking maintenance work. These are not vulnerability findings and need usage/compatibility review before replacement or major upgrades.

## Acceptance boundaries

NOT RUN:
- Physical Android/iOS touch, safe-area, rotation and browser-chrome acceptance.
- Actual Windows Edge/Chrome across real laptop/desktop scaling and input devices.
- Screen-reader, keyboard-only, focus order and contrast review.
- Real microphone permissions, device switching, monitoring, latency, playback, export, CAMX restore and human listening review.

A green Chromium viewport suite is not proof of physical-device, Windows-native, accessibility or audio-hardware acceptance. APK and OTA packaging remain paused.
