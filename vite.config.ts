import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { camOffline } from './build/offlinePlugin.ts';
import { releaseChannel, type BuildInfo } from './src/lib/release.ts';

// package.json has "type": "module" so __dirname is undefined at config
// runtime. Derive the project root explicitly from import.meta.url instead.
const projectRoot = path.dirname(fileURLToPath(import.meta.url));

// Immutable build identity (docs/RELEASE_VERSIONING_STANDARD.md): read from package.json and the
// CI environment at build time, never typed into the UI. GitHub Actions, Cloudflare Workers Builds
// and Pages are recognised; anything else is marked "local".
const pkg = JSON.parse(readFileSync(path.resolve(projectRoot, 'package.json'), 'utf8')) as { version: string };
const buildInfo: BuildInfo = {
  name: 'CAM Studio',
  version: pkg.version,
  channel: releaseChannel(pkg.version),
  commit: process.env.GITHUB_SHA || process.env.WORKERS_CI_COMMIT_SHA || process.env.CF_PAGES_COMMIT_SHA || 'local',
  run: process.env.GITHUB_RUN_NUMBER || process.env.WORKERS_CI_BUILD_UUID || process.env.CF_PAGES_BUILD_ID || 'local',
  builtAt: new Date().toISOString(),
};

export default defineConfig({
  define: { __CAM_BUILD__: JSON.stringify(buildInfo) },
  plugins: [react(), camOffline()],
  resolve: {
    alias: { '@': path.resolve(projectRoot, 'src') },
  },
  server: { host: '0.0.0.0', port: 5173 },
  build: {
    outDir: 'dist',
    sourcemap: false,
    // three.js + @react-three/* + leaflet + chart.js exceed the default 500 kB
    // warning threshold. Raise the limit rather than split those vendors for now.
    chunkSizeWarningLimit: 1500,
  },
});
