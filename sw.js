/*
  silencioenviar service worker.

  This is a small helper the browser keeps in the background. It saves every file
  the app needs into a cache, so the app still opens with no internet.

  It runs only when the page is served over http or https (a static web host,
  for example). Opening index.html straight from disk never uses it.
*/

const VERSION = 'v10';
const CACHE_NAME = 'silencioenviar-' + VERSION;

// Every file the app needs. Change VERSION above when a new index.html is uploaded;
// the old cache is then thrown away and these files are saved again.
const FILES = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-1024.png',
  './apple-touch-icon.png',
  './fonts/fredoka-latin.woff2',
  './fonts/space-grotesk-latin.woff2'
];

// install: save all the files once, then take over right away.
self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(FILES);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

// activate: delete caches from older versions, then start working for open pages.
self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (names) {
      const olds = names.filter(function (name) {
        return name.indexOf('silencioenviar-') === 0 && name !== CACHE_NAME;
      });
      return Promise.all(olds.map(function (name) { return caches.delete(name); }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

// fetch: answer from the cache first. If a file is not there, ask the network and
// keep a copy. With no network and an unknown page, show the saved index.html.
self.addEventListener('fetch', function (event) {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then(function (saved) {
      if (saved) return saved;
      return fetch(request).then(function (response) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(function (cache) {
          cache.put(request, copy);
        });
        return response;
      }).catch(function () {
        if (request.mode === 'navigate') return caches.match('./index.html');
        return Response.error();
      });
    })
  );
});
