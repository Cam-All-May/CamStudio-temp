## 0.1.0-beta.37 — 27 December 2026 (release candidate; per-take cloud saves and compact workstation density)

**Authored by:** OpenAI ChatGPT (GPT-6) for the project owner. **Why:** make each dry recording independently saveable to the user's account, expose those takes in the Library across devices, preserve capture provenance, and apply compact spacing consistently beyond phone-only CSS. **How:** extend the existing private shared-asset registry and bucket, add SHA-256-verified upload/download and cloud-only delete guards, add capture provenance to the local recording journal, add a Cloud Library panel and shared compact-density tokens. No new database table or bucket.

### What changed
- **Per-take cloud save:** every recorded original has its own explicit Save to cloud action. Recording itself remains local-first and never auto-uploads.
- **Account-wide Cloud Library:** the Library workspace lists CAM Studio takes registered to the signed-in account. Download and restore verify both byte size and SHA-256; restore creates a separate local source and never overwrites the active project.
- **Cloud-only deletion:** requires confirmation, leaves local media untouched and refuses to remove an object still referenced by a cloud project snapshot. Storage RLS continues to enforce owner paths.
- **Capture provenance:** local recording journal and cloud asset metadata retain timestamp, time zone, input label, platform, browser/OS user-agent, app build, actual audio sample rate and channel count, armed track identity and the monitor processing chain active when recording began. The Cloud Library exposes these details in a collapsible panel. No GPS/location or persistent input-device ID is captured.
- **Compact workstation density:** shared compact spacing tokens tighten panel padding, gaps and section spacing across workspace routes while preserving readable typography, keyboard focus and 44px phone hit targets. Comfortable density remains available.
- No new Supabase migration, table, bucket, privileged key, audio engine or DSP change.

### Not done, stated plainly
- Processed-variant rendering/upload, side-by-side variant playback and a complete two-device live account test are NOT included in this candidate.
- In-app restore remains limited to 40 MiB because the current audio decoder/import path has a 40 MiB source limit. Larger files can be downloaded unchanged.
- Physical Android/iOS, real microphones, Windows scaling, screen readers and human audio review are NOT RUN.

### Verification
- PENDING: branch CI typecheck, ESLint, unit tests, responsive Playwright, npm audit, production build and artifact smoke.
- PENDING: merge to source main, exact-SHA mirror transfer to Classic4440, Cloudflare Workers Build and live beta.37 bundle verification.
- No Supabase migration or production database mutation was performed for this candidate.

## 0.1.0-beta.36 — 19 December 2026 (release candidate; merged Arrange/Edit, menu bar, Mixer and FX Browser docks)

**Authored by:** Claude (Anthropic model `claude-sonnet-5-5`, via a Claude Code session) for the owner, DanielMac. **Why:** the owner approved the menu proposals in `docs/STUDIO_TRANSITION_PLAN.md` (merge Studio and Edit, move Import & Backup into a File menu) and asked for the Mixer dock and FX Browser plus a heavy batch. **How:** panels and menus are built on the beta.35 registry and dock model; each new behaviour has a Playwright or unit test. **CI runs for this batch:** one expected.

### What changed
- **Studio and Edit are one workspace.** An Arrange / Edit switch in the Studio header (`/studio?mode=edit`). `/edit` redirects there, so bookmarks and the `edit` command still work. The sidebar no longer lists Edit.
- **File and Edit menus** in the desktop top bar, built from registry command ids (`FILE_MENU`, `EDIT_MENU`), so menus, Command center and CoProducer cannot drift apart. File holds New, Save, Save as, Import audio, Restore from CAMX backup, Export, Backup, Open Import & Backup workspace, Home, Settings, Help. Import & Backup left the sidebar; the `/bridge` route and the CAMX format are unchanged. New registry command: Restore from CAMX backup (flagged for human confirmation in the AI catalogue).
- **Mixer dock panel** (bottom dock): per-track select, mute, solo, arm, level (dB) and pan, using the existing session API, one undo step per change; keyboard focus is kept while adjusting.
- **FX Browser dock panel** (left dock): search and category filter over factory and user presets; loading replaces the selected track's insert chain after a confirmation and can be undone.
- **Layouts:** Mix now includes the Mixer along the bottom; new Sound design layout (FX Browser, Inspector, Mixer). Default stays Clean.
- **Fixes found while testing:** menus had no background (the shared dropdown classes are not themed) and now paint their own themed surface; the project-name button overlapped the new menus on 1024 to 1600 px top bars (fixed, with a no-overlap test at 768, 1024, 1280 and 1600 px); "Saved locally" text now shows from 2xl widths and stays available to screen readers below that.
- No schema, engine, DSP or dependency change. Phone unchanged (the menu bar, docks and mode switch are desktop-only).

### Not done, stated plainly
- Record, Vocal Studio, Library, Settings and the piano roll are still full pages. The Mixer and Effects pages still exist beside their panels. The Mixer panel fader does not sound live while dragging (it commits on release) and has no meters. No Track/Tools/Help menus, no shortcut map from the registry yet. No language model.
- NOT RUN: Safari, Firefox, touch, screen readers, multi-monitor, human judgement of look and feel.

### Verification
- PASS (local, Node 22.23.5): `tsc` (app and e2e), ESLint, 91 unit tests (2 new), 102 Playwright tests (9 new in `e2e/dock.spec.ts`), `npm audit`, `vite build`, artifact smoke.
- Back-fill: beta.35 canonical CI run 50410445313 on `77cf7e3` passed all four jobs including the mirror transfer. Cloudflare build not observable from the sandbox: PENDING.
- PENDING for this push: CI run, mirror sync, Cloudflare build.

## 0.1.0-beta.35 — 19 December 2026 (release candidate; dockable desktop studio foundation)

**Authored by:** Claude (Anthropic model `claude-sonnet-5-5`, via a Claude Code session) for the owner, DanielMac. **Why:** the owner said beta.33 and beta.34 changed mostly the phone and asked for the desktop and web to become a full-screen studio with floating, freely dockable, customizable panels, rethought menus, strong themes and an AI-ready core. **How:** a pure, tested layout model first; then the dock UI; a shared command registry; then tests, which found two real bugs. **CI runs for this batch:** one expected.

### What changed
- **Dock system (desktop and tablet only):** left, right and bottom docks with tabs and draggable splitters; floating windows (drag, resize, keyboard move and resize); drag a window to a screen edge to dock it, drag a docked tab strip out to float it; five layouts (Clean, Compose, Mix, Assist, Floating) and Reset; saved in `localStorage` (`cam-dock-layout-v1`), validated on load. Default is Clean, so a fresh desktop looks like beta.34.
- **View menu** in the top bar: toggle panels, apply a layout, reset, full screen.
- **Four real panels:** Inspector (the existing inspector, docked; the Studio page hides its embedded copy only while the docked one is open), Browser (tracks, audio clips and MIDI clips with selection), Meters (master output), CoProducer.
- **Command registry** (`src/lib/commands/registry.ts`): one list of every action, used by the Command center (rewired from its private list) and CoProducer; includes panel, layout and full-screen commands. Machine-readable catalogue for a future assistant.
- **CoProducer panel:** offline command matcher with a provider boundary; destructive commands need a second click; no model, no network.
- **Docs:** `docs/STUDIO_TRANSITION_PLAN.md` (honest status, menu rethink proposal, phases) and `docs/AI_INTEGRATION_ARCHITECTURE.md`.
- No schema, engine, DSP, dependency or route change. Phone is unchanged.

### Bugs found by the new tests and fixed in this batch
- An `isolation:isolate` rule on the dock host trapped modals beneath the transport and broke the piano-roll close button (6 existing tests failed); removed, all pass.
- With two docks open at 1024 px the page in the middle was squeezed to 192 px. The side docks now shrink together so the page keeps at least 420 px (`effectiveSizes`, unit-tested).
- (beta.34 back-fill) a scroll-row overflow bug, already recorded under beta.34.

### Not done, stated plainly
- The existing pages (Mixer, Vocal Studio, Effects, Library, Settings) are NOT converted to panels yet; they still fill the centre. The menu rethink (merge Studio and Edit, File menu, FX Browser) is a PROPOSAL awaiting owner decisions. New themes and motion are planned. No language model is connected.
- NOT RUN: Safari, Firefox, touch dragging, screen readers, real multi-monitor use, human judgement of look and feel.

### Verification
- PASS (local, Node 22.23.5): `tsc` (app and e2e), ESLint, 89 unit tests (13 new), 93 Playwright tests (9 new), `npm audit`, `vite build`, artifact smoke.
- Back-fill: beta.34 canonical CI run 50111994807 on `d5fc86e` passed. Cloudflare build and mirror SHA are not observable from the sandbox: PENDING.
- PENDING for this push: CI run, mirror sync, Cloudflare build.

## 0.1.0-beta.34 — 17 December 2026 (release candidate; phone page density)

**Authored by:** Claude (Anthropic model `claude-sonnet-5-5`, via a Claude Code session) for the owner, DanielMac. **Why:** the owner asked to continue with the remaining page work after beta.33. Claude measured each page on a 390x844 phone first and fixed only what the measurements showed. **How:** small class hooks in three components plus one CSS override layer, then new Playwright tests, then the full local gate. **CI runs for this batch:** one expected.

### Measured before (beta.33) and after (beta.34), Chromium emulation at 390x844
- Mixer: one channel strip was 518 px tall and 1 strip was visible per screen; now 394 px with 3 strips visible in one swipeable row, and the strips start 102 px higher (351 -> 249 px).
- Settings theme picker: 441 px tall -> 236 px (3-up grid, every tile still at least 44 px tall).
- Mixer, Vocal Studio and Effects headers: in-page Play and Stop are now 44 px icon buttons on one row with the page action (they used to wrap onto two or three rows). They keep their workspace-specific playback; they were not hidden because they audition a different source than the dock.
- Record: the take dock was `position: fixed` and covered the timer; it is now sticky inside the page scroller.
- A test caught a real bug while building this: absolutely positioned screen-reader labels inside the new scroll row pushed the whole page 156 px wider than the screen (546 px). Fixed by making the scroller a positioned container; the page now has 0 px horizontal overflow.

### Not done
- Desktop density, Vocal Studio section layout, Library table, Palette two-column, Edit Session inspector drawer: not changed and not measured in this batch. Phone only.
- `/effects` is not a route (the Effects page is `/fx`); noted so nobody repeats my first measurement mistake.
- NOT RUN: physical devices, real touch and swipe feel, screen readers, Windows scaling, human review of the visual result.

### Verification
- PASS (local, Node 22.23.5): `tsc -p cam.typecheck.json`, `tsc -p cam.e2e.typecheck.json`, ESLint, 76 unit tests, 84 Playwright tests (4 new), `npm audit`, `vite build`, artifact smoke.
- Back-fill: beta.33 canonical CI run 50015954339 (commit `f585ad0`) passed all four jobs, including the mirror transfer. Cloudflare build and Worker version are not observable from the sandbox: PENDING.
- PENDING for this push: CI run, mirror sync, Cloudflare build.

## 0.1.0-beta.33 — 17 December 2026 (release candidate; shell layout redesign)

**Authored by:** Claude (Anthropic model `claude-sonnet-5-5`, via a Claude Code session) for the owner, DanielMac. **Why:** the owner asked for the mobile and desktop UI to be fixed after beta.32 went live, and pasted advice from another AI about 14 screenshots. Claude measured the real layout first (below) instead of trusting the advice. **How:** measure beta.32 in Chromium emulation, move chrome into normal document flow, re-target tests whose design contract changed, re-measure, run the full local gate. **CI runs for this batch:** one expected.

### Assessment of the pasted advice (Claude could only see the text, not the 14 screenshots)
- **Right (and fixed):** stacked chrome; a duplicate floating Play/Save/Export pill; a status strip under the transport; three layers at the bottom of the phone screen.
- **Wrong or not adopted:** removing the Record tab (recording is a core producer workflow); 20 px M/S/R buttons (the repo's 44 px touch-target rule forbids it); the "30-35%" figure (measured 23% on phone).
- **Not done in this batch and NOT verified:** per-page density work (Mixer fit-all strips, Vocal Studio tabs, two-column Palette, compact Preferences themes, Library table, Edit Session inspector drawer). These stay on the backlog.

### Measured before (beta.32) and after (beta.33), Chromium emulation
- Phone 390x844: fixed bottom chrome 194 px (23%) with a floating pill overlapping content -> in-flow dock 57 px + tab bar 64 px, no overlays. Clear workspace 594 px -> 667 px.
- Desktop 1440x900: topbar 64 + transport 110 = 174 px -> 56 + 58 = 114 px. Workspace 726 px -> 786 px (1920x1080: 906 -> 966 px). The 291x60 floating pill is gone.
- At 768 and 911 px the transport wraps to two rows (114 px); at 1024 and 1280 px it is 122 px. No horizontal overflow at 768, 911, 1024, 1280.

### Changes
- **Phone dock** (`PhoneTransport.tsx`): one in-flow strip with Play/Pause, emergency stop, time and bar.beat, BPM, loop and More. **More** opens a bottom sheet with Save, Export, BPM, signature, tap tempo, metronome, count-in, metronome level, audio settings and shortcuts. Count-in and metronome level are now reachable on phone.
- **Desktop and tablet:** Transport is one compact row (`Transport.tsx`); the footer status strip is gone (source text is a tooltip); Play, Save, Export and help moved into the top bar; the floating edge-action pills are removed everywhere.
- **Bottom nav** (`MobileTabBar.tsx`) is navigation only.
- Shared hooks in `src/hooks/useTransportSettings.ts` (tap tempo, click settings, session playback, phone detection). CSS override layer "beta.33 shell layout" in `src/index.css`.
- No schema, engine, DSP or dependency change.

### Tests
- Existing assertions in `e2e/responsive.spec.ts` and `e2e/shell.spec.ts` were re-targeted, not removed, because the design contract changed (Save is now under More on phone; the desktop dock test became "primary actions live in the top bar and nothing floats"). New tests cover the in-flow dock at 320x640, 360x800, 390x844 and 430x932 on eight routes, the More sheet, and the desktop chrome height.

### Verification
- PASS (local, Node 22.23.5): `tsc -p cam.typecheck.json`, `tsc -p cam.e2e.typecheck.json`, ESLint, 76 unit tests, 80 Playwright tests (Chromium emulation, temporary out-of-repo config), `npm audit` 0 vulnerabilities, `vite build`, artifact smoke. Layout numbers above come from measured screenshots and DOM boxes.
- Owner-reported: beta.32 is live in the browser; its CI run 49953155987 was green.
- PENDING: canonical CI on this push, mirror sync, Cloudflare build. NOT RUN: physical devices, real touch, screen readers, Windows scaling, count-in audio output and listening.

## 0.1.0-beta.32 — 16 December 2026 (release candidate; heavy batch including beta.31)

**Authored by:** Claude (Anthropic model `claude-sonnet-5-5`, via a Claude Code session) for the owner, DanielMac. The beta.31 piano-roll gesture feature was authored by OpenAI ChatGPT (GPT-6) on branch `feat/beta31-cross-device-midi-workstation`; Claude merged it (fast-forward on top of `58adf5d`) and fixed its test code. **Why:** the owner asked for one heavy batch instead of many small pushes (see the CI and build budget in `AGENTS.md`), and the audit's remaining shell and MIDI items were still open. **How:** pure helpers with unit tests first, then engine, Transport, Timeline and Inspector wiring, then Playwright acceptance, then the full local gate. **CI runs for this batch:** one (beta.31 plus beta.32 together).

### Merged from beta.31 (by ChatGPT, unchanged app code)
- Piano-roll notes can be dragged for beat and pitch and resized from the right edge.
- Its first CI run (branch run 49730705313) failed at "Typecheck browser acceptance suite" (`cam.e2e.typecheck.json`, TS2345 twice) before any browser test ran. After typing was fixed, its gesture test also failed for real: the note was below the visible scroll area on small viewports, the resize distance was fixed at 44 px although the grid width changes from 390 to 3440 px, and the length control's label was written as "Note length (beats)" when the app label is "Note length". Claude changed only the test (`e2e/responsive.spec.ts`) to scroll the note into view, scale drag distance by one beat's pixel width and use the real labels. The gesture now passes at 390, 768, 1366 and 3440 px. Application gesture code is untouched.

### New in beta.32
- **Standard MIDI File export and import** (`src/lib/midi/smf.ts`): "Export MIDI file" writes the selected clip as a format 0 `.mid` (480 PPQ, tempo, time signature, clip name; beats are 1/denominator notes so 6/8 round-trips). "Import MIDI file" reads format 0/1 PPQ files, merges tracks, handles running status and note-on velocity 0, rejects SMPTE timing, damaged or truncated data, files over 1 MB and more than 5000 notes, drops notes outside the supported range and says how many, and places the clip on the selected track at the playhead. Imports and exports are not sent anywhere; they stay on the device.
- **MIDI clip drag-to-move** on the timeline with snapping (`dragMidiClipStart`), pointer capture and one undoable "Move MIDI clip" commit. A drag does not open the piano roll; a plain click still does. Arrow keys and the toolbar nudge buttons remain.
- **MIDI inspector** (`src/lib/midi/selection.ts`, `Inspector.tsx`): selecting a MIDI clip shows name, start in seconds, track, note count, length and a mute toggle; edits are undoable and use existing project fields (no schema change).
- **Count-in**: a transport toggle ("IN") adds one bar of clicks (the signature's numerator) before arrangement playback by delaying the playback anchor; pending clicks are cancelled by Stop. Tablet and desktop only for now (the phone transport row has no room).
- **Metronome level** slider (0–100% of a capped gain, default unchanged at 0.07), persisted; metronome clicks are scheduled by one shared `click()` and no longer double up during a count-in.
- Persisted keys: `cam-count-in`, `cam-metronome-level`.
- Tests: 8 new unit tests (76 total) and 10 new Playwright tests (73 total including the repaired beta.31 gesture test).

### Not in this release
- Count-in for recording (the recorder uses its own path), phone access to count-in and metronome level, selectable instrument voices for MIDI, velocity lane and multi-select in the piano roll, MIDI hardware input, FX browser, drum maker, local generator.
- Count-in and metronome timing were verified only by reading the scheduling logic and by UI persistence tests, not by measuring audio output or listening: NOT RUN by ear or with an audio analyser.

### Verification
- PASS (local, Node 22.23.5): `tsc -p cam.typecheck.json`, `tsc -p cam.e2e.typecheck.json`, ESLint, 76 unit tests, 73 Playwright tests (Chromium emulation, temporary out-of-repo config), `npm audit` 0 vulnerabilities, `vite build`, artifact smoke.
- Lesson recorded: CI runs `tsc -p cam.e2e.typecheck.json` before Playwright. Earlier Claude batches passed it by luck of style, not because it was run; it is now in the documented local gate.
- PENDING: canonical CI on the pushed commit, mirror sync, Cloudflare build. NOT RUN: physical devices, real touch, screen readers, MIDI hardware, human listening.

## 0.1.0-beta.31 — 16 December 2026 (cross-device MIDI workstation candidate)

**Authored by:** OpenAI ChatGPT (GPT-6) for the project owner. **Why:** piano-roll notes supported numeric editing but not direct pointer manipulation. **How:** pointer-captured movement by beat/pitch and right-edge duration resizing using the existing immutable MIDI model; viewport-parameterized Playwright acceptance; release documentation.

### Changes
- Drag notes horizontally to change beat position and vertically to change pitch; drag the right-edge grip to change duration.
- Pointer capture retains a gesture while the note moves. Invalid boundary updates retain the last valid note.
- Numeric pitch/start/duration/velocity controls remain for precise entry.
- Playwright simulates gestures at 390, 768, 1366 and 3440 CSS px. This is not physical-device certification.
- App and lockfile root version advanced to beta.31.

### Verification
- PENDING: source CI, browser acceptance, mirror synchronization, Cloudflare Workers Build and live bundle verification. (Update by Claude: the branch CI run failed on test typing; see beta.32 for the repair. It ships inside beta.32.)
- NOT RUN: physical Android/iOS touch, Windows native scaling and trackpad, tablet rotation, screen reader, real MIDI hardware and human listening.
- No MIDI hardware input, MIDI file import/export, selectable sample instruments, drum sequencer, sampler, buses or automation are added.

## 0.1.0-beta.30 — 16 December 2026 (release candidate; not yet production)

**Authored by:** Claude (Anthropic model `claude-sonnet-5-5`, via a Claude Code session) for the owner, DanielMac. **Why:** the transport had no way to set tempo by feel, the first open item of the audit's "B1" brick. **How:** pure tap-averaging helper with unit tests first, then a transport button, then Playwright checks at three phone widths and desktop.

### Changes
- New "Tap tempo" button in the transport (all breakpoints, 44 px target). Taps are averaged over the latest six; a gap over 2 s starts a new sequence; the result is clamped to 30–300 BPM. The tempo is applied once, 1.2 s after the last tap, as a single undoable "Tap tempo" change, and the button shows the live estimate while tapping. Disabled while recording.
- Pure helper `src/lib/timeline/tapTempo.ts`; 3 new unit tests (71 total); 4 new Playwright tests (63 total) covering desktop behaviour and no transport overflow at 320, 360 and 390 px.

### Not in this release
- Count-in before play/record and a metronome level control: both change engine scheduling and need their own careful change. Also still open: MIDI clip drag-to-move, MIDI/master inspector mode, FX browser, MIDI file I/O.

### Verification
- PASS (local, Node 22.23.5): typecheck, ESLint, 71 unit tests, Playwright (Chromium emulation, temporary out-of-repo config), npm audit, build, artifact smoke — numbers in `docs/BUILD_LEDGER.md`.
- Tap timing was checked by automated clicks about 600 ms apart, not by a human tapping; feel on a real touchscreen is NOT RUN.
- PENDING: canonical CI on the pushed commit, mirror sync, Cloudflare build.

## 0.1.0-beta.29 — 16 December 2026 (live; owner confirmed seeing it in the live web app; source CI run 49718941826 passed)

**Authored by:** Claude (Anthropic model `claude-sonnet-5-5`, via a Claude Code session) for the owner, DanielMac. **Why:** finish the shell items beta.28 deliberately left open (audit slices S4 and S8) so phones are no longer shown duplicate Play controls and the loop can be set precisely. **How:** pure validator plus unit tests first, then UI wiring, then Playwright acceptance, then the full local gate.

### Changes
- Phones show one Play control group: the Studio header's workspace Play/Stop group is hidden under 768 px (class `hide-on-phone`); the edge-dock Play and the transport's emergency Stop remain. Tablet and desktop are unchanged.
- New "Set loop range" button in the timeline toolbar opens an in-app dialog for numeric loop start and end in seconds. Input is validated by `src/lib/timeline/loopRange.ts` (numbers only, start ≥ 0, minimum 0.25 s, maximum 36000 s, millisecond rounding, empty fields rejected). The change is one undoable commit; the Loop button still controls whether the loop is on.
- Tests: 2 new unit tests (68 total) and 2 new Playwright tests (59 total).

### Still open
- Drag-to-move for MIDI clips, MIDI/master inspector mode, track-header context menu, piano-roll snap sharing, remaining native prompt/confirm in `useAppActions` and `WorkspaceTransport`.

### Verification
- PASS (local, Node 22.23.5): typecheck, ESLint, 68 unit tests, 59 Playwright tests (Chromium emulation, temporary out-of-repo config), `npm audit` 0 vulnerabilities, production build, artifact smoke.
- A test I wrote first accepted empty loop fields as 0; the unit test caught it and the validator now rejects them.
- PENDING: canonical CI on the pushed commit, mirror sync, Cloudflare build.
- NOT RUN: physical devices, screen readers, hardware, listening.

## 0.1.0-beta.28 — 16 December 2026 (live; owner confirmed seeing it in production)

**Authored by:** Claude (Anthropic model `claude-sonnet-5-5`, via a Claude Code session) for the owner, DanielMac. **Why:** the phone and tablet shell did not match the desktop (hidden Undo/Redo, a 220 px track column leaving about 110 px of clip lane on a 360 px phone, MIDI clips not editable from the timeline), and the owner asked for device compatibility before more features. **How:** source audit (`docs/UI_UX_TRANSITION_AUDIT.md`), then small scoped edits, new unit and Playwright tests, local checks and one push to ClassicBrandCo main.

### Shell coherence for phone, tablet and desktop
- Phone track header: the arrangement track column is now a single `--track-col` CSS variable (220 px on tablet/desktop, 140 px under 768 px) used by the header, ruler, loop overlay, playhead and empty state, replacing five hard-coded `220` literals. Measured visible clip lane in Chromium emulation: 360 px viewport 188 px (was about 110 px, read from the before screenshot), 390 px viewport 218 px, 320 px viewport 148 px. The 44 px touch-target rule is kept, so the M/S/R row sets the floor.
- Phone Undo and Redo are visible in the top bar; a compact save-state dot replaces the hidden "Saved locally" text. Top-bar spacing tightened so nothing overflows at 320 px.
- Loop and metronome are available on phones in the transport (with `aria-pressed`); the "Stop playback" label collapses to an icon on phones while keeping its accessible name.
- The transport is now `role="toolbar"` named "Transport" instead of a `<footer>` page landmark.
- Vocals, Effects, Bridge and "Settings & themes" are reachable from the phone project menu (the menu is height-limited so it no longer runs under the fixed action docks). The bottom tab bar is unchanged (five tabs plus New).
- MIDI clips on the timeline: selectable (`aria-pressed`), rename, duplicate, nudge one beat earlier/later (buttons and Arrow keys), delete (button or Delete key) with a confirmation dialog; all steps are undoable and use existing project fields (no schema change). Newly created MIDI clips are selected.
- Clip context menu is now `role="menu"` with `menuitem` items, Escape to close and Arrow/Home/End focus movement.
- Marker add/remove use in-app dialogs instead of native `prompt`/`confirm`; Delete/Backspace on a focused marker opens the remove dialog.
- Timeline snap choice persists in `localStorage` (`cam-timeline-snap`) with a safe fallback.
- Empty-state card is sized to the visible lane on phones.
- New pure helpers: `src/lib/timeline/snapPref.ts`, `src/lib/midi/clipOps.ts`. New tests: `tests/shell.test.ts` (5) and `e2e/shell.spec.ts` (23, including all ten themes at 360 px and 1440 px).

### Not in this release
- Single Play control per breakpoint (phones can still show a workspace Play and the edge Play), drag-to-move for MIDI clips, a MIDI/master inspector mode, track-header context menu, numeric loop start/end editing, sharing the snap value with the piano roll, replacing the remaining native `prompt`/`confirm` calls in `useAppActions` (Duplicate session) and `WorkspaceTransport`, tap tempo/count-in, FX browser, MIDI file I/O.

### Verification
- PASS (local, Node 22.23.5): `tsc -p cam.typecheck.json`; ESLint; 66 unit tests (was 61); 57 Playwright tests (34 existing unchanged plus 23 new); `npm audit --audit-level=low` 0 vulnerabilities; `vite build`; `scripts/smoke-build.mjs`.
- Playwright ran against a locally installed Chromium headless shell through a temporary out-of-repo config; the repository's `playwright.config.ts` is unchanged.
- PENDING: canonical GitHub Actions run on the pushed commit, exact source-to-mirror sync, Cloudflare Workers Build.
- NOT RUN: physical Android/iOS devices, Windows scaling, tablet rotation, screen-reader testing, real audio/MIDI hardware, human listening. Emulated viewports only.

## Documentation — 16 December 2026 (no application version change; app stays 0.1.0-beta.27)

### DAW reference research
- Add `docs/DAW_REFERENCE_RESEARCH.md`: evidence-labelled research on how Amped Studio and Veena work (browser-side audio engine, bridge-based VST, cloud for accounts/AI), corrections to the owner-supplied feature breakdowns, a free-tier cost model for Cloudflare Workers and Workers AI, keep/adapt/build/skip decisions and a numbered brick plan corrected for the shipped beta.27 MIDI foundation.
- Add `docs/UI_UX_TRANSITION_AUDIT.md`: read-only source audit of the desktop and mobile shell against the workstation spec, with a proposed beta.28 scope ("Shell coherence"), test plan and decisions requested. Findings are labelled CONFIRMED or VERIFY; nothing was run in a browser.
- Link the document from `README.md` and `AI_COPRODUCER_WORKSTATION_ROADMAP.md`; update the roadmap baseline to beta.27 and note that "Ampled" means Amped Studio.

### Verification
- PENDING: source CI on the exact commit, exact source-to-mirror sync, Cloudflare Workers Build.
- NOT RUN: any runtime behavior; documentation only. The author did not open either reference app.

## 0.1.0-beta.27 — 15 December 2026

### Playable MIDI foundation
- Add a backward-compatible beat-relative MIDI clip and note-event contract alongside existing audio clips, with strict pitch, velocity, channel, timing, event-count and track-reference validation.
- Add immutable MIDI note creation, quantization, move, resize, velocity, replace and delete operations; legacy version-one projects normalize missing MIDI data to an empty collection.
- Add a responsive 16-beat piano-roll editor with snap selection, note creation, selection, numeric pitch/start/duration/velocity editing and deletion.
- Schedule oscillator-backed MIDI note voices through the existing shared AudioEngine track graph, using project tempo and time signature; support MIDI-only sessions, loop-window clipping, seek/restart and voice cleanup through the engine lifecycle.
- Enable the Studio workspace transport for MIDI-only projects with at least one unmuted note; muted/empty MIDI projects remain unavailable for playback.
- Keep MIDI data in the native project object so local persistence and CAMX manifest validation retain it; no new media blobs or second audio engine.
- Remaining scope: mouse drag/resize in the piano roll, selectable instrument/sample voices, MIDI hardware input, Standard MIDI File import/export, drum sequencing and sampler workflows.

### Verification
- PASS: initial feature CI run [#127](https://github.com/ClassicBrandCo/CamStudio/actions/runs/49598696465) on commit `ec2e014572614a0f8bbaf5c0428d3b8d22f4f377`.
- PASS: scheduler integration CI run [#128](https://github.com/ClassicBrandCo/CamStudio/actions/runs/49600526824) on commit `72e8d8b6a64900d49a4ddfe0519461ed0c2c1a36`.
- PASS: loop-cycle/muted-scope unit tests and MIDI create/save/reload Playwright acceptance in run [#131](https://github.com/ClassicBrandCo/CamStudio/actions/runs/49602854351) on commit `ede0bed78e031db2c11426f771ddc91b86091938` (61 unit tests; 34 Playwright tests).
- PASS: MIDI-only Studio transport, browser oscillator creation during arrangement playback and Stop-to-idle acceptance in run [#133](https://github.com/ClassicBrandCo/CamStudio/actions/runs/49604168200) on commit `32f682ad04e63e249bcec3c8510d45eb20d6370e` (34 Playwright tests passed).
- PASS: final main-branch CI run [#135](https://github.com/ClassicBrandCo/CamStudio/actions/runs/49605750872) on merge commit `8194f31687b20f456999a83fa496513453b94410` — all CI jobs passed; exact SHA fast-forward-synced to Classic4440/CamStudio:main.
- PASS: Cloudflare Workers Build `e3038ad5-c835-4893-9431-74bcb7b94a8f` deployed the same commit; Worker `camstudio` version 96 (`e8955d9c-baf6-4f63-b448-2837ac2446fc`), deployment `dd4a05a8-e31a-4461-b31b-5745d6c6520e`, 100% traffic. Live beta.27 HTML, JavaScript and CSS version checks passed.
- NOT RUN: physical Android/iOS, actual Windows scaling/input, tablet rotation, external MIDI/audio hardware, screen-reader audit and human listening acceptance.

## 0.1.0-beta.26 — 15 December 2026

### Persistent source-preview dock
- Keep the active Library source preview visible above mobile navigation and across workspace route changes.
- Add persistent play/pause, stop and seek controls while retaining the shared AudioEngine as the only playback owner.
- Require explicit confirmation before a source preview replaces another active playback source.
- Keep preview playback scoped to the selected source asset; do not add a second audio engine or duplicate source media.
- Preserve local-only source ownership; no automatic upload, sample-pack catalogue, licensing claims or project schema changes.

### Verification
- PASS: canonical source CI run #120; TypeScript, ESLint, unit tests, production build, artifact smoke, offline-worker check, release metadata and responsive Playwright acceptance.
- PASS: exact source commit synchronized to Classic4440/CamStudio:main; Cloudflare Worker version 95 received 100% production traffic and live bundle verification passed.
- NOT RUN: physical Android/iOS, real Windows scaling/input, tablet rotation, external audio/MIDI hardware and human listening acceptance.

## 0.1.0-beta.25 — 15 December 2026

### Timeline snap-grid controls
- Replace the fixed sixteenth-note snap toggle with a selectable grid: 1 Bar, 1/2 Bar, 1 Beat, 1/2 Beat, 1/4 Beat, or Free.
- Calculate grid intervals from the active project tempo and time signature, including compound meters.
- Apply the selected grid consistently to pointer-based clip movement and keyboard nudging.
- Preserve free movement when snapping is disabled; no audio engine, recording, project schema or CAMX format changes.

### Verification
- PASS: canonical source CI run [#111](https://github.com/ClassicBrandCo/CamStudio/actions/runs/49567769282) on exact source commit `71065b09ef6c5ca9bfc03be1f51c3d43f82fd87a` — TypeScript, ESLint, unit tests, production build, release metadata and responsive Playwright acceptance.
- PASS: exact source commit synchronized fast-forward-only to `Classic4440/CamStudio:main`; both main refs match `71065b09ef6c5ca9bfc03be1f51c3d43f82fd87a`.
- PASS: Cloudflare Workers Build `5c86860b-f707-41d1-af34-97e2cb922879` succeeded from the Classic4440 main push.
- PASS: Worker `camstudio`, version 94 (`5a8897c2-54d0-4af3-ab6b-aa46696c7c47`), deployment `85806205-f06e-4caf-9c87-f742da4b4d5e`, 100% traffic.
- PASS: live beta.25 HTML, versioned JavaScript and CSS assets returned HTTP 200; release workflow confirmed the JavaScript bundle contains `0.1.0-beta.25`.
- NOT RUN: physical Android/iOS, real Windows display scaling, tablet rotation, external MIDI/audio hardware and human audio acceptance.

## 0.1.0-beta.24 — 14 December 2026

### Apple HIG responsive workstation controls
- Move the global transport directly below the sticky desktop project header; retain a frosted sticky control strip while workspace content scrolls independently.
- Anchor mobile transport above the safe-area-aware bottom navigation and expose editable BPM in the mobile thumb zone.
- Add mobile Play, Save and Export to the floating thumb-zone action dock.
- Add a desktop bottom action dock for Play, Save and Export; remove primary Save and Export buttons from the top header.
- Enforce 44×44px minimum button hit areas, including icon-only controls and buttons previously constrained by smaller utility classes.
- Convert Home and Mixer into desktop CSS Grid dashboards with independently scrollable project, track and master panels.
- Preserve playback ownership, recording capture, session persistence, export flows, the collapsible desktop sidebar and five-destination mobile navigation.
- Add responsive acceptance tests for mobile/desktop action docks, BPM placement, sticky transport, dashboard scrolling and 44×44px button targets.

### Verification
- PASS: Cloudflare Workers Build `83eac0c0-8064-4fbc-922d-b2e7dd363314` for source commit `5ed3569335b191bd9032f81188f67dfea2ebdf2e`; `npm ci` completed, dependency audit reported zero vulnerabilities, Vite production build completed (2,246 modules), and production artifact smoke test passed.
- PASS: Cloudflare deployment — Worker `camstudio`, version 89 (`c01e4db8-f5b9-42f4-83f4-720464bcd4e8`), deployment `b40802f0-9df5-4dd6-b51e-39904f5365e4`, 100% traffic.
- NOT RUN: GitHub Actions CI for the Classic4440 source commit. The existing workflow's CI jobs are repository-guarded for ClassicBrandCo; no check runs were reported for the source commit.
- BLOCKED: ClassicBrandCo mirror synchronization. Its existing workflow only supports ClassicBrandCo → Classic4440. No reverse sync or workflow modification was attempted.
- NOT RUN: ESLint, TypeScript CI gate, unit tests and Playwright responsive suite. The configured Cloudflare build command runs production build and artifact smoke only; acceptance tests were added but not executed in this run.
- NOT RUN: physical iOS/Android, actual Windows display scaling, tablet rotation, screen-reader review and hardware/audio acceptance.

## 0.1.0-beta.23 — 13 December 2026

### Responsive workstation shell and navigation
- Replace the persistent mobile side rail with a five-destination sticky bottom tab bar sized for thumb reach, including a raised New Project action.
- Hide the desktop navigation rail on phones; retain the full workspace navigation on tablet and desktop.
- Add a collapsible desktop sidebar with persistent user preference and an expanded 232px / compact 76px layout.
- Keep the project header anchored above the workspace and add reduced-motion-aware Framer Motion route transitions.
- Give each routed workspace its own vertical scroll container so content movement stays inside the work surface.
- Preserve existing recording transport, save behavior, themes, audio workflows and local-first data handling.
- Keep the Record mobile dock clear of the new bottom navigation and account for device safe-area insets.

### Verification
- PASS: source CI — TypeScript, ESLint, unit tests, production build, production-artifact smoke test, offline service worker and release metadata.
- PASS: dependency audit — `npm audit --audit-level=low`, zero reported vulnerabilities.
- PASS: Playwright responsive acceptance — 27/27 tests, including 320px–5K viewports, Windows 150%/200% scaling approximations, mobile navigation, Play/Export/New actions, keyboard accessibility, reduced motion and recording flows.
- PASS: exact source commit `249d9daabeafef3426a75745809f7a95b6c2c60e` fast-forwarded to `Classic4440/CamStudio:main`.
- PASS: Cloudflare Workers deployment — Worker `camstudio`, version 84, deployment `a403aadd-a651-462c-8520-7a6cc63edb10` (100% traffic).
- PASS: live `https://camstudio.uwon.workers.dev` index, JavaScript and CSS assets returned HTTP 200 and the JavaScript bundle contained `0.1.0-beta.23`.
- CI evidence: [CAM Studio CI run #99](https://github.com/ClassicBrandCo/CamStudio/actions/runs/49117741761).
- NOT RUN: physical Android/iOS, real Windows display scaling, tablet rotation, screen-reader review and hardware/audio acceptance. Browser viewport coverage is not a substitute for device testing.

## 0.1.0-beta.20 — 13 December 2026 (candidate, superseded)

### Mobile workstation interactions and short-screen layouts
- Add a touch-first mobile track/clip inspector bottom sheet with accessible dialog semantics and safe-area padding.
- Clarify Studio mobile editing: clip selection and pointer-based drag remain available, while exact track/clip values are exposed through Inspect.
- Raise touch targets for timeline track selection, M/S/R controls and track actions.
- Add roving keyboard focus and arrow/Home/End navigation to mobile section tabs.
- Remove the app shell's 540px minimum-height trap and compact topbar/transport/navigation on short landscape screens.
- Replace the stale hardcoded transport build label with the injected release version.
- Extend responsive coverage to Windows 150%/200% logical viewports and phone landscape sizes, including coarse-pointer inspector access.
- No audio engine, recording, DSP, project persistence, vocal preset or CAMX behavior is intentionally changed.

### Verification
- PENDING: source CI, scaled-Windows/landscape responsive suite, mobile inspector interaction, exact mirror synchronization, Cloudflare Workers Build and live smoke.
- NOT RUN: physical Android/iOS, actual Windows display scaling, tablet rotation, full screen-reader review, microphone hardware and human audio acceptance.

## 0.1.0-beta.19 — 13 December 2026

### Dependency cleanup
- Remove the unused direct `crypto-js` dependency after the source audit found no application, script, test or configuration imports.
- Regenerate `package-lock.json` from the package manifest with npm; the package is absent from the beta.19 lockfile.
- No application source, audio engine, recording, vocal DSP, project persistence or CAMX behavior is intentionally changed.

### Verification
- PASS: branch-scoped npm lockfile regeneration workflow run 49088495476; package and lockfile root versions both read `0.1.0-beta.19`; no `crypto-js` package remains in the lockfile.
- PASS: source CI run `49089483512` — TypeScript, ESLint, unit tests, Vite production build, artifact smoke, offline worker and release metadata.
- PASS: Playwright Chromium — 18/18 tests, ten workspace routes across eleven viewport profiles from 320×640 to 5120×2880; includes accessibility smoke checks and fake-microphone capture/decode/local commit.
- PASS: npm audit — zero vulnerabilities after removing `crypto-js` from the manifest and lockfile.
- PASS: exact source commit `3852b5f91955c8fc2e58c18f6b9047a962218a0e` synchronized to `Classic4440/CamStudio:main`.
- PASS: Cloudflare Workers Build `9078d1c4-1486-4c1b-a499-d7a34d8d0fe0` succeeded for the exact source commit.
- PASS: Worker version 81 (`bd93f35a-71a8-46da-b56c-b4c13f521cc8`) deployed at 100% traffic; deployment `db03a051-fe13-4a6b-8703-57e4c134140a`.
- PASS: live smoke served beta.19 HTML, versioned JavaScript and CSS assets.

## 0.1.0-beta.18 — 13 December 2026

### Unified workstation visual system
- Add shared theme-aware design tokens for control/card/panel geometry, elevation, motion timing and keyboard focus treatment.
- Normalize the visual finish of shared surfaces, buttons, icon controls, form controls, navigation, dialogs and notifications across the workspace.
- Add high-density 5K viewport acceptance at 5120 × 2880 alongside phone, tablet, Windows laptop, desktop and ultrawide profiles.
- Add explicit reduced-transparency and forced-colors fallbacks while preserving reduced-motion behavior and the existing recording attention cue rules.
- Preserve all ten existing themes and leave audio engine, recording, DSP, project persistence and CAMX behavior unchanged.

### Audio-browser regression gate
- Add a Chromium fake-microphone recording lifecycle test: arm a track, capture, stop, decode and commit a local take.
- Use synthetic audio input only; this does not replace physical microphone, device-switching, headphone-monitoring or human listening acceptance.

### Verification
- PASS: source CI run 49088256515 — TypeScript, ESLint, unit tests, production build, artifact smoke, offline worker and release metadata validation.
- PASS: Playwright Chromium — 18/18 tests, ten workspace routes across eleven viewport profiles from 320px phone width through 5120px 5K.
- PASS: accessible-name and keyboard Tab smoke checks; reduced-motion behavior; phone section navigation; no microphone request during route loading.
- PASS: synthetic microphone lifecycle — arm, capture, stop, decode and commit a local dry take.
- PASS: npm audit — zero vulnerabilities.
- PASS: exact source commit 42a3eda2c0586eb59a40924e490bc94afd09dbfb synchronized to Classic4440/CamStudio:main; beta.18 runtime merge commit 6ea9a7690905d1dfa42f79e700cc49126e2e733c is its ancestor.
- PASS: Cloudflare Workers Build 6337fa6b-74bf-40ab-9bbb-bf993f8808ca succeeded; Worker version 79 (ba8c8cdf-35c3-46ae-af0f-08fa0eb3d359) received 100% traffic.
- PASS: production sync job verified the live HTML, versioned JavaScript bundle and CSS responses.
- NOT RUN: physical Android/iOS, Windows scaling and input, tablet rotation, screen-reader/full keyboard traversal, measured contrast, physical microphone/device switching, monitoring latency and human audio acceptance.

## 0.1.0-beta.17 — 13 December 2026

### Accessibility regression gates
- Add a workspace-wide accessible-name smoke test for visible buttons and links across all ten routes.
- Add a keyboard Tab entry smoke test for Studio.
- Document the boundary between automated accessibility smoke checks and manual screen-reader, focus, contrast and full keyboard acceptance.

### Verification
- PASS: source CI run 49086955874 — TypeScript, ESLint, unit tests, production build, artifact smoke, offline worker and release metadata validation.
- PASS: Playwright Chromium — 16/16 tests, ten workspace routes across ten viewport profiles from 320px phone width through 3440px ultrawide.
- PASS: accessible-name smoke check for visible buttons and links across all ten routes; keyboard Tab reaches a visible, enabled Studio control.
- PASS: npm audit — zero vulnerabilities.
- PASS: exact commit `da4e37fa168e5f8f75b28f89742c687c175bdc5a` synchronized to `Classic4440/CamStudio:main`.
- PASS: Cloudflare Workers Build `5c33a6d7-9562-49c9-b207-8f5c904fcece` succeeded; Worker version 75 (`47b9ff26-b6df-4f74-804d-6a9bd010a382`) received 100% traffic.
- PASS: post-deployment live HTTP/version/JavaScript/CSS smoke verification.
- NOT RUN: physical Android/iOS, hands-on Windows browser, screen-reader, full keyboard traversal, contrast, real microphone/device switching, latency and human audio acceptance.
- No audio engine, recording, vocal preset, DSP or project format runtime behavior is intentionally changed in this test-and-release-gate update.

## 0.1.0-beta.16 — 13 December 2026

### Responsive acceptance and release gates
- Add pinned Playwright 1.66.0 browser tests covering all ten workspace routes across ten viewport profiles from 320px phone width through 3440px ultrawide.
- Assert no document or workspace horizontal overflow, expected sidebar breakpoints, mobile Record/Settings controls, and no microphone capture request during route loading.
- Add reduced-motion and mobile workspace-tab interaction checks.
- Gate production mirror synchronization and Cloudflare deployment on the new Chromium responsive acceptance job, in addition to existing typecheck, lint, unit, build, artifact and release-spec gates.
- Preserve the distinction between automated viewport checks and manual real-device/audio/accessibility acceptance.

### Verification
- PASS: Playwright Chromium — 14/14 tests, ten workspace routes at ten viewport profiles (320px to 3440px), no document/workspace horizontal overflow.
- PASS: first viewport run detected Studio's 349px phone-width min-content overflow; Studio sizing, compact mobile transport and touch-scrollable timeline toolbar were corrected; all phone profiles passed on rerun.
- PASS: Record and Settings mobile tabs, tablet/desktop controls, no microphone capture on route load, and reduced-motion behavior.
- PASS: source CI — TypeScript, ESLint, unit tests, production build, artifact smoke, offline-worker and release metadata checks.
- PASS: npm audit — zero vulnerabilities.
- PASS: exact runtime release commit synchronized from ClassicBrandCo/CamStudio to Classic4440/CamStudio.
- PASS: Cloudflare build d38195fc-0db5-4135-a910-a7d5a3f4c52b succeeded; Worker version 70 received 100% traffic.
- PASS: post-deployment live HTTP/version/JavaScript/CSS smoke.
- NOT RUN: physical Android/iOS, hands-on Windows browser, screen-reader, keyboard-only, real microphone/device switching, latency and human audio acceptance.

## 0.1.0-beta.15 — 13 December 2026

### Build-toolchain cleanup
- Added explicit `.ts` extensions to the Vite configuration's local TypeScript imports so Vite 8's native config loader no longer emits its extensionless-import compatibility warning.
- Kept the beta.14 dependency remediation intact: Wrangler remains pinned, and the audited dependency graph remains the baseline.
- This is a build-toolchain cleanup only; it does not claim that deprecated upstream packages have been replaced or that physical-device acceptance is complete.

### Verification
- PASS: source CI — TypeScript, ESLint, unit tests, Vite production build, artifact smoke test, offline-worker verification, and release metadata validation.
- PASS: exact source commit synchronized to `Classic4440/CamStudio:main`.
- PASS: Cloudflare build `9aca86c7-21c4-4ca4-8a28-6e44b07c0162`; Worker version 65 deployed at 100% traffic.
- PASS: live HTTP/version/JavaScript/CSS smoke test.
- PASS: npm audit — zero vulnerabilities; Vite native config-loader extension warning no longer appears in the Cloudflare build log.
- NOT RUN: real-device audio, Windows/browser accessibility, and manual responsive viewport acceptance.
- NOT RUN: real-device audio, Windows/browser accessibility, and manual responsive viewport acceptance.

## 0.1.0-beta.14 — 12 December 2026

### Release reliability and security
- Removed unused `jspdf` and `xlsx` packages, including the critical jsPDF advisory and the vulnerable SheetJS package with no upstream fix available.
- Removed the unused Tailwind typography package and updated React Router, Zod, the form resolver, Vite and its React plugin to supported patched releases.
- Pinned Wrangler `4.173.1` exactly in `package.json` and `package-lock.json`; the Cloudflare deploy command uses that same exact version.
- Added a production artifact smoke test for built JS/CSS references, app entry, PWA manifest, favicon and offline worker.
- Enabled persistent Cloudflare invocation logs and traces at 10% sampling, with query-string redaction; persisted the same configuration in `wrangler.jsonc`.
- Added a post-mirror live smoke test that waits for Cloudflare and verifies the served beta version and JavaScript/CSS asset responses.

### Verification
- PASS: dependency refresh workflow — TypeScript, ESLint, unit tests, Vite build and artifact smoke test.
- PASS: npm audit — 0 vulnerabilities across all severities after dependency remediation.
- PASS: final beta.14 source CI, exact commit transfer to Classic4440/main, Cloudflare Workers Build/deployment, 100% Worker traffic, and post-deploy live HTTP/version/asset smoke test.
- NOT RUN: physical-device microphone/audio acceptance, Android install/update, and manual Windows/browser accessibility checks. APK/OTA remain paused.

Deployment evidence and remaining device-acceptance boundaries: [RELEASE_READINESS_BETA14.md](RELEASE_READINESS_BETA14.md).

## 0.1.0-beta.13 — 12 December 2026

### Mobile and Windows transition
- Promoted the labelled desktop workspace rail to the 1024px breakpoint so standard Windows laptop and desktop widths get the full navigation rather than the compressed tablet rail.
- Kept the compact 64–76px icon rail for phones and intermediate tablet widths; the phone recording dock and existing thumb-first section tabs remain intact.
- Clarified the desktop file actions as **Import Audio** and **Export Mix**; the project menu retains audio import, CAMX import, export, backup and session actions.
- Added restrained theme-aware glass surfaces and subtle desktop navigation feedback, with reduced-transparency and mobile performance fallbacks.
- Preserved the ten curated themes and local theme persistence.

### Release engineering
- Kept ClassicBrandCo/CamStudio as the only GitHub Actions verification account and Classic4440/CamStudio as the Cloudflare production mirror.
- Updated mirror sync to disable Classic4440 repository Actions workflows before pushing production commits, preventing duplicate CI consumption on the exhausted account.
- Android APK and OTA remain paused.

### Verification
- Pending source CI, release-spec validation, production mirror sync and Cloudflare Workers Builds for this commit.
- Manual Windows browser, phone viewport, accessibility and physical-device audio checks remain required.

## 0.1.0-beta.12 — 12 December 2026

### Desktop and large-screen UX
- Expanded navigation into a labelled desktop workspace rail while retaining compact phone/tablet navigation.
- Added direct desktop Import Audio and Export Mix actions; added CAMX import to the project actions menu.
- Refined system typography, full-width layout, translucent toolbar, surface hierarchy and large-monitor spacing.
- Added Porcelain, Champagne, Sapphire and Forest to the existing Ink, Midnight, Graphite, Paper, Goldline and Royal themes.

### Repository and release engineering
- Established ClassicBrandCo/CamStudio as the development and GitHub Actions verification repository.
- Established Classic4440/CamStudio as the production mirror watched by Cloudflare Workers Builds.
- GitHub Actions validates the exact source commit before fast-forward-only transfer to Classic4440/main.
- Removed direct Wrangler/Cloudflare deployment from GitHub Actions. Cloudflare Workers Builds owns production builds from Classic4440/main.
- Added release metadata consistency and version-increment checks to the source CI gate.
- Android APK/OTA packaging remains paused and is not part of this release.

### Preserved
- Existing mobile navigation, recording workflow, audio engine, project persistence, import/export handlers and CAMX format remain unchanged by this shell/navigation refinement.

### Verification status
- Desktop code and theme changes are present; CI verification and source-to-production transfer are pending.
- Cloudflare deployment is not marked successful until the Classic4440-triggered Workers Build succeeds and the live Worker is checked.
- Manual desktop browser acceptance and real-device audio regression remain outstanding.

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
