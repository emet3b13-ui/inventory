-- رجوع: حذف العضوين اللي اتضافوا للشركة 60 للقياس فقط.
delete from members where company_id = 60 and name in ('مدير اختبار', 'عدّاد بدون صلاحية');
select count(*) as remaining from members where company_id = 60;
