# CAM Studio changelog

Versions follow [RELEASE_VERSIONING_STANDARD.md](RELEASE_VERSIONING_STANDARD.md). Entries say what was verified and what was not.

## 0.1.0-beta.1 — 6 December 2026

First version recorded under the release standard (`package.json` previously carried the `0.0.0` placeholder).

### Added
- **Live recording wave.** A waveform moves behind the recording panel while a take is running (Bars, Ribbon or Pulse; the "Wave" tag switches and remembers the style). It is absolutely positioned, so the layout does not move. The mic circle pulses with the input level and a one-line mood message reacts to quiet, hot and clipping input. Throttled in Low-power mode and with reduced motion.
- **Android app.** Capacitor 8 project (`com.camleinad.camstudio`), microphone permission, Android auto-backup off, CAM icons and splash, fixed debug signing key, and the `Android APK` workflow that publishes `CAM-Studio-debug.apk` to the `android-latest` pre-release. See [ANDROID.md](ANDROID.md).
- **Build identity.** App name, version, channel, commit SHA, CI run number and UTC build time are injected at build time (`vite.config.ts`) and shown in Settings → diagnostics and in the diagnostics export. This replaces the hand-typed "CAM Studio 0.1" label.

### Changed
- The service worker is not registered inside the Android shell, where all assets are bundled in the APK.

### Verification
- PASS locally: TypeScript, ESLint, 37 unit tests (23 existing, 14 new), production build.
- PASS in headless Chrome with a fake microphone: no layout shift when recording starts or stops, the wave paints in all three styles, the canvas clears on stop, no console errors.
- NOT RUN: a real voice and microphone (level scaling and the quiet/hot thresholds are untuned); wave frame cost on low-end phones.
- PASS in CI (run on a12f146): `Android APK` workflow assembled the APK; permissions, package id and bundled assets checked; checksum and signing certificate checked on the downloaded file.
- NOT RUN: install on a phone, microphone prompt and a real take on Android, update-over-install keeping data. These are decided by the first green `Android APK` run and a device test.
- Cloudflare deployment and the live version/commit match are not verified by this change.
