// Offline ishlash: avval tarmoqdan, bo'lmasa saqlangan nusxadan.
var NOM = "diqqat-v4";
var FAYLLAR = [
  "./", "index.html", "uslub.css", "belgi.svg", "manifest.json",
  "js/1-saqlash.js", "js/2-reja.js", "js/3-baholar.js", "js/4-blok.js", "js/5-asosiy.js", "js/6-budilnik.js", "js/7-zaxira.js", "winter-kit.js", "wk-i18n.js",
];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(NOM).then(function (c) { return c.addAll(FAYLLAR); }));
  self.skipWaiting();
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.filter(function (n) { return n !== NOM; }).map(function (n) { return caches.delete(n); }));
  }));
});

self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(function (javob) {
      var nusxa = javob.clone();
      caches.open(NOM).then(function (c) { c.put(e.request, nusxa); });
      return javob;
    }).catch(function () {
      return caches.match(e.request);
    })
  );
});
