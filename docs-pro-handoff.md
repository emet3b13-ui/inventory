# Inventory Pro — حالة التنفيذ (تسليم لتاسك جديد)

> آخر تحديث: ٢٨ ديسمبر ٢٠٢٦، ١٢:٠٠ ص (EET). النسخة اللايف للتطبيق القديم: **V324** (لايف، `1e99ecc`).

## ⛔ واقف على موافقة (أهم بند)
صفحة Pro اتنشرت على `https://inventory-eg.pages.dev/pro.html` — بس **الـservice worker بتاع التطبيق بيعترض كل فتح صفحة** على الدومين وبيرجّع `index.html` من الكاش، فاللينك بيفتح التطبيق القديم مش Pro.
**الحل المطلوب (سطر واحد في `sw.js`، مستني موافقة صاحب المنتج):**
```js
if (url.pathname === "/pro.html" || url.pathname === "/pro") return; // صفحة Pro مستقلة
```
يتحط بعد استثناء `version.json` مباشرة. الأثر: المسارين دول بس بيعدّوا من غير SW، وأي صفحة تانية سلوكها ما بيتغيرش.
**التحقق بعد التعديل:** افتح `/pro.html` واتأكد إن `document.title === "Inventory Pro"` وإن `navigator.serviceWorker.controller` مبقاش بيعترضها، وبعدها ابعت اللينك.

## كوميتات محلية لسه مش مرفوعة
`650d507` (تمييز الرصيد السالب + مصدر الأرقام) — تترفع مع تعديل `sw.js` في نفس الدفعة.


## اللي اتعمل

### ١) خطة معتمدة
- `docs-pro-plan.md` في الريبو (نسخة من `notes/inventory-pro-plan.md`): جدول الـ١٢ شاشة، جدول الجداول، خطة المرحلة ١، الـmigration، الرجوع، خطة الثيم، وخطة ربط `items.product_id`.

### ٢) الـmigration (اتنفذت على قاعدة الإنتاج بموافقة)
| قبل | بعد |
|---|---|
| ١٣٠٨ صنف · مجموع `book_qty` = ١٥٧٣٥٣.٣٥٦ · md5 `f2eaf42d…6b5b` | نفس الأرقام بالحرف · md5 مطابق |

- ٤ جداول جديدة: `products` (١٢٥٠)، `categories`، `product_batches`، `pro_settings` (٢٣ صف).
- أعمدة جديدة: `items.product_id` (١٢٨٣ مربوط)، `items.category_id`، `activity_log.old_data/new_data`.
- RLS مفعّل على الجداول الأربعة بدون سياسات (الوصول من الدوال فقط).
- فهارس: `products(company_id, sku)` unique، `products(company_id, barcode)` unique جزئي، `items(company_id, warehouse_id, sku)`، `items(product_id)`.
- ٢٥ صنف بلا SKU سايبين `product_id = null` (قايمة «أصناف محتاجة كود»).

### ٣) دوال القراءة
`pro_ctx()` · `pro_products(p_warehouse, p_q, p_status)` · `pro_item(p_item_id)` · `pro_set_screen(p_key, p_on)`
كلها SECURITY DEFINER، مربوطة بـ`caller_member()` → شركة العضو، والتكلفة مقفولة لو الدور `storekeeper/counter` ومالوش `viewMoney`/`pos_cost`.

### ٤) الشاشات (صفحة مستقلة، صفر تعديل على `index.html`)
`pro.html` + `pro.js` + `pro.css`: لوحة التحكم، الأصناف، كارت الصنف، الجرد بالمسح (مسودة محلية)، تسوية الفروق.
الثيم: `data-pro-theme="brand"` افتراضي (برتقالي الهوية) و`"pro"` (الأخضر)، بيتحفظ في `localStorage` (ولسه مش مربوط بـ`pro_settings.theme`).

### ٥) الاختبار
`node pro.test.mjs` — ١٠ اختبارات منطق (DOM وهمي + بيانات بنفس شكل الدوال) كلها PASS، وحالة `can_cost=false` بتشيل عمود التكلفة.

## اللي فاضل
1. **تجربة بصرية على متصفح** — مستحيلة قبل النشر (النشر محتاج موافقة).
2. **دمج الشاشات في التطبيق**: تعديل سطر واحد في `panelHtml` (switch) + تاب في `NAV_SECS_S` + احترام `pro_screens`. **ده تعديل في دالة مشتركة — لازم موافقة بالاسم قبل التنفيذ.**
3. **تطبيق فرق الجرد على الرصيد**: لازم حركة في `stock_moves` بـ`client_ref` في transaction واحدة.
4. **الرسم الشهري وتنبيهات إعادة الطلب**: محتاجين حركات متراكمة.
5. **المرحلة ١ المتبقي**: مسح كاميرا مستمر (المكتبة `html5-qrcode`/`zxing`)، طباعة ملصق، تصدير Excel من الجدول.
6. **ربط الثيم بـ`pro_settings.theme`** بدل `localStorage` (يحتاج `pro_set_theme`).

## قواعد ما تتكسرش
- مفيش نشر، ولا SQL على قاعدة حقيقية، ولا حذف بيانات/أعمدة، ولا تغيير صلاحيات — من غير موافقة صريحة.
- القديم ما يتمسحش ولا يتغير من غير موافقة بالاسم.
- أي تغيير رصيد من حركة مخزنية فقط، ممنوع كتابة مباشرة على `items.book_qty`.
- التكلفة مقفولة عن أمين المخزن في الدالة والتصدير، مش بإخفاء عمود.
- الأرصدة قبل/بعد أي migration لازم تتطابق (استخدم نفس استعلام البصمة).

## استعلام البصمة (للتحقق السريع)
```sql
select count(*) , coalesce(sum(book_qty),0),
       md5(string_agg(company_id||':'||coalesce(warehouse_id::text,'-')||':'||c||':'||q, ',' order by company_id, coalesce(warehouse_id::text,'-')))
from (select company_id, warehouse_id, count(*)::bigint c, coalesce(sum(book_qty),0)::numeric q
      from public.items group by 1,2) per;
-- المرجع بعد الـmigration: 1308 · 157353.356 · f2eaf42da1ca9968f52e692eabdd6b5b
```
