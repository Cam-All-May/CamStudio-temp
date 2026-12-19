# Studio transition plan: from pages to a dockable studio

**Written by:** Claude (Anthropic model `claude-sonnet-5-5`, Claude Code session) for the owner, DanielMac, on 19 December 2026.
**Why:** the owner asked for the desktop and web UI to stop being "a phone layout on a big screen" and become a full-screen studio with floating, freely dockable, customizable menus (the FL Studio and Logic/Ableton model), strong themes, rethought menus, and an AI-ready core.
**Rule for this document:** every item is labelled **DONE** (shipped, with the test that proves it), **PLANNED** (decided, not built) or **PROPOSED** (needs the owner's decision). Nothing here claims a feel, a look or a listening result that was not checked by a human. Layout numbers come from measurements and automated tests only.

## 1. Honest status after beta.36

| Area | Status | Evidence |
|---|---|---|
| Phone shell (in-flow dock, More sheet, compact pages) | DONE (beta.33, beta.34) | CI green on `f585ad0` and `d5fc86e` |
| Dock layout engine (docked zones, floating windows, tabs, presets, persistence) | DONE (beta.35) | `tests/dock.test.ts` (13 unit tests), `e2e/dock.spec.ts` (9 tests) |
| View menu (panels, layouts, reset, full screen) | DONE (beta.35) | `e2e/dock.spec.ts` |
| Command registry shared by palette, shortcuts-to-be, CoProducer and future AI | DONE (beta.35) | `tests/dock.test.ts` |
| CoProducer panel (offline matcher, human confirmation for destructive commands) | DONE (beta.35) | `e2e/dock.spec.ts` |
| Six real panels: Inspector, Browser, Meters, CoProducer, Mixer, FX Browser | DONE (beta.35 and beta.36) | `e2e/dock.spec.ts` |
| Studio and Edit merged into one workspace with an Arrange / Edit switch; `/edit` redirects | DONE (beta.36, owner approved 19 Dec) | `e2e/dock.spec.ts` |
| File and Edit menu bar from the command registry; Import & Backup moved out of the sidebar into File | DONE (beta.36, owner approved) | `tests/dock.test.ts`, `e2e/dock.spec.ts` |
| Mixer as a bottom dock panel (level, pan, mute, solo, arm) | DONE (beta.36) | `e2e/dock.spec.ts` |
| FX Browser panel (search presets, load onto the selected track with confirmation and undo) | DONE (beta.36) | `e2e/dock.spec.ts` |
| Remaining pages rebuilt as panels (Record, Vocals tuner/comp, full Library, piano roll) | PLANNED (phase 3 continues) | not started |
| Rest of the menu rethink (section 4) | PARTLY DONE, rest PROPOSED | see table |
| New themes and per-panel accent | PLANNED (phase 5) | not started |
| LLM provider behind CoProducer | PLANNED (phase 6) | interface only, see `AI_INTEGRATION_ARCHITECTURE.md` |
| Human review of look, feel, motion | NOT RUN | no one has used beta.35 on a real desktop yet |

The owner was right that beta.33 and beta.34 mostly touched the phone. beta.35 was the first structural desktop change and beta.36 applies the approved menu decisions and adds the Mixer and FX Browser panels. It is still **not** the finished studio: Vocal Studio, Record, Library, Settings and the piano roll still render as full pages in the centre, and the Mixer and Effects pages still exist beside their panels. Pretending otherwise would be wrong.

## 2. What the dock system is (DONE)

- **Zones:** left, right and bottom docks around the page. Several panels in one zone become tabs. Splitters resize with the mouse or keyboard (arrow keys, Shift for big steps, Home/End for min/max).
- **Floating windows:** any panel can float. Drag by the title bar, resize from the corner, move with the arrow keys, resize with Shift plus arrows, Enter docks it, Escape closes it. Drag a window to the screen edge and a drop hint shows; release to dock. Drag a docked tab strip out to float it.
- **Layouts:** Clean, Compose, Mix, Assist, Floating, plus Reset. The layout is saved in `localStorage` key `cam-dock-layout-v1`. Stored data is treated as hostile: it is validated field by field and falls back to defaults.
- **Never squeezes the page:** the left and right docks shrink together so the page in the middle keeps at least 420 px on narrow windows (a test caught a 192 px centre at 1024 px width; fixed).
- **Desktop only:** phones render no dock at all. Phone behaviour is unchanged.
- **Default is Clean:** a fresh install looks exactly like beta.34 on desktop, so nothing breaks for existing users. The Studio page hides its own embedded Inspector only while the docked Inspector is open, so there is never a duplicate.
- **Code map:** model `src/lib/dock/layout.ts` (pure), store `src/lib/dock/store.ts`, UI `src/components/dock/` (DockHost, ViewMenu, panels), styles in the "beta.35 dock layer" at the end of `src/index.css`.
- **Known limits of the new Mixer panel:** faders preview in the control and commit on release, so one drag is one undo step, but you do not hear the change while dragging (the Mixer page has the live fader). No per-track meters or inserts yet.
- **Not implemented yet:** tab reordering by drag, split stacking of two panels in one zone, multi-monitor pop-out windows, layouts saved per workspace page, named user layouts, touch dragging on tablets (tablets below 768 px get the phone shell; touch drag on larger tablets is untested).

## 3. How it compares with the references (research-backed, not copied)

- **FL Studio:** free-floating plugin and tool windows plus a channel rack, mixer and playlist you can show, hide and detach. CamStudio matches the floating and detach idea; it does not yet match per-window tabs and multi-monitor.
- **Logic and Ableton:** fixed regions (browser left, inspector, detail bottom) with show/hide toggles. CamStudio's zones are the same idea but user-placeable.
- **Browser DAWs (Amped Studio, Veena):** panels are mostly fixed; CamStudio's goal is to be more customizable while keeping everything local-first and free. Earlier research in `DAW_REFERENCE_RESEARCH.md` still applies (no VM, client-side audio, no AGPL code copied).

## 4. Menu rethink (PROPOSED: needs your decisions)

Today the sidebar has ten destinations. Many are the same thing seen through a different page. Proposal, in the order I would do it:

| Today | Problem | Proposal | Phase |
|---|---|---|---|
| Home | A start screen you pass once | Keep, but show only when no session is open; otherwise land in Studio | 2 |
| Studio and Edit | Same timeline, two routes, two names | **Merge into one Arrange workspace** with an "Edit" tool mode (split/trim/fades) instead of a second page | 2 |
| Record | A whole page for one action | Keep the page (take management is deep) but also a **Record panel** you can dock beside the arrangement | 3 |
| Vocal Studio | Tuning, comping, presets on one long page | Split into docked panels: Tuner, Comp, Presets; keep a page layout preset called "Vocal" | 3 |
| Mixer | Strips fill the page; no inserts view | Keep as a workspace **and** a bottom dock; add a Channel/Insert panel | 3 |
| Effects (Chain) | Overlaps Mixer inserts and Vocal Studio chains | **Merge into an FX Browser panel** (drag to a track) plus the channel Insert panel | 3 |
| Library | Assets, presets and previews on one page | Becomes the **Browser panel** (assets, presets, packs) with a search box; the page remains for management | 3 |
| Import & Backup | Two unrelated jobs | Move into **File menu** (Import, Export, Backup, Restore); remove from the sidebar | 2 |
| Settings | Themes mixed with audio and cloud | Split into Appearance (a View-menu popover for themes and density), Audio, Cloud/Account | 5 |
| Sidebar itself | Always 232 px of chrome | Optional: collapse to icons by default on desktop, plus a top **menu bar** (File, Edit, View, Track, Tools, Help) as in desktop DAWs | 2 |

**Owner decision, 19 December 2026: approved** (merge Studio and Edit, move Import & Backup into a File menu). Done in beta.36: Edit is a mode of the Studio page (`/studio?mode=edit`), `/edit` redirects so old links work, the sidebar lost Edit and Import & Backup, and a File and Edit menu bar sits in the top bar. The `/bridge` route and the CAMX format are unchanged. On phones the sidebar never existed; Import & Backup is reachable from the Command center. Still PROPOSED from the table: the Effects page merging into the FX Browser plus a channel Insert panel, Record as a dockable panel, Vocal Studio split into panels, Settings split into Appearance, Audio and Account, and the optional icon-only sidebar. Mixer and FX are now docks as well as pages; removing the pages is a later decision.

## 5. Themes and feel (PLANNED, phase 5)

Ten themes exist (ink, midnight, graphite, paper, goldline, royal, porcelain, champagne, sapphire, forest) and the dock layer uses their tokens (`--panel`, `--raised`, `--border`, `--primary`), so every theme already restyles docks. Planned: an accent colour picker and per-workspace accent, glass and depth levels with a reduced-transparency fallback, motion tokens (spring for window snap, 120 ms for menus) that respect `prefers-reduced-motion`, a high-contrast theme, and a theme preview strip in the View menu. All must pass forced-colors and contrast checks by number before they ship. "Feels futuristic" is a human judgement; I can measure contrast and timing, not taste.

## 6. AI readiness (DONE foundation, PLANNED providers)

See `AI_INTEGRATION_ARCHITECTURE.md`. In short: every action a person can trigger is a registry command; an assistant can only **propose** command ids; destructive commands always need a human click; the default provider is local and offline; a model provider is optional, off by default, and never receives audio or project data without an explicit action.

## 7. Phased plan

1. **Phase 1 (this batch, beta.35):** dock engine, View menu, four panels, command registry, CoProducer, palette on the registry, docs. DONE.
2. **Phase 2 (mostly DONE in beta.36):** File and Edit menu bar driven by the registry, merge of Studio and Edit, File menu replaces Import & Backup sidebar entry. Still to do: Track, Tools and Help menus, keyboard shortcut map generated from the registry, saved named layouts, per-page default layouts.
3. **Phase 3 (started in beta.36):** Mixer bottom dock and FX Browser are DONE. Still to do: Record panel, Vocal panels, Library as Browser, a Channel/Insert panel with per-effect parameters, piano roll as a dockable editor, selectable MIDI instrument voices.
4. **Phase 4:** drag between zones with live previews, tab reordering and stacking, multi-window pop-out, tablet touch dragging, layout sharing in CAMX.
5. **Phase 5:** theme and motion system upgrade, accessibility audit with a real screen reader, performance budget for many open panels.
6. **Phase 6:** optional model provider for CoProducer (bring-your-own key or Workers AI free tier of 10,000 neurons per day), proposal review UI, undo group for AI actions.

Each phase ships as one heavy batch (one CI run), per the CI budget rule in `AGENTS.md`.

## 8. Risks and limits

- Browser DAWs cannot load native VST plugins; a desktop bridge is the only route (documented earlier).
- Floating windows inside a web page cannot leave the browser window. True multi-monitor pop-out needs `window.open` plus a shared state channel (phase 4).
- Dragging is tested with mouse events in Chromium only. Safari, Firefox, touch and screen readers are NOT RUN.
- Layout data lives in `localStorage` (about a kilobyte); private windows may drop it. The app still works.
