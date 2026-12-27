-- V300 — صفحة العملاء أوتوماتيك لكل شركة جديدة + أرقام لوحة «إدارة المحلات»
-- إضافي فقط: مفيش أي تعديل على بيانات موجودة، ومفيش backfill، ومفيش لمس لأي شركة قديمة (ولا سيجما).
-- الملف ده لازم يتشغّل مرة واحدة على production. مبيتمسحش أي حاجة.

-- ============ ١) تحويل اسم الشركة العربي لحروف لاتينية ============
create or replace function public.cu_slugify(p_name text) returns text
language plpgsql immutable as $fn$
declare
  s text := coalesce(p_name,'');
  r text := '';
  ch text; m text; i int;
  mp jsonb := '{"ا":"a","أ":"a","إ":"a","آ":"a","ب":"b","ت":"t","ث":"th","ج":"j","ح":"h","خ":"kh","د":"d","ذ":"dh","ر":"r","ز":"z","س":"s","ش":"sh","ص":"s","ض":"d","ط":"t","ظ":"z","ع":"a","غ":"gh","ف":"f","ق":"q","ك":"k","ل":"l","م":"m","ن":"n","ه":"h","و":"w","ي":"y","ى":"a","ة":"h","ؤ":"w","ئ":"y","ء":"","ﻻ":"la","َ":"","ُ":"","ِ":"","ّ":"","ْ":"","ً":"","ٌ":"","ٍ":"","ـ":""}'::jsonb;
begin
  for i in 1..length(s) loop
    ch := substr(s,i,1);
    if mp ? ch then m := mp->>ch; else m := ch; end if;
    r := r || m;
  end loop;
  r := lower(r);
  r := regexp_replace(r, '[^a-z0-9]+', '-', 'g');
  r := regexp_replace(r, '^-+|-+$', '', 'g');
  r := left(r, 40);
  r := regexp_replace(r, '-+$', '', 'g');
  return r;
end $fn$;

-- ============ ٢) ضمان إن الرابط مش مستخدم قبل كده (وبنضيف -2 و-3 لو مكرر) ============
create or replace function public.cu_slug_free(p_base text) returns text
language plpgsql stable as $fn$
declare base text := coalesce(nullif(p_base,''),''); n int := 1; cand text;
begin
  if length(base) < 3 then
    base := 'shop-' || substr(md5(random()::text), 1, 5);
  end if;
  base := left(base, 40);
  cand := base;
  while exists (select 1 from public.cu_shops where slug = cand) loop
    n := n + 1;
    cand := left(base, 40 - (length(n::text) + 1)) || '-' || n::text;
  end loop;
  return cand;
end $fn$;

-- ============ ٣) شكل الصفحة حسب نشاط الشركة (نفس اللي المحرر بيعمله) ============
create or replace function public.cu_kind_for(p_bt text) returns text
language sql immutable as $fn$
  select case lower(coalesce(p_bt,''))
    when 'gold' then 'gold'
    when 'pharmacy' then 'pharmacy'
    when 'company' then 'company'
    when 'factory' then 'company'
    when 'workshop' then 'booking'
    else 'orders'
  end;
$fn$;

-- ============ ٤) أول ما شركة جديدة تتسجل: صفحة عملاء مفتوحة برابط متولّد ============
create or replace function public.cu_shop_autocreate() returns trigger
language plpgsql security definer set search_path = public as $fn$
begin
  insert into public.cu_shops (company_id, slug, kind, title, enabled, listed)
  values (
    new.id,
    public.cu_slug_free(public.cu_slugify(new.name)),
    public.cu_kind_for(new.business_type),
    coalesce(new.name, ''),
    true,    -- الصفحة مفتوحة للعملاء
    false    -- مش ظاهرة في «دوّر على محل» لحد ما صاحبها يطلب
  )
  on conflict (company_id) do nothing;
  return new;
end $fn$;

-- الصفحة بتتعمل وقت الموافقة/التفعيل، مش وقت التسجيل:
-- شركة لسه مستنية تفعيل ملهاش صفحة، وأول ما تتوافق بتاخد لينك على طول.
drop trigger if exists cu_shop_autocreate_trg on public.companies;
create trigger cu_shop_autocreate_trg
  after insert on public.companies
  for each row when (new.active = 1)
  execute function public.cu_shop_autocreate();

drop trigger if exists cu_shop_activate_trg on public.companies;
create trigger cu_shop_activate_trg
  after update on public.companies
  for each row when (new.active = 1 and old.active is distinct from new.active)
  execute function public.cu_shop_autocreate();

-- ============ ٥) عدّاد زيارات لصفحة المحل (الرقم الوحيد اللي مش موجود في الداتا) ============
create table if not exists public.cu_visits (
  id bigserial primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  day date not null,
  hour int not null,
  created_at timestamptz not null default now()
);
alter table public.cu_visits enable row level security;
create index if not exists cu_visits_company_day_idx on public.cu_visits (company_id, day);

create or replace function public.cu_visit(p_slug text) returns void
language plpgsql security definer set search_path = public as $fn$
declare s public.cu_shops; t timestamptz := now();
begin
  select x.* into s from public.cu_shops x
    join public.companies c on c.id = x.company_id
   where x.slug = lower(trim(coalesce(p_slug,''))) and x.enabled and c.active = 1;
  if s.company_id is null then return; end if;
  insert into public.cu_visits (company_id, day, hour)
  values (s.company_id, (t at time zone 'Africa/Cairo')::date, extract(hour from (t at time zone 'Africa/Cairo'))::int);
end $fn$;
grant execute on function public.cu_visit(text) to anon, authenticated;

-- ============ ٦) أرقام لوحة «إدارة المحلات» ============
create or replace function public.cu_shop_stats(p_slug text, p_days int default 30)
returns jsonb
language plpgsql security definer set search_path = public as $fn$
declare
  s public.cu_shops; ctx record; since timestamptz; boss boolean; res jsonb;
begin
  select x.* into s from public.cu_shops x where x.slug = lower(trim(coalesce(p_slug,'')));
  if s.company_id is null then raise exception 'الصفحة مش موجودة'; end if;

  select * into ctx from public.cu_staff_ctx();
  if ctx.cid is null or ctx.cid <> s.company_id then
    raise exception 'الصفحة دي مش تابعة لشركتك';
  end if;
  boss := coalesce(ctx.boss, false);
  p_days := greatest(1, least(coalesce(p_days,30), 365));
  since := now() - (p_days || ' days')::interval;

  select jsonb_build_object(
    'days', p_days,
    'slug', s.slug,
    'visits', (select count(*) from public.cu_visits v where v.company_id = s.company_id and v.created_at >= since),
    'visits_by_day', coalesce((select jsonb_agg(jsonb_build_object('d', d, 'n', n) order by d)
        from (select v.day as d, count(*) as n from public.cu_visits v
               where v.company_id = s.company_id and v.created_at >= since group by 1) x), '[]'::jsonb),
    'visits_by_hour', coalesce((select jsonb_agg(jsonb_build_object('h', h, 'n', n) order by h)
        from (select v.hour as h, count(*) as n from public.cu_visits v
               where v.company_id = s.company_id and v.created_at >= since group by 1) x), '[]'::jsonb),
    'requests', (select count(*) from public.cu_requests r where r.company_id = s.company_id and r.created_at >= since),
    'by_kind', coalesce((select jsonb_object_agg(kind, n) from
        (select r.kind, count(*) n from public.cu_requests r
          where r.company_id = s.company_id and r.created_at >= since group by 1) x), '{}'::jsonb),
    'by_status', coalesce((select jsonb_object_agg(status, n) from
        (select r.status, count(*) n from public.cu_requests r
          where r.company_id = s.company_id and r.created_at >= since group by 1) x), '{}'::jsonb),
    'top_services', coalesce((select jsonb_agg(jsonb_build_object('name', name, 'n', n) order by n desc)
        from (select coalesce(nullif(trim(r.service),''), 'خدمة') as name, count(*) n
                from public.cu_requests r
               where r.company_id = s.company_id and r.created_at >= since and coalesce(r.service,'') <> ''
               group by 1 order by 2 desc limit 8) x), '[]'::jsonb),
    'top_items', coalesce((select jsonb_agg(jsonb_build_object('name', name, 'qty', q, 'n', n) order by n desc)
        from (select ln->>'name' as name, sum(case when (ln->>'qty') ~ '^[0-9]+([.][0-9]+)?$' then (ln->>'qty')::numeric else 1 end) as q, count(*) n
                from public.cu_requests r, lateral jsonb_array_elements(coalesce(r.lines,'[]'::jsonb)) ln
               where r.company_id = s.company_id and r.created_at >= since
               group by 1 order by 3 desc limit 8) x), '[]'::jsonb),
    'busy_days', coalesce((select jsonb_agg(jsonb_build_object('d', d, 'n', n) order by n desc)
        from (select to_char(r.created_at at time zone 'Africa/Cairo', 'Dy') as d, count(*) n
                from public.cu_requests r
               where r.company_id = s.company_id and r.created_at >= since group by 1) x), '[]'::jsonb),
    'busy_hours', coalesce((select jsonb_agg(jsonb_build_object('h', h, 'n', n) order by h)
        from (select extract(hour from (r.created_at at time zone 'Africa/Cairo'))::int as h, count(*) n
                from public.cu_requests r
               where r.company_id = s.company_id and r.created_at >= since group by 1) x), '[]'::jsonb),
    'customers_total', (select count(distinct l.customer_id) from public.cu_links l where l.company_id = s.company_id),
    'customers_new', (select count(*) from
        (select r.customer_id, min(r.created_at) f from public.cu_requests r
          where r.company_id = s.company_id and r.customer_id is not null group by 1) c
        where c.f >= since),
    'customers_returning', (select count(*) from
        (select r.customer_id, min(r.created_at) f, count(*) n from public.cu_requests r
          where r.company_id = s.company_id and r.customer_id is not null group by 1) c
        where c.f < since and c.n > 1),
    'reviews', (select count(*) from public.cu_after a join public.cu_requests r on r.id = a.request_id
                 where r.company_id = s.company_id and a.created_at >= since),
    'stars', (select round(avg(a.stars)::numeric, 2) from public.cu_after a join public.cu_requests r on r.id = a.request_id
               where r.company_id = s.company_id and a.created_at >= since),
    'money', case when boss then
        coalesce((select jsonb_build_object(
            'orders', count(*) filter (where r.kind <> 'booking'),
            'orders_total', coalesce(sum(r.total) filter (where r.kind <> 'booking'), 0),
            'bookings', count(*) filter (where r.kind = 'booking'),
            'bookings_total', coalesce(sum(r.total) filter (where r.kind = 'booking'), 0))
          from public.cu_requests r
          where r.company_id = s.company_id and r.created_at >= since and coalesce(r.status,'') <> 'cancelled'), '{}'::jsonb)
      else null end
  ) into res;
  return res;
end $fn$;
grant execute on function public.cu_shop_stats(text, int) to anon, authenticated;
