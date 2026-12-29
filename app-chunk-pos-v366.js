/* Inventory V366 — lazy module chunk: pos. Extracted verbatim from app-core-v365.js.
   Loaded on demand by loadChunkS() in app-core-v366.js. Do not edit here unless the same change is made in the app source. */
function posReloadS(){ posLoadedS = false; return loadPosDataS(); }
function posRequestActivationS(){
if (!supOpen) toggleSupport();
setTimeout(function(){
var inp = $("sup-input");
if (inp) { inp.value = "عايز أفعّل قسم الكاشير والورديات (POS) لشركة «" + (S && S.company ? S.company.name : "") + "» — كود الشركة: " + (S && S.company ? S.company.code : ""); inp.focus(); }
}, 80);
}
function posHtml(){
if (!modulePosOnS()) return '<div class="card"><h2 style="margin-top:0">🛒 الكاشير</h2><p class="mut">قسم الكاشير والورديات مش مفعّل لشركتك لسه — التفعيل بيتم من صاحب التطبيق، وتقدر تطلب التفعيل من هنا وهيوصله طلبك باسم شركتك وكودها على طول. (لو شركتك دهب فالقسم مقفول لها في الشريحة دي لأن مسار الدهب له حساباته بالجرام.)</p><div class="rowflex" style="margin-top:10px"><button type="button" class="btn" onclick="posRequestActivationS()">📩 طلب تفعيل قسم الكاشير</button></div></div>';
if (posForCompanyS !== S.company.id && posLoadedS){ posLoadedS = false; posCartS = []; posReceiptS = null; posTillIdS = 0; }
if (!posLoadedS && !posLoadingS) loadPosDataS();
if (!posLoadedS) return '<div class="card"><h2 style="margin-top:0">🛒 الكاشير</h2>' + (posLoadErrS ? '<p class="err">' + esc(posLoadErrS) + '</p><div class="rowflex"><button type="button" class="btn" onclick="posReloadS()">🔄 إعادة المحاولة</button></div>' : '<div class="skel" style="height:44px"></div><div class="skel" style="height:44px;margin-top:10px"></div><p class="mut" style="margin-top:10px">⏳ جارٍ تحميل بيانات الكاشير…</p>') + '</div>';
var views = [["sell", "🧾 البيع", "pos_sell"], ["shift", "🗄️ الوردية والأدراج", "pos_shift"], ["invoices", "📑 الفواتير", "pos_reports"], ["reports", "📊 التقارير", "pos_reports"], ["settings", "⚙️ إعدادات الكاشير", "pos_settings"]];
var visViews = views.filter(function(v){ return posCanScreenS(v[2]); });
if (!visViews.length) return '<div class="card"><h2 style="margin-top:0">🛒 الكاشير</h2><p class="mut">شاشات الكاشير مش متاحة لحسابك — صاحب التطبيق محدد لك شاشات معينة بس.</p></div>';
if (!visViews.some(function(v){ return v[0] === posViewS; })) posViewS = visViews[0][0];
var h = "";
 
if (posViewS === "sell" && !window.posMenuOpenS) {
 
h += '<div class="rowflex pos-toolbar" style="justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px"><h2 class="pos-screen-title">🧾 البيع</h2><button type="button" class="ghost pos-more-toggle" style="min-height:42px;font-size:13px" onclick="posMoreMenuS()">⋯ الوردية والفواتير والتقارير</button></div>';
} else {
h += '<div class="rowflex pos-view-tabs" style="flex-wrap:wrap;gap:8px;margin-bottom:12px">' + visViews.map(function(v){ return '<button type="button" class="' + (posViewS === v[0] ? "btn" : "ghost") + ' pos-view-tab" style="min-height:44px" onclick="posSetViewS(\'' + v[0] + '\')">' + v[1] + '</button>'; }).join("") + '</div>';
}
if (posViewS === "sell") h += posSellHtmlS();
else if (posViewS === "shift") h += posShiftHtmlS();
else if (posViewS === "invoices") h += posInvoicesHtmlS();
else if (posViewS === "reports") h += posReportsHtmlS();
else h += posSettingsHtmlS();
return h;
}
function posInvoicesHtmlS(){
if (!posDocsS.length) return '<div class="card"><h3 style="margin-top:0">📑 فواتير الكاشير</h3><p class="mut">مفيش فواتير كاشير لسه — أو شاشة التقارير مش مسموحة لحسابك فالقراءة بترجع فاضية من السيرفر.</p></div>';
var h = '<div class="card"><h3 style="margin-top:0">📑 فواتير الكاشير (آخر ' + num(posDocsS.length) + ')</h3>';
h += posDocsS.map(function(d){
var voided = !!d.voided_at || d.status === "voided";
var till = posTillByIdS(d.till_id);
var lines = posLinesS.filter(function(l){ return Number(l.document_id) === Number(d.id); });
var row = '<div style="border-bottom:1px solid var(--border);padding:8px 0"><div class="rowflex" style="flex-wrap:wrap;gap:8px">' +
'<b>فاتورة ' + esc(d.invoice_seq != null ? d.invoice_seq : d.number) + '</b>' +
'<span class="chip">' + (d.kind === "return" ? "↩️ مرتجع" : "🧾 بيع") + '</span>' +
(voided ? '<span class="chip danger">🚫 ملغية</span>' : '') +
'<span class="small mut">' + esc(fmtDT(Number(d.created_at) || 0)) + ' · ' + esc(till ? till.name : "") + ' · ' + esc(posPayLabelS(posDocMethodS(d))) + ' · بواسطة ' + esc(d.created_by || "") + '</span>' +
'<span class="spacer"></span><b>' + money(d.total) + '</b>' +
'<button type="button" class="ghost" style="min-height:44px" onclick="posExpandDocS=Number(posExpandDocS)===Number(' + d.id + ')?0:' + d.id + ';render()">' + (Number(posExpandDocS) === Number(d.id) ? "▴ الأسطر" : "▾ الأسطر") + '</button>' +
(!voided && d.kind === "sale" ? '<button type="button" class="ghost" style="min-height:44px" onclick="posReprintDocS(' + d.id + ')">🖨️ إعادة طباعة</button>' : '') +
(!voided && d.kind === "sale" && hasPerm("pos_void") ? '<button type="button" class="ghost" style="min-height:44px" onclick="posVoidForS=Number(posVoidForS)===Number(' + d.id + ')?0:' + d.id + ';render()">🚫 إلغاء الفاتورة</button>' : '') +
'</div>' +
(voided ? '<div class="small" style="color:var(--danger)">سبب الإلغاء: ' + esc(d.void_reason || "") + (d.supervisor_id ? ' · بموافقة مشرف' : '') + '</div>' : '') +
(Number(posExpandDocS) === Number(d.id) ? '<div class="small" style="margin-top:6px">' + (lines.length ? lines.map(function(l){ return '<div class="rowflex" style="justify-content:space-between"><span>' + esc(l.item_name) + (Number(l.was_out_of_stock) === 1 ? ' <span class="chip warn">اتباع من غير رصيد</span>' : '') + '</span><span>' + num(l.qty) + ' × ' + money(l.unit_price) + (Number(l.line_discount) > 0 ? ' − خصم ' + money(l.line_discount) : '') + ' = <b>' + money(posR2S(l.qty * l.unit_price - (Number(l.line_discount) || 0))) + '</b></span></div>'; }).join("") : '<span class="mut">أسطر الفاتورة مش مقروءة لحسابك.</span>') + '</div>' : '') +
(Number(posVoidForS) === Number(d.id) ? posVoidFormHtmlS(d) : '') +
'</div>';
return row;
}).join("");
return h + '</div>';
}
function posReprintDocS(docId){
var d = posDocsS.filter(function(x){ return Number(x.id) === Number(docId); })[0];
if (!d){ setMsg(errMsg(new Error("الفاتورة مش موجودة في القائمة — حدّث الصفحة"))); return; }
var till = posTillByIdS(d.till_id);
var lines = posLinesS.filter(function(l){ return Number(l.document_id) === Number(d.id); }).map(function(l){
return { name: l.item_name || l.name || "صنف", qty: Number(l.qty) || 0, price: Number(l.unit_price) || 0, discount: Number(l.line_discount) || 0 };
});
var total = Number(d.total) || 0;
var disc = Number(d.discount_total) || 0;
var tax = Number(d.tax_total) || 0;
var gross = Number(d.subtotal);
if (!gross) gross = total + disc - tax;
var paidStored = (d.paid_amount == null) ? null : Number(d.paid_amount);
posReceiptS = { seq: (d.invoice_seq != null ? d.invoice_seq : d.number), number: d.number,
at: Number(d.created_at) || Date.now(), tillName: till ? till.name : "", cashier: d.created_by || "",
lines: lines, gross: gross, disc: disc, tax: tax, total: total,
payMethod: posDocMethodS(d), paid: paidStored == null ? 0 : paidStored,
paidExact: false, hasPaid: paidStored != null,
change: paidStored == null ? 0 : posR2S(paidStored - total),
soldOut: [], qr: "" };
render();
posPrintReceiptS();
}
function posVoidFormHtmlS(d){
var sups = posSupervisorsS();
return '<div style="margin-top:8px;border:1px solid var(--danger);border-radius:10px;padding:10px"><b style="color:var(--danger)">🚫 إلغاء فاتورة بعد الدفع — الرقم هيتفضل محفوظ والفاتورة هتتعلّم ملغية والرصيد هيرجع للمخزن</b>' +
'<div class="rowflex" style="flex-wrap:wrap;gap:8px;align-items:end;margin-top:8px"><label style="flex:1;min-width:180px">سبب الإلغاء (إجباري) <input id="pos-void-reason" type="text" style="width:100%;min-height:44px" /></label>' +
'<label>المشرف <select id="pos-void-sup"><option value="0">— اختار المشرف —</option>' + sups.map(function(m){ return '<option value="' + m.id + '">' + esc(m.name) + '</option>'; }).join("") + '</select></label>' +
'<label>رقمه السري <input id="pos-void-pin" type="password" inputmode="numeric" autocomplete="off" style="width:130px;min-height:44px" /></label>' +
'<button type="button" class="btn" style="min-height:44px" onclick="posVoidSaleS(' + d.id + ')">تأكيد الإلغاء</button></div></div>';
}
function posDayBoundsS(ts){
var day = shopCairoDayS(ts);
var from = new Date(day + "T00:00:00").getTime();
return { from: from, to: from + 86400000 };
}
function posReportsHtmlS(){
var now = Date.now();
var bounds = posReportRangeS === "week" ? { from: posDayBoundsS(now).from - 6 * 86400000, to: posDayBoundsS(now).to } : posDayBoundsS(now);
var inRange = function(ts){ return Number(ts) >= bounds.from && Number(ts) < bounds.to; };
var docs = posDocsS.filter(function(d){ return inRange(d.created_at) && !d.voided_at && d.status !== "voided"; });
var docIds = {}; docs.forEach(function(d){ docIds[d.id] = d; });
var outLines = posLinesS.filter(function(l){ return Number(l.was_out_of_stock) === 1 && docIds[l.document_id] && docIds[l.document_id].kind === "sale"; });
var h = '<div class="card"><div class="rowflex" style="flex-wrap:wrap;gap:8px"><h3 style="margin:0">📊 تقارير الكاشير</h3><span class="spacer"></span>' +
'<button type="button" class="' + (posReportRangeS === "day" ? "btn" : "ghost") + '" style="min-height:44px" onclick="posReportRangeS=\'day\';render()">اليوم</button>' +
'<button type="button" class="' + (posReportRangeS === "week" ? "btn" : "ghost") + '" style="min-height:44px" onclick="posReportRangeS=\'week\';render()">الأسبوع</button></div>';
 
h += '<h4>⚠️ اتباع من غير رصيد (' + num(outLines.length) + ')</h4>' + (outLines.length ?
outLines.map(function(l){ var d = docIds[l.document_id]; return '<div class="rowflex" style="border-bottom:1px solid var(--border);padding:5px 0;flex-wrap:wrap;gap:8px"><b>' + esc(l.item_name) + '</b><span class="small mut">' + esc(fmtDT(Number(d.created_at) || 0)) + ' · فاتورة ' + esc(d.invoice_seq != null ? d.invoice_seq : d.number) + ' · الكاشير ' + esc(d.created_by || "") + '</span><span class="spacer"></span><span>كمية ' + num(l.qty) + ' · قيمة <b>' + money(posR2S(l.qty * l.unit_price)) + '</b></span></div>'; }).join("")
: '<p class="mut small">مفيش أسطر اتباعت والرصيد الدفتري صفر أو أقل في الفترة دي.</p>');
 
var setupIds = {};
posPriceLogS.forEach(function(x){ if (x.source === "pos_quick_add" && x.item_id) setupIds[x.item_id] = true; });
var setupItems = S.items.filter(function(i){ return setupIds[i.id] && (!(Number(i.cost_price) > 0) || !String(i.category || "").trim()); });
h += '<h4>🛠️ أصناف محتاجة ضبط (' + num(setupItems.length) + ')</h4>' + (setupItems.length ?
setupItems.map(function(i){ return '<div class="rowflex" style="border-bottom:1px solid var(--border);padding:5px 0;flex-wrap:wrap;gap:8px"><b>' + esc(i.name) + '</b><span class="small mut">ناقص: ' + (!(Number(i.cost_price) > 0) ? "سعر شراء " : "") + (!String(i.category || "").trim() ? "فئة" : "") + '</span><span class="spacer"></span><span class="small">سعر البيع ' + money(i.price) + ' · الرصيد ' + num(i.book_qty) + '</span></div>'; }).join("")
: '<p class="mut small">مفيش أصناف مضافة من الكاشير ناقصها سعر شراء أو فئة.</p>');
 
var byMethod = { cash: 0, card: 0, transfer: 0, credit: 0 };
var taxT = 0, discT = 0, retT = 0;
docs.forEach(function(d){ if (d.kind === "sale"){ byMethod[posDocMethodS(d)] = (byMethod[posDocMethodS(d)] || 0) + Number(d.total || 0); taxT += Number(d.tax_total || 0); discT += Number(d.discount_total || 0); } else if (d.kind === "return") retT += Number(d.total || 0); });
var expT = posMovesS.filter(function(m){ return m.kind === "expense" && inRange(new Date(m.created_at).getTime()); }).reduce(function(s, m){ return s + Number(m.amount || 0); }, 0);
h += '<h4>🧮 ملخص الفترة</h4><div class="small">مبيعات كاش ' + money(byMethod.cash) + ' · فيزا ' + money(byMethod.card) + ' · تحويل ' + money(byMethod.transfer) + ' · آجل ' + money(byMethod.credit) + ' · مرتجعات ' + money(retT) + ' · خصومات ' + money(discT) + ' · ضريبة ' + money(taxT) + ' · مصروفات ورديات ' + money(expT) + '</div>';
var perTill = {};
docs.forEach(function(d){ if (d.kind === "sale" && posDocMethodS(d) === "cash") perTill[d.till_id] = (perTill[d.till_id] || 0) + Number(d.total || 0); });
var tillRows = Object.keys(perTill).map(function(tid){ var till = posTillByIdS(tid); return '<div class="rowflex" style="justify-content:space-between"><span>' + esc(till ? till.name : "درج " + tid) + '</span><b>' + money(perTill[tid]) + '</b></div>'; }).join("");
if (tillRows) h += '<h4>💵 مبيعات الكاش لكل درج</h4>' + tillRows;
h += '</div>';
 
if (posCanScreenS("pos_settings") || hasPerm("pos_cost")){
h += '<div class="card"><h3 style="margin-top:0">🏷️ سجل تغيير الأسعار (آخر ' + num(posPriceLogS.length) + ')</h3>' + (posPriceLogS.length ?
posPriceLogS.slice(0, 50).map(function(x){ return '<div class="rowflex" style="border-bottom:1px solid var(--border);padding:5px 0;flex-wrap:wrap;gap:8px"><b>' + esc(x.item_name) + '</b><span class="small mut">' + esc(fmtDT(new Date(x.changed_at).getTime())) + ' · ' + esc(x.changed_by || "") + ' · مصدر: ' + esc(x.source || "") + '</span><span class="spacer"></span><span class="small">بيع: ' + money(x.old_price) + ' ← <b>' + money(x.new_price) + '</b>' + (Number(x.old_cost) !== Number(x.new_cost) ? ' · تكلفة: ' + money(x.old_cost) + ' ← <b>' + money(x.new_cost) + '</b>' : '') + '</span></div>'; }).join("")
: '<p class="mut small">مفيش تغييرات أسعار متسجلة — أو سجل الأسعار مش مقروء لحسابك (بيتقرا بصلاحية إعدادات الكاشير أو عرض التكلفة).</p>') + '</div>';
}
return h;
}
function posSettingsHtmlS(){
var st = posSettingsS || {};
var canEdit = hasPerm("pos_cost") || myRoles().some(function(r){ return ["manager", "accountant", "chairman", "cfo"].indexOf(r) >= 0; });
var h = '<div class="card"><h3 style="margin-top:0">⚙️ إعدادات الكاشير والإيصال</h3>' +
'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px">' +
'<label>ترويسة الإيصال <textarea id="pos-st-header" rows="2" style="width:100%">' + esc(st.receipt_header || "") + '</textarea></label>' +
'<label>الرقم الضريبي <input id="pos-st-taxno" type="text" value="' + esc(st.tax_number || "") + '" style="width:100%" /></label>' +
'<label>نسبة الضريبة ٪ (يضبطها المحاسب القانوني) <input id="pos-st-taxrate" type="number" min="0" step="0.01" value="' + (st.tax_rate != null ? st.tax_rate : 0) + '" style="width:100%" /></label>' +
'<label>سياسة الاسترجاع (بتتطبع آخر الإيصال) <textarea id="pos-st-policy" rows="2" style="width:100%">' + esc(st.return_policy || "") + '</textarea></label>' +
'<label>أيام الاسترجاع <input id="pos-st-days" type="number" min="0" value="' + (st.return_days != null ? st.return_days : 14) + '" style="width:100%" /></label>' +
'<label>أقصى استرجاع من غير إيصال (ج) <input id="pos-st-maxnorc" type="number" min="0" step="0.01" value="' + (st.return_max_no_receipt != null ? st.return_max_no_receipt : 200) + '" style="width:100%" /></label>' +
'<label>حد خصم الكاشير ٪ <input id="pos-st-cashdisc" type="number" min="0" step="0.01" value="' + (st.cashier_discount_max != null ? st.cashier_discount_max : 5) + '" style="width:100%" /></label>' +
'<label>حد خصم المشرف ٪ <input id="pos-st-supdisc" type="number" min="0" step="0.01" value="' + (st.supervisor_discount_max != null ? st.supervisor_discount_max : 20) + '" style="width:100%" /></label>' +
'<label>مقاس الإيصال <select id="pos-st-size" style="width:100%"><option value="80mm"' + (st.receipt_size !== "A5" ? " selected" : "") + '>حراري 80mm</option><option value="A5"' + (st.receipt_size === "A5" ? " selected" : "") + '>A5</option></select></label>' +
'<label>فوتر الإيصال <input id="pos-st-footer" type="text" value="' + esc(st.receipt_footer || "") + '" style="width:100%" /></label>' +
'<label class="switchrow"><input id="pos-st-neg" type="checkbox" class="big" ' + (Number(st.allow_negative_sale == null ? 1 : st.allow_negative_sale) === 1 ? "checked" : "") + ' /> السماح بالبيع من غير رصيد (بيتسجل في تقرير «اتباع من غير رصيد»)</label>' +
'</div>' +
(canEdit ? '<div class="rowflex" style="margin-top:12px"><button type="button" class="btn" style="min-height:44px" onclick="posSaveSettingsS()">💾 حفظ الإعدادات</button></div>' : '<p class="small mut" style="margin-top:10px">حفظ الإعدادات محتاج صلاحية عرض التكلفة أو دور إداري/محاسبي.</p>') +
'</div>';
 
h += '<div class="card"><h3 style="margin-top:0">🗄️ الأدراج</h3>' +
(posTillsS.length ? posTillsS.map(function(t){
var wh = null; for (var i = 0; i < S.warehouses.length; i++) if (Number(S.warehouses[i].id) === Number(t.warehouse_id)) wh = S.warehouses[i];
return '<div class="rowflex" style="border-bottom:1px solid var(--border);padding:7px 0;flex-wrap:wrap;gap:8px"><b>' + esc(t.name) + '</b><span class="small mut">' + esc(t.device_label || "") + ' · مخزن: ' + esc(wh ? wh.name : "—") + '</span><span class="spacer"></span>' +
'<span class="chip ' + (Number(t.active) !== 0 ? "ok" : "danger") + '">' + (Number(t.active) !== 0 ? "شغّال" : "موقوف") + '</span>' +
'<button type="button" class="ghost" style="min-height:44px" onclick="posToggleTillS(' + t.id + ',' + (Number(t.active) !== 0 ? 0 : 1) + ')">' + (Number(t.active) !== 0 ? "إيقاف" : "تشغيل") + '</button></div>';
}).join("") : '<p class="mut small">مفيش أدراج لسه.</p>') +
'<div class="rowflex" style="margin-top:10px;flex-wrap:wrap;gap:8px;align-items:end"><label>اسم درج جديد <input id="pos-till-name" type="text" placeholder="درج ٢" /></label>' +
'<label>وصف الجهاز <input id="pos-till-dev" type="text" placeholder="كاشير المدخل" /></label>' +
'<label>المخزن <select id="pos-till-wh">' + whOrderS(S.warehouses).map(function(w){ return '<option value="' + w.id + '">' + esc(w.name) + '</option>'; }).join("") + '</select></label>' +
'<button type="button" class="btn" style="min-height:44px" onclick="posAddTillS()">➕ إضافة درج</button></div></div>';
return h;
}
