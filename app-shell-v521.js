/* V521 — بيدي كلاس sh-enter للشريط السفلي (والقائمة الجانبية) لما الشاشة النشطة تتغيّر،
   فالأيقونات تدخل متدرجة مرة واحدة عند التنقل — مش مع كل إعادة رسم. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lastKey = null, timer = null, queued = false;

  function activeKey() {
    var b = document.querySelector('.mnav button.on');
    return b ? (b.getAttribute('aria-label') || b.textContent || '').trim() : '';
  }

  function indexIcons() {
    var side = document.querySelector('.nv-side');
    [document.querySelector('.mnav'), side].forEach(function (root) {
      if (!root) return;
      root.querySelectorAll('.mn-ic, .nv-kid').forEach(function (el, i) {
        el.style.setProperty('--d', i % 8);
      });
    });
  }

  function sync() {
    queued = false;
    indexIcons();
    var k = activeKey();
    if (k === lastKey) return;
    lastKey = k;
    if (reduce) return;
    var nav = document.querySelector('.mnav');
    var side = document.querySelector('.nv-side');
    [nav, side].forEach(function (el) {
      if (!el) return;
      el.classList.remove('sh-enter');
      void el.offsetWidth;
      el.classList.add('sh-enter');
    });
    clearTimeout(timer);
    timer = setTimeout(function () {
      [nav, side].forEach(function (el) { if (el) el.classList.remove('sh-enter'); });
    }, 950);
  }

  function start() {
    sync();
    new MutationObserver(function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(sync);
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
