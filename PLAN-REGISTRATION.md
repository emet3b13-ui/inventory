# خطة فرع تسجيل الشركات — `feat/registration-flow-v1`

**حالة:** مسودة معدّلة بعد ملاحظة محمود («موضوع التسجيل قبل الكود زي أي أبلكيشن»). مفيش تنفيذ قبل الموافقة.

## المسار
1. **حساب الأول:** الزائر يعمل حساب بنفسه (بريد أو موبايل + كلمة سر) زي أي أبلكيشن — الحساب في Supabase Auth، إحنا مش بنخزن كلمات السر.
2. **الكود دعوة:** بعد الحساب يكتب كود الشركة → يتعمل طلب انضمام مربوط بحسابه.
3. **صاحب المحل يوافق** على العضو من شاشة الأعضاء (أو يرفض).
4. بعد الموافقة: العضو يدخل على الشركة بحسابه. الـPIN يبقى **اختياري/إضافي** (تأكيد سريع على الجهاز)، مش بديل الحساب.
5. **الدخول القديم** (كود شركة → اسم → PIN) يفضل شغال زي ما هو بالتوازي لحد ما الجديد يثبت.

## شكل قاعدة البيانات
- **مفيش جدول كلمات سر:** `auth.users` بتاعة Supabase.
- جدول ربط واحد:
```sql
create table if not exists company_joins (
  id          bigserial primary key,
  company_id  bigint not null references companies(id) on delete cascade,
  user_id     uuid   not null,
  name        text   not null,
  phone       text,
  status      text   not null default 'pending',  -- pending | approved | rejected
  created_at  timestamptz not null default now(),
  decided_by  bigint,
  decided_at  timestamptz
);
create index if not exists company_joins_company_status on company_joins(company_id, status);
create unique index if not exists company_joins_unique on company_joins(company_id, user_id);
```
- دوال `security definer` مع **نفس قاعدة V530**: `coalesce(<guard>, -1)` في كل فحص صلاحية، واختبار رفض قبل الإنتاج:
  - `join_company(p_code text, p_name text, p_phone text)` — لازم `auth.uid()` مش null؛ بيدوّر على الشركة بالكود ويعمل صف pending. مفيش قراءة لأي بيانات شركة.
  - `approve_join(p_id bigint)` / `reject_join(p_id bigint)` — لازم توكن مدير/صاحب محل في نفس الشركة.
- RLS: `select` لأعضاء الشركة بس، `insert` ممنوع مباشرة (الدالة بس).

## الرجوع والتحقق
`supabase/migration-company-joins-v1.sql` · `supabase/rollback-company-joins-v1.sql` (drop الدوال + الجدول) · `supabase/verify-company-joins-v1.sql` (وجود الدوال + اختبار «غير مسموح» من غير توكن).

## التحقق قبل أي نشر
1. الديمو 390/1280: الشاشات الجديدة تفتح، صفر أخطاء JS.
2. شركة اختبار: حساب جديد → كود → طلب → موافقة من المدير → دخول.
3. اختبار حماية: `approve_join` من غير توكن ومن غير `auth.uid()` → «غير مسموح» في الحالتين.
4. الدخول القديم لسه شغال (كود → اسم → PIN) — اختبار رجوع.
