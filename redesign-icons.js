/* V520 — يلفّ أيقونات شريط التنقل والأزرار السريعة في الشاشة الرئيسية بدايرة ناعمة،
   ويديهم دخول متدرج + نبضة لمس + تنفّس للأيقونة النشطة. بيحترم reduced-motion. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NAV = '#phone-body nav button';
  var TILE = '#phone-body .grid.grid-cols-4 button, #phone-body .grid.grid-cols-4 > div';

  function wrap(svg) {
    if (!svg || svg.parentElement.classList.contains('ic-dot')) return svg && svg.parentElement;
    var d = document.createElement('span');
    d.className = 'ic-dot';
    svg.parentNode.insertBefore(d, svg);
    d.appendChild(svg);
    return d;
  }

  function decorate() {
    var i = 0;
    document.querySelectorAll(NAV).forEach(function (btn) {
      if (btn.dataset.icReady) return;
      btn.dataset.icReady = '1';
      var svg = btn.querySelector('svg');
      var dot = wrap(svg);
      if (!dot) return;
      dot.style.setProperty('--i', i % 6); i++;
      if (!reduce) dot.classList.add('ic-in');
      // الأيقونة النشطة = الزرار اللي فيه مؤشر سفلي بلون اللون الأساسي
      var active = !!btn.querySelector('span[style*="background:var(--p)"],span[style*="background: var(--p)"]');
      if (active) { btn.classList.add('ic-live'); dot.classList.add('ic-shine'); }
      btn.addEventListener('pointerdown', function () {
        if (reduce) return;
        dot.classList.remove('ic-tap'); void dot.offsetWidth; dot.classList.add('ic-tap');
      });
    });
    var j = 0;
    document.querySelectorAll(TILE).forEach(function (el) {
      if (el.dataset.icReady) return;
      el.dataset.icReady = '1';
      var svg = el.querySelector('svg');
      if (!svg) { delete el.dataset.icReady; return; }
      var dot = wrap(svg);
      dot.style.setProperty('--i', j % 8); j++;
      if (!reduce) dot.classList.add('ic-in');
      el.addEventListener('pointerdown', function () {
        if (reduce) return;
        dot.classList.remove('ic-tap'); void dot.offsetWidth; dot.classList.add('ic-tap');
      });
    });
  }

  function start() {
    var root = document.getElementById('phone-body') || document.body;
    decorate();
    new MutationObserver(function () { decorate(); }).observe(root, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
