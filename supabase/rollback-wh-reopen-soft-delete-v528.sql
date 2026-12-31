-- ============================================================
-- ROLLBACK لـ V528/V529 — بيرجّع قاعدة البيانات زي ما كانت بالحرف.
-- ملاحظة: لو حصل حذف ناعم بالفعل، الأعمدة هتتشال وبالتالي علامة الحذف هتضيع.
-- شغّله بس لو عايز تلغي الميزة.
-- ============================================================
begin;
drop function if exists public.item_restore(bigint, bigint, text);
drop function if exists public.item_soft_delete(bigint, bigint, text, text);
drop function if exists public.wh_reopen(bigint, bigint, text, text);
drop policy if exists "cmv read company" on public.count_minutes_versions;
drop table if exists public.count_minutes_versions;
drop index if exists public.items_deleted_idx;
alter table public.items drop column if exists deleted_reason;
alter table public.items drop column if exists deleted_by;
alter table public.items drop column if exists deleted_at;
commit;
