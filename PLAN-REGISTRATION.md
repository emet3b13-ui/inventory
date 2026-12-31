# خطة فرع تسجيل الشركات — `feat/registration-flow-v1`

**حالة:** مسودة للموافقة. مفيش أي تنفيذ ولا تغيير على قاعدة البيانات قبل الموافقة.

## المسار المطلوب (زي ما اتحدد)
1. زائر جديد → «سجّل شركتك» من شاشة الدخول.
2. يختار: **عنده كود شركة** (عضو جديد) أو **يعمل شركة جديدة** (صاحب محل).
3. عضو جديد: يدخل كود الشركة → يختار اسمه أو يكتبه → يبعت **طلب انضمام**.
4. صاحب المحل/المدير: يشوف الطلبات في شاشة الأعضاء → يوافق أو يرفض.
5. بعد الموافقة: العضو يحدد رقمه السري (PIN) ويدخل.

## شكل قاعدة البيانات (مقترح)
جدول جديد واحد + ٣ دوال:

```sql
create table if not exists join_requests (
  id            bigserial primary key,
  company_id    bigint not null references companies(id) on delete cascade,
  name          text   not null,
  phone         text,
  note          text,
  status        text   not null default 'pending',  -- pending | approved | rejected
  created_at    timestamptz not null default now(),
  decided_by    bigint,
  decided_at    timestamptz
);
create index if not exists join_requests_company_status on join_requests(company_id, status);
```

- `request_join(p_code text, p_name text, p_phone text)` — anon: بيدوّر على الشركة بالكود، بيعمل صف `pending`. مفيش قراءة لأي بيانات شركة.
- `approve_join(p_id bigint)` — محتاج توكن مدير/صاحب المحل، بيحوّل الصف لـ`approved` وبيرجّع اسم العضو.
- `reject_join(p_id bigint)` — نفس الحماية، بيحوّل لـ`rejected`.
- RLS على الجدول: `select` لأعضاء الشركة بس (بنفس نمط `req_company_id()` مع `coalesce(...,-1)` اللي اتصلح في V530)، و`insert` ممنوع مباشرة (الدالة بس).

**مفيش تعديل على جداول موجودة** — الجدول جديد بالكامل.

## ملفات الرجوع والتحقق
- `supabase/migration-join-requests-v1.sql`
- `supabase/rollback-join-requests-v1.sql` (drop functions + drop table)
- `supabase/verify-join-requests-v1.sql` (عدد الصفوف، وجود الدوال، اختبار حماية anon)

## الشاشات
- تعديل شاشة الدخول: زرارين واضحين («عندي كود شركة» / «سجّل شركتي»).
- شاشة طلبات الانضمام لصاحب المحل (جوه الإعدادات → الأعضاء): الاسم، الهاتف، وقت الطلب، موافقة/رفض.
- شارة عدد الطلبات المعلقة على أيقونة الأعضاء.

## التحقق قبل النشر
1. على الديمو: كل الشاشات الجديدة تفتح من غير أخطاء JS على 390 و1280.
2. على شركة اختبار (مش سيجما): طلب انضمام حقيقي من متصفح تاني → موافقة من المدير → دخول العضو.
3. اختبار الحماية: محاولة `approve_join` من غير توكن → «غير مسموح».
4. أرقام قبل/بعد للجدول والشركة.
