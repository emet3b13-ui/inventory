-- REVIEW ONLY — do not run without Mahmoud's separate production SQL approval.
-- V274: extend the accounting engine that is ALREADY LIVE (acct_accounts / acct_journal_entries /
-- acct_journal_lines / acct_periods and the functions acct_post_document / acct_cancel_entry /
-- acct_close_period). This file does not create a parallel ledger and does not change existing rows.
--
-- What the live engine cannot do today, and what this adds:
--   1. acct_post_document has no VAT parameter, so a document is posted on its gross total only
--      and VAT cannot be separated. -> acct_post_document_v2 (adds p_vat_minor, posts the VAT leg).
--   2. There is no write path for a manual / adjusting / opening-balance entry: anon has no INSERT
--      on the journal tables, only the RPCs. -> acct_post_manual (balanced-entry RPC).
--   3. There is no fixed-asset register. -> fa_assets table.
--   4. A closed period cannot be reopened. -> acct_reopen_period (reason required, logged).
--
-- Everything here is additive. The rollback at the bottom drops only what this file creates.

begin;

-- ---------------------------------------------------------------- 1) VAT-aware posting
create or replace function public.acct_post_document_v2(
  p_company_id bigint,
  p_kind text,
  p_source_id text,
  p_date date,
  p_amount_minor bigint,
  p_cost_minor bigint,
  p_vat_minor bigint,
  p_pay_code text,
  p_actor text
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
begin
  if p_amount_minor is null or p_amount_minor = 0 then
    raise exception 'قيمة الحركة صفر — مفيش قيد يتعمل';
  end if;
  if v_vat < 0 or v_vat > p_amount_minor then
    raise exception 'ضريبة غير منطقية: الضريبة أكبر من إجمالي المستند';
  end if;

  select id into v_existing from acct_journal_entries
   where company_id = p_company_id and source_type = p_kind and source_id = p_source_id
     and status <> 'cancelled'
   limit 1;
  if v_existing is not null then
    return jsonb_build_object('id', v_existing, 'idempotent_replay', true);
  end if;

  v_net := p_amount_minor - v_vat;

  insert into acct_journal_entries (company_id, source_type, source_id, entry_date, status, memo, period, created_at)
  values (p_company_id, p_kind, p_source_id, p_date, 'posted',
          p_kind || ' ' || p_source_id || coalesce(' — ' || p_actor, ''),
          to_char(p_date, 'YYYY-MM'), (extract(epoch from now()) * 1000)::bigint)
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

grant execute on function public.acct_post_document_v2(bigint, text, text, date, bigint, bigint, bigint, text, text) to anon, authenticated;

-- ---------------------------------------------------------------- 2) manual / adjusting / opening entries
-- p_lines: [{"account":"1010","debit_minor":10000,"credit_minor":0}, ...] — must balance exactly.
create or replace function public.acct_post_manual(
  p_company_id bigint,
  p_source_type text,
  p_source_id text,
  p_date date,
  p_memo text,
  p_lines jsonb,
  p_actor text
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
     and status <> 'cancelled'
   limit 1;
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

  insert into acct_journal_entries (company_id, source_type, source_id, entry_date, status, memo, period, created_at)
  values (p_company_id, p_source_type, p_source_id, p_date, 'posted', coalesce(p_memo, ''),
          to_char(p_date, 'YYYY-MM'), (extract(epoch from now()) * 1000)::bigint)
  returning id into v_entry_id;

  for l in select * from jsonb_array_elements(p_lines) loop
    insert into acct_journal_lines (entry_id, company_id, account_code, debit_minor, credit_minor)
    values (v_entry_id, p_company_id, l->>'account',
            coalesce((l->>'debit_minor')::bigint, 0), coalesce((l->>'credit_minor')::bigint, 0));
  end loop;

  return jsonb_build_object('id', v_entry_id, 'idempotent_replay', false);
end;
$$;

grant execute on function public.acct_post_manual(bigint, text, text, date, text, jsonb, text) to anon, authenticated;

-- ---------------------------------------------------------------- 3) fixed assets
create table if not exists public.fa_assets (
  id bigint generated always as identity primary key,
  company_id bigint not null references public.companies(id) on delete cascade,
  name text not null,
  category text not null default 'أثاث ومعدات',
  cost_minor bigint not null default 0,
  purchase_date date not null,
  life_months integer not null default 60 check (life_months > 0),
  salvage_minor bigint not null default 0,
  accum_dep_minor bigint not null default 0,
  asset_account text not null default '1201',
  accum_account text not null default '1202',
  dep_account text not null default '6020',
  status text not null default 'active' check (status in ('active','disposed')),
  disposed_at date,
  disposal_value_minor bigint,
  note text not null default '',
  created_at bigint not null
);
create index if not exists fa_assets_company_idx on public.fa_assets(company_id, status);

alter table public.fa_assets enable row level security;
drop policy if exists "company scoped" on public.fa_assets;
create policy "company scoped" on public.fa_assets for all to anon, authenticated
  using (company_id = public.req_company_id()) with check (company_id = public.req_company_id());
grant select, insert, update, delete on public.fa_assets to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- ---------------------------------------------------------------- 4) reopen a closed period
create or replace function public.acct_reopen_period(
  p_company_id bigint, p_period text, p_actor text, p_reason text
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(trim(p_reason), '') = '' then
    raise exception 'إعادة فتح فترة محاسبية لازم يكون معاها سبب مكتوب';
  end if;
  update acct_periods set status = 'open', closed_at = null, closed_by = ''
   where company_id = p_company_id and period = p_period;
  if not found then
    raise exception 'مفيش فترة مقفولة بالاسم ده';
  end if;
  insert into audit_log (company_id, action, detail, created_at)
  values (p_company_id, 'إعادة فتح فترة محاسبية',
          p_period || ' — ' || coalesce(p_actor, '') || ' — ' || p_reason,
          (extract(epoch from now()) * 1000)::bigint);
  return jsonb_build_object('reopened', true, 'period', p_period);
end;
$$;

grant execute on function public.acct_reopen_period(bigint, text, text, text) to anon, authenticated;


-- ---------------------------------------------------------------- 5) seed the chart of accounts
-- Today acct_accounts is empty for every real company and anon has no INSERT on it, so nothing
-- can post at all. This seeds the same accounts the app already assumes (CHART in the client),
-- idempotently, and is safe to call once per company.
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
    values (p_company_id, r.code, r.name_ar, r.account_type, 1)
    on conflict do nothing;
    if found then v_added := v_added + 1; end if;
  end loop;
  return jsonb_build_object('added', v_added);
end;
$$;

grant execute on function public.acct_seed_chart(bigint) to anon, authenticated;

commit;

-- Rollback (drops only what this file added; the ledger tables and rows stay):
--   drop function if exists public.acct_post_document_v2(bigint,text,text,date,bigint,bigint,bigint,text,text);
--   drop function if exists public.acct_post_manual(bigint,text,text,date,text,jsonb,text);
--   drop function if exists public.acct_reopen_period(bigint,text,text,text);
--   drop function if exists public.acct_seed_chart(bigint);
--   drop table if exists public.fa_assets;
