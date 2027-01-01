/* V458 — لوحات الألوان + سلايدر الترحيب + تحسينات تفاعلية */
(function () {
  'use strict';

  var KEY = 'inv-palette-v458';
  var PAL = ['terracotta', 'emerald', 'sapphire'];
  var NAME = { terracotta: 'تيراكوتا', emerald: 'زمردي', sapphire: 'أزرق' };
  var SW = { terracotta: '#B84A24', emerald: '#0B7A64', sapphire: '#1D4ED8' };
  var SOFT = { terracotta: '#FBECE6', emerald: '#E5F3EF', sapphire: '#EBF1FE' };

  function cur() {
    try { var v = localStorage.getItem(KEY); return PAL.indexOf(v) >= 0 ? v : 'terracotta'; } catch (e) { return 'terracotta'; }
  }

  function paint() {
    var c = cur();
    var list = document.querySelectorAll('.pal-sw');
    for (var i = 0; i < list.length; i++) {
      var on = list[i].getAttribute('data-pal') === c;
      list[i].className = 'pal-sw' + (on ? ' on' : '');
      list[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function setPalette(name, quiet) {
    if (PAL.indexOf(name) < 0) name = 'terracotta';
    document.documentElement.setAttribute('data-palette', name);
    try { localStorage.setItem(KEY, name); } catch (e) {}
    paint();
    if (!quiet) {
      try { if (typeof setMsg === 'function' && typeof okMsg === 'function') setMsg(okMsg('🎨 لون الهوية بقى ' + NAME[name])); } catch (e) {}
    }
  }
  window.setPaletteS = setPalette;
  window.paletteS = cur;

  /* ---------- كارت اللوحة في الإعدادات ---------- */
  function palCard() {
    if (document.getElementById('pal-card')) return;
    var bodies = document.querySelectorAll('.set-sec-body');
    for (var i = 0; i < bodies.length; i++) {
      var seg = bodies[i].querySelector('.theme-seg');
      if (!seg) continue;
      var c = cur();
      var html = '<div id="pal-card" class="pal-card">' +
        '<div style="font-weight:800;font-size:13.5px;margin:0 0 8px">لون الهوية</div>' +
        '<div class="pal-row">';
      for (var k = 0; k < PAL.length; k++) {
        var p = PAL[k];
        html += '<button type="button" class="pal-sw' + (p === c ? ' on' : '') + '" data-pal="' + p + '" aria-pressed="' + (p === c ? 'true' : 'false') + '" onclick="setPaletteS(\'' + p + '\')">' +
          '<i style="background:' + SW[p] + ';box-shadow:inset 0 0 0 1px rgba(0,0,0,.08),0 0 0 3px ' + SOFT[p] + '"></i>' + NAME[p] + '</button>';
      }
      html += '</div><p class="pal-note">التيراكوتا هي هوية التطبيق، والزمردي والأزرق بديلين بضغطة. الاختيار بيتحفظ على الجهاز ده.</p></div>';
      var wrap = document.createElement('div');
      wrap.innerHTML = html;
      var row = seg.parentNode;
      bodies[i].insertBefore(wrap.firstChild, row);
      var note = bodies[i].querySelector('p.small.mut');
      if (note) note.textContent = 'التيراكوتا هي هوية التطبيق، والزمردي والأزرق بديلين بضغطة. الاختيار بيتحفظ على الجهاز ده.';
      var mine = document.getElementById('pal-card').querySelector('.pal-note');
      if (mine && note) mine.style.display = 'none';
      return;
    }
  }

  /* ---------- سلايدر الترحيب ---------- */
  var SLIDES = [
    {
      t: 'قرارك<br>على أرقام',
      s: 'تقارير المبيعات والمخزون والأرباح — من غير ورق ولا حسبة يدوية.',
      tag: 'PDF · Excel',
      body: '<div class="wsl-kpi"><span>صافي الربح</span><b>3,260 ج</b></div>' +
        '<div class="wsl-ring"><svg class="wsl-donut" viewBox="0 0 42 42" aria-hidden="true">' +
        '<circle cx="21" cy="21" r="15.9" fill="none" stroke="var(--accent-soft)" stroke-width="7"></circle>' +
        '<circle cx="21" cy="21" r="15.9" fill="none" stroke="var(--accent-fill,var(--accent))" stroke-width="7" stroke-linecap="round" stroke-dasharray="62 100" stroke-dashoffset="25" transform="rotate(-90 21 21)"></circle>' +
        '<circle cx="21" cy="21" r="15.9" fill="none" stroke="#E59A28" stroke-width="7" stroke-linecap="round" stroke-dasharray="24 100" stroke-dashoffset="-40" transform="rotate(-90 21 21)"></circle>' +
        '</svg><div class="wsl-legend">' +
        '<div><i style="background:var(--accent-fill,var(--accent))"></i>المبيعات<b>12,400 ج</b></div>' +
        '<div><i style="background:#E59A28"></i>المشتريات<b>7,100 ج</b></div>' +
        '<div><i style="background:var(--accent-soft)"></i>المصروفات<b>2,040 ج</b></div></div></div>'
    },
    {
      t: 'إدارة متكاملة..<br>ورؤية أوضح',
      s: 'المبيعات والمخزون والجرد والحسابات وفريق العمل في منظومة واحدة.',
      tag: '٢٧٤ فاتورة جديدة',
      body: '<div class="wsl-kpi"><span>مبيعات اليوم</span><b>8,450 ج</b></div>' +
        '<div class="wsl-bars"><i style="height:38%"></i><i style="height:54%"></i><i style="height:46%"></i><i style="height:60%"></i><i style="height:52%"></i><i style="height:44%"></i><i class="hi" style="height:88%"></i></div>'
    },
    {
      t: 'بيع أسرع<br>بمسحة واحدة',
      s: 'نقطة بيع بالباركود وإدارة للورديات والمرتجعات في شاشة واحدة.',
      tag: 'المخزون اتخصم لوحده',
      body: '<div class="wsl-kpi"><span>زيت 1 لتر</span><b>65 ج</b></div>' +
        '<div style="position:relative;margin-top:10px;padding:12px 10px 6px;border-radius:14px;background:var(--surface-subtle);overflow:hidden">' +
        '<div class="wsl-bc">' + bcBars() + '</div><div class="wsl-scan"></div></div>'
    },
    {
      t: 'جرد دقيق<br>بلا أوراق',
      s: 'العدّ من الهاتف مع توثيق أسباب الفروقات ومحضر جاهز للتوقيع.',
      tag: 'المحضر جاهز للتوقيع',
      body: '<div class="wsl-kpi"><span>اتعدّ</span><b>6 من 9</b></div>' +
        '<div class="wsl-bar"><i style="width:67%"></i></div>' +
        '<div class="wsl-list">' +
        '<div><em>✓</em>كابل USB-C طول 1 متر</div>' +
        '<div><em>✓</em>وحدة تحكم ESP32</div>' +
        '<div><em>✓</em>ليد أبيض 5مم</div></div>'
    }
  ];

  function bcBars() {
    var out = '', widths = [2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 2, 1, 1, 3, 2, 1, 2, 1, 3, 1, 2, 1, 1, 2, 3, 1, 2];
    for (var i = 0; i < widths.length; i++) out += '<i style="height:' + (widths[i] === 1 ? 46 : widths[i] === 2 ? 62 : 78) + '%"></i>';
    return out;
  }

  var wi = 0, wtimer = null;

  function wslGo(i) {
    var n = SLIDES.length;
    wi = ((i % n) + n) % n;
    var box = document.getElementById('wsl-view');
    if (!box) return;
    var cards = box.querySelectorAll('.wsl-s');
    for (var k = 0; k < cards.length; k++) cards[k].className = 'wsl-s' + (k === wi ? ' on' : '');
    var pr = document.querySelectorAll('#wsl-prog i');
    for (var j = 0; j < pr.length; j++) pr[j].className = j <= wi ? 'on' : '';
  }
  window.wslGo = wslGo;
  window.wslStop = function () { wslStop(); };

  function wslTimer() {
    if (wtimer) clearInterval(wtimer);
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    wtimer = setInterval(function () { wslGo(wi + 1); }, 5200);
  }
  function wslStop() { if (wtimer) { clearInterval(wtimer); wtimer = null; } }

  function buildSlider() {
    var hero = document.querySelector('.lp-hero');
    if (!hero || hero.querySelector('.wsl')) return;
    var html = '<div class="wsl" id="wsl">' +
      '<div class="wsl-top"><div class="wsl-logo"><img src="icon-192.png" alt=""></div>' +
      '<button type="button" class="wsl-pill" onclick="setUiLang&&setUiLang(\'en\')">🌐 English</button></div>' +
      '<div class="wsl-prog" id="wsl-prog">';
    for (var i = 0; i < SLIDES.length; i++) html += '<i class="' + (i === 0 ? 'on' : '') + '"></i>';
    html += '</div><div class="wsl-view" id="wsl-view">';
    for (var s = 0; s < SLIDES.length; s++) {
      var sl = SLIDES[s];
      html += '<div class="wsl-s' + (s === 0 ? ' on' : '') + '">' +
        '<h2 class="wsl-h">' + sl.t + '</h2><p class="wsl-p">' + sl.s + '</p>' +
        '<div class="wsl-card">' + sl.body + '<span class="wsl-tag">' + sl.tag + '</span></div></div>';
    }
    html += '</div><div class="wsl-cta">' +
      '<button type="button" class="b1" onclick="wslLogin()">دخول الشركة</button>' +
      '<button type="button" class="b2" onclick="location.href=\'/?code=DEMO\'">جرّب الديمو</button></div>' +
      '<p class="wsl-reg">مندكش حساب؟ <button type="button" onclick="openGateMore&&openGateMore()">سجّل شركتك</button></p>' +
      '</div>';
    var box = document.createElement('div');
    box.innerHTML = html;
    hero.appendChild(box.firstChild);

    var view = document.getElementById('wsl-view');
    var sx = 0, sy = 0, dx = 0, moved = false;
    view.addEventListener('touchstart', function (e) {
      var t = e.touches[0]; sx = t.clientX; sy = t.clientY; dx = 0; moved = false; wslStop();
    }, { passive: true });
    view.addEventListener('touchmove', function (e) {
      var t = e.touches[0]; dx = t.clientX - sx;
      if (Math.abs(dx) > 12) moved = true;
    }, { passive: true });
    view.addEventListener('touchend', function () {
      if (Math.abs(dx) > 42) wslGo(wi + (dx < 0 ? 1 : -1));
      dx = 0; wslTimer();
    }, { passive: true });
    var pr = document.getElementById('wsl-prog');
    pr.addEventListener('click', function (e) {
      var kids = Array.prototype.slice.call(pr.children);
      var idx = kids.indexOf(e.target);
      if (idx >= 0) { wslGo(idx); wslTimer(); }
    });
    wslTimer();
  }

  window.wslLogin = function () {
    var card = document.querySelector('.lp-login-card');
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(function () { var i = document.getElementById('gate-code'); if (i) i.focus({ preventScroll: true }); }, 380);
    }
  };

  /* ---------- إعلانات الغلاف: سحب + لمس ---------- */
  function adsSwipe() {
    var ads = document.getElementById('gate-ads');
    if (!ads || ads.getAttribute('data-swipe') === '1') return;
    ads.setAttribute('data-swipe', '1');
    var sx = 0, sy = 0, dx = 0;
    ads.addEventListener('touchstart', function (e) { var t = e.touches[0]; sx = t.clientX; sy = t.clientY; dx = 0; }, { passive: true });
    ads.addEventListener('touchmove', function (e) { dx = e.touches[0].clientX - sx; }, { passive: true });
    ads.addEventListener('touchend', function () {
      if (Math.abs(dx) < 42) return;
      var dots = ads.querySelectorAll('.gad-dots button');
      var idx = 0;
      for (var i = 0; i < dots.length; i++) if (dots[i].className.indexOf('on') >= 0) idx = i;
      var next = idx + (dx < 0 ? 1 : -1);
      if (next < 0) next = dots.length - 1;
      if (next >= dots.length) next = 0;
      if (typeof window.gateAdGo === 'function') window.gateAdGo(next);
      dx = 0;
    }, { passive: true });
  }

  /* ---------- المراقب ---------- */
  var pending = false;
  function tick() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () {
      pending = false;
      try { buildSlider(); } catch (e) {}
      try { palCard(); } catch (e) {}
      try { adsSwipe(); } catch (e) {}
    });
  }

  function boot() {
    document.documentElement.setAttribute('data-palette', cur());
    tick();
    var mo = new MutationObserver(tick);
    mo.observe(document.body, { childList: true, subtree: true });
    document.addEventListener('click', function () { setTimeout(tick, 60); }, true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
