-- رجوع V620: حذف الدالتين والجدول. العمود companies.help_recipients ما اتغيرش أصلاً فمفيش حاجة ترجع.
begin;
drop function if exists public.get_company_help_recipients(text);
drop function if exists public.set_company_help_recipients(text, text[]);
drop table if exists public.company_help_recipients;
commit;
