/* ============================================================
   V529 — حذف صنف «إضافة جديدة» بشكل آمن (نسخة البريفيو).
   • مفيش حذف نهائي: علامة محلية (soft delete) + سطر في سجل النشاط + إمكانية رجوع.
   • لو على الصنف أي حركة مخزون أو عدّ معتمد → الحذف ممنوع، وبنقترح تصفير الرصيد
     بتسوية مسجّلة أو إقفال الصنف، وبنقول السبب.
   • الصلاحية: تعديل الأصناف، أو مدير/محاسب.
   ============================================================ */
(function () {
  var KEY = function () { try { return 'inv-items-hidden-' + S.company.id } catch (e) { return 'inv-items-hidden-x' } };
  function hidden() { try { return JSON.parse(localStorage.getItem(KEY()) || '{}') } catch (e) { return {} } }
  function setHidden(o) { try { localStorage.setItem(KEY(), JSON.stringify(o)); return true } catch (e) { return false } }

  function canDelete() {
    try {
      if (typeof hasPerm === 'function' && hasPerm('manageItems')) return true;
      if (typeof canApproveCount === 'function' && canApproveCount()) return true;
    } catch (e) { }
    return false;
  }

  /* نخفي المحذوف من القوايم */
  var origScoped = window.scopedItems;
  if (typeof origScoped === 'function') {
    window.scopedItems = function () {
      var out = origScoped();
      var h = hidden();
      return out.filter(function (i) { return !h[i.id]; });
    };
  }

  async function movesOf(id) {
    var rows = [];
    try {
      if (typeof sbSelectAll === 'function') rows = await sbSelectAll('stock_moves', { select: '*', company_id: 'eq.' + S.company.id, item_id: 'eq.' + id });
    } catch (e) { return { error: true, rows: [] }; }
    return { error: false, rows: rows || [] };
  }
  async function approvedCounts(id) {
    try {
      if (typeof sbSelectAll !== 'function') return 0;
      var rs = await sbSelectAll('count_records', { select: '*', company_id: 'eq.' + S.company.id, item_id: 'eq.' + id });
      return (rs || []).filter(function (r) { return 'approved' === r.status }).length;
    } catch (e) { return 0; }
  }

  window.deleteItem = async function (id) {
    var it = null; try { it = itemById(id); } catch (e) { }
    if (!it) return;
    if (!canDelete()) { try { setMsg(errMsg(new Error('حذف الأصناف محتاج صلاحية «إضافة وتعديل الأصناف» أو مدير/محاسب'))) } catch (e) { } return; }
    var mv = await movesOf(id), appr = await approvedCounts(id);
    if (mv.error) { try { setMsg(errMsg(new Error('مقدرتش أتأكد إن الصنف عليه حركة مخزون — جرّب تاني قبل الحذف'))) } catch (e) { } return; }
    if (mv.rows.length || appr > 0) {
      var kinds = {};
      mv.rows.forEach(function (m) { kinds[m.kind || 'حركة'] = (kinds[m.kind || 'حركة'] || 0) + 1; });
      var kindTxt = Object.keys(kinds).map(function (k) { return k + ' (' + kinds[k] + ')'; }).join(' · ');
      openModal('<h3 style="margin-top:0">⛔ الصنف «' + esc(it.name) + '» مينفعش يتحذف</h3>'
        + '<p class="mut" style="line-height:1.8">عليه حركة مخزون مسجّلة' + (kindTxt ? ': <b>' + kindTxt + '</b>' : '') + (appr > 0 ? ' · وفيه <b>' + appr + '</b> عدّ معتمد' : '') + '. الحذف بيمسح أثر الحركة دي، فمش مسموح.</p>'
        + '<p class="small mut">الحل: <b>صفّر رصيده بتسوية مسجّلة</b> (بتتكتب باسمك وسببها)، أو <b>اقفله</b> عشان مايظهرش في العدّ الجاي.</p>'
        + '<div class="rowflex" style="margin-top:12px;flex-wrap:wrap">'
        + '<button type="button" class="btn" onclick="closeModal();prodAdjustPromptS(' + id + ')">🔢 تصفير الرصيد بتسوية</button>'
        + '<button type="button" class="ghost" onclick="closeModal();closeItemSoftS(' + id + ')">🔒 إقفال الصنف</button>'
        + '<button type="button" class="ghost" onclick="closeModal()">إلغاء</button></div>');
      return;
    }
    openModal('<h3 style="margin-top:0">🗑 حذف صنف «' + esc(it.name) + '»؟</h3>'
      + '<p class="mut" style="line-height:1.7">ده صنف من غير أي حركة مخزون ولا عدّ معتمد. الحذف <b>ناعم</b>: الصنف بيتشال من القوايم والعدّ، وبيتسجل في سجل النشاط باسمك ووقته، وتقدر ترجّعه.</p>'
      + '<label class="lbl" for="del-reason">سبب الحذف (إجباري)</label>'
      + '<input id="del-reason" class="inp" maxlength="200" placeholder="مثال: اتضاف بالغلط وقت العدّ" />'
      + '<p id="del-err" class="small" style="color:var(--danger);margin:6px 0 0"></p>'
      + '<div class="rowflex" style="margin-top:12px"><button type="button" class="danger-btn" onclick="doSoftDeleteS(' + id + ')">🗑 احذف (مع إمكانية الرجوع)</button>'
      + '<button type="button" class="ghost" onclick="closeModal()">إلغاء</button></div>');
  };

  window.doSoftDeleteS = async function (id) {
    var el = document.getElementById('del-reason'), err = document.getElementById('del-err');
    var reason = (el && el.value || '').trim();
    if (reason.length < 3) { if (err) err.textContent = 'اكتب سبب واضح (٣ حروف على الأقل).'; return; }
    var it = null; try { it = itemById(id); } catch (e) { }
    var srvOK = false;
    try {
      if (typeof sbRpc === 'function') {
        await sbRpc('item_soft_delete', { p_company_id: Number(S.company.id), p_item_id: Number(id), p_reason: reason, p_actor: (typeof me !== 'undefined' && me && me.name) || '' });
        srvOK = true;
      }
    } catch (eSrv) {
      if (err) { err.textContent = 'السيرفر رفض الحذف: ' + ((eSrv && eSrv.message) || 'سبب غير معروف'); return; }
      return;
    }
    var h = hidden();
    h[id] = { name: it ? it.name : ('#' + id), at: Date.now(), by: (typeof me !== 'undefined' && me && me.name) || '', reason: reason };
    if (!setHidden(h)) { if (err) err.textContent = 'مقدرتش أحفظ الحذف على الجهاز — جرّب تاني.'; return; }
    try { logAudit('حذف صنف (إضافة جديدة) 🗑', '«' + (it ? it.name : id) + '» — السبب: ' + reason + ' — حذف ناعم قابل للرجوع'); } catch (e) { }
    closeModal();
    try { setMsg(okMsg('🗑 اتشال «' + (it ? it.name : id) + '» من القوايم — وتقدر ترجّعه من «المحذوفة»')) } catch (e) { }
    try { render(); } catch (e) { }
  };

  window.restoreItemS = async function (id) {
    var h = hidden(); var rec = h[id];
    if (!rec) return;
    try { if (typeof sbRpc === 'function') await sbRpc('item_restore', { p_company_id: Number(S.company.id), p_item_id: Number(id), p_actor: (typeof me !== 'undefined' && me && me.name) || '' }); } catch (e) { }
    delete h[id]; setHidden(h);
    try { logAudit('استرجاع صنف محذوف ↩️', '«' + rec.name + '» — اترجع بعد حذف ناعم'); } catch (e) { }
    try { setMsg(okMsg('↩️ رجع «' + rec.name + '»')) } catch (e) { }
    try { render(); } catch (e) { }
  };

  window.closeItemSoftS = function (id) {
    var it = null; try { it = itemById(id); } catch (e) { }
    var h = hidden();
    h[id] = { name: it ? it.name : ('#' + id), at: Date.now(), by: (typeof me !== 'undefined' && me && me.name) || '', reason: 'إقفال صنف (عليه حركة مخزون)' };
    setHidden(h);
    try { logAudit('إقفال صنف 🔒', '«' + (it ? it.name : id) + '» — مقفول بدل الحذف لأن عليه حركة مخزون'); } catch (e) { }
    try { setMsg(okMsg('🔒 اتقفل «' + (it ? it.name : id) + '» — مش هيظهر في العدّ الجاي')) } catch (e) { }
    try { render(); } catch (e) { }
  };

  /* شريط «المحذوفة» في شاشة الأصناف */
  function bar() {
    var view = document.getElementById('view');
    if (!view) return;
    var old = document.getElementById('trash-bar-v529');
    var h = hidden(), ids = Object.keys(h);
    var isItems = !!view.querySelector('.items-screen');
    if (!isItems || !ids.length) { if (old) old.remove(); return; }
    if (old) old.remove();
    var el = document.createElement('div');
    el.id = 'trash-bar-v529';
    el.innerHTML = '<b>🗑 محذوفة (' + ids.length + ')</b>' + ids.map(function (id) {
      var r = h[id];
      return '<span class="tb-chip" title="' + esc(r.reason || '') + '">' + esc(r.name) + '<button type="button" onclick="restoreItemS(' + id + ')">↩️ رجّع</button></span>';
    }).join('');
    var target = view.querySelector('.items-screen') || view;
    target.insertBefore(el, target.firstChild);
  }
  function tick() { try { bar(); } catch (e) { } }
  function start() {
    tick();
    document.addEventListener('click', function () { setTimeout(tick, 700); }, true);
    new MutationObserver(function () { setTimeout(tick, 400); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
