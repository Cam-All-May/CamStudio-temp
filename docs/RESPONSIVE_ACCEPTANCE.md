# CAM Studio responsive acceptance plan

## Purpose

Prevent responsive regressions across the ten workspace routes before a source commit can reach the production mirror or Cloudflare Worker. This is a Chromium browser acceptance layer; it supplements rather than replaces manual device and audio testing.

## Automated viewport matrix

| Profile | CSS viewport | Breakpoint intent |
|---|---:|---|
| Minimum phone | 320 × 640 | Narrowest supported layout |
| Compact Android | 360 × 800 | Small Android handset |
| Standard phone | 390 × 844 | Current phone baseline |
| Large phone | 430 × 932 | Large handset |
| Windows 200% scaling | 683 × 768 | Narrow logical viewport at high display scaling |
| Tablet portrait | 768 × 1024 | Compact sidebar / tablet transition |
| Small laptop | 1024 × 768 | Full desktop navigation breakpoint |
| Windows 150% scaling | 911 × 768 | Medium logical viewport at high display scaling |
| Windows laptop | 1366 × 768 | Common Windows notebook |
| Desktop | 1920 × 1080 | Standard desktop |
| Large desktop | 2560 × 1440 | High-resolution workstation |
| Ultrawide | 3440 × 1440 | Wide workstation canvas |
| 5K workstation | 5120 × 2880 | High-density large display / multi-window workspace |
| Phone landscape compact | 844 × 390 | Short-height landscape phone layout |
| Phone landscape large | 932 × 430 | Large landscape phone layout |

## Route coverage

Every profile loads Home, Studio (Arrange and Edit mode; `/edit` redirects), Record, Vocal Studio, Mixer, Effects, Library, Import & Backup (reached from the File menu, no longer in the sidebar) and Settings.

Each route must keep the application shell visible and avoid document-level or workspace-level horizontal overflow.

## Responsive behavior assertions

- Sidebar width is 64px below 768px, 76px from 768px through 1023px, and 224px from 1024px.
- Record mobile tabs and the mobile recording dock are visible only below 768px.
- Settings mobile tabs are visible only below 768px.
- The compact command-menu button is visible on phone widths; desktop import/export actions appear at tablet/desktop widths.
- Mobile Record and Settings tabs change the active workspace section.
- Loading workspace routes does not call getUserMedia; microphone capture remains explicitly user-initiated.
- Reduced-motion preference disables CSS animation on recording attention cues.

## Required CI contract

The responsive-e2e job runs pinned Playwright 1.66.0 with Chromium, typechecks and lints the E2E sources, and runs npm audit at low severity. The npm lockfile is generated and committed by the branch-scoped preparation workflow before PR validation. It is a required dependency of sync-to-classic4440, so failed viewport checks block production mirror transfer and Cloudflare deployment. Failure artifacts retain Playwright traces, screenshots and reports for seven days.

## Automated accessibility smoke checks\n\nThe current browser suite also checks that visible buttons and links on all ten workspace routes expose a programmatically detectable accessible name, and that keyboard Tab enters a visible, enabled control in Studio. These are targeted regression checks, not a full WCAG conformance audit; accessible-name computation is approximated from ARIA labels/references, titles, text and image/SVG labels. Full keyboard traversal, screen-reader announcements, focus visibility, contrast and semantic review remain manual acceptance requirements.\n\n## Beta.17 automated accessibility result — 13 December 2026

- Result: 16/16 Playwright tests passed in Chromium.
- Existing responsive matrix remains ten workspace routes across ten viewport profiles (320px through 3440px).
- Visible buttons and links expose detectable accessible names on all ten routes.
- Keyboard Tab reaches a visible, enabled control in Studio.
- The phone command-menu test targets the desktop-only topbar actions specifically, avoiding duplicate hidden command-palette controls.
- These are smoke/regression checks, not full WCAG conformance or physical assistive-technology acceptance.

## Fake-microphone recording lifecycle check

The Chromium suite runs one end-to-end recording flow with a generated fake microphone and an explicitly granted microphone permission. It arms the default track, starts MediaRecorder capture, records for more than two seconds, stops and commits the take, then verifies that one recorded source appears in the local take library with a decoded duration, channel count and browser-supported audio MIME type. This validates the browser capture/commit/storage path with synthetic input; it does not validate physical microphones, device switching, headphone monitoring latency, acoustic feedback or human listening quality.

## Manual acceptance still required

| Area | Manual check |
|---|---|
| Android / iOS | Real touch, safe areas, browser chrome, rotation, virtual keyboard and device pixel ratio |
| Windows | Edge and Chrome on actual Windows laptop/desktop, scaling 100–200%, keyboard and mouse |
| Large / ultrawide | Real monitor scaling, window resize, multi-monitor placement and text legibility |
| Audio | Actual microphone permissions, device switching, monitoring, playback, latency, export and CAMX restore |
| Accessibility | Keyboard-only, screen reader, focus order, contrast and reduced-motion review |

## Beta.16 automated result — 13 December 2026

- Result: 14/14 Playwright tests passed in Chromium.
- All ten routes passed across all ten viewport profiles.
- The first run exposed a 349px Studio min-content width on small phones; the follow-up run passed after the Studio layout and timeline toolbar fixes.
- npm audit in the responsive job reported zero vulnerabilities.

A green Playwright result must never be represented as completion of these manual checks.


## Beta.18 visual-system additions

- Shared theme-aware visual tokens define control/card/panel radii, elevation, motion timing, focus treatment and glass surfaces without changing the ten existing theme palettes.
- Shared surface, button, icon-button, form-control, navigation, dialog and notification styling is normalized across workspace routes.
- 5K viewport coverage (5120 × 2880) is added to the same ten-route overflow matrix and the tablet/desktop control checks.
- Reduced-motion, reduced-transparency and forced-colors fallbacks are explicit. Recording attention animation remains disabled when reduced motion is requested.
- These are automated browser regressions only; visual review on physical Windows scaling, Android/iOS, tablet rotation and actual 5K/ultrawide displays remains manual.


## Beta.18 production verification — 13 December 2026

- PASS: 18/18 Playwright tests.
- PASS: all ten workspace routes at eleven viewport profiles, including 5K 5120 × 2880; no document or workspace horizontal overflow.
- PASS: tablet/desktop expanded controls through 5120px, phone Record/Settings tabs, compact command menu, accessible names, keyboard Tab entry and reduced-motion recording behavior.
- PASS: Chromium fake-microphone test arms a track, captures a dry take, stops, decodes and commits one local source with duration, channel count and browser-supported MIME type.
- This synthetic microphone test verifies the browser capture/commit path only. Physical microphones, switching, headphone monitoring latency and human listening remain manual acceptance.


## Beta.20 additions

- Mobile Studio inspector bottom sheet must expose the selected track/clip fields, close through the accessible dialog control and respect safe-area insets.
- Phone section tabs support ArrowLeft/ArrowRight/Home/End with roving focus.
- The app shell and transport must remain inside the visible height on 844×390 and 932×430 landscape viewports; no hidden footer caused by a fixed 540px minimum height.
- Windows 150%/200% scaling is approximated with 911px and 683px CSS logical widths. This does not replace testing the actual Windows display-scaling setting.
- Touch targets in the timeline track header are at least 44px on touch layouts.

- Coarse-pointer phone landscape must retain the Inspect trigger and its bottom sheet; tablet/touch track-header actions keep 44px targets.

## Beta.21 responsive shell assertions
- Phone widths below 768px must hide the desktop sidebar and expose five bottom navigation links plus the raised New Project action.
- Tablet widths from 768px use the compact 76px workspace rail; desktop widths from 1024px use a 232px expanded rail by default.
- The desktop sidebar collapse state is persisted locally; the mobile navigation is independent of that preference.
- The app header and transport remain anchored outside the routed workspace scroll region. Each route owns its vertical scroll area.
- Verify that the New Project action opens the existing project dialog and that navigation remains keyboard-accessible.
- Safe-area padding is applied to the bottom tab bar; reduced-transparency and reduced-motion preferences remain respected.

- On phone widths, the floating Play/Pause and Export controls remain visible above the bottom navigation, while New Project remains centered in the tab bar. This beta.21 action placement was superseded in beta.24: Save and Export moved into the mobile thumb-zone action dock.
- The mobile playback action uses the existing audio engine and must not request microphone access; it is disabled during recording or preparation.


## Beta.24 responsive workstation acceptance — 15 December 2026

- PASS: canonical source CI run [#102](https://github.com/ClassicBrandCo/CamStudio/actions/runs/49543861342) — **31/31 Playwright tests** passed in Chromium.
- The route/viewport matrix covers all ten workspace routes and 15 viewport profiles: 320×640, 360×800, 390×844, 430×932, 683×768, 768×1024, 911×768, 1024×768, 1366×768, 1920×1080, 2560×1440, 3440×1440, 5120×2880, 844×390 and 932×430.
- Mobile acceptance checks the fixed transport above the safe-area-aware bottom navigation, editable BPM, Play/Save/Export action dock and minimum 44px action heights.
- Desktop acceptance checks the bottom-right Play/Save/Export dock, sticky frosted transport below the project header, and absence of the removed header Export action.
- Home and Mixer acceptance checks the dashboard grid and independently scrollable project, track and master panels.
- Dependency audit in the responsive job reported zero vulnerabilities. TypeScript, ESLint, unit tests, production build, artifact smoke, offline-worker and release metadata gates also passed on the same commit.
- Manual physical Android/iOS, actual Windows scaling, tablet rotation, full assistive-technology review and real audio hardware remain NOT RUN. These are not inferred from viewport emulation.


## Beta.31 cross-device piano-roll pointer acceptance

The piano-roll editor supports direct pointer movement (horizontal beat position and vertical pitch) and right-edge duration resizing. The same interaction surface is used at phone, tablet, desktop and ultrawide CSS widths; numeric properties remain available for precise entry.

Playwright simulates pointer gestures at 390×844, 768×900, 1366×900 and 3440×900, then asserts pitch, start-beat and duration values. This is a browser pointer regression only. It does not emulate capacitive touch, stylus pressure, Windows trackpad semantics, native display scaling or device audio behavior.

Manual gates remain NOT RUN until performed: Android/iOS touch and rotation, Windows mouse/trackpad at 100–200% native scaling, tablet orientation, keyboard-only and screen-reader workflows, physical MIDI input, audio output and human listening.


## Beta.37 compact density and Cloud Library acceptance — 27 December 2026

- Compact density is the default and now reduces reusable workspace surface padding, common panel gaps and section spacing across phone, tablet and desktop layouts. It must not shrink body copy, hide essential labels or reduce phone touch targets below 44 CSS px.
- Comfortable density remains a separate setting; switching density must not reset project, transport, dock or editor state.
- The Library route includes an account-wide Cloud Library panel. At 390×844 it must remain inside the viewport, keep all visible actions at least 44px high and avoid horizontal overflow.
- Each local recorded take exposes a separate Save to cloud action only after account configuration/sign-in. No upload is initiated by starting or stopping a recording.
- Cloud download and restore must verify byte size and SHA-256; restore creates a new local source without overwriting the current project. Cloud delete is confirmed, cloud-only and blocked while a cloud project references the same object.
- Browser tests do not certify Supabase account isolation or cross-device restore. Those require two physical/browser sessions on separate devices and a real authorized test account.
- NOT RUN until physically performed: Android/iOS touch, rotation, actual microphone input, Windows display scaling, screen reader, keyboard-only full traversal and human audio review.

