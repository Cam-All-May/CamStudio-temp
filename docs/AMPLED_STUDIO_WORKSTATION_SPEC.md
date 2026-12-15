# CAM Studio — organised workstation and feature evolution specification

**Status:** Product specification and implementation baseline  
**Reference:** Ampled Studio desktop workspace screenshot and supplied feature breakdown, 15 December 2026  
**Application baseline:** 0.1.0-beta.27  
**Purpose:** Evolve CAM Studio's own workstation. Do not clone Ampled Studio or replace CAM Studio's identity, audio engine, project format, navigation model or established workflows.

## 1. Product outcome

The reference is valuable because it organises a dense DAW into predictable work areas:

1. Global project and transport controls.
2. Track headers and channel controls.
3. Central arrangement and timeline.
4. Contextual inspector, effects, mixer and mastering.
5. Sound library and persistent preview player.
6. Accurate audio-device and recording settings.

CAM Studio already implements substantial parts of this model. This initiative must close real workflow gaps, improve the discoverability of existing capabilities, and introduce new engine capabilities only when required. It must not duplicate working systems.

### Success criteria

- Project identity, save state, transport state and tempo are always easy to locate.
- Arrangement, recording, mixing, vocal processing and library workflows share consistent context.
- Track, clip and master selections expose the correct controls.
- Sample auditioning does not unexpectedly hijack arrangement playback.
- Settings report actual browser/device capabilities rather than invented DAW-style values.
- Phone, tablet, Windows laptop, desktop, ultrawide and 5K layouts remain coherent.
- Existing projects, source media, recordings, undo/redo, WAV export and CAMX backup/restore remain compatible.
- Every visible action performs a real operation or is explicitly unavailable with a reason.
- Runtime changes pass source CI, exact mirror synchronization and Cloudflare live-bundle checks.

## 2. Current CAM Studio baseline — preserve and reuse

The current application is a React 18 / TypeScript / Vite / Tailwind workstation. It uses browser Web Audio for playback and processing, MediaRecorder for browser-native compressed dry microphone capture, IndexedDB for local projects and media, optional explicit Supabase snapshots, and Cloudflare Workers static assets for delivery.

### Existing routes and responsibilities

| Route / area | Existing responsibility | Direction |
|---|---|---|
| Home | Project overview, project management, templates | Keep; improve session entry and project status clarity |
| Studio / Edit | Shared multitrack arrangement, selection, clip move/split/duplicate/lock, trim/slip/gain/fades, markers and loop | Primary arrangement workspace; extend context actions without replacing its model |
| Record | Input enumeration, explicit capture, real input meter, independent take tracks, basic comp regions and recovery | Reuse as recording control centre |
| Vocals | Native EQ, compression, saturation, delay, reverb, insert order/bypass and dry/processed audition | Reuse processor UI and chain model |
| Mixer | Real track fader, pan, mute, solo, arm, insert navigation and sample-peak output | Expand into channel-strip and master workflow |
| FX | 52 factory vocal chains, user copies, search, favorites, JSON import/export and truthful availability registry | Reuse registry; improve discovery and contextual insertion |
| Library | Project originals, takes, demo and renders; preview, download, rename, timeline reference and checksum verification | Expand into category/pack browser and audition queue |
| Bridge | CAMX backup/restore and local transfer history | Preserve as project portability boundary |
| Settings | Themes, density, storage, recording recovery, diagnostics, self-tests and optional cloud | Extend with accurate input/monitoring preferences and device information |

### Existing shared shell

- Project header and save state.
- Undo/redo and command search.
- Shared transport and emergency stop.
- Five-destination mobile navigation.
- Responsive desktop sidebar and mobile action docks.
- Independent route scrolling and theme-aware workstation surfaces.

### Existing audio and data invariants

- One shared audio engine owns playback sources, scheduling and transport.
- Recording is explicit and user-initiated. The saved source is dry; optional monitoring is a separate path.
- MediaRecorder codec and MIME type are browser-selected and disclosed.
- IndexedDB is the primary project/media store. Cloud snapshots are explicit and optional.
- Original source media is immutable; editing is non-destructive.
- Project schema and CAMX v1 validation must not be silently broken.
- No recording or source-media upload may occur automatically.
- Existing audio scheduling, project persistence and transport ownership must not be duplicated by new UI components.

## 3. Target workstation information architecture

The reference uses five logical zones. CAM Studio should adopt the same information architecture using its existing shell and visual tokens, not by replacing the whole application layout.

### A. Global project and transport bar

**Required information/actions**
- Project identity and save state.
- Undo and redo.
- Play, pause, stop and record state.
- Loop state and loop-range access.
- Current position/time display.
- BPM and time signature.
- Metronome toggle and level, only where actual click scheduling exists.
- Snap/grid controls where supported by the active editor.
- Export and share/project actions.

**CAM Studio implementation direction**
- Reuse the existing project header, shared transport and action docks.
- Do not create a second transport owner or another universal footer.
- Keep workspace-specific playback requests source-labelled and routed through the shared engine.
- Desktop may use a compact fixed transport strip; phone keeps thumb-zone transport and safe-area-aware navigation.
- Make tempo/signature editing discoverable without crowding the header.

**Acceptance**
- Transport actions retain existing workspace ownership.
- Save state distinguishes saved, saving, unsaved and failed.
- Undo/redo disabled states are accurate.
- Transport works at short landscape heights and 200% Windows scaling.
- No hidden or duplicate playback source is introduced.

### B. Track headers and channel controls

**Required controls**
- Track name and colour identity.
- Track volume and pan.
- Mute and solo.
- Record arm and input monitoring.
- Level meter and clipping/peak indication.
- Track insert/effect entry point.
- Track selection and context menu.
- Automation entry point only after automation is implemented.

**CAM Studio implementation direction**
- Reuse actual Mixer controls and Studio track identity.
- Keep one authoritative track state; arrangement headers and Mixer strips must never drift apart.
- Reuse existing mute/solo/arm/gain/pan audio graph behavior.
- Add compact/expanded track-header presentation rather than duplicating the mixer.
- Preserve touch targets and keyboard access.

**Acceptance**
- Mute, solo, arm, gain and pan produce real audio behavior.
- Track selection updates the contextual inspector.
- Meter labels identify the measurement (currently sample peak); do not imply LUFS or true peak.
- No control is presented as operational if its audio graph path is absent.

### C. Arrangement and timeline

**Reference capabilities**
- Bar/beat ruler and timeline grid.
- Playhead and loop-region handles.
- Track lanes with clips and waveforms.
- Clip selection, move, split, duplicate, delete, rename and colour.
- Clip loop, mute, pitch, reverse and bounce-to-new-track actions.
- Contextual clip menu and keyboard shortcuts.
- Clear disabled states for unavailable actions.

**Existing CAM Studio capabilities to preserve**
- Clip move, split, duplicate, lock, numeric trim/slip/gain/fades, markers and loop region.
- Non-destructive source-reference model.
- Existing undo/redo and project save queue.

**Planned extensions**
- Improve ruler readability and snap/grid affordances.
- Give clip actions a consistent context menu and command-search representation.
- Add safe clip rename/colour metadata only after compatible project-schema design.
- Add reverse/pitch/bounce only after each operation has a defined non-destructive data model, implementation and round-trip tests.
- Consider merge only after source-offset, fade and undo semantics are specified.
- Keep waveform and clip metadata readable at dense zoom levels.

**Acceptance**
- Clip edits preserve source bytes and update metadata or create a separately identified render.
- Undo/redo restores clip state and asset references.
- Context menus are keyboard and touch accessible.
- Unsupported MIDI/audio conversion or pitch operations are not shown as working actions.
- Loop playback uses the existing engine scheduler and does not create a second clock.

### D. Contextual inspector, effects, mixer and mastering

**Inspector selection modes**
1. Clip selected: clip timing, source offset, gain, fades, lock and supported operations.
2. Track selected: track gain/pan, mute/solo/arm, insert chain and track output.
3. Master selected: master metering and supported master processing.
4. No selection: useful workspace-level state, not a collection of inactive controls.

**Effects browser**
- Categorise processors by EQ, dynamics, spatial, modulation, drive/colour and utility.
- Search by effect name and category.
- Distinguish factory/native, user preset and unavailable/experimental entries.
- Show descriptions and supported parameters before insertion.
- Add, reorder, bypass and remove only when the selected chain supports it.
- Preserve preset versioning and schema validation.
- Do not add premium-style gates or upgrade badges without a real entitlement model.

**Current native processor support**
- Six-band native BiquadFilter EQ.
- Native DynamicsCompressorNode compressor.
- Original tanh WaveShaper saturation.
- DelayNode with feedback filtering.
- ConvolverNode with original generated impulse response.

**Known unavailable processing**
- Gate/expander, dynamic de-esser, pitch/formant correction, restoration, modulation suite, mid-side width and lookahead limiter.
- Buses, sends/returns and master insert chain.
- True-peak and integrated LUFS metering, dithering and mastering compliance.

**Mastering direction**
- A dedicated master context is a desired destination, not permission to expose a fake mastering chain.
- First implement and test master-channel graph ownership and safe insert lifecycle.
- Add processors only after real-time and offline behavior, parameter bounds, bypass identity, finite-output tests and CPU/latency characteristics are defined.
- Do not claim a limiter until a real limiter exists and is tested for overshoot and offline parity.
- Loudness/true-peak values must come from an implemented meter, not sample peak.

**Acceptance**
- Real-time and offline render paths use the same effect definition and parameter schema.
- Bypass is signal-transparent within documented tolerance.
- Reordering/removing processors disconnects nodes safely.
- Track and master chains do not leak nodes or corrupt playback.
- Presets clone immutable factory data and user data.
- No processor is labelled mastered, analog, tape, tube or pitch-corrected unless its behavior warrants the claim.

### E. Sound Library and persistent preview player

**Target library structure**
- Sounds, Packs and My Files navigation.
- Category/subcategory browsing: drums, bass, SFX, kick, pad, piano, snare, synth and vocals.
- Search and filter controls.
- Pack cards with cover art, attribution/licence metadata and sound counts.
- Sound rows with name, duration, BPM, musical key, category and source pack.
- Favorites and recently auditioned items.
- Persistent preview player with play/pause, seek, duration and volume.
- Explicit action to add/import a selected sound to the current project.

**CAM Studio implementation direction**
- Extend the current project Library and verified asset model.
- Separate project-owned originals/takes/renders from optional bundled or user-imported sample collections.
- Preview source assets without modifying them.
- Route preview through the shared playback owner; auditioning must not unexpectedly stop or replace arrangement playback unless the user explicitly selects that behavior.
- Do not silently download copyrighted or third-party packs.
- Do not invent BPM/key/licence metadata. Unknown metadata must display as unknown.
- Any future remote catalog must define licensing, attribution, cache limits, network/offline behavior and user-controlled downloads before implementation.

**Acceptance**
- Preview controls remain available while browsing and retain the selected sound.
- Preview and arrangement transport interactions have explicit ownership and tested cancellation/stop behavior.
- Search/filter results are keyboard accessible and usable on phones.
- Import/add-to-project is explicit and creates a verified asset record.
- My Files remains consistent with IndexedDB and CAMX portability.

## 4. Audio settings and device configuration

The reference includes input device selection, metronome volume, buffer size/latency, monitoring, playhead following, recording latency compensation/calibration and a custom VST folder. CAM Studio must adapt these to browser-native capabilities rather than copy labels literally.

| Setting | Required behavior | Truthfulness requirement |
|---|---|---|
| Audio input device | Enumerate available inputs after permission; remember a preferred device safely | Browser may hide labels until permission and device IDs may change |
| Input monitoring | Toggle the existing monitoring path and show the armed track | Monitoring is not equivalent to direct hardware monitoring |
| Playhead following | Enable/disable timeline auto-follow during transport | Must not change audio clock/scheduling |
| Recording latency offset | User-adjustable placement compensation, persisted only with clear scope | Do not imply automatic measurement or universal device latency |
| Calibration | Guided playback/capture test with user confirmation | Report measured estimate and uncertainty; do not fabricate |
| Metronome | Real audible click, level and enabled state | Expose only if click scheduling is implemented and tested |
| Audio buffer | Display AudioContext sample rate and actual reported latency where available | Do not show a fake adjustable buffer slider; browser has no universal native buffer control |
| Output device | Offer selection only where supported by browser/device APIs | Label unsupported output selection accurately |
| Custom VST folder | Do not copy a desktop-only path field into a browser app | Real plugin loading requires a separately researched architecture |

Settings diagnostics should include AudioContext state/sample rate, selected input and available device count, actual MediaRecorder MIME type, monitoring state/armed track, reported base/output latency where available, permission/device interruption state and current build identity. Do not expose private device IDs in shareable reports. Never include recordings or credentials.

## 5. Responsive interaction model

The five zones are adaptive, not fixed desktop columns on every screen.

### Phone — 320–767 CSS px
- Keep existing mobile navigation and safe-area-aware transport/action docks.
- Give arrangement the largest available surface.
- Keep track controls compact; expose detailed editing through a focused inspector sheet.
- Make library, settings and mixer contextual full-height sheets or dedicated routes.
- Do not squeeze three desktop sidebars onto a phone.
- Maintain 44×44 CSS px minimum touch targets and short-landscape usability.
- Keep recording and transport reachable in the thumb zone.

### Tablet — 768–1023 CSS px
- Compact navigation rail and touch-first track controls.
- Arrangement remains primary; library and inspector open as drawers when necessary.
- Avoid simultaneous panels that make the timeline unusably narrow.
- Support portrait/landscape and safe areas.

### Windows / desktop — 1024–1919 CSS px
- Expanded/collapsible navigation.
- Arrangement and track headers form the main work surface.
- Library can be docked or collapsed.
- Contextual inspector/mixer occupies a resizable or bounded lower region.
- Independent scroll areas prevent the entire application moving when one panel scrolls.
- Keyboard/mouse interaction and visible focus are first-class.

### Large desktop / ultrawide / 5K — 1920+ CSS px
- Use space without stretching controls or text to the edges.
- Apply bounded panel widths and sensible maximum work-surface widths.
- Keep timeline horizontal navigation independent from vertical track navigation.
- Preserve readable density at 100–200% Windows scaling.
- Do not infer physical display resolution from CSS viewport alone.

### Accessibility
- Respect reduced motion, reduced transparency and forced-colors.
- Use semantic controls, accessible names, visible focus and keyboard operation.
- No hover-only functionality.
- Color is never the only indicator of track state.
- Dialogs and sheets trap and restore focus correctly.

## 6. Data, engine and architecture guardrails

### Shared playback and transport
- Current engine remains sole owner of AudioContext, playback sources, scheduler and transport clock.
- Library previews, arrangement playback, recording-room references and export previews request playback through the shared source ownership model.
- Define source labels, scope, priority and cancellation before adding preview or metronome paths.
- Never create one AudioContext per panel.

### Project model and migrations
- Current project schema is CAM Studio v1. New metadata (clip colour, labels, automation, MIDI or routing) needs an explicit, versioned migration plan.
- Unknown schema fields must not be silently dropped.
- New asset types must define ownership, MIME, size bounds, checksum, cleanup and CAMX representation.
- Source media remains immutable. Derived renders are separate assets with explicit provenance.

### Persistence and recovery
- Keep metadata saves serialized and media writes verified.
- Do not delete a recovery journal before the owning project references a verified source asset.
- New library downloads/imports must be user-initiated, size-bounded and recoverable.
- Cloud snapshots remain explicit; no background upload of source media.

### Effects
- Maintain one versioned effect registry and parameter schema.
- Real-time and offline render paths use the same supported processors.
- Define safe graph teardown, bypass identity and parameter validation.
- Profile CPU and latency before enabling expensive processors by default.

### MIDI, routing and automation
These are engine/data-model projects, not UI-only additions:
- MIDI requires a typed note/event model, piano-roll editing, tempo mapping, file import/export, scheduling and persistence.
- Buses/sends require graph topology, cycle prevention, routing validation, metering and offline-render parity.
- Automation requires typed lanes, time/value interpolation, edit/undo semantics, scheduler integration and deterministic offline parity.
- Each needs architecture decisions, migrations, tests and browser acceptance before its UI is advertised.

## 7. Feature status and delivery priorities

Status reflects the beta.27 production code and release gaps, not assumptions based on the reference screenshot.

| Feature group | Existing status | Priority / next action |
|---|---|---|
| Global project header / save state | Implemented | P0: polish status clarity and consistency |
| Shared transport / workspace playback ownership | Implemented | P0: integration tests for rapid cross-workspace source changes |
| Arrangement, clip move/split/duplicate/trim/fades/loop | Implemented | P0: contextual menu and workflow completeness audit |
| Track gain/pan/mute/solo/arm/meter | Implemented | P0: align compact track headers with Mixer state |
| Recording/input enumeration/recovery | Implemented | P0: settings clarity and real-device acceptance |
| Native EQ/compressor/saturation/delay/reverb | Implemented | P0: contextual FX insertion and regression coverage |
| FX preset catalogue and user presets | Implemented | P1: unify browser and track insertion workflows |
| Project Library / originals / takes / renders | Implemented | P1: richer metadata, filters and preview workflow |
| Persistent independent sample audition player | Partial / ownership needs audit | P1: implement through shared playback arbiter |
| Dedicated contextual inspector modes | Partial / route-specific | P1: consistent clip/track/master context |
| Clip colour and rename | Not established in documented v1 schema | P1: schema design before UI |
| Reverse / pitch / bounce / merge | Not implemented as complete workflows | P2: define non-destructive behavior and test |
| Metronome and playhead-following settings | Not established as complete engine capabilities | P1/P2: verify before exposing controls |
| Browser latency reporting / calibration | Partial diagnostic basis; no verified calibration workflow | P1: honest diagnostics, then guided calibration |
| True adjustable browser buffer | Not supported as a general browser control | Do not promise; show actual reported capability |
| Master insert chain | Not implemented | P2: engine graph and offline parity first |
| Buses / sends / returns | Not implemented | P3: graph/data-model project |
| Automation lanes | Not implemented | P3: typed automation engine project |
| MIDI clip model, basic piano roll and oscillator playback | Implemented in beta.27; no SMF I/O, drag/resize, selectable instruments or hardware input | P2: complete editable MIDI and instrument foundation |
| Advanced dynamics, pitch, restoration, modulation | Unavailable | P3: processor-by-processor implementation and validation |
| External VST folder scanning | Not a browser-native feature | Do not imitate desktop path setting |
| Cloud preset sync | Not implemented | Later, only with schema/RLS/security design |

Priority definitions:
- P0: protect and refine core workflows; no breaking architecture changes.
- P1: high-value workflow completion using existing systems and bounded extensions.
- P2: new editing/processing capability requiring engine or schema work.
- P3: larger foundational systems that should be designed and shipped independently.

## 8. Implementation sequence

### Phase 0 — documentation and baseline audit
- Read repository instructions, architecture, system map, release standard, visual system, changelog, build ledger and release gaps.
- Inspect source branches and relevant workflow triggers.
- Inspect actual route/component implementations and identify reusable components.
- Record app version, source/mirror SHAs, latest CI, live Worker and current UI behavior.
- Produce this feature specification before runtime edits.

**Exit:** accepted feature map and file-level implementation plan; no runtime behavior changed.

### Phase 1 — workstation UX foundation (P0)
- Improve track/clip/master contextual selection and inspector consistency.
- Refine timeline ruler, track-header density and contextual action discoverability.
- Keep transport and save state persistent and clear.
- Improve settings layout and expose only real audio capabilities.
- Preserve current visual identity and theme tokens.
- Add responsive and keyboard regression coverage.

**Exit:** existing workflows are easier to discover without changing audio behavior or project schema.

### Phase 2 — Library and preview workflow (P1)
- Organise current Library into Sounds / Packs / My Files concepts where data exists.
- Add category, search and useful metadata filters.
- Add persistent preview controls using the shared playback owner.
- Add explicit import/add-to-project actions and verified asset persistence.
- Add favorites/recent audition only with local persistence and clear reset semantics.

**Exit:** browsing and preview are stable, non-destructive and independently tested.

### Phase 3 — FX and mastering organisation (P1/P2)
- Build one searchable/category-aware effect browser from the existing registry.
- Add contextual insertion into selected track chains.
- Add clear factory/user/unavailable states and preset workflows.
- Design master chain ownership and teardown.
- Implement actual master processors only after DSP and offline-render acceptance is defined.

**Exit:** every visible processor is real, and track/master graph behavior is covered by tests.

### Phase 4 — advanced editing (P2)
- Design and test clip metadata/migration before adding colour, rename or derived operations.
- Implement reverse/pitch/bounce only where the source and output model is clear.
- Improve comping/crossfade semantics and edge precision as separate tested work.

**Exit:** editing actions preserve source media, undo state and CAMX portability.

### Phase 5 — foundational DAW systems (P3)
- Complete the beta.27 MIDI foundation with Standard MIDI File I/O, direct note editing, selectable instruments and Web MIDI where supported.
- Bus/send/return graph and routing UI.
- Automation lanes and deterministic offline rendering.
- Advanced processors and measured performance budgets.

**Exit:** each system has its own architecture decision, migrations, tests and staged release.

### Phase 6 — production verification
- Run source CI on the exact release commit.
- Verify source-to-mirror fast-forward synchronization.
- Confirm Cloudflare Workers Builds from Classic4440/CamStudio:main.
- Verify live HTML, JavaScript, CSS, app version and commit identity.
- Confirm no regression to offline worker, PWA, local project storage, CAMX and recording.
- Keep physical Android/iOS, actual Windows scaling, audio hardware and human listening checks marked NOT RUN until completed.

## 9. Testing and acceptance matrix

### Automated
- TypeScript strict typecheck, ESLint, Node unit/domain tests.
- Production Vite build, artifact smoke and offline worker/precache checks.
- Dependency audit.
- Playwright across all ten routes and existing viewport profiles (320–5120 CSS px), including short landscape and scaling approximations.
- Keyboard/accessibility smoke checks.
- New tests for contextual selection, inspector state, playback ownership, preview cancellation, track-control parity and persistence.

### Audio and data regression
- Play, pause, stop, seek and loop.
- Rapid switching between arrangement, preview and workspace playback requests.
- Record a real/fake microphone take through existing capture lifecycle.
- Stop/reopen and interrupted recording recovery.
- Track mute/solo/gain/pan/arm behavior.
- Effect insert/reorder/bypass/remove and offline parity.
- Undo/redo after clip operations.
- Source checksum unchanged after non-destructive edits.
- WAV export opened in an independent player/DAW.
- CAMX export/import round-trip and malformed archive rejection.
- No automatic media upload or unexpected project replacement.

### Manual acceptance still required
- Physical Android and iOS touch/safe-area behavior.
- Actual Windows Chrome/Edge at 100–200% scaling and keyboard/mouse.
- Tablet portrait/landscape rotation.
- Real microphone and output-device selection.
- Monitoring feedback/latency and calibration.
- Human listening on clean, dark and sibilant vocal sources.
- Full keyboard traversal and screen-reader review.
- Physical 3440px/5120px display review.

A passing browser test is not a substitute for physical-device, hardware-audio or human-listening validation.

## 10. Visual direction and non-goals

### Preserve
- CAM Studio's matte, layered console visual language.
- Ten existing theme identifiers and HSL semantic tokens.
- Existing route structure and mobile-first navigation.
- Current track identity colours and semantic recording/error states.
- Existing project header, transport ownership and action docks.
- Responsive design and accessibility foundations.

### Refine
- More consistent information hierarchy and alignment.
- Compact but legible track controls.
- Better contextual inspector transitions.
- Searchable and categorised FX/library discovery.
- Consistent panel headers, collapse controls and independent scrolling.
- Better empty, loading, disabled and unavailable states.
- Subtle surfaces and borders; restrained accent colour.

### Do not
- Rebuild the entire application shell to resemble the reference pixel-for-pixel.
- Replace the audio engine or add a competing playback system.
- Add Redux or another state framework for visual-only changes.
- Add fake VST folders, arbitrary buffer sliders, fake LUFS/true-peak meters or decorative plugin controls.
- Introduce automatic uploads, mandatory cloud services or paid external sample dependencies.
- Change project schema or CAMX format without migrations and compatibility tests.
- Remove working routes/features merely to simplify the screen.
- Claim professional mastering, zero latency, PCM recording or device certification without evidence.

## 11. Release and repository controls

The documented repository ownership is authoritative:

- Development and canonical CI: ClassicBrandCo/CamStudio:main.
- Production mirror: Classic4440/CamStudio:main.
- Sync direction only: ClassicBrandCo source → Classic4440 mirror.
- Existing sync secret reference: CLASSIC4440_SYNC_TOKEN in the source repository.
- Cloudflare Workers Builds watches the production mirror and deploys Worker camstudio at https://camstudio.uwon.workers.dev.

Do not alter sync direction or use a reverse push. Do not force-push. Do not create a chain of partial runtime commits that consumes unnecessary CI runs. Complete a coherent feature slice, tests, version, lockfile, changelog, build ledger and system map before promoting it.

Runtime/dependency/asset/build-output changes require a new SemVer prerelease version and matching lockfile root fields, injected build identity, passing CI on the exact commit, exact mirror sync and independent live deployment verification. Documentation-only changes may retain the current app version.

## 12. Definition of done

A phase is complete only when:
1. Its UI and actual behavior are implemented.
2. It reuses the correct existing domain and engine owner.
3. State, persistence, undo/redo and failure paths are covered.
4. No fake controls or unsupported claims remain.
5. Tests cover new behavior and relevant regressions.
6. Responsive and keyboard interactions are accepted.
7. Docs, changelog, build ledger and system map match shipped state.
8. Source CI passes on the exact commit.
9. The exact approved commit is mirrored fast-forward-only.
10. Cloudflare Workers Builds succeeds and the live bundle reports expected build identity.
11. Manual/device tests are completed with evidence or explicitly marked NOT RUN.

**This specification is a product plan, not evidence that future capabilities have shipped.**


## 13. Source-code spot audit — baseline superseded by beta.27

The following source files were inspected on the beta.24 main baseline. This is a targeted implementation review, not a claim that every interaction has been manually exercised.

| File | Observed implementation | Consequence for this initiative |
|---|---|---|
| src/components/layout/Transport.tsx | Shared transport exposes emergency stop, BPM, 4/4, 3/4 and 6/8, loop toggle, metronome toggle, master sample-peak meter and audio-settings navigation | Keep it as the global transport. Add metronome level only after wiring a real gain parameter into click scheduling. |
| src/components/features/WorkspaceTransport.tsx | Workspace-scoped Play/Pause/Resume/Stop requests through the shared engine with owner and label | Reuse for persistent sample preview; do not create another playback controller. |
| src/components/features/AudioPreview.tsx | Builds a source-only preview project and uses WorkspaceTransport with a source-specific owner | Preview playback foundation exists. Improve its persistence/placement and ownership tests rather than rewriting it. |
| src/pages/Library.tsx | Project asset list, name search, origin filter, preview expansion, add-to-timeline, rename label, checksum verification and unchanged-original download | Sounds/My Files foundation exists. Packs, category taxonomy, rich metadata and persistent mini-player remain extensions. |
| src/components/features/SharedAssetLibraryPanel.tsx | Optional authenticated shared creative asset list with explicit user-confirmed download from the shared Supabase bucket | Preserve the explicit download confirmation and user-owned cloud boundary; this is not a public sample-pack marketplace. |
| src/components/features/TrackHeader.tsx | Track selection, M/S/R controls, gain readout and analyser meter | Core track-header behavior exists; audit compactness and inspector discoverability. |
| src/components/features/ChannelStrip.tsx | Mixer fader, pan, M/S/R, analyser meter and insert navigation | Reuse as the authoritative channel-strip behavior. |
| src/components/features/Inspector.tsx | Clip name and numeric timing/source offset/duration/gain/fades; track gain/pan/meter/insert chain/output route/track colour | Contextual clip/track inspector already exists. Improve consistency and add a real master mode only when supported. |
| src/components/features/Timeline.tsx and ClipRegion.tsx | Timeline toolbar, snap, zoom, marker, clip selection/drag, waveform and keyboard nudge; right-click delegates to clip menu | Extend the current arrangement model and context menu; do not replace the timeline. |
| src/pages/Mixer.tsx | Track channel strips and master sample-peak meter; explicitly documents missing buses, sends, returns, master inserts and automation | Mastering UI must remain honest until the engine supports it. |
| src/pages/Effects.tsx and src/constants/effects.ts | Search/category/favorites for presets, native effect registry and explicit unavailable list | Reuse the registry; organise actual effect insertion around selected tracks instead of inventing plugin availability. |
| src/pages/Settings.tsx | Appearance, storage/backup, diagnostics, cloud, recovery, help and tests; diagnostics surface AudioContext and build information | Add audio configuration only where the browser API exposes a real setting. Device enumeration, monitoring and latency calibration need a separate behavior-level audit before implementation. |
| src/types/project.ts | Project v1 has audio tracks/clips/assets, tempo/signature, markers and loop; no MIDI, bus, send or automation entities | MIDI, routing and automation require deliberate schema versioning/migrations and CAMX compatibility work. |

### Verified refinements to the feature map

- Metronome click scheduling exists in the shared engine pump. The current global control toggles the engine flag; a user-adjustable metronome level is not yet established by this inspection.
- Source preview exists through AudioPreview and WorkspaceTransport. A persistent, always-available mini-player is not established by the inspected Library UI.
- Project Library search, origin filters, preview, add-to-timeline and source integrity tools already exist. The planned Sounds/Packs/My Files taxonomy is an extension, not a replacement.
- A shared creative asset library panel exists for explicit authenticated downloads. It must not be confused with a bundled or licensed sample-pack catalogue.
- The contextual Inspector already supports clip and track modes, including clip renaming and track colour selection. The remaining gap is consistency, richer context actions and a truthful master mode—not creating an inspector from zero.
- The timeline already has a right-click clip-menu path, snap, zoom, waveform and clip keyboard nudge. Exact menu actions must be inspected before adding duplicate commands.
- Settings already has a diagnostics section; this plan calls for verified audio-device/latency controls, not a wholesale Settings rewrite.


## 14. Beta.27 status update — 15 December 2026

The following MIDI foundation has since shipped in production beta.27: backward-compatible MIDI clip/note entities, strict validation, immutable note editing operations, a basic 16-beat piano roll, arrangement MIDI regions, oscillator-backed scheduling in the shared AudioEngine, MIDI-only Studio transport and browser-verified save/reload/play/stop. The beta.24 source audit above is retained as historical context; it is not the current feature-status table.

Remaining MIDI work: Standard MIDI File import/export, direct pointer/touch note move and resize, multi-note editing, instrument registry and selection, Web MIDI input/output, drum sequencing and sampler. CoProducer remains a design roadmap only.
