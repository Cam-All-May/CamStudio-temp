# CAM Studio 0.1.0-beta.19 — production release evidence

**Release date:** 13 December 2026  
**Worker:** [camstudio.uwon.workers.dev](https://camstudio.uwon.workers.dev)  
**Release scope:** dependency maintenance only; no application source or audio behavior changes.

## Source and production identity

- Pull request: [ClassicBrandCo/CamStudio#19 — remove unused crypto-js](https://github.com/ClassicBrandCo/CamStudio/pull/19).
- Current source and production mirror commit: `3852b5f91955c8fc2e58c18f6b9047a962218a0e`.
- `ClassicBrandCo/CamStudio:main` and `Classic4440/CamStudio:main` are identical.
- Release flow: source CI → fast-forward-only production mirror → Cloudflare Workers Builds. APK/OTA packaging remains paused.

## Dependency and security evidence

- Removed unused direct dependency `crypto-js@4.2.0`.
- Source scan: no `crypto-js` or `CryptoJS` references across 150 tracked TypeScript/JavaScript source, script, test and configuration files.
- `crypto-js` is absent from `package.json` and the regenerated `package-lock.json`.
- Source CI run `49089483512` passed `npm audit --audit-level=low` with **zero vulnerabilities**.
- Remaining dependency deprecation notices are tracked separately; they are not npm vulnerability findings.

## Automated verification

- GitHub Actions run: `49089483512` — TypeScript, ESLint, unit tests, Vite production build, artifact smoke, offline-worker checks, release metadata and production sync all passed.
- Playwright Chromium: **18/18 passed**.
- Responsive coverage: ten workspace routes across the existing phone, tablet, Windows laptop, desktop, ultrawide and 5K viewport profiles.
- Synthetic microphone capture/commit and keyboard/accessibility smoke checks passed. These do not replace physical device or full WCAG acceptance.

## Cloudflare production evidence

- Workers Build: `9078d1c4-1486-4c1b-a499-d7a34d8d0fe0` — `build_outcome: success`.
- Built commit: `3852b5f91955c8fc2e58c18f6b9047a962218a0e`.
- Worker version: **81**, version ID `bd93f35a-71a8-46da-b56c-b4c13f521cc8`, deployed at **100% traffic**.
- Production sync job passed live HTML, versioned JavaScript and CSS smoke checks.
- Worker logs and traces are enabled with 10% head sampling and query-string redaction.

## Manual acceptance still outstanding

Physical Android/iOS, actual Windows 100–200% scaling and input, tablet rotation, full screen-reader traversal, measured contrast, physical microphone/device switching, headphone monitoring latency, playback/export and CAMX restore listening tests remain manual gates.
