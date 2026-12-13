# CAM Studio 0.1.0-beta.17 — release readiness

**Release date:** 13 December 2026  
**Release scope:** automated accessibility smoke coverage and release-gate hardening. No audio-engine, recording, vocal DSP, preset, persistence or CAMX runtime behavior was intentionally changed.

## Source and CI evidence

- Source repository: `ClassicBrandCo/CamStudio`
- Source commit: `da4e37fa168e5f8f75b28f89742c687c175bdc5a`
- GitHub Actions run: [49086955874](https://github.com/ClassicBrandCo/CamStudio/actions/runs/49086955874)
- TypeScript, ESLint, unit tests, production build, artifact smoke, offline-worker verification and release metadata: PASS.
- Responsive/accessibility acceptance: PASS, 16/16 Playwright tests.
- The suite covers ten workspace routes across ten viewport profiles from 320px phone width through 3440px ultrawide.
- Visible buttons and links expose detectable accessible names across all ten routes.
- Keyboard Tab reaches a visible, enabled control in Studio.
- `npm audit --audit-level=low`: PASS, zero vulnerabilities.

## Production promotion evidence

- Production mirror: `Classic4440/CamStudio:main`
- Exact source/mirror commit: `da4e37fa168e5f8f75b28f89742c687c175bdc5a` (identical).
- Cloudflare Workers Build: `5c33a6d7-9562-49c9-b207-8f5c904fcece`
- Build outcome: success.
- Worker: `camstudio`
- Worker version: 75
- Version ID: `47b9ff26-b6df-4f74-804d-6a9bd010a382`
- Traffic allocation: 100%.
- Post-deployment live HTTP, versioned JavaScript and CSS smoke: PASS through the source CI promotion job.
- Production URL: https://camstudio.uwon.workers.dev

## Dependency warnings

The build still reports upstream deprecation notices for `crypto-js`, `node-domexception`, `three-mesh-bvh`, `recharts` and `eslint`. They are not npm audit vulnerability findings. See [DEPENDENCY_MAINTENANCE.md](DEPENDENCY_MAINTENANCE.md) for their exact dependency paths, usage and safe remediation plan.

## Acceptance boundaries — NOT RUN

- Physical Android and iOS touch, safe-area, browser-chrome, rotation and virtual-keyboard testing.
- Windows Edge/Chrome on real hardware and OS scaling settings.
- Real microphone permission, device switching, monitoring, playback, latency, WAV export and CAMX restore.
- Full keyboard-only traversal, screen-reader announcements, focus visibility, contrast and manual WCAG review.
- Human listening tests for vocal presets, monitoring and mix output.

Passing browser automation must not be represented as physical-device, audio-hardware or WCAG certification.
