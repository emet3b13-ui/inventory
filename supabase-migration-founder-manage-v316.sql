-- V316 — أول عضو في الشركة (المؤسس) ليه إدارة الأعضاء واعتماد الأعضاء دائمًا
-- القاعدة: المؤسس = أول عضو معتمد في الشركة (أقدم created_at، ولو اتساوى فالأصغر id).
-- بتتحدد من البيانات مش من الاسم، وبتتقري من الخادم. مبتغيرش تعريف أي دور،
-- وبتخص حساب واحد بس في كل شركة. ومينفعش تتقفل عنه بـ perm_overrides
-- (الفحص بيحصل قبل قراءة الاستثناءات).

-- ١) دالة تحديد المؤسس
create or replace function public.company_founder(p_company bigint)
returns bigint
language sql
stable
security definer
set search_path to 'public'
as $$
  select m.id
    from public.members m
   where m.company_id = p_company
     and m.status = 'approved'
   order by (case when coalesce(m.created_at, 0) > 0 then 0 else 1 end),
            coalesce(m.created_at, 0),
            m.id
   limit 1
$$;
grant execute on function public.company_founder(bigint) to anon, authenticated, service_role;

-- ٢) وصلها في caller_has_perm — قبل استثناءات العضو عشان تبقى مقفولة عليه
do $$
declare v_def text; v_new text; v_cnt int;
begin
  select pg_get_functiondef(p.oid) into v_def
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.proname = 'caller_has_perm';
  if v_def is null then raise exception 'caller_has_perm مش موجودة'; end if;
  if position('company_founder' in v_def) > 0 then
    raise notice 'caller_has_perm معدّلة قبل كده — مفيش تغيير';
    return;
  end if;

  v_cnt := (length(v_def) - length(replace(v_def, 'select * into mrow from public.members where id = mid;', '')))
           / length('select * into mrow from public.members where id = mid;');
  if v_cnt <> 1 then
    raise exception 'مرساة caller_has_perm ظهرت % مرة بدل مرة واحدة — وقفت', v_cnt;
  end if;

  v_new := replace(v_def,
    'select * into mrow from public.members where id = mid;',
    'select * into mrow from public.members where id = mid;' || chr(10) ||
    '  -- أول عضو معتمد في الشركة (المؤسس): إدارة الأعضاء واعتماد الأعضاء مقفولين عليه دائمًا' || chr(10) ||
    '  if p_perm in (''manageMembers'', ''approveMembers'') and mrow.status = ''approved'' and mid = public.company_founder(mrow.company_id) then' || chr(10) ||
    '    return true;' || chr(10) ||
    '  end if;');

  execute v_new;
  raise notice 'caller_has_perm: % حرف → % حرف', length(v_def), length(v_new);
end $$;

-- ٣) تأكيد
select p.proname, length(pg_get_functiondef(p.oid)) as len,
       position('company_founder' in pg_get_functiondef(p.oid)) as marker
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname in ('caller_has_perm','company_founder');
