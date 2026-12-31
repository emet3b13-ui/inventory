/* ============================================================
   V557 — رسالة فشل العدّ بقت تفرّق بين حالتين مختلفتين:
   • صلاحية ناقصة  → «مش معاك صلاحية العدّ — كلّم المشرف»
   • جلسة منتهية   → «الجلسة انتهت — سجّل دخولك من جديد»
   قبل كده الاتنين كانوا بيطلعوا نفس رسالة «سجّل دخولك»، وده اللي لبّس العدّادين.
   العدّة بتفضل في الطابور في الحالتين — الإصلاح في الرسالة بس.
   ============================================================ */
(function () {
  function txt(e) { return String((e && e.message) || e || ''); }

  function isSessionErr(e) {
    var m = txt(e);
    return /jwt|jwt expired|جلسة|session|401|تسجيل دخول|سجّل دخولك/i.test(m);
  }
  function isPermErr(e) {
    var m = txt(e);
    if (isSessionErr(e)) return false;
    return /صلاحيات غير كافية|permission denied|permission|row-level|RLS|not allowed|غير مسموح|مش معاك صلاحية/i.test(m);
  }

  /* الرسالة اللي بتظهر للعدّاد */
  window.countFailureTextS = function (e) {
    if (isPermErr(e)) return 'مش معاك صلاحية العدّ — كلّم المشرف';
    if (isSessionErr(e)) return 'الجلسة انتهت — سجّل دخولك من جديد (العدّ محفوظ على الجهاز)';
    var m = txt(e);
    return m || 'سبب الرفض غير متاح من السيرفر';
  };

  /* أي فشل صلاحية مش «جلسة بايظة» — عشان ما يتعاملش كإنه تسجيل خروج */
  var origIsAuthErr = window.isAuthErr;
  if (typeof origIsAuthErr === 'function') {
    window.isAuthErr = function (e) {
      if (isPermErr(e)) return false;      /* صلاحية ناقصة: مش مشكلة جلسة */
      return origIsAuthErr(e);
    };
  }
  window.isPermErrV557 = isPermErr;
  window.isSessionErrV557 = isSessionErr;
})();
