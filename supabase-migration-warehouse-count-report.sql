-- ترحيل شيت الجرد للمخزن (٢١ عمودًا) وتقرير «تقرير الجرد للمخزن»
-- بيتشغّل مرة واحدة في SQL Editor في مشروع Supabase (Inventory) بموافقة صاحب التطبيق.
-- آمن للتكرار: الأعمدة بتتضاف IF NOT EXISTS وبقيم افتراضية فاضية، ومفيش بيانات موجودة بتتغيّر.
--
-- اللوكيتور بيتحفظ على items.zone، وItem Type بيتحفظ هنا وكمان على items.section
-- عشان مجموعات/نطاقات العدّ الحالية تشتغل بيه. الوحدة التجارية وملاحظات الشيت
-- أعمدة مستقلة، فملاحظة الشيت ما بتتحسبش سبب فرق جرد.
alter table public.items add column if not exists trade_unit text not null default '';
alter table public.items add column if not exists item_type text not null default '';
alter table public.items add column if not exists sheet_note text not null default '';
