import withPWA from 'next-pwa';

/** @type {import('next').NextConfig} */
const nextConfig = {};

export default withPWA({
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: false, // Enable SW in development to test push notifications
  importScripts: ['/sw-push-handler.js'],
  buildExcludes: [/app-build-manifest\.json$/],
  publicExcludes: ['!robots.txt', '!sitemap.xml'],
  runtimeCaching: [
    {
      // Archives d'au moins deux mois : elles ne changent plus, le cache suffit
      urlPattern: ({ url }) => {
        const match = url.hostname === 'api.chess.com' && url.pathname.match(/\/games\/(\d{4})\/(\d{2})$/);
        if (!match) return false;
        const now = new Date();
        const age = (now.getUTCFullYear() - Number(match[1])) * 12 + now.getUTCMonth() + 1 - Number(match[2]);
        return age >= 2;
      },
      handler: 'CacheFirst',
      options: {
        cacheName: 'chesscom-archives',
        expiration: {
          maxEntries: 240,
          maxAgeSeconds: 60 * 60 * 24 * 90, // 90 days
        },
        cacheableResponse: {
          statuses: [200],
        },
      },
    },
    {
      // Profil, stats et parties récentes : le réseau d'abord, le cache seulement hors ligne
      urlPattern: /^https:\/\/api\.chess\.com\/.*/i,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'chesscom-live',
        networkTimeoutSeconds: 10,
        expiration: {
          maxEntries: 100,
          maxAgeSeconds: 60 * 60 * 24 * 7, // 7 days
        },
        cacheableResponse: {
          statuses: [200],
        },
      },
    },
    {
      // Le réseau d'abord, le cache seulement hors ligne. Les statistiques gèrent leur propre stockage.
      urlPattern: ({ url }) => url.origin === 'https://lichess.org' && !url.searchParams.has('opening'),
      handler: 'NetworkFirst',
      options: {
        cacheName: 'lichess-live',
        networkTimeoutSeconds: 10,
        expiration: {
          maxEntries: 60,
          maxAgeSeconds: 60 * 60 * 24 * 7, // 7 days
        },
        cacheableResponse: {
          statuses: [200],
        },
      },
    },
    {
      urlPattern: /^https:\/\/fonts\.(?:gstatic|googleapis)\.com\/.*/i,
      handler: 'CacheFirst',
      options: {
        cacheName: 'google-fonts',
        expiration: {
          maxEntries: 10,
          maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year
        },
      },
    },
    {
      urlPattern: /\.(?:eot|otf|ttc|ttf|woff|woff2|font.css)$/i,
      handler: 'StaleWhileRevalidate',
      options: {
        cacheName: 'static-font-assets',
        expiration: {
          maxEntries: 10,
          maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year
        },
      },
    },
    {
      urlPattern: /\.(?:jpg|jpeg|gif|png|svg|ico|webp)$/i,
      handler: 'StaleWhileRevalidate',
      options: {
        cacheName: 'static-image-assets',
        expiration: {
          maxEntries: 100,
          maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
        },
      },
    },
    {
      urlPattern: /\/_next\/image\?url=.+$/i,
      handler: 'StaleWhileRevalidate',
      options: {
        cacheName: 'next-image',
        expiration: {
          maxEntries: 100,
          maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
        },
      },
    },
    {
      urlPattern: /\.(?:js)$/i,
      handler: 'StaleWhileRevalidate',
      options: {
        cacheName: 'static-js-assets',
        expiration: {
          maxEntries: 50,
          maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
        },
      },
    },
    {
      urlPattern: /\.(?:css|less)$/i,
      handler: 'StaleWhileRevalidate',
      options: {
        cacheName: 'static-style-assets',
        expiration: {
          maxEntries: 50,
          maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
        },
      },
    },
    {
      urlPattern: /\/_next\/data\/.+\/.+\.json$/i,
      handler: 'StaleWhileRevalidate',
      options: {
        cacheName: 'next-data',
        expiration: {
          maxEntries: 50,
          maxAgeSeconds: 60 * 60 * 24, // 24 hours
        },
      },
    },
    {
      urlPattern: /\/api\/goals/i,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'api-goals',
        networkTimeoutSeconds: 10,
        expiration: {
          maxEntries: 50,
          maxAgeSeconds: 60 * 5, // 5 minutes
        },
      },
    },
  ],
  fallbacks: {
    document: '/offline',
  },
})(nextConfig);