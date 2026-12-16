-- ============================================================================
-- Inventory — سجل النشاط (activity_log) — شغّل الملف ده مرة واحدة في SQL
-- Editor في Supabase، قبل رفع index.html الجديد.
-- ----------------------------------------------------------------------------
-- إضافي بالكامل: بينشئ جدول واحد جديد public.activity_log ومفيهوش أي تعديل على
-- أي جدول أو عمود موجود. سجل التدقيق القديم (audit_log) بيفضل زي ما هو، والجدول
-- ده طبقة تانية فوقه: كل فتح للتطبيق وكل حركة، باسم صاحبها ووقته وجهازه.
--
--   • القراءة: صاحب التطبيق بس (دالة is_owner من ترحيل لوحة صاحب التطبيق
--     supabase-migration-owner.sql — لازم يكون اتشغّل قبل الملف ده).
--   • الإضافة: مقصورة على شركة كود الدخول (req_company_id) — كل شركة بتكتب
--     أحداث شركتها هي بس، ومفيش أي قراءة لأي عضو من داخل الشركة.
--   • مفيش صلاحية تعديل ولا حذف لأي حد من العميل: السجل بيضاف بس (append-only)،
--     فمفيش حد يقدر يعدّل أو يمسح أثر حد تاني من المتصفح.
--   • created_at بالملي ثانية (bigint) زي باقي الجداول، مش timestamptz.
-- آمن للتشغيل المتكرر (if not exists / drop policy if exists).
-- ============================================================================

create table if not exists public.activity_log (
  id bigint generated always as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  member_id bigint,
  member_name text not null default '',
  member_role text not null default '',
  event_type text not null default '',
  detail text not null default '',
  screen text not null default '',
  device text not null default '',
  device_key text not null default '',
  app_version text not null default '',
  created_at bigint not null
);

create index if not exists activity_company_time_idx on public.activity_log (company_id, created_at desc);
create index if not exists activity_company_member_idx on public.activity_log (company_id, member_id, created_at desc);

alter table public.activity_log enable row level security;

revoke all on public.activity_log from anon, authenticated;
grant insert on public.activity_log to anon, authenticated;
grant select on public.activity_log to anon, authenticated;
-- تسلسل المعرّف التلقائي محتاج صلاحية استخدام للمفتاح العام (زي باقي جداول التطبيق)
grant usage, select on all sequences in schema public to anon, authenticated;

drop policy if exists "activity insert own" on public.activity_log;
create policy "activity insert own" on public.activity_log
  for insert to anon, authenticated
  with check (company_id = public.req_company_id());

drop policy if exists "owner activity read" on public.activity_log;
create policy "owner activity read" on public.activity_log
  for select to anon, authenticated
  using (public.is_owner());
