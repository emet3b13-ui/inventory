/* V522 — بيحط كلاسات الشاشة الرئيسية على عناصرها بس (هيرو الأرقام، التحية، كروت التنبيهات)
   عشان قواعد CSS ما تلمسش أي شاشة تانية. بيراقب الصفحة كلها لأن #view بيتستبدل عند كل رسم. */
(function () {
  var queued = false;
  function mark() {
    queued = false;
    var view = document.getElementById('view');
    if (!view) return;
    var cards = view.querySelectorAll('.v96-card'), hero = null, i;
    for (i = 0; i < cards.length; i++) {
      var t = cards[i].textContent || '';
      if (t.indexOf('مبيعات النهاردة') >= 0 && t.indexOf('فواتير') >= 0) { hero = cards[i]; break; }
    }
    if (!hero) { view.classList.remove('home-v522'); return; }
    view.classList.add('home-v522');
    hero.classList.add('home-hero');
    var greet = hero.previousElementSibling;
    while (greet && greet.tagName === 'STYLE') greet = greet.previousElementSibling;
    if (greet) greet.classList.add('home-greet');
    var lg = document.querySelector('header.top img.logo');
    if (lg && lg.getAttribute('src') !== 'redesign-logo.png') lg.setAttribute('src', 'redesign-logo.png');
    for (i = 0; i < cards.length; i++) {
      if (cards[i] !== hero && cards[i].querySelector('button')) cards[i].classList.add('home-row');
    }
  }
  function kick() { if (queued) return; queued = true; requestAnimationFrame(mark); }
  function start() {
    mark();
    new MutationObserver(kick).observe(document.body, { childList: true, subtree: true });
    var tries = 0, t = setInterval(function () { kick(); if (++tries > 20) clearInterval(t); }, 400);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
