# CAM Studio — agent and contributor instructions

These instructions apply to every automated or human change in this repository. Read this file and `SYSTEM_MAP.md` before editing.

## Required reading

Before a task:
1. Read `README.md`, `SYSTEM_MAP.md`, `docs/ARCHITECTURE.md`, `docs/RELEASE_VERSIONING_STANDARD.md` and the relevant feature/acceptance documents.
2. Inspect the current `main` SHA, all relevant branches, and every affected workflow under `.github/workflows/`.
3. Confirm the source/mirror relationship and current CI/deployment status. Do not infer a deployment from a successful build alone.

## Repository ownership and release direction

- **Development and canonical CI:** `ClassicBrandCo/CamStudio`, branch `main`.
- **Production mirror:** `Classic4440/CamStudio`, branch `main`.
- **Only permitted sync direction:** ClassicBrandCo source → Classic4440 production mirror.
- **Sync secret:** `CLASSIC4440_SYNC_TOKEN` in the source repository. Never print, expose, copy into source, or request the token value.
- **Production hosting:** Cloudflare Workers Builds watches `Classic4440/CamStudio:main` and deploys Worker `camstudio` at `https://camstudio.uwon.workers.dev`.
- The source CI workflow gates mirror transfer on typecheck, lint, unit tests, production build, artifact/offline-worker checks, release metadata and responsive browser acceptance.
- Mirror synchronization must remain fast-forward-only. Never force-push, reset production, rewrite history, cherry-pick unvalidated changes into the mirror, or reverse the sync direction.
- If histories diverge, stop and reconcile them with a history-preserving fast-forward or an explicitly reviewed merge strategy. Verify ancestry and exact SHAs before moving either ref.
- Do not create a series of partial commits that trigger avoidable CI runs. Finish code, tests, version, lockfile and documentation as one coherent change before promoting it to source `main`.

## CI and build budget — STRICT, NOT OPTIONAL

Every push to source `main` triggers the full GitHub Actions workflow (including about three minutes of Playwright acceptance), then a mirror transfer to `Classic4440/CamStudio`, then a Cloudflare Workers Build. These run on free-tier or limited quotas. Spending them on small pushes can exhaust the quota and block real releases. Agents must not treat "one more small push" as free.

1. **One push = one substantial release batch.** A push to `main` must carry a heavy batch: several related bricks or fixes together (for example, more than one feature plus its tests, version bump, lockfile and all docs). A single small tweak, a lone docs edit, a typo fix or a ledger back-fill is NOT a reason to push.
2. **Never push docs-only or ledger-only commits on their own.** Recording a CI result, an owner confirmation or a Worker version belongs in the next release batch's ledger entry. Keep it in the working tree and ship it with the next code release.
3. **Never push one release per feature.** Do not bump the version and push for each small brick. Accumulate bricks locally, run the full local gate once, bump once, push once.
4. **Pre-push check, in this order:** (a) count what the batch contains; other agents may have pushed branches, so `git fetch` and merge or rebase them into the batch first; if it is a single small change, stop and keep working; (b) run the full local gate (typecheck, lint, unit tests, Playwright, audit, build, smoke); (c) confirm no other push is waiting on CI; (d) push once.
5. **Do not wait on CI by pushing again.** If a CI run is in progress, do not push another commit on top of it. Fix failures locally and push the fix inside the next batch, unless production is broken.
6. **When in doubt, ask the owner** before pushing a batch that is not clearly substantial. Pushing less is always safe; pushing too often is not recoverable (the runs are already spent).
7. Never work around the budget by editing workflows, disabling gates, using skip flags to bypass the checks that guard the mirror, or pushing to the mirror directly. Workflow or trigger changes require explicit owner approval.
8. Every changelog/ledger entry must say how many CI runs the batch consumed (expected: one).

Violation record: on 16 December 2026 an AI agent (Claude, model `claude-sonnet-5-5`) pushed four times in about one hour (beta.28, a ledger-only commit, beta.29, beta.30), consuming four CI runs, four mirror transfers and four Cloudflare builds where one batch would have sufficed. This section was added at the owner's request so the rule is not taken for granted again.

## Product and engineering invariants

- Preserve the local-first model. IndexedDB is the primary project/media store; cloud snapshots are explicit and optional.
- Never upload recordings or source media automatically. Recording, import, export and cloud actions must remain user-initiated and clearly labelled.
- Do not fabricate processors, routing, audio capability, build status or cloud state. Unavailable features must be labelled unavailable.
- Protect audio-engine ownership, capture lifecycle, source preservation, project persistence, undo/redo and CAMX compatibility. A UI task must not alter DSP or recording behavior unless explicitly required and tested.
- Keep strict TypeScript and the existing React/Vite/Tailwind architecture. Prefer existing dependencies and established project patterns; do not introduce a second audio engine or unnecessary state-management framework.
- Keep responsive behavior coherent across phones, tablets, Windows laptops, desktops, ultrawide and 5K. Test safe areas, short landscape, independent scroll regions, keyboard operation and 44px touch targets.
- Respect reduced motion, reduced transparency and forced-colors settings. Do not use global CSS overrides that unintentionally resize unrelated controls or cause min-content overflow.
- Use semantic elements, accessible names, visible focus, keyboard navigation and meaningful disabled states. Do not rely on color or hover alone.

## Required validation

Run the same commands used by canonical CI, using Node 22 and the committed lockfile:

```bash
npm ci
npx tsc -p cam.typecheck.json
npx tsc -p cam.e2e.typecheck.json   # CI runs this before Playwright; type errors in e2e/ fail the run before any test executes
npx eslint src tests e2e playwright.config.ts --config eslint.config.mjs
node --test scripts/run-tests.mjs
npm audit --audit-level=low
npx playwright install --with-deps chromium
npm run test:e2e
npx vite build
node scripts/smoke-build.mjs
```

A developer's local result is useful but does not replace the source CI result for the exact promoted commit. Investigate failures; do not weaken or delete acceptance assertions merely to obtain a green run.

## Version, documentation and promotion

- Follow `docs/RELEASE_VERSIONING_STANDARD.md`. Runtime, dependency, asset or build-output changes require a new SemVer prerelease version and matching lockfile root version.
- Documentation-only changes may retain the current app version.
- Update `docs/CHANGELOG.md`, `docs/BUILD_LEDGER.md`, relevant acceptance/gap docs and `README.md` in the same coherent change.
- Keep verification claims tied to exact commit SHA, CI run, mirror SHA, Cloudflare Worker version/deployment and live bundle evidence.
- A release is not complete until source CI passes, the exact approved commit is mirrored, Cloudflare Workers Builds succeeds, and the live HTML/JavaScript/CSS bundle reports the expected version.
- Mark physical device, real audio hardware, full screen-reader and actual Windows scaling checks as NOT RUN until they are actually performed. Browser viewport emulation is not device certification.

## Security and data handling

- Never commit API tokens, credentials, private keys, real user recordings, or personal data.
- Use placeholders in examples. Do not expose secret values through logs, generated documentation or client-side environment variables.
- Treat uploaded files, audio and imported project archives as untrusted input; preserve validation, size bounds and integrity checks.


## Change attribution
Every changelog and build-ledger entry must state who made the change (human or AI, with model name when AI), why it was made and how it was done and verified. Entries written by an AI assistant say so explicitly; they must separate what was run (PASS/FAIL with numbers) from what was only read or reported (owner-reported, PENDING, NOT RUN).
