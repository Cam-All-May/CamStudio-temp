import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { camOffline } from './build/offlinePlugin';

// package.json has "type": "module" so __dirname is undefined at config
// runtime. Derive the project root explicitly from import.meta.url instead.
const projectRoot = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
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
