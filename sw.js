/* IBASE PWA — chemin relatif volontaire pour GitHub Pages /ibase/. */
const SHELL_CACHE = 'ibase-shell-v1';
const RUNTIME_CACHE = 'ibase-runtime-v1';
const SHELL_FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/ibase-logo.png',
  './assets/pwa-icon-192.png',
  './assets/pwa-icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL_FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((key) => key.startsWith('ibase-') && key !== SHELL_CACHE && key !== RUNTIME_CACHE)
        .map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      }).catch(async () => {
        return (await caches.match(request)) || (await caches.match('./index.html')) || Response.error();
      })
    );
    return;
  }

  const path = url.pathname;
  if (!path.includes('/assets/')) return;
  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) {
      fetch(request).then(async (response) => {
        if (!response || !response.ok) return;
        const cache = await caches.open(RUNTIME_CACHE);
        await cache.put(request, response.clone());
        const keys = await cache.keys();
        if (keys.length > 80) await cache.delete(keys[0]);
      }).catch(() => {});
      return cached;
    }
    try {
      const response = await fetch(request);
      if (response && response.ok) {
        const cache = await caches.open(RUNTIME_CACHE);
        await cache.put(request, response.clone());
        const keys = await cache.keys();
        if (keys.length > 80) await cache.delete(keys[0]);
      }
      return response;
    } catch (_) {
      return Response.error();
    }
  })());
});
