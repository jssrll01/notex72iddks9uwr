export const pwaOptions = {
  registerType: 'autoUpdate',
  injectRegister: false,
  includeAssets: ['favicon.svg', 'icons/icon.svg', 'icons/apple-touch-icon.png', 'icons/favicon-32.png'],
  manifest: {
    name: 'Notex',
    short_name: 'Notex',
    description: 'Notex - fast, private notes that work offline.',
    lang: 'en',
    start_url: './',
    scope: './',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#F7F7F7',
    theme_color: '#4F46E5',
    icons: [
      { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      {
        name: 'New document',
        short_name: 'New',
        description: 'Start a new document',
        url: './?action=new',
        icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
      },
      {
        name: 'Recent',
        short_name: 'Recent',
        description: 'Open your recent documents',
        url: './?action=recent',
        icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
      },
    ],
  },
  workbox: {
    mode: 'development',
    sourcemap: false,
    globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest,woff,woff2,ttf,otf,json}'],
    navigateFallback: 'index.html',
    cleanupOutdatedCaches: true,
    clientsClaim: true,
    skipWaiting: true,
    maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
    runtimeCaching: [
      {
        urlPattern: ({ request }) => request.destination === 'font',
        handler: 'CacheFirst',
        options: {
          cacheName: 'notex-fonts',
          expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 },
          cacheableResponse: { statuses: [0, 200] },
        },
      },
      {
        urlPattern: ({ request }) => request.destination === 'image',
        handler: 'CacheFirst',
        options: {
          cacheName: 'notex-images',
          expiration: { maxEntries: 80, maxAgeSeconds: 60 * 60 * 24 * 90 },
          cacheableResponse: { statuses: [0, 200] },
        },
      },
      {
        urlPattern: ({ request }) =>
          request.destination !== 'document' && request.destination !== 'font' && request.destination !== 'image',
        handler: 'StaleWhileRevalidate',
        options: {
          cacheName: 'notex-assets',
          expiration: { maxEntries: 120, maxAgeSeconds: 60 * 60 * 24 * 30 },
          cacheableResponse: { statuses: [0, 200] },
        },
      },
    ],
  },
}
