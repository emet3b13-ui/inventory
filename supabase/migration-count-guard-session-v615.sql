-- V615: رسالة guard العدّ بقت تفرّق بين حالتين:
--   (أ) مفيش جلسة سارية  → «جلستك انتهت — سجّل دخول تاني…»
--   (ب) فيه جلسة بس مفيش صلاحية → «صلاحيات غير كافية: … كلّم مشرف الجرد»
-- الشكل: create or replace لدالة موجودة بالفعل (public.enforce_count_records_guard) — نفس التوقيع،
-- نفس النوع trigger، نفس security definer ونفس search_path. مفيش أي تغيير في الجداول أو الأعمدة.
-- الرجوع: supabase/rollback-count-guard-session-v615.sql (نسخة الدالة الأصلية حرفيًا).
begin;

create or replace function public.enforce_count_records_guard()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
declare cid bigint;
begin
  if public.is_owner() then
    if tg_op = 'DELETE' then return old; end if;
    return new;
  end if;

  cid := coalesce(new.company_id, old.company_id);

  if public.company_in_bootstrap(cid) then
    if tg_op = 'DELETE' then return old; end if;
    return new;
  end if;

  if public.company_minutes_signed(cid) then
    raise exception 'المحضر اتعتمد واتوقّع من الأربعة — سجلات العدّ مقفولة. عشان تعدّل لازم مشرف الجرد يشيل توقيع من سلسلة الاعتماد الأول';
  end if;

  if public.company_trial_expired(cid) then
    raise exception 'انتهت التجربة المجانية للشركة — العدّ متوقف لحد ما صاحب التطبيق يفعّل باقة مدفوعة';
  end if;

  if not (public.caller_has_perm('count') or public.caller_has_perm('manageItems') or public.caller_has_perm('manageWarehouses')) then
    -- V615: نفرّق بين «مفيش جلسة» و«مفيش صلاحية» — الاتنين كانوا بيطلعوا نفس رسالة الصلاحيات
    if public.caller_member() is null then
      raise exception 'جلستك انتهت — سجّل دخول تاني بالـPIN. العدّ اللي على جهازك محفوظ وهيتزامن بعد الدخول';
    end if;
    raise exception 'صلاحيات غير كافية: تسجيل عدّ محتاج صلاحية «العدّ» — كلّم مشرف الجرد';
  end if;

  if tg_op = 'DELETE' then return old; end if;
  return new;
end $function$;

commit;
