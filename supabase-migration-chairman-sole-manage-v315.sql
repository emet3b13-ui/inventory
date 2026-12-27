-- V315 — أول عضو معتمد (بأي دور، ومنه رئيس مجلس الإدارة) يقدر يعدّل أدوار الأعضاء
-- وهو لوحده في الشركة. إضافي: مفيش تغيير في الجداول، وبيعدّل شرط واحد جوه حارس
-- الأعضاء الموجود، وبيوقف لوحده أول ما يبقى فيه عضو معتمد تاني.
--
-- قبل كده: تعديل دور عضو كان بيتطلب صلاحية «إدارة الأعضاء» على السيرفر، ورئيس
-- مجلس الإدارة مش عنده الصلاحية دي في دوره، فكان بيتقفل على نفسه في شركة فيها
-- عضو واحد. الدالة المساعدة caller_is_sole_approved_member اتعملت في V310.

do $$
declare d text; a text; b text; n int;
begin
  select pg_get_functiondef(p.oid) into d
    from pg_proc p join pg_namespace n2 on n2.oid = p.pronamespace
   where n2.nspname = 'public' and p.proname = 'enforce_members_guard';

  if d is null then
    raise exception 'حارس الأعضاء مش موجود — وقفت من غير أي تغيير';
  end if;

  if position('manageMembers'') or public.caller_is_sole_approved_member' in d) > 0 then
    raise notice 'الشرط متضاف أصلًا — مفيش تغيير';
    return;
  end if;

  a := 'if not public.caller_has_perm(''manageMembers'') then';
  b := 'if not (public.caller_has_perm(''manageMembers'') or public.caller_is_sole_approved_member(old.company_id)) then';

  n := (length(d) - length(replace(d, a, ''))) / length(a);
  if n <> 1 then
    raise exception 'مش لاقي الشرط مرة واحدة (لقيت %) — وقفت من غير أي تغيير', n;
  end if;

  d := replace(d, a, b);
  execute d;
end $$;

-- للتحقق من برّه:
-- select length(pg_get_functiondef(p.oid)) as len,
--        position('manageMembers'') or public.caller_is_sole' in pg_get_functiondef(p.oid)) as pos
--   from pg_proc p join pg_namespace n on n.oid = p.pronamespace
--  where n.nspname = 'public' and p.proname = 'enforce_members_guard';
