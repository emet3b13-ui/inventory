-- ============================================================================
-- Inventory — سجل النسخ الاحتياطية على السيرفر (V44)
-- ----------------------------------------------------------------------------
-- إضافي بالكامل: بينشئ جدول واحد جديد بس. مفيش أي تعديل أو مسح لأي جدول أو
-- بيانات موجودة (companies / items / count_records / committees … كلها زي ما هي).
--
-- الغرض: شاشة «جاهزية الجرد» كانت بتشوف النسخ الاحتياطية اللي على الجهاز اللي
-- التطبيق شغال عليه بس. الجدول ده بيتكتب فيه صف كل مرة تتصدّر نسخة من التطبيق،
-- فبند النسخة الاحتياطية بقى يقرأ آخر نسخة على مستوى الشركة كلها، وسطر الجهاز
-- بيفضل تحته كتفصيلة تانية.
--
-- RLS: مفعّل على الجدول، وسياسة واحدة بتحصر كل صف في شركته عن طريق
-- req_company_id() (اللي بتقرأ هيدر x-company-code اللي التطبيق بيبعته مع كل طلب).
-- لو الدالة دي مش موجودة على القاعدة (نسخة أقدم من الـschema)، السياسة بتترجع
-- لصيغة مفتوحة بنفس فلترة company_id اللي التطبيق بيعملها في كل الجداول التانية.
-- ملاحظة أمانة: طول ما الدخول بكود الشركة (من غير حسابات حقيقية)، أي عميل يقدر
-- يبعت الهيدر بنفسه — فالسياسة دي بتحدد الشكل مش بتعزل عزل حقيقي. العزل الحقيقي
-- بييجي مع الحسابات الحقيقية.
-- ============================================================================

create table if not exists public.backup_records (
  id            bigserial primary key,
  company_id    bigint   not null,
  taken_at      bigint   not null,           -- epoch ms (نفس باقي الجداول)
  taken_by_id   bigint,                      -- members.id اللي صدّر النسخة
  taken_by_name text,
  scope         text,                        -- full | excel | warehouse | auto
  size_bytes    bigint,
  device        text,
  app_version   text,
  created_at    timestamptz not null default now()
);

create index if not exists backup_records_company_taken_idx
  on public.backup_records (company_id, taken_at desc);

alter table public.backup_records enable row level security;

-- الصلاحيات: الجداول اللي اتعملت قبل كده كانت بترجع 401 لحد ما تتدي الصلاحيات
grant select, insert on public.backup_records to anon, authenticated;
grant usage, select on sequence public.backup_records_id_seq to anon, authenticated;

do $$
begin
  if exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'req_company_id'
  ) then
    execute 'drop policy if exists "company scoped" on public.backup_records';
    execute 'create policy "company scoped" on public.backup_records for all to anon, authenticated '
         || 'using (company_id = public.req_company_id()) with check (company_id = public.req_company_id())';
  else
    execute 'drop policy if exists "company filtered" on public.backup_records';
    execute 'create policy "company filtered" on public.backup_records for all to anon, authenticated '
         || 'using (true) with check (true)';
  end if;
end $$;

-- تحقق بعد التشغيل (قراءة بس):
--   select id, company_id, taken_at, taken_by_name, scope, size_bytes, device, app_version
--   from public.backup_records order by taken_at desc limit 5;
--   select relrowsecurity from pg_class where relname = 'backup_records';   -- لازم true
