/* V531 — بيدّي #view كلاس .pos-v531 في شاشة البيع بس، عشان التنسيق ما يلمسش أي شاشة تانية. */
(function () {
  function mark() {
    var v = document.getElementById('view');
    if (!v) return;
    var isPos = !!(v.querySelector('.v96-pay') || v.querySelector('.v96-lines') || v.querySelector('.v96-cta'));
    v.classList.toggle('pos-v531', isPos);
  }
  function start() {
    mark();
    new MutationObserver(function () { requestAnimationFrame(mark); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
