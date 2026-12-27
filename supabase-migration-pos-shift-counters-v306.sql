-- V306 — عدّادات الوردية بتتحدّث لوحدها من فواتيرها وحركات الكاش
-- إضافي بالكامل: مفيش أي تغيير في شكل الجداول ولا في أي دالة موجودة.
-- الهدف: pos_shifts.sales_cash / sales_credit / sales_card / sales_transfer /
--         returns_cash / tax_total / discount_total / expected_cash تبقى مطابقة
--         للفواتير المرتبطة بالوردية (shop_documents.pos_shift_id) وحركات الكاش.
-- قاعدة الأمان: الوردية المقفولة (closed_at مش null) ما بتتلمسش — مفيش رقم مقفول بيتغيّر.
-- ملحوظة: الفواتير بتتسجل في shop_documents، وبنودها في shop_document_lines.

create or replace function public.pos_shift_recalc(p_shift_id bigint)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_open      numeric := 0;
  v_cash      numeric := 0;
  v_credit    numeric := 0;
  v_card      numeric := 0;
  v_transfer  numeric := 0;
  v_returns   numeric := 0;
  v_tax       numeric := 0;
  v_disc      numeric := 0;
  v_in        numeric := 0;
  v_out       numeric := 0;
begin
  if p_shift_id is null then return; end if;

  select coalesce(s.opening_cash, 0) into v_open
    from public.pos_shifts s
   where s.id = p_shift_id;

  -- الوردية المقفولة ما بتتلمسش
  if not found then return; end if;
  if exists (select 1 from public.pos_shifts s where s.id = p_shift_id and s.closed_at is not null) then return; end if;

  select
    coalesce(sum(case when coalesce(d.pay_method, d.payment_type, 'cash') in ('cash','credit')
                      then least(greatest(coalesce(d.paid_amount,
                             case when coalesce(d.pay_method, d.payment_type, 'cash') = 'credit' then 0 else d.total end), 0), d.total)
                      else 0 end), 0),
    coalesce(sum(case when coalesce(d.pay_method, d.payment_type, 'cash') in ('cash','credit')
                      then greatest(d.total - least(greatest(coalesce(d.paid_amount,
                             case when coalesce(d.pay_method, d.payment_type, 'cash') = 'credit' then 0 else d.total end), 0), d.total), 0)
                      else 0 end), 0),
    coalesce(sum(case when coalesce(d.pay_method, d.payment_type, 'cash') = 'card' then d.total else 0 end), 0),
    coalesce(sum(case when coalesce(d.pay_method, d.payment_type, 'cash') = 'transfer' then d.total else 0 end), 0),
    coalesce(sum(case when d.kind = 'return' and coalesce(d.pay_method, d.payment_type, 'cash') = 'cash' then d.total else 0 end), 0),
    coalesce(sum(d.tax_total), 0),
    coalesce(sum(d.discount_total), 0)
    into v_cash, v_credit, v_card, v_transfer, v_returns, v_tax, v_disc
    from public.shop_documents d
   where d.pos_shift_id = p_shift_id
     and d.kind in ('sale','return')
     and d.voided_at is null
     and coalesce(d.status, '') <> 'voided';

  select coalesce(sum(case when m.kind = 'in'  then m.amount else 0 end), 0),
         coalesce(sum(case when m.kind = 'out' then m.amount else 0 end), 0)
    into v_in, v_out
    from public.pos_cash_moves m
   where m.shift_id = p_shift_id;

  update public.pos_shifts s
     set sales_cash     = v_cash,
         sales_credit   = v_credit,
         sales_card     = v_card,
         sales_transfer = v_transfer,
         returns_cash   = v_returns,
         tax_total      = v_tax,
         discount_total = v_disc,
         expected_cash  = v_open + v_cash - v_returns + v_in - v_out
   where s.id = p_shift_id
     and s.closed_at is null;
end $$;

grant execute on function public.pos_shift_recalc(bigint) to authenticated, anon;

create or replace function public.pos_shift_recalc_trg()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'DELETE' then
    perform public.pos_shift_recalc(old.pos_shift_id);
    return null;
  end if;
  perform public.pos_shift_recalc(new.pos_shift_id);
  if tg_op = 'UPDATE' and old.pos_shift_id is distinct from new.pos_shift_id then
    perform public.pos_shift_recalc(old.pos_shift_id);
  end if;
  return null;
end $$;

drop trigger if exists pos_shift_recalc_docs_trg on public.shop_documents;
create trigger pos_shift_recalc_docs_trg
after insert or delete
   or update of total, paid_amount, pay_method, payment_type, pos_shift_id, voided_at, status, kind
on public.shop_documents
for each row execute function public.pos_shift_recalc_trg();

create or replace function public.pos_shift_recalc_moves_trg()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'DELETE' then
    perform public.pos_shift_recalc(old.shift_id);
    return null;
  end if;
  perform public.pos_shift_recalc(new.shift_id);
  return null;
end $$;

drop trigger if exists pos_shift_recalc_moves_trg on public.pos_cash_moves;
create trigger pos_shift_recalc_moves_trg
after insert or delete or update of shift_id, amount, kind
on public.pos_cash_moves
for each row execute function public.pos_shift_recalc_moves_trg();

-- تصحيح الورديات المفتوحة الحالية (المقفولة ما بتتلمسش):
-- select public.pos_shift_recalc(id) from public.pos_shifts where closed_at is null;
