/* ============================================================
   V557 — رسالة فشل العدّ بقت تفرّق بين حالتين مختلفتين:
   • صلاحية ناقصة  → «مش معاك صلاحية العدّ — كلّم المشرف»
   • جلسة منتهية   → «الجلسة انتهت — سجّل دخولك من جديد»
   قبل كده الاتنين كانوا بيطلعوا نفس رسالة «سجّل دخولك»، وده اللي لبّس العدّادين.
   العدّة بتفضل في الطابور في الحالتين — الإصلاح في الرسالة بس.
   ============================================================ */
(function () {
  function txt(e) { return String((e && e.message) || e || ''); }

  /* V567 — الترتيب كان بيغلط: رسالة السيرفر الحقيقية للصلاحية فيها «سجّل دخولك»،
     فكانت بتتصنّف «الجلسة انتهت». بقى فحص الصلاحية الأول، والجلسة بس لو مفيش صلاحية. */
  var PERM_RE = /صلاحيات غير كافية|صلاحية «العدّ»|صلاحية العد|permission denied|permission|row-level|RLS|not allowed|غير مسموح|مش معاك صلاحية|42501/i;
  var SESSION_RE = /jwt|jwt expired|الجلسة انتهت|جلستك انتهت|جلسة|session|401|تسجيل دخول|سجّل دخولك|سجّل دخول تاني/i;
  function isPermErr(e) { return PERM_RE.test(txt(e)); }
  function isSessionErr(e) {
    var m = txt(e);
    if (isPermErr(e)) return false;
    return SESSION_RE.test(m);
  }

  /* الرسالة اللي بتظهر للعدّاد */
  window.countFailureTextS = function (e) {
    if (isPermErr(e)) return 'مش معاك صلاحية العدّ — كلّم المشرف';
    if (isSessionErr(e)) return 'جلستك انتهت — سجّل دخول تاني بالـPIN (العدّ محفوظ على الجهاز وهيتزامن بعد الدخول)';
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
