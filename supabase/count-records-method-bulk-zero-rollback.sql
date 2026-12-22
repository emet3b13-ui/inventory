-- Rollback: restore the original constraint (manual, weight only).
-- NOTE: this fails while any count_records row has method = 'bulk_zero';
-- those rows must be re-tagged to 'manual' first.
alter table public.count_records drop constraint if exists count_records_method_check;
alter table public.count_records add constraint count_records_method_check
  check (method in ('manual','weight'));
