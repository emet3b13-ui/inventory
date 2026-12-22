-- Inventory: allow the bulk-zero count method on count_records
-- count_records_method_check allowed only manual and weight, while the zero-book
-- bulk close writes method = 'bulk_zero', so the insert returned 400 and no row landed.
-- The value is deliberate: it separates a system-written zero from a human count in the audit trail.
alter table public.count_records drop constraint if exists count_records_method_check;
alter table public.count_records add constraint count_records_method_check
  check (method in ('manual','weight','bulk_zero'));
