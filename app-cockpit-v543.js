/* ============================================================
   V543 — الرئيسية cockpit + شجرة الموديولات (واجهة بس، مفيش داتا جديدة)
   • بتحط شريط قيمة + شجرة الموديولات فوق محتوى الرئيسية الحالي.
   • الأرقام اللي بتتعرض محسوبة من اللي التطبيق حاسبه فعلاً؛ اللي لسه
     مش محسوب بيتكتب «—» ومش بنخترع رقم.
   ============================================================ */
(function () {
  var GROUPS = [
    { e: '💰', t: 'المالية', items: [['fin','📑','القوائم المالية'],['acct','📒','دفتر الأستاذ'],['','🧾','الضرائب والفاتورة الإلكترونية',1]] },
    { e: '🔗', t: 'سلسلة الإمداد', items: [['warehouses','🏭','المخازن والأصناف'],['count','🧮','العدّ'],['countday','🗓️','يوم الجرد'],['distribute','🎯','التوزيع']] },
    { e: '🛒', t: 'المبيعات', items: [['pos','🛒','البيع والكاشير'],['shop','🏢','الحسابات والمبيعات'],['custapp','📥','طلبات العملاء']] },
    { e: '📥', t: 'المشتريات', items: [['shop','🚚','الموردين وفواتير الشراء']] },
    { e: '🧑‍💼', t: 'الموارد البشرية', items: [['team','👥','الفريق'],['assets','🗄️','الأصول'],['','🕒','الحضور والمرتبات',1]] },
    { e: '📈', t: 'التقارير والإدارة', items: [['reports-hub','📊','مركز التقارير'],['reports','📋','التقارير'],['analytics','📈','التحليل'],['compare','📊','المقارنة'],['smart','🧠','مدير التشغيل'],['settings','⚙️','الإعدادات']] }
  ];

  function num(v) { var x = Number(v); return isFinite(x) ? x : 0; }
  function fmt(v) { return Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function invValue() {
    try {
      var items = (typeof S !== 'undefined' && S && S.items) ? S.items : [];
      var t = 0;
      items.forEach(function (i) { t += num(i.book_qty) * (num(i.avg_cost) || num(i.cost_price)); });
      return t > 0 ? fmt(t) : '';
    } catch (e) { return ''; }
  }
  function heroVals() {
    try {
      var v = document.getElementById('view');
      if (!v) return [];
      var hero = v.querySelector('.home-hero');
      if (!hero) return [];
      var cells = Array.from(hero.querySelectorAll('div')).filter(function (e) {
        return /font-size:\s*19px/.test(e.getAttribute('style') || '');
      });
      return cells.map(function (e) {
        var fin = e.getAttribute('data-mv-final') || (e.querySelector('[data-mv-final]') || {}).getAttribute?.('data-mv-final');
        if (fin) return fin;
        var m = (e.textContent || '').match(/([\d\u0660-\u0669][\d\u0660-\u0669,.]*)/);
        return m ? m[1] : '';
      });
    } catch (e) { return []; }
  }

  function build() {
    var v = document.getElementById('view');
    if (!v) return;
    var isHome = !!v.querySelector('.home-hero');
    var old = document.getElementById('ckp-v543');
    if (!isHome) { if (old) old.remove(); return; }
    if (old) return;

    var hv = heroVals();
    var sales = hv[0] || '';
    var profit = hv[1] || '';
    var inv = invValue();

    var el = document.createElement('div');
    el.id = 'ckp-v543';
    el.innerHTML =
      '<div class="strip">'
      + '<div class="kpi hero"><span>💎 قيمة المخزون</span><b>' + (inv || '—') + '</b> <small>ج</small><em>' + (inv ? 'بمتوسط التكلفة' : 'لسه مش محسوب') + '</em></div>'
      + '<div class="kpi"><span>مبيعات النهاردة</span><b>' + (sales || '—') + '</b> <small>ج</small></div>'
      + '<div class="kpi"><span>الربح</span><b>' + (profit || '—') + '</b> <small>ج</small></div>'
      + '<div class="kpi pending"><span>كاش وبنك</span><b>—</b> <small>ج</small><em style="color:#a08a74">لسه مش محسوب</em></div>'
      + '</div>'
      + '<div class="tree"><h3>🧩 كل الموديولات <span>دوس على أي موديول</span></h3>'
      + GROUPS.map(function (g) {
          return '<div class="grp"><b><span class="e">' + g.e + '</span>' + g.t + '</b><div class="items">'
            + g.items.map(function (it) {
                var soon = it[3];
                return soon
                  ? '<div class="it soon"><span class="e">' + it[1] + '</span>' + it[2] + '</div>'
                  : '<div class="it" data-tab="' + it[0] + '"><span class="e">' + it[1] + '</span>' + it[2] + '</div>';
              }).join('')
            + '</div></div>';
        }).join('')
      + '</div>';
    el.addEventListener('click', function (ev) {
      var it = ev.target.closest && ev.target.closest('.it[data-tab]');
      if (!it) return;
      try { goTab(it.getAttribute('data-tab')); } catch (e) { }
    });
    v.insertBefore(el, v.firstChild);
  }

  function tick() { try { build(); } catch (e) { } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tick); else tick();
  document.addEventListener('click', function () { setTimeout(tick, 600); }, true);
  new MutationObserver(function () { setTimeout(tick, 300); }).observe(document.body, { childList: true, subtree: true });
})();
