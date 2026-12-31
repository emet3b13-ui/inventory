-- V550 — قراءة مجمّعة للكاش وحركة الحسابات (قراءة فقط، بدون أي كتابة)
-- security definer + فحص null-safe زي قاعدة V530.
create or replace function pro_cash_bank()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  cid bigint := coalesce(req_company_id(), -1);
  v_cash numeric := 0;
  v_bank numeric := 0;
begin
  if cid = -1 then
    raise exception 'غير مسموح';
  end if;

  -- الكاش: الورديات المفتوحة (المتوقع) + المقفولة آخر 24 ساعة (المعدود)
  select coalesce(sum(
    case when s.closed_at is null then
      coalesce(s.opening_cash,0) + coalesce(s.sales_cash,0) - coalesce(s.purchases_cash,0)
      - coalesce(s.expenses_total,0) + coalesce(s.payments_in,0) - coalesce(s.payments_out,0)
    else
      coalesce(s.counted_cash, s.expected_cash, 0)
    end), 0)
  into v_cash
  from shop_shifts s
  where s.company_id = cid
    and (s.closed_at is null or s.closed_at > now() - interval '24 hours');

  -- الحسابات (بنك/محفظة): صافي الحركة المسجلة على حسابات التحصيل
  select coalesce(sum(p.amount), 0)
  into v_bank
  from shop_payments p
  join collection_accounts a on a.id = p.collection_account_id and a.company_id = cid
  where p.company_id = cid;

  return jsonb_build_object(
    'cash', v_cash,
    'bank_movement', v_bank,
    'total', v_cash + v_bank,
    'note', 'الكاش من الورديات، والبنك صافي حركة الحسابات (مش رصيد افتتاحي)'
  );
end $$;

revoke all on function pro_cash_bank() from public;
grant execute on function pro_cash_bank() to authenticated, anon;
