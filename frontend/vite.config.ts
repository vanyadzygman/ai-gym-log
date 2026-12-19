import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

// The background of the dark theme from src/styles/_tokens.scss.
const background = '#262d31';

export default defineConfig({
  plugins: [
    react(),
    // Installable app: the manifest and a service worker that caches the app shell.
    // A new version is taken on the next start, an open workout is never reloaded.
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Gym Log',
        short_name: 'Gym Log',
        description: 'Дневник силовых тренировок',
        lang: 'ru',
        start_url: '/',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: background,
        background_color: background,
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Fonts are part of the shell, otherwise it opens offline in a fallback font.
        globPatterns: ['**/*.{js,css,html,woff2}'],
        // The API is never answered from the cache: the screen shows only what the server saved.
        navigateFallbackDenylist: [/^\/api\//],
      },
    }),
  ],
  server: {
    // One origin for pages and API, the same as in production.
    proxy: { '/api': process.env.API_PROXY_TARGET ?? 'http://127.0.0.1:3000' },
    // File events do not reach containers from a Windows host, so Docker turns polling on.
    // Once a second is enough for hot reload; the default 100 ms kept a CPU core busy.
    watch: {
      usePolling: process.env.WATCH_POLLING === 'true',
      interval: 1000,
      binaryInterval: 3000,
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: 'src/test/setup.ts',
    css: { modules: { classNameStrategy: 'non-scoped' } },
  },
});
