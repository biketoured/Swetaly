// Vite config for the Hippolangus v1 app (docs/app-build-plan.md).
// The PWA plugin precaches the app shell and content.json, so the app works offline after the first load.
// Updates are applied only when the learner accepts them between lessons (registerType: 'prompt').
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['icon.svg'],
      workbox: { globPatterns: ['**/*.{js,css,html,svg,json,woff2,jpg,png}'] },
      manifest: {
        name: 'Hippolangus',
        short_name: 'Hippolangus',
        description: 'Italienska för svenskar',
        lang: 'sv',
        start_url: './',
        display: 'standalone',
        background_color: '#f7efe0',
        theme_color: '#f7efe0',
        icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
      },
    }),
  ],
  server: { host: '127.0.0.1', port: 5173 },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test-setup.ts'],
  },
});
