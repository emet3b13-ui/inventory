/* V516 — باليتة واحدة: أيقونة صغيرة تفتح اختيار اللوحات وتقفل لوحدها بعد الاختيار.
   وبيلوّن اللوجو مع اللوحة (نسخة ملونة لكل لوحة، والأبيض جوه اللوجو بيفضل أبيض). */
(function () {
  var PALS = [['emerald', 'زمردي'], ['sapphire', 'ياقوتي'], ['terracotta', 'تيراكوتا']];
  var LOGO = { emerald: 'redesign-logo-emerald.png', sapphire: 'redesign-logo-sapphire.png', terracotta: 'redesign-logo.png' };
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">' +
    '<circle cx="12" cy="12" r="8.4"/>' +
    '<circle cx="9" cy="9.6" r="1.25" fill="currentColor" stroke="none"/>' +
    '<circle cx="15" cy="9.6" r="1.25" fill="currentColor" stroke="none"/>' +
    '<circle cx="12" cy="15" r="1.25" fill="currentColor" stroke="none"/></svg>';

  function current() {
    var a = document.documentElement.getAttribute('data-palette');
    if (a) return a;
    try { if (typeof state !== 'undefined' && state.palette) return state.palette; } catch (e) {}
    var t = document.querySelector('.app-theme[data-palette]');
    return (t && t.getAttribute('data-palette')) || 'emerald';
  }

  /* اللوجو: نفس الملف بيلبدّل لنسخة اللوحة */
  function syncLogos() {
    var want = LOGO[current()] || LOGO.emerald;
    var imgs = document.querySelectorAll('img[src*="redesign-logo"]');
    for (var i = 0; i < imgs.length; i++) {
      var s = imgs[i].getAttribute('src') || '';
      if (s.indexOf(want) === -1) imgs[i].setAttribute('src', want);
    }
  }

  var pop, btns = [];
  function paint() {
    var cur = current();
    if (pop) {
      pop.querySelectorAll('[data-pal]').forEach(function (b) {
        b.classList.toggle('on', b.dataset.pal === cur);
      });
    }
    syncLogos();
  }
  function apply(p) {
    if (typeof window.setMobilePalette === 'function') window.setMobilePalette(p);
    else if (typeof window.setPalette === 'function') window.setPalette(p);
    document.documentElement.setAttribute('data-palette', p);
    try { localStorage.setItem('inv-palette-v500', p); } catch (e) {}
    paint();
  }
  function close() { if (pop) pop.classList.remove('on'); }
  function open(btn) {
    if (!pop) return;
    pop.classList.add('on');
    var r = btn.getBoundingClientRect();
    var pw = pop.offsetWidth, ph = pop.offsetHeight;
    var left = r.left + r.width / 2 - pw / 2;
    left = Math.max(8, Math.min(left, window.innerWidth - pw - 8));
    var top = r.bottom + 8;
    if (top + ph > window.innerHeight - 8) top = Math.max(8, r.top - ph - 8);
    pop.style.left = left + 'px';
    pop.style.top = top + 'px';
    paint();
  }

  function build() {
    pop = document.createElement('div');
    pop.className = 'pl-pop';
    pop.innerHTML = PALS.map(function (p) {
      return '<button type="button" data-pal="' + p[0] + '"><span class="sw" style="background:' +
        (p[0] === 'emerald' ? '#0B7A64' : p[0] === 'sapphire' ? '#1D4ED8' : '#B84A24') +
        '"></span>' + p[1] + '<span class="ck">✓</span></button>';
    }).join('');
    document.body.appendChild(pop);
    pop.addEventListener('click', function (e) {
      var b = e.target.closest('[data-pal]');
      if (!b) return;
      apply(b.dataset.pal);
      close();
    });
    document.addEventListener('click', function (e) {
      if (!pop.classList.contains('on')) return;
      if (e.target.closest('.pl-pop') || e.target.closest('.pl-btn')) return;
      close();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
  }

  function mount(container) {
    if (!container || container.querySelector('.pl-btn')) return;
    container.classList.add('pl-has-pal');
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'pl-btn'; b.setAttribute('aria-label', 'اللوحة');
    b.innerHTML = ICON + '<span class="pl-dot"></span>';
    b.addEventListener('click', function (e) { e.stopPropagation(); if (pop.classList.contains('on')) close(); else open(b); });
    container.appendChild(b);
    btns.push(b);
  }

  function start() {
    build();
    mount(document.querySelector('.r5-mobilebar'));
    mount(document.querySelector('.r5-pals'));
    paint();
    new MutationObserver(function () { syncLogos(); }).observe(document.getElementById('phone-body') || document.body, { childList: true, subtree: true });
    new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['data-palette'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
