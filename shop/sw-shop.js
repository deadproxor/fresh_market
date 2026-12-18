/**
 * FreshMarket Shop - Client PWA Service Worker
 * Strategy: Network-First with Cache Fallback for offline resilience
 */

const CACHE_NAME = 'freshmarket-shop-v1.5.108';
const STATIC_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/shop.css',
  './js/shop.js',
  '../privacy-geodata.html',
  '../css/components.css',
  '../js/shared/utils.js',
  '../js/shared/branding.js',
  '../js/shared/overlay-templates.js',
  '../js/shared/categories.js',
  '../js/shared/forms.js',
  '../js/shared/i18n.js',
  '../js/shared/qty-selector.js',
  '../js/shared/geo-gate.js',
  '../js/privacy-geodata.js',
  '../locales/ru.json',
  '../locales/ua.json',
  '../locales/en.json',
  '../locales/fr.json',
  '../locales/km.json',
  '../data/forms.json',
  '../data/products_dictionary.json',
  '../assets/brand/riper_logo_master.png',
  '../assets/brand/riper_logo_icon_letter.png',
  '../assets/onboarding/slide-1-market.png',
  '../assets/onboarding/slide-2-receipt.png',
  '../assets/onboarding/slide-3-delivery.png',
  '../assets/categories/all.png',
  '../assets/categories/vegetables.png',
  '../assets/categories/roots_tubers.png',
  '../assets/categories/fruits.png',
  '../assets/categories/herbs.png',
  '../assets/categories/spices_roots.png',
  '../assets/categories/seafood.png',
  '../assets/categories/meat.png',
  '../assets/categories/sauces.png',
  '../assets/categories/legumes_nuts.png',
  '../assets/categories/grains_noodles.png',
  '../assets/categories/dairy_eggs.png',
  '../assets/categories/mushrooms.png',
  '../assets/categories/homemade.png',
  '../assets/categories/street_exotic.png',
  '../assets/categories/other.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.all(
        STATIC_ASSETS.map((asset) =>
          cache.add(asset).catch((err) => {
            console.warn('[SW-Shop] Pre-cache item failed:', asset, err);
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
          if (key !== CACHE_NAME && key.startsWith('freshmarket-shop')) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  // Only handle GET requests within http/https
  if (event.request.method !== 'GET' || !event.request.url.startsWith('http')) return;

  const url = new URL(event.request.url);

  // Never intercept cross-origin requests (Supabase API, OSRM, Nominatim, CDN)
  if (url.origin !== self.location.origin) return;

  // STRICT ISOLATION: Never intercept admin or workbench requests!
  if (url.pathname.includes('/admin') || url.pathname.includes('components.html')) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        // Clone and cache successful responses for local assets (skip OAuth callback URLs)
        const hasAuthQuery = url.searchParams.has('code') || url.searchParams.has('error');
        if (networkResponse && networkResponse.status === 200 && !hasAuthQuery) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return networkResponse;
      })
      .catch(() => {
        // Offline fallback from cache (always resolve to a valid Response, never undefined)
        return caches.match(event.request).then((cachedResponse) => {
          if (cachedResponse) return cachedResponse;
          if (event.request.mode === 'navigate' && /\/shop(\/|\/index\.html)?$/i.test(url.pathname)) {
            return caches.match('./index.html').then((fallback) => fallback || Response.error());
          }
          return Response.error();
        });
      })
  );
});
