/* Inventory v411 — lazy screen chunk: settings. منقول من v368 + كارت «العدّ في مواعيد العمل الرسمية». */
function workHoursSettingsHtmlS(canEdit){
var sch = workScheduleS();
var dis = canEdit ? "" : " disabled";
var daysHtml = [0, 1, 2, 3, 4, 5, 6].map(function(d){
return '<label class="switchrow" style="display:inline-flex;border:0;margin-inline-end:10px"><input type="checkbox" class="big" id="wh-day-' + d + '"' + (sch.days.indexOf(d) >= 0 ? " checked" : "") + dis + ' onchange="workToggleDayS()" /> ' + WORK_DAY_NAMES_S[d] + "</label>";
}).join("");
var holHtml = sch.holidays.length ? sch.holidays.map(function(x){
return '<div class="rowflex" style="border-bottom:1px solid var(--border);padding:6px 0"><span>🌴 <b dir="ltr">' + esc(x.date) + "</b>" + (x.name ? " — " + esc(x.name) : "") + '</span><span class="spacer"></span>' + (canEdit ? '<button type="button" class="danger-btn" onclick="workRemoveHolidayS(\'' + x.date + '\')">حذف</button>' : "") + "</div>";
}).join("") : '<p class="small mut">مفيش إجازات رسمية متسجلة — ضيف إجازة من تحت وهتظهر في شاشة العدّ كيوم إجازة.</p>';
var body = '<p class="small mut">دي مواعيد العمل الرسمية للشركة كلها (مش مواعيد جرد مخزن معيّن) — المشرف بيحددها هنا، وشاشة العدّ بتعرض للعدّاد فاضل قد إيه على انتهاء العمل على أساسها، والأيام اللي برّه أيام العمل أو في الإجازات بتظهر كده على طول. ولو لسه فيه جرد شغّال لما وقت العمل يخلص، الجرد بيقف تلقائيًا وبيظهر تنبيه «تم إيقاف الجرد لانتهاء وقت العمل» — والمشرف يقدر يستأنفه يدويًا لو فيه شغل إضافي.</p>' +
'<div class="rowflex"><label class="small" for="wh-start">بداية العمل <input id="wh-start" type="time" class="inp" style="width:auto" value="' + workFmtMinS(sch.startMin) + '"' + dis + ' /></label>' +
'<label class="small" for="wh-end">انتهاء العمل <input id="wh-end" type="time" class="inp" style="width:auto" value="' + workFmtMinS(sch.endMin) + '"' + dis + ' /></label>' +
(canEdit ? '<button type="button" class="btn" onclick="workSaveTimesS()">حفظ المواعيد</button>' : "") + "</div>" +
'<div style="margin-top:10px"><b class="small">أيام العمل الرسمية</b><div>' + daysHtml + "</div></div>" +
'<div style="margin-top:12px"><b class="small">الإجازات الرسمية</b>' + holHtml +
(canEdit ? '<div class="rowflex" style="margin-top:8px"><input id="wh-hol-date" type="date" class="inp" style="width:auto" aria-label="تاريخ الإجازة" /><input id="wh-hol-name" class="inp" style="flex:1;min-width:160px" maxlength="80" placeholder="اسم الإجازة (اختياري) — مثال: عيد الفطر" aria-label="اسم الإجازة" /><button type="button" class="btn" onclick="workAddHolidayS()">إضافة إجازة</button></div>' : "") + "</div>" +
(canEdit ? "" : '<p class="small mut">دورك بيتابع بس — تحديد مواعيد العمل الرسمية والإجازات للمشرف (المدير).</p>');
return '<div class="card set-sec">' + setSecHeadS("workhours", '<h3 style="margin-top:0">🕗 مواعيد العمل الرسمية</h3>') + '<div class="set-sec-body"' + setSecBodyAttrS("workhours") + ">" + body + "</div></div>";
}
function collMigMsgHtmlS(){
if (!collMigNeededS) return "";
return '<div class="warnmsg">⚠️ ترحيل حسابات التحصيل لسه متشغّلش — محتاج تفعيل من الدعم عشان حسابات انستاباي تتسجل وتتختار وقت التحصيل والبيع. باقي التطبيق شغّال عادي، وأي تحصيل أو بيع هيتحفظ من غير نسبة لحساب لحد ما الترحيل يتنفذ.</div>';
}
function collAccountsHtmlS(){
ensureCollDataS();
var canManage = canManageCollS();
var h = '<div class="card"><h3 style="margin-top:0">🏦 حسابات التحصيل (انستاباي وغيره)</h3>' + collMigMsgHtmlS() +
'<p class="small mut">الحسابات اللي الفلوس بتستقبل عليها — انستاباي أو محفظة أو حساب بنكي أو كاش — وكل حساب معروف صاحبه: شخص باسمه أو الشركة أو صاحب المحل. وقت التحصيل من عميل أو الدفع لمورد أو البيع الكاش/التحويل اختار الحساب اللي استقبل الفلوس، فهيبقى معروف دايمًا راحت لمين، وتقرير «التحصيلات حسب الحساب» بيجمعها لكل حساب وصاحبه.</p>';
if (!collLoadedS) return h + '<p class="mut">⏳ جارٍ تحميل حسابات التحصيل…</p></div>';
if (!collAccountsS.length) {
h += '<p class="small mut">لسه مفيش حسابات تحصيل مسجّلة — ضيف حساب انستاباي الشركة أو صاحب المحل أو أي شخص بيستقبل على حسابه.</p>';
} else {
h += collAccountsS.map(function(a){
var isLink = /^https?:\/\//i.test(String(a.handle || ""));
var row = '<div style="border:1px solid var(--border);border-radius:14px;padding:10px;margin-top:8px' +
(Number(a.active) === 0 ? ";opacity:.62" : "") + '"><div class="rowflex"><div style="flex:1;min-width:150px"><b>' +
esc(String(a.name || "").trim() || collKindLabelS(a.kind)) + '</b> <span class="chip">' + esc(collKindLabelS(a.kind)) + '</span> ' +
'<span class="chip ' + (a.owner_type === "person" ? "warn" : "ok") + '">' + esc(collOwnerLabelS(a)) + "</span>" +
(Number(a.active) === 0 ? ' <span class="chip grey">موقوف</span>' : "") +
(a.handle ? '<div class="small mut" dir="ltr" style="text-align:end;word-break:break-all">' + esc(a.handle) + "</div>" : "") +
(a.note ? '<div class="small mut">' + esc(a.note) + "</div>" : "") + "</div></div>" +
'<div class="rowflex" style="margin-top:8px">' +
(a.handle ? '<button type="button" class="ghost" onclick="collCopyHandleS(' + a.id + ')">📋 نسخ العنوان</button>' : "") +
(isLink ? '<button type="button" class="ghost" onclick="collQrS=' + (collQrS === a.id ? 0 : a.id) + ';render()" aria-expanded="' + (collQrS === a.id) + '">🔳 QR الحساب</button>' : "") +
(canManage ? '<button type="button" class="ghost" onclick="collEditS=' + a.id + ';render()">✏️ تعديل</button>' +
'<button type="button" class="ghost" onclick="collToggleActiveS(' + a.id + ')">' + (Number(a.active) === 0 ? "▶️ تفعيل" : "⏸ إيقاف") + "</button>" : "") +
"</div>";
if (collQrS === a.id && isLink) {
row += '<div style="text-align:center;margin-top:10px"><div data-coll-qr="' + esc(a.handle) +
'" style="display:inline-block;background:#fff;padding:10px;border-radius:14px;border:1px solid var(--border);width:214px;height:214px" role="img" aria-label="QR حساب ' + esc(collAccountLabelS(a)) + '"></div>' +
'<div class="small mut">العميل يمسح الكود ده ويدفع على حساب «' + esc(collAccountLabelS(a)) + '»</div></div>';
}
return row + "</div>";
}).join("");
}
if (canManage) {
if (collEditS !== 0) {
var cur = collEditS > 0 ? collByIdS(collEditS) : null;
var f = cur || { name: "", kind: "instapay", handle: "", owner_type: "company", owner_name: "", note: "", active: 1 };
h += '<div style="border:1px solid var(--accent);border-radius:14px;padding:12px;margin-top:12px"><b>' +
(cur ? "✏️ تعديل حساب «" + esc(collAccountLabelS(cur)) + "»" : "➕ حساب تحصيل جديد") + "</b>" +
'<div class="rowflex" style="margin-top:8px">' +
'<label class="small" style="flex:1;min-width:160px">اسم الحساب <input id="coll-f-name" class="inp" style="width:100%" maxlength="80" value="' + esc(f.name || "") + '" placeholder="انستاباي" aria-label="اسم حساب التحصيل" /></label>' +
'<label class="small" style="flex:1;min-width:150px">النوع <select id="coll-f-kind" class="inp" style="width:100%" aria-label="نوع حساب التحصيل">' +
COLL_KINDS_S.map(function(k){ return '<option value="' + k[0] + '"' + (f.kind === k[0] ? " selected" : "") + ">" + esc(k[1]) + "</option>"; }).join("") + "</select></label></div>" +
'<div class="rowflex" style="margin-top:8px">' +
'<label class="small" style="flex:1;min-width:200px">عنوان انستاباي أو الرابط <input id="coll-f-handle" class="inp" style="width:100%" dir="ltr" maxlength="300" value="' + esc(f.handle || "") + '" placeholder="name@instapay أو https://ipn.eg/…" aria-label="عنوان أو رابط حساب التحصيل" /></label></div>' +
'<div class="rowflex" style="margin-top:8px">' +
'<label class="small" style="flex:1;min-width:150px">صاحب الحساب <select id="coll-f-owner" class="inp" style="width:100%" aria-label="صاحب حساب التحصيل">' +
COLL_OWNERS_S.map(function(o){ return '<option value="' + o[0] + '"' + (f.owner_type === o[0] ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("") + "</select></label>" +
'<label class="small" style="flex:1;min-width:160px">اسم الشخص (لو الحساب شخصي) <input id="coll-f-ownername" class="inp" style="width:100%" maxlength="80" value="' + esc(f.owner_name || "") + '" placeholder="أحمد" aria-label="اسم صاحب الحساب الشخصي" /></label></div>' +
'<div class="rowflex" style="margin-top:8px;align-items:center">' +
'<label class="small" style="flex:1;min-width:160px">ملحوظة (اختياري) <input id="coll-f-note" class="inp" style="width:100%" maxlength="160" value="' + esc(f.note || "") + '" aria-label="ملحوظة حساب التحصيل" /></label>' +
'<label class="switchrow" style="border:0"><input id="coll-f-active" type="checkbox" class="big" ' + (Number(f.active) !== 0 ? "checked" : "") + ' /> الحساب مفعّل</label></div>' +
'<p class="small mut">لو حطيت رابط انستاباي هيظهر له QR العميل يمسحه ويدفع على طول. الحساب الموقوف بيختفي من اختيارات التحصيل والبيع، وتاريخه القديم بيفضل زي ما هو في الكشوف والتقارير.</p>' +
'<div class="rowflex"><button type="button" class="btn" onclick="collSaveAccountS()">💾 حفظ الحساب</button>' +
'<button type="button" class="ghost" onclick="collEditS=0;render()">إلغاء</button></div></div>';
} else {
h += '<div class="rowflex" style="margin-top:10px"><button type="button" class="btn" onclick="collEditS=-1;render()">➕ إضافة حساب تحصيل</button></div>';
}
} else {
h += '<p class="small mut">إضافة الحسابات وتعديلها للمدير بس — دورك يقدر يختار الحساب وقت التحصيل والبيع وينسخ عنوانه.</p>';
}
return h + "</div>";
}
function ensureIntDataS(){
if (!S || !S.company) return;
if (intForCompanyS !== S.company.id && intLoadedS) { intLoadedS = false; intKeysS = []; intLogS = []; intNewKeyS = ""; intOdooPreviewS = null; intImportPreviewS = null; }
if (!intLoadedS && !intLoadingS) loadIntDataS();
}
function intScopeLabelS(k){
var parts = [];
if (Number(k.scope_read)) parts.push("قراءة");
if (Number(k.scope_write)) parts.push("كتابة");
if (Number(k.scope_money)) parts.push("قيم مالية");
return parts.join(" + ") || "بدون صلاحيات";
}
function intOdooPushPreviewS(){
var counted = (S.items || []).filter(function(i){ return i.counted_qty != null && i.sku; });
intOdooPreviewS = { dir: "push", items: counted.map(function(i){
return { sku: i.sku, name: i.name, qty: Number(i.counted_qty), book_qty: Number(i.book_qty || 0), warehouse: intWhNameS(i.warehouse_id) };
}) };
render();
setMsg(okMsg("📋 معاينة دفع الجرد لـ Odoo: " + num(counted.length) + " صنف معدود بكود — راجعها ودوس تأكيد الدفع"));
}
function intCfgGetS(kind){
var out = null;
try { var raw = settingRawS(kind === "dirac" ? "diracConfig" : "liveViewConfig"); if (raw) out = (typeof raw === "string") ? JSON.parse(raw) : raw; } catch(e){}
if (!out) { try { var ls = localStorage.getItem("inv-intcfg-" + (S && S.company ? S.company.id : 0) + "-" + kind); if (ls) out = JSON.parse(ls); } catch(e){} }
return (out && typeof out === "object") ? out : {};
}
function intDiracDownloadS(kind){
var sys = document.getElementById("int-tpl-system"); if (sys) sys.value = "dirac";
var kd = document.getElementById("int-tpl-kind"); if (kd) kd.value = kind;
intDownloadTemplateS();
}
function intLiveCfgS(){ var c = intCfgGetS("live"); return { system: c.system || "generic", minutes: Number(c.minutes) || 5 }; }
function intLiveStopS(){ if (intLiveTimerS) { clearInterval(intLiveTimerS); intLiveTimerS = 0; } }
function intLiveStartS(){
var key = (document.getElementById("int-live-key") ? val("int-live-key").trim() : "") || intLiveKeyMemS;
if (!LOCAL_DEMO && !key) { setMsg(errMsg(new Error("الصق مفتاح ربط بصلاحية قراءة في خانة «مفتاح الربط للعرض الحي» الأول"))); return; }
var cfg = { system: val("int-live-system") || "generic", minutes: Number(val("int-live-minutes")) || 5 };
intCfgSetS("live", cfg);
intLiveStopS();
intLiveTimerS = setInterval(function(){
if (!document.getElementById("int-live-key")) { intLiveStopS(); return; }
if (document.hidden) return;
intLivePullS(false);
}, Math.max(1, cfg.minutes) * 60000);
intLivePullS(false);
setMsg(okMsg("📡 العرض الحي اشتغل — بيسحب كل " + num(cfg.minutes) + " دقيقة طول ما الشاشة دي مفتوحة، وبيقف لوحده لما تسيبها"));
render();
}
function intLiveSavePrefsS(){
var cfg = { system: val("int-live-system") || "generic", minutes: Number(val("int-live-minutes")) || 5 };
intCfgSetS("live", cfg);
setMsg(okMsg("✅ اتحفظت تفضيلات العرض الحي (البرنامج الأساسي والفترة) — مفتاح الربط نفسه مبيتخزنش أبدًا"));
render();
}
function intPreviewTableS(rows, applyFn, cancelVar){
return '<div style="overflow-x:auto;margin-top:8px"><table class="shop2-sheet"><thead><tr><th>الكود</th><th>الاسم</th><th>الكمية</th><th>الحالة</th></tr></thead><tbody>' +
rows.slice(0, 100).map(function(p){
return "<tr><td dir=\"ltr\">" + esc(p.sku || "—") + "</td><td>" + esc(p.name || "") + "</td><td>" +
(p.qty == null ? "—" : num(p.qty)) + "</td><td>" + (p.action === "new" ? "➕ جديد" : p.action === "update" ? "✏️ تحديث" : "جرد") + "</td></tr>";
}).join("") + "</tbody></table></div>" +
(rows.length > 100 ? '<p class="small mut">وأول ١٠٠ صف بس اللي ظاهرين — التطبيق هيشمل الكل (' + num(rows.length) + ').</p>' : "") +
'<div class="rowflex" style="margin-top:8px"><button type="button" class="btn" onclick="' + applyFn + '">✅ تطبيق المعاينة</button>' +
'<button type="button" class="ghost" onclick="' + cancelVar + '=null;render()">إلغاء</button></div>';
}
function integrationHtmlS(){
ensureIntDataS();
if (!canManageIntS()) return "";
var h = '<div class="card"><h3 style="margin-top:0">🔌 الربط مع البرامج الأخرى</h3>' +
'<p class="small mut">اربط Inventory ببرنامجك المحاسبي أو نظام المخازن — <b>Odoo</b> بمزامنة مباشرة، و<b>SAP</b> و<b>Oracle</b> ببوابة API وقوالب ملفات على شكل كل نظام، و<b>Dirac</b> بقالب عام مُعلَّم باسمه وبوابة API — ومعاهم <b>عرض حي</b> بيسحب من برنامجك الأساسي دوريًا وبيستقبل تحديثاته بالويب هوك. كل مفتاح مربوط بشركتك بس، وبيظهر مرة واحدة وبيتخزن هاشه بس، والقيم المالية مبتطلعش في الـAPI إلا لو فعّلت صلاحيتها للمفتاح.</p>';
if (LOCAL_DEMO) h += '<div class="warnmsg">🧪 الوضع التجريبي: المفاتيح هنا محلية على جهازك ومعطلة للنداءات الحقيقية — جرّب الشاشة براحتك، والربط الحقيقي بيشتغل في شركتك بعد تشغيل الترحيل ونشر Edge Function.</div>';
else if (intMigNeededS) h += '<div class="warnmsg">⚠️ ترحيل الربط لسه متشغّلش — محتاج تفعيل من الدعم، وانشر Edge Function باسم <b dir="ltr">integration-api</b>، عشان المفاتيح والمزامنة تشتغل. باقي التطبيق شغّال عادي.</div>';
if (!intLoadedS) return h + '<p class="mut">⏳ جارٍ تحميل بيانات الربط…</p></div>';
 
h += '<h4>🔑 مفاتيح API</h4>';
if (intNewKeyS) h += '<div class="okmsg">🔑 مفتاحك الجديد (انسخه دلوقتي — مش هيظهر تاني أبدًا):<div dir="ltr" style="word-break:break-all;font-weight:800;margin-top:6px">' + esc(intNewKeyS) + '</div>' +
'<div class="rowflex" style="margin-top:8px"><button type="button" class="ghost" onclick="navigator.clipboard&&navigator.clipboard.writeText(\'' + intNewKeyS + '\');setMsg(okMsg(\'✅ اتنسخ المفتاح\'))">📋 نسخ المفتاح</button>' +
'<button type="button" class="ghost" onclick="intNewKeyS=\'\';render()">تمام، حفظته</button></div></div>';
if (!intKeysS.length) h += '<p class="small mut">لسه مفيش مفاتيح — اعمل مفتاح لكل برنامج هيربط (Odoo / SAP / Oracle / Dirac) بصلاحياته.</p>';
else h += intKeysS.map(function(k){
return '<div style="border:1px solid var(--border);border-radius:14px;padding:10px;margin-top:8px' + (Number(k.active) === 0 ? ";opacity:.62" : "") + '">' +
'<div class="rowflex"><div style="flex:1;min-width:160px"><b>' + esc(k.name) + '</b> <span class="chip">' + esc(intScopeLabelS(k)) + '</span> ' +
(Number(k.active) === 0 ? '<span class="chip grey">ملغي</span>' : '<span class="chip ok">شغّال</span>') +
'<div class="small mut" dir="ltr" style="text-align:end">' + esc(k.key_prefix) + '…</div>' +
'<div class="small mut">اتعمل ' + esc(fmtD(k.created_at)) + (k.created_by ? " بواسطة " + esc(k.created_by) : "") +
(k.last_used_at ? " · آخر استخدام " + esc(fmtD(k.last_used_at)) : " · لسه مستخدمش") + '</div></div></div>' +
'<div class="rowflex" style="margin-top:8px">' +
'<button type="button" class="ghost" onclick="intRotateKeyS(' + k.id + ')">🔄 تدوير المفتاح</button>' +
(Number(k.active) !== 0 ? '<button type="button" class="danger-btn" onclick="intRevokeKeyS(' + k.id + ')">⛔ إلغاء المفتاح</button>' : "") +
'</div></div>';
}).join("");
h += '<div style="border:1px solid var(--accent);border-radius:14px;padding:12px;margin-top:12px"><b>➕ مفتاح ربط جديد</b>' +
'<div class="rowflex" style="margin-top:8px"><label class="small" style="flex:1;min-width:180px">اسم المفتاح (البرنامج اللي هيستخدمه) <input id="int-key-name" class="inp" style="width:100%" maxlength="60" placeholder="Odoo / SAP / Oracle / Dirac" aria-label="اسم مفتاح الربط" /></label></div>' +
'<div class="rowflex" style="margin-top:8px">' +
'<label class="switchrow" style="border:0"><input id="int-scope-read" type="checkbox" class="big" checked /> قراءة (أصناف ومخزون ونتائج جرد وفواتير)</label>' +
'<label class="switchrow" style="border:0"><input id="int-scope-write" type="checkbox" class="big" /> كتابة (أصناف وأرصدة افتتاحية ومزامنة Odoo)</label>' +
'<label class="switchrow" style="border:0"><input id="int-scope-money" type="checkbox" class="big" /> قيم مالية (أسعار وتكاليف وإجماليات)</label></div>' +
'<div class="rowflex" style="margin-top:8px"><button type="button" class="btn" onclick="intCreateKeyS()">🔑 إنشاء المفتاح</button></div>' +
'<p class="small mut">المفتاح بيظهر مرة واحدة بس وبيتخزن هاشه (SHA-256) — لو ضاع، دوّره أو اعمل واحد جديد والغي القديم.</p></div>';
 
h += '<h4 style="margin-top:18px">📄 قوالب تبادل الملفات (Excel/CSV)</h4>' +
'<p class="small mut">نزّل قالب على شكل نظامك مليان ببياناتك الحالية — ارفعه في Odoo أو SAP أو Oracle أو Dirac، أو عدّل عليه وارجع ارفعه هنا بمعاينة قبل التطبيق ومن غير تكرار (الكود نفسه بيتحدّث في مكانه).</p>' +
'<div class="rowflex"><label class="small">النظام <select id="int-tpl-system" class="inp" aria-label="نظام قالب التبادل">' +
INT_SYSTEMS_S.map(function(s){ return '<option value="' + s[0] + '">' + s[1] + '</option>'; }).join("") + '</select></label>' +
'<label class="small">المحتوى <select id="int-tpl-kind" class="inp" aria-label="محتوى قالب التبادل">' +
'<option value="items">الأصناف</option><option value="stock">أرصدة المخزون</option><option value="count">نتائج الجرد</option><option value="invoices">الفواتير</option></select></label>' +
'<label class="small">الصيغة <select id="int-tpl-format" class="inp" aria-label="صيغة قالب التبادل"><option value="xlsx">Excel</option><option value="csv">CSV</option></select></label>' +
'<button type="button" class="btn" onclick="intDownloadTemplateS()">⬇️ تنزيل القالب</button></div>' +
'<div class="rowflex" style="margin-top:10px"><label class="small" style="flex:1;min-width:200px">استيراد ملف من نظامك (أصناف/أرصدة — بمعاينة قبل التطبيق) ' +
'<input type="file" class="inp" accept=".xlsx,.xls,.csv" aria-label="استيراد ملف تبادل" onchange="intImportFileS(this)" /></label></div>';
if (intImportPreviewS) h += '<b>📋 معاينة الاستيراد (' + arCountS(num(intImportPreviewS.length), "صف") + ')</b>' + intPreviewTableS(intImportPreviewS, "intApplyImportS()", "intImportPreviewS");
 
var oc = intOdooConnS || {};
h += '<h4 style="margin-top:18px">🟣 مزامنة Odoo المباشرة</h4>' +
'<p class="small mut">اسحب الأصناف والمخزون من Odoo، وادفع نتائج الجرد كتسوية مخزون (inventory adjustment) — كل خطوة بمعاينة وتأكيد. محتاج مستخدم Odoo بصلاحيات مخزون (Inventory). السر (كلمة السر أو API Key بتاع Odoo) بيتبعت مرة واحدة وبيتشفر على الخادم ومبيظهرش تاني أبدًا.</p>' +
'<div class="rowflex"><label class="small" style="flex:1;min-width:200px">رابط Odoo <input id="int-odoo-url" class="inp" style="width:100%" dir="ltr" maxlength="200" placeholder="https://yourcompany.odoo.com" value="' + esc(oc.url || "") + '" aria-label="رابط Odoo" /></label>' +
'<label class="small" style="flex:1;min-width:140px">قاعدة البيانات <input id="int-odoo-db" class="inp" style="width:100%" dir="ltr" maxlength="80" value="' + esc(oc.db || "") + '" aria-label="قاعدة بيانات Odoo" /></label></div>' +
'<div class="rowflex" style="margin-top:8px"><label class="small" style="flex:1;min-width:180px">اسم مستخدم Odoo <input id="int-odoo-user" class="inp" style="width:100%" dir="ltr" maxlength="120" value="' + esc(oc.username || "") + '" aria-label="اسم مستخدم Odoo" /></label>' +
'<label class="small" style="flex:1;min-width:180px">كلمة السر / API Key بتاع Odoo <input id="int-odoo-secret" class="inp" style="width:100%" dir="ltr" type="password" maxlength="200" placeholder="' + (oc.id ? "محفوظ ومشفر — سيبه فاضي لو مش هتغيّره" : "") + '" aria-label="سر Odoo" /></label></div>' +
'<div class="rowflex" style="margin-top:8px"><label class="small" style="flex:1;min-width:220px">مفتاح الربط (بصلاحية كتابة — بيأذن للمزامنة ومبيتخزنش) <input id="int-odoo-apikey" class="inp" style="width:100%" dir="ltr" type="password" maxlength="120" placeholder="inv_live_…" aria-label="مفتاح الربط للمزامنة" /></label></div>' +
(oc.last_test_at ? '<p class="small mut">آخر اختبار اتصال ناجح: ' + esc(fmtD(oc.last_test_at)) + (oc.last_sync_at ? " · آخر مزامنة: " + esc(fmtD(oc.last_sync_at)) : "") + '</p>' : "") +
'<div class="rowflex" style="margin-top:8px">' +
'<button type="button" class="btn" onclick="intOdooSaveS()" ' + (intBusyS ? "disabled" : "") + '>💾 حفظ بيانات الاتصال</button>' +
'<button type="button" class="ghost" onclick="intOdooTestS()" ' + (intBusyS ? "disabled" : "") + '>🔌 اختبار الاتصال</button>' +
'<button type="button" class="ghost" onclick="intOdooPullS()" ' + (intBusyS ? "disabled" : "") + '>⬇️ سحب الأصناف والمخزون من Odoo</button>' +
'<button type="button" class="ghost" onclick="intOdooPushPreviewS()">⬆️ دفع نتائج الجرد لـ Odoo</button></div>';
if (intOdooPreviewS && intOdooPreviewS.dir === "pull") h += '<b>📋 معاينة السحب من Odoo (' + arCountS(num(intOdooPreviewS.items.length), "صنف") + ')</b>' + intPreviewTableS(intOdooPreviewS.items, "intOdooApplyPullS()", "intOdooPreviewS");
if (intOdooPreviewS && intOdooPreviewS.dir === "push") h += '<b>📋 معاينة دفع الجرد لـ Odoo (' + num(intOdooPreviewS.items.length) + ' صنف — هيتسجلوا كمية معدودة وتتطبق التسوية)</b>' + intPreviewTableS(intOdooPreviewS.items, "intOdooPushS()", "intOdooPreviewS");
 
var dc = intCfgGetS("dirac");
h += '<h4 style="margin-top:18px">🟢 ربط Dirac</h4>' +
'<p class="small mut">Dirac Systems (شركة ERP مصرية تابعة لفوري — نظام ERP وحسابات Fawry Business) ملهاش توثيق علني لصيغة استيراد الأصناف ولا API عام — اتأكدنا بالبحث في ٢٠٢٦-١٢-١٣ — فالربط هنا <b>بقالب Excel/CSV عام مُعلَّم إنه قالب Dirac</b> وبوابة الـAPI والويب هوك والعرض الحي اللي تحت، وأي ملف طالع من Dirac بيتربط بنفس خريطة الأعمدة وقت الاستيراد فوق. المزامنة المباشرة زي Odoo مستنية توثيق الـAPI وبيانات الوصول من العميل أو Dirac.</p>' +
'<div class="warnmsg">⚠️ قالب Dirac قالب عام (أعمدة Inventory القياسية: <b dir="ltr">sku / name / unit / price / cost / barcode / category</b>) مش صيغة رسمية من Dirac — قبل أول تشغيل فعلي طابق أسماء الأعمدة مع تصدير فعلي من نسخة Dirac عند العميل وعدّلها في الملف عند الحاجة؛ ملف Excel المنزّل من هنا فيه ورقة «حول قالب Dirac» بالملحوظة دي.</div>' +
'<div class="rowflex"><label class="small" style="flex:1;min-width:200px">اسم/إصدار Dirac عند العميل <input id="int-dirac-product" class="inp" style="width:100%" maxlength="120" placeholder="مثال: Dirac ERP / Fawry Business Accounting" value="' + esc(dc.product || "") + '" aria-label="اسم/إصدار Dirac عند العميل" /></label>' +
'<label class="small" style="flex:1;min-width:200px">رابط خادم Dirac (اختياري — للتوثيق بس) <input id="int-dirac-url" class="inp" style="width:100%" dir="ltr" maxlength="200" placeholder="https://…" value="' + esc(dc.serverUrl || "") + '" aria-label="رابط خادم Dirac (اختياري — للتوثيق بس)" /></label></div>' +
'<div class="rowflex" style="margin-top:8px"><label class="small">طريقة الربط المفضلة <select id="int-dirac-method" class="inp" aria-label="طريقة الربط المفضلة">' +
'<option value="files"' + (dc.method === "files" || !dc.method ? " selected" : "") + '>ملفات Excel/CSV (قالب Dirac العام)</option>' +
'<option value="api"' + (dc.method === "api" ? " selected" : "") + '>بوابة API (مفتاح ربط)</option>' +
'<option value="webhook"' + (dc.method === "webhook" ? " selected" : "") + '>ويب هوك + سحب دوري (عرض حي)</option></select></label>' +
'<label class="small">مفتاح الربط المخصص لـ Dirac <select id="int-dirac-keyname" class="inp" aria-label="مفتاح الربط المخصص لـ Dirac"><option value="">— لسه ماتحددش —</option>' +
intKeysS.filter(function(k){ return Number(k.active) !== 0; }).map(function(k){ return '<option value="' + esc(k.name) + '"' + (dc.keyName === k.name ? " selected" : "") + '>' + esc(k.name) + '</option>'; }).join("") + '</select></label></div>' +
'<div class="rowflex" style="margin-top:8px">' +
'<button type="button" class="btn" onclick="intDiracSaveS()">💾 حفظ إعدادات Dirac</button>' +
'<button type="button" class="ghost" onclick="intDiracDownloadS(\'items\')">⬇️ أصناف Dirac</button>' +
'<button type="button" class="ghost" onclick="intDiracDownloadS(\'stock\')">⬇️ أرصدة Dirac</button>' +
'<button type="button" class="ghost" onclick="intDiracDownloadS(\'count\')">⬇️ جرد Dirac</button>' +
'<button type="button" class="ghost" onclick="intDiracDownloadS(\'invoices\')">⬇️ فواتير Dirac</button></div>';
 
var lc = intLiveCfgS();
var liveSysOpts = [["odoo", "Odoo"], ["sap", "SAP"], ["oracle", "Oracle"], ["dirac", "Dirac"], ["generic", "عام / بوابة API"]];
h += '<h4 style="margin-top:18px">📡 العرض الحي من البرنامج الأساسي</h4>' +
'<p class="small mut">شوف بيانات برنامجك الأساسي زي ما هي دلوقتي من غير رفع ملفات — بطريقتين: <b>سحب دوري</b>: الشاشة دي بتسأل بوابة الربط كل كام دقيقة بمفتاح قراءة وبتعرض أحدث أصناف وأرصدة، و<b>استقبال ويب هوك</b>: برنامجك الأساسي يبعت أي تغيير لحظتها على رابط الاستقبال اللي تحت فيتطبق ويتسجل في سجل الربط. العرض الحي للاطّلاع والمقارنة بس ومبيغيّرش عدّ الجرد هنا، ومفتاح الربط مبيتخزنش (بيفضل في ذاكرة الجلسة بس).</p>' +
'<div class="rowflex"><label class="small">البرنامج الأساسي <select id="int-live-system" class="inp" aria-label="البرنامج الأساسي">' +
liveSysOpts.map(function(o){ return '<option value="' + o[0] + '"' + (lc.system === o[0] ? " selected" : "") + '>' + o[1] + '</option>'; }).join("") + '</select></label>' +
'<label class="small">فترة السحب الدوري <select id="int-live-minutes" class="inp" aria-label="فترة السحب الدوري">' +
[1, 5, 15, 30].map(function(mn){ return '<option value="' + mn + '"' + (lc.minutes === mn ? " selected" : "") + '>' + (mn === 1 ? "دقيقة" : mn === 5 ? "٥ دقائق" : mn === 15 ? "١٥ دقيقة" : "٣٠ دقيقة") + '</option>'; }).join("") + '</select></label>' +
'<label class="small" style="flex:1;min-width:220px">مفتاح الربط للعرض الحي <input id="int-live-key" class="inp" style="width:100%" dir="ltr" type="password" maxlength="120" placeholder="inv_live_… (بصلاحية قراءة)" aria-label="مفتاح الربط للعرض الحي" /></label></div>' +
'<div class="rowflex" style="margin-top:8px">' +
(intLiveTimerS ? '<button type="button" class="danger-btn" onclick="intLiveStopS();render()">⏸️ إيقاف</button>' : '<button type="button" class="btn" onclick="intLiveStartS()">▶️ بدء العرض الحي</button>') +
'<button type="button" class="ghost" onclick="intLivePullS(true)" ' + (intLiveBusyS ? "disabled" : "") + '>🔄 تحديث الآن</button>' +
'<button type="button" class="ghost" onclick="intLiveSavePrefsS()">💾 حفظ التفضيلات</button>' +
(intLiveTimerS ? '<span class="chip ok">📡 حي — سحب كل ' + num(lc.minutes) + ' دقيقة</span>' : '<span class="chip grey">السحب الدوري واقف</span>') + '</div>';
if (intLiveS) {
var lv = intLiveS, totBook = 0, cntCounted = 0, cntVar = 0;
lv.items.forEach(function(i){ totBook += Number(i.book_qty || 0); if (i.counted_qty != null) { cntCounted++; if (Number(i.counted_qty) !== Number(i.book_qty || 0)) cntVar++; } });
h += '<div style="border:1px solid var(--border);border-radius:14px;padding:10px;margin-top:10px">' +
'<div class="rowflex"><b>آخر سحب: ' + esc(fmtDT(lv.at)) + '</b>' + (lv.demo ? '<span class="chip">معاينة تجريبية — بيانات الديمو المحلية</span>' : '<span class="chip ok">من بوابة الربط</span>') +
'<span class="chip">' + num(lv.items.length) + ' صنف مباشر</span><span class="chip">إجمالي الكمية الدفترية: ' + num(totBook) + '</span>' +
'<span class="chip">معدود: ' + num(cntCounted) + '</span><span class="chip">فيه فرق: ' + num(cntVar) + '</span></div>' +
(lv.error ? '<div class="warnmsg" style="margin-top:8px">⚠️ آخر محاولة سحب فشلت: ' + esc(lv.error) + ' — الأرقام اللي تحت من آخر سحب ناجح.</div>' : "") +
(lv.items.length ? '<div style="overflow-x:auto;margin-top:8px"><table class="shop2-sheet"><thead><tr><th>الكود</th><th>الاسم</th><th>المخزن</th><th>الدفتري</th><th>المعدود</th><th>الفرق</th></tr></thead><tbody>' +
lv.items.slice(0, 30).map(function(i){
var vr = i.counted_qty == null ? null : Number(i.counted_qty) - Number(i.book_qty || 0);
return "<tr><td dir=\"ltr\">" + esc(i.sku || "—") + "</td><td>" + esc(i.name || "") + "</td><td>" + esc(intWhNameS(i.warehouse_id)) + "</td><td>" + num(i.book_qty || 0) + "</td><td>" + (i.counted_qty == null ? "—" : num(i.counted_qty)) + "</td><td>" + (vr == null ? "—" : (vr === 0 ? "✓" : (vr > 0 ? "+" : "") + num(vr))) + "</td></tr>";
}).join("") + "</tbody></table></div>" + (lv.items.length > 30 ? '<p class="small mut">وأول ٣٠ صنف بس اللي ظاهرين من ' + num(lv.items.length) + '.</p>' : "") : '<p class="small mut" style="margin-top:8px">السحب رجّع صفر صنف — اتأكد إن البرنامج الأساسي مزامن أصلًا أو إن فيه أصناف في الشركة.</p>') + '</div>';
}
var whUrl = intApiBaseS() + "/webhook";
h += '<h4 style="margin-top:14px">📥 استقبال الويب هوك (Webhook)</h4>' +
'<p class="small mut">رابط الاستقبال — انسخه في برنامجك الأساسي: أي تغيير عنده يتبعت <b dir="ltr">POST</b> على الرابط ده بهيدر <b dir="ltr">Authorization: Bearer <redacted></b> (بصلاحية كتابة) فيتطبق على الأصناف والأرصدة بالكود من غير تكرار، وكل حدث بيظهر في سجل الربط تحت بمسار <b dir="ltr">/webhook</b>.</p>' +
'<div dir="ltr" style="word-break:break-all;background:var(--accent-soft);border-radius:10px;padding:8px 10px;font-size:13px">' + esc(whUrl) + '</div>' +
'<div class="rowflex" style="margin-top:8px"><button type="button" class="ghost" onclick="navigator.clipboard&&navigator.clipboard.writeText(\'' + whUrl + '\');setMsg(okMsg(\'✅ اتنسخ رابط الويب هوك\'))">📋 نسخ الرابط</button></div>' +
'<div dir="ltr" style="white-space:pre-wrap;word-break:break-all;background:var(--accent-soft);border-radius:10px;padding:8px 10px;font-size:12.5px;margin-top:8px">curl -X POST ' + esc(whUrl) + ' \\\n  -H "Authorization: Bearer <redacted>" \\\n  -H "Content-Type: application/json" \\\n  -d \'{"event":"stock.updated","items":[{"sku":"SKU-1","name":"Item","book_qty":10,"warehouse":"Main"}]}\'</div>';
 
h += '<h4 style="margin-top:18px">📖 دليل الربط لفريق تقنية المعلومات</h4>' +
'<p class="small mut">بوابة الـAPI على العنوان ده (بعد نشر Edge Function):</p>' +
'<div dir="ltr" style="word-break:break-all;background:var(--accent-soft);border-radius:10px;padding:8px 10px;font-size:13px">' + esc(intApiBaseS()) + '</div>' +
'<p class="small mut">كل طلب بهيدر <b dir="ltr">Authorization: Bearer inv_live_…</b> والمفتاح بيحدد الشركة والصلاحيات. القراءة: <b dir="ltr">GET /items · /warehouses · /stock · /count-results · /count-summary · /invoices · /parties</b> — والكتابة: <b dir="ltr">POST /items</b> (أصناف) و<b dir="ltr">POST /opening-balances</b> (أرصدة افتتاحية بالكود). الرد JSON، والحد الأساسي ١٢٠ طلب في الدقيقة لكل مفتاح، وكل طلب بيتسجل في سجل الربط تحت.</p>' +
'<div dir="ltr" style="white-space:pre-wrap;word-break:break-all;background:var(--accent-soft);border-radius:10px;padding:8px 10px;font-size:12.5px">curl ' + esc(intApiBaseS()) + '/items \\\n  -H "Authorization: Bearer inv_live_..."</div>' +
'<p class="small mut"><b>SAP وOracle:</b> فريق تقنية المعلومات عند العميل بيربط من ناحيته بنفس البوابة أو بقوالب الملفات اللي فوق (أعمدتها على شكل Material/Plant في SAP وItemNumber/Organization في Oracle) — مفيش موصّل مباشر جاهز من عندنا، والبوابة والملفات بيغطوا الربط كامل. <b>Dirac:</b> قالب عام مُعلَّم باسمه من قسم «ربط Dirac» اللي فوق (مفيش صيغة رسمية منشورة من Dirac لحد ٢٠٢٦-١٢-١٣) وبوابة الـAPI والويب هوك والعرض الحي؛ المزامنة المباشرة مع Dirac محتاجة توثيق الـAPI وبيانات وصول من العميل الأول. <b>العرض الحي والويب هوك:</b> السحب الدوري من قسم «العرض الحي» فوق، والبرنامج الأساسي يقدر يبعت تحديثات لحظية بـ <b dir="ltr">POST /webhook</b> بنفس مفتاح الكتابة وجسم <b dir="ltr">{event, items}</b> بنفس شكل <b dir="ltr">POST /items</b> — وكل حدث بيتسجل في سجل الربط. <b>Odoo:</b> المزامنة المباشرة من القسم اللي فوق، ومحتاجة مستخدم Odoo بصلاحيات مخزون.</p>';
 
h += '<h4 style="margin-top:18px">🧾 سجل الربط</h4>';
if (!intLogS.length) h += '<p class="small mut">لسه مفيش طلبات ربط متسجلة — أول ما برنامج يطلب بالمفتاح هيظهر هنا مين طلب إيه وإمتى.</p>';
else h += '<div style="overflow-x:auto"><table class="shop2-sheet"><thead><tr><th>الوقت</th><th>المفتاح</th><th>الطلب</th><th>النتيجة</th></tr></thead><tbody>' +
intLogS.slice(0, 30).map(function(l){
var k = intKeysS.find(function(x){ return Number(x.id) === Number(l.api_key_id); });
return "<tr><td>" + esc(fmtD(l.created_at)) + "</td><td>" + esc(l.actor || (k ? k.name : "—")) + "</td><td dir=\"ltr\">" +
esc((l.method || "") + " " + (l.endpoint || "")) + "</td><td>" + esc(String(l.status || "")) + (l.detail ? " · " + esc(l.detail) : "") + "</td></tr>";
}).join("") + "</tbody></table></div>";
return h + "</div>";
}
function invBrandContrastS(hex){ return 1.05 / (invBrandLumS(hex) + 0.05); }
function invBrandPreviewHtmlS(header, footer, color, logoUrl){
var fg = invBrandTextOnS(color);
var brand = { header: header, footer: footer, color: color, logoUrl: logoUrl };
return '<div style="width:340px;max-width:100%;margin:0 auto;padding:14px;background:#fff;color:#111;border:1px solid var(--border);border-radius:12px;font-family:inherit">' +
invBrandBandHtmlS(brand, (langIsEn() ? "Sale receipt no. " : "إيصال بيع رقم ") + num(123) + " · " + esc(fmtDT(Date.now()))) +
'<table style="width:100%;border-collapse:collapse"><thead><tr>' +
["الصنف", "كمية", "سعر", "قيمة"].map(function(h){ return '<th style="border-bottom:2px solid ' + color + ';text-align:start;padding:4px">' + h + "</th>"; }).join("") +
'</tr></thead><tbody><tr><td style="padding:4px;border-bottom:1px solid #eee">صنف تجريبي</td><td style="padding:4px;border-bottom:1px solid #eee">' + num(2) + '</td><td style="padding:4px;border-bottom:1px solid #eee">' + money(150) + '</td><td style="padding:4px;border-bottom:1px solid #eee">' + money(300) + "</td></tr></tbody></table>" +
'<p style="margin:8px 0 0"><b style="color:' + color + '">الإجمالي: ' + money(300) + "</b> · نقدي</p>" +
invBrandFooterHtmlS(brand, "شكرًا لتعاملكم معنا 🌹") + "</div>";
}
function invBrandCardHtmlS(){
ensureThanksSettingS();
var canEdit = canEditSettingsS();
var b = invBrandS();
var dis = canEdit ? "" : " disabled";
var contrast = invBrandContrastS(b.color);
return '<div class="card"><h3 style="margin-top:0">🎨 هوية الفاتورة</h3>' +
'<p class="small mut">هيدر وفوتر ولوجو ولون هوية شركتك على الفاتورة والإيصال وكشف الحساب وتقارير PDF — في المحلات والشركات والدهب. الافتراضي هو الشكل الحالي (الأورنج ولوجو الشركة)، ومفيش حاجة بتتغير غير لما تضبطها هنا وتحفظ.</p>' +
'<label class="lbl" for="invb-header">هيدر الفاتورة (سطر لكل معلومة: الاسم والعنوان والتليفون والرقم الضريبي)</label>' +
'<textarea id="invb-header" class="inp" rows="3" maxlength="500"' + dis + ' oninput="invBrandPreviewLiveS()" placeholder="' + (langIsEn() ? "Shop name\nAddress\nPhone: 01xxxxxxxxx\nTax number: ..." : "اسم المحل\nالعنوان\nتليفون: 01xxxxxxxxx\nرقم ضريبي: ...") + '" aria-label="هيدر الفاتورة">' + esc(b.header) + "</textarea>" +
'<label class="lbl" for="invb-footer">فوتر الفاتورة (شكر وشروط وسياسة استرجاع)</label>' +
'<textarea id="invb-footer" class="inp" rows="3" maxlength="500"' + dis + ' oninput="invBrandPreviewLiveS()" placeholder="' + (langIsEn() ? "Thank you for your business 🌹\nReturns within 14 days with the invoice" : "شكرًا لتعاملكم معنا 🌹\nالاسترجاع خلال 14 يوم بالفاتورة") + '" aria-label="فوتر الفاتورة">' + esc(b.footer) + "</textarea>" +
'<label class="lbl" for="invb-logo">لوجو الفاتورة</label>' +
'<div class="rowflex">' + (b.logoUrl ? '<img src="' + esc(b.logoUrl) + '" alt="لوجو الفاتورة" style="height:48px;max-width:140px;object-fit:contain;border-radius:8px;background:#fff" />' : '<span class="small mut">مفيش لوجو — هيظهر اسم الشركة بس</span>') +
'<input id="invb-logo" type="file" accept="image/*"' + dis + ' onchange="invBrandLogoPickS(this)" aria-label="رفع لوجو الفاتورة" style="flex:1;min-width:180px" />' +
(b.logoKey && b.logoKey !== ((S.company && S.company.logo_blob_key) || "") && canEdit ? '<button type="button" class="ghost" onclick="invBrandLogoClearS()">إزالة لوجو الفاتورة</button>' : "") + "</div>" +
'<p class="small mut">لو مارفعتش لوجو خاص بالفاتورة، لوجو الشركة الحالي هو اللي بيظهر.</p>' +
'<label class="lbl">لون هوية الشركة</label><div class="rowflex" role="group" aria-label="ألوان هوية جاهزة">' +
INV_BRAND_PRESETS_S.map(function(c){ return '<button type="button"' + dis + ' onclick="invBrandSetColorS(\'' + c + '\')" aria-label="' + (langIsEn() ? "Color " : "لون ") + c + '" aria-pressed="' + (b.color.toLowerCase() === c) + '" style="width:38px;height:38px;border-radius:10px;background:' + c + ';border:3px solid ' + (b.color.toLowerCase() === c ? "var(--text)" : "transparent") + ';cursor:pointer"></button>'; }).join("") +
'<input id="invb-color" type="color" class="inp" style="width:64px;height:44px;padding:2px" value="' + esc(b.color) + '"' + dis + ' oninput="invBrandColorInputS(this.value)" aria-label="لون مخصص" />' +
'<input id="invb-hex" class="inp" dir="ltr" style="width:110px" maxlength="7" value="' + esc(b.color) + '"' + dis + ' onchange="invBrandColorInputS(this.value)" aria-label="كود اللون" placeholder="#c2410c" /></div>' +
'<p class="small" id="invb-contrast" style="margin-top:6px;' + (contrast < 3 ? "color:var(--danger);font-weight:700" : "color:var(--dim)") + '">' +
(contrast < 3 ? "⚠️ اللون ده فاتح قوي — النص الأبيض عليه هيبقى صعب يقرأ في الطباعة، فالنص هيبقى غامق تلقائيًا. اختار لون أغمق لو عايز نص أبيض." : "اللون مناسب: النص الأبيض عليه واضح في الطباعة.") + "</p>" +
'<label class="lbl">معاينة مباشرة</label><div id="invb-preview">' + invBrandPreviewHtmlS(b.header, b.footer, b.color, b.logoUrl) + "</div>" +
(canEdit ? '<div class="rowflex" style="margin-top:12px"><button type="button" class="btn" onclick="invBrandSaveS()">💾 حفظ هوية الفاتورة</button>' +
'<button type="button" class="ghost" onclick="invBrandResetS()">رجوع للشكل الافتراضي</button></div>'
: '<p class="small mut">دورك بيتابع بس — التعديل للمدير.</p>') + "</div>";
}
function invBrandCurrentLogoUrlS(){
if (invBrandLogoUrlS) return invBrandLogoUrlS;
var img = document.querySelector("#invb-preview img");
return img ? img.getAttribute("src") || "" : invBrandS().logoUrl;
}
function invBrandPreviewLiveS(){
var pv = $("invb-preview"); if (!pv) return;
var color = val("invb-hex") || val("invb-color") || "#c2410c";
if (!invBrandColorValidS(color)) color = invBrandS().color;
pv.innerHTML = invBrandPreviewHtmlS(val("invb-header"), val("invb-footer"), color, invBrandCurrentLogoUrlS());
var cw = $("invb-contrast");
if (cw) {
var bad = invBrandContrastS(color) < 3;
cw.textContent = bad ? "⚠️ اللون ده فاتح قوي — النص الأبيض عليه هيبقى صعب يقرأ في الطباعة، فالنص هيبقى غامق تلقائيًا. اختار لون أغمق لو عايز نص أبيض." : "اللون مناسب: النص الأبيض عليه واضح في الطباعة.";
cw.style.color = bad ? "var(--danger)" : "var(--dim)"; cw.style.fontWeight = bad ? "700" : "";
}
if (langIsEn()) translateDom(pv);
}
function invBrandSetColorS(c){
if ($("invb-color")) $("invb-color").value = c;
if ($("invb-hex")) $("invb-hex").value = c;
invBrandPreviewLiveS();
}
function invBrandColorInputS(v){
v = String(v || "").trim();
if (v && v[0] !== "#") v = "#" + v;
if (!invBrandColorValidS(v)) { invBrandPreviewLiveS(); return; }
invBrandSetColorS(v.toLowerCase());
}
function invBrandLogoPickS(inp){
var f = inp && inp.files && inp.files[0];
if (!f) return;
try { invBrandLogoUrlS = URL.createObjectURL(f); } catch(e){ invBrandLogoUrlS = ""; }
invBrandPreviewLiveS();
}
function setSecFilterS(q){
q = String(q || "").trim().toLowerCase();
var cards = document.querySelectorAll(".set-sec");
var shown = 0, first = null;
Array.prototype.forEach.call(cards, function(c){
var hit = !q || String(c.textContent || "").toLowerCase().indexOf(q) >= 0;
c.hidden = !hit;
if (hit){ shown++; if (!first) first = c; }
});
var cnt = document.getElementById("set-q-count");
if (cnt) cnt.textContent = q ? (shown ? (num(shown) + " قسم مطابق") : "مفيش قسم بالاسم ده") : "";
if (q && first){
var head = first.querySelector(".set-sec-head");
if (head && head.getAttribute("aria-expanded") !== "true") head.click();
if (first.scrollIntoView) first.scrollIntoView({ block: "nearest" });
}
}
function setSecShellS(id, titleHtml, cardHtml){
var body = String(cardHtml || "");
body = body.replace(/^<div class="card">/, "");
body = body.replace(/<h[23][^>]*>[\s\S]*?<\/h[23]>/, "");
if (body.slice(-6) === "</div>") body = body.slice(0, -6);
return '<div class="card set-sec">' + setSecHeadS(id, titleHtml) + '<div class="set-sec-body"' + setSecBodyAttrS(id) + ">" + body + "</div></div>";
}
function setSecFeatureS(key, titleHtml){
if (featureOpenS(key)) {
var openHtml = key === "branding" ? invBrandCardHtmlS() : key === "treasury" ? goldTreasuryHtml() : key === "collections" ? collAccountsHtmlS() : integrationHtmlS();
if (!openHtml) return "";
return setSecShellS("feat-" + key, '<h3 style="margin-top:0">' + titleHtml + "</h3>", openHtml);
}
var d = planFeatureDefS(key) || { icon: "🔒", label: key };
return setSecShellS("feat-" + key, '<h3 style="margin-top:0">🔒 ' + d.icon + " " + esc(d.label) + "</h3>", featureLockHtmlS(key));
}
function settingsHtmlS(){
ensurePlusDataS();
var canEdit = canEditSettingsS();
var h = '<div class="card"><h2 style="margin-top:0">' + icS("gear", 20) + ' الإعدادات</h2>' + plusMigMsgHtmlS() +
'<p class="small mut">إعدادات الشركة كلها — أي تعديل هنا بيظهر على كل أجهزة الشركة. ' +
(canEdit ? "عدّل أي خيار وهيتحفظ على طول." : "دورك بيتابع بس — التعديل للمدير أو إدارة الأصناف/الصلاحيات.") + "</p>" +
'<div class="rowflex" style="margin-top:8px;gap:6px"><input id="set-q" class="inp" style="flex:1;min-width:170px" placeholder="🔎 دوّر على إعداد… (مثال: باركود، طباعة، صلاحيات)" oninput="setSecFilterS(this.value)" aria-label="بحث في الإعدادات" /><span class="small mut" id="set-q-count" aria-live="polite"></span></div>';
if (settingS("backupReminder")) {
var lastBackup = 0;
try { var lb = localBackups(); if (lb && lb.length) lastBackup = Number(lb[0].at || lb[0].created_at || 0); } catch(e){}
if (!lastBackup || Date.now() - lastBackup > 7 * 86400000)
h += '<div class="warnmsg">💾 تذكير نسخة احتياطية: ' + (lastBackup ? "آخر نسخة على الجهاز ده من " + esc(fmtD(lastBackup)) : "مفيش نسخة احتياطية على الجهاز ده") + " — نزّل نسخة من تبويب الشركة عشان بياناتك متضيعش.</div>";
}
h += '<div class="rowflex"><button type="button" class="ghost" onclick="setupReopenFromSettingsS()">🚀 فتح كارت استيراد البيانات القديمة والرصيد الافتتاحي</button><button type="button" class="ghost" onclick="readyOpenS()">✅ فحص جاهزية الجرد</button></div></div>';
h += '<div class="card set-sec">' + setSecHeadS("appearance", '<h3 style="margin-top:0">المظهر</h3>') + '<div class="set-sec-body"' + setSecBodyAttrS("appearance") + '><p class="small mut">لون هوية التطبيق هو الاختيار الأساسي، والأخضر اختيار إضافي. اختيارك يتحفظ لحسابك على هذا الجهاز.</p><div class="rowflex">' + themeBtnHtml("") + '</div></div></div>';
h += workHoursSettingsHtmlS(canEditWorkHoursS());
h += countHoursLockCardHtmlS(canEditWorkHoursS());
var lastSection = "";
SET_DEFS_S.forEach(function(d){
if (d.section !== lastSection) {
if (lastSection) h += "</div></div>";
h += '<div class="card set-sec">' + setSecHeadS("def-" + d.section, '<h3 style="margin-top:0">' + esc(d.section) + "</h3>") + '<div class="set-sec-body"' + setSecBodyAttrS("def-" + d.section) + ">";
lastSection = d.section;
}
var v = settingS(d.key);
var defLabel = d.type === "toggle" ? (d.def ? "الافتراضي: مفتوح" : "الافتراضي: مقفول")
: d.type === "select" ? "الافتراضي: " + ((d.options.find(function(o){ return o[0] === String(d.def); }) || [])[1] || d.def)
: d.type === "text" ? (d.key === "thanksMessage" ? "الافتراضي: " + invThanksDefaultS() : "الافتراضي: فاضي") : "الافتراضي: " + num(d.def);
h += '<div class="set-row"><div class="set-txt"><b>' + esc(d.label) + '</b><span>' + esc(d.desc) + '</span><div class="set-def">' + esc(defLabel) + "</div></div>";
if (d.type === "toggle") {
h += '<button type="button" class="set-switch' + (v ? " on" : "") + '" ' + (canEdit ? "" : "disabled") +
' onclick="setToggleS(\'' + d.key + '\')" aria-label="' + esc(d.label) + '" aria-pressed="' + (v ? "true" : "false") + '"><i></i></button>' +
'<span class="small" style="min-width:44px">' + (v ? "مفتوح" : "مقفول") + "</span>";
} else if (d.type === "select") {
h += '<select class="inp" ' + (canEdit ? "" : "disabled") + ' onchange="setValueS(\'' + d.key + '\',this.value)" aria-label="' + esc(d.label) + '">' +
d.options.map(function(o){ return '<option value="' + esc(o[0]) + '"' + (String(v) === o[0] ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("") + "</select>";
} else if (d.type === "text" && d.key === "thanksMessage") {
h += '<textarea class="inp" style="flex:1;min-width:220px" rows="2" maxlength="300" ' + (canEdit ? "" : "disabled") + ' onchange="setValueS(\'' + d.key + '\',this.value)" aria-label="' + esc(d.label) + '" placeholder="' + esc(invThanksDefaultS()) + '">' + esc(v) + '</textarea>';
} else if (d.type === "text") {
h += '<input class="inp" style="max-width:220px" maxlength="160" ' + (canEdit ? "" : "disabled") + ' value="' + esc(v) + '" onchange="setValueS(\'' + d.key + '\',this.value)" aria-label="' + esc(d.label) + '" placeholder="فاضي" />';
} else {
h += '<input type="number" step="any" class="inp" style="width:110px" ' + (canEdit ? "" : "disabled") + ' value="' + esc(v) + '" onchange="setValueS(\'' + d.key + '\',Number(this.value)||0)" aria-label="' + esc(d.label) + '" />';
}
h += "</div>";
});
if (lastSection) h += "</div></div>";
 
h += setSecFeatureS("branding", "🎨 هوية الفاتورة");
h += setSecFeatureS("treasury", "🏧 خزينة المحل");
h += setSecFeatureS("collections", "🏦 حسابات التحصيل (انستاباي وغيره)");
h += setSecFeatureS("integrations", "🔌 الربط مع البرامج الأخرى");
return '<div class="settings-screen">' + h + '</div>';
}
function goldTreasuryHtml(){
var showM = hasPerm("viewMoney");
var opening = null;
goldTreasury.forEach(function(m){ if (m.kind === "opening") opening = m; });
var kindLbl = { opening: "رصيد افتتاحي", sale: "بيع كاش", purchase: "شراء كاش", collection: "تحصيل كاش", payment: "دفع كاش", expense: "مصروف", deposit: "إيداع يدوي", withdraw: "سحب يدوي" };
var h = '<div class="card"><div class="rowflex"><h3 style="margin:0;flex:1">🏧 خزينة المحل</h3>' +
(showM ? '<span class="chip">الرصيد الحالي: <b>' + money(goldTreasuryBalance()) + '</b></span>' : '<span class="chip">المبالغ مخفية عن دورك</span>') + '</div>' +
'<p class="small mut">الكاش بس اللي بيتحرك هنا: بيع وتحصيل كاش يزوّد، شراء ودفع ومصروفات تنقّص. الفيزا والتحويل لحساب مش بيلمسوا الخزينة.</p>';
if (goldTreasuryMig){
h += '<p class="err">الخزينة لسه مش متفعّلة — كلّم الدعم يفعّلها وبعدين حدّث الصفحة.</p>' +
'<button type="button" class="ghost gold-touch" onclick="download(\'supabase-migration-gold-treasury.sql\', GOLD_TREASURY_MIGRATION_SQL, \'text/sql;charset=utf-8\')">⬇️ تنزيل ملف ترحيل الخزينة</button>';
}
if (goldCanTreasury() && showM){
h += '<div class="gold-form-grid" style="margin-top:10px">' +
'<div><label class="lbl" for="gt-opening">الرصيد الافتتاحي للخزينة (ج)</label><input id="gt-opening" class="inp gold-touch" type="number" min="0" step="any" value="' + esc(opening ? Number(opening.amount || 0) : 0) + '" /></div>' +
'<div><label class="lbl" for="gt-visafee">رسوم الفيزا ٪ (اختياري)</label><input id="gt-visafee" class="inp gold-touch" type="number" min="0" max="100" step="any" value="' + esc(goldVisaFeePct()) + '" /></div></div>' +
'<div class="rowflex" style="margin-top:8px"><button type="button" class="ghost gold-touch" onclick="goldTreasuryOpening()">💾 حفظ الرصيد الافتتاحي</button>' +
'<button type="button" class="ghost gold-touch" onclick="goldVisaFeeSave()">💳 حفظ رسوم الفيزا</button></div>' +
'<div class="gold-form-grid" style="margin-top:12px">' +
'<div><label class="lbl" for="gt-amount">إيداع / سحب يدوي (ج)</label><input id="gt-amount" class="inp gold-touch" type="number" min="0" step="any" /></div>' +
'<div><label class="lbl" for="gt-reason">السبب</label><input id="gt-reason" class="inp gold-touch" placeholder="فكة من البنك، سحب صاحب المحل…" /></div></div>' +
'<div class="rowflex" style="margin-top:8px"><button type="button" class="btn gold-touch" onclick="goldTreasuryManual(1)">⬇️ إيداع في الخزينة</button>' +
'<button type="button" class="ghost gold-touch" onclick="goldTreasuryManual(-1)">⬆️ سحب من الخزينة</button></div>';
}
if (showM && goldTreasury.length){
h += '<h4 style="margin:14px 0 6px">آخر حركات الخزينة</h4>' + goldTreasury.slice(0, 15).map(function(m){
var amt = Number(m.amount || 0);
return '<div class="rowflex" style="padding:6px 0;border-bottom:1px solid var(--border)"><span style="flex:1;min-width:150px">' + esc(kindLbl[m.kind] || m.kind) +
(m.reason ? ' — ' + esc(m.reason) : "") +
'<span class="small mut" style="display:block">' + esc(fmtDT(m.created_at)) + (m.created_by ? ' · ' + esc(m.created_by) : "") + '</span></span>' +
'<b style="color:' + (amt < 0 ? "var(--danger)" : "var(--ok)") + '">' + (amt < 0 ? "▼ " : "▲ ") + money(Math.abs(amt)) + '</b></div>';
}).join("");
} else if (showM && !goldTreasuryMig){
h += '<p class="mut small">لسه مفيش حركات خزينة — حط الرصيد الافتتاحي، وكل بيع أو شراء كاش هيتسجل هنا لوحده.</p>';
}
return h + '</div>';
}

/* V411 — كارت «العدّ في مواعيد العمل الرسمية» */
function countHoursLockCardHtmlS(canEdit){
var cfg = countLockCfgS();
var sch = workScheduleS();
var on = cfg.on === true;
var excLeft = cfg.excUntil && cfg.excUntil > Date.now() ? cfg.excUntil - Date.now() : 0;
var h = '<div class="card set-sec" style="margin-top:12px"><div class="rowflex" style="flex-wrap:wrap;gap:10px;align-items:center">' +
'<h3 style="margin:0">⏰ العدّ في مواعيد العمل الرسمية</h3>' +
'<span class="chip ' + (on ? "ok" : "grey") + '">' + (on ? "مفعّل" : "مقفول") + '</span>' +
'<span class="spacer"></span>' +
(canEdit ? '<label class="switchrow" style="display:inline-flex;border:0;gap:8px;align-items:center"><input type="checkbox" class="big" ' + (on ? "checked" : "") + ' onchange="countHoursLockToggleS(this.checked)" /> <b>' + (on ? "شغّال" : "قفله") + '</b></label>' : '') +
'</div>';
h += '<p class="small mut" style="margin:8px 0 0">لما يكون مفعّل، أي تسجيل عدّ (حفظ صنف، تسجيل صنف موجود، عدّ بالوزن) بره المواعيد دي بيترفض برسالة واضحة. الأوفلاين بيكمّل في الطابور عادي والتحقق بيحصل وقت المزامنة.</p>';
h += '<p class="small" style="margin:6px 0 0;font-weight:800">' + esc(countLockWhenS(sch)) + ' — بتوقيت القاهرة.</p>';
if (excLeft > 0){
h += '<div class="warnmsg" style="margin-top:8px">🔓 نافذة عدّ استثنائية مفتوحة — فاضل ' + esc(workFmtLeftS(Math.round(excLeft / 1000))) + (cfg.excBy ? " (فتحها: " + esc(cfg.excBy) + ")" : "") + '</div>';
if (canEdit) h += '<div class="rowflex" style="margin-top:8px"><button type="button" class="ghost" onclick="countLockExcCloseS()">✖ اقفل النافذة دلوقتي</button></div>';
}
h += '<p class="small mut" style="margin:8px 0 0">المواعيد نفسها بتتعدّل من قسم «مواعيد العمل» فوق — والأيام والساعات قابلة للتعديل هناك.</p>';
h += '</div>';
return h;
}
async function countHoursLockToggleS(on){
try {
var ok = await countLockSaveCfgS({ on: !!on }, on ? "تفعيل العدّ في مواعيد العمل" : "قفل العدّ في مواعيد العمل", on ? countLockWhenS(workScheduleS()) : "");
if (ok) { try { setMsg(okMsg(on ? "⏰ العدّ بقى في مواعيد العمل الرسمية بس" : "🔓 العدّ مفتوح في أي وقت")); } catch(e){} }
try { render(); } catch(e){}
} catch(e){ try { setMsg(errMsg(e)); } catch(e2){} }
}
