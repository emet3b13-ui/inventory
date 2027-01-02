/* V616 — شاشة «محتاجة مراجعة» للمشرف.
   العدّات اللي السيرفر رفضها بتقعد في طابور الجهاز بعلامة needsReview وflushQueue بتتجاهلها عن قصد.
   الشاشة دي بتعرضها للمشرف (اللي معاه صلاحية عدّ/أصناف/مخازن) وبيديله قرارين:
   «موافق» → نشيل علامة المراجعة ونحاول نرفعها تاني، و«ارفض نهائي» → تتشال من الطابور.
   الصلاحية نفسها متحققة على السيرفر في الـguard وقت الرفع — الواجهة بتخفي الزرار لغير المسموح بس. */
(function () {
  var PREFIX = 'rvw';
  function canReview() {
    try {
      if (typeof hasPerm !== 'function') return false;
      return !!(hasPerm('count') || hasPerm('manageItems') || hasPerm('manageWarehouses'));
    } catch (e) { return false; }
  }
  function stuckList() {
    try {
      if (typeof queue === 'undefined' || !Array.isArray(queue)) return [];
      return queue.filter(function (c) { return c && !c.deleted && c.needsReview; });
    } catch (e) { return []; }
  }
  function esc(x) {
    return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtTime(c) {
    var t = c.queuedAt || c.createdAt || c.created_at || c.ts || 0;
    if (!t) return '—';
    try { var d = (typeof t === 'string') ? new Date(t) : new Date(Number(t)); if (isNaN(d.getTime())) return '—'; return d.toLocaleString('ar-EG', { hour12: true }); } catch (e) { return '—'; }
  }
  function nameOf(c) {
    try { if (typeof savedCountNameS === 'function') return savedCountNameS(c); } catch (e) {}
    return c.itemName || ('صنف #' + (c.itemId || '?'));
  }
  function reasonOf(c) { return c.serverMessage || c.lastError || 'سبب الرفض مش متاح'; }

  function ensureFab() {
    var b = document.getElementById('rvw-fab');
    if (!b) {
      b = document.createElement('button');
      b.type = 'button'; b.id = 'rvw-fab'; b.className = 'rvw-fab';
      b.addEventListener('click', function (e) { try { e.stopPropagation(); } catch (x) {} openModal_(); });
      document.body.appendChild(b);
    }
    var n = stuckList().length;
    var show = n > 0 && canReview();
    b.className = 'rvw-fab' + (show ? ' on' : '');
    b.innerHTML = '🔎 محتاجة مراجعة <b>' + n + '</b>';
  }

  function closeModal_() { var o = document.getElementById('rvw-ov'); if (o) o.remove(); }

  function openModal_() {
    closeModal_();
    var ov = document.createElement('div');
    ov.className = 'rvw-ov'; ov.id = 'rvw-ov';
    ov.addEventListener('click', function (e) { if (e.target === ov) closeModal_(); });
    document.body.appendChild(ov);
    renderList_();
  }

  function renderList_() {
    var ov = document.getElementById('rvw-ov'); if (!ov) return;
    var list = stuckList();
    var h = '<div class="rvw-card"><div class="rvw-head"><h3>محتاجة مراجعة (' + list.length + ')</h3>'
      + '<button type="button" class="rvw-x" onclick="rvwClose()" aria-label="إغلاق">✕</button></div>'
      + '<p class="rvw-sub">العدّات دي السيرفر رفضها وقت الحفظ وهي محفوظة على الجهاز ده. راجعها: «موافق» بيرفعها تاني بعد ما الصلاحية تتظبط، و«ارفض نهائي» بيشيلها من الطابور.</p>';
    if (!list.length) h += '<div class="rvw-empty">✅ مفيش عدّات محتاجة مراجعة.</div>';
    list.forEach(function (c) {
      h += '<div class="rvw-item">'
        + '<div class="rvw-name">' + esc(nameOf(c)) + '</div>'
        + '<div class="rvw-row"><b>الكمية:</b> ' + esc(c.countedQty != null ? c.countedQty : '—') + '</div>'
        + '<div class="rvw-row"><b>عدّها:</b> ' + esc(c.countedBy || '—') + '</div>'
        + '<div class="rvw-row"><b>الوقت:</b> ' + esc(fmtTime(c)) + '</div>'
        + '<div class="rvw-reason">سبب الرفض: ' + esc(reasonOf(c)) + '</div>'
        + (c.permBlocked
            ? '<div class="rvw-wait">⏳ مستنية صلاحية العدّ — هتترفع لوحدها أول ما الصلاحية ترجع، مش محتاجة ضغطة منك</div>'
            + '<div class="rvw-acts"><button type="button" class="rvw-no" onclick="rvwReject(\'' + esc(c.qid || '') + '\')">✕ ارفض نهائي</button></div></div>'
            : '<div class="rvw-acts">'
            + '<button type="button" class="rvw-ok" onclick="rvwApprove(\'' + esc(c.qid || '') + '\')">✅ موافق — ارفعها</button>'
            + '<button type="button" class="rvw-no" onclick="rvwReject(\'' + esc(c.qid || '') + '\')">✕ ارفض نهائي</button>'
            + '</div></div>');
    });
    h += '</div>';
    ov.innerHTML = h;
  }

  window.rvwClose = closeModal_;
  window.rvwApprove = async function (qid) {
    try {
      var c = (queue || []).filter(function (x) { return x && x.qid === qid; })[0];
      if (!c) { renderList_(); return; }
      c.needsReview = false; c.authBlocked = false; c.permBlocked = false; c.serverMessage = ''; c.lastError = ''; c.reviewNoted = false;
      try { await persistQueueS(); } catch (e) {}
      renderList_();
      try { flushQueue(); } catch (e) {}
    } catch (e) {}
  };
  window.rvwReject = function (qid) {
    try {
      var i = (queue || []).findIndex(function (x) { return x && x.qid === qid; });
      if (i < 0) { renderList_(); return; }
      queue.splice(i, 1);
      try { persistQueueS(); } catch (e) {}
      renderList_();
    } catch (e) {}
  };

  setInterval(function () { try { ensureFab(); if (document.getElementById('rvw-ov')) renderList_(); } catch (e) {} }, 1500);
})();
