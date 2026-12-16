# CAM Studio — remaining product gaps and acceptance plan

## Beta.31 cross-device MIDI candidate

- [x] Pointer-based piano-roll note movement by beat and pitch, using the existing immutable MIDI model.
- [x] Right-edge pointer resize with clip-boundary validation and last-valid-state preservation.
- [x] Keep numeric note properties for exact values and non-pointer editing.
- [ ] Pass source CI and Chromium pointer acceptance at phone, tablet, desktop and ultrawide widths.
- [ ] Verify actual touch input on Android/iOS, pen input where supported, mouse/trackpad on Windows, keyboard-only editing and screen-reader announcements.
- [ ] Verify note edits survive save/reload and CAMX export/import on supported browser classes.

This is a source candidate, not a production release until the canonical CI → Classic4440 mirror → Cloudflare/live-bundle gates pass. CSS viewport emulation does not certify physical devices.



## Historical production verification — beta.27 (15 December 2026)

- [x] Canonical main CI run [#135](https://github.com/ClassicBrandCo/CamStudio/actions/runs/49605750872) on exact merge commit `8194f31687b20f456999a83fa496513453b94410`: TypeScript, ESLint, 61 unit tests, production build, artifact smoke, offline worker, release metadata and 34 Playwright tests.
- [x] Exact merge SHA synchronized fast-forward-only to Classic4440/CamStudio:main; source and production mirror main refs match.
- [x] Cloudflare Workers Build `e3038ad5-c835-4893-9431-74bcb7b94a8f` succeeded from Classic4440/CamStudio:main.
- [x] Worker `camstudio` version 96 (`e8955d9c-baf6-4f63-b448-2837ac2446fc`), deployment `dd4a05a8-e31a-4461-b31b-5745d6c6520e`, 100% traffic.
- [x] Live beta.27 HTML, JavaScript and CSS bundle verified by the source-to-mirror release job.
- [x] Beta.27 MIDI clip/note schema, strict validation, immutable edit model and legacy project normalization.
- [x] Basic piano-roll creation/edit/delete UI and MIDI clip regions in the arrangement.
- [x] Shared-engine oscillator note voices, MIDI-only playback and tempo/time-signature-aware loop scheduling.
- [x] Browser acceptance for MIDI note creation and local save/reload — run #131, 34 Playwright tests.
- [x] Browser acceptance for MIDI-only Studio transport enablement, actual oscillator creation during playback and Stop-to-idle — run #133, 34 Playwright tests.
- [ ] Further audio acceptance: seek/loop boundaries, overlapping voices, velocity response and human listening across target devices.
- [ ] Standard MIDI File import/export, hardware MIDI input, selectable instruments, drum sequencer and sampler.
- [ ] Physical Android/iOS, actual Windows scaling/input, tablet rotation, screen-reader/full keyboard traversal, real microphone/device switching, latency and human listening acceptance.

## Release position

CAM Studio is a functional local-first browser studio foundation. It is not yet a complete professional DAW and must not be marketed internally as full master-spec completion. The current codebase deliberately labels unavailable processors and deferred routing instead of exposing fake controls.

## Must-pass release gate

- [x] GitHub Actions: TypeScript, ESLint, unit tests, production Vite build, artifact smoke, offline worker, release metadata and responsive Playwright suite (beta.24 run #102).
- [x] Cloudflare Workers Builds production deployment from `Classic4440/CamStudio:main`; beta.24 Worker version 90 and live bundle verified.
- [ ] Sign-up, email confirmation (if enabled), sign-in, token refresh and sign-out.
- [ ] RLS owner CRUD and cross-account denial on every CAM Studio table.
- [ ] Private Storage upload/download and cross-account denial.
- [ ] SHA-256 and byte-size verification for cloud media.
- [ ] Retry an interrupted upload without duplicating or overwriting a completed source.
- [ ] Force a stale revision and confirm cloud update is rejected.
- [ ] Restore cloud snapshot as a separate local project.
- [ ] Record a real microphone take, stop/reopen, recover an interrupted journal and export a backup.
- [ ] Playback, split, trim, fades, undo/redo, save, switch project and reload regressions.
- [ ] Open exported WAV in an independent audio player/DAW.
- [ ] CAMX export/import round-trip and malformed archive rejection.
- [ ] Keyboard, screen-reader labels, reduced motion and narrow viewport checks.

## Engineering gaps

### Audio capture and timing
- MediaRecorder captures a browser-selected compressed codec, not PCM.
- Timeline accompaniment playback during microphone capture is implemented in the recording room; exact device latency and take alignment still require real-device validation.
- Count-in is not implemented.
- Browser/device monitoring latency is not guaranteed or zero.
- Background tab behavior is intentionally conservative; real device interruption needs testing.

### Presets and vocal workflow
- Factory vocal chains and quick EQ curves are starting points, not artist voice clones or validated final mixes.
- The recording room now provides searchable/category-filtered factory and local user presets. Applying one updates the armed track chain.
- Optional processed headphone monitoring routes the live mic through the armed track chain; its enable/mute control remains usable during capture, and preset selection applies immediately to the armed track. The captured source remains dry. Real-device latency/feedback and listening validation remain outstanding.
- User-created full-chain presets can be saved, updated from a track, imported and exported locally. Dedicated user EQ-curve save/update is not yet implemented.

## Editing and arrangement
- Basic MIDI clip creation and piano-roll editing are now implemented on the beta.27 candidate; note movement/resizing still uses numeric properties rather than direct drag handles. Standard MIDI File import/export and hardware input are not implemented.
- No sample-accurate automation lanes.
- Comping is a basic region selection workflow, not a full take-lane crossfade system.
- Crossfades and precision edge handles require more detailed validation.

### Processing and mixing
- No buses, sends, returns or master insert chain.
- No pitch correction, formant shifting, dynamic de-esser, gate/expander, restoration or lookahead limiter.
- No true-peak or integrated LUFS meter, dithering or mastering compliance mode.
- Preset names are starting points, not claims of hardware emulation or validated professional vocal results.

### Scale and portability
- Current import/render limits are conservative for browser memory.
- CAMX v1 accepts stored ZIP entries only; encrypted/compressed archives are not supported.
- Large transfers are not yet resumable or background-scheduled.
- Browser storage can be evicted; external CAMX backups remain necessary.

### Cloud
- Auth and manual cloud snapshot code is implemented but not live-tested.
- User preset synchronization is not implemented; the existing cloud preset table is not yet used by the UI. Factory and custom presets remain local to this browser until export/import or a future cloud preset sync.
- Cloud sync is not automatic. Local autosave is the source of truth until the user explicitly saves to cloud.
- Cloud manifest size is capped by the existing database constraint.
- A conflict requires restoring the cloud copy as a separate project and manually reconciling; no merge UI exists.
- Cross-account RLS and private Storage denial tests remain mandatory.

## Product principle

Never mark a capability complete because a control exists or a build compiles. A feature is complete only when its real operation, failure handling, data preservation and acceptance tests are verified.


### Transport and session editing — updated 30 November 2026

- [x] Add explicit playback context to the shared engine and global transport.
- [x] Identify workspace, active clip(s) and project in the transport status line.
- [x] Make the recording-room reference control identify its playback source while using the same engine.
- [x] Await and persist new-session/project activation before dialog close/navigation.
- [x] Add explicit Save session and return-to-Studio actions in Edit.
- [ ] Verify keyboard shortcuts, screen-reader announcements, route changes during playback and rapid project switching in a real browser.
- [ ] Verify audio output, pause/resume position, active clip display and recording-room overdub on target devices.


### Workspace transport ownership — implementation in progress

- [x] Remove universal footer Play and Record triggers; retain a source-labelled status line and emergency Stop.
- [x] Add a typed workspace playback request with owner, source label, track scope and clip scope.
- [x] Enforce track/clip filtering before audio buffers are loaded or graph nodes are created.
- [x] Add local transport controls to Studio, Edit, Mixer, Record, Vocals and FX.
- [x] Route Library and recorded-take previews through the shared engine.
- [x] Scope destructive playback shortcuts to their relevant workspace.
- [ ] Add a browser integration test proving that rapid cross-workspace Play requests cancel the previous source and cannot leave stale nodes connected.
- [ ] Verify pause/resume, stop, seek, active source labelling and no-audio-leak behavior in Chromium and Firefox.
- [ ] Verify on the user's target Windows/Android browsers and audio devices.
- [ ] Add a rendered-export preview through the same source arbiter.

- Playback-scope domain tests and production build passed on commit `b3a578d` (GitHub Actions run `46371470761`). Browser-level audio isolation and device tests remain open; the beta.24 production deployment (Worker version 90) is verified; browser-level audio isolation and physical-device tests remain open.


### Live recording wave and Android app — 6 December 2026

- [x] Live waveform behind the recording panel (Bars, Ribbon, Pulse; choice remembered). It is absolutely positioned, so the layout does not move when recording starts. Level meter, mic-circle pulse and a short mood line ("Come closer to the mic", "Clipping!") react to the same analyser.
- [x] Pure helpers unit-tested (`tests/livewave.test.ts`); headless Chrome with a fake microphone confirmed no layout shift, painted pixels in all three styles, a cleared canvas after stop and no console errors.
- [ ] Listen/look test with a real voice on a real microphone. The fake device is a beep, so level scaling and the "quiet" and "hot" thresholds are untuned.
- [ ] Wave on low-end phones: it throttles to about 10 fps in Low-power mode and with reduced motion; frame cost on the target devices is unmeasured.
- [x] Capacitor 8 Android project, microphone permission, auto-backup off, CAM icons and splash, fixed debug signing key, `.github/workflows/android-apk.yml`. See [ANDROID.md](ANDROID.md).
- [x] First green run of the Android APK workflow (commit a12f146).
- [ ] Install on a phone, microphone prompt and a real take in the app, and an update-over-install test.
- [ ] Decide whether recording must continue with the screen off (needs a foreground service); today a hidden app stops and commits the take.
