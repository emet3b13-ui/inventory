-- ============================================================
-- V528/V529 — إضافي بحت: نسخ المحضر + الحذف الناعم للأصناف
-- لا حذف ولا تعديل على أي جدول أو صف موجود. ADD COLUMN بدون default (metadata-only).
-- التشغيل مرة واحدة. آمن لو اتشغّل تاني (if not exists / create or replace).
-- ============================================================
begin;

-- 1) أعمدة الحذف الناعم على الأصناف (بدون default → مش بيقفل الجدول)
alter table public.items add column if not exists deleted_at bigint;
alter table public.items add column if not exists deleted_by text;
alter table public.items add column if not exists deleted_reason text;
create index if not exists items_deleted_idx on public.items (company_id, deleted_at);

-- 2) جدول نسخ المحضر
create table if not exists public.count_minutes_versions (
  id bigserial primary key,
  company_id bigint not null,
  warehouse_id bigint not null,
  version integer not null,
  reason text not null,
  created_by text not null,
  created_at bigint not null,
  payload jsonb not null,
  unique (company_id, warehouse_id, version)
);
alter table public.count_minutes_versions enable row level security;

-- قراءة لأعضاء الشركة (نفس نمط باقي الجداول) — مفيش insert/update/delete policies
drop policy if exists "cmv read company" on public.count_minutes_versions;
create policy "cmv read company" on public.count_minutes_versions
  for select to anon, authenticated
  using (company_id = public.req_company_id() or public.is_owner());

grant select on public.count_minutes_versions to anon, authenticated;
grant usage, select on sequence public.count_minutes_versions_id_seq to anon, authenticated;

-- 3) دالة إعادة فتح المخزن: بتحفظ نسخة المحضر الأول وبعدها بترجّع المخزن active
create or replace function public.wh_reopen(p_company_id bigint, p_warehouse_id bigint, p_reason text, p_actor text)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_ver int;
  v_payload jsonb;
  v_wh public.warehouses%rowtype;
begin
  if coalesce(btrim(p_reason), '') = '' then
    raise exception 'سبب إعادة الفتح مطلوب';
  end if;
  if not (public.is_owner() or p_company_id = coalesce(public.req_company_id(), -1)) then
    raise exception 'غير مسموح بإعادة فتح مخزن شركة تانية';
  end if;

  select * into v_wh from public.warehouses where id = p_warehouse_id and company_id = p_company_id;
  if v_wh.id is null then
    raise exception 'المخزن مش موجود';
  end if;

  select coalesce(max(version), 0) + 1 into v_ver
    from public.count_minutes_versions
   where company_id = p_company_id and warehouse_id = p_warehouse_id;

  select jsonb_build_object(
    'warehouse', v_wh.name,
    'status_before', v_wh.status,
    'items', (select count(*) from public.items where company_id = p_company_id and warehouse_id = p_warehouse_id),
    'counted', (select count(*) from public.items where company_id = p_company_id and warehouse_id = p_warehouse_id and counted_qty is not null),
    'variance_qty', (select coalesce(sum(coalesce(counted_qty,0) - coalesce(book_qty,0)),0)
                       from public.items where company_id = p_company_id and warehouse_id = p_warehouse_id and counted_qty is not null),
    'taken_at', (extract(epoch from now())*1000)::bigint
  ) into v_payload;

  insert into public.count_minutes_versions(company_id, warehouse_id, version, reason, created_by, created_at, payload)
  values (p_company_id, p_warehouse_id, v_ver, btrim(p_reason), coalesce(p_actor,''), (extract(epoch from now())*1000)::bigint, v_payload);

  update public.warehouses set status = 'active' where id = p_warehouse_id and company_id = p_company_id;

  begin
    insert into public.audit_log(company_id, text, at) values (p_company_id, 'إعادة فتح مخزن «'||coalesce(v_wh.name,'')||'» — السبب: '||btrim(p_reason)||' — اتحفظت نسخة '||v_ver, (extract(epoch from now())*1000)::bigint);
  exception when others then null;
  end;

  return jsonb_build_object('ok', true, 'version', v_ver, 'snapshot', v_payload);
end $$;

grant execute on function public.wh_reopen(bigint, bigint, text, text) to authenticated, anon;

-- 4) دالة الحذف الناعم: بتمنع لو فيه حركة مخزون أو عدّ معتمد
create or replace function public.item_soft_delete(p_company_id bigint, p_item_id bigint, p_reason text, p_actor text)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_it public.items%rowtype;
  v_moves int := 0;
  v_appr int := 0;
begin
  if coalesce(btrim(p_reason), '') = '' then
    raise exception 'سبب الحذف مطلوب';
  end if;
  if not (public.is_owner() or p_company_id = coalesce(public.req_company_id(), -1)) then
    raise exception 'غير مسموح بحذف صنف شركة تانية';
  end if;

  select * into v_it from public.items where id = p_item_id and company_id = p_company_id;
  if v_it.id is null then
    raise exception 'الصنف مش موجود';
  end if;

  select count(*) into v_moves from public.stock_moves where company_id = p_company_id and item_id = p_item_id;
  select count(*) into v_appr from public.count_records where company_id = p_company_id and item_id = p_item_id and status = 'approved';

  if v_moves > 0 or v_appr > 0 then
    raise exception 'الصنف عليه % حركة مخزون و% عدّ معتمد — مينفعش يتحذف. صفّر رصيده بتسوية أو اقفله', v_moves, v_appr;
  end if;

  update public.items
     set deleted_at = (extract(epoch from now())*1000)::bigint,
         deleted_by = coalesce(p_actor,''),
         deleted_reason = btrim(p_reason)
   where id = p_item_id and company_id = p_company_id;

  begin
    insert into public.audit_log(company_id, text, at) values (p_company_id, 'حذف صنف (إضافة جديدة) «'||coalesce(v_it.name,'')||'» — السبب: '||btrim(p_reason)||' — بواسطة '||coalesce(p_actor,''), (extract(epoch from now())*1000)::bigint);
  exception when others then null;
  end;

  return jsonb_build_object('ok', true, 'item_id', p_item_id);
end $$;

grant execute on function public.item_soft_delete(bigint, bigint, text, text) to authenticated, anon;

-- 5) دالة استرجاع صنف محذوف (ناعم)
create or replace function public.item_restore(p_company_id bigint, p_item_id bigint, p_actor text)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $$
declare v_it public.items%rowtype;
begin
  if not (public.is_owner() or p_company_id = coalesce(public.req_company_id(), -1)) then
    raise exception 'غير مسموح';
  end if;
  select * into v_it from public.items where id = p_item_id and company_id = p_company_id;
  if v_it.id is null then raise exception 'الصنف مش موجود'; end if;
  update public.items set deleted_at = null, deleted_by = null, deleted_reason = null
   where id = p_item_id and company_id = p_company_id;
  begin
    insert into public.audit_log(company_id, text, at) values (p_company_id, 'استرجاع صنف محذوف «'||coalesce(v_it.name,'')||'» — بواسطة '||coalesce(p_actor,''), (extract(epoch from now())*1000)::bigint);
  exception when others then null;
  end;
  return jsonb_build_object('ok', true, 'item_id', p_item_id);
end $$;

grant execute on function public.item_restore(bigint, bigint, text) to authenticated, anon;

commit;
