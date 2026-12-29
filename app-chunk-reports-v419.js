/* Inventory v367 — lazy screen chunk: reports. Extracted verbatim from app-core-v366.js. Loaded on demand by loadChunkS(). */
function recordPickWhS(id){
recordWhSelS = Number(id) || 0;
render();
var el = document.getElementById("record-minutes-top");
if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}
function recordSetFilterS(f){ recordWhFilterS = String(f); render(); }
function recordWhPickerHtmlS(curWh){
var pool = [];
try { pool = minutesCountedPoolS(sectorWarehousesS()); } catch(e){ pool = []; }
if (!pool.length) return "";
var rows = pool.map(function(w){
var st = minutesWhStatsS(w);
var done = w.status === "done" || (st.total > 0 && st.counted === st.total);
return { w: w, st: st, done: done };
});
rows.sort(function(a, b){ return (b.done ? 1 : 0) - (a.done ? 1 : 0); });
var doneN = rows.filter(function(r){ return r.done; }).length;
var shown = rows.filter(function(r){ return recordWhFilterS === "all" || (recordWhFilterS === "done" ? r.done : !r.done); });
var chip = function(val, label){
var on = recordWhFilterS === val;
return '<button type="button" class="' + (on ? "btn" : "ghost") + '" style="min-height:40px" onclick="recordSetFilterS(\'' + val + '\')" aria-pressed="' + (on ? "true" : "false") + '">' + label + '</button>';
};
var list = shown.map(function(r){
var w = r.w, st = r.st;
var cur = curWh && Number(curWh.id) === Number(w.id);
return '<div class="rowflex" style="gap:8px;align-items:stretch;margin-top:8px">' +
'<button type="button" class="ghost" style="flex:1;min-width:0;justify-content:flex-start;text-align:start;min-height:52px;border-radius:14px;padding:8px 12px' + (cur ? ';background:var(--accent-soft);border-color:var(--accent)' : '') + '" onclick="recordPickWhS(' + w.id + ')" aria-label="افتح محضر ' + esc(w.name) + '">' +
'<span style="min-width:0"><b style="display:block;font-size:15px">' + esc(w.name) + (cur ? ' <span class="chip ok">المفتوح دلوقتي</span>' : '') + '</b>' +
'<span class="small mut">' + st.status + ' · اتعدّ ' + num(st.counted) + ' من ' + num(st.total) + ' · ' + num(st.pctMain) + '%</span></span></button>' +
'<button type="button" class="' + (cur ? "btn" : "ghost") + '" style="min-height:52px;border-radius:14px;padding:8px 14px" onclick="printOfficialMinutes(' + w.id + ')" aria-label="اطبع محضر ' + esc(w.name) + '">🖨️ اطبع</button></div>';
}).join("");
return '<div class="card" style="border-radius:20px"><b style="font-size:17px">🖨️ اختار المخزن اللي عايز تطبع محضره</b>' +
'<p class="small mut" style="margin:6px 0 0;line-height:1.7">فلتر بالحالة ودوس على أي مخزن — حتى اللي خلص جرده — يفتح محضره تحت (ملخصه وتوقيعاته وملاحظاته)، وبعدين اطبعه من زرار «اطبع المحضر» أو من زرار «اطبع» اللي جنبه على طول.</p>' +
'<div class="rowflex" style="flex-wrap:wrap;gap:6px;margin-top:10px">' +
chip("all", "الكل (" + num(rows.length) + ")") +
chip("done", "✅ خلص (" + num(doneN) + ")") +
chip("running", "🟡 جارٍ الجرد (" + num(rows.length - doneN) + ")") + '</div>' +
(shown.length ? list : '<p class="small mut" style="margin:10px 0 0">مفيش مخازن في الفلتر ده لسه.</p>') +
minutesKindChipsHtmlS() +
'</div>';
}
function recordScreenS(){
 
var wh = null;
try {
var recPool = minutesCountedPoolS(sectorWarehousesS());
wh = recPool.find(function(w){ return Number(w.id) === Number(recordWhSelS); }) || minutesPickWhS(sectorWarehousesS());
} catch(e){ wh = null; }
if (!wh){
cmReportWhIdS = 0;
if (!sectorWarehousesS().length) return "";
return '<div class="card quiet" style="border-radius:20px"><b style="font-size:18px">محضر الجرد</b>' +
'<p class="small mut" style="margin:8px 0 0;line-height:1.8">مفيش مخزن اتعدّ فعلًا في القطاع المفتوح لسه — المخازن اللي لسه صفر مش بتظهر في محضر الجرد، وأول ما يبدأ عدّ مخزن هيظهر محضره هنا على طول.</p></div>';
}
 
cmReportWhIdS = wh.id;
var chainR = rebuildChainS(wh.id);
var chainDoneR = cmChainResolvedS(chainR, wh.id);
var sc = pickScopeS(wh.id);
var all = scopedItems().filter(function(i){ return i.warehouse_id === wh.id; });
var items = all;
if (sc){ var set = scopeIdSetS(sc); items = all.filter(function(i){ return set[i.id]; }); }
var counted = items.filter(function(i){ return i.counted_qty != null; });
var showM = hasPerm("viewMoney");
var bookV = counted.reduce(function(s, i){ return s + Number(i.book_qty) * itemCostS(i).cost; }, 0);
var cntV = counted.reduce(function(s, i){ return s + Number(i.counted_qty) * itemCostS(i).cost; }, 0);
var net = cntV - bookV;
var sigByRole = {}; S.signatures.forEach(function(s){ if (cmNameInWhSectorS(s.signer_name, wh)) sigByRole[s.role] = s; });
var curRole = cmPendingRoleS(APPROVAL_CHAIN_S, wh.id);
var doneN = APPROVAL_CHAIN_S.filter(function(r){ return sigByRole[r]; }).length;
var varItems = counted.filter(function(i){ return Number(i.counted_qty) !== Number(i.book_qty); });
var docd = varItems.filter(function(i){ return i.diff_reason; }).length;
var pendItems = items.filter(function(i){ return Number(i.diff_pending) === 1; });
var pendAmt = pendItems.reduce(function(s2, i){ return s2 + Math.abs(Number(i.counted_qty || 0) - Number(i.book_qty || 0)) * itemCostS(i).cost; }, 0);
 
var snapR = cmSnapGetS(wh.id);
var frz = (snapR && snapR.figs) ? snapR.figs : null;
var figR = whFiguresS(wh.id);
var fItemsN = Number(figR.itemsN || 0);
var fCountedN = Number(figR.countedN || 0);
var fCntV = Number(figR.cntV || 0);
var fBookV = Number(figR.bookV || 0);
var fNet = Number(figR.net || 0);
var fVarN = Number(figR.varN || 0);
var fDocd = Number(figR.docd || 0);
var fPendN = Number(figR.pendN || 0);
var fPendAmt = Number(figR.pendAmt || 0);
notesSeedDemoS();
var h = "";
 
h += recordWhPickerHtmlS(wh);
 
h += '<div class="card quiet" id="record-minutes-top" style="border-radius:20px"><div class="rowflex" style="align-items:flex-start">' +
'<span class="chip ' + (frz ? 'grey' : chainDoneR ? 'ok' : 'warn') + '">' + (frz ? '🔒 مقفول' : chainDoneR ? 'مكتمل' : 'جاهز للإمضاء الحي') + '</span><span class="spacer"></span>' +
'<div style="text-align:end"><b style="font-size:20px">محضر الجرد</b><div class="small mut">' + esc(S.company.name) + ' · ' + fmtD(Date.now()) + '</div></div></div>' +
(frz ? '<p class="small mut" style="margin:8px 0 0;color:var(--dim);line-height:1.6">🔒 أرقام المحضر مثبتة على لحظة الإقفال: <b>' + fmtDT(frz.at) + '</b> — مش بتتغير لو حد عدّل صنف أو سجّل ملاحظة بعد كده.</p>' : '') + '</div>';
 
h += '<div class="card hero" style="border-radius:20px">' +
'<div style="text-align:center;font-weight:800;font-size:17px;line-height:1.4">' + esc(wh.name) + (sc ? ' — نطاق «' + esc(sc.name) + '»' : '') + '</div>' +
'<div style="display:flex;gap:8px;margin-top:12px">' +
'<div class="kpi" style="flex:1 1 0;min-width:0"><b style="font-size:17px">' + num(fCountedN) + ' من ' + num(fItemsN) + '</b><span>أصناف معدودة</span></div>' +
(showM ? '<div class="kpi" style="flex:1 1 0;min-width:0"><b dir="ltr" style="font-size:17px">' + money(Math.round(fCntV)) + '</b><span>قيمة المعدود</span></div>' : '') +
(showM ? '<div class="kpi" style="flex:1 1 0;min-width:0;background:' + (fNet > 0 ? '#cdeed6' : fNet < 0 ? 'var(--danger-soft)' : 'var(--quiet)') + '"><b dir="ltr" style="font-size:17px;color:' + (fNet > 0 ? '#15803d' : fNet < 0 ? 'var(--danger)' : 'var(--text)') + '">' + (fNet > 0 ? '+' : fNet < 0 ? '−' : '') + money(Math.round(Math.abs(fNet))) + '</b><span>صافي الفروقات</span></div>' : '') +
'</div>' +
'<div class="rowflex" style="margin-top:10px;flex-wrap:wrap;gap:6px"><span class="small mut">أسباب الفروق موثقة</span><b class="small">' + num(fDocd) + ' من ' + num(fVarN) + '</b><span class="spacer"></span>' +
(fPendN ? '<span class="chip warn">معلّقة</span><b class="small">' + num(fPendN) + (showM && fPendAmt ? ' · ' + money(fPendAmt) : '') + '</b>' : '<span class="chip ok">مفيش فروقات معلّقة</span>') + '</div>' +
(fPendN ? '<p class="small mut" style="margin:6px 0 0">الفروق المعلّقة بتتحسب بمبلغها جوه المحضر وعليها تاج «معلّقة» لحد ما تتحل — نفس رقم التقرير اليومي.</p>' : '') +
'<p class="small mut" style="margin:6px 0 0;line-height:1.6">«معلّقة» = فرق عليه إذن أو حركة مخزن لسه مفتوحة · «مستني تأكيد» = صنف عدّاه عدّادين برقمين مختلفين ومستني اعتماد واحد منهم.</p>' +
'</div>';
 
h += '<div class="card quiet" style="border-radius:20px"><div class="rowflex"><span class="small mut">' + 'اختياري — مش شرط للاعتماد' + '</span><span class="spacer"></span><b style="font-size:18px">' + '✍️ التوقيعات الإلكترونية (اختيارية)</b></div>' +
'<p class="small mut" style="margin:6px 0 0;line-height:1.6">الإمضاء الأساسي حي على المحضر المطبوع — الإلكتروني اختياري للي يحب يوقّع من التطبيق.</p>' +
'<div class="grid g2" style="margin-top:10px;gap:8px">' +
APPROVAL_CHAIN_S.map(function(r){
var sg = sigByRole[r];
var isCur = r === curRole;
var stK = cmSeatStateS(r, wh.id);
var xS = cmSnapSigXS(wh.id)[r] || {};
var member = S.members.find(function(m){ return m.status === "approved" && seatHasS(m, r); });
 
var seatObjS = null; try { seatObjS = cmSeatByKeyS(wh.id, r); } catch(e){}
var mineSeat = !!(me && ((seatObjS && String(seatObjS.name || "") === String(me.name)) || (member && String(member.name) === String(me.name))));
var nm = sg ? sg.signer_name : (member ? member.name : "—");
if (stK === "proxy") nm = (sg ? sg.signer_name : "") + " — بالإنابة عن " + (xS.about || nm);
if (stK === "refusal") nm = (xS.about || nm);
var icon = sg ? "✓" : stK === "refusal" ? "🚫" : (isCur && mineSeat) ? "✎" : isCur ? "⏳" : "🔒";
var bg = sg ? "#15803d" : stK === "refusal" ? "var(--danger)" : isCur ? "var(--accent)" : "var(--accent-soft)";
var fg = (sg || isCur || stK === "refusal") ? "#fff" : "var(--dim)";
var st = sg ? ('<span class="small" style="color:#15803d;font-weight:800">' + (stK === "proxy" ? "بالإنابة" : "موقّع") + '</span>')
: stK === "refusal" ? '<span class="small" style="color:var(--danger);font-weight:800">مغلق بدون توقيع</span>'
: (isCur && mineSeat) ? '<span class="small" style="color:var(--accent);font-weight:800">دورك</span>'
: isCur ? '<span class="small" style="color:var(--accent);font-weight:800">الدور الجاي</span>'
: '<span class="small mut">مقفول</span>';
return '<div style="border:1.5px solid var(--border);border-radius:14px;padding:10px">' +
'<div class="rowflex"><span style="display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:50%;background:' + bg + ';color:' + fg + ';font-weight:900">' + icon + '</span><span class="spacer"></span><b style="font-size:14px">' + esc(CHAIN_LABEL_S[r]) + '</b></div>' + (SEAT_NAME_S[r] ? '<div class="small mut" style="text-align:center;margin-top:2px">' + esc(SEAT_NAME_S[r]) + '</div>' : '') +
(String(nm) && String(nm) !== String(SEAT_NAME_S[r] || "") ? '<div class="rowflex" style="margin-top:8px"><span class="small mut" style="min-width:0;overflow:hidden;text-overflow:ellipsis">' + esc(nm) + '</span><span class="spacer"></span>' + st + '</div>' : '<div class="rowflex" style="margin-top:8px"><span class="spacer"></span>' + st + '</div>') + '</div>';
}).join("") +
'</div></div>';
 
var noSign = (frz ? (frz.noSign || []) : cmActiveSeatsS(wh.id).filter(function(s){ return !s.canSign; })).filter(function(s){ return cmNameInWhSectorS(s.name, wh); });
if (noSign.length) h += '<div class="card"><div class="small mut" style="line-height:1.6">👥 <b>حاضرين بدون توقيع:</b> ' + noSign.map(function(s){ return '<b style="color:var(--text)">' + esc(s.name) + '</b> (' + esc(ROLE_AR_S[s.role]) + ')'; }).join(' · ') + '</div></div>';
h += committeeNotesHtmlS(wh.id, (frz && Array.isArray(frz.notes)) ? frz.notes : null);
 
h += '<p class="small mut" style="margin:0 0 12px;line-height:1.6;padding:0 6px">⚠️ كل ملاحظة باسم صاحبها ووقتها، والملاحظة على صنف فيه فرق بتتحسب سبب موثّق جوه المحضر.</p>';
 
h += '<button type="button" class="btn" style="width:100%;justify-content:center;min-height:56px;font-size:18px;border-radius:16px" onclick="printOfficialMinutes(' + wh.id + ')">' + icS("print", 20) + ' اطبع المحضر — إمضاء حية · PDF</button>';
if (!chainDoneR && curRole && me && seatHasS(me, curRole)){
h += '<button type="button" class="ghost" style="width:100%;justify-content:center;min-height:52px;margin-top:8px" onclick="minutesSignScrollS()">' + icS("sign", 18) + ' توقيع إلكتروني اختياري كـ' + esc(CHAIN_LABEL_S[curRole]) + '</button>';
}
var curSeatR = curRole ? cmSeatByKeyS(wh.id, curRole) : null;
if (!chainDoneR && !frz && curRole && curSeatR && !!cmSnapGetS(wh.id)){
var iAmSeat = !!(me && seatHasS(me, curRole));
if (cmMeS() && !iAmSeat){
h += '<button type="button" class="ghost" style="width:100%;justify-content:center;margin-top:8px;min-height:52px" onclick="cmProxyOpenS(' + wh.id + ',\'' + curRole + '\')">' + icS("sign", 18) + ' وقّع بالإنابة عن «' + esc(curSeatR.name) + '»</button>' +
'<p class="small mut" style="margin:4px 0 0;line-height:1.6;padding:0 6px">الإنابة معناها إنك بتوقّع بدل العضو الغايب — المحضر بيسجل اسمك واسمه والسبب، والتوقيع بيظهر «بالإنابة».</p>';
}
if (cmIsSupervisorS()){
h += '<button type="button" class="ghost" style="width:100%;justify-content:center;margin-top:8px;min-height:52px" onclick="cmRefuseOpenS(' + wh.id + ',\'' + curRole + '\')">' + icS("ban", 18) + ' تسجيل رفض موثّق — «' + esc(curSeatR.name) + '»</button>' +
'<p class="small mut" style="margin:4px 0 0;line-height:1.6;padding:0 6px">الرفض بيتسجل من مشرف الجرد بسببه، والمحضر بيتقفل عليه بـ «مغلق بدون توقيع» بدل ما يفضل معلّق للأبد.</p>';
}
}
h += '<p class="small mut" style="text-align:center;margin:8px 0 0">المحضر بيطبع على طول بخانات إمضاء حية فاضية — والإمضاء الإلكتروني اختياري.</p>';
return h;
}
function minutesSignScrollS(){
var c = document.querySelector("canvas.sig");
if (c && c.scrollIntoView) c.scrollIntoView({ behavior: "smooth", block: "center" });
}
function notesSeedDemoS(){
if (!LOCAL_DEMO || !S || !S.company) return;
if (notesAllS().length) return;
var wh = (sectorWarehousesS()[0] || {});
var it = scopedItems().filter(function(i){ return i.counted_qty != null && Number(i.counted_qty) !== Number(i.book_qty); })[0];
var base = Date.now();
noteAddS({ id: "n1", wh: wh.id || 0, itemId: it ? it.id : null, itemName: it ? it.name : "", by: "م. هشام فؤاد", role: "tech_engineer", roleAr: "عضو لجنة — ملاحظات", text: "الرف التالت فيه 3 كراتين مفتوحة ومش متسجلة — لازم تتفتح وتتعد.", at: base - 3600e3, variance: !!it, photo: "" });
noteAddS({ id: "n2", wh: wh.id || 0, itemId: null, itemName: "", by: "م. سلمى عبد الله", role: "tech_engineer", roleAr: "عضو لجنة — ملاحظات", text: "ملصقات الأرفف في منطقة B مش مقروءة — الأصناف اتعدّت بالكود.", at: base - 1800e3, variance: false, photo: "" });
}
function committeeNotesHtmlS(whId, frozenNotes){
var frozen = Array.isArray(frozenNotes);
var ns = frozen ? frozenNotes : notesForWhS(whId);
var h = '<div class="card" style="border-radius:20px"><div class="rowflex"><b style="font-size:18px">' + icS("users", 18) + ' ملاحظات اللجنة</b>' + (ns.length ? ' <span class="chip warn">' + num(ns.length) + ' ملاحظات</span>' : '') + '</div>';
if (!ns.length){
h += '<p class="small mut" style="margin:8px 0 0">' + (frozen ? 'مفيش ملاحظات مسجّلة في المحضر.' : 'مفيش ملاحظات لسه — أي عضو لجنة يقدر يسجل ملاحظة على المخزن أو على صنف.') + '</p>';
}
ns.slice(0, 8).forEach(function(n, ix){
var it = (!frozen && n.itemId) ? itemById(n.itemId) : null;
var d = (!frozen && it && it.counted_qty != null) ? Number(it.counted_qty) - Number(it.book_qty) : 0;
h += '<div style="border-top:1px solid var(--border);padding:12px 0' + (ix === 0 ? ';border-top:0' : '') + '">' +
'<div class="rowflex" style="align-items:flex-start;gap:10px">' +
'<div style="flex:1;min-width:0">' +
'<div class="rowflex"><b style="font-size:15px">' + esc(n.by || "—") + '</b><span class="spacer"></span><span class="small mut">' + (n.at ? fmtClockS(n.at) : "") + '</span></div>' +
'<div class="small mut" style="margin-top:2px">' + esc(n.roleAr || "عضو لجنة — ملاحظات") + ' · مش بيعدّ</div>' +
'</div>' +
(n.photo ? '<img src="' + n.photo + '" alt="صورة الملاحظة" style="width:52px;height:52px;object-fit:cover;border-radius:12px" />' : '<span style="display:inline-flex;align-items:center;justify-content:center;width:52px;height:52px;border-radius:12px;background:var(--accent-soft);color:var(--accent);font-size:18px">📷</span>') +
'</div>' +
(n.text ? '<div style="margin-top:8px;line-height:1.6">' + esc(n.text) + '</div>' : '') +
'<div class="rowflex" style="margin-top:8px;gap:6px;flex-wrap:wrap">' +
(frozen ? (n.itemLabel ? '<span class="chip grey">على صنف: ' + esc(n.itemLabel) + '</span>' : '<span class="chip grey">على المخزن</span>') : (it ? '<span class="chip grey">على صنف: ' + esc(it.sku || it.name) + '</span>' : '<span class="chip grey">على المخزن</span>')) +
(frozen ? (n.varText ? '<span class="chip ok">' + esc(n.varText) + '</span>' : '') : (n.variance && d ? '<span class="chip ok">سبب موثّق للفرق ' + (d > 0 ? '+' : '−') + num(Math.abs(d)) + '</span>' : '')) +
'</div></div>';
});
if (!frozen && me && memberRoles(me).indexOf("manager") >= 0) h += '<button type="button" class="ghost" style="width:100%;justify-content:center;margin-top:10px;min-height:48px" onclick="cmAdminOpenS()">👥 إدارة اللجنة</button>';
if (!frozen && canNoteS()) h += '<button type="button" class="ghost" style="width:100%;justify-content:center;margin-top:10px;min-height:48px" onclick="noteOpenS(' + (whId || 0) + ')">✏️ سجّل ملاحظة</button>';
h += '</div>';
return h;
}
function minutesMockHtmlS(){ return recordScreenS(); }
function goldReportHtml(items){
var h = '<h2 style="margin-top:0">💍 تقرير الذهب والفضة — ' + esc(S.company.name) + '</h2><p class="mut small">الإجماليات حسب الخامة والعيار بوحدتها الصح (جرام للذهب/الفضة، قيراط للألماظ، قطعة للتنجستن والبلاتين) · ' + fmtD(Date.now()) + '</p>';
h += goldKpiHtml(items);
h += goldTotalsHtml(items);
var pend = goldNeedsConfirmItems(items);
if (pend.length) h += '<div class="card" style="border-color:var(--warn)"><h3>⚠️ قطع تحتاج تأكيد عدّاد تاني (' + pend.length + ')</h3>' + pend.map(function(i){ return '<div class="rowflex" style="border-bottom:1px solid var(--border);padding:8px 0"><div style="flex:1"><b>' + esc(i.name) + '</b> <span class="small mut">' + esc(goldNormMaterial(i.metal_type || "ذهب")) + (i.karat ? ' عيار ' + esc(i.karat) : '') + ' · فرق وزن ' + num(goldWeightDiff(i)) + ' ' + esc(goldUnitFor(i.metal_type || "ذهب")) + ' · ' + esc(i.diff_reason || "") + '</span></div>' + (canApproveCount() ? '<button type="button" class="btn" onclick="confirmGoldCount(' + i.id + ')">✅ تأكيد العدّاد الثاني</button>' : '<span class="small mut">التأكيد من صاحب المحل / المحاسب / مشرف البرنامج</span>') + '</div>'; }).join("") + '</div>';
h += goldVarianceHtml(items);
return h;
}
function reportsHtml(){
var bt = S.company.business_type;
var goldInv = bt !== "gold" || goldInventoryOn();
var modes = goldInv ? [["variance", "⚖️ تسوية الفروق"], ["final", "📋 التقرير النهائي"], ["auditor", "🧾 تقرير المراجع الخارجي"], ["stale", "🗑️ الراكدة والتالفة"], ["journal", "📒 قيود التسوية"]] : [];
if (bt === "clothing") modes.push(["sizes", "👕 المقاسات والألوان الناقصة"]);
if (bt === "supermarket") modes.push(["expiry", "⏰ قرب انتهاء الصلاحية"]);
if (bt === "car_parts") modes.push(["parts", "🚗 القطع المتكررة النواقص"]);
if (bt === "car_parts" || bt === "workshop" || bt === "pharmacy" || bt === "supermarket") modes.push(["reorder", "📉 اللي قرب يخلص — إعادة الطلب"]);
if (bt === "pharmacy" || bt === "food_store") modes.push(["expiry", "⏰ قرب انتهاء الصلاحية"]);
if (bt === "gold" && goldInv) modes.push(["gold", "💍 تقرير الذهب والفضة"]);
if (goldAccountsOn()) modes = modes.concat(GOLD_REPORT_MODES);
 
if (!minutesAllowedS()) modes = modes.filter(function(m){ return m[0] !== "final"; });
if (modes.length && !modes.some(function(m){ return m[0] === reportMode; })) reportMode = modes[0][0];
var pend = goldInv ? scopedItems().filter(function(i){ return Number(i.diff_pending) === 1; }) : [];
var h = divisionFilterHtml();
var confR = goldInv ? scopedItems().filter(function(i){ return itemHasConflict(i); }) : [];
if (confR.length) h += conflictsHtml(confR);
h += conflictsLinkS();

if (bt === "gold" && goldInv){
var gpend = goldNeedsConfirmItems(scopedItems());
if (gpend.length){
h += '<div class="card" style="border-color:var(--warn)"><h3>⚠️ قطع تحتاج تأكيد عدّاد تاني (' + gpend.length + ') — فرق وزن لم يُؤكَّد بعد</h3>' + gpend.map(function(i){ return '<div class="rowflex" style="border-bottom:1px solid var(--border);padding:8px 0"><div style="flex:1"><b>' + esc(i.name) + '</b> <span class="small mut">' + esc(goldNormMaterial(i.metal_type || "ذهب")) + (i.karat ? ' عيار ' + esc(i.karat) : '') + ' · فرق وزن ' + num(goldWeightDiff(i)) + ' ' + esc(goldUnitFor(i.metal_type || "ذهب")) + ' · عدّه ' + esc(i.counted_by || "") + '</span></div>' + (canApproveCount() ? '<button type="button" class="btn" onclick="confirmGoldCount(' + i.id + ')">✅ تأكيد العدّاد الثاني</button>' : '<span class="small mut">التأكيد من صاحب المحل / المحاسب / مشرف البرنامج</span>') + '</div>'; }).join("") + '</div>';
}
}
h += '<div class="card" id="reports-mode-toolbar"><div class="rowflex"><div class="tabs" style="margin:0">' + modes.map(function(m){ return '<button type="button" class="' + (reportMode === m[0] ? "on" : "") + '" onclick="reportMode=\'' + m[0] + '\';render()">' + m[1] + '</button>'; }).join("") + '</div><span class="spacer"></span>' +
(hasPerm("print") ? '<button type="button" class="ghost" onclick="printCurrentReport()">🖨️ طباعة التقرير</button>' : "") +
(hasPerm("export") ? '<button type="button" class="btn" onclick="exportWarehouseCountReportS()">⬇️ تقرير الجرد للمخزن Excel</button>' + (goldInv && minutesAllowedS() ? '<button type="button" class="btn" onclick="exportMinutes()">⬇️ تصدير محضر الجرد Excel</button>' : "") + '<button type="button" class="ghost" onclick="' + (goldIsReportMode(reportMode) ? 'goldExportReportCsv(reportMode)' : 'exportCsv()') + '">⬇️ CSV</button>' : "") + '</div></div>';
if (goldInv && reportMode !== "variance") {
 
var dDay = dailyDaySel || todayCairo();
var dRows = dailyRowsS(dDay);
var dCanMoney = hasPerm("viewMoney");
var dTot = { book: 0, counted: 0, diff: 0, val: 0 };
dRows.forEach(function(r){ dTot.book += r.book; dTot.counted += r.counted; dTot.diff += r.diff; dTot.val += r.diffValue; });
h += '<div class="card"><h3 style="margin-top:0">📅 التقرير اليومي — عدّات يوم بعينه</h3>' +
'<p class="small mut" style="margin:4px 0 10px">كل العدّات اللي اتسجلت في اليوم المختار في جدول واحد مرتب (بالمخزن ثم المنطقة ثم الصنف) مع صف إجمالي — والتصدير بيشتغل من بيانات التطبيق الحالية حتى لو مفيش نت.</p>' +
'<div class="rowflex"><label>يوم التقرير <input type="date" id="daily-date" value="' + dDay + '" max="' + todayCairo() + '" onchange="dailyDaySel=this.value;render()" aria-label="اختيار يوم التقرير اليومي" /></label>' +
(hasPerm("export") ? '<button type="button" class="btn" onclick="exportDailyExcel()"' + (dRows.length ? "" : " disabled") + '>📗 تصدير Excel</button>' : "") +
'<span class="small">' + (dRows.length ? num(dRows.length) + ' عدّة مسجّلة في اليوم ده' : 'مفيش عدّات مسجّلة في اليوم ده') + '</span></div>' +
(dRows.length ? '<div style="overflow:auto;max-height:380px;margin-top:10px"><table><thead><tr><th>التاريخ</th><th>الصنف</th><th>المخزن</th><th>المنطقة</th><th>اسم العدّاد</th><th>الكمية الدفترية</th><th>الكمية المعدودة</th><th>الفرق</th><th>السبب</th><th>حالة الصورة</th>' + (dCanMoney ? '<th>قيمة الفرق</th>' : "") + '</tr></thead><tbody>' +
dRows.map(function(r){ return '<tr><td>' + fmtD(new Date(r.date + "T12:00:00").getTime()) + '</td><td><b>' + esc(r.itemName) + '</b></td><td>' + esc(r.warehouse) + '</td><td>' + esc(r.zone || "—") + '</td><td>' + esc(r.counter) + '</td><td>' + num(r.book) + '</td><td>' + num(r.counted) + '</td><td><b>' + (r.diff > 0 ? "+" : "") + num(r.diff) + '</b></td><td>' + esc(r.reason || "—") + '</td><td>' + (r.photo ? "📷 موجودة" : "بدون صورة") + '</td>' + (dCanMoney ? '<td>' + money(r.diffValue) + '</td>' : "") + '</tr>'; }).join("") +
'</tbody><tfoot><tr style="background:var(--accent-soft);font-weight:bold"><td colspan="5">الإجمالي</td><td>' + num(xlR3S(dTot.book)) + '</td><td>' + num(xlR3S(dTot.counted)) + '</td><td>' + num(xlR3S(dTot.diff)) + '</td><td colspan="2"></td>' + (dCanMoney ? '<td>' + money(xlR2S(dTot.val)) + '</td>' : "") + '</tr></tfoot></table></div>' : "") +
'</div>';
}
if (reportMode === "final") h += minutesMockHtmlS();
h += '<div class="card minutes-main-report" id="report-view">' + reportBodyHtml() + (reportMode === "final" ? minutesAddsCardHtml() : "") + '</div>';
if (reportMode === "final") h += signaturesHtml() + officialMinutesCardHtml();
return h;
}
function minutesAddsCardHtml(){
if (!minutesAllowedS()) return "";
var adds = minutesAddsRowsS();
if (!adds.length) return "";
var showMoney = hasPerm("viewMoney");
var canCost = showMoney && hasPerm("manageItems");
var noCost = showMoney ? adds.filter(function(i){ return !(minutesAddsCostS(i) > 0); }).length : 0;
var rows = adds.map(function(i){
var w = whById(i.warehouse_id) || {};
var c = minutesAddsCostS(i);
return '<tr>' +
'<td data-label="الصنف" class="minutes-additions-name"><b>' + esc(i.name) + '</b></td>' +
'<td data-label="المخزن">' + esc(w.name || "—") + '</td>' +
'<td data-label="الكمية المعدودة"><b>' + num(i.counted_qty) + ' ' + esc(i.unit || "") + '</b></td>' +
(showMoney ? '<td data-label="تكلفة الوحدة"><div class="minutes-additions-cost">' +
(canCost ? '<input id="mac-' + i.id + '" class="inp minutes-additions-input" type="number" step="any" min="0" inputmode="decimal" placeholder="اكتب التكلفة" value="' + (c > 0 ? c : "") + '" aria-label="تكلفة الوحدة للصنف ' + esc(i.name) + '" /><button type="button" class="btn minutes-additions-save" onclick="minutesAddCostSaveS(' + i.id + ')">احفظ</button>' : '<span class="minutes-additions-value">' + (c > 0 ? money(c) : '<span class="minutes-additions-missing">غير مسجلة</span>') + '</span>') +
'</div></td><td data-label="قيمة المعدود" class="minutes-additions-total">' + (c > 0 ? money(Number(i.counted_qty) * c) : '—') + '</td>' : '') +
'</tr>';
}).join("");
return '<section class="card minutes-additions-card" aria-labelledby="minutes-additions-title">' +
'<div class="minutes-additions-head"><div><div class="minutes-additions-kicker">أثناء الجرد</div><h3 id="minutes-additions-title">➕ اضافات جديدة <span class="minutes-additions-count">' + num(adds.length) + '</span></h3></div>' +
'<p>الأصناف اللي اتسجلت أثناء الجرد ومش موجودة في السيستم، تحت جدول المحضر مباشرة.</p></div>' +
(noCost ? '<p class="minutes-additions-alert" role="status">⚠️ ' + arCountS(noCost, "صنف") + ' لسه من غير تكلفة، وقيمتهم مش داخلة في الإجمالي.</p>' : '') +
'<div class="minutes-additions-table-wrap"><table class="minutes-additions-table"><thead><tr>' +
'<th scope="col">الصنف</th><th scope="col">المخزن</th><th scope="col">الكمية المعدودة</th>' + (showMoney ? '<th scope="col">تكلفة الوحدة</th><th scope="col">قيمة المعدود</th>' : '') +
'</tr></thead><tbody>' + rows + '</tbody></table></div>' +
(!showMoney ? '<p class="minutes-additions-permission-note">التكلفة والقيمة المالية مخفية حسب صلاحيات الحساب.</p>' : (!canCost ? '<p class="minutes-additions-permission-note">تعديل التكلفة يحتاج صلاحيتي «إضافة وتعديل الأصناف» و«عرض القيمة المالية».</p>' : '')) +
'</section>';
}
function reportBodyHtml(){
var items = scopedItems();
if (reportMode === "auditor") return auditorHtml(items);
if (reportMode === "stale") return staleHtml(items);
if (reportMode === "journal") return journalHtml(items);
if (reportMode === "sizes") return sizesHtml(items);
if (reportMode === "expiry") return expiryHtml(items);
if (reportMode === "parts") return partsHtml(items);
if (reportMode === "variance") return varianceScreenHtmlS(items);
if (reportMode === "reorder") return reorderHtml(items);
if (goldIsReportMode(reportMode)) return goldReportHtmlForMode(reportMode);
if (reportMode === "gold") return goldReportHtml(items);
return finalHtml(items);
}
function finalHtml(items){
if (S.company.business_type === "gold"){
var hG = '<div class="rowflex"><img src="icon-512.png" alt="" style="width:52px;height:52px;border-radius:12px" /><div><h2 style="margin:0">التقرير النهائي لجرد ' + esc(S.company.name) + '</h2><p class="small mut" style="margin:2px 0">Inventory · ' + fmtD(Date.now()) + ' · ' + esc(bizLabel(S.company.business_type)) + '</p></div></div>';
hG += goldKpiHtml(items);
hG += goldTotalsHtml(items);
hG += goldVarianceHtml(items);
hG += sectorWarehousesS().map(function(w){
var wi = items.filter(function(i){ return i.warehouse_id === w.id; });
var wt = totalsBlock(wi);
return '<h3 class="secttl">🏭 ' + esc(w.name) + ' — اتعد ' + wt.counted + ' من ' + wt.total + '</h3>' + varianceTable(wi);
}).join("");
var foundG = items.filter(function(i){ return i.origin === "found_new" || i.origin === "found_skip" || i.origin === "arrived"; });
if (foundG.length) hG += '<h3 class="secttl">➕ أصناف وُجدت/وصلت أثناء الجرد</h3><div class="tblwrap"><table><thead><tr><th>الصنف</th><th>النوع</th><th>الكمية</th><th>ملحوظة</th></tr></thead><tbody>' + foundG.map(function(i){ return '<tr><td>' + esc(i.name) + '</td><td>' + (i.origin === "found_new" ? "إضافة جديدة" : i.origin === "found_skip" ? "لم تُضَف للسيستم" : "📥 وصل أثناء الجرد") + '</td><td>' + num(i.counted_qty != null ? i.counted_qty : i.book_qty) + '</td><td class="small">' + (i.origin === "arrived" ? 'إذن ' + esc(i.arrival_permit_no) + ' · ' + esc(i.arrived_date) : "") + '</td></tr>'; }).join("") + '</tbody></table></div>';
return hG;
}
var t = totalsBlock(items);
 
var scopeWhs = sectorWarehousesS();
var scopeTxt = (divisionFilter || myDivisionScope()) ? ('القطاع: ' + (openSectorNameS() || divisionWordPl() + ' الشركة')) : 'كل مخازن الشركة';
var h = '<div class="rowflex"><img src="icon-512.png" alt="" style="width:52px;height:52px;border-radius:12px" /><div><h2 style="margin:0">التقرير النهائي لجرد ' + esc(S.company.name) + '</h2><p class="small mut" style="margin:2px 0">Inventory · ' + fmtD(Date.now()) + ' · ' + esc(bizLabel(S.company.business_type)) + '</p></div></div>';
h += '<p class="small" style="margin:8px 0 0;font-weight:700">📌 النطاق: ' + esc(scopeTxt) + ' — ' + num(scopeWhs.length) + (scopeWhs.length === 1 ? ' مخزن' : ' مخازن') + '</p>';
var netF = t.surplusVal - t.shortageVal;
h += '<div class="grid g4" style="margin:12px 0"><div class="kpi"><b>اتعدّ ' + num(t.counted) + ' من ' + num(t.total) + '</b><span>أصناف اتعدت</span></div>' + (hasPerm("viewMoney") ? '<div class="kpi"><b>' + money(t.bookVal) + '</b><span>قيمة دفتري المعدود</span></div><div class="kpi"><b>' + money(t.countVal) + '</b><span>قيمة المعدود فعليًا</span></div><div class="kpi"><b dir="ltr">' + (netF > 0 ? '+' : netF < 0 ? '−' : '') + money(Math.abs(netF)) + '</b><span>صافي الفروقات (زيادة ' + money(t.surplusVal) + ' و عجز ' + money(t.shortageVal) + ')</span></div>' : '<div class="kpi"><b>🔒</b><span>القيم المالية مخفية عن دورك — الكميات والحركات بس</span></div>') + '</div>';
h += sectorWarehousesS().map(function(w){
var wi = items.filter(function(i){ return i.warehouse_id === w.id; });
var wt = totalsBlock(wi);
return '<h3 class="secttl">🏭 ' + esc(w.name) + ' — اتعد ' + wt.counted + ' من ' + wt.total + '</h3>' + varianceTable(wi);
}).join("");
var found = items.filter(function(i){ return i.origin === "found_new" || i.origin === "found_skip" || i.origin === "arrived"; });
if (found.length) h += '<h3 class="secttl">➕ أصناف وُجدت/وصلت أثناء الجرد</h3><div class="tblwrap"><table><thead><tr><th>الصنف</th><th>النوع</th><th>الكمية</th><th>ملحوظة</th></tr></thead><tbody>' + found.map(function(i){ return '<tr><td>' + esc(i.name) + '</td><td>' + (i.origin === "found_new" ? "إضافة جديدة" : i.origin === "found_skip" ? "لم تُضَف للسيستم" : "📥 وصل أثناء الجرد") + '</td><td>' + num(i.counted_qty != null ? i.counted_qty : i.book_qty) + '</td><td class="small">' + (i.origin === "arrived" ? 'إذن ' + esc(i.arrival_permit_no) + ' · ' + esc(i.arrived_date) : "") + '</td></tr>'; }).join("") + '</tbody></table></div>';
return h;
}
function varianceScreenHtmlS(items){
var isGold = S.company.business_type === "gold";
var showValues = hasPerm("viewMoney") && moneyHereS();
var counted = isGold ? items.filter(function(i){ return i.counted_qty != null || i.weight_counted_g != null || i.carat_counted != null; }) : items.filter(function(i){ return i.counted_qty != null; });
var uncounted = Math.max(0, items.length - counted.length);
var rows = isGold ? goldVarianceRows(items).slice() : varianceRows(items).slice();
rows.sort(function(a,b){ return showValues ? Number(b.val || 0) - Number(a.val || 0) : Math.abs(Number(b.d || 0)) - Math.abs(Number(a.d || 0)); });
var shortRows = rows.filter(function(r){ return Number(r.d) < 0; });
var surplusRows = rows.filter(function(r){ return Number(r.d) > 0; });
var valueOnlyRows = rows.filter(function(r){ return !!r.valueOnly; });
var shortValue = shortRows.reduce(function(s,r){ return s + Number(r.val || 0); },0);
var surplusValue = surplusRows.reduce(function(s,r){ return s + Number(r.val || 0); },0);
var scopeLabel = (divisionFilter || myDivisionScope()) ? ('القطاع: ' + (openSectorNameS() || divisionWordPl() + ' الشركة')) : 'كل مخازن الشركة';
var h = '<section class="variance-screen" aria-labelledby="variance-screen-title" data-report-mode="variance">' +
'<header class="variance-screen-head"><div class="variance-screen-title"><div class="variance-screen-kicker">التقرير والمراجعة</div><h2 id="variance-screen-title">⚖️ تسوية الفروق</h2><p>' + esc(scopeLabel) + ' · ' + arCountS(num(items.length), 'صنف') + '</p></div>' +
'<div class="variance-screen-actions">' +
(minutesAllowedS() ? '<button type="button" class="btn" onclick="reportMode=\'final\';render();window.scrollTo({top:0})">📄 راجع المحضر</button>' : '<span class="variance-action-locked">المحضر غير متاح لهذا الحساب.</span>') +
(showValues && rows.length ? '<button type="button" class="ghost" onclick="reportMode=\'journal\';render();window.scrollTo({top:0})">📒 معاينة قيود التسوية</button>' : (rows.length && !showValues ? '<span class="variance-action-locked">معاينة القيم تتطلب صلاحية عرض القيم المالية.</span>' : '<button type="button" class="ghost" disabled aria-disabled="true">لا توجد قيود فروق لمعاينتها</button>')) +
'</div></header>' +
'<div class="variance-stats" aria-label="ملخص الفروقات">' +
'<div class="variance-stat"><span>إجمالي الأصناف</span><b>' + num(items.length) + '</b></div>' +
'<div class="variance-stat"><span>اتعدّت</span><b>' + num(counted.length) + ' <small>من ' + num(items.length) + '</small></b></div>' +
'<div class="variance-stat variance-stat-short"><span>أصناف فيها عجز</span><b>' + num(shortRows.length) + '</b></div>' +
'<div class="variance-stat variance-stat-surplus"><span>أصناف فيها زيادة</span><b>' + num(surplusRows.length) + (valueOnlyRows.length ? ' <small>+' + num(valueOnlyRows.length) + ' فرق قيمة</small>' : '') + '</b></div>' +
'</div>' +
(showValues && rows.length ? '<div class="variance-value-strip"><span>قيمة الزيادة <b>' + moneyCell(surplusValue) + '</b></span><span>قيمة العجز <b>' + moneyCell(shortValue) + '</b></span><span class="variance-value-net">صافي الفرق <b>' + (surplusValue - shortValue > 0 ? 'زيادة ' : surplusValue - shortValue < 0 ? 'عجز ' : '') + moneyCell(Math.abs(surplusValue - shortValue)) + '</b></span></div>' : '') +
(uncounted > 0 && counted.length > 0 ? '<div class="variance-state variance-state-partial" id="variance-state-partial"><b>المقارنة جزئية</b><span>اتعدّ ' + num(counted.length) + ' من ' + num(items.length) + ' أصناف. باقي ' + num(uncounted) + ' لسه ما اتعدّوش، والأرقام ممكن تتغير لما يكتمل العدّ.</span></div>' : '') +
(items.length === 0 ? '<div class="variance-state variance-state-empty" id="variance-state-empty"><span class="variance-state-icon" aria-hidden="true">📦</span><div><b>مفيش أصناف في النطاق الحالي</b><p>غيّر نطاق القطاع أو راجع المخازن الظاهرة لحسابك.</p></div></div>' : counted.length === 0 ? '<div class="variance-state variance-state-pending" id="variance-state-not-counted"><span class="variance-state-icon" aria-hidden="true">🧮</span><div><b>لسه مفيش أصناف اتعدّت</b><p>المقارنة بين الدفتري والمعدود هتظهر بعد تسجيل أول عدّة.</p></div></div>' : (!rows.length ? '<div class="variance-state variance-state-clear" id="variance-state-no-difference"><span class="variance-state-icon" aria-hidden="true">✓</span><div><b>' + (uncounted ? 'كل الأصناف المعدودة مطابقة للدفتري حتى الآن' : 'كل الأصناف مطابقة للدفتري') + '</b><p>' + (uncounted ? 'مفيش فروقات في العدّ المسجل، لكن المقارنة لسه جزئية.' : 'مفيش فروقات للتسوية أو لمعاينة قيودها.') + '</p></div></div>' : '')) +
(rows.length ? (function(){
var shown = rows.filter(function(r){ return varFilterS === "short" ? Number(r.d)<0 : varFilterS === "surp" ? Number(r.d)>0 : true; });
var tabs = '<div class="variance-filters" role="group" aria-label="فلترة الفروقات">' + [["all","الكل " + num(rows.length)],["short","عجز " + num(shortRows.length)],["surp","زيادة " + num(surplusRows.length)]].map(function(o){ return '<button type="button" class="variance-filter' + (varFilterS===o[0] ? ' on' : '') + '" aria-pressed="' + (varFilterS===o[0]) + '" onclick="setVarFilterS(\'' + o[0] + '\')">' + o[1] + '</button>'; }).join("") + '</div>';
function measures(r){
var it=r.i, unit=it.unit || "قطعة", book, actual;
if (isGold){
var mat=goldNormMaterial(it.metal_type || "ذهب"); unit=r.unit || goldUnitFor(mat);
if (goldIsDiamond(mat)){ var cv=goldCarat(it,true); book=num(Number(it.carat_weight||0))+" قيراط"; actual=num(cv != null ? cv : Number(it.carat_weight||0))+" قيراط"; }
else if (goldIsGram(mat)){ var gv=goldGross(it,true); book=num(Number(it.weight_book_g||0))+" جم"; actual=num(gv != null ? gv : Number(it.weight_book_g||0))+" جم"; }
else { book=num(it.book_qty)+" قطعة"; actual=num(it.counted_qty != null ? it.counted_qty : it.book_qty)+" قطعة"; }
} else { book=num(it.book_qty)+" "+unit; actual=num(it.counted_qty)+" "+unit; }
return {book:book,actual:actual,unit:unit};
}
function diffChip(r){
if (r.valueOnly) return '<span class="variance-diff-chip variance-diff-value">فرق قيمة</span>';
var plus=Number(r.d)>0;
return '<span class="variance-diff-chip ' + (plus ? 'variance-diff-surplus' : 'variance-diff-short') + '">' + (plus ? 'زيادة ' + num(Math.abs(r.d)) : 'عجز ' + num(Math.abs(r.d))) + ' ' + esc(measures(r).unit) + '</span>';
}
function reasonBlock(r){
var it=r.i, cp=it.diff_counterpart_id ? itemById(it.diff_counterpart_id) : null;
var reason=it.diff_reason || "السبب غير مسجل";
var status=Number(it.diff_pending)===1 || (isGold && Number(it.gold_needs_confirm)===1) ? '<span class="chip warn">⏳ معلّق</span>' : (it.diff_reason ? '<span class="chip grey">سبب مسجل</span>' : '<span class="chip danger">سبب غير مسجل</span>');
var change=canChangeReasonS(it) ? '<button type="button" class="ghost variance-reason-edit" onclick="changeReasonPromptS(' + it.id + ')" aria-label="اكتب أو غيّر سبب فرق ' + esc(it.name) + '">' + (it.diff_reason ? '✏️ تغيير السبب' : '✏️ اكتب السبب') + '</button>' : (!it.diff_reason ? '<span class="variance-reason-locked">تسجيل السبب متاح بعد إغلاق العدّ</span>' : '');
var extras=[];
if (cp) extras.push('الصنف المقابل: ' + esc(cp.name) + ' · دفتري ' + num(cp.book_qty) + (cp.counted_qty!=null ? ' · معدود ' + num(cp.counted_qty) : ' · لم يُعدّ'));
if (it.diff_permit_no) extras.push('رقم الإذن: ' + esc(it.diff_permit_no));
if (it.counted_by) extras.push('عدّه: ' + esc(it.counted_by));
if (it.diff_photo_key) extras.push('<a href="' + esc(photoUrl(it.diff_photo_key)) + '" target="_blank" rel="noopener noreferrer">📷 صورة الإثبات</a>');
else extras.push('لا توجد صورة إثبات مسجلة');
if (it.diff_barcode) extras.push('باركود موثّق: <b dir="ltr">' + esc(it.diff_barcode) + '</b>');
return '<div class="variance-reason"><span class="variance-reason-text">' + esc(reason) + '</span>' + status + (extras.length ? '<details class="variance-more"><summary>التوثيق والتفاصيل</summary><div>' + extras.map(function(x){ return '<span>' + x + '</span>'; }).join("") + '</div></details>' : '') + change + '</div>';
}
function row(r){ var m=measures(r); return '<tr><td><b>' + esc(r.i.name) + '</b>' + (r.i.sku ? '<span class="variance-item-code" dir="ltr">' + esc(r.i.sku) + '</span>' : '') + '<span class="variance-item-warehouse">' + esc(whNameS(r.i.warehouse_id)) + (r.i.zone ? ' · منطقة ' + esc(r.i.zone) : '') + '</span></td><td>' + m.book + '</td><td>' + m.actual + '</td><td>' + diffChip(r) + '</td><td>' + (showValues ? moneyCell(r.val) : '<span class="variance-value-hidden">—</span>') + '</td><td>' + reasonBlock(r) + '</td></tr>'; }
var table = shown.length ? '<div class="tblwrap variance-desktop-table"><table><thead><tr><th>الصنف</th><th>دفتري</th><th>معدود</th><th>الفرق</th><th>القيمة</th><th>السبب والتوثيق</th></tr></thead><tbody>' + shown.map(row).join("") + '</tbody></table></div>' : '<div class="variance-state variance-state-clear"><b>مفيش فروقات في النوع ده.</b></div>';
var cards = shown.length ? '<div class="variance-mobile-list">' + shown.map(function(r){var m=measures(r);return '<article class="variance-mobile-card"><header><div><b>' + esc(r.i.name) + '</b>' + (r.i.sku ? '<span class="variance-item-code" dir="ltr">' + esc(r.i.sku) + '</span>' : '') + '<span class="variance-item-warehouse">' + esc(whNameS(r.i.warehouse_id)) + (r.i.zone ? ' · منطقة ' + esc(r.i.zone) : '') + '</span></div>' + diffChip(r) + '</header><div class="variance-mobile-measures"><div><span>دفتري</span><b>' + m.book + '</b></div><div><span>معدود</span><b>' + m.actual + '</b></div><div><span>القيمة</span><b>' + (showValues ? moneyCell(r.val) : '—') + '</b></div></div>' + reasonBlock(r) + '</article>';}).join("") + '</div>' : '';
return tabs + table + cards;
})() : '') +
'<aside class="variance-post-note"><b>المعاينة لا ترحّل قيودًا ولا تغيّر الأرصدة.</b><span>راجع المحضر أو معاينة قيود التسوية بالأزرار أعلاه؛ إجراءات الاعتماد الحالية كما هي.</span></aside>' +
'</section>';
return h;
}
function auditorHtml(items){
var t = totalsBlock(items);
var h = '<h2 style="margin-top:0">🧾 تقرير المراجع الخارجي — ' + esc(S.company.name) + '</h2><p class="mut small">معدّ لأغراض المراجعة الخارجية والضرائب · تاريخ الإصدار: ' + fmtD(Date.now()) + '</p>';
h += '<div class="grid g4" style="margin:12px 0"><div class="kpi"><b>' + t.total + '</b><span>إجمالي الأصناف</span></div><div class="kpi"><b>' + t.counted + '</b><span>أصناف تم جردها فعليًا</span></div>' + (hasPerm("viewMoney") ? '<div class="kpi"><b>' + money(t.surplusVal) + '</b><span>إجمالي قيمة الزيادة</span></div><div class="kpi"><b>' + money(t.shortageVal) + '</b><span>إجمالي قيمة العجز</span></div>' : '<div class="kpi"><b>🔒</b><span>القيم المالية مخفية عن دورك</span></div>') + '</div>';
h += '<h3 class="secttl">القيم حسب المخزن</h3><div class="tblwrap"><table><thead><tr><th>المخزن</th><th>أصناف</th><th>اتعد</th><th>قيمة الزيادة</th><th>قيمة العجز</th></tr></thead><tbody>' + sectorWarehousesS().map(function(w){ var wi = items.filter(function(i){ return i.warehouse_id === w.id; }); var wt = totalsBlock(wi); return '<tr><td>' + esc(w.name) + '</td><td>' + wt.total + '</td><td>' + wt.counted + '</td><td>' + moneyCell(wt.surplusVal) + '</td><td>' + moneyCell(wt.shortageVal) + '</td></tr>'; }).join("") + '</tbody></table></div>';
h += '<h3 class="secttl">كشف الفروقات الكامل</h3>' + varianceTable(items);
var missingAssets = S.assets.filter(function(a){ return a.status === "missing"; });
if (missingAssets.length) h += '<h3 class="secttl">أصول مفقودة</h3><p>' + missingAssets.map(function(a){ return "• " + esc(a.name) + " (" + esc(a.serial) + ")"; }).join("<br>") + '</p>';
h += '<div class="grid g3" style="margin-top:22px;text-align:center"><div>توقيع مشرف الجرد<br><br>…………………</div><div>توقيع المدير المالي<br><br>…………………</div><div>المراجع الخارجي والختم<br><br>…………………</div></div>';
return h;
}
function staleHtml(items){
var h = '<h2 style="margin-top:0">🗑️ تقرير الراكدة والتالفة والقرارات</h2>';
var zero = items.filter(function(i){ return Number(i.open_qty) + Number(i.in_qty) - Number(i.out_qty) === 0 && Number(i.book_qty) === 0 && i.origin === "system"; });
var countedZero = items.filter(function(i){ return i.counted_qty != null && Number(i.counted_qty) === 0; });
var damaged = items.filter(function(i){ return /تلف|تالف|كسر/.test(i.diff_reason || ""); });
var bigVar = varianceRows(items).filter(function(r){ return Number(r.i.book_qty) > 0 && Math.abs(r.d) / Number(r.i.book_qty) > 0.25; });
function sec(title, arr, cols){
if (!arr.length) return "";
return '<h3 class="secttl">' + title + ' (' + arr.length + ')</h3><div class="tblwrap"><table><thead><tr>' + cols.map(function(c){ return '<th>' + c + '</th>'; }).join("") + '<th>القرار</th></tr></thead><tbody>' + arr.map(function(i){ return '<tr><td><b>' + esc(i.name) + '</b></td><td>' + num(i.book_qty) + '</td><td>' + (i.counted_qty != null ? num(i.counted_qty) : "—") + '</td><td class="small">' + esc(i.diff_reason || "") + '</td><td style="min-width:110px;border-bottom:1px solid #999"></td></tr>'; }).join("") + '</tbody></table></div>';
}
h += sec("أصناف رصيدها الختامي صفر (راكدة)", zero, ["الصنف", "دفتري", "معدود", "ملحوظة"]);
h += sec("أصناف اتعدت صفر", countedZero, ["الصنف", "دفتري", "معدود", "السبب"]);
h += sec("أصناف موثق لها تلف", damaged, ["الصنف", "دفتري", "معدود", "التوثيق"]);
if (bigVar.length) h += '<h3 class="secttl">فروقات أكبر من ٢٥٪ (' + bigVar.length + ')</h3>' + varianceTable(bigVar.map(function(r){ return r.i; }));
var todayS = todayCairo();
var expRowsS = items.filter(function(i){ return i.expiry_date; }).map(function(i){ return { i: i, days: Math.round((new Date(i.expiry_date + "T00:00:00") - new Date(todayS + "T00:00:00")) / 86400000) }; }).filter(function(r){ return r.days < 0; });
var nearRowsS = items.filter(function(i){ return i.expiry_date; }).map(function(i){ return { i: i, days: Math.round((new Date(i.expiry_date + "T00:00:00") - new Date(todayS + "T00:00:00")) / 86400000) }; }).filter(function(r){ return r.days >= 0 && r.days <= expiryDays(); }).sort(function(a, b){ return a.days - b.days; });
if (S.company.business_type !== "gold"){
if (expRowsS.length) h += '<h3 class="secttl">أصناف منتهية الصلاحية (' + expRowsS.length + ')</h3><p>' + expRowsS.map(function(r){ return "• " + esc(r.i.name) + " — انتهت " + esc(r.i.expiry_date); }).join("<br>") + '</p>';
if (nearRowsS.length) h += '<h3 class="secttl">' + (Number(S.company.expiry_alert_days) > 0 ? "أصناف هتنتهي خلال " + expiryWindowAr() + " يوم — نافذة مضبوطة من تبويب الشركة" : S.company.business_type === "pharmacy" ? "أدوية هتنتهي خلال ٩٠ يوم — تنبيه الصيدلية الصارم" : S.company.business_type === "food_store" ? "بضاعة هتنتهي خلال ٣٠ يوم — تتباع الأول (FIFO)" : "أصناف هتنتهي خلال " + expiryWindowAr() + " يوم") + ' (' + nearRowsS.length + ')</h3><p>' + nearRowsS.map(function(r){ return "• " + esc(r.i.name) + " — تنتهي " + esc(r.i.expiry_date) + " (باقي " + num(r.days) + " يوم)" + (r.i.batch_no ? " · تشغيلة " + esc(r.i.batch_no) : ""); }).join("<br>") + '</p>';
}
var badAssets = S.assets.filter(function(a){ return a.condition === "damaged" || a.condition === "out_of_service" || a.status === "missing"; });
if (badAssets.length) h += '<h3 class="secttl">أصول تالفة/خارج الخدمة/مفقودة</h3><p>' + badAssets.map(function(a){ return "• " + esc(a.name) + " — " + COND_AR[a.condition] + (a.status === "missing" ? " — مفقود" : ""); }).join("<br>") + '</p>';
if (!zero.length && !countedZero.length && !damaged.length && !bigVar.length && !badAssets.length) h += '<p class="mut">مفيش بنود في التقرير ده — المخزون نضيف ✅</p>';
return h;
}
function sizesHtml(items){
var groups = {};
items.forEach(function(i){ var key = i.name + "|" + (i.size || ""); (groups[key] = groups[key] || []).push(i); });
var missing = [];
Object.keys(groups).forEach(function(k){
var g = groups[k];
var sizesPresent = {}; g.forEach(function(i){ sizesPresent[i.size] = true; });
var allSizes = []; items.forEach(function(i){ if (i.size && allSizes.indexOf(i.size) < 0) allSizes.push(i.size); });
var miss = allSizes.filter(function(s){ return !sizesPresent[s]; });
if (miss.length) missing.push({ name: g[0].name, miss: miss });
});
var colorGroups = {};
items.forEach(function(i){ var key = i.name + "|" + (i.color || ""); (colorGroups[key] = colorGroups[key] || []).push(i); });
var deadColors = Object.keys(colorGroups).filter(function(k){ return colorGroups[k].every(function(i){ return (i.counted_qty != null ? Number(i.counted_qty) : Number(i.book_qty)) === 0; }); });
var seasonByModel = {};
items.forEach(function(i){ if (i.season && !seasonByModel[i.name]) seasonByModel[i.name] = i.season; });
var modelColor = {};
items.forEach(function(i){ var k = i.name + "|" + (i.color || ""); (modelColor[k] = modelColor[k] || []).push(i); });
var singleOut = [];
Object.keys(modelColor).forEach(function(k){
var g = modelColor[k]; if (g.length < 3) return;
var zeros = g.filter(function(i){ return actualQty(i) === 0 && Number(i.book_qty) > 0; });
var avail = g.filter(function(i){ return actualQty(i) > 0; });
if (zeros.length === 1 && avail.length >= 2){ var pp = k.split("|"); singleOut.push({ name: pp[0], color: pp[1], size: zeros[0].size, season: zeros[0].season || seasonByModel[pp[0]] || "" }); }
});
var h = '<h2 style="margin-top:0">👕 تقرير المقاسات والألوان الناقصة</h2>';
if (singleOut.length) h += '<h3 class="secttl">⚠ مقاس واحد بس خلص من موديل بيتباع كويس (' + singleOut.length + ')</h3><p class="small mut">الموديلات دي باقي مقاساتها متاحة والمقاس ده بس اللي كميته صفر — غالبًا هو المقاس اللي بيتحرك، فيتطلب لوحده بسرعة.</p>' + singleOut.map(function(m){ return '<p>• <b>' + esc(m.name) + '</b> — لون «' + esc(m.color || "—") + '» مقاس ' + esc(m.size) + (m.season ? ' · موسم ' + esc(m.season) : '') + '</p>'; }).join("");
h += missing.length ? '<h3 class="secttl">مقاسات ناقصة حسب المنتج</h3>' + missing.map(function(m){ return '<p>• <b>' + esc(m.name) + '</b> — المقاسات الناقصة: ' + m.miss.map(esc).join("، ") + '</p>'; }).join("") : '<p class="mut">مفيش مقاسات ناقصة مكتشفة.</p>';
h += deadColors.length ? '<h3 class="secttl">ألوان خلصت بالكامل</h3>' + deadColors.map(function(k){ var p = k.split("|"); return '<p>• <b>' + esc(p[0]) + '</b> — لون «' + esc(p[1] || "—") + '» كميته صفر في كل مقاساته' + (seasonByModel[p[0]] ? ' · موسم ' + esc(seasonByModel[p[0]]) : '') + '</p>'; }).join("") : "";
return h;
}
function expiryHtml(items){
var today = todayCairo();
var rows = items.filter(function(i){ return i.expiry_date; }).map(function(i){
var days = Math.round((new Date(i.expiry_date + "T00:00:00") - new Date(today + "T00:00:00")) / 86400000);
return { i: i, days: days };
}).filter(function(r){ return r.days <= expiryDays(); }).sort(function(a, b){ return a.days - b.days; });
var noDate = items.filter(function(i){ return !i.expiry_date; }).length;
var h = '<h2 style="margin-top:0">⏰ تقرير قرب انتهاء الصلاحية</h2><p class="mut small">أصناف منتهية أو هتنتهي خلال ' + expiryWindowAr() + ' يوم' + (S.company.business_type === "pharmacy" ? " (نافذة الصيدلية الصارمة: ٩٠ يوم)" : S.company.business_type === "food_store" ? " — الأقرب انتهاءً يتباع الأول (FIFO)" : "") + ' · أصناف من غير تاريخ صلاحية مسجّل: ' + noDate + '</p>';
h += rows.length ? '<div class="tblwrap"><table><thead><tr><th>الصنف</th><th>القسم</th>' + (bizBatch() ? '<th>التشغيلة</th>' : '') + (bizProduction() ? '<th>تاريخ الإنتاج</th>' : '') + '<th>تاريخ الانتهاء</th><th>الأيام المتبقية</th><th>الكمية الفعالة</th></tr></thead><tbody>' + rows.map(function(r){ return '<tr><td><b>' + esc(r.i.name) + '</b>' + (Number(r.i.needs_fridge) === 1 ? ' <span class="chip">❄ تلاجة</span>' : '') + (Number(r.i.controlled_drug) === 1 ? ' <span class="chip grey">📋 جدول</span>' : '') + '</td><td>' + esc(r.i.category) + '</td>' + (bizBatch() ? '<td dir="ltr" style="text-align:left">' + esc(r.i.batch_no || "—") + '</td>' : '') + (bizProduction() ? '<td>' + esc(r.i.production_date || "—") + '</td>' : '') + '<td>' + esc(r.i.expiry_date) + '</td><td>' + (r.days < 0 ? '<span class="chip danger">منتهية من ' + num(-r.days) + ' يوم</span>' : '<span class="chip warn">' + num(r.days) + ' يوم</span>') + '</td><td>' + num(r.i.counted_qty != null ? r.i.counted_qty : r.i.book_qty) + '</td></tr>'; }).join("") + '</tbody></table></div>' : '<p class="mut">مفيش أصناف منتهية أو قريبة من الانتهاء ✅</p>';
return h;
}
function partsHtml(items){
var vr = varianceRows(items).filter(function(r){ return r.d < 0; });
var enriched = vr.map(function(r){
var rec = S.baselines.some(function(b){ return (b.sku && b.sku === r.i.sku) || normAr(b.name) === normAr(r.i.name); }) && S.baselines.some(function(b){ return ((b.sku && b.sku === r.i.sku) || normAr(b.name) === normAr(r.i.name)) && Number(b.qty) < Number(b.book_qty); });
return { r: r, rec: rec };
}).sort(function(a, b){ return (b.rec ? 1 : 0) - (a.rec ? 1 : 0); });
var h = '<h2 style="margin-top:0">🚗 القطع المتكررة النواقص</h2>';
h += enriched.length ? '<div class="tblwrap"><table><thead><tr><th>القطعة</th><th>OEM</th><th>البديل</th><th>الموديل</th><th>العجز</th><th>قيمته</th><th>متكرر؟</th><th>الحد الأدنى</th><th>بديل متوافق مقترح</th></tr></thead><tbody>' + enriched.map(function(e){ return '<tr><td><b>' + esc(e.r.i.name) + '</b></td><td dir="ltr" style="text-align:left">' + esc(e.r.i.oem_no) + '</td><td dir="ltr" style="text-align:left">' + esc(e.r.i.alt_no) + '</td><td>' + esc([e.r.i.car_brand, e.r.i.car_model].filter(Boolean).join(" ")) + ' ' + esc(e.r.i.car_years) + '</td><td>' + num(-e.r.d) + '</td><td>' + moneyCell(e.r.val) + '</td><td>' + (e.rec ? "🔁 أيوه — كان ناقص السنة اللي فاتت كمان" : "—") + '</td><td>' + (Number(e.r.i.min_qty) > 0 ? num(e.r.i.min_qty) : "—") + '</td><td>' + esc(e.r.i.compat_alt || "—") + '</td></tr>'; }).join("") + '</tbody></table></div>' : '<p class="mut">مفيش عجز في قطع الغيار في الجرد ده ✅</p>';
return h;
}
function reorderHtml(items){
var bt = S.company.business_type;
var rows = items.filter(function(i){ return Number(i.min_qty) > 0 && actualQty(i) <= Number(i.min_qty); }).map(function(i){
return { i: i, act: actualQty(i), needed: Math.max(0, 2 * Number(i.min_qty) - actualQty(i)) };
}).sort(function(a, b){ return (Number(b.i.vital_drug) - Number(a.i.vital_drug)) || (a.act - b.act); });
var h = '<div id="reorder-report"><h2 style="margin-top:0">📉 تقرير «اللي قرب يخلص» — إعادة الطلب</h2><p class="mut small">أصناف رصيدها الفعلي (المعدود لو اتعدت، والدفتري لو لسه) وصل للحد الأدنى لإعادة الطلب أو أقل — «المطلوب طلبه» بيكمّل الرصيد لضعف الحد الأدنى.' + (bt === "pharmacy" ? ' الأدوية الحيوية ❤️ على رأس القائمة لأنها مينفعش تخلص خالص.' : '') + '</p>';
if (!rows.length) return h + '<p class="mut">مفيش أصناف وصلت للحد الأدنى — حدّد «الحد الأدنى لإعادة الطلب» للأصناف المهمة من نموذج إضافة الصنف أو عمود الشيت.</p></div>';
var cols = '<th>الصنف</th>' + (bizCompat() ? '<th>OEM</th>' : '') + '<th>الرصيد الفعلي</th><th>الحد الأدنى</th><th>المطلوب طلبه</th>' + (bizCompat() ? '<th>بديل متوافق لو خلصت</th>' : '') + (bt === "pharmacy" ? '<th>تنبيهات</th>' : '');
h += '<div class="tblwrap"><table><thead><tr>' + cols + '</tr></thead><tbody>' + rows.map(function(r){
return '<tr><td><b>' + esc(r.i.name) + '</b>' + (r.i.sku ? ' <span class="small mut" dir="ltr">' + esc(r.i.sku) + '</span>' : '') + '</td>' +
(bizCompat() ? '<td dir="ltr" style="text-align:left">' + esc(r.i.oem_no || "—") + '</td>' : '') +
'<td>' + num(r.act) + ' ' + esc(r.i.unit) + '</td><td>' + num(r.i.min_qty) + '</td><td><b>' + num(r.needed) + ' ' + esc(r.i.unit) + '</b></td>' +
(bizCompat() ? '<td>' + esc(r.i.compat_alt || "—") + '</td>' : '') +
(bt === "pharmacy" ? '<td>' + (Number(r.i.vital_drug) === 1 ? '<span class="chip danger">❤️ حيوي — مينفعش يخلص</span> ' : '') + (Number(r.i.needs_fridge) === 1 ? '<span class="chip">❄ تلاجة</span> ' : '') + (Number(r.i.controlled_drug) === 1 ? '<span class="chip grey">📋 جدول</span>' : '') + '</td>' : '') + '</tr>';
}).join("") + '</tbody></table></div></div>';
return h;
}
function journalHtml(items){
if (!hasPerm("viewMoney")) return '<h2 style="margin-top:0">📒 قيود التسوية المحاسبية للجرد</h2><p class="warnmsg">🔒 قيود التسوية كلها قيم مالية — ودورك الحالي بيشوف الكميات والحركات بس. القيم بتظهر للمحاسب والمدير المالي ورئيس مجلس الإدارة، أو بصلاحية «عرض القيم المالية» من صفحة الصلاحيات.</p>';
var h = '<h2 style="margin-top:0">📒 قيود التسوية المحاسبية للجرد</h2><p class="mut small">قيد عجز وقيد زيادة لكل مخزن: فرق الكمية × <b>تكلفة الوحدة</b> (متوسط التكلفة المتحرك، وإلا آخر سعر شراء مسجّل). سعر البيع مش أساس تقييم في القيود. الأصناف اللي من غير تكلفة بتتحسب صفر وبتتعلّم.</p>';
var noPrice = 0;
h += sectorWarehousesS().map(function(w){
var wi = items.filter(function(i){ return i.warehouse_id === w.id; });
var vr = varianceRows(wi);
var sh = vr.filter(function(r){ return r.d < 0; }); var su = vr.filter(function(r){ return r.d > 0; });
sh.concat(su).forEach(function(r){ if (!r.unit) noPrice++; });
var shVal = sh.reduce(function(s, r){ return s + r.val; }, 0); var suVal = su.reduce(function(s, r){ return s + r.val; }, 0);
if (!vr.length) return "";
return '<h3 class="secttl">🏭 ' + esc(w.name) + '</h3><div class="tblwrap"><table><thead><tr><th>القيد</th><th>مدين</th><th>دائن</th><th>المبلغ</th></tr></thead><tbody>' +
(shVal > 0 ? '<tr><td>قيد العجز</td><td>ح/ عجز وتسويات الجرد</td><td>ح/ المخزون — ' + esc(w.name) + '</td><td>' + money(shVal) + '</td></tr>' : "") +
(suVal > 0 ? '<tr><td>قيد الزيادة</td><td>ح/ المخزون — ' + esc(w.name) + '</td><td>ح/ زيادة وفروق الجرد</td><td>' + money(suVal) + '</td></tr>' : "") +
'</tbody></table></div>';
}).join("");
if (noPrice) h += '<p class="warnmsg">⚠️ فيه ' + noPrice + ' صنف فيه فرق من غير تكلفة وحدة مسجّلة — قيمته في القيود صفر لحد ما تتسجل تكلفته (سعر البيع مش بديل عنها).</p>';
return h;
}
function printCurrentReport(){
var el = $("report-view");
var pa = $("printarea");
if (el && pa){ pa.innerHTML = el.innerHTML; window.print(); }
}
function cmChainResolvedS(chain, whId){
if (!chain || !chain.length) return false;
return chain.every(function(r){ return cmSeatStateS(cmSeatKeyOfS(r), whId) !== "pending"; });
}
function cmProxyOpenS(whId, role){
var seat = cmSeatByKeyS(whId, role); if (!seat || !me) return;
openModal('<h3>✍️ توقيع بالإنابة</h3>' +
'<p class="small mut" style="line-height:1.6">بتوقّع بدل «' + esc(seat.name) + '» (' + esc(CHAIN_LABEL_S[role] || "") + '). المحضر بيسجل اسمك واسمه والوقت والسبب، والتوقيع بيظهر «بالإنابة» مش توقيعه هو.</p>' +
'<label class="lbl" for="cmx-reason">سبب الإنابة *</label>' +
'<textarea id="cmx-reason" class="inp" rows="3" maxlength="300" placeholder="مثال: العضو في إجازة / مرض / خارج المدينة"></textarea>' +
'<div class="rowflex" style="margin-top:10px"><button type="button" class="btn" onclick="cmProxySaveS(' + whId + ',\'' + role + '\')">وقّع بالإنابة</button><button type="button" class="ghost" onclick="closeModal()">إلغاء</button></div>');
}
function cmRefuseOpenS(whId, role){
var seat = cmSeatByKeyS(whId, role); if (!seat || !me) return;
if (!cmIsSupervisorS()){ setMsg(errMsg(new Error("تسجيل الرفض من صلاحية مشرف الجرد بس"))); return; }
openModal('<h3>🚫 رفض موثّق للتوقيع</h3>' +
'<p class="small mut" style="line-height:1.6">بتسجل إن «' + esc(seat.name) + '» (' + esc(CHAIN_LABEL_S[role] || "") + ') مش هيوقّع، والسبب. المحضر بيتقفل عليه بـ «مغلق بدون توقيع» واسمك كمسجّل للرفض.</p>' +
'<label class="lbl" for="cmx-reason">سبب الرفض *</label>' +
'<textarea id="cmx-reason" class="inp" rows="3" maxlength="300" placeholder="مثال: اعترض على فروقات مش موثقة / رفض الاعتماد قبل المراجعة"></textarea>' +
'<div class="rowflex" style="margin-top:10px"><button type="button" class="btn" onclick="cmRefuseSaveS(' + whId + ',\'' + role + '\')">سجّل الرفض</button><button type="button" class="ghost" onclick="closeModal()">إلغاء</button></div>');
}
function seatHasS(m, seat){ if (!m) return false; var a = cmActiveSeatsS(cmReportWhIdS || 0); for (var i = 0; i < a.length; i++){ if (a[i].key === seat) return !!(a[i].memberId && String(a[i].memberId) === String(m.id)); } return false; }
function chainDoneS(){ rebuildChainS(cmReportWhIdS || 0); var whC = cmReportWhIdS ? whById(cmReportWhIdS) : null; return APPROVAL_CHAIN_S.length > 0 && APPROVAL_CHAIN_S.every(function(r){ return S.signatures.some(function(s){ return s.role === r && cmNameInWhSectorS(s.signer_name, whC); }); }); }
function signaturesHtml(){
rebuildChainS(cmReportWhIdS || 0);
var whSig = cmReportWhIdS ? whById(cmReportWhIdS) : null;
var sigOkS = function(sg){ return (sg && cmNameInWhSectorS(sg.signer_name, whSig)) ? sg : null; };
var h = '<div class="card"><h3>✍️ التوقيعات الإلكترونية على التقرير (اختيارية)</h3>' +
'<p class="small mut" style="margin:0 0 10px;line-height:1.6">الإمضاء الأساسي <b>حي على المحضر المطبوع</b> بعد انتهاء الجرد — التوقيع الإلكتروني هنا اختياري للي يحب يوقّع من التطبيق، ومش شرط لطباعة المحضر ولا لاعتماده.</p>' +
'<div style="border:1px solid var(--border);border-radius:12px;padding:10px;margin-bottom:12px"><b>🔗 توقيعات إلكترونية اختيارية — مش شرط للاعتماد ولا للطباعة:</b> ' + APPROVAL_CHAIN_S.map(function(r, ix){ var sg = sigOkS(S.signatures.find(function(s){ return s.role === r; })); var miss = chainPrevMissingS(r); return '<span class="chip ' + (sg ? "ok" : miss ? "grey" : "warn") + '">' + (ix + 1) + ". " + CHAIN_LABEL_S[r] + (sg ? " ✓ " + fmtDT(sg.created_at) : " — اختياري") + '</span>'; }).join(" ← ") + (chainDoneS() ? '<div class="small" style="margin-top:6px;color:var(--ok,#15803d);font-weight:700">✅ اكتملت السلسلة — المحضر الرسمي جاهز للطباعة PDF من البطاقة اللي تحت التوقيعات.</div>' : "") + '</div><div class="grid g3">';
cmSignSeatsS().forEach(function(sr0){ var sr = [sr0.key, ROLE_AR_S[sr0.role] + (sr0.name ? " — " + sr0.name : "")];
var sig = sigOkS(S.signatures.find(function(s){ return s.role === sr[0]; }));
var mine = me && seatHasS(me, sr[0]);
 
var sigSrc = sig ? (sig.sigUrl || (sig.blob_key && sig.blob_key.indexOf("signatures/") === 0 ? photoUrl(sig.blob_key) : "")) : "";
h += '<div style="border:1px solid var(--border);border-radius:14px;padding:12px;text-align:center"><b>' + sr[1] + '</b>' +
(sig ? '<div>' + (sigSrc ? '<img src="' + esc(sigSrc) + '" alt="توقيع ' + sr[1] + '" style="max-height:80px;max-width:100%" onerror="sigImgErr(this)" /><p class="sig-err small" style="display:none;color:var(--danger);font-weight:700">⚠️ تعذّر تحميل صورة التوقيع — حدّث الصفحة، ولو فضلت كده أعد التوقيع من جديد</p>' : '<p class="small" style="color:var(--danger);font-weight:700">⚠️ تعذّر تحميل صورة التوقيع — حدّث الصفحة، ولو فضلت كده أعد التوقيع من جديد</p>') + '<div class="small mut">' + (String(sig.signer_name || "") !== String(sr0.name || "") ? 'وقّع: ' + esc(sig.signer_name) + ' · ' : "") + fmtDT(sig.created_at) + '</div>' + (myRoles().indexOf("manager") >= 0 ? '<button type="button" class="danger-btn" onclick="removeSignature(\'' + sr[0] + '\')">حذف التوقيع</button>' : "") + '</div>'
: '<p class="mut small">لسه مفيش توقيع</p>') +
(mine && chainPrevMissingS(sr[0]) ? '<p class="small" style="color:var(--warn);font-weight:700">🔒 لازم توقيع «' + CHAIN_LABEL_S[chainPrevMissingS(sr[0])] + '» الأول — الاعتماد بالترتيب: أمين المخزن ← العضو الفني ← المحاسب ← المدير المالي</p>' : mine ? '<canvas class="sig" id="sig-' + sr[0] + '" width="520" height="150" aria-label="لوحة توقيع ' + sr[1] + '"></canvas><div class="rowflex" style="justify-content:center;margin-top:6px"><button type="button" class="ghost" onclick="clearSig(\'' + sr[0] + '\')">مسح</button><button type="button" class="btn" onclick="saveSignature(\'' + sr[0] + '\')">حفظ توقيعي</button></div>' : "") +
'</div>';
});
h += '</div><p class="small mut" style="margin-top:14px;text-align:center">إعداد وتطوير التطبيق: محمود الألفي</p></div>';
return h;
}
function clearSig(role){ var c = $("sig-" + role); if (c) { var x = c.getContext("2d"); x.clearRect(0, 0, c.width, c.height); } }
function sigImgErr(img){ img.style.display = "none"; var p = img.parentNode ? img.parentNode.querySelector(".sig-err") : null; if (p) p.style.display = "block"; }
function exportCsv(){
var items = scopedItems();
var head = ["المخزن", "الكود", "الاسم", "الوحدة", "الدفتري", "المعدود", "الفرق", "السعر", "قيمة الفرق", "السبب", "الصنف المقابل", "رقم الإذن", "معلّق", "مين عدّه", "المنطقة"];
function q(v){ return '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"'; }
var lines = [xlTrHeadersS(head).map(q).join(",")];
items.forEach(function(i){
var d = i.counted_qty != null ? Number(i.counted_qty) - Number(i.book_qty) : "";
var cp = i.diff_counterpart_id ? itemById(i.diff_counterpart_id) : null;
var smCsv = hasPerm("viewMoney");
lines.push([(whById(i.warehouse_id) || {}).name || "", i.sku, i.name, i.unit, i.book_qty, i.counted_qty != null ? i.counted_qty : "", d, smCsv ? (i.price || 0) : "", (d === "" || !smCsv) ? "" : Math.abs(Number(d)) * Number(i.price || 0), i.diff_reason, cp ? cp.name : "", i.diff_permit_no, Number(i.diff_pending) === 1 ? "معلّق" : "", i.counted_by, i.zone].map(q).join(","));
});
download("جرد-" + S.company.name + ".csv", "﻿" + lines.join("\n"), "text/csv;charset=utf-8");
setMsg(okMsg("⬇️ اتصدّر ملف CSV بكل الأصناف والفروقات"));
}
function reportDefsS(){
var shop = isShopBizS();
var defs = [];
var add = function(section, id, title, desc, build, shopOnly){
if (shopOnly && !shop) return;
defs.push({ section: section, id: id, title: title, desc: desc, build: build });
};
 
defs.push({ section: "📦 الجرد والفروقات", id: "mv-a4", custom: "mv-a4",
title: "ملخص العجز والزيادة — A4",
desc: "صفحة A4 للطباعة: صافي الفروقات وتحليلها والقرارات — PDF صفحتين وExcel بخمس شيتات بنفس أرقام الشاشة.",
build: function(b){ return mvA4TableDataS(b); } });
if (mvSnap.available === true) defs.push({ section: "📦 الجرد والفروقات", id: "mv-compare", custom: "mv-compare",
title: "المقارنة بالجرد السابق",
desc: "الجرد ده مقابل آخر جرد محفوظ كمرجع: صافي الفروقات والدقة والقيمة، والتغير في كل واحد.",
build: function(b){ return mvCompareTableDataS(b); } });
if (hasPerm("viewReports") || hasPerm("viewMoney") || hasPerm("attendance")) add("👥 الفريق", "att-month", "كشف حضور الشهر (للراتب)", "حضور وغياب وتأخير وانصراف مبكر وساعات فعلية لكل موظف في الشهر — محسوب من بصمة الحضور ومواعيد العمل الرسمية، جاهز للراتب.", function(b){
if (!attEnsureMonthS(b.from, b.to)) {
return { headers: ["الموظف", "أيام العمل", "أيام الحضور", "أيام الغياب", "مرات التأخير", "دقايق التأخير", "مرات الانصراف المبكر", "دقايق الانصراف المبكر", "ساعات فعلية", "سجلات مفتوحة"],
rows: [["⏳ جاري تحميل سجلات الحضور…", "", "", "", "", "", "", "", "", ""]] };
}
var res = attMonthSummaryS(b.from, b.to);
var rows = res.rows.map(function(x){ return [x.name, x.expected, x.attended, x.absent, x.lateN, x.lateMin, x.earlyN, x.earlyMin, x.hours, x.openN]; });
return { headers: ["الموظف", "أيام العمل", "أيام الحضور", "أيام الغياب", "مرات التأخير", "دقايق التأخير", "مرات الانصراف المبكر", "دقايق الانصراف المبكر", "ساعات فعلية", "سجلات مفتوحة"],
widths: [24, 12, 12, 12, 12, 14, 16, 18, 12, 12], moneyCols: [], rows: rows,
total: ["الإجمالي", shopSumS(rows, function(x){ return x[1]; }), shopSumS(rows, function(x){ return x[2]; }), shopSumS(rows, function(x){ return x[3]; }), shopSumS(rows, function(x){ return x[4]; }), shopSumS(rows, function(x){ return x[5]; }), shopSumS(rows, function(x){ return x[6]; }), shopSumS(rows, function(x){ return x[7]; }), shopSumS(rows, function(x){ return x[8]; }), shopSumS(rows, function(x){ return x[9]; })],
notes: ["أيام العمل " + num(res.expectedDays) + " يوم حسب مواعيد العمل الرسمية للشركة (بدون أيام الإجازات المسجلة).", "التأخير والانصراف المبكر بيتقاسوا على مواعيد اليوم نفسه، ولو اليوم له مواعيد خاصة (زي الخميس) بيتحسب بمواعيده.", "السجلات المفتوحة (لسه مسجّلش انصراف) بتتحسب حضور بس مش بتتحسب ساعات لحد ما يقفل."] };
});
add("📦 المخزون", "price-qty-log", "مين غيّر سعر أو كمية", "كل تغيير في سعر بيع أو جملة أو حد أدنى أو كمية صنف: مين عمله وإمتى وإيه القيمة قبل وبعد — لصاحب المنشأة.", function(b){
var rows = [];
(S.auditLog || []).forEach(function(a){
var action = String(a.action || ""), detail = String(a.detail || "");
if (!/سعر|كمية/.test(action)) return;
var ts = Number(a.created_at || 0);
if (b.from && ts < b.from) return;
if (b.to && ts > b.to) return;
var who = (detail.split("بواسطة ")[1] || "").trim() || "—";
var what = detail.split(" — بواسطة ")[0];
rows.push([fmtD(ts), action.replace(" — المنتجات", ""), what, who]);
});
return { headers: ["التاريخ", "العملية", "التفاصيل (قبل ← بعد)", "بواسطة"], widths: [14, 20, 46, 14], moneyCols: [], rows: rows };
});
add("📦 المخزون", "stock-returns", "المرتجعات (عميل ومورد)", "كل بضاعة رجعت — من عميل أو للمورد — بالسبب والكمية والقيمة، في الفترة المختارة.", function(b){
var sums = stockExitSumsS(b.from, b.to);
var rows = [];
["return_customer", "return_supplier"].forEach(function(k){
var t = sums[k];
Object.keys(t.reasons).sort(function(x,y){ return t.reasons[y].qty - t.reasons[x].qty; }).forEach(function(w){
rows.push([t.label, w, t.reasons[w].moves, t.reasons[w].qty, t.reasons[w].value]);
});
});
return { headers: ["النوع", "السبب", "عدد الحركات", "الكمية", "القيمة"], widths: [18, 30, 12, 12, 14], moneyCols: [4], rows: rows,
total: ["الإجمالي", "", shopSumS(rows, function(x){ return x[2]; }), shopSumS(rows, function(x){ return x[3]; }), shopSumS(rows, function(x){ return x[4]; })] };
});
add("📦 المخزون", "stock-damage", "التالف", "كل بضاعة اتلفت — بالسبب والكمية والقيمة، منفصلة عن المرتجع والمفقود.", function(b){
var t = stockExitSumsS(b.from, b.to).damage;
var rows = Object.keys(t.reasons).sort(function(x,y){ return t.reasons[y].qty - t.reasons[x].qty; }).map(function(w){ return [w, t.reasons[w].moves, t.reasons[w].qty, t.reasons[w].value]; });
return { headers: ["السبب", "عدد الحركات", "الكمية", "القيمة"], widths: [34, 12, 12, 14], moneyCols: [3], rows: rows,
total: ["الإجمالي", shopSumS(rows, function(x){ return x[1]; }), shopSumS(rows, function(x){ return x[2]; }), shopSumS(rows, function(x){ return x[3]; })] };
});
add("📦 المخزون", "stock-missing", "المفقود", "كل بضاعة اتسجلت مفقودة — بالسبب والكمية والقيمة، منفصلة عن المرتجع والتالف.", function(b){
var t = stockExitSumsS(b.from, b.to).missing;
var rows = Object.keys(t.reasons).sort(function(x,y){ return t.reasons[y].qty - t.reasons[x].qty; }).map(function(w){ return [w, t.reasons[w].moves, t.reasons[w].qty, t.reasons[w].value]; });
return { headers: ["السبب", "عدد الحركات", "الكمية", "القيمة"], widths: [34, 12, 12, 14], moneyCols: [3], rows: rows,
total: ["الإجمالي", shopSumS(rows, function(x){ return x[1]; }), shopSumS(rows, function(x){ return x[2]; }), shopSumS(rows, function(x){ return x[3]; })] };
});
add("🧾 المبيعات", "sales-daily", "تقرير المبيعات اليومي", "مبيعات كل يوم في الفترة: فواتير وإجمالي وكاش وآجل ومرتجعات.", function(b){
var byDay = {};
docsInS(b.from, b.to, ["sale", "return"], true).forEach(function(d){
var day = shopCairoDayS(d.created_at);
var r = byDay[day] || (byDay[day] = { day: day, count: 0, total: 0, cash: 0, credit: 0, returns: 0 });
if (d.kind === "return") { r.returns = shopRound2S(r.returns + Number(d.total || 0)); r.total = shopRound2S(r.total - Number(d.total || 0)); }
else { r.count++; r.total = shopRound2S(r.total + Number(d.total || 0)); r.cash = shopRound2S(r.cash + shopDocCashS(d)); r.credit = shopRound2S(r.credit + shopDocCreditS(d)); }
});
var rows = Object.keys(byDay).sort().map(function(k){ var r = byDay[k]; return [r.day, r.count, r.total, r.cash, r.credit, r.returns]; });
return { headers: ["اليوم", "عدد الفواتير", "صافي المبيعات", "كاش", "آجل", "مرتجعات"], widths: [14, 14, 16, 14, 14, 14], moneyCols: [2, 3, 4, 5], rows: rows,
total: ["الإجمالي", shopSumS(rows, function(r){ return r[1]; }), shopSumS(rows, function(r){ return r[2]; }), shopSumS(rows, function(r){ return r[3]; }), shopSumS(rows, function(r){ return r[4]; }), shopSumS(rows, function(r){ return r[5]; })] };
}, true);
add("🧾 المبيعات", "sales-item", "المبيعات حسب الصنف", "كل صنف اتباع قد إيه وبكام في الفترة.", function(b){
var agg = {};
linesOfDocsS(docsInS(b.from, b.to, ["sale", "return"], true)).forEach(function(x){
var sign = x.doc.kind === "return" ? -1 : 1;
var a = agg[x.line.item_id || x.line.item_name] || (agg[x.line.item_id || x.line.item_name] = { name: x.line.item_name, sku: x.line.sku || "", qty: 0, amount: 0 });
a.qty = shopRound2S(a.qty + sign * Number(x.line.qty || 0));
a.amount = shopRound2S(a.amount + sign * lineNetS(x.line));
});
var rows = Object.keys(agg).map(function(k){ return agg[k]; }).sort(function(x, y){ return y.amount - x.amount; })
.map(function(a){ return [a.name, a.sku, a.qty, a.amount]; });
return { headers: ["الصنف", "الكود", "الكمية المباعة", "قيمة المبيعات"], widths: [34, 14, 16, 18], moneyCols: [3], rows: rows,
total: ["الإجمالي", "", shopSumS(rows, function(r){ return r[2]; }), shopSumS(rows, function(r){ return r[3]; })] };
}, true);
add("🧾 المبيعات", "sales-customer", "المبيعات حسب العميل", "مشتريات كل عميل في الفترة وآجلها.", function(b){
var agg = {};
docsInS(b.from, b.to, ["sale", "return"], true).forEach(function(d){
var key = d.party_id || 0;
var a = agg[key] || (agg[key] = { name: d.party_id ? partyNameS(d.party_id) : "عميل نقدي", count: 0, total: 0, credit: 0 });
var sign = d.kind === "return" ? -1 : 1;
if (d.kind === "sale") a.count++;
a.total = shopRound2S(a.total + sign * Number(d.total || 0));
a.credit = shopRound2S(a.credit + shopDocCreditS(d));
});
var rows = Object.keys(agg).map(function(k){ return agg[k]; }).sort(function(x, y){ return y.total - x.total; })
.map(function(a){ return [a.name, a.count, a.total, a.credit]; });
return { headers: ["العميل", "عدد الفواتير", "إجمالي المشتريات", "منها آجل"], widths: [30, 14, 20, 16], moneyCols: [2, 3], rows: rows,
total: ["الإجمالي", shopSumS(rows, function(r){ return r[1]; }), shopSumS(rows, function(r){ return r[2]; }), shopSumS(rows, function(r){ return r[3]; })] };
}, true);
add("🧾 المبيعات", "sales-wh", "المبيعات حسب المخزن", "مبيعات كل مخزن في الفترة.", function(b){
var agg = {};
docsInS(b.from, b.to, ["sale", "return"], true).forEach(function(d){
var a = agg[d.warehouse_id || 0] || (agg[d.warehouse_id || 0] = { name: whNameS(d.warehouse_id), count: 0, total: 0 });
if (d.kind === "sale") a.count++;
a.total = shopRound2S(a.total + (d.kind === "return" ? -1 : 1) * Number(d.total || 0));
});
var rows = Object.keys(agg).map(function(k){ return agg[k]; }).sort(function(x, y){ return y.total - x.total; }).map(function(a){ return [a.name, a.count, a.total]; });
return { headers: ["المخزن", "عدد الفواتير", "صافي المبيعات"], widths: [30, 16, 20], moneyCols: [2], rows: rows,
total: ["الإجمالي", shopSumS(rows, function(r){ return r[1]; }), shopSumS(rows, function(r){ return r[2]; })] };
}, true);
add("🧾 المبيعات", "credit-invoices", "الفواتير الآجلة", "كل فاتورة فيها جزء آجل لسه على الحساب.", function(b){
var rows = docsInS(b.from, b.to, ["sale"], false).filter(function(d){ return shopDocCreditS(d) > 0.005; })
.sort(function(x, y){ return Number(x.created_at) - Number(y.created_at); })
.map(function(d){ return [d.number, fmtD(d.created_at), partyNameS(d.party_id), Number(d.total || 0), shopDocCreditS(d), d.due_date || "—"]; });
return { headers: ["رقم الفاتورة", "التاريخ", "العميل", "إجمالي الفاتورة", "الآجل", "تاريخ الاستحقاق"], widths: [14, 14, 28, 18, 16, 16], moneyCols: [3, 4], rows: rows,
total: ["الإجمالي", "", "", shopSumS(rows, function(r){ return r[3]; }), shopSumS(rows, function(r){ return r[4]; }), ""] };
}, true);
add("🧾 المبيعات", "returns", "المرتجعات", "مرتجعات البيع والشراء في الفترة.", function(b){
var rows = docsInS(b.from, b.to, ["return", "purchase_return"], true)
.sort(function(x, y){ return Number(x.created_at) - Number(y.created_at); })
.map(function(d){ return [d.kind === "return" ? "مرتجع بيع" : "مرتجع شراء", d.number, fmtD(d.created_at), partyNameS(d.party_id), Number(d.total || 0), shopDocCashS(d), shopDocCreditS(d)]; });
return { headers: ["النوع", "الرقم", "التاريخ", "الطرف", "القيمة", "كاش اترد", "على الحساب"], widths: [16, 10, 14, 28, 16, 14, 16], moneyCols: [4, 5, 6], rows: rows,
total: ["الإجمالي", "", "", "", shopSumS(rows, function(r){ return r[4]; }), shopSumS(rows, function(r){ return r[5]; }), shopSumS(rows, function(r){ return r[6]; })] };
}, true);
add("📥 المشتريات", "buy-supplier", "المشتريات حسب المورد", "مشتريات كل مورد في الفترة والآجل منها.", function(b){
var agg = {};
docsInS(b.from, b.to, ["purchase", "purchase_return"], true).forEach(function(d){
var a = agg[d.party_id || 0] || (agg[d.party_id || 0] = { name: d.party_id ? partyNameS(d.party_id) : "من غير مورد", count: 0, total: 0, credit: 0 });
if (d.kind === "purchase") a.count++;
a.total = shopRound2S(a.total + (d.kind === "purchase_return" ? -1 : 1) * Number(d.total || 0));
a.credit = shopRound2S(a.credit + shopDocCreditS(d));
});
var rows = Object.keys(agg).map(function(k){ return agg[k]; }).sort(function(x, y){ return y.total - x.total; }).map(function(a){ return [a.name, a.count, a.total, a.credit]; });
return { headers: ["المورد", "عدد الفواتير", "إجمالي المشتريات", "منها آجل"], widths: [30, 14, 20, 16], moneyCols: [2, 3], rows: rows,
total: ["الإجمالي", shopSumS(rows, function(r){ return r[1]; }), shopSumS(rows, function(r){ return r[2]; }), shopSumS(rows, function(r){ return r[3]; })] };
}, true);
add("📥 المشتريات", "buy-item", "المشتريات حسب الصنف", "كل صنف اشترينا منه قد إيه وبكام.", function(b){
var agg = {};
linesOfDocsS(docsInS(b.from, b.to, ["purchase", "purchase_return"], true)).forEach(function(x){
var sign = x.doc.kind === "purchase_return" ? -1 : 1;
var a = agg[x.line.item_id || x.line.item_name] || (agg[x.line.item_id || x.line.item_name] = { name: x.line.item_name, sku: x.line.sku || "", qty: 0, amount: 0 });
a.qty = shopRound2S(a.qty + sign * Number(x.line.qty || 0));
a.amount = shopRound2S(a.amount + sign * Number(x.line.qty || 0) * Number(x.line.unit_cost || 0));
});
var rows = Object.keys(agg).map(function(k){ return agg[k]; }).sort(function(x, y){ return y.amount - x.amount; }).map(function(a){ return [a.name, a.sku, a.qty, a.amount]; });
return { headers: ["الصنف", "الكود", "الكمية المشتراة", "قيمة المشتريات"], widths: [34, 14, 18, 18], moneyCols: [3], rows: rows,
total: ["الإجمالي", "", shopSumS(rows, function(r){ return r[2]; }), shopSumS(rows, function(r){ return r[3]; })] };
}, true);
add("📥 المشتريات", "buy-unpaid", "فواتير لم تُسدد", "فواتير موردين فيها آجل لسه علينا.", function(b){
var rows = docsInS(b.from, b.to, ["purchase"], false).filter(function(d){ return shopDocCreditS(d) > 0.005; })
.sort(function(x, y){ return Number(x.created_at) - Number(y.created_at); })
.map(function(d){ return [d.number, d.supplier_invoice_no || "—", fmtD(d.created_at), partyNameS(d.party_id), Number(d.total || 0), shopDocCashS(d), shopDocCreditS(d), d.due_date || "—"]; });
return { headers: ["رقمنا", "فاتورة المورد", "التاريخ", "المورد", "الإجمالي", "اتدفع كاش", "الباقي آجل", "الاستحقاق"], widths: [10, 16, 14, 28, 16, 14, 16, 14], moneyCols: [4, 5, 6], rows: rows,
total: ["الإجمالي", "", "", "", shopSumS(rows, function(r){ return r[4]; }), shopSumS(rows, function(r){ return r[5]; }), shopSumS(rows, function(r){ return r[6]; }), ""] };
}, true);
add("📥 المشتريات", "buy-prices-90", "أسعار الشراء آخر 90 يوم", "سعر شراء كل صنف في آخر ٩٠ يوم عشان تقارن قبل ما تشتري تاني.", function(){
var from = Date.now() - 90 * 86400000;
var rows = linesOfDocsS(docsInS(from, Date.now() + 1, ["purchase"], true))
.sort(function(x, y){ return Number(y.doc.created_at) - Number(x.doc.created_at); })
.slice(0, 300)
.map(function(x){ return [fmtD(x.doc.created_at), x.line.item_name, partyNameS(x.doc.party_id), Number(x.line.qty || 0), Number(x.line.unit_cost || 0)]; });
return { headers: ["التاريخ", "الصنف", "المورد", "الكمية", "سعر شراء الوحدة"], widths: [14, 34, 28, 12, 20], moneyCols: [4], rows: rows, total: null,
notes: ["آخر ٩٠ يوم من النهاردة بصرف النظر عن فترة الشاشة."] };
}, true);
add("📦 المخزون", "stock-value", "قيمة المخزون", "رصيد كل صنف وقيمته بالتكلفة وسعر البيع.", function(){
var rows = scopedItems().slice().sort(function(x, y){ return String(x.name).localeCompare(String(y.name), "ar"); }).map(function(i){
var c = itemCostS(i);
return [i.name, i.sku || "", whNameS(i.warehouse_id), Number(i.book_qty || 0), i.unit || "قطعة", c.cost, shopRound2S(Number(i.book_qty || 0) * c.cost), Number(i.price || 0), shopRound2S(Number(i.book_qty || 0) * Number(i.price || 0))];
});
return { headers: ["الصنف", "الكود", "المخزن", "الكمية", "الوحدة", "تكلفة الوحدة", "القيمة بالتكلفة", "سعر البيع", "القيمة بسعر البيع"], widths: [34, 12, 20, 12, 10, 16, 18, 14, 20], moneyCols: [5, 6, 7, 8], rows: rows,
total: ["الإجمالي", "", "", shopSumS(rows, function(r){ return r[3]; }), "", "", shopSumS(rows, function(r){ return r[6]; }), "", shopSumS(rows, function(r){ return r[8]; })],
notes: ["التكلفة = متوسط التكلفة المتحرك، ولو مش متسجل آخر سعر شراء، ولو مفيش سعر البيع."] };
});
add("📦 المخزون", "stock-value-wh", "قيمة المخزون حسب المخزن", "قيمة مخزون كل مخزن لوحده بالتكلفة.", function(){
var agg = {};
scopedItems().forEach(function(i){
var a = agg[i.warehouse_id] || (agg[i.warehouse_id] = { name: whNameS(i.warehouse_id), count: 0, qty: 0, value: 0, sell: 0 });
a.count++; a.qty = shopRound2S(a.qty + Number(i.book_qty || 0));
a.value = shopRound2S(a.value + Number(i.book_qty || 0) * itemCostS(i).cost);
a.sell = shopRound2S(a.sell + Number(i.book_qty || 0) * Number(i.price || 0));
});
var rows = Object.keys(agg).map(function(k){ return agg[k]; }).sort(function(x, y){ return y.value - x.value; })
.map(function(a){ return [a.name, a.count, a.qty, a.value, a.sell]; });
return { headers: ["المخزن", "عدد الأصناف", "إجمالي الكمية", "القيمة بالتكلفة", "القيمة بسعر البيع"], widths: [30, 14, 16, 20, 20], moneyCols: [3, 4], rows: rows,
total: ["الإجمالي", shopSumS(rows, function(r){ return r[1]; }), shopSumS(rows, function(r){ return r[2]; }), shopSumS(rows, function(r){ return r[3]; }), shopSumS(rows, function(r){ return r[4]; })] };
});
add("📦 المخزون", "stock-dead", "الأصناف الراكدة", "أصناف موجودة ومتباعتش من ٩٠ يوم — فلوس نايمة على الرف.", function(){
var cutoff = Date.now() - 90 * 86400000;
var rows = scopedItems().filter(function(i){
if (Number(i.book_qty || 0) <= 0) return false;
var last = Math.max(lastSaleAtS(i.id), Number(i.last_move_at || 0));
return last === 0 || last < cutoff;
}).map(function(i){
var last = Math.max(lastSaleAtS(i.id), Number(i.last_move_at || 0));
return [i.name, i.sku || "", whNameS(i.warehouse_id), Number(i.book_qty || 0), shopRound2S(Number(i.book_qty || 0) * itemCostS(i).cost), last ? fmtD(last) : "مفيش حركة متسجلة"];
}).sort(function(x, y){ return y[4] - x[4]; });
return { headers: ["الصنف", "الكود", "المخزن", "الكمية", "القيمة النايمة بالتكلفة", "آخر حركة/بيع"], widths: [34, 12, 20, 12, 24, 20], moneyCols: [4], rows: rows,
total: ["الإجمالي", "", "", shopSumS(rows, function(r){ return r[3]; }), shopSumS(rows, function(r){ return r[4]; }), ""] };
});
add("📦 المخزون", "stock-low", "الأصناف اللي قربت تخلص", "أصناف وصلت للحد الأدنى أو تحته.", function(){
var rows = lowStockItemsS().map(function(i){ return [i.name, i.sku || "", whNameS(i.warehouse_id), Number(i.book_qty || 0), Number(i.min_qty || 0), Number(i.price || 0)]; });
return { headers: ["الصنف", "الكود", "المخزن", "الموجود", "الحد الأدنى", "سعر البيع"], widths: [34, 12, 20, 12, 14, 14], moneyCols: [5], rows: rows, total: null };
});
add("📦 المخزون", "stock-out", "الأصناف اللي خلصت", "أصناف رصيدها صفر أو سالب.", function(){
var rows = outStockItemsS().map(function(i){ return [i.name, i.sku || "", whNameS(i.warehouse_id), Number(i.book_qty || 0), Number(i.price || 0), prodLastMoveS(i) ? fmtD(prodLastMoveS(i)) : "—"]; });
return { headers: ["الصنف", "الكود", "المخزن", "الرصيد", "سعر البيع", "آخر حركة"], widths: [34, 12, 20, 12, 14, 16], moneyCols: [4], rows: rows, total: null };
});
add("📦 المخزون", "stock-card", "حركة الصنف (كارت الصنف)", "كل حركات صنف واحد: بيع وشراء وتسوية وتحويل.", function(b){
var it = hubItemS ? itemById(hubItemS) : null;
if (!it) return { headers: ["الحركة"], widths: [60], moneyCols: [], rows: [["اختار صنف من القائمة اللي فوق كروت التقارير الأول"]], total: null, pickItem: true };
var rows = [];
 
var docLines = linesOfDocsS(docsInS(b.from, b.to, ["sale", "purchase", "return", "purchase_return"], true)).filter(function(x){ return x.line.item_id === it.id && !x.doc.voided_at && x.doc.status !== "voided"; });
var lineByDoc = {}, movedQty = {};
docLines.forEach(function(x){ (lineByDoc[x.doc.id] = lineByDoc[x.doc.id] || []).push(x.line.id); });
stockMovesS.forEach(function(mv){
if (mv.item_id !== it.id) return;
var t = Number(mv.created_at) || 0;
if (t < b.from || t >= b.to) return;
var waiting = mv.ref_id != null && ["sale", "purchase", "return"].indexOf(mv.kind) >= 0 ? lineByDoc[mv.ref_id] : null;
if (waiting && waiting.length) { movedQty[waiting.shift()] = Number(mv.qty || 0); return; }
rows.push({ at: t, row: [fmtDT(t), moveKindLabelS(mv.kind), Number(mv.qty || 0), Number(mv.unit_cost || 0), mv.reason || "", mv.created_by || ""] });
});
docLines.forEach(function(x){
var sign = (x.doc.kind === "sale" || x.doc.kind === "purchase_return") ? -1 : 1;
rows.push({ at: Number(x.doc.created_at) || 0, row: [fmtDT(x.doc.created_at),
x.doc.kind === "sale" ? "بيع فاتورة " + x.doc.number : x.doc.kind === "purchase" ? "شراء مستند " + x.doc.number : x.doc.kind === "return" ? "مرتجع بيع " + x.doc.number : "مرتجع شراء " + x.doc.number,
movedQty[x.line.id] != null ? movedQty[x.line.id] : sign * Number(x.line.qty || 0), x.doc.kind === "sale" ? Number(x.line.unit_price || 0) : Number(x.line.unit_cost || 0), partyNameS(x.doc.party_id), x.doc.created_by || ""] });
});
rows.sort(function(x, y){ return x.at - y.at; });
var run = null;
var out = rows.map(function(r){ return r.row; });
return { headers: ["التاريخ والوقت", "الحركة", "الكمية (+ دخول / − خروج)", "سعر الوحدة", "سبب/طرف", "بواسطة"], widths: [20, 26, 24, 14, 30, 18], moneyCols: [3], rows: out, pickItem: true,
total: ["صافي حركة الفترة", "", shopSumS(out, function(r){ return r[2]; }), "", "الرصيد الحالي " + num(it.book_qty), ""] };
});
add("📦 المخزون", "stock-moves-all", "حركة الأصناف", "كل حركات المخزون المسجّلة في الفترة.", function(b){
var rows = stockMovesS.filter(function(mv){ var t = Number(mv.created_at) || 0; return t >= b.from && t < b.to; })
.sort(function(x, y){ return Number(x.created_at) - Number(y.created_at); }).slice(0, 500)
.map(function(mv){ var it = itemById(mv.item_id); return [fmtDT(mv.created_at), it ? it.name : "#" + mv.item_id, whNameS(mv.warehouse_id), moveKindLabelS(mv.kind), Number(mv.qty || 0), Number(mv.unit_cost || 0), mv.reason || "", mv.created_by || ""]; });
return { headers: ["التاريخ والوقت", "الصنف", "المخزن", "النوع", "الكمية", "تكلفة الوحدة", "السبب", "بواسطة"], widths: [20, 34, 20, 16, 12, 16, 30, 18], moneyCols: [5], rows: rows, total: null,
notes: stockMovesS.length ? [] : ["مفيش حركات مخزون متسجلة — الحركات بتتسجل من دلوقتي مع كل بيع وشراء وتسوية وتحويل بعد تشغيل ترحيل shop-plus."] };
});
add("📦 المخزون", "stock-age", "أعمار المخزون (منذ آخر حركة)", "كل صنف بقاله قد إيه من غير حركة.", function(){
var rows = scopedItems().filter(function(i){ return Number(i.book_qty || 0) > 0; }).map(function(i){
var last = prodLastMoveS(i);
var days = last ? Math.floor((Date.now() - last) / 86400000) : null;
return [i.name, i.sku || "", whNameS(i.warehouse_id), Number(i.book_qty || 0), shopRound2S(Number(i.book_qty || 0) * itemCostS(i).cost), last ? fmtD(last) : "—", days == null ? "غير معروف" : days];
}).sort(function(x, y){ return (typeof y[6] === "number" ? y[6] : 99999) - (typeof x[6] === "number" ? x[6] : 99999); });
return { headers: ["الصنف", "الكود", "المخزن", "الكمية", "القيمة بالتكلفة", "آخر حركة", "منذ (يوم)"], widths: [34, 12, 20, 12, 18, 16, 14], moneyCols: [4], rows: rows,
total: ["الإجمالي", "", "", shopSumS(rows, function(r){ return r[3]; }), shopSumS(rows, function(r){ return r[4]; }), "", ""] };
});
add("📦 المخزون", "count-variance", "الجرد والفروقات", "العجز والزيادة قسمين منفصلين، كل قسم من الأكبر للأصغر، مع نسبة كل بند من إجمالي قسمه وتمييز أكبر بند في العجز وأكبر بند في الزيادة.", function(){
var all = scopedItems().filter(function(i){ return i.counted_qty != null; }).map(function(i){
var diff = shopRound2S(Number(i.counted_qty) - Number(i.book_qty || 0));
return { name: i.name, sku: i.sku || "", wh: whNameS(i.warehouse_id), book: Number(i.book_qty || 0), counted: Number(i.counted_qty), diff: diff,
val: shopRound2S(diff * itemCostS(i).cost), reason: i.diff_reason || "", by: i.counted_by || "" };
});
function grp(kind){
var rows = all.filter(function(r){ return kind === "short" ? r.diff < 0 : kind === "surp" ? r.diff > 0 : r.diff === 0; })
.sort(function(x, y){ return Math.abs(y.val) - Math.abs(x.val); });
var total = rows.reduce(function(t, r){ return t + Math.abs(r.val); }, 0);
var cum = 0;
return rows.map(function(r){
var pct = total > 0 ? Math.round(Math.abs(r.val) / total * 1000) / 10 : 0;
var hot = total > 0 && cum < total * 0.8; if (hot) cum += Math.abs(r.val);
return [(hot ? "🔥 " : "") + r.name, r.sku, r.wh, r.book, r.counted, r.diff, r.val,
kind === "match" ? "—" : pct + "٪ من إجمالي " + (kind === "short" ? "العجز" : "الزيادة") + (hot ? " · 🔥 من أكبر البنود" : ""),
r.reason, r.by];
});
}
var rows = grp("short").concat(grp("surp")).concat(grp("match"));
return { headers: ["الصنف", "الكود", "المخزن", "الدفتري", "المعدود", "الفرق كمية", "الفرق قيمة بالتكلفة", "النسبة من إجمالي العجز/الزيادة", "سبب الفرق", "العدّاد"], widths: [34, 12, 20, 12, 12, 14, 20, 30, 26, 18], moneyCols: [6], rows: rows,
total: ["الإجمالي", "", "", "", "", shopSumS(rows, function(r){ return r[5]; }), shopSumS(rows, function(r){ return r[6]; }), "", "", ""] };
});
add("📦 المخزون", "transfers-adjust", "التحويلات والتسويات", "تحويلات بين المخازن وتسويات الكميات بأسبابها.", function(b){
var rows = stockMovesS.filter(function(mv){
var t = Number(mv.created_at) || 0;
return t >= b.from && t < b.to && ["transfer_in", "transfer_out", "adjust", "count", "opening"].indexOf(mv.kind) >= 0;
}).sort(function(x, y){ return Number(x.created_at) - Number(y.created_at); })
.map(function(mv){ var it = itemById(mv.item_id); return [fmtDT(mv.created_at), it ? it.name : "#" + mv.item_id, whNameS(mv.warehouse_id), moveKindLabelS(mv.kind), Number(mv.qty || 0), mv.reason || "", mv.created_by || ""]; });
return { headers: ["التاريخ والوقت", "الصنف", "المخزن", "النوع", "الكمية", "السبب", "بواسطة"], widths: [20, 34, 20, 18, 12, 34, 18], moneyCols: [], rows: rows, total: null };
});
add("👥 العملاء والموردين", "customer-balances", "أرصدة العملاء", "رصيد كل عميل مدين ولا دائن وآخر حركة.", function(){
var rows = shopPartiesS.filter(function(p){ return p.kind === "customer"; }).map(function(p){
var info = shopPartyCreditInfoS(p); var w = partyBalanceWordsS(p);
return [p.name, p.phone || "", w.word, w.bal, info.lastActivityAt ? fmtD(info.lastActivityAt) : "—", plusIsOverdueS(p) ? "⏰ متأخر" : ""];
}).sort(function(x, y){ return y[3] - x[3]; });
return { headers: ["العميل", "الموبايل", "الحالة", "الرصيد", "آخر حركة", "تنبيه"], widths: [30, 16, 12, 18, 16, 14], moneyCols: [3], rows: rows,
total: ["الإجمالي", "", "", shopSumS(rows, function(r){ return r[3]; }), "", ""] };
}, true);
add("👥 العملاء والموردين", "supplier-balances", "أرصدة الموردين", "رصيد كل مورد وآخر حركة.", function(){
var rows = shopPartiesS.filter(function(p){ return p.kind === "supplier"; }).map(function(p){
var info = shopPartyCreditInfoS(p); var w = partyBalanceWordsS(p);
return [p.name, p.phone || "", w.word, w.bal, info.lastActivityAt ? fmtD(info.lastActivityAt) : "—", plusIsOverdueS(p) ? "⏰ مستحق" : ""];
}).sort(function(x, y){ return y[3] - x[3]; });
return { headers: ["المورد", "الموبايل", "الحالة", "الرصيد", "آخر حركة", "تنبيه"], widths: [30, 16, 12, 18, 16, 14], moneyCols: [3], rows: rows,
total: ["الإجمالي", "", "", shopSumS(rows, function(r){ return r[3]; }), "", ""] };
}, true);
add("👥 العملاء والموردين", "aging-all", "أعمار الديون", "ديون العملاء والموردين متقسمة حسب عمرها.", function(){
var rows = shopPartiesS.filter(function(p){ return shopBalanceS(p) > 0.005; }).map(function(p){
var a = partyAgingS(p);
return [p.name, p.kind === "customer" ? "عميل" : "مورد", a[0], a[1], a[2], a[3], shopBalanceS(p)];
}).sort(function(x, y){ return y[6] - x[6]; });
return { headers: ["الطرف", "النوع", "٠–٣٠ يوم", "٣١–٦٠ يوم", "٦١–٩٠ يوم", "أكتر من ٩٠", "الإجمالي"], widths: [30, 12, 16, 16, 16, 16, 18], moneyCols: [2, 3, 4, 5, 6], rows: rows,
total: ["الإجمالي", "", shopSumS(rows, function(r){ return r[2]; }), shopSumS(rows, function(r){ return r[3]; }), shopSumS(rows, function(r){ return r[4]; }), shopSumS(rows, function(r){ return r[5]; }), shopSumS(rows, function(r){ return r[6]; })] };
}, true);
add("👥 العملاء والموردين", "statement", "كشف حساب طرف", "كشف حساب عميل أو مورد برصيد جارٍ في الفترة.", function(b){
var p = hubPartyS ? shopPartyByIdS(hubPartyS) : null;
if (!p) return { headers: ["كشف الحساب"], widths: [60], moneyCols: [], rows: [["اختار الطرف من القائمة اللي فوق كروت التقارير الأول"]], total: null, pickParty: true };
var st = partyStatementS(p, anPeriodS.key === "all" ? 0 : b.from, anPeriodS.key === "all" ? 0 : b.to);
var rows = [["—", "رصيد افتتاحي للفترة", "", "", st.opening]];
st.moves.forEach(function(mv){ rows.push([fmtD(mv.at), mv.label, mv.total, mv.delta, mv.balance]); });
return { headers: ["التاريخ", "الحركة", "القيمة", "آجل على الحساب", "الرصيد"], widths: [14, 44, 16, 18, 16], moneyCols: [2, 3, 4], rows: rows, pickParty: true,
total: ["—", "رصيد ختامي للفترة", "", "", st.closing], notes: ["الطرف: " + p.name + " (" + (p.kind === "customer" ? "عميل" : "مورد") + ")"] };
}, true);
add("💰 الأرباح والتشغيل", "profit", "تقرير الأرباح", "المبيعات ناقص تكلفة البضاعة المباعة والمصروفات.", function(b){
var s = shopPeriodSummaryS(b.from, b.to);
var cogs = shopRound2S(s.salesTotal - s.approxProfit - s.expensesTotal);
var rows = [
["المبيعات (صافي بعد المرتجعات)", s.salesTotal],
["تكلفة البضاعة المباعة (بمتوسط التكلفة المتحرك)", cogs],
["الربح الإجمالي قبل المصروفات", shopRound2S(s.salesTotal - cogs)],
["المصروفات المسجّلة", s.expensesTotal],
["الربح الإجمالي التقديري", s.approxProfit]
];
var notes = ["الربح الإجمالي = المبيعات − تكلفة البضاعة المباعة (بمتوسط التكلفة المتحرك) − المصروفات المسجّلة. مش محسوب فيه الإيجار ولا الرواتب."];
if (settingS("discountAllowed")) notes.push("خصم الفاتورة مسموح لحد " + num(settingS("discountMaxPct")) + "٪ من الإعدادات، والخصومات داخلة في صافي المبيعات.");
if (settingS("vatPerItem")) notes.push("الضريبة مفعّلة لكل صنف (افتراضي " + num(settingS("vatDefaultRate")) + "٪) ومتجمعة في ملخص الضريبة.");
if (settingS("priceRounding")) notes.push("إجمالي فواتير البيع بيتقرب لأقرب " + num(Number(settingS("roundingStep"))) + " ج من الإعدادات.");
return { headers: ["البند", "القيمة"], widths: [56, 20], moneyCols: [1], rows: rows, total: null, notes: notes };
}, true);
add("💰 الأرباح والتشغيل", "expenses", "المصروفات", "مصروفات الفترة متقسمة حسب البند.", function(b){
var agg = {};
shopExpensesS.forEach(function(e){
var t = Number(e.created_at) || 0;
if (t < b.from || t >= b.to) return;
var a = agg[e.label] || (agg[e.label] = { label: e.label, count: 0, amount: 0 });
a.count++; a.amount = shopRound2S(a.amount + Number(e.amount || 0));
});
var rows = Object.keys(agg).map(function(k){ return agg[k]; }).sort(function(x, y){ return y.amount - x.amount; }).map(function(a){ return [a.label, a.count, a.amount]; });
return { headers: ["بند المصروف", "عدد المرات", "الإجمالي"], widths: [40, 14, 20], moneyCols: [2], rows: rows,
total: ["الإجمالي", shopSumS(rows, function(r){ return r[1]; }), shopSumS(rows, function(r){ return r[2]; })] };
}, true);
add("💰 الأرباح والتشغيل", "shifts", "تقفيل الورديات", "كل وردية في الفترة وفرق الكاش بتاعها.", function(b){
var rows = shopShiftsS.filter(function(x){ var t = Number(x.opened_at) || 0; return t >= b.from && t < b.to; })
.map(function(x){ var o = shopShiftOutS(x);
return [o.number, o.periodName, fmtDT(o.openedAt), o.closedAt ? fmtDT(o.closedAt) : "لسه مفتوحة", o.salesCount, o.salesTotal, o.expectedCash, o.countedCash, o.diff, o.diffReason || ""]; });
return { headers: ["رقم الوردية", "الفترة", "اتفتحت", "اتقفلت", "فواتير", "مبيعات", "المفروض في الدرج", "اللي اتعدّ", "الفرق", "سبب الفرق"], widths: [14, 12, 20, 20, 10, 16, 20, 16, 14, 30], moneyCols: [5, 6, 7, 8], rows: rows,
total: ["الإجمالي", "", "", "", shopSumS(rows, function(r){ return r[4]; }), shopSumS(rows, function(r){ return r[5]; }), "", "", shopSumS(rows, function(r){ return Number(r[8] || 0); }), ""] };
}, true);
if (settingS("vatPerItem")) add("💰 الأرباح والتشغيل", "vat-summary", "ملخص ضريبة القيمة المضافة", "الضريبة المحصلة حسب النسبة في الفترة.", function(b){
var agg = {};
docsInS(b.from, b.to, ["sale", "return"], true).forEach(function(d){
var sign = d.kind === "return" ? -1 : 1;
shopDocLinesS(d.id).forEach(function(l){
var rate = Number(l.tax_rate || 0);
var a = agg[rate] || (agg[rate] = { rate: rate, base: 0, tax: 0 });
a.base = shopRound2S(a.base + sign * lineNetS(l));
a.tax = shopRound2S(a.tax + sign * Number(l.tax_amount || 0));
});
});
var rows = Object.keys(agg).map(function(k){ return agg[k]; }).sort(function(x, y){ return x.rate - y.rate; })
.map(function(a){ return [num(a.rate) + "٪", a.base, a.tax]; });
return { headers: ["نسبة الضريبة", "الوعاء (صافي المبيعات)", "الضريبة المحصلة"], widths: [20, 28, 24], moneyCols: [1, 2], rows: rows,
total: ["الإجمالي", shopSumS(rows, function(r){ return r[1]; }), shopSumS(rows, function(r){ return r[2]; })],
notes: ["الضريبة لكل صنف مفعّلة من الإعدادات — الافتراضي " + num(settingS("vatDefaultRate")) + "٪ للصنف اللي ملوش نسبة خاصة."] };
}, true);
add("🏦 التحصيلات", "collections-by-account", "التحصيلات حسب الحساب", "كل حساب تحصيل (انستاباي/محفظة/بنك) وصاحبه — شخص أو الشركة أو صاحب المحل — استقبل كام ودفع كام في الفترة.", function(b){
return collReportDataS(b.from, b.to);
}, true);
moreReportDefsS(add);
return defs;
}
function findReportS(id){ var defs = reportDefsS(); for (var i = 0; i < defs.length; i++) if (defs[i].id === id) return defs[i]; return null; }
function hubDefsS(){
var defs=reportDefsS(),onlyStocktake=moduleOnlyStocktakeS();
if(onlyStocktake)return defs.filter(function(d){return d.section==="📦 المخزون"||d.section==="📦 الجرد والفروقات";});
var off=jardOffS();return defs.filter(function(d){return !off||(!/^mv-/.test(d.id)&&d.id!=="count-variance");});
}
/* V418 — ملف جاهز للمراجع/الضرائب: ووركبوك واحد من التقارير المعتمدة نفسها */
function auditorPackSheetIdsS(){
return [
["stock-value", "قيمة المخزون"],
["stock-value-wh", "قيمة المخزون حسب المخزن"],
["stock-moves-all", "حركة الأصناف"],
["stock-age", "أعمار المخزون"],
["buy-supplier", "المشتريات حسب المورد"],
["buy-item", "المشتريات حسب الصنف"],
["sales-daily", "المبيعات اليومية"],
["sales-item", "المبيعات حسب الصنف"],
["returns", "المرتجعات (فواتير)"],
["stock-returns", "مرتجع عميل ومورد"],
["stock-damage", "التالف"],
["stock-missing", "المفقود"],
["count-variance", "الجرد والفروقات"],
["profit", "الأرباح"],
["expenses", "المصروفات"],
["vat-summary", "ضريبة القيمة المضافة"],
["price-qty-log", "تغييرات الأسعار والكميات"]
];
}
function auditorPackSheetsS(){
var b = periodBoundsS();
var defs = reportDefsS();
var out = [];
auditorPackSheetIdsS().forEach(function(pair){
var id = pair[0], label = pair[1];
var d = defs.filter(function(x){ return x.id === id; })[0];
if (!d) return;
var data;
try { data = d.build(b); } catch(e){ return; }
if (!data || !data.headers) return;
var aoa = [data.headers].concat((data.rows || []).map(function(row){ return row.slice(); }));
if (data.total) aoa.push(data.total.slice());
out.push({ name: label, id: id, aoa: aoa, rows: (data.rows || []).length });
});
return { from: b.from, to: b.to, sheets: out };
}
function auditorPackExportS(){
if (!window.XLSX) {
if (window.__xlsxLoad) return window.__xlsxLoad().then(function(){ return auditorPackExportS(); });
setMsg(errMsg(new Error("مكتبة Excel لسه محملتش — اتأكد من الإنترنت وحدّث الصفحة"))); return;
}
if (!hasPerm("viewMoney")) { setMsg(errMsg(new Error("ملف المراجع فيه قيم مالية — مش مسموح لك تشوفه بالصلاحية الحالية"))); return; }
var pack;
try { pack = auditorPackSheetsS(); } catch(e){ setMsg(errMsg(e)); return; }
if (!pack.sheets.length) { setMsg(errMsg(new Error("مفيش تقارير فيها بيانات للفترة دي — اختار فترة أوسع وجرّب تاني"))); return; }
var wb = XLSX.utils.book_new();
var used = {};
function sname(n){
var base = String(n || "ورقة").replace(/[\\/?*[\]:]/g, " ").trim().slice(0, 31) || "ورقة";
var c = base, k = 2;
while (used[c]) { var sfx = " (" + (k++) + ")"; c = base.slice(0, 31 - sfx.length) + sfx; }
used[c] = true; return c;
}
var cover = [["ملف المراجع والضرائب"], ["الشركة", S.company && S.company.name || ""],
["من", fmtD(pack.from)], ["إلى", fmtD(pack.to)], ["اتعمل في", fmtDT(Date.now())],
["اتعمل بواسطة", me ? me.name : ""], [],
["الورقة", "عدد الصفوف"]];
pack.sheets.forEach(function(sh){ cover.push([sh.name, sh.rows]); });
cover.push([], ["ملاحظة", "كل ورقة في الملف ده هي نفس التقرير اللي بيظهر في مركز التقارير بنفس أرقامه — مش حساب جديد."]);
XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(cover), sname("غلاف"));
pack.sheets.forEach(function(sh){ XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(sh.aoa), sname(sh.name)); });
var fname = "ملف-المراجع-والضرائب-" + (S.company && S.company.name ? S.company.name : "") + "-" + new Date(pack.from || Date.now()).toISOString().slice(0, 10) + ".xlsx";
try { XLSX.writeFile(wb, fname); } catch(e){ setMsg(errMsg(e)); return; }
try { alog("export", "ملف المراجع والضرائب — " + pack.sheets.length + " ورقة"); } catch(e){}
setMsg(okMsg("🧾 اتحمّل ملف المراجع والضرائب — " + pack.sheets.length + " ورقة"));
}
function reportsHubHtmlS(){
ensurePlusDataS(); mvSnapsEnsureS(); if(!moduleOnlyStocktakeS())ensureCollDataS();
if (partsOnS()) { ensurePartsDataS(); if (partsLoadingS) dashWaitS(function(){ return partsLoadedS; }); }
if (!moduleOnlyStocktakeS() && isShopBizS() && !shopLoadedS && !shopLoadErrS) dashWaitS(function(){ return shopLoadedS || shopLoadErrS; });
var b = periodBoundsS();
if (hubDashModeS()) return hubSegHtmlS() + shopRepDashS(b);
var defs = hubDefsS(), cur = hubCurS(defs), def = defs.filter(function(d){ return d.id === cur; })[0];
setTimeout(function(){ try { hubFitS(); } catch(e){} }, 0);
var links = isShopBizS() ? (screenAllowedS("fin") ? '<button type="button" class="ghost" onclick="goTab(\'fin\')">القوائم المالية</button>' : "") + (canAdviceS() && screenAllowedS("advice") ? '<button type="button" class="ghost" onclick="goTab(\'advice\')">توصيات صاحب المحل</button>' : "")
: '<button type="button" class="ghost" onclick="goTab(\'reports\')">تقارير الجرد (نهائي، مراجع، راكد، يومية)</button>';
if (hasPerm("viewMoney") && typeof auditorPackExportS === "function") links += '<button type="button" class="ghost" onclick="auditorPackExportS()">🧾 ملف المراجع والضرائب (Excel)</button>';
return hubSegHtmlS() + '<div class="hb' + (hubPreviewS ? " opened" : "") + '"><div class="hb-top"><h2>التقارير</h2>' + plusMigMsgHtmlS() + '<p>دوس على تقرير تشوفه زي ما هيتطبع.</p>' + periodPickerHtmlS("render()") + (links ? '<div class="rowflex">' + links + "</div>" : "") + ((jardOffS() && !moduleOnlyStocktakeS()) ? "" : '<details class="hb-jard"' + ((hubJardOpenS == null ? !isShopBizS() : hubJardOpenS) ? " open" : "") + ' ontoggle="hubJardOpenS=this.open"><summary>ملخص الجرد والمحضر</summary>' + hubTopHtmlS() + "</details>") + "</div>" +
'<div class="hb-side"><label class="hb-q"><input class="inp" type="search" value="' + esc(hubQS) + '" placeholder="دوّر على تقرير" aria-label="دوّر على تقرير" oninput="hubSearchS(this.value)" /></label><div id="hub-list">' + hubListHtmlS(defs, b) + '</div></div><div class="hb-main">' + (def ? hubPreviewHtmlS(def, b) : "") + "</div></div>";
}
function goldIsReportMode(mode){
return GOLD_REPORT_MODES.some(function(m){ return m[0] === mode; });
}
function goldReportHtmlForMode(mode){
if (!goldAccountsOn()) return '<p class="mut">قسم الحسابات مقفول للشركة دي.</p>';
goldEnsureData();
if (!goldLoaded){
return '<h2 style="margin-top:0">💎 تقارير قسم الحسابات</h2>' +
(goldLoadErr ? '<p class="err">' + esc(goldLoadErr) + '</p><button type="button" class="btn" onclick="loadGoldShopData(true)">🔄 إعادة المحاولة</button>'
: '<p class="mut">⏳ جارٍ تحميل بيانات قسم الحسابات…</p>');
}
var data = goldReportData(mode);
if (!data) return '<p class="mut">التقرير ده مش متاح.</p>';
return '<h2 style="margin-top:0">' + esc(data.title) + ' — ' + esc(S.company.name) + '</h2>' +
'<p class="mut small">' + esc(data.sub) + ' · ' + esc(fmtD(Date.now())) + '</p>' + data.html;
}
function goldExportReportCsv(mode){
goldEnsureData();
if (!goldLoaded){
setMsg(errMsg(new Error(goldLoadErr || "بيانات قسم الحسابات لسه بتتحمل — استنى لحظة وجرّب تاني.")));
return;
}
var data = goldReportData(mode);
if (!data) return;
function q(v){ return '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"'; }
var lines = [xlTrHeadersS(data.csvHeaders).map(q).join(",")].concat(data.csvRows.map(function(r){ return r.map(q).join(","); }));
download(data.title.replace(/[^\u0600-\u06FFa-zA-Z0-9 ]/g, "").trim() + "-" + S.company.name + ".csv",
"\ufeff" + lines.join("\n"), "text/csv;charset=utf-8");
setMsg(okMsg("⬇️ اتصدّر " + data.title + " CSV."));
}
