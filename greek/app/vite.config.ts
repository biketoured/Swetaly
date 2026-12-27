// Vite config for the Greek pilot app (greek/README.md), a copy of the Italian app's.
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
      workbox: { globPatterns: ['**/*.{js,css,html,svg,json,woff2}'] },
      manifest: {
        id: './hippolangus-greek',
        name: 'Hippolangus Grekiska',
        short_name: 'Hippo GR',
        description: 'Grekiska för svenskar',
        lang: 'sv',
        start_url: './',
        display: 'standalone',
        background_color: '#f2f7fa',
        theme_color: '#f2f7fa',
        icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
      },
    }),
  ],
  server: { host: '127.0.0.1', port: 5174 },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test-setup.ts'],
  },
});
