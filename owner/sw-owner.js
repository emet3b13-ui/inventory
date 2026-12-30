/* عامل خدمة لوحة المالك على دومين المحل — بقى عامل تقاعد.
   اللوحة انتقلت لتطبيق منفصل على owner-inventory.pages.dev، والعامل ده بقى
   بيمسح كاشات اللوحة القديمة، وبيعدّي كل الطلبات للشبكة عشان تحويلات /owner تشتغل. */
self.addEventListener("install", function(e){ self.skipWaiting(); });
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.map(function(k){ return k.indexOf("inventory-owner") === 0 ? caches.delete(k) : null; }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener("fetch", function(e){ return; });
