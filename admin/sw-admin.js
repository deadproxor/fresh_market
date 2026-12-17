/**
 * FreshMarket Admin - Buyer Workspace PWA Service Worker
 * Strategy: Network-First with Cache Fallback for offline market resilience
 */

const CACHE_NAME = 'freshmarket-admin-v1.5.107';
// Scope of /admin/sw-admin.js is /admin/, so pre-cache admin-scoped assets only
const STATIC_ASSETS = [
  './index.html',
  './manifest.json',
  './css/admin.css',
  './js/admin-auth.js',
  './js/admin-catalog.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.all(
        STATIC_ASSETS.map((asset) =>
          cache.add(asset).catch((err) => {
            console.warn('[SW-Admin] Pre-cache item failed:', asset, err);
          })
        )
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME && key.startsWith('freshmarket-admin')) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith('http')) return;

  const url = new URL(event.request.url);
  // Never intercept cross-origin requests; only handle admin scope requests
  if (url.origin !== self.location.origin || !url.pathname.includes('/admin')) return;

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return networkResponse;
      })
      .catch(() => {
        return caches.match(event.request).then((cachedResponse) => {
          if (cachedResponse) return cachedResponse;
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html').then((fallback) => fallback || Response.error());
          }
          return Response.error();
        });
      })
  );
});
