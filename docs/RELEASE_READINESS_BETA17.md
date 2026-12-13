# CAM Studio beta.17 — production release evidence

**Release:** `0.1.0-beta.17`  
**Release date:** 13 December 2026  
**Source repository:** `ClassicBrandCo/CamStudio`  
**Production mirror:** `Classic4440/CamStudio`  
**Worker:** `camstudio` — https://camstudio.uwon.workers.dev

## Scope

Beta.17 adds automated accessibility regression smoke checks:
- Visible buttons and links across all ten workspace routes must expose a detectable accessible name.
- Studio must accept keyboard Tab navigation into a visible, enabled control.
- Documentation distinguishes these narrow automated checks from full WCAG/manual accessibility acceptance.

No audio engine, recording, vocal preset, DSP, project persistence or CAMX format runtime behavior is intentionally changed.

## Source and CI evidence

- Source commit: `da4e37fa168e5f8f75b28f89742c687c175bdc5a`
- Source CI run: [49086955874](https://github.com/ClassicBrandCo/CamStudio/actions/runs/49086955874) — success.
- TypeScript, ESLint, unit tests, production build, artifact smoke and release metadata: PASS.
- Responsive/accessibility browser job: PASS, 14/14 tests.
- Coverage: ten workspace routes across ten Chromium viewport profiles from 320×640 through 3440×1440.
- npm audit in the responsive job: zero vulnerabilities.
- Production mirror main: exact same source commit, verified after fast-forward-only sync.

## Cloudflare deployment evidence

- Workers Build: `5c33a6d7-9562-49c9-b207-8f5c904fcece`
- Build outcome: success.
- Build source commit: `da4e37fa168e5f8f75b28f89742c687c175bdc5a`
- Worker version: 75
- Version ID: `47b9ff26-b6df-4f74-804d-6a9bd010a382`
- Deployment ID: `5f500798-1ab7-40c6-80d8-ac0d9c6c844c`
- Traffic allocation: 100%.
- Post-deployment live smoke: PASS — HTTP 200 app shell, version-matched JavaScript and CSS assets served.

## Acceptance boundary

Automated Chromium checks do not certify physical devices or complete accessibility conformance. The following remain NOT RUN:
- Full screen-reader review and announcements.
- Full keyboard-only traversal, logical focus order and visible focus treatment.
- WCAG contrast review and semantic review.
- Real Android/iOS touch, safe-area, browser-chrome, rotation and virtual-keyboard checks.
- Real Windows Edge/Chrome checks at OS scaling settings.
- Microphone permissions, device switching, monitoring latency, playback, export and CAMX restore with physical audio hardware and human listening.

These are still required before claiming full device, audio or accessibility acceptance.
