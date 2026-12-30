-- V435 (خطوة ٢ — تتنفذ بعد ما نتأكد إن النسخة الجديدة وصلت كل الأجهزة، بموافقة منفصلة)
-- بتشيل عمود companies.help_recipients بعد ما القيم اتنقلت لجدول company_help_recipients.
-- ⚠️ متتنفذش قبل التأكد: أي جهاز لسه على نسخة قديمة هيقرا S.company.help_recipients وهيلاقيه مش موجود.

alter table public.companies drop column if exists help_recipients;
