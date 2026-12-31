-- رجوع: شركة اختبار الصلاحيات (company_id = 60, code = WDS-QJE, request_id = 7)
-- اتعملت من فورم «تسجيل شركة جديدة» على النسخة الحقيقية بتاريخ 2026-12-31،
-- والحالة وقت الإنشاء: pending_activation (لسه مش مفعّلة، ومفيش أعضاء ولا حركات).
-- الاستخدام: قبل أي تعديل على الصف (زي active 0→1) اقرأ الصف كامل واحفظه في ملف منفصل،
-- وبعدين استخدم السكربت ده للمسح الكامل في الآخر.
--
-- 1) لو الصف اتعدّل: رجّع الحالة الأصلية (غير مفعّلة)
-- update companies set active = 0 where id = 60 and code = 'WDS-QJE';
--
-- 2) مسح طلب التسجيل
delete from registration_requests where id = 7;
-- 3) مسح الشركة نفسها (الحذف بينزل على الجداول التابعة لو الـFK عليها on delete cascade —
--    لازم تتأكد من ده قبل التشغيل، وإلا امسح التابع يدويًا بالترتيب)
delete from companies where id = 60 and code = 'WDS-QJE';
-- 4) تحقق
select count(*) as should_be_zero from companies where id = 60 or code = 'WDS-QJE';
select count(*) as should_be_zero from registration_requests where id = 7;
