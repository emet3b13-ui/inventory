-- ============================================================================
-- لجنة الجرد — Inventory
-- شغّل الملف ده مرة واحدة على مشروع الاختبار بتاعك في SQL Editor.
-- لا تشغّله على قاعدة Sigma.
-- آمن للتشغيل أكتر من مرة (if not exists).
--
-- التطبيق بيستخدم anon key وبيصفّي كل استعلام بـ company_id، فمفيش RLS هنا،
-- زي باقي جداول التطبيق. الصور بتتخزن في حاوية photos الموجودة أصلًا.
--
-- الملف ده بيلغي أي نسخة قديمة من supabase/committee_notes.sql.
-- ============================================================================

-- 1) نسخة اللجنة: صف واحد لكل تعديل إداري على اللجنة العامة.
--    التعديل بيسري من الجرد الجاي، مش على جرد شغّال.
create table if not exists committees (
  id             uuid primary key default gen_random_uuid(),
  company_id     uuid not null,
  effective_from date not null default current_date,
  note           text,
  created_at     timestamptz not null default now()
);
create index if not exists committees_company_idx on committees (company_id, effective_from desc);

-- 2) أعضاء اللجنة.
--    warehouse_id = null  → العضو ده في اللجنة العامة (الافتراضية لكل المخازن)
--    warehouse_id = رقم   → عضو في لجنة المخزن ده بس، وبتغلب اللجنة العامة للمخزن ده
--    member_id = صف عضو الفريق في جدول members (منه بتيجي الصلاحيات وهو اللي بيوقّع)
--    can_count / can_sign / can_note: صلاحيات العضو نفسه، والدور للترتيب بس
--    sort_order: ترتيب العضو جوه دوره الواحد (العضو الفني بيتكرر)
create table if not exists committee_members (
  id           uuid primary key default gen_random_uuid(),
  committee_id uuid references committees(id) on delete cascade,
  company_id   uuid not null,
  warehouse_id uuid,
  member_id    uuid,
  name         text not null,
  role         text not null check (role in ('storekeeper','technical','accountant','cfo')),
  can_count    boolean not null default false,
  can_sign     boolean not null default true,
  can_note     boolean not null default false,
  sort_order   int not null default 0,
  active       boolean not null default true,
  created_at   timestamptz not null default now()
);
create index if not exists committee_members_general_idx on committee_members (company_id, warehouse_id, role, sort_order);
create index if not exists committee_members_committee_idx on committee_members (committee_id);

-- 3) لقطة اللجنة لكل جرد: بتتكتب مرة واحدة لحظة «ابدأ العدّ» على المخزن.
--    المحضر بيقرأ من هنا مش من committee_members، فمفيش تعديل إداري بيغيّر
--    محضر جرد شغّال أو محضر اتقفل، والجرد الجاي هو اللي بياخد التعديل.
create table if not exists stocktake_committee (
  id           uuid primary key default gen_random_uuid(),
  stocktake_id uuid not null,
  company_id   uuid not null,
  warehouse_id uuid not null,
  member_id    uuid,
  name         text not null,
  role         text not null,
  can_count    boolean not null default false,
  can_sign     boolean not null default true,
  can_note     boolean not null default false,
  sort_order   int not null default 0,
  created_at   timestamptz not null default now()
);
create index if not exists stocktake_committee_idx on stocktake_committee (stocktake_id, role, sort_order);
create index if not exists stocktake_committee_wh_idx on stocktake_committee (warehouse_id);

-- 4) ملاحظات أعضاء اللجنة أثناء الجرد. الكاتب عضو محدد (member_id) مش دور.
--    diff_qty = الفرق اللي الملاحظة كانت بتشرحه وقت كتابتها (±).
create table if not exists committee_notes (
  id           uuid primary key default gen_random_uuid(),
  stocktake_id uuid not null,
  company_id   uuid not null,
  item_id      uuid,
  member_id    uuid,
  member_name  text,
  body         text not null,
  photo_url    text,
  diff_qty     numeric,
  created_at   timestamptz not null default now()
);
create index if not exists committee_notes_stocktake_idx on committee_notes (stocktake_id, created_at);
create index if not exists committee_notes_item_idx on committee_notes (item_id);

comment on table committees is 'نسخة اللجنة العامة، صف لكل تعديل إداري؛ يسري من الجرد التالي';
comment on table committee_members is 'أعضاء اللجنة: warehouse_id فاضي = اللجنة العامة، مليان = لجنة المخزن ده. الصلاحيات لكل عضو: can_count / can_sign / can_note، والدور للترتيب بس';
comment on table stocktake_committee is 'لقطة لجنة كل مخزن لحظة بدء الجرد؛ المحضر بيقرأ منها';
comment on table committee_notes is 'ملاحظات أعضاء اللجنة أثناء الجرد، كاتبها عضو محدد';
