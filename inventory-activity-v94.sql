-- ============================================================================
-- Inventory — تفعيل سجل النشاط على الخادم (inventory-activity-v94.sql)
-- ----------------------------------------------------------------------------
-- بيركّب اللي شاشة «🧭 سجل النشاط» في التطبيق مستنياه:
--   * جدول أحداث inventory_activity_events + جدول حضور inventory_activity_presence
--   * دوال الواجهة: inventory_activity_touch (نبض الحضور + أحداث المتصفح:
--     فتح/جلسة محفوظة/تصدير/بدأ العدّ)، وinventory_activity_page /
--     inventory_activity_actors / inventory_activity_online للعرض.
--   * مشغّلات قاعدة بيانات بتسجّل الحركات المثبتة فعلًا من مصدرها: تسجيل/
--     تعديل/حذف العدّ واعتماده، الدخول والخروج (تغيّر رمز الجلسة)، الإسناد،
--     التوقيع وإزالته، تغيير الإعدادات والصلاحيات، إضافة/حذف صنف — مش من
--     تقارير المتصفح، فاللي يظهر في السجل هو اللي اتحفظ في القاعدة فعلًا.
-- الأمان:
--   * القراءة لصاحب التطبيق، أو لعضو معتمد في نفس الشركة عنده صلاحية
--     manageMembers أو managePermissions (نفس شرط ظهور الشاشة في التطبيق).
--   * النبض لعضو معتمد بجلسة صالحة بس، وبيتسجل باسمه هو من رمز جلسته —
--     المتصفح ما يقدرش يكتب حدث باسم عضو تاني ولا لشركة تانية.
--   * الجداول مقفولة RLS من غير سياسات: الوصول من الدوال دي بس.
--   * أحداث المتصفح ليها معرّف UUID من العميل، فإعادة الإرسال بعد انقطاع
--     النت ما بتكررش الحدث. الدفعات الكبيرة (استيراد شيت، تسجيل جماعي
--     للأصفار، إسناد جماعي) بتتسجل حدثًا واحدًا مجمّعًا بدل مئات السطور.
--   * أي فشل في التسجيل بيتلغي بصمت جوّه المشغّل: العدّ والحفظ ما بيقفوش
--     أبدًا بسبب سجل النشاط.
-- آمن للتشغيل المتكرر. الأحداث اللي قبل التفعيل مش موجودة في السجل.
-- ============================================================================

create table if not exists public.inventory_activity_events (
  id bigint generated always as identity primary key,
  company_id bigint not null,
  member_id bigint,
  member_name text not null default '',
  kind text not null check (kind in (
    'signin','signout','resume','open','export','count_start','count_save',
    'count_edit','count_delete','assignment','approval','signature',
    'signature_remove','settings','permissions','item_add','item_del')),
  source text not null default 'database' check (source in ('browser','database')),
  subject text not null default '',
  before_value jsonb,
  after_value jsonb,
  device text not null default '',
  client_uuid uuid,
  occurred_at timestamptz not null default now()
);
create unique index if not exists inventory_activity_events_client_uuid_idx
  on public.inventory_activity_events (client_uuid) where client_uuid is not null;
create index if not exists inventory_activity_events_company_time_idx
  on public.inventory_activity_events (company_id, occurred_at desc, id desc);
create index if not exists inventory_activity_events_company_member_idx
  on public.inventory_activity_events (company_id, member_id, occurred_at desc, id desc);

create table if not exists public.inventory_activity_presence (
  company_id bigint not null references public.companies(id) on delete cascade,
  member_id bigint not null references public.members(id) on delete cascade,
  device text not null default '',
  last_seen timestamptz not null default now(),
  primary key (company_id, member_id)
);

alter table public.inventory_activity_events enable row level security;
alter table public.inventory_activity_presence enable row level security;
revoke all on public.inventory_activity_events from public, anon, authenticated;
revoke all on public.inventory_activity_presence from public, anon, authenticated;

-- اسم جهاز مقروء من ترويسة المتصفح (من غير أي بصمة تتبّع)
create or replace function public.inventory_activity_device()
returns text language sql stable security definer set search_path to 'public' as $$
  select case
    when ua ilike '%android%' then 'أندرويد'
    when ua ilike '%iphone%' or ua ilike '%ipad%' then 'آيفون/آيباد'
    when ua ilike '%windows%' then 'ويندوز'
    when ua ilike '%macintosh%' or ua ilike '%mac os%' then 'ماك'
    when ua ilike '%linux%' then 'لينكس'
    else '' end
  from (select coalesce(nullif(current_setting('request.headers', true), '')::json ->> 'user-agent', '') as ua) s
$$;

-- مين صاحب الحركة؟ العضو صاحب الجلسة، أو صاحب التطبيق، أو الاسم المثبت على
-- السجل نفسه (counted_by / signer_name) لو الحركة اتزامنت من جهاز تاني.
create or replace function public.inventory_activity_actor(
  p_company bigint, p_fallback text, p_fallback_first boolean)
returns table(member_id bigint, member_name text, is_system boolean)
language plpgsql stable security definer set search_path to 'public' as $$
declare mid bigint; mname text;
begin
  if p_fallback_first and coalesce(p_fallback, '') <> '' then
    select m.id, m.name into mid, mname from public.members m
     where m.company_id = p_company and m.name = p_fallback order by m.id limit 1;
    if mid is not null then return query select mid, mname, false; return; end if;
  end if;
  mid := public.caller_member();
  if mid is not null then
    select m.name into mname from public.members m
     where m.id = mid and m.company_id = p_company;
    if mname is not null then return query select mid, mname, false; return; end if;
  end if;
  if public.is_owner() then
    return query select null::bigint, 'صاحب التطبيق'::text, false; return;
  end if;
  if coalesce(p_fallback, '') <> '' then
    select m.id, m.name into mid, mname from public.members m
     where m.company_id = p_company and m.name = p_fallback order by m.id limit 1;
    if mid is not null then return query select mid, mname, false; return; end if;
    return query select null::bigint, p_fallback, false; return;
  end if;
  return query select null::bigint, 'النظام'::text, true;
end $$;

create or replace function public.inventory_activity_add(
  p_company bigint, p_member_id bigint, p_member_name text, p_kind text,
  p_subject text, p_before jsonb, p_after jsonb)
returns void language sql security definer set search_path to 'public' as $$
  insert into public.inventory_activity_events
    (company_id, member_id, member_name, kind, source, subject,
     before_value, after_value, device)
  values (p_company, p_member_id, coalesce(p_member_name, ''), p_kind,
          'database', left(coalesce(p_subject, ''), 300), p_before, p_after,
          public.inventory_activity_device())
$$;

-- ----------------------------------------------------------------------------
-- نبض الحضور + أحداث المتصفح. بيرجع true لما العميل يقدر يمسح قائمته.
-- ----------------------------------------------------------------------------
create or replace function public.inventory_activity_touch(p_events jsonb default '[]'::jsonb)
returns boolean language plpgsql security definer set search_path to 'public' as $$
declare
  mid bigint; cid bigint; mname text; ev jsonb; ev_id uuid; ev_kind text; n int := 0;
begin
  mid := public.caller_member();
  if mid is null then return false; end if;
  select m.company_id, m.name into cid, mname from public.members m where m.id = mid;
  if cid is null then return false; end if;
  insert into public.inventory_activity_presence (company_id, member_id, device, last_seen)
  values (cid, mid, public.inventory_activity_device(), now())
  on conflict (company_id, member_id)
  do update set device = excluded.device, last_seen = excluded.last_seen;
  if p_events is null or jsonb_typeof(p_events) <> 'array' then return true; end if;
  for ev in select value from jsonb_array_elements(p_events) loop
    n := n + 1;
    if n > 20 then exit; end if;
    ev_kind := ev ->> 'kind';
    if ev_kind not in ('open','resume','export','count_start') then continue; end if;
    begin ev_id := (ev ->> 'id')::uuid;
    exception when others then continue; end;
    -- سقف يومي لأحداث المتصفح لكل عضو عشان السجل ما يتغرقش بإرسال متكرر
    if (select count(*) from public.inventory_activity_events e
         where e.company_id = cid and e.member_id = mid and e.source = 'browser'
           and e.occurred_at > now() - interval '1 day') >= 300 then
      continue;
    end if;
    insert into public.inventory_activity_events
      (company_id, member_id, member_name, kind, source, subject, device, client_uuid)
    values (cid, mid, mname, ev_kind, 'browser', '',
            public.inventory_activity_device(), ev_id)
    on conflict (client_uuid) where client_uuid is not null do nothing;
  end loop;
  return true;
exception when others then
  return false;
end $$;

-- ----------------------------------------------------------------------------
-- صلاحية قراءة السجل: صاحب التطبيق أو عضو الشركة بصلاحية إدارة الأعضاء/
-- الصلاحيات. غير كده خطأ 42501 (PostgREST بيحوّله 403).
-- ----------------------------------------------------------------------------
create or replace function public.inventory_activity_assert(p_company bigint)
returns void language plpgsql stable security definer set search_path to 'public' as $$
declare mid bigint;
begin
  if public.is_owner() then return; end if;
  mid := public.caller_member();
  if mid is not null
     and exists (select 1 from public.members m
                  where m.id = mid and m.company_id = p_company)
     and (public.caller_has_perm('manageMembers')
          or public.caller_has_perm('managePermissions')) then
    return;
  end if;
  raise exception 'inventory activity: not allowed' using errcode = '42501';
end $$;

create or replace function public.inventory_activity_page(
  p_company bigint, p_member bigint default null, p_kind text default null,
  p_from timestamptz default null, p_to timestamptz default null,
  p_query text default null, p_cursor_at timestamptz default null,
  p_cursor_id bigint default null)
returns table(id bigint, occurred_at timestamptz, member_id bigint,
              member_name text, device text, kind text, source text,
              subject text, before_value jsonb, after_value jsonb)
language plpgsql stable security definer set search_path to 'public' as $$
begin
  perform public.inventory_activity_assert(p_company);
  return query
  select e.id, e.occurred_at, e.member_id, e.member_name, e.device, e.kind,
         e.source, e.subject, e.before_value, e.after_value
    from public.inventory_activity_events e
   where e.company_id = p_company
     and (p_member is null or e.member_id = p_member)
     and (p_kind is null or p_kind = '' or e.kind = p_kind)
     and (p_from is null or e.occurred_at >= p_from)
     and (p_to is null or e.occurred_at < p_to)
     and (p_cursor_at is null or p_cursor_id is null
          or (e.occurred_at, e.id) < (p_cursor_at, p_cursor_id))
     and (coalesce(p_query, '') = '' or position(lower(p_query) in lower(
            e.subject || ' ' || e.member_name || ' ' || e.device || ' ' || e.kind
            || ' ' || coalesce(e.before_value::text, '')
            || ' ' || coalesce(e.after_value::text, ''))) > 0)
   order by e.occurred_at desc, e.id desc
   limit 41;
end $$;

create or replace function public.inventory_activity_actors(p_company bigint)
returns table(member_id bigint, member_name text)
language plpgsql stable security definer set search_path to 'public' as $$
begin
  perform public.inventory_activity_assert(p_company);
  return query
  select a.member_id, max(a.member_name) as member_name from (
    select e.member_id, e.member_name
      from public.inventory_activity_events e
     where e.company_id = p_company and e.member_id is not null
    union all
    select m.id, m.name from public.members m
     where m.company_id = p_company and m.status = 'approved'
  ) a
  group by a.member_id
  order by 2;
end $$;

create or replace function public.inventory_activity_online(p_company bigint)
returns table(member_id bigint, member_name text, device text, last_seen timestamptz)
language plpgsql stable security definer set search_path to 'public' as $$
begin
  perform public.inventory_activity_assert(p_company);
  return query
  select p.member_id, m.name, p.device, p.last_seen
    from public.inventory_activity_presence p
    join public.members m on m.id = p.member_id and m.status = 'approved'
   where p.company_id = p_company
     and p.last_seen > now() - interval '3 minutes'
   order by p.last_seen desc;
end $$;

-- ----------------------------------------------------------------------------
-- مشغّلات الحركات المثبتة. كلها بتبلع أي خطأ: التسجيل ما يوقفش الشغل أبدًا.
-- ----------------------------------------------------------------------------

-- الأصناف: إضافة/حذف/تغيير إسناد (الدفعات الكبيرة حدث مجمّع واحد)
create or replace function public.inv_act_items_insert()
returns trigger language plpgsql security definer set search_path to 'public' as $$
declare r record; a record;
begin
  for r in select company_id, count(*) as n from new_rows group by company_id loop
    select * into a from public.inventory_activity_actor(r.company_id, '', false);
    if a.is_system then continue; end if;
    if r.n > 10 then
      perform public.inventory_activity_add(r.company_id, a.member_id, a.member_name,
        'item_add', 'إضافة ' || r.n || ' صنف (دفعة واحدة)', null, null);
    else
      perform public.inventory_activity_add(r.company_id, a.member_id, a.member_name,
        'item_add', i.name || case when coalesce(i.sku,'') <> '' then ' · ' || i.sku else '' end,
        null, null)
        from new_rows i where i.company_id = r.company_id;
    end if;
  end loop;
  return null;
exception when others then return null;
end $$;

create or replace function public.inv_act_items_delete()
returns trigger language plpgsql security definer set search_path to 'public' as $$
declare r record; a record;
begin
  for r in select company_id, count(*) as n from old_rows group by company_id loop
    select * into a from public.inventory_activity_actor(r.company_id, '', false);
    if a.is_system then continue; end if;
    if r.n > 10 then
      perform public.inventory_activity_add(r.company_id, a.member_id, a.member_name,
        'item_del', 'حذف ' || r.n || ' صنف (دفعة واحدة)', null, null);
    else
      perform public.inventory_activity_add(r.company_id, a.member_id, a.member_name,
        'item_del', i.name || case when coalesce(i.sku,'') <> '' then ' · ' || i.sku else '' end,
        null, null)
        from old_rows i where i.company_id = r.company_id;
    end if;
  end loop;
  return null;
exception when others then return null;
end $$;

create or replace function public.inv_act_items_update()
returns trigger language plpgsql security definer set search_path to 'public' as $$
declare r record; a record;
begin
  for r in
    select n.company_id, count(*) as n
      from new_rows n join old_rows o on o.id = n.id
     where o.assigned_to is distinct from n.assigned_to
     group by n.company_id
  loop
    select * into a from public.inventory_activity_actor(r.company_id, '', false);
    if a.is_system then continue; end if;
    if r.n > 10 then
      perform public.inventory_activity_add(r.company_id, a.member_id, a.member_name,
        'assignment', 'تغيير إسناد ' || r.n || ' صنف (دفعة واحدة)', null, null);
    else
      perform public.inventory_activity_add(r.company_id, a.member_id, a.member_name,
        'assignment',
        n.name || case when coalesce(n.sku,'') <> '' then ' · ' || n.sku else '' end,
        jsonb_build_object('assigned_to', coalesce(o.assigned_to, '')),
        jsonb_build_object('assigned_to', coalesce(n.assigned_to, '')))
        from new_rows n join old_rows o on o.id = n.id
       where n.company_id = r.company_id
         and o.assigned_to is distinct from n.assigned_to;
    end if;
  end loop;
  return null;
exception when others then return null;
end $$;

-- سجلات العدّ: تسجيل/تعديل/حذف/اعتماد (الدفعات الكبيرة حدث مجمّع واحد)
create or replace function public.inv_act_counts_insert()
returns trigger language plpgsql security definer set search_path to 'public' as $$
declare r record; a record; fb text;
begin
  for r in select company_id, count(*) as n from new_rows group by company_id loop
    if r.n > 10 then
      select case when count(distinct counted_by) = 1 then max(counted_by) else '' end
        into fb from new_rows where company_id = r.company_id;
      select * into a from public.inventory_activity_actor(r.company_id, coalesce(fb, ''), true);
      perform public.inventory_activity_add(r.company_id, a.member_id, a.member_name,
        'count_save', 'تسجيل عدّ ' || r.n || ' صنف (دفعة واحدة)', null, null);
    else
      for r in select * from new_rows where company_id = r.company_id loop
        select * into a from public.inventory_activity_actor(r.company_id, r.counted_by, true);
        perform public.inventory_activity_add(r.company_id, a.member_id, a.member_name,
          'count_save',
          coalesce((select i.name || case when coalesce(i.sku,'') <> '' then ' · ' || i.sku else '' end
                      from public.items i where i.id = r.item_id), 'صنف #' || r.item_id),
          null, jsonb_build_object('qty', r.counted_qty, 'status', r.status));
      end loop;
    end if;
  end loop;
  return null;
exception when others then return null;
end $$;

create or replace function public.inv_act_counts_update()
returns trigger language plpgsql security definer set search_path to 'public' as $$
declare r record; a record; total int;
begin
  select count(*) into total
    from new_rows n join old_rows o on o.id = n.id
   where (o.status <> 'rejected' and n.status = 'rejected')
      or (o.status is distinct from n.status and n.status = 'approved')
      or o.counted_qty is distinct from n.counted_qty
      or o.created_at is distinct from n.created_at;
  if total = 0 then return null; end if;
  if total > 10 then
    for r in
      select n.company_id, k.kind, count(*) as n,
             case when count(distinct n.counted_by) = 1 then max(n.counted_by) else '' end as fb
        from new_rows n join old_rows o on o.id = n.id
        cross join lateral (select case
          when o.status <> 'rejected' and n.status = 'rejected' then 'count_delete'
          when o.status is distinct from n.status and n.status = 'approved' then 'approval'
          when o.counted_qty is distinct from n.counted_qty
            or o.created_at is distinct from n.created_at then 'count_edit'
          end as kind) k
       where k.kind is not null
       group by n.company_id, k.kind
    loop
      select * into a from public.inventory_activity_actor(r.company_id, coalesce(r.fb, ''), false);
      perform public.inventory_activity_add(r.company_id, a.member_id, a.member_name, r.kind,
        case r.kind
          when 'count_delete' then 'حذف / إلغاء عدّ ' || r.n || ' صنف (دفعة واحدة)'
          when 'approval' then 'اعتماد عدّ ' || r.n || ' صنف (دفعة واحدة)'
          else 'تعديل عدّ ' || r.n || ' صنف (دفعة واحدة)' end,
        null, null);
    end loop;
  else
    for r in
      select n.company_id, n.item_id, n.counted_by, k.kind,
             o.counted_qty as old_qty, o.status as old_status,
             n.counted_qty as new_qty, n.status as new_status
        from new_rows n join old_rows o on o.id = n.id
        cross join lateral (select case
          when o.status <> 'rejected' and n.status = 'rejected' then 'count_delete'
          when o.status is distinct from n.status and n.status = 'approved' then 'approval'
          when o.counted_qty is distinct from n.counted_qty
            or o.created_at is distinct from n.created_at then 'count_edit'
          end as kind) k
       where k.kind is not null
    loop
      select * into a from public.inventory_activity_actor(r.company_id, r.counted_by, false);
      perform public.inventory_activity_add(r.company_id, a.member_id, a.member_name, r.kind,
        coalesce((select i.name || case when coalesce(i.sku,'') <> '' then ' · ' || i.sku else '' end
                    from public.items i where i.id = r.item_id), 'صنف #' || r.item_id),
        jsonb_build_object('qty', r.old_qty, 'status', r.old_status),
        case when r.kind = 'count_delete' then null
             else jsonb_build_object('qty', r.new_qty, 'status', r.new_status) end);
    end loop;
  end if;
  return null;
exception when others then return null;
end $$;

create or replace function public.inv_act_counts_delete()
returns trigger language plpgsql security definer set search_path to 'public' as $$
declare r record; a record; fb text;
begin
  for r in select company_id, count(*) as n from old_rows group by company_id loop
    if r.n > 10 then
      select case when count(distinct counted_by) = 1 then max(counted_by) else '' end
        into fb from old_rows where company_id = r.company_id;
      select * into a from public.inventory_activity_actor(r.company_id, coalesce(fb, ''), false);
      perform public.inventory_activity_add(r.company_id, a.member_id, a.member_name,
        'count_delete', 'حذف / إلغاء عدّ ' || r.n || ' صنف (دفعة واحدة)', null, null);
    else
      for r in select * from old_rows where company_id = r.company_id loop
        select * into a from public.inventory_activity_actor(r.company_id, r.counted_by, false);
        perform public.inventory_activity_add(r.company_id, a.member_id, a.member_name,
          'count_delete',
          coalesce((select i.name || case when coalesce(i.sku,'') <> '' then ' · ' || i.sku else '' end
                      from public.items i where i.id = r.item_id), 'صنف #' || r.item_id),
          jsonb_build_object('qty', r.counted_qty, 'status', r.status), null);
      end loop;
    end if;
  end loop;
  return null;
exception when others then return null;
end $$;

-- باقي الجداول سطرًا بسطر: الأعضاء (دخول/خروج/صلاحيات/اعتماد/إسناد)،
-- التوقيعات، الشركات والإعدادات والمخازن والقطاعات ومجموعات العدّ والأدوار.
create or replace function public.inv_act_row()
returns trigger language plpgsql security definer set search_path to 'public' as $$
declare
  jo jsonb := case when tg_op = 'INSERT' then null else to_jsonb(old) end;
  jn jsonb := case when tg_op = 'DELETE' then null else to_jsonb(new) end;
  j jsonb := coalesce(jn, jo);
  cid bigint;
  a record;
  kind text;
  subject text;
  before_v jsonb;
  after_v jsonb;
begin
  cid := case when tg_table_name = 'companies' then (j ->> 'id')::bigint
              else (j ->> 'company_id')::bigint end;
  if cid is null then return coalesce(new, old); end if;

  if tg_table_name = 'members' then
    if tg_op = 'UPDATE'
       and coalesce(jo ->> 'session_token_hash', '') is distinct from coalesce(jn ->> 'session_token_hash', '') then
      if coalesce(jn ->> 'session_token_hash', '') <> '' then
        perform public.inventory_activity_add(cid, (jn ->> 'id')::bigint, jn ->> 'name',
          'signin', '', null, null);
      else
        delete from public.inventory_activity_presence
         where company_id = cid and member_id = (jo ->> 'id')::bigint;
        perform public.inventory_activity_add(cid, (jo ->> 'id')::bigint, jo ->> 'name',
          'signout', '', null, null);
      end if;
      return new;
    end if;
    select * into a from public.inventory_activity_actor(cid, '', false);
    if a.is_system then return coalesce(new, old); end if;
    if tg_op = 'INSERT' or tg_op = 'DELETE' then
      kind := 'permissions'; subject := j ->> 'name';
    elsif (jo ->> 'role') is distinct from (jn ->> 'role')
       or (jo ->> 'roles') is distinct from (jn ->> 'roles')
       or (jo ->> 'perm_overrides') is distinct from (jn ->> 'perm_overrides') then
      kind := 'permissions'; subject := jn ->> 'name';
    elsif (jo ->> 'status') is distinct from (jn ->> 'status') then
      kind := 'approval'; subject := jn ->> 'name';
      before_v := jsonb_build_object('status', jo ->> 'status');
      after_v := jsonb_build_object('status', jn ->> 'status');
    elsif (jo ->> 'warehouse_id') is distinct from (jn ->> 'warehouse_id') then
      kind := 'assignment'; subject := jn ->> 'name';
      before_v := jsonb_build_object('assigned_to', coalesce(
        (select w.name from public.warehouses w where w.id = (jo ->> 'warehouse_id')::bigint), ''));
      after_v := jsonb_build_object('assigned_to', coalesce(
        (select w.name from public.warehouses w where w.id = (jn ->> 'warehouse_id')::bigint), ''));
    else
      return new;
    end if;
    perform public.inventory_activity_add(cid, a.member_id, a.member_name, kind,
      subject, before_v, after_v);
    return coalesce(new, old);
  end if;

  if tg_table_name = 'signatures' then
    select * into a from public.inventory_activity_actor(
      cid, j ->> 'signer_name', tg_op = 'INSERT');
    perform public.inventory_activity_add(cid, a.member_id, a.member_name,
      case when tg_op = 'INSERT' then 'signature' else 'signature_remove' end,
      coalesce(j ->> 'signer_name', '')
        || case when coalesce(j ->> 'role', '') <> '' then ' · ' || (j ->> 'role') else '' end,
      null, null);
    return coalesce(new, old);
  end if;

  select * into a from public.inventory_activity_actor(cid, '', false);
  if a.is_system then return coalesce(new, old); end if;

  if tg_table_name = 'companies' then
    if tg_op = 'UPDATE' and (jo - 'reminder_seen') is not distinct from (jn - 'reminder_seen') then
      return new;
    end if;
    kind := 'settings'; subject := j ->> 'name';
  elsif tg_table_name = 'company_settings' then
    kind := 'settings'; subject := 'إعدادات الشركة';
  elsif tg_table_name = 'warehouses' then
    subject := j ->> 'name';
    if tg_op = 'UPDATE' and (jo ->> 'status') is distinct from (jn ->> 'status') then
      kind := case
        when (jn ->> 'status') = 'done' then 'approval'
        when (jn ->> 'status') = 'active' and (jo ->> 'status') in ('scheduled','paused')
          then 'count_start'
        else 'settings' end;
      before_v := jsonb_build_object('status', jo ->> 'status');
      after_v := jsonb_build_object('status', jn ->> 'status');
    elsif tg_op = 'UPDATE'
      and (jo ->> 'name') is not distinct from (jn ->> 'name')
      and (jo ->> 'planned_date') is not distinct from (jn ->> 'planned_date')
      and (jo ->> 'planned_time') is not distinct from (jn ->> 'planned_time')
      and (jo ->> 'work_mode') is not distinct from (jn ->> 'work_mode')
      and (jo ->> 'division_id') is not distinct from (jn ->> 'division_id') then
      return new;
    else
      kind := 'settings';
    end if;
  elsif tg_table_name = 'divisions' then
    kind := 'settings'; subject := j ->> 'name';
  elsif tg_table_name = 'count_groups' then
    kind := 'assignment'; subject := j ->> 'name';
  elsif tg_table_name = 'role_permissions' then
    kind := 'permissions'; subject := j ->> 'role';
  elsif tg_table_name = 'custom_roles' then
    kind := 'permissions'; subject := j ->> 'name';
  else
    return coalesce(new, old);
  end if;

  perform public.inventory_activity_add(cid, a.member_id, a.member_name, kind,
    subject, before_v, after_v);
  return coalesce(new, old);
exception when others then
  return coalesce(new, old);
end $$;

drop trigger if exists inv_act_items_insert on public.items;
create trigger inv_act_items_insert after insert on public.items
  referencing new table as new_rows
  for each statement execute function public.inv_act_items_insert();
drop trigger if exists inv_act_items_update on public.items;
create trigger inv_act_items_update after update on public.items
  referencing old table as old_rows new table as new_rows
  for each statement execute function public.inv_act_items_update();
drop trigger if exists inv_act_items_delete on public.items;
create trigger inv_act_items_delete after delete on public.items
  referencing old table as old_rows
  for each statement execute function public.inv_act_items_delete();

drop trigger if exists inv_act_counts_insert on public.count_records;
create trigger inv_act_counts_insert after insert on public.count_records
  referencing new table as new_rows
  for each statement execute function public.inv_act_counts_insert();
drop trigger if exists inv_act_counts_update on public.count_records;
create trigger inv_act_counts_update after update on public.count_records
  referencing old table as old_rows new table as new_rows
  for each statement execute function public.inv_act_counts_update();
drop trigger if exists inv_act_counts_delete on public.count_records;
create trigger inv_act_counts_delete after delete on public.count_records
  referencing old table as old_rows
  for each statement execute function public.inv_act_counts_delete();

drop trigger if exists inv_act_members on public.members;
create trigger inv_act_members after insert or update or delete on public.members
  for each row execute function public.inv_act_row();
drop trigger if exists inv_act_signatures on public.signatures;
create trigger inv_act_signatures after insert or delete on public.signatures
  for each row execute function public.inv_act_row();
drop trigger if exists inv_act_companies on public.companies;
create trigger inv_act_companies after insert or update on public.companies
  for each row execute function public.inv_act_row();
drop trigger if exists inv_act_company_settings on public.company_settings;
create trigger inv_act_company_settings after insert or update or delete on public.company_settings
  for each row execute function public.inv_act_row();
drop trigger if exists inv_act_warehouses on public.warehouses;
create trigger inv_act_warehouses after insert or update or delete on public.warehouses
  for each row execute function public.inv_act_row();
drop trigger if exists inv_act_divisions on public.divisions;
create trigger inv_act_divisions after insert or update or delete on public.divisions
  for each row execute function public.inv_act_row();
drop trigger if exists inv_act_count_groups on public.count_groups;
create trigger inv_act_count_groups after insert or update or delete on public.count_groups
  for each row execute function public.inv_act_row();
drop trigger if exists inv_act_role_permissions on public.role_permissions;
create trigger inv_act_role_permissions after insert or update or delete on public.role_permissions
  for each row execute function public.inv_act_row();
drop trigger if exists inv_act_custom_roles on public.custom_roles;
create trigger inv_act_custom_roles after insert or update or delete on public.custom_roles
  for each row execute function public.inv_act_row();

revoke execute on function public.inventory_activity_device() from public, anon, authenticated;
revoke execute on function public.inventory_activity_actor(bigint, text, boolean) from public, anon, authenticated;
revoke execute on function public.inventory_activity_add(bigint, bigint, text, text, text, jsonb, jsonb) from public, anon, authenticated;
revoke execute on function public.inventory_activity_assert(bigint) from public, anon, authenticated;
revoke execute on function public.inv_act_items_insert() from public, anon, authenticated;
revoke execute on function public.inv_act_items_update() from public, anon, authenticated;
revoke execute on function public.inv_act_items_delete() from public, anon, authenticated;
revoke execute on function public.inv_act_counts_insert() from public, anon, authenticated;
revoke execute on function public.inv_act_counts_update() from public, anon, authenticated;
revoke execute on function public.inv_act_counts_delete() from public, anon, authenticated;
revoke execute on function public.inv_act_row() from public, anon, authenticated;

grant execute on function public.inventory_activity_touch(jsonb) to anon, authenticated;
grant execute on function public.inventory_activity_page(bigint, bigint, text, timestamptz, timestamptz, text, timestamptz, bigint) to anon, authenticated;
grant execute on function public.inventory_activity_actors(bigint) to anon, authenticated;
grant execute on function public.inventory_activity_online(bigint) to anon, authenticated;
