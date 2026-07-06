import { defineConfig } from 'vite';

// Phaser bundles cleanly; keep it as a single big chunk to avoid noisy warnings.
export default defineConfig({
  server: { host: true, port: 5173 },
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 2000,
  },
});
