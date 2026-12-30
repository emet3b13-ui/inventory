/* لوحة المالك — عامل الخدمة على دومينها الخاص.
   نطاقه الموقع كله لأنه الموقع كله هو اللوحة، وكاشه باسمه، وعمره ما بيرجّع صفحة تطبيق المحل. */
var CACHE = "owner-inventory-v1";
var CORE = ["/", "/index.html", "/manifest.json", "/app-core-v452.js", "/icon-192.png", "/icon-512.png"];
self.addEventListener("install", function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function(c){ return Promise.all(CORE.map(function(u){ return c.add(u).catch(function(){}); })); }));
});
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.map(function(k){ return k === CACHE ? null : caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener("fetch", function(e){
  if (e.request.method !== "GET") return;
  var url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (e.request.mode === "navigate"){
    e.respondWith(fetch(e.request).then(function(r){
      var copy = r.clone();
      caches.open(CACHE).then(function(c){ c.put("/index.html", copy).catch(function(){}); });
      return r;
    }).catch(function(){ return caches.match("/index.html").then(function(hit){ return hit || caches.match("/"); }); }));
    return;
  }
  e.respondWith(caches.match(e.request).then(function(hit){
    if (hit) return hit;
    return fetch(e.request).then(function(r){
      var copy = r.clone();
      caches.open(CACHE).then(function(c){ c.put(e.request, copy).catch(function(){}); });
      return r;
    });
  }));
});
