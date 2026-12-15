# CAMStudio — combined AI-native production workstation roadmap

**Status:** Product transition plan; design and engineering specification, not shipped functionality  
**References:** User-provided Ampled Studio and Veena Studio feature breakdowns, 15 December 2026  
**Application baseline:** 0.1.0-beta.27  
**Companion specification:** [Organised workstation and feature evolution](./AMPLED_STUDIO_WORKSTATION_SPEC.md)

## 1. Product decision

Evolve CAMStudio into an **AI-assisted, human-directed music production and recording workstation**. Combine:

- **Ampled's contribution:** disciplined DAW information architecture, persistent transport, track/channel controls, contextual inspector, discoverable FX, sound-library browsing, persistent preview, and focused mastering workflow.
- **Veena's contribution:** conversational CoProducer, layer-by-layer arrangement, editable MIDI/audio deliverables, alternatives before commitment, beat sequencing, instrument selection, and guided recording/creation flows.
- **CAMStudio's identity:** vocal-first production, existing native vocal processing, local-first project ownership, non-destructive editing, CAMX portability, and the existing CAM ecosystem.

This is a capability and workflow transition, not a visual clone. Retain CAMStudio's matte console design, semantic theme tokens, routes, existing audio engine, recording lifecycle and project ownership model. Improve only the parts that need improvement.

## 2. Reference interpretation and evidence boundary

The Ampled and Veena descriptions in the initiating request are product-reference material supplied by the user. They are not independent technical audits of those services, their licensing, prices, sample counts, model availability or implementation quality. This roadmap uses their described interaction patterns as inspiration; it does not treat their claims as verified third-party facts.

The Ampled specification already maps the first reference onto CAMStudio's codebase. This document adds the Veena-inspired AI-native layer and defines how the two plans become one coherent product.

## 3. CAMStudio baseline and non-negotiable constraints

Current documented baseline: CAMStudio 0.1.0-beta.27; React 18, TypeScript, Vite, Tailwind, browser Web Audio API, MediaRecorder, IndexedDB, optional explicit Supabase snapshots and Cloudflare Workers static assets.

Existing product areas include Home, Studio/Edit, Record, Vocals, Mixer, FX, Library, Bridge and Settings. Existing capabilities include multitrack audio arrangement, non-destructive clip operations, dry microphone capture and recovery, track gain/pan/mute/solo/arm, native EQ/compressor/saturation/delay/reverb, vocal-chain presets, project asset browsing, WAV rendering, CAMX backup/restore, a backward-compatible MIDI clip/note model, a basic piano roll and oscillator-backed MIDI-only playback through the shared engine.

Known gaps after beta.27 include Standard MIDI File import/export, direct drag/resize and multi-note piano-roll editing, selectable instrument presets, Web MIDI input/output, drum sequencing, sampler pads, CoProducer, buses/sends/returns, automation, a full master insert graph and advanced processors. Do not describe these as implemented.

### Beta.27 implementation status

- Shipped: validated beat-relative MIDI clips/notes, immutable note operations, 16-beat piano roll with snap and numeric editing, MIDI arrangement regions, oscillator-backed note scheduling, MIDI-only Studio transport, local save/reload and browser playback/stop acceptance.
- Still missing: direct pointer/touch note movement and resizing, multi-note editing, instrument selection and parameter state, Standard MIDI File I/O, Web MIDI device capture, drum sequencer and sampler.
- CoProducer has not shipped. The roadmap's typed-command, approval, preview, provenance and undo rules remain design requirements, not existing runtime behavior.

### Invariants

1. Preserve IndexedDB as the primary project/media store. Cloud snapshots remain explicit and optional.
2. Never upload recordings, source media, prompts or project data automatically.
3. Never replace or destructively rewrite a user's original recording to satisfy an AI request.
4. Preserve CAMX v1 compatibility. Any schema change needs an explicit migration, round-trip tests and backup/restore acceptance.
5. Keep the current shared audio engine as the only owner of AudioContext, scheduling, playback sources and transport clock.
6. New AI actions must use existing domain owners and validated application commands; no direct DOM manipulation or parallel audio engine.
7. Do not expose fake buffer-size controls, desktop VST-folder paths, fabricated LUFS/true-peak meters, or unsupported processors.
8. Strict TypeScript, accessible controls, keyboard support, responsive behavior and 44px touch targets remain requirements.
9. No new Redux/state framework or mandatory paid cloud/model dependency for visual or local editing work.
10. A generated result is not complete until the user can inspect, audition, edit, undo and export it.

## 4. Unified workstation information architecture

Use the existing CAMStudio shell and routes. The reference's five-zone model becomes a responsive set of work areas, not five permanently visible desktop columns on every device.

### 4.1 Global project and transport

Keep project name, save state, undo/redo, shared play/pause/stop/record, position, tempo, time signature, loop and export/share actions discoverable. Reuse the current shared Transport and action docks. Add grid/snap and metronome level only where the underlying editor/engine exposes real behavior. Never introduce a second transport owner.

### 4.2 Track list and channel controls

Keep one authoritative track state across Studio and Mixer. Provide track identity, selection, gain, pan, mute, solo, record arm, monitoring state, real meter, and FX entry. Automation controls appear only after automation exists. Compact and expanded header modes are preferable to duplicating channel strips.

### 4.3 Arrangement and timeline

Keep the existing audio timeline and non-destructive clip model. Improve ruler/snap affordances, contextual clip menus, keyboard commands, clip identity and waveform readability. Extend to MIDI lanes only after the MIDI data model and scheduler are implemented. Audio and MIDI clips must be distinguishable without relying on colour alone.

### 4.4 Contextual inspector and FX

The inspector must follow the selected object:
- Clip: position, source offset, duration, gain, fades, lock and supported clip operations.
- Track: gain, pan, mute/solo/arm, insert chain and routing that actually exists.
- MIDI clip: note/velocity editing, quantize and instrument assignment after MIDI support ships.
- Master: master meter and only the processors present in the master graph.

Use the existing native effect registry as the source of truth. Add categories/search, contextual insertion, reorder/bypass/remove and factory/user/unavailable labels. Do not copy competitor premium badges or invent entitlement gates.

### 4.5 Library and audition

Evolve the existing project Library toward Sounds / Packs / My Files. Add categories, search, favorites/recent, duration, BPM and key where metadata is actually known, attribution/licence data for any distributed sample, and an always-available preview control. Route previews through shared playback ownership with explicit cancellation and no accidental interruption of arrangement playback. Adding a sample to a project must be a deliberate, verified import.

### 4.6 Recording and device settings

Unify the recording room with clear Audio and MIDI capture modes when supported. Audio capture retains dry-source recording and separate monitoring. MIDI capture must detect actual Web MIDI support and connected devices; show help when unavailable. Browser buffer size is not a generally adjustable native setting: report actual sample rate and latency values where available rather than imitating a desktop DAW slider. Calibration must be a measured user-guided test with uncertainty, not a hard-coded offset.

### 4.7 Responsive presentation

- Phone: arrangement-first, safe-area-aware transport, bottom navigation, focused sheets/drawers for library, inspector and mixer; no squeezed desktop panels.
- Tablet: compact rail and contextual drawers; support portrait/landscape.
- Windows/desktop: fixed project/transport context, resizable or bounded panels, independent scrolling, keyboard/mouse precision.
- Ultrawide/5K: bounded widths, readable density, independent timeline/track scrolling and scaling resilience.
- All sizes: reduced motion/transparency, forced-colors, semantic labels, visible focus, keyboard access and minimum 44px touch targets.

## 5. CoProducer: human-in-the-loop architecture

CoProducer is the differentiating workflow, but it must be an application-level agent that proposes typed, reviewable project edits—not an unrestricted chatbot with direct access to audio or storage.

### 5.1 User experience

A dockable CoProducer panel should provide:
- Conversation and session history scoped to the current project.
- Prompt input with clear model/service availability.
- Suggested tasks based on the current project, not generic empty-state filler.
- A plan preview showing tempo/key/sections/layers and intended changes.
- Per-layer alternatives (target three when the generator can produce three valid candidates).
- Audition-in-context, choose, skip and request-more actions.
- A delivery report distinguishing delivered, skipped, unavailable and failed operations.
- One-step undo for each accepted proposal, plus whole-plan rollback where safe.
- Clear request/usage limits only if a real quota service exists.

Example requests: create a dark drill arrangement at a specified tempo; suggest three chord progressions; add a bass line that follows the selected chords; create a drum pattern; arrange a vocal take into verse/hook sections; suggest a vocal chain for a selected track. The agent must disclose when it cannot complete a requested operation.

### 5.2 Agent execution contract

Use a strict staged pipeline:

1. **Read:** obtain a minimal, read-only project snapshot through approved domain selectors.
2. **Clarify/plan:** translate the request into a typed plan with explicit assumptions and target tracks/sections.
3. **Generate:** produce candidate musical data or parameter suggestions without mutating the project.
4. **Validate:** validate schema, bounds, tempo/key compatibility, clip ranges, instrument references, asset ownership and resource limits.
5. **Preview:** render or audition candidates in an isolated preview path owned by the shared audio engine.
6. **Approve:** user chooses a candidate and confirms the change.
7. **Commit:** apply a single atomic project command/transaction with a stable undo record.
8. **Report:** show exactly what changed, what was skipped, and what remains unavailable.

The agent must never silently overwrite user clips, move existing tracks, alter the original recording, change global tempo/key, or commit an entire arrangement without a reviewable diff and explicit approval.

### 5.3 Typed command boundary

Define a versioned command vocabulary (illustrative; finalize from current domain types):
- CreateTrack / RenameTrack / SetTrackInstrument
- CreateMidiClip / ReplaceMidiClip (explicit confirmation required)
- InsertMidiNotes / RemoveMidiNotes
- CreateDrumPattern
- AddAudioAsset / PlaceAudioClip (only for verified user-owned or properly licensed assets)
- SetTempo / SetTimeSignature (approval required)
- ApplyEffectPreset / SetEffectParameter (bounded to the real registry)
- SetClipGain / SetTrackGain / SetPan
- CreateSectionMarker
- UndoProposal

Each command carries project ID, target IDs, expected revision, source/provenance, validation result and an idempotency key. The agent cannot call arbitrary storage, SQL, browser APIs, shell commands or network endpoints. Unknown commands fail closed. Apply commands through existing project actions and serialized persistence.

### 5.4 Alternatives and undo

A generated part should be a candidate until chosen. Candidate A/B/C can be auditioned against the current arrangement without being inserted into the saved project. Choosing one commits it as a single reversible operation. Skipped candidates do not modify the project. More Options creates new candidates and does not mutate the accepted part.

### 5.5 AI service and privacy

Do not put provider API keys in the browser bundle. Any remote model call requires a secure server-side proxy or an explicitly configured supported provider flow, rate limiting, abuse controls and clear disclosure. Project context sent to a model must be minimal and user-approved. Audio uploads are never implied by typing a prompt. Local-only workflows must continue when AI is unavailable. Keep provider/model identity configurable; do not hardcode a competitor's model name or assume a free allowance/pricing model.

## 6. MIDI and instrument foundation

Editable AI-generated arrangements depend on a real MIDI system. MIDI is not a decorative piano-roll panel and cannot be represented as ordinary audio clips.

### 6.1 Project model

Design a versioned project schema migration for:
- MIDI source assets or embedded note events with stable IDs.
- Note pitch, start, duration, velocity and optional expression/controller data.
- MIDI clip start, length, loop state and source relationship.
- Instrument/preset identity and versioned parameter state.
- Drum-lane/note mapping.
- Optional tempo map only if tempo changes are deliberately supported.
- Provenance metadata for human-created, imported and AI-proposed content.

Define quantization, PPQ/tick resolution, tempo conversion, note overlap, clip looping, copy/paste, split/merge, undo, import/export and CAMX serialization before UI work. Preserve existing audio-only project loading.

### 6.2 Piano roll

Build a responsive piano roll with note grid, pitch labels, velocity lane, zoom/scroll, snap/quantize, draw/select/move/resize/delete, multi-note editing, keyboard access and undo/redo. It must work with mouse, touch and supported MIDI input.

### 6.3 Drum maker

Provide a 16-step-per-bar sequencer as a focused editor over real MIDI events. Start with kick, snare, closed/open hats and user-addable lanes. Support bar count, swing only when implemented, velocity/accent, copy/clear, audition and conversion to a normal editable MIDI clip. Provide touch targets large enough for phones.

### 6.4 Instruments and sampler

Instrument categories can include piano, keys, guitar, bass, drums, strings, brass, synth and sampler. Start with a small, legally distributable, documented set. Every preset must have an actual sound source and known licensing. A sampler must reference user-owned/imported audio assets and expose mapped pads, pitch, envelope and level only when implemented. Do not claim VSTi support without a compatible plugin host architecture and browser permission/security model.

### 6.5 MIDI input/output

Detect Web MIDI support and permission state at runtime. Explain how to connect a device when none is detected. Device selection and hot-plug handling must be tested in supported browsers. Do not disable the rest of the editor when no external keyboard is present; mouse/touch note entry remains available.

## 7. Sample, audio and export strategy

- Preserve original audio assets and the current dry recording workflow.
- Support imported audio with validated MIME/size/duration and metadata.
- AI-generated audio, if later introduced, must be a separately stored source asset with provenance, licence/terms and clear generation status.
- Prefer editable MIDI and user-approved sample placements over opaque full-song generation.
- Keep full-mix WAV export and CAMX backup working.
- Add MP3, MIDI, stem and video export only when encoders, source separation/render semantics and licensing are real and tested.
- MIDI export must be unavailable with an accurate explanation when a project has no MIDI content.
- Stems must correspond to actual tracks/groups and render with deterministic offline parity.
- Never claim unlimited, watermark-free or specific codec/export availability until verified in CAMStudio.

## 8. Mixing, routing and mastering sequence

1. Improve current track channel strips and contextual insert workflow.
2. Define master graph ownership, teardown, bypass and offline render parity.
3. Add master insert processing using existing real processors where appropriate.
4. Add actual peak/RMS/loudness analysis with clear measurement labels.
5. Design buses and sends/returns as a project-schema and audio-graph feature.
6. Add automation lanes only after deterministic real-time and offline automation scheduling is designed.
7. Add advanced processors one at a time with parameter schema, DSP tests, latency/CPU budget and honest capability labels.

Do not create a decorative mastering rack with inactive controls. Do not advertise LUFS, true peak, lookahead limiting, sidechain or analog emulation until implemented and validated.

## 9. Collaboration and cloud boundary

Real-time collaboration is a later-stage feature, not an early dependency. It requires identity, roles, project revision protocol, conflict resolution, presence, secure sharing, RLS, private media storage, retention and offline conflict behavior. It must not undermine local-first ownership. A share link must not make private project media public by default. CoProducer chat/project context must have independent privacy controls. No live collaboration or cloud AI quota is claimed by this plan.

## 10. Phased delivery and dependencies

### Phase 0 — consolidate documentation and baseline
- Pair this roadmap with the Ampled workstation specification.
- Confirm exact source/mirror SHAs, workflow gates and live deployment evidence.
- Produce feature-to-route/component mapping and acceptance tests.
- Audit current AI integration and preview playback ownership before coding.

**Exit:** one accepted product specification and a file-level implementation plan. No runtime changes.

### Phase 1 — workstation UX completion (P0)
- Refine current project header, transport, timeline ruler, track headers and contextual inspector.
- Improve Settings presentation for real browser audio capabilities.
- Make existing clip menus and FX insertion easier to discover.
- Keep current routes and visual system; no audio-engine rewrite.

**Exit:** existing features are more coherent without breaking audio behavior or project compatibility.

### Phase 2 — Library and audition (P1)
- Evolve existing Library into Sounds / Packs / My Files views using only real asset data.
- Add category/search/favorites/recent and persistent preview.
- Reuse shared playback ownership.
- Add explicit, verified add-to-project operations.

**Exit:** auditioning never hijacks arrangement playback unexpectedly; assets remain portable and non-destructive.

### Phase 3 — complete MIDI engine and editor foundation (P2)
- Preserve the beta.27 MIDI model, scheduler and legacy-project compatibility.
- Add Standard MIDI File import/export with tempo, time-signature, channel and note round-trip tests.
- Add direct pointer/touch note move, resize, multi-select, velocity-lane editing and keyboard commands.
- Add versioned instrument identity and bounded synth parameter state to MIDI clips/tracks.
- Add Web MIDI input/output only where supported, with explicit permission, hot-plug handling and a mouse/touch fallback.
- Verify CAMX v1 round-trip for all MIDI data and imported asset references.

**Exit:** user-authored and imported MIDI clips can be created, edited, saved, restored, played through selectable instruments and exported independently of AI.

### Phase 4 — beat maker and instrument library (P2)
- Implement step sequencer as an editor over MIDI.
- Add real drum mappings and starter instruments.
- Add sampler pads over user-owned/imported assets.
- Establish licensing and provenance for any bundled content.

**Exit:** beat patterns are ordinary editable MIDI and work without CoProducer.

### Phase 5 — CoProducer alpha (P2)
- Implement read-only project context, typed planning, candidate generation, validation and preview.
- Start with bounded tasks over supported MIDI/instrument/effect capabilities.
- Offer alternatives, accept/skip/more, atomic commit and undo.
- Report failures and unavailable capabilities honestly.

**Exit:** AI changes are inspectable, reversible, provenance-tagged and cannot bypass project actions.

### Phase 6 — advanced arrangement and production (P3)
- Add buses/sends/returns and routing.
- Add automation lanes and deterministic offline parity.
- Expand master processing and measured metering.
- Add advanced clip operations and processors incrementally.

**Exit:** each system has its own design, schema migration, engine tests and performance budget.

### Phase 7 — collaboration and expanded delivery (P3)
- Evaluate secure project sharing and real-time collaboration.
- Add additional export formats only with genuine encoder/render support.
- Define privacy, RLS, licensing, sync and conflict semantics.

**Exit:** cloud features are optional, secure, independently testable and do not compromise offline/local workflows.

### Phase 8 — release acceptance
- Run source CI on the exact release commit.
- Verify source-to-mirror fast-forward sync.
- Verify Cloudflare Workers Builds from Classic4440/CamStudio:main.
- Confirm live app version, commit/build identity and assets.
- Test existing audio projects, recording recovery, offline behavior, WAV export and CAMX round-trip.
- Mark physical Android/iOS, real Windows scaling, real audio hardware, MIDI hardware and human listening as NOT RUN until performed.

## 11. Prioritization

| Priority | Work | Reason |
|---|---|---|
| P0 | Workstation polish and existing feature consistency | High value, lowest architectural risk |
| P1 | Library and persistent audition | Extends existing assets and preview foundation |
| P2 | MIDI model, piano roll, instruments, sequencer | Required foundation for editable AI composition |
| P2 | CoProducer with typed actions and alternatives | Differentiating feature after editable targets exist |
| P3 | Buses, sends, automation, advanced mastering | Deep engine/schema work |
| P3 | Real-time collaboration and expanded exports | Security, sync, licensing and delivery complexity |

## 12. Definition of done

A feature is complete only when:
1. The actual operation works; UI appearance alone is not acceptance.
2. The implementation uses the correct existing domain and engine owner.
3. State, persistence, undo/redo and failure paths are tested.
4. Source assets are preserved and generated content has provenance.
5. Responsive, keyboard and accessibility acceptance passes.
6. CAMX and existing projects remain compatible or have a tested migration.
7. Documentation, changelog, build ledger and system map match the release.
8. Canonical source CI passes on the exact commit.
9. The exact approved SHA is mirrored fast-forward-only to Classic4440/CamStudio.
10. Cloudflare Workers Builds succeeds and the live bundle reports the expected identity.
11. Hardware/manual checks are completed with evidence or explicitly marked NOT RUN.

**This roadmap describes the intended product and sequence. It does not claim that MIDI, CoProducer, buses, automation, collaboration or advanced mastering have shipped.**
