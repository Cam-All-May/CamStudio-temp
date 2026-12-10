# CAM Studio Beta.10 / Beta.11 completion programme

This PR is the active implementation branch for the next product-completion cycle. It is intentionally a draft until the acceptance gates below are met.

## Release sequence

### Beta.10 — Feature completion and integration
- [ ] Desktop workstation shell: persistent navigation, adaptable workspace, inspector and mixer regions.
- [x] Project library baseline: validated in-app rename dialog, search, recent/oldest/name sort, persistent list/grid view, pin, archive/restore, duplicate, manifest-only deletion, templates and CAMX backup/restore. Automated name/sort contract tests added. Browser interaction and data round-trip acceptance remain open.
- [ ] Workspace controls: collapsible/resizable panels, saved layouts, focus mode and restore-defaults. Partial implementation: Studio/Edit inspector can now be resized by pointer or keyboard, bounded and persisted; saved workspace presets/focus mode and other panel controls remain open.
- [ ] Timeline: zoom/navigation, contextual selection tools, track rename/reorder/colour and reliable clip operations.
- [ ] Keyboard shortcuts and command palette coverage for core actions.
- [ ] Vocal workflow acceptance: recording, live monitor chain, preset application, playback/export chain, offline Snap-to-Scale and undo/source preservation.
- [ ] Preserve local-first IndexedDB assets, project metadata, CAMX compatibility, dry MediaRecorder capture and all existing mobile workflows.
- [ ] Feature-level automated tests and regression coverage for each completed capability.

### Beta.11 — Stabilisation and visual system
- [ ] Full application visual audit across Home, Studio, Edit, Record, Vocals, Mixer, FX, Library, Bridge and Settings.
- [ ] Unified glass-inspired design language: layered translucent surfaces, restrained blur, edge highlights, depth, richer accent colours and accessible contrast.
- [ ] Update all existing themes consistently; no theme may become unreadable or lose its identity.
- [ ] Desktop, tablet and phone responsive review; reduced-motion and low-power behavior.
- [ ] Audio, persistence, import/export, undo/redo, navigation, keyboard and accessibility regression pass.
- [ ] Performance and error-state review; no silent failure or destructive fallback.
- [ ] Final docs, build ledger, version metadata, Android package and release notes.

## Push-by-push verification policy
Every push to every branch and every PR update must run (workflow triggers are configured for all branch pushes):
1. TypeScript typecheck.
2. ESLint.
3. Unit and domain tests.
4. Production Vite build.
5. Offline worker / PWA artifact checks.
6. Release metadata/version gate.
7. Feature-specific regression tests added with each feature.

Main-branch pushes additionally run Android packaging where configured and Cloudflare deployment only after verification passes. PR checks must never deploy production. A skipped deployment is reported as skipped, not passed. A green compile/build is not evidence of manual audio/device acceptance.

## Acceptance rules
- Every checklist item must link to its implementation and automated test(s).
- Manual-only requirements (real microphone, headphone monitoring, physical Android, browser layout) remain explicitly NOT RUN until tested and recorded.
- Existing source recordings and project manifests must remain recoverable. No feature may silently delete source media or change the dry capture contract.
- No Beta.10/Beta.11 release is cut while required checks are failing or acceptance items remain open.
