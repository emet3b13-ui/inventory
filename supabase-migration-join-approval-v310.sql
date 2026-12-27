-- V310 — أول عضو معتمد يقدر يوافق على طلبات الانضمام مهما كان اسم دوره
-- إضافي: بيضيف دالة مساعدة واحدة، وبيعدّل شرط واحد جوه حارس الأعضاء الموجود.
-- مفيش أي تغيير في الجداول، ومفيش أي صلاحية بتتوسّع لحد تاني.

-- ١) هل اللي بينادي هو العضو المعتمد الوحيد في الشركة؟
create or replace function public.caller_is_sole_approved_member(p_company bigint)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.members me
     where me.company_id = p_company
       and me.status = 'approved'
       and me.id = (public.caller_member()).id
  )
  and (
    select count(*) from public.members m
     where m.company_id = p_company
       and m.status = 'approved'
       and coalesce(m.temporary, 0) = 0
  ) = 1;
$$;

grant execute on function public.caller_is_sole_approved_member(bigint) to authenticated, anon;

-- ٢) نفس حارس الأعضاء بالحرف، بشرط واحد زيادة: العضو المعتمد الوحيد مسموح له
--    يغيّر حالة عضو (موافقة/رفض) من غير صلاحية «اعتماد الأعضاء».
--    التعديل بيتم على نص الدالة نفسها عشان مفيش أي سطر تاني يتغيّر، ولو الشرط
--    متضاف أصلًا السكربت بيخرج من غير ما يعمل حاجة.
do $$
declare d text;
begin
  select pg_get_functiondef(p.oid) into d
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.proname = 'enforce_members_guard';

  if d is null then
    raise exception 'حارس الأعضاء مش موجود — وقفت من غير أي تغيير';
  end if;

  if position('caller_is_sole_approved_member' in d) > 0 then
    raise notice 'الشرط متضاف أصلًا — مفيش تغيير';
    return;
  end if;

  d := replace(d,
    'else if not (public.caller_has_perm(''manageMembers'') or public.caller_has_perm(''approveMembers'')) then',
    'else if not (public.caller_has_perm(''manageMembers'') or public.caller_has_perm(''approveMembers'') or public.caller_is_sole_approved_member(old.company_id)) then');

  if position('caller_is_sole_approved_member' in d) = 0 then
    raise exception 'مش لاقي الشرط اللي المفروض يتعدّل — وقفت من غير أي تغيير';
  end if;

  execute d;
end $$;
