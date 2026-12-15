# CAM Studio unified workstation visual system

## Intent

This document defines the shared visual language for CAM Studio across phone, tablet, Windows laptop, desktop, ultrawide and high-density 5K workspaces. The product remains a focused audio workstation: visual polish must clarify editing and recording state, not compete with the work or obscure controls.

## Shared design tokens

The implementation in `src/index.css` centralizes:
- Control, card and dialog corner radii.
- Theme-derived surface borders, shadows and elevation.
- Standard interaction timing and easing.
- Keyboard focus rings with theme-aware contrast.
- Glass surfaces that degrade to opaque surfaces when reduced transparency is requested or on constrained phone/tablet layouts.

The ten existing themes remain authoritative. New tokens derive from each theme's existing HSL palette rather than hardcoding a separate palette per component.

## Component treatment

The shared layer normalizes:
- Primary, secondary and icon buttons, including hover/pressed states and touch-sized controls.
- Form fields and visible focus states.
- Workspace navigation and active-route emphasis.
- Cards/surfaces, dialogs and notification toasts.
- Recording and section-navigation surfaces.

State colors remain semantic: primary for the current action, signal for healthy/ready state, danger for recording/destructive state. Persistent blinking is prohibited; short, purposeful recording attention cues are retained only when motion preferences allow them.

## Responsive targets

| Range | Layout intent |
|---|---|
| 320–767 px | Phone: compact navigation, thumb-first task controls, no heavy blur |
| 768–1023 px | Tablet: compact rail, touch-friendly controls, low-cost surfaces |
| 1024–1919 px | Windows/laptop/desktop: labelled navigation and full workspace controls |
| 1920–2879 px | Large desktop: expanded breathing room and readable panel spacing |
| 2880 px and above | Ultrawide/5K: centered workspace canvas with controlled maximum reading width |

The automated viewport suite covers 320, 360, 390, 430, 768, 1024, 1366, 1920, 2560, 3440 and 5120 CSS pixels. It exercises all ten workspace routes and checks for document/workspace overflow. It does not emulate physical monitor scaling, pixel density, multi-monitor behavior or native window chrome.

## Accessibility and performance

- `prefers-reduced-motion` disables non-essential transitions/animations and the recording ring animation.
- `prefers-reduced-transparency` removes blur effects.
- Forced-colors mode receives explicit borders and focus outlines.
- Hover transforms are restricted to hover-capable pointer devices and are not used on phone layouts.
- Heavy blur is disabled on phone and compact tablet layouts.
- No visual effect is allowed to modify audio timing, capture, playback or DSP behavior.

## Acceptance gates

Automated gates: TypeScript, ESLint, unit tests, production build, artifact smoke, offline worker, npm audit, Playwright route/viewport checks, keyboard Tab entry and accessible-name smoke checks.

Manual gates still required: real Android/iOS touch and safe-area review; Windows Edge/Chrome at 100–200% scaling with keyboard/mouse; tablet rotation; 3440px/5120px physical display review; full keyboard traversal; screen reader announcements; measured contrast; microphone/device switching; latency; playback, export and CAMX restore listening tests.

A green CI run is not a substitute for these physical-device and human acceptance gates.


## Beta.20 interaction and short-screen refinements

- Studio exposes the track/clip inspector as a Radix dialog bottom sheet on phone layouts; keyboard focus is trapped/restored by the dialog primitive.
- Clip movement remains pointer-based, so touch input can move clips; the mobile helper copy now accurately describes the available controls.
- Track-header actions receive 44px touch targets on touch layouts.
- Mobile section tabs use roving focus and ArrowLeft/ArrowRight/Home/End navigation.
- Short landscape layouts compact topbar, transport and sidebar controls; the application shell no longer enforces a 540px minimum height.
- Transport footer displays the build-injected application version rather than a hardcoded placeholder.
- Automated coverage adds 683px/911px Windows scaling approximations and 844×390/932×430 landscape profiles.

- On short coarse-pointer landscape screens, keep the mobile Inspector trigger visible and preserve touch-sized track controls and transport actions.

## Beta.21 shell and navigation
- Phones use a sticky five-destination bottom tab bar (Home, Studio, Record, Mixer, Library) and a raised New Project action; the desktop side rail is hidden below 768px.
- Tablet navigation uses a 76px icon rail. Desktop navigation expands to 232px and can collapse to 76px; the preference persists locally.
- The project header and transport remain outside the routed scroll viewport. Each workspace route scrolls independently inside the fixed-height shell.
- Route changes use short Framer Motion transitions and respect reduced-motion preferences.
- The mobile tab bar uses theme-derived frosted glass with a solid-surface fallback for reduced-transparency preferences and safe-area inset padding.
- Save remains available in the sticky project header; New is always reachable from the bottom thumb zone. Audio playback/recording controls retain their existing route-specific ownership.

- Historical beta.21 quick-action placement exposed Play/Pause and Export above the tab bar while Save remained in the header. Beta.24 supersedes this placement with Play, Save and Export in the mobile thumb-zone dock and a matching desktop bottom action dock; all actions reuse existing project/audio/export flows.
