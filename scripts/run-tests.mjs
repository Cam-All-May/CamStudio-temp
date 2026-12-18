import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

// Reuse Vite's TypeScript/alias loader without installing a separate test framework.
// Run with: node --test scripts/run-tests.mjs (Node 22).
const server = await createServer({
  configFile: false,
  root: fileURLToPath(new URL('../', import.meta.url)),
  resolve: {
    alias: { '@': fileURLToPath(new URL('../src', import.meta.url)) },
  },
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
  logLevel: 'error',
});

try {
  for (const file of ['/tests/domain.test.ts', '/tests/offline.test.ts', '/tests/livewave.test.ts', '/tests/native.test.ts', '/tests/release.test.ts', '/tests/snap.test.ts', '/tests/dock.test.ts', '/tests/timeline.test.ts', '/tests/midi.test.ts', '/tests/shell.test.ts']) {
    await server.ssrLoadModule(file);
  }
} catch (error) {
  console.error('Unable to load CAM Studio acceptance tests:', error);
  process.exitCode = 1;
} finally {
  await server.close();
}
