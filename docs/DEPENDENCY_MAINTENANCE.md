# Dependency maintenance audit

**Review baseline:** CAM Studio `0.1.0-beta.16`  
**Latest disposition:** CAM Studio `0.1.0-beta.18` candidate  
**Reviewed:** 13 December 2026  
**Scope:** direct dependencies, the dependency lockfile, tracked TypeScript/JavaScript application sources, and current Cloudflare Workers Build output.

## Security status

- The current locked install reports **zero npm audit vulnerabilities**.
- The GitHub CI gate runs `npm audit --audit-level=low`; it passed on the beta.16 documentation closeout commit.
- Deprecation warnings are maintenance signals. They are not npm vulnerability findings and must not be reported as security advisories.

## Findings and disposition

| Package | Locked version | Dependency path / use | Disposition |
|---|---:|---|---|
| `crypto-js` | 4.2.0 (removed from beta.18 manifest) | Direct dependency. No `crypto-js` or `CryptoJS` reference was found in the 150 tracked TypeScript/JavaScript source files reviewed, including the app, scripts, tests and configuration. | Removed from the beta.18 manifest. Lockfile refresh and full promotion checks are pending; the deprecation warning is not considered resolved until the Cloudflare build confirms the package is absent. |
| `node-domexception` | 1.0.0 | Transitive: `wrangler@4.173.1 → cloudflare@5.2.0 → formdata-node@4.4.1 → node-domexception@1.0.0`. | Do not add a direct dependency or override. Reassess when upgrading Wrangler and its `cloudflare` SDK dependency chain. |
| `three-mesh-bvh` | 0.7.8 | Transitive: `@react-three/drei@9.122.0 → three-mesh-bvh@^0.7.8`. The installed package warns that 0.8.0 is preferred for the current Three.js compatibility line, but the parent range does not admit 0.8.x. | Do not force an override against the declared parent range. Evaluate a compatible Drei/R3F/Three dependency set or a tested parent upgrade in an isolated branch. Include 3D scene and interaction regression tests before promotion. |
| `recharts` | 2.15.4 | Direct dependency and used by `src/components/ui/chart.tsx`. | Retain for now. Recharts 3 is a major migration; inventory chart props, tooltip/legend behavior, responsive sizing and visual output before upgrading. |
| `eslint` | 9.39.5 | Development dependency resolved from the `^9.9.0` manifest range. | Retain the current working ESLint 9 configuration for this release. Review the supported ESLint line and plugin/config compatibility before a major-version migration. |

## Required remediation sequence

1. DONE in beta.18 manifest: remove unused direct `crypto-js`; regenerate `package-lock.json` with npm and verify the final install/build before promotion.
2. Review the Wrangler → `cloudflare` → `formdata-node` chain before attempting to eliminate `node-domexception`.
3. Test the Drei / React Three Fiber / Three.js / `three-mesh-bvh` compatibility set together. Avoid an isolated override that violates the parent package range.
4. Plan Recharts 3 as a separate migration with chart-by-chart visual and interaction acceptance.
5. Plan ESLint support-line maintenance separately from application runtime changes.

## Release policy

- Keep the lockfile authoritative and use `npm ci` in CI and Cloudflare builds.
- Keep `npm audit --audit-level=low` as a required production-promotion gate.
- Any runtime dependency change requires a version bump, changelog entry, full source CI, exact production-mirror synchronization, Cloudflare Workers Build success, and live smoke verification.
- A documentation-only dependency review does not change the application version.
- Never claim physical-device, audio-hardware, screen-reader or manual visual acceptance based on CI alone.

## Evidence and limits

The review used the beta.16 package manifest and lockfile and scanned 150 tracked TypeScript/JavaScript application, script, test and configuration files for direct CryptoJS references. The chart wrapper's Recharts import was confirmed. The transitive dependency paths above were read from the lockfile. This is a focused dependency-maintenance review, not a full source-code security audit, license audit, or SBOM attestation.
