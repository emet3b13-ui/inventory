// Inventory — Service Worker V147: فتح لحظي من الكاش + تحديث في الخلفية + حماية من النسخ القديمة
/* إشعارات الدفع (OneSignal v16): استيراد عامل OneSignal جوه نفس الـ Service Worker بتاع التطبيق —
   هو اللي بيستقبل الـ push وبيعرض الإشعار (عنوان ونص وأيقونة) والضغط عليه بيفتح التطبيق.
   لو الاستيراد فشل (مفيش نت وقت تثبيت العامل مثلًا) التطبيق بيكمل عادي من غير دفع. */
try { importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js"); } catch (e) {}
var CACHE = "inventory-v37";
var CORE = ["./", "./index.html", "./supabase-config.js", "./manifest.json", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png"];
self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(CORE.map(function (u) { return c.add(u).catch(function () {}); }));
  }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var url = new URL(e.request.url);
  if (url.hostname.indexOf("supabase.co") >= 0) return; // بيانات Supabase دايمًا من الشبكة
  if (url.hostname.indexOf("onesignal.com") >= 0) return; // طلبات OneSignal دايمًا من الشبكة (SDK والدفع)
  if (url.pathname.indexOf("version.json") >= 0) return; // فحص النسخة دايمًا طازج من الشبكة، عمره ما يتكاش
  /* تنقّل الصفحات (فتح التطبيق): سباق سريع بين الشبكة والكاش —
     لو الشبكة ردّت في ٩٠٠ms بنفتح بالنسخة المنشورة الجديدة على طول، ولو بطيئة
     بنفتح فورًا من آخر نسخة محفوظة (فتح لحظي بدل شاشة فاضية لحد ٣٫٥ ثانية زي قبل كده)
     والنسخة الجديدة بتتخزن في الكاش وفحص النسخة جوه التطبيق بيطبّقها لوحدها في
     أول لحظة آمنة — وحارس النسخ بيمنع أي رجوع لنسخة أقدم. من غير نت الكاش بيفتح عادي. */
  if (e.request.mode === "navigate") {
    e.respondWith(new Promise(function (resolve) {
      var done = false;
      function fallback() {
        if (done) return; done = true;
        caches.match("./index.html").then(function (hit) { resolve(hit || caches.match(e.request)); }).catch(function () { resolve(caches.match(e.request)); });
      }
      var timer = setTimeout(fallback, 900);
      fetch(e.request, { cache: "no-store" }).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put("./index.html", copy); }).catch(function () {});
          if (!done) { done = true; clearTimeout(timer); resolve(res); }
        } else { clearTimeout(timer); fallback(); }
      }).catch(function () { clearTimeout(timer); fallback(); });
    }));
    return;
  }
  /* باقي الملفات (صور، أيقونات، مكتبات CDN): الكاش أولًا للسرعة اللحظية،
     والتحديث من الشبكة في الخلفية للفتحة اللي بعدها. الردود الناجحة بس بتتكاش. */
  e.respondWith(caches.match(e.request).then(function (hit) {
    var net = fetch(e.request).then(function (res) {
      if (res && (res.ok || res.type === "opaque")) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); }).catch(function () {});
      }
      return res;
    }).catch(function () { return hit; });
    return hit || net;
  }));
});
