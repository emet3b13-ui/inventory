/* Inventory Pro — المرحلة ١ (شاشات جديدة في صفحة مستقلة، والقديم ما اتلمسش)
   القراءة كلها من دوال pro_* المربوطة بالجلسة: الشركة بتتحدد من العضو اللي داخل،
   مش من أول شركة في القاعدة. */
(function () {
  "use strict";
  var CFG = window.INVENTORY_CONFIG || {};
  var ST = { ctx: null, view: "dash", items: [], q: "", wh: "", status: "", item: null, draft: [], busy: 0, err: "", online: navigator.onLine, users: null, utab: "members", uall: 0, pur: null, ptab: "invoices", party: null, stab: "invoices", sparty: null, trn: null, ttab: "list" };

  var SIDE = [
    ["dash", "لوحة التحكم", 0], ["products", "الأصناف", 0], ["scan", "الجرد", 0],
    ["transfers", "التحويلات", 0], ["purchases", "المشتريات", 0], ["sales", "المبيعات", 0],
    ["reports", "التقارير", 0], ["users", "المستخدمين", 0]
  ];
  var NAV = [
    ["dash", "الرئيسية", 0], ["products", "المخزون", 0], ["scan", "الجرد", 0],
    ["transfers", "التحويلات", 0], ["more", "المزيد", 0]
  ];

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  /* الأسماء اللاتينية جوه نص عربي: عزل ثنائي الاتجاه عشان ما تتكسرش غلط */
  function nm(s) { return '<bdi dir="auto">' + esc(s) + '</bdi>'; }
  function n(v) { var x = Number(v); return isFinite(x) ? x.toLocaleString("en-US", { maximumFractionDigits: 2 }) : "—"; }
  function eg(v) { return v == null ? "—" : n(v) + " ج"; }
  function statusBadge(r) {
    var qty = Number(r.qty) || 0;
    if (qty < 0) return '<span class="pro-badge pro-bad">رصيد بالسالب</span>';
    if (r.status === "out") return '<span class="pro-badge pro-bad">نافد</span>';
    if (r.status === "low") return '<span class="pro-badge pro-warn">منخفض</span>';
    return '<span class="pro-badge pro-ok">متاح</span>';
  }

  function sess() { try { return JSON.parse(localStorage.getItem("inv-session-token") || "{}") || {}; } catch (e) { return {}; } }
  function rpc(fn, args) {
    var s = sess();
    if (!s.token) return Promise.reject(new Error("سجّل دخولك من التطبيق الأول — الصفحه دي بتقرا جلستك من هناك"));
    var h = { "Content-Type": "application/json", apikey: CFG.SUPABASE_ANON_KEY, Authorization: "Bearer " + CFG.SUPABASE_ANON_KEY };
    if (s.code) h["x-company-code"] = s.code;
    h["x-member-token"] = s.token;
    if (s.memberId) h["x-member-id"] = String(s.memberId);
    return fetch(CFG.SUPABASE_URL + "/rest/v1/rpc/" + fn, { method: "POST", headers: h, body: JSON.stringify(args || {}) })
      .then(function (r) { return r.text().then(function (t) { if (!r.ok) throw new Error((JSON.parse(t || "{}").message) || ("خطأ " + r.status)); return t ? JSON.parse(t) : null; }); });
  }

  /* قراءة نفس الجداول اللي التطبيق بيقراها، بنفس الهيدرز (توكن العضو) — من غير أي دالة جديدة */
  function sbGet(table, qs) {
    var s = sess();
    if (!s.token) return Promise.reject(new Error("سجّل دخولك من التطبيق الأول"));
    var h = { apikey: CFG.SUPABASE_ANON_KEY, Authorization: "Bearer " + CFG.SUPABASE_ANON_KEY };
    if (s.code) h["x-company-code"] = s.code;
    h["x-member-token"] = s.token;
    if (s.memberId) h["x-member-id"] = String(s.memberId);
    return fetch(CFG.SUPABASE_URL + "/rest/v1/" + table + "?" + qs, { headers: h })
      .then(function (r) { return r.text().then(function (t) { if (!r.ok) throw new Error("قراءة " + table + " فشلت (" + r.status + ")"); return t ? JSON.parse(t) : []; }); });
  }

  /* ---------- مسودة الجرد على الجهاز ---------- */
  var DK = "pro:draft";
  function draftLoad() { try { ST.draft = JSON.parse(localStorage.getItem(DK) || "[]") || []; } catch (e) { ST.draft = []; } }
  function draftSave() { try { localStorage.setItem(DK, JSON.stringify(ST.draft)); } catch (e) {} }
  function draftAdd(row, qty) {
    var i = -1;
    for (var k = 0; k < ST.draft.length; k++) if (ST.draft[k].id === row.id) i = k;
    var rec = { id: row.id, name: row.name, sku: row.sku, warehouse: row.warehouse, server: Number(row.qty) || 0, counted: Number(qty) || 0, at: Date.now() };
    if (i >= 0) ST.draft[i] = rec; else ST.draft.push(rec);
    draftSave();
  }

  /* ---------- الهيكل ---------- */
  function isOn(v, key) { return v === key || (key.indexOf("soon:") === 0 && v === key); }
  function shell(body) {
    var code = sess().code || "";
    var side = SIDE.map(function (x) {
      var soon = x[2] === 1;
      return '<button class="' + (ST.view === x[0] ? "on " : "") + (soon ? "soon" : "") + '"' + (soon ? " disabled" : ' onclick="ProUI.go(\'' + x[0] + '\')"') + '>' +
        esc(x[1]) + (soon ? '<span class="pro-soon">قريب</span>' : "") + '</button>';
    }).join("");
    var nav = NAV.map(function (x) {
      var soon = x[2] === 1;
      return '<button class="' + (ST.view === x[0] ? "on " : "") + (soon ? "soon" : "") + '"' + (soon ? " disabled" : ' onclick="ProUI.go(\'' + x[0] + '\')"') + '>' + esc(x[1]) + '</button>';
    }).join("");
    return '<div class="pro-shell">' +
      '<aside class="pro-side"><div class="brand">Inventory Pro</div>' + side +
        '<div class="side-foot">' + (code ? "الشركة: " + nm(code) + "<br>" : "") +
        '<button class="pro-link" style="color:rgba(255,255,255,.75);padding:6px 0" onclick="ProUI.theme()">تبديل الثيم</button></div></aside>' +
      '<main class="pro-main">' + body + '</main>' +
      '<nav class="pro-nav">' + nav + '</nav></div>';
  }
  function head(title, extra) { return '<div class="pro-head"><h1>' + esc(title) + '</h1>' + (extra || "") + '</div>'; }
  function errBox() { return ST.err ? '<div class="pro-err">' + esc(ST.err) + '</div>' : ""; }

  /* ---------- لوحة التحكم ---------- */
  function viewDash() {
    var rows = ST.items, total = 0, low = 0, out = 0, haveCost = ST.ctx && ST.ctx.can_cost;
    rows.forEach(function (r) {
      if (r.value != null) total += Number(r.value) || 0;
      if (r.status === "low") low++;
      if (r.status === "out") out++;
    });
    var need = rows.filter(function (r) { return r.status !== "ok"; });
    var hour = new Date().getHours();
    var greet = hour < 12 ? "صباح الخير" : hour < 18 ? "مساء الخير" : "مساء الخير";
    var code = sess().code || "";

    var kpis = '<div class="pro-kpis">' +
      '<div class="pro-kpi"><span>قيمة المخزون</span><b>' + (haveCost ? eg(total) : "—") + '</b><i>' + (haveCost ? "بمتوسط التكلفة" : "مخفية عن دورك") + '</i></div>' +
      '<div class="pro-kpi"><span>أصناف حرجة</span><b>' + n(out) + '</b><i>رصيد صفر أو بالسالب</i></div>' +
      '<div class="pro-kpi"><span>أصناف منخفضة</span><b>' + n(low) + '</b><i>تحت حد إعادة الطلب</i></div>' +
      '<div class="pro-kpi"><span>مسودات الجرد</span><b>' + n(ST.draft.length) + '</b><i>محفوظة على الجهاز</i></div>' +
    '</div>';

    var chart = '<div class="pro-card pro-chart"><h3>الحركة الشهرية</h3>' +
      '<div style="height:180px;border:1px dashed #DCE3EA;border-radius:12px;display:flex;align-items:center;justify-content:center;text-align:center;padding:0 18px;color:#64748B;font-size:12.5px">' +
      'مفيش حركات مخزنية مسجّلة لسه.<br>الرسم بيظهر أول ما تتراكم حركات الوارد والمنصرف.</div>' +
      '<div class="pro-mut pro-sm" style="margin-top:8px">وارد · منصرف — آخر ٧ شهور</div></div>';

    var reorder = '<div class="pro-card"><h3>محتاج إعادة طلب <span class="pro-mut">' + n(need.length) + ' صنف</span></h3>' +
      (need.slice(0, 6).map(function (r) {
        return '<div class="pro-row"><span class="nm">' + nm(r.name) + '<br><span class="pro-mut pro-sm">' + nm(r.warehouse || "") + '</span></span>' +
          '<span style="text-align:end"><bdi class="pro-num" style="font-weight:700">' + n(r.qty) + '</bdi> ' + statusBadge(r) + '</span></div>';
      }).join("") || '<div class="pro-empty">مفيش أصناف محتاجة إعادة طلب.</div>') +
      '<button class="pro-btn wide" style="margin-top:12px" disabled>اعمل أمر شراء<span class="pro-soon">قريب</span></button></div>';

    var adj = '<div class="pro-card"><h3>آخر التسويات</h3><div class="pro-empty">مفيش تسويات مسجّلة — أول تسوية جرد هتظهر هنا.</div></div>';

    var body = '<div class="pro-hello">' + greet + '</div>' +
      '<p class="pro-sub">' + (code ? "الشركة: " + nm(code) + " · " : "") + "ملخص المخزن النهاردة</p>" +
      errBox() + kpis +
      '<button class="pro-btn wide pro-cta" style="margin-bottom:12px" onclick="ProUI.go(\'scan\')">ابدأ الجرد بالمسح</button>' +
      '<div class="pro-grid">' + chart + reorder + '</div>' + adj +
      '<p class="pro-mut pro-sm">كل رقم فوق من أرصدة الأصناف نفسها (الكمية × متوسط التكلفة) — مفيش رقم محسوب هنا.</p>';
    return shell(body);
  }

  /* ---------- الأصناف ---------- */
  function kpi(label, big, sub) {
    return '<div class="pro-kpi"><span>' + esc(label) + '</span><b>' + big + '</b><i>' + esc(sub) + '</i></div>';
  }
  function viewProducts() {
    var rows = ST.items, canCost = !!(ST.ctx && ST.ctx.can_cost);
    var totalValue = 0, outN = 0, lowN = 0, okN = 0;
    rows.forEach(function (r) {
      if (r.value != null) totalValue += Number(r.value) || 0;
      if (r.status === "out") outN++;
      else if (r.status === "low") lowN++;
      else okN++;
    });
    var whName = (ST.ctx.warehouses || []).filter(function (w) { return String(ST.wh) === String(w.id); }).map(function (w) { return w.name; })[0];
    var stName = { ok: "متاح", low: "منخفضة", out: "حرجة" }[ST.status] || "";
    var bits = [];
    if (ST.q) bits.push("بحث «" + ST.q + "»");
    if (whName) bits.push("مخزن " + whName);
    if (stName) bits.push(stName);
    var showCounts = ST.status === "";
    var tabs = [["", "الكل", rows.length], ["ok", "متاح", okN], ["low", "منخفضة", lowN], ["out", "حرجة", outN]].map(function (t) {
      return '<button class="pro-tab' + (ST.status === t[0] ? " on" : "") + '" onclick="ProUI.setStatus(\'' + t[0] + '\')">' +
        esc(t[1]) + (showCounts ? '<u>' + n(t[2]) + '</u>' : "") + '</button>';
    }).join("");
    var banner = bits.length ? '<div class="pro-note info"><span>الفلتر شغال: ' + esc(bits.join(" · ")) + ' — ' + n(rows.length) + ' صنف في العرض.</span>' +
      '<button class="pro-link" style="flex:none" onclick="ProUI.clearFilters()">شيل الفلاتر</button></div>' : "";

    var body = head("الأصناف", '<button class="pro-btn ghost" onclick="ProUI.reload()">تحديث</button>') + errBox() +
      '<div class="pro-kpis">' +
        kpi("الأصناف في العرض", n(rows.length), bits.length ? "بعد البحث والفلتر" : "كل أصناف الشركة") +
        kpi("قيمة المخزون", canCost ? eg(totalValue) : "—", canCost ? "بمتوسط التكلفة" : "مخفية عن دورك") +
        kpi("أصناف حرجة", n(outN), "رصيد صفر أو بالسالب") +
        kpi("أصناف منخفضة", n(lowN), "تحت حد إعادة الطلب") +
      '</div>' +
      '<div class="pro-card">' +
        '<div class="pro-filters" style="margin:0">' +
          '<label class="pro-field" style="flex:1;min-width:200px"><span>بحث</span>' +
            '<input class="pro-input" placeholder="دوّر بالاسم أو SKU أو الباركود" value="' + esc(ST.q) + '" oninput="ProUI.setQ(this.value)"></label>' +
          '<label class="pro-field" style="flex:none"><span>المخزن</span><select onchange="ProUI.setWh(this.value)"><option value="">كل المخازن</option>' + (ST.ctx.warehouses || []).map(function (w) {
            return '<option value="' + w.id + '"' + (String(ST.wh) === String(w.id) ? " selected" : "") + '>' + esc(w.name) + '</option>';
          }).join("") + '</select></label>' +
        '</div>' +
        '<div class="pro-tabs">' + tabs + '</div>' +
      '</div>' + banner +
      '<div class="pro-list">' + (ST.items.map(function (r) {
        return '<div class="pro-lrow" onclick="ProUI.openItem(' + r.id + ')"><div class="l1"><span class="nm">' + nm(r.name) + '</span>' +
          '<b class="pro-num" style="font-size:16px">' + n(r.qty) + '</b></div>' +
          '<div class="l2"><span class="pro-mut pro-sm">SKU <bdi class="pro-num">' + esc(r.sku || '—') + '</bdi> · ' + nm(r.warehouse || '—') + '</span>' + statusBadge(r) + '</div>' +
          '<div class="pro-mut pro-sm" style="margin-top:3px">حد الطلب <bdi class="pro-num">' + n(r.reorder) + '</bdi>' + (canCost ? ' · القيمة <bdi class="pro-num">' + eg(r.value) + '</bdi>' : '') + '</div></div>';
      }).join("") || '<div class="pro-empty">مفيش أصناف مطابقة للفلتر ده.</div>') + '</div>' +
      '<div class="pro-wrap"><table class="pro-tbl"><thead><tr><th>الصنف</th><th>SKU</th><th>المخزن</th><th>الكمية</th><th>حد الطلب</th>' +
        (ST.ctx.can_cost ? '<th>التكلفة</th><th>القيمة</th>' : "") + '<th>الحالة</th></tr></thead><tbody>' +
        (ST.items.map(function (r) {
          return '<tr onclick="ProUI.openItem(' + r.id + ')"><td class="nm-cell" title="' + esc(r.name) + '">' + nm(r.name) + '</td>' +
            '<td class="pro-num">' + esc(r.sku || "—") + '</td><td>' + nm(r.warehouse || "—") + '</td>' +
            '<td class="pro-num" style="font-weight:700">' + n(r.qty) + '</td><td class="pro-num">' + n(r.reorder) + '</td>' +
            (ST.ctx.can_cost ? '<td class="pro-num">' + eg(r.cost) + '</td><td class="pro-num">' + eg(r.value) + '</td>' : "") +
            '<td>' + statusBadge(r) + '</td></tr>';
        }).join("") || '<tr><td colspan="8"><div class="pro-empty">مفيش أصناف مطابقة للفلتر ده.</div></td></tr>') +
      '</tbody></table></div>' +
      '<p class="pro-mut pro-sm" style="margin-top:8px">' + n(ST.items.length) + ' صنف معروض · التكلفة والقيمة بيظهروا حسب صلاحية العضو.</p>';
    return shell(body);
  }

  /* ---------- كارت الصنف ---------- */
  function viewItem() {
    var it = ST.item;
    if (!it) return shell(head("كارت الصنف") + '<div class="pro-empty">اختار صنف من جدول الأصناف.</div>');
    var qty = Number(it.qty) || 0, reorder = Number(it.reorder) || 0;
    var note;
    if (qty < 0) note = '<div class="pro-note bad"><span><b>رصيد بالسالب.</b> معناه صرف أكتر من الوارد المسجّل — راجع آخر حركة قبل أي تسوية.</span></div>';
    else if (qty === 0 || it.status === "out") note = '<div class="pro-note bad"><span><b>الصنف نافد.</b> مفيش رصيد متاح في المخزن، ومحتاج إعادة طلب.</span></div>';
    else if (reorder > 0 && qty <= reorder) note = '<div class="pro-note warn"><span><b>تحت حد إعادة الطلب (<bdi class="pro-num">' + n(reorder) + '</bdi>).</b> الرصيد قرب يخلص.</span></div>';
    else note = '<div class="pro-note ok"><span><b>الرصيد متاح.</b> فوق حد إعادة الطلب.</span></div>';
    var mini = '<div class="pro-mini">' +
      '<div><span>حد إعادة الطلب</span><b>' + n(reorder) + '</b></div>' +
      '<div><span>متوسط التكلفة</span><b>' + (it.cost != null ? eg(it.cost) : 'مخفية عن دورك') + '</b></div>' +
      '<div><span>قيمة الرصيد</span><b>' + (it.value != null ? eg(it.value) : 'مخفية عن دورك') + '</b></div>' +
      '<div><span>الصلاحية</span><b>' + (it.expiry ? esc(it.expiry) : 'مش مسجلة') + '</b></div>' +
    '</div>';
    var body = head("كارت الصنف", '<button class="pro-btn ghost" onclick="ProUI.go(\'products\')">رجوع</button>') +
      '<div class="pro-card"><div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start">' +
        '<div><b style="font-size:17px">' + nm(it.name) + '</b>' +
        '<p class="pro-mut pro-sm" style="margin:4px 0 0">SKU <bdi class="pro-num">' + esc(it.sku || "—") + '</bdi> · باركود <bdi class="pro-num">' + esc(it.barcode || "—") + '</bdi></p></div>' +
        statusBadge(it) + '</div>' +
        '<div style="margin-top:12px"><span class="pro-mut pro-sm">الرصيد الحالي</span>' +
        '<div style="display:flex;align-items:baseline;gap:8px"><b class="pro-num" style="font-size:34px;line-height:1.15">' + n(qty) + '</b><span class="pro-mut">' + esc(it.unit || "قطعة") + '</span></div></div>' +
        mini +
      '</div>' + note +
      '<div class="pro-card"><h3>الرصيد في كل مخزن</h3>' +
        ((it.balances || []).map(function (b) {
          return '<div class="pro-row"><span>' + nm(b.warehouse) + '</span><b class="pro-num">' + n(b.qty) + '</b></div>';
        }).join("") || '<p class="pro-mut">الصنف ده مش مربوط بكتالوج، فمفيش صفوف تانية تتقارن.</p>') + '</div>' +
      '<div class="pro-card"><h3>آخر الحركات</h3>' +
        ((it.movements || []).map(function (m) {
          return '<div class="pro-row"><span class="pro-mut pro-sm">' + esc(safeDate(m.at, true)) + '</span><b class="pro-num">' + esc(m.kind) + ' · ' + n(m.qty) + '</b></div>';
        }).join("") || '<p class="pro-mut">مفيش حركات مسجّلة للصنف ده.</p>') + '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="pro-btn ghost" disabled>اقترح رف تاني<span class="pro-soon">قريب</span></button>' +
        '<button class="pro-btn ghost" disabled>اطبع ملصق<span class="pro-soon">قريب</span></button></div>';
    return shell(body);
  }

  /* ---------- الجرد بالمسح ---------- */
  function viewScan() {
    var body = head("الجرد بالمسح", '<button class="pro-btn ghost" onclick="ProUI.clearDraft()">امسح المسودة</button>') +
      (ST.online ? "" : '<div class="pro-err">إنت أوفلاين — الشغل بيتحفظ في مسودة على الجهاز، وبيترفع لما النت يرجع.</div>') + errBox() +
      '<div class="pro-scan"><div class="frame">مسح مستمر · ' + nm((ST.ctx.warehouses || []).map(function (w) { return w.name; }).join(" / ") || "كل المخازن") + '</div>' +
        '<input id="pro-code" placeholder="باركود أو SKU" onkeydown="if(event.key===\'Enter\')ProUI.find()">' +
        '<div style="display:flex;gap:8px;margin-top:10px"><input id="pro-qty" type="number" inputmode="decimal" placeholder="الكمية المعدودة" style="flex:1">' +
        '<button class="pro-btn" style="min-width:120px" onclick="ProUI.find()">سجّل</button></div>' +
      '</div>' +
      '<div class="pro-card"><h3>المسودة <span class="pro-mut">' + n(ST.draft.length) + '</span></h3>' +
        (ST.draft.map(function (d) {
          var diff = Number(d.counted) - Number(d.server);
          return '<div class="pro-row"><span class="nm">' + nm(d.name) + '<br><span class="pro-mut pro-sm">' + nm(d.warehouse || "") + '</span></span>' +
            '<span><bdi class="pro-num">' + n(d.counted) + '</bdi> <span class="pro-badge ' + (diff === 0 ? "pro-ok" : diff > 0 ? "pro-warn" : "pro-bad") + '">' + (diff > 0 ? "+" : "") + n(diff) + '</span></span></div>';
        }).join("") || '<div class="pro-empty">مفيش مسح لسه. امسح أول صنف.</div>') +
        (ST.draft.length ? '<button class="pro-btn wide" style="margin-top:12px" onclick="ProUI.go(\'conflict\')">مراجعة الفروق</button>' : "") +
      '</div>' +
      '<p class="pro-mut pro-sm">المسودة ما بترفعش رصيد لوحدها — أي تغيير رصيد بيمشي من حركة مخزنية بعد التأكيد.</p>';
    return shell(body);
  }

  /* ---------- تسوية الفروق ---------- */
  function viewConflict() {
    var rows = ST.draft;
    var top = head("تسوية الفروق", '<button class="pro-btn ghost" onclick="ProUI.go(\'scan\')">رجوع للمسح</button>') + errBox();
    if (!rows.length) return shell(top + '<div class="pro-card"><div class="pro-empty">مفيش فروق — مفيش مسودة فيها عدّ.</div></div>');
    var up = 0, upSum = 0, down = 0, downSum = 0, sum = 0;
    rows.forEach(function (d) {
      var diff = Number(d.counted) - Number(d.server);
      sum += diff;
      if (diff > 0) { up++; upSum += diff; } else if (diff < 0) { down++; downSum += diff; }
    });
    var kpis = '<div class="pro-kpis">' +
      kpi("أصناف فيها فرق", n(rows.length), "من مسودة العدّ") +
      kpi("زيادة", (upSum > 0 ? "+" : "") + n(upSum), n(up) + " صنف عدّك أكتر") +
      kpi("نقص", n(downSum), n(down) + " صنف عدّك أقل") +
      kpi("صافي الفرق", (sum > 0 ? "+" : "") + n(sum), "بمجموع الوحدات") +
    '</div>';
    var body = top + kpis +
      '<div class="pro-note info"><span>كل صف = رصيد السيرفر قصاد عدّك. التطبيق على الرصيد بيتعمل من حركة مخزنية بعد التأكيد.</span></div>' +
      '<div class="pro-card"><h3>الفرق بين عدّك ورصيد السيرفر <span class="pro-mut">' + n(rows.length) + ' صنف</span></h3>' +
        rows.map(function (d) {
          var diff = Number(d.counted) - Number(d.server);
          var cls = diff === 0 ? "pro-ok" : diff > 0 ? "pro-warn" : "pro-bad";
          return '<div class="pro-drow"><span class="nm">' + nm(d.name) + '<br><span class="pro-mut pro-sm">' + nm(d.warehouse || "") + '</span></span>' +
            '<span class="nums"><span class="pro-pill">السيرفر <bdi class="pro-num">' + n(d.server) + '</bdi></span>' +
            '<span class="pro-pill">عدّك <bdi class="pro-num">' + n(d.counted) + '</bdi></span>' +
            '<span class="pro-diff ' + cls + '">' + (diff > 0 ? "+" : "") + n(diff) + '</span></span></div>';
        }).join("") +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">' +
          '<button class="pro-btn" onclick="ProUI.resolve(\'recount\')">أعيد العد</button>' +
          '<button class="pro-btn ghost" onclick="ProUI.resolve(\'apply\')">طبّق الفرق على الرصيد الجديد<span class="pro-soon">قريب</span></button>' +
          '<button class="pro-btn ghost" onclick="ProUI.resolve(\'server\')">سيب رصيد السيرفر</button>' +
        '</div></div>';
    return shell(body);
  }

  /* ---------- المشتريات ---------- */
  function r2(x) { return Math.round((Number(x) || 0) * 100) / 100; }
  /* نفس قواعد التطبيق بالحرف: الكاش من paid_amount، والمستند المستلم بياخد صفر آجل، والمرتجع بيقلب الإشارة */
  function docCash(d) {
    var total = Number(d.total || 0);
    if (d.status === "received" || d.status === "historical") return 0;
    if (d.kind === "sale") return d.payment_type === "cash" ? total : 0;
    if (d.paid_amount != null) return Math.min(Math.max(Number(d.paid_amount) || 0, 0), total);
    return d.payment_type === "cash" ? total : 0;
  }
  function docCredit(d) {
    if (d.status === "received" || d.status === "historical") return 0;
    var c = r2(Number(d.total || 0) - docCash(d));
    if (d.kind === "return" || d.kind === "purchase_return") return -c;
    return c;
  }
  function partyBal(p) {
    var P = ST.pur || {}, b = Number(p.opening_balance || 0);
    (P.docs || []).forEach(function (d) { if (Number(d.party_id) === Number(p.id)) b += docCredit(d); });
    (P.pays || []).forEach(function (x) { if (Number(x.party_id) === Number(p.id)) b -= Number(x.amount || 0); });
    return r2(b);
  }
  function kindAr(k) { return { purchase: "فاتورة شراء", purchase_return: "مرتجع شراء", sale: "فاتورة بيع", return: "مرتجع بيع" }[k] || k; }
  function safeDate(ts, withTime) {
    if (ts == null || ts === "") return "—";
    var d;
    var num = Number(ts);
    if (isFinite(num) && num > 0) { d = new Date(num); }
    else { var str = String(ts).trim(); if (!str) return "—"; d = new Date(str); }
    if (!d || isNaN(d.getTime())) return "—";
    try { return withTime ? d.toLocaleString("ar-EG") : d.toLocaleDateString("ar-EG"); }
    catch (e) { return "—"; }
  }
  function dstr(ts) { return safeDate(ts, false); }
  function supplierName(id) {
    var P = ST.pur || {}, hit = (P.parties || []).filter(function (p) { return Number(p.id) === Number(id); })[0];
    return hit ? hit.name : "—";
  }
  function loadPurch() {
    ST.busy = 1;
    var start = ST.ctx ? Promise.resolve(ST.ctx) : rpc("pro_ctx", {});
    return start.then(function (ctx) {
      ST.ctx = ctx || ST.ctx;
      var cid = (ctx || {}).company_id;
      return Promise.all([
        sbGet("shop_parties", "select=*&company_id=eq." + cid + "&order=id.asc"),
        sbGet("shop_documents", "select=*&company_id=eq." + cid + "&order=id.desc&limit=600"),
        sbGet("shop_document_lines", "select=*&company_id=eq." + cid + "&order=id.asc&limit=3000"),
        sbGet("shop_payments", "select=*&company_id=eq." + cid + "&order=id.desc&limit=600")
      ]);
    }).then(function (res) {
      ST.pur = { parties: res[0] || [], docs: res[1] || [], lines: res[2] || [], pays: res[3] || [] };
      ST.err = ""; ST.busy = 0; render();
    }).catch(function (e) { ST.busy = 0; ST.err = e.message; render(); });
  }
  function viewPurchases() {
    var P = ST.pur;
    var top = head("المشتريات", '<button class="pro-btn ghost" onclick="ProUI.reloadPurch()">تحديث</button>') + errBox();
    if (!P) return shell(top + '<div class="pro-skel"></div><div class="pro-skel"></div>');
    var canMoney = !!(ST.ctx && ST.ctx.can_cost);
    var parties = (P.parties || []).filter(function (p) { return p.kind !== "customer"; });
    var docs = P.docs || [], lines = P.lines || [], pays = P.pays || [];
    var purDocs = docs.filter(function (d) { return d.kind === "purchase"; });
    var retDocs = docs.filter(function (d) { return d.kind === "purchase_return"; });
    var lineBy = {};
    lines.forEach(function (l) { (lineBy[l.document_id] || (lineBy[l.document_id] = [])).push(l); });
    var money = function (v) { return canMoney ? eg(v) : "—"; };

    var due = 0, creditTotal = 0, cashTotal = 0, overdue = 0;
    purDocs.forEach(function (d) {
      var c = docCredit(d);
      creditTotal += c; cashTotal += docCash(d);
      if (d.status !== "received" && c > 0.005) {
        if (d.due_date && Number(d.due_date) < Date.now()) overdue += c;
      }
    });
    var suppBal = 0;
    parties.forEach(function (p) { var b = partyBal(p); if (b > 0) suppBal += b; });
    var kpis = '<div class="pro-kpis">' +
      kpi("الموردين", n(parties.length), "على الشركة") +
      kpi("فواتير الشراء", n(purDocs.length), canMoney ? "إجمالي " + eg(purDocs.reduce(function (a, d) { return a + Number(d.total || 0); }, 0)) : "القيمة مخفية عن دورك") +
      kpi("المستحق للموردين", money(suppBal), canMoney ? "أرصدة دائنة" : "مخفية عن دورك") +
      kpi("آجل متأخر", money(overdue), canMoney ? "فاتورة عدّت تاريخ استحقاقها" : "مخفي عن دورك") +
    '</div>';

    var tab = ST.ptab || "invoices";
    var unpaidDocs = purDocs.filter(function (d) { return docCredit(d) > 0.005; });
    var tabs = [["invoices", "فواتير الشراء", purDocs.length], ["receipts", "استلام بضاعة", purDocs.length],
      ["returns", "مرتجع لمورد", retDocs.length], ["suppliers", "الموردين", parties.length],
      ["statement", "كشف حساب وأرصدة", parties.length],
      ["rep_party", "تقرير حسب المورد", parties.length], ["rep_item", "تقرير حسب الصنف", 0],
      ["unpaid", "فواتير لم تُسدد", unpaidDocs.length], ["prices90", "أسعار الشراء ٩٠ يوم", 0]].map(function (t) {
      return '<button class="pro-tab' + (tab === t[0] ? " on" : "") + '" onclick="ProUI.ptab(\'' + t[0] + '\')">' + esc(t[1]) + (t[2] ? '<u>' + n(t[2]) + '</u>' : '') + '</button>';
    }).join("");

    var body = top + kpis + '<div class="pro-card" style="padding-bottom:12px"><div class="pro-tabs pro-tabs-wrap" style="margin-top:0">' + tabs + '</div></div>';

    function docRow(d, extra) {
      var c = docCredit(d), cash = docCash(d);
      var st = d.status === "received" ? '<span class="pro-badge pro-ok">مستلم</span>' :
        d.status === "historical" ? '<span class="pro-badge">قديم</span>' :
        d.order_status === "partial" ? '<span class="pro-badge pro-warn">استلام جزئي</span>' :
        d.order_status === "ordered" ? '<span class="pro-badge pro-warn">مطلوب</span>' : "";
      return '<div class="pro-row"><span class="nm">' + nm(kindAr(d.kind) + " " + (d.number || "")) +
        (d.supplier_invoice_no ? ' <span class="pro-mut pro-sm">· فاتورة المورد ' + nm(d.supplier_invoice_no) + '</span>' : "") +
        '<br><span class="pro-mut pro-sm">' + nm(supplierName(d.party_id)) + " · " + esc(dstr(d.created_at)) +
        (d.due_date ? " · استحقاق " + esc(dstr(d.due_date)) : "") + '</span></span>' +
        '<span style="text-align:end">' + (canMoney ? '<bdi class="pro-num" style="font-weight:700">' + eg(d.total) + '</bdi>' +
          '<br><span class="pro-mut pro-sm">' + (d.payment_type === "cash" ? "نقدي" : "آجل") +
          (canMoney ? " · مدفوع " + eg(cash) + (Math.abs(c) > 0.005 ? " · باقي " + eg(c) : "") : "") + '</span>' : '<span class="pro-mut pro-sm">القيمة مخفية</span>') +
        ' ' + st + (extra || "") + '</span></div>';
    }

    if (tab === "invoices") {
      body += '<div class="pro-card"><h3>فواتير الشراء <span class="pro-mut">' + n(purDocs.length) + '</span></h3>' +
        (purDocs.map(function (d) { return docRow(d); }).join("") || '<div class="pro-empty">مفيش فواتير شراء مسجّلة.</div>') + '</div>';
    } else if (tab === "receipts") {
      var rec = purDocs.map(function (d) {
        var ls = lineBy[d.id] || [];
        var ord = 0, got = 0;
        ls.forEach(function (l) { ord += Number(l.qty) || 0; if (l.received_qty != null) got += Number(l.received_qty) || 0; });
        return { d: d, ls: ls.length, ord: ord, got: got };
      }).filter(function (x) { return x.ls > 0; });
      body += '<div class="pro-card"><h3>استلام بضاعة <span class="pro-mut">' + n(rec.length) + ' فاتورة ليها بنود</span></h3>' +
        (rec.map(function (x) {
          var pct = x.ord > 0 ? Math.min(100, (x.got / x.ord) * 100) : 0;
          return '<div class="pro-row"><span class="nm">' + nm("فاتورة شراء " + (x.d.number || "")) +
            '<br><span class="pro-mut pro-sm">' + nm(supplierName(x.d.party_id)) + " · " + n(x.ls) + " بند · مستلم " + n(x.got) + " من " + n(x.ord) + '</span></span>' +
            '<span style="text-align:end;min-width:120px">' + bar(pct, "#15803D") + '<br><span class="pro-mut pro-sm">' + pct.toFixed(0) + '%</span></span></div>';
        }).join("") || '<div class="pro-empty">مفيش بنود استلام مسجّلة.</div>') +
        '<p class="pro-mut pro-sm" style="margin-top:8px">نسبة الاستلام محسوبة من received_qty في بنود الفاتورة نفسها.</p></div>';
    } else if (tab === "returns") {
      body += '<div class="pro-card"><h3>مرتجع لمورد <span class="pro-mut">' + n(retDocs.length) + '</span></h3>' +
        (retDocs.map(function (d) { return docRow(d); }).join("") || '<div class="pro-empty">مفيش مرتجعات موردين مسجّلة.</div>') + '</div>';
    } else if (tab === "suppliers") {
      body += '<div class="pro-card"><h3>الموردين <span class="pro-mut">' + n(parties.length) + '</span></h3>' +
        (parties.map(function (p) {
          var b = partyBal(p);
          var word = Math.abs(b) <= 0.005 ? '<span class="pro-badge pro-ok">خالص</span>' :
            b > 0 ? '<span class="pro-badge pro-warn">دائن — له علينا ' + money(b) + '</span>' :
            '<span class="pro-badge pro-bad">مدين — لنا عنده ' + money(-b) + '</span>';
          var cnt = purDocs.filter(function (d) { return Number(d.party_id) === Number(p.id); }).length;
          return '<div class="pro-row"><span class="nm">' + nm(p.name) + (Number(p.active) === 0 ? ' <span class="pro-soon" style="margin:0">موقوف</span>' : "") +
            '<br><span class="pro-mut pro-sm">' + (p.phone ? nm(p.phone) + " · " : "") + n(cnt) + ' فاتورة شراء' +
            (canMoney && Number(p.credit_limit) ? " · حد ائتمان " + eg(p.credit_limit) : "") + '</span></span>' +
            '<span style="text-align:end">' + word + '</span></div>';
        }).join("") || '<div class="pro-empty">مفيش موردين مسجّلين.</div>') + '</div>';
    } else if (tab === "statement") {
      var sel = ST.party || (parties[0] && parties[0].id) || null;
      var p0 = parties.filter(function (p) { return Number(p.id) === Number(sel); })[0];
      var opts = parties.map(function (p) {
        return '<option value="' + p.id + '"' + (Number(p.id) === Number(sel) ? " selected" : "") + '>' + esc(p.name) + '</option>';
      }).join("");
      if (!p0) {
        body += '<div class="pro-card"><div class="pro-empty">مفيش موردين لعرض كشف حساب.</div></div>';
      } else {
        var moves = [];
        docs.forEach(function (d) {
          if (Number(d.party_id) !== Number(p0.id)) return;
          if (d.status === "historical" || d.status === "received") return;
          var cr = docCredit(d);
          if (Math.abs(cr) <= 0.005 && d.payment_type === "cash") return;
          moves.push({ at: Number(d.created_at) || 0, label: kindAr(d.kind) + " رقم " + (d.number || "") + (d.supplier_invoice_no ? " — فاتورة المورد " + d.supplier_invoice_no : ""), delta: cr, total: Number(d.total || 0) });
        });
        pays.forEach(function (x) {
          if (Number(x.party_id) !== Number(p0.id)) return;
          moves.push({ at: Number(x.created_at) || 0, label: "دفعة" + (x.note ? " — " + x.note : ""), delta: -Number(x.amount || 0), total: Number(x.amount || 0) });
        });
        moves.sort(function (a, b) { return a.at - b.at; });
        var run = Number(p0.opening_balance || 0);
        moves.forEach(function (m) { run = r2(run + m.delta); m.bal = run; });
        var rows = moves.slice().reverse().slice(0, 40);
        body += '<div class="pro-card"><h3>كشف حساب مورد <span class="pro-mut">' + nm(p0.name) + '</span></h3>' +
          '<label class="pro-mut pro-sm" for="pro-party">اختار المورد</label>' +
          '<select id="pro-party" class="pro-sel" onchange="ProUI.pickParty(this.value)">' + opts + '</select>' +
          '<div class="pro-kpis" style="margin-top:10px">' +
            kpi("الرصيد الافتتاحي", money(p0.opening_balance), "من بطاقة المورد") +
            kpi("الرصيد الحالي", money(run), Math.abs(run) <= 0.005 ? "خالص" : run > 0 ? "دائن — له علينا" : "مدين — لنا عنده") +
            kpi("عدد الحركات", n(moves.length), "فواتير ومرتجعات ودفعات") +
          '</div>' +
          (rows.map(function (m) {
            return '<div class="pro-row"><span class="nm">' + nm(m.label) + '<br><span class="pro-mut pro-sm">' + esc(dstr(m.at)) + '</span></span>' +
              '<span style="text-align:end">' + (canMoney ? '<bdi class="pro-num">' + eg(m.delta) + '</bdi><br><span class="pro-mut pro-sm">رصيد ' + eg(m.bal) + '</span>' : '<span class="pro-mut pro-sm">مخفي</span>') + '</span></div>';
          }).join("") || '<div class="pro-empty">مفيش حركات على المورد ده.</div>') +
          '<p class="pro-mut pro-sm" style="margin-top:8px">آخر ٤٠ حركة، الأحدث فوق. الرصيد = الافتتاحي + آجل المستندات − الدفعات، بنفس حساب التطبيق.</p></div>';
      }
    }

    if (tab === "rep_party") {
      var agg = parties.map(function (p) {
        var mine = purDocs.filter(function (d) { return Number(d.party_id) === Number(p.id); });
        var mineRet = retDocs.filter(function (d) { return Number(d.party_id) === Number(p.id); });
        var tot = 0, cash = 0, cred = 0;
        mine.forEach(function (d) { tot += Number(d.total || 0); cash += docCash(d); cred += docCredit(d); });
        var ret = mineRet.reduce(function (a, d) { return a + Number(d.total || 0); }, 0);
        return { p: p, n: mine.length, tot: tot, cash: cash, cred: cred, ret: ret, bal: partyBal(p) };
      }).filter(function (x) { return x.n || Math.abs(x.bal) > 0.005; })
        .sort(function (a, b) { return b.tot - a.tot; });
      var maxTot = agg.length ? agg[0].tot : 0;
      body += '<div class="pro-card"><h3>تقرير الشراء حسب المورد <span class="pro-mut">' + n(agg.length) + ' مورد</span></h3>' +
        '<div class="pro-mx"><table class="pro-rpt"><thead><tr><th class="mx-role">المورد</th><th class="rp-n">فواتير</th><th class="rp-n">إجمالي الشراء</th><th class="rp-n">نقدي</th><th class="rp-n">آجل</th><th class="rp-n">مرتجعات</th><th class="rp-n">الرصيد</th><th class="rp-b">الحجم</th></tr></thead><tbody>' +
        (agg.map(function (x) {
          return '<tr><td class="mx-role">' + nm(x.p.name) + '</td><td class="rp-n">' + n(x.n) + '</td><td class="rp-n">' + money(x.tot) + '</td><td class="rp-n">' + money(x.cash) + '</td><td class="rp-n">' + money(x.cred) + '</td><td class="rp-n">' + money(x.ret) + '</td><td class="rp-n">' + money(x.bal) + '</td><td class="rp-b">' + bar(maxTot > 0 ? (x.tot / maxTot) * 100 : 0) + '</td></tr>';
        }).join("") || '<tr><td colspan="8" class="pro-empty">مفيش بيانات.</td></tr>') +
        '</tbody></table></div></div>';
    } else if (tab === "rep_item") {
      var byItem = {};
      purDocs.forEach(function (d) {
        (lineBy[d.id] || []).forEach(function (l) {
          var k = l.item_id || l.sku || l.item_name || "—";
          var o = byItem[k] || (byItem[k] = { name: l.item_name || "—", sku: l.sku || "", qty: 0, cost: 0, last: 0, lastAt: 0, n: 0 });
          var q = Number(l.qty) || 0, c = Number(l.unit_cost) || 0;
          o.qty += q; o.cost += q * c; o.n++;
          if ((Number(d.created_at) || 0) >= o.lastAt) { o.lastAt = Number(d.created_at) || 0; o.last = c; }
        });
      });
      var items = Object.keys(byItem).map(function (k) { return byItem[k]; }).sort(function (a, b) { return b.cost - a.cost; }).slice(0, 25);
      var maxCost = items.length ? items[0].cost : 0;
      body += '<div class="pro-card"><h3>تقرير الشراء حسب الصنف <span class="pro-mut">أعلى ' + n(items.length) + ' بالتكلفة</span></h3>' +
        '<div class="pro-mx"><table class="pro-rpt"><thead><tr><th class="mx-role">الصنف</th><th class="rp-n">بنود</th><th class="rp-n">الكمية</th><th class="rp-n">إجمالي التكلفة</th><th class="rp-n">متوسط السعر</th><th class="rp-n">آخر سعر</th><th class="rp-b">الحجم</th></tr></thead><tbody>' +
        (items.map(function (o) {
          return '<tr><td class="mx-role">' + nm(o.name) + (o.sku ? ' <span class="pro-mut pro-sm">' + nm(o.sku) + '</span>' : '') + '</td><td class="rp-n">' + n(o.n) + '</td><td class="rp-n">' + n(o.qty) + '</td><td class="rp-n">' + money(o.cost) + '</td><td class="rp-n">' + money(o.qty > 0 ? o.cost / o.qty : 0) + '</td><td class="rp-n">' + money(o.last) + '</td><td class="rp-b">' + bar(maxCost > 0 ? (o.cost / maxCost) * 100 : 0) + '</td></tr>';
        }).join("") || '<tr><td colspan="7" class="pro-empty">مفيش بنود شراء مسجّلة.</td></tr>') +
        '</tbody></table></div>' +
        '<p class="pro-mut pro-sm" style="margin-top:8px">الكمية والتكلفة من بنود فواتير الشراء نفسها (qty × unit_cost) — مفيش حساب من عندنا.</p></div>';
    } else if (tab === "unpaid") {
      var open = unpaidDocs.slice().sort(function (a, b) {
        var ad = a.due_date ? Number(a.due_date) : 9e15, bd = b.due_date ? Number(b.due_date) : 9e15;
        return ad - bd;
      });
      body += '<div class="pro-card"><h3>فواتير شراء لم تُسدد <span class="pro-mut">' + n(open.length) + ' فاتورة · ' + money(open.reduce(function (a, d) { return a + docCredit(d); }, 0)) + '</span></h3>' +
        (open.map(function (d) {
          var c = docCredit(d), late = d.due_date ? Math.floor((Date.now() - Number(d.due_date)) / 86400000) : null;
          var tag = late == null ? '<span class="pro-mut pro-sm">بدون تاريخ استحقاق</span>' :
            late > 0 ? '<span class="pro-badge pro-bad">متأخر ' + n(late) + ' يوم</span>' :
            '<span class="pro-badge pro-warn">باقي ' + n(-late) + ' يوم</span>';
          return '<div class="pro-row"><span class="nm">' + nm("فاتورة شراء " + (d.number || "")) +
            (d.supplier_invoice_no ? ' <span class="pro-mut pro-sm">· فاتورة المورد ' + nm(d.supplier_invoice_no) + '</span>' : "") +
            '<br><span class="pro-mut pro-sm">' + nm(supplierName(d.party_id)) + " · " + esc(dstr(d.created_at)) + '</span></span>' +
            '<span style="text-align:end">' + (canMoney ? '<bdi class="pro-num" style="font-weight:700">' + eg(c) + '</bdi>' : '<span class="pro-mut pro-sm">مخفي</span>') + '<br>' + tag + '</span></div>';
        }).join("") || '<div class="pro-empty">مفيش فواتير شراء عليها آجل.</div>') +
        '<p class="pro-mut pro-sm" style="margin-top:8px">المتبقي = إجمالي الفاتورة − المدفوع، والمستند المستلم بياخد صفر آجل زي التطبيق.</p></div>';
    } else if (tab === "prices90") {
      var cut = Date.now() - 90 * 86400000, pr = {};
      purDocs.forEach(function (d) {
        if ((Number(d.created_at) || 0) < cut) return;
        (lineBy[d.id] || []).forEach(function (l) {
          var k = l.item_id || l.sku || l.item_name || "—";
          var o = pr[k] || (pr[k] = { name: l.item_name || "—", sku: l.sku || "", rows: [] });
          o.rows.push({ at: Number(d.created_at) || 0, c: Number(l.unit_cost) || 0, sup: supplierName(d.party_id) });
        });
      });
      var plist = Object.keys(pr).map(function (k) {
        var o = pr[k];
        o.rows.sort(function (a, b) { return a.at - b.at; });
        var cs = o.rows.map(function (r) { return r.c; });
        var first = cs[0], last = cs[cs.length - 1];
        return { name: o.name, sku: o.sku, n: cs.length, last: last, first: first,
          min: Math.min.apply(null, cs), max: Math.max.apply(null, cs),
          avg: cs.reduce(function (a, b) { return a + b; }, 0) / (cs.length || 1),
          chg: first > 0 ? ((last - first) / first) * 100 : 0, sup: o.rows[o.rows.length - 1].sup, at: o.rows[o.rows.length - 1].at };
      }).filter(function (o) { return o.n > 0; }).sort(function (a, b) { return Math.abs(b.chg) - Math.abs(a.chg); }).slice(0, 25);
      body += '<div class="pro-card"><h3>أسعار الشراء آخر ٩٠ يوم <span class="pro-mut">' + n(plist.length) + ' صنف اتحرك سعره</span></h3>' +
        '<div class="pro-mx"><table class="pro-rpt"><thead><tr><th class="mx-role">الصنف</th><th class="rp-n">مرات</th><th class="rp-n">أول سعر</th><th class="rp-n">آخر سعر</th><th class="rp-n">أقل</th><th class="rp-n">أعلى</th><th class="rp-n">متوسط</th><th class="rp-n">التغير</th></tr></thead><tbody>' +
        (plist.map(function (o) {
          var cls = o.chg > 0.5 ? "pro-bad" : o.chg < -0.5 ? "pro-ok" : "";
          return '<tr><td class="mx-role">' + nm(o.name) + (o.sku ? ' <span class="pro-mut pro-sm">' + nm(o.sku) + '</span>' : '') + '</td><td class="rp-n">' + n(o.n) + '</td><td class="rp-n">' + money(o.first) + '</td><td class="rp-n">' + money(o.last) + '</td><td class="rp-n">' + money(o.min) + '</td><td class="rp-n">' + money(o.max) + '</td><td class="rp-n">' + money(o.avg) + '</td><td class="rp-n">' + (cls ? '<span class="pro-badge ' + cls + '">' : '') + (o.chg > 0 ? "+" : "") + o.chg.toFixed(1) + '%' + (cls ? '</span>' : '') + '</td></tr>';
        }).join("") || '<tr><td colspan="8" class="pro-empty">مفيش مشتريات في آخر ٩٠ يوم.</td></tr>') +
        '</tbody></table></div>' +
        '<p class="pro-mut pro-sm" style="margin-top:8px">التغير بين أول وآخر سعر شراء في الفترة، من بنود الفواتير — مفيش سعر محسوب.</p></div>';
    }

    body += '<div class="pro-note info"><span>الشاشة دي قراءة بس — إنشاء أو تعديل فاتورة شراء أو استلام أو مرتجع لسه من التطبيق الحالي، وأي تغيير هناك هيظهر هنا بعد التحديث.</span></div>' +
      '<div class="pro-note info"><span>الفرق اللي لسه موجود: استلام البضاعة في التطبيق القديم بيكتب رصيد الصنف على طول من غير حركة مخزن مسجّلة، وجداول المشتريات دي مقروءة بكود الشركة لوحده.</span></div>';
    return shell(body);
  }

  /* ---------- التقارير ---------- */
  function bar(pct, color) {
    var w = Math.max(0, Math.min(100, Number(pct) || 0));
    return '<span class="pro-bar"><i style="width:' + w.toFixed(1) + '%;background:' + (color || "#C2410C") + '"></i></span>';
  }
  function viewReports() {
    var rows = ST.items || [], canCost = !!(ST.ctx && ST.ctx.can_cost);
    var total = 0, qty = 0, outN = 0, lowN = 0, okN = 0, negN = 0;
    rows.forEach(function (r) {
      if (r.value != null) total += Number(r.value) || 0;
      qty += Number(r.qty) || 0;
      if (Number(r.qty) < 0) negN++;
      if (r.status === "out") outN++;
      else if (r.status === "low") lowN++;
      else okN++;
    });
    var kpis = '<div class="pro-kpis">' +
      kpi("قيمة المخزون", canCost ? eg(total) : "—", canCost ? "بمتوسط التكلفة" : "مخفية عن دورك") +
      kpi("أصناف في التقرير", n(rows.length), "صفوف مخزن × صنف") +
      kpi("إجمالي الكمية", n(qty), "مجموع الأرصدة") +
      kpi("نواقص", n(outN + lowN), n(outN) + " نافد · " + n(lowN) + " منخفض") +
    '</div>';

    /* تقرير المخازن */
    var byWh = {};
    rows.forEach(function (r) {
      var k = r.warehouse || "—";
      var o = byWh[k] || (byWh[k] = { n: 0, qty: 0, val: 0, out: 0 });
      o.n++; o.qty += Number(r.qty) || 0; o.val += Number(r.value) || 0;
      if (r.status !== "ok") o.out++;
    });
    var whKeys = Object.keys(byWh).sort(function (a, b) { return byWh[b].val - byWh[a].val; });
    var whRows = whKeys.map(function (k) {
      var o = byWh[k], pct = total > 0 ? (o.val / total) * 100 : 0;
      return '<tr><td class="mx-role">' + nm(k) + '</td><td class="rp-n">' + n(o.n) + '</td><td class="rp-n">' + n(o.qty) + '</td>' +
        '<td class="rp-n">' + (canCost ? eg(o.val) : "—") + '</td><td class="rp-b">' + (canCost ? bar(pct) + ' <span class="pro-mut pro-sm">' + pct.toFixed(1) + '%</span>' : "") + '</td></tr>';
    }).join("");
    var whCard = '<div class="pro-card"><h3>تقرير المخازن <span class="pro-mut">' + n(whKeys.length) + ' مخزن</span></h3>' +
      '<div class="pro-mx"><table class="pro-rpt"><thead><tr><th class="mx-role">المخزن</th><th class="rp-n">أصناف</th><th class="rp-n">كمية</th><th class="rp-n">القيمة</th><th class="rp-b">النسبة من قيمة المخزون</th></tr></thead><tbody>' +
      whRows + '</tbody></table></div></div>';

    /* توزيع الحالات */
    var stDef = [["ok", "متاح", okN, "#15803D"], ["low", "منخفض", lowN, "#B45309"], ["out", "نافد", outN, "#B91C1C"]];
    var stCard = '<div class="pro-card"><h3>توزيع حالات الأصناف</h3>' +
      stDef.map(function (t) {
        var pct = rows.length ? (t[2] / rows.length) * 100 : 0;
        return '<div class="pro-rpt-row"><span class="nm">' + esc(t[1]) + '</span><span class="rp-b">' + bar(pct, t[3]) +
          '</span><span class="rp-n">' + n(t[2]) + ' <span class="pro-mut pro-sm">' + pct.toFixed(0) + '%</span></span></div>';
      }).join("") +
      (negN ? '<p class="pro-mut pro-sm" style="margin-top:8px">فيهم ' + n(negN) + ' صنف رصيده بالسالب — محسوبين ضمن «نافد».</p>' : "") + '</div>';

    /* أعلى الأصناف بالقيمة */
    var byVal = canCost && total > 0;
    var top = rows.slice().sort(function (a, b) {
      return byVal ? (Number(b.value) || 0) - (Number(a.value) || 0) : Math.abs(Number(b.qty) || 0) - Math.abs(Number(a.qty) || 0);
    }).slice(0, 10);
    var maxV = top.length ? (byVal ? Number(top[0].value) || 0 : Math.abs(Number(top[0].qty) || 0)) : 0;
    var topCard = '<div class="pro-card"><h3>أعلى ١٠ أصناف ' + (byVal ? "بالقيمة" : "بالكمية") + ' <span class="pro-mut">' +
        (byVal ? "كمية × متوسط التكلفة" : (canCost ? "مفيش تكلفة مسجّلة على الشركة لسه — الترتيب بالكمية" : "القيمة مخفية عن دورك — الترتيب بالكمية")) + '</span></h3>' +
      (top.map(function (r) {
        var raw = byVal ? (Number(r.value) || 0) : Math.abs(Number(r.qty) || 0);
        var pct = maxV > 0 ? (raw / maxV) * 100 : 0;
        return '<div class="pro-rpt-row"><span class="nm">' + nm(r.name) + '<br><span class="pro-mut pro-sm">' + nm(r.warehouse || "") + ' · ' + nm(r.sku || "") + '</span></span>' +
          '<span class="rp-b">' + bar(pct) + '</span>' +
          '<span class="rp-n">' + (byVal ? eg(raw) : n(r.qty) + " قطعة") + '</span></div>';
      }).join("") || '<div class="pro-empty">مفيش أصناف على الشركة دي لسه.</div>') + '</div>';

    /* النواقص */
    var need = rows.filter(function (r) { return r.status !== "ok"; })
      .sort(function (a, b) { return (Number(a.qty) || 0) - (Number(b.qty) || 0); }).slice(0, 15);
    var needCard = '<div class="pro-card"><h3>النواقص <span class="pro-mut">' + n(outN + lowN) + ' صنف</span></h3>' +
      (need.map(function (r) {
        return '<div class="pro-row"><span class="nm">' + nm(r.name) + '<br><span class="pro-mut pro-sm">' + nm(r.warehouse || "") + ' · حد إعادة الطلب ' + n(r.reorder) + '</span></span>' +
          '<span style="text-align:end"><bdi class="pro-num" style="font-weight:700">' + n(r.qty) + '</bdi> ' + statusBadge(r) + '</span></div>';
      }).join("") || '<div class="pro-empty">مفيش نواقص — كل الأصناف فوق حد إعادة الطلب.</div>') + '</div>';

    var body = head("التقارير", '<button class="pro-btn ghost" onclick="ProUI.reload()">تحديث</button>' +
        '<button class="pro-btn ghost" style="margin-inline-start:8px" onclick="ProUI.csv()">نزّل CSV</button>') +
      errBox() + kpis + whCard + '<div class="pro-grid">' + stCard + needCard + '</div>' + topCard +
      '<div class="pro-note info"><span>التقرير محسوب من أرصدة الأصناف نفسها (الكمية × متوسط التكلفة) — مفيش رقم مضروب هنا. تقارير الحركة والأرباح محتاجة دالة قراءة لحركات المخزن، ودي مش مبنية في المرحلة دي.</span></div>';
    return shell(body);
  }

  /* ---------- المستخدمين والصلاحيات ---------- */
  /* ---------- نسخة حرفية من app.html: ROLE_LIST / PERM_KEYS / PERM_LABEL_AR / DEFAULT_PERMS ----------
     الافتراضي بيتحسب زي ما التطبيق بيحسبه. لو الافتراضي في app.html اتغير، انقل النسخة دي معاه. */
  var ROLE_LIST = ["chairman", "cfo", "finance_sector_manager", "accountant", "manager", "division_manager", "storekeeper", "counter", "tech_engineer", "cashier", "supervisor"];
  var PERM_KEYS = ["count","viewDashboard","viewReports","viewMoney","export","print","manageWarehouses","addWarehouse","manageItems","manageMembers","approveMembers","import","manageAssets","verifyAssets","issues","attendance","pause","backup","viewAudit","managePermissions","parts_view","parts_sell","parts_cost","parts_price","parts_bulk_price","parts_return","parts_order","parts_settings","pos_sell","pos_void","pos_discount","pos_return","pos_shift","pos_cash","pos_cost","pos_reports"];
  var PERM_LABEL_AR = { count: "العدّ", viewDashboard: "عرض لوحة المتابعة", viewReports: "عرض التقارير والقيمة النهائية", viewMoney: "عرض القيمة المالية والأسعار", export: "التصدير", print: "الطباعة", manageWarehouses: "إضافة وتعديل المخازن", addWarehouse: "إضافة مخزن جديد", manageItems: "إضافة وتعديل الأصناف", manageMembers: "إضافة وتعديل الأعضاء", approveMembers: "الموافقة على الأعضاء", import: "الاستيراد", manageAssets: "إدارة الأصول الثابتة", verifyAssets: "التحقق من الأصول", issues: "تسجيل وحسم المشكلات", attendance: "تسجيل الحضور والمغادرة", pause: "إيقاف واستئناف الجرد", backup: "النسخة الاحتياطية والاستعادة", viewAudit: "عرض سجل التدقيق", managePermissions: "إدارة الصلاحيات", parts_view: "عرض قسم قطع الغيار (الأرقام والتوافق والوحدات والطلبيات والضمانات)", parts_sell: "البيع في قسم قطع الغيار", parts_cost: "عرض التكلفة والهامش في قطع الغيار", parts_price: "تعديل سعر صنف في قطع الغيار", parts_bulk_price: "التسعير الجماعي في قطع الغيار", parts_return: "عمل مرتجع في قطع الغيار", parts_order: "الطلبيات الخاصة وأوامر الشراء في قطع الغيار", parts_settings: "إعدادات قسم قطع الغيار", pos_sell: "البيع من الكاشير", pos_void: "إلغاء فاتورة كاشير بعد الدفع", pos_discount: "خصم في الكاشير", pos_return: "مرتجعات الكاشير", pos_shift: "فتح وتقفيل وردية الكاشير", pos_cash: "حركات نقدية (توريد/سحب/مصروف)", pos_cost: "عرض التكلفة وتعديل الأسعار في الكاشير", pos_reports: "تقارير الكاشير والورديات" };
  function P(o){ var base = { count:false, viewDashboard:false, viewReports:false, viewMoney:false, export:false, print:false, manageWarehouses:false, addWarehouse:false, manageItems:false, manageMembers:false, approveMembers:false, import:false, manageAssets:false, verifyAssets:false, issues:false, attendance:false, pause:false, backup:false, viewAudit:false, managePermissions:false, parts_view:false, parts_sell:false, parts_cost:false, parts_price:false, parts_bulk_price:false, parts_return:false, parts_order:false, parts_settings:false }; for (var k in o) base[k] = o[k]; return base; }
  var DEFAULT_PERMS = {
chairman: P({ viewDashboard:true, viewReports:true, viewMoney:true, export:true, print:true, parts_view:true, parts_sell:true, parts_cost:true, parts_price:true, parts_bulk_price:true, parts_return:true, parts_order:true, parts_settings:true }),
cfo: P({ viewDashboard:true, viewReports:true, viewMoney:true, export:true, print:true, import:true, managePermissions:true, parts_view:true, parts_sell:true, parts_cost:true, parts_price:true, parts_bulk_price:true, parts_return:true, parts_order:true, parts_settings:true }),
 
finance_sector_manager: P({ viewDashboard:true, viewReports:true, viewMoney:true, export:true, print:true, import:true, managePermissions:true, parts_view:true, parts_sell:true, parts_cost:true, parts_price:true, parts_bulk_price:true, parts_return:true, parts_order:true, parts_settings:true }),
accountant: P({ count:true, viewDashboard:true, viewReports:true, viewMoney:true, export:true, print:true, import:true, verifyAssets:true, attendance:true, parts_view:true, parts_cost:true, parts_price:true, parts_bulk_price:true, parts_return:true }),
 
manager: P({ viewDashboard:true, viewReports:true, viewMoney:true, export:true, print:true, manageWarehouses:true, addWarehouse:true, manageItems:true, manageMembers:true, approveMembers:true, import:true, manageAssets:true, verifyAssets:true, issues:true, backup:true, pause:true, parts_view:true, parts_sell:true, parts_cost:true, parts_price:true, parts_bulk_price:true, parts_return:true, parts_order:true }),
 
division_manager: P({ viewDashboard:true, viewReports:true, viewMoney:false, export:true, print:true, manageWarehouses:true, addWarehouse:true, manageItems:true, import:true, manageAssets:true, issues:true, parts_view:true, parts_sell:true, parts_return:true, parts_order:true }),
storekeeper: P({ count:true, viewDashboard:true, print:true, manageItems:true, import:true, manageAssets:true, verifyAssets:true, issues:true, attendance:true, parts_view:true, parts_return:true, parts_order:true }),
counter: P({ count:true, verifyAssets:true, issues:true, attendance:true, pause:true, parts_view:true, parts_sell:true }),
 
 
tech_engineer: P({ verifyAssets:true, issues:true, attendance:true, pause:true }),
 
cashier: P({ print:true, pos_sell:true, pos_void:true, pos_discount:true, pos_return:true, pos_shift:true, pos_reports:true })
};
  var ROLE_AR = { chairman: "رئيس مجلس الإدارة", cfo: "المدير المالي", finance_sector_manager: "مدير القطاع المالي", accountant: "محاسب", manager: "مشرف جرد", division_manager: "مدير مخازن القطاع", storekeeper: "أمين مخزن", counter: "عدّاد", tech_engineer: "مهندس فني", cashier: "كاشير", supervisor: "مشرف البرنامج" };
  var PERM_SHORT = { count: "العدّ", viewDashboard: "المتابعة", viewReports: "التقارير", viewMoney: "المالية", export: "التصدير", print: "الطباعة", manageWarehouses: "إدارة المخازن", addWarehouse: "مخزن جديد", manageItems: "إدارة الأصناف", manageMembers: "إدارة الأعضاء", approveMembers: "اعتماد الأعضاء", import: "الاستيراد", manageAssets: "الأصول", verifyAssets: "مراجعة الأصول", issues: "الملاحظات", attendance: "الحضور", pause: "إيقاف مؤقت", backup: "نسخة احتياطية", managePermissions: "الصلاحيات", parts_view: "عرض الأصناف", parts_sell: "بيع", parts_cost: "التكلفة", parts_price: "الأسعار", parts_bulk_price: "الجملة", parts_return: "مرتجع", parts_order: "طلبات", parts_settings: "إعدادات الأصناف", pos_sell: "كاشير", pos_void: "إلغاء", pos_discount: "خصم", pos_return: "مرتجع كاشير", pos_shift: "وردية", pos_cash: "الخزنة", pos_cost: "تكلفة الكاشير", pos_reports: "تقارير الكاشير" };
  function permShort(k) { return PERM_SHORT[k] || permName(k); }
  function roleName(r) { return ROLE_AR[r] || r; }
  function permName(k) { return (typeof PERM_LABEL_AR !== "undefined" && PERM_LABEL_AR[k]) || k; }
  function permDiff(m, base) {
    var o = m.overrides;
    if (!o) return 0;
    try { o = typeof o === "string" ? JSON.parse(o) : o; } catch (e) { return 0; }
    if (!o || typeof o !== "object") return 0;
    var c = 0;
    for (var k in o) {
      if (!Object.prototype.hasOwnProperty.call(o, k)) continue;
      if (typeof o[k] !== "boolean") continue;
      if (o[k] !== !!base[k]) c++;
    }
    return c;
  }
  function viewUsers() {
    var U = ST.users;
    var top = head("المستخدمين والصلاحيات", '<button class="pro-btn ghost" onclick="ProUI.reloadUsers()">تحديث</button>') + errBox();
    if (!U) return shell(top + '<div class="pro-skel"></div><div class="pro-skel"></div>');
    var mem = U.members || [], roles = U.roles || [], audit = U.audit || [];
    var act = 0;
    mem.forEach(function (m) { if (m.status === "approved") act++; });
    var saved = {}, customBy = {};
    (roles || []).forEach(function (r) { saved[r.role] = r.perms || {}; });
    var roleList = ROLE_LIST.slice();
    (roles || []).forEach(function (r) { if (roleList.indexOf(r.role) < 0) roleList.push(r.role); });
    (U.custom_roles || []).forEach(function (c) { if (c && c.key) { customBy[c.key] = c; if (roleList.indexOf(c.key) < 0) roleList.push(c.key); } });
    var mods = 0;
    roleList.forEach(function (r) { if (saved[r] || customBy[r]) mods++; });
    function eff(role) {
      var out = {}, dp = DEFAULT_PERMS[role] || {};
      for (var k in dp) if (Object.prototype.hasOwnProperty.call(dp, k)) out[k] = !!dp[k];
      var sp = saved[role] || {}, cr = customBy[role];
      if (cr && cr.perms) { try { sp = typeof cr.perms === "string" ? JSON.parse(cr.perms) : cr.perms; } catch (e) { sp = {}; } }
      for (var k2 in sp) if (Object.prototype.hasOwnProperty.call(sp, k2) && typeof sp[k2] === "boolean") out[k2] = sp[k2];
      return out;
    }
    var tab = ST.utab || "members";
    var tabs = [["members", "الأعضاء", mem.length], ["roles", "الأدوار والصلاحيات", roleList.length], ["audit", "سجل التعديلات", audit.length]].map(function (t) {
      return '<button class="pro-tab' + (tab === t[0] ? " on" : "") + '" onclick="ProUI.utab(\'' + t[0] + '\')">' + esc(t[1]) + (t[2] ? '<u>' + n(t[2]) + '</u>' : '') + '</button>';
    }).join("");
    var kpis = '<div class="pro-kpis">' +
      kpi("أعضاء الشركة", n(mem.length), "مسجلين على الشركة") +
      kpi("نشطين", n(act), "معتمدين وداخلين") +
      kpi("معلقين", n(mem.length - act), "مستنيين اعتماد") +
      kpi("الأدوار", n(roleList.length), "منها " + n(mods) + " معدّل على الشركة") +
    '</div>';
    var body = top + kpis + '<div class="pro-card" style="padding-bottom:12px"><div class="pro-tabs pro-tabs-wrap" style="margin-top:0">' + tabs + '</div></div>';

    if (tab === "members") {
      body += '<div class="pro-card"><h3>الأعضاء <span class="pro-mut">' + n(mem.length) + '</span></h3>' +
        (mem.map(function (m) {
          var ov = permDiff(m, eff(m.role));
          var st = m.status === "approved" ? '<span class="pro-badge pro-ok">معتمد</span>' : '<span class="pro-badge pro-warn">معلّق</span>';
          return '<div class="pro-row"><span class="nm">' + nm(m.name || "—") +
            '<br><span class="pro-mut pro-sm">' + esc(roleName(m.role)) + (m.title ? " · " + esc(m.title) : "") + '</span></span>' +
            '<span style="text-align:end">' + st +
            (Number(m.temporary) === 1 ? ' <span class="pro-soon" style="margin:0">مؤقت</span>' : "") +
            (ov ? '<br><span class="pro-mut pro-sm">' + n(ov) + ' صلاحية مختلفة عن الدور</span>' : "") + '</span></div>';
        }).join("") || '<div class="pro-empty">مفيش أعضاء على الشركة دي.</div>') + '</div>';
    } else if (tab === "roles") {
      if (!U.can_manage) {
        body += '<div class="pro-card"><div class="pro-empty">مصفوفة الصلاحيات بتظهر لمدير الشركة بس.</div></div>';
      } else {
        var list = roleList;
        var KEY_MAIN = ["count", "viewDashboard", "viewReports", "viewMoney", "export", "print", "manageWarehouses", "manageItems", "manageMembers", "approveMembers", "parts_sell", "parts_cost", "pos_sell"];
        var allKeys = PERM_KEYS.filter(function (k) { return k !== "viewAudit"; });
        var keys = ST.uall ? allKeys : KEY_MAIN.filter(function (k) { return allKeys.indexOf(k) >= 0; });
        var head_ = '<tr><th class="mx-role">الدور</th><th class="mx-perm mx-num">العدد</th>' +
          keys.map(function (k) { return '<th class="mx-perm">' + esc(permShort(k)) + '</th>'; }).join("") + '</tr>';
        var rows_ = list.map(function (role) {
          var pm = eff(role), cnt = 0;
          keys.forEach(function (k) { if (pm[k]) cnt++; });
          var isCustom = !!customBy[role], isMod = !!saved[role] && !isCustom;
          var label = isCustom ? (customBy[role].name || role) : roleName(role);
          return '<tr><td class="mx-role">' + esc(label) +
            (isCustom ? ' <span class="pro-soon" style="margin:0">مخصص</span>' : (isMod ? ' <span class="pro-soon" style="margin:0">معدّل</span>' : "")) + '</td>' +
            '<td class="mx-perm mx-num"><b>' + n(cnt) + '</b></td>' +
            keys.map(function (k) { return '<td class="mx-perm">' + (pm[k] ? '<span class="mx-yes">✓</span>' : '<span class="mx-no">·</span>') + '</td>'; }).join("") + '</tr>';
        }).join("");
        var cards_ = list.map(function (role) {
          var pm = eff(role), got = allKeys.filter(function (k) { return pm[k]; });
          var isCustom = !!customBy[role];
          return '<div class="pro-rolecard"><div class="pro-rc-h"><b>' + esc(isCustom ? (customBy[role].name || role) : roleName(role)) + '</b>' +
            '<span class="pro-mut pro-sm">' + n(got.length) + ' من ' + n(allKeys.length) + '</span></div>' +
            '<div class="pro-rc-c">' + (got.length ? got.map(function (k) { return '<span class="pro-chip">' + esc(permName(k)) + '</span>'; }).join("") : '<span class="pro-mut pro-sm">مفيش صلاحيات</span>') + '</div></div>';
        }).join("");
        body += '<div class="pro-card"><h3>الأدوار والصلاحيات <span class="pro-mut">' + n(list.length) + ' دور · ' + n(keys.length) + ' من ' + n(allKeys.length) + ' صلاحية</span>' +
          '<button class="pro-btn ghost pro-toggle-all" style="float:left;margin:0" onclick="ProUI.uall()">' + (ST.uall ? "أهم الصلاحيات" : "كل الصلاحيات") + '</button></h3>' +
          '<div class="pro-mx pro-mx-users"><table><thead>' + head_ + '</thead><tbody>' + rows_ + '</tbody></table></div>' +
          '<div class="pro-roles-cards">' + cards_ + '</div>' +
          '<p class="pro-mut pro-sm" style="margin-top:8px">المصفوفة بتتحسب زي التطبيق: صلاحيات الدور الافتراضية في النظام + أي تعديل محفوظ على الشركة. علامة «معدّل» معناها إن للدور صف محفوظ على الشركة.</p></div>';
      }
    } else {
      if (!U.can_manage) {
        body += '<div class="pro-card"><div class="pro-empty">سجل التعديلات بيظهر لمدير الشركة بس.</div></div>';
      } else {
        body += '<div class="pro-card"><h3>سجل التعديلات <span class="pro-mut">آخر ' + n(audit.length) + '</span></h3>' +
          (audit.map(function (a) {
            var when = a.at ? safeDate(a.at, true) : "";
            return '<div class="pro-row"><span class="nm">' + nm(a.action || "—") +
              '<br><span class="pro-mut pro-sm">' + nm(String(a.detail || "").slice(0, 90)) + '</span></span>' +
              '<span class="pro-mut pro-sm" style="white-space:nowrap">' + esc(when) + '</span></div>';
          }).join("") || '<div class="pro-empty">مفيش تعديلات مسجلة لسه.</div>') + '</div>';
      }
    }
    body += '<div class="pro-note info"><span>الشاشة دي قراءة بس في المرحلة دي. تعديل الأعضاء والصلاحيات لسه من التطبيق الحالي — وأي تعديل هيتعمل هناك هيظهر هنا بعد التحديث.</span></div>';
    return shell(body);
  }

  /* ---------- المبيعات (قراءة بس، على نفس بيانات المشتريات) ---------- */
  function viewSales() {
    var P = ST.pur;
    var top = head("المبيعات", '<button class="pro-btn ghost" onclick="ProUI.reloadPurch()">تحديث</button>') + errBox();
    if (!P) return shell(top + '<div class="pro-skel"></div><div class="pro-skel"></div>');
    var canMoney = !!(ST.ctx && ST.ctx.can_cost);
    var parties = (P.parties || []).filter(function (p) { return p.kind === "customer"; });
    var docs = P.docs || [], lines = P.lines || [], pays = P.pays || [];
    var saleDocs = docs.filter(function (d) { return d.kind === "sale"; });
    var retDocs = docs.filter(function (d) { return d.kind === "return"; });
    var lineBy = {};
    lines.forEach(function (l) { (lineBy[l.document_id] || (lineBy[l.document_id] = [])).push(l); });
    var money = function (v) { return canMoney ? eg(v) : "—"; };
    function custName(id) {
      var hit = parties.filter(function (p) { return Number(p.id) === Number(id); })[0];
      return hit ? hit.name : "—";
    }
    var owed = 0, cashTotal = 0, overdue = 0, retTotal = 0;
    saleDocs.forEach(function (d) {
      var c = docCredit(d);
      cashTotal += docCash(d);
      if (c > 0.005) {
        owed += c;
        if (d.due_date && Number(d.due_date) < Date.now()) overdue += c;
      }
    });
    retDocs.forEach(function (d) { retTotal += Number(d.total || 0); });
    var kpis = '<div class="pro-kpis">' +
      kpi("العملاء", n(parties.length), "على الشركة") +
      kpi("فواتير البيع", n(saleDocs.length), canMoney ? "إجمالي " + eg(saleDocs.reduce(function (a, d) { return a + Number(d.total || 0); }, 0)) : "القيمة مخفية عن دورك") +
      kpi("مستحق لدى العملاء", money(owed), canMoney ? "آجل مش متحصّل" : "مخفي عن دورك") +
      kpi("آجل متأخر", money(overdue), canMoney ? "فاتورة عدّت تاريخ استحقاقها" : "مخفي عن دورك") +
    '</div>';

    var tab = ST.stab || "invoices";
    var unpaidDocs = saleDocs.filter(function (d) { return docCredit(d) > 0.005; });
    var tabs = [["invoices", "فواتير البيع", saleDocs.length], ["returns", "مرتجع مبيعات", retDocs.length],
      ["customers", "العملاء", parties.length], ["statement", "كشف حساب وأرصدة", parties.length],
      ["rep_party", "تقرير حسب العميل", parties.length], ["rep_item", "تقرير حسب الصنف", 0],
      ["unpaid", "فواتير لم تُسدد", unpaidDocs.length]].map(function (t) {
      return '<button class="pro-tab' + (tab === t[0] ? " on" : "") + '" onclick="ProUI.stab(\'' + t[0] + '\')">' + esc(t[1]) + (t[2] ? '<u>' + n(t[2]) + '</u>' : '') + '</button>';
    }).join("");

    var body = top + kpis + '<div class="pro-card" style="padding-bottom:12px"><div class="pro-tabs pro-tabs-wrap" style="margin-top:0">' + tabs + '</div></div>';

    function docRow(d) {
      var c = docCredit(d), cash = docCash(d);
      return '<div class="pro-row"><span class="nm">' + nm(kindAr(d.kind) + " " + (d.number || "")) +
        '<br><span class="pro-mut pro-sm">' + nm(custName(d.party_id)) + " · " + esc(dstr(d.created_at)) +
        (d.due_date ? " · استحقاق " + esc(dstr(d.due_date)) : "") + '</span></span>' +
        '<span style="text-align:end">' + (canMoney ? '<bdi class="pro-num" style="font-weight:700">' + eg(d.total) + '</bdi>' +
          '<br><span class="pro-mut pro-sm">' + (d.payment_type === "cash" ? "نقدي" : "آجل") +
          " · محصّل " + eg(cash) + (Math.abs(c) > 0.005 ? " · باقي " + eg(c) : "") + '</span>' : '<span class="pro-mut pro-sm">القيمة مخفية</span>') +
        '</span></div>';
    }

    if (tab === "invoices") {
      body += '<div class="pro-card"><h3>فواتير البيع <span class="pro-mut">' + n(saleDocs.length) + '</span></h3>' +
        (saleDocs.map(function (d) { return docRow(d); }).join("") || '<div class="pro-empty">مفيش فواتير بيع في آخر ٦٠٠ مستند.</div>') + '</div>';
    } else if (tab === "returns") {
      body += '<div class="pro-card"><h3>مرتجع مبيعات <span class="pro-mut">' + n(retDocs.length) + '</span></h3>' +
        (retDocs.map(function (d) { return docRow(d); }).join("") || '<div class="pro-empty">مفيش مرتجعات مبيعات مسجّلة.</div>') +
        '<p class="pro-mut pro-sm" style="margin-top:8px">المرتجع بيقلب إشارة الآجل، فبيقلل اللي على العميل — بنفس حساب التطبيق.</p></div>';
    } else if (tab === "customers") {
      body += '<div class="pro-card"><h3>العملاء <span class="pro-mut">' + n(parties.length) + '</span></h3>' +
        (parties.map(function (p) {
          var b = partyBal(p);
          var word = Math.abs(b) <= 0.005 ? '<span class="pro-badge pro-ok">خالص</span>' :
            b > 0 ? '<span class="pro-badge pro-warn">مدين — لنا عنده ' + money(b) + '</span>' :
            '<span class="pro-badge pro-bad">دائن — علينا له ' + money(-b) + '</span>';
          var cnt = saleDocs.filter(function (d) { return Number(d.party_id) === Number(p.id); }).length;
          return '<div class="pro-row"><span class="nm">' + nm(p.name) + (Number(p.active) === 0 ? ' <span class="pro-soon" style="margin:0">موقوف</span>' : "") +
            '<br><span class="pro-mut pro-sm">' + (p.phone ? nm(p.phone) + " · " : "") + n(cnt) + ' فاتورة بيع' +
            (canMoney && Number(p.credit_limit) ? " · حد ائتمان " + eg(p.credit_limit) : "") + '</span></span>' +
            '<span style="text-align:end">' + word + '</span></div>';
        }).join("") || '<div class="pro-empty">مفيش عملاء مسجّلين على الشركة دي.</div>') + '</div>';
    } else if (tab === "statement") {
      var sel = ST.sparty || (parties[0] && parties[0].id) || null;
      var p0 = parties.filter(function (p) { return Number(p.id) === Number(sel); })[0];
      var opts = parties.map(function (p) {
        return '<option value="' + p.id + '"' + (Number(p.id) === Number(sel) ? " selected" : "") + '>' + esc(p.name) + '</option>';
      }).join("");
      if (!p0) {
        body += '<div class="pro-card"><div class="pro-empty">مفيش عملاء لعرض كشف حساب.</div></div>';
      } else {
        var moves = [];
        docs.forEach(function (d) {
          if (Number(d.party_id) !== Number(p0.id)) return;
          if (d.status === "historical" || d.status === "received") return;
          var cr = docCredit(d);
          if (Math.abs(cr) <= 0.005 && d.payment_type === "cash") return;
          moves.push({ at: Number(d.created_at) || 0, label: kindAr(d.kind) + " رقم " + (d.number || ""), delta: cr, total: Number(d.total || 0) });
        });
        pays.forEach(function (x) {
          if (Number(x.party_id) !== Number(p0.id)) return;
          moves.push({ at: Number(x.created_at) || 0, label: "تحصيل" + (x.note ? " — " + x.note : ""), delta: -Number(x.amount || 0), total: Number(x.amount || 0) });
        });
        moves.sort(function (a, b) { return a.at - b.at; });
        var run = Number(p0.opening_balance || 0);
        moves.forEach(function (m) { run = r2(run + m.delta); m.bal = run; });
        var rows = moves.slice().reverse().slice(0, 40);
        body += '<div class="pro-card"><h3>كشف حساب عميل <span class="pro-mut">' + nm(p0.name) + '</span></h3>' +
          '<label class="pro-mut pro-sm" for="pro-sparty">اختار العميل</label>' +
          '<select id="pro-sparty" class="pro-sel" onchange="ProUI.spickParty(this.value)">' + opts + '</select>' +
          '<div class="pro-kpis" style="margin-top:10px">' +
            kpi("الرصيد الافتتاحي", money(p0.opening_balance), "من بطاقة العميل") +
            kpi("الرصيد الحالي", money(run), Math.abs(run) <= 0.005 ? "خالص" : run > 0 ? "مدين — لنا عنده" : "دائن — علينا له") +
            kpi("عدد الحركات", n(moves.length), "فواتير ومرتجعات وتحصيلات") +
          '</div>' +
          (rows.map(function (m) {
            return '<div class="pro-row"><span class="nm">' + nm(m.label) + '<br><span class="pro-mut pro-sm">' + esc(dstr(m.at)) + '</span></span>' +
              '<span style="text-align:end">' + (canMoney ? '<bdi class="pro-num">' + eg(m.delta) + '</bdi><br><span class="pro-mut pro-sm">رصيد ' + eg(m.bal) + '</span>' : '<span class="pro-mut pro-sm">مخفي</span>') + '</span></div>';
          }).join("") || '<div class="pro-empty">مفيش حركات على العميل ده.</div>') +
          '<p class="pro-mut pro-sm" style="margin-top:8px">آخر ٤٠ حركة، الأحدث فوق. الرصيد = الافتتاحي + آجل المستندات − التحصيلات، بنفس حساب التطبيق.</p></div>';
      }
    }

    if (tab === "rep_party") {
      var agg = parties.map(function (p) {
        var mine = saleDocs.filter(function (d) { return Number(d.party_id) === Number(p.id); });
        var mineRet = retDocs.filter(function (d) { return Number(d.party_id) === Number(p.id); });
        var tot = 0, cash = 0, cred = 0;
        mine.forEach(function (d) { tot += Number(d.total || 0); cash += docCash(d); cred += docCredit(d); });
        var ret = mineRet.reduce(function (a, d) { return a + Number(d.total || 0); }, 0);
        return { p: p, n: mine.length, tot: tot, cash: cash, cred: cred, ret: ret, bal: partyBal(p) };
      }).filter(function (x) { return x.n || Math.abs(x.bal) > 0.005; })
        .sort(function (a, b) { return b.tot - a.tot; });
      var maxTot = agg.length ? agg[0].tot : 0;
      body += '<div class="pro-card"><h3>تقرير البيع حسب العميل <span class="pro-mut">' + n(agg.length) + ' عميل</span></h3>' +
        '<div class="pro-mx"><table class="pro-rpt"><thead><tr><th class="mx-role">العميل</th><th class="rp-n">فواتير</th><th class="rp-n">إجمالي البيع</th><th class="rp-n">نقدي</th><th class="rp-n">آجل</th><th class="rp-n">مرتجعات</th><th class="rp-n">الرصيد</th><th class="rp-b">الحجم</th></tr></thead><tbody>' +
        (agg.map(function (x) {
          return '<tr><td class="mx-role">' + nm(x.p.name) + '</td><td class="rp-n">' + n(x.n) + '</td><td class="rp-n">' + money(x.tot) + '</td><td class="rp-n">' + money(x.cash) + '</td><td class="rp-n">' + money(x.cred) + '</td><td class="rp-n">' + money(x.ret) + '</td><td class="rp-n">' + money(x.bal) + '</td><td class="rp-b">' + bar(maxTot > 0 ? (x.tot / maxTot) * 100 : 0) + '</td></tr>';
        }).join("") || '<tr><td colspan="8" class="pro-empty">مفيش بيانات.</td></tr>') +
        '</tbody></table></div></div>';
    } else if (tab === "rep_item") {
      var byItem = {};
      saleDocs.forEach(function (d) {
        (lineBy[d.id] || []).forEach(function (l) {
          var k = l.item_id || l.sku || l.item_name || "—";
          var o = byItem[k] || (byItem[k] = { name: l.item_name || "—", sku: l.sku || "", qty: 0, cost: 0, last: 0, lastAt: 0, n: 0 });
          var q = Number(l.qty) || 0, c = Number(l.unit_price != null ? l.unit_price : l.unit_cost) || 0;
          o.qty += q; o.cost += q * c; o.n++;
          if ((Number(d.created_at) || 0) >= o.lastAt) { o.lastAt = Number(d.created_at) || 0; o.last = c; }
        });
      });
      var items = Object.keys(byItem).map(function (k) { return byItem[k]; }).sort(function (a, b) { return b.cost - a.cost; }).slice(0, 25);
      var maxCost = items.length ? items[0].cost : 0;
      body += '<div class="pro-card"><h3>تقرير البيع حسب الصنف <span class="pro-mut">أعلى ' + n(items.length) + ' بالقيمة</span></h3>' +
        '<div class="pro-mx"><table class="pro-rpt"><thead><tr><th class="mx-role">الصنف</th><th class="rp-n">بنود</th><th class="rp-n">الكمية</th><th class="rp-n">قيمة البيع</th><th class="rp-n">متوسط السعر</th><th class="rp-n">آخر سعر</th><th class="rp-b">الحجم</th></tr></thead><tbody>' +
        (items.map(function (o) {
          return '<tr><td class="mx-role">' + nm(o.name) + (o.sku ? ' <span class="pro-mut pro-sm">' + nm(o.sku) + '</span>' : '') + '</td><td class="rp-n">' + n(o.n) + '</td><td class="rp-n">' + n(o.qty) + '</td><td class="rp-n">' + money(o.cost) + '</td><td class="rp-n">' + money(o.qty > 0 ? o.cost / o.qty : 0) + '</td><td class="rp-n">' + money(o.last) + '</td><td class="rp-b">' + bar(maxCost > 0 ? (o.cost / maxCost) * 100 : 0) + '</td></tr>';
        }).join("") || '<tr><td colspan="7" class="pro-empty">مفيش بنود بيع مسجّلة.</td></tr>') +
        '</tbody></table></div>' +
        '<p class="pro-mut pro-sm" style="margin-top:8px">الكمية والقيمة من بنود فواتير البيع نفسها (qty × سعر البند) — مفيش تكلفة أو هامش محسوب هنا.</p></div>';
    } else if (tab === "unpaid") {
      var open = unpaidDocs.slice().sort(function (a, b) {
        var ad = a.due_date ? Number(a.due_date) : 9e15, bd = b.due_date ? Number(b.due_date) : 9e15;
        return ad - bd;
      });
      body += '<div class="pro-card"><h3>فواتير بيع لم تُحصّل <span class="pro-mut">' + n(open.length) + ' فاتورة · ' + money(open.reduce(function (a, d) { return a + docCredit(d); }, 0)) + '</span></h3>' +
        (open.map(function (d) {
          var c = docCredit(d), late = d.due_date ? Math.floor((Date.now() - Number(d.due_date)) / 86400000) : null;
          var tag = late == null ? '<span class="pro-mut pro-sm">بدون تاريخ استحقاق</span>' :
            late > 0 ? '<span class="pro-badge pro-bad">متأخر ' + n(late) + ' يوم</span>' :
            '<span class="pro-badge pro-warn">باقي ' + n(-late) + ' يوم</span>';
          return '<div class="pro-row"><span class="nm">' + nm("فاتورة بيع " + (d.number || "")) +
            '<br><span class="pro-mut pro-sm">' + nm(custName(d.party_id)) + " · " + esc(dstr(d.created_at)) + '</span></span>' +
            '<span style="text-align:end">' + (canMoney ? '<bdi class="pro-num" style="font-weight:700">' + eg(c) + '</bdi>' : '<span class="pro-mut pro-sm">مخفي</span>') + '<br>' + tag + '</span></div>';
        }).join("") || '<div class="pro-empty">مفيش فواتير بيع عليها آجل.</div>') +
        '<p class="pro-mut pro-sm" style="margin-top:8px">الباقي = إجمالي الفاتورة − المحصّل، وفاتورة البيع النقدي بتاخد صفر آجل زي التطبيق.</p></div>';
    }

    body += '<div class="pro-note info"><span>الشاشة دي قراءة بس — البيع والكاشير ومرتجع المبيعات لسه من التطبيق الحالي، وأي فاتورة تتسجل هناك هتظهر هنا بعد التحديث.</span></div>' +
      '<div class="pro-note info"><span>القراءة على آخر ٦٠٠ مستند على الشركة (بنفس ترتيب التطبيق)، فالمبيعات الأقدم من كده مش داخلة في الأرقام.</span></div>';
    return shell(body);
  }

  /* ---------- المزيد + شاشات لسه ---------- */
  /* ---------- التحويلات بين المخازن ---------- */
  var TRN_ST = { draft: "مسودة", sent: "قيد النقل", received: "مستلمة", canceled: "ملغية" };
  function trnBadge(s) {
    var cls = s === "received" ? "pro-ok" : s === "sent" ? "pro-warn" : s === "canceled" ? "pro-bad" : "";
    return '<span class="pro-badge ' + cls + '">' + esc(TRN_ST[s] || s || "—") + '</span>';
  }
  function loadTransfers() {
    ST.busy = 1;
    var start = ST.ctx ? Promise.resolve(ST.ctx) : rpc("pro_ctx", {});
    return start.then(function (ctx) {
      ST.ctx = ctx || ST.ctx;
      var cid = (ctx || {}).company_id;
      return Promise.all([
        sbGet("transfers", "select=*&company_id=eq." + cid + "&order=id.desc&limit=400"),
        sbGet("transfer_items", "select=*&company_id=eq." + cid + "&order=id.asc&limit=3000"),
        sbGet("stock_moves", "select=*&company_id=eq." + cid + "&kind=in.(transfer_in,transfer_out)&order=id.desc&limit=800"),
        ((ctx || {}).warehouses && (ctx || {}).warehouses.length ? Promise.resolve((ctx || {}).warehouses) : sbGet("warehouses", "select=*&company_id=eq." + cid + "&order=id.asc")),
        rpc("pro_products", {}).catch(function () { return []; })
      ]);
    }).then(function (res) {
      var imap = {};
      (res[4] || []).forEach(function (r) { if (r && r.id != null) imap[r.id] = r; });
      ST.trn = { docs: res[0] || [], lines: res[1] || [], moves: res[2] || [], whs: res[3] || [], imap: imap };
      ST.err = ""; ST.busy = 0; render();
    }).catch(function (e) { ST.busy = 0; ST.err = e.message; render(); });
  }
  function viewTransfers() {
    var T = ST.trn;
    var top = head("التحويلات", '<button class="pro-btn ghost" onclick="ProUI.reloadTransfers()">تحديث</button>') + errBox();
    if (!T) return shell(top + '<div class="pro-skel"></div><div class="pro-skel"></div>');
    var canMoney = !!(ST.ctx && ST.ctx.can_cost);
    var docs = T.docs || [], lines = T.lines || [], moves = T.moves || [], whs = T.whs || [];
    var money = function (v) { return canMoney ? eg(v) : "—"; };
    var whName = function (id) {
      for (var i = 0; i < whs.length; i++) if (Number(whs[i].id) === Number(id)) return whs[i].name;
      return "مخزن " + (id == null ? "—" : id);
    };
    var itName = function (id) { var r = T.imap[id]; return r ? r.name : "صنف " + (id == null ? "—" : id); };
    var itSku = function (id) { var r = T.imap[id]; return r ? (r.sku || "") : ""; };
    var docById = {};
    docs.forEach(function (d) { docById[d.id] = d; });
    var lineBy = {};
    lines.forEach(function (l) { (lineBy[l.transfer_id] || (lineBy[l.transfer_id] = [])).push(l); });
    var sentDocs = docs.filter(function (d) { return d.status === "sent"; });
    var recvDocs = docs.filter(function (d) { return d.status === "received"; });
    var diffLines = [];
    lines.forEach(function (l) {
      var d = docById[l.transfer_id]; if (!d) return;
      var q = Number(l.qty) || 0, r = Number(l.qty_received) || 0;
      if (r < q - 0.0005) diffLines.push({ l: l, d: d, missing: r2(q - r) });
    });
    var outMoves = moves.filter(function (m) { return m.kind === "transfer_out"; });
    var inMoves = moves.filter(function (m) { return m.kind === "transfer_in"; });
    var movedQty = lines.reduce(function (a, l) { return a + (Number(l.qty) || 0); }, 0);

    var kpis = '<div class="pro-kpis">' +
      kpi("تحويلات مسجّلة", n(docs.length), "مستندات التحويل الجديدة") +
      kpi("قيد النقل", n(sentDocs.length), "اتبعتت ولسه ما اتستلمتش") +
      kpi("مستلمة", n(recvDocs.length), "اتأكد استلامها") +
      kpi("بنود فيها فرق", n(diffLines.length), diffLines.length ? "مرسل أكتر من المستلم" : "كل المستلم مطابق") +
    '</div>';

    var tab = ST.ttab || "list";
    var tabs = [["list", "كل التحويلات", docs.length], ["sent", "قيد النقل", sentDocs.length],
      ["received", "مستلمة", recvDocs.length], ["moves", "حركات المخزن", moves.length],
      ["rep_wh", "تقرير حسب المخزن", 0], ["rep_item", "تقرير حسب الصنف", 0],
      ["rep_diff", "فروق الاستلام", diffLines.length]].map(function (t) {
      return '<button class="pro-tab' + (tab === t[0] ? " on" : "") + '" onclick="ProUI.ttab(\'' + t[0] + '\')">' + esc(t[1]) + (t[2] ? '<u>' + n(t[2]) + '</u>' : '') + '</button>';
    }).join("");

    var body = top + kpis + '<div class="pro-card" style="padding-bottom:12px"><div class="pro-tabs pro-tabs-wrap" style="margin-top:0">' + tabs + '</div></div>';

    function docRow(d) {
      var ls = lineBy[d.id] || [];
      var qty = ls.reduce(function (a, l) { return a + (Number(l.qty) || 0); }, 0);
      var got = ls.reduce(function (a, l) { return a + (l.qty_received == null ? (Number(l.qty) || 0) : (Number(l.qty_received) || 0)); }, 0);
      var val = ls.reduce(function (a, l) { return a + (Number(l.qty) || 0) * (Number(l.unit_cost) || 0); }, 0);
      return '<div class="pro-row"><span class="nm">' + nm("تحويل " + (d.number == null ? "#" + d.id : d.number)) + " " + trnBadge(d.status) +
        '<br><span class="pro-mut pro-sm">من ' + nm(whName(d.from_warehouse_id)) + " إلى " + nm(whName(d.to_warehouse_id)) +
        " · " + esc(dstr(d.created_at)) + (d.created_by ? " · " + nm(d.created_by) : "") + '</span></span>' +
        '<span style="text-align:end"><bdi class="pro-num" style="font-weight:700">' + n(qty) + '</bdi> <span class="pro-mut pro-sm">وحدة</span>' +
        '<br><span class="pro-mut pro-sm">' + n(ls.length) + ' بند' + (ls.length && got !== qty ? " · مستلم " + n(got) : "") +
        (canMoney && val ? " · " + eg(val) : "") + '</span></span></div>';
    }

    if (tab === "list" || tab === "sent" || tab === "received") {
      var list = tab === "sent" ? sentDocs : tab === "received" ? recvDocs : docs;
      var title = tab === "sent" ? "تحويلات قيد النقل" : tab === "received" ? "تحويلات مستلمة" : "كل التحويلات";
      body += '<div class="pro-card"><h3>' + esc(title) + ' <span class="pro-mut">' + n(list.length) + '</span></h3>' +
        (list.map(docRow).join("") || '<div class="pro-empty">' + (docs.length ? "مفيش تحويلات في الحالة دي." : "مفيش تحويلات مسجّلة بالمستند الجديد لسه — التحويلات القديمة بتظهر في تبويب «حركات المخزن».") + '</div>') +
        (tab === "received" && list.length ? '<p class="pro-mut pro-sm" style="margin-top:8px">الكمية المستلمة بتتسجل في بند التحويل نفسه (qty_received)، والفرق بيظهر في تبويب «فروق الاستلام».</p>' : '') +
        '</div>';
    } else if (tab === "moves") {
      body += '<div class="pro-card"><h3>حركات التحويل في سجل الحركات <span class="pro-mut">' + n(moves.length) + '</span></h3>' +
        '<div class="pro-mx"><table class="pro-rpt"><thead><tr><th class="mx-role">الصنف</th><th>المخزن</th><th>الاتجاه</th><th class="rp-n">الكمية</th><th>التاريخ</th><th>بواسطة</th></tr></thead><tbody>' +
        (moves.slice(0, 200).map(function (m) {
          var isOut = m.kind === "transfer_out";
          return '<tr><td class="mx-role">' + nm(itName(m.item_id)) + (itSku(m.item_id) ? ' <span class="pro-mut pro-sm">' + nm(itSku(m.item_id)) + '</span>' : '') + '</td>' +
            '<td>' + nm(whName(m.warehouse_id)) + '</td>' +
            '<td>' + (isOut ? '<span class="pro-badge pro-warn">خارج</span>' : '<span class="pro-badge pro-ok">داخل</span>') + '</td>' +
            '<td class="rp-n">' + n(Math.abs(Number(m.qty) || 0)) + '</td>' +
            '<td class="pro-mut pro-sm">' + esc(dstr(m.created_at)) + '</td>' +
            '<td class="pro-mut pro-sm">' + nm(m.created_by || "—") + '</td></tr>';
        }).join("") || '<tr><td colspan="6" class="pro-empty">مفيش حركات تحويل بين مخازن مسجّلة.</td></tr>') +
        '</tbody></table></div>' +
        '<p class="pro-mut pro-sm" style="margin-top:8px">دي الحركات اللي بيسجلها التطبيق القديم: حركة خارج من المخزن وحركة داخل للمخزن، من غير مستند يربطهم. الرصيد بيتغير بالحركتين دول بس.</p></div>';
    } else if (tab === "rep_wh") {
      var byWh = {};
      moves.forEach(function (m) {
        var k = m.warehouse_id == null ? "—" : m.warehouse_id;
        var o = byWh[k] || (byWh[k] = { wh: k, out: 0, inn: 0, nOut: 0, nIn: 0 });
        if (m.kind === "transfer_out") { o.out += Math.abs(Number(m.qty) || 0); o.nOut++; }
        else { o.inn += Number(m.qty) || 0; o.nIn++; }
      });
      var whRows = Object.keys(byWh).map(function (k) { return byWh[k]; }).sort(function (a, b) { return (b.out + b.inn) - (a.out + a.inn); });
      var maxWh = whRows.length ? Math.max.apply(null, whRows.map(function (x) { return Math.max(x.out, x.inn); })) : 0;
      body += '<div class="pro-card"><h3>تقرير التحويل حسب المخزن <span class="pro-mut">' + n(whRows.length) + ' مخزن</span></h3>' +
        '<div class="pro-mx"><table class="pro-rpt"><thead><tr><th class="mx-role">المخزن</th><th class="rp-n">حركات خارجة</th><th class="rp-n">كمية خارجة</th><th class="rp-n">حركات داخلة</th><th class="rp-n">كمية داخلة</th><th class="rp-b">الحجم</th></tr></thead><tbody>' +
        (whRows.map(function (x) {
          return '<tr><td class="mx-role">' + nm(whName(x.wh)) + '</td><td class="rp-n">' + n(x.nOut) + '</td><td class="rp-n">' + n(x.out) + '</td>' +
            '<td class="rp-n">' + n(x.nIn) + '</td><td class="rp-n">' + n(x.inn) + '</td>' +
            '<td class="rp-b">' + bar(maxWh > 0 ? (Math.max(x.out, x.inn) / maxWh) * 100 : 0) + '</td></tr>';
        }).join("") || '<tr><td colspan="6" class="pro-empty">مفيش حركات تحويل في الفترة المسجّلة.</td></tr>') +
        '</tbody></table></div></div>';
    } else if (tab === "rep_item") {
      var byIt = {};
      moves.forEach(function (m) {
        var k = m.item_id == null ? "—" : m.item_id;
        var o = byIt[k] || (byIt[k] = { it: k, out: 0, inn: 0, n: 0 });
        if (m.kind === "transfer_out") o.out += Math.abs(Number(m.qty) || 0); else o.inn += Number(m.qty) || 0;
        o.n++;
      });
      var itRows = Object.keys(byIt).map(function (k) { return byIt[k]; }).sort(function (a, b) { return (b.out + b.inn) - (a.out + a.inn); }).slice(0, 30);
      var maxIt = itRows.length ? Math.max.apply(null, itRows.map(function (x) { return Math.max(x.out, x.inn); })) : 0;
      body += '<div class="pro-card"><h3>تقرير التحويل حسب الصنف <span class="pro-mut">أعلى ' + n(itRows.length) + '</span></h3>' +
        '<div class="pro-mx"><table class="pro-rpt"><thead><tr><th class="mx-role">الصنف</th><th class="rp-n">حركات</th><th class="rp-n">خرج</th><th class="rp-n">دخل</th><th class="rp-n">الصافي</th><th class="rp-b">الحجم</th></tr></thead><tbody>' +
        (itRows.map(function (x) {
          return '<tr><td class="mx-role">' + nm(itName(x.it)) + (itSku(x.it) ? ' <span class="pro-mut pro-sm">' + nm(itSku(x.it)) + '</span>' : '') + '</td>' +
            '<td class="rp-n">' + n(x.n) + '</td><td class="rp-n">' + n(x.out) + '</td><td class="rp-n">' + n(x.inn) + '</td>' +
            '<td class="rp-n">' + n(r2(x.inn - x.out)) + '</td><td class="rp-b">' + bar(maxIt > 0 ? (Math.max(x.out, x.inn) / maxIt) * 100 : 0) + '</td></tr>';
        }).join("") || '<tr><td colspan="6" class="pro-empty">مفيش أصناف اتحولت.</td></tr>') +
        '</tbody></table></div>' +
        '<p class="pro-mut pro-sm" style="margin-top:8px">الصافي المفروض يكون صفر لكل صنف: اللي خرج من مخزن دخل مخزن تاني.</p></div>';
    } else if (tab === "rep_diff") {
      body += '<div class="pro-card"><h3>فروق الاستلام <span class="pro-mut">' + n(diffLines.length) + ' بند</span></h3>' +
        '<div class="pro-mx"><table class="pro-rpt"><thead><tr><th class="mx-role">الصنف</th><th class="rp-n">التحويل</th><th class="rp-n">المرسل</th><th class="rp-n">المستلم</th><th class="rp-n">الفرق</th>' + (canMoney ? '<th class="rp-n">قيمة الفرق</th>' : '') + '</tr></thead><tbody>' +
        (diffLines.slice(0, 100).map(function (x) {
          return '<tr><td class="mx-role">' + nm(itName(x.l.from_item_id)) + (itSku(x.l.from_item_id) ? ' <span class="pro-mut pro-sm">' + nm(itSku(x.l.from_item_id)) + '</span>' : '') + '</td>' +
            '<td class="rp-n">' + nm(x.d.number == null ? "#" + x.d.id : String(x.d.number)) + '</td>' +
            '<td class="rp-n">' + n(x.l.qty) + '</td><td class="rp-n">' + n(x.l.qty_received == null ? 0 : x.l.qty_received) + '</td>' +
            '<td class="rp-n"><span class="pro-badge pro-bad">' + n(x.missing) + '</span></td>' +
            (canMoney ? '<td class="rp-n">' + eg(r2(x.missing * (Number(x.l.unit_cost) || 0))) + '</td>' : '') + '</tr>';
        }).join("") || '<tr><td colspan="' + (canMoney ? 6 : 5) + '" class="pro-empty">مفيش فروق استلام — كل اللي اتبعت اتستلم كامل.</td></tr>') +
        '</tbody></table></div>' +
        '<p class="pro-mut pro-sm" style="margin-top:8px">الفرق = الكمية المرسلة − الكمية المستلمة على بند التحويل. مش تسوية مخزنية، ولا بيع.</p></div>';
    }

    body += '<div class="pro-note info"><span>الشاشة دي قراءة بس — إنشاء تحويل جديد لسه مش مبني هنا، والتحويل اللي بيتعمل من التطبيق القديم بيتسجل كحركتين مخزنين من غير مستند، وبيظهر في تبويب «حركات المخزن».</span></div>' +
      '<div class="pro-note info"><span>مستند التحويل الجديد بيكتب حركة خارج وحركة داخل في سجل الحركات بنفس المرجع، ومش بيلمس رصيد الصنف على طول — عشان أي حركة تفضل مسجّلة.</span></div>';
    return shell(body);
  }

  function viewMore() {
    var rows = [["transfers", "التحويلات", "بين المخازن وحالات النقل"], ["purchases", "المشتريات", "فواتير الشراء والموردين"], ["sales", "المبيعات", "فواتير البيع والعملاء"], ["reports", "التقارير", "قيمة المخزون والنواقص"], ["users", "المستخدمين", "الأدوار وسجل التعديلات"]];
    var body = head("المزيد") + '<div class="pro-card">' + rows.map(function (r) {
      return '<div class="pro-row"><span class="nm">' + esc(r[1]) + '<br><span class="pro-mut pro-sm">' + esc(r[2]) + '</span></span><button class="pro-btn ghost" onclick="ProUI.go(\'' + r[0] + '\')">افتح</button></div>';
    }).join("") +
      '<div class="pro-row"><span class="nm">الإعدادات<br><span class="pro-mut pro-sm">المخازن وطريقة التكلفة</span></span><span class="pro-soon" style="margin:0">قريب</span></div>' +
      '</div>';
    return shell(body);
  }
  function viewSoon(key) {
    var name = String(key || "").replace("soon:", "");
    var label = { transfer: "التحويلات", purchase: "المشتريات", reports: "التقارير", users: "المستخدمين" }[name] || "الشاشة";
    return shell(head(label) + '<div class="pro-card"><div class="pro-empty">' + esc(label) + ' لسه ما اتبنتش في المرحلة ١.<span class="pro-soon" style="margin-inline-start:8px">قريب</span></div></div>');
  }

  /* ---------- الرسم ---------- */
  function render() {
    var v = ST.view, body;
    if (v === "dash") body = viewDash();
    else if (v === "products") body = viewProducts();
    else if (v === "item") body = viewItem();
    else if (v === "scan") body = viewScan();
    else if (v === "conflict") body = viewConflict();
    else if (v === "reports") body = viewReports();
    else if (v === "purchases") body = viewPurchases();
    else if (v === "sales") body = viewSales();
    else if (v === "transfers") body = viewTransfers();
    else if (v === "users") body = viewUsers();
    else if (v === "more") body = viewMore();
    else body = viewSoon(v);
    $("app").innerHTML = body;
    if (v === "scan") { var c = $("pro-code"); if (c && c.focus && !ST.err) c.focus(); }
  }
  function needLogin(title, msg) {
    $("app").innerHTML = '<div class="pro-card" style="margin:20px"><b>' + title + '</b><p class="pro-mut">' + msg + '</p>' +
      '<a class="pro-btn" href="/" style="display:inline-block;text-decoration:none;margin-top:8px">افتح التطبيق</a></div>';
  }
  function boot() {
    draftLoad();
    var th = localStorage.getItem("pro:theme");
    if (th) document.documentElement.setAttribute("data-pro-theme", th);
    if (!sess().token) { return needLogin("سجّل دخولك من التطبيق الأول", "الشاشات دي بتقرا نفس جلستك من التطبيق على نفس الموقع. افتح التطبيق، ادخل بحسابك، وبعدين ارجع للينك ده."); }
    $("app").innerHTML = shell('<div class="pro-skel"></div><div class="pro-skel"></div>');
    rpc("pro_ctx", {}).then(function (c) {
      ST.ctx = c || {};
      if (!localStorage.getItem("pro:theme") && ST.ctx.theme) document.documentElement.setAttribute("data-pro-theme", ST.ctx.theme);
      return load();
    }).catch(function (e) {
      if (/سجّل دخولك|session|JWT|401|403/i.test(String(e.message))) {
        return needLogin("جلستك مش شغالة على الصفحه دي", "افتح التطبيق وسجّل دخولك، وبعدين ارجع للينك ده — الصفحه بتقرا نفس الجلسة.");
      }
      ST.err = e.message; render();
    });
  }
  function load() {
    ST.busy = 1;
    var dash = ST.view === "dash" || ST.view === "item" || ST.view === "reports";
    return rpc("pro_products", {
      p_warehouse: !dash && ST.wh ? Number(ST.wh) : null,
      p_q: !dash && ST.q ? ST.q : null,
      p_status: !dash && ST.status ? ST.status : null
    })
      .then(function (rows) { ST.items = rows || []; ST.err = ""; ST.busy = 0; render(); })
      .catch(function (e) { ST.busy = 0; ST.err = e.message; render(); });
  }

  function loadUsers() {
    ST.busy = 1;
    return rpc("pro_users", {}).then(function (d) { ST.users = d || {}; ST.err = ""; ST.busy = 0; render(); })
      .catch(function (e) { ST.busy = 0; ST.err = e.message; render(); });
  }

  window.ProUI = {
    go: function (v) { ST.view = v; if (v === "products" || v === "dash" || v === "reports") { load(); } else if (v === "purchases" || v === "sales") { if (ST.pur) render(); else loadPurch(); } else if (v === "transfers") { if (ST.trn) render(); else loadTransfers(); } else if (v === "users") { if (ST.users) render(); else loadUsers(); } else render(); },
    utab: function (t) { ST.utab = t; render(); },
    uall: function () { ST.uall = ST.uall ? 0 : 1; render(); },
    reload: function () { load(); },
    csv: function () {
      var rows = ST.items || [], canCost = !!(ST.ctx && ST.ctx.can_cost);
      var head = ["sku", "name", "warehouse", "qty", "reorder", "status"].concat(canCost ? ["cost", "value"] : []);
      var lines = [head.join(",")];
      rows.forEach(function (r) {
        var cells = [r.sku, r.name, r.warehouse, r.qty, r.reorder, r.status].concat(canCost ? [r.cost, r.value] : []);
        lines.push(cells.map(function (c) {
          var v = c == null ? "" : String(c);
          return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
        }).join(","));
      });
      var blob = new Blob(["\ufeff" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "inventory-report-" + new Date().toISOString().slice(0, 10) + ".csv";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    },
    reloadUsers: function () { ST.users = null; loadUsers(); },
    reloadPurch: function () { ST.pur = null; loadPurch(); },
    ptab: function (t) { ST.ptab = t; render(); },
    ttab: function (t) { ST.ttab = t; render(); },
    reloadTransfers: function () { ST.trn = null; loadTransfers(); },
    stab: function (t) { ST.stab = t; render(); },
    spickParty: function (id) { ST.sparty = id; render(); },
    pickParty: function (id) { ST.party = id; render(); },
    setQ: function (v) { ST.q = v; clearTimeout(window.__pt); window.__pt = setTimeout(load, 350); },
    setWh: function (v) { ST.wh = v; load(); },
    setStatus: function (v) { ST.status = v; load(); },
    clearFilters: function () { ST.q = ""; ST.wh = ""; ST.status = ""; load(); },
    openItem: function (id) {
      ST.err = "";
      rpc("pro_item", { p_item_id: Number(id) }).then(function (d) { ST.item = d; ST.view = "item"; render(); })
        .catch(function (e) { ST.err = e.message; render(); });
    },
    theme: function () {
      var cur = document.documentElement.getAttribute("data-pro-theme") === "pro" ? "brand" : "pro";
      document.documentElement.setAttribute("data-pro-theme", cur);
      try { localStorage.setItem("pro:theme", cur); } catch (e) {}
      render();
    },
    find: function () {
      var code = (($("pro-code") || {}).value || "").trim();
      var qty = Number((($("pro-qty") || {}).value || "").trim());
      if (!code) { ST.err = "اكتب أو امسح كود الصنف الأول"; return render(); }
      ST.err = "";
      var hit = null;
      for (var i = 0; i < ST.items.length; i++) {
        var r = ST.items[i];
        if (String(r.sku || "") === code || String(r.barcode || "") === code) { hit = r; break; }
      }
      if (!hit) { ST.err = "الصنف مش في القايمة المحمّلة — ابحث عنه في الأصناف الأول"; return render(); }
      draftAdd(hit, isFinite(qty) ? qty : 0);
      ST.view = "scan"; render();
    },
    clearDraft: function () { ST.draft = []; draftSave(); render(); },
    resolve: function (what) {
      if (what === "recount") { ST.view = "scan"; return render(); }
      if (what === "server") { ST.draft = []; draftSave(); ST.view = "scan"; return render(); }
      ST.err = "تطبيق الفرق على الرصيد بيتعمل من حركة مخزنية — لسه مش مفعّل في المرحلة ١";
      ST.view = "conflict"; render();
    }
  };

  window.addEventListener("online", function () { ST.online = true; render(); });
  window.addEventListener("offline", function () { ST.online = false; render(); });
  document.addEventListener("DOMContentLoaded", boot);
  if (document.readyState !== "loading") boot();
})();
