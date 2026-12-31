/* Zelô: modo offline. Com internet, busca a versão nova; sem internet, usa a cópia salva. */
var CACHE = 'zelo-v1';
var FILES = ['./', './index.html', './css/style.css', './js/app.js',
    './manifest.json', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', function (event) {
    event.waitUntil(caches.open(CACHE).then(function (c) {
        return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); }));
    }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (event) {
    event.waitUntil(caches.keys().then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k.indexOf('zelo-') === 0 && k !== CACHE; })
            .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (event) {
    var req = event.request, url = new URL(req.url);
    var font = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
    if (req.method !== 'GET' || (url.origin !== self.location.origin && !font)) return;
    event.respondWith(fetch(req, font ? {} : { cache: 'no-cache' }).then(function (res) {
        if (res.ok || res.type === 'opaque') {
            var copy = res.clone();
            event.waitUntil(caches.open(CACHE).then(function (c) { return c.put(req, copy); }));
        }
        return res;
    }).catch(function () {
        return caches.match(req, { ignoreSearch: true }).then(function (hit) {
            return hit || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error());
        });
    }));
});
