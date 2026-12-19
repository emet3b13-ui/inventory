-- ============================================================================
-- Inventory — تسجيل الشركات بالموديولات والتجربة من التفعيل (FINAL, reviewed
-- against live schema 2026-12-19, tested on a local restored copy + RLS
-- gates 04). DO NOT RUN until Mahmoud's separate explicit production-SQL
-- approval for THIS file, a fresh verified backup, AND the registration UI
-- is switched to register_company_with_modules in the same release:
-- this file closes direct anon INSERT into public.companies, so the old
-- direct-insert registration screen would stop working if SQL runs alone.
-- Sigma year-end count is untouched: no existing company/module/member row
-- is modified by this file (verified before/after on the local copy).
--
-- Live-schema facts this file is built on (read-only check 2026-12-19):
--  * companies(id identity, code unique, business_type check incl. 'gold',
--    company_kind shop/company/gold, active int, plan trial/basic/pro/
--    business, trial_ends_at bigint ms, founders int, waitlisted int,
--    contact_phone/email, activated_at, module_* legacy flags,
--    modules_version). 4 companies, all founders=0, modules_version
--    Sigma=3 / others=1, company_modules=76 rows (19 x 4).
--  * company_modules PK(company_id,module_key); core must be 'on';
--    trial requires ends_at; source template/manual/migration/trial.
--  * is_owner() = owner header check; company_has_module(id,key,now_ms);
--    company_module_effective_status returns 'off' for inactive company
--    and after ends_at+grace. 60 restrictive module_gate policies live;
--    companies/members/company_modules are NOT gated, so anon registration
--    is not broken by the gates.
--  * companies_registration_guard (BEFORE INSERT) currently overwrites
--    plan/founders/trial_ends_at/waitlisted/active and burns the trial from
--    registration; replaced below with a version that keeps its device/
--    hourly rate limits + registration_log, but trusts the registration
--    RPC (session flag only the RPC can set) so the trial starts at
--    activation, never at registration.
--  * companies_plan_guard (BEFORE UPDATE): plan/trial_ends_at/founders
--    change only when is_owner() — all such updates below are owner RPCs.
--  * Settings single source = app_meta 'app_settings' (foundersLimit/
--    foundersDays/trialDays/weeklyCap, same keys the guard already reads;
--    absent live, so defaults 10/180/30/5 apply) + graceDays default 7.
--    No prices are stored or shown anywhere in this file.
-- Rules (Mahmoud): activity template only; tax_eta locked in every
-- template (in-development, never auto-opened); gold POS locked; trial
-- 180 days for first 10 eligible / 30 after, starting on owner activation
-- day after WhatsApp verification, not registration; weekly cap 5 with
-- waitlist; duplicate mobile refused; inactive company cannot enter;
-- 7-day grace; expiry deletes nothing; existing 4 companies unaffected;
-- idempotency + audit on every mutation.
-- ============================================================================

begin;

-- Preflight: fail loudly instead of half-applying on a different schema.
do $$
begin
  if to_regclass('public.companies') is null
     or to_regclass('public.company_modules') is null
     or to_regclass('public.module_audit_log') is null
     or to_regclass('public.registration_log') is null
     or to_regprocedure('public.is_owner()') is null
     or to_regprocedure('public.company_has_module(bigint,text,bigint)') is null then
    raise exception 'مخطط Inventory المتوقع غير موجود؛ أوقف التشغيل وراجع النسخة الاحتياطية';
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- 0. Config: single source app_meta.app_settings (same keys as the live
--    registration guard). Defaults = Mahmoud's approved numbers.
-- ----------------------------------------------------------------------------
create or replace function public.registration_config()
returns table (trial_days integer, founders_days integer,
               founders_limit integer, weekly_cap integer, grace_days integer)
language plpgsql stable security definer set search_path = public
as $$
declare cfg jsonb := '{}'::jsonb;
begin
  begin
    select coalesce(value::jsonb, '{}'::jsonb) into cfg
    from public.app_meta where key = 'app_settings';
    if cfg is null then cfg := '{}'::jsonb; end if;
  exception when others then cfg := '{}'::jsonb;
  end;
  trial_days     := coalesce(nullif(cfg->>'trialDays','')::integer, 30);
  founders_days  := coalesce(nullif(cfg->>'foundersDays','')::integer, 180);
  founders_limit := coalesce(nullif(cfg->>'foundersLimit','')::integer, 10);
  weekly_cap     := coalesce(nullif(cfg->>'weeklyCap','')::integer, 5);
  grace_days     := coalesce(nullif(cfg->>'graceDays','')::integer, 7);
  if trial_days < 1 then trial_days := 30; end if;
  if founders_days < 1 then founders_days := 180; end if;
  if founders_limit < 0 then founders_limit := 10; end if;
  if weekly_cap < 1 then weekly_cap := 5; end if;
  grace_days := least(greatest(grace_days, 0), 30);
  return next;
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. Registration requests. Proposed template/modules live here (jsonb,
--    dates null) while inactive; company_modules rows materialise only at
--    activation, because a 'trial' row requires ends_at and the trial must
--    not burn before activation.
-- ----------------------------------------------------------------------------
create table if not exists public.registration_requests (
  id bigint generated always as identity primary key,
  company_id bigint references public.companies(id) on delete set null,
  company_name text not null,
  admin_name text not null,
  phone_normalized text not null check (phone_normalized ~ '^01[0125][0-9]{8}$'),
  email text,
  activity_key text not null,
  business_type text not null,
  company_kind text not null check (company_kind in ('company','shop','gold')),
  template_key text not null,
  status text not null check (status in
    ('pending_activation','waitlisted','active','rejected')),
  founders boolean not null default false,
  trial_days integer not null check (trial_days > 0),
  proposed_modules jsonb not null,
  skipped_in_development jsonb not null default '[]'::jsonb,
  warnings jsonb not null default '[]'::jsonb,
  show_public boolean not null default false,
  registered_at bigint not null,
  whatsapp_verified_at bigint,
  whatsapp_verified_by text,
  activated_at bigint,
  trial_ends_at bigint,
  paid_at bigint,
  rejected_at bigint,
  reject_reason text,
  version bigint not null default 1,
  check (status <> 'active' or (activated_at is not null and whatsapp_verified_at is not null)),
  check (trial_ends_at is null or activated_at is null or trial_ends_at > activated_at)
);
alter table public.registration_requests
  add column if not exists show_public boolean not null default false;

-- One live request per mobile. Rejection frees the number for a fresh request.
create unique index if not exists registration_requests_phone_live_idx
  on public.registration_requests (phone_normalized)
  where status <> 'rejected';
create index if not exists registration_requests_status_registered_idx
  on public.registration_requests (status, registered_at);

-- ----------------------------------------------------------------------------
-- 2. Audit + idempotency. Every mutation writes both, atomically.
-- ----------------------------------------------------------------------------
create table if not exists public.registration_audit_log (
  id bigint generated always as identity primary key,
  request_id bigint references public.registration_requests(id) on delete set null,
  company_id bigint,
  actor text not null,
  action text not null,
  idempotency_key text not null,
  before_json jsonb,
  after_json jsonb,
  created_at bigint not null
);
create table if not exists public.registration_idempotency (
  idempotency_key text primary key,
  action text not null,
  request_id bigint,
  result_json jsonb not null,
  created_at bigint not null
);

alter table public.registration_requests enable row level security;
alter table public.registration_audit_log enable row level security;
alter table public.registration_idempotency enable row level security;

drop policy if exists "registration requests owner read" on public.registration_requests;
create policy "registration requests owner read"
  on public.registration_requests for select
  to anon, authenticated using (public.is_owner());
drop policy if exists "registration audit owner read" on public.registration_audit_log;
create policy "registration audit owner read"
  on public.registration_audit_log for select
  to anon, authenticated using (public.is_owner());

revoke all on public.registration_requests from anon, authenticated;
grant select on public.registration_requests to anon, authenticated;
revoke all on public.registration_audit_log from anon, authenticated;
grant select on public.registration_audit_log to anon, authenticated;
revoke all on public.registration_idempotency from anon, authenticated;

-- ----------------------------------------------------------------------------
-- 3. Activity/business_type -> (business_type, company_kind, template).
--    Accepts the 8 onboarding activity keys AND the 12 business_type values
--    the current registration screen sends, so the UI switch is one call.
--    In-development modules (costing, manufacturing, projects_service,
--    tax_eta) are NEVER proposed open: tax_eta is in no template and stays
--    'off' until a separate explicit owner activation after ETA readiness.
--    Gold template has no pos, so gold POS stays locked.
-- ----------------------------------------------------------------------------
create or replace function public.registration_activity_map(p_activity text)
returns table (business_type text, company_kind text, template_key text)
language sql immutable
as $$
  select v.business_type, v.company_kind, v.template_key from (values
    -- onboarding activity keys
    ('warehouse',   'company',     'company', 'stocktake_only'),
    ('shop',        'other',       'shop',    'shop'),
    ('pharmacy',    'pharmacy',    'shop',    'pharmacy'),
    ('gold',        'gold',        'gold',    'gold'),
    ('car_parts',   'car_parts',   'shop',    'car_parts'),
    ('supermarket', 'supermarket', 'shop',    'supermarket'),
    ('factory',     'company',     'company', 'factory'),
    ('services',    'company',     'company', 'services'),
    -- current screen business_type values (least-access template default;
    -- owner can widen the proposal before activation)
    ('company',     'company',     'company', 'stocktake_only'),
    ('clothing',    'clothing',    'shop',    'shop'),
    ('electronics', 'electronics', 'shop',    'shop'),
    ('home_goods',  'home_goods',  'shop',    'shop'),
    ('food_store',  'food_store',  'shop',    'shop'),
    ('workshop',    'workshop',    'shop',    'shop'),
    ('other',       'other',       'shop',    'shop')
  ) v(activity_key, business_type, company_kind, template_key)
  where v.activity_key = p_activity;
$$;

create or replace function public.registration_proposed_modules(
  p_activity text, p_grace_days integer default 7)
returns jsonb
language plpgsql immutable
as $$
declare
  v_template text;
  v_wanted text[];
  v_all text[] := array['core','warehouse','procurement','sales','pos','finance',
    'costing','manufacturing','quality_maintenance','projects_service','hr_payroll',
    'crm_portals','analytics','integrations','tax_eta','pharmacy','gold',
    'car_parts','supermarket'];
  v_in_dev text[] := array['costing','manufacturing','projects_service','tax_eta'];
  v_skipped text[];
  v_assignments jsonb;
begin
  select template_key into v_template
  from public.registration_activity_map(p_activity);
  if v_template is null then
    raise exception 'اختر نشاط الشركة';
  end if;

  v_wanted := case v_template
    when 'stocktake_only' then array['core','warehouse','analytics']
    when 'shop'           then array['core','warehouse','procurement','sales','pos','finance']
    when 'pharmacy'       then array['core','warehouse','procurement','sales','pos','finance','pharmacy']
    when 'gold'           then array['core','warehouse','sales','finance','crm_portals','gold']
    when 'car_parts'      then array['core','warehouse','procurement','sales','pos','finance','car_parts']
    when 'supermarket'    then array['core','warehouse','procurement','sales','pos','finance','supermarket']
    when 'factory'        then array['core','warehouse','procurement','sales','finance','costing','manufacturing','quality_maintenance','hr_payroll','analytics']
    when 'services'       then array['core','projects_service','finance','hr_payroll']
  end;

  select coalesce(array_agg(k), array[]::text[]) into v_skipped
  from unnest(v_wanted) k where k = any (v_in_dev);

  select jsonb_agg(jsonb_build_object(
           'module_key', k,
           'status', case when k = 'core' then 'on'
                          when k = any (v_wanted) and not (k = any (v_in_dev)) then 'trial'
                          else 'off' end,
           'starts_at', null,
           'ends_at', null,
           'grace_days', least(greatest(coalesce(p_grace_days,7),0),30),
           'source', 'trial',
           'template_key', v_template,
           'settings', '{}'::jsonb
         ) order by array_position(v_all, k))
  into v_assignments
  from unnest(v_all) k;

  return jsonb_build_object(
    'template_key', v_template,
    'assignments', v_assignments,
    'skipped_in_development', to_jsonb(v_skipped)
  );
end;
$$;

-- ----------------------------------------------------------------------------
-- 4. Proposal validation (owner review + re-checked at activation).
--    Same guards as live owner_save_company_modules, except trial dates
--    must be null pre-activation and non-core 'on' is refused, so the
--    trial cannot start early or bypass the trial clock.
-- ----------------------------------------------------------------------------
create or replace function public.registration_validate_proposal(
  p_business_type text,
  p_company_kind text,
  p_assignments jsonb
)
returns void
language plpgsql immutable
as $$
begin
  if jsonb_typeof(p_assignments) <> 'array' or jsonb_array_length(p_assignments) <> 19 then
    raise exception 'الموديولات المقترحة يجب أن ترسل الحالة الكاملة للموديولات التسعة عشر';
  end if;

  if exists (
    select 1 from jsonb_array_elements(p_assignments) a
    where coalesce(a->>'module_key','') not in (
      'core','warehouse','procurement','sales','pos','finance','costing','manufacturing',
      'quality_maintenance','projects_service','hr_payroll','crm_portals','analytics',
      'integrations','tax_eta','pharmacy','gold','car_parts','supermarket')
       or (a ? 'settings' and jsonb_typeof(a->'settings') <> 'object')
  ) then raise exception 'يوجد موديول غير معروف أو إعدادات غير صحيحة في المقترح'; end if;

  if exists (
    select a->>'module_key' from jsonb_array_elements(p_assignments) a
    group by a->>'module_key' having count(*) > 1
  ) then raise exception 'يوجد موديول مكرر في المقترح'; end if;

  if exists (
    select 1 from jsonb_array_elements(p_assignments) a
    where (a->>'module_key' = 'core' and coalesce(a->>'status','off') <> 'on')
       or coalesce(a->>'status','') not in ('off','trial','on')
       or (a->>'module_key' <> 'core' and a->>'status' = 'on')
       or nullif(a->>'starts_at','') is not null
       or nullif(a->>'ends_at','') is not null
       or coalesce((a->>'grace_days')::integer, 7) not between 0 and 30
  ) then raise exception 'حالة أحد الموديولات المقترحة غير صحيحة؛ قبل التفعيل تكون تجريبية أو مقفلة ومن دون تواريخ'; end if;

  -- In-development modules (incl. ETA) can never be proposed open.
  if exists (
    select 1 from jsonb_array_elements(p_assignments) a
    where a->>'module_key' in ('costing','manufacturing','projects_service','tax_eta')
      and a->>'status' <> 'off'
  ) then raise exception 'يوجد موديول قيد التطوير لا يمكن فتحه لشركة حقيقية بعد، والربط الضريبي ETA لا يفتح تلقائيًا أبدًا'; end if;

  if exists (
    select 1 from jsonb_array_elements(p_assignments) a
    where a->>'status' <> 'off' and (
      (a->>'module_key' = 'pharmacy' and p_business_type <> 'pharmacy')
      or (a->>'module_key' = 'car_parts' and p_business_type <> 'car_parts')
      or (a->>'module_key' = 'supermarket' and p_business_type <> 'supermarket')
      or (a->>'module_key' = 'gold' and (p_business_type <> 'gold' or p_company_kind <> 'gold'))
      or (a->>'module_key' = 'pos' and p_company_kind = 'gold')
    )
  ) then raise exception 'أحد الموديولات لا يناسب نشاط الشركة أو نوعها، ونقطة بيع الذهب مقفلة'; end if;

  if exists (
    with desired as (
      select a->>'module_key' as module_key, a->>'status' as status
      from jsonb_array_elements(p_assignments) a
    ), deps(module_key, dependency_key) as (
      values
        ('warehouse','core'),('procurement','warehouse'),('sales','warehouse'),
        ('pos','warehouse'),('pos','sales'),('finance','core'),('costing','finance'),
        ('manufacturing','warehouse'),('quality_maintenance','warehouse'),
        ('projects_service','core'),('hr_payroll','core'),('crm_portals','sales'),
        ('analytics','core'),('integrations','core'),('tax_eta','finance'),
        ('pharmacy','warehouse'),('pharmacy','procurement'),('pharmacy','pos'),
        ('gold','warehouse'),('gold','sales'),('gold','finance'),
        ('car_parts','warehouse'),('car_parts','procurement'),('car_parts','sales'),
        ('supermarket','warehouse'),('supermarket','procurement'),('supermarket','pos')
    )
    select 1
    from deps d
    join desired child on child.module_key = d.module_key and child.status <> 'off'
    left join desired parent on parent.module_key = d.dependency_key and parent.status <> 'off'
    where parent.module_key is null
  ) then raise exception 'يوجد موديول مقترح مفتوح من دون اعتمادياته'; end if;
end;
$$;

-- ----------------------------------------------------------------------------
-- 5. Registration guard replacement. Keeps the live device/hourly rate
--    limits and registration_log for EVERY insert. When the registration
--    RPC inserts (it sets a transaction-local flag PostgREST callers cannot
--    set), the RPC's values stand: active=0, trial_ends_at=null, founders/
--    waitlisted as decided under the advisory lock. Any other insert
--    (owner manual creation) keeps the exact legacy behaviour.
-- ----------------------------------------------------------------------------
create or replace function public.companies_registration_guard()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  dev text := coalesce(public.req_device_id(), '');
  now_ms bigint := (extract(epoch from now()) * 1000)::bigint;
  founders_taken int;
  accepted_week int;
  cfg jsonb := '{}'::jsonb;
  f_limit int := 10;
  f_days int := 180;
  t_days int := 30;
  w_cap int := 5;
begin
  if NEW.code = 'DEMO' then return NEW; end if;
  begin
    select coalesce(value::jsonb, '{}'::jsonb) into cfg from public.app_meta where key = 'app_settings';
    if cfg is null then cfg := '{}'::jsonb; end if;
  exception when others then cfg := '{}'::jsonb;
  end;
  f_limit := coalesce(nullif(cfg->>'foundersLimit', '')::int, 10);
  f_days := coalesce(nullif(cfg->>'foundersDays', '')::int, 180);
  t_days := coalesce(nullif(cfg->>'trialDays', '')::int, 30);
  w_cap := coalesce(nullif(cfg->>'weeklyCap', '')::int, 5);
  if f_limit < 1 then f_limit := 10; end if;
  if f_days < 1 then f_days := 180; end if;
  if t_days < 1 then t_days := 30; end if;
  if w_cap < 1 then w_cap := 5; end if;
  if dev <> '' then
    if exists (select 1 from public.registration_log where device_key = dev and created_at > now_ms - 3600000) then
      raise exception 'اتسجلت شركة من الجهاز ده في آخر ساعة — حدّ التسجيل شركة واحدة في الساعة من نفس الجهاز عشان نحمي قاعدة البيانات من التسجيلات الوهمية. جرّب تاني بعد شوية';
    end if;
    if (select count(*) from public.registration_log where device_key = dev) >= 3 then
      raise exception 'وصلت لحدّ الشركات المسجلة من المتصفح ده (٣ شركات) — سجّل من جهاز تاني أو تواصل مع صاحب التطبيق';
    end if;
  end if;
  if (select count(*) from public.registration_log where created_at > now_ms - 3600000) >= 10 then
    raise exception 'وصلنا لحدّ التسجيلات في الساعة دي — جرّب تاني بعد شوية';
  end if;
  if coalesce(current_setting('app.registration_rpc', true), '') = 'on' then
    -- Registration RPC path: trial clock must NOT start here.
    NEW.plan := 'trial';
    NEW.active := 0;
    NEW.trial_ends_at := null;
    NEW.activated_at := null;
    insert into public.registration_log (device_key, created_at) values (dev, now_ms);
    return NEW;
  end if;
  NEW.plan := 'trial';
  select count(*) into founders_taken from public.companies where founders = 1;
  if founders_taken < f_limit then
    NEW.founders := 1;
    NEW.trial_ends_at := now_ms + f_days::bigint * 86400000;
  else
    NEW.founders := 0;
    NEW.trial_ends_at := now_ms + t_days::bigint * 86400000;
  end if;
  select count(*) into accepted_week from public.companies
    where code <> 'DEMO' and waitlisted = 0 and created_at > now_ms - 7::bigint * 86400000;
  if accepted_week >= w_cap then
    NEW.waitlisted := 1;
    NEW.active := 0;
  else
    NEW.waitlisted := 0;
    NEW.active := coalesce(NEW.active, 1);
  end if;
  insert into public.registration_log (device_key, created_at) values (dev, now_ms);
  return NEW;
end $function$;

-- Close the direct-insert bypass: new companies only via the RPC below
-- (security definer, bypasses RLS) or by the owner. The old permissive
-- insert policies let anon create an active company with no phone check,
-- no template and a burning trial.
drop policy if exists "companies register" on public.companies;
drop policy if exists "companies_insert_perm" on public.companies;
drop policy if exists "companies insert owner only" on public.companies;
create policy "companies insert owner only"
  on public.companies for insert
  to anon, authenticated with check (public.is_owner());

-- ----------------------------------------------------------------------------
-- 6. Inactive company cannot enter / bootstrap window starts at activation.
--    Live company_in_bootstrap used created_at + 3 days, so a company the
--    owner activated later could never add its first member; and an
--    inactive company inside 3 days exposed member/company writes to
--    anyone holding its code. All 4 live companies have approved members
--    (or are old), bootstrap=false for each before and after this change.
-- ----------------------------------------------------------------------------
create or replace function public.company_in_bootstrap(p_company_id bigint)
returns boolean
language sql stable security definer set search_path to 'public'
as $function$
  select exists (
    select 1 from public.companies c
    where c.id = p_company_id and c.active = 1
      and not exists (select 1 from public.members m
                      where m.company_id = c.id and m.status = 'approved')
      and (coalesce(c.activated_at, c.created_at)
             > (extract(epoch from now()) * 1000)::bigint - 259200000
           or c.code in ('DEMO', 'DEMO-2026'))
  )
$function$;

-- register_member: refuse join requests for an inactive company (both
-- overloads; bodies otherwise identical to live).
create or replace function public.register_member(p_name text, p_role text, p_roles text, p_whatsapp text, p_pin text)
returns bigint
language plpgsql security definer set search_path to 'public'
as $function$
declare new_id bigint;
begin
  if not exists (select 1 from public.companies
                 where id = public.req_company_id() and active = 1) then
    raise exception 'الشركة لسه غير مفعّلة — الدخول وطلبات الانضمام بيفتحوا بعد تفعيل صاحب التطبيق للشركة';
  end if;
  insert into public.members (company_id, name, role, roles, status, temporary, title, warehouse_id, whatsapp, pin, created_at)
  values (public.req_company_id(), p_name, p_role, p_roles, 'pending', 0, '', null, coalesce(p_whatsapp, ''), case when coalesce(p_pin, '') = '' then '' else public.new_pin_digest(p_pin) end,
          (extract(epoch from now()) * 1000)::bigint)
  returning id into new_id;
  return new_id;
end $function$;

create or replace function public.register_member(p_name text, p_role text, p_roles text, p_whatsapp text, p_pin text, p_photo text)
returns bigint
language plpgsql security definer set search_path to 'public'
as $function$
declare new_id bigint;
begin
  if not exists (select 1 from public.companies
                 where id = public.req_company_id() and active = 1) then
    raise exception 'الشركة لسه غير مفعّلة — الدخول وطلبات الانضمام بيفتحوا بعد تفعيل صاحب التطبيق للشركة';
  end if;
  insert into public.members (company_id, name, role, roles, status, temporary, title, warehouse_id, whatsapp, pin, photo, created_at)
  values (public.req_company_id(), p_name, p_role, p_roles, 'pending', 0, '', null, coalesce(p_whatsapp, ''), case when coalesce(p_pin, '') = '' then '' else public.new_pin_digest(p_pin) end,
          coalesce(p_photo, ''), (extract(epoch from now()) * 1000)::bigint)
  returning id into new_id;
  return new_id;
end $function$;

-- Trial expiry honours the 7-day grace and never expires a company that
-- has not been activated yet (trial_ends_at null). Live version had no
-- grace and fell back to created_at + 30d, expiring pending companies.
create or replace function public.company_trial_expired(p_company_id bigint)
returns boolean
language plpgsql stable security definer set search_path to 'public'
as $function$
declare c public.companies%rowtype; prow public.plans%rowtype; is_trial boolean := false; days int := 30; ends bigint; found_plan boolean := false; grace int := 7;
begin
  select * into c from public.companies where id = p_company_id;
  if not found then return false; end if;
  if coalesce(c.active, 0) <> 1 then return false; end if;
  if c.plan = 'trial' then
    is_trial := true; days := 30;
  elsif c.plan like 'custom:%' then
    begin
      select * into prow from public.plans where id = substring(c.plan from 8)::bigint;
      found_plan := prow.id is not null;
    exception when others then found_plan := false; prow := null;
    end;
    if not found_plan then
      is_trial := true; days := 30;
    elsif prow.price_monthly = 0 then
      is_trial := true; days := greatest(coalesce(nullif(prow.trial_days, 0), 30), 0);
    end if;
  end if;
  if not is_trial then return false; end if;
  if c.trial_ends_at is null and c.activated_at is null then return false; end if;
  select grace_days into grace from public.registration_config();
  ends := coalesce(c.trial_ends_at,
                   coalesce(c.activated_at, c.created_at) + days::bigint * 86400000);
  return (extract(epoch from now()) * 1000)::bigint
         >= ends + coalesce(grace, 7)::bigint * 86400000;
end $function$;

-- ----------------------------------------------------------------------------
-- 7. Public registration. Creates the company INACTIVE (active=0,
--    trial_ends_at=null, all legacy module flags 0, show_public held until
--    activation) plus the request with the activity-template proposal.
--    Advisory lock serialises weekly-cap / founders / phone decisions.
--    Code format matches the current screen: XXX-XXX, unambiguous alphabet.
-- ----------------------------------------------------------------------------
create or replace function public.register_company_with_modules(
  p_company_name text,
  p_admin_name text,
  p_phone text,
  p_email text,
  p_activity text,
  p_idempotency_key text,
  p_show_public boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_now_ms bigint := (extract(epoch from now()) * 1000)::bigint;
  v_phone text;
  v_map record;
  v_cfg record;
  v_existing public.registration_idempotency%rowtype;
  v_proposal jsonb;
  v_waitlisted boolean;
  v_founders boolean;
  v_trial_days integer;
  v_warnings jsonb := '[]'::jsonb;
  v_code text;
  v_alphabet text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  v_raw text;
  v_company_id bigint;
  v_request_id bigint;
  v_result jsonb;
  v_tries integer := 0;
begin
  if coalesce(trim(p_idempotency_key), '') = '' then
    raise exception 'مفتاح منع التكرار مطلوب للتسجيل';
  end if;
  if length(trim(coalesce(p_company_name,''))) < 2 then
    raise exception 'اسم الشركة مطلوب';
  end if;
  if length(trim(coalesce(p_admin_name,''))) < 2 then
    raise exception 'اسم المسؤول الأول مطلوب';
  end if;
  v_phone := translate(coalesce(p_phone,''), '٠١٢٣٤٥٦٧٨٩', '0123456789');
  v_phone := regexp_replace(v_phone, '[^0-9+]', '', 'g');
  v_phone := regexp_replace(v_phone, '^(\+20|0020)', '0');
  if v_phone !~ '^01[0125][0-9]{8}$' then
    raise exception 'رقم موبايل مصري صحيح مطلوب للتواصل والتفعيل';
  end if;
  if coalesce(trim(p_email),'') <> '' and trim(p_email) !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'البريد الإلكتروني غير صحيح';
  end if;
  select * into v_map from public.registration_activity_map(p_activity);
  if not found then
    raise exception 'اختر نشاط الشركة';
  end if;

  perform pg_advisory_xact_lock(hashtext('inventory_registration'));

  select * into v_existing
  from public.registration_idempotency
  where idempotency_key = p_idempotency_key;
  if found then
    if v_existing.action <> 'register'
       or coalesce(v_existing.result_json->>'phone','') <> v_phone then
      raise exception 'مفتاح منع التكرار مستخدم لطلب مختلف';
    end if;
    return v_existing.result_json || jsonb_build_object('idempotent_replay', true);
  end if;

  if exists (
    select 1 from public.registration_requests
    where phone_normalized = v_phone and status <> 'rejected'
  ) then
    raise exception 'رقم الموبايل مسجل بالفعل لشركة قيد التفعيل أو مفعّلة؛ تواصل مع الدعم بدل إنشاء نسخة ثانية';
  end if;

  select * into v_cfg from public.registration_config();

  v_waitlisted := (
    select count(*) from public.registration_requests
    where registered_at >= v_now_ms - 7::bigint * 86400000
      and status in ('pending_activation','active')
  ) >= v_cfg.weekly_cap;

  -- Founders slots: live requests + pre-existing founders companies that
  -- never came through this flow (live count today: 0).
  v_founders := (
    (select count(*) from public.registration_requests
      where founders and status <> 'rejected')
    + (select count(*) from public.companies c
        where coalesce(c.founders, 0) = 1
          and not exists (select 1 from public.registration_requests r
                          where r.company_id = c.id))
  ) < v_cfg.founders_limit;
  v_trial_days := case when v_founders then v_cfg.founders_days
                       else v_cfg.trial_days end;

  v_proposal := public.registration_proposed_modules(p_activity, v_cfg.grace_days);
  perform public.registration_validate_proposal(
    v_map.business_type, v_map.company_kind, v_proposal->'assignments');

  if v_waitlisted then
    v_warnings := v_warnings || to_jsonb((
      'اكتمل حد قبول الأسبوع (' || v_cfg.weekly_cap || ' شركات)؛ الشركة في قائمة الانتظار.')::text);
  end if;
  if v_founders then
    v_warnings := v_warnings || to_jsonb((
      'مكان العرض التأسيسي محجوز عند التسجيل، والتفعيل لا يتم إلا بعد تحقق المالك من الشركة على واتساب.')::text);
  end if;
  if jsonb_array_length(v_proposal->'skipped_in_development') > 0 then
    v_warnings := v_warnings || to_jsonb((
      'لن تُفعّل موديولات قيد التطوير: '
      || (select string_agg(x, '، ') from jsonb_array_elements_text(v_proposal->'skipped_in_development') x)
      || '.')::text);
  end if;

  loop
    v_tries := v_tries + 1;
    select string_agg(substr(v_alphabet,
             1 + (get_byte(decode(md5(gen_random_uuid()::text || i::text), 'hex'), 0)
                  % length(v_alphabet)), 1), '')
      into v_raw from generate_series(1, 6) i;
    v_code := substr(v_raw, 1, 3) || '-' || substr(v_raw, 4, 3);
    exit when not exists (select 1 from public.companies where code = v_code);
    if v_tries > 20 then raise exception 'تعذر توليد كود شركة فريد؛ حاول مرة أخرى'; end if;
  end loop;

  perform set_config('app.registration_rpc', 'on', true);
  insert into public.companies (
    name, code, business_type, company_kind, active, plan, trial_ends_at,
    founders, waitlisted, contact_phone, contact_email, show_public,
    module_accounts, module_inventory, module_portal, module_pharmacy,
    module_parts, module_pos, modules_version, created_at
  ) values (
    trim(p_company_name), v_code, v_map.business_type, v_map.company_kind,
    0, 'trial', null, case when v_founders then 1 else 0 end,
    case when v_waitlisted then 1 else 0 end,
    v_phone, coalesce(trim(p_email), ''), 0,
    0, 0, 0, 0, 0, 0, 0, v_now_ms
  ) returning id into v_company_id;
  perform set_config('app.registration_rpc', 'off', true);

  insert into public.registration_requests (
    company_id, company_name, admin_name, phone_normalized, email,
    activity_key, business_type, company_kind, template_key, status,
    founders, trial_days, proposed_modules, skipped_in_development,
    warnings, show_public, registered_at
  ) values (
    v_company_id, trim(p_company_name), trim(p_admin_name), v_phone,
    nullif(trim(coalesce(p_email,'')), ''), p_activity,
    v_map.business_type, v_map.company_kind, v_map.template_key,
    case when v_waitlisted then 'waitlisted' else 'pending_activation' end,
    v_founders, v_trial_days, v_proposal->'assignments',
    v_proposal->'skipped_in_development', v_warnings,
    coalesce(p_show_public, false), v_now_ms
  ) returning id into v_request_id;

  v_result := jsonb_build_object(
    'request_id', v_request_id,
    'company_id', v_company_id,
    'code', v_code,
    'phone', v_phone,
    'status', case when v_waitlisted then 'waitlisted' else 'pending_activation' end,
    'founders', v_founders,
    'trial_days', v_trial_days,
    'trial_starts', 'at_activation',
    'template_key', v_map.template_key,
    'warnings', v_warnings,
    'idempotent_replay', false
  );

  insert into public.registration_audit_log (
    request_id, company_id, actor, action, idempotency_key,
    before_json, after_json, created_at
  ) values (
    v_request_id, v_company_id, 'public_registration', 'register',
    p_idempotency_key, null, v_result, v_now_ms
  );
  insert into public.registration_idempotency (
    idempotency_key, action, request_id, result_json, created_at
  ) values (p_idempotency_key, 'register', v_request_id, v_result, v_now_ms);

  return v_result;
end;
$$;

-- ----------------------------------------------------------------------------
-- 8. Owner review of the proposed modules while inactive/waitlisted.
-- ----------------------------------------------------------------------------
create or replace function public.owner_review_registration_modules(
  p_request_id bigint,
  p_assignments jsonb,
  p_idempotency_key text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_now_ms bigint := (extract(epoch from now()) * 1000)::bigint;
  v_req public.registration_requests%rowtype;
  v_existing public.registration_idempotency%rowtype;
  v_result jsonb;
begin
  if not public.is_owner() then
    raise exception 'مراجعة موديولات التسجيل خاصة بصاحب التطبيق فقط';
  end if;
  if coalesce(trim(p_idempotency_key), '') = '' then
    raise exception 'مفتاح منع التكرار مطلوب';
  end if;

  select * into v_existing from public.registration_idempotency
  where idempotency_key = p_idempotency_key;
  if found then
    if v_existing.action <> 'review' or v_existing.request_id <> p_request_id then
      raise exception 'مفتاح منع التكرار مستخدم لطلب مختلف';
    end if;
    return v_existing.result_json || jsonb_build_object('idempotent_replay', true);
  end if;

  select * into v_req from public.registration_requests
  where id = p_request_id for update;
  if not found then raise exception 'طلب التسجيل غير موجود'; end if;
  if v_req.status = 'active' then
    raise exception 'الشركة مفعّلة بالفعل؛ عدّل موديولاتها من شاشة مالك الموديولات';
  end if;
  if v_req.status = 'rejected' then
    raise exception 'الطلب مرفوض ولا يمكن تعديل موديولاته';
  end if;

  perform public.registration_validate_proposal(
    v_req.business_type, v_req.company_kind, p_assignments);

  update public.registration_requests
  set proposed_modules = p_assignments, version = version + 1
  where id = p_request_id;

  v_result := jsonb_build_object('request_id', p_request_id,
    'status', v_req.status, 'version', v_req.version + 1,
    'idempotent_replay', false);
  insert into public.registration_audit_log (
    request_id, company_id, actor, action, idempotency_key,
    before_json, after_json, created_at
  ) values (p_request_id, v_req.company_id, 'owner', 'review',
    p_idempotency_key, v_req.proposed_modules, p_assignments, v_now_ms);
  insert into public.registration_idempotency (
    idempotency_key, action, request_id, result_json, created_at
  ) values (p_idempotency_key, 'review', p_request_id, v_result, v_now_ms);
  return v_result;
end;
$$;

-- ----------------------------------------------------------------------------
-- 9. Owner activation after WhatsApp verification. Starts the 180/30-day
--    trial NOW, materialises the 19 company_modules rows, syncs legacy
--    flags (gold POS forced 0), one transaction, audit in both logs.
--    Waitlisted needs explicit owner override.
-- ----------------------------------------------------------------------------
create or replace function public.owner_activate_registration(
  p_request_id bigint,
  p_whatsapp_verified boolean,
  p_idempotency_key text,
  p_allow_waitlist_override boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_now_ms bigint := (extract(epoch from now()) * 1000)::bigint;
  v_req public.registration_requests%rowtype;
  v_existing public.registration_idempotency%rowtype;
  v_trial_ends bigint;
  v_after jsonb;
  v_result jsonb;
begin
  if not public.is_owner() then
    raise exception 'تفعيل الشركات خاص بصاحب التطبيق فقط';
  end if;
  if coalesce(trim(p_idempotency_key), '') = '' then
    raise exception 'مفتاح منع التكرار مطلوب';
  end if;

  select * into v_existing from public.registration_idempotency
  where idempotency_key = p_idempotency_key;
  if found then
    if v_existing.action <> 'activate' or v_existing.request_id <> p_request_id then
      raise exception 'مفتاح منع التكرار مستخدم لطلب مختلف';
    end if;
    return v_existing.result_json || jsonb_build_object('idempotent_replay', true);
  end if;

  select * into v_req from public.registration_requests
  where id = p_request_id for update;
  if not found then raise exception 'طلب التسجيل غير موجود'; end if;
  if v_req.status = 'active' then
    return jsonb_build_object('request_id', p_request_id,
      'company_id', v_req.company_id, 'status', 'active',
      'activated_at', v_req.activated_at, 'trial_ends_at', v_req.trial_ends_at,
      'already_active', true, 'idempotent_replay', false);
  end if;
  if v_req.status = 'rejected' then
    raise exception 'الشركة مرفوضة ولا يمكن تفعيلها من هذا الطلب';
  end if;
  if v_req.status = 'waitlisted' and not coalesce(p_allow_waitlist_override, false) then
    raise exception 'الشركة في قائمة انتظار حد الأسبوع؛ فعّلها بعد فتح مكان أو بتجاوز صريح من المالك';
  end if;
  if not coalesce(p_whatsapp_verified, false) then
    raise exception 'تحقق من الشركة على واتساب قبل التفعيل، خصوصًا إذا كان مكان العرض التأسيسي محجوزًا لها';
  end if;

  perform public.registration_validate_proposal(
    v_req.business_type, v_req.company_kind, v_req.proposed_modules);

  v_trial_ends := v_now_ms + v_req.trial_days::bigint * 86400000;

  update public.registration_requests set
    status = 'active',
    whatsapp_verified_at = v_now_ms,
    whatsapp_verified_by = 'owner',
    activated_at = v_now_ms,
    trial_ends_at = v_trial_ends,
    version = version + 1
  where id = p_request_id;

  update public.companies set
    active = 1, plan = 'trial', trial_ends_at = v_trial_ends,
    activated_at = v_now_ms, waitlisted = 0,
    show_public = case when v_req.show_public then 1 else 0 end,
    modules_version = modules_version + 1
  where id = v_req.company_id;

  insert into public.company_modules (
    company_id, module_key, status, starts_at, ends_at, grace_days,
    source, template_key, settings_json, updated_by, updated_at
  )
  select
    v_req.company_id, a->>'module_key', a->>'status',
    case when a->>'status' = 'off' then null else v_now_ms end,
    case when a->>'status' = 'trial' then v_trial_ends else null end,
    coalesce((a->>'grace_days')::integer, 7),
    'trial', v_req.template_key,
    coalesce(a->'settings', '{}'::jsonb), 'owner', v_now_ms
  from jsonb_array_elements(v_req.proposed_modules) a
  on conflict (company_id, module_key) do update set
    status = excluded.status, starts_at = excluded.starts_at,
    ends_at = excluded.ends_at, grace_days = excluded.grace_days,
    source = excluded.source, template_key = excluded.template_key,
    settings_json = excluded.settings_json,
    updated_by = excluded.updated_by, updated_at = excluded.updated_at;

  update public.companies c set
    module_accounts = case when public.company_has_module(v_req.company_id,'finance',v_now_ms)
                              or public.company_has_module(v_req.company_id,'gold',v_now_ms) then 1 else 0 end,
    module_inventory = case when public.company_has_module(v_req.company_id,'warehouse',v_now_ms) then 1 else 0 end,
    module_portal = case when public.company_has_module(v_req.company_id,'crm_portals',v_now_ms) then 1 else 0 end,
    module_pharmacy = case when public.company_has_module(v_req.company_id,'pharmacy',v_now_ms) then 1 else 0 end,
    module_parts = case when public.company_has_module(v_req.company_id,'car_parts',v_now_ms) then 1 else 0 end,
    module_pos = case when c.company_kind = 'gold' then 0
                      when public.company_has_module(v_req.company_id,'pos',v_now_ms) then 1 else 0 end
  where c.id = v_req.company_id;

  select coalesce(jsonb_agg(to_jsonb(cm) order by cm.module_key), '[]'::jsonb)
    into v_after
  from public.company_modules cm where cm.company_id = v_req.company_id;
  insert into public.module_audit_log (
    company_id, actor, idempotency_key, before_json, after_json,
    warnings_json, created_at
  ) values (
    v_req.company_id, 'owner', p_idempotency_key, '[]'::jsonb, v_after,
    jsonb_build_array('registration activation, template ' || v_req.template_key),
    v_now_ms
  );

  v_result := jsonb_build_object('request_id', p_request_id,
    'company_id', v_req.company_id, 'status', 'active',
    'founders', v_req.founders, 'trial_days', v_req.trial_days,
    'activated_at', v_now_ms, 'trial_ends_at', v_trial_ends,
    'already_active', false, 'idempotent_replay', false);
  insert into public.registration_audit_log (
    request_id, company_id, actor, action, idempotency_key,
    before_json, after_json, created_at
  ) values (p_request_id, v_req.company_id, 'owner', 'activate',
    p_idempotency_key, to_jsonb(v_req), v_result, v_now_ms);
  insert into public.registration_idempotency (
    idempotency_key, action, request_id, result_json, created_at
  ) values (p_idempotency_key, 'activate', p_request_id, v_result, v_now_ms);
  return v_result;
end;
$$;

-- ----------------------------------------------------------------------------
-- 10. Owner rejection. Frees the phone, founders slot and weekly slot
--     (companies.founders/waitlisted cleared too, or the slot would stay
--     consumed), promotes the oldest waitlisted request if a weekly slot
--     is actually open. Inactive company row kept for audit.
-- ----------------------------------------------------------------------------
create or replace function public.owner_reject_registration(
  p_request_id bigint,
  p_reason text,
  p_idempotency_key text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_now_ms bigint := (extract(epoch from now()) * 1000)::bigint;
  v_req public.registration_requests%rowtype;
  v_existing public.registration_idempotency%rowtype;
  v_cfg record;
  v_promoted bigint;
  v_result jsonb;
begin
  if not public.is_owner() then
    raise exception 'رفض طلبات التسجيل خاص بصاحب التطبيق فقط';
  end if;
  if coalesce(trim(p_idempotency_key), '') = '' then
    raise exception 'مفتاح منع التكرار مطلوب';
  end if;

  select * into v_existing from public.registration_idempotency
  where idempotency_key = p_idempotency_key;
  if found then
    if v_existing.action <> 'reject' or v_existing.request_id <> p_request_id then
      raise exception 'مفتاح منع التكرار مستخدم لطلب مختلف';
    end if;
    return v_existing.result_json || jsonb_build_object('idempotent_replay', true);
  end if;

  perform pg_advisory_xact_lock(hashtext('inventory_registration'));

  select * into v_req from public.registration_requests
  where id = p_request_id for update;
  if not found then raise exception 'طلب التسجيل غير موجود'; end if;
  if v_req.status = 'active' then
    raise exception 'لا يمكن رفض شركة مفعّلة من قائمة التسجيل';
  end if;
  if v_req.status = 'rejected' then
    return jsonb_build_object('request_id', p_request_id, 'status', 'rejected',
      'already_rejected', true, 'idempotent_replay', false);
  end if;

  update public.registration_requests set
    status = 'rejected', rejected_at = v_now_ms,
    reject_reason = nullif(trim(coalesce(p_reason,'')), ''),
    version = version + 1
  where id = p_request_id;

  update public.companies set
    active = 0, founders = 0, waitlisted = 0, show_public = 0
  where id = v_req.company_id;

  select * into v_cfg from public.registration_config();
  if (select count(*) from public.registration_requests
      where registered_at >= v_now_ms - 7::bigint * 86400000
        and status in ('pending_activation','active')) < v_cfg.weekly_cap then
    select id into v_promoted from public.registration_requests
    where status = 'waitlisted'
    order by registered_at asc, id asc
    limit 1
    for update skip locked;
    if v_promoted is not null then
      update public.registration_requests
      set status = 'pending_activation', version = version + 1
      where id = v_promoted;
      update public.companies set waitlisted = 0
      where id = (select company_id from public.registration_requests
                  where id = v_promoted);
      insert into public.registration_audit_log (
        request_id, company_id, actor, action, idempotency_key,
        before_json, after_json, created_at
      ) select id, company_id, 'system', 'waitlist_promoted',
               p_idempotency_key || ':promote:' || id,
               jsonb_build_object('status','waitlisted'),
               jsonb_build_object('status','pending_activation'), v_now_ms
        from public.registration_requests where id = v_promoted;
    end if;
  end if;

  v_result := jsonb_build_object('request_id', p_request_id,
    'status', 'rejected', 'promoted_request_id', v_promoted,
    'already_rejected', false, 'idempotent_replay', false);
  insert into public.registration_audit_log (
    request_id, company_id, actor, action, idempotency_key,
    before_json, after_json, created_at
  ) values (p_request_id, v_req.company_id, 'owner', 'reject',
    p_idempotency_key, to_jsonb(v_req), v_result, v_now_ms);
  insert into public.registration_idempotency (
    idempotency_key, action, request_id, result_json, created_at
  ) values (p_idempotency_key, 'reject', p_request_id, v_result, v_now_ms);
  return v_result;
end;
$$;

-- ----------------------------------------------------------------------------
-- 11. Paid conversion (owner, after payment confirmed outside the app; no
--     prices stored/shown). Trial modules become 'on' with no end date;
--     works after expiry+grace too — data was never deleted.
-- ----------------------------------------------------------------------------
create or replace function public.owner_convert_registration_paid(
  p_request_id bigint,
  p_plan text,
  p_idempotency_key text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_now_ms bigint := (extract(epoch from now()) * 1000)::bigint;
  v_req public.registration_requests%rowtype;
  v_existing public.registration_idempotency%rowtype;
  v_before jsonb;
  v_after jsonb;
  v_result jsonb;
begin
  if not public.is_owner() then
    raise exception 'تحويل الشركات لباقة مدفوعة خاص بصاحب التطبيق فقط';
  end if;
  if coalesce(trim(p_idempotency_key), '') = '' then
    raise exception 'مفتاح منع التكرار مطلوب';
  end if;
  if coalesce(p_plan,'') not in ('basic','pro','business') then
    raise exception 'اختر باقة مدفوعة صحيحة';
  end if;

  select * into v_existing from public.registration_idempotency
  where idempotency_key = p_idempotency_key;
  if found then
    if v_existing.action <> 'convert_paid' or v_existing.request_id <> p_request_id then
      raise exception 'مفتاح منع التكرار مستخدم لطلب مختلف';
    end if;
    return v_existing.result_json || jsonb_build_object('idempotent_replay', true);
  end if;

  select * into v_req from public.registration_requests
  where id = p_request_id for update;
  if not found then raise exception 'طلب التسجيل غير موجود'; end if;
  if v_req.status <> 'active' then
    raise exception 'فعّل الشركة أولًا قبل تحويلها لباقة مدفوعة';
  end if;

  select coalesce(jsonb_agg(to_jsonb(cm) order by cm.module_key), '[]'::jsonb)
    into v_before
  from public.company_modules cm where cm.company_id = v_req.company_id;

  update public.registration_requests set
    paid_at = v_now_ms, trial_ends_at = null, version = version + 1
  where id = p_request_id;

  update public.companies set
    plan = p_plan, trial_ends_at = null,
    modules_version = modules_version + 1
  where id = v_req.company_id;

  update public.company_modules set
    status = 'on', ends_at = null, source = 'manual',
    updated_by = 'owner', updated_at = v_now_ms
  where company_id = v_req.company_id and status = 'trial';

  update public.companies c set
    module_accounts = case when public.company_has_module(v_req.company_id,'finance',v_now_ms)
                              or public.company_has_module(v_req.company_id,'gold',v_now_ms) then 1 else 0 end,
    module_inventory = case when public.company_has_module(v_req.company_id,'warehouse',v_now_ms) then 1 else 0 end,
    module_portal = case when public.company_has_module(v_req.company_id,'crm_portals',v_now_ms) then 1 else 0 end,
    module_pharmacy = case when public.company_has_module(v_req.company_id,'pharmacy',v_now_ms) then 1 else 0 end,
    module_parts = case when public.company_has_module(v_req.company_id,'car_parts',v_now_ms) then 1 else 0 end,
    module_pos = case when c.company_kind = 'gold' then 0
                      when public.company_has_module(v_req.company_id,'pos',v_now_ms) then 1 else 0 end
  where c.id = v_req.company_id;

  select coalesce(jsonb_agg(to_jsonb(cm) order by cm.module_key), '[]'::jsonb)
    into v_after
  from public.company_modules cm where cm.company_id = v_req.company_id;
  insert into public.module_audit_log (
    company_id, actor, idempotency_key, before_json, after_json,
    warnings_json, created_at
  ) values (
    v_req.company_id, 'owner', p_idempotency_key, v_before, v_after,
    jsonb_build_array('registration paid conversion to ' || p_plan), v_now_ms
  );

  v_result := jsonb_build_object('request_id', p_request_id,
    'company_id', v_req.company_id, 'status', 'active', 'plan', p_plan,
    'paid_at', v_now_ms, 'idempotent_replay', false);
  insert into public.registration_audit_log (
    request_id, company_id, actor, action, idempotency_key,
    before_json, after_json, created_at
  ) values (p_request_id, v_req.company_id, 'owner', 'convert_paid',
    p_idempotency_key, to_jsonb(v_req), v_result, v_now_ms);
  insert into public.registration_idempotency (
    idempotency_key, action, request_id, result_json, created_at
  ) values (p_idempotency_key, 'convert_paid', p_request_id, v_result, v_now_ms);
  return v_result;
end;
$$;

-- ----------------------------------------------------------------------------
-- 12. Access state for UI/gate messages. Expiry needs no cron and deletes
--     nothing: company_module_effective_status already returns 'off' after
--     ends_at + grace; rows and company data stay.
-- ----------------------------------------------------------------------------
create or replace function public.registration_access_state(
  p_company_id bigint,
  p_now_ms bigint default (extract(epoch from now()) * 1000)::bigint
)
returns text
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_company public.companies%rowtype;
  v_req public.registration_requests%rowtype;
  v_grace integer;
begin
  select * into v_company from public.companies where id = p_company_id;
  if not found then return 'not_found'; end if;
  if coalesce(v_company.active, 0) <> 1 then return 'inactive'; end if;
  select * into v_req from public.registration_requests
  where company_id = p_company_id and status = 'active'
  order by id desc limit 1;
  if not found then return 'active_legacy'; end if;
  if v_req.paid_at is not null then return 'paid'; end if;
  if v_req.trial_ends_at is null then return 'active'; end if;
  select grace_days into v_grace from public.registration_config();
  if p_now_ms <= v_req.trial_ends_at then return 'trial'; end if;
  if p_now_ms <= v_req.trial_ends_at + coalesce(v_grace,7)::bigint * 86400000
    then return 'grace'; end if;
  return 'expired';
end;
$$;

-- Grants: helpers internal only; RPCs callable by anon/authenticated
-- (owner RPCs still enforce is_owner() inside).
revoke all on function public.registration_config() from public, anon, authenticated;
revoke all on function public.registration_activity_map(text) from public, anon, authenticated;
revoke all on function public.registration_proposed_modules(text,integer) from public, anon, authenticated;
revoke all on function public.registration_validate_proposal(text,text,jsonb) from public, anon, authenticated;
revoke all on function public.register_company_with_modules(text,text,text,text,text,text,boolean) from public;
grant execute on function public.register_company_with_modules(text,text,text,text,text,text,boolean)
  to anon, authenticated;
revoke all on function public.owner_review_registration_modules(bigint,jsonb,text) from public;
grant execute on function public.owner_review_registration_modules(bigint,jsonb,text)
  to anon, authenticated;
revoke all on function public.owner_activate_registration(bigint,boolean,text,boolean) from public;
grant execute on function public.owner_activate_registration(bigint,boolean,text,boolean)
  to anon, authenticated;
revoke all on function public.owner_reject_registration(bigint,text,text) from public;
grant execute on function public.owner_reject_registration(bigint,text,text)
  to anon, authenticated;
revoke all on function public.owner_convert_registration_paid(bigint,text,text) from public;
grant execute on function public.owner_convert_registration_paid(bigint,text,text)
  to anon, authenticated;
revoke all on function public.registration_access_state(bigint,bigint) from public;
grant execute on function public.registration_access_state(bigint,bigint)
  to anon, authenticated;

commit;
