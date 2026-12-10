const CACHE_NAME = 'astroaula-intercursos-v4-7';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './portada.html',
  './manual.html',
  './privacidad.html',
  './manifest.json',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './css/styles.css',
  './css/intercursos.css',
  './css/portada.css',
  './css/docs.css',
  './css/galaxy.css',
  './js/storage.js',
  './js/intercursos.js',
  './js/export.js',
  './js/qr.js',
  './js/scratchpad.js',
  './js/app.js'
];

async function precache() {
  const cache = await caches.open(CACHE_NAME);
  await Promise.all(ASSETS_TO_CACHE.map(async (asset) => {
    const clean = new URL(asset, self.registration.scope);
    const bust = new URL(clean.href);
    bust.searchParams.set('astro-cache', CACHE_NAME);
    const response = await fetch(bust.href, { cache: 'reload' });
    if (!response.ok) throw new Error('No se pudo guardar ' + asset);
    await cache.put(clean.href, response);
  }));
}

self.addEventListener('install', (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.ok && networkResponse.type === 'basic') {
            const copy = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return networkResponse;
        })
        .catch(() => caches.match(event.request).then((hit) => hit || caches.match('./portada.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        fetch(event.request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              caches.open(CACHE_NAME).then((cache) => {
                cache.put(event.request, networkResponse.clone());
              });
            }
          })
          .catch(() => {});
        return cachedResponse;
      }

      return fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return networkResponse;
        })
        .catch(() => caches.match('./index.html'));
    })
  );
});
