# CAM Studio — UI/UX transition audit and beta.28 plan

> **Status update (16 December 2026, beta.28 candidate):** S1 shipped (`--track-col`, 140 px phone header). S2 shipped (phone Undo/Redo/Loop/Metronome and save dot). S3 shipped as project-menu entries rather than a tab-bar "More" sheet. S4 NOT shipped. S5 partly shipped (select, rename, duplicate, nudge by beat, delete, undo; no drag-move, no MIDI inspector mode). S6 partly shipped (clip menu keyboard support and transport toolbar role; track-header and MIDI context menus not done). S7 shipped for markers (other native prompts remain). S8 partly shipped (snap persisted; loop numeric editing and piano-roll snap sharing not done). Verified by Chromium emulation only; findings in the sections below are the original pre-change audit.


**Status:** Read-only source audit plus plan. No runtime change, no app version change.
**Date:** 16 December 2026
**Audited:** `ClassicBrandCo/CamStudio:main` at `947b721` (application 0.1.0-beta.27).
**Method:** Read the source files named below. Nothing was run: no build, no browser, no device. Every finding is a statement about code, labelled CONFIRMED (seen in code) or VERIFY (suspected, needs a browser or test). Nothing here was checked by ear or on a real phone.
**Goal:** prepare the desktop and mobile UI so that the incoming MIDI, instrument, beat-maker and CoProducer work lands on a coherent shell. Companion plans: [AMPLED_STUDIO_WORKSTATION_SPEC.md](./AMPLED_STUDIO_WORKSTATION_SPEC.md) (Phase 1, P0), [DAW_REFERENCE_RESEARCH.md](./DAW_REFERENCE_RESEARCH.md).

## 1. What is already good (keep)

- One shell: `Sidebar`, `Topbar`, `Transport`, independent route viewport, `MobileTabBar`, `AssetPreviewDock` (`src/App.tsx`).
- Snap grid with six options, shared by drag and keyboard nudge (`Timeline.tsx`, `ClipRegion.tsx`, `lib/timeline/snap.ts`).
- 44 px touch targets on timeline track controls; mobile inspector as a bottom sheet (`Studio.tsx`).
- Honest labelling: sample-peak meters, local-only badges, disabled states while recording.
- Diagnostics already read `sampleRate`, `baseLatency`, `outputLatency` from the running context (`Settings.tsx`, `lib/diagnostics.ts`).

## 2. Findings

Severity: **H** blocks or badly degrades a core workflow, **M** friction or gap against the spec, **L** polish.

### A. Mobile

| # | Finding | Evidence | Sev | Label |
|---|---|---|---|---|
| A1 | The arrangement track header is a fixed 220 px sticky column. On a 360 px phone that leaves roughly 140 px for clips. | `TrackHeader.tsx` (`w-[220px]`), `Timeline.tsx` (`220+width`, `left:220+…` for playhead and loop) | H | CONFIRMED (code); VERIFY visually |
| A2 | Undo and redo are `desktop-only` in the topbar. On phones they exist only inside the command palette behind a menu icon. | `Topbar.tsx`; `CommandPalette.tsx` lists Undo/Redo | H | CONFIRMED |
| A3 | Loop, metronome and time signature are `desktop-only` in the transport. Phones can change BPM only. | `Transport.tsx` | M | CONFIRMED |
| A4 | Mobile tab bar shows Home, Studio, Record, Mixer, Library. Vocals, FX, Bridge and Settings (audio diagnostics, storage, themes) are reachable only through the command palette. | `MobileTabBar.tsx`, `Sidebar.tsx` | M | CONFIRMED |
| A5 | Three separate Play controls can be visible at once on desktop: the desktop action dock, the page-level `WorkspaceTransport`, and (on mobile) the floating dock. No single place shows Play, position and state together. | `MobileTabBar.tsx`, `Studio.tsx`, `Transport.tsx` | M | CONFIRMED |
| A6 | Toasts render top-right and can overlap the topbar controls on narrow screens. | `App.tsx` (`position="top-right"`) | L | VERIFY |
| A7 | Markers use `window.prompt` and `confirm`. Native dialogs are poor in installed PWAs and the Android shell and cannot be styled or tested like the rest of the UI. | `Timeline.tsx` | M | CONFIRMED |

### B. Timeline and clips

| # | Finding | Evidence | Sev | Label |
|---|---|---|---|---|
| B1 | MIDI clips are plain buttons: they open the piano roll but cannot be selected, moved, duplicated, split, renamed or deleted from the timeline. No MIDI clip appears in the inspector. No delete or rename path was found in `PianoRoll.tsx` either. | `Timeline.tsx`, `PianoRoll.tsx` (only note-level Delete found) | H | CONFIRMED for timeline; VERIFY for piano roll |
| B2 | MIDI clip blocks are a fixed 28 px high at the top of the lane and visually overlap audio clips on the same track. | `Timeline.tsx` | M | CONFIRMED |
| B3 | Clip context menu has five actions (Split, Duplicate, Lock, Download source, Remove). It is not `role="menu"`, has no Escape handling and no arrow-key navigation. Track headers and MIDI clips have no menu at all. | `Timeline.tsx`, `ClipRegion.tsx` | M | CONFIRMED |
| B4 | Missing against the spec's P0/P1 list: Cut/Copy/Paste, rename in menu, clip colour, loop-clip, mute-clip. Reverse, pitch, merge and bounce are correctly out of scope until their data models exist. | Ampled spec §3C | M | CONFIRMED |
| B5 | Snap choice is local component state: it resets when leaving Studio and is not shared with the piano roll's own snap select. | `Timeline.tsx`, `PianoRoll.tsx` | M | CONFIRMED |
| B6 | Loop on/off exists but no UI edits the loop start and end, and the ruler has no loop handles. | grep of `loop` in pages and components | M | CONFIRMED |
| B7 | Seeking is per-bar ruler buttons or double-click on empty grid. No click-drag scrub, no wheel or pinch zoom (buttons only). | `Timeline.tsx` | M | CONFIRMED |
| B8 | Every track header shows the audio icon and the inspector hard-codes an "AUDIO" tag, so a track carrying MIDI is not distinguishable. | `TrackHeader.tsx`, `Inspector.tsx` | M | CONFIRMED |

### C. Inspector and mixer

| # | Finding | Evidence | Sev | Label |
|---|---|---|---|---|
| C1 | Inspector has clip (audio) and track modes only. No MIDI-clip mode and no master mode. The master meter lives in the transport. | `Inspector.tsx`, `Transport.tsx` | M | CONFIRMED |
| C2 | Insert-chain rows and "Shape this track" navigate to `/vocals`, leaving the arrangement and losing selection context. | `Inspector.tsx` | M | CONFIRMED |
| C3 | Track gain and pan sliders commit on pointer-up or key-up only, so the readout and audio do not follow a drag; touch drags depend on pointer events. | `Inspector.tsx` | L | VERIFY |
| C4 | Desktop inspector is a fixed 260 px, hidden on narrow desktop only by the `desktop-only` class rather than by available width. | `Inspector.tsx`, `Studio.tsx` | L | CONFIRMED |

### D. Transport and top bar

| # | Finding | Evidence | Sev | Label |
|---|---|---|---|---|
| D1 | The transport is a `<footer>` element placed at the top of the content column. It exposes a contentinfo landmark to screen readers for what is a toolbar. | `Transport.tsx` | M | CONFIRMED |
| D2 | No tap tempo and no count-in; `RELEASE_GAPS.md` already lists count-in as not implemented. Metronome has no level and no `aria-pressed`. | `Transport.tsx`, `RELEASE_GAPS.md` | M | CONFIRMED |
| D3 | Position display shows time and bar.beat but the transport has no Play/Record buttons; Play lives in docks (see A5). | `Transport.tsx` | M | CONFIRMED |
| D4 | Save state is shown only on desktop (`desktop-only` in topbar). Phones show it only through toasts after Save. | `Topbar.tsx` | M | CONFIRMED |

### E. Settings and library

| # | Finding | Evidence | Sev | Label |
|---|---|---|---|---|
| E1 | Settings already reports sample rate and latency. Input device list lives in Record only (`enumerateDevices`). No central audio-device summary. | `Settings.tsx`, `Record.tsx` | L | CONFIRMED |
| E2 | Library is a project-asset list. Packs, categories, key/BPM columns are not present, which is correct until licensed content and real metadata exist (spec §3E). | `Library.tsx` | — | CONFIRMED (not a defect) |

## 3. Proposed beta.28 scope: "Shell coherence"

One coherent change, no schema change, no engine change, no new audio capability. Every item reuses an existing owner (`useSession` actions, shared `engine`, existing components).

| Slice | Addresses | Work | Files (to confirm when editing) |
|---|---|---|---|
| S1 Mobile arrangement | A1 | Make the track-header column narrower on phones (compact variant: index, name, M/S/R, no meter; about 112 px) and drive the playhead and loop offsets from one constant instead of the literal 220. | `TrackHeader.tsx`, `Timeline.tsx`, `index.css` |
| S2 Mobile controls | A2, A3, D4 | Show Undo/Redo, loop and metronome on phones in a compact transport strip; show save state in the project menu button on phones. | `Transport.tsx`, `Topbar.tsx`, `index.css` |
| S3 Mobile navigation | A4 | Add a "More" tab opening a sheet with Vocals, FX, Bridge and Settings. | `MobileTabBar.tsx` |
| S4 Single playback surface | A5, D3 | Keep one Play/Pause/Stop group per breakpoint; remove the duplicate; keep emergency Stop. Ownership still goes through `engine`. | `Transport.tsx`, `MobileTabBar.tsx`, `Studio.tsx`, `WorkspaceTransport.tsx` |
| S5 MIDI clip parity | B1, B2, B8, C1 | Select MIDI clips; move, duplicate, rename, delete through existing `commit` actions; MIDI clip mode in the inspector; MIDI icon and tag on tracks that carry MIDI. Uses the beta.27 model helpers. | `Timeline.tsx`, `Inspector.tsx`, `TrackHeader.tsx`, `lib/midi/model.ts` |
| S6 Accessible menus | B3, D1 | Shared `role="menu"` component with Escape and arrow keys for clip menu; give MIDI clips and track headers a menu; transport becomes `role="toolbar"` inside a `<section>` or `<div>`. | `Timeline.tsx`, `Transport.tsx`, new small menu component |
| S7 Dialogs not prompts | A7 | Replace `prompt`/`confirm` for markers with the existing dialog components. | `Timeline.tsx`, `ui/alert-dialog.tsx` |
| S8 Snap and loop | B5, B6 | Persist snap in `localStorage` like other prefs and pass it to the piano roll; add numeric loop start/end fields in the inspector's no-selection state. | `Timeline.tsx`, `PianoRoll.tsx`, `Inspector.tsx` |

Out of scope for beta.28 (kept for later bricks): tap tempo and count-in (engine pump work, brick B1), FX browser (B4), piano-roll drag/resize (B8), MIDI file I/O (B7b), any master processing, any new instrument voices.

## 4. Test plan

- **Unit:** pure helpers only (compact header width constant, MIDI clip move/duplicate/rename/delete in `lib/midi/model.ts`, snap persistence parsing).
- **Playwright (existing profiles, 320 to 5120 px):** at 360 px the clip lane is at least a stated minimum width; Undo/Redo/Loop reachable on phone; "More" sheet opens, focus is trapped and restored; one Play group per breakpoint; MIDI clip select, move, duplicate, delete with undo restoring each; menu opens with keyboard, Escape closes, arrows move; marker add and remove without native dialogs; no horizontal overflow on any route.
- **Regression:** existing 34 Playwright tests and 61 unit tests must stay green; no assertion weakened.
- **Release gate:** new SemVer prerelease `0.1.0-beta.28`, lockfile root version, changelog, build ledger, system map, README in the same change.
- **NOT RUN until done:** physical Android and iOS, Windows scaling, tablet rotation, screen reader, human check of touch feel.

## 5. Risks

- Slices S1, S2 and S4 touch the shared shell and global CSS. `AGENTS.md` forbids global overrides that resize unrelated controls; scope new CSS to named classes.
- S5 changes how MIDI clips behave but not the schema; any new field needs a versioned migration and a CAMX round-trip test, so it is excluded.
- The 44 px target rule conflicts with a 112 px compact header if M/S/R stay 44 px each. Stack the three buttons or move them into the header's menu; decide in the build with a visual check in Chromium at 360 px.
- Verify-labelled findings (A1 visually, A6, C3, B1 piano-roll part) must be confirmed in a browser before they are counted as defects.

## 6. Decisions requested

1. Approve the eight slices, or remove any.
2. Mobile arrangement (S1): compact header (recommended) or a collapsible header that hides while scrolling.
3. Should S5 (MIDI clip parity) ship in beta.28 or wait for the piano-roll completion brick (B8)?
