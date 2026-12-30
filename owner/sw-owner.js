/* لوحة المالك — عامل خدمة مستقل تمامًا عن تطبيق المحل.
   نطاقه /owner/ بس، وكاشه باسمه، وعمره ما بيرجّع index.html بتاع التطبيق. */
var CACHE = "inventory-owner-v1";
var CORE = ["/owner/", "/owner/index.html", "/owner/manifest-owner.json", "/app-core-v451.js", "/icon-192.png", "/icon-512.png"];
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
  if (url.pathname.indexOf("/owner/") !== 0 && url.pathname !== "/owner") return;
  if (e.request.mode === "navigate"){
    e.respondWith(fetch(e.request).then(function(r){
      var copy = r.clone();
      caches.open(CACHE).then(function(c){ c.put("/owner/index.html", copy).catch(function(){}); });
      return r;
    }).catch(function(){ return caches.match("/owner/index.html").then(function(hit){ return hit || caches.match("/owner/"); }); }));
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
