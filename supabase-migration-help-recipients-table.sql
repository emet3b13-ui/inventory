-- V435 (تحضير) — نقل مستلمي طلبات المساعدة لجدول مقفول
-- الهدف: صف الشركة المكشوف (اللي أي حد معاه كود الشركة يقدر يقراه) ميبقاش فيه أسماء أشخاص.
-- ⚠️ مش بينفذ أي حذف: عمود companies.help_recipients بيفضل موجود لحد ما كل الأجهزة تاخد النسخة الجديدة.
-- آمن للتشغيل المتكرر.

create table if not exists public.company_help_recipients (
  company_id bigint primary key,
  names jsonb not null default '[]'::jsonb,
  updated_at bigint not null default 0
);
alter table public.company_help_recipients enable row level security;
revoke all on public.company_help_recipients from anon, authenticated;

create or replace function public.get_company_help_recipients(p_code text)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_cid bigint;
  v_names jsonb;
begin
  select id into v_cid from public.companies where upper(trim(code)) = upper(trim(coalesce(p_code,'')));
  if v_cid is null then return '[]'::jsonb; end if;
  select names into v_names from public.company_help_recipients where company_id = v_cid;
  if v_names is null then
    -- احتياطي لحد ما العمود يتشال: نقرا القيمة القديمة مرة واحدة لو الجدول لسه فاضي للشركة دي
    begin
      select coalesce(nullif(help_recipients,'')::jsonb, '[]'::jsonb) into v_names
        from public.companies where id = v_cid;
    exception when others then v_names := '[]'::jsonb;
    end;
  end if;
  return coalesce(v_names, '[]'::jsonb);
end $$;
grant execute on function public.get_company_help_recipients(text) to anon, authenticated;

create or replace function public.set_company_help_recipients(p_code text, p_names jsonb)
returns boolean
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_cid bigint;
begin
  select id into v_cid from public.companies where upper(trim(code)) = upper(trim(coalesce(p_code,'')));
  if v_cid is null then return false; end if;
  insert into public.company_help_recipients(company_id, names, updated_at)
  values (v_cid, coalesce(p_names, '[]'::jsonb), (extract(epoch from now())*1000)::bigint)
  on conflict (company_id) do update set names = excluded.names, updated_at = excluded.updated_at;
  return true;
end $$;
grant execute on function public.set_company_help_recipients(text, jsonb) to anon, authenticated;

-- نسخ القيم الموجودة مرة واحدة (من غير أي تعديل على العمود القديم)
insert into public.company_help_recipients(company_id, names, updated_at)
select id,
       coalesce(nullif(help_recipients,'')::jsonb, '[]'::jsonb),
       (extract(epoch from now())*1000)::bigint
  from public.companies
 where coalesce(help_recipients,'') <> ''
on conflict (company_id) do nothing;
