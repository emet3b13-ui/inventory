-- V301 — ستايل صفحة المحل واتجاهها بيتخزنوا لكل محل في الداتا (مش على الجهاز)
-- إضافي فقط: عمودين بقيمة افتراضية، قيدين، ودالتين. مفيش أي تعديل على بيانات موجودة،
-- ومفيش backfill، وصالون كاين ورابطه وكل إعداداته بيفضلوا زي ما هما (القيمة الافتراضية = الشكل الحالي).

alter table public.cu_shops add column if not exists theme text not null default 'warm';
alter table public.cu_shops add column if not exists page_style text not null default 'hero';

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'cu_shops_theme_check') then
    alter table public.cu_shops add constraint cu_shops_theme_check
      check (theme in ('warm','night','chic','graphic'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'cu_shops_page_style_check') then
    alter table public.cu_shops add constraint cu_shops_page_style_check
      check (page_style in ('hero','catalogue','menu'));
  end if;
end $$;

-- قراءة عامة: بتستخدمها صفحة العميل عشان تعرف شكل المحل
create or replace function public.cu_look(p_slug text) returns jsonb
language sql security definer set search_path = public as $fn$
  select jsonb_build_object('theme', x.theme, 'style', x.page_style, 'v', extract(epoch from x.updated_at)::bigint)
  from public.cu_shops x
  join public.companies c on c.id = x.company_id
  where x.slug = lower(trim(coalesce(p_slug, ''))) and x.enabled and c.active = 1;
$fn$;
grant execute on function public.cu_look(text) to anon, authenticated;

-- كتابة: المدير بس، ولشركته بس
create or replace function public.cu_look_set(p_slug text, p_theme text default null, p_style text default null)
returns jsonb
language plpgsql security definer set search_path = public as $fn$
declare s public.cu_shops; ctx record;
begin
  select x.* into s from public.cu_shops x where x.slug = lower(trim(coalesce(p_slug, '')));
  if s.company_id is null then raise exception 'الصفحة مش موجودة'; end if;
  select * into ctx from public.cu_staff_ctx();
  if ctx.cid is null or ctx.cid <> s.company_id then raise exception 'الصفحة دي مش تابعة لشركتك'; end if;
  if not coalesce(ctx.boss, false) then raise exception 'التعديل للمدير بس'; end if;
  update public.cu_shops set
    theme = coalesce(nullif(p_theme, ''), theme),
    page_style = coalesce(nullif(p_style, ''), page_style),
    updated_at = now()
  where company_id = s.company_id
  returning * into s;
  return jsonb_build_object('theme', s.theme, 'style', s.page_style);
end $fn$;
grant execute on function public.cu_look_set(text, text, text) to anon, authenticated;
