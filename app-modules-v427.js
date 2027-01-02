/* Inventory V366 — الملفات المساعدة اللي كانت ٨ طلبات منفصلة، مدموجة في طلب واحد بنفس الترتيب. */

/* ===== app-module-sql-v362.js ===== */
window.INVENTORY_MODULES_SQL={"supabase-migration-modules-01-schema.sql": "-- REVIEW ONLY — do not run without Mahmoud separate production SQL approval.\n-- Step 1: module storage and effective-status helpers. Approved grace default: 7 days.\n\nbegin;\n\nalter table public.companies\n  add column if not exists modules_version bigint not null default 0;\n\ncreate table if not exists public.company_modules (\n  company_id bigint not null references public.companies(id) on delete cascade,\n  module_key text not null,\n  status text not null check (status in ('off','trial','on')),\n  starts_at bigint,\n  ends_at bigint,\n  grace_days integer not null default 7 check (grace_days between 0 and 30),\n  source text not null default 'manual' check (source in ('template','manual','migration','trial')),\n  template_key text,\n  settings_json jsonb not null default '{}'::jsonb,\n  updated_by text not null default 'owner',\n  updated_at bigint not null,\n  primary key (company_id, module_key),\n  check (module_key <> 'core' or status = 'on'),\n  check (status <> 'trial' or ends_at is not null),\n  check (starts_at is null or ends_at is null or ends_at > starts_at)\n);\n\ncreate index if not exists company_modules_company_status_idx\n  on public.company_modules(company_id, status);\n\ncreate table if not exists public.module_audit_log (\n  id bigint generated always as identity primary key,\n  company_id bigint not null references public.companies(id) on delete cascade,\n  actor text not null,\n  idempotency_key text not null,\n  before_json jsonb not null,\n  after_json jsonb not null,\n  warnings_json jsonb not null default '[]'::jsonb,\n  created_at bigint not null\n);\n\ncreate table if not exists public.module_save_idempotency (\n  company_id bigint not null references public.companies(id) on delete cascade,\n  idempotency_key text not null,\n  result_json jsonb not null,\n  created_at bigint not null,\n  primary key (company_id, idempotency_key)\n);\n\n-- Effective status at a supplied epoch-ms instant. Core is always on for an active company.\n-- Expiry preserves the stored row; it only changes effective access.\ncreate or replace function public.company_module_effective_status(\n  p_company_id bigint,\n  p_module_key text,\n  p_now_ms bigint default (extract(epoch from now()) * 1000)::bigint\n)\nreturns text\nlanguage sql\nstable\nsecurity definer\nset search_path = public\nas $$\n  select case\n    when not exists (select 1 from public.companies c where c.id = p_company_id and c.active = 1) then 'off'\n    when p_module_key = 'core' then 'on'\n    when cm.status is null or cm.status = 'off' then 'off'\n    when cm.starts_at is not null and p_now_ms < cm.starts_at then 'off'\n    when cm.ends_at is not null and p_now_ms > cm.ends_at + (cm.grace_days::bigint * 86400000) then 'off'\n    else cm.status\n  end\n  from (select 1) seed\n  left join public.company_modules cm\n    on cm.company_id = p_company_id and cm.module_key = p_module_key;\n$$;\n\ncreate or replace function public.company_has_module(\n  p_company_id bigint,\n  p_module_key text,\n  p_now_ms bigint default (extract(epoch from now()) * 1000)::bigint\n)\nreturns boolean\nlanguage sql\nstable\nsecurity definer\nset search_path = public\nas $$\n  select public.company_module_effective_status(p_company_id, p_module_key, p_now_ms) <> 'off';\n$$;\n\n-- Caller helper for the existing static-app request context.\n-- req_company_id() already exists in the current enforcement migrations.\ncreate or replace function public.caller_has_module(p_module_key text)\nreturns boolean\nlanguage sql\nstable\nsecurity definer\nset search_path = public\nas $$\n  select public.company_has_module(public.req_company_id(), p_module_key);\n$$;\n\nalter table public.company_modules enable row level security;\nalter table public.module_audit_log enable row level security;\nalter table public.module_save_idempotency enable row level security;\n\n-- Read-only visibility for the owning company and the app owner.\n-- Writes are intentionally not granted here; phase 1 owner save must go through\n-- a reviewed RPC that validates dependencies, version, idempotency and legacy sync atomically.\ndrop policy if exists \"company modules read own\" on public.company_modules;\ncreate policy \"company modules read own\"\n  on public.company_modules\n  for select\n  to anon, authenticated\n  using (company_id = public.req_company_id() or public.is_owner());\n\ndrop policy if exists \"module audit owner read\" on public.module_audit_log;\ncreate policy \"module audit owner read\"\n  on public.module_audit_log\n  for select\n  to anon, authenticated\n  using (public.is_owner());\n\n-- No direct client policy for module_save_idempotency: RPC-only.\n\nrevoke all on public.company_modules from anon, authenticated;\ngrant select on public.company_modules to anon, authenticated;\nrevoke all on public.module_audit_log from anon, authenticated;\ngrant select on public.module_audit_log to anon, authenticated;\nrevoke all on public.module_save_idempotency from anon, authenticated;\n\ncommit;\n", "supabase-migration-modules-02-backfill.sql": "-- REVIEW ONLY — do not run without Mahmoud separate production SQL approval.\n-- Idempotent backfill. Approved 2026-12-19:\n-- Sigma (1): core+warehouse+crm_portals only.\n-- GV (15): core+warehouse+sales+finance+crm_portals+gold, POS off.\n-- Other current companies: core+warehouse only unless legacy flags prove a module;\n-- no silent Sales/Finance/Integrations expansion.\nbegin;\n\n-- Fail closed if a company outside approved Sigma/GV has legacy modules that\n-- would need dependency decisions. Current reviewed companies do not.\ndo $$\nbegin\n  if exists (\n    select 1 from public.companies\n    where id not in (1,15)\n      and (module_accounts=1 or module_portal=1 or module_pharmacy=1 or module_parts=1 or module_pos=1)\n  ) then\n    raise exception 'توجد شركة خارج Sigma وGV لديها موديولات قديمة تحتاج قرار مالك قبل الترحيل';\n  end if;\nend $$;\n\ncreate temporary table module_migration_new_companies on commit drop as\nselect c.id\nfrom public.companies c\nwhere not exists (\n  select 1 from public.module_audit_log a\n  where a.company_id=c.id and a.idempotency_key='approved-sigma-gv-grace-2026-12-19'\n);\n\nwith module_keys(module_key) as (values ('core'),\n('warehouse'),\n('procurement'),\n('sales'),\n('pos'),\n('finance'),\n('costing'),\n('manufacturing'),\n('quality_maintenance'),\n('projects_service'),\n('hr_payroll'),\n('crm_portals'),\n('analytics'),\n('integrations'),\n('tax_eta'),\n('pharmacy'),\n('gold'),\n('car_parts'),\n('supermarket')),\ndesired as (\n  select c.id company_id,m.module_key,\n    case\n      when m.module_key='core' then 'on'\n      when c.id=1 and m.module_key in ('warehouse','crm_portals') then 'on'\n      when c.id=15 and m.module_key in ('warehouse','sales','finance','crm_portals','gold') then 'on'\n      when c.id not in (1,15) and m.module_key='warehouse' and c.module_inventory=1 then 'on'\n      when c.id not in (1,15) and m.module_key='crm_portals' and c.module_portal=1 then 'on'\n      when c.id not in (1,15) and m.module_key='pharmacy' and c.module_pharmacy=1 and c.business_type='pharmacy' then 'on'\n      when c.id not in (1,15) and m.module_key='car_parts' and c.module_parts=1 and c.business_type='car_parts' then 'on'\n      when c.id not in (1,15) and m.module_key='pos' and c.module_pos=1 and c.company_kind<>'gold' then 'on'\n      else 'off'\n    end status,\n    case\n      when c.id=1 and m.module_key='crm_portals' then '{\"legacyException\":true,\"approvedDecision\":\"sigma-portal-grandfathered\"}'::jsonb\n      when c.id=15 and m.module_key='pos' then '{\"legacyModulePos\":1,\"approvedDecision\":\"zero-after-migration\"}'::jsonb\n      else '{}'::jsonb\n    end settings_json\n  from public.companies c cross join module_keys m\n)\ninsert into public.company_modules(company_id,module_key,status,starts_at,ends_at,grace_days,source,template_key,settings_json,updated_by,updated_at)\nselect company_id,module_key,status,null,null,7,'migration',null,settings_json,'owner-approved-migration',(extract(epoch from now())*1000)::bigint\nfrom desired\non conflict (company_id,module_key) do update set\n status=excluded.status,grace_days=7,source='migration',settings_json=excluded.settings_json,\n updated_by=excluded.updated_by,updated_at=excluded.updated_at;\n\ninsert into public.module_audit_log(company_id,actor,idempotency_key,before_json,after_json,warnings_json,created_at)\nselect c.id,'owner-approved-migration','approved-sigma-gv-grace-2026-12-19',\n jsonb_build_object('module_accounts',c.module_accounts,'module_inventory',c.module_inventory,'module_portal',c.module_portal,'module_pharmacy',c.module_pharmacy,'module_parts',c.module_parts,'module_pos',c.module_pos),\n coalesce((select jsonb_agg(to_jsonb(cm) order by cm.module_key) from public.company_modules cm where cm.company_id=c.id),'[]'::jsonb),\n '[\"Approved Sigma/GV/grace decisions 2026-12-19\"]'::jsonb,\n (extract(epoch from now())*1000)::bigint\nfrom public.companies c\nwhere not exists (\n select 1 from public.module_audit_log a\n where a.company_id=c.id and a.idempotency_key='approved-sigma-gv-grace-2026-12-19'\n);\n\n-- Legacy sync after assignments exist. GV POS is zeroed only here, after audit capture above.\nupdate public.companies c set\n module_inventory=case when public.company_has_module(c.id,'warehouse') then 1 else 0 end,\n module_portal=case when public.company_has_module(c.id,'crm_portals') then 1 else 0 end,\n module_pharmacy=case when public.company_has_module(c.id,'pharmacy') then 1 else 0 end,\n module_parts=case when public.company_has_module(c.id,'car_parts') then 1 else 0 end,\n module_pos=case when c.id=15 then 0 when public.company_has_module(c.id,'pos') then 1 else 0 end,\n module_accounts=case when public.company_has_module(c.id,'finance') or public.company_has_module(c.id,'gold') then 1 else 0 end,\n modules_version=modules_version + case when exists (select 1 from module_migration_new_companies n where n.id=c.id) then 1 else 0 end;\n\ncommit;\n", "supabase-migration-modules-03-owner-rpc.sql": "-- REVIEW ONLY — do not run without Mahmoud separate production SQL approval.\n-- Step 3: screen helper and atomic owner-save RPC.\n\nbegin;\n\n-- Screen -> module gate. This complements, and never replaces, caller_has_screen(),\n-- role permissions, member screens, company isolation and sector scope.\ncreate or replace function public.caller_has_module_screen(p_screen text)\nreturns boolean\nlanguage sql\nstable\nsecurity definer\nset search_path = public\nas $$\n  select case\n    when p_screen in ('gate','home','team','company','permissions','log','help','attendance') then public.caller_has_module('core')\n    when p_screen in ('stocktake','countday','count','distribution','requests','warehouses','compare','report') then public.caller_has_module('warehouse')\n    when p_screen = 'shopbuy' then public.caller_has_module('procurement')\n    when p_screen = 'shop' then (public.caller_has_module('sales') or public.caller_has_module('procurement') or public.caller_has_module('finance') or public.caller_has_module('pos') or public.caller_has_module('car_parts') or public.caller_has_module('pharmacy') or public.caller_has_module('gold'))\n    when p_screen = 'shopsale' then public.caller_has_module('sales')\n    when p_screen like 'pos%' then public.caller_has_module('pos')\n    when p_screen in ('shopaccounts','shopclose') then public.caller_has_module('finance')\n    when p_screen = 'assets' then public.caller_has_module('quality_maintenance')\n    when p_screen = 'shopparts' then public.caller_has_module('car_parts')\n    when p_screen in ('company_portal','gold_portal') then public.caller_has_module('crm_portals')\n    when p_screen = 'gold_hub' then public.caller_has_module('gold')\n    when p_screen = 'pharmacy_hub' then public.caller_has_module('pharmacy')\n    when p_screen = 'tax_eta_documents' then public.caller_has_module('tax_eta')\n    when p_screen in ('analytics','recommendations') then public.caller_has_module('analytics')\n    when p_screen = 'integrations' then public.caller_has_module('integrations')\n    when p_screen = 'hr_payroll' then public.caller_has_module('hr_payroll')\n    when p_screen = 'owner_modules' then public.is_owner()\n    else false\n  end;\n$$;\n\n-- Owner-only atomic save. p_assignments is a JSON array:\n-- [{\"module_key\":\"warehouse\",\"status\":\"on\",\"ends_at\":null,\"grace_days\":7,\n--   \"source\":\"manual\",\"template_key\":null,\"settings\":{}}]\n-- The function validates the complete desired state before writing. Any exception\n-- rolls back module rows, legacy flags, version, audit and idempotency together.\ncreate or replace function public.owner_save_company_modules(\n  p_company_id bigint,\n  p_assignments jsonb,\n  p_expected_version bigint,\n  p_idempotency_key text,\n  p_allow_legacy_exceptions boolean default false\n)\nreturns jsonb\nlanguage plpgsql\nsecurity definer\nset search_path = public\nas $$\ndeclare\n  v_company public.companies%rowtype;\n  v_existing jsonb;\n  v_before jsonb;\n  v_after jsonb;\n  v_now_ms bigint := (extract(epoch from now()) * 1000)::bigint;\n  v_result jsonb;\nbegin\n  if not public.is_owner() then\n    raise exception 'حفظ موديولات الشركة خاص بصاحب التطبيق فقط';\n  end if;\n  if coalesce(trim(p_idempotency_key), '') = '' then\n    raise exception 'مفتاح منع التكرار مطلوب لحفظ الموديولات';\n  end if;\n  if jsonb_typeof(p_assignments) <> 'array' then\n    raise exception 'حالات الموديولات يجب أن تصل كمصفوفة';\n  end if;\n\n  select result_json into v_existing\n  from public.module_save_idempotency\n  where company_id = p_company_id and idempotency_key = p_idempotency_key;\n  if v_existing is not null then\n    return v_existing || jsonb_build_object('idempotent_replay', true);\n  end if;\n\n  select * into v_company\n  from public.companies\n  where id = p_company_id\n  for update;\n  if not found then raise exception 'الشركة غير موجودة'; end if;\n  if v_company.modules_version <> p_expected_version then\n    raise exception 'تغيرت موديولات الشركة من جلسة أخرى؛ حدّث الصفحة وراجع الحالة الحالية قبل الحفظ';\n  end if;\n\n  if jsonb_array_length(p_assignments) <> 19 then\n    raise exception 'حفظ الموديولات يجب أن يرسل الحالة الكاملة للموديولات التسعة عشر';\n  end if;\n\n  if exists (\n    select 1 from jsonb_array_elements(p_assignments) a\n    where coalesce(nullif(a->>'source',''),'manual') not in ('template','manual','migration','trial')\n       or (a ? 'settings' and jsonb_typeof(a->'settings') <> 'object')\n  ) then raise exception 'مصدر أو إعدادات أحد الموديولات غير صحيحة'; end if;\n\n  -- Unknown or duplicate module keys.\n  if exists (\n    select 1\n    from jsonb_array_elements(p_assignments) a\n    where coalesce(a->>'module_key','') not in (\n      'core','warehouse','procurement','sales','pos','finance','costing','manufacturing',\n      'quality_maintenance','projects_service','hr_payroll','crm_portals','analytics',\n      'integrations','tax_eta','pharmacy','gold','car_parts','supermarket'\n    )\n  ) then raise exception 'يوجد موديول غير معروف في الحفظ'; end if;\n\n  if exists (\n    select a->>'module_key'\n    from jsonb_array_elements(p_assignments) a\n    group by a->>'module_key'\n    having count(*) > 1\n  ) then raise exception 'يوجد موديول مكرر في الحفظ'; end if;\n\n  -- Core, status, trial end, dates and grace.\n  if exists (\n    select 1 from jsonb_array_elements(p_assignments) a\n    where (a->>'module_key' = 'core' and coalesce(a->>'status','off') <> 'on')\n       or coalesce(a->>'status','') not in ('off','trial','on')\n       or (a->>'status' = 'trial' and nullif(a->>'ends_at','') is null)\n       or coalesce((a->>'grace_days')::integer,7) not between 0 and 30\n       or (\n         nullif(a->>'starts_at','') is not null\n         and nullif(a->>'ends_at','') is not null\n         and (a->>'ends_at')::bigint <= (a->>'starts_at')::bigint\n       )\n  ) then raise exception 'حالة أو تواريخ أو فترة سماح أحد الموديولات غير صحيحة'; end if;\n\n  -- In-development modules cannot activate for a real company.\n  if exists (\n    select 1 from jsonb_array_elements(p_assignments) a\n    where a->>'module_key' in ('costing','manufacturing','projects_service','tax_eta')\n      and a->>'status' <> 'off'\n  ) then raise exception 'يوجد موديول قيد التطوير لا يمكن تفعيله لشركة حقيقية بعد'; end if;\n\n  -- Activity and company-kind guards.\n  if exists (\n    select 1 from jsonb_array_elements(p_assignments) a\n    where a->>'status' <> 'off' and (\n      (a->>'module_key' = 'pharmacy' and v_company.business_type <> 'pharmacy')\n      or (a->>'module_key' = 'car_parts' and v_company.business_type <> 'car_parts')\n      or (a->>'module_key' = 'supermarket' and v_company.business_type <> 'supermarket')\n      or (a->>'module_key' = 'gold' and (v_company.business_type <> 'gold' or v_company.company_kind <> 'gold'))\n      or (a->>'module_key' = 'pos' and v_company.company_kind = 'gold')\n    )\n  ) then raise exception 'أحد الموديولات لا يناسب نشاط الشركة أو نوعها'; end if;\n\n  -- Dependency validation over the complete desired state.\n  -- Legacy exceptions are accepted only when explicitly allowed and marked in settings.\n  if exists (\n    with desired as (\n      select a->>'module_key' as module_key,\n             a->>'status' as status,\n             coalesce((a->'settings'->>'legacyException')::boolean,false) as legacy_exception\n      from jsonb_array_elements(p_assignments) a\n    ), deps(module_key, dependency_key) as (\n      values\n        ('warehouse','core'),('procurement','warehouse'),('sales','warehouse'),\n        ('pos','warehouse'),('pos','sales'),('finance','core'),('costing','finance'),\n        ('manufacturing','warehouse'),('quality_maintenance','warehouse'),\n        ('projects_service','core'),('hr_payroll','core'),('crm_portals','sales'),\n        ('analytics','core'),('integrations','core'),('tax_eta','finance'),\n        ('pharmacy','warehouse'),('pharmacy','procurement'),('pharmacy','pos'),\n        ('gold','warehouse'),('gold','sales'),('gold','finance'),\n        ('car_parts','warehouse'),('car_parts','procurement'),('car_parts','sales'),\n        ('supermarket','warehouse'),('supermarket','procurement'),('supermarket','pos')\n    )\n    select 1\n    from deps d\n    join desired child on child.module_key = d.module_key and child.status <> 'off'\n    left join desired parent on parent.module_key = d.dependency_key and parent.status <> 'off'\n    where parent.module_key is null\n      and not (p_allow_legacy_exceptions and child.legacy_exception)\n  ) then raise exception 'يوجد موديول مفتوح من دون اعتمادياته'; end if;\n\n  select coalesce(jsonb_agg(to_jsonb(cm) order by cm.module_key),'[]'::jsonb)\n  into v_before\n  from public.company_modules cm\n  where cm.company_id = p_company_id;\n\n  insert into public.company_modules (\n    company_id,module_key,status,starts_at,ends_at,grace_days,source,template_key,settings_json,updated_by,updated_at\n  )\n  select\n    p_company_id,\n    a->>'module_key',\n    a->>'status',\n    nullif(a->>'starts_at','')::bigint,\n    nullif(a->>'ends_at','')::bigint,\n    coalesce((a->>'grace_days')::integer,7),\n    coalesce(nullif(a->>'source',''),'manual'),\n    nullif(a->>'template_key',''),\n    coalesce(a->'settings','{}'::jsonb),\n    'owner',\n    v_now_ms\n  from jsonb_array_elements(p_assignments) a\n  on conflict (company_id,module_key) do update set\n    status = excluded.status,\n    starts_at = excluded.starts_at,\n    ends_at = excluded.ends_at,\n    grace_days = excluded.grace_days,\n    source = excluded.source,\n    template_key = excluded.template_key,\n    settings_json = excluded.settings_json,\n    updated_by = excluded.updated_by,\n    updated_at = excluded.updated_at;\n\n  -- Legacy sync in the same transaction. Gold POS legacy flag is zeroed;\n  -- its historical value remains in module_audit_log before_json.\n  update public.companies c set\n    modules_version = c.modules_version + 1,\n    module_accounts = case when public.company_has_module(p_company_id,'finance',v_now_ms)\n                              or public.company_has_module(p_company_id,'gold',v_now_ms) then 1 else 0 end,\n    module_inventory = case when public.company_has_module(p_company_id,'warehouse',v_now_ms) then 1 else 0 end,\n    module_portal = case when public.company_has_module(p_company_id,'crm_portals',v_now_ms) then 1 else 0 end,\n    module_pharmacy = case when public.company_has_module(p_company_id,'pharmacy',v_now_ms) then 1 else 0 end,\n    module_parts = case when public.company_has_module(p_company_id,'car_parts',v_now_ms) then 1 else 0 end,\n    module_pos = case when c.company_kind = 'gold' then 0\n                      when public.company_has_module(p_company_id,'pos',v_now_ms) then 1 else 0 end\n  where c.id = p_company_id;\n\n  select coalesce(jsonb_agg(to_jsonb(cm) order by cm.module_key),'[]'::jsonb)\n  into v_after\n  from public.company_modules cm\n  where cm.company_id = p_company_id;\n\n  v_result := jsonb_build_object(\n    'company_id',p_company_id,\n    'version',v_company.modules_version + 1,\n    'idempotent_replay',false\n  );\n\n  insert into public.module_audit_log (\n    company_id,actor,idempotency_key,before_json,after_json,warnings_json,created_at\n  ) values (\n    p_company_id,'owner',p_idempotency_key,v_before,v_after,'[]'::jsonb,v_now_ms\n  );\n\n  insert into public.module_save_idempotency (\n    company_id,idempotency_key,result_json,created_at\n  ) values (\n    p_company_id,p_idempotency_key,v_result,v_now_ms\n  );\n\n  return v_result;\nend;\n$$;\n\nrevoke all on function public.owner_save_company_modules(bigint,jsonb,bigint,text,boolean) from public;\ngrant execute on function public.owner_save_company_modules(bigint,jsonb,bigint,text,boolean) to anon, authenticated;\ncommit;\n", "supabase-migration-modules-05-verification.sql": "-- READ ONLY verification after an approved production run. Changes nothing.\nselect c.id,c.name,c.modules_version,c.module_accounts,c.module_inventory,c.module_portal,\n c.module_pharmacy,c.module_parts,c.module_pos,\n string_agg(cm.module_key,',' order by cm.module_key) filter (where cm.status<>'off') enabled_modules,\n count(cm.*) module_rows,\n min(cm.grace_days) min_grace,max(cm.grace_days) max_grace\nfrom public.companies c left join public.company_modules cm on cm.company_id=c.id\ngroup by c.id,c.name,c.modules_version,c.module_accounts,c.module_inventory,c.module_portal,\n c.module_pharmacy,c.module_parts,c.module_pos\norder by c.id;\n\nselect company_id,module_key,status,grace_days,settings_json\nfrom public.company_modules\nwhere (company_id=1 and status<>'off')\n   or (company_id=15 and (status<>'off' or module_key='pos'))\norder by company_id,module_key;\n\nselect tablename,policyname,permissive,cmd\nfrom pg_policies\nwhere schemaname='public' and policyname like 'module_gate_%'\norder by tablename;\n\nselect count(*) companies_without_19_module_rows\nfrom public.companies c\nwhere (select count(*) from public.company_modules cm where cm.company_id=c.id)<>19;\n\nselect count(*) restrictive_module_gates\nfrom pg_policies\nwhere schemaname='public' and policyname like 'module_gate_%' and permissive='RESTRICTIVE';\n\nselect kind,count(*) unknown_party_rows from public.shop_parties\nwhere kind not in ('customer','supplier') group by kind;\n\nselect kind,count(*) unknown_document_rows from public.shop_documents\nwhere kind not in ('sale','purchase','return') group by kind;\n"};


/* ===== app-ui-guard-v362.js ===== */

 
(function(){
 if(typeof document==="undefined")return;
 var dismissed=false,timer=null;
 function sized(el){
  if(!el)return false;
  var r=el.getBoundingClientRect();
  return r.width>=10&&r.height>=10;
 }
 function visible(el){
  if(!sized(el))return false;
  var r=el.getBoundingClientRect();
  var x=Math.min(innerWidth-2,Math.max(2,r.left+r.width/2));
  var y=Math.min(innerHeight-2,Math.max(2,r.top+Math.min(40,r.height/2)));
  var hit=document.elementFromPoint(x,y);
  return !!hit&&(hit===el||el.contains(hit)||hit.contains(el));
 }
 function alive(){
  var overlays=document.querySelectorAll("#modal-root .modal .box,.greg-sheet,.portal-modal,[role='dialog'],.support-panel,.popups .pop");
  for(var i=0;i<overlays.length;i++)if(sized(overlays[i]))return true;
  var app=document.getElementById("app");
  if(app&&!document.getElementById("boot-splash")&&sized(app)&&(app.innerText||"").trim().length>20)return true;
  return visible(app)||visible(document.querySelector(".gate-wrap"))||visible(document.querySelector("main,.wrap"));
 }
 function stopTimer(){if(timer){clearInterval(timer);timer=null;}}
 function check(){
  var card=document.getElementById("imu-repair");
  if(alive()){if(card)card.remove();stopTimer();return;}
  if(dismissed||card)return;
  var d=document.createElement("div");d.id="imu-repair";d.dir="rtl";
  d.innerHTML="<b>Inventory</b><p>الصفحة لم تظهر كاملة. جرّب إعادة التحميل؛ ولو استمرت المشكلة امسح كاش التطبيق المحلي. تنبيه: مسح الكاش قد يفقد تغييرات غير متزامنة على الجهاز، وبيانات السيرفر تبقى كما هي.</p><button type='button' id='imu-retry'>إعادة التحميل</button><button type='button' id='imu-clear'>مسح الكاش المحلي وإعادة التحميل</button><button type='button' id='imu-close'>إغلاق</button>";
  document.body.appendChild(d);
  document.getElementById("imu-retry").onclick=function(){location.reload();};
  document.getElementById("imu-clear").onclick=async function(){try{if(window.caches){var ks=await caches.keys();await Promise.all(ks.map(function(k){return caches.delete(k);}));}if(navigator.serviceWorker){var regs=await navigator.serviceWorker.getRegistrations();await Promise.all(regs.map(function(r){return r.unregister();}));}}catch(e){}location.reload();};
  document.getElementById("imu-close").onclick=function(){dismissed=true;var c=document.getElementById("imu-repair");if(c)c.remove();stopTimer();};
  if(!timer)timer=setInterval(check,3000);
 }
 setTimeout(check,6000);setTimeout(check,12000);
})();

 
(function(root){
"use strict";
var DAY=86400000, DEFAULT_GRACE=7;
var CATALOG={
 core:{name:"الأساس والإدارة",code:"CORE",section:"التشغيل",ready:"available",req:[],any:[],screens:["home","team","attendance","company","perms","log","help","settings","owner_modules"]},
 warehouse:{name:"المخازن والجرد",code:"MM/WM",section:"التشغيل",ready:"available",req:["core"],any:[],screens:["countday","count","distribute","requests","warehouses","compare","reports","products"]},
 procurement:{name:"المشتريات والموردين",code:"MM",section:"التشغيل",ready:"partial",req:["warehouse"],any:[],screens:["shopbuy"]},
 sales:{name:"المبيعات والعملاء",code:"SD",section:"التشغيل",ready:"partial",req:["warehouse"],any:[],screens:["shop","shopsale"]},
 pos:{name:"نقطة البيع وإدارة المحل",code:"POS",section:"التشغيل",ready:"available",req:["warehouse","sales"],any:[],blockedKinds:["gold"],screens:["pos"]},
 finance:{name:"الحسابات والخزينة والبنوك",code:"FI",section:"المالية والإدارة",ready:"partial",req:["core"],any:[],screens:["shopaccounts","shopclose","fin"]},
 costing:{name:"التكاليف والربحية",code:"CO",section:"المالية والإدارة",ready:"in_development",req:["finance"],any:[],screens:[]},
 manufacturing:{name:"التصنيع والإنتاج",code:"PP",section:"التشغيل",ready:"in_development",req:["warehouse"],any:[],screens:[]},
 quality_maintenance:{name:"الجودة والصيانة والأصول",code:"QM/PM",section:"التشغيل",ready:"in_development",req:["warehouse"],any:[],screens:["assets"]},
 projects_service:{name:"المشروعات والخدمات",code:"PS",section:"المالية والإدارة",ready:"in_development",req:["core"],any:[],screens:[]},
 hr_payroll:{name:"الموارد البشرية والرواتب",code:"HCM",section:"المالية والإدارة",ready:"in_development",req:["core"],any:[],screens:["hr_payroll"]},
 crm_portals:{name:"العملاء والتسويق والبوابات",code:"CRM",section:"النمو والربط",ready:"partial",req:["sales"],any:[],screens:["coportal","company_portal","gold_portal"]},
 analytics:{name:"التقارير والتحليلات",code:"BI",section:"النمو والربط",ready:"partial",req:["core"],any:[],screens:["analytics","reports-hub","advice"]},
 integrations:{name:"الربط والتكامل",code:"API",section:"النمو والربط",ready:"partial",req:["core"],any:[],screens:["integrations"]},
 tax_eta:{name:"الربط الضريبي ETA",code:"ETA",section:"النمو والربط",ready:"in_development",req:["finance"],any:[["sales","pos"]],screens:["tax_eta_documents"]},
 pharmacy:{name:"حزمة الصيدلية",code:"PHARMA",section:"حزم الأنشطة",ready:"available",req:["warehouse","procurement","pos"],any:[],types:["pharmacy"],screens:["pharmamodule"]},
 gold:{name:"حزمة الذهب",code:"GOLD",section:"حزم الأنشطة",ready:"available",req:["warehouse","sales","finance"],any:[],types:["gold"],kinds:["gold"],screens:["goldmodule","market","zakat"]},
 car_parts:{name:"حزمة قطع الغيار",code:"PARTS",section:"حزم الأنشطة",ready:"available",req:["warehouse","procurement","sales"],any:[],types:["car_parts"],screens:["shopparts"]},
 supermarket:{name:"حزمة السوبر ماركت",code:"RETAIL",section:"حزم الأنشطة",ready:"partial",req:["warehouse","procurement","pos"],any:[],types:["supermarket"],screens:["supermarket"]}
};
var KEYS=Object.keys(CATALOG);
var TEMPLATES={
 stocktake_only:{name:"جرد فقط",modules:["core","warehouse"]},
 shop:{name:"محل",modules:["core","warehouse","procurement","sales","pos","finance"]},
 trading:{name:"شركة تجارية أو توزيع",modules:["core","warehouse","procurement","sales","finance","crm_portals","analytics"]},
 factory:{name:"مصنع",modules:["core","warehouse","procurement","sales","finance","costing","manufacturing","quality_maintenance","hr_payroll","analytics"]},
 pharmacy:{name:"صيدلية",modules:["core","warehouse","procurement","sales","pos","finance","pharmacy"]},
 gold:{name:"محل ذهب",modules:["core","warehouse","sales","finance","crm_portals","gold"]},
 car_parts:{name:"قطع غيار",modules:["core","warehouse","procurement","sales","pos","finance","car_parts"]},
 supermarket:{name:"سوبر ماركت",modules:["core","warehouse","procurement","sales","pos","finance","supermarket"]},
 services:{name:"خدمات ومشروعات",modules:["core","projects_service","finance","hr_payroll"]}
};
var ACTIVITIES={
 warehouse:{label:"شركة / مخازن",businessType:"company",headline:"مخزنك تحت السيطرة، من العدّ لحد المحضر",sub:"جرد دقيق بالاسم أو الباركود أو الوزن، وكل فرق بسبب واضح وتقرير جاهز للاعتماد.",strip:["warehouse","procurement","finance","analytics","tax_eta"]},
 shop:{label:"محل / كاشير",businessType:"other",headline:"محلك ومخزنك في نظام واحد",sub:"بيع وكاشير ومشتريات وحسابات، مع جرد سريع يعرفك الفرق ومكانه.",strip:["pos","warehouse","procurement","sales","finance","tax_eta"]},
 pharmacy:{label:"صيدلية",businessType:"pharmacy",headline:"صلاحيات ونواقص قبل ما تبقى مشكلة",sub:"تشغيلات وبدائل وطلبية مقترحة، وكل حركة مربوطة بالمخزن والحسابات.",strip:["pharmacy","pos","procurement","warehouse","tax_eta"]},
 gold:{label:"ذهب",businessType:"gold",headline:"الجرام والعيار محسوبين صح",sub:"بيع وشراء وكسر وبوابة عميل، مع مخزن وجرد منفصلين عن حسابات الذهب.",strip:["gold","sales","finance","crm_portals","tax_eta"]},
 car_parts:{label:"قطع غيار",businessType:"car_parts",headline:"القطعة الصح من أول بحث",sub:"OEM وبدائل وتوافق سيارات وضمان وطلبات خاصة، مربوطة بالمخزن والمبيعات.",strip:["car_parts","warehouse","procurement","sales","tax_eta"]},
 supermarket:{label:"سوبر ماركت",businessType:"supermarket",headline:"رف وكاشير ومخزن بيتكلموا مع بعض",sub:"بيع سريع وصلاحيات وعروض وجرد من غير ما توقف المحل.",strip:["supermarket","pos","procurement","warehouse","tax_eta"]}
};
var SCREEN_MODULE={};
KEYS.forEach(function(k){CATALOG[k].screens.forEach(function(s){SCREEN_MODULE[s]=k;});});
SCREEN_MODULE.smart="analytics";
var SCREEN_MODULE_ANY={smart:["warehouse","analytics"],analytics:["warehouse","analytics"],"reports-hub":["warehouse","analytics"]};
SCREEN_MODULE.acct="finance";
SCREEN_MODULE.screens="core";
SCREEN_MODULE.custapp="crm_portals";
var ROLE_SCREENS={
 owner:null, manager:null,
 accountant:["home","team","attendance","reports","compare","analytics","reports-hub","fin","shopaccounts","shopclose","company","log","help"],
 storekeeper:["home","countday","count","distribute","requests","warehouses","team","attendance","assets","reports","help"],
 counter:["home","count","requests","warehouses","attendance","help"],
 cashier:["home","pos","shop","shopsale","products","attendance","help"],
 restricted:["home","count","attendance","help"]
};
function clone(x){return JSON.parse(JSON.stringify(x));}
function companyCtx(c){c=c||{};return{id:Number(c.id||0),name:c.name||"",businessType:c.business_type||c.businessType||"company",kind:c.company_kind||c.companyKind||c.kind||(c.business_type==="gold"?"gold":"company"),active:c.active==null?true:Number(c.active)!==0||c.active===true,demo:!!c.demo,legacy:c};}
function assignments(on,status){status=status||"on";var set={};(on||[]).forEach(function(k){set[k]=1;});return KEYS.map(function(k){return{moduleKey:k,status:k==="core"?"on":(set[k]?status:"off"),startsAt:null,endsAt:null,graceDays:DEFAULT_GRACE,settings:{}};});}
function legacyAssignments(company){
 var c=companyCtx(company), f=c.legacy||{};
 if(c.id===1||/Sigma Engineering/i.test(c.name))return assignments(["core","warehouse","crm_portals"]);
 if(c.id===15||/GV JEWELRY/i.test(c.name))return assignments(["core","warehouse","sales","finance","crm_portals","gold"]);
 var on={core:1};
 if(Number(f.module_inventory)===1)on.warehouse=1;
 if(Number(f.module_accounts)===1){on.finance=1;if(c.businessType==="gold"||c.kind==="gold"){on.warehouse=1;on.sales=1;on.gold=1;}}
 if(Number(f.module_portal)===1)on.crm_portals=1;
 if(Number(f.module_pharmacy)===1){["warehouse","procurement","sales","pos","pharmacy"].forEach(function(k){on[k]=1;});}
 if(Number(f.module_parts)===1){["warehouse","procurement","sales","car_parts"].forEach(function(k){on[k]=1;});}
 if(Number(f.module_pos)===1&&c.kind!=="gold"){["warehouse","sales","pos"].forEach(function(k){on[k]=1;});}
 return assignments(KEYS.filter(function(k){return on[k];}));
}
function normalizeRows(rows,company,loadError){
 var diagnostics=[];
 if(loadError||!Array.isArray(rows)||rows.length===0){
  diagnostics.push(loadError?("تعذر تحميل company_modules: "+loadError):"لا توجد صفوف company_modules؛ يعمل التوافق الرجعي بالمفاتيح القديمة.");
  return{assignments:legacyAssignments(company),source:"legacy_fallback",diagnostics:diagnostics};
 }
 var seen={},map={};
 rows.forEach(function(r){
  var k=r.module_key||r.moduleKey;
  if(!CATALOG[k]){diagnostics.push("موديول مجهول تم تجاهله: "+String(k));return;}
  if(seen[k]){diagnostics.push("صف مكرر تم تجاهله: "+CATALOG[k].name);return;}
  seen[k]=1;
  var status=["off","trial","on"].indexOf(r.status)>=0?r.status:"off";
  if(status!==r.status)diagnostics.push("حالة غير صحيحة لـ"+CATALOG[k].name+"؛ عوملت كمقفلة.");
  map[k]={moduleKey:k,status:k==="core"?"on":status,startsAt:r.starts_at||r.startsAt||null,endsAt:r.ends_at||r.endsAt||null,graceDays:r.grace_days==null?(r.graceDays==null?DEFAULT_GRACE:r.graceDays):r.grace_days,settings:r.settings_json||r.settings||{}};
 });
 KEYS.forEach(function(k){if(!map[k]){map[k]={moduleKey:k,status:k==="core"?"on":"off",startsAt:null,endsAt:null,graceDays:DEFAULT_GRACE,settings:{}};diagnostics.push("صف ناقص عومل كمقفل: "+CATALOG[k].name);}});
 return{assignments:KEYS.map(function(k){return map[k];}),source:"company_modules",diagnostics:diagnostics};
}
function baseEffective(company,a,now){
 var c=companyCtx(company),key=a.moduleKey,stored=key==="core"?"on":a.status;
 if(!c.active)return{moduleKey:key,storedStatus:stored,effectiveStatus:"off",reason:"company_inactive",inGrace:false};
 if(key==="core")return{moduleKey:key,storedStatus:"on",effectiveStatus:"on",reason:"core",inGrace:false};
 if(stored==="off")return{moduleKey:key,storedStatus:stored,effectiveStatus:"off",reason:"off",inGrace:false};
 var d=CATALOG[key];
 if(d.ready==="in_development"&&!c.demo)return{moduleKey:key,storedStatus:stored,effectiveStatus:"off",reason:"in_development",inGrace:false};
 if(d.types&&d.types.indexOf(c.businessType)<0)return{moduleKey:key,storedStatus:stored,effectiveStatus:"off",reason:"activity_mismatch",inGrace:false};
 if(d.kinds&&d.kinds.indexOf(c.kind)<0)return{moduleKey:key,storedStatus:stored,effectiveStatus:"off",reason:"company_kind_mismatch",inGrace:false};
 if(d.blockedKinds&&d.blockedKinds.indexOf(c.kind)>=0)return{moduleKey:key,storedStatus:stored,effectiveStatus:"off",reason:"company_kind_blocked",inGrace:false};
 if(a.startsAt&&now<Number(a.startsAt))return{moduleKey:key,storedStatus:stored,effectiveStatus:"off",reason:"not_started",inGrace:false};
 if(a.endsAt){
  var grace=(a.graceDays==null?DEFAULT_GRACE:Number(a.graceDays))*DAY;
  if(now>Number(a.endsAt)+grace)return{moduleKey:key,storedStatus:stored,effectiveStatus:"off",reason:"expired",inGrace:false};
  if(now>Number(a.endsAt))return{moduleKey:key,storedStatus:stored,effectiveStatus:stored,reason:"grace",inGrace:true};
 }
 return{moduleKey:key,storedStatus:stored,effectiveStatus:stored,reason:"active",inGrace:false};
}
function effectiveModules(company,list,now){
 now=now||Date.now();var map={};(list||[]).forEach(function(a){map[a.moduleKey]=a;});
 var out={};KEYS.forEach(function(k){out[k]=baseEffective(company,map[k]||{moduleKey:k,status:"off"},now);});
 var changed=true,guard=0;
 while(changed&&guard++<25){changed=false;KEYS.forEach(function(k){
  if(out[k].effectiveStatus==="off")return;
  var a=map[k]||{},legacy=a.settings&&a.settings.legacyException;
  var c=companyCtx(company);
  if(k==="crm_portals"&&(c.id===1||/Sigma Engineering/i.test(c.name)))legacy=true;
  if(legacy)return;
  var missing=CATALOG[k].req.some(function(d){return out[d].effectiveStatus==="off";})||CATALOG[k].any.some(function(g){return !g.some(function(d){return out[d].effectiveStatus!=="off";});});
  if(missing){out[k]={moduleKey:k,storedStatus:out[k].storedStatus,effectiveStatus:"off",reason:"missing_dependency",inGrace:false};changed=true;}
 });}
 return out;
}
function expiryAlerts(list,now){
 now=now||Date.now();var alerts=[];
 (list||[]).forEach(function(a){if(!a.endsAt||a.status==="off")return;var days=Math.ceil((Number(a.endsAt)-now)/DAY);
  if(days<=7&&days>3)alerts.push({moduleKey:a.moduleKey,days:days,level:7});
  else if(days<=3&&days>1)alerts.push({moduleKey:a.moduleKey,days:days,level:3});
  else if(days<=1&&days>=0)alerts.push({moduleKey:a.moduleKey,days:days,level:1});
  else if(days<0){var left=Math.ceil((Number(a.endsAt)+(a.graceDays==null?DEFAULT_GRACE:a.graceDays)*DAY-now)/DAY);if(left>=0)alerts.push({moduleKey:a.moduleKey,days:left,level:"grace"});}
 });
 return alerts;
}
function dependencyClosure(keys){
 var out={core:1};
 function visit(k){if(out[k])return;out[k]=1;CATALOG[k].req.forEach(visit);CATALOG[k].any.forEach(function(g){if(!g.some(function(x){return out[x];}))visit(g[0]);});}
 (keys||[]).forEach(visit);return KEYS.filter(function(k){return out[k];});
}
function validate(company,list,now){
 var errors=[],seen={},c=companyCtx(company);
 if(!Array.isArray(list)||list.length!==19)errors.push("الحفظ يحتاج حالة الموديولات الـ19 كاملة.");
 (list||[]).forEach(function(a){
  if(!CATALOG[a.moduleKey]){errors.push("موديول غير معروف: "+a.moduleKey);return;}
  if(seen[a.moduleKey])errors.push("الموديول مكرر: "+CATALOG[a.moduleKey].name);seen[a.moduleKey]=1;
  if(["off","trial","on"].indexOf(a.status)<0)errors.push("حالة غير صحيحة: "+CATALOG[a.moduleKey].name);
  if(a.moduleKey==="core"&&a.status!=="on")errors.push("الأساس والإدارة إلزامي ولا يمكن قفله.");
  if(a.status==="trial"&&!a.endsAt)errors.push("الموديول التجريبي يحتاج تاريخ انتهاء: "+CATALOG[a.moduleKey].name);
  if(a.startsAt&&a.endsAt&&Number(a.endsAt)<=Number(a.startsAt))errors.push("تاريخ الانتهاء قبل البدء: "+CATALOG[a.moduleKey].name);
  var g=a.graceDays==null?DEFAULT_GRACE:a.graceDays;
  if(!Number.isInteger(g)||g<0||g>30)errors.push("فترة السماح من 0 إلى 30 يومًا: "+CATALOG[a.moduleKey].name);
  if(a.status!=="off"){
   var d=CATALOG[a.moduleKey];
   if(d.ready==="in_development"&&!c.demo)errors.push(d.name+" قيد التطوير ولا يُفعّل لشركة حقيقية.");
   if(d.types&&d.types.indexOf(c.businessType)<0)errors.push(d.name+" لا يناسب نشاط الشركة.");
   if(d.kinds&&d.kinds.indexOf(c.kind)<0)errors.push(d.name+" لا يناسب نوع الشركة.");
   if(d.blockedKinds&&d.blockedKinds.indexOf(c.kind)>=0)errors.push(d.name+" مقفل لنوع الشركة الحالي.");
   if(a.moduleKey==="tax_eta"&&a.status==="on"&&!(a.settings&&a.settings.etaReady))errors.push("ETA لا يُفعّل إنتاجيًا قبل اعتماد البيانات والأكواد والتوقيع وبيئة الاختبار.");
  }
 });
 var eff=effectiveModules(company,list,now);
 KEYS.forEach(function(k){var a=(list||[]).find(function(x){return x.moduleKey===k;});if(!a||a.status==="off"||eff[k].reason!=="missing_dependency")return;
  var legacy=a.settings&&a.settings.legacyException;if(k==="crm_portals"&&(c.id===1||/Sigma Engineering/i.test(c.name)))legacy=true;
  if(!legacy)errors.push(CATALOG[k].name+" يحتاج اعتمادياته مفعّلة أولًا.");});
 return errors;
}
function templateDiff(company,current,templateKey){
 var t=TEMPLATES[templateKey];if(!t)throw new Error("قالب غير معروف");
 var c=companyCtx(company),skipped=t.modules.filter(function(k){return CATALOG[k].ready==="in_development"&&!c.demo;});
 var wanted=dependencyClosure(t.modules.filter(function(k){return skipped.indexOf(k)<0;}));
 var next=KEYS.map(function(k){var old=(current||[]).find(function(a){return a.moduleKey===k;})||{};return{moduleKey:k,status:k==="core"?"on":(wanted.indexOf(k)>=0?(old.status&&old.status!=="off"?old.status:"on"):"off"),startsAt:old.startsAt||null,endsAt:old.endsAt||null,graceDays:old.graceDays==null?DEFAULT_GRACE:old.graceDays,settings:old.settings||{}};});
 var opened=[],closed=[];
 next.forEach(function(a){var old=(current||[]).find(function(x){return x.moduleKey===a.moduleKey;});var os=old?old.status:"off";if(os==="off"&&a.status!=="off")opened.push(a.moduleKey);if(os!=="off"&&a.status==="off")closed.push(a.moduleKey);});
 return{assignments:next,opened:opened,closed:closed,skippedInDevelopment:skipped};
}
function legacyPreview(company,list,now){
 var eff=effectiveModules(company,list,now),c=companyCtx(company),on=function(k){return eff[k].effectiveStatus!=="off";};
 return{module_accounts:on("finance")||on("gold")?1:0,module_inventory:on("warehouse")?1:0,module_portal:on("crm_portals")?1:0,module_pharmacy:on("pharmacy")?1:0,module_parts:on("car_parts")?1:0,module_pos:c.kind==="gold"?0:(on("pos")?1:0)};
}
function visibleScreens(ctx){
 var eff=effectiveModules(ctx.company,ctx.assignments,ctx.now),role=ctx.role||"restricted";
 var roleScreens=ROLE_SCREENS[role],companyScreens=ctx.companyScreens||null,memberScreens=ctx.memberScreens||null;
 var expiredAll=KEYS.some(function(k){return eff[k].reason==="expired";})&&!KEYS.some(function(k){return k!=="core"&&eff[k].effectiveStatus!=="off";});
 return Object.keys(SCREEN_MODULE).filter(function(screen){
  var mod=SCREEN_MODULE[screen];
  if(!screenModuleAllowed(screen,eff))return false;
  if(expiredAll&&mod!=="core")return false;
  if(companyScreens&&companyScreens.indexOf(screen)<0)return false;
  if(roleScreens&&roleScreens.indexOf(screen)<0)return false;
  if(memberScreens&&memberScreens.indexOf(screen)<0)return false;
  if(ctx.sectorAllowed===false&&["warehouses","count","distribute","assets"].indexOf(screen)>=0)return false;
  return true;
 });
}
function upsells(ctx){
 if(["owner","manager","supervisor"].indexOf(ctx.role)<0)return[];
 var eff=effectiveModules(ctx.company,ctx.assignments,ctx.now);
 return KEYS.filter(function(k){return eff[k].effectiveStatus==="off"&&CATALOG[k].ready!=="in_development";});
}
function OwnerStore(companies){
 this.companies={};this.audit=[];this.idempotency={};this.failNext=false;
 var self=this;(companies||[]).forEach(function(c){self.companies[c.id]=clone(c);});
}
OwnerStore.prototype.save=function(companyId,list,version,idempotencyKey){
 if(this.idempotency[idempotencyKey])return clone(this.idempotency[idempotencyKey]);
 var c=this.companies[companyId];if(!c)throw new Error("الشركة غير موجودة.");
 if(version!==c.version)throw new Error("اتعدلت الموديولات من جلسة تانية؛ حدّث الشاشة وراجع قبل الحفظ.");
 var errors=validate(c,list);if(errors.length)throw new Error(errors.join(" "));
 if(this.failNext){this.failNext=false;throw new Error("فشل محاكاة بعد بدء الكتابة؛ اتعمل تراجع كامل ومفيش حاجة اتحفظت.");}
 var before=clone(c.assignments);c.assignments=clone(list);c.version++;
 var result={ok:true,version:c.version,legacy:legacyPreview(c,list),simulated:true};
 this.audit.push({companyId:companyId,before:before,after:clone(list),at:Date.now()});
 this.idempotency[idempotencyKey]=clone(result);return result;
};
var api={CATALOG:CATALOG,KEYS:KEYS,TEMPLATES:TEMPLATES,ACTIVITIES:ACTIVITIES,SCREEN_MODULE:SCREEN_MODULE,DEFAULT_GRACE:DEFAULT_GRACE,assignments:assignments,legacyAssignments:legacyAssignments,normalizeRows:normalizeRows,effectiveModules:effectiveModules,expiryAlerts:expiryAlerts,dependencyClosure:dependencyClosure,validate:validate,templateDiff:templateDiff,legacyPreview:legacyPreview,visibleScreens:visibleScreens,upsells:upsells,OwnerStore:OwnerStore,companyCtx:companyCtx};
api.VERSION="V122-register-tab-compact-alerts";root.InventoryModules=api;root.InventoryModulesTest=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;

 
if(typeof document==="undefined")return;
var state={loadedFor:"",loadingFor:"",redirectedFor:"",assignments:null,source:"",diagnostics:[],activity:"warehouse",ownerCompanyId:null,ownerDraft:null,ownerMessage:"",ownerLoading:false,ownerSaving:false,templatePreview:null,navRenderedFor:""};
 api.screenAllowed=function(screen){if(!loadAfterPin())return false;return screenModuleAllowed(screen,effectiveModules(currentCompany(),state.assignments));};
 api.isStocktakeOnly=function(){if(!loadAfterPin())return false;return stocktakeOnlyEffective(effectiveModules(currentCompany(),state.assignments));};
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function currentCompany(){try{return root.S&&root.S.company?root.S.company:null;}catch(e){return null;}}
function currentMember(){try{return root.me||null;}catch(e){return null;}}
function isOwnerPanel(){try{if(root.screenName==="ownerpanel")return true;if(root.screenName&&root.screenName!=="ownerpanel")return false;}catch(e){}return !!document.getElementById("owner-body")&&!!document.querySelector('[onclick*="ownerTogglePos"],[onclick*="ownerToggleParts"]');}
function roleOf(){
 try{if(root.adminMode)return"owner";}catch(e){}
 var m=currentMember();if(!m)return"restricted";
 var roles=[];try{roles=typeof root.myRoles==="function"?root.myRoles():[m.role];}catch(e){roles=[m.role];}
 if(roles.indexOf("manager")>=0||roles.indexOf("chairman")>=0||roles.indexOf("cfo")>=0)return"manager";
 if(roles.indexOf("accountant")>=0)return"accountant";
 if(roles.indexOf("storekeeper")>=0)return"storekeeper";
 if(roles.indexOf("counter")>=0)return"counter";
 return"restricted";
}
function imuHeaders(owner){
 var h={};try{h=typeof root.baseHeaders==="function"?root.baseHeaders():{};}catch(e){}
 if(owner){try{if(root.ownerPw)h["x-owner-pw"]=root.ownerPw;}catch(e){}}
 return h;
}
async function imuFetch(path,opts,owner){
 opts=opts||{};opts.headers=Object.assign(imuHeaders(owner),opts.headers||{});
 var base="";try{base=root.REST||((root.SB_URL||"")+"/rest/v1");}catch(e){}
 if(!base)throw new Error("إعدادات Supabase غير متاحة");
 var res=await fetch(base+path,opts);
 var text=await res.text();var data=null;try{data=text?JSON.parse(text):null;}catch(e){}
 if(!res.ok)throw new Error((data&&(data.message||data.hint||data.details))||text||("HTTP "+res.status));
 return data;
}
async function fetchCompanyModules(company,owner){
 return imuFetch("/company_modules?select=company_id,module_key,status,starts_at,ends_at,grace_days,source,template_key,settings_json&company_id=eq."+encodeURIComponent(company.id),{method:"GET"},owner);
}
function loadAfterPin(){
 var c=currentCompany(),m=currentMember();
 var inApp=false;try{inApp=root.screenName==="app";}catch(e){}
 if(!inApp||!c||!Number(c.id)||!m||!m.id){if(!inApp){state.loadedFor="";state.loadingFor="";state.assignments=null;state.navRenderedFor="";}return false;}
 var key=c.id+":"+m.id+":"+(root.LOCAL_DEMO?"demo":"real");
 if(state.loadedFor===key&&state.assignments)return true;
 if(state.loadingFor===key)return false;
 state.loadingFor=key;state.assignments=null;
 if(root.LOCAL_DEMO){
  /* V427 — الديمو بياخد نوعه من نشاط الشركة نفسه، وبيتفعّل فيه كل الموديولات عشان شاشات العرض (كاشير/حسابات/فريق) تفتح */
  var bt=String(c.business_type||"company");
  var actKey=bt==="gold"?"gold":bt==="pharmacy"?"pharmacy":bt==="car_parts"?"car_parts":bt==="supermarket"?"supermarket":(["other","clothing","electronics","food_store","home_goods","salon"].indexOf(bt)>=0?"shop":"warehouse");
  state.activity=actKey;
  var demoModules=["core","warehouse","procurement","sales","pos","finance","crm_portals","analytics","hr_payroll"];
  if(actKey==="gold")demoModules.push("gold");
  if(actKey==="pharmacy")demoModules.push("pharmacy");
  if(actKey==="car_parts")demoModules.push("car_parts");
  if(actKey==="supermarket")demoModules.push("supermarket");
  var demo={assignments:assignments(dependencyClosure(demoModules),"on")};
  state.loadedFor=key;state.loadingFor="";state.assignments=demo.assignments;state.source="demo_template";state.diagnostics=["ديمو موسوم؛ لا كتابة في شركة حقيقية — كل الموديولات مفتوحة للعرض."];return true;
 }
 fetchCompanyModules(c,false).then(function(rows){
  if(state.loadingFor!==key)return;
  var normalized=normalizeRows(rows,c,null);
  state.loadedFor=key;state.loadingFor="";state.assignments=normalized.assignments;state.source=normalized.source;state.diagnostics=normalized.diagnostics;sync();
 }).catch(function(e){
  if(state.loadingFor!==key)return;
  var normalized=normalizeRows(null,c,e&&e.message?e.message:String(e));
  state.loadedFor=key;state.loadingFor="";state.assignments=normalized.assignments;state.source=normalized.source;state.diagnostics=normalized.diagnostics;sync();
 });
 return false;
}
function injectFirstScreen(){
 var gate=document.querySelector(".gate-wrap");if(!gate||document.getElementById("modules-first-screen"))return;
 var saved="";try{saved=localStorage.getItem("inv-code")||localStorage.getItem("inv-company-code")||localStorage.getItem("inv-last-company-code")||"";if(saved==="DEMO")saved="";}catch(e){}
 var act=ACTIVITIES[state.activity];
 var box=document.createElement("section");box.id="modules-first-screen";box.className="imu-card";box.dir="rtl";
 box.innerHTML='<div class="imu-test">الموديولات حسب نشاط شركتك</div>'+
 '<h2>'+esc(act.headline)+'</h2><p class="imu-muted">'+esc(act.sub)+'</p>'+
 (saved?'<div class="imu-return"><b>أهلًا بيك تاني</b><span>آخر كود على الجهاز: <b dir="ltr">'+esc(saved)+'</b> — المتابعة لسه محتاجة اختيار اسمك وPIN.</span><button type="button" id="imu-continue">متابعة بنفس الكود</button></div>':"")+
 '<h3>جديد على Inventory؟ اختر نشاطك</h3><p class="imu-muted">النشاط يغيّر الرسالة والديمو والموديولات المعروضة. التجربة ٣٠ يوم مجانًا للكل + ٦ شهور لأول ١٠ شركات.</p>'+
 '<div class="imu-activities">'+Object.keys(ACTIVITIES).map(function(k){return'<button type="button" data-imu-activity="'+k+'" class="'+(k===state.activity?"on":"")+'">'+esc(ACTIVITIES[k].label)+'</button>';}).join("")+'</div>'+
 '<div class="imu-chips">'+act.strip.map(function(k){return'<span>'+esc(CATALOG[k].name)+(k==="tax_eta"?" — حسب التفعيل":"")+'</span>';}).join("")+'</div>'+
 '<div class="imu-actions"><button type="button" id="imu-demo">جرّب الديمو — بيانات تجريبية</button><button type="button" id="imu-register" class="ghost">سجّل شركتك وانتظر التفعيل</button></div>'+
 '<p class="imu-note">عندك كود شركة؟ استخدم كارت الدخول فوق: الكود يعرض اسم الشركة واللوجو فقط، ثم تختار اسمك وتدخل PIN. التسجيل الحالي يبقى بانتظار تفعيل صاحب التطبيق، والتجربة المجانية بتبدأ من لحظة التفعيل.</p>';
 var codeInput=document.getElementById("gate-code"),codeCard=codeInput&&codeInput.closest?codeInput.closest(".card"):null;
 if(codeCard&&codeCard.parentNode===gate)gate.insertBefore(box,codeCard.nextSibling);
 else{var ads=document.getElementById("gate-ads");if(ads&&ads.parentNode===gate)gate.insertBefore(box,ads);else gate.appendChild(box);}
 box.querySelectorAll("[data-imu-activity]").forEach(function(b){b.onclick=function(){state.activity=b.getAttribute("data-imu-activity");box.remove();injectFirstScreen();};});
 var cont=document.getElementById("imu-continue");if(cont)cont.onclick=function(){var inp=document.getElementById("gate-code");if(inp){inp.value=saved;inp.focus();inp.scrollIntoView({block:"center"});}};
 document.getElementById("imu-demo").onclick=function(){if(typeof root.enterDemo==="function")root.enterDemo(ACTIVITIES[state.activity].businessType);};
 document.getElementById("imu-register").onclick=function(){if(typeof root.openGateMore==="function")root.openGateMore();var r=document.getElementById("reg-name");if(r)r.scrollIntoView({block:"center"});};
}
function moduleOn(eff,k){return !!(eff[k]&&eff[k].effectiveStatus!=="off");}
function stocktakeOnlyEffective(eff){return moduleOn(eff,"warehouse")&&KEYS.every(function(k){return k==="core"||k==="warehouse"||!moduleOn(eff,k);});}
function screenModuleAllowed(screen,eff){
 if(screen==="shop")return ["sales","procurement","finance","pos","car_parts","pharmacy","supermarket"].some(function(k){return moduleOn(eff,k);});
 var mod=SCREEN_MODULE[screen],any=SCREEN_MODULE_ANY[screen]||[mod];
 if(!mod||!any.some(function(k){return moduleOn(eff,k);}))return false;
 if(stocktakeOnlyEffective(eff)&&mod==="core")return screen==="home"||screen==="settings";
 return true;
}
var ACTION_SCREEN={startCount:"count",openCountItem:"count",toggleLatestCountsS:"count",goReport:"reports",closeWhMinutesS:"reports",printOfficialMinutes:"reports",cmWhOpenS:"warehouses",addIssue:"warehouses"};
function narrowModuleNav(eff){
 document.querySelectorAll("[onclick]").forEach(function(el){
  var oc=el.getAttribute("onclick")||"",hide=false,m;
  m=/goTab\(['"]([^'"]+)['"]\)/.exec(oc);
  if(m&&!screenModuleAllowed(m[1],eff))hide=true;
  m=/shopGoS\(['"]([^'"]+)['"]\)/.exec(oc);
  if(m){
   var shopMap={sale:"sales",buy:"procurement",accounts:"finance",close:"pos",parts:"car_parts"};
   if(shopMap[m[1]]&&!moduleOn(eff,shopMap[m[1]]))hide=true;
  }
  if(/goldGo\(/.test(oc)&&!moduleOn(eff,"gold"))hide=true;
  if(/pharmaGo\(/.test(oc)&&!moduleOn(eff,"pharmacy"))hide=true;
  Object.keys(ACTION_SCREEN).forEach(function(fn){if(new RegExp("\\b"+fn+"\\s*\\(").test(oc)&&!screenModuleAllowed(ACTION_SCREEN[fn],eff))hide=true;});
  if(hide){el.style.display="none";el.setAttribute("data-imu-module-hidden","1");}
 });
}
function injectWorkspaceBar(){
 if(!loadAfterPin())return;
 var wrap=document.querySelector(".wrap");if(!wrap)return;
 var c=currentCompany(),role=roleOf(),eff=effectiveModules(c,state.assignments),alerts=expiryAlerts(state.assignments);
 var grace=KEYS.filter(function(k){return eff[k].inGrace;});
 var expired=KEYS.filter(function(k){return eff[k].reason==="expired";});
 narrowModuleNav(eff);
 try{root.navHideEmptyS();}catch(e){}
  
 try{
  var curTab=root.tab,redirectKey=state.loadedFor+":"+curTab;
  if(curTab&&curTab!=="home"&&!screenModuleAllowed(curTab,eff)&&state.redirectedFor!==redirectKey&&typeof root.goTab==="function"){
   state.redirectedFor=redirectKey;root.goTab("home");return;
  }
 }catch(e){}
 var old=document.getElementById("modules-workspace-bar");if(old)old.remove();
 var currentTab="";try{currentTab=root.tab||"";}catch(e){}
 var mustShow=alerts.length||grace.length||expired.length||(role==="owner"&&state.diagnostics.length);
 if(!mustShow&&currentTab!=="company")return;
 var bar=document.createElement("section");bar.id="modules-workspace-bar";bar.className="imu-bar";bar.dir="rtl";
 var html='<b>موديولات شركتك</b><span>'+KEYS.filter(function(k){return eff[k].effectiveStatus!=="off";}).map(function(k){return esc(CATALOG[k].name);}).join(" · ")+'</span>';
 if(alerts.length)html+='<div class="imu-alert">تنبيه انتهاء: '+alerts.map(function(a){return esc(CATALOG[a.moduleKey].name)+" ("+(a.level==="grace"?"داخل السماح، باقي "+a.days+" يوم":"باقي "+a.days+" يوم")+")";}).join("، ")+'</div>';
 if(grace.length)html+='<div class="imu-grace">أنت داخل فترة سماح 7 أيام؛ الشغل مستمر طبيعي. جدّد قبل انتهائها حتى لا تُقفل الموديولات المنتهية.</div>';
 if(expired.length&&!KEYS.some(function(k){return k!=="core"&&eff[k].effectiveStatus!=="off";}))html+='<div class="imu-expired">انتهت فترة السماح. المتاح الآن الشاشات الأساسية والتجديد وتصدير نسخة احتياطية؛ بياناتك محفوظة.</div>';
 if(role==="owner"&&state.diagnostics.length)html+='<details class="imu-diagnostic"><summary>تشخيص المالك فقط — مصدر الموديولات: '+esc(state.source)+'</summary>'+state.diagnostics.map(esc).join("<br>")+'</details>';
 var ups=upsells({company:c,assignments:state.assignments,role:role});
 if(ups.length&&(role==="manager"||role==="owner"))html+='<details><summary>فرص ترقية للمدير فقط</summary><div class="imu-chips">'+ups.map(function(k){return"<span>"+esc(CATALOG[k].name)+"</span>";}).join("")+'</div></details>';
 bar.innerHTML=html;
 var nav=wrap.querySelector("nav.nv-side"),main=wrap.querySelector("main#view");
 if(main&&main.parentNode===wrap)wrap.insertBefore(bar,main);
 else if(nav&&nav.parentNode===wrap)wrap.insertBefore(bar,nav.nextSibling);
 else wrap.insertBefore(bar,wrap.children[1]||null);
}
function ownerCompaniesList(){try{return (root.ownerCache&&root.ownerCache.companies)||[];}catch(e){return[];}}
function ownerCompany(){var list=ownerCompaniesList();if(!list.length)return null;if(!state.ownerCompanyId||!list.some(function(c){return Number(c.id)===Number(state.ownerCompanyId);}))state.ownerCompanyId=Number(list[0].id);return list.find(function(c){return Number(c.id)===Number(state.ownerCompanyId);});}
async function ensureOwnerDraft(){
 var c=ownerCompany();if(!c)return null;
 if(state.ownerDraft&&state.ownerDraft.companyId===Number(c.id))return state.ownerDraft;
 if(state.ownerLoading)return null;state.ownerLoading=true;state.ownerMessage="جارٍ تحميل موديولات الشركة…";
 try{
  var rows=await fetchCompanyModules(c,true);
  var normalized=normalizeRows(rows,c,null);
  state.ownerDraft={companyId:Number(c.id),version:Number(c.modules_version||0),assignments:normalized.assignments,source:normalized.source,diagnostics:normalized.diagnostics};
  state.ownerMessage=normalized.source==="legacy_fallback"?"تعذر تحميل company_modules؛ المعروض توافق رجعي بالمفاتيح القديمة.":"";
 }catch(e){
  var fallback=normalizeRows(null,c,e&&e.message?e.message:String(e));
  state.ownerDraft={companyId:Number(c.id),version:Number(c.modules_version||0),assignments:fallback.assignments,source:fallback.source,diagnostics:fallback.diagnostics};
  state.ownerMessage="تعذر تحميل company_modules؛ المعروض توافق رجعي بالمفاتيح القديمة.";
 }
 state.ownerLoading=false;var old=document.getElementById("modules-owner-screen");if(old)old.remove();renderOwnerModules();return state.ownerDraft;
}
function renderOwnerModules(){
 var app=document.getElementById("app");if(!app||document.getElementById("modules-owner-screen"))return;
 if(!isOwnerPanel()||!document.getElementById("ow-mods"))return;
 if(Number(state.ownerCompanyId)!==Number(root.ownerCoS)){state.ownerCompanyId=Number(root.ownerCoS);state.ownerDraft=null;state.ownerMessage="";}
 var _oc=ownerCompany();if(!_oc)return;
 if(!state.ownerDraft||state.ownerDraft.companyId!==Number(_oc.id)){ensureOwnerDraft();return;}
 document.querySelectorAll('[onclick*="ownerTogglePos"],[onclick*="ownerToggleParts"],[onclick*="ownerTogglePharmacy"],[onclick*="ownerToggleModule"]').forEach(function(b){b.style.display="none";b.setAttribute("data-imu-replaced","1");});
 var c=ownerCompany(),draft=state.ownerDraft,eff=effectiveModules(c,draft.assignments),legacy=legacyPreview(c,draft.assignments);
 var sections={};KEYS.forEach(function(k){(sections[CATALOG[k].section]=sections[CATALOG[k].section]||[]).push(k);});
 var box=document.createElement("section");box.id="modules-owner-screen";box.className="imu-card imu-owner";box.dir="rtl";
 var A=function(k){return draft.assignments.find(function(x){return x.moduleKey===k;});};
 box.innerHTML='<h2>الموديولات</h2><p class="imu-muted">القفل بيخفي بس، ومبيمسحش أي بيانات. التغيير بيتطبق لما تدوس احفظ.</p>'+
 '<p class="imu-note" data-imu-src="'+(draft.source||"")+'">'+(draft.source==="company_modules"?"✅ المصدر: جدول company_modules — "+draft.assignments.length+" موديول مسجّل للشركة دي":draft.source==="demo_template"?"🧪 ديمو: موديولات مفتوحة للعرض بس، مفيش كتابة":"⚠️ المصدر: توافق رجعي بالأعمدة القديمة في companies — قراءة company_modules فشلت أو رجعت فاضي"+((draft.diagnostics&&draft.diagnostics.length)?" ("+esc(String(draft.diagnostics[0]).slice(0,90))+")":""))+'</p>'+
 '<select id="imu-owner-company" hidden><option value="'+c.id+'">'+esc(c.name)+'</option></select>'+
 '<label for="imu-template">ابدأ من قالب جاهز</label><div class="imu-row ow-tpl"><select id="imu-template">'+Object.keys(TEMPLATES).map(function(k){return'<option value="'+k+'">'+esc(TEMPLATES[k].name)+'</option>';}).join("")+'</select><button type="button" id="imu-template-preview" class="ghost">شوف الفرق</button></div><div id="imu-template-diff" class="imu-note"></div>'+
 Object.keys(sections).map(function(sec){var ks=sections[sec].filter(function(k){return k!=="core";});if(!ks.length)return"";return'<h3>'+esc(sec)+'</h3><div class="imu-grid">'+ks.map(function(k){
  var a=A(k),dev=CATALOG[k].ready==="in_development",on=a.status!=="off",live=eff[k].effectiveStatus!=="off";
  return'<article class="imu-module'+(on?" on":"")+'"><div class="ow-row"><span><b>'+esc(CATALOG[k].name)+'</b><small>'+(dev?"لسه تحت التطوير":!on?"مقفول":!live?"مفتوح بس مش شغال: محتاج موديول تاني أو نشاط مناسب":a.status==="trial"?"تجربة"+(a.endsAt?" لحد "+new Date(a.endsAt).toLocaleDateString("en-GB"):""):"شغال")+'</small></span>'+
  '<button type="button" class="ow-sw'+(on?" on":"")+'" role="switch" aria-checked="'+on+'" aria-label="'+esc(CATALOG[k].name)+'" data-imu-sw="'+k+'"'+(dev&&!on?" disabled":"")+'><i></i></button></div>'+
  (on?'<details><summary>تجربة ومواعيد</summary><label>الحالة</label><select data-imu-status="'+k+'">'+["on","trial","off"].map(function(s){return'<option value="'+s+'"'+(a.status===s?" selected":"")+'>'+({off:"مقفول",trial:"تجربة لمدة",on:"مفتوح"}[s])+'</option>';}).join("")+'</select><label>ينتهي</label><input type="date" data-imu-ends="'+k+'" value="'+(a.endsAt?new Date(a.endsAt).toISOString().slice(0,10):"")+'"><label>أيام سماح بعدها</label><input type="number" min="0" max="30" data-imu-grace="'+k+'" value="'+(a.graceDays==null?7:a.graceDays)+'"></details>':'<select data-imu-status="'+k+'" hidden><option value="off" selected></option><option value="on"></option></select>')+'</article>';
 }).join("")+'</div>';}).join("")+
 '<details><summary>تفاصيل فنية</summary><p>الشاشات: '+visibleScreens({company:c,assignments:draft.assignments,role:"manager"}).join("، ")+'</p><pre dir="ltr">'+esc(JSON.stringify(legacy,null,2))+'</pre></details>'+
 '<div class="imu-savebar"><button type="button" id="imu-owner-save">احفظ الموديولات</button><button type="button" id="imu-owner-reload" class="ghost">رجّع المحفوظ</button><span id="imu-owner-message" role="status">'+esc(state.ownerMessage)+'</span></div>';
 box.querySelectorAll("[data-imu-sw]").forEach(function(b){b.onclick=function(){var k=b.getAttribute("data-imu-sw"),sel=box.querySelector('[data-imu-status="'+k+'"]');sel.value=A(k).status==="off"?"on":"off";sel.onchange();};});
 var ownerBody=document.getElementById("owner-body"),companiesCard=document.getElementById("owner-companies-card");
 var slot=document.getElementById("ow-mods");if(slot)slot.appendChild(box);
 else if(companiesCard&&companiesCard.parentNode)companiesCard.parentNode.insertBefore(box,companiesCard);
 else if(ownerBody)ownerBody.insertBefore(box,ownerBody.firstChild);
 else{var wrap=document.querySelector(".wrap")||app;wrap.insertBefore(box,wrap.children[1]||null);}
 document.getElementById("imu-owner-company").onchange=function(e){state.ownerCompanyId=Number(e.target.value);state.ownerDraft=null;state.ownerMessage="";box.remove();renderOwnerModules();};
 document.getElementById("imu-template-preview").onclick=function(){
  var key=document.getElementById("imu-template").value,diff=templateDiff(c,draft.assignments,key);state.templatePreview=diff;
  document.getElementById("imu-template-diff").innerHTML="هيتفتح: "+(diff.opened.map(function(k){return CATALOG[k].name;}).join("، ")||"لا شيء")+"<br>هيتقفل: "+(diff.closed.map(function(k){return CATALOG[k].name;}).join("، ")||"لا شيء")+"<br>مستبعد قيد التطوير: "+(diff.skippedInDevelopment.map(function(k){return CATALOG[k].name;}).join("، ")||"لا شيء")+'<br><button type="button" id="imu-template-apply">تطبيق كمسودة</button>';
  document.getElementById("imu-template-apply").onclick=function(){draft.assignments=diff.assignments;box.remove();renderOwnerModules();};
 };
 box.querySelectorAll("[data-imu-status]").forEach(function(sel){sel.onchange=function(){
  var k=sel.getAttribute("data-imu-status"),a=draft.assignments.find(function(x){return x.moduleKey===k;});
  if(sel.value==="off"){
   var dependents=KEYS.filter(function(x){return x!==k&&draft.assignments.find(function(y){return y.moduleKey===x;}).status!=="off"&&(CATALOG[x].req.indexOf(k)>=0||CATALOG[x].any.some(function(g){return g.indexOf(k)>=0;}));});
   if(dependents.length){state.ownerMessage="مش هينفع تقفل "+CATALOG[k].name+" لأن "+dependents.map(function(x){return CATALOG[x].name;}).join("، ")+" معتمد عليه.";box.remove();renderOwnerModules();return;}
  }
  a.status=sel.value;
  if(sel.value!=="off")dependencyClosure([k]).forEach(function(dep){var d=draft.assignments.find(function(x){return x.moduleKey===dep;});if(d.status==="off")d.status=dep==="core"?"on":"on";});
  if(sel.value==="trial"&&!a.endsAt)a.endsAt=Date.now()+30*DAY;
  box.remove();renderOwnerModules();
 };});
 box.querySelectorAll("[data-imu-ends]").forEach(function(inp){inp.onchange=function(){var a=draft.assignments.find(function(x){return x.moduleKey===inp.getAttribute("data-imu-ends");});a.endsAt=inp.value?new Date(inp.value+"T23:59:59").getTime():null;};});
 box.querySelectorAll("[data-imu-grace]").forEach(function(inp){inp.onchange=function(){var a=draft.assignments.find(function(x){return x.moduleKey===inp.getAttribute("data-imu-grace");});a.graceDays=Number(inp.value);};});
 document.getElementById("imu-owner-reload").onclick=function(){state.ownerDraft=null;state.ownerMessage="";box.remove();renderOwnerModules();};
 document.getElementById("imu-owner-save").onclick=async function(){
  if(state.ownerSaving)return;
  var msg=document.getElementById("imu-owner-message"),btn=document.getElementById("imu-owner-save");
  var errors=validate(c,draft.assignments);if(errors.length){state.ownerMessage=errors.join(" ");msg.textContent=state.ownerMessage;return;}
  state.ownerSaving=true;btn.disabled=true;msg.textContent="جارٍ الحفظ على السيرفر…";
  var payload=draft.assignments.map(function(a){return{module_key:a.moduleKey,status:a.status,starts_at:a.startsAt||null,ends_at:a.endsAt||null,grace_days:a.graceDays==null?7:Number(a.graceDays),source:a.source||"manual",template_key:a.templateKey||null,settings:a.settings||{}};});
  var allowLegacy=payload.some(function(a){return a.settings&&a.settings.legacyException;})||Number(c.id)===1;
  var idem="imu-"+c.id+"-"+draft.version+"-"+Date.now()+"-"+Math.random().toString(36).slice(2,12);
  try{
   var result=await imuFetch("/rpc/owner_save_company_modules",{method:"POST",body:JSON.stringify({p_company_id:Number(c.id),p_assignments:payload,p_expected_version:Number(draft.version),p_idempotency_key:idem,p_allow_legacy_exceptions:allowLegacy})},true);
   if(!result||result.version==null)throw new Error("السيرفر لم يؤكد نسخة الحفظ");
   draft.version=Number(result.version);c.modules_version=draft.version;
   state.ownerMessage="اتحفظت الموديولات على السيرفر — نسخة "+draft.version+(result.idempotent_replay?" (نتيجة محفوظة من نفس طلب الحفظ)":"")+".";
  }catch(e){state.ownerMessage="لم يتم الحفظ: "+(e&&e.message?e.message:String(e));}
  state.ownerSaving=false;btn.disabled=false;msg.textContent=state.ownerMessage;
 };
}
var scheduled=false;
function sync(){
 if(scheduled)return;scheduled=true;
 requestAnimationFrame(function(){scheduled=false;try{
  var ready=loadAfterPin();
  if(ready&&state.navRenderedFor!==state.loadedFor){
   state.navRenderedFor=state.loadedFor;
   var current="";try{current=root.tab||"";}catch(e){}
   if(current&&current!=="home"&&!screenModuleAllowed(current,effectiveModules(currentCompany(),state.assignments))&&typeof root.goTab==="function")root.goTab("home");
   else if(typeof root.render==="function")root.render();
  }
  injectFirstScreen();injectWorkspaceBar();renderOwnerModules();
 }catch(e){if(window.console)console.warn("modules-ui",e);}});
}
new MutationObserver(sync).observe(document.documentElement,{childList:true,subtree:true});
document.addEventListener("DOMContentLoaded",sync);sync();
})(typeof window!=="undefined"?window:globalThis);


/* ===== app-accounting-panel-v362.js ===== */

 
(function(){
"use strict";
var CHART=[["1010","الخزينة","asset"],["1020","البنك","asset"],["1030","مقاصة بطاقات","asset"],["1100","عملاء","asset"],["1200","المخزون بالتكلفة","asset"],["2010","موردون","liability"],["2110","ضريبة مستحقة","liability"],["3010","رأس المال","equity"],["3020","أرباح مرحّلة","equity"],["4010","مبيعات","revenue"],["4030","فائض جرد","revenue"],["4090","مرتجعات مبيعات","revenue"],["5010","تكلفة البضاعة المباعة","expense"],["6010","مصروفات تشغيل","expense"],["6020","عجز جرد / هالك مخزون","expense"]];
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function financeOn(){try{return !!(window.S&&S.company&&Number(S.company.module_accounts)===1);}catch(e){return false;}}
function isAccountant(){try{if(window.adminMode)return true;var r=(typeof memberRoles==="function"&&window.me)?memberRoles(me):[];return r.indexOf("accountant")>=0||r.indexOf("cfo")>=0||r.indexOf("finance_sector_manager")>=0;}catch(e){return false;}}
function toast(t){try{if(typeof showToastS==="function")showToastS(t);}catch(e){}}
function qKey(){return "inv-acct-queue-"+(S&&S.company?S.company.id:"x");}
function loadQ(){try{return JSON.parse(localStorage.getItem(qKey())||"[]");}catch(e){return[];}}
function saveQ(q){try{localStorage.setItem(qKey(),JSON.stringify(q));}catch(e){}}
function payCode(kind,paymentType){
 if(paymentType==="card")return "1030";
 if(paymentType==="bank"||paymentType==="transfer")return "1020";
 if(paymentType==="credit")return (kind==="purchase"||kind==="purchase_return")?"2010":"1100";
 return "1010";
}
async function postMovement(m){
 if(!financeOn()||window.LOCAL_DEMO)return null;
 var args={p_company_id:Number(S.company.id),p_kind:m.kind,p_source_id:String(m.sourceId),
  p_date:m.date,p_amount_minor:Math.round(Number(m.amount||0)*100),
  p_cost_minor:m.cost==null?null:Math.round(Number(m.cost)*100),
  p_pay_code:m.payCode||"1010",p_actor:(window.me&&me.name)||"system"};
 try{
  var r=await sbRpc("acct_post_document",args);
  toast(r&&r.idempotent_replay?"القيد موجود بالفعل — لم يتكرر":"اترحّل القيد في الخلفية ✓");
  return r;
 }catch(e){
  var q=loadQ();q.push({args:args,error:e&&e.message?e.message:String(e)});saveQ(q);
  toast("الحركة اتحفظت لكن القيد ما اترحّلش: "+(e&&e.message?e.message:e)+" — في قائمة إعادة المحاولة ("+q.length+")");
  return null;
 }
}
async function retryQueue(){
 var q=loadQ(),left=[];
 for(var i=0;i<q.length;i++){try{await sbRpc("acct_post_document",q[i].args);}catch(e){left.push({args:q[i].args,error:e&&e.message?e.message:String(e)});}}
 saveQ(left);
 toast(left.length?("لسه "+left.length+" قيد مستني: "+left[0].error):"كل القيود المعلقة اترحّلت ✓");
 renderPanel(true);return left.length;
}
 
if(typeof sbInsert==="function"&&!window.__acctHooked){
 window.__acctHooked=true;
 var origInsert=sbInsert;
 sbInsert=async function(table,rows,opts){
  var res=await origInsert(table,rows,opts);
  try{
   if(financeOn()&&!window.LOCAL_DEMO&&table==="shop_expenses"&&Array.isArray(res)){
    for(var i=0;i<res.length;i++){var r=res[i];
     postMovement({kind:"expense",sourceId:"exp:"+r.id,amount:r.amount,cost:null,payCode:"1010",
      date:new Date(r.created_at||Date.now()).toISOString().slice(0,10)});}
   }
   if(financeOn()&&!window.LOCAL_DEMO&&table==="shop_document_lines"&&Array.isArray(rows)&&rows.length){
    var docId=rows[0].document_id;
    var cost=rows.reduce(function(s,l){return s+Number(l.qty||0)*Number(l.unit_cost||0);},0);
    sbSelect("shop_documents",{select:"*",id:"eq."+docId,company_id:"eq."+S.company.id}).then(function(docs){
     var d=docs&&docs[0];if(!d)return;
     var kind={sale:"sale",purchase:"purchase",return:"sale_return",purchase_return:"purchase_return"}[d.kind];
     if(!kind)return;
     postMovement({kind:kind,sourceId:"doc:"+d.id,amount:d.total,cost:cost,
      payCode:payCode(kind,d.payment_type),
      date:new Date(d.created_at||Date.now()).toISOString().slice(0,10)});
    }).catch(function(e){toast("الحركة اتحفظت لكن القيد ما اترحّلش: "+(e&&e.message?e.message:e));});
   }
  }catch(e){}
  return res;
 };
}
function computeStatements(accounts,lines){
 var chart=(accounts&&accounts.length)?accounts.map(function(a){return[a.code,a.name_ar,a.account_type];}):CHART;
 var bal={};
 (lines||[]).forEach(function(l){bal[l.account_code]=(bal[l.account_code]||0)+Number(l.debit_minor||0)-Number(l.credit_minor||0);});
 function sum(type){return chart.filter(function(c){return c[2]===type;}).reduce(function(s,c){return s+(bal[c[0]]||0);},0);}
 var assets=sum("asset"),liabilities=-sum("liability"),equity=-sum("equity");
 var revenue=-sum("revenue"),expenses=sum("expense"),profit=revenue-expenses;
 return{chart:chart,bal:bal,assets:assets,liabilities:liabilities,equity:equity,revenue:revenue,
  expenses:expenses,profit:profit,balanced:assets===liabilities+equity+profit};
}
function money(minor){return (Number(minor||0)/100).toLocaleString("ar-EG",{minimumFractionDigits:2,maximumFractionDigits:2})+" ج";}
var panelOpen=false,panelData=null;
async function loadPanel(){
 var cid=S.company.id;
 var accounts=await sbSelect("acct_accounts",{select:"*",company_id:"eq."+cid});
 var lines=await sbSelectAll("acct_journal_lines",{select:"*",company_id:"eq."+cid});
 var entries=await sbSelect("acct_journal_entries",{select:"*",company_id:"eq."+cid,order:"id.desc",limit:"20"});
 return{accounts:accounts,lines:lines,entries:entries};
}
function tableHtml(title,rows){
 return "<details open style='margin:8px 0'><summary><b>"+esc(title)+"</b></summary>"+
 "<div style='overflow-x:auto'><table style='width:100%;border-collapse:collapse'>"+rows+"</table></div></details>";
}
async function renderPanel(force){
 var old=document.getElementById("acct-panel");
 if(!financeOn()||!window.S||!S.company||window.screenName!=="app"){if(old)old.remove();return;}
  
 var hasFin=false;try{hasFin=navSecsS().some(function(x){return x.ids.indexOf("fin")>=0||x.ids.indexOf("gold:goldfin")>=0;});}catch(e){}
 if(!(tab==="fin"||(tab==="goldmodule"&&goldView==="goldfin")||(!hasFin&&tab==="assets"))){if(old)old.remove();return;}
 var wrap=document.querySelector(".wrap");if(!wrap)return;
 if(old&&!force)return;
 if(old)old.remove();
 var q=loadQ();
 var box=document.createElement("section");box.id="acct-panel";box.dir="rtl";
 box.style.cssText="background:var(--card,#fff);color:var(--text,#111);border:1px solid var(--border,#ccc);border-radius:14px;padding:12px;margin:10px 0;max-width:100%;box-sizing:border-box";
 var head="<b>القوائم المالية — من القيود المرحّلة في الخلفية</b>"+
  "<div class='small mut'>الشجرة مقترحة حتى اعتماد المحاسب · تكلفة المخزون: متوسط مرجح (إعداد)"+
  (q.length?" · قيود معلقة: "+q.length+" <button type='button' class='ghost' id='acct-retry'>إعادة المحاولة</button>":"")+"</div>"+
  "<button type='button' class='ghost' id='acct-toggle' style='margin-top:10px;min-height:44px'>"+(panelOpen?"إخفاء القوائم":"عرض ميزان المراجعة وقائمة الدخل والميزانية")+"</button><div id='acct-body'></div>";
 box.innerHTML=head;
 var main=wrap.querySelector("main#view");
 if(main&&main.parentNode===wrap)wrap.insertBefore(box,main);else wrap.appendChild(box);
 var rb=document.getElementById("acct-retry");if(rb)rb.onclick=function(){retryQueue();};
 document.getElementById("acct-toggle").onclick=async function(){
  panelOpen=!panelOpen;
  if(!panelOpen){renderPanel(true);return;}
  var body=document.getElementById("acct-body");body.innerHTML="جارٍ التحميل…";
  try{
   panelData=await loadPanel();
   var st=computeStatements(panelData.accounts,panelData.lines);
   var tb=st.chart.map(function(c){var b=st.bal[c[0]]||0;
    return "<tr><td>"+esc(c[0])+" "+esc(c[1])+"</td><td>"+(b>0?money(b):"—")+"</td><td>"+(b<0?money(-b):"—")+"</td></tr>";}).join("");
   var inc=st.chart.filter(function(c){return c[2]==="revenue"||c[2]==="expense";}).map(function(c){
    var b=st.bal[c[0]]||0;return "<tr><td>"+esc(c[1])+"</td><td>"+money(c[2]==="revenue"?-b:b)+"</td></tr>";}).join("")+
    "<tr><td><b>صافي الربح</b></td><td><b>"+money(st.profit)+"</b></td></tr>";
   var sheet="<tr><td>الأصول</td><td>"+money(st.assets)+"</td></tr>"+
    "<tr><td>الخصوم</td><td>"+money(st.liabilities)+"</td></tr>"+
    "<tr><td>حقوق الملكية</td><td>"+money(st.equity)+"</td></tr>"+
    "<tr><td>ربح الفترة</td><td>"+money(st.profit)+"</td></tr>"+
    "<tr><td><b>الميزانية متوازنة؟</b></td><td><b>"+(st.balanced?"أيوه ✓":"لا — راجع القيود")+"</b></td></tr>";
   var entriesHtml=(panelData.entries||[]).map(function(e){
    return "<div class='small'>قيد #"+e.id+" · "+esc(e.source_type)+" · "+esc(e.entry_date)+" · "+esc(e.status)+
     (isAccountant()&&e.status==="posted"?" <button type='button' data-acct-cancel='"+e.id+"'>إلغاء بقيد عكسي</button>":"")+"</div>";}).join("");
   body.innerHTML=tableHtml("ميزان المراجعة — مدين ودائن لكل حساب",tb)+
    tableHtml("قائمة الدخل — إيرادات ومصروفات وصافي الربح",inc)+
    tableHtml("الميزانية العمومية — أصول مقابل خصوم وملكية وربح",sheet)+
    "<details><summary><b>آخر القيود</b></summary>"+(entriesHtml||"<div class='small mut'>مفيش قيود لسه — الشجرة بتتزرع بأمر المالك بعد اعتماد المحاسب.</div>")+"</details>"+
    (isAccountant()?"<div style='margin-top:8px'><label>إقفال فترة (محاسب فقط) <input id='acct-period' placeholder='2026-12' style='max-width:110px'></label> <button type='button' id='acct-close'>إقفال الفترة</button></div>":"<div class='small mut'>إقفال الفترة وإلغاء القيد لصلاحية محاسب فقط.</div>");
   body.querySelectorAll("[data-acct-cancel]").forEach(function(b){b.onclick=async function(){
    var reason=prompt("سبب إلغاء القيد (إلزامي)");if(!reason)return;
    try{await sbRpc("acct_cancel_entry",{p_company_id:Number(S.company.id),p_entry_id:Number(b.getAttribute("data-acct-cancel")),p_date:new Date().toISOString().slice(0,10),p_reason:reason,p_actor:(me&&me.name)||"accountant"});
     toast("اتلغى القيد بقيد عكسي ✓");panelOpen=true;renderPanel(true);
     setTimeout(function(){var t=document.getElementById("acct-toggle");if(t)t.click();},50);
    }catch(e){toast("ما اتلغاش: "+(e&&e.message?e.message:e));}
   };});
   var cb=document.getElementById("acct-close");
   if(cb)cb.onclick=async function(){
    var p=document.getElementById("acct-period").value.trim();
    if(!/^\d{4}-\d{2}$/.test(p)){toast("اكتب الفترة بصيغة 2026-12");return;}
    try{await sbRpc("acct_close_period",{p_company_id:Number(S.company.id),p_period:p,p_actor:(me&&me.name)||"accountant"});
     toast("اتقفلت فترة "+p+" ✓");}catch(e){toast("ما اتقفلتش: "+(e&&e.message?e.message:e));}
   };
  }catch(e){body.innerHTML="<div class='err'>تعذر تحميل القوائم: "+esc(e&&e.message?e.message:e)+"</div>";}
 };
}
window.InventoryAccounting={financeOn:financeOn,isAccountant:isAccountant,postMovement:postMovement,
 retryQueue:retryQueue,computeStatements:computeStatements,payCode:payCode,CHART:CHART};
var scheduled=false;
function sync(){if(scheduled)return;scheduled=true;
 requestAnimationFrame(function(){scheduled=false;try{renderPanel(false);}catch(e){}});}
new MutationObserver(sync).observe(document.documentElement,{childList:true,subtree:true});
document.addEventListener("DOMContentLoaded",sync);sync();
})();


/* ===== app-zoom-v362.js ===== */

 
(function(){
  var MIN = 0.7, MAX = 1.5, STEP = 0.1, KEY = "inventory-ui-zoom", POS_KEY = "inventory-ui-zoom-pos";
  function clamp(z){ z = Math.round(z * 10) / 10; return Math.min(MAX, Math.max(MIN, z)); }
  function load(){ try { var z = parseFloat(localStorage.getItem(KEY) || "1"); return clamp(isFinite(z) ? z : 1); } catch(e){ return 1; } }
  var zoom = load();
  var ctl = document.createElement("div");
  ctl.id = "zoom-ctl";
  ctl.setAttribute("role", "group");
  ctl.setAttribute("aria-label", "حجم الشاشة — تكبير وتصغير، اسحب الكبسولة لتحريكها");
  ctl.title = "اسحب الكبسولة لتحريكها";
  ctl.innerHTML =
    '<button type="button" id="zoom-out" aria-label="تصغير الشاشة" title="تصغير الشاشة (الحد الأدنى 70%)">−</button>' +
    '<button type="button" id="zoom-pct" class="zoom-pct" dir="ltr" aria-label="حجم الشاشة الحالي — دوس للرجوع إلى 100%" title="دوس للرجوع إلى 100%">100%</button>' +
    '<button type="button" id="zoom-in" aria-label="تكبير الشاشة" title="تكبير الشاشة (الحد الأقصى 150%)">+</button>';
   
  var pos = { dx: 0, dy: 0 };
  try {
    var saved = JSON.parse(localStorage.getItem(POS_KEY) || "null");
    if (saved && isFinite(saved.dx) && isFinite(saved.dy)) pos = { dx: saved.dx, dy: saved.dy };
  } catch(e){}
  function savePos(){ try { localStorage.setItem(POS_KEY, JSON.stringify(pos)); } catch(e){} }
  var painted = { dx: 0, dy: 0 };
  function clampPos(){
    var r = ctl.getBoundingClientRect();
    if (!r.width || !r.height) return;
     
    var baseLeft = r.left - painted.dx, baseTop = r.top - painted.dy;
    pos.dx = Math.min(window.innerWidth - 4 - r.width - baseLeft, Math.max(4 - baseLeft, pos.dx));
    pos.dy = Math.min(window.innerHeight - 4 - r.height - baseTop, Math.max(4 - baseTop, pos.dy));
  }
  function paintPos(){
    painted = { dx: pos.dx, dy: pos.dy };
    ctl.style.transform = "translate(" + pos.dx + "px," + pos.dy + "px)";
  }
   
  var idleTimer = null, wokeAt = 0, justWoke = false;
  function wake(){
    if (ctl.classList.contains("zoom-idle")) { wokeAt = Date.now(); ctl.classList.remove("zoom-idle"); clampPos(); paintPos(); }
    if (idleTimer) clearTimeout(idleTimer);
    idleTimer = setTimeout(function(){ ctl.classList.add("zoom-idle"); }, 2600);
  }
  function apply(save){
    zoom = clamp(zoom);
    document.documentElement.style.zoom = zoom === 1 ? "" : String(zoom);
    var pct = ctl.querySelector("#zoom-pct");
    pct.textContent = Math.round(zoom * 100) + "%";
    ctl.querySelector("#zoom-in").disabled = zoom >= MAX;
    ctl.querySelector("#zoom-out").disabled = zoom <= MIN;
     
    ctl.style.zoom = String(1 / zoom);
    var baseBottom = window.innerWidth <= 700 ? 72 : 14;
    ctl.style.bottom = "calc(" + (baseBottom / zoom) + "px + env(safe-area-inset-bottom))";
    ctl.style.insetInlineEnd = (14 / zoom) + "px";
    clampPos();
    paintPos();
    if (save) { try { localStorage.setItem(KEY, String(zoom)); } catch(e){} }
  }
  ctl.querySelector("#zoom-in").addEventListener("click", function(){ zoom = clamp(zoom + STEP); apply(true); wake(); });
  ctl.querySelector("#zoom-out").addEventListener("click", function(){ zoom = clamp(zoom - STEP); apply(true); wake(); });
  ctl.querySelector("#zoom-pct").addEventListener("click", function(){ zoom = 1; apply(true); wake(); });
   
  var drag = null, suppressClick = false;
  ctl.addEventListener("pointerdown", function(e){
    wake();
    justWoke = Date.now() - wokeAt < 120;  
    drag = { id: e.pointerId, startX: e.clientX, startY: e.clientY, dx: pos.dx, dy: pos.dy, moved: false };
  });
  window.addEventListener("pointermove", function(e){
    if (!drag || e.pointerId !== drag.id) return;
    var mx = e.clientX - drag.startX, my = e.clientY - drag.startY;
    if (!drag.moved && Math.hypot(mx, my) < 7) return;
    drag.moved = true;
    ctl.classList.add("zoom-dragging");
    pos.dx = drag.dx + mx;
    pos.dy = drag.dy + my;
    clampPos();
    paintPos();
    wake();
    if (e.cancelable) e.preventDefault();
  }, { passive: false });
  function endDrag(e){
    if (!drag || e.pointerId !== drag.id) return;
    if (drag.moved) {  
      var r = ctl.getBoundingClientRect(); pos.dx += r.left + r.width / 2 < window.innerWidth / 2 ? -9999 : 9999; clampPos(); paintPos(); suppressClick = true; justWoke = false; savePos(); }
    drag = null;
    ctl.classList.remove("zoom-dragging");
    wake();
  }
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);
  ctl.addEventListener("click", function(e){
    if (suppressClick || justWoke) { suppressClick = false; justWoke = false; e.preventDefault(); e.stopPropagation(); return; }
    wake();
  }, true);
  ctl.addEventListener("pointerenter", wake);
  ctl.addEventListener("focusin", wake);
  window.addEventListener("resize", function(){ apply(false); });
  function mount(){ if (!document.body) return; document.body.appendChild(ctl); apply(false); wake(); }
  if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);
  window.InventoryZoom = {
    get: function(){ return zoom; },
    set: function(z){ zoom = clamp(z); apply(true); wake(); return zoom; },
    resetPos: function(){ pos = { dx: 0, dy: 0 }; savePos(); apply(false); wake(); },
    min: MIN, max: MAX
  };
})();


/* ===== app-offline-queue-v362.js ===== */

 
(function(){
  "use strict";

   
  var offQ = [], revQ = [], offLoadedKey = null;
  function offKey(){ return "inv-offline-pos-" + (S && S.company ? S.company.id : 0); }
  function revKey(){ return "inv-offline-pos-review-" + (S && S.company ? S.company.id : 0); }
  function offLoad(){
    try { var r = localStorage.getItem(offKey()); var p = r ? JSON.parse(r) : []; offQ = Array.isArray(p) ? p : []; } catch(e){ offQ = []; }
    try { var r2 = localStorage.getItem(revKey()); var p2 = r2 ? JSON.parse(r2) : []; revQ = Array.isArray(p2) ? p2 : []; } catch(e){ revQ = []; }
    offLoadedKey = offKey();
  }
  /* V569 — ممنوع نكتب طابور فاضي فوق طابور مش متحمّل (ده كان بيمسح فواتير الأوفلاين وقت الإقلاع) */
  function offSave(){
    var k = offKey();
    try {
      if (offLoadedKey !== k && !offQ.length) {
        var raw = localStorage.getItem(k);
        if (raw && raw !== "[]") return;
      }
    } catch(e){}
    try { localStorage.setItem(offKey(), JSON.stringify(offQ)); } catch(e){}
  }
  function revSave(){ try { localStorage.setItem(revKey(), JSON.stringify(revQ)); } catch(e){} }
  function offCount(){ return offQ.length; }
  function revCount(){ return revQ.length; }
  function offAdd(inv){ offQ.push(inv); offSave(); }
  function revAdd(inv, why){
    inv.why = String(why || ""); inv.reviewed = false;
    revQ.push(inv); revSave();
  }
  function revClear(){
    revQ = revQ.filter(function(x){ return !x.reviewed; }); revSave();
  }
  window.posOffLoadS = offLoad;
  window.posOffCountS = offCount;
  window.posRevCountS = revCount;
  window.posRevClearS = revClear;

   
  var guard = null;       
  var guardBusy = false;
  function guardKey(){ return "inv-pos-guard-" + (S && S.company ? S.company.id : 0); }
  function guardProbe(){
    return new Promise(function(resolve){
      if (guard !== null) { resolve(guard); return; }
      if (guardBusy) { resolve(false); return; }
      guardBusy = true;
      if (LOCAL_DEMO) { guard = true; guardBusy = false; resolve(true); return; }
      var body = { p_till_id: -1, p_lines: [], p_pay_method: "cash", p_paid: 0, p_party_id: null,
        p_invoice_discount: 0, p_supervisor_id: null, p_supervisor_pin: null,
        p_client_ref: "probe-" + Date.now() };
      fetch(REST + "/rpc/pos_sale_v2", { method: "POST", headers: baseHeaders(), body: JSON.stringify(body) })
        .then(function(res){ return res.text().then(function(t){ return { status: res.status, text: t }; }); })
        .then(function(r){
           
          var missing = (r.status === 404 && /PGRST202/.test(r.text));
          guard = !missing; guardBusy = false;
          try { if (guard) localStorage.setItem(guardKey(), "1"); } catch(e){}
          resolve(guard);
        })
        .catch(function(){ guardBusy = false; resolve(false); });  
    });
  }
  function guardKnown(){ return guard === true; }
  window.posGuardCheckS = function(force){
    if (force) { guard = null; try { localStorage.removeItem(guardKey()); } catch(e){} }
    return guardProbe();
  };

   
  function salePayload(lines, opts){
    return {
      p_till_id: opts.tillId,
      p_lines: lines.map(function(l){ return { item_id: l.itemId, qty: Number(l.qty) || 0, price: Number(l.price) || 0, line_discount: Number(l.discount) || 0 }; }),
      p_pay_method: opts.payMethod,
      p_paid: Number(opts.paid) || 0,
      p_party_id: Number(opts.partyId) || null,
      p_invoice_discount: Number(opts.invDisc) || 0,
      p_supervisor_id: opts.supId || null,
      p_supervisor_pin: opts.supId ? opts.supPin : null
    };
  }
  function callSale(payload, clientRef){
    var args = payload;
    /* p_client_ref إجباري في الدالة الجديدة على السيرفر — قبل كده كان بيتبعت بس لو
       الفحص المخزّن قال إن الشكل الجديد موجود، فأول فاتورة في جلسة جديدة كانت بترجع
       «الدالة مش موجودة» والسيرفر ما بيسجّلش الفاتورة. */
    if (clientRef) { args = JSON.parse(JSON.stringify(payload)); args.p_client_ref = clientRef; }
    return sbRpc("pos_sale_v2", args);
  }
  window.posCallSaleS = callSale;

   
  function localReceipt(inv, res){
    return { seq: inv.temp_no, number: inv.temp_no, at: inv.at, tillName: inv.till_name, cashier: inv.cashier,
      lines: inv.lines.map(function(l){ return { name: l.name, qty: l.qty, price: l.price, discount: Number(l.discount) || 0 }; }),
      gross: inv.gross, disc: inv.disc, tax: inv.tax, total: inv.total,
      payMethod: inv.pay_method, paid: inv.paid_now, paidExact: false, hasPaid: true,
      change: inv.pay_method === "cash" ? posR2S(inv.paid_now - inv.total) : 0,
      soldOut: [], qr: "", pending: true, clientRef: inv.client_ref };
  }

   
  var flushing = false;
  function flushQueue(){
    if (flushing || !S) return Promise.resolve();
    offLoad();
    if (!offQ.length) { render(); return Promise.resolve(); }
    flushing = true;
    return guardProbe().then(function(ok){
      if (!ok) { flushing = false; render(); return; }
      var list = offQ.slice(), remaining = [], done = 0, firstErr = "";
      var chain = Promise.resolve();
      list.forEach(function(inv, i){
        chain = chain.then(function(){
          if (remaining.length) return;  
          return callSale(inv.payload, inv.client_ref).then(function(res){
            done++;
            /* الفاتورة اللي كانت متحفوظة على الجهاز بتاخد رقم السيرفر بعد الرفع */
            if (res && res.invoice_seq != null){
              inv.number = res.number || res.invoice_seq; inv.seq = res.invoice_seq; inv.synced = true;
              try {
                if (posReceiptS && posReceiptS.pending && posReceiptS.clientRef === inv.client_ref){
                  posReceiptS.seq = res.invoice_seq; posReceiptS.number = res.number || res.invoice_seq; posReceiptS.pending = false;
                }
              } catch(eR2){}
            }
          }).catch(function(e){
            if (isNetErr(e)) { remaining = list.slice(i); return; }
            revAdd(inv, (e && e.message) ? e.message : String(e));
          });
        });
      });
      return chain.then(function(){
        offQ = remaining; offSave();
        flushing = false;
        if (done > 0){
          setMsg(okMsg("🔄 اترفعت " + num(done) + " فاتورة كانت محفوظة على الجهاز"));
          posLoadedS = false;
          return loadPosDataS().catch(function(){}).then(function(){ render(); });
        }
        if (remaining.length) setMsg(errMsg(new Error("لسه " + num(remaining.length) + " فاتورة في الطابور — هتترفع أول ما النت يرجع")));
        render();
      });
    });
  }
  window.posOffFlushS = flushQueue;

   
  window.posOffBarHtmlS = function(){
    if (!flushing) offLoad();
    var n = offQ.length;
    if (!n && onlineNow) return "";
    var txt, bg, fg;
    if (!onlineNow){
      txt = "📴 بدون نت — البيع شغال" + (n ? " · " + num(n) + " فاتورة مستنية الرفع" : "");
      bg = "#b45309"; fg = "#fff";
    } else if (flushing){
      txt = "🔄 بيرفع " + num(n) + " فاتورة…";
      bg = "#b45309"; fg = "#fff";
    } else if (!guardKnown() && !LOCAL_DEMO){
      txt = "⏳ " + num(n) + " فاتورة مستنية — الحماية (client_ref) لسه متفعّلتش على السيرفر، مش هتترفع غير بعد ما تتشغّل. مفيش فاتورة هتتكرر قبل كده.";
      bg = "#b45309"; fg = "#fff";
    } else {
      txt = "⬆️ " + num(n) + " فاتورة مستنية الرفع";
      bg = "#b45309"; fg = "#fff";
    }
    return '<div style="background:' + bg + ';color:' + fg + ';border-radius:12px;padding:9px 12px;margin-bottom:10px;font-weight:800;font-size:13.5px;display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
      '<span style="flex:1;min-width:150px">' + esc(txt) + '</span>' +
      (n && onlineNow ? '<button type="button" onclick="posOffFlushS()" style="border:0;border-radius:9px;padding:7px 11px;font-family:inherit;font-weight:800;cursor:pointer">🔄 ارفع دلوقتي</button>' : "") +
      (n && !guardKnown() && !LOCAL_DEMO && onlineNow ? '<button type="button" onclick="posGuardCheckS(true).then(function(){render();})" style="border:0;border-radius:9px;padding:7px 11px;font-family:inherit;font-weight:800;cursor:pointer">🔁 افحص تاني</button>' : "") +
      '</div>';
  };

   
  window.posRevHtmlS = function(){
    if (!flushing) offLoad();
    if (!revQ.length) return "";
    return '<div class="card" style="border:2px solid var(--danger);margin-top:10px">' +
      '<div class="rowflex"><b style="flex:1">⚠️ فواتير محتاجة مراجعة (' + num(revQ.length) + ')</b>' +
      '<button type="button" class="ghost" onclick="posRevClearS();render()">مسح اللي اتراجع</button></div>' +
      '<p class="small mut" style="margin:6px 0">دي فواتير اترفضت من السيرفر بخطأ منطقي (رصيد مش كفاية، وردية مقفولة…) ومش هتترفع لوحدها. الكاشير بيشوفها هنا والمشرف يراجعها ويعيد تسجيلها.</p>' +
      revQ.map(function(inv, i){
        return '<div style="border-top:1px solid var(--border);padding:8px 0">' +
          '<div class="rowflex"><b>' + esc(inv.temp_no) + '</b><span class="small mut">' + esc(fmtDT(inv.at)) + ' · ' + esc(inv.cashier || "") + '</span><span class="spacer"></span><b>' + money(inv.total) + '</b></div>' +
          '<div class="small" style="color:var(--danger);margin-top:3px">' + esc(inv.why || "") + '</div>' +
          '<div class="small mut">' + inv.lines.map(function(l){ return esc(l.name) + " × " + num(l.qty); }).join(" · ") + '</div>' +
          '<div class="rowflex" style="margin-top:6px;gap:6px"><button type="button" class="ghost" onclick="posRevRetryS(' + i + ')">🔄 جرّب ترفعها تاني</button>' +
          '<button type="button" class="ghost" onclick="posRevDropS(' + i + ')">🗑️ شيلها من القائمة</button></div>' +
          '</div>';
      }).join("") + '</div>';
  };
  window.posRevRetryS = function(i){
    offLoad();
    var inv = revQ[i]; if (!inv) return;
    revQ.splice(i, 1); revSave();
    offAdd(inv); offSave();
    flushQueue();
  };
  window.posRevDropS = function(i){
    offLoad();
    revQ.splice(i, 1); revSave(); render();
  };

   
  /* رسالة الكاشير: بيفضل يبان في شريط فوق + توست، عشان أي رفض يبان وميبقاش سكوت */
  function posSayS(t){
    try { setMsg(errMsg(new Error(String(t || "")))); } catch(e){}
    try { showToastS(String(t || "")); } catch(e2){}
  }
  window.posSayS = posSayS;

  var prevPosPayS = posPayS;
  posPayS = async function(){
    var till = posTillByIdS(posTillIdS);
    var shift = till ? posOpenShiftForTillS(till.id) : null;
    if (!till || !shift){ setMsg(errMsg(new Error("مفيش وردية مفتوحة على الدرج ده — افتح الوردية الأول"))); return; }
    if (!posCartS.length) return;
    var t = posTotalsS();
    var typed = Number(posPaidS) || 0;
    var paid = typed > 0 ? posR2S(typed) : t.total;
    if (paid > t.total + 0.005){ setMsg(errMsg(new Error("المدفوع أكبر من الإجمالي — قلّل المبلغ أو رجّع الباقي للعميل"))); return; }
    var remainder = posR2S(t.total - paid);
    var partyId = Number(posPartyIdS) || 0;
    if (remainder > 0.005 && !partyId){
      setMsg(errMsg(new Error("فاضل " + money(remainder) + " آجل — اختار العميل الأول من زرار «👤 عميل» جنب الإجمالي")));
      return;
    }
    if (remainder > 0.005 && !guardKnown() && !LOCAL_DEMO){
      /* الشكل الجديد للسيرفر لسه ما اتأكدش في الجلسة دي — بنفحصه دلوقتي بدل ما نرفض،
         ولو مش موجود بنقولها بصراحة من غير أي اسم ملف أو دالة. */
      await posGuardCheckS(false);
      if (!guardKnown()){
        posSayS("الدفع الجزئي مش جاهز على السيرفر دلوقتي — الفاتورة ما اتحفظتش. جرّب تحدّث الصفحة، أو سجّل الفاتورة كاش كاملة. لو المشكلة كمّلت كلّم الدعم.");
        return;
      }
    }
    var supId = Number(posSupIdS) || null;
    var snapshot = posCartS.map(function(l){ return { name: l.name, qty: l.qty, price: l.price, discount: Number(l.discount) || 0 }; });
    var clientRef = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : ("cr-" + Date.now() + "-" + Math.floor(Math.random() * 1e6));
    var payload = salePayload(posCartS, {
      tillId: till.id, payMethod: posPayMethodS, paid: paid, partyId: partyId,
      invDisc: t.invDisc, supId: supId, supPin: posSupPinS
    });
    function clearCart(){
      posCartS = []; posPaidS = ""; posInvDiscS = ""; posSupPinS = ""; posPartyIdS = 0;
    }
    function offlineSave(err){
      offLoad();
      var n = offQ.length + 1;
      var inv = {
        client_ref: clientRef, at: Date.now(), temp_no: "OFF-" + n,
        till_id: till.id, till_name: till.name, shift_id: shift.id,
        lines: snapshot.map(function(l, i){ return { item_id: posCartS[i] ? posCartS[i].itemId : null, name: l.name, qty: l.qty, price: l.price, discount: l.discount }; }),
        pay_method: posPayMethodS, paid_now: paid, party_id: partyId || null,
        invoice_discount: t.invDisc, supervisor_id: supId, cashier: me ? me.name : "",
        gross: t.gross, disc: t.disc, tax: t.tax, total: t.total,
        payload: payload
      };
      offAdd(inv);
       
      inv.lines.forEach(function(l){
        for (var i = 0; i < S.items.length; i++){ if (Number(S.items[i].id) === Number(l.item_id)){ S.items[i].book_qty = posR2S((Number(S.items[i].book_qty) || 0) - (Number(l.qty) || 0)); break; } }
      });
      posReceiptS = localReceipt(inv, null);
      clearCart();
      setMsg(okMsg((err ? "⚠️ السيرفر ماردّش — " : "📴 مفيش نت — ") + "الفاتورة " + inv.temp_no + " اتحفظت على الجهاز وهتترفع لوحدها أول ما النت يرجع (" + num(offQ.length) + " في الطابور)"));
      render();
      posPrintReceiptS();
    }
    if (!onlineNow){ offlineSave(false); return; }
    try {
      var res = await callSale(payload, clientRef);
      if (!res || res.invoice_seq == null){
        posSayS("السيرفر مارجّعش رقم فاتورة — الفاتورة ما اتحفظتش. جرّب تاني، ولو اتكرر كلّم الدعم.");
        return;
      }
      var paidAmt = paid;
      posReceiptS = { seq: res.invoice_seq, number: res.number, at: Date.now(), tillName: till.name, cashier: me ? me.name : "",
        lines: snapshot, gross: t.gross, disc: Number(res.discount_total) || 0, tax: Number(res.tax_total) || 0, total: Number(res.total) || 0,
        payMethod: posPayMethodS, paid: paidAmt, paidExact: remainder <= 0.005, hasPaid: true,
        change: posPayMethodS === "cash" ? posR2S(paidAmt - Number(res.total)) : 0,
        creditLeft: remainder > 0.005 ? remainder : 0,
        soldOut: res.sold_out_of_stock || [], qr: "" };
      clearCart();
      setMsg(okMsg("✅ اتحفظت الفاتورة رقم " + res.invoice_seq + " واتخصم رصيدها من المخزن" +
        (remainder > 0.005 ? " — مدفوع " + money(paid) + " وفاضل " + money(remainder) + " آجل على العميل" : "") +
        ((res.sold_out_of_stock || []).length ? " — ⚠️ اتباع من غير رصيد: " + res.sold_out_of_stock.join("، ") : "")));
      if (window.QRCodeGen && QRCodeGen.toDataURL){
        var qrText = "فاتورة " + posReceiptS.seq + " | " + new Date(posReceiptS.at).toISOString() + " | الإجمالي " + posReceiptS.total + " ج";
        try { posReceiptS.qr = await QRCodeGen.toDataURL(qrText, { width: 220, margin: 2, errorCorrectionLevel: "M" }); } catch(e){}
      }
      posLoadedS = false; await loadPosDataS(); render();
      posPrintReceiptS();
    } catch(e){
      if (isNetErr(e) || !onlineNow){ offlineSave(true); return; }
      setMsg(errMsg(e));
    }
  };

   
  var prevPosCloseShiftS = posCloseShiftS;
  posCloseShiftS = async function(shiftId){
    offLoad();
    if (offQ.length){
      setMsg(errMsg(new Error("فيه " + num(offQ.length) + " فاتورة لسه في طابور الرفع — ارفعهم الأول (زرار «ارفع دلوقتي» فوق شاشة البيع) وبعدين اقفل الوردية")));
      return;
    }
    return prevPosCloseShiftS.apply(this, arguments);
  };

   
  var prevPosShiftLiveS = posShiftLiveS;
  posShiftLiveS = function(shift){
    var out = prevPosShiftLiveS.apply(this, arguments);
    try {
      var docs = posDocsS.filter(function(d){ return Number(d.pos_shift_id) === Number(shift.id) && !d.voided_at && d.status !== "voided" && d.kind === "sale"; });
      var cash = 0, credit = 0;
      /* نفس حساب السيرفر وقت التقفيل بالحرف: الكاش = فواتير الكاش بكاملها،
         والآجل = فواتير الآجل بكاملها. قبل كده المدفوع من فاتورة آجل كان بيتحسب كاش
         هنا، فالشاشة كانت تقول «متوقع ٦٥٠» والتقفيل يقول ٦٠٠. */
      docs.forEach(function(d){
        var m = posDocMethodS(d), total = Number(d.total || 0);
        if (m === "cash") cash += total;
        else if (m === "credit") credit += total;
      });
       
      var nonCashCard = out.card, nonCashTransfer = out.transfer;
      out.cash = posR2S(cash);
      out.credit = posR2S(credit);
      out.card = nonCashCard; out.transfer = nonCashTransfer;
      out.expected = posR2S(Number(shift.opening_cash || 0) + cash - Number(out.returnsCash || 0) - Number(out.expenses || 0) + Number(out.deposits || 0) - Number(out.withdrawals || 0));
    } catch(e){}
    return out;
  };
  var prevPosPartyBalanceS = posPartyBalanceS;
  posPartyBalanceS = function(p){
    try {
      if (shopLoadedS && typeof shopBalanceS === "function") return shopBalanceS(p);
      var bal = Number(p.opening_balance) || 0;
      posDocsS.forEach(function(d){
        if (Number(d.party_id) !== Number(p.id) || d.voided_at || d.status === "voided") return;
        var total = Number(d.total) || 0;
        if (d.kind === "sale"){
          var m = posDocMethodS(d);
          var paidPart = (d.paid_amount == null) ? (m === "credit" ? 0 : total) : Math.min(Math.max(Number(d.paid_amount) || 0, 0), total);
          bal += (total - paidPart);
        } else if (d.kind === "return") bal -= total;
      });
      return posR2S(bal);
    } catch(e){ return prevPosPartyBalanceS.apply(this, arguments); }
  };

   
  window.addEventListener("online", function(){ try { offLoad(); if (offQ.length) flushQueue(); } catch(e){} });
  setInterval(function(){
    try { if (!S) return; offLoad(); if (offQ.length && onlineNow && !flushing) flushQueue(); } catch(e){}
  }, 60000);

   
  window.__v188 = { offLoad: offLoad, offSave: offSave, offQ: function(){ return offQ; }, revQ: function(){ return revQ; }, flush: flushQueue, guardProbe: guardProbe, guardKnown: guardKnown, salePayload: salePayload };
})();


/* ===== app-shop-dashboard-v362.js ===== */

 
(function(){
  "use strict";

   
  var fastCache = null;
  function fastItems(){
    if (fastCache) return fastCache;
    var till = posTillByIdS(posTillIdS);
    var wh = till ? Number(till.warehouse_id) : 0;
    var since = Date.now() - 30 * 86400000;
    var saleIds = {};
    posDocsS.forEach(function(d){
      if (d.kind === "sale" && !d.voided_at && d.status !== "voided" && Number(d.created_at || 0) >= since) saleIds[d.id] = 1;
    });
    var qtyById = {};
    posLinesS.forEach(function(l){
      if (!saleIds[l.document_id]) return;
      var k = Number(l.item_id) || 0; if (!k) return;
      qtyById[k] = (qtyById[k] || 0) + (Number(l.qty) || 0);
    });
    var out = [], seen = {};
     
    S.items.forEach(function(it){ if (Number(it.fast_moving) === 1 && (!wh || Number(it.warehouse_id) === wh)){ seen[it.id] = 1; out.push(it); } });
    Object.keys(qtyById).sort(function(a, b){ return qtyById[b] - qtyById[a]; }).forEach(function(k){
      if (seen[k]) return;
      var it = null;
      for (var i = 0; i < S.items.length; i++) if (Number(S.items[i].id) === Number(k)) { it = S.items[i]; break; }
      if (!it) return;
      if (wh && Number(it.warehouse_id) !== wh) return;
      seen[it.id] = 1; out.push(it);
    });
    fastCache = out.slice(0, 8);
    return fastCache;
  }
  function fastGridHtml(){
    if (!S || !posTillsS.length) return "";
    var list = fastItems();
    if (!list.length) return "";
    return '<div style="margin-top:12px"><div class="rowflex"><b class="small">⚡ الأكثر مبيعًا عندك</b><span class="spacer"></span><span class="small mut">دوسة تضيفه للسلة</span></div>' +
      '<div class="pos-fast-grid" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-top:6px">' +
      list.map(function(it){
        var zero = Number(it.book_qty || 0) <= 0;
        return '<button type="button" onclick="posAddItemByIdS(' + it.id + ')" style="border:1px solid ' + (zero ? '#e7b4b4' : 'var(--border)') + ';border-radius:12px;background:var(--accent-soft);padding:8px 3px;font-family:inherit;cursor:pointer;min-height:66px;display:flex;flex-direction:column;gap:3px;align-items:center;justify-content:center;overflow:hidden">' +
          '<span style="font-weight:800;font-size:11.5px;line-height:1.3;text-align:center;display:block;width:100%;word-break:break-word;padding:0 1px">' + esc(it.name) + '</span>' +
          '<span style="font-size:11px;opacity:.8">' + money(it.price) + (zero ? ' · خلص' : '') + '</span></button>';
      }).join("") + '</div></div>';
  }
  function addItemById(id){
    var it = null;
    for (var i = 0; i < S.items.length; i++) if (Number(S.items[i].id) === Number(id)) { it = S.items[i]; break; }
    if (!it) return;
    posAddLineS(it, 1);
    if (Number(it.is_weighed) === 1) setMsg(okMsg("⚖️ «" + it.name + "» بالوزن — اكتب الوزن من الكيبورد تحت السطر"));
    render();
  }
  function setWeight(idx, v){
    var l = posCartS[idx]; if (!l) return;
    var q = Number(v);
    if (!(q > 0)){ setMsg(errMsg(new Error("الوزن لازم يكون أكبر من صفر"))); render(); return; }
    l.qty = Math.round(q * 1000) / 1000;
    render();
  }
  function weightPad(idx){
    var l = posCartS[idx]; if (!l) return "";
    return '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:0 0 8px 0">' +
      '<span class="small mut">⚖️ وزن:</span>' +
      '<button type="button" class="ghost" style="min-height:40px" onclick="posSetWeightS(' + idx + ',0.5)">½ كيلو</button>' +
      '<button type="button" class="ghost" style="min-height:40px" onclick="posSetWeightS(' + idx + ',1)">1 كيلو</button>' +
      '<button type="button" class="ghost" style="min-height:40px" onclick="posSetWeightS(' + idx + ',0.25)">ربع</button>' +
      '<input type="number" min="0" step="0.001" inputmode="decimal" value="' + l.qty + '" placeholder="وزن حر" aria-label="وزن حر" style="width:98px;min-height:40px" onchange="posSetWeightS(' + idx + ',this.value)" />' +
      '</div>';
  }

   
  function customerSheet(){
    var list = posPartiesS.slice().sort(function(a, b){ return String(a.name).localeCompare(String(b.name), "ar"); });
    openModal('<h3 style="margin-top:0">👤 اختار العميل</h3>' +
      '<input id="pos-cust-q" class="inp" style="width:100%;margin-bottom:8px" placeholder="ابحث بالاسم أو الموبايل" oninput="posCustomerFilterS(this.value)" />' +
      '<div id="pos-cust-list">' + customerRows(list) + '</div>' +
      '<div class="rowflex" style="margin-top:10px;gap:8px;flex-wrap:wrap">' +
      '<button type="button" class="ghost" onclick="posPartyIdS=0;closeModal();render()">بدون عميل (كاش)</button>' +
      '<button type="button" class="ghost" onclick="closeModal()">إغلاق</button></div>');
  }
  function customerRows(list){
    if (!list.length) return '<p class="small mut">مفيش عملاء مسجلين — أضف عميل من شاشة العملاء.</p>';
    return list.slice(0, 60).map(function(p){
      var bal = posPartyBalanceS(p);
      return '<button type="button" onclick="posPickCustomerS(' + p.id + ')" style="display:flex;width:100%;text-align:right;gap:8px;align-items:center;border:1px solid var(--border);border-radius:12px;background:#fff;padding:10px;margin-bottom:6px;font-family:inherit;cursor:pointer;min-height:48px">' +
        '<span style="flex:1;font-weight:800">' + esc(p.name) + (p.phone ? ' <span class="small mut" dir="ltr">' + esc(p.phone) + '</span>' : '') + '</span>' +
        '<span class="small" style="' + (bal > 0.005 ? "color:var(--danger);font-weight:800" : "opacity:.6") + '">' + (bal > 0.005 ? money(bal) + " عليه" : "مفيش رصيد") + '</span></button>';
    }).join("");
  }
  function pickCustomer(id){ posPartyIdS = Number(id) || 0; closeModal(); render(); }
  function filterCustomers(q){
    var t = String(q || "").trim();
    var list = posPartiesS.filter(function(p){ return !t || String(p.name).indexOf(t) >= 0 || String(p.phone || "").indexOf(t) >= 0; });
    var box = $("pos-cust-list"); if (box) box.innerHTML = customerRows(list);
  }

   
  function paidNow(t){
    var typed = Number(posPaidS) || 0;
    if (typed > 0) return typed;
    return posPayMethodS === "credit" ? 0 : t.total;
  }
  function partialOut(t){
    var paid = paidNow(t);
    var rem = posR2S(t.total - paid);
    var party = posPartyByIdS(posPartyIdS);
    var showM = hasPerm("viewMoney");
    var h = "";
    if (rem > 0.005){
      h += '<div class="rowflex" style="justify-content:space-between;margin-top:8px;padding-top:8px;border-top:1px dashed var(--border)"><span>الباقي آجل</span><b style="color:var(--danger);font-size:17px">' + money(rem) + '</b></div>';
      if (party && showM){
        var after = posR2S(posPartyBalanceS(party) + rem);
        var lim = Number(party.credit_limit) || 0;
        h += '<div class="small" style="margin-top:4px">رصيد «' + esc(party.name) + '» بعده: <b>' + money(after) + '</b>' +
          (lim > 0 ? ' · حد الائتمان ' + money(lim) + (after > lim + 0.005 ? ' <b style="color:var(--danger)">— تعدّى الحد</b>' : '') : '') + '</div>';
      } else if (!party){
        h += '<div class="small" style="color:var(--danger);margin-top:4px">لازم تختار العميل عشان الباقي يتسجل عليه</div>';
      }
    } else if (rem < -0.005){
      h += '<div class="rowflex" style="justify-content:space-between;margin-top:8px;padding-top:8px;border-top:1px dashed var(--border)"><span>الباقي للعميل</span><b style="color:#1f7a3d;font-size:17px">' + money(-rem) + '</b></div>';
    } else {
      h += '<div class="small" style="margin-top:8px;color:#1f7a3d;font-weight:800">✅ مدفوع بالكامل</div>';
    }
    return h;
  }
  function partialHtml(t){
    var typed = Number(posPaidS) || 0;
    var val = typed > 0 ? typed : (posPayMethodS === "credit" ? "" : t.total);
    function chip(label, amount){ return '<button type="button" class="ghost" style="min-height:40px;flex:1;min-width:64px" onclick="posSetPaidS(' + amount + ')">' + label + '</button>'; }
    return '<div class="pos-partial-panel" style="margin-top:10px;border:1px dashed var(--border);border-radius:12px;padding:10px">' +
      '<div class="rowflex" style="justify-content:space-between;align-items:center"><b>💵 المدفوع دلوقتي</b>' +
      '<input id="pos-paid-now" type="number" min="0" step="0.01" inputmode="decimal" value="' + esc(val) + '" style="width:132px;min-height:44px;font-size:16px;font-weight:800" oninput="posPaidS=this.value;posPartialRefreshS()" /></div>' +
      '<div class="rowflex pos-partial-chips" style="gap:6px;margin-top:8px">' + chip("كل المبلغ", t.total) + chip("نص", posR2S(t.total / 2)) + chip("100", 100) + chip("صفر", 0) + '</div>' +
      '<div id="pos-partial-out">' + partialOut(t) + '</div></div>';
  }
  function payBtnLabel(t){
    var paid = paidNow(t);
    var rem = posR2S(t.total - paid);
    if (rem > 0.005) return "✅ تمام — " + money(paid) + " كاش و" + money(rem) + " آجل";
    if (rem < -0.005) return "💰 دفع — الباقي للعميل " + money(-rem);
    return "💰 دفع وطباعة الإيصال (F4)";
  }

   
  function daysFromToday(dateStr){
    try {
      var d = String(dateStr || "").slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return null;
      var t = new Date(d + "T00:00:00").getTime();
      var now = new Date(todayCairo() + "T00:00:00").getTime();
      return Math.round((t - now) / 86400000);
    } catch(e){ return null; }
  }
  var dashDataS = null, dashBusy = false;
  function dashEnsure(){
    if (dashBusy || !S || !S.company) return;
    if (dashDataS && Date.now() - dashDataS.at < 60000) return;
    dashBusy = true;
    var cid = S.company.id, b = shopTodayBoundsS();
    sbSelect("shop_documents", { select: "*", company_id: "eq." + cid, kind: "eq.sale", created_at: "gte." + b.from, order: "id.desc", limit: "300" })
      .then(function(docs){
        var ids = (docs || []).map(function(d){ return d.id; });
        if (!ids.length) return { docs: docs || [], lines: [] };
        return sbSelectAll("shop_document_lines", { select: "*", company_id: "eq." + cid, document_id: "in.(" + ids.join(",") + ")" })
          .then(function(lines){ return { docs: docs, lines: lines || [] }; });
      })
      .then(function(res){
        dashDataS = { at: Date.now(), docs: res.docs, lines: res.lines };
        dashBusy = false;
        try { if (screenName === "app" && tab === "home") render(); } catch(e){}
      })
      .catch(function(){ dashBusy = false; });
  }
  function dashHtml(){
    var showM = hasPerm("viewMoney");
    try { dashEnsure(); } catch(e){}
    var shift = null;
    for (var i = 0; i < posShiftsS.length; i++){ if (!posShiftsS[i].closed_at){ shift = posShiftsS[i]; break; } }
    var live = shift ? posShiftLiveS(shift) : null;
    var salesDocs = dashDataS ? dashDataS.docs.filter(function(d){ return !d.voided_at && d.status !== "voided"; }).sort(function(a, b){ return Number(b.created_at) - Number(a.created_at); }) : [];
    var salesTotal = 0, salesCount = salesDocs.length;
    var ids = {};
    salesDocs.forEach(function(d){ salesTotal += Number(d.total || 0); ids[d.id] = 1; });
    var profit = 0;
    if (dashDataS) dashDataS.lines.forEach(function(l){
      if (!ids[l.document_id]) return;
      profit += (Number(l.unit_price || 0) - Number(l.unit_cost || 0)) * Number(l.qty || 0) - Number(l.line_discount || 0);
    });
    var drawer = live ? Number(live.expected || 0) : 0;

    var hr = new Date().getHours();
    var greet = hr < 12 ? "صباح الخير" : "مساء الخير";
    var dayLabel = "";
    try { dayLabel = new Date().toLocaleDateString("ar-EG-u-nu-latn", { weekday: "long", day: "numeric", month: "long" }); } catch(e){}

    var h = '<div style="display:flex;align-items:flex-start;gap:10px;margin:2px 0 12px">' +
      '<div style="flex:1;min-width:0">' +
        '<div style="font-size:22px;font-weight:800;line-height:1.25">' + greet + (me ? " يا " + esc(me.name) : "") + '</div>' +
        '<div class="small mut" style="margin-top:3px">' + esc(dayLabel) + '</div>' +
      '</div>' +
      (shift ? '<span class="chip ok">🟢 شغال</span>' : '<span class="chip warn">⚪ مقفول</span>') +
      '</div>';

     
    h += '<div class="card" style="padding:14px 6px;margin:0"><div class="rowflex" style="justify-content:center;margin-bottom:8px"><b style="font-size:15px">النهاردة</b></div>' +
      '<div style="display:flex;align-items:stretch;text-align:center">' +
      '<div style="flex:1;min-width:0;padding:0 4px"><div class="small mut">مبيعات</div><div style="font-size:19px;font-weight:800;margin-top:3px">' + (showM ? money(salesTotal) : "—") + '</div><div class="small mut" style="font-size:11px">' + num(salesCount) + ' فاتورة</div></div>' +
      '<div style="width:1px;background:var(--border)"></div>' +
      '<div style="flex:1;min-width:0;padding:0 4px"><div class="small mut">الربح</div><div style="font-size:19px;font-weight:800;margin-top:3px;color:' + (profit < 0 ? "#b91c1c" : "#1f7a3d") + '">' + (showM ? money(posR2S(profit)) : "—") + '</div><div class="small mut" style="font-size:11px">تقريبي</div></div>' +
      '<div style="width:1px;background:var(--border)"></div>' +
      '<div style="flex:1;min-width:0;padding:0 4px"><div class="small mut">الدرج</div><div style="font-size:19px;font-weight:800;margin-top:3px">' + (showM ? money(drawer) : "—") + '</div><div class="small mut" style="font-size:11px">' + (shift ? "وردية " + esc(shopPeriodNameS(shift)) : "مفيش وردية") + '</div></div>' +
      '</div></div>';

     
    var outItems = S.items.filter(function(it){ return Number(it.book_qty || 0) <= 0; });
    var creditParties = posPartiesS.filter(function(p){ return posPartyBalanceS(p) > 0.005; });
    var creditTotal = 0, oldest = null;
    creditParties.forEach(function(p){
      creditTotal += Math.max(posPartyBalanceS(p), 0);
       
      if (shopLoadedS){
        var oldCr = shopPartyCreditInfoS(p).oldestCreditAt;
        if (oldCr != null && (oldest == null || oldCr < oldest)) oldest = oldCr;
        return;
      }
      posDocsS.forEach(function(d){
        if (Number(d.party_id) !== Number(p.id) || d.kind !== "sale" || d.voided_at || d.status === "voided" || posDocMethodS(d) !== "credit") return;
        if (oldest == null || Number(d.created_at) < oldest) oldest = Number(d.created_at);
      });
    });
    var yShift = shift && shopCairoDayS(shift.opened_at) < todayCairo();
    var expSoon = [];
    for (var k = 0; k < S.items.length; k++){
      var dd = daysFromToday(S.items[k].expiry_date);
      if (dd != null && dd >= 0 && dd <= 30) expSoon.push({ it: S.items[k], d: dd });
    }
    var rows = [];
    rows.push(outItems.length
      ? { e: "📦", t: arCountS(num(outItems.length), "صنف") + " خلص رصيده", s: "دوس تشوفهم وتطلب", b: "شوفهم", act: "goTab('products')" }
      : { e: "📦", t: "مفيش أصناف خلصت", s: "كل الأصناف فيها رصيد", b: "تمام ✓", act: "" });
    rows.push(isShopBizS() && !shopLoadedS && !shopLoadErrS
      ? { e: "📒", t: "فلوس العملاء", s: "بنحسبها دلوقتي", b: "", act: "" }
      : creditParties.length
      ? { e: "📒", t: arCountS(num(creditParties.length), "عميل") + " عليهم فلوس", s: (showM ? money(creditTotal) : "فلوس آجلة") + (oldest ? " · أقدمها من " + num(Math.max(0, Math.round((Date.now() - oldest) / 86400000))) + " يوم" : ""), b: "الحسابات", act: "shopDashGoS('accounts')" }
      : { e: "📒", t: "مفيش فلوس عند العملاء", s: "كله متحصّل", b: "تمام ✓", act: "" });
    rows.push(yShift
      ? { e: "🌙", t: "وردية " + esc(shopPeriodNameS(shift)) + " من امبارح لسه مفتوحة", s: "اقفلها عشان الدرج يتظبط", b: "اقفلها", act: "shopDashGoS('shift')" }
      : { e: "🌙", t: shift ? "الوردية مفتوحة النهاردة" : "مفيش وردية مفتوحة", s: shift ? "من " + esc(fmtDT(shift.opened_at)) : "افتح وردية عشان الكاش يتحسب", b: shift ? "الوردية" : "افتح", act: "shopDashGoS('shift')" });
    rows.push(expSoon.length
      ? { e: "⏳", t: arCountS(num(expSoon.length), "صنف") + " قرب ينتهي", s: "خلال ٣٠ يوم", b: "شوفهم", act: "goTab('products')" }
      : { e: "⏳", t: "مفيش صلاحيات قربت تنتهي", s: "خلال ٣٠ يوم", b: "تمام ✓", act: "" });

    h += '<div class="rowflex" style="margin:14px 0 8px"><b>محتاج منك حاجة</b><span class="spacer"></span><span class="small mut">' + num(rows.filter(function(r){ return !!r.act; }).length) + '</span></div>';
    h += rows.map(function(r){
      var on = !!r.act;
      return '<div class="card" style="display:flex;align-items:center;gap:10px;padding:11px;margin:0 0 8px">' +
        '<div style="width:38px;height:38px;border-radius:12px;background:var(--accent-soft);display:flex;align-items:center;justify-content:center;font-size:18px;flex:0 0 auto;' + (on ? "" : "opacity:.55") + '">' + r.e + '</div>' +
        '<div style="flex:1;min-width:0"><div style="font-weight:800;font-size:14.5px">' + r.t + '</div><div class="small mut" style="margin-top:2px">' + r.s + '</div></div>' +
        (on ? '<button type="button" onclick="' + r.act + '" style="border:0;border-radius:11px;padding:9px 12px;font-family:inherit;font-weight:800;font-size:13.5px;cursor:pointer;white-space:nowrap;background:var(--accent-soft);color:var(--accent-deep)">' + r.b + '</button>'
            : '<span class="small" style="color:#1f7a3d;font-weight:800;white-space:nowrap">' + r.b + '</span>') +
        '</div>';
    }).join("");

     
    var last = salesDocs.length ? salesDocs[0] : null;
    h += '<div class="card" style="margin:12px 0 0;padding:12px">' +
      '<div class="rowflex"><b style="flex:1">🧾 آخر فاتورة</b></div>' +
      (last
        ? '<div class="rowflex" style="margin-top:6px"><span class="small mut">#' + num(last.invoice_seq != null ? last.invoice_seq : last.number) + ' · ' + esc(fmtDT(last.created_at)) + ' · ' + esc(posPayLabelS(posDocMethodS(last)).replace(/^\S+\s/, "")) + '</span><span class="spacer"></span><b>' + money(last.total) + '</b></div>'
        : '<div class="small mut" style="margin-top:6px">لسه مفيش فاتورة متسجلة.</div>') +
      '<button type="button" onclick="shopDashSellS()" style="width:100%;margin-top:10px;border:0;border-radius:14px;background:var(--accent-fill, var(--accent));color:#fff;font-family:inherit;font-weight:800;font-size:17px;padding:14px;cursor:pointer">🛒 بيع جديد</button>' +
      '</div>';
    return h;
  }
  function dashGoS(where){
    if (where === "accounts"){ goTab("shop"); shopViewS = "accounts"; render(); return; }
    if (where === "shift"){ goTab("pos"); posViewS = "shift"; render(); return; }
  }
  function dashSellS(){
    goTab("pos"); posViewS = "sell"; render(); posFocusScanS();
  }

   
  window.posFastGridHtmlS = fastGridHtml;
  window.posAddItemByIdS = addItemById;
  window.posSetWeightS = setWeight;
  window.posWeightPadHtmlS = weightPad;
  window.posCustomerSheetS = customerSheet;
  window.posPickCustomerS = pickCustomer;
  window.posCustomerFilterS = filterCustomers;
  window.posPartialHtmlS = partialHtml;
  window.posPayBtnLabelS = payBtnLabel;
  window.posSetPaidS = function(v){ posPaidS = String(Number(v) || 0); render(); };
  window.posPartialRefreshS = function(){
    var el = $("pos-partial-out"); if (el) el.innerHTML = partialOut(posTotalsS());
    var btn = $("pos-pay-lbl"); if (btn) btn.textContent = payBtnLabel(posTotalsS());
  };

  var prevShopDocCashS = shopDocCashS;
  shopDocCashS = function(d){
    try {
      if (d && d.kind === "sale" && d.paid_amount != null){
        var total = Number(d.total || 0);
        return Math.min(Math.max(Number(d.paid_amount) || 0, 0), total);
      }
    } catch(e){}
    return prevShopDocCashS.apply(this, arguments);
  };


  window.posMenuOpenS = false;
  window.posMoreMenuS = function(){ window.posMenuOpenS = !window.posMenuOpenS; render(); };
  var prevPosSetView = posSetViewS;
  posSetViewS = function(v){ window.posMenuOpenS = false; return prevPosSetView.apply(this, arguments); };

  var prevShiftHtml = posShiftHtmlS;
  posShiftHtmlS = function(){ return prevShiftHtml.apply(this, arguments) + posRevHtmlS(); };

  var prevHome = homeHtml;
  homeHtml = function(){
    try {
      if (S && S.company && !isGoldCompany() && modulePosOnS()){
        if (!posLoadedS && !posLoadingS){
          try { loadPosDataS().then(function(){ try { if (screenName === "app" && tab === "home") render(); } catch(e){} }); } catch(e){}
        }
         
        if (isShopBizS() && !shopLoadedS && !shopLoadingS && !shopLoadErrS){
          try { loadShopDataS().then(function(){ try { if (screenName === "app" && tab === "home") render(); } catch(e){} }); } catch(e){}
        }
         
        if (!(demoFullS() && navLayoutS() !== "shop")) return dashHtml();
      }
    } catch(e){}
    return prevHome.apply(this, arguments);
  };
  window.shopDashHtmlS = dashHtml;
  window.shopDashGoS = dashGoS;
  window.shopDashSellS = dashSellS;
})();


/* ===== app-pos-sale-v362.js ===== */

 
posSellHtmlS = function(){
  var till = posTillByIdS(posTillIdS);
  var shift = till ? posOpenShiftForTillS(till.id) : null;
  var h = posOffBarHtmlS() + '<div class="card pos-sell-header"><div class="rowflex pos-till-row" style="flex-wrap:wrap;gap:10px">' +
    '<label><b>الدرج</b> <select id="pos-till" onchange="posTillChangeS(this.value)">' +
    (posTillsS.filter(function(t){ return Number(t.active) !== 0; }).map(function(t){ return '<option value="' + t.id + '"' + (Number(posTillIdS) === Number(t.id) ? " selected" : "") + '>' + esc(t.name) + (t.device_label ? " · " + esc(t.device_label) : "") + '</option>'; }).join("") || '<option value="0">— مفيش أدراج ظاهرة لحسابك —</option>') + '</select></label>' +
    (shift ? '<span class="chip ok">🟢 وردية مفتوحة من ' + esc(fmtDT(new Date(shift.opened_at).getTime())) + ' · فتحها ' + esc(shift.opened_by || "") + ' · كاش بداية ' + money(shift.opening_cash) + '</span>'
           : '<span class="chip warn">🔴 مفيش وردية مفتوحة على الدرج ده</span> <button type="button" class="btn" style="min-height:44px" onclick="posSetViewS(\'shift\')">فتح وردية</button>') +
    '</div>';
  if (!posTillsS.length) h += '<p class="mut" style="margin:10px 0 0">مفيش أدراج مقروءة لحسابك — الأدراج بتتقرا بصلاحية شاشة الوردية (pos_shift). فعّل الدرج من تبويب «الوردية والأدراج» أو راجع شاشاتك من صاحب التطبيق.</p>';
   
  if (posHoldsS.length){
    var holdsTotal = posHoldsS.reduce(function(s, x){ return s + Number(x.total || 0); }, 0);
    h += '<div style="margin-top:10px"><b>⏸️ فواتير معلّقة: ' + num(posHoldsS.length) + ' · إجماليها ' + money(holdsTotal) + '</b><div class="rowflex" style="flex-wrap:wrap;gap:8px;margin-top:6px">' +
      posHoldsS.map(function(x){ return '<button type="button" class="ghost" style="min-height:44px" onclick="posResumeHoldS(' + x.id + ')">▶️ ' + esc(x.by_name || "فاتورة") + ' · ' + money(x.total) + ' · ' + esc(fmtDT(new Date(x.created_at).getTime())) + '</button>'; }).join("") + '</div></div>';
  }
   
  h += '<div class="rowflex pos-scan-row" style="margin-top:12px;gap:8px"><input id="pos-scan" type="text" placeholder="📷 امسح الباركود أو اكتب الكود ودوس Enter" autocomplete="off" style="flex:1;min-height:48px;font-size:17px" onkeydown="if(event.key===\'Enter\'){event.preventDefault();posScanAddS();}" ' + (shift ? "" : "disabled") + ' />' +
    '<button type="button" class="btn" style="min-height:48px" onclick="posScanAddS()" ' + (shift ? "" : "disabled") + '>➕ إضافة</button></div>';
  h += posFastGridHtmlS();
  if (posScanUnknownS){
    h += '<div class="warnmsg" style="margin-top:10px">⚠️ الباركود ده مش مسجّل: <b dir="ltr">' + esc(posScanUnknownS) + '</b><div class="rowflex" style="margin-top:8px;gap:8px;flex-wrap:wrap">' +
      '<button type="button" class="btn" style="min-height:44px" onclick="posQuickModeS=\'full\';render()">➕ ضيف صنف</button>' +
      '<button type="button" class="ghost" style="min-height:44px" onclick="posQuickModeS=\'quick\';render()">⚡ إضافة سريعة</button>' +
      '<button type="button" class="ghost" style="min-height:44px" onclick="posScanUnknownS=\'\';posQuickModeS=\'\';render()">✖️ إغلاق</button></div>' +
      (posQuickModeS ? '<div class="rowflex" style="margin-top:8px;gap:8px;flex-wrap:wrap;align-items:end">' +
        '<label>اسم الصنف <input id="pos-qa-name" type="text" style="min-width:170px" /></label>' +
        '<label>سعر البيع <input id="pos-qa-price" type="number" min="0" step="0.01" style="width:110px" /></label>' +
        (posQuickModeS === "full" ? '<label>سعر الشراء <input id="pos-qa-cost" type="number" min="0" step="0.01" style="width:110px" /></label><label>الفئة <input id="pos-qa-cat" type="text" style="width:120px" /></label>' : '') +
        '<button type="button" class="btn" style="min-height:44px" onclick="posQuickAddSubmitS()">' + (posQuickModeS === "full" ? "حفظ الصنف وإضافته للفاتورة" : "إضافة سريعة وإضافتها للفاتورة") + '</button></div>' +
        (posQuickModeS === "quick" ? '<p class="small mut" style="margin:6px 0 0">الإضافة السريعة بتسجل الصنف برصيد صفر وحالة «محتاج ضبط» وبيظهر في تقرير الأصناف المحتاجة ضبط.</p>' : '') : '') +
      '</div>';
  }
  if (!shift){ h += '<p class="mut" style="margin:10px 0 0">البيع بيشتغل على وردية مفتوحة للدرج المختار بس — افتح الوردية الأول.</p></div>'; return h; }
   
  var t = posTotalsS();
  var lines = posCartS.map(function(l, idx){
    var lineTotal = posR2S((Number(l.qty) || 0) * (Number(l.price) || 0) - (Number(l.discount) || 0));
    return '<div class="rowflex pos-line" style="border-bottom:1px solid var(--border);padding:8px 0;gap:8px;flex-wrap:wrap"><div style="flex:1;min-width:130px"><b>' + esc(l.name) + '</b>' + (l.weighed ? ' <span class="chip">⚖️ بالوزن</span>' : '') + '<div class="small mut">الرصيد الدفتري: ' + num(l.bookQty) + (Number(l.bookQty) <= 0 ? ' · <span style="color:var(--danger)">هيتباع من غير رصيد</span>' : '') + '</div></div>' +
      '<label>الكمية <input type="number" min="0" step="' + (l.weighed ? "0.001" : "1") + '" value="' + l.qty + '" style="width:90px;min-height:44px" onchange="posSetLineQtyS(' + idx + ',this.value)" /></label>' +
      '<label>السعر <input type="number" min="0" step="0.01" value="' + l.price + '" style="width:100px;min-height:44px" onchange="posSetLinePriceS(' + idx + ',this.value)" ' + (hasPerm("pos_cost") ? "" : 'title="تعديل السعر بيحتاج موافقة مشرف"') + ' /></label>' +
      '<label>خصم <input type="number" min="0" step="0.01" value="' + (l.discount || 0) + '" style="width:90px;min-height:44px" onchange="posSetLineDiscS(' + idx + ',this.value)" ' + (hasPerm("pos_discount") ? "" : "disabled") + ' /></label>' +
      '<b style="min-width:80px;text-align:end">' + money(lineTotal) + '</b>' +
      '<button type="button" class="ghost" style="min-height:44px" onclick="posRemoveLineS(' + idx + ')" aria-label="حذف السطر">🗑️</button></div>' + (l.weighed ? posWeightPadHtmlS(idx) : "");
  }).join("");
  h += '<div style="display:grid;grid-template-columns:1fr;gap:12px;margin-top:12px" class="pos-cols"><div class="card pos-invoice" style="margin:0"><h3 style="margin-top:0">🧾 الفاتورة</h3>' + (lines || '<p class="mut">الفاتورة فاضية — امسح باركود أو اكتب كود صنف في مخزن الدرج.</p>') + '</div>' +
    '<div class="card pos-checkout" style="margin:0"><h3 style="margin-top:0">💰 الإجمالي والدفع</h3>' +
    '<div class="rowflex" style="justify-content:space-between"><span>الإجمالي قبل الخصم</span><b>' + money(t.gross) + '</b></div>' +
    '<div class="rowflex" style="justify-content:space-between;align-items:center"><span>خصم الفاتورة</span><input type="number" min="0" step="0.01" value="' + esc(posInvDiscS) + '" style="width:110px;min-height:44px" onchange="posInvDiscS=this.value;render()" ' + (hasPerm("pos_discount") ? "" : "disabled") + ' /></div>' +
    (t.disc ? '<div class="rowflex" style="justify-content:space-between"><span>إجمالي الخصم</span><b>− ' + money(t.disc) + '</b></div>' : '') +
    (t.tax ? '<div class="rowflex" style="justify-content:space-between"><span>الضريبة (' + num(posSettingsS ? posSettingsS.tax_rate : 0) + '٪)</span><b>' + money(t.tax) + '</b></div>' : '') +
    '<div class="rowflex pos-grand-total" style="justify-content:space-between;font-size:20px;border-top:2px solid var(--border);padding-top:8px;margin-top:6px"><span><b>الصافي المستحق</b></span><b>' + money(t.total) + '</b></div>' +
    '<button type="button" class="ghost pos-customer-select" style="min-height:44px;width:100%;margin-top:8px;font-weight:800" onclick="posCustomerSheetS()">👤 ' + (posPartyByIdS(posPartyIdS) ? esc(posPartyByIdS(posPartyIdS).name) : "اختار العميل") + '</button>' +
    '<div class="rowflex pos-pay-methods" style="margin-top:10px;gap:8px;flex-wrap:wrap">' + ["cash", "card", "transfer", "credit"].map(function(m){ return '<button type="button" class="' + (posPayMethodS === m ? "btn" : "ghost") + '" style="min-height:48px;flex:1" onclick="posPayMethodS=\'' + m + '\';render()">' + posPayLabelS(m) + '</button>'; }).join("") + '</div>' +
    (posPayMethodS === "cash" ? '<label class="pos-cash-paid" style="display:block;margin-top:10px">المدفوع <input id="pos-paid" type="number" min="0" step="0.01" value="' + esc(posPaidS) + '" style="width:150px;min-height:48px;font-size:17px" oninput="posPaidS=this.value;posChangeSyncS()" /></label>' +
      '<div id="pos-change" class="pos-cash-change" style="font-size:22px;margin-top:6px">' + posChangeHtmlS(t) + '</div>' : '') +
    (posPayMethodS === "credit" ? posCreditHtmlS() : '') + posPartialHtmlS(t) +
    '<div class="rowflex pos-action-row" style="margin-top:12px;gap:8px;flex-wrap:wrap">' +
    '<button type="button" class="btn" style="min-height:52px;flex:2;font-size:17px" onclick="posPayS()" ' + (!posCartS.length ? "disabled" : "") + '>' + posPayBtnLabelS(t) + '</button>' +
    '<button type="button" class="ghost" style="min-height:52px;flex:1" onclick="posHoldS()" ' + (!posCartS.length || !onlineNow ? "disabled" : "") + '>⏸️ تعليق (F2)</button>' +
    (posCartS.length ? '<button type="button" class="ghost" style="min-height:52px" onclick="posClearCartS()">🧹 تفريغ</button>' : '') + '</div>' +
    '<p class="small mut pos-shortcuts-note" style="margin:8px 0 0">اختصارات: F2 تعليق · F3 استكمال أول معلّقة · F4 دفع كاش · F8 طباعة آخر إيصال · Esc تفريغ خانة المسح. بعد الدفع الفاتورة بتتحفظ ورقمها بييجي من السيرفر والرصيد بيتخصم فورًا — مفيش زرار حفظ.</p>' +
    '</div></div></div>';
  var needSup = posNeedsSupS();
  if (needSup) h += posSupBlockHtmlS(needSup);
  if (posReceiptS) h += posReceiptCardHtmlS(posReceiptS);
  return h;
};


/* ===== app-count-adjust-v362.js ===== */

 
(function(){"use strict";
var E=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})},N=function(v){return Number(v||0).toLocaleString("en-US",{maximumFractionDigits:2})},EG=function(v){return N(v)+" ج"},U=function(v){return encodeURIComponent(String(v==null?"":v))},DU=function(v){try{return decodeURIComponent(v)}catch(e){return v}};
var DN=["الأحد","الاتنين","التلات","الأربع","الخميس","الجمعة","السبت"],Z="Africa/Cairo";
function hm(m){var h=Math.floor(m/60)%24,x=m%60;return((h%12)||12)+":"+String(x).padStart(2,"0")+(h<12?" ص":" م")}
function cai(d){var p={};new Intl.DateTimeFormat("en-CA",{timeZone:Z,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(d).forEach(function(x){p[x.type]=x.value});return{d:p.year+"-"+p.month+"-"+p.day,m:Number(p.hour)*60+Number(p.minute)}}
function day(i){var c=cai(new Date()).d.split("-").map(Number),t=new Date(Date.UTC(c[0],c[1]-1,c[2]+i));return{v:t.toISOString().slice(0,10),w:t.getUTCDay(),l:(i===0?"النهاردة":i===1?"بكرة":DN[t.getUTCDay()])+" "+t.getUTCDate()+"/"+(t.getUTCMonth()+1)}}
function dl(v){for(var i=0;i<2;i++)if(day(i).v===v)return day(i).l;var t=new Date(v+"T00:00:00Z");return DN[t.getUTCDay()]+" "+t.getUTCDate()+"/"+(t.getUTCMonth()+1)}
function when(iso){var c=cai(new Date(iso));return dl(c.d)+"، "+hm(c.m)}
var ST={"new":["مستني رد المحل","am"],accepted:["المحل وافق","ok"],ready:["جاهز","ok"],out:["خرج للتوصيل","ok"],done:["تم","ok"],rejected:["المحل اعتذر","bad"],cancelled:["ملغي",""],no_show:["ما اتأكدش","bad"]};
function tg(r,shop){var x=ST[r.status]||["",""];if(shop&&r.status==="new")x=["جديد","am"];if(shop&&r.status==="accepted")x=["متوافق عليه","ok"];if(shop&&r.status==="rejected")x=["اعتذرنا","bad"];if(r.kind==="booking"&&r.status==="accepted"){if(r.answer==="coming")x=["جاي","ok"];if(r.answer==="late")x=["هيتأخر 10 دقايق","am"]}if(r.kind==="ask"&&r.status==="new"&&r.messages.length&&r.messages[r.messages.length-1].shop)x=[shop?"رديت عليه":"المحل رد","ok"];return'<span class="t '+x[1]+'">'+x[0]+"</span>"}
var KN={booking:"حجز ميعاد",orders:"محلات ودليفري",pharmacy:"صيدليات",company:"شركات",gold:"دهب وفضة"};
function rgb(h){return[1,3,5].map(function(i){return parseInt(h.substr(i,2),16)})}function hex(a){return"#"+a.map(function(v){return("0"+Math.round(Math.max(0,Math.min(255,v))).toString(16)).slice(-2)}).join("")}function mix(a,b,k){a=rgb(a);b=rgb(b);return hex(a.map(function(v,i){return v*k+b[i]*(1-k)}))}
function lum(h){var c=rgb(h).map(function(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*c[0]+.7152*c[1]+.0722*c[2]}function con(a,b){a=lum(a);b=lum(b);return(Math.max(a,b)+.05)/(Math.min(a,b)+.05)}
 
function theme(x){var c=/^#[0-9a-f]{6}$/.test(x&&x.color||"")?x.color:"#c2410c",d=!!(x&&x.dark),card=d?"#1e2731":"#ffffff",soft=mix(c,card,d?.26:.12),lk=c,i=0;while((con(lk,card)<4.6||con(lk,soft)<4.6)&&i++<24)lk=mix(lk,d?"#ffffff":"#000000",.88);return"--ac:"+c+";--on:"+(con(c,"#ffffff")>=con(c,"#15202b")||con(c,"#ffffff")>=4.4?"#ffffff":"#15202b")+";--sf:"+soft+";--lk:"+lk+";--card:"+card+(d?";--bg:#12181f;--ink:#f2f5f7;--mu:#b7c1cb;--ln:#34414e;--hd:#0c1116":"")+";"}
function imgs(el,get){var c=imgs.c,n=[];el.querySelectorAll("img[data-i]").forEach(function(m){var i=m.dataset.i;if(c[i])m.src=c[i];else if(c[i]===undefined&&n.indexOf(i)<0)n.push(i)});if(!n.length)return;n=n.slice(0,12);n.forEach(function(i){c[i]=""});get(n.map(Number)).then(function(r){n.forEach(function(i){c[i]=r[i]||""});imgs(el,get)}).catch(function(){n.forEach(function(i){delete c[i]})})}imgs.c={};
function im(id,cls,alt){return id?'<img class="'+E(cls)+'" data-i="'+E(id)+'" alt="'+E(alt||"")+'">':""}
function pic(f,max,lim,png,ok,bad){var u=URL.createObjectURL(f),i=new Image();i.onload=function(){var k=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement("canvas"),q=.82,d;c.width=Math.max(1,Math.round(i.width*k));c.height=Math.max(1,Math.round(i.height*k));var x=c.getContext("2d");if(!png){x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height)}x.drawImage(i,0,0,c.width,c.height);d=png?c.toDataURL("image/png"):"";while(!d||d.length>lim){if(q<.2)return bad("الصورة دي كبيرة. جرّب صورة تانية");d=c.toDataURL(png?"image/webp":"image/jpeg",q);if(png&&d.indexOf("data:image/webp")!==0)d=c.toDataURL("image/jpeg",q);q-=.12}URL.revokeObjectURL(u);ok(d)};i.onerror=function(){bad("الصورة دي مش بتتقري. جرّب صورة تانية")};i.src=u}
function wa(p,t){p=String(p||"").replace(/\D/g,"");if(p.charAt(0)==="0")p="2"+p;return"https://wa.me/"+p+(t?"?text="+encodeURIComponent(t):"")}
function msgs(r,shop){return r.messages.map(function(m){return'<div class="msg '+(m.shop===shop?"":"s")+'"><b>'+(m.shop?"المحل":shop?"العميل":"أنت")+"</b><span>"+E(m.body)+"</span></div>"}).join("")}
function lines(r){return r.lines.map(function(l){return'<div class="r" style="padding:5px 0"><span>'+E(l.name)+" × "+N(l.q)+" "+E(l.unit)+"</span><b>"+(l.price==null?"":EG(l.price*l.q))+"</b></div>"}).join("")+(r.kind==="order"?'<div class="r" style="padding:5px 0"><span>التوصيل</span><b>'+(r.delivery?EG(r.fee):"استلام من المحل")+'</b></div><div class="r" style="padding:5px 0"><b>الإجمالي</b><b>'+EG(r.total)+"</b></div>":"")}
function mount(el,rpc,o){o=o||{};var s={busy:0,err:""},K=o.store||{get:function(){return null},set:function(){}};
var tab=null;function set(h){var a=document.activeElement,k=a&&el.contains(a)&&a.dataset?a.dataset.f:null,p=k&&a.selectionStart;el.className="cu "+(o.cls||"");el.innerHTML=h;if(k){var n=el.querySelector('[data-f="'+k+'"]');if(n){n.focus();try{n.setSelectionRange(p,p)}catch(e){}}}}
return{s:s,K:K,rpc:rpc,set:set,o:o,el:el}}
function bind(el,H){el.onclick=function(e){var t=e.target.closest("[data-a]");if(!t||t.disabled||!el.contains(t))return;var p=t.dataset.a.split("|").map(DU),f=H[p[0]];if(f)f.apply(t,p.slice(1))};el.oninput=function(e){var t=e.target;if(t.dataset.f&&H._in)H._in(t.dataset.f,t.type==="checkbox"?t.checked:t.value,t)};el.onchange=function(e){var t=e.target;if(t.dataset.c&&H[t.dataset.c])H[t.dataset.c].call(t,t)}}

 
function customer(el,rpc,o){var X=mount(el,rpc,o),s=X.s,K=X.K,js=function(k,d){try{return JSON.parse(K.get(k))||d}catch(e){return d}},iv={s:0,i:0,d:0};
s.br=o.brand||"";s.v=s.br?"load":"home";s.me=js("me",{name:"",phone:"",address:""});s.seen=js("seen",[]);s.mine=[];s.cart={};s.f={};s.q="";s.kind="";
function tok(){return K.get("tok")||""}function go(v){s.v=v;s.err="";R();try{scrollTo(0,0)}catch(e){}}
async function call(f,a,quiet){if(!quiet){s.busy=1;s.err="";R()}try{return await rpc(f,a)}catch(e){if(!quiet)s.err=e.message||"حصلت مشكلة. جرّب تاني";throw e}finally{if(!quiet){s.busy=0;R()}}}
async function mine(q){if(!tok())return;try{var n=await rpc("cu_mine",{p_token:tok()});if(s.br)n=n.filter(function(r){return r.slug===s.br});var d=JSON.stringify(n)!==JSON.stringify(s.mine);s.mine=n;if(d&&(s.v==="mine"||s.v==="req"||n.some(function(r){return r.ask}))&&!(document.activeElement&&/TEXTAREA|INPUT/.test(document.activeElement.tagName)&&el.contains(document.activeElement)))R()}catch(e){}}
async function open(slug){try{var x=await call("cu_shop",{p_slug:slug});s.shop=x;s.seen=[{slug:x.slug,title:x.title,area:x.area,kind:x.kind}].concat(s.seen.filter(function(y){return y.slug!==x.slug})).slice(0,20);K.set("seen",JSON.stringify(s.seen));s.f={day:0,note:"",delivery:x.delivery};s.cart={};s.items=null;s.cat="";s.iq="";s.v="shop";if(o.onShop)o.onShop(x);R();if(x.kind==="booking"){if(x.services[0]&&x.services.length===1)s.f.service=x.services[0].id;slots()}else items(0)}catch(e){s.v=s.br?"closed":"home";R()}}
async function slots(){if(!s.f.service){s.sl=null;return R()}var k=++iv.s;s.sl=null;R();try{var r=await rpc("cu_slots",{p_slug:s.shop.slug,p_day:day(s.f.day).v,p_service:s.f.service,p_staff:s.f.staff||null});if(k===iv.s){s.sl=r;R()}}catch(e){s.err=e.message;R()}}
function cuNormS(v){return String(v||"").toLowerCase().replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/[\u064B-\u0652]/g,"").trim()}
function cuRankS(rows,q,pick){var list=(rows||[]).slice(),query=cuNormS(q),toks=query.split(/\s+/).filter(Boolean);if(!toks.length)return list;var info=list.map(function(r){var x=pick?pick(r):r;return{r:r,n:cuNormS(x&&x.name||"")}});if(!info.some(function(x){return x.n&&toks.every(function(t){return x.n.indexOf(t)>=0})}))return list;var g=[[],[],[]];info.forEach(function(x){var rank=x.n===query?0:x.n.indexOf(query)===0?1:2;g[rank].push(x.r)});return g.reduce(function(a,b){return a.concat(b)},[])}
async function items(from){var k=++iv.i;try{var r=await rpc("cu_items",{p_slug:s.shop.slug,p_q:s.iq,p_cat:s.cat,p_from:from});if(k!==iv.i)return;if(from)r.items=s.items.items.concat(r.items);if(s.iq)r.items=cuRankS(r.items,s.iq);s.items=r;R()}catch(e){s.err=e.message;R()}}
async function dir(){var k=++iv.d;try{var r=await rpc("cu_directory",{p_q:s.q,p_kind:s.kind});if(k===iv.d){s.dir=r;R()}}catch(e){s.dir=[];s.err=navigator.onLine?e.message:"مفيش إنترنت. طلباتك هتظهر لما النت يرجع";R()}}
async function send(p){var m=s.me;p.name=m.name;p.phone=m.phone;try{var r=await call("cu_send",{p_token:tok(),p_slug:s.shop.slug,p:p});K.set("tok",r.token);K.set("me",JSON.stringify(m));s.cart={};s.f={day:0,note:"",delivery:s.shop.delivery};s.id=r.request.id;s.mine=[r.request].concat(s.mine);s.fresh=1;go("req")}catch(e){if(/اتحجز/.test(e.message)){s.f.min=null;slots()}}}
var err=function(){return s.err?'<p class="er" role="alert">'+E(s.err)+"</p>":""};
function me(addr){return'<h2>بياناتك</h2><label>الاسم<input data-f="me.name" value="'+E(s.me.name)+'" autocomplete="name"></label><label>رقم الموبايل<input data-f="me.phone" value="'+E(s.me.phone)+'" inputmode="tel" dir="ltr" autocomplete="tel"></label>'+(addr?'<label>العنوان بالتفصيل<textarea data-f="me.address" autocomplete="street-address">'+E(s.me.address)+"</textarea></label>":"")+'<p class="m">من غير حساب ولا كلمة سر. بياناتك بتتبعت للمحل ده بس.</p>'}
function card(x){return'<button class="b r" data-a="open|'+U(x.slug)+'"><div><b>'+E(x.title)+'</b><div class="m">'+KN[x.kind]+(x.area?"، "+E(x.area):"")+'</div></div><span class="m">افتح</span></button>'}
function head(t,sub,bk){return'<div class="top">'+(bk?'<button class="bk" data-a="'+E(bk)+'">رجوع</button>':"")+"<div><b>"+E(t)+"</b><span>"+E(sub||"")+"</span></div></div>"}
function asks(){return s.mine.filter(function(r){return r.ask}).map(function(r){return'<div class="ask"><span>'+E(r.shop)+"، "+when(r.starts_at)+"</span><h1>ميعادك قرّب. جاي؟</h1><button class=\"bt\" data-a=\"ans|"+U(r.id)+'|coming">جاي</button><button class="bt g" data-a="ans|'+U(r.id)+'|late">هتأخر 10 دقايق</button><button class="bt g" data-a="ans|'+U(r.id)+'|cancel">مش هقدر آجي</button></div>'}).join("")}
function cartN(){return Object.keys(s.cart).length}function cartT(){return Object.keys(s.cart).reduce(function(a,k){var c=s.cart[k];return a+c.q*(c.i.price||0)},0)}
function btn(i){var c=s.cart[i.id];return c?'<div class="qty"><button data-a="q|'+U(i.id)+'|-1" aria-label="قلّل">−</button><b>'+N(c.q)+'</b><button data-a="q|'+U(i.id)+'|1" aria-label="زوّد">+</button></div>':'<button class="add" data-a="q|'+U(i.id)+'|1">ضيف</button>'}
function pr(i){return i.price!=null?'<b class="pr">'+EG(i.price)+"</b>"+(i.old?' <s>'+EG(i.old)+"</s>":"")+' <span class="m">لل'+E(i.unit)+"</span>":'<span class="m">'+(i.karat?"عيار "+E(i.karat)+"، ":"")+"السعر من المحل</span>"}
function itemList(){var x=s.shop,L=s.items,g=x.grid&&L&&L.items.some(function(i){return i.img});if(L&&!L.items.length&&!s.iq&&!s.cat&&x.kind==="company")return"";return(x.kind==="company"?"<h2>منتجاتنا</h2>":"")+'<input data-f="iq" value="'+E(s.iq)+'" placeholder="دوّر على صنف" aria-label="دوّر على صنف">'+(L&&L.cats.length>1?'<div class="w" style="margin:9px 0">'+[""].concat(L.cats).map(function(c){return'<button class="ch '+(s.cat===c?"on":"")+'" data-a="cat|'+U(c)+'">'+(c?E(c):"الكل")+"</button>"}).join("")+"</div>":'<div style="height:9px"></div>')+(!L?'<p class="m">ثواني…</p>':L.items.length?'<div class="'+(g?"gr":"")+'">'+L.items.map(function(i){var t="<b>"+E(i.name)+"</b><div>"+pr(i)+"</div>"+(i.on?"":'<div class="m">اسأل المحل عن توفره</div>')+(i.desc?'<div class="m">'+E(i.desc)+"</div>":"");return g?'<div class="b gi">'+(i.img?im(i.img,"gp",i.name):'<div class="gp np">'+E(i.name.charAt(0))+"</div>")+"<div>"+t+"</div>"+btn(i)+"</div>":'<div class="b r"><div class="r" style="justify-content:flex-start">'+im(i.img,"th",i.name)+"<div>"+t+"</div></div>"+btn(i)+"</div>"}).join("")+"</div>"+(L.more?'<button class="bt g" data-a="more">هات كمان</button>':""):'<div class="b"><b>مفيش نتيجة</b><p class="m">'+(s.iq?"جرّب كلمة تانية، أو ابعت سؤال للمحل.":"المحل لسه ما ضافش أصناف. ابعتله سؤال.")+"</p></div>")+(cartN()?'<div class="cart"><button class="bt" data-a="cart"><span>كمّل الطلب، '+cartN()+" صنف</span><span>"+(cartT()?EG(cartT()):"")+"</span></button></div>":"")}
function posts(){return s.shop.posts.map(function(p){return'<div class="b ps">'+im(p.img,"pi",p.title)+'<div class="pb">'+(p.kind==="offer"?'<span class="t of">عرض'+(p.ends?" لحد "+dl(p.ends):"")+"</span>":"")+"<h3>"+E(p.title)+"</h3>"+(p.body?"<p>"+E(p.body)+"</p>":"")+(p.item?'<div class="r" style="margin-top:7px"><div>'+(p.item.name!==p.title?E(p.item.name)+"<br>":"")+pr(p.item)+"</div>"+(s.shop.kind==="booking"?"":btn(p.item))+"</div>":"")+"</div></div>"}).join("")}
function askOnly(){return s.shop.kind==="gold"||s.shop.kind==="company"||Object.keys(s.cart).some(function(k){return s.cart[k].i.price==null})}
function askBox(){var ph=s.shop.kind==="pharmacy";return'<div class="b"><b>'+(ph?"اسأل الصيدلي أو ابعت روشتة":s.shop.kind==="company"?"اطلب عرض سعر أو اسأل":"اسأل المحل")+'</b><textarea data-f="f.note" style="margin-top:8px" placeholder="'+(ph?"اسم الدوا، أو سؤالك":"اكتب محتاج إيه")+'">'+E(s.f.note)+"</textarea>"+(ph?'<div class="file" style="margin-top:9px"><input type="file" accept="image/*" data-c="photo" aria-label="صوّر الروشتة">'+(s.f.photo?"الصورة جاهزة. دوس لتغييرها":"صوّر الروشتة أو اختار صورة")+"</div>"+(s.f.photo?'<img class="ph" alt="الروشتة" src="'+E(s.f.photo)+'">':"")+'<p class="m" style="margin-top:8px">الصيدلي بيراجع كل طلب قبل ما يأكده. في الطوارئ اتصل بالإسعاف 123.</p>':"")+'<button class="bt" data-a="askgo">كمّل</button></div>'}
function shopV(){var x=s.shop,sub=KN[x.kind]+(x.area?"، "+x.area:""),h=(x.cover?im(x.cover,"cv",x.title):"")+(x.logo||s.br?'<div class="top">'+(s.br?"":'<button class="bk" data-a="home">رجوع</button>')+(x.logo?im(x.logo,"lg",x.title):"")+"<div><b>"+E(x.title)+"</b><span>"+E(sub)+"</span></div></div>":head(x.title,sub,"home")),b="",po=posts();if(x.slogan||x.about)b+='<p style="margin-bottom:12px">'+E(x.slogan||x.about)+"</p>";
if(x.kind==="booking"){if(!x.services.length||!x.staff.length)return h+'<main><div class="b"><b>الحجز لسه ما اتفتحش</b><p class="m">كلّم المحل على التليفون.</p></div>'+contact(x)+"</main>";
b+="<h2 style=\"margin-top:0\">محتاج إيه؟</h2>"+x.services.map(function(v){return'<button class="b r '+(s.f.service===v.id?"on":"")+'" data-a="svc|'+U(v.id)+'"><div><b>'+E(v.name)+'</b><div class="m">'+v.minutes+" دقيقة</div></div><b>"+(v.price>0?EG(v.price):"")+"</b></button>"}).join("");
if(s.f.service){b+='<h2>مع مين؟</h2><div class="w"><button class="ch '+(s.f.staff?"":"on")+'" data-a="stf|">أي حد فاضي</button>'+x.staff.map(function(v){return'<button class="ch '+(s.f.staff===v.id?"on":"")+'" data-a="stf|'+U(v.id)+'">'+E(v.name)+"</button>"}).join("")+'</div><h2>إمتى؟</h2><div class="w">';for(var i=0;i<7;i++){var d=day(i);b+='<button class="ch '+(s.f.day===i?"on":"")+'" '+(x.closed_days.indexOf(d.w)>=0?"disabled":"")+' data-a="day|'+U(i)+'">'+d.l+"</button>"}b+='</div><div class="w" style="margin-top:12px">'+(!s.sl?'<p class="m">ثواني…</p>':s.sl.length&&s.sl.some(function(z){return z.free})?s.sl.map(function(z){return'<button class="ch '+(s.f.min===z.m?"on":"")+'" '+(z.free?"":'disabled aria-label="'+hm(z.m)+' محجوز"')+' data-a="min|'+U(z.m)+'">'+hm(z.m)+"</button>"}).join(""):'<p class="m">مفيش مواعيد فاضية. جرّب يوم تاني.</p>')+"</div>";
if(s.f.min!=null)b+=me(0)+err()+'<button class="bt" data-a="book" '+(s.busy?"disabled":"")+">"+(s.busy?"بيتبعت…":"احجز "+day(s.f.day).l+"، "+hm(s.f.min))+"</button>"}}
else if(x.kind==="company"){b+=(x.products||[]).length?"<h2>المنتجات والخدمات</h2>"+x.products.map(function(p){return'<button class="b '+(s.f.prod===p.name?"on":"")+'" data-a="prod|'+U(p.name)+'"><b>'+E(p.name)+'</b><div class="m">'+E(p.desc||p.category)+"</div></button>"}).join(""):"";b+=itemList()+askBox();if((x.branches||[]).length)b+="<h2>الفروع</h2>"+x.branches.map(function(p){return'<div class="b"><b>'+E(p.name)+'</b><div class="m">'+E([p.address,p.hours].filter(Boolean).join("، "))+"</div></div>"}).join("")}
else{b+=x.kind==="pharmacy"?askBox()+"<h2>أصناف الصيدلية</h2>"+itemList():itemList()+'<h2>مش لاقي اللي عايزه؟</h2>'+askBox()}
return h+"<main>"+asks()+(x.posts_first?po+b:b+(po?"<h2>عروض وإعلانات</h2>"+po:""))+(x.kind==="booking"&&s.f.min!=null?"":err())+contact(x)+"</main>"}
function contact(x){return(x.phone||x.whatsapp?'<div class="ac" style="margin-top:12px">'+(x.phone?'<a class="bt g" href="tel:'+E(x.phone.replace(/[^\d+]/g,""))+'">اتصل</a>':"")+(x.whatsapp?'<a class="bt g" target="_blank" rel="noopener" href="'+wa(x.whatsapp)+'">واتساب</a>':"")+"</div>":"")}
function cartV(){var x=s.shop,g=askOnly(),f=s.f.delivery&&!g?Number(x.delivery_fee):0,t=cartT();return head("طلبك من "+x.title,cartN()+" صنف","back")+"<main>"+Object.keys(s.cart).map(function(k){var c=s.cart[k];return'<div class="b r"><div><b>'+E(c.i.name)+'</b><div class="m">'+(c.i.price!=null?EG(c.i.price*c.q):"السعر من المحل")+'</div></div><div class="qty"><button data-a="q|'+U(k)+'|-1" aria-label="قلّل">−</button><b>'+N(c.q)+'</b><button data-a="q|'+U(k)+'|1" aria-label="زوّد">+</button></div></div>'}).join("")+(x.delivery&&!g?'<div class="w" style="margin:12px 0"><button class="ch '+(s.f.delivery?"on":"")+'" data-a="dlv|1">توصيل، '+EG(x.delivery_fee)+'</button><button class="ch '+(s.f.delivery?"":"on")+'" data-a="dlv|">هستلم من المحل</button></div>':"")+'<label>ملاحظة للمحل<input data-f="f.note" value="'+E(s.f.note)+'"></label>'+me(s.f.delivery&&!g)+(g?"":'<div class="b"><div class="r"><span>الأصناف</span><b>'+EG(t)+'</b></div><div class="r"><span>التوصيل</span><b>'+EG(f)+'</b></div><div class="r"><b>الإجمالي</b><b>'+EG(t+f)+'</b></div></div><p class="m">الدفع '+(s.f.delivery?"عند الاستلام":"في المحل")+(x.kind==="pharmacy"?"، بعد مراجعة الصيدلي":"")+". المحل بيأكد الأصناف قبل التجهيز.</p>")+err()+'<button class="bt" data-a="order" '+(s.busy?"disabled":"")+">"+(s.busy?"بيتبعت…":g?"اسأل عن السعر":"ابعت الطلب")+"</button></main>"}
function askV(){return head(s.shop.title,"رسالتك للمحل","back")+'<main><div class="b"><b>'+(s.f.prod?E(s.f.prod):"سؤالك")+"</b><p>"+(E(s.f.note)||"صورة روشتة")+"</p></div>"+me(0)+err()+'<button class="bt" data-a="asksend" '+(s.busy?"disabled":"")+">"+(s.busy?"بيتبعت…":"ابعت للمحل")+"</button></main>"}
function reqV(){var r=s.mine.filter(function(z){return z.id===s.id})[0];if(!r)return go("mine");var bk=r.kind==="booking",open=["new","accepted","ready","out"].indexOf(r.status)>=0;return head(r.shop,bk?"ميعادك":r.kind==="order"?"طلبك":"سؤالك","mine")+"<main>"+asks()+(s.fresh?"<h1>"+(r.status==="accepted"?"اتأكد الحجز":"وصل المحل")+'</h1><p class="m" style="margin-bottom:12px">'+(r.status==="new"?"هتشوف رد المحل هنا في «طلباتي».":"هنسألك جاي ولا لأ قبلها بـ"+r.confirm_min+" دقايق. افتح الصفحة وقتها.")+"</p>":"")+(bk?'<div class="b tk"><div class="h">'+E(r.service)+(r.staff?"، "+E(r.staff):"")+"<b>"+when(r.starts_at)+'</b></div><div class="r"><span>السعر</span><b>'+(r.total>0?EG(r.total)+"، تدفع في المحل":"من المحل")+'</b></div><div class="r"><span>الحالة</span>'+tg(r)+"</div></div>":'<div class="b"><div class="r"><b>رقم '+r.id+"</b>"+tg(r)+"</div>"+lines(r)+(r.note?'<p style="margin-top:6px">'+E(r.note)+"</p>":"")+(r.has_photo?'<p class="m">معاه صورة روشتة</p>':"")+"</div>")+msgs(r,false)+(open?'<label style="margin-top:10px">رسالة للمحل<input data-f="msg" value="'+E(s.msg||"")+'"></label><button class="bt g" data-a="say">ابعت</button>':"")+err()+(r.status==="new"||(bk&&r.status==="accepted")?'<button class="lk" data-a="ans|'+U(r.id)+'|cancel">'+(s.sure===r.id?"متأكد؟ دوس تاني عشان يتلغي":bk?"الغي الحجز":"الغي الطلب")+"</button>":"")+(r.whatsapp?'<a class="bt g" target="_blank" rel="noopener" href="'+wa(r.whatsapp)+'">كلّم المحل واتساب</a>':"")+(s.fresh&&s.inst?'<div class="b" style="margin-top:14px"><b>خلي طلباتك قريبة منك</b><p class="m">ضيف الأيقونة لشاشة موبايلك.</p><button class="bt" data-a="inst">ضيف الأيقونة</button></div>':"")+"</main>"}
function R(){var h,sh=s.br?"المحل":"المحلات";if(s.v==="load")h="<main><p class=\"m\">ثواني…</p></main>";else if(s.v==="closed")h='<main><div class="b"><b>الصفحة مش مفتوحة دلوقتي</b><p class="m">'+E(s.err)+'</p><button class="bt" data-a="open|'+U(s.br)+'">جرّب تاني</button></div></main>';else if(s.v==="shop")h=shopV();else if(s.v==="cart")h=cartV();else if(s.v==="ask")h=askV();else if(s.v==="req"){h=reqV();if(!h)return}else if(s.v==="mine")h=head("طلباتي","اللي اتبعت من الموبايل ده")+"<main>"+asks()+(s.mine.length?s.mine.map(function(r){return'<button class="b r" data-a="req|'+U(r.id)+'"><div><b>'+E(r.shop)+'</b><div class="m">'+(r.kind==="booking"?E(r.service)+"، "+when(r.starts_at):r.kind==="order"?r.lines.length+" صنف، "+EG(r.total):E((r.note||(r.has_photo?"صورة روشتة":r.lines.map(function(l){return l.name}).join("، "))).slice(0,50)))+"</div></div>"+tg(r)+"</button>"}).join(""):'<div class="b"><b>لسه ما طلبتش حاجة</b><p class="m">افتح محل واحجز أو اطلب، وهتلاقيه هنا.</p><button class="bt" data-a="home">'+(s.br?"افتح صفحة المحل":"شوف المحلات")+'</button></div>')+"</main>";
else h=head(o.name||"محلاتي","احجز، اطلب، واسأل")+"<main>"+asks()+(s.seen.length?'<h2 style="margin-top:0">محلاتك</h2>'+s.seen.slice(0,6).map(card).join(""):"")+'<h2 '+(s.seen.length?"":'style="margin-top:0"')+'>دوّر على محل</h2><input data-f="q" value="'+E(s.q)+'" placeholder="اسم المحل أو المنطقة" aria-label="اسم المحل أو المنطقة"><div class="w" style="margin:10px 0">'+["","booking","orders","pharmacy","company","gold"].map(function(k){return'<button class="ch '+(s.kind===k?"on":"")+'" data-a="kind|'+U(k)+'">'+(k?KN[k]:"الكل")+"</button>"}).join("")+"</div>"+(!s.dir?'<p class="m">ثواني…</p>':s.dir.length?(s.dir.filter(function(x){return s.q||s.kind||!s.seen.slice(0,6).some(function(y){return y.slug===x.slug})}).map(card).join("")||'<p class="m">كل المحلات المعروضة عندك فوق.</p>'):'<div class="b"><b>مفيش محل بالاسم ده</b><p class="m">لو معاك رابط المحل أو الكود اللي على الباب، افتحه وهيتحفظ هنا.</p></div>')+err()+"</main>";
var n=s.mine.filter(function(r){return["new","accepted","ready","out"].indexOf(r.status)>=0}).length;X.set(h+'<nav class="nav"><button class="'+(s.v==="home"||s.v==="shop"||s.v==="cart"||s.v==="ask"?"on":"")+'" data-a="home">'+sh+'</button><button class="'+(s.v==="mine"||s.v==="req"?"on":"")+'" data-a="mine">طلباتي'+(n?'<span class="n">'+n+"</span>":"")+"</button></nav>");el.setAttribute("style",s.shop&&(s.br||s.v==="shop"||s.v==="cart"||s.v==="ask")?theme(s.shop):"");imgs(el,function(n){return rpc("cu_images_get",{p_slug:s.shop.slug,p_ids:n})})}
bind(el,{_in:function(k,v){s.sure=0;if(k==="q"){s.q=v;clearTimeout(s.t);s.t=setTimeout(dir,300)}else if(k==="iq"){s.iq=v;clearTimeout(s.t);s.t=setTimeout(function(){items(0)},300)}else if(k==="msg")s.msg=v;else if(k==="me.phone")s.me.phone=v.replace(/[٠-٩]/g,function(c){return"٠١٢٣٤٥٦٧٨٩".indexOf(c)}).replace(/[^\d]/g,"");else{var p=k.split(".");s[p[0]][p[1]]=v}},
home:function(){if(s.br){if(s.shop)return go("shop");return open(s.br)}go("home");if(!s.dir)dir()},mine:function(){s.fresh=0;go("mine");mine()},back:function(){go("shop")},open:open,kind:function(k){s.kind=k;s.dir=null;R();dir()},svc:function(i){s.f.service=Number(i);s.f.min=null;slots()},stf:function(i){s.f.staff=i?Number(i):null;s.f.min=null;slots()},day:function(i){s.f.day=Number(i);s.f.min=null;slots()},min:function(m){s.f.min=Number(m);R()},book:function(){send({kind:"booking",service:s.f.service,staff:s.f.staff?String(s.f.staff):null,day:day(s.f.day).v,min:s.f.min})},
cat:function(c){s.cat=c||"";items(0)},more:function(){items(s.items.items.length)},q:function(i,d){var c=s.cart[i],it=c?c.i:((s.items?s.items.items:[]).concat(s.shop.posts.map(function(p){return p.item}).filter(Boolean))).filter(function(z){return z.id===i})[0];if(!it)return;var q=(c?c.q:0)+Number(d);if(q<=0)delete s.cart[i];else s.cart[i]={i:it,q:Math.min(q,999)};if(s.v==="cart"&&!cartN())return go("shop");R()},cart:function(){go("cart")},dlv:function(v){s.f.delivery=!!v;R()},order:function(){var g=askOnly();send({kind:g?"ask":"order",lines:Object.keys(s.cart).map(function(k){return{id:k,q:s.cart[k].q}}),delivery:!!s.f.delivery&&!g,address:s.me.address,note:s.f.note})},
prod:function(p){s.f.prod=s.f.prod===p?null:p;R()},askgo:function(){if(!s.f.note.trim()&&!s.f.photo&&!s.f.prod){s.err=s.shop.kind==="pharmacy"?"اكتب سؤالك أو صوّر الروشتة":"اكتب محتاج إيه";return R()}go("ask")},asksend:function(){send({kind:"ask",note:(s.f.prod?s.f.prod+": ":"")+s.f.note,photo:s.f.photo||""})},
photo:function(t){if(t.files[0])pic(t.files[0],1200,680000,false,function(d){s.f.photo=d;R()},function(m){s.err=m;R()})},
req:function(i){s.id=Number(i);s.fresh=0;s.msg="";go("req")},say:async function(){try{await call("cu_answer",{p_token:tok(),p_id:s.id,p_act:"msg",p_text:s.msg||""});s.msg="";await mine();R()}catch(e){}},ans:async function(i,a){if(a==="cancel"&&s.sure!==Number(i)&&s.v==="req"){s.sure=Number(i);return R()}s.sure=0;try{await call("cu_answer",{p_token:tok(),p_id:Number(i),p_act:a});await mine();R()}catch(e){}},inst:function(){if(o.install)o.install()}});
R();mine();var m=o.slug;if(s.br)open(s.br);else if(m)open(m).then(function(){dir()});else dir();var tm=setInterval(function(){if(!document.hidden)mine()},o.every||20000);return{stop:function(){clearInterval(tm)},refresh:mine,canInstall:function(){s.inst=1;if(s.v==="req")R()}}}

 

 
var PC=null;
var ICO={
ig:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1.2" fill="currentColor" stroke="none"/></svg>',
wa:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 21l2.1-5.3A8.5 8.5 0 1 1 21 11.5z"/><path d="M8.6 9.4c0 3 2 5 5 5"/></svg>',
pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>'};
function way(icon,title,sub,inner){return'<div class="v270way">'+(inner||'<span class="v270wi">'+icon+'</span>')+'<div class="v270wt"><b>'+title+'</b><span class="m">'+sub+'</span></div></div>'}
function reachV(){var s=PC.s,o=PC.o,u=PC.link();
return'<div class="v270ways"><h1>الزباين بيوصلوا المحل منين؟</h1><p class="m sub">اختار طريق وجرّبه كأنك زبون.</p>'+
 way("","كود على باب المحل والكاونتر","يصوّره بكاميرا الموبايل، الصفحة تفتح.",'<span class="v270wi"><canvas id="cuqr2" width="56" height="56" aria-label="كود صفحة المحل"></canvas></span>')+
 way(ICO.ig,"رابط في انستجرام وفيسبوك","زر «احجز» في بروفايل المحل.")+
 way(ICO.wa,"رسالة واتساب","المحل بيبعت الرابط اللي يسأل عن ميعاد.")+
 way(ICO.pin,"صفحة المحل على خرائط جوجل","اللي بيدوّر على حلاق قريب.")+"</div>"+
 '<div class="v270qr"><canvas id="cuqr" width="200" height="200" aria-label="كود صفحة المحل"></canvas><b>امسح الكود أو اطبعه</b><p class="m">ده كود صفحتك. لو حطيته على الباب أو الكاونتر، الزبون يصوّره ويفتح يحجز.</p><button class="bt" data-a="qrdl">نزّل صورة الكود</button><button class="bt g" data-a="share">ابعته واتساب</button></div>'+
 '<div class="b"><b>رابط صفحتك</b><div class="v270link"><code dir="ltr">'+E(u)+'</code><button class="lk" data-a="copy">'+(s.cp?"اتنسخ":"انسخ")+'</button></div><p class="m">الرابط بياخد الزبون على صفحة المحل على طول، من غير كود ولا حساب.</p><button class="bt g" data-a="tab|look">الاسم واللوجو واللون</button></div>'+
 '<div class="b"><b>خلي صفحتك على شاشة موبايل العميل</b><div class="v270steps"><ol><li>افتح رابط صفحتك من موبايل العميل.</li><li>من قائمة المتصفح اختار «إضافة إلى الشاشة الرئيسية».</li><li>الأيقونة تطلع باسم المحل ولونه.</li></ol></div><p class="m">أندرويد: كروم، النقط التلاتة فوق. آيفون: سفاري، زر المشاركة.</p></div>'}
function qrPaint(){if(!PC||!window.QR)return;var u=PC.link();try{var a=document.getElementById("cuqr"),b=document.getElementById("cuqr2");if(a)QR.paint(a,u,{size:200});if(b)QR.paint(b,u,{size:112})}catch(e){}}
function qrDl(){if(!PC||!window.QR)return;var c=document.createElement("canvas");QR.paint(c,PC.link(),{size:720});try{var a=document.createElement("a");a.href=c.toDataURL("image/png");a.download="qr-"+(PC.s.f.slug||"shop")+".png";document.body.appendChild(a);a.click();a.remove()}catch(e){}}
function shareW(){var s=PC.s,o=PC.o,u=PC.link(),t="صفحة "+(s.f.title||o.title||"المحل")+" على Inventory: احجز من غير حساب. "+u;
try{if(navigator.share)return navigator.share({title:s.f.title||"صفحة المحل",text:t})}catch(e){}
var p=String(s.f.whatsapp||"").replace(/\D/g,"");try{window.open(p?wa(p,t):"https://wa.me/?text="+encodeURIComponent(t),"_blank","noopener")}catch(e){}}
function inbox(el,rpc,o){var X=mount(el,rpc,o),s=X.s,last=0,dead=0;s.v="list";s.fl="open";s.q="";s.d=null;s.w={};PC={s:s,o:o,link:link};
async function load(q){try{var n=await rpc("cu_inbox",{});if(dead)return;var x2=await extra();if(dead)return;var mx=n.requests.reduce(function(a,r){return Math.max(a,r.id)},0);if(s.d&&mx>last&&o.onNew)o.onNew(n.requests.filter(function(r){return r.id>last}).length);last=mx;var ch=JSON.stringify([n,x2])!==JSON.stringify([s.d,s.x]);s.d=n;s.x=x2;s.err="";if(!n.shop&&n.boss&&s.v==="list")edit();if(o.onCount)o.onCount(n.requests.filter(function(r){return r.status==="new"}).length);if(ch&&!(q&&document.activeElement&&el.contains(document.activeElement)&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))&&!(q&&s.v!=="list"))R()}catch(e){if(dead)return;if(!q||!s.d){s.err=e.message||"معرفناش نوصل للسيرفر";R()}}}
function edit(){var x=s.d.shop||{color:"#c2410c",dark:false,grid:true,posts_first:true,icon_name:"",logo_id:null,cover_id:null,icon_id:null,slug:"",kind:o.kind||"orders",enabled:false,listed:false,title:"",area:"",about:"",phone:"",whatsapp:"",open_min:600,close_min:1380,closed_days:[],slot_min:30,confirm_min:10,auto_accept:true,show_items:"marked",delivery:true,delivery_fee:0,min_order:0};s.f=JSON.parse(JSON.stringify(x));s.f.services=s.d.services.map(function(v){return{id:v.id,name:v.name,price:v.price,minutes:v.minutes}});s.f.staff=s.d.staff.map(function(v){return{id:v.id,name:v.name}});s.v="set"}
async function extra(){if(s.nx&&Date.now()<s.nx)return null;try{return await rpc("cu2_extra",{})}catch(e){if(/ما اتفعّلتش/.test(e.message)){s.nx=Date.now()+180000;return null}return s.x||null}}
function X2(k,r){return s.x&&s.x[k]?s.x[k][r.id]:null}
var FL={open:["شغالة",function(r){return["new","accepted","ready","out"].indexOf(r.status)>=0}],"new":["جديدة",function(r){return r.status==="new"}],booking:["مواعيد",function(r){return r.kind==="booking"}],order:["طلبات",function(r){return r.kind==="order"}],ask:["أسئلة",function(r){return r.kind==="ask"}],end:["خلصت",function(r){return["done","rejected","cancelled","no_show"].indexOf(r.status)>=0}],issue:["مشاكل",function(r){var a=X2("after",r);return !!(a&&a.status==="open")}]};
function sub(r){return r.kind==="booking"?r.service+(r.staff?"، "+r.staff:"")+"، "+when(r.starts_at):r.kind==="order"?r.lines.length+" صنف، "+EG(r.total)+(r.delivery?"، توصيل":"، استلام"):(r.has_photo?"روشتة. ":"")+(r.note||r.lines.map(function(l){return l.name}).join("، ")).slice(0,60)}
function link(){return(o.base||"")+"s/"+s.d.shop.slug+"/"}
function det(r){var bk=r.kind==="booking",A=[];if(r.status==="new")A=bk||r.kind==="order"?[["accepted","وافق"],["rejected","اعتذر","g"]]:[["done","اتردّ عليه"],["rejected","اعتذر","g"]];else if(r.status==="accepted")A=bk?[["done","جه وخلص"],["no_show","ما جاش","g"]]:[["ready","جاهز"],["rejected","اعتذر","g"]];else if(r.status==="ready")A=r.delivery?[["out","خرج للتوصيل"]]:[["done","العميل استلم"]];else if(r.status==="out")A=[["done","وصل واتدفع"]];
var t=r.ask?"ميعادك في "+(s.d.shop.title||o.title||"المحل")+" الساعة "+hm(cai(new Date(r.starts_at)).m)+". جاي؟ أكّد من هنا: "+link():"";
return'<button class="lk" data-a="list">رجوع للطلبات</button><div class="b"><div class="r"><b>'+E(r.name)+"</b>"+tg(r,true)+'</div><p class="m"><bdi dir="ltr">'+E(r.phone)+"</bdi>، "+(r.visits?r.visits+" طلب خلص قبل كده":"أول مرة")+"</p>"+(bk?"<p><b>"+E(sub(r))+"</b></p>":lines(r))+(r.note?"<p>"+E(r.note)+"</p>":"")+(r.address?"<p><b>العنوان:</b> "+E(r.address)+"</p>":"")+(r.has_photo?(s.ph&&s.ph.id===r.id?'<img class="ph" alt="الروشتة" src="'+E(s.ph.d)+'">':'<button class="bt g" data-a="photo|'+U(r.id)+'">افتح صورة الروشتة</button>'):"")+ext(r)+(r.handled_by?'<p class="m">آخر حركة: '+E(r.handled_by)+"</p>":"")+msgs(r,true)+
'<label style="margin-top:10px">رد للعميل<textarea data-f="w.t" placeholder="'+(r.kind==="ask"?"السعر، المتاح، أو البديل":"اختياري مع الموافقة أو الاعتذار")+'">'+E(s.w.t||"")+"</textarea></label>"+(s.err?'<p class="er" role="alert">'+E(s.err)+"</p>":"")+'<div class="ac">'+A.map(function(a){return'<button class="bt '+(a[2]||"")+'" data-a="act|'+U(r.id)+"|"+U(a[0])+'" '+(s.busy?"disabled":"")+">"+a[1]+"</button>"}).join("")+'<button class="bt g" data-a="act|'+U(r.id)+'|msg" '+(s.busy?"disabled":"")+'>ابعت الرد بس</button><a class="bt g" href="tel:'+E(r.phone)+'">اتصل</a>'+(r.ask?'<a class="bt" target="_blank" rel="noopener" href="'+wa(r.phone,t)+'">اسأله واتساب: جاي؟</a>':'<a class="bt g" target="_blank" rel="noopener" href="'+wa(r.phone)+'">واتساب</a>')+"</div></div>"}
function stars(n){return'<span style="color:#a16207;font-weight:700" aria-label="'+n+'">'+"★★★★★".slice(0,n)+'<span style="color:#cfc4b8">'+"★★★★★".slice(n)+"</span></span>"}
 
function ext(r){if(!s.x)return"";var h="",q=X2("quotes",r),a=X2("after",r),bk=r.kind==="booking",op=!bk&&(r.status==="new"||r.status==="accepted"),e=s.qe&&s.qe.id===r.id?s.qe:null;
if(e){h+='<hr><b>عرض سعر للعميل</b>'+e.lines.map(function(l,i){return'<div class="b" style="margin-top:8px;padding:11px"><label>الصنف<input data-f="ql.'+i+'.name" maxlength="90" value="'+E(l.name)+'"></label><div class="g2"><label>الكمية<input type="number" min="0" step="any" data-f="ql.'+i+'.q" value="'+E(l.q)+'"></label><label>سعر الواحدة<input type="number" min="0" step="any" data-f="ql.'+i+'.price" value="'+E(l.price)+'"></label></div><div class="r"><label class="ck" style="margin:0"><input type="checkbox" data-f="ql.'+i+'.alt" '+(l.alt?"checked":"")+'>ده بديل</label>'+(e.lines.length>1?'<button class="x" data-a="qdel|'+U(i)+'" aria-label="شيل الصنف">شيل</button>':"")+"</div></div>"}).join("")+'<button class="lk" data-a="qadd">ضيف صنف</button><label>ملاحظة مع العرض<input data-f="qe.note" maxlength="400" value="'+E(e.note)+'"></label><div class="ac"><button class="bt" data-a="qsend" '+(s.busy?"disabled":"")+'>ابعت عرض السعر</button><button class="bt g" data-a="qx">رجوع</button></div>'}
else if(q){h+='<hr><div class="r"><b>عرض السعر</b><span class="t '+(q.status==="accepted"?"ok":q.status==="declined"?"bad":"am")+'">'+({sent:"مستني رد العميل",accepted:"العميل وافق",declined:"العميل رفض"}[q.status])+"</span></div>"+q.lines.map(function(l){return'<div class="r" style="padding:4px 0"><span>'+E(l.name)+" × "+N(l.q)+"</span><b>"+EG(l.price*l.q)+"</b></div>"}).join("")+(op&&q.status!=="accepted"?'<button class="lk" data-a="qnew|'+U(r.id)+'">عدّل عرض السعر</button>':"")}
else if(op&&r.kind==="ask")h+='<button class="bt" style="margin-top:12px" data-a="qnew|'+U(r.id)+'">ابعت عرض سعر يوافق عليه</button>';
if(a&&a.stars)h+='<hr><div class="r"><b>رأي العميل</b>'+stars(a.stars)+"</div>"+(a.note?"<p>"+E(a.note)+"</p>":"");
if(a&&a.issue)h+='<hr><div class="r"><b>العميل بلّغ عن مشكلة</b><span class="t '+(a.status==="open"?"bad":"ok")+'">'+(a.status==="open"?"مستنية رد":"اتردّ عليها")+"</span></div><p>"+E(a.issue)+"</p>"+(a.photo?(s.ip&&s.ip.id===r.id?'<img class="ph" alt="صورة المشكلة" src="'+E(s.ip.d)+'">':'<button class="lk" data-a="iphoto|'+U(r.id)+'">افتح صورة المشكلة</button>'):"")+(a.status==="open"?'<label>الحل اللي هتقوله للعميل<textarea data-f="w.i" maxlength="600">'+E(s.w.i||"")+'</textarea></label><button class="bt" data-a="iclose|'+U(r.id)+'" '+(s.busy?"disabled":"")+'>ابعت الحل واقفل المشكلة</button>':'<p class="m">'+E(a.reply)+"</p>");
if(s.x.set.points_on){var p=X2("points",r)||0;h+='<hr><div class="r"><b>رصيد النقط</b><b>'+N(p)+"</b></div>"+(p>0?'<div class="g2" style="align-items:end"><label style="margin:0">عدد النقط اللي هتتصرف<input type="number" min="1" max="'+p+'" data-f="w.p" value="'+E(s.w.p||"")+'"></label><button class="bt g" style="margin:0" data-a="puse|'+U(r.id)+'" '+(s.busy?"disabled":"")+">"+(s.sure==="p"+r.id?"متأكد؟ دوس تاني":"اخصم النقط")+"</button></div>":"")}
if(s.x.set.account_show){var k=X2("links",r);h+="<hr><b>حساب العميل عندك</b>"+(k?'<div class="r"><span>'+E(k.name)+'</span><button class="lk x" data-a="lnk|'+U(r.id)+'|">'+(s.sure==="l"+r.id?"متأكد؟ دوس تاني":"فك الربط")+"</button></div>"+(k.live?"":'<p class="er">العميل غيّر رقمه، والربط واقف. اتأكد منه واربط تاني.</p>'):'<p class="m">اربطه بعد ما تتأكد إن صاحب الموبايل هو صاحب الحساب. بعدها يشوف فواتيره والمتبقي عليه.</p><input data-f="pq" value="'+E(s.pq||"")+'" placeholder="دوّر على العميل بالاسم أو الموبايل" aria-label="دوّر على العميل بالاسم أو الموبايل" style="margin:7px 0">'+(s.pl||[]).map(function(v){return'<div class="r" style="padding:5px 0"><span>'+E(v.name)+' <bdi dir="ltr" class="m">'+E(v.phone||"")+'</bdi></span><button class="add" data-a="lnk|'+U(r.id)+"|"+U(v.id)+'">'+(s.sure==="l"+r.id+"-"+v.id?"متأكد؟ دوس تاني":"اربط")+"</button></div>"}).join(""))}
return h}
function perkV(){var f=s.pk=s.pk||Object.assign({},s.x.set),C=function(k,l,m){return'<label class="ck"><input type="checkbox" data-f="pk.'+k+'" data-c="rk" '+(f[k]?"checked":"")+">"+l+'</label><p class="m" style="margin:-6px 0 14px">'+m+"</p>"},g=s.d.shop.kind==="gold";
return'<div class="b">'+C("points_on","نقط للعملاء","كل طلب يخلص بيتحسب عليه نقط لوحده، من وقت ما تفعّلها. الصرف بيتم من صفحة الطلب.")+(f.points_on?'<div class="g2"><label>كل كام جنيه بنقطة<input type="number" min="1" step="any" data-f="pk.points_egp" value="'+E(f.points_egp)+'"></label><label>النقطة بتساوي كام جنيه<input type="number" min="0" step="any" data-f="pk.point_value" value="'+E(f.point_value)+'"></label></div>':"")+C("account_show","العميل يشوف حسابه وفواتيره والضمان","بتظهر للي إنت ربطته بإيدك بس، من صفحة الطلب.")+(g?C("gold_show","اعرض سعر الجرام وسعر القطع","بنفس أسعار شاشة الدهب عندك: المصنعية والدمغة والضريبة."):"")+(s.err?'<p class="er" role="alert">'+E(s.err)+"</p>":"")+(s.pok?'<p class="m" role="status">اتحفظ</p>':"")+'<button class="bt" data-a="pksave" '+(s.busy?"disabled":"")+">احفظ</button></div>"}
function setV(){var f=s.f,I=function(l,k,a){return"<label>"+l+'<input data-f="f.'+k+'" value="'+E(f[k])+'" '+(a||"")+"></label>"},T=function(l,k){return"<label>"+l+'<select data-f="f.'+k+'">'+Array.from({length:49},function(_,i){return i*30}).filter(function(m){return k==="open_min"?m<1440:m>0}).map(function(m){return'<option value="'+m+'" '+(Number(f[k])===m?"selected":"")+">"+(m===1440?"12:00 بالليل":hm(m))+"</option>"}).join("")+"</select></label>"},C=function(l,k){return'<label class="ck"><input type="checkbox" data-f="f.'+k+'" '+(f[k]?"checked":"")+">"+l+"</label>"},bk=f.kind==="booking",sell=f.kind==="orders"||f.kind==="pharmacy";
return'<div class="b">'+'<label>نوع الصفحة<select data-f="f.kind" data-c="rk">'+Object.keys(KN).map(function(k){return'<option value="'+k+'" '+(f.kind===k?"selected":"")+">"+KN[k]+"</option>"}).join("")+"</select></label>"+I("الاسم اللي يظهر للعميل","title")+I("المنطقة","area")+I("رابط المحل، حروف إنجليزي وأرقام",'slug','dir="ltr" autocapitalize="off" placeholder="captain-maadi"')+'<div class="g2">'+I("تليفون","phone",'dir="ltr" inputmode="tel"')+I("واتساب","whatsapp",'dir="ltr" inputmode="tel"')+"</div>"+(bk?'<div class="g2">'+T("بيفتح","open_min")+T("بيقفل","close_min")+I("ميعاد كل كام دقيقة","slot_min",'type="number" min="10" max="240"')+I("اسأله جاي؟ قبلها بكام دقيقة","confirm_min",'type="number" min="5" max="120"')+'</div><b>أيام الإجازة</b><div class="w" style="margin:6px 0 13px">'+DN.map(function(d,i){return'<button class="ch '+(f.closed_days.indexOf(i)>=0?"on":"")+'" data-a="off|'+U(i)+'">'+d+"</button>"}).join("")+"</div><b>الخدمات: الاسم، السعر، الدقايق</b>"+f.services.map(function(v,i){return'<div class="sr"><input aria-label="اسم الخدمة" data-f="sv.'+i+'.name" value="'+E(v.name)+'"><input aria-label="السعر" type="number" min="0" data-f="sv.'+i+'.price" value="'+E(v.price)+'"><input aria-label="الدقايق" type="number" min="5" data-f="sv.'+i+'.minutes" value="'+E(v.minutes)+'"><button class="x" data-a="del|services|'+i+'" aria-label="شيل الخدمة">شيل</button></div>'}).join("")+'<button class="lk" data-a="addv">ضيف خدمة</button><br><b>مين بيستقبل الزباين</b>'+f.staff.map(function(v,i){return'<div class="sr" style="grid-template-columns:1fr 44px"><input aria-label="الاسم" data-f="st.'+i+'.name" value="'+E(v.name)+'"><button class="x" data-a="del|staff|'+i+'" aria-label="شيل">شيل</button></div>'}).join("")+'<button class="lk" data-a="adds">ضيف اسم</button>'+C("وافق لوحدك على الزبون اللي جه قبل كده. الجديد يستنى موافقتك","auto_accept"):"")+(sell?C("عندنا توصيل","delivery")+'<div class="g2">'+I("سعر التوصيل","delivery_fee",'type="number" min="0"')+I("أقل طلب للتوصيل","min_order",'type="number" min="0"')+'</div><label>الأصناف اللي العميل يشوفها<select data-f="f.show_items"><option value="marked" '+(f.show_items==="marked"?"selected":"")+">اللي علّمت عليها «يظهر للعملاء» بس، "+N(s.d.marked)+' دلوقتي</option><option value="priced" '+(f.show_items==="priced"?"selected":"")+">كل صنف له سعر بيع</option></select></label>"+(f.kind==="pharmacy"?'<p class="m">الأدوية المجدولة ما بتظهرش للعملاء خالص.</p>':""):"")+C("افتح الصفحة للعملاء","enabled")+C("اعرض المحل في «دوّر على محل»","listed")+(s.err?'<p class="er" role="alert">'+E(s.err)+"</p>":"")+'<button class="bt" data-a="save" '+(s.busy?"disabled":"")+">"+(s.busy?"بيتحفظ…":"احفظ")+"</button></div>"}
function R(){var d=s.d;if(!d)return X.set(s.err?'<div class="b"><b>طلبات العملاء</b><p class="er">'+E(s.err)+'</p><button class="bt g" data-a="re">جرّب تاني</button></div>':'<p class="m">ثواني…</p>');if(d.shop&&!d.shop.enabled&&!d.boss)return X.set('<div class="b"><b>صفحة العملاء مقفولة دلوقتي</b><p class="m">المدير يفتحها من الإعدادات.</p></div>');if(!d.shop&&s.v!=="set")return X.set('<div class="b"><b>صفحة العملاء لسه ما اتفتحتش</b><p class="m">المدير يفتحها من هنا.</p></div>');if(s.v==="set")return X.set((d.shop?"<h1>صفحة العملاء</h1>"+tabs():"<h1>افتح صفحة العملاء</h1>")+setV());if(s.v==="perk"&&!s.x)s.v="list";if(s.v==="prod"||s.v==="post"||s.v==="look"||s.v==="reach"||s.v==="perk"){X.set("<h1>صفحة العملاء</h1>"+tabs()+(s.v==="perk"?perkV():s.v==="prod"?prodV():s.v==="post"?postV():s.v==="look"?lookV():reachV()));if(s.v==="reach")setTimeout(qrPaint,0);return imgs(el,function(n){return rpc("cu_shop_images",{p_ids:n})})}
var L=d.requests.filter(FL[s.fl][1]).filter(function(r){return!s.q||(r.name+" "+r.phone+" "+r.id).indexOf(s.q)>=0}),r=d.requests.filter(function(z){return z.id===s.id})[0];
X.set('<div class="r"><h1>طلبات العملاء</h1></div>'+tabs()+'<p class="m">'+(d.shop.enabled?'الصفحة مفتوحة: <bdi dir="ltr">'+E(link())+'</bdi> <button class="lk" data-a="copy">'+(s.cp?"اتنسخ":"انسخ الرابط")+"</button>":"الصفحة مقفولة. افتحها من الإعدادات.")+'</p><div class="fl">'+Object.keys(FL).map(function(k){var n=d.requests.filter(FL[k][1]).length;if(k==="issue"&&!n)return"";return'<button class="ch '+(s.fl===k?"on":"")+'" data-a="fl|'+U(k)+'">'+FL[k][0]+" "+n+"</button>"}).join("")+'</div><input data-f="q" value="'+E(s.q)+'" placeholder="دوّر بالاسم أو الموبايل" aria-label="دوّر بالاسم أو الموبايل" style="margin-bottom:11px"><div class="ib '+(r?"o":"")+'"><div class="li">'+(L.length?L.map(function(x){return'<button class="b r '+(x.id===s.id?"on":"")+'" data-a="see|'+U(x.id)+'"><div><b>'+E(x.name)+'</b><div class="m">'+E(sub(x))+"</div>"+(x.ask?'<div class="er" style="margin:0">فاضل دقايق ولسه ما أكدش</div>':"")+"</div>"+tg(x,true)+"</button>"}).join(""):'<div class="b"><b>مفيش طلبات هنا</b><p class="m">أول ما عميل يبعت هيظهر لوحده.</p></div>')+"</div><div>"+(r?det(r):"")+"</div></div>")}
function tabs(){return s.d.boss?'<div class="fl">'+[["list","الطلبات"],["prod","المنتجات"],["post","العروض والإعلانات"],["look","شكل الصفحة"],["reach","الرابط والـQR"],["set","الإعدادات"]].concat(s.x?[["perk","النقط والحساب"]]:[]).map(function(t){return'<button class="ch '+(s.v===t[0]?"on":"")+'" data-a="tab|'+U(t[0])+'">'+t[1]+"</button>"}).join("")+"</div>":""}
function er(){return s.err?'<p class="er" role="alert">'+E(s.err)+"</p>":""}
function up(k,id,l){return'<div class="r" style="justify-content:flex-start;margin-bottom:11px">'+im(id,"th",l)+'<div class="file" style="flex:1;min-height:54px"><input type="file" accept="image/*" data-c="up" data-k="'+E(k)+'" aria-label="'+E(l)+'">'+(s.busy?"بتترفع…":id?"غيّر "+l:"ارفع "+l)+"</div>"+(id?'<button class="x" data-a="noimg|'+U(k)+'">شيل</button>':"")+"</div>"}
function F(o,l,k,a){return"<label>"+l+'<input data-f="'+o+"."+k+'" value="'+E(s[o][k]==null?"":s[o][k])+'" '+(a||"")+"></label>"}
function prodV(){var p=s.p,h="";if(p)return'<button class="lk" data-a="tab|prod">رجوع للمنتجات</button><div class="b">'+up("p.image_id",p.image_id,"صورة المنتج")+F("p","اسم المنتج","name")+'<div class="g2">'+F("p","السعر، سيبه فاضي لو من المحل","price",'type="number" min="0" step="0.5"')+F("p","البيع بإيه","unit",'placeholder="قطعة"')+"</div>"+F("p","القسم","category")+'<label>وصف قصير<textarea data-f="p.descr">'+E(p.descr)+'</textarea></label><label class="ck"><input type="checkbox" data-f="p.available" '+(p.available?"checked":"")+">متاح دلوقتي</label>"+er()+'<button class="bt" data-a="psave" '+(s.busy?"disabled":"")+">احفظ المنتج</button>"+(p.id?'<button class="lk x" data-a="pdel">'+(s.sure==="p"?"متأكد؟ دوس تاني عشان يتشال":"شيل المنتج")+"</button>":"")+"</div>";
var kd=s.d.shop.kind,sell=kd==="orders"||kd==="pharmacy"||kd==="gold";h='<div class="r" style="margin-bottom:10px"><h2 style="margin:0">منتجات الصفحة، '+s.d.products.length+'</h2><button class="add" data-a="pnew">ضيف منتج</button></div><p class="m" style="margin-bottom:9px">دي بتظهر للعملاء بس، ومش بتدخل المخزن.</p>'+(s.d.products.length?s.d.products.map(function(v){return'<button class="b r" data-a="pedit|'+U(v.id)+'"><div class="r" style="justify-content:flex-start">'+im(v.image_id,"th",v.name)+"<div><b>"+E(v.name)+'</b><div class="m">'+(v.price!=null?EG(v.price):"السعر من المحل")+(v.category?"، "+E(v.category):"")+"</div></div></div>"+'<span class="t '+(v.available?"ok":"")+'">'+(v.available?"متاح":"مش متاح")+"</span></button>"}).join(""):'<div class="b"><b>لسه ما ضفتش منتجات</b><p class="m">صوّر المنتج بموبايلك واكتب اسمه وسعره.</p></div>');
if(sell)h+='<h2>أصناف من المخزن</h2><p class="m" style="margin-bottom:9px">'+(s.d.shop.show_items==="priced"&&kd!=="gold"?"كل صنف له سعر بيع ظاهر للعملاء. تقدر تغيّرها من الإعدادات.":"افتح الأصناف اللي العميل يشوفها.")+'</p><input data-f="sq" value="'+E(s.sq||"")+'" placeholder="دوّر في المخزن بالاسم أو الكود" aria-label="دوّر في المخزن" style="margin-bottom:9px">'+(!s.st?'<p class="m">ثواني…</p>':s.st.map(function(v){return'<div class="b r"><div><b>'+E(v.name)+'</b><div class="m">'+(v.price>0?EG(v.price)+" لل"+E(v.unit):"من غير سعر")+'</div></div><button class="ch '+(v.on?"on":"")+'" aria-pressed="'+!!v.on+'" data-a="show|'+U(v.id)+'">'+(v.on?"ظاهر":"مخفي")+"</button></div>"}).join("")||'<p class="m">مفيش صنف بالاسم ده.</p>');return h+er()}
function postV(){var p=s.o;if(p){var of=p.kind==="offer";return'<button class="lk" data-a="tab|post">رجوع للعروض</button><div class="b"><div class="w" style="margin-bottom:12px"><button class="ch '+(of?"on":"")+'" data-a="okind|offer">عرض بسعر أقل</button><button class="ch '+(of?"":"on")+'" data-a="okind|ad">إعلان</button></div>'+up("o.image_id",p.image_id,"صورة")+F("o","العنوان","title",'placeholder="'+(of?"مثال: عرض الأسبوع على اللبن":"مثال: توصيل مجاني يوم الجمعة")+'"')+'<label>الكلام اللي تحته<textarea data-f="o.body">'+E(p.body)+"</textarea></label>"+(of?'<b>العرض على إيه؟</b>'+(p.ref?'<div class="b r on" style="margin-top:6px"><div><b>'+E(p.on_name)+'</b><div class="m">'+(p.was?"سعره "+EG(p.was):"")+'</div></div><button class="lk" data-a="oref|">غيّره</button></div>':'<input data-f="oq" value="'+E(s.oq||"")+'" placeholder="دوّر على صنف أو منتج" aria-label="دوّر على صنف أو منتج" style="margin:6px 0 9px">'+cand().map(function(v){return'<button class="b r" data-a="oref|'+U(v.ref)+'"><b>'+E(v.name)+'</b><span class="m">'+(v.price>0?EG(v.price):"")+"</span></button>"}).join(""))+F("o","سعر العرض","price",'type="number" min="0" step="0.5"'):"")+'<div class="g2">'+F("o","يبدأ يوم","starts_on",'type="date"')+F("o","يخلص يوم","ends_on",'type="date"')+'</div><p class="m">من غير تاريخ بيفضل ظاهر لحد ما تشيله.</p>'+(s.d.shop.kind==="pharmacy"?'<p class="m">إعلانات الأدوية ليها قواعد. خلي الصيدلي المسؤول يراجع قبل ما تنزّل.</p>':"")+er()+'<button class="bt" data-a="osave" '+(s.busy?"disabled":"")+">نزّل للعملاء</button>"+(p.id?'<button class="lk x" data-a="odel">'+(s.sure==="o"?"متأكد؟ دوس تاني عشان يتشال":"شيله من الصفحة")+"</button>":"")+"</div>"}
return'<div class="r" style="margin-bottom:10px"><h2 style="margin:0">العروض والإعلانات، '+s.d.posts.length+'</h2><div class="w">'+(s.d.shop.kind==="booking"||s.d.shop.kind==="company"&&!s.d.products.length?"":'<button class="add" data-a="onew|offer">عرض جديد</button>')+'<button class="add" data-a="onew|ad">إعلان جديد</button></div></div>'+(s.d.posts.length?s.d.posts.map(function(v){return'<button class="b r" data-a="oedit|'+U(v.id)+'"><div class="r" style="justify-content:flex-start">'+im(v.image_id,"th",v.title)+"<div><b>"+E(v.title)+'</b><div class="m">'+(v.kind==="offer"?E(v.on_name||"")+" بـ"+EG(v.price):"إعلان")+(v.ends_on?"، لحد "+dl(v.ends_on):"")+"</div></div></div>"+'<span class="t '+(v.live?"ok":"")+'">'+(v.live?"ظاهر":"مش ظاهر دلوقتي")+"</span></button>"}).join(""):'<div class="b"><b>مفيش عروض دلوقتي</b><p class="m">سعر العرض بيتحسب لوحده في طلب العميل، وبيقف لما تاريخه يخلص.</p></div>')+er()}
function cand(){var q=(s.oq||"").trim(),a=s.d.products.filter(function(v){return!q||v.name.indexOf(q)>=0}).map(function(v){return{ref:"p"+v.id,name:v.name,price:v.price}});return a.concat((s.st||[]).filter(function(v){return v.on||s.d.shop.show_items==="priced"}).map(function(v){return{ref:"i"+v.id,name:v.name,price:v.price}})).slice(0,12)}
var COL=[["#c2410c","برتقالي"],["#0f3560","كحلي"],["#0f766e","زمردي"],["#15803d","أخضر"],["#a16207","دهبي"],["#9d174d","نبيتي"],["#6d28d9","بنفسجي"],["#1f2937","رمادي غامق"]];
function lookV(){var f=s.f,n=(f.icon_name||f.title||o.title||"المحل").trim(),T=function(k,v,l){return'<button class="ch '+(!!f[k]===v?"on":"")+'" data-a="look|'+U(k)+"|"+(v?1:"")+'">'+l+"</button>"},it=s.d.products.slice(0,2);if(!it.length)it=[{name:"منتج مثال",price:120},{name:"منتج تاني",price:85}];
return'<div class="ib lk2"><div class="b">'+up("f.logo_id",f.logo_id,"لوجو المحل")+up("f.cover_id",f.cover_id,"صورة الغلاف")+'<b>لون المحل</b><div class="w" style="margin:7px 0 13px">'+COL.map(function(c){return'<button class="sw '+(f.color===c[0]?"on":"")+'" style="background:'+E(c[0])+'" aria-label="'+E(c[1])+'" aria-pressed="'+(f.color===c[0])+'" data-a="color|'+U(c[0])+'"></button>'}).join("")+'<input type="color" class="sw" aria-label="لون تاني" data-c="col" value="'+E(f.color)+'"></div><b>الخلفية</b><div class="w" style="margin:7px 0 13px">'+T("dark",false,"فاتحة")+T("dark",true,"غامقة")+'</div><b>المنتجات</b><div class="w" style="margin:7px 0 13px">'+T("grid",true,"صور كبيرة")+T("grid",false,"قايمة")+'</div><b>العروض والإعلانات</b><div class="w" style="margin:7px 0 13px">'+T("posts_first",true,"فوق")+T("posts_first",false,"تحت المنتجات")+'</div><hr><h2 style="margin-top:0">الأيقونة على موبايل العميل</h2>'+F("f","الاسم تحت الأيقونة","icon_name",'maxlength="24" placeholder="'+E((f.title||o.title||"").slice(0,24))+'"')+'<p class="m">يفضّل كلمة أو كلمتين، عشان الموبايل بيقص الاسم الطويل.</p><b>خلفية الأيقونة</b><div class="w" style="margin:7px 0">'+[["white","بيضا"],["color","لون المحل"],["full","اللوجو يملى الأيقونة"]].map(function(b){return'<button class="ch '+((s.bg||"white")===b[0]?"on":"")+'" data-a="bg|'+U(b[0])+'">'+b[1]+"</button>"}).join("")+"</div>"+er()+'<button class="bt" data-a="lsave" '+(s.busy?"disabled":"")+">"+(s.busy?"بيتحفظ…":"احفظ الشكل")+'</button></div><div class="pvw"><p class="m" style="margin-bottom:7px">ده اللي العميل هيشوفه</p><div class="hs"><div class="ic">'+(s.ic?'<img src="'+E(s.ic)+'" alt="">':"")+"<span>"+E(n)+'</span></div></div><div class="cu pv" style="'+theme(f)+'">'+(f.cover_id?im(f.cover_id,"cv",""):"")+'<div class="top">'+(f.logo_id?im(f.logo_id,"lg",""):"")+"<div><b>"+E(f.title||o.title||"المحل")+"</b><span>"+E(f.area)+'</span></div></div><div style="padding:13px"><div class="'+(f.grid?"gr":"")+'">'+it.map(function(v){return f.grid?'<div class="b gi">'+(v.image_id?im(v.image_id,"gp",""):'<div class="gp np">'+E(v.name.charAt(0))+"</div>")+"<div><b>"+E(v.name)+"</b><div>"+(v.price!=null?'<b class="pr">'+EG(v.price)+"</b>":"")+'</div></div><span class="add">ضيف</span></div>':'<div class="b r"><div><b>'+E(v.name)+"</b><div>"+(v.price!=null?'<b class="pr">'+EG(v.price)+"</b>":"")+'</div></div><span class="add">ضيف</span></div>'}).join("")+'</div><span class="bt">كمّل الطلب</span></div></div></div></div>'}
 
function icon(){return new Promise(function(done){var f=s.f,c=document.createElement("canvas"),x=c.getContext("2d"),m=s.bg||"white",z=512;c.width=c.height=z;var bg=m==="color"||!f.logo_id?(/^#[0-9a-f]{6}$/i.test(f.color||"")?f.color:"#c2410c"):"#ffffff";x.fillStyle=bg;x.fillRect(0,0,z,z);function end(){var d=c.toDataURL("image/png");if(d.length>410000){var k=document.createElement("canvas");k.width=k.height=256;k.getContext("2d").drawImage(c,0,0,256,256);d=k.toDataURL("image/png")}s.ic=d;done(d)}
if(!f.logo_id){x.fillStyle=con(bg,"#ffffff")>=3?"#fff":"#15202b";x.font="700 270px 'IBM Plex Sans Arabic',Tahoma,sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText((f.icon_name||f.title||o.title||"م").trim().charAt(0),z/2,z/2+14);return end()}
var go=function(d){if(!d)return end();var i=new Image();i.onload=function(){var k=m==="full"?Math.max(z/i.width,z/i.height):Math.min(z*.74/i.width,z*.74/i.height),w=i.width*k,h=i.height*k;x.drawImage(i,(z-w)/2,(z-h)/2,w,h);end()};i.onerror=end;i.src=d};if(imgs.c[f.logo_id])go(imgs.c[f.logo_id]);else rpc("cu_shop_images",{p_ids:[Number(f.logo_id)]}).then(function(r){imgs.c[f.logo_id]=r[f.logo_id];go(r[f.logo_id])}).catch(end)})}
function reicon(){icon().then(function(){if(s.v==="look")R()})}
async function stock(){var k=s.sk=(s.sk||0)+1,q=s.v==="post"?s.oq:s.sq;try{var r=await rpc("cu_stock_find",{p_q:q||""});if(k===s.sk){s.st=r;R()}}catch(e){s.st=[];s.err=e.message;R()}}
async function save(f,p,v){try{s.d=await run(f,{p:p});s.p=null;s.o=null;s.sure="";s.v=v;R()}catch(e){}}
async function run(f,a){s.busy=1;s.err="";R();try{return await rpc(f,a)}catch(e){s.err=e.message;throw e}finally{s.busy=0;R()}}
bind(el,{_in:function(k,v){var p=k.split(".");s.sure="";if(k==="q"){s.q=v;R()}else if(k==="sq"||k==="oq"){s[k]=v;clearTimeout(s.t);s.t=setTimeout(stock,300)}else if(p[0]==="sv")s.f.services[p[1]][p[2]]=v;else if(p[0]==="st")s.f.staff[p[1]][p[2]]=v;else if(p[0]==="ql")s.qe.lines[p[1]][p[2]]=v;else if(k==="pq"){s.pq=v;clearTimeout(s.t);s.t=setTimeout(async function(){try{s.pl=await rpc("cu2_parties",{p_q:v})}catch(e){s.err=e.message}R()},300)}else s[p[0]][p[1]]=v},rk:function(){R()},re:function(){load()},list:function(){s.id=null;s.v="list";s.err="";R()},fl:function(k){s.fl=k;s.id=null;R()},see:function(i){s.id=Number(i);s.w={};s.err="";s.ph=null;s.qe=null;s.ip=null;s.pq="";s.pl=null;s.sure="";R()},tab:function(v){s.err="";s.pk=null;s.pok=0;s.p=null;s.o=null;s.id=null;s.sure="";if(v==="set"||v==="look"||v==="reach")edit();s.v=v;if(v==="prod"||v==="post"){s.st=null;s.sq="";s.oq="";stock()}if(v==="look"){s.ic="";reicon()}R()},
pnew:function(){s.p={name:"",price:"",unit:"قطعة",category:"",descr:"",available:true,image_id:null};s.err="";R()},pedit:function(i){s.p=Object.assign({},s.d.products.filter(function(v){return v.id===Number(i)})[0]);s.err="";R()},psave:function(){save("cu_product_save",s.p,"prod")},pdel:function(){if(s.sure!=="p"){s.sure="p";return R()}save("cu_product_save",{id:s.p.id,remove:true},"prod")},
show:async function(i){var v=s.st.filter(function(z){return z.id===Number(i)})[0];try{if(await rpc("cu_stock_show",{p_id:v.id,p_on:!v.on}))v.on=!v.on;R()}catch(e){s.err=e.message;R()}},
onew:function(k){s.o={kind:k,title:"",body:"",image_id:null,ref:"",price:"",starts_on:"",ends_on:""};s.oq="";s.err="";stock();R()},okind:function(k){s.o.kind=k;R()},oedit:function(i){var v=s.d.posts.filter(function(z){return z.id===Number(i)})[0];s.o=Object.assign({},v,{ref:v.item_id?"i"+v.item_id:v.product_id?"p"+v.product_id:""});s.err="";R()},oref:function(r){var v=cand().filter(function(z){return z.ref===r})[0];s.o.ref=r||"";s.o.on_name=v?v.name:"";s.o.was=v?v.price:0;R()},osave:function(){save("cu_post_save",s.o,"post")},odel:function(){if(s.sure!=="o"){s.sure="o";return R()}save("cu_post_save",{id:s.o.id,remove:true},"post")},
up:function(t){var f=t.files[0],k=t.dataset.k.split(".");if(!f)return;s.err="";pic(f,k[1]==="logo_id"?512:900,400000,k[1]==="logo_id",async function(d){try{var id=await run("cu_image_add",{p_data:d});imgs.c[id]=d;s[k[0]][k[1]]=id;if(k[1]==="logo_id")reicon();R()}catch(e){}},function(m){s.err=m;R()})},noimg:function(k){k=k.split(".");s[k[0]][k[1]]=null;if(k[1]==="logo_id")reicon();R()},
color:function(c){s.f.color=c;reicon();R()},col:function(t){s.f.color=t.value;reicon();R()},look:function(k,v){s.f[k]=!!v;R()},bg:function(b){s.bg=b;reicon();R()},lsave:async function(){try{var d=await icon();s.f.icon_id=await run("cu_image_add",{p_data:d});s.d=await run("cu_shop_save",{p:s.f});edit();s.v="look";s.ok=1;R();if(o.onSaved)o.onSaved()}catch(e){}},
qrdl:qrDl,share:shareW,copy:function(){var t=this;try{navigator.clipboard.writeText(link())}catch(e){}s.cp=1;R();setTimeout(function(){s.cp=0;R()},1500)},off:function(i){i=Number(i);var a=s.f.closed_days,k=a.indexOf(i);if(k<0)a.push(i);else a.splice(k,1);R()},addv:function(){s.f.services.push({name:"",price:0,minutes:30});R()},adds:function(){s.f.staff.push({name:""});R()},del:function(k,i){s.f[k].splice(Number(i),1);R()},
save:async function(){var f=s.f;if(!f.slug){s.err="اكتب رابط المحل";return R()}if(f.kind==="booking"&&f.enabled&&(!f.services.length||!f.staff.length)){s.err="ضيف خدمة واسم واحد على الأقل";return R()}if(f.services.concat(f.staff).some(function(v){return!String(v.name).trim()})){s.err="فيه اسم فاضي في الخدمات أو الأسماء";return R()}try{var was=s.d.shop;s.d=await run("cu_shop_save",{p:f});if(!f.icon_id){edit();s.f.icon_id=await run("cu_image_add",{p_data:await icon()});s.d=await run("cu_shop_save",{p:s.f})}if(!was){edit();s.v="look";s.ic="";reicon()}else s.v="list";R()}catch(e){}},
qnew:function(i){var r=s.d.requests.filter(function(z){return z.id===Number(i)})[0],q=X2("quotes",r),l=(q?q.lines:r.lines).map(function(v){return{name:v.name,q:v.q,price:v.price==null?"":v.price,unit:v.unit||"",alt:!!v.alt}});s.qe={id:r.id,note:q?q.note:"",lines:l.length?l:[{name:"",q:1,price:"",unit:"",alt:false}]};s.err="";R()},qadd:function(){s.qe.lines.push({name:"",q:1,price:"",unit:"",alt:false});R()},qdel:function(i){s.qe.lines.splice(Number(i),1);R()},qx:function(){s.qe=null;s.err="";R()},
qsend:async function(){try{s.x=await run("cu2_quote_send",{p_id:s.qe.id,p_lines:s.qe.lines,p_note:s.qe.note});s.qe=null;R();load(1)}catch(e){}},iphoto:async function(i){try{s.ip={id:Number(i),d:await run("cu2_issue_photo",{p_id:Number(i)})};R()}catch(e){}},iclose:async function(i){try{s.x=await run("cu2_issue",{p_id:Number(i),p_reply:s.w.i||""});s.w.i="";R()}catch(e){}},
puse:async function(i){var n=Math.floor(Number(s.w.p));if(!(n>0)){s.err="اكتب عدد النقط";return R()}if(s.sure!=="p"+i){s.sure="p"+i;s.pidem=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():"p"+Date.now()+"-"+Math.random().toString(36).slice(2);return R()}s.sure="";try{s.x=await run("cu2_points_use",{p_id:Number(i),p_points:n,p_idem:s.pidem});s.w.p="";s.pidem="";R()}catch(e){}},
lnk:async function(i,p){var k="l"+i+(p?"-"+p:"");if(s.sure!==k){s.sure=k;return R()}s.sure="";try{s.x=await run("cu2_link",{p_id:Number(i),p_party:p?Number(p):null});s.pq="";s.pl=null;R()}catch(e){}},pksave:async function(){try{s.x=await run("cu2_settings",{p:s.pk});s.pk=null;s.pok=1;R()}catch(e){}},
photo:async function(i){try{s.ph={id:Number(i),d:await run("cu_shop_photo",{p_id:Number(i)})};R()}catch(e){}},act:async function(i,a){try{await run("cu_shop_act",{p_id:Number(i),p_act:a,p_text:s.w.t||""});s.w={};await load();R()}catch(e){load(1)}}});
R();load();var tm=setInterval(function(){if(!document.hidden&&el.isConnected)load(1)},o.every||15000);return{stop:function(){dead=1;clearInterval(tm);el.innerHTML=""},refresh:load}}
function http(url,key,h){return async function(f,a){var r;try{r=await fetch(url.replace(/\/$/,"")+"/rest/v1/rpc/"+f,{method:"POST",headers:Object.assign({"Content-Type":"application/json",apikey:key,Authorization:"Bearer "+key},h?h():{}),body:JSON.stringify(a||{})})}catch(e){throw new Error("مفيش إنترنت. جرّب تاني لما النت يرجع")}var j=await r.json().catch(function(){return null});if(!r.ok)throw new Error(j&&j.code==="P0001"?j.message:j&&(j.code==="PGRST202"||r.status===404)?"الخدمة لسه ما اتفعّلتش على السيرفر":"حصلت مشكلة عندنا. جرّب تاني بعد شوية");return j}}
try{var EA={"مشاكل":"Problems","النقط والحساب":"Points and accounts","عرض سعر للعميل":"Quote for the customer","الصنف":"Item","الكمية":"Quantity","سعر الواحدة":"Unit price","ده بديل":"This is an alternative","شيل الصنف":"Remove item","ضيف صنف":"Add item","ملاحظة مع العرض":"Note with the quote","ابعت عرض السعر":"Send quote","عرض السعر":"Quote","مستني رد العميل":"Waiting for customer","العميل وافق":"Customer accepted","العميل رفض":"Customer declined","عدّل عرض السعر":"Edit quote","ابعت عرض سعر يوافق عليه":"Send a quote to approve","رأي العميل":"Customer rating","العميل بلّغ عن مشكلة":"Customer reported a problem","مستنية رد":"Needs a reply","اتردّ عليها":"Answered","صورة المشكلة":"Problem photo","افتح صورة المشكلة":"Open problem photo","الحل اللي هتقوله للعميل":"Your solution for the customer","ابعت الحل واقفل المشكلة":"Send solution and close","رصيد النقط":"Points balance","عدد النقط اللي هتتصرف":"Points to use","اخصم النقط":"Deduct points","متأكد؟ دوس تاني":"Sure? Tap again","اكتب عدد النقط":"Enter the number of points","حساب العميل عندك":"Customer's account with you","فك الربط":"Unlink","اربط":"Link","العميل غيّر رقمه، والربط واقف. اتأكد منه واربط تاني.":"The customer changed their number, so the link is paused. Check with them and link again.","اربطه بعد ما تتأكد إن صاحب الموبايل هو صاحب الحساب. بعدها يشوف فواتيره والمتبقي عليه.":"Link only after checking the phone belongs to the account owner. They will then see their invoices and balance.","دوّر على العميل بالاسم أو الموبايل":"Find the customer by name or mobile","نقط للعملاء":"Customer points","كل طلب يخلص بيتحسب عليه نقط لوحده، من وقت ما تفعّلها. الصرف بيتم من صفحة الطلب.":"Every finished order earns points automatically from the moment you turn this on. Use points from the order page.","كل كام جنيه بنقطة":"EGP per point","النقطة بتساوي كام جنيه":"EGP value of a point","العميل يشوف حسابه وفواتيره والضمان":"Customers see their account, invoices and warranty","بتظهر للي إنت ربطته بإيدك بس، من صفحة الطلب.":"Shown only to customers you linked yourself from the order page.","اعرض سعر الجرام وسعر القطع":"Show gram price and piece prices","بنفس أسعار شاشة الدهب عندك: المصنعية والدمغة والضريبة.":"Uses your gold screen prices: making, stamp and VAT.","اتحفظ":"Saved"};Object.keys(EA).forEach(function(k){if(!EN[k])EN[k]=EA[k]})}catch(e){}
window.InvCust={customer:customer,inbox:inbox,http:http,E:E};
})();

 
(function(){var st={cid:0,ok:false,n:0},el=null,box=null;
function rpc(f,a){return InvCust.http(SB_URL,SB_KEY,function(){return baseHeaders()})(f,a)}
function owner(){try{return !!(adminMode&&ownerPw)}catch(e){return false}}
function id(){try{return S&&S.company&&!LOCAL_DEMO&&navigator.onLine&&(mySessionToken||owner())?Number(S.company.id):0}catch(e){return 0}}
function who(){try{var c=S&&S.company&&!LOCAL_DEMO?Number(S.company.id):0;if(!c)return"";if(owner())return c+"|owner|"+(typeof adminMemberId!=="undefined"&&adminMemberId||"")+"|"+(typeof adminRole!=="undefined"&&adminRole||"");
if(!mySessionToken)return"";var mid=(typeof me!=="undefined"&&me&&me.id)||(typeof mySessionMemberId!=="undefined"&&mySessionMemberId)||"",role=(typeof me!=="undefined"&&me&&(me.role||(me.roles||[]).join(",")))||"";return c+"|member|"+mid+"|"+role}catch(e){return""}}
function clearBox(){if(box){try{box.stop()}catch(e){}box=null}if(el){el.innerHTML="";if(el.parentNode)el.parentNode.removeChild(el);el=null}st={k:"",cid:0,ok:false,n:0,next:0}}
function probe(){var k=who(),c=id(),n=Date.now();if(st.k&&st.k!==k)clearBox();if(!k||!c||(st.k===k&&(st.ok||n<st.next)))return;st={k:k,cid:c,ok:false,n:0,next:n+180000};
rpc("cu_inbox",{}).then(function(d){if(st.k!==k||who()!==k)return;var was=st.ok;st.ok=owner()||!!(d.shop&&(d.shop.enabled||d.boss))||!!(d.boss&&modulePortalEnabled());if(st.ok&&!was)render()}).catch(function(){})}
function html(){if(st.k&&st.k!==who())clearBox();setTimeout(function(){var h=document.getElementById("custapp-root");if(!h||!who())return;if(!el){el=document.createElement("div");h.appendChild(el);var bt=S.company.business_type;box=InvCust.inbox(el,rpc,{base:"https://inventory-customers.pages.dev/c/",title:S.company.name,kind:bt==="pharmacy"?"pharmacy":bt==="gold"?"gold":bt==="company"||bt==="warehouse"||bt==="workshop"?"company":"orders",onNew:function(n){try{if(typeof showToastS==="function")showToastS(n>1?n+" طلبات جديدة من العملاء":"طلب جديد من عميل")}catch(e){}}})}else if(el.parentNode!==h)h.appendChild(el)},0);return '<div id="custapp-root" style="max-width:1200px"></div>'}
window.CustApp={on:function(){var k=who();if(st.k&&st.k!==k)clearBox();return!!(st.ok&&st.k===k&&st.cid===id())},html:html};setInterval(probe,2500)})();
 
async function applyCountToBooksS(whId){
if (!S || !S.company) return "";
try {
var done = await sbSelect("stock_moves", { select: "id", company_id: "eq." + S.company.id, ref_type: "eq.count", ref_id: "eq." + whId, limit: "1" });
if (done && done.length) return "";
} catch(e0){}
var items = await sbSelectAll("items", { select: "*", company_id: "eq." + S.company.id, warehouse_id: "eq." + whId });
var moves = [], n = 0;
for (var i = 0; i < items.length; i++){
var it = items[i];
if (it.counted_qty == null) continue;
var d = shopRound2S(Number(it.counted_qty) - Number(it.book_qty));
if (!d) continue;
moves.push({ company_id: S.company.id, warehouse_id: whId, item_id: it.id, kind: "count", qty: d, unit_cost: itemCostS(it).cost,
ref_type: "count", ref_id: whId, reason: "تسوية جرد — اعتماد المخزن", created_by: (me && me.name) || "", created_at: Date.now() });
await sbUpdate("items", { id: "eq." + it.id, company_id: "eq." + S.company.id }, { book_qty: Number(it.counted_qty) });
it.book_qty = Number(it.counted_qty);
n++;
}
for (var k = 0; k < moves.length; k += 200) await sbInsert("stock_moves", moves.slice(k, k + 200));
if (n){ try { logAudit("تسوية الجرد", "المخزن #" + whId + " — اترحّل " + n + " صنف من المعدود للدفتري (سجلات العدّ والمعدود زي ما هي)"); } catch(e1){} }
try { if (acctOnS()) await acctReconcile(true); } catch(e2){}
return n ? "واتسوّى الدفتري على المعدود في " + n + " صنف" : "";
}
