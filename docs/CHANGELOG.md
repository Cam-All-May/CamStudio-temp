## 0.1.0-beta.10 — 10 December 2026 (feature completion in progress)

### Implemented in this iteration
- **Project rename dialog.** Replaced the browser-native `prompt()` flow with an accessible, keyboard-friendly in-app dialog. Names are trimmed, whitespace-normalized and validated to 100 characters; cancel does not write. Active-project renames use the session's undoable commit path; inactive projects are persisted through the verified IndexedDB project write. Project IDs, clips and media references are not rewritten.
- **Project library views.** Added persistent list/grid presentation, recent/oldest/name sorting, search, pinned and archived filters. Existing duplicate, archive/restore, manifest-only deletion and CAMX backup flows remain available.
- **Project library contract tests.** Added tests for name normalization, empty/overlong rejection, deterministic sorting and non-mutating sort behavior. Registered them in the CI test runner.
- **Resizable desktop inspector.** Studio/Edit inspector width is now adjustable by pointer drag or keyboard arrows, bounded to 220–420 px and remembered locally. The timeline flexes into the available space; the inspector no longer forces a fixed-width layout.
- **Non-blocking Save As.** The top-bar and command-palette duplicate action now creates an independent copy without a browser prompt. The copy opens immediately and can be renamed later from the project library.
- **Push verification.** CI and release metadata workflows now trigger on pushes to all branches; production Cloudflare deployment remains restricted to verified pushes to `main`.

### Compatibility and data safety
- No IndexedDB database version or object-store schema change.
- No project ID, CAMX format, audio asset bytes, MediaRecorder dry-capture path or audio engine change.
- Rename updates only the project name and timestamp. Existing project source media is retained.

### Beta.10 completion scope still open
- Desktop workstation shell and responsive panel layout.
- Timeline/mixer navigation and editing workflow acceptance.
- Full keyboard shortcut and command palette coverage.
- Vocal recording, preset, monitor, playback/export and offline Snap-to-Scale regression acceptance.
- Browser-level persistence/CAMX round-trip tests and physical-device audio acceptance.

### Verification
- **PASS:** GitHub Actions CI run [48622982342](https://github.com/Classic4440/CamStudio/actions/runs/48622982342) on commit `dd2bb4b`: TypeScript, ESLint, unit tests (including project-library contracts), production Vite build and offline-worker verification.
- **PASS:** release metadata gate [48622982415](https://github.com/Classic4440/CamStudio/actions/runs/48622982415) on the same commit.
- **NOT RUN:** Android APK packaging for this development branch, Cloudflare production deployment, desktop browser visual review, CAMX round-trip in a browser, real-phone recording and headphone-monitor acceptance. No production deployment is claimed.
- Beta.10 remains a development build and must not be treated as a production release.

## 0.1.0-beta.9 — 10 December 2026 (in progress)

### Changed
- **Settings diagnostics readability.** Replaced the compressed single-line build string with distinct App version, source commit, CI run and build date/time blocks. The build timestamp shows a localized date and 24-hour time with its timezone, while retaining the exact UTC ISO timestamp.
- **Responsive diagnostic values.** Long commit/run identifiers wrap safely; diagnostic values use consistent spacing, tabular numerals and responsive cards.

### Verification
- Beta.9 was not released independently. The diagnostics change is carried forward into the Beta.10 development programme; visual and device acceptance remains pending.

## 0.1.0-beta.9 — 10 December 2026 (in progress)

### Changed
- **Settings diagnostics readability.** Replaced the compressed single-line build string with distinct App version, source commit, CI run and build date/time blocks. The build timestamp now shows a readable localized date and 24-hour time with its timezone, while retaining the exact UTC ISO timestamp for diagnostics.
- **Responsive diagnostic values.** Long commit/run identifiers wrap safely; diagnostic values use consistent spacing, tabular numerals and responsive cards instead of cramped label/value rows.

### Beta.9 scope
- Desktop-first workspace and navigation redesign.
- Project management improvements, including safe inline project renaming.
- Responsive/resizable workspace panels and editing workflow refinements.
- Preserve local-first project data, recordings, CAMX compatibility and the existing mobile experience.

### Verification
- Pending CI and visual review at desktop, tablet and mobile breakpoints. No build, browser-render or device result is claimed yet.

## 0.1.0-beta.8 — 10 December 2026

### Added
- **Vocal Studio Snap to Scale workspace.** Added non-destructive pitch correction for selected vocal clips using YIN pitch tracking, scale-aware note snapping with hysteresis, and TD-PSOLA resynthesis adapted from the existing NoteLab DSP implementation.
- **Expanded scale choices.** Added chromatic, major, minor, Dorian, Phrygian, Lydian, Mixolydian, Locrian, harmonic minor, melodic minor, pentatonic and blues scales.
- **Key detection.** Added a confidence-gated Krumhansl-Schmuckler key suggestion; uncertain estimates are not auto-applied.
- **Stereo-safe processing.** Analyze a shared mono pitch contour and apply the same correction to both channels to preserve stereo timing and image.
- **Worker-backed processing.** Long DSP work runs in a dedicated Web Worker where supported, with a main-thread fallback.
- **Non-destructive output.** A tuned WAV is saved as a new asset and a separate track; the source clip remains unchanged and the operation is undoable.

### Engineering notes and limits
- This release implements **offline correction of completed clips**. It does not claim live microphone pitch correction; real-time monitoring requires a separate bounded-latency AudioWorklet implementation and device-latency acceptance.
- Formant ratio is held at unity in this integration. PSOLA preserves much of the original spectral envelope, but there is no independent formant designer control in this release.
- Artist-style vocal presets remain effect-chain starting points; they are not represented as pitch correction presets.

### Verification
- Regression tests added for pitch correction, no-op strength, silence passthrough, stereo coherence and finite output.
- PASS: GitHub Actions main CI run [48608827618](https://github.com/Classic4440/CamStudio/actions/runs/48608827618) on merge commit `bac5961`: TypeScript, ESLint, unit tests, production build and offline-worker verification. Release gate [48608827675](https://github.com/Classic4440/CamStudio/actions/runs/48608827675) passed.
- PASS: Android APK workflow [48608827845](https://github.com/Classic4440/CamStudio/actions/runs/48608827845) published the direct `CAM-Studio-debug.apk` asset to the `android-latest` pre-release.
- NOT RUN: real-phone listening, latency, A/B audition, and subjective formant/artifact acceptance.
- SKIPPED: Cloudflare deploy job because `GITHUB_CLOUDFLARE_DEPLOY` is not enabled; production website is not verified as beta.8.

## 0.1.0-beta.4 — 7 December 2026

### Fixed
- **Processed monitoring can be switched during recording.** The headphone-monitor checkbox now remains available while a take is running and ramps the monitor output instead of leaving it stuck at the recording-start setting.
- **Preset selection applies immediately.** Choosing a preset now updates the armed track chain whether recording is active or not; during recording it rebuilds the live monitor chain without interrupting MediaRecorder or the recovery journal.
- **Clearer processing state.** The recording UI explains when a preset is applied but headphone monitoring is muted. Dry source capture remains intentional and editable.

### Verification
- Regression test added for enabling and muting the monitor during capture.
- PASS: PR CI run [47910440142](https://github.com/Classic4440/CamStudio/actions/runs/47910440142) completed TypeScript, ESLint, unit tests, production build and offline-worker verification; release gate [47910440386](https://github.com/Classic4440/CamStudio/actions/runs/47910440386) passed.
- PASS: Android APK workflow [47910645156](https://github.com/Classic4440/CamStudio/actions/runs/47910645156) published the beta.4 APK to `android-latest`.
- BLOCKED: Cloudflare deploy job in [47910645142](https://github.com/Classic4440/CamStudio/actions/runs/47910645142) failed with `No access to the specified service` for Worker `camstudio`; production version is not verified.
- NOT RUN: real microphone/headphone listening and Android install/update-over-install acceptance.

## 0.1.0-beta.7 — 9 December 2026

### Changed
- Phone layout: Vocal studio (Take / EQ / Dynamics / Chain) and Session mixer (Tracks / Master) now use the same sticky tab bar as the recording room, one section at a time below 768 px and everything visible above it (`MobileTabs` + `data-mpanel` in `index.css`).
- Vocal palette: a bottom bar on phones shows the selected preset and a Load button, so you no longer scroll past the list to load one.
- Not verified: how these look on a real phone. No UI render was possible here; CI covers type-check, lint, unit tests and build only. Library, Home, Bridge and Studio are unchanged apart from the existing mobile spacing rules.

## 0.1.0-beta.6 — 8 December 2026

### Changed
- Recording room: a "Sound" strip above the meter shows which vocal chain is on the armed track (preset name, "Custom chain" or "No effects") and whether you are hearing it live, with a one-tap toggle that works during a take. Before, the only sign was a small checkbox in the setup panel.
- The monitor toggle is one shared handler for the checkbox and the strip.
- Not verified: how this looks on a phone (no device or UI render available in this environment); CI covers type-check, lint, unit tests and build only.

## 0.1.0-beta.5 — 8 December 2026

### Changed
- Presets: Effects now lists the NoteLab vocal presets as well as the factory chains (shared catalog in `src/constants/allPresets.ts`). Vocals has a "Vocal preset for this track" picker, so a preset can be applied while editing a take; Undo restores the previous chain. The source recording is never changed.
- CI: the GitHub Cloudflare deploy job is off unless the repository variable `GITHUB_CLOUDFLARE_DEPLOY` is `true` (Cloudflare builds from the repo itself; the job failed with Authentication error 10000 because the token lacked Workers permission).
- Settings self-test: now counts the whole built-in catalog (it said "52 factory presets" while checking 71) and validates the NoteLab vocal presets too; no hard-coded preset counts in the UI.
- Release: version bumped to 0.1.0-beta.5 (the previous push changed app code without a version increase and failed the release gate).
- Tests: `tests/presets.test.ts` checks the catalog (unique ids, usable chains).
- Measured in Chromium (numbers only, not by ear): all 97 built-in chains change a speech-like test signal and none produce non-finite output; on the live path the processed monitor differs from the dry input (RMS 0.196 vs 0.464 with Telephone), mutes and unmutes during a take, and rebuilds when the preset changes. The recorded take stays dry by design, and the preset is applied through the track chain on playback and export.

## 0.1.0-beta.3 — 7 December 2026

### Fixed
- **Live recording preset switching.** Recording presets can now be selected and applied while capture is active. CAM Studio rebuilds the active monitor effects graph without interrupting the dry MediaRecorder stream or capture journal.

### Improved
- **Mobile Settings navigation.** Replaced the long mobile settings scroll with compact Display, Storage, Audio, Cloud, Recovery, Help and Tests sections.
- **Mobile workspace density.** Reduced card padding and vertical gaps across the mobile workspaces; made in-page section tabs compact and sticky for faster switching.
- **Version identity.** Incremented the release to 0.1.0-beta.3 and surfaced the running build version under the CAM Studio brand in the app navigation.

### Verification
- Pending CI, Android package build and production deployment for this commit. Physical-device live-monitor/feedback acceptance remains a manual test.

# CAM Studio changelog

## 0.1.0-beta.2 — 7 December 2026

### Added
- **NoteLab Vocal Lab preset migration.** Added the 11 NoteLab factory presets to CAM Studio's Recording preset browser, including Lil Durk, Lil Tjay, Lil Baby, Drake, Ariana Grande, The Weeknd, Travis Scott and Burna Boy style starting points.
- **Additional vocal starting points.** Added Kendrick Lamar, DaBaby, SZA, Fik Fameica, Central Cee, Dave, Juice WRLD, Future, Tems, Rema and Ayra Starr style-inspired chains, plus genre and vocal-role presets.
- **Mobile recording workspaces.** Added thumb-first Record, Takes, Presets, Layers and Setup views, with a persistent recording dock above the existing transport.
- **Native preset adapter.** Maps supported NoteLab EQ, compressor, delay and reverb values into CAM Studio's existing chain without replacing its audio engine or changing dry source recordings.

### Limitations
- NoteLab's de-esser and pitch-correction stages are not included in this adapter because CAM Studio's current native chain does not implement equivalent stages. The preset descriptions disclose this; no false claim of de-essing or pitch correction is made.
- Artist names describe broad sound references only. These are not artists' actual recording settings or endorsed presets.

### Verification
- PASS in CI run [47844748628](https://github.com/Classic4440/CamStudio/actions/runs/47844748628) on commit `d08b2f3`: TypeScript, ESLint, unit tests, production build and offline-worker verification.
- PASS in release specification gate [47844748470](https://github.com/Classic4440/CamStudio/actions/runs/47844748470) on the same commit.
- NOT RUN: physical Android device recording, playback, thumb-reach, TalkBack and orientation acceptance. The mobile UI change is not considered device-verified until those tests pass.
- NOT RUN: Cloudflare production deployment. No production deployment or backend configuration was changed.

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
