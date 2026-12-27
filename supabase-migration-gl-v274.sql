-- V277 final: the two posting RPCs now go through the engine's own public.acct_post_entry
-- (it owns period creation, idempotency, the caller check and the balanced-lines trigger),
-- so nothing here re-implements the ledger. Same four objects as approved, nothing else touched.
begin;

create or replace function public.acct_post_document_v2(
  p_company_id bigint, p_kind text, p_source_id text, p_date date,
  p_amount_minor bigint, p_cost_minor bigint, p_vat_minor bigint, p_pay_code text, p_actor text
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_vat bigint := coalesce(p_vat_minor, 0);
  v_net bigint;
  v_cost bigint := coalesce(p_cost_minor, 0);
  v_cash text := coalesce(p_pay_code, '1010');
  v_lines jsonb;
begin
  if coalesce(p_amount_minor, 0) <= 0 then
    raise exception 'مبلغ المستند لازم يكون أكبر من صفر';
  end if;
  if v_vat < 0 or v_vat > p_amount_minor then
    raise exception 'ضريبة غير منطقية: الضريبة أكبر من إجمالي المستند';
  end if;
  if p_kind in ('sale','sale_return') and v_cost <= 0 then
    raise exception 'تكلفة البضاعة غائبة؛ لا ترحيل بصفر صامت — أكمل التكلفة أولًا';
  end if;

  v_net := p_amount_minor - v_vat;

  if p_kind = 'sale' then
    v_lines := jsonb_build_array(
      jsonb_build_object('code', v_cash, 'debit', p_amount_minor),
      jsonb_build_object('code','5010','debit', v_cost),
      jsonb_build_object('code','4010','credit', v_net),
      jsonb_build_object('code','2110','credit', v_vat),
      jsonb_build_object('code','1200','credit', v_cost));
  elsif p_kind = 'sale_return' then
    v_lines := jsonb_build_array(
      jsonb_build_object('code','4090','debit', v_net),
      jsonb_build_object('code','2110','debit', v_vat),
      jsonb_build_object('code','1200','debit', v_cost),
      jsonb_build_object('code', v_cash, 'credit', p_amount_minor),
      jsonb_build_object('code','5010','credit', v_cost));
  elsif p_kind = 'purchase' then
    v_lines := jsonb_build_array(
      jsonb_build_object('code','1200','debit', v_net),
      jsonb_build_object('code','1101','debit', v_vat),
      jsonb_build_object('code', v_cash, 'credit', p_amount_minor));
  elsif p_kind = 'purchase_return' then
    v_lines := jsonb_build_array(
      jsonb_build_object('code', v_cash, 'debit', p_amount_minor),
      jsonb_build_object('code','1200','credit', v_net),
      jsonb_build_object('code','1101','credit', v_vat));
  elsif p_kind = 'expense' then
    v_lines := jsonb_build_array(
      jsonb_build_object('code','6010','debit', v_net),
      jsonb_build_object('code','1101','debit', v_vat),
      jsonb_build_object('code', v_cash, 'credit', p_amount_minor));
  else
    raise exception 'نوع حركة غير مدعوم في الترحيل: %', p_kind;
  end if;

  return public.acct_post_entry(p_company_id, p_date, p_kind, p_source_id, p_date,
           'ترحيل ' || p_kind || ' — ' || coalesce(p_actor,'system'), v_lines, p_actor);
end;
$$;

create or replace function public.acct_post_manual(
  p_company_id bigint, p_source_type text, p_source_id text, p_date date,
  p_memo text, p_lines jsonb, p_actor text
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_lines jsonb;
begin
  if p_source_type not in ('manual','adjusting','opening','vat','count_variance','production','depreciation','disposal','close') then
    raise exception 'نوع قيد غير مدعوم: %', p_source_type;
  end if;
  if jsonb_typeof(p_lines) <> 'array' or jsonb_array_length(p_lines) < 2 then
    raise exception 'القيد لازم يكون طرفين على الأقل';
  end if;
  select jsonb_agg(jsonb_build_object(
           'code', l->>'account',
           'debit', coalesce((l->>'debit_minor')::bigint, 0),
           'credit', coalesce((l->>'credit_minor')::bigint, 0)))
    into v_lines
    from jsonb_array_elements(p_lines) l;
  return public.acct_post_entry(p_company_id, p_date, p_source_type, p_source_id, p_date,
           coalesce(p_memo, ''), v_lines, p_actor);
end;
$$;

grant execute on function public.acct_post_document_v2(bigint, text, text, date, bigint, bigint, bigint, text, text) to anon, authenticated;
grant execute on function public.acct_post_manual(bigint, text, text, date, text, jsonb, text) to anon, authenticated;

commit;
