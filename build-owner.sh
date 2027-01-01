#!/usr/bin/env bash
# بناء موقع لوحة المالك المنفصل (owner-inventory.pages.dev) من نفس المستودع.
# اللوحة مالهاش أي ملفات ثابتة جوه المستودع: البناء ده هو اللي بيولّد صفحتها وmanifestها وعامل خدمتها.
set -euo pipefail
OUT="dist-owner"
rm -rf "$OUT"
mkdir -p "$OUT"

for f in supabase-config.js app-modules-v427.js app-owner-actions-v600.js shopadmin.js design-system.css jsbarcode-3.12.3-all.min.js icon-192.png icon-512.png icon-maskable-512.png; do
  [ -f "$f" ] && cp "$f" "$OUT/"
done
CORE_JS=$(grep -o 'app-core-v[0-9]*\.js' index.html | head -1)
[ -n "$CORE_JS" ] && cp "$CORE_JS" "$OUT/"
[ -d c ] && cp -r c "$OUT/"
[ -d smart ] && cp -r smart "$OUT/"

python3 - "$OUT" "$CORE_JS" <<'PY'
import io, json, re, sys
out, core = sys.argv[1], sys.argv[2]
html = io.open('index.html', encoding='utf-8').read()

# صفحة اللوحة = صفحة التطبيق نفسها بمدخل اللوحة مفعّل
html = html.replace('<link rel="manifest" href="manifest.json" />', '<link rel="manifest" href="/manifest.json" />')
html = re.sub(r'<meta name="apple-mobile-web-app-title" content="[^"]*" />', '<meta name="apple-mobile-web-app-title" content="لوحة المالك" />', html, count=1)
html = re.sub(r'<title>[^<]*</title>', '<title>لوحة المالك — Inventory</title>', html, count=1)
html = re.sub(r'<link rel="canonical" href="[^"]*" />', '<link rel="canonical" href="https://owner-inventory.pages.dev/" />', html, count=1)
# V574 — الحقن لازم يشتغل حتى لو وسم الكور فيه ?v=… (كسرها إضافة كاش-بستينج في V568)
_pat = re.compile(r'<script defer src="%s(?:\?[^"]*)?"></script>' % re.escape(core))
html, _n = _pat.subn(lambda m: '<script>window.__OWNER_APP__=true;</script>\n' + m.group(0), html, count=1)
if _n != 1:
    raise SystemExit('owner build: core script tag not found for ' + core + ' — الحقن ماحصلش')

hook = """<script>
/* تطبيق لوحة المالك: افتح بوابة صاحب التطبيق دائمًا، وسجّل عامل الخدمة على نطاق الموقع كله */
document.addEventListener("DOMContentLoaded", function(){
var tries = 0;
var t = setInterval(function(){
tries++;
try {
if (typeof renderOwnerGate === "function" && (typeof screenName === "undefined" || screenName === "gate")) renderOwnerGate();
if (typeof screenName !== "undefined" && screenName !== "gate") clearInterval(t);
} catch(e){}
if (tries > 25) clearInterval(t);
}, 200);
if ("serviceWorker" in navigator) {
navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(function(){});
}
});
</script>
</body>"""
html = html.replace('</body>', hook, 1)
io.open(out + '/index.html', 'w', encoding='utf-8').write(html)

manifest = {
  "name": "لوحة المالك — Inventory",
  "short_name": "لوحة المالك",
  "description": "لوحة صاحب تطبيق Inventory: الشركات وباقاتها وتفعيلها، إعلانات غلاف الدخول، صندوق الدعم، ونافذة العدّ الاستثنائية.",
  "lang": "ar", "dir": "rtl",
  "id": "/", "start_url": "/", "scope": "/",
  "display": "standalone", "orientation": "portrait",
  "background_color": "#faf5ee", "theme_color": "#c2410c",
  "icons": [
    {"src": "/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},
    {"src": "/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"},
    {"src": "/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}
  ]
}
io.open(out + '/manifest.json', 'w', encoding='utf-8').write(json.dumps(manifest, ensure_ascii=False, indent=2))

sw = """/* لوحة المالك — عامل الخدمة على دومينها. نطاقه الموقع كله، وكاشه باسمه. */
var CACHE = "owner-inventory-%s";
var CORE = ["/", "/index.html", "/manifest.json", "/%s", "/icon-192.png", "/icon-512.png"];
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
""" % (core.split('-v')[-1].replace('.js',''), core)
io.open(out + '/sw.js', 'w', encoding='utf-8').write(sw)
print("owner site files written")
PY

echo "owner site built into $OUT"
