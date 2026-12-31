-- تحقق V550
select proname, prosecdef from pg_proc where proname = 'pro_cash_bank';
-- اختبار رفض: من غير توكن عضو لازم يرجّع «غير مسموح»
select pro_cash_bank();
