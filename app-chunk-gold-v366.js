/* Inventory V366 — lazy module chunk: gold. Extracted verbatim from app-core-v365.js.
   Loaded on demand by loadChunkS() in app-core-v366.js. Do not edit here unless the same change is made in the app source. */
function unreadCount(){ return deriveNotifications().filter(function(n){ return !readNotifs[n.id]; }).length; }
function localGoldDerived(sell21, buy21){
return { g24s: Math.round(sell21 * 24 / 21), g24b: Math.round(buy21 * 24 / 21), g18s: Math.round(sell21 * 18 / 21), g18b: Math.round(buy21 * 18 / 21) };
}
function localGoldDiff(local21, global21){
if (!(local21 > 0) || !(global21 > 0)) return null;
var d = local21 - global21;
return { d: d, pct: d / global21 * 100 };
}
function localGoldSaveManual(){
var sell = Number(val("lg-sell") || 0), buy = Number(val("lg-buy") || 0);
var errEl = $("lg-err");
if (!(sell > 0) || !(buy > 0)) { if (errEl) errEl.textContent = "اكتب سعر البيع والشراء لجرام 21 (أرقام أكبر من صفر)"; return; }
var o = localGoldLoad();
o.manual = { sell: sell, buy: buy, t: Date.now() };
localGoldSave(o);
localGoldState.error = "";
render();
setMsg(okMsg("🏪 اتحفظ السعر المحلي (الصاغة) يدوياً — جرام 21 بيع " + num(sell) + " ج / شراء " + num(buy) + " ج"));
}
function localGoldHtml(global21){
var canMoney = hasPerm("viewMoney");
var eff = localGoldEffective();
var h = '<div class="card"><h3 style="margin-top:0">🏪 السعر المحلي (الصاغة)</h3>';
if (!canMoney) {
h += '<p class="mut">أسعار البيع والشراء المحلية متاحة لصاحب المحل والمحاسب فقط.</p></div>';
return h;
}
if (localGoldState.error && !eff) h += '<div class="warnmsg">⚠️ ' + esc(localGoldState.error) + '</div>';
else if (localGoldState.error) h += '<div class="warnmsg">⚠️ ' + esc(localGoldState.error) + ' — معروض آخر سعر محفوظ بتاريخه.</div>';
if (eff) {
var d = localGoldDerived(eff.sell, eff.buy);
var diff = localGoldDiff(eff.sell, global21);
h += '<div class="grid g3"><div class="kpi"><b>' + num(eff.sell) + ' ج</b><span>جرام 21 — بيع</span></div>' +
'<div class="kpi"><b>' + num(eff.buy) + ' ج</b><span>جرام 21 — شراء</span></div>' +
'<div class="kpi"><b>' + (diff ? (diff.d >= 0 ? "المحلي أعلى من العالمي بـ " : "المحلي أقل من العالمي بـ ") + num(Math.abs(diff.d)) + ' ج (' + num(Math.abs(diff.pct)) + '٪)' : "—") + '</b><span>فرق السوق المحلي (جرام 21)</span></div>' +
'<div class="kpi"><b>' + num(d.g24s) + ' ج</b><span>جرام 24 — بيع (مشتق من 21)</span></div>' +
'<div class="kpi"><b>' + num(d.g24b) + ' ج</b><span>جرام 24 — شراء (مشتق من 21)</span></div>' +
'<div class="kpi"><b>' + num(d.g18s) + ' / ' + num(d.g18b) + ' ج</b><span>جرام 18 — بيع / شراء (مشتق من 21)</span></div></div>';
h += '<p class="small mut">آخر تحديث: ' + esc(fmtDT(eff.t)) + ' · المصدر: ' + (eff.source === "manual" ? "إدخال يدوي من المحل" : "iSagha — سعر الصاغة، بدون مصنعية") + '</p>';
} else {
h += '<p class="mut">لسه مفيش سعر محلي محفوظ — حدّثه بالزر أو دخّله يدوياً.</p>';
}
h += '<div class="rowflex" style="margin-top:10px;flex-wrap:wrap"><button type="button" class="btn" onclick="localGoldFetch(true)">🔄 تحديث السعر المحلي</button>' +
'<input id="lg-sell" type="number" step="any" min="0" class="inp" style="max-width:150px" placeholder="بيع جرام 21" />' +
'<input id="lg-buy" type="number" step="any" min="0" class="inp" style="max-width:150px" placeholder="شراء جرام 21" />' +
'<button type="button" class="ghost" onclick="localGoldSaveManual()">💾 حفظ يدوي</button></div>' +
'<p id="lg-err" class="small" style="color:var(--danger);font-weight:700"></p>' +
'<p class="small mut">التحديث التلقائي مرة كل ساعة على الأقل — مش كل 15 دقيقة زي العالمي. لا توجد واجهة API رسمية لسعر الصاغة، فالجلب التلقائي محاولة قد تفشل، والإدخال اليدوي دايماً متاح.</p></div>';
return h;
}
function goldMarketChartSvg(samples, key, openPrice, openLabel){
var W = 600, H = 220, PL = 52, PR = 12, PT = 16, PB = 26;
if (!samples.length) return '<p class="mut">مفيش عينات سعر لسه للرسم.</p>';
var vals = samples.map(function(s){ return s[key]; });
var min = Math.min.apply(null, vals), max = Math.max.apply(null, vals);
if (openPrice != null) { min = Math.min(min, openPrice); max = Math.max(max, openPrice); }
if (max === min) max = min + 1;
var x = function(i){ return PL + (samples.length === 1 ? (W - PL - PR) / 2 : i / (samples.length - 1) * (W - PL - PR)); };
var y = function(v){ return PT + (1 - (v - min) / (max - min)) * (H - PT - PB); };
var pts = samples.map(function(s, i){ return x(i).toFixed(1) + "," + y(s[key]).toFixed(1); }).join(" ");
var up = vals[vals.length - 1] >= vals[0];
var color = up ? "#15803d" : "#b91c1c";
var h = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;display:block" role="img" aria-label="شارت سعر الذهب">';
h += '<line x1="' + PL + '" y1="' + y(max) + '" x2="' + (W - PR) + '" y2="' + y(max) + '" stroke="#e5e0d8" /><line x1="' + PL + '" y1="' + y(min) + '" x2="' + (W - PR) + '" y2="' + y(min) + '" stroke="#e5e0d8" />';
if (openPrice != null) h += '<line x1="' + PL + '" y1="' + y(openPrice) + '" x2="' + (W - PR) + '" y2="' + y(openPrice) + '" stroke="#17569F" stroke-dasharray="6 4" stroke-width="1.5" />';
h += '<polyline points="' + pts + '" fill="none" stroke="' + color + '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />';
h += '<circle cx="' + x(samples.length - 1).toFixed(1) + '" cy="' + y(vals[vals.length - 1]).toFixed(1) + '" r="4.5" fill="' + color + '" />';
h += '<text x="4" y="' + (y(max) + 4) + '" font-size="12" fill="#78716c">' + num(max) + '</text>';
h += '<text x="4" y="' + (y(min) + 4) + '" font-size="12" fill="#78716c">' + num(min) + '</text>';
if (openPrice != null) h += '<text x="4" y="' + Math.max(12, y(openPrice) - 5) + '" font-size="11" fill="#17569F">' + esc(openLabel || "افتتاح") + ' ' + num(openPrice) + '</text>';
h += '<text x="' + (W - PR) + '" y="' + (H - 6) + '" font-size="11" fill="#78716c" text-anchor="end">' + esc(fmtDT(samples[samples.length - 1].t)) + '</text>';
return h + '</svg>';
}
function goldlyLogoImg(c, style){
var src = c.logo_blob_key ? pubUrl("company-logos", c.logo_blob_key) : "icon-512.png";
return '<img src="' + esc(src) + '" alt="شعار ' + esc(c.name) + '" style="' + (style || "") + '" onerror="this.onerror=null;this.src=\'icon-512.png\'" />';
}
function goldlyNavHtml(){
var ids = ["home", "goldmodule", "count", "warehouses", "reports", "team", "market", "zakat", "company"];
var labels = { home: "🏠 الرئيسية", goldmodule: "💎 قسم الحسابات", count: "🧮 العدّ", warehouses: "🏭 المخازن والأصناف", reports: "📋 التقارير", team: "👥 الفريق", market: "📈 أسعار الذهب", zakat: "🕌 حاسبة الزكاة", company: "🏢 الشركة" };
return ids.map(function(id){
var t = null;
for (var i = 0; i < TABS.length; i++) if (TABS[i][0] === id) { t = TABS[i]; break; }
if (!t || !t[2]() || !screenAllowedS(id)) return "";
return '<button type="button" class="' + (tab === id ? "on" : "") + '" onclick="goTab(\'' + id + '\')">' + labels[id] + '</button>';
}).join("") + themeBtnHtml("gold-touch");
}
function goldlyKpisHtml(items){
var goldW = 0, silverW = 0, countedW = 0, val = 0, counted = 0;
items.forEach(function(i){
var m = goldNormMaterial(i.metal_type || "ذهب");
if (goldIsGram(m)){
var net = goldNet(i, false) || 0;
var nc = goldNet(i, true);
if (m === "ذهب") { goldW += net; if (nc != null) countedW += nc; }
else silverW += net;
}
val += goldItemValue(i, false);
if (i.counted_qty != null || i.weight_counted_g != null || i.carat_counted != null) counted++;
});
var pend = goldNeedsConfirmItems(items).length;
var diffs = goldVarianceRows(items).length;
var r2 = function(v){ return Math.round(v * 100) / 100; };
var h = '<div class="goldly-kpis">';
h += '<div class="goldly-kpi"><div class="glbl">⚖️ إجمالي وزن الذهب</div><div class="gnum">' + num(r2(goldW)) + ' جم</div><div class="gsub">المعدود: ' + num(r2(countedW)) + ' جم · فضة: ' + num(r2(silverW)) + ' جم</div></div>';
if (hasPerm("viewMoney")){
h += '<div class="goldly-kpi"><div class="glbl">💰 قيمة المخزون</div><div class="gnum">' + money(r2(val)) + '</div><div class="gsub">' + num(items.length) + ' صنف · بسعر الجرام المسجّل</div></div>';
} else {
h += '<div class="goldly-kpi"><div class="glbl">⚖️ قطع فيها فرق وزن</div><div class="gnum">' + num(diffs) + '</div><div class="gsub">فروقات وزن بالجرام (من غير فلوس)</div></div>';
}
h += '<div class="goldly-kpi"><div class="glbl">🧮 القطع المعدودة</div><div class="gnum">' + num(counted) + ' / ' + num(items.length) + '</div><div class="gsub">من أصل ' + arCountS(num(items.length), "صنف") + '</div></div>';
h += '<div class="goldly-kpi"><div class="glbl">⏳ تأكيدات معلّقة</div><div class="gnum">' + num(pend) + '</div><div class="gsub' + (pend ? " red" : "") + '">' + (pend ? "تحتاج تأكيد عدّاد تاني" : "لا شيء معلّق ✅") + '</div></div>';
return h + '</div>';
}
function goldlyTableItems(){ return scopedItems().slice().sort(function(a, b){ return goldItemValue(b, false) - goldItemValue(a, false); }); }
function goldlyItemStatus(i){
if (Number(i.gold_needs_confirm) === 1) return '<span class="chip warn">⚠️ معلّق — يحتاج تأكيد</span>';
var d = goldWeightDiff(i);
if (d !== 0) return '<span class="chip danger">فرق وزن ' + num(d) + ' ' + esc(goldUnitFor(i.metal_type || "ذهب")) + '</span>';
if (i.counted_qty == null && i.weight_counted_g == null && i.carat_counted == null) return '<span class="chip grey">بانتظار العدّ</span>';
return '<span class="chip ok">✅ متوفر</span>';
}
function goldlyItemWeightHtml(i){
var m = goldNormMaterial(i.metal_type || "ذهب");
if (goldIsDiamond(m)) return num(Number(i.carat_weight || 0)) + " قيراط";
if (goldIsGram(m)) return num(Number(i.weight_book_g || 0)) + " جم" + (Number(i.stone_weight_g) > 0 ? ' <span class="small mut">· صافي ' + num(goldNet(i, false) || 0) + '</span>' : "");
return num(Number(i.book_qty || 0)) + " " + esc(i.unit || "قطعة");
}
function goldlyItemRowHtmlS(i){
var m = goldNormMaterial(i.metal_type || "ذهب");
return '<tr data-id="' + Number(i.id) + '" data-q="' + esc(normSearch([i.name, i.sku, i.karat, m].join(" "))) + '"><td dir="ltr" style="white-space:nowrap">' + esc(i.sku || "") + '</td><td><b>' + esc(i.name) + '</b><div class="small mut">' + esc(m) + (i.item_kind ? " · " + esc(i.item_kind) : "") + '</div></td><td>' + (i.karat ? '<span class="chip">' + esc(i.karat) + '</span>' : "—") + '</td><td style="white-space:nowrap">' + goldlyItemWeightHtml(i) + '</td><td>' + goldlyItemStatus(i) + '</td><td style="white-space:nowrap"><button type="button" class="ghost" onclick="openCountItem(' + Number(i.id) + ')">👁️ عرض / تعديل</button></td></tr>';
}
function goldlySearchRowsS(q){
var rows = goldlyTableItems();
var toks = normSearch(q || "").split(" ").filter(Boolean);
if (toks.length) rows = rows.filter(function(i){
var hay = normSearch([i.name, i.sku, i.karat, goldNormMaterial(i.metal_type || "ذهب")].join(" "));
return toks.every(function(t){ return hay.indexOf(t) >= 0; }) || smartItemMatchS(i, q);
});
return itemSortRowsS(rows, "goldly-items", { searchQuery:q || "" });
}
function goldlyItemsTableHtml(items){
var sorted = goldlyTableItems();
goldlyTotalItems = sorted.length;
var searching = !!normSearch(goldlySearchQ);
var shown = searching ? goldlySearchRowsS(goldlySearchQ) : itemSortRowsS(sorted, "goldly-items");
var totalMatches = shown.length;
shown = shown.slice(0, 10);
var h = '<div class="card"><div class="rowflex"><h3 style="margin:0;flex:1">💍 الأصناف الذهبية حسب العيار</h3>' +
(hasPerm("manageItems") ? '<button type="button" class="btn" onclick="goldlyAddItem()">+ إضافة صنف</button>' : "") +
(hasPerm("export") ? '<button type="button" class="ghost" onclick="goldlyExportCsv()">⬇️ تصدير CSV</button>' : "") + '</div>';
h += itemSortControlsHtmlS("goldly-items", function(){ render(); });
h += '<div class="tblwrap" style="margin-top:10px"><table><thead><tr><th>الكود</th><th>الاسم</th><th>العيار</th><th>الوزن</th><th>الحالة</th><th>الإجراء</th></tr></thead><tbody id="goldly-items-body">';
h += shown.map(goldlyItemRowHtmlS).join("");
h += '</tbody></table></div>';
h += '<p class="small mut" id="goldly-items-none" style="display:' + (totalMatches ? "none" : "block") + '">لا أصناف مطابقة للبحث.</p>';
h += '<div class="rowflex" style="margin-top:8px"><span class="small mut" id="goldly-items-count">' + (searching ? 'عرض ' + num(shown.length) + ' من ' + num(totalMatches) + ' مطابق للبحث' : 'عرض ' + num(shown.length) + ' من ' + num(sorted.length) + ' صنف') + '</span><span class="spacer"></span>' +
(sorted.length > 10 ? '<button type="button" class="ghost" onclick="goTab(\'warehouses\')">عرض الكل ←</button>' : "") + '</div>';
if (!sorted.length) h += '<p class="mut">مفيش أصناف ذهب مسجّلة لسه — ابدأ بإضافة أول صنف من زر «+ إضافة صنف».</p>';
return h + '</div>';
}
function goldlyFilterTable(q){
goldlySearchQ = q || "";
var rows = goldlySearchRowsS(goldlySearchQ);
var totalMatches = rows.length;
var shown = rows.slice(0, 10);
var body = document.getElementById("goldly-items-body");
if (body) body.innerHTML = shown.map(goldlyItemRowHtmlS).join("");
var n = document.getElementById("goldly-items-none");
if (n) n.style.display = totalMatches ? "none" : "block";
var c = document.getElementById("goldly-items-count");
if (c) c.textContent = normSearch(goldlySearchQ) ? ("عرض " + num(shown.length) + " من " + num(totalMatches) + " مطابق للبحث") : ("عرض " + num(shown.length) + " من " + arCountS(goldlyTotalItems, "صنف"));
}
function goldlyBuildCsv(items){
function q(v){ return '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"'; }
var lines = [xlTrHeadersS(["الكود", "الاسم", "الخامة", "العيار", "الوزن", "الوحدة", "الصافي (جم)", "القيمة (ج)", "الحالة"]).map(q).join(",")];
items.forEach(function(i){
var m = goldNormMaterial(i.metal_type || "ذهب");
lines.push([i.sku || "", i.name, m, i.karat || "", goldIsDiamond(m) ? Number(i.carat_weight || 0) : goldIsGram(m) ? Number(i.weight_book_g || 0) : Number(i.book_qty || 0), goldUnitFor(m), goldIsGram(m) ? (goldNet(i, false) || 0) : "", Math.round(goldItemValue(i, false) * 100) / 100, goldlyItemStatusText(i)].map(q).join(","));
});
return lines.join("\n");
}
function goldlyExportCsv(){
var items = goldlyTableItems();
var q = (goldlySearchQ || "").trim();
if (q){
var toks = normSearch(q).split(" ").filter(function(x){ return x; });
items = items.filter(function(i){ var hay = normSearch([i.name, i.sku, i.karat, goldNormMaterial(i.metal_type || "ذهب")].join(" ")); return toks.every(function(t){ return hay.indexOf(t) >= 0; }); });
}
download("أصناف-الذهب-" + S.company.name + ".csv", "﻿" + goldlyBuildCsv(items), "text/csv;charset=utf-8");
setMsg(okMsg("⬇️ اتصدّر ملف CSV بأصناف الذهب المعروضة (" + arCountS(items.length, "صنف") + ')'));
}
function goldlyAddItem(){
goTab("warehouses");
setTimeout(function(){
var el = document.getElementById("add-item-card");
if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "start" });
var f = document.getElementById("it-name");
if (f) f.focus();
}, 120);
}
function goldMarketHtml(){
var c = S.company;
var items = scopedItems();
var samples = goldMarketLoad();
var last = samples.length ? samples[samples.length - 1] : null;
var notifs = deriveNotifications();
var unread = notifs.filter(function(n){ return !readNotifs[n.id]; }).length;
var h = '<div class="goldly">';
h += '<div class="goldly-mtop">' + goldlyLogoImg(c, "width:44px;height:44px;border-radius:12px;object-fit:contain;background:#fff;padding:2px;box-sizing:border-box;flex:none") + '<b>' + esc(c.name) + '</b><button type="button" class="ghost" aria-label="قائمة التنقل" onclick="var g=this.closest(\'.goldly\');if(g)g.classList.toggle(\'nav-open\')">☰</button></div>';
h += '<aside class="goldly-side" aria-label="تنقل محل الذهب">' + (c.cover_blob_key ? '<div class="gcover"><img src="' + esc(pubUrl("company-logos", c.cover_blob_key)) + '" alt="غلاف ' + esc(c.name) + '" /></div>' : '') + '<div class="glogo">' + goldlyLogoImg(c, "width:52px;height:52px;border-radius:14px;object-fit:contain;background:#fff;padding:3px;box-sizing:border-box;flex:none") + '<div style="min-width:0"><b>' + esc(c.name) + '</b><span>💍 ' + esc(bizLabel(c.business_type)) + '</span></div></div><nav class="goldly-nav">' + goldlyNavHtml() + '</nav><div class="glogout"><button type="button" class="danger-btn" style="width:100%;justify-content:center;min-height:44px" onclick="exitCompany()">🚪 خروج</button></div></aside>';
h += '<div class="goldly-main">';
h += '<div class="goldly-top"><h2>📈 تحليل الذهب</h2><div class="gsearch cs-wrap"><input id="goldly-q" type="search" placeholder="🔍 ابحث في الأصناف بالاسم أو الكود…" value="' + esc(goldlySearchQ) + '" autocomplete="off" oninput="goldlyFilterTable(this.value);renderGoldlySuggest()" onfocus="renderGoldlySuggest()" aria-label="بحث في أصناف الذهب" /><div id="goldly-suggest"></div></div><button type="button" class="gbell" aria-label="الإشعارات" onclick="toggleBell();window.scrollTo({top:0})">🔔' + (unread ? '<span class="bdg">' + unread + '</span>' : "") + '</button><div class="guser">' + (me ? avatarHtml(me, 36) : '<span>👤</span>') + '<div><b>' + esc(me ? me.name : "وضع الإعداد الأولي") + '</b><br /><span>' + esc(adminMode ? (adminRole ? "🚪 دخول مباشر — " + goldRoleLabel(adminRole) : "🛡️ دعم فني") : me ? rolesLabel(me) : "كل الصلاحيات") + '</span></div></div></div>';
h += goldlyKpisHtml(items);
h += '<div class="card goldly-chart"><h3 style="margin-top:0">📊 سعر الذهب (للجرام)</h3>';
if (goldMarketState.error && last) h += '<div class="warnmsg">⚠️ تعذّر التحديث (' + esc(goldMarketState.error) + ') — معروض آخر سعر محفوظ.</div>';
if (!last) {
h += '<p class="mut">' + (goldMarketState.fetching ? 'جارٍ جلب سعر الذهب…' : (goldMarketState.error ? 'تعذّر جلب سعر الذهب — تحقق من النت وحاول تاني.' : 'جارٍ جلب سعر الذهب…')) + '</p><div class="rowflex"><button type="button" class="btn" onclick="goldMarketFetch(true)">🔄 إعادة المحاولة</button></div>';
} else {
var today = goldMarketTodaySamples(samples);
var open = today.length ? today[0] : null;
var chg = goldMarketChange(last, open);
var prev = samples.length > 1 ? samples[samples.length - 2] : null;
var prevChg = prev ? { d: last.g21 - prev.g21, pct: prev.g21 ? (last.g21 - prev.g21) / prev.g21 * 100 : 0 } : null;
var hi = today.length ? Math.max.apply(null, today.map(function(s){ return s.g21; })) : last.g21;
var lo = today.length ? Math.min.apply(null, today.map(function(s){ return s.g21; })) : last.g21;
var trendTxt = !chg ? "➡️ مستقر" : chg.dir === "up" ? "📈 صاعد" : chg.dir === "down" ? "📉 هابط" : "➡️ مستقر";
var trendColor = !chg || chg.dir === "flat" ? "var(--dim)" : chg.dir === "up" ? "#15803d" : "#b91c1c";
var pc = function(label, v){ return '<span class="chip" style="font-size:14px;padding:6px 12px">' + label + ': <b>' + num(v) + ' ج</b></span>'; };
h += '<div class="price-strip">' + pc("ذهب عيار 24", last.g24) + pc("ذهب عيار 22", last.g22) + pc("ذهب عيار 21", last.g21) + pc("ذهب عيار 18", last.g18) + pc("ذهب عيار 14", last.g14) + pc("فضة 999", last.s999) + pc("فضة 925", last.s925) + '</div>';
h += '<div class="grid g3" style="margin-top:10px"><div class="kpi"><b style="color:' + trendColor + '">' + trendTxt + '</b><span>اتجاه السوق (عيار 21 اليوم)</span></div>' +
'<div class="kpi"><b>' + (chg ? (chg.d >= 0 ? "+" : "−") + num(Math.abs(chg.d)) + ' ج (' + (chg.pct >= 0 ? "+" : "−") + num(Math.abs(chg.pct)) + '٪)' : "—") + '</b><span>التغير اليومي مقابل افتتاح اليوم</span></div>' +
'<div class="kpi"><b>' + (prevChg ? (prevChg.d >= 0 ? "+" : "−") + num(Math.abs(prevChg.d)) + ' ج (' + (prevChg.pct >= 0 ? "+" : "−") + num(Math.abs(prevChg.pct)) + '٪)' : "—") + '</b><span>التغير مقابل آخر تحديث</span></div>' +
'<div class="kpi"><b>' + num(hi) + ' ج</b><span>أعلى سعر اليوم (عيار 21)</span></div>' +
'<div class="kpi"><b>' + num(lo) + ' ج</b><span>أدنى سعر اليوم (عيار 21)</span></div>' +
'<div class="kpi"><b>' + (open ? num(open.g21) + ' ج' : "—") + '</b><span>سعر افتتاح اليوم (عيار 21)</span></div></div>';
var rangeSamples = goldMarketRange === "today" ? today : samples.filter(function(s){ return s.t >= Date.now() - 7 * 86400000; });
var openPrice = rangeSamples.length ? rangeSamples[0][goldMarketKarat] : null;
h += '<div class="rowflex" style="flex-wrap:wrap;margin-top:12px">' +
["g21", "g24", "g18"].map(function(k){ return '<button type="button" class="' + (goldMarketKarat === k ? "btn" : "ghost") + '" onclick="goldMarketKarat=\'' + k + '\';render()">عيار ' + (k === "g21" ? "21" : k === "g24" ? "24" : "18") + '</button>'; }).join("") +
'<span class="spacer"></span>' +
'<button type="button" class="' + (goldMarketRange === "today" ? "btn" : "ghost") + '" onclick="goldMarketRange=\'today\';render()">اليوم</button>' +
'<button type="button" class="' + (goldMarketRange === "7d" ? "btn" : "ghost") + '" onclick="goldMarketRange=\'7d\';render()">7 أيام</button></div>' +
'<div style="margin-top:10px">' + goldMarketChartSvg(rangeSamples, goldMarketKarat, openPrice, goldMarketRange === "today" ? "افتتاح" : "بداية المدة") + '</div>' +
'<p class="small mut">الخط الأزرق المتقطع: سعر ' + (goldMarketRange === "today" ? "الافتتاح اليومي" : "بداية المدة") + ' للمقارنة.</p>';
h += '<div class="rowflex" style="margin-top:10px"><span class="small mut">آخر تحديث: ' + esc(fmtDT(last.t)) + '</span><span class="spacer"></span><button type="button" class="btn" onclick="goldMarketFetch(true)">🔄 تحديث الآن</button></div>';
}
h += '<p class="small mut">سعر استرشادي من السعر العالمي — بدون مصنعية وبدون فرق السوق المحلي.</p></div>';
h += localGoldHtml(last ? last.g21 : 0);
h += goldlyItemsTableHtml(items);
h += '</div></div>';
return h;
}
function zakatKey(){ return "jrd-zakat-" + (S && S.company ? S.company.id : "0"); }
function zakatEmpty(){ return { g24: 0, g22: 0, g21: 0, g18: 0, g14: 0, s999: 0, s925: 0, diamonds: 0, cashShop: 0, cashBank: 0, receivables: 0, debts: 0, price24: 0, priceSilver: 0, hawlStart: "" }; }
function zakatLoad(){ try { var a = JSON.parse(localStorage.getItem(zakatKey()) || "null"); if (a && typeof a === "object") return Object.assign(zakatEmpty(), a); } catch(e){} return zakatEmpty(); }
function zakatSave(v){ try { localStorage.setItem(zakatKey(), JSON.stringify(v)); } catch(e){} }
function zakatDefaultPrice24(){ var l = goldMarketLast(); return l ? l.g24 : 0; }
function zakatDefaultSilverPrice(){ var l = goldMarketLast(); return l ? l.s999 : 0; }
function zakatNum(v){ var n = Number(v); return (isFinite(n) && n > 0) ? n : 0; }
function zakatCompute(inp){
var price24 = zakatNum(inp.price24);
var priceSilver = zakatNum(inp.priceSilver);
var pureGold = 0, goldValue = 0;
var goldRows = ZAKAT_KARATS.map(function(k){
var w = zakatNum(inp["g" + k]);
var pure = w * k / 24;
var price = price24 * k / 24;
var value = w * price;
pureGold += pure; goldValue += value;
return { karat: k, weight: w, pure: pure, price: price, value: value };
});
var s999 = zakatNum(inp.s999), s925 = zakatNum(inp.s925);
var silverValue = s999 * priceSilver + s925 * priceSilver * 925 / 999;
var diamonds = zakatNum(inp.diamonds);
var cashShop = zakatNum(inp.cashShop), cashBank = zakatNum(inp.cashBank);
var receivables = zakatNum(inp.receivables);
var debts = zakatNum(inp.debts);
var base = goldValue + silverValue + diamonds + cashShop + cashBank + receivables - debts;
var nisabValue = ZAKAT_NISAB_GRAMS * price24;
var reached = price24 > 0 && base >= nisabValue;
return { pureGold: pureGold, goldValue: goldValue, goldRows: goldRows, silverValue: silverValue, s999: s999, s925: s925, diamonds: diamonds, cashShop: cashShop, cashBank: cashBank, receivables: receivables, debts: debts, base: base, nisabValue: nisabValue, reached: reached, zakat: reached ? base * ZAKAT_RATE : 0, shortfall: reached ? 0 : Math.max(0, nisabValue - base), price24: price24, priceSilver: priceSilver };
}
function zakatReadInputs(){
var v = zakatEmpty();
ZAKAT_KARATS.forEach(function(k){ v["g" + k] = zakatNum(val("zak-g" + k)); });
v.s999 = zakatNum(val("zak-s999")); v.s925 = zakatNum(val("zak-s925"));
v.diamonds = zakatNum(val("zak-diamonds"));
v.cashShop = zakatNum(val("zak-cash-shop")); v.cashBank = zakatNum(val("zak-cash-bank"));
v.receivables = zakatNum(val("zak-receivables")); v.debts = zakatNum(val("zak-debts"));
v.price24 = zakatNum(val("zak-price24")) || zakatDefaultPrice24();
v.priceSilver = zakatNum(val("zak-price-silver")) || zakatDefaultSilverPrice();
v.hawlStart = val("zak-hawl") || "";
return v;
}
function zakatField(id, label, value, hint){
return '<div><label class="lbl" for="' + id + '">' + label + '</label><input id="' + id + '" class="inp" type="number" inputmode="decimal" min="0" step="any" value="' + esc(value ? String(value) : "") + '" oninput="zakatOnInput()" />' + (hint ? '<div class="small mut">' + hint + '</div>' : "") + '</div>';
}
function zakatResultHtml(r){
if (!(r.price24 > 0)) return '<div class="warnmsg">⚠️ أدخل سعر جرام 24 أولاً — أو حدّث سعر السوق من تبويب «أسعار الذهب» فيمتلئ تلقائياً.</div>';
var rows = "";
r.goldRows.forEach(function(g){ if (g.weight > 0) rows += '<tr><td><b>ذهب عيار ' + g.karat + '</b></td><td>' + num(g.weight) + ' جم</td><td>' + num(g.pure) + ' جم خالص</td><td>' + money(g.price) + ' / جم</td><td><b>' + money(g.value) + '</b></td></tr>'; });
if (r.s999 > 0) rows += '<tr><td><b>فضة 999</b></td><td>' + num(r.s999) + ' جم</td><td>—</td><td>' + money(r.priceSilver) + ' / جم</td><td><b>' + money(r.s999 * r.priceSilver) + '</b></td></tr>';
if (r.s925 > 0) rows += '<tr><td><b>فضة 925</b></td><td>' + num(r.s925) + ' جم</td><td>—</td><td>' + money(r.priceSilver * 925 / 999) + ' / جم</td><td><b>' + money(r.s925 * r.priceSilver * 925 / 999) + '</b></td></tr>';
if (r.diamonds > 0) rows += '<tr><td><b>ألماظ وأحجار معروضة للبيع</b></td><td colspan="3">قيمة سوقية</td><td><b>' + money(r.diamonds) + '</b></td></tr>';
if (r.cashShop > 0) rows += '<tr><td><b>نقدية في المحل</b></td><td colspan="3">—</td><td><b>' + money(r.cashShop) + '</b></td></tr>';
if (r.cashBank > 0) rows += '<tr><td><b>نقدية في البنك</b></td><td colspan="3">—</td><td><b>' + money(r.cashBank) + '</b></td></tr>';
if (r.receivables > 0) rows += '<tr><td><b>ديون مستحقة للمحل</b></td><td colspan="3">—</td><td><b>' + money(r.receivables) + '</b></td></tr>';
if (r.debts > 0) rows += '<tr><td><b>ديون على المحل (تُخصم)</b></td><td colspan="3">—</td><td><b>− ' + money(r.debts) + '</b></td></tr>';
var h = '<div class="tblwrap"><table><thead><tr><th>البند</th><th>الوزن / البيان</th><th>ذهب خالص</th><th>سعر الجرام</th><th>القيمة</th></tr></thead><tbody>' + (rows || '<tr><td colspan="5" class="mut">لسه مفيش بنود — دخّل الأوزان والمبالغ فوق.</td></tr>') + '</tbody></table></div>';
h += '<div class="grid g3" style="margin-top:10px"><div class="kpi"><b>' + money(r.base) + '</b><span>الوعاء الزكوي الكلي</span></div><div class="kpi"><b>' + money(r.nisabValue) + '</b><span>قيمة النصاب (85 جم ذهب خالص)</span></div><div class="kpi"><b>' + num(r.pureGold) + ' جم</b><span>إجمالي الذهب الخالص</span></div></div>';
if (r.reached) h += '<div class="okmsg" style="font-size:19px;text-align:center;margin-top:12px">✅ الزكاة المستحقة: <b>' + money(r.zakat) + '</b> <span class="small">(2.5٪ من الوعاء الزكوي)</span></div>';
else h += '<div class="warnmsg" style="font-size:17px;text-align:center;margin-top:12px">لم يبلغ النصاب بعد — الفرق ' + money(r.shortfall) + ' جنيه حتى بلوغ النصاب (' + money(r.nisabValue) + ').</div>';
return h;
}
function zakatHtml(){
var v = zakatLoad();
if (!(v.price24 > 0)) v.price24 = zakatDefaultPrice24();
if (!(v.priceSilver > 0)) v.priceSilver = zakatDefaultSilverPrice();
var r = zakatCompute(v);
var live = goldMarketLast();
var h = '<div class="card"><h2 style="margin-top:0">🕌 حاسبة الزكاة — زكاة عروض التجارة لمحل الذهب</h2>' +
'<p class="small mut">الذهب والفضة والألماظ المعروضة للبيع في المحل تُزكّى بقيمتها السوقية متى بلغ الوعاء النصاب وحال عليه الحول. سعر جرام 24 يُملأ تلقائياً من سعر السوق الحي (تبويب «أسعار الذهب») ويمكن تعديله يدوياً.</p>' +
(live ? '<p class="small">سعر السوق الحي الآن: جرام 24 = <b>' + money(live.g24) + '</b> · فضة 999 = <b>' + money(live.s999) + '</b> <span class="mut">(آخر تحديث: ' + esc(fmtDT(live.t)) + ')</span></p>' : '<p class="small mut">مفيش سعر سوق محفوظ لسه — افتح تبويب «أسعار الذهب» مرة ليُجلب السعر الحي، أو أدخل الأسعار يدوياً.</p>') +
'<h3 class="secttl">⚖️ وزن الذهب المخزون (بالجرام)</h3><div class="grid g3">' +
zakatField("zak-g24", "ذهب عيار 24 (جم)", v.g24) + zakatField("zak-g22", "ذهب عيار 22 (جم)", v.g22) + zakatField("zak-g21", "ذهب عيار 21 (جم)", v.g21) + zakatField("zak-g18", "ذهب عيار 18 (جم)", v.g18) + zakatField("zak-g14", "ذهب عيار 14 (جم)", v.g14) + '</div>' +
'<h3 class="secttl">🥈 الفضة (بالجرام)</h3><div class="grid g3">' +
zakatField("zak-s999", "فضة 999 (جم)", v.s999) + zakatField("zak-s925", "فضة 925 (جم)", v.s925) + zakatField("zak-price-silver", "سعر جرام الفضة 999 (ج)", v.priceSilver, "يُملأ من سعر الفضة الحي إن توفر — عدّله يدوياً عند الحاجة") + '</div>' +
'<h3 class="secttl">💰 أموال وديون (بالجنيه)</h3><div class="grid g3">' +
zakatField("zak-diamonds", "ألماظ وأحجار معروضة للبيع (ج)", v.diamonds, "اختياري — بس المعروض للبيع") + zakatField("zak-cash-shop", "نقدية في المحل (ج)", v.cashShop) + zakatField("zak-cash-bank", "نقدية في البنك (ج)", v.cashBank) + zakatField("zak-receivables", "ديون مستحقة للمحل (ج)", v.receivables) + zakatField("zak-debts", "ديون على المحل (ج)", v.debts, "تُخصم من الوعاء الزكوي") + '</div>' +
'<h3 class="secttl">📅 السعر وتاريخ الحول</h3><div class="grid g3">' +
zakatField("zak-price24", "سعر جرام 24 الحالي (ج)", v.price24, "يُملأ تلقائياً من سعر السوق الحي — قابل للتعديل") +
'<div><label class="lbl" for="zak-hawl">تاريخ بداية الحول (اختياري — للعرض فقط)</label><input id="zak-hawl" class="inp" type="date" lang="en-GB" value="' + esc(v.hawlStart || "") + '" onchange="zakatOnInput()" /></div>' +
'<div><label class="lbl">النصاب</label><div class="inp" style="background:var(--accent-soft);font-weight:700">85 جم ذهب خالص = ' + money(r.nisabValue) + '</div></div></div>' +
'<div class="rowflex" style="margin-top:14px"><button type="button" class="btn" onclick="zakatCalc()">🧮 احسب الزكاة</button><button type="button" class="ghost" onclick="printZakat()">🖨️ طباعة نتيجة الزكاة</button><button type="button" class="ghost" onclick="zakatClear()">🗑️ مسح المدخلات</button></div>' +
'<div id="zakat-result" style="margin-top:12px">' + zakatResultHtml(r) + '</div>' +
'<p class="small mut" style="margin-top:12px">⚠️ الزكاة على عروض التجارة — مخزون المحل معروض للبيع فيزكّى بقيمته السوقية — واستشر عالماً أو مفتياً للتأكد من حالتك الخاصة.</p></div>';
return h;
}
function zakatCalc(){
var v = zakatReadInputs();
zakatSave(v);
var el = $("zakat-result"); if (el) el.innerHTML = zakatResultHtml(zakatCompute(v));
}
function zakatOnInput(){ zakatCalc(); }
function zakatClear(){ try { localStorage.removeItem(zakatKey()); } catch(e){} render(); setMsg(okMsg("🗑️ اتمسحت مدخلات الزكاة المحفوظة")); }
function printZakat(){
var pa = $("printarea"); if (!pa) return;
var v = zakatReadInputs(); var r = zakatCompute(v);
var rows = "";
r.goldRows.forEach(function(g){ if (g.weight > 0) rows += '<tr><td>ذهب عيار ' + g.karat + '</td><td>' + num(g.weight) + ' جم</td><td>' + num(g.pure) + ' جم خالص</td><td>' + money(g.value) + '</td></tr>'; });
if (r.s999 > 0) rows += '<tr><td>فضة 999</td><td>' + num(r.s999) + ' جم</td><td>—</td><td>' + money(r.s999 * r.priceSilver) + '</td></tr>';
if (r.s925 > 0) rows += '<tr><td>فضة 925</td><td>' + num(r.s925) + ' جم</td><td>—</td><td>' + money(r.s925 * r.priceSilver * 925 / 999) + '</td></tr>';
if (r.diamonds > 0) rows += '<tr><td>ألماظ وأحجار معروضة للبيع</td><td>—</td><td>—</td><td>' + money(r.diamonds) + '</td></tr>';
if (r.cashShop > 0) rows += '<tr><td>نقدية في المحل</td><td>—</td><td>—</td><td>' + money(r.cashShop) + '</td></tr>';
if (r.cashBank > 0) rows += '<tr><td>نقدية في البنك</td><td>—</td><td>—</td><td>' + money(r.cashBank) + '</td></tr>';
if (r.receivables > 0) rows += '<tr><td>ديون مستحقة للمحل</td><td>—</td><td>—</td><td>' + money(r.receivables) + '</td></tr>';
if (r.debts > 0) rows += '<tr><td>ديون على المحل (تُخصم)</td><td>—</td><td>—</td><td>− ' + money(r.debts) + '</td></tr>';
var h = '<div style="color:#000"><h2 style="margin:0">🕌 نتيجة حساب الزكاة — ' + esc(S.company.name) + '</h2><p style="color:#333">التاريخ: ' + esc(fmtD(Date.now())) + ' · سعر جرام 24: ' + money(r.price24) + (v.hawlStart ? ' · بداية الحول: ' + esc(v.hawlStart) + '' : '') + '</p>' +
'<table style="width:100%;border-collapse:collapse"><thead><tr><th style="border:1px solid #555;padding:6px;text-align:right">البند</th><th style="border:1px solid #555;padding:6px;text-align:right">الوزن / البيان</th><th style="border:1px solid #555;padding:6px;text-align:right">ذهب خالص</th><th style="border:1px solid #555;padding:6px;text-align:right">القيمة</th></tr></thead><tbody>' + (rows || '<tr><td colspan="4" style="border:1px solid #555;padding:6px">لا بنود مدخلة</td></tr>') + '</tbody></table>' +
'<p><b>الوعاء الزكوي:</b> ' + money(r.base) + ' · <b>قيمة النصاب (85 جم ذهب خالص):</b> ' + money(r.nisabValue) + ' · <b>إجمالي الذهب الخالص:</b> ' + num(r.pureGold) + ' جم</p>' +
(r.reached ? '<p style="font-size:19px"><b>الزكاة المستحقة: ' + money(r.zakat) + '</b> (2.5٪ من الوعاء الزكوي)</p>' : '<p style="font-size:17px"><b>لم يبلغ النصاب بعد — الفرق ' + money(r.shortfall) + ' جنيه حتى بلوغ النصاب.</b></p>') +
'<p style="color:#333">الزكاة على عروض التجارة — مخزون المحل معروض للبيع فيزكّى بقيمته السوقية — واستشر عالماً أو مفتياً للتأكد من حالتك الخاصة.</p></div>';
pa.innerHTML = h;
window.print();
}
function renderGoldlySuggest(){
var box = $("goldly-suggest"); if (!box) return;
if (!normSearch(goldlySearchQ)) { box.innerHTML = ""; return; }
box.innerHTML = itemSuggestListHtml(itemSuggestMatches(goldlySearchQ, "goldly-items"), "pickGoldlySuggest");
}
function pickGoldlySuggest(id){
var it = itemById(id); if (!it) return;
goldlySearchQ = it.name;
var inp = $("goldly-q"); if (inp) inp.value = goldlySearchQ;
var box = $("goldly-suggest"); if (box) box.innerHTML = "";
goldlyFilterTable(goldlySearchQ);
}
function goldInvoicePaperS(){
var r = goldReceipt, c = r.calc, M = hasPerm("viewMoney"), u = goldIsDiamond(r.material) ? "قيراط" : "جم";
var kv = [["الوزن القائم", num(c.gross) + " " + u], ["وزن الحجر", num(c.stone) + " جم"], ["الوزن الصافي", num(c.net) + " " + u, 1]], mv = M ? [["سعر الجرام", money(c.rate)], ["قيمة الذهب", money(c.goldValue)], ["المصنعية", money(c.making)], ["الدمغة", money(c.stamp)], ["الضريبة (" + num(c.vatRate) + "٪ على " + esc(goldTaxableBaseLabel(r.taxableBase)) + ")", money(c.vat)], ["الخصم" + (c.discount > 0 ? " (قلّل أساس الضريبة بنفس نسبته)" : ""), money(c.discount)], ["الإجمالي", money(c.total), 1]] : [];
var pv = [["طريقة الدفع", esc(noEmojiS(goldPayLabel(r.pay)))]].concat(r.cardFee > 0 && M ? [["رسوم الفيزا", money(r.cardFee)], ["الصافي المستلم", money(goldR2(c.total - r.cardFee))]] : [], collDocTextS(r.doc) ? [["حساب التحصيل", esc(collDocTextS(r.doc))]] : [], [["البائع", esc(r.doc.created_by || goldActorName())]]);
return paperS({ title: "فاتورة بيع", ref: "رقم<b>" + num(r.doc.number) + "</b>", sub: esc(fmtDT(r.doc.created_at)) + (r.partyName ? "، العميل: <b>" + esc(r.partyName) + "</b>" : ""), brandFoot: true, line: esc(r.item.name) + "، " + esc(r.material) + (r.karat ? " عيار " + num(Number(r.karat)) : ""), figs: [["الوزن الصافي", num(c.net) + " " + u]].concat(M ? [["سعر الجرام", money(c.rate)], ["المصنعية", money(c.making)], ["الإجمالي", money(c.total)]] : []),
body: "<h3>الوزن</h3>" + ppKvS(kv) + (mv.length ? "<h3>الحساب</h3>" + ppKvS(mv) : "") + "<h3>الدفع</h3>" + ppKvS(pv) + '<p class="pp-note">' + (r.rateDay && r.rateDay !== todayCairo() ? "السعر المستخدم بتاريخ " + esc(r.rateDay) + " (مش سعر النهاردة)" : "الأسعار سارية يوم " + esc(r.rateDay || todayCairo())) + "</p>", signs: ["البائع", "العميل"] });
}
function thanksSettingCardHtmlS(){
ensureThanksSettingS();
var canEdit = canEditSettingsS();
var v = "";
try { v = String(settingS("thanksMessage") || ""); } catch(e){}
return '<div class="card"><h3 style="margin-top:0">💌 رسالة شكر للعميل</h3>' +
'<p class="small mut">' + (langIsEn() ? "The message sent with the paper invoice photo to the customer's WhatsApp from the sale receipt. Write {shop name} and it will be replaced with the shop name automatically — or leave it empty for the default: «" : "الرسالة اللي بتتبعت مع صورة الفاتورة الورقية على واتساب العميل من إيصال البيع. اكتب {اسم المحل} وهيتبدل باسم المحل تلقائيًا — وسيبها فاضية عشان الافتراضية تشتغل: «") + esc(invThanksDefaultS()) + '»</p>' +
'<label class="lbl" for="gold-thanks-msg">رسالة شكر للعميل</label>' +
'<textarea id="gold-thanks-msg" class="inp" rows="2" maxlength="300" ' + (canEdit ? "" : "disabled") +
' placeholder="' + esc(invThanksDefaultS()) + '" aria-label="رسالة شكر للعميل">' + esc(v) + '</textarea>' +
(canEdit ? '<div class="rowflex" style="margin-top:8px"><button type="button" class="btn gold-touch" onclick="saveThanksMsgS()">💾 حفظ الرسالة</button></div>'
: '<p class="small mut">دورك بيتابع بس — التعديل للمدير.</p>') + '</div>';
}
function goldDataGateHtml(title){
goldEnsureData();
if (goldLoaded) return "";
return '<div class="card"><h2 style="margin-top:0">' + esc(title) + '</h2>' +
(goldLoadErr ? '<p class="err">' + esc(goldLoadErr) + '</p><div class="rowflex"><button type="button" class="btn" onclick="loadGoldShopData(true)">🔄 إعادة المحاولة</button><button type="button" class="ghost" onclick="goldGo(\'hub\')">→ رجوع لقسم الحسابات</button></div>'
: '<p class="mut">⏳ جارٍ تحميل بيانات قسم الحسابات…</p>') + '</div>';
}
function goldHubHtml(){
goldEnsureData();
var st = goldCurrentSettings();
var cards = GOLD_SCREENS.filter(function(s){ return goldCan(s.id); }).map(function(s){
var lockedFeature = GOLD_VIEW_FEATURE_S[s.id];
var isLocked = lockedFeature && !featureOpenS(lockedFeature);
return '<button type="button" class="card gold-hub-card" onclick="goldGo(\'' + s.id + '\')">' +
'<span class="gold-hub-icon" aria-hidden="true">' + s.icon + '</span><b>' + esc(s.label) + (isLocked ? ' 🔒' : '') + '</b>' +
'<span class="small mut">' + esc(s.desc) + (isLocked ? ' — مقفولة في باقتك، دوس لعرض فايدتها وطريقة الترقية' : '') + '</span></button>';
}).join("");
var h = '<div class="card"><div class="rowflex"><div style="flex:1;min-width:170px"><h2 style="margin:0">💎 قسم الحسابات</h2>' +
'<p class="small mut" style="margin:4px 0 0">بيع وشراء وأسعار ودفتر جرامات ووردية وتقارير محل الدهب — كله من مكان واحد.</p></div>' +
themeBtnHtml("gold-touch") + '</div>' +
'<div class="rowflex" style="margin-top:10px"><span class="chip' + (goldRateInfo(st).stale && st.price24 > 0 ? ' warn' : '') + '">' + esc(goldRateInfo(st).label) + (goldRateInfo(st).stale && st.price24 > 0 ? ' — مش سعر النهاردة ⚠️' : '') + '</span>' +
(st.price24 > 0 ? (hasPerm("viewMoney") ? '<span class="chip">جرام ٢٤: ' + money(st.price24) + '</span><span class="chip">جرام ٢١ بيع: ' + money(goldSellRate("ذهب", "21", st)) + '</span>' : '<span class="chip">سعر اليوم محفوظ — المبالغ مخفية عن دورك</span>') : '<span class="chip warn">لسه مفيش سعر يوم محفوظ — افتح أسعار العيارات</span>') +
'</div>' + (goldLoadErr ? '<p class="err" style="margin-top:10px">' + esc(goldLoadErr) + '</p>' : "") + '</div>';
h += cards ? '<div class="gold-hub-grid">' + cards + '</div>'
: '<div class="card"><p class="mut">دورك الحالي مالوش صلاحية لأي شاشة في قسم الحسابات. اطلب من صاحب المحل يراجع صلاحيات دورك.</p></div>';
 
h += featureOpenS("collections") ? collAccountsHtmlS() : featureLockHtmlS("collections");
h += featureOpenS("integrations") ? integrationHtmlS() : featureLockHtmlS("integrations");
h += thanksSettingCardHtmlS();
h += featureOpenS("branding") ? invBrandCardHtmlS() : featureLockHtmlS("branding");
return h;
}
function goldModuleInnerHtml(){
if (!goldAccountsOn()) return '<div class="card"><h2 style="margin-top:0">💎 قسم الحسابات</h2><p class="mut">القسم ده مقفول للشركة دي أو مش متاح لنشاطها.</p></div>';
if (goldView === "hub") return goldHubHtml();
if (!goldCan(goldView)) return goldHubHtml();
 
var goldFeature = GOLD_VIEW_FEATURE_S[goldView];
if (goldFeature && !featureOpenS(goldFeature)) {
var gfd = planFeatureDefS(goldFeature);
return goldHeadHtml((gfd ? gfd.icon + " " + gfd.label : goldView), "من مزايا الباقات الأعلى") + featureLockHtmlS(goldFeature);
}
if (goldView === "goldpos") return goldPosHtml();
if (goldView === "goldbuy") return goldBuyHtml();
if (goldView === "goldrates") return goldRatesHtml();
if (goldView === "goldportal") return goldPortalHtml();
if (goldView === "goldtag") return goldTagHtml();
if (goldView === "goldledger") return goldLedgerHtml();
if (goldView === "goldclose") return goldCloseHtml();
if (goldView === "goldanalytics") return goldAnalyticsHtml();
if (goldView === "goldstock") return goldStockHtml();
if (goldView === "goldprofit") return goldProfitHtml();
if (goldView === "goldsave") return goldSaveHtml();
if (goldView === "goldfin") return goldHeadHtml("📑 القوائم المالية", "قوائم تقديرية مبنية على بيانات التطبيق — مش بديل عن المحاسب") + finHtmlS();
if (goldView === "goldadvice") return goldHeadHtml("💡 توصيات صاحب المحل", "من أرقام المحل نفسه في الفترة المختارة") + adviceHtmlS();
return goldHubHtml();
}
function goldModuleHtml(){
return '<div class="gold2-scope">' + gold2TopHtml() + goldModuleInnerHtml() + '</div>';
}
function goldPartyOptions(kind, selected){
return '<option value="0">— من غير طرف —</option>' + shopPartiesS.filter(function(p){ return p.kind === kind; }).map(function(p){
return '<option value="' + p.id + '"' + (Number(selected) === Number(p.id) ? " selected" : "") + '>' + esc(p.name) + (p.phone ? ' · ' + esc(p.phone) : '') + '</option>';
}).join("");
}
function goldKaratChipsHtml(material, selected, handler){
var karats = goldKaratOptions(material);
if (!karats.length) return "";
return '<div class="gold-chiprow" role="group" aria-label="العيار">' + karats.map(function(k){
return '<button type="button" class="gold-karat-chip' + (String(selected) === k ? " on" : "") + '" onclick="' + handler + '(\'' + k + '\')" aria-pressed="' + (String(selected) === k ? "true" : "false") + '">' + num(Number(k)) + '</button>';
}).join("") + '</div>';
}
function goldRatesHtml(){
var gate = goldDataGateHtml("💰 أسعار العيارات");
if (gate) return goldHeadHtml("💰 أسعار العيارات", "") + gate;
var d = goldRatesInitDraft();
function field(id, label, value, attrs){
return '<div><label class="lbl" for="' + id + '">' + label + '</label><input id="' + id + '" class="inp gold-touch" type="number" min="0" step="any" value="' + (value == null || value === "" ? "" : esc(value)) + '" ' + (attrs || "") + ' oninput="goldRatesLive()" /></div>';
}
var history = goldRates.slice(0, 14).map(function(r){
var st = goldSettingsFromRow(r, r.day);
return '<tr><td>' + esc(r.day) + '</td><td>' + money(r.price24) + '</td><td>' + money(goldSellRate("ذهب", "21", st)) + '</td><td>' + money(r.price_silver999) + '</td><td>' + num(r.buy_discount_pct) + '٪</td><td>' + esc(r.created_by || "—") + '</td></tr>';
}).join("");
return goldHeadHtml("💰 أسعار العيارات", "سعر واحد في اليوم، وباقي العيارات بتتحسب بمعامل النقاء.") +
'<div class="card"><div class="gold-form-grid">' +
'<div><label class="lbl" for="gr-day">تاريخ السعر</label><input id="gr-day" class="inp gold-touch" type="date" value="' + esc(goldRateDay) + '" onchange="goldRatesDayChange()" /></div>' +
field("gr-price24", "سعر جرام ٢٤ اليوم (ج)", d.price24 || "") +
field("gr-silver", "سعر جرام الفضة ٩٩٩ اليوم (ج)", d.priceSilver999 || "") +
'</div><div class="rowflex" style="margin-top:10px"><button type="button" class="ghost gold-touch" onclick="goldRatesSuggest()">💡 اقترح من السوق</button>' +
'<span class="small mut">الاقتراح من الصاغة أو السعر العالمي لو متاح، والحفظ اليدوي شغّال دايمًا.</span></div>' +
'<div class="tblwrap" style="margin-top:12px"><table><thead><tr><th>العيار</th><th>المعامل</th><th>سعر البيع</th><th>سعر الشراء</th><th>تعديل يدوي</th></tr></thead><tbody>' + goldRatesRowsHtml(d) + '</tbody></table></div>' +
'<p class="small mut">سعر الفضة ٩٩٩ هو سعر الجرام نفسه، وسعر ٩٢٥ و٨٠٠ بيتحسب منه بنسبة النقاء. أي تعديل يدوي بيتلغي بزر «رجّع المحسوب».</p></div>' +
'<div class="card"><h3 style="margin-top:0">⚙️ إعدادات البيع</h3><div class="gold-form-grid">' +
field("gr-premium", "نسبة الزيادة على السعر ٪", d.sellPremium) +
field("gr-buydiscount", "نسبة خصم الشراء ٪", d.buyDiscount) +
field("gr-vat", "ضريبة القيمة المضافة ٪", d.vatRate) +
'<div><label class="lbl" for="gr-taxbase">أساس الضريبة</label><select id="gr-taxbase" class="inp gold-touch" onchange="goldRatesLive()">' +
'<option value="making"' + (d.taxableBase === "making" ? " selected" : "") + '>المصنعية بس</option>' +
'<option value="making_stamp"' + (d.taxableBase === "making_stamp" ? " selected" : "") + '>المصنعية + الدمغة</option>' +
'<option value="full"' + (d.taxableBase === "full" ? " selected" : "") + '>قيمة الذهب + المصنعية + الدمغة</option></select></div>' +
field("gr-stamp", "الدمغة للجرام (ج)", d.stampPerG) +
'<div><label class="lbl" for="gr-makingmode">المصنعية الافتراضية</label><select id="gr-makingmode" class="inp gold-touch" onchange="goldRatesLive()">' +
'<option value="per_g"' + (d.makingMode === "per_g" ? " selected" : "") + '>بالجرام</option>' +
'<option value="pct"' + (d.makingMode === "pct" ? " selected" : "") + '>نسبة من قيمة الذهب ٪</option>' +
'<option value="fixed"' + (d.makingMode === "fixed" ? " selected" : "") + '>مبلغ ثابت</option></select></div>' +
field("gr-makingvalue", "قيمة المصنعية الافتراضية", d.makingValue) +
'</div><div class="rowflex" style="margin-top:12px"><button type="button" class="btn gold-touch" onclick="goldRatesSave()">💾 حفظ أسعار اليوم</button></div></div>' +
'<div class="card"><h3 style="margin-top:0">🗓️ آخر ١٤ يوم</h3>' +
(history ? '<div class="tblwrap"><table><thead><tr><th>اليوم</th><th>سعر جرام ٢٤</th><th>سعر بيع ٢١ المحسوب</th><th>فضة ٩٩٩</th><th>خصم الشراء</th><th>حفظه</th></tr></thead><tbody>' + history + '</tbody></table></div>' : '<p class="mut">لسه مفيش أسعار محفوظة.</p>') + '</div>';
}
function parseGoldPriceText(raw){
var digits = "٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹";
var t = String(raw || "").replace(/[٠-٩۰-۹]/g, function(d){ return String(digits.indexOf(d) % 10); });
t = t.replace(/(\d)[,٬](\d)/g, "$1$2").replace(/٫/g, ".");
var sell = {}, buy = {};
var segments = t.split(/[\n•|]+/);
segments.forEach(function(seg){
var km = seg.match(/(?:^|[^\d])(24|21|18)(?:[^\d]|$)/);
if (!km) return;
var karat = km[1];
var labels = [];
var labelRe = /(بيع|للبيع|sell|شراء|نشتري|نشترى|buy)/gi, lm;
while ((lm = labelRe.exec(seg)) !== null){
var w = lm[1].toLowerCase();
labels.push({ pos: lm.index, kind: (w === "بيع" || w === "للبيع" || w === "sell") ? "sell" : "buy" });
}
var nums = [];
var numRe = /\d{3,6}(?:\.\d{1,2})?/g, nm;
while ((nm = numRe.exec(seg)) !== null){
var v = Number(nm[0]);
if (String(Math.trunc(v)) === karat) continue;
if (v >= 100 && v <= 999999) nums.push({ pos: nm.index, val: v });
}
nums.forEach(function(n){
var kind = "", best = -1, i;
for (i = 0; i < labels.length; i++) if (labels[i].pos < n.pos && labels[i].pos > best){ best = labels[i].pos; kind = labels[i].kind; }
if (!kind) for (i = 0; i < labels.length; i++) if (labels[i].pos > n.pos){ kind = labels[i].kind; break; }
if (!kind && nums.length === 1 && labels.length === 0 && /[:=]/.test(seg)) kind = "sell";
if (kind === "sell" && sell[karat] == null) sell[karat] = n.val;
if (kind === "buy" && buy[karat] == null) buy[karat] = n.val;
});
});
if (!Object.keys(sell).length) return null;
return { sell: sell, buy: buy };
}
function goldPortalGateHtml(){
goldPortalLoad(false);
if (goldPortal.mig) return goldHeadHtml("🌐 بوابة العملاء", "") + '<div class="card"><h2 style="margin-top:0">🌐 بوابة العملاء</h2><p class="err">شاشة البوابة محتاجة ترحيل قاعدة البيانات: محتاج تفعيل من الدعم، وبعدين حدّث الصفحة. باقي قسم الحسابات شغّال زي ما هو.</p><div class="rowflex"><button type="button" class="btn gold-touch" onclick="goldPortal.loaded=false;goldPortalLoad(true)">🔄 إعادة المحاولة</button><button type="button" class="ghost gold-touch" onclick="download(\'supabase-migration-gold-portal.sql\', GOLD_PORTAL_MIGRATION_SQL, \'text/sql;charset=utf-8\')">⬇️ تنزيل ملف الترحيل</button></div></div>';
return goldHeadHtml("🌐 بوابة العملاء", "") + '<div class="card"><div class="skel" style="height:22px;width:45%"></div><div class="skel" style="height:44px;margin-top:14px"></div><div class="skel" style="height:44px;margin-top:10px"></div><div class="skel" style="height:44px;margin-top:10px"></div><p class="mut" style="margin-top:10px">⏳ جارٍ تحميل إعدادات البوابة…</p></div>';
}
function goldPortalHtml(){
 
if (!portalSettingsAllowedS()) return goldHeadHtml("🌐 بوابة العملاء", "") + portalHomeCardHtml() + '<p class="small mut" style="margin:8px 2px 0;line-height:1.8">إعدادات بوابة العملاء للمشرف بس — دوس الزر اللي فوق وهتفتح لك صفحة العملاء زي ما العميل شايفها بالظبط.</p>';
var gate = goldDataGateHtml("🌐 بوابة العملاء");
if (gate) return goldHeadHtml("🌐 بوابة العملاء", "") + gate;
if (!goldPortal.loaded || goldPortal.mig) return goldPortalGateHtml();
var d = goldPortal.settings || portalSettingsDefault();
var st = goldCurrentSettings();
var purl = portalUrlFor(S.company.code);
var mode = d.pricing_mode || "manual";
var pend = goldPortal.pending.filter(function(p){ return p.status === "pending"; });
var h = goldHeadHtml("🌐 بوابة العملاء", "العميل يمسح QR المحل فيشوف الأسعار الحية والكتالوج — من غير تسجيل دخول. الأسعار بتتحسب لحظيًا بنفس معادلة الفاتورة.") + portalHomeCardHtml();
 
if (pend.length){
h += '<div class="card" style="border-color:var(--warn)"><h3 style="margin-top:0">⏳ أسعار مستنية موافقتك (' + num(pend.length) + ')</h3>' +
pend.map(function(p){
return '<div class="rowflex" style="border-bottom:1px solid var(--border);padding:8px 0"><div style="flex:1;min-width:170px"><b>جرام ٢٤: ' + money(p.price24) + '</b> <span class="small mut">بدل ' + money(p.old_price24) + ' — تغيير ' + num(p.change_pct) + '٪ من ' + esc(p.source === "goldapi" ? "GoldAPI.dev" : p.source) + ' · ' + esc(fmtDT(p.created_at)) + '</span></div>' +
'<button type="button" class="btn gold-touch" onclick="goldPortalDecide(' + p.id + ',true)">✅ موافقة وتطبيق</button>' +
'<button type="button" class="ghost gold-touch" onclick="goldPortalDecide(' + p.id + ',false)">رفض</button></div>';
}).join("") + '</div>';
}
 
h += '<div class="card"><h3 style="margin-top:0">⚙️ إعدادات البوابة والتسعير</h3><div class="gold-form-grid">' +
'<div><label class="lbl" for="gp-mode">وضع التسعير</label><select id="gp-mode" class="inp gold-touch">' +
'<option value="manual"' + (mode === "manual" ? " selected" : "") + '>يدوي — من شاشة أسعار العيارات</option>' +
'<option value="auto_margin"' + (mode === "auto_margin" ? " selected" : "") + '>تلقائي من GoldAPI.dev + هامش</option>' +
'<option value="auto_threshold"' + (mode === "auto_threshold" ? " selected" : "") + '>تلقائي مع حد موافقة</option></select></div>' +
'<div><label class="lbl" for="gp-source">مصدر السعر التلقائي</label><select id="gp-source" class="inp gold-touch">' +
'<option value="goldapi"' + (d.price_source !== "telegram" ? " selected" : "") + '>GoldAPI.dev</option>' +
'<option value="telegram"' + (d.price_source === "telegram" ? " selected" : "") + '>تيليجرام — بوت جروب الأسعار</option></select></div>' +
'<div><label class="lbl" for="gp-tgchat">معرّف جروب/قناة تيليجرام (Chat ID — للأرقام زي -100…)</label><input id="gp-tgchat" class="inp" dir="ltr" value="' + esc(d.telegram_chat_id || "") + '" placeholder="-1001234567890" /></div>' +
'<div><label class="lbl" for="gp-margin">الهامش على سعر المصدر ٪ (نسبة الزيادة)</label><input id="gp-margin" class="inp gold-touch" type="number" min="0" max="100" step="any" value="' + esc(d.margin_pct) + '" /></div>' +
'<div><label class="lbl" for="gp-threshold">حد الموافقة ٪ (تغيير أكبر منه يستنى موافقتك)</label><input id="gp-threshold" class="inp gold-touch" type="number" min="0" max="100" step="any" value="' + esc(d.threshold_pct) + '" /></div>' +
'<div style="grid-column:1/-1"><p class="small mut" style="margin:0">سعر المصدر عالمي قبل علاوة الصاغة — الهامش الافتراضي ١٪ عشان يطابق سعر الرف، عدّله حسب محلك</p></div>' +
'<div><span class="lbl">خطة GoldAPI.dev</span><label class="small" style="display:flex;align-items:center;gap:6px"><input type="checkbox" id="gp-paid" onchange="goldPortalPaidToggle()" style="width:19px;height:19px"' + (Number(d.goldapi_paid) === 1 ? " checked" : "") + ' /> المحل مشترك في خطة مدفوعة</label></div>' +
'<div><span class="lbl">رابط مصدر الأسعار جنب أسعار البوابة</span><label class="small" style="display:flex;align-items:center;gap:6px"><input type="checkbox" id="gp-hideattr" style="width:19px;height:19px"' + (Number(d.goldapi_hide_attr) === 1 ? " checked" : "") + (Number(d.goldapi_paid) === 1 ? "" : " disabled") + ' /> إخفاء رابط «الأسعار من goldapi.dev»</label></div>' +
'<div style="grid-column:1/-1"><p class="small mut" style="margin:0">الخطة المجانية من GoldAPI.dev شرطها التجاري إن رابط المصدر يظهر جنب الأسعار في البوابة — الإخفاء بيفتح بس لو المحل أكّد إنه على خطة مدفوعة، والسيرفر بيطبّق ده في كل الأحوال. الجلب من المصدر بيتم من السيرفر مرة كل دقيقة بالكتير لكل محل، والعملاء بيقرأوا السعر المتخزن بس.</p></div>' +
'<div><label class="lbl" for="gp-stale">السعر يبقى «قديم» بعد (دقيقة)</label><input id="gp-stale" class="inp gold-touch" type="number" min="1" max="10080" step="1" value="' + esc(d.stale_minutes) + '" /></div>' +
'<div><label class="lbl" for="gp-stalebeh">لما السعر يقدم</label><select id="gp-stalebeh" class="inp gold-touch">' +
'<option value="mark"' + (d.stale_behavior !== "hide" ? " selected" : "") + '>يتعلّم «قديم» ويبان بتاريخه</option>' +
'<option value="hide"' + (d.stale_behavior === "hide" ? " selected" : "") + '>الأسعار تختفي لحد التحديث</option></select></div>' +
'<div><label class="lbl" for="gp-reserve">نسبة عربون الحجز ٪ (للمرحلة التالتة — بتتحفظ من دلوقتي)</label><input id="gp-reserve" class="inp gold-touch" type="number" min="0" max="100" step="any" value="' + esc(d.reservation_pct) + '" /></div>' +
'<div><label class="lbl" for="gp-enabled">حالة البوابة</label><select id="gp-enabled" class="inp gold-touch">' +
'<option value="1"' + (Number(d.portal_enabled) !== 0 ? " selected" : "") + '>مفتوحة للعملاء</option>' +
'<option value="0"' + (Number(d.portal_enabled) === 0 ? " selected" : "") + '>مقفولة مؤقتًا</option></select></div>' +
'<div><label class="lbl" for="gp-whatsapp">رقم واتساب البوابة (لزرار «اسأل عن القطعة» — فاضي = رقم تواصل الشركة)</label><input id="gp-whatsapp" class="inp gold-touch" type="tel" dir="ltr" value="' + esc(d.whatsapp || "") + '" placeholder="01xxxxxxxxx" /></div>' +
'<div><label class="lbl" for="gp-welcome">رسالة ترحيب تظهر في أول البوابة</label><input id="gp-welcome" class="inp gold-touch" value="' + esc(d.welcome_msg || "") + '" placeholder="أهلًا بيك في محلنا…" /></div>' +
'<div><label class="lbl" for="gp-slogan">سلوجان المحل (سطر أنيق تحت الاسم — زي Since 1999)</label><input id="gp-slogan" class="inp gold-touch" value="' + esc(d.slogan || "") + '" placeholder="Since 1999 · منذ ١٩٩٩" /></div>' +
'<div><label class="lbl" for="gp-fb">رابط فيسبوك المحل (فاضي = مش هيظهر)</label><input id="gp-fb" class="inp" dir="ltr" value="' + esc(d.social_facebook || "") + '" placeholder="https://facebook.com/…" /></div>' +
'<div><label class="lbl" for="gp-ig">رابط إنستجرام المحل</label><input id="gp-ig" class="inp" dir="ltr" value="' + esc(d.social_instagram || "") + '" placeholder="https://instagram.com/…" /></div>' +
'<div><label class="lbl" for="gp-tt">رابط تيك توك المحل</label><input id="gp-tt" class="inp" dir="ltr" value="' + esc(d.social_tiktok || "") + '" placeholder="https://tiktok.com/@…" /></div>' +
'<div><label class="lbl" for="gp-web">رابط موقع المحل</label><input id="gp-web" class="inp" dir="ltr" value="' + esc(d.social_website || "") + '" placeholder="https://…" /></div>' +
'<div><label class="lbl" for="gp-loc">رابط عنوان/خريطة المحل</label><input id="gp-loc" class="inp" dir="ltr" value="' + esc(d.social_location || "") + '" placeholder="https://maps.google.com/…" /></div>' +
'</div>' +
'<div style="margin-top:10px"><span class="lbl">الأقسام اللي محتاجة تسجيل عميل (الأسعار والكتالوج والصور مفتوحة دايمًا)</span><div class="gold-chiprow">' +
PORTAL_LOCKED_SECTIONS.map(function(s){
var gated = portalGatedList(d).indexOf(s.id) >= 0;
return '<label class="small" style="display:flex;align-items:center;gap:6px;border:1px solid var(--border);border-radius:999px;padding:6px 12px"><input type="checkbox" id="gp-gate-' + s.id + '" ' + (gated ? "checked" : "") + ' style="width:19px;height:19px" /> ' + s.icon + ' ' + esc(s.label) + '</label>';
}).join("") + '</div></div>' +
'<div class="rowflex" style="margin-top:10px"><span class="chip">سعر الرف — جرام ٢٤ بيع: <b>' + money(goldSellRate("ذهب", "24", st)) + '</b></span>' +
(st.source === "goldapi" ? '<span class="chip">آخر سعر مصدر GoldAPI.dev — جرام ٢٤ قبل الهامش: <b>' + money(st.price24) + '</b></span>' : '<span class="chip">سعر الجرام الأساسي الحالي: <b>' + money(st.price24) + '</b> (' + esc(goldRateInfo(st).label) + ')</span>') +
'<span class="chip">الجنيه الدهب (٨جم × ٢١): بيع <b>' + money(goldR2(goldSellRate("ذهب", "21", st) * 8)) + '</b></span></div>' +
'<div class="rowflex" style="margin-top:12px"><button type="button" class="btn gold-touch" onclick="goldPortalSaveSettings()">💾 حفظ الإعدادات</button>' +
(mode !== "manual" ? '<button type="button" class="ghost gold-touch" onclick="goldPortalRefresh()">🔄 ' + (d.price_source === "telegram" ? "هات آخر أسعار تيليجرام دلوقتي" : "هات السعر من GoldAPI.dev دلوقتي") + '</button>' : "") +
'</div></div>';
 
h += '<div class="card"><h3 style="margin-top:0">🔑 مصدر السعر — GoldAPI.dev</h3>' +
(LOCAL_DEMO ? '<p class="small mut">في الوضع التجريبي مفيش جلب حقيقي — جرّب الأوضاع والإعدادات، والجلب الفعلي بيشتغل على النسخة الحية بعد حفظ المفتاح.</p>'
: '<p class="small mut">المفتاح بيتحفظ على السيرفر بس (جدول مقفول بتدخله دالة البوابة بمفتاح الخدمة) — عمره ما بيظهر في التطبيق ولا يوصل لمتصفح العميل. حالته دلوقتي: <b>' + (goldPortal.keyHas ? "✅ محفوظ" : "لسه ماحفظتش مفتاح") + '</b></p>' +
'<div class="rowflex"><input id="gp-apikey" class="inp gold-touch" type="password" dir="ltr" style="flex:1;min-width:200px" placeholder="X-API-Key من goldapi.dev" autocomplete="off" aria-label="مفتاح GoldAPI.dev" /><button type="button" class="btn gold-touch" onclick="goldPortalSaveKey()">حفظ المفتاح على السيرفر</button></div>') +
'</div>';
 
var visItems = scopedItems().filter(function(i){ return goldNormMaterial(i.metal_type || "ذهب") === "ذهب" || goldNormMaterial(i.metal_type || "ذهب") === "فضة"; });
var q = normSearch(goldPortal.visQ || "");
var visShown = visItems.filter(function(i){ if (!q) return true; return normSearch([i.name, i.sku, i.karat, i.item_kind || ""].join(" ")).indexOf(q) >= 0; }).slice(0, 80);
 
h += '<div class="card"><h3 style="margin-top:0">📨 مصدر تيليجرام (بوت جروب الأسعار)</h3>' +
'<p class="small mut">اعمل بوت من BotFather وضيفه أدمن في جروب/قناة الأسعار، وحط معرّف الجروب (Chat ID) في الإعدادات فوق واختار مصدر السعر «تيليجرام». أي رسالة أسعار جديدة بتتحلّل وبتتطبق بنفس قواعد الهامش وحد الموافقة، وبتتسجل بمصدر telegram ومرجع الرسالة. التوكن بيتحفظ على السيرفر بس زي مفتاح GoldAPI.dev. حالته: <b>' + (goldPortal.tgHas ? "✅ محفوظ" : "لسه ماحفظتش توكن") + '</b></p>' +
(LOCAL_DEMO ? '<p class="small mut">الوضع التجريبي محلي — حفظ التوكن والربط بيشتغلوا على النسخة الحية بعد نشر الدالة.</p>' :
'<div class="gold-form-grid"><div><label class="lbl" for="gp-tgtoken">توكن البوت (من BotFather)</label><input id="gp-tgtoken" class="inp" type="password" dir="ltr" autocomplete="off" placeholder="123456:ABC…" /></div></div>' +
'<div class="rowflex" style="margin-top:10px"><button type="button" class="btn gold-touch" onclick="goldPortalSaveTelegram()">💾 حفظ التوكن</button>' +
'<button type="button" class="ghost gold-touch" onclick="goldPortalConnectTelegram()">🔗 ربط الويب هوك</button>' +
'<button type="button" class="ghost gold-touch" onclick="goldPortalRefresh()">📥 جلب آخر الرسائل</button></div>' +
'<p class="small mut">«ربط الويب هوك» بيتعمل مرة واحدة بعد حفظ التوكن ومعرّف الجروب — بعدها الرسائل الجديدة بتوصل لوحدها. و«جلب آخر الرسائل» بديل يدوي في أي وقت.</p>') + '</div>';
var pp = goldPortal.pasteParsed;
h += '<div class="card"><h3 style="margin-top:0">📋 لصق رسالة أسعار (واتساب)</h3>' +
'<p class="small mut">الصق رسالة الأسعار زي ما وصلتك — التطبيق هيستخرج العيارات وأسعار البيع والشراء، وبيعرض المعاينة قبل أي تطبيق. رقم من غير كلمة بيع/شراء جنبه مبيتخمّنش.</p>' +
'<div><label class="lbl" for="gp-paste">نص الرسالة</label><textarea id="gp-paste" class="inp gold-touch" rows="4" placeholder="أسعار الذهب اليوم&#10;عيار 24 بيع 4150 شراء 4050&#10;عيار 21 بيع 3631 شراء 3540&#10;عيار 18 بيع 3112 شراء 3034"></textarea></div>' +
'<div class="rowflex" style="margin-top:10px"><button type="button" class="btn gold-touch" onclick="goldPortalPasteParse()">🔍 حلّل الرسالة</button>' +
(pp ? '<button type="button" class="btn gold-touch" onclick="goldPortalPasteApply()">✅ تأكيد وتطبيق الأسعار المستخرجة</button>' : "") + '</div>' +
(pp ? '<div class="tblwrap" style="margin-top:10px"><table><thead><tr><th>العيار</th><th>بيع (من الرسالة)</th><th>شراء (من الرسالة)</th><th>بيع الرف بعد الهامش</th></tr></thead><tbody>' +
["24", "21", "18"].map(function(k){
var s = pp.sell[k], b = pp.buy[k];
if (s == null && b == null) return '<tr><td><b>عيار ' + k + '</b></td><td colspan="3" class="mut">مش موجود في الرسالة</td></tr>';
var shelf = s != null ? goldR2(s * (1 + (Number(d.margin_pct) || 0) / 100)) : null;
return '<tr><td><b>عيار ' + k + '</b></td><td>' + (s != null ? money(s) : "—") + '</td><td>' + (b != null ? money(b) : "—") + '</td><td>' + (shelf != null ? money(shelf) : "—") + '</td></tr>';
}).join("") + '</tbody></table></div><p class="small mut">التطبيق بيحط سعر بيع ٢٤ أساسًا (أو بيشتقه من ٢١/١٨ بمعادلة النقاء لو ٢٤ مش موجود)، والعيارات المختلفة عن اشتقاق النقاء بتتحفظ كتجاوزات، وسعر الشراء بيتحول لخصم شراء ٪ من نفس العيار — بنفس طريقة المحرك الحالية عشان سعر البوابة يفضل مطابق للفاتورة.</p>' : "") +
'</div>';
h += '<div class="card"><h3 style="margin-top:0">🖼️ القطع اللي تظهر في البوابة</h3>' +
'<p class="small mut">القطعة المباعة بتختفي من البوابة لوحدها فورًا. سعر كل قطعة بيتحسب لحظيًا من وزنها وعيارها — المصنعية الخاصة هنا اختيارية، ولو فاضية بتتاخد افتراضية أسعار العيارات.</p>' +
'<input class="inp gold-touch" type="search" placeholder="دوّر بالاسم أو الكود أو العيار…" value="' + esc(goldPortal.visQ || "") + '" oninput="goldPortal.visQ=this.value;render()" aria-label="بحث في قطع البوابة" />' +
'<div style="margin-top:10px">' + (visShown.length ? visShown.map(function(i){
var avail = goldItemAvailable(i);
var on = Number(i.portal_visible || 0) === 1;
return '<div class="rowflex" style="border-bottom:1px solid var(--border);padding:8px 0">' +
(i.photo_blob_key ? '<img src="' + esc(photoUrl(i.photo_blob_key)) + '" alt="" style="width:44px;height:44px;border-radius:9px;object-fit:cover" />' : '<span style="font-size:24px">💍</span>') +
'<div style="flex:1;min-width:150px"><b>' + esc(i.name) + '</b> <span class="small mut">' + esc(goldNormMaterial(i.metal_type || "ذهب")) + (i.karat ? ' عيار ' + esc(i.karat) : '') + ' · ' + num(goldNet(i, false) || 0) + ' جم' + (avail ? '' : ' · <b style="color:var(--danger)">مباعة/خلصت — مش هتظهر</b>') + '</span></div>' +
'<label class="small" style="display:flex;align-items:center;gap:6px"><input type="checkbox" style="width:22px;height:22px" ' + (on ? "checked" : "") + ' onchange="goldPortalToggleVis(' + i.id + ',this.checked)" aria-label="إظهار ' + esc(i.name) + ' في البوابة" /> تظهر</label>' +
'<select class="inp" style="max-width:120px" onchange="goldPortalMakingMode(' + i.id + ',this.value)" aria-label="طريقة مصنعية ' + esc(i.name) + ' في البوابة">' +
'<option value=""' + (!i.portal_making_mode ? " selected" : "") + '>مصنعية افتراضية</option>' +
'<option value="per_g"' + (i.portal_making_mode === "per_g" ? " selected" : "") + '>بالجرام</option>' +
'<option value="pct"' + (i.portal_making_mode === "pct" ? " selected" : "") + '>٪ من الذهب</option>' +
'<option value="fixed"' + (i.portal_making_mode === "fixed" ? " selected" : "") + '>مبلغ ثابت</option></select>' +
'<input class="inp" type="number" min="0" step="any" style="max-width:100px" value="' + (Number(i.portal_making_value || 0) > 0 ? esc(i.portal_making_value) : "") + '" placeholder="القيمة" onchange="goldPortalMakingValue(' + i.id + ',this.value)" aria-label="قيمة مصنعية ' + esc(i.name) + ' في البوابة" />' +
'</div>';
}).join("") : '<p class="mut">مفيش قطع مطابقة.</p>') + '</div></div>';
 
h += '<div class="card"><h3 style="margin-top:0">📱 QR بوابة العملاء</h3>' +
'<div class="rowflex" style="align-items:flex-start"><div id="gp-qr" style="background:#fff;padding:10px;border-radius:14px;border:1px solid var(--border)"></div>' +
'<div style="flex:1;min-width:200px"><p class="small mut" style="margin-top:0">الرابط ده خاص بمحلك بس — العميل يمسحه فيفتح بوابة محلك على طول:</p>' +
'<p dir="ltr" style="word-break:break-all" class="small"><b>' + esc(purl) + '</b></p>' +
'<div class="rowflex"><button type="button" class="ghost gold-touch" onclick="goldPortalCopyLink()">🔗 نسخ الرابط</button>' +
'<button type="button" class="ghost gold-touch" onclick="goldPortalDownloadQr()">⬇️ تنزيل صورة QR</button>' +
'<button type="button" class="btn gold-touch" onclick="goldPortalPrintPoster()">🖨️ طباعة ملصق الفاترينة</button>' +
'<button type="button" class="btn gold-touch" onclick="portalPreviewStart(\'' + jsq(S.company.code) + '\',\'shop\')">👁️ شوفها كعميل</button></div>' +
'<p class="small mut">«شوفها كعميل» بتفتح البوابة زي ما العميل شايفها بالظبط (زائر أو عميل مسجّل) — معاينة للعرض بس، مفيش أي بيانات بتتغير.</p>' +
'<p class="small mut">ملصق الفاترينة: اسم المحل وشعاره وQR كبير وتحته «امسح وشوف الأسعار والكتالوج».</p></div></div></div>';
 
var rd = goldPortal.recoDraft;
h += '<div class="card"><h3 style="margin-top:0">💡 توصيات جاهزة للعملاء (' + num(goldPortal.recos.length) + ')</h3>' +
'<p class="small mut">بطاقات بتنشرها للعملاء في البوابة: جمهور «الكل» بتظهر لأي زائر، و«المسجّلين» جوه قسم التوصيات بس. القوالب بتدوسها فتتملي البطاقة وبعدين تعدّلها براحتك.</p>' +
'<div class="rowflex"><span class="small mut">قوالب جاهزة:</span>' +
'<button type="button" class="ghost gold-touch" onclick="goldPortalRecoTemplate(\'featured\')">⭐ قطع مميزة</button>' +
'<button type="button" class="ghost gold-touch" onclick="goldPortalRecoTemplate(\'making\')">🎁 عرض المصنعية</button>' +
'<button type="button" class="ghost gold-touch" onclick="goldPortalRecoTemplate(\'advice\')">💡 نصيحة شراء</button>' +
'<button type="button" class="ghost gold-touch" onclick="goldPortalRecoTemplate(\'goldenfriday\')">✨ عرض تجريبي (مثال)</button>' +
'<button type="button" class="ghost gold-touch" onclick="goldPortalRecoTemplate(\'zeromaking\')">🎁 مصنعية صفر</button>' +
'<button type="button" class="ghost gold-touch" onclick="goldPortalRecoTemplate(\'swap\')">🔄 تبديل من غير خصم</button>' +
'<button type="button" class="ghost gold-touch" onclick="goldPortalRecoTemplate(\'pricedrop\')">🔔 تنبيه نزول السعر</button>' +
'<button type="button" class="ghost gold-touch" onclick="goldPortalRecoTemplate(\'weekpiece\')">⭐ قطعة الأسبوع</button>' +
'<button type="button" class="ghost gold-touch" onclick="goldPortalRecoTemplate(\'gift\')">🎀 هدية المناسبات</button>' +
'<button type="button" class="ghost gold-touch" onclick="goldPortalRecoTemplate(\'tryon\')">💍 شوفيها على إيدك</button>' +
'<button type="button" class="ghost gold-touch" onclick="goldPortalRecoTemplate(\'loyalty\')">🏅 نقاط ولاء بالجرام</button>' +
'<button type="button" class="ghost gold-touch" onclick="goldPortalRecoTemplate(\'nearest\')">📍 عرض الفرع الأقرب</button>' +
'<button type="button" class="btn gold-touch" onclick="goldPortalRecoTemplate(\'\')">➕ بطاقة فاضية</button></div>' +
(rd ? '<div style="border:1px solid var(--accent);border-radius:14px;padding:12px;margin-top:12px"><b>' + (rd.id ? "✏️ تعديل البطاقة" : "➕ بطاقة جديدة") + '</b><div class="gold-form-grid" style="margin-top:8px">' +
'<div><label class="lbl" for="grc-title">العنوان</label><input id="grc-title" class="inp gold-touch" value="' + esc(rd.title || "") + '" /></div>' +
'<div><label class="lbl" for="grc-audience">الجمهور</label><select id="grc-audience" class="inp gold-touch"><option value="all"' + (rd.audience !== "registered" ? " selected" : "") + '>الكل — أي زائر</option><option value="registered"' + (rd.audience === "registered" ? " selected" : "") + '>المسجّلين بس</option></select></div>' +
'<div style="grid-column:1/-1"><label class="lbl" for="grc-body">النص</label><textarea id="grc-body" class="inp gold-touch" rows="3">' + esc(rd.body || "") + '</textarea></div>' +
'<div><label class="lbl" for="grc-imageurl">رابط صورة (اختياري)</label><input id="grc-imageurl" class="inp" dir="ltr" value="' + esc(rd.image_url || "") + '" placeholder="https://…" /></div>' +
'<div><label class="lbl" for="grc-imagefile">أو ارفع صورة</label><input id="grc-imagefile" class="inp" type="file" accept="image/*" /></div>' +
'<div><label class="lbl" for="grc-category">تصنيف مرتبط (اختياري — بيودي العميل لقطع التصنيف)</label><input id="grc-category" class="inp gold-touch" value="' + esc(rd.category || "") + '" placeholder="خاتم، سلسلة…" /></div>' +
'<div><label class="lbl" for="grc-order">الترتيب</label><input id="grc-order" class="inp gold-touch" type="number" step="1" value="' + esc(rd.sort_order || 0) + '" /></div>' +
'<div><label class="lbl" for="grc-expiry">تنتهي في (اختياري)</label><input id="grc-expiry" class="inp gold-touch" type="date" value="' + esc(rd.expiryDate || "") + '" /></div>' +
'<div><label class="lbl" for="grc-active">الحالة</label><select id="grc-active" class="inp gold-touch"><option value="1"' + (Number(rd.active) !== 0 ? " selected" : "") + '>منشورة</option><option value="0"' + (Number(rd.active) === 0 ? " selected" : "") + '>موقوفة</option></select></div>' +
'</div><div style="margin-top:8px"><span class="lbl">قطع مرتبطة (اختياري — بتظهر تحت البطاقة بأسعارها الحية)</span><div class="gold-chiprow">' +
visItems.filter(function(i){ return Number(i.portal_visible || 0) === 1; }).slice(0, 40).map(function(i){
var on = (rd.itemIds || []).indexOf(Number(i.id)) >= 0;
return '<label class="small" style="display:flex;align-items:center;gap:6px;border:1px solid var(--border);border-radius:999px;padding:6px 12px"><input type="checkbox" data-reco-item="' + i.id + '" ' + (on ? "checked" : "") + ' style="width:19px;height:19px" /> ' + esc(i.name) + '</label>';
}).join("") + '</div></div>' +
'<div class="rowflex" style="margin-top:10px"><button type="button" class="btn gold-touch" onclick="goldPortalRecoSave()">💾 حفظ البطاقة</button>' +
'<button type="button" class="ghost gold-touch" onclick="goldPortal.recoDraft=null;render()">إلغاء</button></div></div>' : "") +
(goldPortal.recos.length ? '<div style="margin-top:10px">' + goldPortal.recos.map(function(r){
return '<div class="rowflex" style="border-bottom:1px solid var(--border);padding:8px 0">' +
(r.image_key ? '<img src="' + esc(photoUrl(r.image_key)) + '" alt="" style="width:44px;height:44px;border-radius:9px;object-fit:cover" />' : (r.image_url ? '<img src="' + esc(r.image_url) + '" alt="" style="width:44px;height:44px;border-radius:9px;object-fit:cover" />' : '<span style="font-size:24px">💡</span>')) +
'<div style="flex:1;min-width:150px"><b>' + esc(r.title) + '</b> <span class="small mut">' + esc(r.audience === "registered" ? "للمسجّلين" : "للكل") + ' · ترتيب ' + num(r.sort_order || 0) + (Number(r.expires_at) > 0 ? ' · تنتهي ' + esc(fmtDT(r.expires_at)) : '') + (Number(r.active) === 0 ? ' · <b style="color:var(--danger)">موقوفة</b>' : '') + '</span><div class="small mut">' + esc(String(r.body || "").slice(0, 90)) + '</div></div>' +
'<label class="small" style="display:flex;align-items:center;gap:6px"><input type="checkbox" style="width:22px;height:22px" ' + (Number(r.active) !== 0 ? "checked" : "") + ' onchange="goldPortalRecoToggle(' + r.id + ',this.checked)" aria-label="نشر ' + esc(r.title) + '" /> منشورة</label>' +
'<button type="button" class="ghost gold-touch" onclick="goldPortalRecoEdit(' + r.id + ')">✏️ تعديل</button>' +
'<button type="button" class="ghost gold-touch" onclick="goldPortalRecoDelete(' + r.id + ')">🗑️ حذف</button></div>';
}).join("") + '</div>' : '<p class="mut" style="margin-top:8px">لسه مفيش بطاقات — ابدأ بقالب جاهز من فوق.</p>') + '</div>';
 
var adD = goldPortal.adDraft;
h += '<div class="card"><h3 style="margin-top:0">📣 إعلانات البوابة (' + num(goldPortal.ads.length) + ')</h3>' +
'<p class="small mut">صور وفيديوهات بتظهر للعملاء في أول البوابة. الفيديو بيشتغل صامت ويلف لوحده (الأفضل لحد ١٥ ميجا و١٠–١٥ ثانية). لينك اختياري بيفتح لما العميل يدوس على الإعلان.</p>' +
'<button type="button" class="btn gold-touch" onclick="goldPortal.adDraft={id:0,media_type:\'image\',media_key:\'\',title:\'\',link_url:\'\',sort_order:goldPortal.ads.length,active:1,expiryDate:\'\'};render()">➕ إعلان جديد</button>' +
(adD ? '<div style="border:1px solid var(--accent);border-radius:14px;padding:12px;margin-top:12px"><b>' + (adD.id ? "✏️ تعديل الإعلان" : "➕ إعلان جديد") + '</b><div class="gold-form-grid" style="margin-top:8px">' +
'<div><label class="lbl" for="gad-file">ملف الإعلان (صورة أو فيديو)</label><input id="gad-file" class="inp" type="file" accept="image/*,video/mp4,video/webm,video/quicktime" />' + (adD.media_key ? '<span class="small mut">فيه ملف محفوظ — سيبه فاضي لو مش هتغيّره</span>' : '') + '</div>' +
'<div><label class="lbl" for="gad-title">عنوان اختياري (بيظهر على الإعلان)</label><input id="gad-title" class="inp gold-touch" value="' + esc(adD.title || "") + '" /></div>' +
'<div><label class="lbl" for="gad-link">لينك عند الدوس (اختياري)</label><input id="gad-link" class="inp" dir="ltr" value="' + esc(adD.link_url || "") + '" placeholder="https://…" /></div>' +
'<div><label class="lbl" for="gad-order">الترتيب</label><input id="gad-order" class="inp gold-touch" type="number" step="1" value="' + esc(adD.sort_order || 0) + '" /></div>' +
'<div><label class="lbl" for="gad-expiry">ينتهي في (اختياري)</label><input id="gad-expiry" class="inp gold-touch" type="date" value="' + esc(adD.expiryDate || "") + '" /></div>' +
'<div><label class="lbl" for="gad-active">الحالة</label><select id="gad-active" class="inp gold-touch"><option value="1"' + (Number(adD.active) !== 0 ? " selected" : "") + '>منشور</option><option value="0"' + (Number(adD.active) === 0 ? " selected" : "") + '>موقوف</option></select></div>' +
'</div><div class="rowflex" style="margin-top:10px"><button type="button" class="btn gold-touch" onclick="goldPortalAdSave()">💾 حفظ الإعلان</button>' +
'<button type="button" class="ghost gold-touch" onclick="goldPortal.adDraft=null;render()">إلغاء</button></div></div>' : "") +
(goldPortal.ads.length ? '<div style="margin-top:10px">' + goldPortal.ads.map(function(a){
var url = a.media_key ? photoUrl(a.media_key) : "";
return '<div class="rowflex" style="border-bottom:1px solid var(--border);padding:8px 0">' +
(a.media_type === "video" ? '<video src="' + esc(url) + '" muted loop playsinline style="width:64px;height:44px;border-radius:9px;object-fit:cover;background:#000"></video>' : '<img src="' + esc(url) + '" alt="" style="width:64px;height:44px;border-radius:9px;object-fit:cover" />') +
'<div style="flex:1;min-width:140px"><b>' + esc(a.title || (a.media_type === "video" ? "إعلان فيديو" : "إعلان صورة")) + '</b> <span class="small mut">ترتيب ' + num(a.sort_order || 0) + (Number(a.expires_at) > 0 ? ' · ينتهي ' + esc(fmtDT(a.expires_at)) : '') + (Number(a.active) === 0 ? ' · <b style="color:var(--danger)">موقوف</b>' : '') + '</span></div>' +
'<label class="small" style="display:flex;align-items:center;gap:6px"><input type="checkbox" style="width:22px;height:22px" ' + (Number(a.active) !== 0 ? "checked" : "") + ' onchange="goldPortalAdToggle(' + a.id + ',this.checked)" aria-label="نشر الإعلان" /> منشور</label>' +
'<button type="button" class="ghost gold-touch" onclick="goldPortalAdEdit(' + a.id + ')">✏️ تعديل</button>' +
'<button type="button" class="ghost gold-touch" onclick="goldPortalAdDelete(' + a.id + ')">' + (goldPortal.adConfirmId === a.id ? "⚠️ متأكد؟ دوس تاني" : "🗑️ حذف") + '</button></div>';
}).join("") + '</div>' : '<p class="mut" style="margin-top:8px">لسه مفيش إعلانات.</p>') + '</div>';
 
var brD = goldPortal.branchDraft;
h += '<div class="card"><h3 style="margin-top:0">📍 فروع المحل (' + num(goldPortal.branches.length) + ')</h3>' +
'<p class="small mut">بتظهر في البوابة بقسم «فروعنا» بأزرار الاتجاهات والاتصال والواتساب لكل فرع. الفرع الموقوف أو من غير فروع خالص = القسم بيختفي.</p>' +
'<button type="button" class="btn gold-touch" onclick="goldPortal.branchDraft={id:0,name:\'\',address:\'\',phone:\'\',whatsapp:\'\',hours:\'\',map_url:\'\',lat:\'\',lng:\'\',warehouse_id:\'\',sort_order:goldPortal.branches.length,active:1};render()">➕ فرع جديد</button>' +
(brD ? '<div style="border:1px solid var(--accent);border-radius:14px;padding:12px;margin-top:12px"><b>' + (brD.id ? "✏️ تعديل الفرع" : "➕ فرع جديد") + '</b><div class="gold-form-grid" style="margin-top:8px">' +
'<div><label class="lbl" for="gbr-name">اسم الفرع</label><input id="gbr-name" class="inp gold-touch" value="' + esc(brD.name || "") + '" placeholder="الفرع الرئيسي" /></div>' +
'<div><label class="lbl" for="gbr-address">العنوان</label><input id="gbr-address" class="inp gold-touch" value="' + esc(brD.address || "") + '" /></div>' +
'<div><label class="lbl" for="gbr-phone">تليفون الفرع</label><input id="gbr-phone" class="inp" type="tel" dir="ltr" value="' + esc(brD.phone || "") + '" /></div>' +
'<div><label class="lbl" for="gbr-wa">واتساب الفرع</label><input id="gbr-wa" class="inp" type="tel" dir="ltr" value="' + esc(brD.whatsapp || "") + '" /></div>' +
'<div><label class="lbl" for="gbr-hours">مواعيد العمل</label><input id="gbr-hours" class="inp gold-touch" value="' + esc(brD.hours || "") + '" placeholder="يوميًا ١٠ ص – ١٠ م" /></div>' +
'<div><label class="lbl" for="gbr-map">رابط الخريطة (اختياري)</label><input id="gbr-map" class="inp" dir="ltr" value="' + esc(brD.map_url || "") + '" placeholder="https://maps.google.com/…" /></div>' +
'<div><label class="lbl" for="gbr-lat">خط العرض Lat (اختياري — بديل الرابط)</label><input id="gbr-lat" class="inp" dir="ltr" type="number" step="any" value="' + esc(brD.lat === null || brD.lat === undefined ? "" : brD.lat) + '" /></div>' +
'<div><label class="lbl" for="gbr-lng">خط الطول Lng</label><input id="gbr-lng" class="inp" dir="ltr" type="number" step="any" value="' + esc(brD.lng === null || brD.lng === undefined ? "" : brD.lng) + '" /></div>' +
'<div><label class="lbl" for="gbr-wh">مخزن الفرع (بضاعة الفرع = أصناف المخزن ده)</label><select id="gbr-wh" class="inp gold-touch"><option value="">— من غير ربط مخزن —</option>' + (S.warehouses || []).map(function(w){ return '<option value="' + w.id + '"' + (Number(brD.warehouse_id) === Number(w.id) ? " selected" : "") + '>' + esc(w.name) + '</option>'; }).join("") + '</select></div>' +
'<div><label class="lbl" for="gbr-order">الترتيب</label><input id="gbr-order" class="inp gold-touch" type="number" step="1" value="' + esc(brD.sort_order || 0) + '" /></div>' +
'<div><label class="lbl" for="gbr-active">الحالة</label><select id="gbr-active" class="inp gold-touch"><option value="1"' + (Number(brD.active) !== 0 ? " selected" : "") + '>ظاهر في البوابة</option><option value="0"' + (Number(brD.active) === 0 ? " selected" : "") + '>مخفي</option></select></div>' +
'</div><div class="rowflex" style="margin-top:10px"><button type="button" class="btn gold-touch" onclick="goldPortalBranchSave()">💾 حفظ الفرع</button>' +
'<button type="button" class="ghost gold-touch" onclick="goldPortal.branchDraft=null;render()">إلغاء</button></div></div>' : "") +
(goldPortal.branches.length ? '<div style="margin-top:10px">' + goldPortal.branches.map(function(b){
return '<div class="rowflex" style="border-bottom:1px solid var(--border);padding:8px 0"><span style="font-size:22px">📍</span>' +
'<div style="flex:1;min-width:150px"><b>' + esc(b.name) + '</b> <span class="small mut">' + esc(b.address || "") + (b.hours ? ' · 🕐 ' + esc(b.hours) : '') + (Number(b.active) === 0 ? ' · <b style="color:var(--danger)">مخفي</b>' : '') + '</span></div>' +
'<label class="small" style="display:flex;align-items:center;gap:6px"><input type="checkbox" style="width:22px;height:22px" ' + (Number(b.active) !== 0 ? "checked" : "") + ' onchange="goldPortalBranchToggle(' + b.id + ',this.checked)" aria-label="إظهار ' + esc(b.name) + '" /> ظاهر</label>' +
'<button type="button" class="ghost gold-touch" onclick="goldPortalBranchEdit(' + b.id + ')">✏️ تعديل</button>' +
'<button type="button" class="ghost gold-touch" onclick="goldPortalBranchDelete(' + b.id + ')">' + (goldPortal.branchConfirmId === b.id ? "⚠️ متأكد؟ دوس تاني" : "🗑️ حذف") + '</button></div>';
}).join("") + '</div>' : '<p class="mut" style="margin-top:8px">لسه مفيش فروع.</p>') + '</div>';
 
var linkedWh = {};
goldPortal.branches.forEach(function(b){ if (b.warehouse_id != null) linkedWh[Number(b.warehouse_id)] = b; });
var trPieces = (S.items || []).filter(function(it){ return Number(it.book_qty || 0) > 0 && it.warehouse_id != null && linkedWh[Number(it.warehouse_id)] && (it.metal_type || it.karat || isGoldSilverS(it)); });
var trStatusAr = { sent: "🚚 في الطريق (مرسلة)", received: "✅ مستلمة", cancelled: "↩️ ملغاة" };
h += '<div class="card"><h3 style="margin-top:0">🔀 تحويل بضاعة بين الفروع</h3>' +
'<p class="small mut">القطعة بتتخصم من فرعها وقت الإرسال وبتظهر في الفرع التاني وقت الاستلام بس — فالمخزون مبيتحسبش مرتين، واللي في الطريق متسجل هنا بحالته. الفروع لازم تكون مربوطة بمخازن من بطاقة الفروع فوق.</p>' +
(Object.keys(linkedWh).length < 2 ? '<p class="err">محتاج فرعين على الأقل مربوطين بمخازن مختلفة عشان التحويل يشتغل.</p>' :
'<div class="gold-form-grid"><div><label class="lbl" for="gtr-item">القطعة (من فرعها الحالي)</label><select id="gtr-item" class="inp gold-touch"><option value="">— اختار قطعة —</option>' +
trPieces.map(function(it){ return '<option value="' + it.id + '">' + esc(it.name) + ' — في «' + esc(linkedWh[Number(it.warehouse_id)].name) + '» (موجود ' + num(it.book_qty) + ')</option>'; }).join("") + '</select></div>' +
'<div><label class="lbl" for="gtr-to">تروح لفرع</label><select id="gtr-to" class="inp gold-touch"><option value="">— اختار الفرع —</option>' +
goldPortal.branches.filter(function(b){ return b.warehouse_id != null; }).map(function(b){ return '<option value="' + b.id + '">' + esc(b.name) + '</option>'; }).join("") + '</select></div>' +
'<div><label class="lbl" for="gtr-qty">الكمية (قطعة الدهب غالبًا ١)</label><input id="gtr-qty" class="inp gold-touch" type="number" min="0" step="any" value="1" /></div>' +
'<div><label class="lbl" for="gtr-note">ملحوظة (اختياري)</label><input id="gtr-note" class="inp gold-touch" /></div></div>' +
'<button type="button" class="btn gold-touch" style="margin-top:10px" onclick="goldPortalTransferSend()">🚚 إرسال التحويل</button>') +
(goldPortal.transfers.length ? '<div style="margin-top:12px">' + goldPortal.transfers.slice(0, 30).map(function(t){
var fromB = linkedWh[Number(t.from_warehouse_id)], toB = linkedWh[Number(t.to_warehouse_id)];
return '<div class="rowflex" style="border-bottom:1px solid var(--border);padding:8px 0">' +
'<div style="flex:1;min-width:170px"><b>' + esc(t.item_name) + '</b> × ' + num(t.qty) + '<div class="small mut">من «' + esc(fromB ? fromB.name : ((whById(t.from_warehouse_id) || {}).name || "—")) + '» إلى «' + esc(toB ? toB.name : ((whById(t.to_warehouse_id) || {}).name || "—")) + '» · بعتها ' + esc(t.sent_by || "") + ' ' + esc(fmtDT(t.sent_at)) + (t.status === "received" ? ' · استلمها ' + esc(t.received_by || "") + ' ' + esc(fmtDT(t.received_at)) : '') + (t.note ? ' · ' + esc(t.note) : '') + '</div></div>' +
'<span class="chip">' + (trStatusAr[t.status] || t.status) + '</span>' +
(t.status === "sent" ? '<button type="button" class="btn gold-touch" onclick="goldPortalTransferReceive(' + t.id + ')">📥 تأكيد الاستلام</button><button type="button" class="ghost gold-touch" onclick="goldPortalTransferCancel(' + t.id + ')">↩️ إلغاء وإرجاع</button>' : "") +
'</div>';
}).join("") + '</div>' : '<p class="mut" style="margin-top:8px">لسه مفيش تحويلات بين الفروع.</p>') + '</div>';
 
var plD = goldPortal.plDraft, epD = goldPortal.epDraft;
h += '<div class="card"><h3 style="margin-top:0">🎬 قوائم تشغيل الفيديوهات (' + num(goldPortal.playlists.length) + ' قائمة · ' + num(goldPortal.episodes.length) + ' حلقة)</h3>' +
'<p class="small mut">قوائم مسماة زي «بودكاست GV» و«مواقف طريفة» — كل حلقة: رفع فيديو (لحد ٥٠ ميجا — الأكبر حطه لينك) أو لينك يوتيوب/فيسبوك/تيك توك. العميل بيتفرج من مشغّل البوابة، و«لقطة في الإعلانات» بتخلي الحلقة تظهر في شريط إعلانات البوابة.</p>' +
'<button type="button" class="btn gold-touch" onclick="goldPortal.plDraft={id:0,name:\'\',description:\'\',sort_order:goldPortal.playlists.length,active:1};render()">➕ قائمة جديدة</button>' +
(plD ? '<div style="border:1px solid var(--accent);border-radius:14px;padding:12px;margin-top:12px"><b>' + (plD.id ? "✏️ تعديل القائمة" : "➕ قائمة جديدة") + '</b><div class="gold-form-grid" style="margin-top:8px">' +
'<div><label class="lbl" for="gpl-name">اسم القائمة</label><input id="gpl-name" class="inp gold-touch" value="' + esc(plD.name || "") + '" placeholder="بودكاست GV" /></div>' +
'<div><label class="lbl" for="gpl-desc">وصف قصير (اختياري)</label><input id="gpl-desc" class="inp gold-touch" value="' + esc(plD.description || "") + '" /></div>' +
'<div><label class="lbl" for="gpl-order">الترتيب</label><input id="gpl-order" class="inp gold-touch" type="number" step="1" value="' + esc(plD.sort_order || 0) + '" /></div>' +
'<div><label class="lbl" for="gpl-active">الحالة</label><select id="gpl-active" class="inp gold-touch"><option value="1"' + (Number(plD.active) !== 0 ? " selected" : "") + '>ظاهرة</option><option value="0"' + (Number(plD.active) === 0 ? " selected" : "") + '>مخفية</option></select></div>' +
'</div><div class="rowflex" style="margin-top:10px"><button type="button" class="btn gold-touch" onclick="goldPortalPlaylistSave()">💾 حفظ القائمة</button>' +
'<button type="button" class="ghost gold-touch" onclick="goldPortal.plDraft=null;render()">إلغاء</button></div></div>' : "") +
(epD ? '<div style="border:1px solid var(--accent);border-radius:14px;padding:12px;margin-top:12px"><b>' + (epD.id ? "✏️ تعديل الحلقة" : "➕ حلقة جديدة") + '</b><div class="gold-form-grid" style="margin-top:8px">' +
'<div><label class="lbl" for="gep-title">عنوان الحلقة</label><input id="gep-title" class="inp gold-touch" value="' + esc(epD.title || "") + '" /></div>' +
'<div><label class="lbl" for="gep-type">مصدر الحلقة</label><select id="gep-type" class="inp gold-touch"><option value="upload"' + (epD.source_type === "upload" ? " selected" : "") + '>رفع فيديو من الجهاز</option><option value="youtube"' + (epD.source_type === "youtube" ? " selected" : "") + '>لينك يوتيوب</option><option value="facebook"' + (epD.source_type === "facebook" ? " selected" : "") + '>لينك فيسبوك</option><option value="tiktok"' + (epD.source_type === "tiktok" ? " selected" : "") + '>لينك تيك توك</option><option value="link"' + (epD.source_type === "link" ? " selected" : "") + '>لينك خارجي</option></select></div>' +
'<div><label class="lbl" for="gep-file">ملف الفيديو (للرفع — لحد ٥٠ ميجا)</label><input id="gep-file" class="inp" type="file" accept="video/mp4,video/webm,video/quicktime" />' + (epD.media_key ? '<span class="small mut">فيه فيديو محفوظ — سيبه فاضي لو مش هتغيّره</span>' : '') + '</div>' +
'<div><label class="lbl" for="gep-link">لينك الحلقة (لأنواع اللينك)</label><input id="gep-link" class="inp" dir="ltr" value="' + esc(epD.link_url || "") + '" placeholder="https://…" /></div>' +
'<div><label class="lbl" for="gep-thumbfile">صورة مصغرة (رفع — اختياري)</label><input id="gep-thumbfile" class="inp" type="file" accept="image/*" /></div>' +
'<div><label class="lbl" for="gep-thumburl">أو لينك صورة مصغرة</label><input id="gep-thumburl" class="inp" dir="ltr" value="' + esc(epD.thumb_url || "") + '" placeholder="https://…" /></div>' +
'<div><label class="lbl" for="gep-order">الترتيب</label><input id="gep-order" class="inp gold-touch" type="number" step="1" value="' + esc(epD.sort_order || 0) + '" /></div>' +
'<div><label class="lbl" for="gep-inads">لقطة في إعلانات البوابة (للرفع بس)</label><select id="gep-inads" class="inp gold-touch"><option value="0"' + (Number(epD.in_ads) !== 1 ? " selected" : "") + '>لأ</option><option value="1"' + (Number(epD.in_ads) === 1 ? " selected" : "") + '>أيوه — تظهر في شريط الإعلانات</option></select></div>' +
'<div><label class="lbl" for="gep-active">الحالة</label><select id="gep-active" class="inp gold-touch"><option value="1"' + (Number(epD.active) !== 0 ? " selected" : "") + '>منشورة</option><option value="0"' + (Number(epD.active) === 0 ? " selected" : "") + '>موقوفة</option></select></div>' +
'</div><div class="rowflex" style="margin-top:10px"><button type="button" class="btn gold-touch" onclick="goldPortalEpisodeSave()">💾 حفظ الحلقة</button>' +
'<button type="button" class="ghost gold-touch" onclick="goldPortal.epDraft=null;render()">إلغاء</button></div></div>' : "") +
(goldPortal.playlists.length ? goldPortal.playlists.map(function(pl){
var eps = goldPortal.episodes.filter(function(e){ return Number(e.playlist_id) === Number(pl.id); });
return '<div style="border-top:1px solid var(--border);margin-top:12px;padding-top:10px"><div class="rowflex">' +
'<div style="flex:1;min-width:150px"><b style="font-size:16px">🎬 ' + esc(pl.name) + '</b> <span class="small mut">' + esc(pl.description || "") + ' · ' + num(eps.length) + ' حلقة' + (Number(pl.active) === 0 ? ' · <b style="color:var(--danger)">مخفية</b>' : '') + '</span></div>' +
'<label class="small" style="display:flex;align-items:center;gap:6px"><input type="checkbox" style="width:22px;height:22px" ' + (Number(pl.active) !== 0 ? "checked" : "") + ' onchange="goldPortalPlaylistToggle(' + pl.id + ',this.checked)" aria-label="إظهار ' + esc(pl.name) + '" /> ظاهرة</label>' +
'<button type="button" class="ghost gold-touch" onclick="goldPortalPlaylistEdit(' + pl.id + ')">✏️ تعديل</button>' +
'<button type="button" class="ghost gold-touch" onclick="goldPortalPlaylistDelete(' + pl.id + ')">' + (goldPortal.plConfirmId === pl.id ? "⚠️ متأكد؟ دوس تاني" : "🗑️ حذف") + '</button>' +
'<button type="button" class="btn gold-touch" onclick="goldPortal.epDraft={id:0,playlist_id:' + pl.id + ',title:\'\',source_type:\'upload\',media_key:\'\',link_url:\'\',thumb_key:\'\',thumb_url:\'\',sort_order:' + eps.length + ',active:1,in_ads:0};render()">➕ حلقة</button></div>' +
(eps.length ? eps.map(function(e){
var thumb = e.thumb_key ? photoUrl(e.thumb_key) : (e.thumb_url || "");
return '<div class="rowflex" style="border-bottom:1px solid var(--border);padding:7px 0">' +
(thumb ? '<img src="' + esc(thumb) + '" alt="" style="width:56px;height:38px;border-radius:8px;object-fit:cover" />' : '<span style="font-size:22px">🎞️</span>') +
'<div style="flex:1;min-width:140px"><b>' + esc(e.title) + '</b> <span class="small mut">' + esc({ upload: "رفع", youtube: "يوتيوب", facebook: "فيسبوك", tiktok: "تيك توك", link: "لينك" }[e.source_type] || e.source_type) + ' · ترتيب ' + num(e.sort_order || 0) + (Number(e.in_ads) === 1 ? ' · 📣 في الإعلانات' : '') + (Number(e.active) === 0 ? ' · <b style="color:var(--danger)">موقوفة</b>' : '') + '</span></div>' +
'<label class="small" style="display:flex;align-items:center;gap:6px"><input type="checkbox" style="width:22px;height:22px" ' + (Number(e.active) !== 0 ? "checked" : "") + ' onchange="goldPortalEpisodeToggle(' + e.id + ',this.checked)" aria-label="نشر ' + esc(e.title) + '" /> منشورة</label>' +
'<button type="button" class="ghost gold-touch" onclick="goldPortalEpisodeEdit(' + e.id + ')">✏️ تعديل</button>' +
'<button type="button" class="ghost gold-touch" onclick="goldPortalEpisodeDelete(' + e.id + ')">' + (goldPortal.epConfirmId === e.id ? "⚠️ متأكد؟ دوس تاني" : "🗑️ حذف") + '</button></div>';
}).join("") : '<p class="small mut" style="margin-top:6px">لسه مفيش حلقات في القائمة دي.</p>') + '</div>';
}).join("") : '<p class="mut" style="margin-top:8px">لسه مفيش قوائم — اعمل أول قائمة (مثلًا «بودكاست GV»).</p>') + '</div>';
 
h += '<div class="card"><h3 style="margin-top:0">👥 عملاء البوابة المسجّلين (' + num(goldPortal.customers.length) + ')</h3>' +
(goldPortal.customers.length ? '<div class="tblwrap"><table><thead><tr><th>الاسم</th><th>الموبايل</th><th>الإيميل</th><th>اتسجل</th><th>آخر ظهور</th><th>التحقق</th></tr></thead><tbody>' +
goldPortal.customers.slice(0, 100).map(function(c){
return '<tr><td><b>' + esc(c.name) + '</b></td><td dir="ltr">' + esc(c.phone) + '</td><td dir="ltr">' + esc(c.email || "—") + '</td><td>' + esc(fmtDT(c.created_at)) + '</td><td>' + esc(fmtDT(c.last_seen_at)) + '</td><td>' + (Number(c.verified) === 1 ? "✅ موثّق" : "لسه") + '</td></tr>';
}).join("") + '</tbody></table></div>' : '<p class="mut">لسه مفيش عملاء سجّلوا من البوابة — التسجيل بيظهر للعميل في نافذة أول ما يفتح البوابة من الـ QR.</p>') + '</div>';
 
var pd2 = goldPortal.prodDraft;
var newReqs = goldPortal.requests.filter(function(r){ return r.status === "new"; }).length;
h += '<div class="card"><h3 style="margin-top:0">🛍️ كتالوج منتجات البوابة (' + num(goldPortal.products.length) + ')</h3>' +
'<p class="small mut" style="line-height:1.8">منتجات بصورة واسم وتصنيف ووصف بتظهر في بوابة العملاء زي ما هي — من غير وزن ولا سعر محسوب. كل منتج عليه زرار «اطلب عرض سعر» عند العميل، وطلبه بيوصلك هنا في الكارت اللي تحت.</p>' +
'<button type="button" class="btn gold-touch" onclick="goldPortal.prodDraft={id:0,name:\'\',category:\'\',description:\'\',image_key:\'\',image_url:\'\',sort_order:goldPortal.products.length,active:1};render()">➕ منتج جديد</button>' +
(pd2 ? '<div style="border:1px solid var(--accent);border-radius:14px;padding:12px;margin-top:12px"><b>' + (pd2.id ? "✏️ تعديل المنتج" : "➕ منتج جديد") + '</b><div class="gold-form-grid" style="margin-top:8px">' +
'<div><label class="lbl" for="gpp-name">اسم المنتج *</label><input id="gpp-name" class="inp gold-touch" value="' + esc(pd2.name || "") + '" placeholder="مثال: خواتم ألماس" /></div>' +
'<div><label class="lbl" for="gpp-cat">التصنيف</label><input id="gpp-cat" class="inp gold-touch" value="' + esc(pd2.category || "") + '" placeholder="خواتم، أساور، غوايش…" /></div>' +
'<div style="grid-column:1/-1"><label class="lbl" for="gpp-desc">الوصف (اختياري)</label><textarea id="gpp-desc" class="inp gold-touch" rows="2">' + esc(pd2.description || "") + '</textarea></div>' +
'<div><label class="lbl" for="gpp-imageurl">رابط صورة (اختياري)</label><input id="gpp-imageurl" class="inp" dir="ltr" value="' + esc(pd2.image_url || "") + '" placeholder="https://…" /></div>' +
'<div><label class="lbl" for="gpp-imagefile">أو ارفع صورة</label><input id="gpp-imagefile" class="inp" type="file" accept="image/*" />' + (pd2.image_key ? '<span class="small mut">فيه صورة محفوظة — سيبها فاضية لو مش هتغيّرها</span>' : '') + '</div>' +
'<div><label class="lbl" for="gpp-order">الترتيب</label><input id="gpp-order" class="inp gold-touch" type="number" step="1" value="' + esc(pd2.sort_order || 0) + '" /></div>' +
'<div><label class="lbl" for="gpp-active">الحالة</label><select id="gpp-active" class="inp gold-touch"><option value="1"' + (Number(pd2.active == null ? 1 : pd2.active) !== 0 ? " selected" : "") + '>منشور</option><option value="0"' + (Number(pd2.active) === 0 ? " selected" : "") + '>موقوف</option></select></div>' +
'</div><div class="rowflex" style="margin-top:10px"><button type="button" class="btn gold-touch" onclick="goldPortalProdSave()">💾 حفظ المنتج</button>' +
'<button type="button" class="ghost gold-touch" onclick="goldPortal.prodDraft=null;render()">إلغاء</button></div></div>' : "") +
(goldPortal.products.length ? '<div style="margin-top:10px">' + goldPortal.products.map(function(p){
return '<div class="rowflex" style="border-bottom:1px solid var(--border);padding:8px 0">' +
(p.image_key ? '<img src="' + esc(photoUrl(p.image_key)) + '" alt="" style="width:44px;height:44px;border-radius:9px;object-fit:cover" />' : (p.image_url ? '<img src="' + esc(p.image_url) + '" alt="" style="width:44px;height:44px;border-radius:9px;object-fit:cover" />' : '<span style="font-size:24px">💍</span>')) +
'<div style="flex:1;min-width:150px"><b>' + esc(p.name) + '</b> <span class="small mut">' + esc(p.category || "") + ' · ترتيب ' + num(p.sort_order || 0) + (Number(p.active) === 0 ? ' · <b style="color:var(--danger)">موقوف</b>' : '') + '</span><div class="small mut">' + esc(String(p.description || "").slice(0, 90)) + '</div></div>' +
'<label class="small" style="display:flex;align-items:center;gap:6px"><input type="checkbox" style="width:22px;height:22px" ' + (Number(p.active == null ? 1 : p.active) !== 0 ? "checked" : "") + ' onchange="goldPortalProdToggle(' + p.id + ',this.checked)" aria-label="نشر ' + esc(p.name) + '" /> منشور</label>' +
'<button type="button" class="ghost gold-touch" onclick="goldPortalProdEdit(' + p.id + ')">✏️ تعديل</button>' +
'<button type="button" class="ghost gold-touch" onclick="goldPortalProdDelete(' + p.id + ')">' + (goldPortal.prodConfirmId === p.id ? "⚠️ متأكد؟ دوس تاني" : "🗑️ حذف") + '</button></div>';
}).join("") + '</div>' : '<p class="mut" style="margin-top:8px">لسه مفيش منتجات في الكتالوج — ضيف أول منتج من الزرار اللي فوق.</p>') + '</div>';
 
h += '<div class="card"><h3 style="margin-top:0">💰 طلبات عروض الأسعار (' + num(goldPortal.requests.length) + ')' + (newReqs ? ' — <span class="chip warn">' + num(newReqs) + ' جديد</span>' : '') + '</h3>' +
(goldPortal.requests.length ? goldPortal.requests.slice(0, 100).map(function(r){
var stChip = r.status === "replied" ? '<span class="chip ok">💬 اترد عليه</span>' : r.status === "done" ? '<span class="chip ok">✅ تم</span>' : '<span class="chip warn">🆕 جديد</span>';
var draft = goldPortal.reqDrafts[r.id] != null ? goldPortal.reqDrafts[r.id] : (r.reply || "");
return '<div style="border:1px solid var(--border);border-radius:14px;padding:10px 12px;margin-top:8px"><div class="rowflex"><b>' + esc(r.name || "عميل") + '</b>' + (r.cust_company ? '<span class="small mut">' + esc(r.cust_company) + '</span>' : '') + '<span class="small mut" dir="ltr">' + esc(r.phone || "") + '</span>' + stChip + '<span class="spacer"></span><span class="small mut">#' + num(r.id) + ' · ' + esc(portalTimeStr(r.created_at)) + '</span></div>' +
(r.product_name ? '<div style="margin-top:4px"><b>📦 ' + esc(r.product_name) + '</b>' + (r.qty ? ' <span class="small mut">— الكمية: ' + esc(r.qty) + '</span>' : '') + '</div>' : '') +
(r.details ? '<p class="small" style="margin:4px 0;line-height:1.8">📝 ' + esc(r.details) + '</p>' : '') +
(r.reply ? '<p class="small" style="margin:4px 0;line-height:1.8;background:var(--accent-soft);border-radius:10px;padding:8px 10px">💬 <b>ردك:</b> ' + esc(r.reply) + (r.handled_by ? ' <span class="mut">— ' + esc(r.handled_by) + '</span>' : '') + '</p>' : '') +
'<div style="margin-top:6px"><label class="lbl" for="gpr-reply-' + r.id + '">' + (r.reply ? 'تعديل الرد' : 'ردك على العميل (هيظهر له في «لوحتي» في البوابة)') + '</label><textarea id="gpr-reply-' + r.id + '" class="inp gold-touch" rows="2" placeholder="اكتب السعر والعرض هنا…" oninput="goldPortal.reqDrafts[' + r.id + ']=this.value">' + esc(draft) + '</textarea></div>' +
'<div class="rowflex" style="margin-top:6px">' +
'<button type="button" class="btn gold-touch" onclick="goldPortalReqReply(' + r.id + ')">📩 إرسال الرد</button>' +
(r.phone ? '<a class="ghost gold-touch" style="text-decoration:none" href="https://wa.me/' + esc(String(r.phone).replace(/[^0-9]/g, "")) + '?text=' + encodeURIComponent("أهلًا " + (r.name || "") + "، بخصوص طلب عرض السعر" + (r.product_name ? " على «" + r.product_name + "»" : "") + " من بوابة العملاء: ") + '" target="_blank" rel="noopener noreferrer" rel="noreferrer">💬 واتساب العميل</a>' : '') +
(r.status === "done" ? '<button type="button" class="ghost gold-touch" onclick="goldPortalReqStatus(' + r.id + ',\'new\')">إعادة فتح</button>' : '<button type="button" class="ghost gold-touch" onclick="goldPortalReqStatus(' + r.id + ',\'done\')">✅ تم التعامل</button>') +
'</div></div>';
}).join("") : '<p class="mut">لسه مفيش طلبات — أول طلب عرض سعر من البوابة هيظهر هنا، وهيوصلك إشعار جوه التطبيق في نفس اللحظة.</p>') + '</div>';
 
h += '<div class="card"><h3 style="margin-top:0">🕘 سجل تغييرات أسعار البوابة</h3>' +
(goldPortal.log.length ? '<div class="tblwrap"><table><thead><tr><th>الوقت</th><th>العيار</th><th>بيع/شراء</th><th>من</th><th>إلى</th><th>المصدر</th><th>بواسطة</th></tr></thead><tbody>' +
goldPortal.log.slice(0, 50).map(function(l){
if (l.kind === "telegram_unparsed") return '<tr><td>' + esc(fmtDT(l.created_at)) + '</td><td colspan="4"><b style="color:var(--danger)">⚠️ رسالة تيليجرام لم تُفهم — مفيش سعر اتغيّر</b><br><span class="small mut">' + esc(l.ref || "") + '</span></td><td>تيليجرام</td><td>' + esc(l.actor || "—") + '</td></tr>';
return '<tr><td>' + esc(fmtDT(l.created_at)) + '</td><td>' + esc(l.karat === "coin" ? "الجنيه الدهب" : "عيار " + l.karat) + '</td><td>' + esc(l.kind === "buy" ? "شراء" : "بيع") + '</td><td>' + money(l.old_value) + '</td><td><b>' + money(l.new_value) + '</b></td><td>' + esc(l.source === "goldapi" ? "GoldAPI.dev" : l.source === "telegram" ? "تيليجرام" : l.source === "paste" ? "لصق رسالة" : l.source === "approval" ? "موافقة المحل" : "يدوي") + (l.ref ? '<br><span class="small mut">' + esc(l.ref) + '</span>' : "") + '</td><td>' + esc(l.actor || "—") + '</td></tr>';
}).join("") + '</tbody></table></div>' : '<p class="mut">لسه مفيش تغييرات أسعار متسجلة.</p>') + '</div>';
return h;
}
function goldPortalPaidToggle(){
var paid = $("gp-paid"), hide = $("gp-hideattr");
if (hide) hide.disabled = !(paid && paid.checked);
}
function goldPortalPasteParse(){
var parsed = parseGoldPriceText(val("gp-paste"));
if (!parsed){ goldPortal.pasteParsed = null; setMsg(errMsg(new Error("الرسالة مفهومش منها أي سعر بيع — اتأكد إن فيها عيار (٢٤/٢١/١٨) وكلمة «بيع» جنب السعر."))); render(); return; }
goldPortal.pasteParsed = parsed;
setMsg(okMsg("✅ اتحللت الرسالة — راجع المعاينة وبعدين أكّد التطبيق."));
render();
}
function goldPortalCopyLink(){
var url = portalUrlFor(S.company.code);
if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function(){ setMsg(okMsg("✅ اتنسخ رابط بوابة محلك.")); }, function(){ setMsg(errMsg(new Error("النسخ متاحش — انسخ الرابط يدويًا من الشاشة."))); });
else setMsg(errMsg(new Error("النسخ التلقائي مش متاح هنا — الرابط ظاهر في الشاشة.")));
}
function goldPortalDownloadQr(){
if (!window.QRCodeGen || !QRCodeGen.toDataURL){ setMsg(errMsg(new Error("مكتبة QR مش جاهزة دلوقتي."))); return; }
QRCodeGen.toDataURL(portalUrlFor(S.company.code), { width: 720, margin: 4, errorCorrectionLevel: "M" }).then(function(u){
var a = document.createElement("a"); a.href = u; a.download = "portal-qr-" + S.company.code + ".png"; a.click();
}).catch(function(){ setMsg(errMsg(new Error("تعذّر توليد صورة QR."))); });
}
function goldPortalRecoTemplate(key){
var t = key && PORTAL_RECO_TEMPLATES[key] ? PORTAL_RECO_TEMPLATES[key] : { title: "", body: "", category: "" };
var expiryDate = "";
if (t.expiry === "nov30"){
var nowD = new Date(); var expD = new Date(nowD.getFullYear(), 10, 30);
if (expD.getTime() < nowD.getTime()) expD = new Date(nowD.getFullYear() + 1, 10, 30);
expiryDate = expD.toLocaleDateString("en-CA");
}
goldPortal.recoDraft = { id: 0, title: t.title, body: t.body, image_url: "", image_key: "", category: t.category || "", audience: "all", sort_order: goldPortal.recos.length, active: 1, expiryDate: expiryDate, itemIds: [] };
render();
}
function goldPortalRecoEdit(id){
var r = goldPortal.recos.find(function(x){ return Number(x.id) === Number(id); });
if (!r) return;
var ids = r.item_ids; if (typeof ids === "string"){ try { ids = JSON.parse(ids); } catch(e){ ids = []; } }
goldPortal.recoDraft = { id: r.id, title: r.title || "", body: r.body || "", image_url: r.image_url || "", image_key: r.image_key || "", category: r.category || "", audience: r.audience || "all", sort_order: r.sort_order || 0, active: r.active, expiryDate: Number(r.expires_at) > 0 ? new Date(Number(r.expires_at)).toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" }) : "", itemIds: (ids || []).map(Number) };
render();
}
function goldPortalProdEdit(id){
var p = goldPortal.products.filter(function(x){ return Number(x.id) === Number(id); })[0];
if (!p) return;
goldPortal.prodDraft = { id: p.id, name: p.name || "", category: p.category || "", description: p.description || "", image_key: p.image_key || "", image_url: p.image_url || "", sort_order: p.sort_order || 0, active: p.active == null ? 1 : p.active, created_at: p.created_at || Date.now() };
render();
var el = $("gpp-name"); if (el) el.focus();
}
function goldPortalAdEdit(id){
var a = goldPortal.ads.find(function(x){ return Number(x.id) === Number(id); });
if (!a) return;
goldPortal.adDraft = { id: a.id, media_type: a.media_type || "image", media_key: a.media_key || "", title: a.title || "", link_url: a.link_url || "", sort_order: a.sort_order || 0, active: a.active, expiryDate: Number(a.expires_at) > 0 ? new Date(Number(a.expires_at)).toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" }) : "" };
render();
}
function goldPortalBranchEdit(id){
var b = goldPortal.branches.find(function(x){ return Number(x.id) === Number(id); });
if (!b) return;
goldPortal.branchDraft = { id: b.id, name: b.name || "", address: b.address || "", phone: b.phone || "", whatsapp: b.whatsapp || "", hours: b.hours || "", map_url: b.map_url || "", lat: b.lat, lng: b.lng, warehouse_id: b.warehouse_id != null ? b.warehouse_id : "", sort_order: b.sort_order || 0, active: b.active };
render();
}
function goldPortalPlaylistEdit(id){
var pl = goldPortal.playlists.find(function(x){ return Number(x.id) === Number(id); });
if (!pl) return;
goldPortal.plDraft = { id: pl.id, name: pl.name || "", description: pl.description || "", sort_order: pl.sort_order || 0, active: pl.active };
render();
}
function goldPortalEpisodeEdit(id){
var e = goldPortal.episodes.find(function(x){ return Number(x.id) === Number(id); });
if (!e) return;
goldPortal.epDraft = { id: e.id, playlist_id: e.playlist_id, title: e.title || "", source_type: e.source_type || "link", media_key: e.media_key || "", link_url: e.link_url || "", thumb_key: e.thumb_key || "", thumb_url: e.thumb_url || "", sort_order: e.sort_order || 0, active: e.active, in_ads: e.in_ads };
render();
}
function goldSaleItems(){
var q = normSearch(goldSale.q || "");
var items = scopedItems().filter(function(i){
if (!goldItemAvailable(i)) return false;
if (!q) return true;
return normSearch([i.name, i.sku, i.barcode, i.common_name, i.metal_type, i.karat].join(" ")).indexOf(q) >= 0;
});
return itemSortRowsS(items, "gold-sale", { searchQuery:q }).slice(0, 40);
}
function goldSaleKarat(k){
goldSale.karat = String(k);
goldSale.rate = goldSellRate(goldSale.material, goldSale.karat, goldCurrentSettings());
render();
}
function goldSaleSearchInput(v){
goldSale.q = v;
var box = $("gs-results");
if (box) box.innerHTML = goldSaleResultsHtml();
}
function goldSaleResultsHtml(){
var items = goldSaleItems();
if (!items.length) return '<p class="mut small">مفيش صنف مطابق أو متاح للبيع.</p>';
return items.map(function(i){
var m = goldNormMaterial(i.metal_type || "ذهب");
var w = goldIsDiamond(m) ? num(i.carat_weight) + " قيراط" : Number(i.weight_book_g || 0) > 0 ? num(i.weight_book_g) + " جم" : arCountS(num(i.book_qty), "قطعة") + '';
return '<button type="button" class="gold-result" onclick="goldSaleSelect(' + i.id + ')"><span style="flex:1;min-width:130px"><b>' + esc(i.name) + '</b><span class="small mut" style="display:block">' + esc(m) + (i.karat ? " عيار " + num(Number(i.karat)) : "") + " · " + w + (i.sku ? ' · <span dir="ltr">' + esc(i.sku) + '</span>' : "") + '</span></span><span>اختيار ←</span></button>';
}).join("");
}
function goldSaleConfirmOpen(){
var c = goldSaleRead();
if (!(c.net > 0)){ setMsg(errMsg(new Error("الوزن الصافي لازم يكون أكبر من صفر — راجع الوزن القائم ووزن الحجر."))); return; }
if (!(c.rate > 0)){ setMsg(errMsg(new Error("سعر الجرام صفر — احفظ أسعار اليوم الأول أو اكتب سعر الجرام."))); return; }
goldSale.confirming = true;
render();
window.scrollTo({ top: 0 });
}
function goldSaleConfirmHtml(){
var it = itemById(Number(goldSale.itemId));
var c = goldSaleRead();
var showM = hasPerm("viewMoney");
var unit = goldIsDiamond(goldSale.material) ? "قيراط" : "جم";
var h = goldHeadHtml("تأكيد البيع", "راجع بنود الفاتورة قبل الحفظ — لسه مفيش حاجة اتسجلت.");
var rows = '<div class="gold-break-row"><span><b style="font-size:14px">' + esc(it ? it.name : "") + '</b>' +
'<span style="display:block;font-size:12px;color:var(--dim)">' + esc(goldSale.material) + (goldSale.karat ? " عيار " + gold2Num(Number(goldSale.karat)) : "") + " · الوزن الصافي " + gold2Num(c.net) + " " + unit + '</span></span>' +
(showM ? '<b style="font-size:16px">' + gold2Num(c.total) + ' ج</b>' : "") + '</div>';
if (showM){
rows += '<div style="margin-top:8px">' +
'<div class="gold-break-row"><span>قيمة الذهب</span><b>' + gold2Num(c.goldValue) + ' ج</b></div>' +
'<div class="gold-break-row"><span>المصنعية</span><b>' + gold2Num(c.making) + ' ج</b></div>' +
'<div class="gold-break-row"><span>الدمغة</span><b>' + gold2Num(c.stamp) + ' ج</b></div>' +
'<div class="gold-break-row"><span>الضريبة</span><b>' + gold2Num(c.vat) + ' ج</b></div>' +
(c.discount > 0 ? '<div class="gold-break-row"><span>الخصم</span><b>− ' + gold2Num(c.discount) + ' ج</b></div>' : "") + '</div>' +
'<div class="rowflex" style="margin-top:12px"><span style="font-size:14px">الإجمالي</span><span class="spacer"></span><span class="gold2-total">' + gold2Num(c.total) + ' ج</span></div>';
} else {
rows += '<p style="font-size:14px;margin-top:8px">المبالغ مخفية عن دورك — التأكيد هيحفظ البيع بسعر اليوم وإعدادات المحل.</p>';
}
h += '<div class="card">' + rows +
'<button type="button" class="btn gold2-btn" style="margin-top:12px" onclick="goldSaleSave()">تأكيد البيع</button>' +
'<p style="font-size:12px;color:var(--dim);text-align:center;margin:8px 0 0">هيتطبع تيكيت بـQR بعد التأكيد</p>' +
'<button type="button" class="ghost gold2-btn" style="margin-top:8px" onclick="goldSale.confirming=false;render()">رجوع للتعديل</button></div>';
return h;
}
function goldPrintTicket80(){
var r = goldReceipt, c = r.calc, showM = hasPerm("viewMoney");
var unit = goldIsDiamond(r.material) ? "قيراط" : "جم";
function row(k, v){ return '<tr><td style="border-bottom:1px solid #ccc;padding:5px;font-size:13px">' + k + '</td><td style="border-bottom:1px solid #ccc;padding:5px;font-size:13px"><b>' + v + '</b></td></tr>'; }
var payload = "فاتورة بيع رقم " + r.doc.number + " — " + S.company.name + " — " + (r.item ? r.item.name : "") + " — الإجمالي " + c.total + " ج — " + fmtDT(r.doc.created_at);
function build(qrImg){
var html = '<div dir="rtl" style="width:72mm;margin:0 auto;font-family:inherit;color:#111">' +
'<div style="text-align:center"><h2 style="margin:4px 0;font-size:17px">' + esc(S.company.name) + '</h2>' +
'<div style="font-size:13px">فاتورة بيع رقم ' + gold2Num(r.doc.number) + ' · ' + esc(fmtDT(r.doc.created_at)) + '</div></div>' +
'<table style="width:100%;border-collapse:collapse;margin-top:8px">' +
row("الصنف", esc(r.item ? r.item.name : "")) +
row("العيار", esc(r.material) + (r.karat ? " عيار " + gold2Num(Number(r.karat)) : "")) +
row("الوزن القائم", gold2Num(c.gross) + " " + unit) +
row("الوزن الصافي", gold2Num(c.net) + " " + unit) +
(showM ? row("المصنعية", gold2Num(c.making) + " ج") + row("الدمغة", gold2Num(c.stamp) + " ج") + row("الضريبة", gold2Num(c.vat) + " ج") + row("الإجمالي", gold2Num(c.total) + " ج") : "") +
row("طريقة الدفع", goldPayLabel(r.pay)) +
(r.partyName ? row("العميل", esc(r.partyName)) : "") +
'</table>' +
(qrImg ? '<div style="text-align:center;margin-top:10px"><img src="' + qrImg + '" alt="كود التحقق" style="width:20mm;height:20mm" /><div style="font-size:12px;margin-top:4px">امسح الكود للتحقق</div></div>' : "") +
'<p style="text-align:center;font-size:12px">شكرًا لتعاملكم معنا</p></div>';
var pa = $("printarea"); if (!pa) return;
pa.innerHTML = html;
setTimeout(function(){ window.print(); }, 80);
}
if (window.QRCodeGen && QRCodeGen.toDataURL){
QRCodeGen.toDataURL(payload, { width: 300, margin: 1, errorCorrectionLevel: "M" }).then(function(u){ build(u); }).catch(function(){ build(""); });
} else build("");
}
function goldReceiptHtml(){
if (!goldReceipt) return "";
var r = goldReceipt, c = r.calc, showM = hasPerm("viewMoney");
return '<div class="card" style="border-color:var(--ok)"><div class="rowflex"><h3 style="margin:0;flex:1">🧾 إيصال بيع رقم ' + num(r.doc.number) + '</h3>' +
'<button type="button" class="ghost gold-touch" onclick="goldSale.receiptSize=\'a5\';render()" aria-pressed="' + (goldSale.receiptSize === "a5") + '">A5</button>' +
'<button type="button" class="ghost gold-touch" onclick="goldSale.receiptSize=\'80mm\';render()" aria-pressed="' + (goldSale.receiptSize === "80mm") + '">٨٠ مم</button></div>' +
'<p class="small mut">' + esc(S.company.name) + ' · ' + esc(fmtDT(r.doc.created_at)) + (r.partyName ? ' · العميل: ' + esc(r.partyName) : "") + ' · ' + goldPayLabel(r.pay) + (r.cardFee > 0 && showM ? ' · رسوم فيزا ' + money(r.cardFee) + ' · الصافي المستلم ' + money(goldR2(c.total - r.cardFee)) : "") +
(collDocTextS(r.doc) ? ' · 🏦 ' + esc(collDocTextS(r.doc)) : "") + '</p>' +
'<div class="gold-breakdown">' + goldSaleBreakdownHtml(c, r.material, r.taxableBase) + '</div>' +
'<div class="rowflex" style="margin-top:10px"><button type="button" class="btn gold-touch" onclick="goldPrintReceipt()">🖨️ طباعة الإيصال</button>' +
invPhotoBtnHtmlS(r.doc, false, "gold-touch") +
'<button type="button" class="ghost gold-touch" onclick="goldReceipt=null;render()">بيع جديد</button></div></div>';
}
function goldPrintReceipt(){
if (!goldReceipt) return;
if (goldSale.receiptSize === "80mm"){ goldPrintTicket80(); return; }
printPaperS(goldInvoicePaperS()); return;
var r = goldReceipt, c = r.calc, showM = hasPerm("viewMoney");
var width = "170mm";
var brand = invBrandS();
var logo = brand.logoUrl ? '<img src="' + esc(brand.logoUrl) + '" alt="" style="max-height:56px;max-width:140px;object-fit:contain" />' : '<img src="icon-512.png" alt="" style="width:52px;height:52px;object-fit:contain" />';
function row(k, v){ return '<tr><td style="border-bottom:1px solid #ccc;padding:5px">' + k + '</td><td style="border-bottom:1px solid #ccc;padding:5px"><b>' + v + '</b></td></tr>'; }
var unit = goldIsDiamond(r.material) ? "قيراط" : "جم";
var html = '<div dir="rtl" style="max-width:' + width + ';margin:0 auto;font-family:inherit;color:#111">' +
(brand.custom ? invBrandBandHtmlS(brand, "إيصال بيع رقم " + num(r.doc.number) + " · " + esc(fmtDT(r.doc.created_at)))
: '<div style="text-align:center">' + logo + '<h2 style="margin:4px 0">' + esc(S.company.name) + '</h2><h3 style="margin:2px 0">إيصال بيع رقم ' + num(r.doc.number) + '</h3>' +
'<div>' + esc(fmtDT(r.doc.created_at)) + "</div></div>") +
'<table style="width:100%;border-collapse:collapse;margin-top:10px">' +
row("الصنف", esc(r.item.name)) + row("الخامة / العيار", esc(r.material) + (r.karat ? " عيار " + num(Number(r.karat)) : "")) +
row("الوزن القائم", num(c.gross) + " " + unit) + row("وزن الحجر", num(c.stone) + " جم") + row("الوزن الصافي", num(c.net) + " " + unit) +
(showM ? row("سعر الجرام", money(c.rate)) + row("قيمة الذهب", money(c.goldValue)) + row("المصنعية", money(c.making)) +
row("الدمغة", money(c.stamp)) + row("الضريبة (" + num(c.vatRate) + "٪ على " + esc(goldTaxableBaseLabel(r.taxableBase)) + ")", money(c.vat)) +
row("الخصم" + (c.discount > 0 ? " (قلّل أساس الضريبة بنفس نسبته)" : ""), money(c.discount)) + row("الإجمالي", money(c.total)) : "") +
row("طريقة الدفع", goldPayLabel(r.pay)) + (r.cardFee > 0 && showM ? row("رسوم الفيزا", money(r.cardFee)) + row("الصافي المستلم", money(goldR2(c.total - r.cardFee))) : "") +
(collDocTextS(r.doc) ? row("حساب التحصيل", esc(collDocTextS(r.doc))) : "") +
(r.partyName ? row("العميل", esc(r.partyName)) : "") +
row("البائع", esc(r.doc.created_by || goldActorName())) + '</table>' +
'<p style="text-align:center">' + (r.rateDay && r.rateDay !== todayCairo() ? 'السعر المستخدم بتاريخ ' + esc(r.rateDay) + ' (مش سعر النهاردة)' : 'الأسعار سارية يوم ' + esc(r.rateDay || todayCairo())) + "</p>" +
invBrandFooterHtmlS(brand, "شكرًا لتعاملكم معنا 🌹") + "</div>";
var pa = $("printarea"); if (!pa) return;
pa.innerHTML = html;
setTimeout(function(){ window.print(); }, 80);
}
function goldPosHtml(){
var gate = goldDataGateHtml("🛒 بيع");
if (gate) return goldHeadHtml("🛒 بيع", "") + gate;
var st = goldCurrentSettings();
var it = goldSale.itemId ? itemById(goldSale.itemId) : null;
var showM = hasPerm("viewMoney");
if (goldSale.confirming && it) return goldSaleConfirmHtml();
var h = goldHeadHtml("🛒 بيع", "اختار قطعة، راجع الوزن والعيار، والإجمالي بيتحسب لحظيًا.") + goldReceiptHtml();
h += '<div class="card"><label class="lbl" for="gs-q">امسح أو اكتب اسم الصنف أو الكود</label>' +
'<div class="rowflex"><input id="gs-q" class="inp gold-touch" style="flex:1;min-width:190px" type="search" value="' + esc(goldSale.q) + '" placeholder="اسم القطعة أو الكود أو الباركود" oninput="goldSaleSearchInput(this.value)" />' +
'<button type="button" class="' + (it ? "ghost" : "btn") + ' gold-touch" onclick="openScanner(\'goldpos\')">📷 سكان</button></div>' +
'<div id="gs-results" class="gold-results">' + goldSaleResultsHtml() + '</div></div>';
if (!it) return h + '<div class="card"><p class="mut">اختار قطعة من فوق عشان يفتح محرر البيع.</p></div>';
var unit = goldIsDiamond(goldSale.material) ? "قيراط" : "جم";
var rateInfo = goldRateInfo(st);
var availW = goldAvailWeights(it, goldSale.material);
h += '<div class="card"><div class="rowflex"><div style="flex:1;min-width:160px"><h3 style="margin:0">' + esc(it.name) + '</h3>' +
'<div class="small mut">' + esc(goldSale.material) + (it.sku ? ' · <span dir="ltr">' + esc(it.sku) + '</span>' : "") + ' · ' + esc(rateInfo.label) +
(availW.gross > 0 ? ' · المتاح ' + num(availW.gross) + ' ' + availW.unit + (availW.counted ? ' (معدود — والدفتري ' + num(it.weight_book_g) + ' جم، والبيع بيفتح بالمعدود)' : '') : '') + '</div></div>' +
'<button type="button" class="ghost gold-touch" onclick="goldSale.itemId=0;render()">تغيير القطعة</button></div>' +
(rateInfo.stale ? '<div class="warnmsg" role="alert">⚠️ السعر ده بتاريخ ' + esc(rateInfo.day || "غير محفوظ") + ' مش سعر النهاردة — راجع أسعار العيارات قبل البيع.' +
'<div class="rowflex" style="margin-top:8px"><button type="button" class="btn gold-touch" onclick="goldGo(\'goldrates\')">💰 احفظ أسعار النهاردة</button>' +
'<label class="switchrow" style="border:0"><input id="gs-stale-ok" type="checkbox" class="big" ' + (goldSale.staleOk ? "checked" : "") + ' onchange="goldSaleLive()" /> متأكد — بيع بالسعر القديم ده</label></div></div>' : "") +
'<label class="lbl">العيار</label>' + goldKaratChipsHtml(goldSale.material, goldSale.karat, "goldSaleKarat") +
'<div class="gold-form-grid">' +
'<div><label class="lbl" for="gs-gross">الوزن القائم (' + unit + ')</label><input id="gs-gross" class="inp gold-touch" type="number" min="0" step="0.01" value="' + esc(goldSale.gross) + '" oninput="goldSaleLive()" /></div>' +
'<div><label class="lbl" for="gs-stone">وزن الحجر (جم)</label><input id="gs-stone" class="inp gold-touch" type="number" min="0" step="0.01" value="' + esc(goldSale.stone) + '" oninput="goldSaleLive()" ' + (goldIsDiamond(goldSale.material) ? "disabled" : "") + ' /></div>';
if (showM){
h += '<div><label class="lbl" for="gs-rate">سعر الجرام (ج) — ' + esc(rateInfo.label) + '</label><input id="gs-rate" class="inp gold-touch" type="number" min="0" step="any" value="' + esc(goldSale.rate) + '" oninput="goldSaleLive()" /></div>' +
'<div><label class="lbl" for="gs-makingmode">المصنعية</label><select id="gs-makingmode" class="inp gold-touch" onchange="goldSaleLive()">' +
'<option value="per_g"' + (goldSale.makingMode === "per_g" ? " selected" : "") + '>بالجرام</option><option value="pct"' + (goldSale.makingMode === "pct" ? " selected" : "") + '>نسبة ٪ من قيمة الذهب</option><option value="fixed"' + (goldSale.makingMode === "fixed" ? " selected" : "") + '>مبلغ ثابت</option></select></div>' +
'<div><label class="lbl" for="gs-makingvalue">قيمة المصنعية</label><input id="gs-makingvalue" class="inp gold-touch" type="number" min="0" step="any" value="' + esc(goldSale.makingValue) + '" oninput="goldSaleLive()" /></div>' +
'<div><label class="lbl" for="gs-stampmode">الدمغة</label><select id="gs-stampmode" class="inp gold-touch" onchange="goldSaleLive()"><option value="per_g"' + (goldSale.stampMode === "per_g" ? " selected" : "") + '>للجرام</option><option value="fixed"' + (goldSale.stampMode === "fixed" ? " selected" : "") + '>ثابتة للقطعة</option></select></div>' +
'<div><label class="lbl" for="gs-stampvalue">قيمة الدمغة</label><input id="gs-stampvalue" class="inp gold-touch" type="number" min="0" step="any" value="' + esc(goldSale.stampValue) + '" oninput="goldSaleLive()" /></div>' +
'<div><label class="lbl" for="gs-vat">الضريبة ٪ — أساسها ' + esc(goldTaxableBaseLabel(st.taxableBase)) + '</label><input id="gs-vat" class="inp gold-touch" type="number" min="0" step="any" value="' + esc(goldSale.vatRate) + '" oninput="goldSaleLive()" /></div>' +
'<div><label class="lbl" for="gs-discount">خصم (ج)</label><input id="gs-discount" class="inp gold-touch" type="number" min="0" step="any" value="' + esc(goldSale.discount) + '" oninput="goldSaleLive()" /></div>' +
'<label class="switchrow gold-touch"><input id="gs-novat" type="checkbox" class="big" ' + (goldSale.noVat ? "checked" : "") + ' onchange="goldSaleLive()" /> بدون ضريبة</label>';
}
h += '<label class="switchrow gold-touch"><input id="gs-weight" type="checkbox" class="big" ' + (goldSale.weightSale ? "checked" : "") + ' onchange="goldSaleLive()" /> بيع بالوزن (كسر) — الخصم من الوزن بدل قطعة كاملة</label>' +
'<div><label class="lbl" for="gs-party">العميل (اختياري)</label><select id="gs-party" class="inp gold-touch" onchange="goldSaleLive()">' + goldPartyOptions("customer", goldSale.partyId) + '</select></div>' +
'<div><label class="lbl" for="gs-newname">أو عميل جديد</label><input id="gs-newname" class="inp gold-touch" value="' + esc(goldSale.newName) + '" placeholder="اسم العميل" oninput="goldSaleLive()" /></div>' +
'<div><label class="lbl" for="gs-newphone">موبايل العميل الجديد</label><input id="gs-newphone" class="inp gold-touch" dir="ltr" value="' + esc(goldSale.newPhone) + '" placeholder="01xxxxxxxxx" oninput="goldSaleLive()" /></div>' +
'<div><label class="lbl" for="gs-pay">الدفع</label><select id="gs-pay" class="inp gold-touch" onchange="goldSaleLive()"><option value="cash"' + (goldSale.pay === "cash" ? " selected" : "") + '>💵 كاش — خزينة المحل</option><option value="visa"' + (goldSale.pay === "visa" ? " selected" : "") + '>💳 فيزا</option><option value="transfer"' + (goldSale.pay === "transfer" ? " selected" : "") + '>🏦 تحويل لحساب</option><option value="credit"' + (goldSale.pay === "credit" ? " selected" : "") + '>آجل</option></select></div>' +
(function(){ ensureCollDataS(); var sel = collSelectHtmlS("gs-collacc", goldSale.collAccountId, "حساب المحل اللي استلم (للتحويل/الفيزا)", "goldSaleLive()"); return sel ? "<div>" + sel + "</div>" : ""; })() +
'</div><div id="gs-breakdown" class="gold-breakdown">' + goldSaleBreakdownHtml(goldSaleRead()) + '</div>' +
'<button type="button" class="btn gold2-btn" style="margin-top:12px" onclick="goldSaleConfirmOpen()">مراجعة وتأكيد البيع</button></div>';
return h;
}
function goldBuyInit(){
var st = goldCurrentSettings();
if (!goldBuy.warehouseId && S.warehouses.length) { var gbPoolS = sectorWarehousesS(); goldBuy.warehouseId = (gbPoolS.length ? (gbPoolS.find(function(w){ return w.status !== "done"; }) || gbPoolS[0]) : S.warehouses[0]).id; }
if (!(Number(goldBuy.rate) > 0)){
goldBuy.discountPct = st.buyDiscount;
goldBuy.rate = goldBuyRate(goldBuy.material, goldBuy.karat, st, goldBuy.discountPct);
}
}
function goldBuyMaterial(material){
goldBuy.material = material;
var karats = goldKaratOptions(material);
goldBuy.karat = karats.indexOf(goldBuy.karat) >= 0 ? goldBuy.karat : (karats[0] || "");
goldBuy.rate = goldBuyRate(goldBuy.material, goldBuy.karat, goldCurrentSettings(), goldBuy.discountPct);
render();
}
function goldBuyKarat(k){
goldBuy.karat = String(k);
goldBuy.rate = goldBuyRate(goldBuy.material, goldBuy.karat, goldCurrentSettings(), goldBuy.discountPct);
render();
}
function goldBuyDiscountInput(v){
goldBuy.discountPct = v;
goldBuy.rate = goldBuyRate(goldBuy.material, goldBuy.karat, goldCurrentSettings(), v);
if ($("gb-rate")) $("gb-rate").value = goldBuy.rate;
goldBuyLive();
}
function goldBuyHtml(){
var gate = goldDataGateHtml("🔁 شراء وكسر");
if (gate) return goldHeadHtml("🔁 شراء وكسر", "") + gate;
goldBuyInit();
var showM = hasPerm("viewMoney");
var materials = ["ذهب", "فضة", "بلاتين"];
return goldHeadHtml("🔁 شراء وكسر", "سعر الشراء بيتحسب من سعر البيع ناقص نسبة الخصم، وتقدر تعدّله.") +
'<div class="card"><label class="lbl">الخامة</label><div class="gold-chiprow">' +
materials.map(function(m){ return '<button type="button" class="gold-karat-chip' + (goldBuy.material === m ? " on" : "") + '" onclick="goldBuyMaterial(\'' + m + '\')">' + esc(m) + '</button>'; }).join("") + '</div>' +
'<label class="lbl">العيار</label>' + goldKaratChipsHtml(goldBuy.material, goldBuy.karat, "goldBuyKarat") +
'<div class="gold-form-grid">' +
'<div><label class="lbl" for="gb-gross">الوزن القائم (جم)</label><input id="gb-gross" class="inp gold-touch" type="number" min="0" step="0.01" value="' + esc(goldBuy.gross) + '" oninput="goldBuyLive()" /></div>' +
'<div><label class="lbl" for="gb-stone">وزن الحجر (جم)</label><input id="gb-stone" class="inp gold-touch" type="number" min="0" step="0.01" value="' + esc(goldBuy.stone) + '" oninput="goldBuyLive()" /></div>' +
(showM ? '<div><label class="lbl" for="gb-discountpct">نسبة خصم الشراء ٪</label><input id="gb-discountpct" class="inp gold-touch" type="number" min="0" step="any" value="' + esc(goldBuy.discountPct) + '" oninput="goldBuyDiscountInput(this.value)" /></div>' +
'<div><label class="lbl" for="gb-rate">سعر الشراء للجرام (ج)</label><input id="gb-rate" class="inp gold-touch" type="number" min="0" step="any" value="' + esc(goldBuy.rate) + '" oninput="goldBuyLive()" /></div>' +
'<div><label class="lbl" for="gb-discount">خصم إضافي (ج)</label><input id="gb-discount" class="inp gold-touch" type="number" min="0" step="any" value="' + esc(goldBuy.discount) + '" oninput="goldBuyLive()" /></div>' : "") +
'<div><label class="lbl" for="gb-partykind">نوع الطرف</label><select id="gb-partykind" class="inp gold-touch" onchange="goldBuy.partyKind=this.value;goldBuy.partyId=0;render()"><option value="supplier"' + (goldBuy.partyKind === "supplier" ? " selected" : "") + '>مورد</option><option value="customer"' + (goldBuy.partyKind === "customer" ? " selected" : "") + '>عميل</option></select></div>' +
'<div><label class="lbl" for="gb-party">الطرف</label><select id="gb-party" class="inp gold-touch" onchange="goldBuyLive()">' + goldPartyOptions(goldBuy.partyKind, goldBuy.partyId) + '</select></div>' +
'<div><label class="lbl" for="gb-newname">أو طرف جديد</label><input id="gb-newname" class="inp gold-touch" value="' + esc(goldBuy.newName) + '" placeholder="اسم الطرف" oninput="goldBuyLive()" /></div>' +
'<div><label class="lbl" for="gb-newphone">موبايل الطرف الجديد</label><input id="gb-newphone" class="inp gold-touch" dir="ltr" value="' + esc(goldBuy.newPhone) + '" placeholder="01xxxxxxxxx" oninput="goldBuyLive()" /></div>' +
'<div><label class="lbl" for="gb-pay">الدفع</label><select id="gb-pay" class="inp gold-touch" onchange="goldBuyLive()"><option value="cash"' + (goldBuy.pay === "cash" ? " selected" : "") + '>💵 كاش — من خزينة المحل</option><option value="visa"' + (goldBuy.pay === "visa" ? " selected" : "") + '>💳 فيزا</option><option value="transfer"' + (goldBuy.pay === "transfer" ? " selected" : "") + '>🏦 تحويل من حساب</option><option value="account"' + (goldBuy.pay === "account" ? " selected" : "") + '>خصم من رصيده</option></select></div>' +
'<div><label class="lbl" for="gb-outcome">النتيجة</label><select id="gb-outcome" class="inp gold-touch" onchange="goldBuyLive()"><option value="add"' + (goldBuy.outcome === "add" ? " selected" : "") + '>ضيف للمخزون</option><option value="none"' + (goldBuy.outcome === "none" ? " selected" : "") + '>بدون إضافة للمخزون</option></select></div>' +
'<div><label class="lbl" for="gb-warehouse">المخزن</label><select id="gb-warehouse" class="inp gold-touch" onchange="goldBuyLive()">' +
sectorWarehousesS().map(function(w){ return '<option value="' + w.id + '"' + (Number(goldBuy.warehouseId) === Number(w.id) ? " selected" : "") + '>' + esc(w.name) + '</option>'; }).join("") + '</select></div>' +
'<div><label class="lbl" for="gb-kind">نوع القطعة في المخزون</label><select id="gb-kind" class="inp gold-touch" onchange="goldBuyLive()">' +
GOLD_ITEM_KINDS.map(function(k){ return '<option value="' + esc(k) + '"' + (goldBuy.kind === k ? " selected" : "") + '>' + esc(k) + '</option>'; }).join("") + '</select></div>' +
'<div><label class="lbl" for="gb-name">اسم القطعة (اختياري)</label><input id="gb-name" class="inp gold-touch" value="' + esc(goldBuy.name) + '" placeholder="يتولد تلقائيًا لو فاضي" oninput="goldBuyLive()" /></div>' +
(function(){ ensureCollDataS(); var sel = collSelectHtmlS("gb-collacc", goldBuy.collAccountId, "حساب المحل اللي دفع (للتحويل/الفيزا)", "goldBuyLive()"); return sel ? "<div>" + sel + "</div>" : ""; })() +
'</div><div id="gb-breakdown" class="gold-breakdown"></div>' +
'<button type="button" class="btn gold-touch" style="width:100%;justify-content:center;font-size:18px;margin-top:12px" onclick="goldBuySave()">✅ تسجيل الشراء</button></div>';
}
function goldTagItems(){
return scopedItems().filter(function(i){
if (!goldItemAvailable(i)) return false;
if (goldTagZone && String(i.zone || "") !== goldTagZone) return false;
return true;
});
}
function goldTagToggle(id, checked){
if (checked) goldTagSel[id] = 1; else delete goldTagSel[id];
render();
}
function goldTagSelectZone(){
goldTagItems().forEach(function(i){ goldTagSel[i.id] = 1; });
render();
}
function goldTagHtml(){
var gate = goldDataGateHtml("🏷️ تيكيت الدهب");
if (gate) return goldHeadHtml("🏷️ تيكيت الدهب", "") + gate;
var zones = [];
scopedItems().forEach(function(i){ if (i.zone && zones.indexOf(i.zone) < 0) zones.push(i.zone); });
var items = goldTagItems();
var selected = scopedItems().filter(function(i){ return goldTagSel[i.id] && goldItemAvailable(i); });
return goldHeadHtml("🏷️ تيكيت الدهب", "اختار القطع والمقاس، والمعاينة تحت بنفس شكل الطباعة.") +
'<div class="card"><div class="gold-form-grid">' +
'<div><label class="lbl" for="gt-zone">المنطقة</label><select id="gt-zone" class="inp gold-touch" onchange="goldTagZone=this.value;render()"><option value="">كل المناطق</option>' +
zones.map(function(z){ return '<option value="' + esc(z) + '"' + (goldTagZone === z ? " selected" : "") + '>' + esc(z) + '</option>'; }).join("") + '</select></div>' +
'<div><label class="lbl" for="gt-size">مقاس التيكيت</label><select id="gt-size" class="inp gold-touch" onchange="goldTagSize=this.value;render()">' +
'<option value="38x22"' + (goldTagSize === "38x22" ? " selected" : "") + '>٣٨×٢٢ مم</option>' +
'<option value="50x30"' + (goldTagSize === "50x30" ? " selected" : "") + '>٥٠×٣٠ مم</option>' +
'<option value="60x40"' + (goldTagSize === "60x40" ? " selected" : "") + '>٦٠×٤٠ مم</option></select></div></div>' +
'<div class="rowflex" style="margin-top:10px"><button type="button" class="ghost gold-touch" onclick="goldTagSelectZone()">اختيار كل اللي في المنطقة</button>' +
'<button type="button" class="ghost gold-touch" onclick="goldTagSel={};render()">إلغاء الاختيار</button>' +
'<span class="chip">مختار ' + arCountS(num(selected.length), "قطعة") + '</span></div>' +
'<div class="gold-results" style="margin-top:10px">' +
(items.length ? items.map(function(i){
var m = goldNormMaterial(i.metal_type || "ذهب");
return '<label class="gold-result" style="cursor:pointer"><input type="checkbox" class="big" ' + (goldTagSel[i.id] ? "checked" : "") + ' onchange="goldTagToggle(' + i.id + ',this.checked)" />' +
'<span style="flex:1;min-width:130px"><b>' + esc(i.name) + '</b><span class="small mut" style="display:block">' + esc(m) + (i.karat ? " عيار " + num(Number(i.karat)) : "") + " · " + (Number(i.weight_book_g || 0) > 0 ? num(i.weight_book_g) + " جم" : arCountS(num(i.book_qty), "قطعة") + '') + (i.zone ? " · منطقة " + esc(i.zone) : "") + (Number(i.gold_tag_printed || 0) > 0 ? " · اتطبع قبل كده" : "") + '</span></span>' +
(hasPerm("viewMoney") ? '<b>' + money(goldTagPrice(i)) + '</b>' : "") + '</label>';
}).join("") : '<p class="mut small">مفيش قطع متاحة في الاختيار ده.</p>') + '</div></div>' +
'<div class="card"><h3 style="margin-top:0">👁️ معاينة التيكيتات</h3>' +
(selected.length ? '<div class="gold-tag-sheet">' + selected.slice(0, 24).map(function(i){ return goldTagHtmlFor(i, false); }).join("") + '</div>' +
(selected.length > 24 ? '<p class="small mut">المعاينة عارضة أول ' + num(24) + ' تيكيت، والطباعة هتطبع الـ' + num(selected.length) + ' كلهم.</p>' : "")
: '<p class="mut">اختار قطعة عشان تشوف التيكيت.</p>') +
'<button type="button" class="btn gold-touch" style="width:100%;justify-content:center;margin-top:12px" onclick="goldTagPrint()">🖨️ طباعة التيكيتات المختارة</button></div>';
}
function goldPartyLastMove(partyId){
var moves = goldPartyMoves(partyId);
var docs = shopDocsS.filter(function(d){ return Number(d.party_id) === Number(partyId); });
var pays = shopPaymentsS.filter(function(p){ return Number(p.party_id) === Number(partyId); });
var times = moves.map(function(m){ return Number(m.created_at || 0); })
.concat(docs.map(function(d){ return Number(d.created_at || 0); }))
.concat(pays.map(function(p){ return Number(p.created_at || 0); }));
return times.length ? Math.max.apply(null, times) : 0;
}
function goldMoveKindLabel(kind){
return { purchase: "شراء", settle: "تسوية", return: "مرتجع", adjust: "تعديل" }[kind] || kind;
}
function goldLedgerHtml(){
var gate = goldDataGateHtml("📒 دفتر الموردين");
if (gate) return goldHeadHtml("📒 دفتر الموردين", "") + gate;
var showM = hasPerm("viewMoney");
var parties = shopPartiesS.slice().sort(function(a, b){
return Math.abs(goldPartyGramBalance(b.id)) - Math.abs(goldPartyGramBalance(a.id));
});
var h = goldHeadHtml("📒 دفتر الموردين", "الرصيد بالجرام معادل عيار ٢٤، وجنبه الرصيد النقدي وآخر حركة.");
h += '<div class="card"><h3 style="margin-top:0">الأطراف اللي بتتعامل بالجرام</h3>';
if (!parties.length) h += '<p class="mut">لسه مفيش موردين أو عملاء في الدفتر — ضيف أول طرف من تحت.</p>';
else h += '<div class="tblwrap"><table><thead><tr><th>الاسم</th><th>النوع</th><th>الرصيد بالجرام ٢٤</th>' + (showM ? '<th>الرصيد النقدي</th>' : "") + '<th>آخر حركة</th><th></th></tr></thead><tbody>' +
parties.map(function(p){
var grams = goldPartyGramBalance(p.id);
var last = goldPartyLastMove(p.id);
return '<tr><td><b>' + esc(p.name) + '</b>' + (p.phone ? '<div class="small mut" dir="ltr">' + esc(p.phone) + '</div>' : "") + '</td>' +
'<td>' + (p.kind === "supplier" ? "مورد" : "عميل") + '</td>' +
'<td>' + goldDiffChip(grams, "جم", "علينا له", "لنا عنده") + '</td>' +
(showM ? '<td>' + money(shopBalanceS(p)) + '<div class="small mut">' + (shopBalanceS(p) > 0 ? (p.kind === "supplier" ? "له علينا" : "عليه لنا") : shopBalanceS(p) < 0 ? "رصيد عكسي" : "متطابق") + '</div></td>' : "") +
'<td>' + (last ? esc(fmtDT(last)) : "—") + '</td>' +
'<td><button type="button" class="ghost gold-touch" onclick="goldLedgerParty=' + p.id + ';render()">فتح الدفتر</button></td></tr>';
}).join("") + '</tbody></table></div>';
h += '<div class="gold-form-grid" style="margin-top:12px">' +
'<div><label class="lbl" for="gl-newkind">نوع الطرف الجديد</label><select id="gl-newkind" class="inp gold-touch"><option value="supplier">مورد</option><option value="customer">عميل</option></select></div>' +
'<div><label class="lbl" for="gl-newname">اسم الطرف</label><input id="gl-newname" class="inp gold-touch" placeholder="اسم المورد أو العميل" /></div>' +
'<div><label class="lbl" for="gl-newphone">الموبايل</label><input id="gl-newphone" class="inp gold-touch" dir="ltr" placeholder="01xxxxxxxxx" /></div></div>' +
'<button type="button" class="btn gold-touch" style="margin-top:10px" onclick="goldLedgerAddParty()">➕ إضافة طرف</button></div>';
var party = goldLedgerParty ? shopPartyByIdS(goldLedgerParty) : null;
if (!party) return h;
var moves = goldPartyMoves(party.id);
var gramsBalance = goldPartyGramBalance(party.id);
h += '<div class="card"><div class="rowflex"><div style="flex:1;min-width:160px"><h3 style="margin:0">📒 دفتر «' + esc(party.name) + '»</h3>' +
'<div class="small mut">' + (party.kind === "supplier" ? "مورد" : "عميل") + ' · رصيد الجرام ' + goldDiffChip(gramsBalance, "جم معادل ٢٤", "علينا له", "لنا عنده") +
(showM ? ' · الرصيد النقدي <b>' + money(shopBalanceS(party)) + '</b>' : "") + '</div></div>' +
(party.kind === "supplier" && gramsBalance > 0 ? '<button type="button" class="ghost gold-touch" onclick="goldLedgerWhatsApp(' + party.id + ')">📲 تذكير واتساب</button>' : "") +
'<button type="button" class="ghost gold-touch" onclick="goldLedgerParty=0;render()">إغلاق</button></div>' +
(moves.length ? '<div class="tblwrap" style="margin-top:10px"><table><thead><tr><th>التاريخ</th><th>الحركة</th><th>جرام فعلي</th><th>معادل ٢٤</th><th>العيار</th>' + (showM ? '<th>نقدي</th>' : "") + '<th>ملحوظة</th><th>سجلها</th></tr></thead><tbody>' +
moves.map(function(m){
return '<tr><td>' + esc(fmtDT(m.created_at)) + '</td><td><b>' + esc(goldMoveKindLabel(m.kind)) + '</b></td>' +
'<td>' + goldDiffChip(m.grams_actual, "جم", "داخل", "خارج") + '</td>' +
'<td>' + goldDiffChip(m.grams_24, "جم", "داخل", "خارج") + '</td>' +
'<td>' + (m.karat ? num(Number(m.karat)) : "—") + '</td>' +
(showM ? '<td>' + money(m.cash) + '</td>' : "") +
'<td class="small">' + esc(m.note || "—") + '</td><td class="small">' + esc(m.created_by || "—") + '</td></tr>';
}).join("") + '</tbody></table></div>' : '<p class="mut">لسه مفيش حركات جرام للطرف ده.</p>') +
'<div class="gold-form-grid" style="margin-top:14px">' +
'<div><label class="lbl" for="gl-settle-grams">تسوية بالجرام — معادل عيار ٢٤</label><input id="gl-settle-grams" class="inp gold-touch" type="number" min="0" step="0.001" placeholder="الجرامات اللي هتتسوى" /></div>' +
'<div><label class="lbl" for="gl-settle-karat">عيار الجرامات الفعلية</label><select id="gl-settle-karat" class="inp gold-touch"><option value="">٢٤ / معادل مباشر</option>' +
goldKaratOptions("ذهب").map(function(k){ return '<option value="' + k + '">' + num(Number(k)) + '</option>'; }).join("") + '</select></div>' +
(showM ? '<div><label class="lbl" for="gl-settle-cash">نقدي مع التسوية (اختياري)</label><input id="gl-settle-cash" class="inp gold-touch" type="number" min="0" step="any" /></div>' : "") +
'<div><label class="lbl" for="gl-settle-note">ملحوظة التسوية</label><input id="gl-settle-note" class="inp gold-touch" placeholder="سبب أو مرجع التسوية" /></div></div>' +
'<button type="button" class="btn gold-touch" style="margin-top:10px" onclick="goldLedgerSettleGrams(' + party.id + ')">⚖️ تسوية بالجرام</button>';
if (showM){
h += '<div class="gold-form-grid" style="margin-top:14px">' +
'<div><label class="lbl" for="gl-cash-amount">تسوية نقدية (ج)</label><input id="gl-cash-amount" class="inp gold-touch" type="number" min="0" step="any" /></div>' +
'<div><label class="lbl" for="gl-cash-note">ملحوظة التسوية النقدية</label><input id="gl-cash-note" class="inp gold-touch" /></div>' +
'<div><label class="lbl" for="gl-cash-method">طريقة الدفع</label><select id="gl-cash-method" class="inp gold-touch"><option value="cash">💵 كاش — خزينة المحل</option><option value="visa">💳 فيزا</option><option value="transfer">🏦 تحويل لحساب</option></select></div>' +
(function(){ ensureCollDataS(); var sel = collSelectHtmlS("gl-cash-acc", 0, party.kind === "customer" ? "حساب المحل اللي استلم (للتحويل/الفيزا)" : "حساب المحل اللي دفع (للتحويل/الفيزا)"); return sel ? "<div>" + sel + "</div>" : ""; })() + '</div>' +
'<button type="button" class="ghost gold-touch" style="margin-top:10px" onclick="goldLedgerSettleCash(' + party.id + ')">💵 تسوية نقدية</button>';
}
h += '<div class="gold-form-grid" style="margin-top:14px">' +
'<div><label class="lbl" for="gl-adj-kind">مرتجع / تعديل</label><select id="gl-adj-kind" class="inp gold-touch"><option value="return">مرتجع</option><option value="adjust">تعديل</option></select></div>' +
'<div><label class="lbl" for="gl-adj-grams">الجرامات معادل ٢٤ (+ / −)</label><input id="gl-adj-grams" class="inp gold-touch" type="number" step="0.001" placeholder="السالب بينقّص الرصيد" /></div>' +
'<div><label class="lbl" for="gl-adj-karat">العيار الفعلي</label><select id="gl-adj-karat" class="inp gold-touch"><option value="">٢٤ / معادل مباشر</option>' +
goldKaratOptions("ذهب").map(function(k){ return '<option value="' + k + '">' + num(Number(k)) + '</option>'; }).join("") + '</select></div>' +
'<div><label class="lbl" for="gl-adj-note">سبب المرتجع أو التعديل *</label><input id="gl-adj-note" class="inp gold-touch" /></div></div>' +
'<button type="button" class="ghost gold-touch" style="margin-top:10px" onclick="goldLedgerAdjust(' + party.id + ')">↩️ تسجيل مرتجع / تعديل</button></div>';
return h;
}
function goldCloseHtml(){
var gate = goldDataGateHtml("🧾 تقفيل الوردية");
if (gate) return goldHeadHtml("🧾 تقفيل الوردية", "") + gate;
var showM = hasPerm("viewMoney");
var shift = shopOpenShiftS();
var h = goldHeadHtml("🧾 تقفيل الوردية", "الكاش والوزن بيتقفلوا مع بعض، والفرق في أي واحد لازم سبب.");
if (goldCloseDone){
var done = shopShiftsS.find(function(s){ return Number(s.id) === Number(goldCloseDone); });
if (done){
var doneCashDiff = done.counted_cash != null && done.expected_cash != null ? goldR2(Number(done.counted_cash) - Number(done.expected_cash)) : null;
h += '<div class="card" style="border-color:var(--ok)"><b>✅ اتقفلت الوردية رقم ' + num(done.number) + ' واتسجل محضرها.</b>' +
'<div class="small" style="margin-top:6px">فرق الكاش: ' + (doneCashDiff == null ? "—" : goldMoneyDiffHtml(doneCashDiff)) +
' · فرق الوزن: ' + goldDiffChip(done.gold_diff_g, "جم", "زيادة وزن", "عجز وزن") +
((done.gold_diff_reason || done.diff_reason) ? ' · السبب: ' + esc(done.gold_diff_reason || done.diff_reason) : "") + '</div>' +
'<div class="rowflex" style="margin-top:10px"><button type="button" class="btn gold-touch" onclick="goldPrintShift(' + done.id + ')">🖨️ طباعة محضر تقفيل الوردية</button></div></div>';
}
}
if (!shift){
h += '<div class="card"><h3 style="margin-top:0">🕗 افتح وردية جديدة</h3>' +
'<div class="gold-form-grid">' +
'<div><label class="lbl" for="gc-open-cash">كاش البداية (ج)</label><input id="gc-open-cash" class="inp gold-touch" type="number" min="0" step="any" value="0" /></div>' +
'<div><label class="lbl" for="gc-open-grams">وزن البداية في الخزنة (جم)</label><input id="gc-open-grams" class="inp gold-touch" type="number" min="0" step="0.001" value="0" /></div></div>' +
'<button type="button" class="btn gold-touch" style="margin-top:12px" onclick="goldOpenShift()">🟢 افتح الوردية</button></div>';
var closed = shopShiftsS.filter(function(s){ return !!s.closed_at; }).slice(-5).reverse();
if (closed.length){
h += '<div class="card"><h3 style="margin-top:0">🧾 آخر ورديات اتقفلت</h3>' + closed.map(function(s){
return '<div class="rowflex" style="padding:7px 0;border-bottom:1px solid var(--border)"><span style="flex:1;min-width:140px">وردية رقم ' + num(s.number) +
'<span class="small mut" style="display:block">' + esc(fmtDT(s.opened_at)) + ' · قفّلها ' + esc(s.closed_by || "—") + '</span></span>' +
'<span class="small">فرق وزن ' + goldDiffChip(s.gold_diff_g, "جم", "زيادة", "عجز") + '</span>' +
'<button type="button" class="ghost gold-touch" onclick="goldPrintShift(' + s.id + ')">🖨️ المحضر</button></div>';
}).join("") + '</div>';
}
return h + goldTreasuryHtml();
}
var sum = goldShiftSummary(shift);
function stat(label, value){
return '<div class="kpi"><b>' + value + '</b><span>' + label + '</span></div>';
}
h += '<div class="card"><div class="rowflex"><h3 style="margin:0;flex:1">🟢 وردية رقم ' + num(shift.number) + ' مفتوحة</h3>' +
'<span class="chip">بدأت ' + esc(fmtDT(shift.opened_at)) + '</span>' +
(shift.opened_by ? '<span class="chip">فتحها ' + esc(shift.opened_by) + '</span>' : "") + '</div>' +
'<div class="grid g4" style="margin-top:12px">' +
stat("فواتير بيع", num(sum.salesCount)) +
(showM ? stat("إجمالي المبيعات", money(sum.salesTotal)) + stat("مبيعات كاش — خزينة", money(sum.salesCash)) + stat("مبيعات فيزا", money(sum.salesVisa)) + stat("مبيعات تحويل لحساب", money(sum.salesTransfer)) + stat("مبيعات آجل", money(sum.salesCredit)) + stat("رسوم الفيزا", money(sum.cardFees)) + stat("رصيد خزينة المحل", money(sum.treasuryBalance)) : "") +
stat("مشتريات", num(sum.purchasesCount)) +
(showM ? stat("إجمالي المشتريات", money(sum.purchasesTotal)) + stat("مصروفات", money(sum.expensesTotal)) +
stat("المصنعية المحصلة", money(sum.makingTotal)) + stat("الضريبة المحصلة", money(sum.vatTotal)) : "") +
stat("جرام داخل", num(sum.gramIn) + " جم") +
stat("جرام خارج", num(sum.gramOut) + " جم") +
stat("المتوقع في الخزنة", num(sum.expectedGrams) + " جم") +
(showM ? stat("الكاش المفروض", money(sum.expectedCash)) : "") +
'</div></div>';
h += '<div class="card"><h3 style="margin-top:0">🧾 مصروفات الوردية</h3>' +
(sum.expenses.length ? sum.expenses.map(function(e){
return '<div class="rowflex" style="padding:6px 0;border-bottom:1px solid var(--border)"><span style="flex:1;min-width:130px">' + esc(e.label) +
'<span class="small mut" style="display:block">' + esc(fmtDT(e.created_at)) + ' · ' + esc(e.created_by || "") + '</span></span>' +
(showM ? '<b>' + money(e.amount) + '</b>' : "") +
'<button type="button" class="ghost gold-touch" onclick="goldDeleteExpense(' + e.id + ')" aria-label="حذف مصروف ' + esc(e.label) + '">✕</button></div>';
}).join("") : '<p class="mut small">مفيش مصروفات متسجلة في الوردية دي.</p>') +
'<div class="gold-form-grid" style="margin-top:10px">' +
'<div><label class="lbl" for="gc-exp-label">المصروف</label><input id="gc-exp-label" class="inp gold-touch" placeholder="فكة، مواصلات، صيانة…" /></div>' +
'<div><label class="lbl" for="gc-exp-amount">المبلغ (ج)</label><input id="gc-exp-amount" class="inp gold-touch" type="number" min="0" step="any" /></div></div>' +
'<button type="button" class="ghost gold-touch" style="margin-top:10px" onclick="goldAddExpense()">＋ إضافة مصروف</button></div>';
h += '<div class="card"><h3 style="margin-top:0">⚖️ عدّ واوزن قبل التقفيل</h3><div class="gold-form-grid">' +
'<div><label class="lbl" for="gc-counted-cash">الكاش المعدود (ج)</label><input id="gc-counted-cash" class="inp gold-touch" type="number" min="0" step="any" placeholder="اللي في الدرج فعلًا" oninput="goldCloseLive()" /></div>' +
'<div><label class="lbl" for="gc-counted-grams">الوزن المعدود في الخزنة (جم)</label><input id="gc-counted-grams" class="inp gold-touch" type="number" min="0" step="0.001" placeholder="اللي اتوزن فعلًا" oninput="goldCloseLive()" /></div></div>' +
'<div id="gc-diff"></div>' +
'<button type="button" class="btn gold-touch" style="width:100%;justify-content:center;font-size:18px;margin-top:12px" onclick="goldCloseShift()">🧾 اعتماد تقفيل الوردية</button>' +
'<button type="button" class="ghost gold-touch" style="width:100%;justify-content:center;margin-top:8px" onclick="goldPrintShift(' + shift.id + ')">🖨️ طباعة محضر الوردية الحالي</button></div>';
return h + goldTreasuryHtml();
}
function goldDocsInBounds(bounds){
var from = cairoDayStartMs(bounds.fromDay);
var to = cairoDayStartMs(goldDateAdd(bounds.toDay, 1));
return shopDocsS.filter(function(d){
var t = Number(d.created_at) || 0;
return t >= from && t < to;
});
}
function gold2YdaySt(){
var y = goldDateAdd(todayCairo(), -1);
var row = null;
goldRates.forEach(function(r){ if (r.day === y) row = r; });
return row ? goldSettingsFromRow(row, y) : null;
}
function gold2Chip(label, price, yPrice){
var d = '<span class="d">—</span>';
if (price > 0 && yPrice != null && yPrice > 0){
var diff = goldR2(price - yPrice);
if (diff > 0) d = '<span class="d gold2-up">▲ +' + gold2Num(diff) + '</span>';
else if (diff < 0) d = '<span class="d gold2-dn">▼ ' + gold2Num(diff) + '</span>';
else d = '<span class="d">— 0</span>';
}
return '<div class="gold2-chip"><span class="r1"><span class="k">' + label + '</span>' + d + '</span><span class="p">' + (price > 0 ? gold2Num(price) + ' ج' : "غير متاح") + '</span></div>';
}
function gold2TopHtml(){
goldEnsureData();
var c = S.company;
var st = goldCurrentSettings();
var yst = gold2YdaySt();
var p24 = Number(st.price24 || 0), p21 = goldSellRate("ذهب", "21", st), p18 = goldSellRate("ذهب", "18", st);
var y24 = yst ? Number(yst.price24 || 0) : null;
var y21 = yst ? goldSellRate("ذهب", "21", yst) : null;
var y18 = yst ? goldSellRate("ذهب", "18", yst) : null;
var unread = 0; try { unread = unreadCount(); } catch(e){}
var logo = c.logo_blob_key ? pubUrl("company-logos", c.logo_blob_key) : "icon-512.png";
return '<div class="gold2-topwrap"><div class="gold2-head">' +
'<img src="' + esc(logo) + '" alt="شعار المحل" />' +
'<span class="g2name">' + esc(c.name) + '</span>' +
'<button type="button" class="gold2-bell" onclick="toggleBell()" aria-label="الإشعارات">🔔' + (unread ? '<span class="bdg">' + gold2Num(unread) + '</span>' : "") + '</button></div>' +
'<div class="gold2-strip" role="group" aria-label="أسعار الذهب اليوم">' +
gold2Chip("عيار 24", p24, y24) + gold2Chip("عيار 21", p21, y21) + gold2Chip("عيار 18", p18, y18) +
gold2Chip("الجنيه", p21 > 0 ? goldR2(p21 * 8) : 0, y21 != null && y21 > 0 ? goldR2(y21 * 8) : null) +
'</div></div>';
}
function goldStockCounted(i){ return i.counted_qty != null || i.weight_counted_g != null || i.carat_counted != null; }
function goldStockHtml(){
var gate = goldDataGateHtml("جرد المتجر");
if (gate) return goldHeadHtml("جرد المتجر", "") + gate;
if (!goldInventoryOn()) return goldHeadHtml("جرد المتجر", "") + '<div class="card"><p class="mut" style="font-size:14px">قسم المخازن والجرد مقفول للشركة دي، فجرد المتجر مش متاح.</p></div>';
var all = scopedItems();
var items = all.filter(function(i){ return goldStockFilter === "all" || goldNormMaterial(i.metal_type || "ذهب") === goldStockFilter; });
var counted = all.filter(goldStockCounted).length;
var pct = all.length ? Math.round(counted / all.length * 100) : 0;
var filters = [["all", "الكل"], ["ذهب", "ذهب"], ["فضة", "فضة"], ["ألماظ", "ألماس"]];
var h = goldHeadHtml("جرد المتجر", "دوس على أي قطعة عشان تعدّها من شاشة العدّ — والصح الأخضر معناه إنها اتعدّت خلاص.");
h += '<div class="card"><div class="rowflex"><b style="font-size:16px">' + gold2Num(counted) + " من " + gold2Num(all.length) + '</b><span style="font-size:12px;color:var(--dim)">قطعة اتعدّت</span></div>' +
'<div class="gold2-prog" style="margin-top:8px"><i style="width:' + pct + '%"></i></div></div>';
h += '<div class="gold2-fchips" role="group" aria-label="تصفية بالخامة">' + filters.map(function(f){
return '<button type="button" class="gold2-fchip' + (goldStockFilter === f[0] ? " on" : "") + '" onclick="goldStockFilter=\'' + f[0] + '\';render()" aria-pressed="' + (goldStockFilter === f[0]) + '">' + f[1] + '</button>';
}).join("") + '</div>';
h += items.length ? '<div style="display:flex;flex-direction:column;gap:12px">' + items.map(function(i){
var m = goldNormMaterial(i.metal_type || "ذهب");
var w = goldIsDiamond(m) ? gold2Num(i.carat_weight) + " قيراط" : gold2Num(i.weight_book_g) + " جم";
var done = goldStockCounted(i);
return '<button type="button" class="gold2-row" onclick="openCountItem(' + i.id + ')">' +
'<span class="gold2-check' + (done ? " on" : "") + '" aria-hidden="true">' + (done ? "✓" : "") + '</span>' +
'<span style="flex:1;min-width:0"><b style="font-size:14px;display:block">' + esc(i.name) + '</b>' +
'<span style="font-size:12px;color:var(--dim)">' + esc(m) + (i.karat ? " عيار " + gold2Num(Number(i.karat)) : "") + (done ? " · اتعدّت" : " · لسه ما اتعدّتش") + '</span></span>' +
'<span style="font-size:14px;white-space:nowrap">' + w + '</span>' +
'<span style="font-size:14px;white-space:nowrap">× ' + gold2Num(i.book_qty) + '</span></button>';
}).join("") + '</div>'
: '<div class="card"><p class="mut" style="font-size:14px">مفيش قطع في التصنيف ده.</p></div>';
h += '<div class="gold2-donebar"><button type="button" class="btn gold2-btn" onclick="goldStockDone()">تم الجرد</button></div>';
return h;
}
function goldStockDone(){
var all = scopedItems();
var left = all.filter(function(i){ return !goldStockCounted(i); });
if (left.length){
setMsg(errMsg(new Error("لسه " + arCountS(gold2Num(left.length), "قطعة") + ' ما اتعدّتش من أصل ' + gold2Num(all.length) + " — كمّل عدّهم الأول وبعدين دوس «تم الجرد».")));
return;
}
logAudit("جرد المتجر — قسم الدهب", "اكتمل عدّ " + arCountS(all.length, "صنف") + ' من شاشة جرد المتجر');
goldGo("hub");
setMsg(okMsg("✅ تم الجرد — كل قطع المتجر اتعدّت (" + gold2Num(all.length) + " من " + gold2Num(all.length) + ")."));
}
function goldProfitDay(day){
var from = cairoDayStartMs(day), to = cairoDayStartMs(goldDateAdd(day, 1));
var sales = shopDocsS.filter(function(d){ return d.kind === "sale" && Number(d.created_at) >= from && Number(d.created_at) < to; });
var ids = {}; sales.forEach(function(d){ ids[d.id] = 1; });
var lines = shopLinesS.filter(function(l){ return ids[l.document_id]; });
var vat = goldR2(lines.reduce(function(s, l){ return s + Number(l.vat_amount || 0); }, 0));
var cost = goldR2(lines.reduce(function(s, l){ return s + goldLineCost(l); }, 0));
return {
day: day,
sales: goldR2(sales.reduce(function(s, d){ return s + Number(d.total || 0); }, 0)),
making: goldR2(lines.reduce(function(s, l){ return s + Number(l.making_amount || 0); }, 0)),
service: goldR2(lines.reduce(function(s, l){ return s + Number(l.stamp_amount || 0) + Number(l.vat_amount || 0); }, 0)),
profit: goldR2(lines.reduce(function(s, l){ return s + goldLineTotal(l); }, 0) - vat - cost)
};
}
function goldProfitHtml(){
var gate = goldDataGateHtml("أرباح الذهب");
if (gate) return goldHeadHtml("أرباح الذهب", "") + gate;
var showM = hasPerm("viewMoney");
var h = goldHeadHtml("تقرير أرباح الذهب", "آخر ٧ أيام — من فواتير البيع المسجّلة في القسم.");
if (!showM) return h + '<div class="card"><p class="mut" style="font-size:14px">الأرباح والمبالغ مخفية عن دورك.</p></div>';
var days = [];
for (var i = 6; i >= 0; i--) days.push(goldProfitDay(goldDateAdd(todayCairo(), -i)));
var tot = { sales: 0, making: 0, service: 0, profit: 0 };
days.forEach(function(d){ tot.sales = goldR2(tot.sales + d.sales); tot.making = goldR2(tot.making + d.making); tot.service = goldR2(tot.service + d.service); tot.profit = goldR2(tot.profit + d.profit); });
function mini(label, v){ return '<div class="card" style="text-align:center"><div style="font-size:12px;color:var(--dim)">' + label + '</div><div style="font-size:16px;font-weight:600;margin-top:4px">' + gold2Num(v) + ' ج</div></div>'; }
h += '<div class="card" style="text-align:center"><div style="font-size:12px;color:var(--dim)">ربح آخر ٧ أيام (تقديري)</div>' +
'<div class="gold2-total" style="margin-top:4px">' + gold2Num(tot.profit) + ' ج</div>' +
'<div style="font-size:12px;color:var(--dim);margin-top:4px">المبيعات − الضريبة المحصلة − تكلفة الذهب المسجّلة، من غير إيجار ومرتبات</div></div>';
h += '<div class="gold2-mini3">' + mini("مبيعات الذهب", tot.sales) + mini("المصنعية", tot.making) + mini("الخدمة", tot.service) + '</div>' +
'<p style="font-size:12px;color:var(--dim);margin:0">«الخدمة» هنا هي الدمغة والضريبة المحصلة مع فواتير البيع.</p>';
h += '<div class="card"><div style="font-size:12px;color:var(--dim);margin-bottom:8px">الربح اليومي — آخر ٧ أيام (الأخضر صعود والأحمر هبوط)</div>' + gold2ProfitChartSvg(days) +
'<div class="rowflex" style="justify-content:space-between">' + days.map(function(d){ return '<span style="font-size:12px;color:var(--dim)">' + esc(d.day.slice(5)) + '</span>'; }).join("") + '</div></div>';
return h;
}
function goldAnalyticsHtml(){
var gate = goldDataGateHtml("📈 تحليلات");
if (gate) return goldHeadHtml("📈 تحليلات", "") + gate;
var showM = hasPerm("viewMoney");
var bounds = goldAnalyticsBounds();
var docs = goldDocsInBounds(bounds);
var sales = docs.filter(function(d){ return d.kind === "sale"; });
var purchases = docs.filter(function(d){ return d.kind === "purchase"; });
var saleIds = {}, purchaseIds = {};
sales.forEach(function(d){ saleIds[d.id] = 1; });
purchases.forEach(function(d){ purchaseIds[d.id] = 1; });
var saleLines = shopLinesS.filter(function(l){ return saleIds[l.document_id]; });
var salesTotal = goldR2(sales.reduce(function(s, d){ return s + Number(d.total || 0); }, 0));
var makingTotal = goldR2(saleLines.reduce(function(s, l){ return s + Number(l.making_amount || 0); }, 0));
var stampTotal = goldR2(saleLines.reduce(function(s, l){ return s + Number(l.stamp_amount || 0); }, 0));
var vatTotal = goldR2(saleLines.reduce(function(s, l){ return s + Number(l.vat_amount || 0); }, 0));
var goldCost = goldR2(saleLines.reduce(function(s, l){ return s + goldLineCost(l); }, 0));
var profit = goldR2(saleLines.reduce(function(s, l){ return s + goldLineTotal(l); }, 0) - vatTotal - goldCost);
var pieces = saleLines.length;
var avgPiece = pieces ? goldR2(salesTotal / pieces) : 0;
var scrapPurchases = goldR2(purchases.reduce(function(s, d){ return s + Number(d.total || 0); }, 0));
var visaSales = goldR2(sales.reduce(function(s, d){ return s + (goldPayMethodOf(d) === "visa" ? Number(d.total || 0) : 0); }, 0));
var transferSales = goldR2(sales.reduce(function(s, d){ return s + (goldPayMethodOf(d) === "transfer" ? Number(d.total || 0) : 0); }, 0));
var visaFees = goldR2(docs.reduce(function(s, d){ return s + Number(d.card_fee || 0); }, 0));
function stat(label, value, sub){
return '<div class="kpi"><b>' + value + '</b><span>' + label + (sub ? '<span class="small mut" style="display:block">' + sub + '</span>' : "") + '</span></div>';
}
var h = goldHeadHtml("📈 تحليلات", "أرقام الفترة من فواتير البيع والشراء المسجّلة في قسم الحسابات.");
h += '<div class="card"><div class="rowflex" role="group" aria-label="فترة التحليل">' +
[["today", "اليوم"], ["week", "الأسبوع"], ["month", "الشهر"], ["custom", "من تاريخ لتاريخ"]].map(function(p){
return '<button type="button" class="' + (goldAnalytics.period === p[0] ? "btn" : "ghost") + ' gold-touch" onclick="goldAnalytics.period=\'' + p[0] + '\';render()" aria-pressed="' + (goldAnalytics.period === p[0]) + '">' + p[1] + '</button>';
}).join("") + '<span class="chip">' + esc(bounds.label) + '</span></div>' +
(goldAnalytics.period === "custom" ? '<div class="gold-form-grid" style="margin-top:10px">' +
'<div><label class="lbl" for="ga-from">من تاريخ</label><input id="ga-from" class="inp gold-touch" type="date" value="' + esc(goldAnalytics.from || bounds.fromDay) + '" onchange="goldAnalytics.from=this.value;render()" /></div>' +
'<div><label class="lbl" for="ga-to">إلى تاريخ</label><input id="ga-to" class="inp gold-touch" type="date" value="' + esc(goldAnalytics.to || bounds.toDay) + '" onchange="goldAnalytics.to=this.value;render()" /></div></div>' : "") +
'</div>' + goldDashHtmlS() + '<div class="card"><h3 style="margin-top:0">كل أرقام الفترة</h3><div class="grid g4" style="margin-top:12px">' +
(showM ? stat("المبيعات", money(salesTotal)) + stat("إجمالي المصنعية", money(makingTotal)) +
stat("إجمالي الدمغة", money(stampTotal)) + stat("الضريبة", money(vatTotal)) : "") +
stat("عدد القطع المباعة", num(pieces)) +
(showM ? stat("متوسط سعر القطعة", money(avgPiece)) + stat("مشتريات الكسر", money(scrapPurchases)) + stat("مبيعات فيزا", money(visaSales), "رسومها " + money(visaFees)) + stat("مبيعات تحويل لحساب", money(transferSales)) +
stat("ربح إجمالي تقديري", goldMoneyDiffHtml(profit), "المبيعات − تكلفة الذهب المسجّلة؛ من غير إيجار ومرتبات") : "") +
stat("جرام مباع", num(sales.reduce(function(s, d){ return s + Number(d.gold_total_g || 0); }, 0)) + " جم") +
stat("جرام مشترى", num(purchases.reduce(function(s, d){ return s + Number(d.gold_total_g || 0); }, 0)) + " جم") +
'</div>' +
(showM ? '<p class="small mut">الربح الإجمالي التقديري = إجمالي سطور البيع (' + money(salesTotal) + ') − الضريبة المحصلة (' + money(vatTotal) + ' — بتتورد ومش ربح) − تكلفة الذهب بسعر التكلفة المسجّل (' + money(goldCost) + ')، زي القوائم المالية بالظبط. المصنعية والدمغة داخلة في الربح، ومفيش خصم إيجار أو مرتبات.</p>'
: '<p class="small mut">المبالغ والربح مخفيين عن دورك — الأوزان وعدد القطع بس اللي ظاهرين.</p>') + '</div>';
var byKarat = {};
saleLines.forEach(function(l){
var item = l.item_id ? itemById(l.item_id) : null;
var material = item ? goldNormMaterial(item.metal_type || "ذهب") : "ذهب";
var karat = String(l.gold_karat || (item && item.karat) || "—");
var key = material + "|" + karat;
var g = byKarat[key] || (byKarat[key] = { material: material, karat: karat, pieces: 0, grams: 0, sales: 0, making: 0 });
g.pieces++; g.grams += Number(l.gold_net_g || 0); g.sales += goldLineTotal(l); g.making += Number(l.making_amount || 0);
});
var karatRows = Object.keys(byKarat).map(function(k){ return byKarat[k]; }).sort(function(a, b){ return b.sales - a.sales; });
var maxKaratSales = karatRows.reduce(function(m, r){ return Math.max(m, r.sales); }, 0);
h += '<div class="card"><h3 style="margin-top:0">⚖️ مبيعات حسب العيار</h3>' +
(karatRows.length ? '<div class="tblwrap"><table><thead><tr><th>الخامة / العيار</th><th>قطع</th><th>صافي الجرام</th>' +
(showM ? '<th>المبيعات</th><th>المصنعية</th><th>النسبة</th>' : "") + '</tr></thead><tbody>' +
karatRows.map(function(r){
var pct = maxKaratSales ? Math.round(r.sales / maxKaratSales * 100) : 0;
return '<tr><td><b>' + esc(r.material) + (r.karat !== "—" ? " عيار " + num(Number(r.karat)) : "") + '</b>' +
(showM ? '<div class="bar gold-bar" aria-hidden="true"><i style="width:' + pct + '%"></i></div>' : "") + '</td>' +
'<td>' + num(r.pieces) + '</td><td>' + num(r.grams) + ' جم</td>' +
(showM ? '<td><b>' + money(r.sales) + '</b></td><td>' + money(r.making) + '</td><td>' + num(salesTotal ? goldR2(r.sales / salesTotal * 100) : 0) + '٪</td>' : "") + '</tr>';
}).join("") + '</tbody></table></div>' : '<p class="mut">مفيش مبيعات في الفترة دي.</p>') + '</div>';
var byItem = {};
saleLines.forEach(function(l){
var key = String(l.item_id || l.item_name || "—");
var g = byItem[key] || (byItem[key] = { name: l.item_name || "صنف", pieces: 0, grams: 0, sales: 0, making: 0 });
g.pieces++; g.grams += Number(l.gold_net_g || 0); g.sales += goldLineTotal(l); g.making += Number(l.making_amount || 0);
});
var topItems = Object.keys(byItem).map(function(k){ return byItem[k]; }).sort(function(a, b){ return b.sales - a.sales || b.pieces - a.pieces; }).slice(0, 10);
h += '<div class="card"><h3 style="margin-top:0">🏆 أفضل ١٠ أصناف بيعًا</h3>' +
(topItems.length ? '<div class="tblwrap"><table><thead><tr><th>الصنف</th><th>مرات البيع</th><th>صافي الجرام</th>' +
(showM ? '<th>المبيعات</th><th>المصنعية</th>' : "") + '</tr></thead><tbody>' +
topItems.map(function(r){
return '<tr><td><b>' + esc(r.name) + '</b></td><td>' + num(r.pieces) + '</td><td>' + num(r.grams) + ' جم</td>' +
(showM ? '<td><b>' + money(r.sales) + '</b></td><td>' + money(r.making) + '</td>' : "") + '</tr>';
}).join("") + '</tbody></table></div>' : '<p class="mut">مفيش أصناف اتباعت في الفترة دي.</p>') + '</div>';
var lastSaleByItem = {};
shopLinesS.forEach(function(l){
var d = goldDocById(l.document_id);
if (!d || d.kind !== "sale" || !l.item_id) return;
var t = Number(d.created_at) || 0;
if (!lastSaleByItem[l.item_id] || t > lastSaleByItem[l.item_id]) lastSaleByItem[l.item_id] = t;
});
var staleCutoff = Date.now() - 90 * 86400000;
var stale = scopedItems().filter(function(i){
if (!goldItemAvailable(i)) return false;
var last = lastSaleByItem[i.id] || 0;
return !last || last < staleCutoff;
}).map(function(i){
return { item: i, last: lastSaleByItem[i.id] || 0, grams: goldNet(i, false) || 0, value: goldTagPrice(i) };
}).sort(function(a, b){ return b.value - a.value; }).slice(0, 30);
h += '<div class="card"><h3 style="margin-top:0">🗑️ الأصناف الراكدة</h3>' +
'<p class="small mut">اللي آخر بيع مسجّل لها من أكتر من ٩٠ يوم، أو مفيش لها بيع مسجّل أصلًا في البرنامج — ودي مش بالضرورة راكدة من ٩٠ يوم لو دخلت المخزون قريب.</p>' +
(stale.length ? '<div class="tblwrap"><table><thead><tr><th>الصنف</th><th>آخر بيع مسجّل</th><th>الوزن الصافي</th>' +
(showM ? '<th>قيمة البيع اليوم</th>' : "") + '</tr></thead><tbody>' +
stale.map(function(r){
return '<tr><td><b>' + esc(r.item.name) + '</b><div class="small mut">' + esc(goldNormMaterial(r.item.metal_type || "ذهب")) +
(r.item.karat ? " عيار " + num(Number(r.item.karat)) : "") + '</div></td>' +
'<td>' + (r.last ? esc(fmtD(r.last)) : "لا بيع مسجّل") + '</td><td>' + num(r.grams) + ' جم</td>' +
(showM ? '<td><b>' + money(r.value) + '</b></td>' : "") + '</tr>';
}).join("") + '</tbody></table></div>' : '<p class="mut">مفيش أصناف راكدة حسب البيع المسجّل.</p>') + '</div>';
var gramDays = {};
docs.forEach(function(d){
var day = shopCairoDayS(d.created_at);
var g = gramDays[day] || (gramDays[day] = { day: day, out: 0, inn: 0, adjust: 0 });
if (d.kind === "sale") g.out += Number(d.gold_total_g || 0);
if (d.kind === "purchase") g.inn += Number(d.gold_total_g || 0);
});
var fromMs = cairoDayStartMs(bounds.fromDay), toMs = cairoDayStartMs(goldDateAdd(bounds.toDay, 1));
goldMoves.forEach(function(m){
var t = Number(m.created_at) || 0;
if (m.kind === "purchase" || t < fromMs || t >= toMs) return;
var day = shopCairoDayS(t);
var g = gramDays[day] || (gramDays[day] = { day: day, out: 0, inn: 0, adjust: 0 });
g.adjust += Number(m.grams_actual || 0);
});
var gramRows = Object.keys(gramDays).sort().map(function(k){ return gramDays[k]; }).slice(-31);
h += '<div class="card"><h3 style="margin-top:0">⚖️ حركة الجرام اليومية</h3>' +
(gramRows.length ? '<div class="tblwrap"><table><thead><tr><th>اليوم</th><th>داخل شراء</th><th>خارج بيع</th><th>تسويات وتعديلات</th><th>صافي اليوم</th></tr></thead><tbody>' +
gramRows.map(function(r){
var net = goldR3(r.inn - r.out + r.adjust);
return '<tr><td>' + esc(r.day) + '</td><td>' + num(r.inn) + ' جم</td><td>' + num(r.out) + ' جم</td><td>' +
goldDiffChip(r.adjust, "جم", "داخل", "خارج") + '</td><td>' + goldDiffChip(net, "جم", "زيادة", "نقص") + '</td></tr>';
}).join("") + '</tbody></table></div>' : '<p class="mut">مفيش حركة جرام في الفترة دي.</p>') + '</div>';
if (goldInventoryOn()){
var variance = goldVarianceRows(scopedItems()).slice(0, 20);
h += '<div class="card"><h3 style="margin-top:0">🧮 الفروقات في آخر جرد</h3>' +
(variance.length ? '<div class="tblwrap"><table><thead><tr><th>الصنف</th><th>فرق الوزن</th>' +
(showM ? '<th>قيمة الفرق</th>' : "") + '<th>السبب</th></tr></thead><tbody>' +
variance.map(function(r){
return '<tr><td><b>' + esc(r.i.name) + '</b></td><td>' + goldDiffChip(r.d, r.unit, "زيادة", "عجز") + '</td>' +
(showM ? '<td>' + money(r.val) + '</td>' : "") + '<td class="small">' + esc(r.i.diff_reason || "—") + '</td></tr>';
}).join("") + '</tbody></table></div>' : '<p class="mut">مفيش فروقات وزن في آخر جرد — المعدود مطابق للدفتري.</p>') + '</div>';
} else {
h += '<div class="card"><h3 style="margin-top:0">🧮 الفروقات في آخر جرد</h3><p class="mut">قسم المخازن والجرد مقفول للشركة دي، ففروقات الجرد مش معروضة هنا.</p></div>';
}
ensureCollDataS();
h += '<div class="card"><h3 style="margin-top:0">🏦 التحصيلات حسب الحساب — ' + esc(bounds.label) + '</h3>' + collMigMsgHtmlS() +
'<p class="small mut">كل حساب تحصيل (انستاباي/محفظة/بنك) وصاحبه — شخص أو الشركة أو صاحب المحل — استقبل كام ودفع كام في الفترة.</p>' +
collReportTableHtmlS(collReportDataS(cairoDayStartMs(bounds.fromDay), cairoDayStartMs(goldDateAdd(bounds.toDay, 1)))) +
'<div class="rowflex" style="margin-top:8px"><button type="button" class="ghost gold-touch" onclick="goldCollPdfS()">حفظ PDF</button>' +
'<button type="button" class="ghost gold-touch" onclick="goldCollExcelS()">تصدير Excel</button></div></div>';
return h;
}
function goldSaveHtml(){
var gate = goldDataGateHtml("💡 حاسبة التوفير");
if (gate) return goldHeadHtml("💡 حاسبة التوفير", "") + gate;
var d = goldSaveInitDraft();
var measured = goldMeasuredCountHours();
function field(id, label, value, placeholder){
return '<div><label class="lbl" for="' + id + '">' + label + '</label><input id="' + id + '" class="inp gold-touch" type="number" min="0" step="any" value="' + esc(value) + '" placeholder="' + esc(placeholder || "") + '" oninput="goldSaveLive()" /></div>';
}
return goldHeadHtml("💡 حاسبة التوفير", "رقم التوفير بيطلع من بيانات محلك إنت، مش من وعود تسويقية.") +
'<div class="card"><h3 style="margin-top:0">التوفير المتوقع</h3>' +
'<p class="small mut">الأرقام دي محسوبة من بياناتك إنت، مش من متوسطات عامة.</p>' +
'<div class="gold-form-grid">' +
field("gsv-counts", "عدد الجردات في السنة", d.countsPerYear, "٢") +
field("gsv-before", "متوسط ساعات الجرد قبل البرنامج *", d.beforeHours, "اكتب الرقم اللي كان بيحصل فعلًا") +
field("gsv-team", "عدد أفراد فريق الجرد *", d.teamSize, "عدد اللي بيعدّوا") +
field("gsv-hourcost", "تكلفة الساعة للفرد بالجنيه *", d.hourCost, "تكلفة ساعة الفرد") +
field("gsv-diffvalue", "متوسط قيمة الفرق المكتشف في الجرد بالجنيه (اختياري)", d.diffValue, "لو معروف") +
field("gsv-recovery", "نسبة استرجاع الفروقات ٪ — إدخال يدوي", d.recoveryPct, "صفر لحد ما تقرر نسبة") +
'</div>' +
'<p class="small mut" style="margin-top:10px">ساعات الجرد الحالية: ' +
(measured ? '<b>' + num(measured.hours) + ' ساعة</b> — مقيس من البرنامج من بداية جرد ' + arCountS(num(measured.warehouses), "مخزن") + ' لآخر عدّة مسجّلة فيه.'
: 'لسه مش مقيسة — محتاجة مخزن له وقت بدء جرد وعدّات مسجّلة بعده.') + '</p>' +
'<div id="gsv-result">' + goldSaveResultHtml() + '</div>' +
'<button type="button" class="btn gold-touch" style="margin-top:12px" onclick="goldSaveSettingsSave()">💾 حفظ أرقام الحاسبة</button></div>';
}
