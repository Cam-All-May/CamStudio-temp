# CAM Studio workspace transport architecture

Status: implementation baseline, 30 November 2026.

## Decision

CAM Studio uses one shared AudioEngine and permits one active playback request at a time. Each workspace owns the intent to start, pause and stop its own source. The footer is not a universal Play controller: it reports the active source and offers an emergency Stop.

This follows the useful part of a DAW's shared transport model while making the source identity explicit for every workspace.

## Playback request contract

A playback request contains:

- `owner`: stable workspace/source owner (for example `studio`, `record`, `vocals`, `fx`, or `asset:<id>`).
- `label`: human-readable playback purpose shown in the global source status.
- `trackIds`: optional allow-list of tracks.
- `clipIds`: optional allow-list of clips.

`scopePlaybackProject` creates a filtered project view without mutating the source project. It rejects an empty clip scope before decoding media or creating nodes. The engine only loads buffers referenced by that filtered clip set.

## Ownership rules

- A new workspace Play request supersedes the previous request through the engine's generation token and node disposal.
- Pause and Stop accept an optional owner. Workspace controls supply their own owner; a stale control cannot pause or stop a different workspace's source.
- Timeline seeking is owner-scoped. Studio/Edit timeline interactions cannot seek a different workspace's preview.
- The footer emergency Stop is intentionally global.
- Global Space and Enter no longer trigger ambiguous playback actions. Keyboard shortcuts that alter the arrangement are limited to Studio/Edit; recording shortcut R is limited to Record.

## Workspace mapping

| Workspace | Playback source |
|---|---|
| Studio | Full arrangement |
| Edit | Full edited arrangement |
| Record | Explicit reference tracks, respecting mute/solo |
| Vocals | Selected clip on selected track through that track's insert chain |
| Mixer | Full arrangement through track mixer |
| FX | Selected clip through the selected preset chain |
| Library / take preview | One source asset through a dry preview track |

## Remaining work

1. Add browser-level tests for request cancellation, stale-owner controls, route changes and graph disposal.
2. Verify audible behavior in Chromium and Firefox, then on target Windows and Android devices.
3. Add rendered-export preview through the same engine/source arbiter.
4. Keep recording capture ownership separate from playback ownership: MediaRecorder remains the dry capture source, while reference playback and headphone monitoring remain explicit paths.
5. Add a shared engine diagnostic panel with owner, context state, loaded buffers, active sources and graph-node counts for debugging.

## Verification policy

A passing TypeScript build or domain test does not prove audible output or absence of audio leaks. Manual listening, browser integration and device tests must be recorded separately. Do not mark them PASS without evidence.

## Latest automated evidence

Commit `b3a578dc80d7eed2b3606c3bb721c51034fcfc7c` passed GitHub Actions run [46371470761](https://github.com/Classic4440/CAMStudio/actions/runs/46371470761): TypeScript, ESLint, domain tests and production build. This includes tests that prove track/clip scoping, source-project immutability and normalized preview clip starts. It does not prove actual browser audio output, no-overlap behavior, device latency or route-switch behavior. Those remain manual/browser-integration acceptance tests. Cloudflare deployment for this commit is NOT VERIFIED.
