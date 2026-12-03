import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { Logger, Plugin } from 'vite';

/**
 * Offline support without extra packages.
 *
 * After `vite build` finishes, this plugin lists every file in the output folder, hashes it and
 * writes `dist/sw.js` from `build/sw.template.js`. The worker caches that list, so every route
 * works offline. Nothing here touches package.json, so package-lock.json stays valid.
 */

/** Files above this size are left out of the offline cache and reported. */
export const MAX_PRECACHE_BYTES = 8 * 1024 * 1024;

const TOKEN_VERSION = '__CAM_CACHE_VERSION__';
const TOKEN_LIST = '__CAM_PRECACHE__';
const SHELL_URL = '/';

export interface PrecacheEntry { url: string; hash: string }
export interface PrecachePlan {
  entries: PrecacheEntry[];
  skipped: { url: string; reason: string }[];
}

function listFiles(dir: string, root: string, out: string[] = []): string[] {
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, item.name);
    if (item.isDirectory()) listFiles(full, root, out);
    else if (item.isFile()) out.push(path.relative(root, full).split(path.sep).join('/'));
  }
  return out;
}

const toUrl = (rel: string): string => '/' + rel.split('/').map(encodeURIComponent).join('/');
const sha256 = (data: Buffer): string => crypto.createHash('sha256').update(data).digest('hex');

/** Which built files the worker stores. index.html is stored once, as "/" (see the worker). */
export function buildPrecachePlan(outDir: string): PrecachePlan {
  const indexPath = path.join(outDir, 'index.html');
  if (!fs.existsSync(indexPath)) throw new Error(`No index.html found in ${outDir}`);

  const entries: PrecacheEntry[] = [{ url: SHELL_URL, hash: sha256(fs.readFileSync(indexPath)) }];
  const skipped: PrecachePlan['skipped'] = [];

  for (const rel of listFiles(outDir, outDir).sort()) {
    const name = rel.split('/').pop() ?? rel;
    const ignored =
      rel === 'index.html' || rel === 'sw.js' || rel === '_headers' || rel === '_redirects' ||
      name === '.DS_Store' || rel.endsWith('.map');
    if (ignored) continue;

    const body = fs.readFileSync(path.join(outDir, rel));
    if (body.length > MAX_PRECACHE_BYTES) {
      skipped.push({ url: toUrl(rel), reason: `larger than ${MAX_PRECACHE_BYTES / 1024 / 1024} MB` });
      continue;
    }
    entries.push({ url: toUrl(rel), hash: sha256(body) });
  }
  return { entries, skipped };
}

/** Same files and same contents give the same version, so unchanged builds keep their cache. */
export function cacheVersion(entries: PrecacheEntry[]): string {
  const digest = crypto.createHash('sha256');
  for (const entry of entries) digest.update(`${entry.url}\0${entry.hash}\n`);
  return digest.digest('hex').slice(0, 12);
}

export function renderServiceWorker(template: string, urls: string[], version: string): string {
  if (!template.includes(TOKEN_VERSION) || !template.includes(TOKEN_LIST)) {
    throw new Error('sw.template.js is missing its version or file-list token');
  }
  return template.split(TOKEN_VERSION).join(version).split(TOKEN_LIST).join(JSON.stringify(urls));
}

export function camOffline(): Plugin {
  let root = process.cwd();
  let outDir = '';
  let enabled = true;
  let logger: Logger | undefined;

  return {
    name: 'cam-offline-worker',
    apply: 'build',
    enforce: 'post',
    configResolved(config) {
      root = config.root;
      outDir = path.resolve(config.root, config.build.outDir);
      enabled = !config.build.ssr;
      logger = config.logger;
    },
    closeBundle() {
      if (!enabled) return;
      try {
        const template = fs.readFileSync(path.resolve(root, 'build/sw.template.js'), 'utf8');
        const plan = buildPrecachePlan(outDir);
        const version = cacheVersion(plan.entries);
        const worker = renderServiceWorker(template, plan.entries.map(entry => entry.url), version);
        fs.writeFileSync(path.join(outDir, 'sw.js'), worker);
        logger?.info(`cam-offline: sw.js written (${plan.entries.length} files, version ${version})`);
        for (const item of plan.skipped) logger?.warn(`cam-offline: not cached offline: ${item.url} (${item.reason})`);
      } catch (error) {
        // Never fail the production build over the offline layer; CI checks dist/sw.js exists.
        logger?.warn(`cam-offline: offline worker NOT generated: ${error instanceof Error ? error.message : String(error)}`);
      }
    },
  };
}
