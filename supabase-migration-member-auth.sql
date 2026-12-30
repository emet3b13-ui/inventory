-- دخول الأعضاء بالموبايل وكلمة السر أو جوجل/فيسبوك — إضافة فقط، مفيش تعديل على أي جدول أو دالة قديمة.
-- ممنوع يتشغل على القاعدة الحقيقية من غير موافقة صاحب التطبيق.
begin;

create table if not exists public.member_auth (
  member_id     bigint primary key references public.members(id) on delete cascade,
  phone         text not null unique,
  password_hash text not null default '',
  provider_uid  text unique,
  attempts      int not null default 0,
  locked_until  timestamptz,
  created_at    timestamptz not null default now()
);
alter table public.member_auth enable row level security;
revoke all on public.member_auth from anon, authenticated;

create or replace function public.auth_norm_phone(p text) returns text
language sql immutable set search_path = pg_catalog as $$
  select substring(regexp_replace(coalesce(p,''), '\D', '', 'g') from '^(?:0020|20|0)?(1[0125][0-9]{8})$')
$$;

create or replace function public.auth_new_session(p_member bigint) returns jsonb
language plpgsql security definer set search_path = public as $$
declare tok text; m record;
begin
  select mm.status, mm.name, c.code, c.active into m
    from public.members mm join public.companies c on c.id = mm.company_id where mm.id = p_member;
  if m.status = 'pending' then return jsonb_build_object('status','pending'); end if;
  if m.status is distinct from 'approved' or m.active <> 1 then return jsonb_build_object('status','inactive'); end if;
  tok := encode(extensions.gen_random_bytes(32), 'hex');
  update public.members set session_token_hash = public.member_token_digest(tok),
    session_token_expires = (extract(epoch from now()) * 1000)::bigint + 2592000000
    where id = p_member;
  return jsonb_build_object('status','ok','code',m.code,'member_id',p_member,'name',m.name,'token',tok);
end $$;
revoke all on function public.auth_new_session(bigint) from public, anon, authenticated;

create or replace function public.auth_login(p_phone text, p_password text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a public.member_auth%rowtype;
begin
  select * into a from public.member_auth where phone = public.auth_norm_phone(p_phone) for update;
  if not found then return jsonb_build_object('status','bad'); end if;
  if a.locked_until > now() then return jsonb_build_object('status','locked'); end if;
  if a.password_hash = '' or a.password_hash <> extensions.crypt(coalesce(p_password,''), a.password_hash) then
    update public.member_auth set
      attempts = case when attempts >= 7 then 0 else attempts + 1 end,
      locked_until = case when attempts >= 7 then now() + interval '15 minutes' else locked_until end
      where member_id = a.member_id;
    return jsonb_build_object('status','bad');
  end if;
  update public.member_auth set attempts = 0, locked_until = null where member_id = a.member_id;
  return public.auth_new_session(a.member_id);
end $$;

-- الهوية من جلسة جوجل/فيسبوك نفسها (auth.uid) مش من العميل
create or replace function public.auth_oauth_login() returns jsonb
language plpgsql security definer set search_path = public as $$
declare mid bigint;
begin
  select member_id into mid from public.member_auth where auth.uid() is not null and provider_uid = auth.uid()::text;
  if mid is null then return jsonb_build_object('status','new'); end if;
  return public.auth_new_session(mid);
end $$;

create or replace function public.auth_register(p_name text, p_phone text, p_password text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare cid bigint := public.req_company_id(); ph text := public.auth_norm_phone(p_phone);
  uid text := auth.uid()::text; nm text := btrim(coalesce(p_name,'')); pw text := coalesce(p_password,''); mid bigint;
begin
  if cid is null or not exists (select 1 from public.companies where id = cid and active = 1) then
    return jsonb_build_object('status','nocompany'); end if;
  if nm = '' or length(nm) > 80 then return jsonb_build_object('status','badname'); end if;
  if ph is null then return jsonb_build_object('status','badphone'); end if;
  if (uid is null or pw <> '') and length(pw) < 8 then return jsonb_build_object('status','weak'); end if;
  if exists (select 1 from public.member_auth where phone = ph or provider_uid = uid) then
    return jsonb_build_object('status','taken'); end if;
  if exists (select 1 from public.members where company_id = cid and name = nm) then
    return jsonb_build_object('status','name_taken'); end if;
  -- رقم سري عشوائي عشان محدش يقدر «يعيّن» رقم للحساب ده من قايمة الأسماء
  insert into public.members (company_id, name, role, roles, status, temporary, title, warehouse_id, whatsapp, pin, created_at)
    values (cid, nm, 'counter', '["counter"]', 'pending', 0, '', null, '0' || ph,
      public.new_pin_digest(encode(extensions.gen_random_bytes(16), 'hex')), (extract(epoch from now()) * 1000)::bigint)
    returning id into mid;
  insert into public.member_auth (member_id, phone, password_hash, provider_uid)
    values (mid, ph, case when pw = '' then '' else extensions.crypt(pw, extensions.gen_salt('bf')) end, uid);
  return jsonb_build_object('status','pending');
end $$;

-- عضو داخل فعلًا (بالطريقة القديمة) يربط موبايله و/أو جوجل/فيسبوك
create or replace function public.auth_link(p_phone text, p_password text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare mid bigint := public.caller_member(); ph text := public.auth_norm_phone(p_phone);
  uid text := auth.uid()::text; pw text := coalesce(p_password,'');
begin
  if mid is null then return jsonb_build_object('status','noauth'); end if;
  if ph is null then return jsonb_build_object('status','badphone'); end if;
  if (uid is null or pw <> '') and length(pw) < 8 then return jsonb_build_object('status','weak'); end if;
  if exists (select 1 from public.member_auth where member_id <> mid and (phone = ph or provider_uid = uid)) then
    return jsonb_build_object('status','taken'); end if;
  insert into public.member_auth as a (member_id, phone, password_hash, provider_uid)
    values (mid, ph, case when pw = '' then '' else extensions.crypt(pw, extensions.gen_salt('bf')) end, uid)
  on conflict (member_id) do update set phone = excluded.phone,
    password_hash = case when excluded.password_hash = '' then a.password_hash else excluded.password_hash end,
    provider_uid = coalesce(excluded.provider_uid, a.provider_uid), attempts = 0, locked_until = null;
  return jsonb_build_object('status','ok');
end $$;

create or replace function public.auth_linked() returns boolean
language sql stable security definer set search_path = public as $$
  select public.caller_member() is null or exists (select 1 from public.member_auth where member_id = public.caller_member())
$$;

revoke all on function public.auth_login(text,text), public.auth_oauth_login(), public.auth_register(text,text,text), public.auth_link(text,text), public.auth_linked() from public;
grant execute on function public.auth_login(text,text), public.auth_register(text,text,text), public.auth_link(text,text), public.auth_linked() to anon, authenticated;
grant execute on function public.auth_oauth_login() to authenticated;
commit;
