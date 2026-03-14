const CACHE_NAME = 'jee-study-companion-v2';
const APP_SHELL = ['/', '/index.html', '/manifest.webmanifest'];
const isLocalhost = ['localhost', '127.0.0.1'].includes(self.location.hostname);

const clearCaches = () =>
  caches.keys().then((keys) => Promise.all(keys.map((key) => caches.delete(key))));

if (isLocalhost) {
  self.addEventListener('install', () => {
    self.skipWaiting();
  });

  self.addEventListener('activate', (event) => {
    event.waitUntil(
      (async () => {
        await clearCaches();
        await self.registration.unregister();
        const clients = await self.clients.matchAll({ type: 'window' });
        clients.forEach((client) => client.navigate(client.url));
      })(),
    );
  });
} else {
  self.addEventListener('install', (event) => {
    event.waitUntil(
      caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)),
    );
    self.skipWaiting();
  });

  self.addEventListener('activate', (event) => {
    event.waitUntil(
      caches.keys().then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      ),
    );
    self.clients.claim();
  });

  self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') {
      return;
    }

    const { request } = event;
    const requestUrl = new URL(request.url);

    if (request.mode === 'navigate') {
      event.respondWith(
        fetch(request)
          .then((response) => {
            const responseClone = response.clone();
            caches
              .open(CACHE_NAME)
              .then((cache) => cache.put(request, responseClone));
            return response;
          })
          .catch(() => caches.match(request).then((cached) => cached || caches.match('/'))),
      );
      return;
    }

    if (requestUrl.origin !== self.location.origin) {
      return;
    }

    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) {
          return cached;
        }

        return fetch(request).then((response) => {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, responseClone));
          return response;
        });
      }),
    );
  });
}
