-- Rollback لـ V210 — بيرجّع الجدول زي ما كان (بس لو الأعمدة اتعملت في نفس النسخة)
alter table public.warehouses drop column if exists approved_at;
alter table public.warehouses drop column if exists approved_by;
