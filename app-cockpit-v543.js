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


  var CB = null;
  function loadCashBank() {
    if (CB && CB.cash) return;
    CB = { cash: '', bank: '', note: '' };
    try {
      var s = JSON.parse(localStorage.getItem('inv-session-token') || '{}') || {};
      if (s.token && typeof CFG !== 'undefined' && CFG.SUPABASE_URL) {
        fetch(CFG.SUPABASE_URL + '/rest/v1/rpc/pro_cash_bank', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', apikey: CFG.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + CFG.SUPABASE_ANON_KEY, 'x-member-token': s.token, 'x-company-code': s.code || '' },
          body: '{}'
        }).then(function (r) { return r.json(); }).then(function (d) {
          if (d && typeof d.cash === 'number') {
            CB = { cash: fmt(d.cash), bank: fmt(d.bank_movement || 0), note: 'من الورديات' };
          } else { CB = null; localCashBank(); }
          var o1 = document.getElementById('ckp-v543'); if (o1) o1.remove();
          tick();
        }).catch(function () { CB = null; localCashBank(); var o2 = document.getElementById('ckp-v543'); if (o2) o2.remove(); tick(); });
      } else {
        localCashBank();
      }
    } catch (e) { window.__ckpErr = String((e && e.message) || e); }
  }
  function localCashBank() {
    try {
      {
        var ldb = JSON.parse(localStorage.getItem('inv-local-db-v1') || 'null');
        if (ldb && ldb.tables) {
          var t = ldb.tables, cash = 0, bank = 0, now = Date.now();
          (t.shop_shifts || []).forEach(function (sh) {
            var closed = sh.closed_at ? Number(sh.closed_at) : 0;
            if (!closed || closed > now - 86400000) {
              cash += closed
                ? (Number(sh.counted_cash) || Number(sh.expected_cash) || 0)
                : (Number(sh.opening_cash) || 0) + (Number(sh.sales_cash) || 0) - (Number(sh.purchases_cash) || 0) - (Number(sh.expenses_total) || 0) + (Number(sh.payments_in) || 0) - (Number(sh.payments_out) || 0);
            }
          });
          var accIds = {};
          (t.collection_accounts || []).forEach(function (a) { accIds[a.id] = 1; });
          (t.shop_payments || []).forEach(function (p) { if (p.collection_account_id && accIds[p.collection_account_id]) bank += Number(p.amount) || 0; });
          CB = { cash: fmt(cash), bank: fmt(bank), note: 'من الورديات' };
        }
      }
    } catch (e) { window.__ckpErr2 = String((e && e.message) || e); }
  }

  function build() {
    try { window.__ckpCB = CB; } catch (e) { }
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
      + '<div class="kpi"><span>كاش (من الورديات)</span><b>' + (CB && CB.cash ? CB.cash : '—') + '</b> <small>ج</small></div>'
      + '<div class="kpi pending"><span>حركة البنك</span><b>' + (CB && CB.bank ? CB.bank : '—') + '</b> <small>ج</small><em style="color:#a08a74">صافي حركة، مش رصيد</em></div>'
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

  function tick() { try { loadCashBank(); build(); } catch (e) { } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tick); else tick();
  document.addEventListener('click', function () { setTimeout(tick, 600); }, true);
  new MutationObserver(function () { setTimeout(tick, 300); }).observe(document.body, { childList: true, subtree: true });
})();
