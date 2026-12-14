// Service Worker for SecureTools
//
// Strategy:
// - Page navigations / HTML: network first, cache fallback (offline only).
//   HTML must never be served stale, because each deploy changes the hashed
//   asset filenames it references; stale HTML => 404s on /assets/*.
// - /assets/* (content-hashed, immutable): cache first.
// - Everything else: network, with cache fallback when offline.
//
// Bump CACHE_VERSION whenever this file's caching behaviour changes.
const CACHE_VERSION = 'v3';
const CACHE_NAME = `securetools-${CACHE_VERSION}`;
const OFFLINE_URL = '/offline.html';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.add(OFFLINE_URL))
      .catch(() => undefined)
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      const stale = names.filter((name) => name !== CACHE_NAME);
      await Promise.all(stale.map((name) => caches.delete(name)));
      await self.clients.claim();

      // Upgrading from an older worker that served cached HTML: reload open
      // tabs once so they pick up the current build instead of a broken page.
      if (stale.length > 0) {
        const windows = await self.clients.matchAll({ type: 'window' });
        windows.forEach((client) => {
          if ('navigate' in client) client.navigate(client.url).catch(() => undefined);
        });
      }
    })()
  );
});

const isHashedAsset = (url) => url.origin === self.location.origin && url.pathname.startsWith('/assets/');

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // analytics, ads, fonts: let the browser handle

  // Pages: always try the network so HTML matches the deployed assets.
  if (request.mode === 'navigate' || request.destination === 'document') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => undefined);
          }
          return response;
        })
        .catch(async () => (await caches.match(request)) || (await caches.match(OFFLINE_URL)) || Response.error())
    );
    return;
  }

  // Immutable hashed build assets: cache first, only cache successful responses.
  if (isHashedAsset(url)) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            if (response.ok) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => undefined);
            }
            return response;
          })
      )
    );
    return;
  }

  // Other same-origin files (icons, manifest, robots, og images): network first.
  event.respondWith(
    fetch(request).catch(async () => (await caches.match(request)) || Response.error())
  );
});
