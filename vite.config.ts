import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      includeAssets: [
        'favicon.ico',
        'icons/*.png',
        'icons/*.svg',
        'cafe-bg.webp',
        'jukebox-shell.png',
        'cats/soju.png',
        'cats/tofu.png',
        'audio/default-tracks/*.mp3',
        'audio/ambience/*.mp3',
        'artwork/default-tracks/*.webp',
        'artwork/default-tracks/*.svg',
        'offline.html',
      ],
      manifest: {
        name: 'Catfé Jukebox',
        short_name: 'Catfé',
        description: 'A cozy local-first music player for cat café vibes',
        theme_color: '#2a1714',
        background_color: '#120c0b',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        orientation: 'portrait-primary',
        icons: [
          {
            src: '/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: '/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
    }),
  ],
  optimizeDeps: {
    include: ['buffer'],
  },
  build: {
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          dnd: ['@dnd-kit/core', '@dnd-kit/sortable', '@dnd-kit/utilities'],
          dexie: ['dexie', 'dexie-react-hooks'],
          meta: ['music-metadata-browser'],
        },
      },
    },
  },
});
