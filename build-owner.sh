#!/usr/bin/env bash
# بناء موقع لوحة المالك المنفصل (owner-inventory.pages.dev) من نفس المستودع — مصدر واحد.
set -euo pipefail
OUT="dist-owner"
rm -rf "$OUT"
mkdir -p "$OUT"
# أصول التطبيق المشتركة اللي اللوحة بتحتاجها
for f in supabase-config.js app-modules-v427.js shopadmin.js design-system.css jsbarcode-3.12.3-all.min.js icon-192.png icon-512.png icon-maskable-512.png; do
  [ -f "$f" ] && cp "$f" "$OUT/"
done
CORE_JS=$(grep -o 'app-core-v[0-9]*\.js' index.html | head -1)
[ -n "$CORE_JS" ] && cp "$CORE_JS" "$OUT/"
[ -d c ] && cp -r c "$OUT/"
[ -d smart ] && cp -r smart "$OUT/"
# صفحة الدخول = اللوحة، بس عامل الخدمة على جذر الموقع
cp owner/index.html "$OUT/index.html"
sed -i 's#/owner/sw-owner.js#/sw.js#g; s#{ scope: "/owner/" }#{ scope: "/" }#g; s#href="/owner/manifest-owner.json"#href="/manifest.json"#g' "$OUT/index.html"
cp owner/site-manifest.json "$OUT/manifest.json"
cp owner/sw-site.js "$OUT/sw.js"
echo "owner site built into $OUT"
