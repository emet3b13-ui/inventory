-- V210: اعتماد المخزن خطوة واحدة — مكان حفظ المعتمد
-- approved_by: اسم اللي اعتمد · approved_at: وقت الاعتماد (ms)
-- كل الأعمدة nullable، من غير default، ومن غير أي backfill لصفوف موجودة، ومفيش تغيير لأي عمود قائم.
alter table public.warehouses add column if not exists approved_by text;
alter table public.warehouses add column if not exists approved_at bigint;
comment on column public.warehouses.approved_by is 'اسم العضو اللي اعتمد المخزن (خطوة واحدة) — اعتماد رسمي مش توقيع إلكتروني';
comment on column public.warehouses.approved_at is 'وقت الاعتماد (ms since epoch)';
