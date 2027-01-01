-- شركة الاختبار 60 (WDS-QJE) — عضوين للقياس. كل جملة مقيّدة بـ company_id = 60.
-- ⚠️ محمود/صاحب الصلاحية ينفّذه في SQL Editor. أنا (الوكيل) مش عندي وصول SQL مباشر.
-- الشكل: صف members بأعمدة التطبيق (role, roles, status, perm_overrides, warehouse_id…)
-- العضوين: واحد مدير (عنده العدّ) وواحد عدّاد ممنوع من العدّ عبر perm_overrides.

begin;

-- 1) العضو صاحب صلاحية العدّ (مدير)
insert into members (company_id, name, role, roles, status, temporary, title, whatsapp, pin, photo, perm_overrides, created_at)
values (60, 'مدير اختبار', 'manager', '[]', 'approved', 0, 'مدير', '', '', '', '{}', now())
returning id, name, role, status;

-- 2) العضو الممنوع من العدّ (عدّاد + تعطيل صلاحية العدّ)
insert into members (company_id, name, role, roles, status, temporary, title, whatsapp, pin, photo, perm_overrides, created_at)
values (60, 'عدّاد بدون صلاحية', 'counter', '[]', 'approved', 0, 'عدّاد', '', '', '',
        '{"count":false}', now())
returning id, name, role, status;

-- 3) تحقق: لازم صفين بالظبط على الشركة 60
select id, name, role, status, perm_overrides from members where company_id = 60 order by id;

commit;

-- ملاحظات:
-- • كلمة السر (PIN) فاضية: التطبيق بيطلب تعيينها أول دخول (claim_member_pin).
-- • لو التطبيق بيقرا الصلاحيات من role_permissions بدل perm_overrides، ده هيبان في القياس
--   وهنضبطه بعد أول تجربة (مش هخمّن).
