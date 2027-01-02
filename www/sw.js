const CACHE_NAME = 'cubix-dual-v30';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.json',
  './js/i18n.js',
  './js/shapes.js',
  './js/anticheat.js',
  './js/sprites.js',
  './js/levels.js',
  './js/engine.js',
  './js/firebase-provider.js',
  './js/leaderboard.js',
  './js/ads.js',
  './js/audio.js',
  './js/particles.js',
  './js/renderer.js',
  './js/app.js',
  './icons/icon-180.png',
  './icons/icon-512.png',
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys
          .filter(function (k) {
            return k !== CACHE_NAME;
          })
          .map(function (k) {
            return caches.delete(k);
          })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;
  // Never cache live local API or Firebase Firestore requests
  if (
    event.request.url.indexOf('/api/') !== -1 ||
    event.request.url.indexOf('firestore.googleapis.com') !== -1
  ) {
    return;
  }
  event.respondWith(
    caches.match(event.request).then(function (cached) {
      if (cached) return cached;
      return fetch(event.request).then(function (response) {
        if (!response || response.status !== 200 || response.type !== 'basic') {
          return response;
        }
        const clone = response.clone();
        caches.open(CACHE_NAME).then(function (cache) {
          cache.put(event.request, clone);
        });
        return response;
      });
    })
  );
});
