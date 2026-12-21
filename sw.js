// Inventory — Service Worker: كاش لملفات التطبيق عشان التثبيت كـ PWA والفتح السريع
/* إشعارات الدفع (OneSignal v16): استيراد عامل OneSignal جوه نفس الـ Service Worker بتاع التطبيق —
   هو اللي بيستقبل الـ push وبيعرض الإشعار (عنوان ونص وأيقونة) والضغط عليه بيفتح التطبيق.
   لو الاستيراد فشل (مفيش نت وقت تثبيت العامل مثلًا) التطبيق بيكمل عادي من غير دفع. */
try { importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js"); } catch (e) {}
var CACHE = "inventory-v25";
var CORE = ["./", "./index.html", "./supabase-config.js", "./manifest.json", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png"];
self.addEventListener("install", function (e) {
  /* V104-modules: activate promptly and precache file-by-file so one missing
     optional file cannot sink the whole worker. Fetch behaviour below is the
     live V103 behaviour unchanged (network-first navigation, OneSignal and
     Supabase always network). */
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
  /* تنقّل الصفحات (فتح التطبيق نفسه): الشبكة أولًا دايمًا — النسخة المنشورة الجديدة لازم تشتغل من
     أول فتحة بعد النشر، مش الفتحة اللي بعدها (الكاش أولًا كان بيخلّي إصلاحات منشورة متوصّلش لجهاز
     المستخدم من أول مرة). من غير نت بنرجع لآخر نسخة محفوظة فالفتح الأوفلاين شغال زي ما هو. */
  if (e.request.mode === "navigate") {
    /* الشبكة أولًا مع مهلة قصيرة: بنجيب النسخة المنشورة الجديدة (بـ no-store عشان كاش المتصفح ما
       يرجّعش نسخة قديمة)، ولو الشبكة بطيئة أو مقطوعة بنرجع لآخر نسخة محفوظة على طول بدل ما المستخدم
       يقعد قدام شاشة فاضية. مفيش أي إعادة تحميل قسرية هنا: الجرد الشغّال مش بيتقطع. */
    e.respondWith(new Promise(function (resolve) {
      var done = false;
      function fallback(){
        if (done) return; done = true;
        caches.match("./index.html").then(function (hit) { resolve(hit || caches.match(e.request)); }).catch(function () { resolve(caches.match(e.request)); });
      }
      var timer = setTimeout(fallback, 3500);
      fetch(e.request, { cache: "no-store" }).then(function (res) {
        if (done) return;
        if (res && res.ok) {
          done = true; clearTimeout(timer);
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put("./index.html", copy); }).catch(function () {});
          resolve(res);
        } else { clearTimeout(timer); fallback(); }
      }).catch(function () { clearTimeout(timer); fallback(); });
    }));
    return;
  }
  e.respondWith(caches.match(e.request).then(function (hit) {
    var net = fetch(e.request).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      return res;
    }).catch(function () { return hit; });
    return hit || net;
  }));
});
