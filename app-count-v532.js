/* V532 — كلاس .count-v532 على #view في شاشة العدّ بس. */
(function () {
  function mark() {
    var v = document.getElementById('view');
    if (!v) return;
    var isCount = !!(v.querySelector('.cm-top') || v.querySelector('.cnt-go') || v.querySelector('.ccb-inp'));
    v.classList.toggle('count-v532', isCount);
  }
  function start() {
    mark();
    new MutationObserver(function () { requestAnimationFrame(mark); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
