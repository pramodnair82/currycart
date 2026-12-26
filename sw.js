const CACHE_NAME = 'currycart-shell-v2';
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
      return cache.addAll(SHELL_FILES).catch(function() {});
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
  // Never cache Google Apps Script API calls — only same-origin PWA files
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req)
      .then(function(res) {
        const copy = res.clone();
        caches.open(CACHE_NAME).then(function(cache) {
          cache.put(req, copy);
        });
        return res;
      })
      .catch(function() {
        return caches.match(req);
      })
  );
});
