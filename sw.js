/* WayToNoor service worker — v16 (headings + consent gate QC-2026-2816/2817) (network-first for code AND data so fixes and
   content updates reach returning visitors; only successful responses cached) */
var CACHE = 'waytonoor-v16';
var CORE = ['./', './index.html', './en/index.html', './about.html', './ask.html', './community.html', './play.html', './privacy.html', './terms.html', './assets/styles.css', './assets/short-pages.css', './assets/app.js', './manifest.webmanifest','./search.html','./videos.html','./data/search-index.json'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('message', function (e) { if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting(); });
function cacheIfOk(req, res) {
  /* never store error/opaque responses: a cached 404 would stick forever */
  if (res && res.ok) {
    var copy = res.clone();
    caches.open(CACHE).then(function (c) { c.put(req, copy); });
  }
  return res;
}
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (res) {
      return cacheIfOk(req, res);
    }).catch(function () {
      return caches.match(req,{ignoreSearch:true}).then(function (m) {
        if (m) return m;
        return caches.match(req.url.indexOf('/en/') !== -1 ? './en/index.html' : './index.html',{ignoreSearch:true});
      });
    }));
    return;
  }
  var isCodeOrData = /\.(css|js|json)(\?|$)/.test(req.url);
  if (isCodeOrData) {
    /* network-first: code and data (search index, games data) must never be
       frozen by an old cache; cache is the offline fallback only */
    e.respondWith(fetch(req).then(function (res) {
      return cacheIfOk(req, res);
    }).catch(function () { return caches.match(req,{ignoreSearch:true}); }));
    return;
  }
  e.respondWith(caches.match(req,{ignoreSearch:true}).then(function (m) {
    return m || fetch(req).then(function (res) {
      return cacheIfOk(req, res);
    });
  }));
});
