-- =====================================================================
-- Inventory — قاعدة بيانات Supabase (PostgreSQL)
-- مشروع: Inventory — https://sardgxeownethvkupibe.supabase.co
-- مرجع المشروع: sardgxeownethvkupibe
-- ---------------------------------------------------------------------
-- ملف واحد كامل: انسخه كما هو في Supabase Dashboard > SQL Editor
-- ودوس Run مرة واحدة. بينشئ كل الجداول والفهارس والدوال والصلاحيات
-- (RLS) وحاويات التخزين (Storage) لصور التطبيق، وبيزرع شركة SIGMA
-- بكود الدخول SIGMA-2026 زي ما هي في التطبيق الحالي.
-- التواريخ بتتخزن كأرقام epoch بالمللي ثانية (bigint) زي التطبيق
-- الحالي بالظبط، والصلاحيات التفصيلية (الأدوار والشركات) بيطبقها
-- منطق التطبيق نفسه فوق سياسات RLS دي.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------- دالة تحديث updated_at تلقائيًا ----------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = (extract(epoch from now()) * 1000)::bigint;
  return new;
end;
$$;

-- =====================================================================
-- الشركات
-- =====================================================================
create table if not exists public.companies (
  id bigint generated always as identity primary key,
  name text not null,
  code text not null unique,
  business_type text not null default 'company'
    check (business_type in ('company','supermarket','clothing','warehouse','car_parts','pharmacy','electronics','home_goods','food_store','workshop','other')),
  logo_blob_key text,
  show_public integer not null default 1,
  help_recipients text not null default '[]',
  accent_color text not null default '#c2410c',
  active integer not null default 1,
  plan text not null default 'trial'
    check (plan in ('trial','basic','pro','business')),
  trial_ends_at bigint,
  created_at bigint not null
);

-- إعدادات عامة للتطبيق كله (بصمة كلمة سر صاحب التطبيق)
create table if not exists public.app_meta (
  key text primary key,
  value text not null default ''
);

-- =====================================================================
-- المخازن
-- =====================================================================
create table if not exists public.warehouses (
  id bigint generated always as identity primary key,
  company_id bigint not null default 1 references public.companies(id) on delete cascade,
  name text not null,
  location text not null default '',
  planned_date text not null default '',
  planned_time text not null default '09:00',
  planned_items integer not null default 0,
  sort_order integer not null default 0,
  status text not null default 'scheduled'
    check (status in ('scheduled','active','paused','done')),
  work_mode text not null default 'split'
    check (work_mode in ('split','together')),
  started_at bigint,
  created_at bigint not null
);
create index if not exists warehouses_company_idx on public.warehouses(company_id);

-- =====================================================================
-- الأعضاء (roles = كل أدوار العضو كـ JSON array)
-- =====================================================================
create table if not exists public.members (
  id bigint generated always as identity primary key,
  company_id bigint not null default 1 references public.companies(id) on delete cascade,
  name text not null,
  role text not null default 'counter'
    check (role in ('chairman','cfo','accountant','manager','storekeeper','counter')),
  roles text not null default '[]',
  status text not null default 'pending'
    check (status in ('pending','approved')),
  temporary integer not null default 0,
  title text not null default '',
  warehouse_id bigint references public.warehouses(id) on delete set null,
  whatsapp text not null default '',
  created_at bigint not null
);
create index if not exists members_company_idx on public.members(company_id);

-- =====================================================================
-- الأصناف
-- =====================================================================
create table if not exists public.items (
  id bigint generated always as identity primary key,
  company_id bigint not null default 1 references public.companies(id) on delete cascade,
  warehouse_id bigint not null references public.warehouses(id) on delete cascade,
  name text not null,
  sku text not null default '',
  unit text not null default 'قطعة',
  book_qty double precision not null default 0,
  zone text not null default '',
  expiry_date text not null default '',
  category text not null default '',
  size text not null default '',
  color text not null default '',
  season text not null default '',
  fast_moving integer not null default 0,
  oem_no text not null default '',
  alt_no text not null default '',
  car_model text not null default '',
  car_years text not null default '',
  vin text not null default '',
  origin text not null default 'system'
    check (origin in ('system','found_new','found_skip','arrived')),
  common_name text not null default '',
  photo_blob_key text,
  arrived_qty double precision not null default 0,
  arrived_date text not null default '',
  arrival_permit_no text not null default '',
  open_qty double precision not null default 0,
  open_value double precision not null default 0,
  in_qty double precision not null default 0,
  in_value double precision not null default 0,
  out_qty double precision not null default 0,
  out_value double precision not null default 0,
  close_value double precision not null default 0,
  price double precision not null default 0,
  assigned_to text not null default '',
  counted_qty double precision,
  counted_by text not null default '',
  method text check (method in ('manual','weight')),
  weight_note text not null default '',
  diff_reason text not null default '',
  diff_counterpart_id bigint,
  diff_permit_no text not null default '',
  diff_pending integer not null default 0,
  diff_photo_key text,
  counted_at bigint,
  created_at bigint not null
);
create index if not exists items_company_idx on public.items(company_id);
create index if not exists items_warehouse_idx on public.items(warehouse_id);
create index if not exists items_sku_idx on public.items(company_id, sku);

-- =====================================================================
-- الأصول الثابتة
-- =====================================================================
create table if not exists public.assets (
  id bigint generated always as identity primary key,
  company_id bigint not null default 1 references public.companies(id) on delete cascade,
  warehouse_id bigint references public.warehouses(id) on delete set null,
  name text not null,
  serial text not null default '',
  category text not null default '',
  condition text not null default 'good'
    check (condition in ('good','needs_repair','damaged','out_of_service')),
  location text not null default '',
  photo_blob_key text,
  status text not null default 'pending'
    check (status in ('pending','verified','missing')),
  verified_by text not null default '',
  note text not null default '',
  verified_at bigint,
  created_at bigint not null
);
create index if not exists assets_company_idx on public.assets(company_id);

-- =====================================================================
-- طلبات تعريف صنف بالصورة
-- =====================================================================
create table if not exists public.identify_requests (
  id bigint generated always as identity primary key,
  company_id bigint not null default 1 references public.companies(id) on delete cascade,
  warehouse_id bigint references public.warehouses(id) on delete set null,
  photo_blob_key text not null,
  note text not null default '',
  asked_by text not null default '',
  status text not null default 'pending'
    check (status in ('pending','answered')),
  answer_item_id bigint,
  answer_name text not null default '',
  answer_sku text not null default '',
  answer_location text not null default '',
  answered_by text not null default '',
  created_at bigint not null,
  answered_at bigint
);
create index if not exists identify_company_idx on public.identify_requests(company_id);

-- =====================================================================
-- تسجيلات العدّ الموازية
-- =====================================================================
create table if not exists public.count_records (
  id bigint generated always as identity primary key,
  company_id bigint not null default 1 references public.companies(id) on delete cascade,
  item_id bigint not null references public.items(id) on delete cascade,
  counted_qty double precision not null default 0,
  counted_by text not null default '',
  method text check (method in ('manual','weight')),
  weight_note text not null default '',
  diff_reason text not null default '',
  diff_counterpart_id bigint,
  diff_permit_no text not null default '',
  diff_pending integer not null default 0,
  diff_photo_key text,
  status text not null default 'active'
    check (status in ('active','approved','rejected')),
  created_at bigint not null
);
create index if not exists count_records_item_idx on public.count_records(item_id);
create index if not exists count_records_company_idx on public.count_records(company_id);

-- =====================================================================
-- مشاكل الطوارئ أثناء الجرد
-- =====================================================================
create table if not exists public.issues (
  id bigint generated always as identity primary key,
  company_id bigint not null default 1 references public.companies(id) on delete cascade,
  warehouse_id bigint not null references public.warehouses(id) on delete cascade,
  title text not null,
  item_name text not null default '',
  qty integer not null default 0,
  reason text not null default '',
  reported_by text not null default '',
  resolved integer not null default 0,
  created_at bigint not null
);
create index if not exists issues_company_idx on public.issues(company_id);

-- =====================================================================
-- أرصدة السنة الماضية (المقارنة السنوية)
-- =====================================================================
create table if not exists public.baselines (
  id bigint generated always as identity primary key,
  company_id bigint not null default 1 references public.companies(id) on delete cascade,
  sku text not null default '',
  name text not null,
  warehouse_name text not null default '',
  qty integer not null default 0,
  book_qty integer not null default 0,
  year integer not null default 2025,
  created_at bigint not null
);
create index if not exists baselines_company_idx on public.baselines(company_id);

-- =====================================================================
-- حضور العدّادين
-- =====================================================================
create table if not exists public.attendance (
  id bigint generated always as identity primary key,
  company_id bigint not null default 1 references public.companies(id) on delete cascade,
  member_name text not null,
  warehouse_id bigint not null references public.warehouses(id) on delete cascade,
  check_in_at bigint not null,
  check_out_at bigint,
  lat double precision,
  lng double precision,
  out_lat double precision,
  out_lng double precision
);
create index if not exists attendance_company_idx on public.attendance(company_id);

-- =====================================================================
-- صلاحيات الأدوار القابلة للتعديل (JSON بالتعديلات فقط)
-- =====================================================================
create table if not exists public.role_permissions (
  id bigint generated always as identity primary key,
  company_id bigint not null default 1 references public.companies(id) on delete cascade,
  role text not null
    check (role in ('chairman','cfo','accountant','manager','storekeeper','counter')),
  perms text not null default '{}',
  updated_at bigint not null,
  unique (company_id, role)
);

-- =====================================================================
-- النسخ الاحتياطية المحفوظة (الملف نفسه في Storage bucket: backups)
-- =====================================================================
create table if not exists public.backups (
  id bigint generated always as identity primary key,
  company_id bigint not null default 1 references public.companies(id) on delete cascade,
  blob_key text not null,
  kind text not null default 'auto' check (kind in ('auto','manual')),
  size_bytes integer not null default 0,
  created_at bigint not null
);
create index if not exists backups_company_idx on public.backups(company_id);

-- =====================================================================
-- التوقيعات الإلكترونية على التقارير
-- =====================================================================
create table if not exists public.signatures (
  id bigint generated always as identity primary key,
  company_id bigint not null default 1 references public.companies(id) on delete cascade,
  role text not null
    check (role in ('counter','manager','cfo','storekeeper','chairman')),
  signer_name text not null default '',
  blob_key text not null,
  created_at bigint not null
);
create index if not exists signatures_company_idx on public.signatures(company_id);

-- =====================================================================
-- إشعارات موجّهة لعضو بالاسم (نتائج قرارات الموافقة والاعتماد)
-- =====================================================================
create table if not exists public.notices (
  id bigint generated always as identity primary key,
  company_id bigint not null default 1 references public.companies(id) on delete cascade,
  target_name text not null,
  icon text not null default '🔔',
  text text not null,
  tone text not null default 'info'
    check (tone in ('info','warn','danger','ok')),
  created_at bigint not null
);
create index if not exists notices_company_idx on public.notices(company_id);

-- =====================================================================
-- طلبات «محتاج مساعدة»
-- =====================================================================
create table if not exists public.help_requests (
  id bigint generated always as identity primary key,
  company_id bigint not null default 1 references public.companies(id) on delete cascade,
  warehouse_id bigint references public.warehouses(id) on delete set null,
  item_id bigint references public.items(id) on delete set null,
  item_name text not null default '',
  requested_by text not null,
  note text not null default '',
  status text not null default 'open'
    check (status in ('open','answered','closed')),
  responder_name text not null default '',
  response_text text not null default '',
  created_at bigint not null,
  responded_at bigint
);
create index if not exists help_requests_company_idx on public.help_requests(company_id);

-- =====================================================================
-- حالة إيقاف الجرد للصلاة
-- =====================================================================
create table if not exists public.campaign_state (
  id bigint primary key,
  company_id bigint not null default 1 references public.companies(id) on delete cascade,
  paused integer not null default 0,
  pause_reason text not null default '',
  paused_at bigint
);

-- =====================================================================
-- إعلانات غلاف الدخول (يديرها صاحب التطبيق — ليست بيانات شركة)
-- =====================================================================
create table if not exists public.gate_ads (
  id bigint generated always as identity primary key,
  title text not null,
  body text not null default '',
  link_url text not null default '',
  active integer not null default 1,
  sort_order integer not null default 0,
  created_at bigint not null
);

-- =====================================================================
-- الدعم الفني: محادثات ورسائل (company_id قد يكون فاضيًا للزوار)
-- =====================================================================
create table if not exists public.support_conversations (
  id bigint generated always as identity primary key,
  company_id bigint references public.companies(id) on delete set null,
  company_name text not null default '',
  user_name text not null default '',
  screen text not null default '',
  status text not null default 'ai'
    check (status in ('ai','escalated','answered','closed')),
  access_token text not null default '',
  created_at bigint not null,
  updated_at bigint not null
);
create index if not exists support_conv_company_idx on public.support_conversations(company_id);

drop trigger if exists support_conv_touch on public.support_conversations;
create trigger support_conv_touch
  before update on public.support_conversations
  for each row execute function public.set_updated_at();

create table if not exists public.support_messages (
  id bigint generated always as identity primary key,
  conversation_id bigint not null references public.support_conversations(id) on delete cascade,
  sender text not null check (sender in ('user','ai','agent')),
  text text not null,
  created_at bigint not null
);
create index if not exists support_msg_conv_idx on public.support_messages(conversation_id);

-- =====================================================================
-- سجل التدقيق
-- =====================================================================
create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  company_id bigint not null default 1 references public.companies(id) on delete cascade,
  action text not null,
  detail text not null default '',
  created_at bigint not null
);
create index if not exists audit_company_idx on public.audit_log(company_id);

-- =====================================================================
-- حاويات التخزين (Storage) لصور التطبيق والنسخ الاحتياطية
-- =====================================================================
insert into storage.buckets (id, name, public)
values
  ('photos', 'photos', true),
  ('company-logos', 'company-logos', true),
  ('signatures', 'signatures', false),
  ('backups', 'backups', false)
on conflict (id) do nothing;

-- =====================================================================
-- الصلاحيات (RLS): مفعّلة على كل الجداول، ومفيش وصول مفتوح.
-- النسخة الثابتة بتتصل بمفتاح anon العام لكنها بتبعت مع كل طلب هيدر
-- x-company-code فيه كود الشركة اللي المستخدم دخله، والسياسات بتقصر
-- كل جدول على صفوف شركة الهيدر ده بس — فمفتاح anon لوحده من غير كود
-- شركة صحيح مش بيقرأ ولا بيعدّل أي بيانات تشغيلية.
-- جداول حساسة مقفولة تمامًا على anon: app_meta (فيها بصمة كلمة سر
-- صاحب التطبيق)، audit_log، و backups — دي بتتدار من لوحة Supabase
-- نفسها أو بمفتاح service_role من الخادم بس. محادثات الدعم مقصورة
-- على صاحبها برمز وصول (access_token) بيتبعت في هيدر x-support-token،
-- وموظف الدعم (صاحب التطبيق من داخل شركة SIGMA رقم ١) يقدر يشوف
-- المحادثات المحوّلة ويرد عليها من تبويب الشركة في النسخة الثابتة.
-- =====================================================================
create or replace function public.req_company_code()
returns text
language sql
stable
as $$
  select nullif(current_setting('request.headers', true), '')::json ->> 'x-company-code'
$$;

create or replace function public.req_company_id()
returns bigint
language sql
stable
as $$
  select id from public.companies where code = public.req_company_code()
$$;

-- جداول تشغيلية مقصورة على شركة الهيدر
do $$
declare t text;
begin
  foreach t in array array[
    'warehouses','members','items','assets','identify_requests',
    'count_records','issues','baselines','attendance','role_permissions',
    'signatures','notices','help_requests','campaign_state'
  ]
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "company scoped" on public.%I', t);
    execute format(
      'create policy "company scoped" on public.%I for all to anon, authenticated using (company_id = public.req_company_id()) with check (company_id = public.req_company_id())', t);
    execute format('grant select, insert, update, delete on public.%I to anon, authenticated', t);
  end loop;
end $$;
grant usage, select on all sequences in schema public to anon, authenticated;

-- جدول الشركات: الظهور العام للشركات الموافقة على الظهور بس (الاسم والشعار
-- لقسم الشركات المسجلة)، والشركة نفسها بتشوف وتعدّل صفها بكودها،
-- وتسجيل شركة جديدة مفتوح (هو نموذج التسجيل العام في التطبيق)
alter table public.companies enable row level security;
drop policy if exists "companies read" on public.companies;
create policy "companies read" on public.companies for select to anon, authenticated
  using (show_public = 1 or id = public.req_company_id());
drop policy if exists "companies register" on public.companies;
create policy "companies register" on public.companies for insert to anon, authenticated
  with check (true);
drop policy if exists "companies update own" on public.companies;
create policy "companies update own" on public.companies for update to anon, authenticated
  using (id = public.req_company_id()) with check (id = public.req_company_id());
drop policy if exists "companies delete own" on public.companies;
create policy "companies delete own" on public.companies for delete to anon, authenticated
  using (id = public.req_company_id());
grant select, insert, update, delete on public.companies to anon, authenticated;

-- إعلانات الغلاف: قراءة عامة للمفعّل بس، والإدارة من لوحة Supabase
alter table public.gate_ads enable row level security;
drop policy if exists "gate ads read" on public.gate_ads;
create policy "gate ads read" on public.gate_ads for select to anon, authenticated
  using (active = 1);
grant select on public.gate_ads to anon, authenticated;

-- جداول مقفولة على anon تمامًا (RLS مفعّلة من غير أي سياسة = رفض كامل):
-- بصمة كلمة سر صاحب التطبيق، سجل التدقيق، سجل النسخ الاحتياطية —
-- إدارتها من لوحة Supabase أو بمفتاح service_role بس
alter table public.app_meta enable row level security;
alter table public.audit_log enable row level security;
alter table public.backups enable row level security;

-- الدعم الفني: كل محادثة لها رمز وصول غير قابل للتخمين (access_token)
-- بيتبعت في هيدر x-support-token — صاحب المحادثة بس يقدر يقرأها ويكملها
-- ويحوّلها، فلا يمكن تعداد محادثات الغير. وموظف الدعم الفني (صاحب
-- التطبيق من داخل شركة SIGMA رقم ١ بهيدر كودها) يقدر يشوف كل المحادثات
-- المحوّلة ويرد عليها من صندوق الدعم في تبويب الشركة بالنسخة الثابتة.
create or replace function public.req_support_token()
returns text
language sql
stable
as $$
  select nullif(current_setting('request.headers', true), '')::json ->> 'x-support-token'
$$;

alter table public.support_conversations enable row level security;
alter table public.support_messages enable row level security;
drop policy if exists "support conv insert" on public.support_conversations;
create policy "support conv insert" on public.support_conversations for insert to anon, authenticated
  with check (true);
drop policy if exists "support conv read" on public.support_conversations;
create policy "support conv read" on public.support_conversations for select to anon, authenticated
  using (access_token = public.req_support_token() or public.req_company_id() = 1);
drop policy if exists "support conv update" on public.support_conversations;
create policy "support conv update" on public.support_conversations for update to anon, authenticated
  using (access_token = public.req_support_token() or public.req_company_id() = 1)
  with check (access_token = public.req_support_token() or public.req_company_id() = 1);
grant select, insert, update on public.support_conversations to anon, authenticated;

drop policy if exists "support msg read" on public.support_messages;
create policy "support msg read" on public.support_messages for select to anon, authenticated
  using (exists (select 1 from public.support_conversations c
                 where c.id = conversation_id
                   and (c.access_token = public.req_support_token() or public.req_company_id() = 1)));
drop policy if exists "support msg insert" on public.support_messages;
create policy "support msg insert" on public.support_messages for insert to anon, authenticated
  with check (
    (sender in ('user','ai') and exists (select 1 from public.support_conversations c
                 where c.id = conversation_id and c.access_token = public.req_support_token()))
    or (sender = 'agent' and public.req_company_id() = 1)
  );
grant select, insert on public.support_messages to anon, authenticated;

-- سياسات Storage: قراءة عامة لصور الأصناف وشعارات الشركات بس.
-- حاوية التوقيعات وحاوية النسخ الاحتياطية خاصتين: لا قراءة ولا كتابة
-- بمفتاح anon (التوقيعات بتتقرأ بروابط موقّعة، والنسخ من لوحة Supabase)
drop policy if exists "photos read" on storage.objects;
create policy "photos read" on storage.objects for select to anon, authenticated
  using (bucket_id in ('photos','company-logos'));
drop policy if exists "photos write" on storage.objects;
create policy "photos write" on storage.objects for insert to anon, authenticated
  with check (bucket_id in ('photos','company-logos'));
drop policy if exists "photos update" on storage.objects;
create policy "photos update" on storage.objects for update to anon, authenticated
  using (bucket_id in ('photos','company-logos'))
  with check (bucket_id in ('photos','company-logos'));
drop policy if exists "photos delete" on storage.objects;
create policy "photos delete" on storage.objects for delete to anon, authenticated
  using (bucket_id in ('photos','company-logos'));

-- التحديثات الحية (Realtime) لجداول الإشعارات والمساعدة والدعم
alter publication supabase_realtime add table public.notices;
alter publication supabase_realtime add table public.help_requests;
alter publication supabase_realtime add table public.support_messages;

-- =====================================================================
-- زرع شركة SIGMA كما هي في التطبيق الحالي (نفس الكود ونفس الباقة)
-- =====================================================================
insert into public.companies (id, name, code, business_type, accent_color, active, plan, created_at) overriding system value
values (1, 'SIGMA', 'SIGMA-2026', 'company', '#c2410c', 1, 'business',
        (extract(epoch from now()) * 1000)::bigint)
on conflict (id) do nothing;

select setval(pg_get_serial_sequence('public.companies', 'id'),
              (select coalesce(max(id), 1) from public.companies));

-- تم: قاعدة بيانات Inventory جاهزة على Supabase.
