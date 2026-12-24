-- ============================================================================
-- ترحيل تسجيل صاحب الشركة بجوجل + بقاء الدخول (V250 — طلب محمود 2026-12-24)
-- Inventory — شغّله مرة واحدة في Supabase SQL Editor بموافقة صاحب التطبيق.
-- آمن للتشغيل المتكرر (add column if not exists / create or replace).
--
-- القرار: جوجل لصاحب الشركة الجديدة أول مرة بس بدل انتظار كود تأكيد إيميل،
-- والشركة بتفضل غير مفعّلة لحد تحقق واتساب وتفعيل صاحب التطبيق. أعضاء
-- الفريق وحساب المشرف ما بيتغيروش: كود الشركة + اختيار الاسم + PIN.
--
-- اللي بيضيفه:
--   ١) companies.owner_google_sub / owner_google_email: ربط الشركة بحساب
--      جوجل صاحبها (معرّف Supabase Auth) — الربط بيتم من دالة
--      link_company_google اللي بتشتغل بس بجلسة جوجل حقيقية (authenticated)
--      وبتاخد الهوية من auth.uid() نفسه، فمحدش يقدر يربط شركة غيره بحسابه
--      ولا يسرق ربط شركة مربوطة بحساب تاني، والربط مشروط بتطابق إيميل جوجل
--      مع إيميل تواصل الشركة المسجل — كود الشركة لوحده مش تصريح ربط.
--   ٢) google_my_company(): صاحب الشركة الراجع بجوجل يلاقي شركته على طول
--      من أي جهاز (آخر شركة مربوطة بحسابه).
--   ٣) member_token_touch(): تجديد مدة رمز جلسة العضو مع كل استخدام
--      (١٨٠ يوم من آخر استخدام) فالدخول يفضل محفوظ ومحدش يخرج بره طول ما
--      بيشتغل — الخروج بس بضغطة خروج صريحة أو إيقاف الحساب. الرمز المنتهي
--      فعلًا ما بيتصحاش؛ لازم PIN مرة واحدة بعدها.
--   ٤) member_login_token: مدة الرمز الجديد ١٨٠ يوم بدل ٣٠ (نفس المنطق
--      بالحرف، المدة بس).
--
-- ملحوظة تشغيل: تسجيل جوجل نفسه محتاج تفعيل مزوّد Google في
-- Supabase Dashboard > Authentication > Providers (Client ID/Secret من
-- Google Cloud) — الترحيل ده لوحده مش بيفتح جوجل، والتطبيق بيتحقق من
-- إعدادات Auth وبيعرض الزر شغّال أول ما المزوّد يتفعّل.
-- ============================================================================

-- ١) أعمدة ربط الشركة بحساب جوجل صاحبها
alter table public.companies add column if not exists owner_google_sub text not null default '';
alter table public.companies add column if not exists owner_google_email text not null default '';
create index if not exists companies_owner_google_sub_idx
  on public.companies(owner_google_sub) where owner_google_sub <> '';

-- ٢) ربط شركة بحساب جوجل المتصل (هوية من الجلسة نفسها، مش من العميل)
create or replace function public.link_company_google(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid text := coalesce(auth.uid()::text, '');
  mail text := coalesce(auth.jwt() ->> 'email', '');
  n int;
begin
  if uid = '' then
    return jsonb_build_object('ok', false, 'error', 'not_authenticated');
  end if;
  -- إثبات الملكية: كود الشركة لوحده مش تصريح (الكود بيتبعت للفريق وبيتطبع
  -- في ملصقات) — الربط بيتم بس لو إيميل حساب جوجل المتصل هو نفسه إيميل
  -- تواصل الشركة المسجل وقت التسجيل، فمحدش يقدر يربط شركة غيره بحسابه
  -- لمجرد إنه عرف كودها
  if mail = '' then
    return jsonb_build_object('ok', false, 'error', 'no_email');
  end if;
  update public.companies
     set owner_google_sub = uid,
         owner_google_email = mail
   where code = p_code
     and lower(coalesce(contact_email, '')) = lower(mail)
     and (owner_google_sub = '' or owner_google_sub = uid);
  get diagnostics n = row_count;
  if n > 0 then
    return jsonb_build_object('ok', true);
  end if;
  if exists (select 1 from public.companies where code = p_code) then
    return jsonb_build_object('ok', false, 'error', 'already_linked_other');
  end if;
  return jsonb_build_object('ok', false, 'error', 'company_not_found');
end $$;
revoke all on function public.link_company_google(text) from public, anon;
grant execute on function public.link_company_google(text) to authenticated;

-- ٣) شركة صاحب حساب جوجل المتصل (آخر شركة مربوطة بيه)
create or replace function public.google_my_company()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object('code', c.code, 'name', c.name, 'active', c.active)
  from public.companies c
  where auth.uid() is not null
    and c.owner_google_sub = auth.uid()::text
  order by c.created_at desc
  limit 1
$$;
revoke all on function public.google_my_company() from public, anon;
grant execute on function public.google_my_company() to authenticated;

-- ٤) تجديد مدة رمز جلسة العضو مع الاستخدام (بقاء الدخول)
create or replace function public.member_token_touch(p_member_id bigint, p_token text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare n int;
begin
  update public.members
     set session_token_expires = (extract(epoch from now()) * 1000)::bigint + 15552000000
   where id = p_member_id
     and company_id = public.req_company_id()
     and status = 'approved'
     and session_token_hash <> ''
     and session_token_hash = public.member_token_digest(p_token)
     and session_token_expires > (extract(epoch from now()) * 1000)::bigint;
  get diagnostics n = row_count;
  return n > 0;
end $$;
grant execute on function public.member_token_touch(bigint, text) to anon, authenticated;

-- ٥) رمز جلسة جديد مدته ١٨٠ يوم بدل ٣٠ (نفس منطق ترحيل الإنفاذ بالحرف)
create or replace function public.member_login_token(p_member_id bigint, p_pin text)
returns text language plpgsql security definer set search_path = public as $$
declare tok text;
begin
  if not exists (select 1 from public.members m
                 where m.id = p_member_id and m.company_id = public.req_company_id()
                   and m.status = 'approved' and m.pin <> '' and public.pin_matches(m.pin, p_pin)) then
    return null;
  end if;
  tok := encode(sha256(convert_to(random()::text || clock_timestamp()::text || p_member_id::text || random()::text, 'UTF8')), 'hex');
  update public.members
     set session_token_hash = public.member_token_digest(tok),
         session_token_expires = (extract(epoch from now()) * 1000)::bigint + 15552000000
   where id = p_member_id;
  return tok;
end $$;
grant execute on function public.member_login_token(bigint, text) to anon, authenticated;
