# Inventory Pro — handoff (نقل ملكية الشغل)

> آخر تحديث: ٢٨ ديسمبر ٢٠٢٦، ٧:٥٥ ص EET — قبل انتهاء صلاحية النشر الساعة ٠٨:٤٨.
> الملف ده ملاحظات للموظف اللي جاي. مش كود تطبيق ومش مربوط بأي صفحة.

## ١) فين الشغل واقف دلوقتي

| بند | القيمة |
|---|---|
| الريبو | `git@github.com:emet3b13-ui/inventory.git` (فرع `main`) |
| آخر كوميت | `a40db46` — "pro: purchases tabs wrap instead of scrolling sideways" |
| صفحة Pro | https://inventory-eg.pages.dev/pro (النسخة اللايف) |
| توكن الكاش الحالي | `pro.js?v=20261228z` و `pro.css?v=20261228z` (في `pro.html`) |
| الاختبارات | `node pro.test.mjs` → **42/42 PASS** |
| التطبيق القديم | `index.html` — **ما اتلمسش خالص**. `app.html` هو نسخة المصدر، بتتنسخ لـ`index.html` مع كل كوميت. |

الشاشات الجديدة كلها في صفحة منفصلة (`pro.html` + `pro.js` + `pro.css`) وبتقرا من دوال `pro_*` في Supabase.
مفتاح `pro_screens` في التطبيق القديم **لسه مقفول**، والربط النهائي (زرار يفتح Pro من التطبيق) مش اتعمل.

## ٢) صلاحية النشر — إزاي موظف جديد ينشر

**النشر بيحصل تلقائي:** أي push على `main` في GitHub بينزل على Cloudflare Pages لوحده (٤٠ ثانية تقريبًا). مفيش خطوة نشر تانية ومفيش توكن Cloudflare.

**الوصول للريبو** (مفتاح SSH اسمه `instinct-inventory-deploy`، من نوع ed25519، مضاف كـ deploy key على الريبو):
- المكان الأساسي: `~/.ssh/inv_deploy` ومعه `~/.ssh/config` اللي بيوجّه `github.com` عليه. لو الموظف الجديد بيشتغل في **نفس البيئة**، عنده الصلاحية على طول.
- نسخة احتياطية باقية على الفوليوم: `/workspace/.keys/inventory_deploy` (ومعاها `.pub`). الفوليوم ده `rclone` بيجبر الصلاحيات على `755`، و`ssh` بيرفض المفتاح بالصلاحيات دي. فلو احتجتها: `mkdir -p ~/.ssh && cp /workspace/.keys/inventory_deploy ~/.ssh/inv_deploy && chmod 600 ~/.ssh/inv_deploy` وبعدها استخدم `git@github.com:...`.
- **اللي مش مضمون:** لو الموظف الجديد اشتغل في بيئة تانية أو فوليوم تاني، مش هيشوف المفتاح ده، وساعتها **لازم grant جديد من صاحب المنتج** (deploy key جديد على الريبو). المفتاح مش حاجة أقدر أسلّمها عبر رسايل المهام، فده البند الوحيد اللي محتاج موافقته لو البيئة اتغيرت.

**قاعدة النشر الإلزامية:** أي تغيير في `pro.js` أو `pro.css` لازم معاه bump للتوكن في `pro.html` (`20261228u` → الحرف اللي بعده)، لأن الـservice worker بيخزّن الملفين. التحقق بعد النشر:

```bash
curl -s "https://inventory-eg.pages.dev/pro?r=$RANDOM" | grep -o 'pro.js?v=[0-9a-z]*'
```

وبعدين افتح الصفحة بـ query عشوائي، واتأكد في الصفحة نفسها إن `[...document.querySelectorAll("script")].map(s=>s.src)` فيه التوكن الجديد.

## ٣) خريطة الشاشات (pro.js)

| الشاشة | الدالة | سطر تقريبي | ملاحظات |
|---|---|---|---|
| لوحة التحكم | `viewDash()` | ٨١ | فيها رسم «الحركة الشهرية» لسه placeholder |
| الأصناف | `viewProducts()` | ١٢٧ | فلاتر + تابات حالة + بحث |
| كارت الصنف | `viewItem()` | ١٨٨ | بيستخدم `pro_item` (فيه `value` اتضاف بـ SQL) |
| الجرد | `viewScan()` | ٢٢٦ | مسح + مسودة على الجهاز |
| تسوية الفروق | `viewConflict()` | ٢٤٧ | مقارنة العدّ بالرصيد |
| **التقارير** | `viewReports()` | ٢٨٧ | جديد — ٤ أقسام + CSV |
| **المستخدمين والصلاحيات** | `viewUsers()` | ~٤٠٨ | ٣ تابات، قراءة بس |
| **المشتريات** | `viewPurchases()` | ~٣٣٩ | ٩ تابات: ٥ فروع + ٤ تقارير جوه التابة |
| **المبيعات** | `viewSales()` | ~٤٥٠ | ٧ تابات: ٤ فروع + ٣ تقارير جوه التابة |
| المزيد | `viewMore()` | ٥٠٤ | الشاشات اللي لسه «قريب» |

- التوجيه: `ProUI.go('dash'|'products'|'item'|'scan'|'conflict'|'reports'|'users'|'more')`.
- تحميل البيانات: `load()` (سطر ٥٥٣) بيستخدم `pro_products`؛ `loadUsers()` (سطر ٥٦٥) بيستخدم `pro_users`.
- عناصر التحكم المتاحة من الكونسول: `ProUI.go`, `ProUI.utab`, `ProUI.uall`, `ProUI.reload`, `ProUI.reloadUsers`, `ProUI.setQ`, `ProUI.setWh`, `ProUI.setStatus`, `ProUI.clearFilters`, `ProUI.openItem`, `ProUI.csv`, `ProUI.theme`.
- الـCSS: قسم «شاشة المستخدمين» عند سطر ١٧٥، وقسم «التقارير» عند سطر ١٩٥ في `pro.css`. مصفوفة الصلاحيات بتختفي على الموبايل (`.pro-mx-users`) وتظهر مكانها كروت (`.pro-roles-cards`) — أي جدول تاني يستخدم `.pro-mx` عادي ويفضل ظاهر.

## ٤) دوال قاعدة البيانات المستخدمة

| الدالة | النوع | ملاحظة |
|---|---|---|
| `pro_ctx` | قراءة | الشركة من `caller_member()` + `can_cost` |
| `pro_products` | قراءة | صفوف item × warehouse: `id, qty, sku, cost, name, value, status, barcode, reorder, warehouse, product_id, warehouse_id` — **مفيش سعر بيع** |
| `pro_item` | قراءة | كارت الصنف + الحركات؛ سطر `value` اتضاف بـ SQL في المحرر |
| `pro_users` | قراءة | **اتعملت ٢٨ ديسمبر**: `security definer`, `set search_path to 'public'`، بترجّع `can_manage`, `me`, `members[]`, `roles[]`, `custom_roles[]`, `audit[]` (آخر ١٥). لو اتمسحت، شاشة المستخدمين تبوظ |

مفيش أي جدول جديد اتعمل. مفيش أي كتابة من صفحة Pro على قاعدة البيانات.

## ٥) اللي متأكد منه واللي لأ

**متأكد (اتشاف على النسخة اللايف):**
- الشاشات الست بتترندر على ١٢٨٠ و٣٦٠ من غير overflow أفقي (`document.documentElement.scrollWidth === innerWidth`).
- مصفوفة الصلاحيات محسوبة زي التطبيق: `DEFAULT_PERMS` (نسخة حرفية من `app.html` موجودة في `pro.js`) + أي صف محفوظ على الشركة، وعلامة «معدّل» على الأدوار اللي ليها صف.
- `pro.test.mjs` ١٩/١٩ بعد كل كوميت.

**مش متأكد منه / متحقّقش:**
- تنزيل الـCSV نفسه: الزرار موجود والشاشة بتترندر، بس ماجربتش التنزيل على جهاز حقيقي.
- الشاشات على بيانات شركة كبيرة (Sigma، ١٢٤٧ صنف): كل التجارب كانت على شركة `QAT-273` (عضو واحد، ٦ أصناف، تكلفة صفر). الأداء على ١٢٤٧ صف متقاسش.
- الطباعة (`window.print`) مش متظبطة على Pro.

## ٦) المشتريات — الخطوات بالترتيب لما يوافق

**واقف على موافقته على جداول جديدة. ممنوع تتعمل من غير كلمته.** الجداول المقترحة (إضافة بس، مفيش تعديل على أي جدول قديم):

```sql
create table public.suppliers (
  id bigint generated always as identity primary key,
  company_id bigint not null,
  name text not null,
  phone text, whatsapp text, address text, notes text,
  active smallint not null default 1,
  created_at bigint not null
);

create table public.purchase_orders (
  id bigint generated always as identity primary key,
  company_id bigint not null,
  supplier_id bigint not null,
  warehouse_id bigint,
  status text not null default 'draft',   -- draft | approved | received | canceled
  order_no text,
  note text,
  total numeric,
  created_by bigint,
  created_at bigint not null,
  approved_at bigint, received_at bigint
);

create table public.purchase_order_lines (
  id bigint generated always as identity primary key,
  po_id bigint not null,
  product_id bigint,
  item_id bigint,
  qty numeric not null,
  unit_cost numeric,
  received_qty numeric not null default 0
);
```

بعد الموافقة، بالترتيب:
1. نفّذ الـDDL في محرر SQL (اتأكد الأول من أسماء الأعمدة NOT NULL و defaults زي `companies.created_at`، لأنها بتعمل مشاكل).
2. RLS مفعّل على التلاتة **بدون سياسات**، والوصول كله من دوال `security definer` (نفس نمط `cu_*`).
3. دوال قراءة: `pro_suppliers()`, `pro_purchases()`, `pro_purchase(id)` — كلها بترجع `can_manage` + الصفوف، والشركة من `caller_member()`.
4. الاستلام لازم يمشي على `stock_moves` بـ client ref (ممنوع كتابة `items.book_qty` مباشرة) — ده شرط صاحب المنتج: أي رقم داخل لازم يتسجل حركة.
5. الشاشة: `viewPurchases()` في `pro.js` على نفس نمط `viewUsers()` (شريط أرقام + تابات + جدول)، والسايدبار `["soon:purchase","المشتريات",1]` يتحول لـ`["purchases","المشتريات",0]`، وتضيف `ProUI.go('purchases')`.
6. الإنشاء والتعديل: يبدأ «قريب» لحد ما يبقى فيه دوال كتابة معتمدة.

## ٦-ب) المشتريات — اتبنت خلاص (قراءة بس، من غير أي جدول)

صاحب المنتج اختار مسار «من غير migration»: الشاشة بتقرا نفس الجداول اللي التطبيق بيقراها — `shop_parties`, `shop_documents`, `shop_document_lines`, `shop_payments` — عن طريق REST بنفس هيدرز توكن العضو (`sbGet()` في `pro.js`). مفيش دالة قاعدة بيانات جديدة ومفيش أي كتابة.

**قواعد الحساب (منسوخة من `app.html` بالحرف، ممنوع تتغير):**
- `docCash(d)`: لو الحالة `received` أو `historical` → ٠. للبيع: كاش بس لو `payment_type==="cash"`. غير كده: لو `paid_amount != null` → `min(max(paid_amount,0), total)`، وإلا كاش لو `payment_type==="cash"`.
- `docCredit(d)`: `total − docCash`، والـ`return` و`purchase_return` بيقلبوا الإشارة.
- `partyBal(p)`: `opening_balance + Σ docCredit(مستندات المورد) − Σ payments`.
- بوابة المال: `can_cost` من `pro_ctx` (نفس باقي شاشات Pro). لو مقفولة، كل الأرقام بتظهر «مخفية عن دورك» والاسم والعدد بس اللي بيبانوا.

**التابات:** فواتير الشراء · استلام بضاعة · مرتجع لمورد · الموردين · كشف حساب وأرصدة · تقرير حسب المورد · تقرير حسب الصنف · فواتير لم تُسدد · أسعار الشراء ٩٠ يوم.
قاعدة صاحب المنتج: تقارير كل موديول تكون **جوه تابته**؛ تابة «التقارير» للتقارير اللي بتجمع أكتر من موديول بس.

**اللي متأكد منه:** ٣١ اختبار في `pro.test.mjs` بيغطوا قواعد الآجل والرصيد والاستلام والتقارير الأربعة، والشاشة بتترندر ١٢٨٠ و٣٦٠ من غير overflow.
**اللي مش متأكد منه:** كل التجارب على شركة `QAT-273` اللي فيها صفر موردين وصفر فواتير شراء — فالحالات الفاضية حقيقية، بس الشاشة ما اتشافتش على بيانات شراء حقيقية.

## ٦-ج) المبيعات — اتبنت (قراءة بس، نفس بيانات المشتريات)

اتبنت في نفس الكوميت اللي بعد المشتريات، بنفس دوال الآجل ونفس قراءة REST — بتقرا من `ST.pur` اللي `loadPurch()` بتحمّله، فمفيش نداء شبكة زيادة. تفاصيل:
- `kind === "sale"` لفواتير البيع و`kind === "return"` لمرتجع المبيعات، والـ`parties` بفلتر `kind === "customer"`.
- نفس دوال الآجل (`docCash`/`docCredit`) — البيع كاش بياخد `total`، والآجل بيقلب في المرتجع.
- تابات: فواتير البيع · مرتجع مبيعات · العملاء · كشف حساب وأرصدة العملاء + تقاريرها جوه التابة (حسب العميل، حسب الصنف، فواتير لم تُسدد، هامش البيع لو الأسعار متاحة).
- الكاشير نفسه بيفضل في التطبيق القديم، والشاشة تقول كده زي شاشة المشتريات.
- أنضف طريقة: تعميم `viewPurchases()` على بارامتر (`side = 'purchase' | 'sale'`) بدل نسخ الكود.

## ٧) قيود لازم تفضل

- **ممنوع من غير موافقته:** رفع على قاعدة حقيقية بأي تعديل، أو SQL على قاعدة حقيقية، أو حذف بيانات أو أعمدة، أو تغيير صلاحيات.
- **الشاشات والموديولات الشغالة** (البيع، المخزن، الحسابات، الجرد، واجهة العملاء، الدخول والصلاحيات) ما تتمسحش وما تتغيرش. أي شاشة جديدة تتحط **جنب** القديمة، ومفتاحها مقفول افتراضيًا. لو احتجت تعديل في ملف أو دالة مشتركة، **قف وسمّيها الأول**.
- `index.html` ما بيتلمسش من غير موافقته. `pro_screens` يفضل مقفول.
- ممنوع أي مفتاح سري في كود الواجهة.
- أي اسم لاتيني جوه نص عربي يتلف في `<bdi dir="auto">`. خط Noto Sans Arabic مفيهوش glyphs لـ`=` و`(` — متستخدمهمش في نصوص مولّدة.

## ٨) اختبار سريع بعد أي تغيير

```bash
cd /workspace/inventory
node --check pro.js
node pro.test.mjs          # لازم 42/42
# bump التوكن في pro.html، كوميت، push
git push git@github.com:emet3b13-ui/inventory.git HEAD:main
sleep 40 && curl -s "https://inventory-eg.pages.dev/pro?r=$RANDOM" | grep -o 'pro.js?v=[0-9a-z]*'
```

الاختبارات بتشتغل في Node بمحاكي DOM بسيط وبتعمل mock لـ`pro_ctx`/`pro_products`/`pro_item`/`pro_users` — أي دالة RPC جديدة تحتاج mock في `pro.test.mjs` وإلا الشاشة تطلع فاضية في الاختبار.
