import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ mode }) => {
  const isCmsBuild = mode === 'cms';

  return {
    base: './',
    define: {
      __IS_CMS_BUILD__: JSON.stringify(isCmsBuild),
    },
    plugins: [
      react(),
      tailwindcss(),
      ...(!isCmsBuild
        ? [
            VitePWA({
              registerType: 'autoUpdate',
              injectRegister: null,
              workbox: {
                globPatterns: ['**/*.{js,css,html,svg,png,woff2,woff}'],
              },
              manifest: {
                name: 'K3, Budaya Kerja 5R & Peralatan TJKT: Misi Teknisi',
                short_name: 'Misi Teknisi TJKT',
                description:
                  'Gim edukasi K3, pencegahan kecelakaan, budaya kerja 5R, laporan tertulis, dan konfigurasi peralatan TJKT jenjang SMK.',
                theme_color: '#0f172a',
                background_color: '#f8fafc',
                display: 'standalone',
                start_url: './',
                scope: './',
                icons: [
                  {
                    src: './icons/icon-192.png',
                    sizes: '192x192',
                    type: 'image/png',
                  },
                  {
                    src: './icons/icon-512.png',
                    sizes: '512x512',
                    type: 'image/png',
                  },
                ],
              },
            }),
          ]
        : []),
    ],
    build: {
      outDir: isCmsBuild ? 'dist-cms' : 'dist',
      emptyOutDir: true,
      sourcemap: false,
      assetsInlineLimit: 4096,
    },
  };
});
