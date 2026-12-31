-- ============================================================
-- تحقق قبل/بعد (قراءة بس) — شغّل نفس الاستعلام قبل الترحيل وبعده وقارن
-- ============================================================
select count(*) as items_count,
       coalesce(sum(book_qty),0)   as sum_book_qty,
       coalesce(sum(counted_qty),0) as sum_counted_qty,
       count(*) filter (where counted_qty is not null) as counted_rows
  from public.items;

-- بعد الترحيل: لازم الأعمدة تكون موجودة والجدول والثلاث دوال موجودين
select column_name, data_type from information_schema.columns
 where table_schema='public' and table_name='items' and column_name like 'deleted%'
 order by column_name;

select to_regclass('public.count_minutes_versions') as versions_table;

select proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace
 where n.nspname='public' and proname in ('wh_reopen','item_soft_delete','item_restore')
 order by 1;
