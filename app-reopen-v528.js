/* ============================================================
   V528 — إعادة فتح مخزن بعد الاعتماد + نسخ المحضر.
   • زرار «إعادة فتح المخزن» للمشرف/المدير بس، بسبب إجباري.
   • عند الفتح: بناخد snapshot كامل (أرقام + توقيعات + وقت + سبب) وبيتحفظ،
     ومابنمسحش أي نسخة قديمة.
   • بعد إعادة الاعتماد المحضر بيطلع بعنوان «نسخة N» وسبب إعادة الفتح مطبوع.
   • كل ده على البريفيو: التخزين محلي على الجهاز لحد ما يتم الاتفاق على جدول
     في قاعدة البيانات.
   ============================================================ */
(function () {
  var KEY = function () { try { return 'inv-wh-versions-' + (S && S.company ? S.company.id : 'x'); } catch (e) { return 'inv-wh-versions-x'; } };
  var TEST = /[?&]reopentest=1/.test(location.search);

  function versions() { try { return JSON.parse(localStorage.getItem(KEY()) || '{}') } catch (e) { return {} } }
  function saveVersions(v) { try { localStorage.setItem(KEY(), JSON.stringify(v)); return true } catch (e) { return false } }
  function whVer(whId) { var v = versions()[String(whId)] || { version: 1, snaps: [] }; return v; }
  function canReopen() {
    try {
      if (typeof canApproveCount === 'function' && canApproveCount()) return true;
      if (typeof hasPerm === 'function' && hasPerm('manageWarehouses')) return true;
    } catch (e) { }
    return false;
  }
  function snapshot(whId, reason) {
    var items = [], counted = 0, variance = 0;
    try { items = (S.items || []).filter(function (i) { return Number(i.warehouse_id) === Number(whId); }); } catch (e) { }
    items.forEach(function (i) { if (null != i.counted_qty) { counted++; variance += (Number(i.counted_qty) - Number(i.book_qty || 0)); } });
    var sigs = [];
    try { sigs = (S.signatures || []).filter(function (x) { return Number(x.warehouse_id) === Number(whId) }).map(function (x) { return { name: x.member_name || x.name || '', at: x.created_at || null }; }); } catch (e) { }
    var all = versions();
    var cur = all[String(whId)] || { version: 1, snaps: [] };
    var snap = {
      version: cur.version, takenAt: Date.now(), reason: reason,
      by: (typeof me !== 'undefined' && me && me.name) || '',
      warehouse: (function () { try { return (whById(whId) || {}).name || '' } catch (e) { return '' } })(),
      items: items.length, counted: counted, varianceQty: variance, signatures: sigs
    };
    cur.snaps.push(snap);
    cur.version = cur.version + 1;
    all[String(whId)] = cur;
    saveVersions(all);
    return snap;
  }

  function openReasonModal(whId) {
    var wh = null; try { wh = whById(whId); } catch (e) { }
    var html = '<h3 style="margin-top:0">🔓 إعادة فتح مخزن «' + ((wh && wh.name) || '') + '»؟</h3>'
      + '<p class="mut" style="line-height:1.7">المحضر الحالي هيتحفظ كنسخة (<b>نسخة ' + whVer(whId).version + '</b>) بأرقامه وتوقيعاته ووقته، ومش هيتكتب عليه. بعد ما تخلص التعديل وتعيد الاعتماد، المحضر الجديد يطلع «نسخة ' + (whVer(whId).version + 1) + '» وسبب إعادة الفتح مطبوع في الهامش.</p>'
      + '<label class="lbl" for="ro-reason">سبب إعادة الفتح (إجباري)</label>'
      + '<textarea id="ro-reason" class="inp" rows="3" maxlength="300" placeholder="مثال: صنفان اتعدّوا بالغلط في مخزن الكهرباء"></textarea>'
      + '<p id="ro-err" class="small" style="color:var(--danger);margin:6px 0 0"></p>'
      + '<div class="rowflex" style="margin-top:12px"><button type="button" class="btn" onclick="reopenWhConfirmS(' + whId + ')">🔓 افتح المخزن وابدأ التعديل</button>'
      + '<button type="button" class="ghost" onclick="closeModal()">إلغاء</button></div>';
    openModal(html);
  }

  window.reopenWhConfirmS = async function (whId) {
    var el = document.getElementById('ro-reason'), err = document.getElementById('ro-err');
    var reason = (el && el.value || '').trim();
    if (reason.length < 3) { if (err) err.textContent = 'اكتب سبب واضح (٣ حروف على الأقل) — السبب بيتطبع في المحضر.'; return; }
    if (!canReopen()) { if (err) err.textContent = 'إعادة فتح المخزن للمشرف أو المدير بس.'; return; }
    var snap = snapshot(whId, reason);
    try {
      if (typeof sbRpc === 'function') {
        await sbRpc('wh_reopen', { p_company_id: Number(S.company.id), p_warehouse_id: Number(whId), p_reason: reason, p_actor: (typeof me !== 'undefined' && me && me.name) || '' });
      }
    } catch (eSrv) { /* السيرفر مش جاهز؟ محلي */ }
    try { logAudit('إعادة فتح مخزن 🔓', 'مخزن «' + snap.warehouse + '» — السبب: ' + reason + ' — اتحفظت نسخة ' + snap.version + ' قبل التعديل'); } catch (e) { }
    closeModal();
    try {
      if (TEST) { var w = whById(whId); if (w) w.status = 'active'; render(); }
      else setWhStatus(whId, 'active');
    } catch (e) { }
    try { setMsg(okMsg('🔓 اتفتح مخزن «' + snap.warehouse + '» — النسخة ' + snap.version + ' اتحفظت، والتعديلات هتتسجل باسمك')); } catch (e) { }
    renderBar(); renderVersionBadge();
  };

  /* شريط المخازن المعتمدة في شاشة العدّ */
  function renderBar() {
    var view = document.getElementById('view');
    if (!view) return;
    var onCount = false;
    try { onCount = (typeof tab !== 'undefined' && tab === 'count'); } catch (e) { }
    var done = [];
    try { done = (S.warehouses || []).filter(function (w) { return 'done' === w.status; }); } catch (e) { }
    var old = document.getElementById('reopen-bar-v528');
    if (!onCount || !done.length) { if (old) old.remove(); return; }
    if (old) old.remove();
    var bar = document.createElement('div');
    bar.id = 'reopen-bar-v528';
    bar.innerHTML = done.map(function (w) {
      var v = whVer(w.id);
      return '<div class="rb-row"><span class="rb-ic">✅</span><span class="rb-tx"><b>' + w.name + '</b>'
        + '<span>معتمد · نسخة ' + v.version + (v.snaps.length ? ' · فيه ' + v.snaps.length + ' نسخة محفوظة' : '') + '</span></span>'
        + (canReopen() ? '<button type="button" class="rb-btn" onclick="reopenWhModalS(' + w.id + ')">🔓 إعادة فتح</button>' : '<span class="rb-lock">للمشرف/المدير</span>')
        + '</div>';
    }).join('');
    view.insertBefore(bar, view.firstChild);
  }
  window.reopenWhModalS = openReasonModal;

  /* شارة النسخة في شاشة المحضر/التقارير */
  function renderVersionBadge() {
    var view = document.getElementById('view');
    if (!view) return;
    var onReports = false;
    try { onReports = (typeof tab !== 'undefined' && tab === 'reports'); } catch (e) { }
    var old = document.getElementById('minutes-ver-v528');
    if (!onReports) { if (old) old.remove(); return; }
    var cur = null;
    try { cur = (typeof whSelIdS === 'function' ? whSelIdS() : null) || (S.warehouses || [])[0]; } catch (e) { cur = (S.warehouses || [])[0]; }
    var whId = cur && (cur.id || cur);
    var v = whId ? whVer(whId) : { version: 1, snaps: [] };
    if (v.version <= 1) { if (old) old.remove(); return; }
    var last = v.snaps[v.snaps.length - 1] || {};
    if (old) old.remove();
    var el = document.createElement('div');
    el.id = 'minutes-ver-v528';
    el.innerHTML = '<b>نسخة ' + v.version + '</b><span>سبب إعادة الفتح: ' + (last.reason || '—') + (last.by ? ' · بواسطة ' + last.by : '') + '</span>'
      + '<span class="mv-note">النسخ المحفوظة: ' + v.snaps.map(function (s) { return 'نسخة ' + s.version; }).join(' · ') + ' — محفوظة ومش بتتمسح</span>';
    view.insertBefore(el, view.firstChild);
  }

  function tick() { renderBar(); renderVersionBadge(); }
  function start() {
    tick();
    document.addEventListener('click', function () { setTimeout(tick, 700); }, true);
    new MutationObserver(function () { setTimeout(tick, 400); }).observe(document.body, { childList: true, subtree: true });
    setInterval(tick, 15000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
