import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  server: {
    // One origin for pages and API, the same as in production.
    proxy: { '/api': process.env.API_PROXY_TARGET ?? 'http://127.0.0.1:3000' },
    // File events do not reach containers from a Windows host, so Docker turns polling on.
    watch: { usePolling: process.env.WATCH_POLLING === 'true' },
  },
  test: {
    environment: 'jsdom',
    setupFiles: 'src/test/setup.ts',
    css: { modules: { classNameStrategy: 'non-scoped' } },
  },
});
