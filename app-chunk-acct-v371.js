/* Inventory v371 — lazy screen chunk: acct. Extracted verbatim from app-core-v370.js. Loaded on demand by loadChunkS(). */
function acctEntryTotalsS(){
  var m = {};
  (ACCT.lines || []).forEach(function(l){
    var x = m[l.entry_id] || (m[l.entry_id] = { dr: 0, cr: 0, n: 0 });
    x.dr += Number(l.debit_minor || 0) / 100;
    x.cr += Number(l.credit_minor || 0) / 100;
    x.n++;
  });
  return m;
}
function acctJournalHtmlS(){
  var f = ACCT.jf;
  var users = {}, srcs = {};
  acctLiveEntriesS().forEach(function(e){ if (e.created_by) users[e.created_by] = 1; if (e.source_type) srcs[e.source_type] = 1; });
  var rows = acctJournalFilteredS();
  var tot = acctEntryTotalsS();
  var shown = rows.slice(0, 200);
  var html = '<div class="card"><h3 style="margin-top:0">📄 القيود</h3>' +
    '<p class="small mut" style="margin:0 0 8px">كل قيد مرحّل، بفلترة بالتاريخ والحساب واللي رحّله. دوس على أي قيد تشوف سطوره.</p>' +
    '<div class="rowflex" style="gap:6px;flex-wrap:wrap">' +
    '<label class="small">من <input type="date" value="' + esc(f.from) + '" onchange="ACCT.jf.from=this.value;render()" style="min-height:34px" /></label>' +
    '<label class="small">إلى <input type="date" value="' + esc(f.to) + '" onchange="ACCT.jf.to=this.value;render()" style="min-height:34px" /></label>' +
    '<select onchange="ACCT.jf.code=this.value;render()" style="min-height:34px"><option value="">كل الحسابات</option>' + acctAccountOptionsS(f.code) + '</select>' +
    '<select onchange="ACCT.jf.user=this.value;render()" style="min-height:34px"><option value="">كل المستخدمين</option>' + Object.keys(users).map(function(u){ return '<option value="' + esc(u) + '"' + (f.user === u ? " selected" : "") + '>' + esc(u) + '</option>'; }).join("") + '</select>' +
    '<select onchange="ACCT.jf.src=this.value;render()" style="min-height:34px"><option value="">كل الأنواع</option>' + Object.keys(srcs).map(function(s){ return '<option value="' + esc(s) + '"' + (f.src === s ? " selected" : "") + '>' + esc(acctSrcLabelS(s)) + '</option>'; }).join("") + '</select>' +
    '<button type="button" class="ghost" style="min-height:34px" onclick="ACCT.jf={from:\'\',to:\'\',code:\'\',user:\'\',src:\'\'};render()">مسح الفلتر</button>' +
    '<button type="button" class="ghost" style="min-height:34px" onclick="acctJournalExcelS()">Excel</button></div>' +
    '<p class="small mut" style="margin:8px 0 0">' + rows.length + ' قيد' + (rows.length > 200 ? ' — ظاهر أول ٢٠٠، والتصدير بيشمل الكل' : '') + '</p></div>';
  if (!rows.length) return html + '<div class="card"><p class="mut small" style="margin:0">مفيش قيود بالفلتر ده.</p></div>';
  html += '<div class="card"><div class="tblwrap"><table><thead><tr><th>التاريخ</th><th>البيان</th><th>النوع</th><th>اللي رحّله</th><th>مدين</th><th>دائن</th></tr></thead><tbody>' +
    shown.map(function(e){
      var t = tot[e.id] || { dr: 0, cr: 0 };
      return '<tr style="cursor:pointer" onclick="ACCT.open=' + Number(e.id) + ';render()"><td dir="ltr">' + esc(acctEntryDayS(e)) + '</td><td>' + esc(e.memo || "—") + '</td><td class="small mut">' + esc(acctSrcLabelS(e.source_type)) + '</td><td class="small">' + esc(e.created_by || "—") + '</td><td dir="ltr">' + money(t.dr) + '</td><td dir="ltr">' + money(t.cr) + '</td></tr>';
    }).join("") + '</tbody></table></div></div>';
  if (ACCT.open){
    var ent = acctLiveEntriesS().filter(function(e){ return Number(e.id) === Number(ACCT.open); })[0];
    if (ent){
      var ls = acctEntryLinesS(ent.id);
      html += '<div class="card" style="border-color:var(--accent)"><div class="rowflex"><h3 style="margin:0;flex:1">🧷 قيد #' + esc(String(ent.id)) + '</h3><button type="button" class="ghost" style="min-height:32px" onclick="ACCT.open=null;render()">إغلاق</button></div>' +
        '<p class="small mut" style="margin:6px 0">' + esc(acctEntryDayS(ent)) + ' · ' + esc(acctSrcLabelS(ent.source_type)) + ' · ' + esc(ent.created_by || "—") + ' · ' + esc(ent.memo || "") + '</p>' +
        '<div class="tblwrap"><table><thead><tr><th>الحساب</th><th>مدين</th><th>دائن</th></tr></thead><tbody>' +
        ls.map(function(l){ return '<tr><td>' + esc(l.code + " · " + l.name) + '</td><td dir="ltr">' + (l.dr ? money(l.dr) : "—") + '</td><td dir="ltr">' + (l.cr ? money(l.cr) : "—") + '</td></tr>'; }).join("") +
        '</tbody></table></div>' + acctEntryExtrasHtmlS(ent) + '</div>';
    }
  }
  return html;
}
function acctOpenAccountS(code){ ACCT.acc.code = String(code); ACCT.view = "account"; render(); }
function acctAccountHtmlS(){
  var a = ACCT.acc;
  if (!a.code && ACCT.accounts.length) a.code = ACCT.accounts[0].code;
  if (!a.code) return '<div class="card"><p class="mut small" style="margin:0">دليل الحسابات فاضي.</p></div>';
  var st = acctAccountStatementS(a.code, a.from, a.to);
  var acc = acctAccByCodeS(a.code) || {};
  var html = '<div class="card"><h3 style="margin-top:0">🔎 كشف حساب</h3>' +
    '<div class="rowflex" style="gap:6px;flex-wrap:wrap">' +
    '<select onchange="ACCT.acc.code=this.value;render()" style="min-height:34px">' + acctAccountOptionsS(a.code) + '</select>' +
    '<label class="small">من <input type="date" value="' + esc(a.from) + '" onchange="ACCT.acc.from=this.value;render()" style="min-height:34px" /></label>' +
    '<label class="small">إلى <input type="date" value="' + esc(a.to) + '" onchange="ACCT.acc.to=this.value;render()" style="min-height:34px" /></label>' +
    '<button type="button" class="ghost" style="min-height:34px" onclick="acctAccountExcelS()">Excel</button></div>' +
    '<div class="grid g4" style="margin:10px 0"><div class="kpi"><b>' + money(st.opening) + '</b><span>رصيد افتتاحي للفترة</span></div>' +
    '<div class="kpi"><b>' + money(st.closing) + '</b><span>رصيد آخر الفترة</span></div>' +
    '<div class="kpi"><b>' + esc(String(st.rows.length)) + '</b><span>حركة</span></div>' +
    '<div class="kpi"><b>' + esc(acctKindLabelS(acc.account_type || "")) + '</b><span>نوع الحساب</span></div></div></div>';
  if (!st.rows.length) return html + '<div class="card"><p class="mut small" style="margin:0">مفيش حركة على الحساب في الفترة دي.</p></div>';
  html += '<div class="card"><div class="tblwrap"><table><thead><tr><th>التاريخ</th><th>البيان</th><th>مدين</th><th>دائن</th><th>الرصيد</th></tr></thead><tbody>' +
    st.rows.map(function(x){
      return '<tr style="cursor:pointer" onclick="ACCT.open=' + Number(x.e.id) + ';ACCT.view=\'journal\';render()"><td dir="ltr">' + esc(acctEntryDayS(x.e)) + '</td><td class="small">' + esc(x.e.memo || acctSrcLabelS(x.e.source_type)) + '</td><td dir="ltr">' + (x.dr ? money(x.dr) : "—") + '</td><td dir="ltr">' + (x.cr ? money(x.cr) : "—") + '</td><td dir="ltr"><b>' + money(x.bal) + '</b></td></tr>';
    }).join("") +
    '<tr style="font-weight:800"><td colspan="4">الرصيد آخر الفترة</td><td dir="ltr">' + money(st.closing) + '</td></tr></tbody></table></div></div>';
  return html;
}
function acctAuditHtmlS(){
  var tot = acctEntryTotalsS();
  var by = {};
  acctLiveEntriesS().forEach(function(e){
    var u = e.created_by || "غير معروف";
    var x = by[u] || (by[u] = { n: 0, dr: 0, last: 0 });
    x.n++; x.dr += (tot[e.id] ? tot[e.id].dr : 0);
    x.last = Math.max(x.last, acctEntryMsS(e));
  });
  var rows = Object.keys(by).sort(function(a, b){ return by[b].n - by[a].n; });
  var recent = acctLiveEntriesS().slice().sort(function(a, b){ return acctEntryMsS(b) - acctEntryMsS(a); }).slice(0, 40);
  return '<div class="card"><h3 style="margin-top:0">👤 مين رحّل إيه</h3>' +
    '<p class="small mut" style="margin:0 0 8px">كل قيد مسجّل باسم اللي رحّله ووقته — من القيود نفسها، مش من سجل منفصل.</p>' +
    (rows.length ? '<div class="tblwrap"><table><thead><tr><th>المستخدم</th><th>عدد القيود</th><th>إجمالي المدين</th><th>آخر قيد</th></tr></thead><tbody>' +
      rows.map(function(u){ return '<tr><td>' + esc(u) + '</td><td dir="ltr">' + by[u].n + '</td><td dir="ltr">' + money(by[u].dr) + '</td><td dir="ltr">' + esc(by[u].last ? acctCairoDayS(by[u].last) : "—") + '</td></tr>'; }).join("") +
      '</tbody></table></div>' : '<p class="mut small" style="margin:0">مفيش قيود لسه.</p>') + '</div>' +
    '<div class="card"><h3 style="margin-top:0">آخر القيود بالتفصيل</h3><div class="tblwrap"><table><thead><tr><th>التاريخ</th><th>المستخدم</th><th>النوع</th><th>البيان</th></tr></thead><tbody>' +
    recent.map(function(e){ return '<tr><td dir="ltr">' + esc(acctEntryDayS(e)) + '</td><td>' + esc(e.created_by || "—") + '</td><td class="small mut">' + esc(acctSrcLabelS(e.source_type)) + '</td><td class="small">' + esc(e.memo || "") + '</td></tr>'; }).join("") +
    '</tbody></table></div>' +
    '<button type="button" class="ghost" style="margin-top:8px" onclick="acctJournalExcelS()">تصدير كل القيود Excel</button></div>';
}
function acctGoJournalS(){ ACCT.view = "journal"; render(); }
function acctAgingHtmlS(){
  var s = acctAgingSummaryS();
  var isCust = ACCT.aging.kind !== "supplier";
  var ledgerCode = isCust ? "1100" : "2010";
  var b = acctBalancesS(null, null)[ledgerCode];
  var ledgerBal = b ? shopRound2S(-b.bal) : 0;
  var names = Object.keys(s.parties).sort(function(x, y){ return s.parties[y].total - s.parties[x].total; });
  var html = '<div class="card"><h3 style="margin-top:0">⏳ أعمار المديونية</h3>' +
    '<div class="rowflex" style="gap:6px;flex-wrap:wrap">' +
    '<button type="button" class="' + (isCust ? "btn" : "ghost") + '" style="min-height:34px" onclick="ACCT.aging.kind=\'customer\';render()">عملاء</button>' +
    '<button type="button" class="' + (!isCust ? "btn" : "ghost") + '" style="min-height:34px" onclick="ACCT.aging.kind=\'supplier\';render()">موردون</button>' +
    '<button type="button" class="ghost" style="min-height:34px" onclick="acctAgingExcelS()">Excel</button></div>' +
    '<div class="grid g4" style="margin:10px 0">' +
    '<div class="kpi"><b>' + money(s.buckets.total) + '</b><span>إجمالي المستحق (من المستندات)</span></div>' +
    '<div class="kpi"><b>' + money(ledgerBal) + '</b><span>رصيد ' + ledgerCode + ' في الدفتر</span></div>' +
    '<div class="kpi"><b>' + money(s.buckets.d90 + s.buckets.d90p) + '</b><span>متأخر أكثر من ٩٠ يوم</span></div>' +
    '<div class="kpi"><b>' + money(shopRound2S(s.buckets.total - ledgerBal)) + '</b><span>فرق المستندات عن الدفتر</span></div></div>' +
    '<p class="small mut" style="margin:0">الأرقام من المستندات والدفعات نفسها؛ الفرق عن الدفتر معناه إن فيه مستند لسه مش مرحّل، أو دفعة اتسجلت في الدفتر مش في المستندات.</p></div>';
  html += '<div class="card"><h3 style="margin-top:0">التوزيع</h3><div class="tblwrap"><table><thead><tr><th>البند</th><th>المبلغ</th></tr></thead><tbody>' +
    [["غير مستحق بعد", s.buckets.current], ["متأخر ١–٣٠ يوم", s.buckets.d30], ["متأخر ٣١–٦٠", s.buckets.d60], ["متأخر ٦١–٩٠", s.buckets.d90], ["أكثر من ٩٠", s.buckets.d90p]].map(function(r){
      return '<tr><td>' + esc(r[0]) + '</td><td dir="ltr">' + money(r[1]) + '</td></tr>';
    }).join("") + '<tr style="font-weight:800"><td>الإجمالي</td><td dir="ltr">' + money(s.buckets.total) + '</td></tr></tbody></table></div></div>';
  if (!names.length) return html + '<div class="card"><p class="mut small" style="margin:0">مفيش مديونية مفتوحة للطرف ده.</p></div>';
  html += '<div class="card"><h3 style="margin-top:0">حسب الطرف</h3><div class="tblwrap"><table><thead><tr><th>الطرف</th><th>حالي</th><th>١–٣٠</th><th>٣١–٦٠</th><th>٦١–٩٠</th><th>+٩٠</th><th>الإجمالي</th></tr></thead><tbody>' +
    names.map(function(n){
      var p = s.parties[n];
      return '<tr style="cursor:pointer" data-n="' + esc(p.name) + '" onclick="acctPartyStatementS(this.getAttribute(\'data-n\'))"><td>' + esc(p.name) + '</td><td dir="ltr">' + money(p.current) + '</td><td dir="ltr">' + money(p.d30) + '</td><td dir="ltr">' + money(p.d60) + '</td><td dir="ltr">' + money(p.d90) + '</td><td dir="ltr">' + money(p.d90p) + '</td><td dir="ltr"><b>' + money(p.total) + '</b></td></tr>';
    }).join("") + '</tbody></table></div></div>';
  return html;
}
function acctPartyStatementS(name){
  ACCT.aging.name = name;
  ACCT.view = "party";
  render();
}
function acctPartyHtmlS(){
  var name = ACCT.aging.name || "";
  var party = null;
  (shopPartiesS || []).forEach(function(p){ if (p.name === name && ((ACCT.aging.kind === "supplier") === (p.kind === "supplier"))) party = p; });
  if (!party) (shopPartiesS || []).forEach(function(p){ if (p.name === name) party = p; });
  if (!party) return '<div class="card"><p class="mut small" style="margin:0">الطرف مش موجود.</p></div>';
  var rows = acctPartyRowsS(party.id);
  var bal = shopRound2S(Number(party.opening_balance || 0) + rows.reduce(function(s, r){ return s + r.dr - r.cr; }, 0));
  var html = '<div class="card"><div class="rowflex"><h3 style="margin:0;flex:1">🧾 كشف حساب — ' + esc(party.name) + '</h3>' +
    '<button type="button" class="ghost" style="min-height:32px" onclick="ACCT.view=\'aging\';render()">رجوع</button>' +
    '<button type="button" class="ghost" style="min-height:32px" onclick="acctPartyExcelS()">Excel</button></div>' +
    '<p class="small mut" style="margin:6px 0 0">رصيد افتتاحي ' + money(Number(party.opening_balance || 0)) + ' · الرصيد الحالي <b>' + money(bal) + '</b></p></div>';
  if (!rows.length) return html + '<div class="card"><p class="mut small" style="margin:0">مفيش حركات على الطرف ده.</p></div>';
  html += '<div class="card"><div class="tblwrap"><table><thead><tr><th>التاريخ</th><th>البيان</th><th>مدين</th><th>دائن</th><th>الرصيد</th></tr></thead><tbody>' +
    rows.map(function(r){
      return '<tr><td dir="ltr">' + esc(acctCairoDayS(r.ms)) + '</td><td class="small">' + esc(r.label) + '</td><td dir="ltr">' + (r.dr ? money(r.dr) : "—") + '</td><td dir="ltr">' + (r.cr ? money(r.cr) : "—") + '</td><td dir="ltr"><b>' + money(r.bal) + '</b></td></tr>';
    }).join("") + '</tbody></table></div></div>';
  return html;
}
function acctCloseYearHtmlS(){
  var year = ACCT.closeYear || acctYearOfS();
  var pv = acctCloseYearPreviewS(year);
  var posted = acctPostedSetS();
  var already = posted[acctPostedKeyS("closing", "close-" + year)];
  var rows = pv.lines.map(function(l){ return '<tr><td>' + esc(l.code + " · " + acctAccNameS(l.code)) + '</td><td dir="ltr">' + (l.dr ? money(l.dr) : "—") + '</td><td dir="ltr">' + (l.cr ? money(l.cr) : "—") + '</td></tr>'; }).join("");
  var totalDr = pv.lines.reduce(function(s, l){ return s + l.dr; }, 0);
  var totalCr = pv.lines.reduce(function(s, l){ return s + l.cr; }, 0);
  return '<div class="card"><h3 style="margin-top:0">🔚 إقفال السنة</h3>' +
    '<p class="small mut" style="margin:0 0 8px">قيد واحد بيقفل كل حسابات الإيرادات والمصروفات للسنة، وبيرحّل الصافي لحساب الأرباح المرحّلة ٣٠٢٠. بعد كده السنة بتتقفل والفترات بتتقفل معاها.</p>' +
    '<div class="rowflex" style="gap:6px;flex-wrap:wrap"><label class="small">السنة <input type="number" step="1" value="' + esc(year) + '" onchange="ACCT.closeYear=this.value;render()" style="min-height:34px;width:100px" /></label>' +
    (already ? '<span class="chip ok">اتعمل إقفال للسنة دي</span>' : "") + '</div>' +
    '<div class="grid g4" style="margin:10px 0"><div class="kpi"><b>' + money(pv.revenue) + '</b><span>إيرادات السنة</span></div>' +
    '<div class="kpi"><b>' + money(pv.expense) + '</b><span>مصروفات وتكلفة</span></div>' +
    '<div class="kpi"><b>' + money(pv.profit) + '</b><span>الصافي المرحّل لـ ٣٠٢٠</span></div>' +
    '<div class="kpi"><b>' + money(shopRound2S(totalDr - totalCr)) + '</b><span>فرق القيد (لازم صفر)</span></div></div>' +
    (rows ? '<div class="tblwrap"><table><thead><tr><th>الحساب</th><th>مدين</th><th>دائن</th></tr></thead><tbody>' + rows +
      '<tr style="font-weight:800"><td>الإجمالي</td><td dir="ltr">' + money(totalDr) + '</td><td dir="ltr">' + money(totalCr) + '</td></tr></tbody></table></div>' : '<p class="mut small">مفيش أرصدة إيرادات أو مصروفات في السنة دي.</p>') +
    '<button type="button" class="btn" style="width:100%;margin-top:10px" ' + (already || !pv.lines.length ? "disabled" : "") + ' onclick="acctCloseYearS()">رحّل قيد الإقفال' + (already ? " (متعمل بالفعل)" : "") + '</button>' +
    '<p class="small mut" style="margin-top:8px">الإقفال مش بيمسح أي قيد — بيضيف قيد واحد بس، وممكن تلغيه بقيد عكسي لو اتعمل بالغلط.</p></div>';
}
function acctVatReturnHtmlS(){
  var mk = ACCT.vatMonth || acctMonthKeyS(Date.now());
  var rng = acctMonthRangeS(mk);
  var ls = acctLinesS(rng.from, rng.to);
  var out = 0, inp = 0;
  ls.forEach(function(l){
    if (l.code === "2110") out += l.cr - l.dr;
    if (l.code === "1101") inp += l.dr - l.cr;
  });
  out = shopRound2S(out); inp = shopRound2S(inp);
  var net = shopRound2S(out - inp);
  var docs = (shopDocsS || []).filter(function(d){
    var ms = Number(d.created_at) || 0;
    if (!(ms >= rng.from && ms < rng.to)) return false;
    return d.status !== "received" && d.status !== "cancelled" && d.status !== "void";
  });
  var sales = 0, salesVat = 0, purch = 0, purchVat = 0;
  docs.forEach(function(d){
    var v = Number(d.vat_total || 0) || Number(d.tax_total || 0);
    if (d.kind === "sale"){ sales += Number(d.total || 0) - v; salesVat += v; }
    if (d.kind === "purchase"){ purch += Number(d.total || 0) - v; purchVat += v; }
  });
  var docRows = docs.filter(function(d){ return d.kind === "sale" || d.kind === "purchase"; }).slice(0, 60).map(function(d){
    var v = Number(d.vat_total || 0) || Number(d.tax_total || 0);
    return '<tr><td dir="ltr">' + esc(d.number || d.id) + '</td><td>' + esc(d.kind === "sale" ? "بيع" : "شراء") + '</td><td dir="ltr">' + esc(acctCairoDayS(d.created_at)) + '</td><td dir="ltr">' + money(Number(d.total || 0) - v) + '</td><td dir="ltr">' + (v ? money(v) : "—") + '</td></tr>';
  }).join("");
  return '<div class="card"><h3 style="margin-top:0">🧾 إقرار الضريبة</h3>' +
    '<div class="rowflex" style="gap:6px;flex-wrap:wrap"><label class="small">الشهر <input type="month" value="' + esc(mk) + '" onchange="ACCT.vatMonth=this.value;render()" style="min-height:34px" /></label>' +
    '<button type="button" class="ghost" style="min-height:34px" onclick="acctVatReturnExcelS()">Excel</button></div>' +
    '<div class="grid g4" style="margin:10px 0">' +
    '<div class="kpi"><b>' + money(out) + '</b><span>ضريبة مبيعات (٢١١٠)</span></div>' +
    '<div class="kpi"><b>' + money(inp) + '</b><span>ضريبة مشتريات (١١٠١)</span></div>' +
    '<div class="kpi bad"><b>' + money(net) + '</b><span>الصافي المستحق</span></div>' +
    '<div class="kpi"><b>' + esc(mk) + '</b><span>الفترة</span></div></div>' +
    '<div class="tblwrap"><table><thead><tr><th>البند</th><th>من الدفتر</th><th>من المستندات</th></tr></thead><tbody>' +
    '<tr><td>مبيعات غير شاملة الضريبة</td><td dir="ltr">—</td><td dir="ltr">' + money(sales) + '</td></tr>' +
    '<tr><td>ضريبة المبيعات</td><td dir="ltr">' + money(out) + '</td><td dir="ltr">' + money(salesVat) + '</td></tr>' +
    '<tr><td>مشتريات غير شاملة الضريبة</td><td dir="ltr">—</td><td dir="ltr">' + money(purch) + '</td></tr>' +
    '<tr><td>ضريبة المشتريات</td><td dir="ltr">' + money(inp) + '</td><td dir="ltr">' + money(purchVat) + '</td></tr>' +
    '<tr style="font-weight:800"><td>الصافي المستحق</td><td dir="ltr">' + money(net) + '</td><td dir="ltr">' + money(shopRound2S(salesVat - purchVat)) + '</td></tr>' +
    '</tbody></table></div>' +
    '<p class="small mut" style="margin:8px 0 0">عمود الدفتر هو اللي بيتقدم بيه. لو الرقمين مختلفين، السبب المعتاد إن فيه مستند لسه مش مرحّل — شاشة «القوائم» بتقول كام واحد.</p></div>' +
    (docRows ? '<div class="card"><h3 style="margin-top:0">مستندات الشهر</h3><div class="tblwrap"><table><thead><tr><th>رقم</th><th>النوع</th><th>التاريخ</th><th>قبل الضريبة</th><th>الضريبة</th></tr></thead><tbody>' + docRows + '</tbody></table></div></div>' : "");
}
function acctFreqLabelS(f){ return ({ monthly: "شهري", quarterly: "كل ٣ شهور", yearly: "سنوي" })[f] || f; }
function acctRecurringHtmlS(){
  var list = ACCT.rc || [];
  var period = acctMonthKeyS(Date.now());
  var rows = list.map(function(r){
    var posted = String(r.last_posted_period || "") === period;
    return '<tr><td><b>' + esc(r.name) + '</b><div class="small mut">' + esc(r.memo || "") + '</div></td>' +
      '<td class="small">' + esc(acctFreqLabelS(r.frequency)) + '</td>' +
      '<td dir="ltr" class="small">' + esc(String(r.next_run_date || "").slice(0, 10)) + '</td>' +
      '<td class="small">' + (posted ? '<span class="chip ok">اترحّل ' + esc(period) + '</span>' : (r.last_posted_period ? esc(r.last_posted_period) : "—")) + '</td>' +
      '<td>' + (r.is_active ? '<span class="chip ok">شغّال</span>' : '<span class="chip warn">موقوف</span>') + '</td>' +
      '<td><button type="button" class="ghost" style="min-height:30px" ' + (posted || !r.is_active ? "disabled" : "") + ' onclick="acctRunRecurringS(' + Number(r.id) + ')">ارحّل ' + esc(period) + '</button>' +
      ' <button type="button" class="ghost" style="min-height:30px" onclick="acctToggleRecurringS(' + Number(r.id) + ',' + (r.is_active ? "false" : "true") + ')">' + (r.is_active ? "إيقاف" : "تشغيل") + '</button></td></tr>';
  }).join("");
  var d = acctRecurringEnsureS();
  var lineRows = d.lines.map(function(l, i){
    return '<tr><td><select onchange="ACCT.rcDraft.lines[' + i + '].account=this.value" style="min-height:34px;width:100%">' + acctAccountOptionsS(l.account) + '</select></td>' +
      '<td><input type="number" step="any" value="' + esc(l.debit) + '" onchange="ACCT.rcDraft.lines[' + i + '].debit=this.value;render()" style="width:100%;min-height:34px" /></td>' +
      '<td><input type="number" step="any" value="' + esc(l.credit) + '" onchange="ACCT.rcDraft.lines[' + i + '].credit=this.value;render()" style="width:100%;min-height:34px" /></td>' +
      '<td><button type="button" class="ghost" style="min-height:30px" onclick="ACCT.rcDraft.lines.splice(' + i + ',1);render()">✕</button></td></tr>';
  }).join("");
  var dr = 0, cr = 0; d.lines.forEach(function(l){ dr += Number(l.debit) || 0; cr += Number(l.credit) || 0; });
  var diff = shopRound2S(dr - cr);
  return '<div class="card"><h3 style="margin-top:0">🔁 القيود المتكررة</h3>' +
    '<p class="small mut" style="margin:0 0 8px">قيد ثابت (إيجار، راتب، إهلاك…) بيتحفظ مرة واحدة وبيترحّل شهر بشهر بزر. نفس الفترة مش بتترحّل مرتين.</p>' +
    (ACCT.rcErr ? '<p class="warnmsg">' + esc(ACCT.rcErr) + '</p>' : "") +
    (rows ? '<div class="tblwrap"><table><thead><tr><th>الاسم</th><th>التكرار</th><th>الاستحقاق</th><th>آخر ترحيل</th><th>الحالة</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' : '<p class="mut small">مفيش قيود متكررة لسه.</p>') + '</div>' +
    '<div class="card"><h3 style="margin-top:0">قيد متكرر جديد</h3>' +
    '<div class="rowflex" style="gap:8px;flex-wrap:wrap"><input placeholder="الاسم (مثال: إيجار المخزن)" value="' + esc(d.name) + '" onchange="ACCT.rcDraft.name=this.value" style="min-height:36px;flex:2" />' +
    '<select onchange="ACCT.rcDraft.freq=this.value" style="min-height:36px"><option value="monthly"' + (d.freq === "monthly" ? " selected" : "") + '>شهري</option><option value="quarterly"' + (d.freq === "quarterly" ? " selected" : "") + '>كل ٣ شهور</option><option value="yearly"' + (d.freq === "yearly" ? " selected" : "") + '>سنوي</option></select>' +
    '<input type="date" value="' + esc(d.date) + '" onchange="ACCT.rcDraft.date=this.value" style="min-height:36px" /></div>' +
    '<input placeholder="البيان" value="' + esc(d.memo) + '" onchange="ACCT.rcDraft.memo=this.value" style="width:100%;min-height:36px;margin-top:8px" />' +
    '<div class="tblwrap" style="margin-top:8px"><table><thead><tr><th>الحساب</th><th>مدين</th><th>دائن</th><th></th></tr></thead><tbody>' + lineRows + '</tbody></table></div>' +
    '<div class="rowflex" style="margin-top:8px"><button type="button" class="ghost" onclick="ACCT.rcDraft.lines.push({account:\'1010\',debit:\'\',credit:\'\'});render()">+ سطر</button>' +
    '<span class="spacer"></span><b class="small">مدين ' + money(dr) + ' · دائن ' + money(cr) + (Math.abs(diff) > 0.005 ? ' · <span style="color:var(--danger)">فرق ' + money(Math.abs(diff)) + '</span>' : ' · <span style="color:var(--ok)">متوازن ✓</span>') + '</b></div>' +
    '<button type="button" class="btn" style="width:100%;margin-top:10px;' + (Math.abs(diff) > 0.005 ? "opacity:.5" : "") + '" ' + (Math.abs(diff) > 0.005 ? "disabled" : "") + ' onclick="acctSaveRecurringS()">احفظ القيد المتكرر</button></div>';
}
function acctCostCentersHtmlS(){
  var list = ACCT.cc || [];
  var rows = list.map(function(c){
    return '<tr><td dir="ltr">' + esc(c.code) + '</td><td>' + esc(c.name) + '</td><td>' + (c.is_active ? '<span class="chip ok">شغّال</span>' : '<span class="chip warn">موقوف</span>') + '</td></tr>';
  }).join("");
  return '<div class="card"><h3 style="margin-top:0">🏷️ مراكز التكلفة</h3>' +
    '<p class="small mut" style="margin:0 0 8px">مراكز التكلفة بتتعرّف هنا. <b>ملاحظة صريحة:</b> ربط القيد بمركز تكلفة محتاج تعديل في دالة الترحيل — العمود موجود في الدفتر لكن الترحيل لسه مش بيسأل عنه، فالشاشة دي بتجهّز المراكز لحد ما الربط يتضاف.</p>' +
    (ACCT.ccErr ? '<p class="warnmsg">' + esc(ACCT.ccErr) + '</p>' : "") +
    (rows ? '<div class="tblwrap"><table><thead><tr><th>الكود</th><th>الاسم</th><th>الحالة</th></tr></thead><tbody>' + rows + '</tbody></table></div>' : '<p class="mut small">مفيش مراكز تكلفة لسه.</p>') +
    '<div class="rowflex" style="gap:8px;flex-wrap:wrap;margin-top:10px"><input id="cc-code" placeholder="الكود" style="min-height:36px;width:110px" />' +
    '<input id="cc-name" placeholder="اسم المركز (مثال: فرع المعادي)" style="min-height:36px;flex:2" />' +
    '<button type="button" class="btn" style="min-height:36px" onclick="acctAddCostCenterS()">+ مركز</button></div></div>' + acctCcReportHtmlS();
}
function acctEntryExtrasHtmlS(ent){
  if (!ent) return "";
  var id = Number(ent.id);
  if (ACCT.att[id] == null && !ACCT.attBusy) { acctLoadAttS(id).then(function(){ if (ACCT.view === "journal") render(); }); }
  var list = ACCT.att[id] || [];
  var rawLines = (ACCT.lines || []).filter(function(l){ return String(l.entry_id) === String(ent.id); });
  var ccOpts = function(sel){
    var out = '<option value="">بدون مركز</option>';
    (ACCT.cc || []).forEach(function(c){ out += '<option value="' + Number(c.id) + '"' + (Number(sel) === Number(c.id) ? " selected" : "") + '>' + esc(c.code + " · " + c.name) + '</option>'; });
    return out;
  };
  var tagRows = rawLines.map(function(l){
    return '<tr><td>' + esc(String(l.account_code) + " · " + acctAccNameS(String(l.account_code))) + '</td>' +
      '<td dir="ltr">' + (Number(l.debit_minor) ? money(Number(l.debit_minor) / 100) : "—") + '</td>' +
      '<td dir="ltr">' + (Number(l.credit_minor) ? money(Number(l.credit_minor) / 100) : "—") + '</td>' +
      '<td><select onchange="acctTagLineS(' + Number(l.id) + ',this.value)" style="min-height:32px">' + ccOpts(l.cost_center_id) + '</select></td></tr>';
  }).join("");
  var attRows = list.map(function(a){
    return '<div class="rowflex" style="border-bottom:1px solid var(--border);padding:6px 0"><div style="flex:1"><b class="small">' + esc(a.file_name) + '</b><div class="small mut">' + esc(a.uploaded_by || "") + ' · ' + esc(fmtD(a.uploaded_at)) + ' · ' + Math.round(Number(a.byte_size || 0) / 1024) + ' ك.ب</div></div>' +
      '<button type="button" class="ghost" style="min-height:30px" onclick="acctOpenAttS(\'' + esc(a.storage_path) + '\')">فتح</button></div>';
  }).join("");
  return '<div style="margin-top:10px;border-top:1px solid var(--border);padding-top:8px">' +
    '<div class="rowflex" style="gap:8px;flex-wrap:wrap"><b class="small" style="flex:1">🏷️ مركز التكلفة لكل سطر</b></div>' +
    '<div class="tblwrap" style="margin-top:6px"><table><thead><tr><th>الحساب</th><th>مدين</th><th>دائن</th><th>مركز التكلفة</th></tr></thead><tbody>' + tagRows + '</tbody></table></div>' +
    '<div class="rowflex" style="gap:8px;flex-wrap:wrap;margin-top:10px"><b class="small" style="flex:1">📎 المرفقات</b>' +
    '<label class="ghost" style="min-height:32px;display:inline-flex;align-items:center;padding:0 10px;border:1px solid var(--accent);border-radius:12px;color:var(--accent);font-weight:700;font-size:12px;cursor:pointer">أضف مرفق<input type="file" style="display:none" onchange="acctUploadAttS(this,' + id + ')" /></label></div>' +
    (ACCT.attErr ? '<p class="warnmsg" style="margin:6px 0 0">' + esc(ACCT.attErr) + '</p>' : "") +
    (attRows || '<p class="small mut" style="margin:6px 0 0">مفيش مرفقات على القيد ده.</p>') +
    '<p class="small mut" style="margin:6px 0 0">الملفات محفوظة في حاوية خاصة باسم الشركة، وبتتفتح برابط موقّع صالح ١٠ دقايق — مفيش رابط عام.</p></div>';
}
function acctBankCandidatesS(line){
  var acc = acctBankAccS(line.bank_account_id);
  var code = acc ? String(acc.account_code || "1020") : "1020";
  var amt = Math.abs(Number(line.amount_minor || 0)) / 100;
  var ms = Date.parse(String(line.tx_date) + "T00:00:00+02:00") || 0;
  var out = [];
  acctLiveEntriesS().forEach(function(e){
    var ems = acctEntryMsS(e);
    if (ms && Math.abs(ems - ms) > 10 * 86400000) return;
    var ls = (ACCT.lines || []).filter(function(l){ return String(l.entry_id) === String(e.id) && String(l.account_code) === code; });
    ls.forEach(function(l){
      var v = Number(l.debit_minor || 0) ? Number(l.debit_minor) / 100 : -Number(l.credit_minor || 0) / 100;
      if (Math.abs(Math.abs(v) - amt) <= 0.51) out.push({ entry: e, signed: v });
    });
  });
  return out.slice(0, 12);
}
function acctBankHtmlS(){
  var accs = ACCT.bank.accounts || [];
  var cur = ACCT.bank.acct ? acctBankAccS(ACCT.bank.acct) : (accs[0] || null);
  if (!ACCT.bank.acct && cur) ACCT.bank.acct = cur.id;
  var accOpts = accs.map(function(a){ return '<option value="' + Number(a.id) + '"' + (cur && Number(cur.id) === Number(a.id) ? " selected" : "") + '>' + esc(a.name + " · " + (a.account_code || "1020")) + '</option>'; }).join("");
  var lines = (ACCT.bank.lines || []).filter(function(l){ return !cur || Number(l.bank_account_id) === Number(cur.id); });
  var unmatched = lines.filter(function(l){ return !l.matched_entry_id; });
  var stTotal = lines.reduce(function(s, l){ return s + Number(l.amount_minor || 0); }, 0) / 100;
  var code = cur ? String(cur.account_code || "1020") : "1020";
  var bal = acctBalancesS(null, null)[code];
  var ledgerBal = bal ? shopRound2S(bal.bal) : 0;
  var rows = lines.filter(function(l){ return ACCT.bank.showMatched || !l.matched_entry_id; }).map(function(l){
    var amt = Number(l.amount_minor || 0) / 100;
    var cands = l.matched_entry_id ? "" : acctBankCandidatesS(l).map(function(c){
      return '<option value="' + Number(c.entry.id) + '">#' + Number(c.entry.id) + ' · ' + esc(acctEntryDayS(c.entry)) + ' · ' + esc((c.entry.memo || acctSrcLabelS(c.entry.source_type)).slice(0, 40)) + '</option>';
    }).join("");
    return '<tr><td dir="ltr" class="small">' + esc(String(l.tx_date || "").slice(0, 10)) + '</td><td class="small">' + esc(l.description || "") + '</td>' +
      '<td dir="ltr">' + money(amt) + '</td>' +
      '<td class="small">' + (l.matched_entry_id ? '<span class="chip ok">مطابق #' + Number(l.matched_entry_id) + '</span>' : '<span class="chip warn">غير مطابق</span>') + '</td>' +
      '<td>' + (l.matched_entry_id
        ? '<button type="button" class="ghost" style="min-height:30px" onclick="acctUnmatchS(' + Number(l.id) + ')">فك المطابقة</button>'
        : '<select onchange="if(this.value) acctMatchS(' + Number(l.id) + ',this.value)" style="min-height:32px"><option value="">اختار قيد…</option>' + cands + '</select>') + '</td></tr>';
  }).join("");
  return '<div class="card"><h3 style="margin-top:0">🏦 التسوية البنكية</h3>' +
    '<p class="small mut" style="margin:0 0 8px">استورد كشف البنك، وبعدين طابق كل حركة بالقيد اللي في الدفتر. المقترحات بتظهر لوحدها (نفس المبلغ وفي حدود ١٠ أيام) — والمطابقة بتسجّل مين طابق وامتى.</p>' +
    (ACCT.bankErr ? '<p class="warnmsg">' + esc(ACCT.bankErr) + '</p>' : "") +
    (accs.length ? '<div class="rowflex" style="gap:6px;flex-wrap:wrap"><select onchange="ACCT.bank.acct=this.value;acctLoadBankS().then(function(){render()})" style="min-height:34px">' + accOpts + '</select>' +
      '<button type="button" class="ghost" style="min-height:34px" onclick="ACCT.bank.showMatched=!ACCT.bank.showMatched;render()">' + (ACCT.bank.showMatched ? "إخفاء المطابق" : "إظهار المطابق") + '</button>' +
      '<label class="ghost" style="min-height:34px;display:inline-flex;align-items:center;padding:0 10px;border:1px solid var(--accent);border-radius:12px;color:var(--accent);font-weight:700;font-size:12px;cursor:pointer">استيراد كشف البنك<input type="file" accept=".xlsx,.xls,.csv" style="display:none" onchange="acctBankImportS(this.files[0])" /></label></div>' : '') +
    '<div class="grid g4" style="margin:10px 0">' +
    '<div class="kpi"><b>' + money(stTotal) + '</b><span>صافي كشف البنك</span></div>' +
    '<div class="kpi"><b>' + money(ledgerBal) + '</b><span>رصيد ' + esc(code) + ' في الدفتر</span></div>' +
    '<div class="kpi"><b>' + money(shopRound2S(stTotal - ledgerBal)) + '</b><span>الفرق (لازم يقل بالمطابقة)</span></div>' +
    '<div class="kpi bad"><b>' + unmatched.length + '</b><span>حركات لسه مش مطابقة</span></div></div>' +
    '</div>' +
    '<div class="card"><h3 style="margin-top:0">إضافة حساب بنكي</h3>' +
    '<div class="rowflex" style="gap:8px;flex-wrap:wrap"><input id="bk-name" placeholder="اسم الحساب (مثال: البنك الأهلي — جاري)" style="min-height:36px;flex:2" />' +
    '<input id="bk-code" placeholder="كود الحساب في الدليل" value="1020" style="min-height:36px;width:150px" dir="ltr" />' +
    '<input id="bk-iban" placeholder="IBAN (اختياري)" style="min-height:36px;width:200px" dir="ltr" />' +
    '<button type="button" class="btn" style="min-height:36px" onclick="acctBankAddS()">+ حساب</button></div>' +
    (accs.length ? '' : '<p class="small mut" style="margin:8px 0 0">لسه مفيش حساب بنكي — أضف واحد الأول عشان تستورد كشف.</p>') + '</div>' +
    (lines.length ? '<div class="card"><h3 style="margin-top:0">حركات الكشف</h3><div class="tblwrap"><table><thead><tr><th>التاريخ</th><th>البيان</th><th>المبلغ</th><th>الحالة</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div></div>' : '');
}
function acctCcReportHtmlS(){
  var by = {};
  (ACCT.lines || []).forEach(function(l){
    if (!l.cost_center_id) return;
    var k = String(l.cost_center_id);
    var x = by[k] || (by[k] = { dr: 0, cr: 0, n: 0 });
    x.dr += Number(l.debit_minor || 0) / 100;
    x.cr += Number(l.credit_minor || 0) / 100;
    x.n++;
  });
  var keys = Object.keys(by);
  if (!keys.length) return '<div class="card"><h3 style="margin-top:0">📊 حركة مراكز التكلفة</h3><p class="mut small" style="margin:0">مفيش سطور موسومة لسه — الوسم بيتم من «📄 القيود» بعد فتح القيد.</p></div>';
  var rows = keys.map(function(k){
    var c = null;
    (ACCT.cc || []).forEach(function(x){ if (String(x.id) === k) c = x; });
    var x = by[k];
    return '<tr><td>' + esc(c ? (c.code + " · " + c.name) : ("#" + k)) + '</td><td dir="ltr">' + x.n + '</td><td dir="ltr">' + money(shopRound2S(x.dr)) + '</td><td dir="ltr">' + money(shopRound2S(x.cr)) + '</td><td dir="ltr"><b>' + money(shopRound2S(x.dr - x.cr)) + '</b></td></tr>';
  }).join("");
  return '<div class="card"><h3 style="margin-top:0">📊 حركة مراكز التكلفة</h3><div class="tblwrap"><table><thead><tr><th>المركز</th><th>سطور</th><th>مدين</th><th>دائن</th><th>الصافي</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<p class="small mut" style="margin:8px 0 0">محسوب من السطور الموسومة بس — أي قيد لسه مش موسوم مش داخل في الجدول ده.</p></div>';
}
function acctRowsS(rows){
  return rows.map(function(r){
    return '<tr' + (r.bold ? ' style="font-weight:800;background:var(--quiet)"' : "") + '><td>' + esc(r.label) + '</td><td dir="ltr" style="text-align:left">' + (r.v == null ? "—" : money(r.v)) + '</td></tr>';
  }).join("");
}
function acctCardS(title, rows, note){
  return '<div class="card"><h3 style="margin-top:0">' + esc(title) + '</h3>' + (note ? '<p class="small mut" style="margin:0 0 8px">' + esc(note) + '</p>' : "") +
    '<div class="tblwrap"><table><thead><tr><th>البند</th><th>القيمة</th></tr></thead><tbody>' + acctRowsS(rows) + '</tbody></table></div></div>';
}
function acctHtmlS(){
  if (!acctOnS()) return '<div class="card"><h2 style="margin-top:0">📒 دفتر الأستاذ</h2><p class="mut">دفتر الأستاذ متاح لكل شركة ومحل ومصنع — شركات الدهب ليها قسمها الخاص.</p></div>';
  if (!shopLoadedS && !shopLoadingS) loadShopDataS();
  if (!ACCT.accounts.length && !ACCT.loading && !ACCT.err && !ACCT.loadedOnce){ ACCT.loadedOnce = 1; acctLoad(true).then(function(){ if (tab === "acct") render(); }); }
   
  if (!ACCT.accounts.length && ACCT.loadedOnce && !ACCT.loading && !ACCT.err && !ACCT.seedTried){ ACCT.seedTried = 1; acctSeedChartS(); }
  if (ACCT.accounts.length && !ACCT.autoRan && !ACCT.busy){ ACCT.autoRan = 1; setTimeout(function(){ acctReconcile(true).then(function(){ if (tab === "acct") render(); }); }, 60); }
  if (ACCT.err) return '<div class="card"><h2 style="margin-top:0">📒 دفتر الأستاذ</h2><p class="err">' + esc(ACCT.err) + '</p><div class="rowflex"><button type="button" class="btn" onclick="acctLoad(true).then(function(){render()})">🔄 إعادة المحاولة</button></div></div>';
   
  if (ACCT.view && ACCT.view !== "home"){
    var subBody = ACCT.view === "manual" ? acctManualHtmlS() : ACCT.view === "opening" ? acctOpeningHtmlS() : ACCT.view === "vat" ? acctVatHtmlS() : ACCT.view === "fa" ? acctFaHtmlS() : ACCT.view === "chart" ? acctChartHtmlS() : ACCT.view === "journal" ? acctJournalHtmlS() : ACCT.view === "account" ? acctAccountHtmlS() : ACCT.view === "audit" ? acctAuditHtmlS() : ACCT.view === "aging" ? acctAgingHtmlS() : ACCT.view === "party" ? acctPartyHtmlS() : ACCT.view === "vatreturn" ? acctVatReturnHtmlS() : ACCT.view === "recurring" ? acctRecurringHtmlS() : ACCT.view === "costcenter" ? acctCostCentersHtmlS() : ACCT.view === "bank" ? acctBankHtmlS() : ACCT.view === "closeyear" ? acctCloseYearHtmlS() : acctPeriodsHtmlS();
    return acctSubNavS() + subBody;
  }
  var mk = ACCT.month || acctMonthKeyS(Date.now());
  var rng = acctMonthRangeS(mk);
  var chk = acctChecksS(rng.from, rng.to);
  var t = chk.totals;
  var h = acctSubNavS() + '<div class="card"><h2 style="margin-top:0">📒 دفتر الأستاذ والقوائم المالية</h2>' +
    '<p class="small mut" style="margin:0 0 6px">كل رقم هنا جاي من قيد مرحّل في الدفتر — مش محسوب بالطرح من شاشة تانية. الفترة: <b>' + esc(mk) + '</b></p>' +
    '<div class="rowflex"><button type="button" class="ghost" onclick="acctReconcile()">🔄 رحّل المستندات الناقصة للدفتر</button>' +
    '<button type="button" class="ghost" onclick="acctLoad(true).then(function(){render()})">تحديث</button><button type="button" class="ghost" onclick="acctTrialExcelS()">ميزان المراجعة Excel</button><button type="button" class="ghost" onclick="acctStatementsExcelS()">القوائم Excel</button><button type="button" class="ghost" onclick="acctGoJournalS()">كل القيود</button></div></div>';
  if (chk.problems.length){
    h += '<div class="card" style="border-color:var(--danger)"><h3 style="margin-top:0;color:var(--danger)">⚠️ فحص الاكتمال: القوائم مش سليمة</h3>' +
      chk.problems.map(function(p){ return '<p class="small" style="margin:4px 0">• ' + esc(p) + '</p>'; }).join("") +
      '<p class="small mut" style="margin-top:6px">الشاشة بتقول المشكلة صراحةً بدل ما تظبّط الأرقام بالعافية.</p></div>';
  } else {
    h += '<div class="card" style="border-color:#15803d"><p class="small" style="margin:0;color:#15803d;font-weight:700">✅ فحص الاكتمال: كل المستندات مرحّلة، وميزان المراجعة متوازن، والميزانية متوازنة من القيود نفسها.</p></div>';
  }
  h += '<div class="grid g4" style="margin:10px 0">' +
    '<div class="kpi"><b>' + money(t.revenue) + '</b><span>إيرادات الفترة</span></div>' +
    '<div class="kpi"><b>' + money(t.expense) + '</b><span>مصروفات وتكلفة</span></div>' +
    '<div class="kpi"><b>' + money(t.profit) + '</b><span>صافي الربح من القيود</span></div>' +
    '<div class="kpi"><b>' + money(t.assets) + '</b><span>إجمالي الأصول</span></div></div>';
   
  var bsRows = [];
  Object.keys(chk.bal).sort().forEach(function(code){
    var a = acctAccByCodeS(code); if (!a) return;
    if (a.account_type === "asset") bsRows.push({ label: code + " · " + a.name_ar, v: chk.bal[code].bal });
  });
  bsRows.push({ label: "إجمالي الأصول", v: t.assets, bold: true });
  Object.keys(chk.bal).sort().forEach(function(code){
    var a = acctAccByCodeS(code); if (!a) return;
    if (a.account_type === "liability") bsRows.push({ label: code + " · " + a.name_ar, v: -chk.bal[code].bal });
  });
  bsRows.push({ label: "إجمالي الالتزامات", v: t.liabilities, bold: true });
  Object.keys(chk.bal).sort().forEach(function(code){
    var a = acctAccByCodeS(code); if (!a) return;
    if (a.account_type === "equity") bsRows.push({ label: code + " · " + a.name_ar, v: -chk.bal[code].bal });
  });
  bsRows.push({ label: "ربح الفترة (من قائمة الدخل، قبل الإقفال)", v: t.profit });
  bsRows.push({ label: "إجمالي حقوق الملكية", v: shopRound2S(t.equity + t.profit), bold: true });
  bsRows.push({ label: "إجمالي الالتزامات + حقوق الملكية", v: shopRound2S(t.liabilities + t.equity + t.profit), bold: true });
  h += acctCardS("⚖️ الميزانية (من القيود)", bsRows, "حقوق الملكية = أرصدة حسابات حقوق الملكية + ربح الفترة غير المقفلة. مفيش رقم موازنة (plug).");
   
  var plRows = [];
  Object.keys(chk.bal).sort().forEach(function(code){
    var a = acctAccByCodeS(code); if (!a) return;
    if (a.account_type === "revenue") plRows.push({ label: code + " · " + a.name_ar, v: -chk.bal[code].bal });
  });
  plRows.push({ label: "إجمالي الإيرادات", v: t.revenue, bold: true });
  Object.keys(chk.bal).sort().forEach(function(code){
    var a = acctAccByCodeS(code); if (!a) return;
    if (a.account_type === "expense") plRows.push({ label: code + " · " + a.name_ar, v: chk.bal[code].bal });
  });
  plRows.push({ label: "إجمالي المصروفات والتكلفة", v: t.expense, bold: true });
  plRows.push({ label: "صافي الربح", v: t.profit, bold: true });
  h += acctCardS("🧾 قائمة الدخل (من القيود)", plRows, "تكلفة البضاعة المباعة بتيجي من تكلفة الأصناف المباعة نفسها — مش من مبيعات ناقص هامش.");
   
  var tb = '<div class="card"><h3 style="margin-top:0">📋 ميزان المراجعة</h3><div class="tblwrap"><table><thead><tr><th>الحساب</th><th>مدين</th><th>دائن</th><th>الرصيد</th></tr></thead><tbody>';
  Object.keys(chk.bal).sort().forEach(function(code){
    var x = chk.bal[code];
    tb += '<tr><td><button type="button" class="ghost" style="min-height:28px;padding:2px 6px" onclick="acctOpenAccountS(&quot;' + esc(code) + '&quot;)">' + esc(code + " · " + acctAccNameS(code)) + '</button></td><td dir="ltr">' + (x.dr ? money(x.dr) : "—") + '</td><td dir="ltr">' + (x.cr ? money(x.cr) : "—") + '</td><td dir="ltr">' + money(x.bal) + '</td></tr>';
  });
  tb += '<tr style="font-weight:800"><td>الإجمالي</td><td dir="ltr">' + money(t.dr) + '</td><td dir="ltr">' + money(t.cr) + '</td><td dir="ltr">' + money(shopRound2S(t.dr - t.cr)) + '</td></tr></tbody></table></div></div>';
  h += tb;
   
  var ents = (ACCT.entries || []).slice(0, 12);
  h += '<div class="card"><h3 style="margin-top:0">🧷 آخر القيود</h3>' + (ents.length ? ents.map(function(e){
    return '<div class="rowflex" style="border-bottom:1px solid var(--border);padding:6px 0"><div style="flex:1"><b>' + esc(e.memo || e.source_type) + '</b><div class="small mut">' + esc(String(e.entry_date || "").slice(0, 10)) + ' · ' + esc(e.source_type) + ' · ' + esc(e.status || "") + '</div></div></div>';
  }).join("") : '<p class="mut small">مفيش قيود لسه — دوس «رحّل المستندات الناقصة».</p>') + '</div>';
  return h;
}
function acctSubNavS(){
  var items = [["home","📊 القوائم"],["manual","✍️ قيد يدوي"],["opening","🏁 أرصدة افتتاحية"],["vat","🧾 الضريبة"],["fa","🏗️ أصول ثابتة"],["chart","📚 دليل الحسابات"],["journal","📄 القيود"],["account","🔎 كشف حساب"],["audit","👤 مين رحّل"],["aging","⏳ المديونيات"],["vatreturn","🧾 إقرار الضريبة"],["recurring","🔁 قيود متكررة"],["costcenter","🏷️ مراكز التكلفة"],["bank","🏦 البنوك"],["closeyear","🔚 إقفال السنة"],["periods","🔒 الفترات"]];
  return '<div class="rowflex" style="flex-wrap:wrap;gap:6px;margin-bottom:10px">' + items.map(function(it){
    return '<button type="button" class="ghost" style="min-height:36px;' + (ACCT.view === it[0] ? "background:var(--accent-fill, var(--accent));color:#fff;border-color:var(--accent)" : "") + '" onclick="acctGoS(\'' + it[0] + '\')">' + it[1] + '</button>';
  }).join("") + '</div>';
}
function acctGoS(v){
  ACCT.view = v;
  if (v === "fa" && !ACCT.faLoaded) acctLoadFaS().then(function(){ render(); });
  if (v === "recurring" && !ACCT.rcLoaded) acctLoadRecurringS().then(function(){ render(); });
  if (v === "costcenter" && !ACCT.ccLoaded) acctLoadCostCentersS().then(function(){ render(); });
  if (v === "journal" && !ACCT.ccLoaded) acctLoadCostCentersS().then(function(){ render(); });
  if (v === "bank" && !ACCT.bank.loaded) acctLoadBankS().then(function(){ render(); });
  render();
}
function acctAccountOptionsS(sel){
  return ACCT.accounts.map(function(a){
    return '<option value="' + esc(a.code) + '"' + (String(sel) === String(a.code) ? " selected" : "") + '>' + esc(a.code + " · " + a.name_ar) + '</option>';
  }).join("");
}
function acctManualHtmlS(){
  var m = acctManualEnsureS();
  var rows = m.lines.map(function(l, i){
    return '<tr><td><select onchange="ACCT.manual.lines[' + i + '].account=this.value" style="min-height:36px;width:100%">' + acctAccountOptionsS(l.account) + '</select></td>' +
      '<td><input type="number" step="any" min="0" value="' + esc(l.debit) + '" onchange="ACCT.manual.lines[' + i + '].debit=this.value;render()" style="width:100%;min-height:36px" /></td>' +
      '<td><input type="number" step="any" min="0" value="' + esc(l.credit) + '" onchange="ACCT.manual.lines[' + i + '].credit=this.value;render()" style="width:100%;min-height:36px" /></td>' +
      '<td><button type="button" class="ghost" style="min-height:32px" onclick="ACCT.manual.lines.splice(' + i + ',1);render()">✕</button></td></tr>';
  }).join("");
  var dr = 0, cr = 0;
  m.lines.forEach(function(l){ dr += Number(l.debit) || 0; cr += Number(l.credit) || 0; });
  var diff = shopRound2S(dr - cr);
  return '<div class="card"><h3 style="margin-top:0">✍️ قيد يدوي / تسوية</h3>' +
    '<p class="small mut" style="margin:0 0 8px">القيد لازم يتوازن بالقرش قبل ما يترحّل. أي قيد بيترحّل بيتسجل باسمك ووقته، ومش بيتعدّل بعد كده — التصحيح بقيد عكسي.</p>' +
    '<div class="rowflex" style="gap:8px;flex-wrap:wrap"><label class="small">التاريخ <input type="date" value="' + esc(m.date) + '" onchange="ACCT.manual.date=this.value" style="min-height:36px" /></label>' +
    '<label class="small">النوع <select onchange="ACCT.manual.type=this.value" style="min-height:36px"><option value="manual"' + (m.type === "manual" ? " selected" : "") + '>قيد يدوي</option><option value="adjusting"' + (m.type === "adjusting" ? " selected" : "") + '>قيد تسوية</option></select></label></div>' +
    '<label class="small" style="display:block;margin-top:8px">البيان <input type="text" value="' + esc(m.memo) + '" oninput="ACCT.manual.memo=this.value" style="width:100%;min-height:38px" placeholder="مثال: تسوية مخزون افتتاحي" /></label>' +
    '<div class="tblwrap" style="margin-top:10px"><table><thead><tr><th>الحساب</th><th>مدين</th><th>دائن</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<div class="rowflex" style="margin-top:8px"><button type="button" class="ghost" onclick="ACCT.manual.lines.push({account:\'1010\',debit:\'\',credit:\'\'});render()">+ سطر</button>' +
    '<span class="spacer"></span><b class="small">مدين ' + money(dr) + ' · دائن ' + money(cr) + (Math.abs(diff) > 0.005 ? ' · <span style="color:var(--danger)">فرق ' + money(Math.abs(diff)) + '</span>' : ' · <span style="color:var(--ok)">متوازن ✓</span>') + '</b></div>' +
    '<button type="button" class="btn" style="width:100%;margin-top:10px;' + (Math.abs(diff) > 0.005 ? "opacity:.5" : "") + '" ' + (Math.abs(diff) > 0.005 ? "disabled" : "") + ' onclick="acctManualPostS()">رحّل القيد</button></div>';
}
function acctOpeningHtmlS(){
  var b = acctBalancesS(null, null);
  var rows = ACCT.accounts.filter(function(a){ return a.account_type !== "revenue" && a.account_type !== "expense"; }).map(function(a){
    var cur = b[a.code] ? b[a.code].bal : 0;
    return '<tr><td>' + esc(a.code + " · " + a.name_ar) + '</td><td class="small mut">' + esc(acctKindLabelS(a.account_type)) + '</td><td dir="ltr">' + (Math.abs(cur) > 0.005 ? money(cur) : "—") + '</td>' +
      '<td><input type="number" step="any" value="' + esc((ACCT.openVals && ACCT.openVals[a.code] != null) ? ACCT.openVals[a.code] : "") + '" placeholder="0" data-open-code="' + esc(a.code) + '" style="width:110px;min-height:34px" /></td></tr>';
  }).join("");
  return '<div class="card"><h3 style="margin-top:0">🏁 الأرصدة الافتتاحية</h3>' +
    '<p class="small mut" style="margin:0 0 8px">اكتب رصيد كل حساب في تاريخ بداية التشغيل. <b>الموجب مدين والسالب دائن</b> — يعني الخزينة ٥٠٠٠ و«مجمع الإهلاك» −٢٠٠٠ ورأس المال −٣٠٠٠. القيد بيتعمل مرة واحدة كقيد افتتاحي، ولازم يتوازن؛ الشاشة بترفض ترحيل قيد مش متوازن.</p>' +
    '<div class="rowflex" style="gap:6px;flex-wrap:wrap;margin-bottom:8px"><button type="button" class="ghost" style="min-height:34px" onclick="acctOpenTemplateS()">تنزيل قالب Excel</button>' +
    '<label class="ghost" style="min-height:34px;display:inline-flex;align-items:center;gap:6px;padding:0 10px;border:1px solid var(--accent);border-radius:12px;color:var(--accent);font-weight:700;font-size:12px;cursor:pointer">استيراد من Excel<input type="file" accept=".xlsx,.xls,.csv" style="display:none" onchange="acctOpenImportS(this.files[0])" /></label></div>' +
    '<div class="tblwrap"><table><thead><tr><th>الحساب</th><th>النوع</th><th>الرصيد الحالي</th><th>الرصيد الافتتاحي</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<label class="small" style="display:block;margin-top:10px">تاريخ الافتتاح <input type="date" id="acct-open-date" value="' + esc(acctCairoDayS(Date.now())) + '" style="min-height:36px" /></label>' +
    '<button type="button" class="btn" style="width:100%;margin-top:10px" onclick="acctOpeningPostS()">رحّل الأرصدة الافتتاحية</button></div>';
}
function acctVatHtmlS(){
  var b = acctBalancesS(null, null);
  var output = b["2110"] ? -b["2110"].bal : 0;    
  var input = b["1101"] ? b["1101"].bal : 0;      
  var due = shopRound2S(output - input);
  var docs = (shopDocsS || []).filter(function(d){ return d.status !== "received" && d.status !== "cancelled"; }).slice(0, 40);
  var rows = docs.map(function(d){
    var vat = Number(d.vat_total || 0) || Number(d.tax_total || 0);
    return '<tr><td dir="ltr">' + esc(d.number || d.id) + '</td><td>' + esc(({ sale: "بيع", return: "مرتجع بيع", purchase: "شراء", purchase_return: "مرتجع شراء" })[d.kind] || d.kind) + '</td><td>' + esc(fmtD(d.created_at)) + '</td><td dir="ltr">' + money(Number(d.total || 0)) + '</td><td dir="ltr">' + (vat ? money(vat) : "—") + '</td></tr>';
  }).join("");
  return '<div class="grid g4" style="margin:0 0 10px">' +
    '<div class="kpi"><b>' + money(output) + '</b><span>ضريبة مبيعات (٢١١٠)</span></div>' +
    '<div class="kpi"><b>' + money(input) + '</b><span>ضريبة مشتريات (١١٠١)</span></div>' +
    '<div class="kpi"><b>' + money(due) + '</b><span>المستحق للمصلحة</span></div>' +
    '<div class="kpi"><b>' + (ACCT.vatPosted ? "مُرحّلة" : "من المستندات") + '</b><span>مصدر الأرقام</span></div></div>' +
    '<div class="card"><h3 style="margin-top:0">🧾 الضريبة — ملخص لكل مستند</h3>' +
    '<p class="small mut" style="margin:0 0 8px">الضريبة بتترحّل مع كل مستند على حساب ٢١١٠ (مبيعات) و١١٠١ (مشتريات). الأرقام فوق من القيود المرحّلة؛ الجدول ده من المستندات نفسها للمراجعة.</p>' +
    (rows ? '<div class="tblwrap"><table><thead><tr><th>رقم</th><th>النوع</th><th>التاريخ</th><th>الإجمالي</th><th>الضريبة</th></tr></thead><tbody>' + rows + '</tbody></table></div>' : '<p class="mut small">مفيش مستندات في الفترة.</p>') +
    '<p class="small mut" style="margin-top:8px">مستند من غير ضريبة بيترحّل من غير سطر ضريبة — مفيش ضريبة بتتخترع.</p>' +
    '<p class="small" style="margin-top:6px;color:var(--danger)">⚠️ الضريبة على المشتريات لسه مش بتتسجل في شاشة الشراء (الضريبة في التطبيق على فاتورة البيع بس)، فحساب ١١٠١ بيفضل فاضي والمستحق للمصلحة فوق الحقيقي بمقدار ضريبة مشترياتك. لحد ما يتضاف حقل الضريبة في الشراء، اخصم ضريبة مشترياتك من الرقم ده قبل ما تدفع.</p></div>';
}
function acctFaHtmlS(){
  var list = ACCT.fa || [];
  var rows = list.map(function(a){
    var cost = Number(a.cost_minor || 0) / 100, acc = Number(a.accum_dep_minor || 0) / 100;
    var book = shopRound2S(cost - acc);
    var monthly = Number(a.life_months) > 0 ? shopRound2S((cost - Number(a.salvage_minor || 0) / 100) / Number(a.life_months)) : 0;
    return '<tr><td><b>' + esc(a.name) + '</b><div class="small mut">' + esc(a.category || "") + '</div></td><td dir="ltr">' + esc(String(a.purchase_date || "").slice(0, 10)) + '</td><td dir="ltr">' + money(cost) + '</td><td dir="ltr">' + money(acc) + '</td><td dir="ltr"><b>' + money(book) + '</b></td><td dir="ltr">' + money(monthly) + '</td><td>' + (a.status === "disposed" ? '<span class="chip warn">مستبعد</span>' : '<span class="chip ok">شغّال</span>') + '</td>' +
      '<td>' + (a.status === "disposed" ? "" : '<button type="button" class="ghost" style="min-height:30px" onclick="acctFaDepS(' + a.id + ')">إهلاك شهر</button> <button type="button" class="ghost" style="min-height:30px" onclick="acctFaDisposeS(' + a.id + ')">استبعاد</button>') + '</td></tr>';
  }).join("");
  return '<div class="card"><h3 style="margin-top:0">🏗️ الأصول الثابتة</h3>' +
    '<p class="small mut" style="margin:0 0 8px">كل أصل بيتسجل بتكلفته وتاريخ شرائه وعمره، والإهلاك بيتحسب بالشهر وبيترحّل قيد (مصروف إهلاك ٦٠٢٠ / مجمع إهلاك ١٢٠٢). الاستبعاد بيطلع الأصل من الميزانية بقيمته الدفترية.</p>' +
    (ACCT.faErr ? '<p class="warnmsg">' + esc(ACCT.faErr) + '</p>' : "") +
    '<div class="rowflex" style="gap:8px;flex-wrap:wrap"><input id="fa-name" placeholder="اسم الأصل" style="min-height:36px;flex:2" />' +
    '<input id="fa-cost" type="number" step="any" placeholder="التكلفة" style="min-height:36px;width:120px" />' +
    '<input id="fa-date" type="date" value="' + esc(acctCairoDayS(Date.now())) + '" style="min-height:36px" />' +
    '<input id="fa-life" type="number" step="1" value="60" placeholder="العمر بالشهور" style="min-height:36px;width:120px" />' +
    '<button type="button" class="btn" style="min-height:36px" onclick="acctFaAddS()">+ أصل</button><button type="button" class="btn" style="min-height:36px" onclick="acctDepRunS()">تشغيل إهلاك الشهر لكل السجل</button></div>' +
    (rows ? '<div class="tblwrap" style="margin-top:10px"><table><thead><tr><th>الأصل</th><th>الشراء</th><th>التكلفة</th><th>إهلاك متراكم</th><th>القيمة الدفترية</th><th>إهلاك شهري</th><th>الحالة</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' : '<p class="mut small" style="margin-top:10px">مفيش أصول مسجّلة.</p>') + '</div>';
}
function acctChartHtmlS(){
  var rows = ACCT.accounts.map(function(a){
    var b = acctBalancesS(null, null)[a.code];
    return '<tr><td dir="ltr">' + esc(a.code) + '</td><td>' + esc(a.name_ar) + '</td><td class="small mut">' + esc(acctKindLabelS(a.account_type)) + '</td><td dir="ltr">' + (b && Math.abs(b.bal) > 0.005 ? money(b.bal) : "—") + '</td><td>' + (a.is_active === false ? '<span class="chip warn">موقوف</span>' : '<span class="chip ok">شغّال</span>') + '</td></tr>';
  }).join("");
  var types = [["asset","أصول"],["liability","التزامات"],["equity","حقوق ملكية"],["revenue","إيرادات"],["expense","مصروفات"]];
  return '<div class="card"><h3 style="margin-top:0">📚 دليل الحسابات</h3>' +
    '<p class="small mut" style="margin:0 0 8px">أي حساب جديد بيبقى متاح للترحيل فورًا. الحساب اللي عليه حركة مينفعش يتشال — بيتوقف بدل ما يتمسح، عشان القيود القديمة تفضل مفهومة.</p>' +
    (rows ? '<div class="tblwrap"><table><thead><tr><th>الكود</th><th>الاسم</th><th>النوع</th><th>الرصيد</th><th>الحالة</th></tr></thead><tbody>' + rows + '</tbody></table></div>' : '<p class="mut small">دليل الحسابات فاضي — دوس «رحّل المستندات الناقصة» مرة أو أضف حساب.</p>') +
    '<div class="rowflex" style="gap:8px;flex-wrap:wrap;margin-top:10px"><input id="acc-code" placeholder="الكود (٤ أرقام)" style="min-height:36px;width:130px" />' +
    '<input id="acc-name" placeholder="اسم الحساب" style="min-height:36px;flex:2" />' +
    '<select id="acc-type" style="min-height:36px">' + types.map(function(t){ return '<option value="' + t[0] + '">' + t[1] + '</option>'; }).join("") + '</select>' +
    '<button type="button" class="btn" style="min-height:36px" onclick="acctChartAddS()">+ حساب</button></div></div>';
}
function acctPeriodsHtmlS(){
  var list = (ACCT.periods || []).slice().sort(function(a, b){ return String(b.period).localeCompare(String(a.period)); });
  var rows = list.map(function(p){
    return '<tr><td dir="ltr">' + esc(p.period) + '</td><td>' + (p.status === "open" ? '<span class="chip ok">مفتوحة</span>' : p.status === "closed" ? '<span class="chip">مقفولة</span>' : '<span class="chip warn">مقفولة نهائيًا</span>') + '</td>' +
      '<td class="small mut">' + esc(p.closed_by || "") + (p.closed_at ? " · " + esc(fmtD(p.closed_at)) : "") + '</td>' +
      '<td>' + (p.status === "open" ? '<button type="button" class="ghost" style="min-height:30px" onclick="acctClosePeriodS(\'' + esc(p.period) + '\')">اقفل</button>' : '<button type="button" class="ghost" style="min-height:30px" onclick="acctReopenPeriodS(\'' + esc(p.period) + '\')">أعد الفتح</button>') + '</td></tr>';
  }).join("");
  return '<div class="card"><h3 style="margin-top:0">🔒 الفترات المحاسبية</h3>' +
    '<p class="small mut" style="margin:0 0 8px">قفل الفترة بيمنع أي قيد جديد فيها، وإعادة الفتح لازم يكون معاها سبب مكتوب وبتتسجل في سجل التدقيق. الأرباح المقفولة بتترحّل لحساب الأرباح المرحّلة ٣٠٢٠.</p>' +
    (rows ? '<div class="tblwrap"><table><thead><tr><th>الفترة</th><th>الحالة</th><th>مين قفلها</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' : '<p class="mut small">مفيش فترات لسه — أول قيد بيرحّل بيفتح فترته لوحده.</p>') + '</div>';
}
