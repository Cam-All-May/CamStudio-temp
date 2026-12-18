# Studio transition plan: from pages to a dockable studio

**Written by:** Claude (Anthropic model `claude-sonnet-5-5`, Claude Code session) for the owner, DanielMac, on 19 December 2026.
**Why:** the owner asked for the desktop and web UI to stop being "a phone layout on a big screen" and become a full-screen studio with floating, freely dockable, customizable menus (the FL Studio and Logic/Ableton model), strong themes, rethought menus, and an AI-ready core.
**Rule for this document:** every item is labelled **DONE** (shipped, with the test that proves it), **PLANNED** (decided, not built) or **PROPOSED** (needs the owner's decision). Nothing here claims a feel, a look or a listening result that was not checked by a human. Layout numbers come from measurements and automated tests only.

## 1. Honest status after beta.35

| Area | Status | Evidence |
|---|---|---|
| Phone shell (in-flow dock, More sheet, compact pages) | DONE (beta.33, beta.34) | CI green on `f585ad0` and `d5fc86e` |
| Dock layout engine (docked zones, floating windows, tabs, presets, persistence) | DONE (beta.35) | `tests/dock.test.ts` (13 unit tests), `e2e/dock.spec.ts` (9 tests) |
| View menu (panels, layouts, reset, full screen) | DONE (beta.35) | `e2e/dock.spec.ts` |
| Command registry shared by palette, shortcuts-to-be, CoProducer and future AI | DONE (beta.35) | `tests/dock.test.ts` |
| CoProducer panel (offline matcher, human confirmation for destructive commands) | DONE (beta.35) | `e2e/dock.spec.ts` |
| Four real panels: Inspector, Browser, Meters, CoProducer | DONE (beta.35) | `e2e/dock.spec.ts` |
| Every existing page rebuilt as panels | PLANNED (phases 2 to 4) | not started |
| Menu rethink (section 4) | PROPOSED | needs owner decisions |
| New themes and per-panel accent | PLANNED (phase 5) | not started |
| LLM provider behind CoProducer | PLANNED (phase 6) | interface only, see `AI_INTEGRATION_ARCHITECTURE.md` |
| Human review of look, feel, motion | NOT RUN | no one has used beta.35 on a real desktop yet |

The owner is right that beta.33 and beta.34 mostly touched the phone. beta.35 is the first desktop change of structure, and it is a **foundation**, not the finished studio: the pages themselves (Mixer, Vocal Studio, Effects, Library, Settings) still render as full pages in the centre. Pretending otherwise would be wrong.

## 2. What the dock system is (DONE)

- **Zones:** left, right and bottom docks around the page. Several panels in one zone become tabs. Splitters resize with the mouse or keyboard (arrow keys, Shift for big steps, Home/End for min/max).
- **Floating windows:** any panel can float. Drag by the title bar, resize from the corner, move with the arrow keys, resize with Shift plus arrows, Enter docks it, Escape closes it. Drag a window to the screen edge and a drop hint shows; release to dock. Drag a docked tab strip out to float it.
- **Layouts:** Clean, Compose, Mix, Assist, Floating, plus Reset. The layout is saved in `localStorage` key `cam-dock-layout-v1`. Stored data is treated as hostile: it is validated field by field and falls back to defaults.
- **Never squeezes the page:** the left and right docks shrink together so the page in the middle keeps at least 420 px on narrow windows (a test caught a 192 px centre at 1024 px width; fixed).
- **Desktop only:** phones render no dock at all. Phone behaviour is unchanged.
- **Default is Clean:** a fresh install looks exactly like beta.34 on desktop, so nothing breaks for existing users. The Studio page hides its own embedded Inspector only while the docked Inspector is open, so there is never a duplicate.
- **Code map:** model `src/lib/dock/layout.ts` (pure), store `src/lib/dock/store.ts`, UI `src/components/dock/` (DockHost, ViewMenu, panels), styles in the "beta.35 dock layer" at the end of `src/index.css`.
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

Nothing above was changed in beta.35. Routes, CAMX files and existing tests depend on today's names, so a rename must ship with redirects and migrations in one batch. **Decision needed from the owner:** approve the merge of Studio and Edit, and the move of Import & Backup into a File menu. Until then I will not touch the routes.

## 5. Themes and feel (PLANNED, phase 5)

Ten themes exist (ink, midnight, graphite, paper, goldline, royal, porcelain, champagne, sapphire, forest) and the dock layer uses their tokens (`--panel`, `--raised`, `--border`, `--primary`), so every theme already restyles docks. Planned: an accent colour picker and per-workspace accent, glass and depth levels with a reduced-transparency fallback, motion tokens (spring for window snap, 120 ms for menus) that respect `prefers-reduced-motion`, a high-contrast theme, and a theme preview strip in the View menu. All must pass forced-colors and contrast checks by number before they ship. "Feels futuristic" is a human judgement; I can measure contrast and timing, not taste.

## 6. AI readiness (DONE foundation, PLANNED providers)

See `AI_INTEGRATION_ARCHITECTURE.md`. In short: every action a person can trigger is a registry command; an assistant can only **propose** command ids; destructive commands always need a human click; the default provider is local and offline; a model provider is optional, off by default, and never receives audio or project data without an explicit action.

## 7. Phased plan

1. **Phase 1 (this batch, beta.35):** dock engine, View menu, four panels, command registry, CoProducer, palette on the registry, docs. DONE.
2. **Phase 2:** menu bar (File, Edit, View, Track, Tools, Help) driven by the registry; keyboard shortcut map generated from the registry; merge Studio and Edit; File menu replaces Import & Backup; saved named layouts; per-page default layouts.
3. **Phase 3:** page-to-panel conversion: Mixer as a bottom dock, FX Browser, Record panel, Vocal panels, Library as Browser; Channel/Insert panel; piano roll as a dockable editor; selectable MIDI instrument voices.
4. **Phase 4:** drag between zones with live previews, tab reordering and stacking, multi-window pop-out, tablet touch dragging, layout sharing in CAMX.
5. **Phase 5:** theme and motion system upgrade, accessibility audit with a real screen reader, performance budget for many open panels.
6. **Phase 6:** optional model provider for CoProducer (bring-your-own key or Workers AI free tier of 10,000 neurons per day), proposal review UI, undo group for AI actions.

Each phase ships as one heavy batch (one CI run), per the CI budget rule in `AGENTS.md`.

## 8. Risks and limits

- Browser DAWs cannot load native VST plugins; a desktop bridge is the only route (documented earlier).
- Floating windows inside a web page cannot leave the browser window. True multi-monitor pop-out needs `window.open` plus a shared state channel (phase 4).
- Dragging is tested with mouse events in Chromium only. Safari, Firefox, touch and screen readers are NOT RUN.
- Layout data lives in `localStorage` (about a kilobyte); private windows may drop it. The app still works.
