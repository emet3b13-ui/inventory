/* V572 — رسومات شاشة الترحيب: تتحرك لما الشريحة تظهر، وتتفاعل باللمس. أرقام العرض التوضيحي بس. */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  function still() { return reduce && reduce.matches; }
  function fmt(n) { return Math.round(n).toLocaleString('en-US'); }

  /* عدّاد: أول رقم في النص بيطلع من صفر، وباقي النص زي ما هو */
  function countUp(el) {
    var full = el.getAttribute('data-full') || el.textContent;
    el.setAttribute('data-full', full);
    var m = full.match(/\d[\d,]*/);
    if (!m || still()) { el.textContent = full; return; }
    var to = Number(m[0].replace(/,/g, '')), t0 = null, id = (el._id || 0) + 1;
    el._id = id;
    requestAnimationFrame(function step(t) {
      if (el._id !== id) return;
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / 600);
      el.textContent = full.replace(m[0], fmt(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(step);
    });
  }

  function kpi(s, label, value) {
    var a = s.querySelector('.wsl-kpi span'), b = s.querySelector('.wsl-kpi b');
    if (!a || !b) return;
    a.textContent = label; b._id = (b._id || 0) + 1; b.textContent = value;
    b.setAttribute('data-full', value);
  }

  function button(el) {
    el.setAttribute('data-ad', '');
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
  }
  function tap(el, fn) {
    button(el);
    el.addEventListener('click', function () { if (window.wslStop) window.wslStop(); fn(); });
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); } });
  }

  function donut(s) {
    var svg = s.querySelector('.wsl-donut'), rows = s.querySelectorAll('.wsl-legend div');
    if (!svg) return;
    svg.removeAttribute('aria-hidden');
    var arcs = svg.querySelectorAll('circle'), head = s.querySelector('.wsl-kpi span').textContent;
    var total = s.querySelector('.wsl-kpi b').textContent, sel = -1;
    function pick(i) {
      sel = sel === i ? -1 : i;
      svg.classList.toggle('pick', sel === 0 || sel === 1);
      for (var k = 0; k < rows.length; k++) {
        rows[k].classList.toggle('sel', k === sel);
        rows[k].setAttribute('aria-pressed', k === sel ? 'true' : 'false');
        if (arcs[k + 1]) arcs[k + 1].classList.toggle('sel', k === sel);
      }
      if (sel < 0) kpi(s, head, total);
      else kpi(s, rows[sel].childNodes[1].textContent, rows[sel].querySelector('b').textContent);
    }
    Array.prototype.forEach.call(rows, function (r, i) { tap(r, function () { pick(i); }); });
  }

  function bars(s) {
    var list = s.querySelectorAll('.wsl-bars i');
    if (!list.length) return;
    var head = s.querySelector('.wsl-kpi span').textContent, total = s.querySelector('.wsl-kpi b').textContent;
    var top = parseFloat(list[list.length - 1].style.height), sel = -1;
    Array.prototype.forEach.call(list, function (b, i) {
      b.style.setProperty('--i', i);
      var pct = Math.round(parseFloat(b.style.height) / top * 100);
      b.setAttribute('aria-label', 'عمود ' + (i + 1) + ': ' + pct + '٪ من اليوم');
      tap(b, function () {
        sel = sel === i ? -1 : i;
        for (var k = 0; k < list.length; k++) list[k].classList.toggle('sel', k === sel);
        if (sel < 0 || i === list.length - 1) kpi(s, head, total);
        else kpi(s, 'مقارنة بالنهاردة', pct + '٪');
      });
    });
  }

  function scan(s) {
    var bc = s.querySelector('.wsl-bc');
    if (!bc) return;
    var box = bc.parentNode, name = s.querySelector('.wsl-kpi span').textContent;
    var price = Number(s.querySelector('.wsl-kpi b').textContent.replace(/[^\d.]/g, '')), n = 0;
    box.setAttribute('aria-label', 'امسح الباركود');
    tap(box, function () {
      n = n >= 9 ? 1 : n + 1;
      kpi(s, name + ' × ' + n, fmt(price * n) + ' ج');
      bc.classList.add('hit');
      setTimeout(function () { bc.classList.remove('hit'); }, 150);
    });
  }

  function count(s) {
    var rows = s.querySelectorAll('.wsl-list div'), bar = s.querySelector('.wsl-bar i'), b = s.querySelector('.wsl-kpi b');
    if (!rows.length || !bar || !b) return;
    var m = b.textContent.match(/(\d+)\D+(\d+)/);
    if (!m) return;
    var done = Number(m[1]), all = Number(m[2]);
    Array.prototype.forEach.call(rows, function (r, i) {
      r.style.setProperty('--i', i);
      r.setAttribute('aria-pressed', 'true');
      tap(r, function () {
        var off = r.classList.toggle('off');
        r.setAttribute('aria-pressed', off ? 'false' : 'true');
        done += off ? -1 : 1;
        kpi(s, 'اتعدّ', done + ' من ' + all);
        bar.style.width = Math.round(done / all * 100) + '%';
      });
    });
  }

  function play(s) {
    s.classList.remove('go');
    void s.offsetWidth;
    s.classList.add('go');
    var b = s.querySelector('.wsl-kpi b');
    if (b && /ج/.test(b.getAttribute('data-full') || b.textContent)) countUp(b);
  }

  function bind(wsl) {
    wsl.setAttribute('data-adcharts', '1');
    var slides = wsl.querySelectorAll('.wsl-s');
    Array.prototype.forEach.call(slides, function (s) {
      donut(s); bars(s); scan(s); count(s);
      var was = s.classList.contains('on');
      if (was) play(s);
      new MutationObserver(function () {
        var on = s.classList.contains('on');
        if (on && !was) { was = true; play(s); } else if (!on) was = false;
      }).observe(s, { attributes: true, attributeFilter: ['class'] });
    });
  }

  function tick() {
    var w = document.getElementById('wsl');
    if (w && !w.getAttribute('data-adcharts')) bind(w);
  }
  new MutationObserver(tick).observe(document.documentElement, { childList: true, subtree: true });
  tick();
})();
