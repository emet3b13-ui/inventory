/* V533 — كلاس .reports-v533 على #view في شاشة التقارير بس. */
(function () {
  function mark() {
    var v = document.getElementById('view');
    if (!v) return;
    var isRep = !!(v.querySelector('.hb-seg') || v.querySelector('.mv-card') || v.querySelector('.shop2-chips'));
    v.classList.toggle('reports-v533', isRep);
  }
  function start() {
    mark();
    new MutationObserver(function () { requestAnimationFrame(mark); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
