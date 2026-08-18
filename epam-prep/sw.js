// Cache-first service worker — makes the prep app fully offline-capable.
const CACHE = 'epam-prep-v1';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './guide.js',
  './manifest.json',
  './data/categories.js',
  './data/swift.js',
  './data/memory.js',
  './data/concurrency.js',
  './data/uikit.js',
  './data/architecture.js',
  './data/networking.js',
  './data/performance.js',
  './data/algorithms.js',
  './data/systemdesign.js',
  './data/process.js',
  './data/behavioral.js'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;
      return fetch(e.request).then(resp => {
        if (resp.ok && new URL(e.request.url).origin === location.origin) {
          const copy = resp.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return resp;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
