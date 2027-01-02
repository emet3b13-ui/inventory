/* ============================================================
   V558 — الرئيسية cockpit على تصميم محمود (بديل V543، نفس فكرة الأرقام المحسوبة):
   • هيرو كبير (قيمة المخزون) + ٤ كروت + «محتاج تصرف» + كارت تذكير + شجرة الموديولات.
   • الأرقام كلها من اللي التطبيق حاسبه فعلاً؛ اللي مش محسوب «—» ومش بنخترع رقم.
   • التذكيرات: مخزّنة على الجهاز (inv-reminders-<companyId>) — صفر كتابة على السيرفر.
   ============================================================ */
(function () {
  var GROUPS = [
    { e: '💰', t: 'المالية', items: [['fin','📑','القوائم المالية'],['acct','📒','دفتر الأستاذ'],['','🧾','الضرائب والفاتورة الإلكترونية',1]] },
    { e: '🔗', t: 'سلسلة الإمداد', items: [['warehouses','🏭','المخازن والأصناف'],['count','🧮','العدّ'],['countday','🗓️','يوم الجرد'],['distribute','🎯','التوزيع']] },
    { e: '🛒', t: 'المبيعات', items: [['pos','🛒','البيع والكاشير'],['shop','🏢','الحسابات والمبيعات'],['','📥','طلبات العملاء',1]] },
    { e: '📥', t: 'المشتريات', items: [['shop','🚚','الموردين وفواتير الشراء']] },
    { e: '🧑‍💼', t: 'الموارد البشرية', items: [['team','👥','الفريق'],['assets','🗄️','الأصول'],['','🕒','الحضور والمرتبات',1]] },
    { e: '📈', t: 'التقارير والإدارة', items: [['reports-hub','📊','مركز التقارير'],['reports','📋','التقارير'],['analytics','📈','التحليل'],['compare','📊','المقارنة'],['smart','🧠','مدير التشغيل'],['settings','⚙️','الإعدادات']] }
  ];
  var REM_TYPES = [
    { id: 'count', e: '🧮', t: 'جرد أسبوعي', k: 'كل ٧ أيام' },
    { id: 'invoice', e: '🧾', t: 'فاتورة مورد', k: 'قبل الاستحقاق بيوم' },
    { id: 'expiry', e: '⏳', t: 'صلاحية منتج', k: 'قبل الانتهاء بشهر' }
  ];

  function num(v) { var x = Number(v); return isFinite(x) ? x : 0; }
  function fmt(v) { return Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function tabName() { try { return (typeof tab !== 'undefined') ? String(tab) : ''; } catch (e) { return ''; } }
  function isRealHome(v) { return tabName() === 'home' && !!v && !v.querySelector('.home-hero'); }
  /* الرئيسية القديمة فيها تكرار مع الكوكبيت — بنخفي التكرار بس، وأي حاجة ليها قيمة بتفضل */
  function tidyHome(v) {
    if (!isRealHome(v)) return;
    Array.prototype.slice.call(v.children).forEach(function (e) {
      if (e.id === 'ckp-v558') return;
      var t = e.innerText || '';
      var hide = false;
      if (e.classList.contains('card') && /النهاردة/.test(t) && /مبيعات/.test(t) && /الدرج/.test(t)) hide = true;      /* أرقامها في الـ4 كروت */
      if (e.classList.contains('rowflex') && /محتاج منك حاجة/.test(t)) hide = true;                                     /* بديلها «محتاج تصرف» */
      if (e.classList.contains('card') && /مفيش أصناف خلصت/.test(t)) hide = true;                                       /* مكرر */
      if (e.classList.contains('card') && /الوردية مفتوحة النهاردة/.test(t)) hide = true;                               /* مكرر */
      if (hide) { e.style.display = 'none'; e.setAttribute('data-ckp-hide', '1'); }
    });
  }
  function compId() { try { return (typeof S !== 'undefined' && S && S.company) ? S.company.id : 0; } catch (e) { return 0; } }
  function items() { try { return (typeof S !== 'undefined' && S && S.items) ? S.items : []; } catch (e) { return []; } }

  function invValue() {
    var t = 0;
    items().forEach(function (i) { t += num(i.book_qty) * (num(i.avg_cost) || num(i.cost_price)); });
    return t > 0 ? fmt(t) : '';
  }
  function heroVals() {
    try {
      var v = document.getElementById('view'); if (!v) return [];
      var hero = v.querySelector('.home-hero');
      if (!hero) {
        hero = Array.prototype.filter.call(v.children, function (e) {
          var t = e.innerText || '';
          return e.classList.contains('card') && /النهاردة/.test(t) && /مبيعات/.test(t) && /الربح/.test(t);
        })[0];
      }
      if (!hero) return [];
      var cells = Array.prototype.filter.call(hero.querySelectorAll('div'), function (e) {
        return /font-size:\s*19px/.test(e.getAttribute('style') || '');
      });
      return cells.map(function (e) {
        var fin = e.getAttribute('data-mv-final') || (e.querySelector('[data-mv-final]') || {}).getAttribute && (e.querySelector('[data-mv-final]') || {}).getAttribute('data-mv-final');
        if (fin) return fin;
        var m = (e.textContent || '').match(/([\d\u0660-\u0669][\d\u0660-\u0669,.]*)/);
        return m ? m[1] : '';
      });
    } catch (e) { return []; }
  }

  /* ===== كاش + بنك ===== */
  /* V622 — داتا الديمو المحلية (inv-local-db-v1) ممنوعة على أي شركة حقيقية.
     القراءة مسموحة بس لما LOCAL_DEMO === true والشركة المحلية 777001. */
  function demoCtx() {
    try {
      if (typeof LOCAL_DEMO === 'undefined' || LOCAL_DEMO !== true) return false;
      var cid = (typeof LOCAL_COMPANY_ID !== 'undefined') ? Number(LOCAL_COMPANY_ID) : 777001;
      return cid === 777001 && compId() === 777001;
    } catch (e) { return false; }
  }
  /* عزل أي داتا ديمو متسجلة على نفس المفتاح — من غير لمس داتا أي شركة حقيقية */
  var purgeDone = false;
  function purgeDemoLeak() {
    if (purgeDone) return;
    try {
      if (demoCtx()) return;
      purgeDone = true;
      var raw = localStorage.getItem('inv-local-db-v1');
      if (!raw) return;
      var db = JSON.parse(raw); if (!db || !db.tables) return;
      var changed = false, DEMO_ID = 777001;
      Object.keys(db.tables).forEach(function (k) {
        var arr = db.tables[k]; if (!Array.isArray(arr)) return;
        var keep = arr.filter(function (r) {
          if (!r || typeof r !== 'object') return true;
          if (k === 'companies') return Number(r.id) !== DEMO_ID;
          var cid = Number(r.company_id != null ? r.company_id : (r.companyId != null ? r.companyId : NaN));
          return cid !== DEMO_ID;
        });
        if (keep.length !== arr.length) { db.tables[k] = keep; changed = true; }
      });
      if (changed) localStorage.setItem('inv-local-db-v1', JSON.stringify(db));
    } catch (e) { }
  }
  var CB = null;
  function loadCashBank() {
    var cid = compId();
    if (CB && CB.cid === cid && CB.cash) return;   /* V623 — رقم شركة تانية ما يتعرضش */
    CB = { cash: '', bank: '', cid: cid };
    try {
      var s = JSON.parse(localStorage.getItem('inv-session-token') || '{}') || {};
      if (s.token && typeof CFG !== 'undefined' && CFG.SUPABASE_URL) {
        fetch(CFG.SUPABASE_URL + '/rest/v1/rpc/pro_cash_bank', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', apikey: CFG.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + CFG.SUPABASE_ANON_KEY, 'x-member-token': s.token, 'x-company-code': s.code || '' },
          body: '{}'
        }).then(function (r) { return r.json(); }).then(function (d) {
          if (d && typeof d.cash === 'number') { CB = { cash: fmt(d.cash), bank: fmt(d.bank_movement || 0) }; }
          else { CB = null; localCashBank(); }
          tick();
        }).catch(function () { CB = null; localCashBank(); tick(); });
      } else { localCashBank(); }
    } catch (e) { }
  }
  function localCashBank() {
    var cid = compId();
    if (!demoCtx()) { CB = { cash: '', bank: '', unknown: true, cid: cid }; return; }
    try {
      var ldb = JSON.parse(localStorage.getItem('inv-local-db-v1') || 'null');
      if (ldb && ldb.tables) {
        var t = ldb.tables, cash = 0, bank = 0, now = Date.now();
        (t.shop_shifts || []).forEach(function (sh) {
          var closed = sh.closed_at ? Number(sh.closed_at) : 0;
          if (!closed || closed > now - 86400000) {
            cash += closed ? (Number(sh.counted_cash) || Number(sh.expected_cash) || 0)
              : (Number(sh.opening_cash) || 0) + (Number(sh.sales_cash) || 0) - (Number(sh.purchases_cash) || 0) - (Number(sh.expenses_total) || 0) + (Number(sh.payments_in) || 0) - (Number(sh.payments_out) || 0);
          }
        });
        var accIds = {};
        (t.collection_accounts || []).forEach(function (a) { accIds[a.id] = 1; });
        (t.shop_payments || []).forEach(function (p) { if (p.collection_account_id && accIds[p.collection_account_id]) bank += Number(p.amount) || 0; });
        CB = { cash: fmt(cash), bank: fmt(bank), cid: cid };
      }
    } catch (e) { }
  }

  /* ===== محتاج تصرف (من داتا موجودة، مفيش اختراع) ===== */
  function lowItems() {
    return items().filter(function (i) {
      var m = num(i.min_qty);
      return m > 0 && num(i.book_qty) <= m;
    });
  }
  function dueInvoices() {
    try {
      var docs = (typeof S !== 'undefined' && S && (S.invoices || S.shopDocuments)) ? (S.invoices || S.shopDocuments) : [];
      var lim = Date.now() + 7 * 864e5;
      return docs.filter(function (v) {
        if (!v) return false;
        var kind = String(v.kind || v.type || '').toLowerCase();
        if (kind && kind.indexOf('purch') < 0) return false;
        if (String(v.status || '') === 'void' || String(v.status || '') === 'cancelled') return false;
        var d = v.due_date;
        if (!d) return false;
        var t = typeof d === 'number' ? d : Date.parse(d);
        if (!isFinite(t)) return false;
        var paid = num(v.paid_amount) || num(v.paid) || num(v.paid_total);
        var rem = num(v.total) - paid;
        return rem > 0.5 && t <= lim;
      });
    } catch (e) { return []; }
  }
  function openShift() {
    try {
      if (typeof shopOpenShiftS === 'function') { var sh = shopOpenShiftS(); return sh ? [sh] : []; }
    } catch (e) { }
    return [];
  }

  /* ===== تذكيرات على الجهاز =====
     ملاحظة مؤقتة: محفوظة في localStorage بمفتاح inv-reminders-<companyId>.
     المطلوب بعدين: تتنقل لـ company_settings.settings.reminders بقراءة-تعديل-كتابة
     على المفتاح لوحده (من غير لمس باقي settings) + ملف رجوع قبل النشر. */
  function remKey() { return 'inv-reminders-' + compId(); }
  function remGet() { try { var a = JSON.parse(localStorage.getItem(remKey()) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function remSet(a) { try { localStorage.setItem(remKey(), JSON.stringify(a)); } catch (e) { } }

  function openRemModal() {
    var cur = remGet().map(function (r) { return r.id; });
    var box = document.createElement('div');
    box.id = 'ckp-rem-modal';
    box.innerHTML = '<div class="ckp-box"><h4>⏰ حدّد تذكير</h4><p>التنبيه يظهر على الرئيسية في وقته. محفوظ على الجهاز ده.</p>'
      + REM_TYPES.map(function (r) {
          return '<div class="ckp-opt' + (cur.indexOf(r.id) >= 0 ? ' on' : '') + '" data-id="' + r.id + '"><span>' + r.e + '</span>' + r.t + '<span class="ckp-k">' + r.k + '</span></div>';
        }).join('')
      + '<div class="ckp-btns"><button class="ckp-cancel">إلغاء</button><button class="ckp-save">حفظ</button></div></div>';
    document.body.appendChild(box);
    box.addEventListener('click', function (ev) {
      if (ev.target === box || ev.target.closest('.ckp-cancel')) { box.remove(); return; }
      var opt = ev.target.closest('.ckp-opt');
      if (opt) { opt.classList.toggle('on'); return; }
      if (ev.target.closest('.ckp-save')) {
        var picked = Array.prototype.map.call(box.querySelectorAll('.ckp-opt.on'), function (o) { return o.getAttribute('data-id'); });
        remSet(picked.map(function (id) { var d = REM_TYPES.filter(function (x) { return x.id === id; })[0]; return { id: id, t: d.t, at: Date.now() }; }));
        box.remove();
        var o = document.getElementById('ckp-v558'); if (o) o.remove();
        tick();
      }
    });
  }

  function build() {
    var v = document.getElementById('view');
    if (!v) return;
    try { purgeDemoLeak(); } catch (e) { }
    var isHome = tabName() === 'home';   /* الكوكبيت على الرئيسية بس — مش على الحسابات والمبيعات */
    var old = document.getElementById('ckp-v558');
    var bg = document.getElementById('ckp-bg-v558');
    if (!isHome) { if (old) old.remove(); if (bg) bg.remove(); return; }
    if (!bg) { bg = document.createElement('div'); bg.id = 'ckp-bg-v558'; bg.innerHTML = '<i></i><i></i><i></i>'; document.body.appendChild(bg); }

    var hv = heroVals();
    var sales = hv[0] || '', profit = hv[1] || '', drawer = hv[2] || '', inv = invValue();
    var low = lowItems(), due = dueInvoices(), shift = openShift();

    var alerts = [];
    if (low.length) alerts.push({ ic: '📦', b: low.length === 1 ? 'صنف تحت الحد الأدنى' : low.length + ' أصناف تحت الحد الأدنى', s: low.slice(0, 2).map(function (i) { return i.name; }).join(' · '), tab: 'items', go: 'اطلب' });
    if (due.length) alerts.push({ ic: '🧾', b: due.length === 1 ? 'فاتورة مستحقة خلال ٧ أيام' : due.length + ' فواتير مستحقة خلال ٧ أيام', s: 'إجمالي ' + fmt(due.reduce(function (a, x) { return a + (num(x.total) - num(x.paid) - num(x.paid_total)); }, 0)) + ' ج', tab: 'shop', go: 'افتح' });
    if (shift.length) alerts.push({ ic: '🌙', b: 'وردية لسه مفتوحة', s: 'اقفلها من الكاشير', tab: 'pos', go: 'اقفل' });

    var rems = remGet();
    var el = old || document.createElement('div');
    el.id = 'ckp-v558';
    var html =
      '<div class="ckp-hero"><div class="ckp-lbl">💎 قيمة المخزون</div>'
      + '<div class="ckp-big">' + (inv || '—') + '<small>ج</small></div>'
      + '<div class="ckp-meta">' + (inv ? 'بمتوسط التكلفة · ' + items().length + ' صنف' : 'لسه مش محسوب') + '</div></div>'
      + '<div class="ckp-g4">'
      + '<div class="ckp-mini"><div class="ckp-ic">🛒</div><b>' + (sales || '—') + '</b><span>مبيعات النهاردة</span></div>'
      + '<div class="ckp-mini"><div class="ckp-ic">📈</div><b>' + (profit || '—') + '</b><span>الربح</span></div>'
      + '<div class="ckp-mini"><div class="ckp-ic">💵</div><b>' + (CB && CB.cash ? CB.cash : '—') + '</b><span>كاش (من الورديات)</span>' + (CB && CB.cash ? (drawer ? '<em>الدرج ' + drawer + ' ج</em>' : '') : '<em>لسه مش محسوب</em>') + '</div>'
      + '<div class="ckp-mini"><div class="ckp-ic">🏦</div><b>' + (CB && CB.bank ? CB.bank : '—') + '</b><span>حركة البنك</span>' + (CB && CB.bank ? '<em>صافي حركة، مش رصيد</em>' : '<em>لسه مش محسوب</em>') + '</div>'
      + '</div>'
      + '<div class="ckp-sec">محتاج تصرف <i>' + (alerts.length === 1 ? 'حاجة واحدة' : (alerts.length ? alerts.length + ' حاجات' : 'مفيش')) + '</i></div>'
      + '<div class="ckp-card">'
      + (alerts.length ? alerts.map(function (a) {
          return '<div class="ckp-row" data-tab="' + a.tab + '"><div class="ckp-ic">' + a.ic + '</div><div class="ckp-tx"><b>' + a.b + '</b><span>' + a.s + '</span></div><div class="ckp-go">' + a.go + ' ←</div></div>';
        }).join('') : '<div class="ckp-empty">مفيش حاجة مستعجلة النهاردة ✅</div>')
      + '</div>'
      + '<div class="ckp-sec">تذكير</div>'
      + '<div class="ckp-card"><div class="ckp-pills">'
      + REM_TYPES.map(function (r) {
          var on = rems.some(function (x) { return x.id === r.id; });
          return '<span class="ckp-pill' + (on ? ' on' : '') + '" data-rem="' + r.id + '">' + r.e + ' ' + r.t + (on ? '<small>مفعّل</small>' : '') + '</span>';
        }).join('')
      + '</div><button class="ckp-cta">⏰ حدّد تذكير</button></div>'
      + '<div class="ckp-tree"><h3>🧩 كل الموديولات <span>دوس على أي موديول</span></h3>'
      + GROUPS.map(function (g) {
          return '<div class="ckp-grp"><b><span class="ckp-e">' + g.e + '</span>' + g.t + '</b><div class="ckp-items">'
            + g.items.map(function (it) {
                var blocked = false;
                if (!it[3] && it[0]) { try { blocked = (typeof moduleScreenAllowedS === 'function') && !moduleScreenAllowedS(it[0]); } catch (e) { blocked = false; } }
                if (it[3] || blocked) return '<div class="ckp-it soon"><span class="ckp-e">' + it[1] + '</span>' + it[2] + '</div>';
                return '<div class="ckp-it" data-tab="' + it[0] + '"><span class="ckp-e">' + it[1] + '</span>' + it[2] + '</div>';
              }).join('') + '</div></div>';
        }).join('')
      + '</div>';
    /* مبنعيدش بناء نفس المحتوى — عشان الكليك ما يضيعش والرفة تختفي */
    if (old && el._ckpHtml === html) return;
    el._ckpHtml = html;
    el.innerHTML = html;

    if (old) return;
    /* الحركة بتشتغل مرة واحدة بس لكل تحميل — بعدها العنصر بيتحدّث من غير ما يعيد الدخول */
    setTimeout(function () { try { el.classList.add('ckp-mv-done'); } catch (e) { } }, 1400);
    el.addEventListener('click', function (ev) {
      if (ev.target.closest('.ckp-cta')) { openRemModal(); return; }
      var pill = ev.target.closest('.ckp-pill[data-rem]');
      if (pill) {
        var id = pill.getAttribute('data-rem'), cur = remGet();
        var has = cur.some(function (x) { return x.id === id; });
        cur = has ? cur.filter(function (x) { return x.id !== id; }) : cur.concat([{ id: id, at: Date.now() }]);
        remSet(cur); el.remove(); tick(); return;
      }
      var it = ev.target.closest('[data-tab]');
      if (!it) return;
      try { goTab(it.getAttribute('data-tab')); } catch (e) { }
    });
    if (isRealHome(v) && v.firstElementChild) v.insertBefore(el, v.firstElementChild.nextSibling);
    else v.insertBefore(el, v.firstChild);
    tidyHome(v);
  }

  function tick() { try { loadCashBank(); build(); } catch (e) { } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tick); else tick();
  document.addEventListener('click', function () { setTimeout(tick, 600); }, true);
  new MutationObserver(function () { setTimeout(tick, 300); }).observe(document.body, { childList: true, subtree: true });
})();
