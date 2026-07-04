import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// Cette config transforme l'app en PWA installable sur mobile (Android/iOS)
// directement depuis le navigateur, sans passer par un App Store.
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'Mes Dépenses & Épicerie',
        short_name: 'Dépenses',
        description: 'Suivi de budget mensuel et comparateur de prix épicerie Québec',
        theme_color: '#0d6efd',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }
        ]
      }
    })
  ],
  server: { host: true, port: 5173 }
});
