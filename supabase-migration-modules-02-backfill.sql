-- REVIEW ONLY — do not run without Mahmoud separate production SQL approval.
-- Idempotent backfill. Approved 2026-12-19:
-- Sigma (1): core+warehouse+crm_portals only.
-- GV (15): core+warehouse+sales+finance+crm_portals+gold, POS off.
-- Other current companies: core+warehouse only unless legacy flags prove a module;
-- no silent Sales/Finance/Integrations expansion.
begin;

-- Fail closed if a company outside approved Sigma/GV has legacy modules that
-- would need dependency decisions. Current reviewed companies do not.
do $$
begin
  if exists (
    select 1 from public.companies
    where id not in (1,15)
      and (module_accounts=1 or module_portal=1 or module_pharmacy=1 or module_parts=1 or module_pos=1)
  ) then
    raise exception 'توجد شركة خارج Sigma وGV لديها موديولات قديمة تحتاج قرار مالك قبل الترحيل';
  end if;
end $$;

create temporary table module_migration_new_companies on commit drop as
select c.id
from public.companies c
where not exists (
  select 1 from public.module_audit_log a
  where a.company_id=c.id and a.idempotency_key='approved-sigma-gv-grace-2026-12-19'
);

with module_keys(module_key) as (values ('core'),
('warehouse'),
('procurement'),
('sales'),
('pos'),
('finance'),
('costing'),
('manufacturing'),
('quality_maintenance'),
('projects_service'),
('hr_payroll'),
('crm_portals'),
('analytics'),
('integrations'),
('tax_eta'),
('pharmacy'),
('gold'),
('car_parts'),
('supermarket')),
desired as (
  select c.id company_id,m.module_key,
    case
      when m.module_key='core' then 'on'
      when c.id=1 and m.module_key in ('warehouse','crm_portals') then 'on'
      when c.id=15 and m.module_key in ('warehouse','sales','finance','crm_portals','gold') then 'on'
      when c.id not in (1,15) and m.module_key='warehouse' and c.module_inventory=1 then 'on'
      when c.id not in (1,15) and m.module_key='crm_portals' and c.module_portal=1 then 'on'
      when c.id not in (1,15) and m.module_key='pharmacy' and c.module_pharmacy=1 and c.business_type='pharmacy' then 'on'
      when c.id not in (1,15) and m.module_key='car_parts' and c.module_parts=1 and c.business_type='car_parts' then 'on'
      when c.id not in (1,15) and m.module_key='pos' and c.module_pos=1 and c.company_kind<>'gold' then 'on'
      else 'off'
    end status,
    case
      when c.id=1 and m.module_key='crm_portals' then '{"legacyException":true,"approvedDecision":"sigma-portal-grandfathered"}'::jsonb
      when c.id=15 and m.module_key='pos' then '{"legacyModulePos":1,"approvedDecision":"zero-after-migration"}'::jsonb
      else '{}'::jsonb
    end settings_json
  from public.companies c cross join module_keys m
)
insert into public.company_modules(company_id,module_key,status,starts_at,ends_at,grace_days,source,template_key,settings_json,updated_by,updated_at)
select company_id,module_key,status,null,null,7,'migration',null,settings_json,'owner-approved-migration',(extract(epoch from now())*1000)::bigint
from desired
on conflict (company_id,module_key) do update set
 status=excluded.status,grace_days=7,source='migration',settings_json=excluded.settings_json,
 updated_by=excluded.updated_by,updated_at=excluded.updated_at;

insert into public.module_audit_log(company_id,actor,idempotency_key,before_json,after_json,warnings_json,created_at)
select c.id,'owner-approved-migration','approved-sigma-gv-grace-2026-12-19',
 jsonb_build_object('module_accounts',c.module_accounts,'module_inventory',c.module_inventory,'module_portal',c.module_portal,'module_pharmacy',c.module_pharmacy,'module_parts',c.module_parts,'module_pos',c.module_pos),
 coalesce((select jsonb_agg(to_jsonb(cm) order by cm.module_key) from public.company_modules cm where cm.company_id=c.id),'[]'::jsonb),
 '["Approved Sigma/GV/grace decisions 2026-12-19"]'::jsonb,
 (extract(epoch from now())*1000)::bigint
from public.companies c
where not exists (
 select 1 from public.module_audit_log a
 where a.company_id=c.id and a.idempotency_key='approved-sigma-gv-grace-2026-12-19'
);

-- Legacy sync after assignments exist. GV POS is zeroed only here, after audit capture above.
update public.companies c set
 module_inventory=case when public.company_has_module(c.id,'warehouse') then 1 else 0 end,
 module_portal=case when public.company_has_module(c.id,'crm_portals') then 1 else 0 end,
 module_pharmacy=case when public.company_has_module(c.id,'pharmacy') then 1 else 0 end,
 module_parts=case when public.company_has_module(c.id,'car_parts') then 1 else 0 end,
 module_pos=case when c.id=15 then 0 when public.company_has_module(c.id,'pos') then 1 else 0 end,
 module_accounts=case when public.company_has_module(c.id,'finance') or public.company_has_module(c.id,'gold') then 1 else 0 end,
 modules_version=modules_version + case when exists (select 1 from module_migration_new_companies n where n.id=c.id) then 1 else 0 end;

commit;
