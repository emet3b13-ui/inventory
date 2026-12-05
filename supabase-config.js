// إعدادات اتصال النسخة الثابتة بقاعدة Supabase —
// انسخ القيم من Supabase Dashboard > Project Settings > API
// (Project URL + anon public key).
// الأمان: مفتاح anon لوحده مش بيفتح أي بيانات تشغيلية — سياسات RLS
// في ملف SQL بتقصر كل جدول على شركة الكود اللي العميل بيبعته في
// هيدر x-company-code بعد ما المستخدم يدخل كود شركته، والجداول
// الحساسة (app_meta وسجل التدقيق والنسخ الاحتياطية) مقفولة على anon
// تمامًا، ومحادثات الدعم مقصورة على صاحبها برمز وصول بيتبعت في هيدر
// x-support-token. النسخة الثابتة (index.html) بتبعت الهيدرين دول
// تلقائيًا مع كل طلب — مش محتاج تعدّل أي حاجة هنا غير المفتاح.
window.INVENTORY_CONFIG = {
  SUPABASE_URL: "https://sardgxeownethvkupibe.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNhcmRneGVvd25ldGh2a3VwaWJlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY0NzM3MjgsImV4cCI6MjExMjA0OTcyOH0.EBqI_YMwoluk47amaoz49pPiCGt_OPzHnOdHNOtvCaw"
};
