-- V620: قفل help_recipients — الجدول المقفول company_help_recipients + دالتين + نسخ القيم.
-- من غير أي drop column: companies.help_recipients فاضل زي ما هو.
-- الرجوع: supabase/rollback-help-recipients-v620.sql
begin;

create table if not exists public.company_help_recipients (
  company_id bigint not null references public.companies(id) on delete cascade,
  name text not null,
  created_at bigint not null default (extract(epoch from now())*1000)::bigint,
  primary key (company_id, name)
);

alter table public.company_help_recipients enable row level security;
-- مفيش أي policy: الجدول مقفول تمامًا على anon و authenticated — القراءة والكتابة بس من الدالتين.

create or replace function public.get_company_help_recipients(p_code text)
returns text[]
language sql stable security definer set search_path to 'public' as $function$
  select coalesce(array_agg(r.name order by r.name), '{}'::text[])
  from public.company_help_recipients r
  join public.companies c on c.id = r.company_id
  where coalesce(btrim(p_code), '') <> ''
    and upper(btrim(coalesce(c.code, ''))) = upper(btrim(p_code));
$function$;

create or replace function public.set_company_help_recipients(p_code text, p_names text[])
returns boolean
language plpgsql security definer set search_path to 'public' as $function$
declare cid bigint;
begin
  if coalesce(btrim(p_code), '') = '' then return false; end if;
  select id into cid from public.companies
   where upper(btrim(coalesce(code, ''))) = upper(btrim(p_code)) limit 1;
  if cid is null then return false; end if;
  delete from public.company_help_recipients where company_id = cid;
  insert into public.company_help_recipients(company_id, name)
  select distinct cid, btrim(x) from unnest(coalesce(p_names, '{}'::text[])) as x
   where coalesce(btrim(x), '') <> ''
  on conflict do nothing;
  return true;
end $function$;

grant execute on function public.get_company_help_recipients(text) to anon, authenticated;
grant execute on function public.set_company_help_recipients(text, text[]) to anon, authenticated;

-- نسخ القيم الموجودة من companies.help_recipients (نص JSON) — قراءة بس من العمود القديم
insert into public.company_help_recipients(company_id, name)
select c.id, btrim(x)
from public.companies c
cross join lateral jsonb_array_elements_text(
  case when coalesce(c.help_recipients, '') ~ '^\s*\['
       then coalesce(nullif(c.help_recipients, ''), '[]')::jsonb
       else '[]'::jsonb end) as x
where coalesce(btrim(x), '') <> ''
on conflict do nothing;

commit;
