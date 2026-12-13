# CAM Studio beta.18 — production release evidence

**Release:** `0.1.0-beta.18`  
**Release date:** 13 December 2026  
**Worker:** [camstudio.uwon.workers.dev](https://camstudio.uwon.workers.dev)  
**Cloudflare account:** Cam (`uwon.workers.dev`)

## Source and production identity

- Implementation PR: [ClassicBrandCo/CamStudio#17](https://github.com/ClassicBrandCo/CamStudio/pull/17).
- Beta.18 runtime merge commit: `6ea9a7690905d1dfa42f79e700cc49126e2e733c`.
- Follow-on test/documentation commit: `42a3eda2c0586eb59a40924e490bc94afd09dbfb`.
- Current `ClassicBrandCo/CamStudio:main` and `Classic4440/CamStudio:main` both point to the follow-on commit above. It is a descendant of the beta.18 runtime merge commit and contains the release's verification additions.
- Release flow remains source CI → fast-forward-only production mirror → Cloudflare Workers Builds. APK/OTA packaging remains paused.

## Automated verification

- GitHub Actions run: `49088256515` — all jobs passed, including TypeScript, ESLint, unit tests, production build, artifact smoke, offline-worker checks, release metadata validation and production mirror/live verification.
- Playwright Chromium: **18/18 passed**.
- Responsive matrix: ten workspace routes at eleven viewport profiles: 320×640, 360×800, 390×844, 430×932, 768×1024, 1024×768, 1366×768, 1920×1080, 2560×1440, 3440×1440 and 5120×2880.
- Accessibility smoke: visible buttons/links have detectable accessible names; keyboard Tab reaches a visible, enabled Studio control. This is not a full WCAG audit.
- Audio-browser smoke: Chromium fake microphone successfully arms a track, captures a dry take, stops, decodes and commits a local take. This is synthetic input, not physical-device audio acceptance.
- Dependency audit: `npm audit --audit-level=low` — zero vulnerabilities.

## Cloudflare production evidence

- Workers Build: `6337fa6b-74bf-40ab-9bbb-bf993f8808ca` — `build_outcome: success`.
- Source commit built: `42a3eda2c0586eb59a40924e490bc94afd09dbfb`.
- Worker version: **79**, version ID `ba8c8cdf-35c3-46ae-af0f-08fa0eb3d359`, deployed at **100% traffic**.
- Observability: Worker logs and traces are enabled; current settings retain 10% head sampling and query-string redaction.
- GitHub production-sync job passed its live check for the application HTML, versioned JavaScript and CSS assets.

## Visual-system changes

- Theme-aware shared tokens for control/card/panel geometry, elevation, motion timing and keyboard focus.
- Consistent shared styling for surfaces, buttons, icon controls, form fields, navigation, dialogs and notifications.
- Ten existing themes retained.
- Explicit reduced-motion, reduced-transparency and forced-colors behavior.
- 5K viewport acceptance added without horizontal overflow across all ten routes.

## Manual acceptance still outstanding

- Physical Android and iOS touch, safe areas, rotation and browser chrome.
- Windows Edge/Chrome on real hardware at 100–200% scaling, with mouse and keyboard.
- Physical tablet rotation and real ultrawide/5K display review.
- Full keyboard traversal, screen-reader announcements and measured contrast review.
- Physical microphone selection/switching, headphone monitoring, latency, playback, export and CAMX restore listening tests.

A green automated run does not certify these manual checks. No audio engine or project-data behavior was intentionally changed in beta.18.
