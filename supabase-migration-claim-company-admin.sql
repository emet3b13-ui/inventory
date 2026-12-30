-- V429 — أول دخول لصاحب الشركة بعد التفعيل: كود تحقق ٦ أرقام
-- إضافي بالكامل: جدول جديد واحد + دالتين جديدتين. مفيش أي تعديل على جدول أو دالة موجودة.
-- كود التحقق بيتولد على السيرفر، بيتخزن مشفّر (نفس new_pin_digest)، صلاحيته ٢٠ دقيقة، وبحد أقصى ٥ محاولات.
-- الإرسال يدوي: صاحب التطبيق بيشوف الكود في لوحته ويبعته لصاحب الشركة على واتساب
-- (مفيش أي إرسال أوتوماتيك من السيرفر في الكود الحالي — التحقق في owner_activate_registration يدوي كذلك).

create table if not exists public.company_claim_codes (
  id bigserial primary key,
  company_id bigint not null,
  phone text not null,
  code_hash text not null,
  expires_at bigint not null,
  attempts integer not null default 0,
  used_at bigint,
  created_by text,
  created_at bigint not null
);
create index if not exists company_claim_codes_lookup on public.company_claim_codes (company_id, phone, used_at);
alter table public.company_claim_codes enable row level security;
revoke all on public.company_claim_codes from anon, authenticated;

-- ١) إصدار الكود — لصاحب التطبيق فقط
create or replace function public.owner_issue_claim_code(p_company_id bigint)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_company public.companies%rowtype;
  v_req public.registration_requests%rowtype;
  v_approved int;
  v_code text := '';
  v_i int;
begin
  if not public.is_owner() then
    raise exception 'إصدار كود التحقق خاص بصاحب التطبيق فقط';
  end if;
  select * into v_company from public.companies where id = p_company_id;
  if v_company.id is null then raise exception 'الشركة مش موجودة'; end if;
  if coalesce(v_company.active,0) <> 1 then raise exception 'الشركة لسه غير مفعّلة'; end if;

  select * into v_req from public.registration_requests
   where company_id = v_company.id and status = 'active' order by id desc limit 1;
  if v_req.id is null then raise exception 'مفيش طلب تسجيل مفعّل للشركة دي'; end if;

  select count(*) into v_approved from public.members where company_id = v_company.id and status = 'approved';
  if v_approved > 0 then raise exception 'الشركة فيها أعضاء بالفعل — مفيش داعي لكود'; end if;

  for v_i in 1..6 loop
    v_code := v_code || substr('0123456789', 1 + floor(random()*10)::int, 1);
  end loop;

  update public.company_claim_codes set used_at = (extract(epoch from now())*1000)::bigint
   where company_id = v_company.id and phone = v_req.phone_normalized and used_at is null;

  insert into public.company_claim_codes (company_id, phone, code_hash, expires_at, created_by, created_at)
  values (v_company.id, v_req.phone_normalized, public.new_pin_digest(v_code),
          (extract(epoch from now())*1000)::bigint + 20*60*1000, coalesce(current_setting('request.jwt.claims', true), ''), (extract(epoch from now())*1000)::bigint);

  return jsonb_build_object('ok', true, 'code', v_code, 'phone', v_req.phone_normalized,
    'company_name', v_company.name, 'company_code', v_company.code, 'admin_name', v_req.admin_name,
    'expires_in_minutes', 20);
end $$;
grant execute on function public.owner_issue_claim_code(bigint) to authenticated;

-- ٢) تأكيد الكود وإنشاء عضو المالك
create or replace function public.claim_company_admin_confirm(p_code text, p_phone text, p_verification_code text, p_pin text)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_company public.companies%rowtype;
  v_req public.registration_requests%rowtype;
  v_row public.company_claim_codes%rowtype;
  v_phone text;
  v_approved int;
  v_member_id bigint;
  v_now bigint := (extract(epoch from now())*1000)::bigint;
begin
  v_phone := translate(coalesce(p_phone,''), '٠١٢٣٤٥٦٧٨٩', '0123456789');
  v_phone := regexp_replace(v_phone, '[^0-9+]', '', 'g');
  v_phone := regexp_replace(v_phone, '^(\+20|0020)', '0');
  if v_phone !~ '^01[0125][0-9]{8}$' then raise exception 'رقم الموبايل غير صحيح'; end if;
  if length(coalesce(p_pin,'')) < 4 then raise exception 'الرقم السري لازم ٤ أرقام على الأقل'; end if;
  if coalesce(trim(p_verification_code),'') !~ '^[0-9]{6}$' then raise exception 'كود التحقق لازم ٦ أرقام'; end if;
  if coalesce(trim(p_code),'') = '' then raise exception 'كود الشركة مطلوب'; end if;

  select * into v_company from public.companies where upper(trim(code)) = upper(trim(p_code)) for update;
  if v_company.id is null then raise exception 'مفيش شركة بالكود ده'; end if;
  if coalesce(v_company.active,0) <> 1 then raise exception 'الشركة لسه غير مفعّلة'; end if;

  select * into v_req from public.registration_requests
   where company_id = v_company.id and phone_normalized = v_phone and status = 'active' order by id desc limit 1;
  if v_req.id is null then raise exception 'الرقم ده مش رقم المسؤول اللي سجّل الشركة'; end if;

  select count(*) into v_approved from public.members where company_id = v_company.id and status = 'approved';
  if v_approved > 0 then raise exception 'الشركة فيها أعضاء بالفعل — ادخل برقمك السري من شاشة الشركة'; end if;

  select * into v_row from public.company_claim_codes
   where company_id = v_company.id and phone = v_phone and used_at is null
   order by id desc limit 1 for update;
  if v_row.id is null then raise exception 'مفيش كود تحقق متاح — اطلب من إدارة التطبيق كود جديد'; end if;
  if v_row.expires_at < v_now then raise exception 'كود التحقق انتهت صلاحيته — اطلب كود جديد'; end if;
  if v_row.attempts >= 5 then raise exception 'محاولات كتير غلط على الكود ده — اطلب كود جديد'; end if;

  if v_row.code_hash <> public.new_pin_digest(trim(p_verification_code)) then
    update public.company_claim_codes set attempts = attempts + 1 where id = v_row.id;
    raise exception 'كود التحقق غلط';
  end if;

  insert into public.members (company_id, name, role, roles, status, temporary, title, warehouse_id, whatsapp, pin, created_at)
  values (v_company.id, coalesce(nullif(trim(v_req.admin_name),''), 'المسؤول'), 'chairman', '["chairman"]', 'approved', 0, '', null, v_phone,
          public.new_pin_digest(p_pin), v_now)
  returning id into v_member_id;

  update public.company_claim_codes set used_at = v_now where id = v_row.id;

  return jsonb_build_object('ok', true, 'member_id', v_member_id, 'company_id', v_company.id,
    'company_name', v_company.name, 'code', v_company.code, 'name', coalesce(nullif(trim(v_req.admin_name),''), 'المسؤول'));
end $$;
grant execute on function public.claim_company_admin_confirm(text, text, text, text) to anon, authenticated;
