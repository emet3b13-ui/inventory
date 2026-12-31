/* ============================================================
   V562 — البوب أب الترحيبية (تصميم محمود: أيقونة + عنوان + 3 سطور + 3 نقط + «يلا نبدأ»)
   • بتظهر أول فتح بس لكل شركة: inv-welcome-seen-<companyId>
   • ليها مدخل في الإعدادات لإعادة عرضها.
   • صفر كتابة على السيرفر (العلامة على الجهاز).
   • ملاحظة: لو المطلوب يبقى الترحيب مربوط بالحساب مش بالجهاز، ينفع ينقل لـ
     company_settings.settings.welcome (قراءة-تعديل-كتابة على المفتاح ده لوحده + ملف رجوع).
   ============================================================ */
(function () {
  var IC = {
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.2l1.9 5.2 5.2 1.9-5.2 1.9L12 17.4l-1.9-5.2L4.9 10.3l5.2-1.9L12 3.2Z"/><path d="M18.6 16.2l.8 2.1 2.1.8-2.1.8-.8 2.1-.8-2.1-2.1-.8 2.1-.8.8-2.1Z"/></svg>',
    gem: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5 20 9l-8 11L4 9l8-5.5Z"/><path d="M4 9h16M9.5 9 12 20M14.5 9 12 20"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="9.5" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/><path d="M3 4h2.2l2.3 10.2h11L21 7H6"/></svg>',
    offline: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18.5h10a3.5 3.5 0 0 0 .4-7 5 5 0 0 0-9.6-1.3A3.6 3.6 0 0 0 7 18.5Z"/><path d="M4 4l16 16"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="M11 6l-6 6 6 6"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9a6 6 0 1 1 12 0c0 4 1.5 5 1.5 5H4.5S6 13 6 9Z"/><path d="M10 18a2 2 0 0 0 4 0"/></svg>'
  };
  function cid() { try { return (typeof S !== 'undefined' && S && S.company) ? S.company.id : 0; } catch (e) { return 0; } }
  function key() { return 'inv-welcome-seen-' + cid(); }
  function seen() { try { return localStorage.getItem(key()) === '1'; } catch (e) { return true; } }
  function markSeen() { try { localStorage.setItem(key(), '1'); } catch (e) { } }
  function name() {
    var n = '';
    try { if (typeof me !== 'undefined' && me && me.name) n = me.name; } catch (e) { }
    if (!n) { try { n = localStorage.getItem('inv-user') || ''; } catch (e) { } }
    n = String(n).trim().split(/\s+/)[0] || '';
    return n;
  }

  function popHTML() {
    var n = name();
    return '<div id="wlc-shade"></div><div id="wlc-pop" role="dialog" aria-modal="true" aria-label="ترحيب">'
      + '<div class="wlc-big">' + IC.spark + '</div>'
      + '<h2>' + (n ? 'أهلاً يا ' + n : 'أهلاً بيك') + '</h2>'
      + '<p class="wlc-sub">3 حاجات بس وتكون عارف محلك كله</p>'
      + '<div class="wlc-li"><div class="wlc-ic">' + IC.gem + '</div><div><b>قيمة مخزونك في وش الشاشة</b><span>مع الكاش والبنك والمستحقات</span></div></div>'
      + '<div class="wlc-li"><div class="wlc-ic">' + IC.cart + '</div><div><b>الكاشير بيفتح في ثانية</b><span>بيع وطباعة وتحصيل</span></div></div>'
      + '<div class="wlc-li"><div class="wlc-ic">' + IC.offline + '</div><div><b>العدّ بيحفظ حتى لو النت قطع</b><span>ومش بيرجع يتطلب تاني</span></div></div>'
      + '<div class="wlc-dots"><i class="on"></i><i></i><i></i></div>'
      + '<button class="wlc-go" id="wlc-go">يلا نبدأ ' + IC.arrow + '</button>'
      + '<div class="wlc-skip">تقدر تشوفها تاني من الإعدادات</div>'
      + '</div>';
  }

  function show() {
    if (document.getElementById('wlc-pop')) return;
    var d = document.createElement('div');
    d.innerHTML = popHTML();
    document.body.appendChild(d.firstChild);
    document.body.appendChild(d.firstChild);
    var close = function () {
      markSeen();
      var a = document.getElementById('wlc-pop'), b = document.getElementById('wlc-shade');
      if (a) a.remove(); if (b) b.remove();
    };
    document.getElementById('wlc-go').addEventListener('click', close);
    document.getElementById('wlc-shade').addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  /* مدخل الإعدادات: يعيد العرض */
  function settingsRow() {
    var v = document.getElementById('view'); if (!v) return;
    var isSettings = false;
    try { isSettings = (typeof tab !== 'undefined' && tab === 'settings'); } catch (e) { }
    if (!isSettings) return;
    if (document.getElementById('wlc-set')) return;
    var d = document.createElement('div');
    d.id = 'wlc-set';
    d.innerHTML = '<div class="wlc-sic">' + IC.bell + '</div>'
      + '<div class="wlc-tx"><b>رسالة الترحيب</b><span>شوفها تاني في أي وقت</span></div>'
      + '<button id="wlc-again">شوفها تاني</button>';
    v.insertBefore(d, v.firstChild);
    d.querySelector('#wlc-again').addEventListener('click', function () { show(); });
  }

  function tick() {
    try {
      var v = document.getElementById('view');
      if (!v) return;
      var isHome = !!v.querySelector('.home-hero');
      if (isHome && !seen() && cid()) show();
      settingsRow();
    } catch (e) { }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tick); else tick();
  document.addEventListener('click', function () { setTimeout(tick, 700); }, true);
  new MutationObserver(function () { setTimeout(tick, 300); }).observe(document.body, { childList: true, subtree: true });
})();
