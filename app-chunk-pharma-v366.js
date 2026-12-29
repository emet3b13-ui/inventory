/* Inventory V366 — lazy module chunk: pharma. Extracted verbatim from app-core-v365.js.
   Loaded on demand by loadChunkS() in app-core-v366.js. Do not edit here unless the same change is made in the app source. */
function pharmaIsDemo(){ return !!((typeof LOCAL_DEMO !== "undefined" && LOCAL_DEMO) || (S && S.company && S.company.code === "DEMO")); }
function pharmaDemoChip(){ return pharmaIsDemo() ? ' <span class="pharma-demo-chip">تجريبي</span>' : ""; }
function pharmaExpLabel(expiry){
if (!expiry) return "—";
var p = String(expiry).slice(0, 10).split("-");
return p.length >= 2 ? p[0] + " / " + p[1] : String(expiry);
}
function pharmaOrderKeyS(){ return "inv-pharma-order-" + (S && S.company ? S.company.id : 0); }
function pharmaOrderLoad(){ try { var o = JSON.parse(localStorage.getItem(pharmaOrderKeyS()) || "{}"); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; } catch(e){ return {}; } }
function pharmaOrderSave(o){ try { localStorage.setItem(pharmaOrderKeyS(), JSON.stringify(o)); } catch(e){} }
function pharmaOrderAdd(key, qty){ var o = pharmaOrderLoad(); o[key] = Math.max(1, Math.round(Number(qty) || 1)); pharmaOrderSave(o); }
function pharmaOrderAddUi(repId, qty){
var g = pharmaGroupByRepId(repId);
if (!g) return;
pharmaOrderAdd(g.key, qty);
render();
setMsg(okMsg("🛒 اتضاف «" + g.name + "» للطلبية المقترحة — راجعها من شاشة الطلبية."));
}
function pharmaHeadHtml(){
return '<div class="rowflex" style="margin-bottom:10px"><div style="flex:1;min-width:160px"><div style="font-size:21px;font-weight:900">💊 ' + esc(S.company.name) + '</div>' +
'<div class="small mut">قسم الصيدلية — استلام ودفعات وصلاحيات ونواقص' + (pharmaIsDemo() ? ' · <span class="pharma-demo-chip">وضع تجريبي</span>' : "") + '</div></div>' +
themeBtnHtml("") + '</div>';
}
function pharmaNavHtml(){
var items = [["home", "🏠", "الرئيسية"], ["receive", "📥", "استلام"], ["items", "📦", "الأصناف"], ["short", "⚠️", "نواقص"], ["expiry", "⏰", "صلاحيات"]];
return '<nav class="pharma-nav" aria-label="شاشات قسم الصيدلية">' + items.filter(function(x){ return pharmaCan(x[0]); }).map(function(x){
var on = pharmaView === x[0] || (x[0] === "items" && pharmaView === "item");
return '<button type="button" class="' + (on ? "on" : "") + '" onclick="pharmaGo(\'' + x[0] + '\')" aria-label="' + x[2] + '"><span class="ic" aria-hidden="true">' + x[1] + '</span>' + x[2] + '</button>';
}).join("") + '</nav>';
}
function pharmaModuleHtml(){
if (!pharmacyModuleOn()) return '<div class="card"><h2 style="margin-top:0">💊 قسم الصيدلية</h2><p class="mut">القسم ده للصيدليات بس، أو مقفول للشركة دي من لوحة صاحب التطبيق.</p></div>';
if (!pharmaCan(pharmaView)) pharmaView = "home";
var inner = "";
if (pharmaView === "receive") inner = pharmaReceiveHtml();
else if (pharmaView === "items") inner = pharmaItemsHtml();
else if (pharmaView === "item") inner = pharmaItemHtml();
else if (pharmaView === "short") inner = pharmaShortHtml();
else if (pharmaView === "expiry") inner = pharmaExpiryHtml();
else if (pharmaView === "order") inner = pharmaOrderHtml();
else if (pharmaView === "rx") inner = pharmaRxHtml();
else if (pharmaView === "chronic") inner = pharmaChronicHtml();
else inner = pharmaHomeHtml();
return '<div class="pharma-scope">' + pharmaHeadHtml() + pharmaQuickLinksHtml() + inner + pharmaNavHtml() + '</div>';
}
function pharmaBatchIconColors(st){
if (st.key === "expired" || (st.days != null && st.days <= 30)) return ["var(--danger-soft)", "var(--danger)"];
if (st.days != null && st.days <= 45) return ["var(--warn-soft)", "var(--warn)"];
return ["var(--accent-soft)", "var(--accent)"];
}
function pharmaBatchChipCls(st){ return st.color === "danger" ? "chip danger" : st.color === "warn" ? "chip warn" : st.color === "ok" ? "chip ok" : "chip grey"; }
function pharmaBatchRowHtml(g, b, st, withActions){
var q = Number(b.book_qty) || 0;
var cost = itemCostS(b).cost;
var ic = pharmaBatchIconColors(st);
var h = '<div class="card" style="padding:12px"><div class="rowflex" style="align-items:flex-start"><span class="pharma-batchicon" style="background:' + ic[0] + ';color:' + ic[1] + '">⏰</span>' +
'<div style="flex:1;min-width:160px"><b style="font-size:16.5px">' + esc(g.name) + '</b>' +
'<div class="small mut">دفعة ' + esc(b.batch_no || "—") + ' · صلاحية ' + esc(pharmaExpFull(b.expiry_date)) + '</div>' +
'<div class="rowflex" style="margin-top:5px"><span class="' + pharmaBatchChipCls(st) + '">' + esc(st.label) + '</span>' +
(cost > 0 ? '<b>' + money(Math.round(q * cost * 100) / 100) + '</b>' + pharmaDemoChip() : '<span class="small mut">مفيش سعر شراء مسجّل</span>') + '</div></div>' +
'<div style="text-align:center;min-width:52px"><div style="font-size:21px;font-weight:900">' + num(q) + '</div><div class="small mut">' + esc(g.unit) + '</div></div></div>';
if (withActions && hasPerm("manageItems")){
h += '<div class="rowflex" style="margin-top:10px"><button type="button" class="ghost" style="flex:1" onclick="pharmaReturnPrompt(' + b.id + ')">↩️ مرتجع</button>' +
'<button type="button" class="danger-btn" style="flex:1" onclick="pharmaDestroyPrompt(' + b.id + ')">🗑️ إتلاف</button></div>';
}
return h + '</div>';
}
function pharmaShortCardHtml(g, groups){
var alt = pharmaAlternative(g, groups);
var h = '<div class="card" style="padding:12px"><div class="rowflex" style="align-items:flex-start"><span class="pharma-batchicon" style="background:var(--danger-soft);color:var(--danger)">⚠️</span>' +
'<div style="flex:1;min-width:160px"><b style="font-size:16.5px">' + esc(g.name) + '</b> <span class="chip danger">خلص</span>' +
(g.vital ? ' <span class="chip danger">❤️ حيوي</span>' : "") + (g.fridge ? ' <span class="chip">❄ تلاجة</span>' : "") + (g.controlled ? ' <span class="chip grey">📋 جدول</span>' : "") +
'<div class="small mut">' + (g.sci ? esc(g.sci) + ' · ' : "") + 'الحد الأدنى ' + num(g.minQty) + ' ' + esc(g.unit) + '</div></div>' +
'<div style="text-align:center;min-width:52px"><div style="font-size:21px;font-weight:900">0</div><div class="small mut">' + esc(g.unit) + '</div></div></div>';
if (alt){
h += '<div class="pharma-locked" style="margin-top:10px"><div class="rowflex"><div style="flex:1;min-width:150px"><b>⇄ ' + esc(alt.name) + '</b><div class="small mut">نفس المادة الفعالة · متاح ' + num(alt.availQty) + ' ' + esc(alt.unit) + '</div></div>' +
(alt.price > 0 ? '<b>' + money(alt.price) + '</b>' + pharmaDemoChip() : "") +
'<button type="button" class="btn" onclick="pharmaOrderAddUi(' + alt.repId + ',' + Math.max(1, pharmaSuggestedQty(g)) + ')">ضيف</button></div></div>';
} else {
h += '<div style="margin-top:10px;border:1.5px dashed var(--border);border-radius:12px;padding:10px 12px" class="rowflex"><span class="small" style="flex:1">⚠️ مفيش بديل متاح بنفس المادة الفعالة</span>' +
'<button type="button" class="ghost" onclick="pharmaOrderAddUi(' + g.repId + ',' + Math.max(1, pharmaSuggestedQty(g)) + ')">ضيف للطلبية</button></div>';
}
return h + '</div>';
}
function pharmaHomeHtml(){
var groups = pharmaGroups();
var batches = [];
groups.forEach(function(g){ g.batches.forEach(function(b){ if ((Number(b.book_qty) || 0) > 0) batches.push({ g: g, b: b, st: pharmaBatchStatus(b) }); }); });
var value = groups.reduce(function(s, g){ return s + g.value; }, 0);
var shortGs = groups.filter(function(g){ return g.availQty <= 0; });
var near60 = batches.filter(function(x){ return x.st.days != null && x.st.days >= 0 && x.st.days <= 60; }).sort(function(a, b){ return a.st.days - b.st.days; });
var exp90 = batches.filter(function(x){ return x.st.days != null && x.st.days <= 90; });
var needGs = groups.filter(pharmaNeedsOrder);
var sugValue = needGs.reduce(function(s, g){ return s + pharmaSuggestedQty(g) * g.cost; }, 0);
var lastCount = 0;
scopedItems().forEach(function(i){ if (Number(i.counted_at) > lastCount) lastCount = Number(i.counted_at); });
var h = (screenAllowedS("reports-hub") && isShopBizS() ? '<button type="button" class="btn" style="width:100%;margin-bottom:12px" onclick="hubModeS=\'dash\';hubPreviewS=\'\';goTab(\'reports-hub\')">داشبورد الصيدلية</button>' : "") + '<div class="pharma-hero"><div class="ph-lbl">قيمة المخزون بالتكلفة' + pharmaDemoChip() + '</div>' +
'<div class="ph-val">' + money(Math.round(value * 100) / 100) + '</div>' +
'<div class="ph-sub"><span>أصناف <b>' + num(groups.length) + '</b></span><span>دفعات <b>' + num(batches.length) + '</b></span><span>' + (lastCount ? 'آخر جرد <b>' + esc(fmtD(lastCount)) + '</b>' : 'لسه مفيش جرد مسجّل') + '</span></div></div>';
h += '<div class="pharma-kpis">' +
'<button type="button" class="pharma-kpi" onclick="pharmaGo(\'short\')"><div class="n" style="color:var(--danger)">' + num(shortGs.length) + '<span class="pharma-dot" style="background:var(--danger)"></span></div><div class="t">نواقص<br>خلصت من الرف</div></button>' +
'<button type="button" class="pharma-kpi" onclick="pharmaGo(\'expiry\')"><div class="n" style="color:var(--warn)">' + num(near60.length) + '<span class="pharma-dot" style="background:var(--warn)"></span></div><div class="t">قربت تنتهي<br>خلال 60 يوم</div></button>' +
'<button type="button" class="pharma-kpi" onclick="pharmaGo(\'expiry\')"><div class="n" style="color:var(--accent-deep)">' + num(exp90.length) + '<span class="pharma-dot" style="background:var(--accent-fill, var(--accent))"></span></div><div class="t">صلاحيات<br>خلال 90 يوم</div></button></div>';
h += '<div class="card"><div class="rowflex"><div style="flex:1;min-width:170px"><b style="font-size:17px">🛒 طلبية مقترحة</b>' + pharmaDemoChip() + '<div class="small mut">' + arCountS(num(needGs.length), "صنف") + ' ناقص أو تحت الحد' + (sugValue > 0 ? ' · القيمة التقديرية ' + money(Math.round(sugValue * 100) / 100) : '') + '</div></div>' +
'<button type="button" class="btn" onclick="pharmaGo(\'order\')">راجع الطلبية</button></div></div>';
h += '<div class="rowflex" style="margin:14px 0 8px"><h3 style="margin:0;flex:1">قربت تنتهي</h3>' + (near60.length ? '<button type="button" class="ghost" onclick="pharmaGo(\'expiry\')">الكل (' + num(near60.length) + ')</button>' : "") + '</div>';
h += near60.length ? near60.slice(0, 3).map(function(x){ return pharmaBatchRowHtml(x.g, x.b, x.st, false); }).join("") : '<div class="card"><p class="mut" style="margin:0">مفيش دفعات هتنتهي خلال ٦٠ يوم — الصلاحيات في أمان.</p></div>';
h += '<div class="rowflex" style="margin:14px 0 8px"><h3 style="margin:0;flex:1">نواقص</h3>' + (shortGs.length ? '<button type="button" class="ghost" onclick="pharmaGo(\'short\')">البدائل (' + num(shortGs.filter(function(g){ return !!pharmaAlternative(g, groups); }).length) + ')</button>' : "") + '</div>';
h += shortGs.length ? shortGs.slice(0, 3).map(function(g){ return pharmaShortCardHtml(g, groups); }).join("") : '<div class="card"><p class="mut" style="margin:0">مفيش نواقص — كل الأصناف ليها رصيد متاح.</p></div>';
if (companySettingsS && plusLoadedS && plusForCompanyS === (S.company ? S.company.id : null)){
var chDue = pharmaChronicEntries().map(function(e){ return { e: e, due: pharmaChronicDue(e) }; }).filter(function(x){ return x.due.daysLeft <= 3; }).sort(function(a, b){ return a.due.daysLeft - b.due.daysLeft; });
if (chDue.length) h += '<div class="card" style="border-color:var(--warn);margin-top:12px"><div class="rowflex"><div style="flex:1;min-width:170px"><b style="font-size:17px">🔁 إعادة صرف مزمنة قريبة</b><div class="small mut">' + chDue.slice(0, 3).map(function(x){ return esc(x.e.name) + " — " + esc(x.e.med) + " (" + (x.due.daysLeft < 0 ? "متأخر " + num(-x.due.daysLeft) + " يوم" : x.due.daysLeft === 0 ? "النهاردة" : "فاضل " + num(x.due.daysLeft) + " يوم") + ")"; }).join(" · ") + '</div></div><button type="button" class="btn" onclick="pharmaGo(\'chronic\')">افتح القائمة</button></div></div>';
}
return h;
}
function pharmaItemsHtml(){
var groups = pharmaGroups();
var q = pharmaItemQ.trim().toLowerCase();
var shown = q ? groups.filter(function(g){ return (g.name + " " + g.barcode + " " + g.sci).toLowerCase().indexOf(q) >= 0; }) : groups;
shown = itemSortRowsS(shown, "pharma-items", { item: function(g){ return itemById(g.repId) || g; }, order: function(g){ return Number(g.repId) || 0; }, searchItem: function(g){ return { name:g.name }; }, searchQuery: q });
var h = '<div class="rowflex" style="margin-bottom:10px"><input id="ph-items-q" class="inp" style="flex:1" type="search" placeholder="ابحث بالاسم أو الباركود أو المادة الفعالة…" value="' + esc(pharmaItemQ) + '" oninput="pharmaItemSearch(this.value)" aria-label="بحث في الأصناف" /></div>';
if (shown.length) h += itemSortControlsHtmlS("pharma-items", function(){ render(); });
h += shown.length ? shown.map(function(g){
var near = g.batches.length ? pharmaBatchStatus(g.batches[0]) : null;
return '<button type="button" class="card" style="width:100%;text-align:right;font-family:inherit;color:var(--text);cursor:pointer;padding:12px" onclick="pharmaOpenItem(' + g.repId + ')">' +
'<span class="rowflex" style="align-items:flex-start"><span style="flex:1;min-width:150px"><b style="font-size:16.5px">' + esc(g.name) + '</b>' +
(g.sci ? '<span class="small mut" style="display:block">' + esc(g.sci) + '</span>' : "") +
(g.barcode ? '<span class="small mut" style="display:block">باركود <span dir="ltr">' + esc(g.barcode) + '</span></span>' : "") + '</span>' +
'<span style="text-align:center;min-width:64px"><span style="display:block;font-size:20px;font-weight:900">' + num(g.availQty) + '</span><span class="small mut">' + esc(g.unit) + ' متاح</span></span></span>' +
'<span class="rowflex" style="margin-top:6px"><span class="chip">' + num(g.batches.length) + ' دفعات</span>' +
(g.expiredQty > 0 ? '<span class="chip danger">' + num(g.expiredQty) + ' منتهية</span>' : "") +
(near && near.days != null ? '<span class="' + pharmaBatchChipCls(near) + '">الأقرب: ' + esc(near.label) + '</span>' : "") +
(g.price > 0 ? '<span class="chip">سعر الجمهور ' + money(g.price) + '</span>' : "") + '</span></button>';
}).join("") : '<div class="card"><p class="mut" style="margin:0">مفيش أصناف مطابقة للبحث.</p></div>';
return h;
}
function pharmaItemSearch(v){
pharmaItemQ = v;
var el = $("ph-items-q");
var pos = el && el.selectionStart != null ? el.selectionStart : null;
render();
var el2 = $("ph-items-q");
if (el2){ el2.focus(); try { el2.setSelectionRange(pos, pos); } catch(e){} }
}
function pharmaOpenItem(repId){
var g = pharmaGroupByRepId(repId);
if (!g) return;
pharmaItemKey = g.key;
pharmaView = "item";
tab = "pharmamodule";
render();
window.scrollTo({ top: 0 });
}
function pharmaItemHtml(){
var g = pharmaGroupByKey(pharmaItemKey);
if (!g){ pharmaView = "items"; return pharmaItemsHtml(); }
var margin = g.price > 0 && g.cost > 0 ? Math.round((g.price - g.cost) / g.price * 100) : null;
var h = '<div class="rowflex" style="margin-bottom:10px"><button type="button" class="ghost" onclick="pharmaGo(\'items\')">→ الأصناف</button><span class="spacer"></span><button type="button" class="ghost" onclick="pharmaGo(\'expiry\')">تحويل لصلاحيات</button></div>';
h += '<div class="card"><div class="rowflex" style="align-items:flex-start"><div style="flex:1;min-width:160px"><b style="font-size:19px">💊 ' + esc(g.name) + '</b>' +
(g.sci ? '<div class="small mut">' + esc(g.sci) + '</div>' : "") +
(g.barcode ? '<div class="small mut">باركود <span dir="ltr">' + esc(g.barcode) + '</span></div>' : "") + '</div>' +
(g.price > 0 ? '<div style="text-align:center"><div style="font-size:20px;font-weight:900">' + money(g.price) + '</div><div class="small mut">سعر الجمهور' + pharmaDemoChip() + '</div></div>' : "") + '</div>' +
'<div class="rowflex" style="margin-top:10px;gap:14px"><span><b>' + num(g.batches.length) + '</b> دفعات</span><span><b>' + num(g.availQty) + '</b> ' + esc(g.unit) + ' متاحة</span>' + (g.expiredQty > 0 ? '<span style="color:var(--danger)"><b>' + num(g.expiredQty) + '</b> منتهية</span>' : "") + '</div>' +
'<div class="rowflex" style="margin-top:6px;gap:14px"><span class="small mut">سعر الشراء ' + (g.cost > 0 ? money(g.cost) + pharmaDemoChip() : "—") + '</span>' + (margin != null ? '<span class="small mut">الهامش ' + num(margin) + '٪</span>' : "") + '<span class="small mut">الحد الأدنى ' + num(g.minQty) + '</span><span class="small mut">آخر حركة ' + (g.lastMove ? esc(fmtD(g.lastMove)) : "—") + '</span></div></div>';
h += '<h3 style="margin:14px 0 8px">الدفعات — الأقرب صلاحية الأول</h3>';
h += g.batches.map(function(b){
var st = pharmaBatchStatus(b);
var q = Number(b.book_qty) || 0;
var ic = pharmaBatchIconColors(st);
return '<div class="card" style="padding:12px"><div class="rowflex"><span class="pharma-batchicon" style="background:' + ic[0] + ';color:' + ic[1] + '">📦</span>' +
'<div style="flex:1;min-width:150px"><b>دفعة ' + esc(b.batch_no || "—") + '</b><div class="small mut">صلاحية ' + esc(pharmaExpLabel(b.expiry_date)) + '</div></div>' +
'<span class="' + pharmaBatchChipCls(st) + '">' + esc(st.label) + '</span>' +
'<div style="text-align:center;min-width:52px"><div style="font-size:20px;font-weight:900">' + num(q) + '</div><div class="small mut">' + esc(g.unit) + '</div></div></div></div>';
}).join("");
var expQ = 0, lt90Q = 0, gt90Q = 0, ndQ = 0;
g.batches.forEach(function(b){
var q = Number(b.book_qty) || 0;
if (q <= 0) return;
var d = pharmaDaysLeft(b.expiry_date);
if (d == null) ndQ += q; else if (d < 0) expQ += q; else if (d <= 90) lt90Q += q; else gt90Q += q;
});
var totQ = expQ + lt90Q + gt90Q + ndQ;
function pct(x){ return totQ > 0 ? Math.round(x / totQ * 1000) / 10 : 0; }
h += '<div class="card"><div class="rowflex"><b style="flex:1">توزيع الصلاحيات</b><span class="small mut">' + num(totQ) + ' ' + esc(g.unit) + '</span></div>' +
'<div class="pharma-dist" style="margin-top:8px">' +
(expQ > 0 ? '<i style="width:' + pct(expQ) + '%;background:var(--danger)"></i>' : "") +
(lt90Q > 0 ? '<i style="width:' + pct(lt90Q) + '%;background:var(--warn)"></i>' : "") +
(gt90Q > 0 ? '<i style="width:' + pct(gt90Q) + '%;background:var(--accent-fill, var(--accent))"></i>' : "") +
(ndQ > 0 ? '<i style="width:' + pct(ndQ) + '%;background:#b6c4bd"></i>' : "") + '</div>' +
'<div class="rowflex small mut" style="margin-top:7px;gap:14px"><span>🔴 منتهية ' + num(expQ) + '</span><span>🟠 أقل من 90 يوم ' + num(lt90Q) + '</span><span>🟢 أكثر من 90 يوم ' + num(gt90Q) + '</span>' + (ndQ > 0 ? '<span>⚪ من غير تاريخ ' + num(ndQ) + '</span>' : "") + '</div>' +
'<p class="small mut" style="margin:8px 0 0">ⓘ الترتيب بالأقرب صلاحية (FEFO) عشان الصرف يبدأ بالدفعة اللي هتنتهي الأول.</p></div>';
h += '<div class="rowflex">' + (pharmaCan("receive") ? '<button type="button" class="ghost" style="flex:1;min-height:52px" onclick="pharmaReceiveFor(' + g.repId + ')">📥 استلام دفعة</button>' : "") +
(hasPerm("manageItems") ? '<button type="button" class="btn" style="flex:1;min-height:52px" onclick="pharmaDispensePrompt(' + g.repId + ')">صرف من الأقرب</button>' : "") + '</div>';
return h;
}
function pharmaShortHtml(){
var groups = pharmaGroups();
var shortGs = groups.filter(function(g){ return g.availQty <= 0; }).sort(function(a, b){ return (b.vital ? 1 : 0) - (a.vital ? 1 : 0); });
var withAlt = shortGs.filter(function(g){ return !!pharmaAlternative(g, groups); }).length;
var h = '<div style="background:var(--danger-soft);border:1px solid var(--danger);border-radius:14px;padding:12px 14px;margin-bottom:12px" class="rowflex"><b style="color:var(--danger)">' + num(shortGs.length) + ' نواقص · ' + num(withAlt) + ' ليهم بديل متاح</b><span class="small mut">آخر تحديث ' + esc(new Date().toLocaleTimeString("ar-EG-u-nu-latn", { hour: "numeric", minute: "2-digit" })) + '</span></div>';
h += shortGs.length ? shortGs.map(function(g){ return pharmaShortCardHtml(g, groups); }).join("") : '<div class="card"><p class="mut" style="margin:0">مفيش نواقص دلوقتي — كل الأصناف ليها رصيد متاح على الرف.</p></div>';
h += '<p class="small mut">ⓘ البديل بيتعرض بنفس المادة الفعالة والجرعة (من الاسم العلمي المسجّل في ملف الصنف)، والمتاح بس هو اللي بيظهر.</p>';
h += '<button type="button" class="btn" style="width:100%;min-height:54px;font-size:17px" onclick="pharmaGo(\'order\')">🛒 راجع الطلبية المقترحة (' + num(pharmaOrderRows(groups).length) + ')</button>';
h += '<button type="button" class="btn" style="width:100%;min-height:52px;font-size:16px;margin-top:8px;background:#128C4A;border-color:#128C4A" onclick="pharmaOrderWhatsApp()">📲 ابعت الطلبية للمورد واتساب على طول</button>';
return h;
}
function pharmaExpiryHtml(){
var groups = pharmaGroups();
var rows = [];
groups.forEach(function(g){ g.batches.forEach(function(b){ var q = Number(b.book_qty) || 0; if (q <= 0) return; var st = pharmaBatchStatus(b); if (st.days != null && st.days <= 90) rows.push({ g: g, b: b, st: st }); }); });
rows.sort(function(a, b){ return a.st.days - b.st.days; });
var totalVal = rows.reduce(function(s, x){ return s + (Number(x.b.book_qty) || 0) * itemCostS(x.b).cost; }, 0);
var lt30 = rows.filter(function(x){ return x.st.days < 30; }).length;
var shown = rows.filter(function(x){ return pharmaExpFilter === "all" ? true : pharmaExpFilter === "lt30" ? x.st.days < 30 : x.st.days >= 30; });
var h = '<div style="background:var(--warn-soft);border:1px solid var(--warn);border-radius:14px;padding:14px;margin-bottom:12px"><div class="rowflex"><span style="font-size:24px">⏰</span><div style="flex:1"><b style="font-size:17px">' + num(rows.length) + ' دفعات داخل 90 يوم</b><div class="small mut">قيمة بالتكلفة ' + money(Math.round(totalVal * 100) / 100) + pharmaDemoChip() + ' · مرتبة بالأقرب انتهاءً</div></div></div></div>';
h += '<div class="pharma-seg" role="group" aria-label="تصفية الصلاحيات">' +
'<button type="button" class="' + (pharmaExpFilter === "all" ? "on" : "") + '" onclick="pharmaExpSet(\'all\')">الكل (' + num(rows.length) + ')</button>' +
'<button type="button" class="' + (pharmaExpFilter === "lt30" ? "on" : "") + '" onclick="pharmaExpSet(\'lt30\')">أقل من 30 يوم (' + num(lt30) + ')</button>' +
'<button type="button" class="' + (pharmaExpFilter === "d3090" ? "on" : "") + '" onclick="pharmaExpSet(\'d3090\')">30–90 يوم (' + num(rows.length - lt30) + ')</button></div>';
h += shown.length ? shown.map(function(x){ return pharmaBatchRowHtml(x.g, x.b, x.st, true); }).join("") : '<div class="card"><p class="mut" style="margin:0">مفيش دفعات في النطاق ده.</p></div>';
h += '<p class="small mut">ⓘ المرتجع بيتصفّر رصيد الدفعة وبيتسجل حركته، والإتلاف بيتصفّر وبيتسجل بمحضر رسمي في سجل التدقيق.</p>';
return h;
}
function pharmaExpSet(f){ pharmaExpFilter = f; render(); }
function pharmaReturnPrompt(id){
var b = pharmaBatchById(id);
if (!b) return;
var q = Number(b.book_qty) || 0;
openModal('<h3 style="margin-top:0">↩️ مرتجع للمورد</h3><p>هرجّع دفعة <b dir="ltr">' + esc(b.batch_no || "—") + '</b> من «' + esc(b.name) + '» كلها للمورد؟ الكمية <b>' + num(q) + ' ' + esc(b.unit || "علبة") + '</b> وقيمتها بالتكلفة <b>' + money(Math.round(q * itemCostS(b).cost * 100) / 100) + '</b>. رصيد الدفعة هيبقى صفر والحركة هتتسجل في حركات المخزون والسجل.</p><div class="rowflex"><button type="button" class="btn" onclick="pharmaReturnDo(' + b.id + ')">↩️ تأكيد المرتجع</button><button type="button" class="ghost" onclick="closeModal()">إلغاء</button></div>');
}
function pharmaDestroyPrompt(id){
var b = pharmaBatchById(id);
if (!b) return;
var q = Number(b.book_qty) || 0;
openModal('<h3 style="margin-top:0">🗑️ إتلاف بمحضر</h3><p>إتلاف دفعة <b dir="ltr">' + esc(b.batch_no || "—") + '</b> من «' + esc(b.name) + '» — الكمية <b>' + num(q) + ' ' + esc(b.unit || "علبة") + '</b>، صلاحية ' + esc(pharmaExpFull(b.expiry_date)) + '، وقيمتها بالتكلفة <b>' + money(Math.round(q * itemCostS(b).cost * 100) / 100) + '</b>. رصيد الدفعة هيتصفّر والإتلاف هيتسجل بمحضر رسمي في سجل التدقيق.</p>' +
'<label class="lbl" for="ph-destroy-reason">سبب الإتلاف</label><input id="ph-destroy-reason" class="inp" placeholder="انتهاء الصلاحية / تلف في التخزين…" maxlength="200" />' +
'<div class="rowflex" style="margin-top:12px"><button type="button" class="btn" onclick="pharmaDestroyDo(' + b.id + ')">🗑️ تأكيد الإتلاف وإصدار المحضر</button><button type="button" class="ghost" onclick="closeModal()">إلغاء</button></div>');
}
function pharmaRecvFind(){
var code = String(pharmaRecv.barcode || "").trim();
if (!code){ setMsg(errMsg(new Error("اكتب الباركود الأول أو امسحه بالكاميرا."))); return; }
pharmaScanFill(code);
}
function pharmaRecvSet(field, v){ pharmaRecv[field] = v; pharmaRecvLive(); }
function pharmaRecvQty(d){ pharmaRecv.qty = Math.max(1, (Number(pharmaRecv.qty) || 1) + d); render(); }
function pharmaRecvLive(){
var t = $("ph-rec-total");
if (t) t.textContent = money(Math.round((Number(pharmaRecv.qty) || 0) * (Number(pharmaRecv.cost) || 0) * 100) / 100);
var bal = $("ph-rec-balance");
var g = pharmaRecv.groupKey ? pharmaGroupByKey(pharmaRecv.groupKey) : null;
if (bal && g) bal.textContent = "رصيد الصنف دلوقتي " + num(g.totalQty) + " " + g.unit + " — بعد التأكيد يبقى " + num(g.totalQty + (Number(pharmaRecv.qty) || 0)) + (g.minQty > 0 ? " · الحد الأدنى " + num(g.minQty) : "");
}
function pharmaReceiveHtml(){
var g = pharmaRecv.groupKey ? pharmaGroupByKey(pharmaRecv.groupKey) : null;
var h = '<div class="pharma-scanbox"><div class="rowflex"><span class="pharma-batchicon" style="background:var(--accent-soft);color:var(--accent)">🏷️</span>' +
'<div style="flex:1;min-width:150px"><b style="font-size:17px">امسح باركود العلبة</b>' +
'<div class="small mut">' + (pharmaRecv.lastScan ? 'آخر مسح: ' + (g ? esc(g.name) + ' · ' : '') + '<span dir="ltr">' + esc(pharmaRecv.lastScan) + '</span>' : 'أو اكتب الباركود يدويًا ودوس بحث') + '</div></div>' +
'<button type="button" class="btn" onclick="openScanner(\'pharma\')">📷 مسح</button></div>' +
'<div class="rowflex" style="margin-top:10px"><input id="ph-rec-barcode" class="inp" style="flex:1" dir="ltr" inputmode="numeric" placeholder="622…" value="' + esc(pharmaRecv.barcode) + '" oninput="pharmaRecv.barcode=this.value" aria-label="باركود العلبة" /><button type="button" class="ghost" onclick="pharmaRecvFind()">🔍 بحث</button></div></div>';
if (!g && !pharmaRecv.barcode){
h += '<div class="card"><p class="mut" style="margin:0">امسح باركود العلبة أو اكتبه عشان نجيب ملف الصنف: سعر الجمهور بييجي من الملف مقفول، وإنت بتكتب الدفعة والصلاحية والكمية وسعر الشراء والمورد والفاتورة بس.</p></div>';
return h;
}
h += '<div class="card"><h3 style="margin-top:0">الصنف</h3>';
if (g){
h += '<div class="pharma-locked"><div class="rowflex"><b style="flex:1;font-size:17px">🔒 ' + esc(g.name) + '</b><span class="chip ok">من الباركود</span></div>' +
(g.sci ? '<div class="small mut">' + esc(g.sci) + '</div>' : "") + '</div>';
} else {
h += '<label class="lbl" for="ph-rec-newname">اسم الصنف الجديد</label><input id="ph-rec-newname" class="inp" value="' + esc(pharmaRecv.newName) + '" oninput="pharmaRecv.newName=this.value" placeholder="مثال: بنادول إكسترا 24 قرص" maxlength="160" />' +
'<label class="lbl" for="ph-rec-newsci">المادة الفعالة والجرعة</label><input id="ph-rec-newsci" class="inp" value="' + esc(pharmaRecv.newSci) + '" oninput="pharmaRecv.newSci=this.value" placeholder="مثال: باراسيتامول 500 مجم" maxlength="160" />' +
'<div class="gold-form-grid"><div><label class="lbl" for="ph-rec-newprice">سعر الجمهور (ج)</label><input id="ph-rec-newprice" class="inp" type="number" min="0" step="any" value="' + esc(pharmaRecv.newPrice) + '" oninput="pharmaRecv.newPrice=this.value" /></div>' +
'<div><label class="lbl" for="ph-rec-newunit">الوحدة</label><input id="ph-rec-newunit" class="inp" value="' + esc(pharmaRecv.newUnit) + '" oninput="pharmaRecv.newUnit=this.value" maxlength="30" /></div></div>' +
'<p class="small mut">الصنف ده جديد على الصيدلية — البيانات دي هتعمل له ملف، ومن الاستلام الجاي سعر الجمهور هييجي منه مقفول.</p>';
}
var mOpts = "";
for (var mm = 1; mm <= 12; mm++) mOpts += '<option value="' + mm + '"' + (Number(pharmaRecv.expM) === mm ? " selected" : "") + '>' + mm + '</option>';
var yOpts = "";
var cy = Number(todayCairo().slice(0, 4)) || 2026;
for (var yy = cy; yy <= cy + 8; yy++) yOpts += '<option value="' + yy + '"' + (Number(pharmaRecv.expY) === yy ? " selected" : "") + '>' + yy + '</option>';
h += '<div class="gold-form-grid" style="margin-top:12px">' +
'<div><label class="lbl" for="ph-rec-batch">رقم الدفعة</label><input id="ph-rec-batch" class="inp" dir="ltr" value="' + esc(pharmaRecv.batch) + '" oninput="pharmaRecvSet(\'batch\',this.value)" placeholder="B-2451" maxlength="60" /></div>' +
'<div><label class="lbl">الصلاحية (شهر / سنة)</label><div class="rowflex"><select id="ph-rec-expm" class="inp" style="flex:1" onchange="pharmaRecvSet(\'expM\',this.value)" aria-label="شهر الصلاحية"><option value="">شهر</option>' + mOpts + '</select><select id="ph-rec-expy" class="inp" style="flex:1" onchange="pharmaRecvSet(\'expY\',this.value)" aria-label="سنة الصلاحية"><option value="">سنة</option>' + yOpts + '</select></div></div>' +
'<div><label class="lbl">الكمية (علبة)</label><div class="pharma-stepper"><button type="button" onclick="pharmaRecvQty(-1)" aria-label="إنقاص الكمية">−</button><input id="ph-rec-qty" type="number" min="1" step="1" value="' + esc(pharmaRecv.qty) + '" oninput="pharmaRecvSet(\'qty\',this.value)" aria-label="كمية الاستلام" /><button type="button" onclick="pharmaRecvQty(1)" aria-label="زيادة الكمية">+</button></div></div>' +
'<div><label class="lbl" for="ph-rec-cost">سعر الشراء (ج)</label><input id="ph-rec-cost" class="inp" type="number" min="0" step="any" value="' + esc(pharmaRecv.cost) + '" oninput="pharmaRecvSet(\'cost\',this.value)" /></div></div>';
if (g){
h += '<label class="lbl" style="margin-top:10px">سعر الجمهور</label><div class="pharma-locked"><div class="rowflex"><b style="font-size:17px">🔒 ' + money(g.price) + '</b><span class="chip ok">من ملف الصنف</span></div></div>' +
'<p class="small mut">ⓘ سعر الجمهور بييجي من ملف الصنف ومش بيتحرر في شاشة الاستلام.</p>';
}
h += '</div>';
h += '<div class="card"><h3 style="margin-top:0">المورد</h3><div class="gold-form-grid">' +
'<div><label class="lbl" for="ph-rec-supplier">اسم المورد</label><input id="ph-rec-supplier" class="inp" value="' + esc(pharmaRecv.supplier) + '" oninput="pharmaRecvSet(\'supplier\',this.value)" placeholder="مثال: ابن سينا فارما" maxlength="120" /></div>' +
'<div><label class="lbl" for="ph-rec-invoice">رقم الفاتورة</label><input id="ph-rec-invoice" class="inp" dir="ltr" value="' + esc(pharmaRecv.invoice) + '" oninput="pharmaRecvSet(\'invoice\',this.value)" placeholder="8814 / 2026" maxlength="60" /></div></div>' +
(g ? '<p class="small mut" id="ph-rec-balance">رصيد الصنف دلوقتي ' + num(g.totalQty) + ' ' + esc(g.unit) + (g.minQty > 0 ? ' · الحد الأدنى ' + num(g.minQty) : '') + '</p>' : "") + '</div>';
h += '<div class="card" style="background:var(--accent-soft)"><div class="rowflex"><b style="flex:1;font-size:17px">إجمالي الفاتورة' + pharmaDemoChip() + '</b><b id="ph-rec-total" style="font-size:20px">' + money(Math.round((Number(pharmaRecv.qty) || 0) * (Number(pharmaRecv.cost) || 0) * 100) / 100) + '</b></div></div>';
h += '<button type="button" class="btn" style="width:100%;min-height:56px;font-size:18px" onclick="pharmaReceiveConfirm()">✓ تأكيد الاستلام</button>';
return h;
}
function pharmaOrderRows(groups){
var manual = pharmaOrderLoad();
var rows = [], seen = {};
groups.forEach(function(g){
if (pharmaNeedsOrder(g)){
rows.push({ g: g, qty: manual[g.key] != null ? Number(manual[g.key]) : pharmaSuggestedQty(g), manual: manual[g.key] != null });
seen[g.key] = 1;
}
});
groups.forEach(function(g){
if (!seen[g.key] && manual[g.key] != null && Number(manual[g.key]) > 0) rows.push({ g: g, qty: Number(manual[g.key]), manual: true });
});
return rows;
}
function pharmaOrderHtml(){
var groups = pharmaGroups();
var rows = pharmaOrderRows(groups);
var total = rows.reduce(function(s, r){ return s + (Number(r.qty) || 0) * r.g.cost; }, 0);
var h = '<div class="card"><h3 style="margin-top:0">🛒 الطلبية المقترحة' + pharmaDemoChip() + '</h3><p class="small mut" style="margin:0">الأصناف الناقصة أو اللي وصلت للحد الأدنى — الكمية المقترحة بتكمّل الرصيد لضعف الحد الأدنى، وتقدر تعدّل أي كمية أو تحذف صنف من الطلبية (حط كميته صفر).</p></div>';
h += rows.length ? rows.map(function(r){
return '<div class="card" style="padding:12px"><div class="rowflex"><div style="flex:1;min-width:140px"><b>' + esc(r.g.name) + '</b>' +
'<div class="small mut">المتاح ' + num(r.g.availQty) + ' · الحد الأدنى ' + num(r.g.minQty) + (r.manual ? ' · كمية معدّلة يدويًا' : '') + (r.g.cost > 0 ? ' · سعر الشراء ' + money(r.g.cost) : '') + '</div></div>' +
'<label class="small mut" for="ph-ord-' + r.g.repId + '">الكمية</label><input id="ph-ord-' + r.g.repId + '" class="inp" style="width:84px" type="number" min="0" step="1" value="' + esc(r.qty) + '" onchange="pharmaOrderSetQty(' + r.g.repId + ',this.value)" />' +
'<b style="min-width:86px;text-align:left">' + money(Math.round((Number(r.qty) || 0) * r.g.cost * 100) / 100) + '</b>' +
'<button type="button" class="ghost" onclick="pharmaOrderRemove(' + r.g.repId + ')" aria-label="حذف ' + esc(r.g.name) + ' من الطلبية">🗑️</button></div></div>';
}).join("") : '<div class="card"><p class="mut" style="margin:0">الطلبية فاضية — مفيش أصناف ناقصة أو تحت الحد دلوقتي.</p></div>';
h += '<div class="card" style="background:var(--accent-soft)"><div class="rowflex"><b style="flex:1;font-size:17px">إجمالي الطلبية التقديري</b><b style="font-size:20px">' + money(Math.round(total * 100) / 100) + '</b></div></div>';
h += '<div class="rowflex"><button type="button" class="ghost" style="flex:1" onclick="pharmaPrintOrder()">🖨️ طباعة الطلبية</button><button type="button" class="ghost" style="flex:1" onclick="pharmaOrderClear()">مسح التعديلات اليدوية</button></div>';
h += '<div class="card"><div class="rowflex"><div style="flex:1;min-width:170px"><label class="lbl" for="ph-sup-phone">رقم واتساب المورد</label><input id="ph-sup-phone" class="inp" dir="ltr" inputmode="tel" placeholder="01xxxxxxxxx" value="' + esc(pharmaSupplierGet()) + '" onchange="pharmaSupplierSet(this.value)" /></div>' +
'<button type="button" class="btn" style="background:#128C4A;border-color:#128C4A;min-height:52px" onclick="pharmaOrderWhatsApp()">📲 ابعت الطلبية للمورد واتساب</button></div>' +
'<p class="small mut" style="margin:6px 0 0">الرقم بيتخزن على الجهاز ده بس. من غير رقم، واتساب هيفتح وتختار المورد من جهات اتصالك — الرسالة جاهزة ببنود الطلبية وكمياتها وإجماليها التقديري.</p></div>';
return h;
}
function pharmaOrderSetQty(repId, v){
var g = pharmaGroupByRepId(repId);
if (!g) return;
var o = pharmaOrderLoad();
o[g.key] = Math.max(0, Math.floor(Number(v) || 0));
pharmaOrderSave(o);
render();
}
function pharmaOrderRemove(repId){
var g = pharmaGroupByRepId(repId);
if (!g) return;
var o = pharmaOrderLoad();
if (pharmaNeedsOrder(g)) o[g.key] = 0; else delete o[g.key];
pharmaOrderSave(o);
render();
}
function pharmaOrderClear(){
pharmaOrderSave({});
render();
setMsg(okMsg("اتمسحت التعديلات اليدوية من الطلبية — المقترحات التلقائية من النواقص لسه موجودة."));
}
function pharmaPrintOrder(){
var groups = pharmaGroups();
var rows = pharmaOrderRows(groups).filter(function(r){ return (Number(r.qty) || 0) > 0; });
var pa = $("printarea");
if (!pa) return;
var total = 0;
var trs = rows.map(function(r){
var lt = Math.round((Number(r.qty) || 0) * r.g.cost * 100) / 100;
total += lt;
return '<tr><td style="border:1px solid #555;padding:6px">' + esc(r.g.name) + '</td><td style="border:1px solid #555;padding:6px">' + num(r.g.availQty) + '</td><td style="border:1px solid #555;padding:6px">' + num(r.qty) + '</td><td style="border:1px solid #555;padding:6px">' + money(r.g.cost) + '</td><td style="border:1px solid #555;padding:6px">' + money(lt) + '</td></tr>';
}).join("");
var ppHtml = '<div style="color:#000"><h2 style="margin:0">🛒 طلبية مقترحة — ' + esc(S.company.name) + '</h2><p style="color:#333">التاريخ: ' + esc(fmtD(Date.now())) + (pharmaIsDemo() ? ' · بيانات تجريبية' : '') + '</p>' +
'<table style="width:100%;border-collapse:collapse"><thead><tr><th style="border:1px solid #555;padding:6px;text-align:right">الصنف</th><th style="border:1px solid #555;padding:6px;text-align:right">المتاح</th><th style="border:1px solid #555;padding:6px;text-align:right">المطلوب</th><th style="border:1px solid #555;padding:6px;text-align:right">سعر الشراء</th><th style="border:1px solid #555;padding:6px;text-align:right">الإجمالي</th></tr></thead><tbody>' + (trs || '<tr><td colspan="5" style="border:1px solid #555;padding:6px">الطلبية فاضية</td></tr>') + '</tbody></table>' +
'<p style="font-size:17px"><b>إجمالي الطلبية التقديري: ' + money(Math.round(total * 100) / 100) + '</b></p></div>';
printPaperS(wrapOldPaperS(ppHtml, "طلبية أدوية", "", ["الصيدلي", "المورد"]));
}
function pharmaQuickLinksHtml(){
var h = '<div class="rowflex" style="margin-bottom:10px">';
if (pharmaCan("rx")){
var nNew = pharmaRxRows ? pharmaRxRows.filter(function(r){ return r.status === "new"; }).length : null;
h += '<button type="button" class="ghost" style="flex:1" onclick="pharmaGo(\'rx\')">📸 طلبات الروشتات' + (nNew ? ' <span class="chip warn">' + num(nNew) + ' جديد</span>' : "") + '</button>';
}
if (pharmaCan("chronic")){
var due = null;
if (companySettingsS && plusLoadedS && plusForCompanyS === (S.company ? S.company.id : null)){
due = pharmaChronicEntries().filter(function(e){ return pharmaChronicDue(e).daysLeft <= 0; }).length;
}
h += '<button type="button" class="ghost" style="flex:1" onclick="pharmaGo(\'chronic\')">🔁 إعادة صرف مزمنة' + (due ? ' <span class="chip warn">' + num(due) + ' مستحق</span>' : "") + '</button>';
}
return h + '</div>';
}
function pharmaRxHtml(){
if (pharmaRxRows === null){ pharmaRxLoad(); return '<div class="card"><p class="mut" style="margin:0">⏳ جارٍ تحميل طلبات الروشتات…</p></div>'; }
var h = '<div class="card"><h3 style="margin-top:0">📸 طلبات الروشتات' + pharmaDemoChip() + '</h3><p class="small mut" style="margin:0">العملاء بيبعتوا صورة الروشتة من صفحة عملاء الصيدلية — راجع الصورة ورد عليهم بالسعر والبديل المتاح، والرد بيظهر للعميل في «طلباتي» على صفحته.</p></div>';
if (pharmaRxMig) h += '<div class="card"><p class="err" style="margin:0">تعذّر تحميل الطلبات — غالبًا جزء من الخادم لسه مش متفعّل. كلّم الدعم يفعّله وبعدين جرّب تاني.</p></div>';
if (!pharmaRxRows.length) return h + '<div class="card"><p class="mut" style="margin:0">مفيش طلبات روشتات وصلت لحد دلوقتي — أول ما عميل يبعت روشتة من صفحة الصيدلية هتظهر هنا.</p></div>';
h += pharmaRxRows.map(function(r){
var st = r.status === "replied" ? '<span class="chip ok">💬 اترد عليه</span>' : r.status === "done" ? '<span class="chip ok">✅ تم</span>' : '<span class="chip warn">🆕 جديد</span>';
var wa = String(r.phone || "").replace(/[^0-9]/g, "");
return '<div class="card"><div class="rowflex"><b style="flex:1;min-width:130px">' + esc(r.name || "عميل") + '</b>' + st + '<span class="small mut">#' + esc(r.id) + ' · ' + esc(fmtDT(r.created_at)) + '</span></div>' +
'<div class="small mut">' + (r.phone ? '📱 <span dir="ltr">' + esc(r.phone) + '</span>' : "") + (r.cust_company ? ' · ' + esc(r.cust_company) : "") + (r.handled_by ? ' · اتعامل معاه ' + esc(r.handled_by) : "") + '</div>' +
(r.photo_data ? '<img src="' + r.photo_data + '" alt="صورة روشتة العميل ' + esc(r.name || "") + '" style="width:100%;max-height:340px;object-fit:contain;border-radius:12px;border:1px solid var(--border);margin-top:8px" />' : '<p class="small mut" style="margin-top:8px">الطلب ده وصل من غير صورة (النص اللي تحت هو اللي العميل كتبه).</p>') +
(r.message ? '<p class="small" style="margin:8px 0 0;line-height:1.8">📝 ' + esc(r.message) + '</p>' : "") +
(r.reply ? '<div class="small" style="margin-top:8px;background:var(--accent-soft);border-radius:10px;padding:8px 10px;line-height:1.8">💬 <b>ردك الحالي:</b> ' + esc(r.reply) + '</div>' : "") +
(r.status !== "done" ? '<label class="lbl" for="ph-rx-reply-' + r.id + '">' + (r.reply ? "تعديل الرد" : "ردك على العميل — السعر والبديل") + '</label><textarea id="ph-rx-reply-' + r.id + '" class="inp" rows="2" placeholder="مثال: الروشتة متاحة — الإجمالي ٢٤٠ ج. صنف كذا مش متاح وبديله بنفس المادة الفعالة كذا بسعر كذا.">' + esc(r.reply || "") + '</textarea>' +
'<div class="rowflex" style="margin-top:8px"><button type="button" class="btn" onclick="pharmaRxReply(' + r.id + ')">📤 إرسال الرد للعميل</button>' +
(wa ? '<a class="ghost" style="text-decoration:none" href="https://wa.me/' + wa + '?text=' + encodeURIComponent("أهلًا " + (r.name || "") + "، معاك " + S.company.name + " بخصوص روشتتك اللي بعتها لنا.") + '" target="_blank" rel="noopener noreferrer" rel="noreferrer">💬 واتساب العميل</a>' : "") +
'<button type="button" class="ghost" onclick="pharmaRxDone(' + r.id + ')">✅ تم التعامل</button></div>' : "") +
'</div>';
}).join("");
return h;
}
function pharmaChronicHtml(){
if (!(companySettingsS && plusLoadedS && plusForCompanyS === (S.company ? S.company.id : null))){
ensurePlusDataS();
setTimeout(function(){ if (tab === "pharmamodule" && pharmaView === "chronic") render(); }, 900);
return '<div class="card"><p class="mut" style="margin:0">⏳ جارٍ تحميل قائمة الأدوية المزمنة…</p></div>';
}
var entries = pharmaChronicEntries().map(function(e){ return { e: e, due: pharmaChronicDue(e) }; }).sort(function(a, b){ return a.due.daysLeft - b.due.daysLeft; });
var groups = pharmaGroups();
var h = '<div class="card"><h3 style="margin-top:0">🔁 أدوية مزمنة — تذكير إعادة الصرف' + pharmaDemoChip() + '</h3><p class="small mut" style="margin:0">سجّل عملاء الأدوية المزمنة ومواعيد إعادة صرفهم — المستحق بيبان هنا وفي الرئيسية، وبدوسة واحدة تبعت للعميل تذكير واتساب أو تعلّم إنه صرف النهاردة.</p></div>';
h += '<div class="card"><h3 style="margin-top:0">➕ عميل مزمن جديد</h3><div class="gold-form-grid">' +
'<div><label class="lbl" for="ph-ch-name">اسم العميل *</label><input id="ph-ch-name" class="inp" value="' + esc(pharmaChronicForm.name) + '" oninput="pharmaChronicForm.name=this.value" maxlength="80" /></div>' +
'<div><label class="lbl" for="ph-ch-phone">موبايل العميل (للتذكير واتساب)</label><input id="ph-ch-phone" class="inp" dir="ltr" inputmode="tel" value="' + esc(pharmaChronicForm.phone) + '" oninput="pharmaChronicForm.phone=this.value" maxlength="20" /></div>' +
'<div><label class="lbl" for="ph-ch-med">الدواء *</label><input id="ph-ch-med" class="inp" list="ph-ch-meds" value="' + esc(pharmaChronicForm.med) + '" oninput="pharmaChronicForm.med=this.value" maxlength="120" placeholder="اختار من الأصناف أو اكتب" /><datalist id="ph-ch-meds">' + groups.map(function(g){ return '<option value="' + esc(g.name) + '"></option>'; }).join("") + '</datalist></div>' +
'<div><label class="lbl" for="ph-ch-days">إعادة الصرف كل (يوم)</label><input id="ph-ch-days" class="inp" type="number" min="1" max="365" step="1" value="' + esc(pharmaChronicForm.days) + '" oninput="pharmaChronicForm.days=this.value" /></div>' +
'<div><label class="lbl" for="ph-ch-last">آخر صرف</label><input id="ph-ch-last" class="inp" type="date" value="' + esc(pharmaChronicForm.last || todayCairo()) + '" onchange="pharmaChronicForm.last=this.value" /></div>' +
'<div><label class="lbl" for="ph-ch-note">ملحوظة (جرعة/كمية)</label><input id="ph-ch-note" class="inp" value="' + esc(pharmaChronicForm.note) + '" oninput="pharmaChronicForm.note=this.value" maxlength="120" /></div></div>' +
'<button type="button" class="btn" style="width:100%;margin-top:10px" onclick="pharmaChronicAdd()">➕ ضيف العميل للقائمة</button></div>';
if (!entries.length) return h + '<div class="card"><p class="mut" style="margin:0">القائمة فاضية — ضيف أول عميل مزمن من النموذج اللي فوق.</p></div>';
h += entries.map(function(x){
var e = x.e, dl = x.due.daysLeft;
var chip = dl < 0 ? '<span class="chip danger">متأخر ' + num(-dl) + ' يوم</span>' : dl === 0 ? '<span class="chip warn">إعادة الصرف النهاردة</span>' : dl <= 3 ? '<span class="chip warn">فاضل ' + num(dl) + ' يوم</span>' : '<span class="chip ok">فاضل ' + num(dl) + ' يوم</span>';
var wa = String(e.phone || "").replace(/[^0-9]/g, "");
var waTxt = "أهلًا " + (e.name || "") + "، معاك " + S.company.name + " — بنفكّرك إن إعادة صرف دواك «" + (e.med || "") + "» معادها " + (dl < 0 ? "فات من " + (-dl) + " يوم" : dl === 0 ? "النهاردة" : "كمان " + dl + " يوم") + ". الدواء جاهز عندنا، شرفنا في أي وقت.";
return '<div class="card"><div class="rowflex"><b style="flex:1;min-width:130px">' + esc(e.name) + '</b>' + chip + '</div>' +
'<div class="small mut">💊 ' + esc(e.med) + (e.note ? ' · ' + esc(e.note) : '') + ' · كل ' + num(e.everyDays) + ' يوم · آخر صرف ' + esc(fmtD(pharmaDayMs(e.lastDate) || Date.now())) + ' · الجاي ' + esc(fmtD(pharmaDayMs(x.due.next) || Date.now())) + (e.phone ? ' · 📱 <span dir="ltr">' + esc(e.phone) + '</span>' : "") + '</div>' +
'<div class="rowflex" style="margin-top:8px"><button type="button" class="btn" onclick="pharmaChronicDispensed(\'' + e.id + '\')">✔ صُرف النهاردة</button>' +
(wa ? '<a class="ghost" style="text-decoration:none" href="https://wa.me/' + wa + '?text=' + encodeURIComponent(waTxt) + '" target="_blank" rel="noopener noreferrer" rel="noreferrer">📲 تذكير واتساب</a>' : "") +
'<button type="button" class="ghost" onclick="pharmaChronicDel(\'' + e.id + '\')" aria-label="حذف ' + esc(e.name) + '">🗑️ حذف</button></div></div>';
}).join("");
return h;
}
function pharmaSupplierKey(){ return "inv-pharma-supplier-" + (S.company ? S.company.id : ""); }
function pharmaSupplierGet(){
if (pharmaSupplierPhone === null){ try { pharmaSupplierPhone = localStorage.getItem(pharmaSupplierKey()) || ""; } catch(e){ pharmaSupplierPhone = ""; } }
return pharmaSupplierPhone;
}
function pharmaSupplierSet(v){
pharmaSupplierPhone = String(v || "");
try { localStorage.setItem(pharmaSupplierKey(), pharmaSupplierPhone); } catch(e){}
}
function pharmaOrderText(rows){
var total = 0;
var lines = rows.map(function(r){
total += (Number(r.qty) || 0) * r.g.cost;
return "• " + r.g.name + " — " + (Number(r.qty) || 0) + " " + r.g.unit;
});
return { text: "طلبية أدوية — " + S.company.name + "\nالتاريخ: " + fmtD(Date.now()) + "\n" + lines.join("\n") + "\nالإجمالي التقديري: " + money(Math.round(total * 100) / 100), total: Math.round(total * 100) / 100 };
}
function pharmaOrderWhatsApp(){
var groups = pharmaGroups();
var rows = pharmaOrderRows(groups).filter(function(r){ return (Number(r.qty) || 0) > 0; });
if (!rows.length){ setMsg(errMsg(new Error("الطلبية فاضية دلوقتي — مفيش أصناف ناقصة أو تحت الحد الأدنى."))); return; }
var phone = pharmaSupplierGet().replace(/[^0-9]/g, "");
var o = pharmaOrderText(rows);
window.open("https://wa.me/" + phone + "?text=" + encodeURIComponent(o.text), "_blank");
}
