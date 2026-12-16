-- لجنة الجرد: الأعضاء، نسخة اللجنة، لقطة كل جرد، وملاحظات الأعضاء.
-- شغّل هذا الملف على مشروع الاختبار فقط. لا تشغّله على قاعدة Sigma.
-- التطبيق يستخدم anon key ويصفّي بـ company_id، فلا نفعّل RLS هنا، كما في بقية الجداول.
-- هذا الملف يلغي supabase/committee_notes.sql (كان جدولًا واحدًا فقط).

-- 1) نسخة اللجنة: صف واحد لكل تعديل إداري. التعديل يسري من الجرد التالي.
create table if not exists committees (
  id             uuid primary key default gen_random_uuid(),
  company_id     uuid not null,
  effective_from date not null default current_date,
  note           text,
  created_at     timestamptz not null default now()
);
create index if not exists committees_company_idx on committees (company_id, effective_from desc);

-- 2) أعضاء اللجنة داخل النسخة. العضو الفني يتكرر بأي عدد.
--    الترتيب: ترتيب الدور أولًا (أمين المخزن، العضو الفني، المحاسب، المدير المالي)
--    ثم sort_order بين أعضاء الدور الواحد، وهو ما يرتّبه المدير من شاشة الإدارة.
--    can_note: هل يستطيع هذا العضو تسجيل ملاحظات؟ الصلاحية للعضو لا للدور.
create table if not exists committee_members (
  id           uuid primary key default gen_random_uuid(),
  committee_id uuid not null references committees(id) on delete cascade,
  company_id   uuid not null,
  member_id    uuid,                            -- ربط بعضو الفريق (members.id) — منه بتيجي الصلاحيات
  name         text not null,
  role         text not null check (role in ('storekeeper','technical','accountant','cfo')),
  can_note     boolean not null default false,   -- يسجل ملاحظات
  can_sign     boolean not null default true,    -- يوقّع المحضر
  can_count    boolean not null default false,   -- يعدّ
  sort_order   int not null default 0,
  active       boolean not null default true,
  created_at   timestamptz not null default now()
);
create index if not exists committee_members_list_idx on committee_members (committee_id, role, sort_order);
create index if not exists committee_members_company_idx on committee_members (company_id);

-- 3) لقطة اللجنة لكل جرد: تُكتب مرة واحدة عند بدء الجرد.
--    المحضر يقرأ من هنا، لا من committee_members، حتى لا يغيّر تعديل إداري محضرًا منتهيًا،
--    وحتى يحتفظ الجرد الجاري باللجنة التي بدأ بها.
create table if not exists stocktake_committee (
  id           uuid primary key default gen_random_uuid(),
  stocktake_id uuid not null,
  company_id   uuid not null,
  member_id    uuid,
  name         text not null,
  role         text not null,
  can_note     boolean not null default false,
  can_sign     boolean not null default true,
  can_count    boolean not null default false,
  sort_order   int not null default 0,
  created_at   timestamptz not null default now()
);
create index if not exists stocktake_committee_idx on stocktake_committee (stocktake_id, role, sort_order);

-- 4) ملاحظات الأعضاء. الكاتب عضو محدد (member_id) وليس دورًا.
--    diff_qty = الفرق الذي كانت الملاحظة تشرحه وقت كتابتها (±).
create table if not exists committee_notes (
  id          uuid primary key default gen_random_uuid(),
  stocktake_id uuid not null,
  company_id  uuid not null,
  item_id     uuid,
  member_id   uuid,
  member_name text,
  body        text not null,
  photo_url   text,
  diff_qty    numeric,
  created_at  timestamptz not null default now()
);
create index if not exists committee_notes_stocktake_idx on committee_notes (stocktake_id, created_at);
create index if not exists committee_notes_item_idx on committee_notes (item_id);

comment on table committees is 'نسخة اللجنة، صف لكل تعديل إداري؛ يسري من الجرد التالي';
comment on table committee_members is 'أعضاء اللجنة داخل النسخة؛ العضو الفني يتكرر؛ الصلاحيات لكل عضو: can_count / can_sign / can_note، والدور للترتيب بس';
comment on table stocktake_committee is 'لقطة اللجنة عند بدء الجرد؛ المحضر يقرأ منها';
comment on table committee_notes is 'ملاحظات أعضاء اللجنة أثناء الجرد، كاتبها عضو محدد';
