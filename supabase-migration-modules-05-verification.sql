-- READ ONLY verification after an approved production run. Changes nothing.
select c.id,c.name,c.modules_version,c.module_accounts,c.module_inventory,c.module_portal,
 c.module_pharmacy,c.module_parts,c.module_pos,
 string_agg(cm.module_key,',' order by cm.module_key) filter (where cm.status<>'off') enabled_modules,
 count(cm.*) module_rows,
 min(cm.grace_days) min_grace,max(cm.grace_days) max_grace
from public.companies c left join public.company_modules cm on cm.company_id=c.id
group by c.id,c.name,c.modules_version,c.module_accounts,c.module_inventory,c.module_portal,
 c.module_pharmacy,c.module_parts,c.module_pos
order by c.id;

select company_id,module_key,status,grace_days,settings_json
from public.company_modules
where (company_id=1 and status<>'off')
   or (company_id=15 and (status<>'off' or module_key='pos'))
order by company_id,module_key;

select tablename,policyname,permissive,cmd
from pg_policies
where schemaname='public' and policyname like 'module_gate_%'
order by tablename;

select count(*) companies_without_19_module_rows
from public.companies c
where (select count(*) from public.company_modules cm where cm.company_id=c.id)<>19;

select count(*) restrictive_module_gates
from pg_policies
where schemaname='public' and policyname like 'module_gate_%' and permissive='RESTRICTIVE';

select kind,count(*) unknown_party_rows from public.shop_parties
where kind not in ('customer','supplier') group by kind;

select kind,count(*) unknown_document_rows from public.shop_documents
where kind not in ('sale','purchase','return') group by kind;
