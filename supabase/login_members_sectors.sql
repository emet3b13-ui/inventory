-- login_members_sectors: بيانات شاشة «أنت مين؟» قبل الدخول — الاسم والدور وقطاعات كل عضو،
-- عشان الأسماء تتجمّع حسب القطاع. نفس أسلوب login_members (SECURITY DEFINER، مقصورة على شركة الكود)،
-- وزيادة عليها: أرقام وأسماء القطاعات بس — مفيش PIN ولا تليفون ولا رمز جلسة.
-- الأعضاء المعتمدين بس. العضو اللي من غير قطاعات بيرجع بمصفوفتين فاضيتين، والتطبيق بيعرضه في القايمة العامة.
drop function if exists public.login_members_sectors(text);

create or replace function public.login_members_sectors(p_code text)
returns table(id bigint, display_name text, role_label text, division_ids bigint[], division_names text[])
language sql stable security definer set search_path to 'public' as $function$
  select m.id,
         m.name,
         case
           when m.role = 'chairman' then 'رئيس مجلس الإدارة'
           when m.role = 'cfo' then 'المدير المالي'
           when m.role = 'finance_sector_manager' then 'مدير القطاع المالي'
           when m.role = 'accountant' then 'محاسب'
           when m.role = 'manager' then 'مشرف جرد'
           when m.role = 'division_manager' then 'مدير مخازن القطاع'
           when m.role = 'storekeeper' then 'أمين مخزن'
           when m.role = 'counter' then 'عدّاد'
           when m.role = 'tech_engineer' then 'مهندس فني'
           when m.role = 'cashier' then 'كاشير'
           when m.role = 'supervisor' then 'مشرف البرنامج'
           when m.role like 'custom_%' then coalesce((select cr.name from public.custom_roles cr where cr.company_id = m.company_id and cr.key = m.role limit 1), 'عضو')
           else 'عضو'
         end as role_label,
         coalesce((select array_agg(d.id order by d.id) from public.divisions d
                    where d.company_id = m.company_id
                      and d.id in (select (jsonb_array_elements_text(case when coalesce(m.division_ids,'') ~ '^\s*\[' then coalesce(nullif(m.division_ids,''),'[]')::jsonb else '[]'::jsonb end))::bigint)), array[]::bigint[]) as division_ids,
         coalesce((select array_agg(d.name order by d.id) from public.divisions d
                    where d.company_id = m.company_id
                      and d.id in (select (jsonb_array_elements_text(case when coalesce(m.division_ids,'') ~ '^\s*\[' then coalesce(nullif(m.division_ids,''),'[]')::jsonb else '[]'::jsonb end))::bigint)), array[]::text[]) as division_names
  from public.members m
  join public.companies co on co.id = m.company_id
  where co.code = p_code and m.status = 'approved'
  order by m.name
$function$;

grant execute on function public.login_members_sectors(text) to anon, authenticated;
