/* V522 — بيحط كلاسات الشاشة الرئيسية على عناصرها بس (هيرو الأرقام، التحية، كروت التنبيهات)
   عشان قواعد CSS ما تلمسش أي شاشة تانية. */
(function () {
  function mark() {
    var view = document.getElementById('view');
    if (!view) return;
    var cards = view.querySelectorAll('.v96-card');
    var hero = null;
    for (var i = 0; i < cards.length; i++) {
      var t = cards[i].textContent || '';
      if (t.indexOf('مبيعات النهاردة') >= 0 && t.indexOf('فواتير') >= 0) { hero = cards[i]; break; }
    }
    if (!hero) { view.classList.remove('home-v522'); return; }
    view.classList.add('home-v522');
    hero.classList.add('home-hero');
    var greet = hero.previousElementSibling;
    while (greet && greet.tagName === 'STYLE') greet = greet.previousElementSibling;
    if (greet && (greet.textContent || '').indexOf('الخميس') + (greet.textContent || '').indexOf('الجمعة') + (greet.textContent || '').indexOf('السبت') > -3) greet.classList.add('home-greet');
    else if (greet) greet.classList.add('home-greet');
    for (var j = 0; j < cards.length; j++) {
      if (cards[j] !== hero && cards[j].querySelector('button')) cards[j].classList.add('home-row');
    }
  }
  function start() {
    mark();
    var view = document.getElementById('view');
    if (view) new MutationObserver(function () { mark(); }).observe(view, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
