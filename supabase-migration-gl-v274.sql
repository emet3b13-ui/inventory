-- V277 correction to the approved acct migration: created_by is NOT NULL on acct_journal_entries,
-- and is_active is boolean on acct_accounts. Same four objects, same scope, nothing else touched.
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
  v_entry_id bigint;
  v_existing bigint;
  v_vat bigint := coalesce(p_vat_minor, 0);
  v_net bigint;
  v_cash_code text := coalesce(p_pay_code, '1010');
  v_actor text := coalesce(nullif(trim(coalesce(p_actor, '')), ''), 'system');
begin
  if p_amount_minor is null or p_amount_minor = 0 then
    raise exception 'قيمة الحركة صفر — مفيش قيد يتعمل';
  end if;
  if v_vat < 0 or v_vat > p_amount_minor then
    raise exception 'ضريبة غير منطقية: الضريبة أكبر من إجمالي المستند';
  end if;

  select id into v_existing from acct_journal_entries
   where company_id = p_company_id and source_type = p_kind and source_id = p_source_id
     and status <> 'cancelled' limit 1;
  if v_existing is not null then
    return jsonb_build_object('id', v_existing, 'idempotent_replay', true);
  end if;

  v_net := p_amount_minor - v_vat;

  insert into acct_periods (company_id, period, status) values (p_company_id, to_char(p_date, 'YYYY-MM'), 'open')
    on conflict do nothing;

  insert into acct_journal_entries (company_id, source_type, source_id, entry_date, status, memo, period, created_by, created_at)
  values (p_company_id, p_kind, p_source_id, p_date, 'posted',
          p_kind || ' ' || p_source_id || ' — ' || v_actor,
          to_char(p_date, 'YYYY-MM'), v_actor, (extract(epoch from now()) * 1000)::bigint)
  returning id into v_entry_id;

  if p_kind in ('sale', 'sale_return') then
    insert into acct_journal_lines (entry_id, company_id, account_code, debit_minor, credit_minor) values
      (v_entry_id, p_company_id, v_cash_code, p_amount_minor, 0),
      (v_entry_id, p_company_id, '4010', 0, v_net),
      (v_entry_id, p_company_id, '2110', 0, v_vat);
    if coalesce(p_cost_minor, 0) > 0 then
      insert into acct_journal_lines (entry_id, company_id, account_code, debit_minor, credit_minor) values
        (v_entry_id, p_company_id, '5010', p_cost_minor, 0),
        (v_entry_id, p_company_id, '1200', 0, p_cost_minor);
    end if;
  elsif p_kind in ('purchase', 'purchase_return') then
    insert into acct_journal_lines (entry_id, company_id, account_code, debit_minor, credit_minor) values
      (v_entry_id, p_company_id, '1200', v_net, 0),
      (v_entry_id, p_company_id, '1101', v_vat, 0),
      (v_entry_id, p_company_id, v_cash_code, 0, p_amount_minor);
  elsif p_kind = 'expense' then
    insert into acct_journal_lines (entry_id, company_id, account_code, debit_minor, credit_minor) values
      (v_entry_id, p_company_id, '6010', v_net, 0),
      (v_entry_id, p_company_id, '1101', v_vat, 0),
      (v_entry_id, p_company_id, v_cash_code, 0, p_amount_minor);
  else
    raise exception 'نوع حركة غير مدعوم في الترحيل: %', p_kind;
  end if;

  return jsonb_build_object('id', v_entry_id, 'idempotent_replay', false);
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
  v_entry_id bigint;
  v_existing bigint;
  v_dr bigint := 0;
  v_cr bigint := 0;
  v_actor text := coalesce(nullif(trim(coalesce(p_actor, '')), ''), 'system');
  l jsonb;
begin
  if p_source_type not in ('manual','adjusting','opening','vat','count_variance','production','depreciation','disposal','close') then
    raise exception 'نوع قيد غير مدعوم: %', p_source_type;
  end if;
  if jsonb_typeof(p_lines) <> 'array' or jsonb_array_length(p_lines) < 2 then
    raise exception 'القيد لازم يكون طرفين على الأقل';
  end if;

  select id into v_existing from acct_journal_entries
   where company_id = p_company_id and source_type = p_source_type and source_id = p_source_id
     and status <> 'cancelled' limit 1;
  if v_existing is not null then
    return jsonb_build_object('id', v_existing, 'idempotent_replay', true);
  end if;

  for l in select * from jsonb_array_elements(p_lines) loop
    if coalesce((l->>'debit_minor')::bigint, 0) < 0 or coalesce((l->>'credit_minor')::bigint, 0) < 0 then
      raise exception 'مبلغ سالب في القيد';
    end if;
    if coalesce((l->>'debit_minor')::bigint, 0) > 0 and coalesce((l->>'credit_minor')::bigint, 0) > 0 then
      raise exception 'السطر الواحد إما مدين أو دائن — مش الاتنين';
    end if;
    v_dr := v_dr + coalesce((l->>'debit_minor')::bigint, 0);
    v_cr := v_cr + coalesce((l->>'credit_minor')::bigint, 0);
  end loop;
  if v_dr <> v_cr then
    raise exception 'القيد مش متوازن: مدين % مقابل دائن %', v_dr, v_cr;
  end if;

  insert into acct_periods (company_id, period, status) values (p_company_id, to_char(p_date, 'YYYY-MM'), 'open')
    on conflict do nothing;

  insert into acct_journal_entries (company_id, source_type, source_id, entry_date, status, memo, period, created_by, created_at)
  values (p_company_id, p_source_type, p_source_id, p_date, 'posted', coalesce(p_memo, ''),
          to_char(p_date, 'YYYY-MM'), v_actor, (extract(epoch from now()) * 1000)::bigint)
  returning id into v_entry_id;

  for l in select * from jsonb_array_elements(p_lines) loop
    insert into acct_journal_lines (entry_id, company_id, account_code, debit_minor, credit_minor)
    values (v_entry_id, p_company_id, l->>'account',
            coalesce((l->>'debit_minor')::bigint, 0), coalesce((l->>'credit_minor')::bigint, 0));
  end loop;

  return jsonb_build_object('id', v_entry_id, 'idempotent_replay', false);
end;
$$;

create or replace function public.acct_seed_chart(p_company_id bigint)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_added integer := 0;
  r record;
begin
  for r in select * from (values
      ('1010','الخزينة','asset'),
      ('1020','البنك','asset'),
      ('1030','مقاصة بطاقات','asset'),
      ('1100','عملاء','asset'),
      ('1101','ضريبة قيمة مضافة — مشتريات','asset'),
      ('1200','المخزون بالتكلفة','asset'),
      ('1201','أصول ثابتة بالتكلفة','asset'),
      ('1202','مجمع إهلاك الأصول الثابتة','asset'),
      ('2010','موردون','liability'),
      ('2110','ضريبة مستحقة','liability'),
      ('3010','رأس المال','equity'),
      ('3020','أرباح مرحّلة','equity'),
      ('4010','مبيعات','revenue'),
      ('4030','فائض جرد','revenue'),
      ('4090','مرتجعات مبيعات','revenue'),
      ('5010','تكلفة البضاعة المباعة','expense'),
      ('6010','مصروفات تشغيل','expense'),
      ('6020','عجز جرد / هالك مخزون','expense')
  ) as t(code, name_ar, account_type)
  loop
    insert into acct_accounts (company_id, code, name_ar, account_type, is_active)
    values (p_company_id, r.code, r.name_ar, r.account_type, true)
    on conflict do nothing;
    if found then v_added := v_added + 1; end if;
  end loop;
  return jsonb_build_object('added', v_added);
end;
$$;

grant execute on function public.acct_post_document_v2(bigint, text, text, date, bigint, bigint, bigint, text, text) to anon, authenticated;
grant execute on function public.acct_post_manual(bigint, text, text, date, text, jsonb, text) to anon, authenticated;
grant execute on function public.acct_seed_chart(bigint) to anon, authenticated;

commit;
