// Pure release-identity helpers shared by vite.config.ts (build time) and the app (run time).
// Keep this file free of browser, Node and build globals so both sides can import it.

export type ReleaseChannel = 'stable' | 'beta' | 'development';

export interface BuildInfo {
  name: string;
  version: string;
  channel: ReleaseChannel;
  /** Full Git commit SHA, or "local" for a build made outside CI. */
  commit: string;
  /** CI run or build number, or "local". */
  run: string;
  /** UTC ISO-8601 build timestamp. */
  builtAt: string;
}

/** 1.2.3 is stable, 1.2.3-beta.4 is beta, anything else with a suffix is development. */
export function releaseChannel(version: string): ReleaseChannel {
  const m = /^\d+\.\d+\.\d+(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/.exec(version);
  if (!m) return 'development';
  if (!m[1]) return 'stable';
  return /^(beta|rc)(\.|$)/.test(m[1]) ? 'beta' : 'development';
}

export function shortCommit(commit: string): string {
  return /^[0-9a-f]{7,40}$/i.test(commit) ? commit.slice(0, 7) : commit || 'local';
}

export function buildSummary(b: BuildInfo): string {
  return `${b.name} ${b.version} (${b.channel})`;
}

export function buildDetail(b: BuildInfo): string {
  return `commit ${shortCommit(b.commit)} · run ${b.run} · built ${b.builtAt}`;
}

export const LOCAL_BUILD: BuildInfo = {
  name: 'CAM Studio',
  version: '0.0.0-local',
  channel: 'development',
  commit: 'local',
  run: 'local',
  builtAt: '1970-01-01T00:00:00.000Z',
};
