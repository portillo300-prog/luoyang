/* 风知道: keeps the app working offline once it has been opened. Bump VERSION when files change. */
var VERSION = 'a03-v8';
var FILES = ['./', './index.html', './styles.css', './app.js', './hw.js', './creatures.js', './audio.js', './battle.js', './art.js', './data.js', './pytab.js', './strokes.js',
  './vendor/hanzi-writer.min.js', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
  './art/s1.png', './art/s2.png', './art/s3.png', './art/s4.png', './art/s5.png', './mon/bao-back.png', './mon/bao.png', './mon/chuan-back.png', './mon/chuan.png', './mon/doujiang-back.png', './mon/doujiang.png', './mon/hulu-back.png', './mon/hulu.png', './mon/huoguo-back.png', './mon/huoguo.png', './mon/xlb-back.png', './mon/xlb.png', './mon/youtiao-back.png', './mon/youtiao.png', './mon/yue-back.png', './mon/yue.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(function (r) {
    var copy = r.clone(); caches.open(VERSION).then(function (c) { c.put(e.request, copy); }); return r;
  }).catch(function () { return caches.match(e.request).then(function (m) { return m || caches.match('./index.html'); }); }));
});
