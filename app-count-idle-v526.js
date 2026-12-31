/* ============================================================
   V526 — إلغاء الإيقاف التلقائي للجرد بسبب الخمول.
   1) بيلغي idlePauseCheckS نهائيًا: مفيش paused=1 بسبب «توقف العدّ
      أكتر من ربع ساعة»، ومفيش إشعار إيقاف بسببه.
   2) بيسيب إيقاف انتهاء وقت العمل والإيقاف اليدوي زي ما هما.
   3) بيعرض لافتة غير حاجبة عند ١٠ دقايق خمول — عرض بس، مش بتقفل العدّ.
   ============================================================ */
(function () {
  /* (1) تعطيل مسار الإيقاف بسبب الخمول — الدالة الوحيدة اللي بتكتب
     pause_reason «توقف العدّ أكتر من ربع ساعة» */
  window.idlePauseCheckS = function () { return Promise.resolve(false); };

  var IDLE_BANNER_MS = 10 * 60 * 1000;
  var TEST = /[?&]idletest=1/.test(location.search);
  var dismissedAt = 0;

  function lastActivity() {
    try { if (typeof idleLastActivityS === 'function') return Number(idleLastActivityS()) || 0; } catch (e) { }
    return 0;
  }
  function onCountScreen() {
    try { return typeof screenName !== 'undefined' && screenName === 'app' && typeof tab !== 'undefined' && tab === 'count'; } catch (e) { return false; }
  }
  function banner() {
    var el = document.getElementById('idle-banner-v526');
    if (!el) {
      el = document.createElement('div');
      el.id = 'idle-banner-v526';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      el.innerHTML = '<span class="ib-ic">🕐</span><span class="ib-tx">العدّ واقف من ١٠ دقايق — مفيش حاجة اتقفلت، كمّل لما تكون جاهز.</span>'
        + '<button type="button" class="ib-x" aria-label="إخفاء التنبيه">✕</button>';
      el.querySelector('.ib-x').addEventListener('click', function () {
        dismissedAt = Date.now();
        el.remove();
      });
      document.body.appendChild(el);
    }
    return el;
  }
  var openedAt = 0, wasOn = false;
  function tick() {
    var onNow = onCountScreen();
    if (!onNow) { openedAt = 0; wasOn = false; var e0 = document.getElementById('idle-banner-v526'); if (e0) e0.remove(); return; }
    if (!wasOn) { wasOn = true; openedAt = Date.now(); }
    var last = lastActivity();
    // الخمول = من آخر عدّة أو من لحظة فتح الشاشة، أيهما أحدث — عشان اللافتة ما تظهرش أول ما يفتح
    var since = Math.max(Number(last) || 0, openedAt);
    var idle = TEST ? IDLE_BANNER_MS + 60000 : (Date.now() - since);
    if (idle < IDLE_BANNER_MS || (dismissedAt && Date.now() - dismissedAt < 30 * 60000)) {
      var b0 = document.getElementById('idle-banner-v526');
      if (b0) b0.remove();
      return;
    }
    banner();
  }
  function start() {
    setInterval(tick, 10000);
    setTimeout(tick, 2500);
    document.addEventListener('click', function () { setTimeout(tick, 700); }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
