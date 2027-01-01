-- V600 — التفعيل يعمل «أول مدير» أوتوماتيك + يضبط companies.modules
-- ⚠️ يتنفّذ في SQL Editor (مش من التطبيق). آمن وقابل للتكرار (idempotent).
-- V600b: إنشاء المدير + ضبط modules ملفوفين بـexception block — لو أي قيد في جدول members رفض، التفعيل بيكمل عادي والمشكلة بترجع في manager_member = null بدل ما التفعيل يفشل.
-- القواعد:
--   • لو الشركة فيها عضو approved بالفعل → مفيش أي إضافة (الشركات الموجودة مش بتتلمس).
--   • الاسم من registration_requests.admin_name، والموبايل من phone_normalized.
--   • الدور: manager (عنده manageMembers/approveMembers — يقدر يضيف العدّادين).
--   • PIN فاضي: التطبيق بيطلب تعيينه أول دخول (نفس فلو claim_member_pin).
--   • companies.modules بتتكتب من company_modules المفعّلة بدل ما تفضل null.
-- الرجوع: supabase/rollback-activate-creates-manager-v600.sql
begin;

create or replace function public.owner_activate_registration(
  p_request_id bigint,
  p_whatsapp_verified boolean,
  p_idempotency_key text,
  p_allow_waitlist_override boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_now_ms bigint := (extract(epoch from now()) * 1000)::bigint;
  v_req public.registration_requests%rowtype;
  v_existing public.registration_idempotency%rowtype;
  v_trial_ends bigint;
  v_after jsonb;
  v_result jsonb;
  v_member_id bigint;
  v_member_name text;
  v_approved int;
begin
  if not public.is_owner() then
    raise exception 'تفعيل الشركات خاص بصاحب التطبيق فقط';
  end if;
  if coalesce(trim(p_idempotency_key), '') = '' then
    raise exception 'مفتاح منع التكرار مطلوب';
  end if;

  select * into v_existing from public.registration_idempotency
  where idempotency_key = p_idempotency_key;
  if found then
    if v_existing.action <> 'activate' or v_existing.request_id <> p_request_id then
      raise exception 'مفتاح منع التكرار مستخدم لطلب مختلف';
    end if;
    return v_existing.result_json || jsonb_build_object('idempotent_replay', true);
  end if;

  select * into v_req from public.registration_requests
  where id = p_request_id for update;
  if not found then raise exception 'طلب التسجيل غير موجود'; end if;
  if v_req.status = 'active' then
    -- V600: لو الشركة اتفعّلت قبل كده ومفيهاش مدير، بنعمله هنا كمان (نفس القاعدة: مرة واحدة)
    select count(*) into v_approved from public.members
     where company_id = v_req.company_id and status = 'approved';
    if coalesce(v_approved,0) = 0 then
      v_member_name := coalesce(nullif(trim(v_req.admin_name),''), 'صاحب الشركة');
      begin
        insert into public.members (company_id, name, role, roles, status, temporary, title, warehouse_id, whatsapp, pin, created_at)
        values (v_req.company_id, v_member_name, 'manager', '["manager"]', 'approved', 0, 'مدير', null,
                coalesce(v_req.phone_normalized,''), public.new_pin_digest(''), v_now_ms)
        returning id into v_member_id;
      exception when others then
        begin
          insert into public.members (company_id, name, role, roles, status, temporary, title, warehouse_id, whatsapp, created_at)
          values (v_req.company_id, v_member_name, 'manager', '["manager"]', 'approved', 0, 'مدير', null,
                  coalesce(v_req.phone_normalized,''), v_now_ms)
          returning id into v_member_id;
        exception when others then
          v_member_id := null;
        end;
      end;
    end if;
    return jsonb_build_object('request_id', p_request_id,
      'company_id', v_req.company_id, 'status', 'active',
      'activated_at', v_req.activated_at, 'trial_ends_at', v_req.trial_ends_at,
      'already_active', true, 'idempotent_replay', false,
      'manager_member', case when v_member_id is null then null
        else jsonb_build_object('id', v_member_id, 'name', v_member_name, 'phone', coalesce(v_req.phone_normalized,''), 'role', 'manager') end);
  end if;
  if v_req.status = 'rejected' then
    raise exception 'الشركة مرفوضة ولا يمكن تفعيلها من هذا الطلب';
  end if;
  if v_req.status = 'waitlisted' and not coalesce(p_allow_waitlist_override, false) then
    raise exception 'الشركة في قائمة انتظار حد الأسبوع؛ فعّلها بعد فتح مكان أو بتجاوز صريح من المالك';
  end if;
  if not coalesce(p_whatsapp_verified, false) then
    raise exception 'تحقق من الشركة على واتساب قبل التفعيل، خصوصًا إذا كان مكان العرض التأسيسي محجوزًا لها';
  end if;

  perform public.registration_validate_proposal(
    v_req.business_type, v_req.company_kind, v_req.proposed_modules);

  v_trial_ends := v_now_ms + v_req.trial_days::bigint * 86400000;

  update public.registration_requests set
    status = 'active',
    whatsapp_verified_at = v_now_ms,
    whatsapp_verified_by = 'owner',
    activated_at = v_now_ms,
    trial_ends_at = v_trial_ends,
    version = version + 1
  where id = p_request_id;

  update public.companies set
    active = 1, plan = 'trial', trial_ends_at = v_trial_ends,
    activated_at = v_now_ms, waitlisted = 0,
    show_public = case when v_req.show_public then 1 else 0 end,
    modules_version = modules_version + 1
  where id = v_req.company_id;

  insert into public.company_modules (
    company_id, module_key, status, starts_at, ends_at, grace_days,
    source, template_key, settings_json, updated_by, updated_at
  )
  select
    v_req.company_id, a->>'module_key', a->>'status',
    case when a->>'status' = 'off' then null else v_now_ms end,
    case when a->>'status' = 'trial' then v_trial_ends else null end,
    coalesce((a->>'grace_days')::integer, 7),
    'trial', v_req.template_key,
    coalesce(a->'settings', '{}'::jsonb), 'owner', v_now_ms
  from jsonb_array_elements(v_req.proposed_modules) a
  on conflict (company_id, module_key) do update set
    status = excluded.status, starts_at = excluded.starts_at,
    ends_at = excluded.ends_at, grace_days = excluded.grace_days,
    source = excluded.source, template_key = excluded.template_key,
    settings_json = excluded.settings_json,
    updated_by = excluded.updated_by, updated_at = excluded.updated_at;

  update public.companies c set
    module_accounts = case when public.company_has_module(v_req.company_id,'finance',v_now_ms)
                              or public.company_has_module(v_req.company_id,'gold',v_now_ms) then 1 else 0 end,
    module_inventory = case when public.company_has_module(v_req.company_id,'warehouse',v_now_ms) then 1 else 0 end,
    module_portal = case when public.company_has_module(v_req.company_id,'crm_portals',v_now_ms) then 1 else 0 end,
    module_pharmacy = case when public.company_has_module(v_req.company_id,'pharmacy',v_now_ms) then 1 else 0 end,
    module_parts = case when public.company_has_module(v_req.company_id,'car_parts',v_now_ms) then 1 else 0 end,
    module_pos = case when c.company_kind = 'gold' then 0
                      when public.company_has_module(v_req.company_id,'pos',v_now_ms) then 1 else 0 end
  where c.id = v_req.company_id;

  select coalesce(jsonb_agg(to_jsonb(cm) order by cm.module_key), '[]'::jsonb)
    into v_after
  from public.company_modules cm where cm.company_id = v_req.company_id;
  insert into public.module_audit_log (
    company_id, actor, idempotency_key, before_json, after_json,
    warnings_json, created_at
  ) values (
    v_req.company_id, 'owner', p_idempotency_key, '[]'::jsonb, v_after,
    jsonb_build_array('registration activation, template ' || v_req.template_key),
    v_now_ms
  );

  -- V600 — أول مدير أوتوماتيك عند التفعيل (مرة واحدة فقط، ولو الشركة فيها عضو approved بالفعل مش بنلمسها)
  select count(*) into v_approved from public.members
   where company_id = v_req.company_id and status = 'approved';
  if coalesce(v_approved,0) = 0 then
    v_member_name := coalesce(nullif(trim(v_req.admin_name),''), 'صاحب الشركة');
    begin
      insert into public.members (company_id, name, role, roles, status, temporary, title, warehouse_id, whatsapp, pin, created_at)
      values (v_req.company_id, v_member_name, 'manager', '["manager"]', 'approved', 0, 'مدير', null,
              coalesce(v_req.phone_normalized,''), public.new_pin_digest(''), v_now_ms)
      returning id into v_member_id;
    exception when others then
      begin
        insert into public.members (company_id, name, role, roles, status, temporary, title, warehouse_id, whatsapp, created_at)
        values (v_req.company_id, v_member_name, 'manager', '["manager"]', 'approved', 0, 'مدير', null,
                coalesce(v_req.phone_normalized,''), v_now_ms)
        returning id into v_member_id;
      exception when others then
        v_member_id := null;
      end;
    end;
  end if;

  -- V600 — companies.modules ما تفضلش null: بتتكتب من الموديولات المفعّلة فعليًا
  -- (ملفوفة بـexception: لو نوع العمود مش jsonb التفعيل ما يفشلش بسببها)
  begin
    update public.companies c set
      modules = coalesce((
        select jsonb_agg(cm.module_key order by cm.module_key)
          from public.company_modules cm
         where cm.company_id = v_req.company_id and coalesce(cm.status,'off') <> 'off'
      ), '[]'::jsonb)
    where c.id = v_req.company_id;
  exception when others then
    null;
  end;

  v_result := jsonb_build_object('request_id', p_request_id,
    'company_id', v_req.company_id, 'status', 'active',
    'founders', v_req.founders, 'trial_days', v_req.trial_days,
    'activated_at', v_now_ms, 'trial_ends_at', v_trial_ends,
    'already_active', false, 'idempotent_replay', false,
    'manager_member', case when v_member_id is null then null
      else jsonb_build_object('id', v_member_id, 'name', v_member_name, 'phone', coalesce(v_req.phone_normalized,''), 'role', 'manager') end);
  insert into public.registration_audit_log (
    request_id, company_id, actor, action, idempotency_key,
    before_json, after_json, created_at
  ) values (p_request_id, v_req.company_id, 'owner', 'activate',
    p_idempotency_key, to_jsonb(v_req), v_result, v_now_ms);
  insert into public.registration_idempotency (
    idempotency_key, action, request_id, result_json, created_at
  ) values (p_idempotency_key, 'activate', p_request_id, v_result, v_now_ms);
  return v_result;
end;
$$;

commit;
