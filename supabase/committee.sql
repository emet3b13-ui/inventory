-- ============================================================================
-- لجنة الجرد — Inventory
-- شغّل الملف ده مرة واحدة في SQL Editor على مشروع Inventory.
-- آمن للتشغيل أكتر من مرة.
--
-- الأنواع متطابقة مع باقي المشروع: company_id / warehouse_id / member_id /
-- item_id / stocktake_id كلها bigint (زي companies.id و warehouses.id و items.id)،
-- والمفاتيح الداخلية للجداول نفسها uuid.
--
-- الصلاحيات وسياسة RLS واحدة لكل جدول بنفس شكل count_records:
--   for all using (company_id = req_company_id()) with check (company_id = req_company_id())
-- الشركة بتتحدد من هيدر x-company-code اللي التطبيق بيبعته مع كل طلب.
-- ============================================================================

drop table if exists public.committee_notes, public.stocktake_committee, public.committee_members, public.committees cascade;

-- 1) نسخة اللجنة: صف واحد لكل تعديل إداري على اللجنة العامة.
create table public.committees (
  id uuid primary key default gen_random_uuid(),
  company_id bigint not null,
  effective_from date not null default current_date,
  note text,
  created_at timestamptz not null default now()
);
create index committees_company_idx on public.committees (company_id, effective_from desc);

-- 2) أعضاء اللجنة.
--    warehouse_id = null → العضو في اللجنة العامة (الافتراضية لكل المخازن)
--    warehouse_id = رقم  → عضو في لجنة المخزن ده بس، وبتغلب اللجنة العامة للمخزن ده
--    member_id = صف عضو الفريق في جدول members (منه بتيجي الصلاحيات وهو اللي بيوقّع)
--    can_count / can_sign / can_note: صلاحيات العضو نفسه، والدور للترتيب بس
--    sort_order: ترتيب العضو جوه دوره الواحد (العضو الفني بيتكرر)
create table public.committee_members (
  id uuid primary key default gen_random_uuid(),
  committee_id uuid references public.committees(id) on delete cascade,
  company_id bigint not null,
  warehouse_id bigint,
  member_id bigint,
  name text not null,
  role text not null check (role in ('storekeeper','technical','accountant','cfo')),
  can_count boolean not null default false,
  can_sign boolean not null default true,
  can_note boolean not null default false,
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index committee_members_general_idx on public.committee_members (company_id, warehouse_id, role, sort_order);
create index committee_members_committee_idx on public.committee_members (committee_id);

-- 3) لقطة اللجنة لكل جرد: بتتكتب لحظة «ابدأ العدّ» على المخزن وبتتستبدل في البدء اللي بعده.
--    stocktake_id = رقم المخزن (المخزن هو وحدة الجرد في التطبيق).
create table public.stocktake_committee (
  id uuid primary key default gen_random_uuid(),
  stocktake_id bigint not null,
  company_id bigint not null,
  warehouse_id bigint not null,
  member_id bigint,
  name text not null,
  role text not null,
  can_count boolean not null default false,
  can_sign boolean not null default true,
  can_note boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index stocktake_committee_idx on public.stocktake_committee (stocktake_id, role, sort_order);
create index stocktake_committee_wh_idx on public.stocktake_committee (warehouse_id);

-- 4) ملاحظات أعضاء اللجنة أثناء الجرد. الكاتب عضو محدد (member_id) مش دور.
--    diff_qty = الفرق اللي الملاحظة كانت بتشرحه وقت كتابتها (±).
create table public.committee_notes (
  id uuid primary key default gen_random_uuid(),
  stocktake_id bigint not null,
  company_id bigint not null,
  warehouse_id bigint,
  item_id bigint,
  member_id bigint,
  member_name text,
  body text not null,
  photo_url text,
  diff_qty numeric,
  created_at timestamptz not null default now()
);
create index committee_notes_stocktake_idx on public.committee_notes (stocktake_id, created_at);
create index committee_notes_item_idx on public.committee_notes (item_id);
create index committee_notes_wh_idx on public.committee_notes (warehouse_id);

-- 5) الشركة بتتحدد من الخادم نفسه: العمود بياخد قيمته من هيدر x-company-code،
--    فالتطبيق مش بيبعت company_id أصلًا ومستحيل يكتب صف في شركة تانية.
alter table public.committees alter column company_id set default public.req_company_id();
alter table public.committee_members alter column company_id set default public.req_company_id();
alter table public.stocktake_committee alter column company_id set default public.req_company_id();
alter table public.committee_notes alter column company_id set default public.req_company_id();

-- 6) الصلاحيات (من غيرها كل الجداول بترجع 401 للـ anon key).
grant select, insert, update, delete on public.committees, public.committee_members, public.stocktake_committee, public.committee_notes to anon, authenticated;

-- 7) عزل الشركات: نفس شكل count_records.
alter table public.committees enable row level security;
alter table public.committee_members enable row level security;
alter table public.stocktake_committee enable row level security;
alter table public.committee_notes enable row level security;

create policy "company scoped" on public.committees for all using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
create policy "company scoped" on public.committee_members for all using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
create policy "company scoped" on public.stocktake_committee for all using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
create policy "company scoped" on public.committee_notes for all using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());

comment on table public.committees is 'نسخة اللجنة العامة، صف لكل تعديل إداري؛ يسري من الجرد التالي';
comment on table public.committee_members is 'أعضاء اللجنة: warehouse_id فاضي = اللجنة العامة، مليان = لجنة المخزن ده. الصلاحيات لكل عضو: can_count / can_sign / can_note، والدور للترتيب بس';
comment on table public.stocktake_committee is 'لقطة لجنة كل مخزن لحظة بدء الجرد؛ المحضر بيقرأ منها';
comment on table public.committee_notes is 'ملاحظات أعضاء اللجنة أثناء الجرد، كاتبها عضو محدد';
