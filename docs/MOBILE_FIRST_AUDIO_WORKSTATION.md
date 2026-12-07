# Mobile-First Audio Workstation: Architecture and UX Contract

Status: proposed implementation contract  
Target application: CAM Studio  
Reference application: NoteLab (repository: `Classic4440/NoteLab`)  
Production status: documentation only; no runtime behavior or production configuration is changed by this document.

## Product direction

CAM Studio is the primary recording, vocal editing, multitrack playback, mixing and export workstation. NoteLab remains the MIDI/composition companion. CAM Studio should absorb proven vocal capabilities from NoteLab while retaining its own native Web Audio engine, project model, local-first storage and CAMX workflow.

This is not a visual clone of NoteLab or a wholesale engine transplant. The goal is a more coherent mobile audio workflow than either current application, with desktop and tablet capabilities preserved.

## Repository baseline audited

### CAM Studio

- The application shell is a full-height workspace with a persistent global footer transport in `src/App.tsx`.
- The native audio engine is in `src/lib/audio/engine.ts`; it owns playback scheduling, decoded buffers, track graphs and playback ownership.
- Capture is in `src/lib/audio/recorder.ts`; it uses `getUserMedia` + `MediaRecorder`, writes one-second chunks to the capture journal and preserves the original dry take.
- Track processing is represented by CAM Studio's own `Chain` type and native graph in `src/lib/audio/graph.ts`.
- Recording, vocal processing, timeline editing, mixer, project persistence and Android packaging already exist as separate areas.
- `src/pages/Studio.tsx` explicitly describes mobile as playback, file review and quick takes, and directs precision editing to desktop. This is a product limitation to remove in stages, not a permanent design rule.
- The shell currently uses a minimum viewport height and global transport footer. Mobile work must account for short screens, safe areas, browser chrome and the native Android shell.

### NoteLab

- The Vocal Lab is in `src/pages/VocalLab.tsx`; its phone layout has a compact console, pinned record dock and swipeable Edit / Beat / FX / Tune / Export workspaces.
- Capture is in `src/lib/vocal/recorder.ts`; it prefers AudioWorklet capture when the render clock is healthy and falls back to MediaRecorder when worklet capture is unreliable.
- NoteLab includes signal-quality checks, recorder diagnostics, interruption recovery, take editing with undo/redo, vocal chain processing, custom presets, WAV rendering and Snap to Scale.
- The vocal effects graph is in `src/lib/vocal/chain.ts`. It uses native Web Audio nodes for most effects and Tone.PitchShift only for the optional pitch stage.
- NoteLab's MIDI/composition engine and vocal recorder are separate systems. Do not couple their lifecycles during migration.
- NoteLab's mobile UI measurements are browser-emulation results; real Android thumb reach, TalkBack, landscape and device audio acceptance still need physical-device testing.

## Non-negotiable architecture rules

1. **One source of truth for each audio session.** CAM Studio's project/session model remains authoritative inside CAM Studio. Do not create a parallel NoteLab project model inside it.
2. **Keep capture and playback independent.** Recording a new layer must not stop reference playback or existing takes. Capture and playback must have separate ownership, lifecycle and error reporting.
3. **Dry source is immutable.** Record and retain original dry audio. Effects, edits, tuning and exports are non-destructive derivatives.
4. **No unverified engine transplant.** Do not replace CAM Studio's playback scheduler or graph with NoteLab's Tone.js engine. Port pure DSP and effect behavior selectively behind CAM Studio-compatible adapters.
5. **Feature gates follow device evidence.** A feature is not complete because TypeScript, unit tests or desktop browser tests pass. Android acceptance is required for recording, playback, routing, recovery and touch editing.
6. **No silent failure.** Audio operations expose explicit preparing, ready, recording, playing, paused, recovering, error and stopped states where applicable.
7. **Bound mobile resource use.** Enforce decoded-memory limits, take-duration limits, effect CPU budgets and predictable cleanup. Provide a low-power mode without silently changing a user's source.
8. **Keep backend boundaries.** Use the existing Lanes identity/authorized production-asset services for shared creative assets where already configured. Do not merge Cam Leinad catalogue data or CAM OS data into this migration. Never move service-role credentials into browser code.
9. **Keep desktop capability.** Responsive design changes presentation and interaction density, not the underlying editing capability or project data.
10. **Preserve release discipline.** Use feature branches and pull requests. Do not merge or deploy from an audit branch. Keep app version, lockfile, build identity, changelog, Android versionCode and release ledger synchronized for actual releases.

## Mobile interaction model

### Main workspaces

Use a small, stable set of primary destinations:

- **Record** — capture, input/output routing, monitor controls, count-in and take list.
- **Edit** — multitrack timeline, clip selection, trim/split/mute, undo/redo and take comping.
- **FX** — vocal presets, effect chain, per-effect controls and A/B dry/processed audition.
- **Mix** — track levels, pan, mute/solo, sends and master meter.
- **Library** — local takes, imports, projects and authorized shared assets.

On phones, expose these as a compact bottom navigation or workspace switcher with clear labels. On tablets and desktop, expand to a rail/sidebar and multi-pane workspace. Do not hide essential tasks behind hover or desktop-only controls.

### Persistent capture/transport dock

- The active workspace owns its own primary Play/Stop/Audition control. Avoid a second ambiguous universal Play button.
- During capture, keep the Record / Stop control pinned and visible above navigation and the Android gesture area.
- Keep a compact time counter, recording state and input level visible while scrolling.
- Distinguish reference playback, take audition and full-session playback by label and visual state.
- Prevent accidental stop or destructive actions with deliberate confirmation only where loss is possible; never interrupt an active recording by navigating away without warning/recovery.

### Recording flow

1. User chooses input and output separately; input selection must not silently change the monitoring output.
2. Show permission, device connection and monitoring state before capture.
3. Request microphone access only after an explicit user action.
4. Show a live meter and waveform without allowing visual animation to block the audio thread.
5. Keep existing reference tracks/takes audible when the user records an overdub, with safe monitoring defaults to prevent feedback.
6. Save journaled chunks while recording and show recoverable state after interruption.
7. On stop, validate non-empty signal, duration, RMS/peak and decoding before presenting a saved take.
8. Keep the original dry recording accessible even when a processed preview is selected.

### Editing flow

- Keep the selected clip and waveform visible while editing.
- Provide large, context-aware touch actions for trim, split, duplicate, mute, delete, undo and redo.
- Support pinch zoom and horizontal timeline navigation without hijacking vertical page scroll.
- Use a selection handle with a generous hit region; show the selected time range and snap state.
- Offer a compact contextual action sheet rather than crowding the timeline with every control.
- Preserve the desktop precision editor and keyboard shortcuts.

### Effects flow

- Show one focused effect at a time on narrow screens; show a rack or multi-column layout on larger screens.
- Provide a searchable preset browser with categories and editable user presets.
- Make dry/processed A/B explicit and level-matched where feasible.
- Avoid loading expensive pitch processing until it is enabled.
- Keep original takes unchanged; render processed audio only for preview/export.
- Clearly identify style-inspired presets as starting points, not artist-authentic settings.

## Android UX and accessibility requirements

- Interactive targets: at least 48dp in both dimensions, with approximately 8dp separation where practical.
- Respect system font scaling, TalkBack labels, focus order, reduced motion and high contrast.
- Account for display cutouts, gesture navigation, keyboard visibility, safe-area insets and browser/native status bars.
- Do not force portrait orientation. Reflow for landscape, tablets, foldables and split-screen.
- Prefer bottom-reachable primary actions on phones. Secondary and destructive actions belong in contextual sheets or menus.
- Avoid horizontal page overflow. Horizontal scrolling is allowed only inside an intentional timeline/editor surface with clear affordances.
- Use loading and disabled states that explain why a control is unavailable.
- Keep the primary workflow usable at 360x640 and 360x720 CSS-pixel viewports, then verify at 390x844, 412x915, landscape and tablet widths.

## Audio capability migration map

| Capability | NoteLab source | CAM Studio integration direction |
| --- | --- | --- |
| Worklet + MediaRecorder fallback | `src/lib/vocal/recorder.ts` | Adapt capture strategy into CAM Studio's capture service only after comparing its journal format, sample-rate handling, state machine and Android tests. Preserve CAM Studio's existing recovery format or write an explicit migration adapter. |
| Signal validation and diagnostics | `src/lib/vocal/recorderUtils.ts`, diagnostics UI | Port pure validation helpers and diagnostics data model; do not copy page-level UI state. |
| Capture recovery | `src/lib/vocal/captureJournal.ts`, `captureRecovery.ts`, `takeRecovery.ts` | Reconcile with CAM Studio's `src/lib/audio/captureJournal.ts`; one authoritative journal/recovery path per CAM Studio take. |
| Vocal effects | `src/lib/vocal/chain.ts`, `types.ts` | Map supported parameters into CAM Studio's `Chain` schema and native graph. Keep optional pitch processing isolated and lazy-loaded. |
| Presets | `src/lib/vocal/presets.ts`, `customPresets.ts` | Add a versioned preset adapter and explicit save/import/export behavior. Never persist incompatible raw chain objects without schema validation. |
| Take editing | `src/lib/vocal/takeEdit.ts` | Reuse pure edit concepts where useful, but integrate with CAM Studio's clip/asset model and immutable source assets. |
| Snap to Scale | `src/lib/vocal/snap.ts` | Port as an offline render/preview operation with latency and quality disclosures; do not run heavy pitch analysis on the UI thread. |
| WAV rendering | `src/lib/vocal/render.ts`, `wav.ts` | Reuse tested pure rendering/encoding only after sample-rate, channel and memory-boundary compatibility tests. |
| MIDI/composition | NoteLab composer, MIDI and arrangement modules | Keep in NoteLab first. Define an interoperable export/import boundary (MIDI + audio stems + tempo/markers) before any code-level merge. |

## Delivery phases and acceptance gates

### Phase 0 — Baseline and protection

- Record exact main-branch SHAs, package versions, workflows and production URLs.
- Audit CAM Studio's current record/playback lifecycle, storage journal, project model, mobile shell and Android build.
- Capture existing behavior in regression tests before changing the engine.
- Inventory NoteLab vocal capabilities and identify pure modules versus page-coupled modules.
- Do not modify Supabase schemas, policies, secrets, Cloudflare bindings or production deployments in this phase.

**Gate:** written architecture map, passing baseline CI, no unreviewed production changes.

### Phase 1 — Mobile shell and recording ergonomics

- Replace the mobile "quick takes only" limitation with an adaptive Record / Edit / FX / Mix / Library experience.
- Introduce a pinned capture dock with safe-area handling and stable workspace navigation.
- Separate input and output device selectors and persist explicit user choices.
- Ensure the recording view does not jump or reflow when meters/waveforms become active.
- Make existing reference playback and overdub behavior understandable and testable.

**Gate:** responsive layout tests at the target viewports; all interactive targets measured; Android capture/monitor/stop test passes on real hardware.

### Phase 2 — Capture reliability

- Compare the two recorder state machines and choose a single CAM Studio capture contract.
- Evaluate worklet health and render-clock advancement before selecting the worklet path; retain MediaRecorder fallback.
- Validate captured samples before accepting a take.
- Test permission denial, device unplug, app backgrounding, screen lock, low storage, browser interruption, orientation change and process death.
- Keep recovery idempotent and prevent duplicate recovered takes.

**Gate:** Android real-device recording, playback and interrupted-capture recovery matrix passes; no silent empty takes.

### Phase 3 — Vocal editing and processing

- Add non-destructive take editor operations, undo/redo and comping.
- Port compatible EQ, compression, de-essing, delay, reverb and preset behavior.
- Add custom preset persistence with schema versioning.
- Add offline pitch correction/Snap to Scale as an opt-in render operation after quality and performance testing.
- Keep dry source, processed preview and exported render distinct.

**Gate:** effect bypass and A/B tests, render determinism tests, memory/performance budget, Android playback comparison and export round-trip pass.

### Phase 4 — Multitrack mobile editing and mixing

- Enable touch-friendly timeline editing on phones rather than displaying a desktop-only warning.
- Add track-level audition, mute/solo, gain/pan and contextual edit sheets.
- Keep track playback isolated from take preview and recording monitoring.
- Add low-power behavior for older devices without changing project content.

**Gate:** no transport ownership collisions; timeline gesture tests; real-device multi-track playback and export pass.

### Phase 5 — MIDI and composition interoperability

- Keep NoteLab as the MIDI/composition source of truth initially.
- Define an explicit interchange format for MIDI, tempo, markers, stems and project metadata.
- Test round-trip import/export before considering a shared composer package.
- Never copy the old MIDI playback implementation into CAM Studio without separate Android playback acceptance.

**Gate:** round-trip fixture suite and real-device playback tests pass.

### Phase 6 — Release and operational verification

- Synchronize version, changelog, lockfile, build identity, Android versionCode and release ledger.
- Verify CI and Android APK artifacts by exact workflow run and commit SHA.
- Verify Cloudflare Workers build/deployment separately; a green GitHub CI run is not proof of a successful Worker deployment.
- Test the installed APK on physical Android hardware before marking mobile audio acceptance complete.
- Keep production deployment and database changes behind separate explicit review gates.

## Required regression matrix

| Scenario | Expected result |
| --- | --- |
| Record a six-second voice take | Non-empty decoded samples, stable duration and usable signal diagnostics |
| Record while reference audio plays | Reference continues; new take is captured independently |
| Stop and immediately audition take | Correct take plays through the selected output |
| Change output device | Playback route changes without silently changing microphone input |
| Input device disconnects mid-take | Clear error, stream cleanup and recoverable captured audio |
| Background/lock phone during capture | Documented behavior; recoverable audio if the OS interrupts capture |
| Rotate device during capture | Capture remains active or recovers without corrupting the take |
| Open FX while playback is active | No unexpected transport stop or source replacement |
| Toggle dry/processed | Correct source and processed path; no destructive mutation |
| Undo/redo edit | Exact previous segment state restored |
| Export processed take | Valid WAV/container metadata, expected duration, channel count and sample rate |
| 360x640 viewport | Primary action visible; no clipped dock or horizontal page overflow |
| TalkBack / large font | Controls have meaningful labels and remain operable |
| Low-memory Android device | Predictable limits and actionable errors; no silent source loss |

## External design references

- Android accessibility touch-target guidance: https://support.google.com/accessibility/android/answer/7101858
- Android adaptive layout guidance: https://developer.android.com/design/ui/mobile/guides/layout-and-content/adapt-layout
- Android adaptive app quality guidance: https://developer.android.com/docs/quality-guidelines/adaptive-app-quality/tier-2
- Android Authority's mobile DAW feature overview: https://www.androidauthority.com/best-audio-editing-apps-daws-android-3027405/

These references inform interaction and acceptance criteria. They do not substitute for testing CAM Studio on the user's actual Android hardware.
