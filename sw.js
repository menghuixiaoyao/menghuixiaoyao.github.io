// v1870: cache-first only for content-hashed assets (?h=). index/API never cached.
var CACHE = 'mhxy-assets-v1';
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u;
  try { u = new URL(e.request.url); } catch (_) { return; }
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.searchParams.has('h')) return;
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(e.request).then(function (hit) {
      if (hit) return hit;
      return fetch(e.request).then(function (r) {
        if (r && r.ok) {
          var copy = r.clone();
          c.put(e.request, copy).then(function () {
            return c.keys();
          }).then(function (ks) {
            if (ks.length > 40) return Promise.all(ks.slice(0, ks.length - 40).map(function (k) { return c.delete(k); }));
          }).catch(function () {});
        }
        return r;
      });
    });
  }));
});
