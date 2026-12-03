/* CAM Studio offline worker.
 *
 * Do not edit dist/sw.js. build/offlinePlugin.ts copies this file into dist/ after every
 * production build and fills in the two tokens below: the list of built files and a version
 * derived from their contents.
 *
 * Behaviour
 *  - install:  every built file is downloaded into one versioned cache. Install fails as a
 *              whole if any file cannot be fetched, so a half-cached app is never used.
 *  - pages:    every page request is answered with the cached app shell, so all routes open
 *              offline and the single-page app renders the route.
 *  - assets:   built files are answered from the cache first.
 *  - update:   a new worker waits. It takes over only when the page asks it to (the Reload
 *              button), so an update can never interrupt a recording.
 *  - network:  other origins (for example Supabase) and non-GET requests are never touched.
 */
'use strict';

var VERSION = '__CAM_CACHE_VERSION__';
var CACHE_PREFIX = 'cam-studio-precache-';
var CACHE_NAME = CACHE_PREFIX + VERSION;
var SHELL = '/';
var URLS = __CAM_PRECACHE__;
var PRECACHED = {};
URLS.forEach(function (url) { PRECACHED[url] = true; });

// Hosts may answer "/" through a redirect. A redirected response cannot be used to answer a
// page navigation, so store a clean copy instead.
function cleanResponse(response) {
  if (!response.redirected) return Promise.resolve(response);
  return response.blob().then(function (body) {
    return new Response(body, {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers
    });
  });
}

function fromCache(key, request) {
  return caches.open(CACHE_NAME)
    .then(function (cache) { return cache.match(key); })
    .then(function (cached) { return cached || fetch(request); });
}

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return Promise.all(URLS.map(function (url) {
        return fetch(new Request(url, { cache: 'reload' })).then(function (response) {
          if (!response.ok) throw new Error('Could not cache ' + url + ' (' + response.status + ')');
          return cleanResponse(response).then(function (clean) { return cache.put(url, clean); });
        });
      }));
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys
          .filter(function (key) { return key.indexOf(CACHE_PREFIX) === 0 && key !== CACHE_NAME; })
          .map(function (key) { return caches.delete(key); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET') return;
  var url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (PRECACHED[url.pathname]) {
    event.respondWith(fromCache(url.pathname, request));
    return;
  }
  if (request.mode === 'navigate') {
    event.respondWith(fromCache(SHELL, request));
  }
});

self.addEventListener('message', function (event) {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});
