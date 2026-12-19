-- REVIEW ONLY — do not run without Mahmoud separate production SQL approval.
-- Step 3: screen helper and atomic owner-save RPC.

begin;

-- Screen -> module gate. This complements, and never replaces, caller_has_screen(),
-- role permissions, member screens, company isolation and sector scope.
create or replace function public.caller_has_module_screen(p_screen text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select case
    when p_screen in ('gate','home','team','company','permissions','log','help','attendance') then public.caller_has_module('core')
    when p_screen in ('stocktake','countday','count','distribution','requests','warehouses','compare','report') then public.caller_has_module('warehouse')
    when p_screen = 'shopbuy' then public.caller_has_module('procurement')
    when p_screen = 'shop' then (public.caller_has_module('sales') or public.caller_has_module('procurement') or public.caller_has_module('finance') or public.caller_has_module('pos') or public.caller_has_module('car_parts') or public.caller_has_module('pharmacy') or public.caller_has_module('gold'))
    when p_screen = 'shopsale' then public.caller_has_module('sales')
    when p_screen like 'pos%' then public.caller_has_module('pos')
    when p_screen in ('shopaccounts','shopclose') then public.caller_has_module('finance')
    when p_screen = 'assets' then public.caller_has_module('quality_maintenance')
    when p_screen = 'shopparts' then public.caller_has_module('car_parts')
    when p_screen in ('company_portal','gold_portal') then public.caller_has_module('crm_portals')
    when p_screen = 'gold_hub' then public.caller_has_module('gold')
    when p_screen = 'pharmacy_hub' then public.caller_has_module('pharmacy')
    when p_screen = 'tax_eta_documents' then public.caller_has_module('tax_eta')
    when p_screen in ('analytics','recommendations') then public.caller_has_module('analytics')
    when p_screen = 'integrations' then public.caller_has_module('integrations')
    when p_screen = 'hr_payroll' then public.caller_has_module('hr_payroll')
    when p_screen = 'owner_modules' then public.is_owner()
    else false
  end;
$$;

-- Owner-only atomic save. p_assignments is a JSON array:
-- [{"module_key":"warehouse","status":"on","ends_at":null,"grace_days":7,
--   "source":"manual","template_key":null,"settings":{}}]
-- The function validates the complete desired state before writing. Any exception
-- rolls back module rows, legacy flags, version, audit and idempotency together.
create or replace function public.owner_save_company_modules(
  p_company_id bigint,
  p_assignments jsonb,
  p_expected_version bigint,
  p_idempotency_key text,
  p_allow_legacy_exceptions boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_company public.companies%rowtype;
  v_existing jsonb;
  v_before jsonb;
  v_after jsonb;
  v_now_ms bigint := (extract(epoch from now()) * 1000)::bigint;
  v_result jsonb;
begin
  if not public.is_owner() then
    raise exception 'حفظ موديولات الشركة خاص بصاحب التطبيق فقط';
  end if;
  if coalesce(trim(p_idempotency_key), '') = '' then
    raise exception 'مفتاح منع التكرار مطلوب لحفظ الموديولات';
  end if;
  if jsonb_typeof(p_assignments) <> 'array' then
    raise exception 'حالات الموديولات يجب أن تصل كمصفوفة';
  end if;

  select result_json into v_existing
  from public.module_save_idempotency
  where company_id = p_company_id and idempotency_key = p_idempotency_key;
  if v_existing is not null then
    return v_existing || jsonb_build_object('idempotent_replay', true);
  end if;

  select * into v_company
  from public.companies
  where id = p_company_id
  for update;
  if not found then raise exception 'الشركة غير موجودة'; end if;
  if v_company.modules_version <> p_expected_version then
    raise exception 'تغيرت موديولات الشركة من جلسة أخرى؛ حدّث الصفحة وراجع الحالة الحالية قبل الحفظ';
  end if;

  if jsonb_array_length(p_assignments) <> 19 then
    raise exception 'حفظ الموديولات يجب أن يرسل الحالة الكاملة للموديولات التسعة عشر';
  end if;

  if exists (
    select 1 from jsonb_array_elements(p_assignments) a
    where coalesce(nullif(a->>'source',''),'manual') not in ('template','manual','migration','trial')
       or (a ? 'settings' and jsonb_typeof(a->'settings') <> 'object')
  ) then raise exception 'مصدر أو إعدادات أحد الموديولات غير صحيحة'; end if;

  -- Unknown or duplicate module keys.
  if exists (
    select 1
    from jsonb_array_elements(p_assignments) a
    where coalesce(a->>'module_key','') not in (
      'core','warehouse','procurement','sales','pos','finance','costing','manufacturing',
      'quality_maintenance','projects_service','hr_payroll','crm_portals','analytics',
      'integrations','tax_eta','pharmacy','gold','car_parts','supermarket'
    )
  ) then raise exception 'يوجد موديول غير معروف في الحفظ'; end if;

  if exists (
    select a->>'module_key'
    from jsonb_array_elements(p_assignments) a
    group by a->>'module_key'
    having count(*) > 1
  ) then raise exception 'يوجد موديول مكرر في الحفظ'; end if;

  -- Core, status, trial end, dates and grace.
  if exists (
    select 1 from jsonb_array_elements(p_assignments) a
    where (a->>'module_key' = 'core' and coalesce(a->>'status','off') <> 'on')
       or coalesce(a->>'status','') not in ('off','trial','on')
       or (a->>'status' = 'trial' and nullif(a->>'ends_at','') is null)
       or coalesce((a->>'grace_days')::integer,7) not between 0 and 30
       or (
         nullif(a->>'starts_at','') is not null
         and nullif(a->>'ends_at','') is not null
         and (a->>'ends_at')::bigint <= (a->>'starts_at')::bigint
       )
  ) then raise exception 'حالة أو تواريخ أو فترة سماح أحد الموديولات غير صحيحة'; end if;

  -- In-development modules cannot activate for a real company.
  if exists (
    select 1 from jsonb_array_elements(p_assignments) a
    where a->>'module_key' in ('costing','manufacturing','projects_service','tax_eta')
      and a->>'status' <> 'off'
  ) then raise exception 'يوجد موديول قيد التطوير لا يمكن تفعيله لشركة حقيقية بعد'; end if;

  -- Activity and company-kind guards.
  if exists (
    select 1 from jsonb_array_elements(p_assignments) a
    where a->>'status' <> 'off' and (
      (a->>'module_key' = 'pharmacy' and v_company.business_type <> 'pharmacy')
      or (a->>'module_key' = 'car_parts' and v_company.business_type <> 'car_parts')
      or (a->>'module_key' = 'supermarket' and v_company.business_type <> 'supermarket')
      or (a->>'module_key' = 'gold' and (v_company.business_type <> 'gold' or v_company.company_kind <> 'gold'))
      or (a->>'module_key' = 'pos' and v_company.company_kind = 'gold')
    )
  ) then raise exception 'أحد الموديولات لا يناسب نشاط الشركة أو نوعها'; end if;

  -- Dependency validation over the complete desired state.
  -- Legacy exceptions are accepted only when explicitly allowed and marked in settings.
  if exists (
    with desired as (
      select a->>'module_key' as module_key,
             a->>'status' as status,
             coalesce((a->'settings'->>'legacyException')::boolean,false) as legacy_exception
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
      and not (p_allow_legacy_exceptions and child.legacy_exception)
  ) then raise exception 'يوجد موديول مفتوح من دون اعتمادياته'; end if;

  select coalesce(jsonb_agg(to_jsonb(cm) order by cm.module_key),'[]'::jsonb)
  into v_before
  from public.company_modules cm
  where cm.company_id = p_company_id;

  insert into public.company_modules (
    company_id,module_key,status,starts_at,ends_at,grace_days,source,template_key,settings_json,updated_by,updated_at
  )
  select
    p_company_id,
    a->>'module_key',
    a->>'status',
    nullif(a->>'starts_at','')::bigint,
    nullif(a->>'ends_at','')::bigint,
    coalesce((a->>'grace_days')::integer,7),
    coalesce(nullif(a->>'source',''),'manual'),
    nullif(a->>'template_key',''),
    coalesce(a->'settings','{}'::jsonb),
    'owner',
    v_now_ms
  from jsonb_array_elements(p_assignments) a
  on conflict (company_id,module_key) do update set
    status = excluded.status,
    starts_at = excluded.starts_at,
    ends_at = excluded.ends_at,
    grace_days = excluded.grace_days,
    source = excluded.source,
    template_key = excluded.template_key,
    settings_json = excluded.settings_json,
    updated_by = excluded.updated_by,
    updated_at = excluded.updated_at;

  -- Legacy sync in the same transaction. Gold POS legacy flag is zeroed;
  -- its historical value remains in module_audit_log before_json.
  update public.companies c set
    modules_version = c.modules_version + 1,
    module_accounts = case when public.company_has_module(p_company_id,'finance',v_now_ms)
                              or public.company_has_module(p_company_id,'gold',v_now_ms) then 1 else 0 end,
    module_inventory = case when public.company_has_module(p_company_id,'warehouse',v_now_ms) then 1 else 0 end,
    module_portal = case when public.company_has_module(p_company_id,'crm_portals',v_now_ms) then 1 else 0 end,
    module_pharmacy = case when public.company_has_module(p_company_id,'pharmacy',v_now_ms) then 1 else 0 end,
    module_parts = case when public.company_has_module(p_company_id,'car_parts',v_now_ms) then 1 else 0 end,
    module_pos = case when c.company_kind = 'gold' then 0
                      when public.company_has_module(p_company_id,'pos',v_now_ms) then 1 else 0 end
  where c.id = p_company_id;

  select coalesce(jsonb_agg(to_jsonb(cm) order by cm.module_key),'[]'::jsonb)
  into v_after
  from public.company_modules cm
  where cm.company_id = p_company_id;

  v_result := jsonb_build_object(
    'company_id',p_company_id,
    'version',v_company.modules_version + 1,
    'idempotent_replay',false
  );

  insert into public.module_audit_log (
    company_id,actor,idempotency_key,before_json,after_json,warnings_json,created_at
  ) values (
    p_company_id,'owner',p_idempotency_key,v_before,v_after,'[]'::jsonb,v_now_ms
  );

  insert into public.module_save_idempotency (
    company_id,idempotency_key,result_json,created_at
  ) values (
    p_company_id,p_idempotency_key,v_result,v_now_ms
  );

  return v_result;
end;
$$;

revoke all on function public.owner_save_company_modules(bigint,jsonb,bigint,text,boolean) from public;
grant execute on function public.owner_save_company_modules(bigint,jsonb,bigint,text,boolean) to anon, authenticated;
commit;
