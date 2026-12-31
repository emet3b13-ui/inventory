/* ============================================================
   V525 — شاشة «العدّ المزدوج»: إجمالي واضح فوق، فلاتر مخزن/قسم/عدّاد،
   تصدير Excel وطباعة للقايمة المفلترة زي ما هي، وصف فيه الفرق لو فيه عدّ تاني.
   طبقة فوق الكور: بتلف الدوال الموجودة ومابتلمسش أي بيانات.
   ============================================================ */
(function () {
  if (typeof dualListShellHtmlS !== 'function') return;
  var origShell = dualListShellHtmlS, origFilter = dualFilterRowsS,
      origRefresh = dualListRefreshS, origRows = dualRowsS;
  var TEST = /[?&]dualtest=1/.test(location.search);

  if (typeof dualListS === 'object' && dualListS) { dualListS.zone = dualListS.zone || ''; dualListS.by = dualListS.by || ''; }

  function rec(i) { try { return (itemRecords(i.id) || []) } catch (e) { return [] } }
  function whName(i) { try { var w = whById(i.warehouse_id); return w ? w.name : '' } catch (e) { return '' } }
  function rowsAll() {
    if (TEST && window.__dualTestRows) return window.__dualTestRows;
    try { return origRows() } catch (e) { return [] }
  }

  /* ---- الفلترة: نضيف القسم والعدّاد على فلتر الكور ---- */
  dualFilterRowsS = function (rows) {
    var out = origFilter(rows);
    var z = dualListS.zone || '', b = dualListS.by || '';
    if (z) out = out.filter(function (r) { return String(r.it.zone || '') === z; });
    if (b) out = out.filter(function (r) { var x = rec(r.it)[0] || {}; return String(x.counted_by || '') === b; });
    return out;
  };

  /* ---- صف فيه كل الأعمدة + الفرق لو فيه عدّ تاني ---- */
  dualRowHtmlS = function (r) {
    var i = r.it, st = r.st, rs = rec(i), rec0 = rs[0] || {};
    var approvable = 'await' === st && canApproveCount(), selOn = !!(dualListS.sel || {})[i.id];
    var chip = 'await' === st ? '<span class="chip warn">🔂 مستني عدّاد تاني</span>'
      : 'open' === st ? '<span class="chip grey">⏳ لسه ماتعدّش</span>'
      : 'conflict' === st ? '<span class="chip danger">⚖️ تعارض</span>' : '<span class="chip ok">✅ اتأكد</span>';
    var diff = '';
    if (rs.length > 1) {
      var q1 = Number(rs[0].counted_qty), q2 = Number(rs[1].counted_qty);
      var d = isFinite(q1) && isFinite(q2) ? (q2 - q1) : NaN;
      diff = '<div class="dl-diff">عدّ تاني: <b>' + num(rs[1].counted_qty) + ' ' + esc(i.unit || '') + '</b>'
        + ' — ' + esc(rs[1].counted_by || '—') + (rs[1].created_at ? ' · ' + fmtDT(rs[1].created_at) : '')
        + (isFinite(d) ? ' · الفرق <b dir="ltr">' + (d > 0 ? '+' : '') + num(d) + '</b>' : '') + '</div>';
    }
    return '<div class="dl-row">'
      + (approvable ? '<input type="checkbox" class="dl-ck" ' + (selOn ? 'checked' : '') + ' onchange="dualToggleS(' + i.id + ',this.checked)" aria-label="تحديد ' + esc(i.name) + '" />' : '<span class="dl-ck"></span>')
      + '<div class="dl-main"><div class="dl-title"><b>' + esc(i.name) + '</b> ' + chip + '</div>'
      + '<div class="dl-meta">'
      + '<span class="dl-code" dir="ltr">' + esc(i.sku || '—') + '</span>'
      + '<span>🏬 ' + esc(whName(i) || '—') + '</span>'
      + (i.zone ? '<span>📍 ' + esc(i.zone) + '</span>' : '')
      + '<span>دفتري <b>' + num(i.book_qty) + ' ' + esc(i.unit || '') + '</b></span>'
      + (null != rec0.counted_qty ? '<span>العدّة: <b>' + num(rec0.counted_qty) + ' ' + esc(i.unit || '') + '</b></span>' : '')
      + (rec0.counted_by ? '<span>عدّها ' + esc(rec0.counted_by) + '</span>' : '')
      + (rec0.created_at ? '<span>' + fmtDT(rec0.created_at) + '</span>' : '')
      + '</div>' + diff + '</div>'
      + (approvable ? '<button type="button" class="btn dl-ok" onclick="dualApproveIdsS(\'' + i.id + '\')">✅ عدّيه</button>' : '')
      + '</div>';
  };

  /* ---- الشل: إجمالي فوق + فلاتر + تصدير/طباعة ---- */
  dualListShellHtmlS = function () {
    return ''
      + '<div id="dl-total" class="dl-total"></div>'
      + '<input id="dual-q" class="inp" style="width:100%;margin:0 0 8px;font-weight:700" placeholder="🔍 ابحث بالاسم أو الكود أو رقمه في الكشف أو اسم اللي عدّه…" aria-label="بحث" autocomplete="off" value="' + esc(dualListS.q || '') + '" oninput="dualListS.q=this.value;dualListRefreshS()" />'
      + '<div class="dl-filters">'
      + '<select id="dual-wh" class="inp" aria-label="فلتر المخزن" onchange="dualListS.wh=this.value;dualListRefreshS()"></select>'
      + '<select id="dual-zone" class="inp" aria-label="فلتر القسم" onchange="dualListS.zone=this.value;dualListRefreshS()"></select>'
      + '<select id="dual-by" class="inp" aria-label="فلتر العدّاد" onchange="dualListS.by=this.value;dualListRefreshS()"></select>'
      + '</div>'
      + '<div class="dl-actions">'
      + '<button type="button" class="ghost dl-btn" onclick="dualExportXlsS()">⬇️ تصدير Excel</button>'
      + '<button type="button" class="ghost dl-btn" onclick="dualPrintS()">🖨️ طباعة</button>'
      + '</div>'
      + '<div id="dual-chips" class="dl-chips"></div>'
      + '<div id="dual-bulk"></div>'
      + '<div id="dual-list-body"></div>';
  };

  function fillSel(sel, items, cur, allLabel) {
    if (!sel) return;
    var html = '<option value="">' + allLabel + '</option>';
    items.forEach(function (v) { html += '<option value="' + esc(v) + '"' + (String(v) === String(cur) ? ' selected' : '') + '>' + esc(v) + '</option>'; });
    if (sel.innerHTML !== html) sel.innerHTML = html;
  }

  dualListRefreshS = function () {
    origRefresh();
    var all = rowsAll(), filt = dualFilterRowsS(all);
    var awaitN = dualAwaitRowsS(filt).length;
    var box = document.getElementById('dl-total');
    if (box) {
      box.innerHTML = '<div class="dl-total-n">' + num(awaitN) + '</div>'
        + '<div class="dl-total-l">صنف مستني تأكيد عدّاد تاني<br><span>من ' + num(filt.length) + ' صنف في القايمة المفلترة · إجمالي ' + num(all.length) + ' في نطاقك</span></div>';
    }
    var whs = {}, zs = {}, bys = {};
    all.forEach(function (r) {
      var w = whName(r.it); if (w) whs[w] = 1;
      if (r.it.zone) zs[r.it.zone] = 1;
      var c = (rec(r.it)[0] || {}).counted_by; if (c) bys[c] = 1;
    });
    fillSel(document.getElementById('dual-wh'), Object.keys(whs).sort(), whName({ warehouse_id: (function () { var k = Object.keys(whs); return null })() }) || dualListS.whNameSel, 'كل المخازن');
    var whSel = document.getElementById('dual-wh');
    if (whSel) {
      var cur = dualListS.wh || '';
      var html = '<option value="">كل المخازن</option>';
      Object.keys(whs).sort().forEach(function (n) {
        var id = '';
        all.forEach(function (r) { if (!id && whName(r.it) === n) id = String(r.it.warehouse_id); });
        html += '<option value="' + id + '"' + (id === cur ? ' selected' : '') + '>' + esc(n) + '</option>';
      });
      if (whSel.innerHTML !== html) whSel.innerHTML = html;
    }
    fillSel(document.getElementById('dual-zone'), Object.keys(zs).sort(), dualListS.zone, 'كل الأقسام');
    fillSel(document.getElementById('dual-by'), Object.keys(bys).sort(), dualListS.by, 'كل العدّادين');
  };

  /* ---- شريط التعدية: العدد بعد الفلتر الحالي بس ---- */
  dualBulkHtmlS = function (rows) {
    if (!canApproveCount()) return '<p class="small mut" style="margin:0 0 8px">تعدية العدّ المزدوج من المشرف أو المحاسب بس — القايمة دي للعرض والفلترة بس.</p>';
    var filt = dualFilterRowsS(rowsAll());
    var list = dualAwaitRowsS(filt);
    if (!list.length) return '<div class="dl-bulk-empty">مفيش أصناف مستنية تأكيد في الفلتر الحالي.</div>';
    var selN = dualSelectedIdsS().length;
    var fdesc = [];
    if (dualListS.zone) fdesc.push('قسم: ' + esc(dualListS.zone));
    if (dualListS.by) fdesc.push('عدّاد: ' + esc(dualListS.by));
    if (dualListS.wh) fdesc.push('مخزن مفلتر');
    if (dualListS.q) fdesc.push('بحث: ' + esc(dualListS.q));
    return '<div class="dl-bulk"><b>🔂 ' + num(list.length) + ' صنف مستني تأكيد في الفلتر الحالي</b>'
      + (fdesc.length ? '<div class="dl-bulk-f">' + fdesc.join(' · ') + '</div>' : '')
      + '<div class="dl-bulk-btns">'
      + '<button type="button" class="btn" ' + (selN ? '' : 'disabled') + ' onclick="dualApproveIdsS(dualSelectedIdsS().join(\',\'))">✅ عدّي المحدد (' + num(selN) + ')</button>'
      + '<button type="button" class="btn" onclick="dualApproveIdsS(dualFilteredAwaitIdsS().join(\',\'))">✅ عدّي الكل — ' + num(list.length) + ' بعد الفلتر</button>'
      + '</div><div class="dl-bulk-note">هيتعتمد اللي في الفلتر بس، ولكل صنف سطر في سجل النشاط باسم اللي اعتمد.</div></div>';
  };

  /* ---- التصدير والطباعة للقايمة المفلترة ---- */
  function tableRows() {
    var filt = dualFilterRowsS(rowsAll());
    return filt.map(function (r) {
      var i = r.it, rs = rec(i), r0 = rs[0] || {}, d = '';
      if (rs.length > 1) { var q1 = Number(rs[0].counted_qty), q2 = Number(rs[1].counted_qty); if (isFinite(q1) && isFinite(q2)) d = q2 - q1; }
      return {
        serial: (function () { try { return serialRawS(i) || '' } catch (e) { return '' } })(),
        name: i.name || '', sku: i.sku || '', wh: whName(i), zone: i.zone || '',
        book: i.book_qty, qty: null != r0.counted_qty ? r0.counted_qty : '', by: r0.counted_by || '',
        at: r0.created_at ? fmtDT(r0.created_at) : '', diff: d === '' ? '' : d,
        st: 'await' === r.st ? 'مستني تأكيد' : 'open' === r.st ? 'لسه ماتعدّش' : 'conflict' === r.st ? 'تعارض' : 'اتأكد'
      };
    });
  }
  var HEAD = ['الرقم في الكشف', 'الصنف', 'الكود', 'المخزن', 'القسم', 'دفتري', 'العدّة الأولى', 'عدّها', 'الوقت', 'الفرق', 'الحالة'];

  window.dualExportXlsS = function () {
    var rows = tableRows();
    if (!rows.length) { try { setMsg(errMsg(new Error('مفيش أصناف في الفلتر الحالي'))) } catch (e) { } return; }
    var q = function (v) { v = String(v == null ? '' : v).replace(/"/g, '""'); return '"' + v + '"'; };
    var csv = '\uFEFF' + HEAD.map(q).join(',') + '\r\n';
    rows.forEach(function (r) {
      csv += [r.serial, r.name, r.sku, r.wh, r.zone, r.book, r.qty, r.by, r.at, r.diff, r.st].map(q).join(',') + '\r\n';
    });
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'dual-count-' + new Date().toISOString().slice(0, 10) + '.csv';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  };

  window.dualPrintS = function () {
    var rows = tableRows();
    if (!rows.length) { try { setMsg(errMsg(new Error('مفيش أصناف في الفلتر الحالي'))) } catch (e) { } return; }
    var th = HEAD.map(function (h) { return '<th>' + h + '</th>'; }).join('');
    var tr = rows.map(function (r) {
      return '<tr>' + [r.serial, r.name, r.sku, r.wh, r.zone, r.book, r.qty, r.by, r.at, r.diff, r.st].map(function (v) { return '<td>' + (v == null ? '' : String(v)) + '</td>'; }).join('') + '</tr>';
    }).join('');
    var w = window.open('', '_blank');
    if (!w) return;
    w.document.write('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>العدّ المزدوج</title>'
      + '<style>body{font-family:"IBM Plex Sans Arabic",Arial,sans-serif;padding:18px}h1{font-size:18px;margin:0 0 4px}p{font-size:12px;color:#666;margin:0 0 12px}table{width:100%;border-collapse:collapse;font-size:12px}th,td{border:1px solid #ddd;padding:6px;text-align:right}th{background:#f6eee8}tr:nth-child(even) td{background:#fcf9f6}</style></head><body>'
      + '<h1>🔂 العدّ المزدوج — ' + rows.length + ' صنف</h1><p>طُبع في ' + fmtDT(Date.now()) + '</p>'
      + '<table><thead><tr>' + th + '</tr></thead><tbody>' + tr + '</tbody></table>'
      + '<script>setTimeout(function(){window.print()},350)<\/script></body></html>');
    w.document.close();
  };

  /* ---- وضع اختبار محلي (?dualtest=1) لصفوف صناعية — مش بيتفعّل في الاستخدام العادي ---- */
  if (TEST && !window.__dualTestRows) {
    window.__dualTestRecs = {};
    var zones = ['منطقة A', 'منطقة B', 'منطقة C'], bys = ['منى خالد', 'أحمد سمير', 'كريم فؤاد'];
    window.__dualTestRows = [];
    for (var n = 0; n < 23; n++) {
      var st = n % 7 === 0 ? 'conflict' : (n % 5 === 0 ? 'done' : (n % 3 === 0 ? 'open' : 'await'));
      window.__dualTestRows.push({ st: st, it: {
        id: 90000 + n, name: 'صنف تجريبي رقم ' + (n + 1), sku: 'TST-' + (1000 + n), unit: 'قطعة',
        warehouse_id: n % 2 ? 2 : 1, zone: zones[n % 3], book_qty: 10 + n, counted_qty: st === 'done' ? 10 + n : null
      } });
      var id = 90000 + n;
      if (st === 'conflict') {
        window.__dualTestRecs[id] = [
          { counted_qty: 10 + n, counted_by: bys[n % 3], created_at: Date.now() - 3600e3, status: 'pending' },
          { counted_qty: 12 + n, counted_by: bys[(n + 1) % 3], created_at: Date.now() - 600e3, status: 'pending' }
        ];
      } else if (st !== 'open') {
        window.__dualTestRecs[id] = [{ counted_qty: 10 + n, counted_by: bys[n % 3], created_at: Date.now() - 1800e3, status: st === 'done' ? 'approved' : 'pending' }];
      }
    }
    var origItemRecords = window.itemRecords;
    window.itemRecords = function (id) { return window.__dualTestRecs[id] || (origItemRecords ? origItemRecords(id) : []); };
    window.dualRowsS = function () { return window.__dualTestRows; };
    rowsAll = function () { return window.__dualTestRows; };
  }
})();
