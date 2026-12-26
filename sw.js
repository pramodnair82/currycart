const CACHE_NAME = 'currycart-shell-v3.1';
const SHELL_FILES = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', function(event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return cache.addAll(
        SHELL_FILES.map(function(u) { return new Request(u, { cache: 'reload' }); })
      ).catch(function() {});
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function(event) {
  event.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(
        keys.filter(function(k) { return k !== CACHE_NAME; })
            .map(function(k) { return caches.delete(k); })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', function(event) {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Never intercept or cache Google Apps Script API calls
  if (url.origin !== self.location.origin) return;

  // Always fetch fresh from network (bypassing HTTP/CDN cache) on every load/refresh;
  // fall back to offline cache ONLY when network fails.
  const freshReq = new Request(req.url, {
    method: 'GET',
    cache: 'no-store',
    credentials: 'same-origin'
  });

  event.respondWith(
    fetch(freshReq)
      .then(function(res) {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(function(cache) {
            cache.put(req, copy);
          });
        }
        return res;
      })
      .catch(function() {
        return caches.match(req, { ignoreSearch: true });
      })
  );
});
