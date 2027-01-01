-- رجوع V600 — بيرجّع دالة التفعيل لنسختها الأصلية (من غير إنشاء المدير وضبط modules).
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
    return jsonb_build_object('request_id', p_request_id,
      'company_id', v_req.company_id, 'status', 'active',
      'activated_at', v_req.activated_at, 'trial_ends_at', v_req.trial_ends_at,
      'already_active', true, 'idempotent_replay', false);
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

  v_result := jsonb_build_object('request_id', p_request_id,
    'company_id', v_req.company_id, 'status', 'active',
    'founders', v_req.founders, 'trial_days', v_req.trial_days,
    'activated_at', v_now_ms, 'trial_ends_at', v_trial_ends,
    'already_active', false, 'idempotent_replay', false);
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
