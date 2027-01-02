// Inventory — Service Worker V259: فتح لحظي من الكاش + تحديث في الخلفية + حماية من النسخ القديمة
/* إشعارات الدفع (OneSignal v16): استيراد عامل OneSignal جوه نفس الـ Service Worker بتاع التطبيق —
   هو اللي بيستقبل الـ push وبيعرض الإشعار (عنوان ونص وأيقونة) والضغط عليه بيفتح التطبيق.
   لو الاستيراد فشل (مفيش نت وقت تثبيت العامل مثلًا) التطبيق بيكمل عادي من غير دفع. */
try { importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js"); } catch (e) {}
/* V402: اسم الكاش مربوط بنسخة الكود — كاش واحد بس، ومفيش نسخ قديمة بتفضل جوه */
var CACHE = "inventory-v624";
var CORE = ["./", "./supabase-config.js", "./manifest.json", "./icon-192.png", "./jsbarcode-3.12.3-all.min.js", "./app-core-v459.js", "./app-chunk-sql-v409.js", "./app-modules-v427.js", "./app-chunk-gold-v366.js", "./app-chunk-pharma-v366.js", "./app-chunk-pos-v366.js", "./app-chunk-portal-v366.js", "./app-chunk-reports-v419.js", "./app-chunk-settings-v411.js", "./app-chunk-warehouses-v370.js", "./app-chunk-acct-v371.js", "./app-theme-v458.css", "./app-theme-v458.js", "./app-theme-v459.css", "./app-theme-v459.js", "./app-shell-v521.css", "./app-shell-v521.js", "./app-home-v522.css", "./app-home-v522.js", "./app-items-v523.css", "./app-itemcard-v524.css", "./app-dual-v525.css", "./app-dual-v525.js", "./app-count-idle-v526.css", "./app-count-idle-v526.js", "./app-ticker-v527.css", "./app-ticker-v527.js", "./app-reopen-v528.css", "./app-reopen-v528.js", "./app-itemdelete-v529.css", "./app-itemdelete-v529.js", "./app-pos-v531.css", "./app-pos-v531.js", "./app-count-v532.css", "./app-count-v532.js", "./app-reports-v533.css", "./app-ledger-v533.css", "./app-reports-v533.js", "./app-version-v533.js", "./app-occ-v534.css", "./app-occ-v534.js", "./pro-demo.js", "./app-pro-v540.css", "./app-motion-v541.css", "./app-motion-v541.js", "./app-cockpit-v558.css", "./app-cockpit-v558.js", "./app-queue-restore-v568.css", "./app-queue-restore-v568.js", "./app-owner-actions-v600.js", "./app-wsl-pause-v602.js", "./app-wsl-pause-v602.css", "./app-approve-pop-v611.js", "./app-approve-pop-v611.css", "./app-review-v616.js", "./app-review-v616.css", "./app-welcome-v562.css", "./app-welcome-v562.js", "./app-count-errors-v557.js", "./i18n-en.js", "./app-redesign-v570.css", "./app-adcharts-v572.css", "./app-adcharts-v572.js", "./fonts/cairo-arabic-800-normal.woff2", "./fonts/cairo-latin-800-normal.woff2"];
self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(CORE.map(function (u) { return c.add(u).catch(function () {}); }));
  }));
});
self.addEventListener("message", function (e) {
  if (!e.data || e.data.type !== "inventory-warm-xlsx") return;
  var port = e.ports && e.ports[0];
  var assets = [
    "./xlsx-0.20.3.full.min.js",
    "https://cdn.jsdelivr.net/npm/xlsx-js-style@1.2.0/dist/xlsx.bundle.js?v=140"
  ];
  var work = caches.open(CACHE).then(function (c) {
    var results = [];
    function warmNext(i) {
      if (i >= assets.length) return Promise.resolve(results);
      return c.match(assets[i]).then(function (hit) {
        if (hit) { results.push(true); return; }
        return c.add(assets[i]).then(function () { results.push(true); }).catch(function () { results.push(false); });
      }).catch(function () { results.push(false); }).then(function () { return warmNext(i + 1); });
    }
    return warmNext(0);
  }).then(function (results) {
    if (port) port.postMessage({ ok: results.length === assets.length && results.every(Boolean), cached: results });
  }).catch(function () {
    if (port) port.postMessage({ ok: false, cached: [] });
  });
  e.waitUntil(work);
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var url = new URL(e.request.url);
  if (e.request.headers.has("range") || /\.(mp4|webm)$/i.test(url.pathname)) return; // V264: الفيديو من الشبكة على طول، ومش بيملا ذاكرة الجهاز
  if (url.hostname.indexOf("supabase.co") >= 0) return; // بيانات Supabase دايمًا من الشبكة
  if (url.hostname.indexOf("onesignal.com") >= 0) return; // طلبات OneSignal دايمًا من الشبكة (SDK والدفع)
  if (url.pathname.indexOf("version.json") >= 0) return; // فحص النسخة دايمًا طازج من الشبكة، عمره ما يتكاش
  /* صفحة Inventory Pro مستقلة — ما بتعديش من الـSW عشان ما تترجعش index.html من الكاش */
  if (url.pathname === "/pro.html" || url.pathname === "/pro") return;
  /* تنقّل الصفحات (فتح التطبيق): سباق سريع بين الشبكة والكاش —
     لو الشبكة ردّت في ٩٠٠ms بنفتح بالنسخة المنشورة الجديدة على طول، ولو بطيئة
     بنفتح فورًا من آخر نسخة محفوظة (فتح لحظي بدل شاشة فاضية لحد ٣٫٥ ثانية زي قبل كده)
     والنسخة الجديدة بتتخزن في الكاش وفحص النسخة جوه التطبيق بيطبّقها لوحدها في
     أول لحظة آمنة — وحارس النسخ بيمنع أي رجوع لنسخة أقدم. من غير نت الكاش بيفتح عادي. */
  if (e.request.mode === "navigate") {
    e.respondWith(new Promise(function (resolve) {
      var done = false;
      function fromCache() {
        return caches.match("./").then(function (hit) { return hit || caches.match("./index.html"); }).then(function (hit) { return hit || caches.match(e.request); });
      }
      /* V225: لو مفيش نسخة محفوظة، عمر الصفحة ما تفضل فاضية — بنرجّع للشبكة مرة تانية
         وبنمرّر ردها زي ما هو (حتى لو 404) بدل ما نرد null اللي بيطلع شاشة بيضا */
      function fallback() {
        if (done) return; done = true;
        fromCache().then(function (hit) {
          if (hit) { resolve(hit); return; }
          fetch(e.request, { cache: "no-store" }).then(function (res) { resolve(res); }).catch(function () { resolve(Response.error()); });
        }).catch(function () {
          fetch(e.request, { cache: "no-store" }).then(function (res) { resolve(res); }).catch(function () { resolve(Response.error()); });
        });
      }
      var timer = setTimeout(fallback, 900);
      fetch(e.request, { cache: "no-store" }).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put("./", copy); }).catch(function () {});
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
