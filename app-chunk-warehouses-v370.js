/* Inventory v370 — lazy screen chunk: warehouses. Extracted verbatim from app-core-v369.js. Loaded on demand by loadChunkS(). */
function kpiScopeSetS(v){ kpiScopeWhS = !!Number(v); render(); }
function warehouseEntryUrl(code, whId){
return APP_LIVE_URL + "?code=" + encodeURIComponent(String(code || "").trim().toUpperCase()) + "&wh=" + whId;
}
function whOpenMoreS(id){
var el = document.getElementById("wh-more-" + id);
if (!el){ setMsg(errMsg(new Error("تفاصيل المخزن مش محمّلة — حدّث الصفحة"))); return; }
var w = whById(id) || {};
openModal('<div class="biglist" role="dialog" aria-modal="true" aria-label="أوامر المخزن"><div class="biglist-head"><h3>🏭 ' + esc(w.name || "") + '</h3><button type="button" class="biglist-x" onclick="closeModal()" aria-label="إغلاق">✖</button></div><div style="padding:2px 2px 6px">' + el.innerHTML + '</div></div>');
}
function whAllModalS(){
var whPoolS = sectorWarehousesS();
var rows = whPoolS.map(function(w, i){
var s2 = whStats(w.id); var denom = s2.total; var pct = denom ? Math.round(s2.counted / denom * 100) : 0;
var chipKind = whChipKindS(w, s2.counted); var chip = chipKind === "done" ? '<span class="chip ok">✅ خلص</span>' : chipKind === "active" ? '<span class="chip">🔄 شغال</span>' : chipKind === "paused" ? '<span class="chip warn">⏸️ متوقف</span>' : '<span class="chip grey">⏳ لسه ماابتداش</span>';
return '<div class="rowflex" style="border-bottom:1px solid var(--border);padding:8px 0;flex-wrap:wrap;gap:6px"><b>' + (i + 1) + '. ' + esc(w.name) + '</b>' + chip + '<span class="spacer"></span><span class="small mut">اتعدّ ' + num(s2.counted) + ' من ' + num(denom) + ' (' + pct + '٪)</span>' + whPlanChipS(w) + '<button type="button" class="ghost" style="min-height:34px" onclick="closeModal();whOpenMoreS(' + w.id + ')">افتح</button></div>';
}).join("");
openModal('<div class="biglist" role="dialog" aria-modal="true" aria-label="كل المخازن"><div class="biglist-head"><h3>🏭 كل المخازن (' + num(whPoolS.length) + ')</h3><button type="button" class="biglist-x" onclick="closeModal()" aria-label="إغلاق">✖</button></div>' + (rows || '<p class="mut">مفيش مخازن في القطاع الحالي.</p>') + '</div>');
}
function whFinishBlockHtmlS(w){
var g = whCloseGateS(w.id);
if (g.empty) return '<p class="err" style="margin-top:8px">المخزن مفيش فيه أصناف</p>';
if (g.ok) return "";
return (g.stuck > 0 ? '<p class="warnmsg" style="margin-top:8px">⚠️ فيه ' + num(g.stuck) + ' عدّ محفوظ على هذا الجهاز ولسه ما وصلش للسيرفر — المخزن مش هيتقفل قبل المزامنة.' + (onlineNow ? ' <button type="button" class="ghost" onclick="flushQueue()">زامن دلوقتي</button>' : '') + '</p>' : '') + '<p class="err" style="margin-top:8px">ناقص: <a href="#" onclick="gateGoListS(' + w.id + ',\'uncounted\');return false">' + num(g.missing) + ' صنف مش معدود</a> · <a href="#" onclick="gateGoListS(' + w.id + ',\'conflict\');return false">' + num(g.conflicts) + ' تعارض</a> · <a href="#" onclick="gateGoListS(' + w.id + ',\'pending\');return false">' + num(g.pending) + ' فرق معلّق</a></p>';
}
function whSkuDupesS(whId){
var seen = {}, extra = 0;
S.items.filter(function(x){ return x.warehouse_id === whId; }).forEach(function(i){
var sk = String(i.sku || "").trim(); if (!sk) return;
if (seen[sk]) extra++; else seen[sk] = 1;
});
return extra;
}
function whSkuDupeBannerHtmlS(w){
var n = whSkuDupesS(w.id);
if (!n) return "";
return '<div class="err" style="margin-top:8px">فيه ' + arFmtS(n, "صنف") + ' مكرر — لازم تدمجهم قبل ما تبدأ العدّ <button type="button" class="ghost" style="margin-inline-start:8px" onclick="openMergeDupesS(' + w.id + ')">🧹 دمج الأصناف المكررة</button></div>';
}
function impSetWhSelS(v){
impWhSel = Number(v) || 0;
var n = $("imp-lock-note"); if (n) n.innerHTML = impLockNoteS(impWhSel);
 
if (typeof importData !== "undefined" && importData){ importData.targetWh = impWhSel; try { renderImportPreview(); } catch(e){} }
}
function typeFieldsHtml(pfx){
var bt = S.company.business_type;
var h = "";
if (bt === "supermarket") h += '<div><label class="lbl" for="' + pfx + '-expiry">تاريخ الصلاحية</label><input id="' + pfx + '-expiry" type="date" class="inp" /></div><div><label class="lbl" for="' + pfx + '-cat">القسم</label><input id="' + pfx + '-cat" class="inp" list="dept-list" placeholder="بقالة، ألبان وأجبان…" /><datalist id="dept-list"><option>بقالة</option><option>ألبان وأجبان</option><option>مجمدات</option><option>خضار وفاكهة</option><option>لحوم ودواجن</option><option>مخبوزات</option><option>مشروبات</option><option>منظفات</option><option>عناية شخصية</option></datalist></div><div><label class="lbl" for="' + pfx + '-fast">سريع الحركة؟</label><select id="' + pfx + '-fast" class="inp"><option value="0">لا</option><option value="1">⚡ أيوه — يُجرد يوميًا</option></select></div>';
if (bt === "clothing") h += '<div><label class="lbl" for="' + pfx + '-size">المقاس</label><input id="' + pfx + '-size" class="inp" placeholder="M / 42 / XL…" /></div><div><label class="lbl" for="' + pfx + '-color">اللون</label><input id="' + pfx + '-color" class="inp" /></div><div><label class="lbl" for="' + pfx + '-season">الموسم</label><select id="' + pfx + '-season" class="inp"><option value="">كل المواسم</option><option>صيفي</option><option>شتوي</option></select></div>';
if (bt === "car_parts") h += '<div><label class="lbl" for="' + pfx + '-oem">رقم القطعة الأصلي OEM</label><input id="' + pfx + '-oem" class="inp" dir="ltr" /></div><div><label class="lbl" for="' + pfx + '-alt">الرقم البديل</label><input id="' + pfx + '-alt" class="inp" dir="ltr" /></div><div><label class="lbl" for="' + pfx + '-brand">ماركة السيارة</label><input id="' + pfx + '-brand" class="inp" placeholder="تويوتا / هيونداي / كيا…" /></div><div><label class="lbl" for="' + pfx + '-model">الموديل المتوافق</label><input id="' + pfx + '-model" class="inp" placeholder="إلنترا / كورولا / لانسر…" /></div><div><label class="lbl" for="' + pfx + '-years">سنوات الصنع</label><input id="' + pfx + '-years" class="inp" placeholder="2015-2020" /></div><div><label class="lbl" for="' + pfx + '-vin">رقم الشاسيه VIN</label><input id="' + pfx + '-vin" class="inp" dir="ltr" /></div>';
if (bizBatch()) h += '<div><label class="lbl" for="' + pfx + '-batch">رقم التشغيلة</label><input id="' + pfx + '-batch" class="inp" dir="ltr" /></div>';
if (bizProduction()) h += '<div><label class="lbl" for="' + pfx + '-prod">تاريخ الإنتاج</label><input id="' + pfx + '-prod" type="date" class="inp" /></div>';
if (bt === "pharmacy") h += '<div><label class="switchrow" style="border:0"><input type="checkbox" id="' + pfx + '-fridge" class="big" /> ❄ محتاج تلاجة</label></div><div><label class="switchrow" style="border:0"><input type="checkbox" id="' + pfx + '-controlled" class="big" /> 📋 دواء جدول (خاضع للرقابة)</label></div><div><label class="switchrow" style="border:0"><input type="checkbox" id="' + pfx + '-vital" class="big" /> ❤️ دواء حيوي — مينفعش يخلص</label></div>';
if (bizMinQty()) h += '<div><label class="lbl" for="' + pfx + '-minqty">الحد الأدنى لإعادة الطلب</label><input id="' + pfx + '-minqty" type="number" step="any" min="0" class="inp" placeholder="الكمية اللي عندها يطلع تنبيه طلب…" /></div>';
if (bizCompat()) h += '<div><label class="lbl" for="' + pfx + '-compat">بديل متوافق مقترح</label><input id="' + pfx + '-compat" class="inp" placeholder="اسم/كود البديل اللي يشتغل مكانها لو خلصت…" /></div>';
if (bizSerial()) h += '<div><label class="lbl" for="' + pfx + '-serial">الرقم التسلسلي (للأجهزة الغالية)</label><input id="' + pfx + '-serial" class="inp" dir="ltr" /></div><div><label class="lbl" for="' + pfx + '-warranty">مدة الضمان (شهور)</label><input id="' + pfx + '-warranty" type="number" min="0" class="inp" /></div>';
if (bt === "gold"){
h += '<div><label class="lbl" for="' + pfx + '-material">الخامة / النوع (اكتب خامة جديدة لو مش في القائمة)</label><input id="' + pfx + '-material" class="inp" list="gold-materials" value="ذهب" placeholder="ذهب، فضة، ألماظ…" onchange="goldFillKarat(\'' + pfx + '\')" oninput="goldFillKarat(\'' + pfx + '\')" /><datalist id="gold-materials">' + GOLD_MATERIALS.map(function(m){ return '<option value="' + m + '">'; }).join("") + '</datalist></div>';
h += '<div id="' + pfx + '-karat-wrap"><label class="lbl" for="' + pfx + '-karat">العيار / النقاء</label><select id="' + pfx + '-karat" class="inp">' + GOLD_KARATS["ذهب"].map(function(k){ return '<option value="' + k + '"' + (k === "21" ? " selected" : "") + '>' + k + '</option>'; }).join("") + '</select></div>';
h += '<div><label class="lbl" for="' + pfx + '-kind">نوع القطعة</label><input id="' + pfx + '-kind" class="inp" list="gold-kinds" placeholder="خاتم، سلسلة، غويشة…" /><datalist id="gold-kinds">' + GOLD_ITEM_KINDS.map(function(m){ return '<option value="' + m + '">'; }).join("") + '</datalist></div>';
h += '<div><label class="lbl" for="' + pfx + '-condition">الحالة</label><select id="' + pfx + '-condition" class="inp">' + GOLD_CONDITIONS.map(function(m){ return '<option value="' + m + '">' + m + '</option>'; }).join("") + '</select></div>';
h += '<div><label class="lbl" for="' + pfx + '-location">المكان</label><select id="' + pfx + '-location" class="inp">' + GOLD_LOCATIONS.map(function(m){ return '<option value="' + m + '">' + m + '</option>'; }).join("") + '</select></div>';
h += '<div><label class="lbl" for="' + pfx + '-wbook">الوزن الدفتري (جرام — رقمين عشريين)</label><input id="' + pfx + '-wbook" type="number" step="0.01" min="0" class="inp" placeholder="مثال: 5.25" /></div>';
h += '<div id="' + pfx + '-stone-wrap"><label class="lbl" for="' + pfx + '-stone">وزن الحجر (جرام — يُخصم من الإجمالي للصافي)</label><input id="' + pfx + '-stone" type="number" step="0.01" min="0" class="inp" value="0" /></div>';
h += '<div id="' + pfx + '-ppg-wrap"><label class="lbl" for="' + pfx + '-ppg">سعر الجرام اليوم (ج — للذهب والفضة بس، ولو فاضي بيتاخد من إعدادات سعر الجرام)</label><input id="' + pfx + '-ppg" type="number" step="any" min="0" class="inp" placeholder="مثال: 5200" /></div>';
h += '<div id="' + pfx + '-carat-wrap" style="display:none"><label class="lbl" for="' + pfx + '-carat">وزن الحجر (قيراط — للألماظ)</label><input id="' + pfx + '-carat" type="number" step="0.01" min="0" class="inp" placeholder="مثال: 1.25" /><label class="lbl" for="' + pfx + '-stones">عدد الأحجار</label><input id="' + pfx + '-stones" type="number" step="1" min="0" class="inp" value="0" /><label class="lbl" for="' + pfx + '-stonetype">نوع الحجر</label><input id="' + pfx + '-stonetype" class="inp" placeholder="مثال: ألماظ أبيض" /><label class="lbl" for="' + pfx + '-cert">الشهادة (إن وُجدت)</label><input id="' + pfx + '-cert" class="inp" dir="ltr" placeholder="مثال: GIA-123456" /><label class="lbl" for="' + pfx + '-ppcarat">سعر القيراط (ج)</label><input id="' + pfx + '-ppcarat" type="number" step="any" min="0" class="inp" placeholder="سعر القيراط بالجنيه" /></div>';
h += '<p class="small mut">💡 الوزن الصافي = الإجمالي − وزن الحجر. التنجستن والبلاتين والأحجار واللؤلؤ سعرها بالقطعة (حقل «سعر الوحدة» فوق)، وسعر الجرام اختياري للذهب والفضة بس.</p>';
}
h += '<div><label class="lbl" for="' + pfx + '-barcode">الباركود (اختياري)</label><div class="rowflex"><input id="' + pfx + '-barcode" class="inp" dir="ltr" style="flex:1" placeholder="من عمود باركود أو بمسح الكاميرا…" /><button type="button" class="ghost" onclick="openScanner(\'itemform\')">📷 مسح</button></div><span id="' + pfx + '-scanmsg" class="small mut"></span></div>';
return h;
}
function goldFillKarat(pfx){
var mEl = $(pfx + "-material"); if (!mEl) return;
var m = goldNormMaterial(mEl.value);
var opts = goldKaratOptions(m);
var kw = $(pfx + "-karat-wrap"); var ks = $(pfx + "-karat");
if (kw) kw.style.display = opts.length ? "" : "none";
if (ks) ks.innerHTML = opts.map(function(k){ return '<option value="' + k + '">' + k + '</option>'; }).join("");
var sw = $(pfx + "-stone-wrap"); if (sw) sw.style.display = goldIsGram(m) ? "" : "none";
var pw = $(pfx + "-ppg-wrap"); if (pw) pw.style.display = goldIsGram(m) ? "" : "none";
var cw = $(pfx + "-carat-wrap"); if (cw) cw.style.display = goldIsDiamond(m) ? "" : "none";
}
function warehousesHtml(){
loadZeroPref();
var h = "";
 
var segTarget="",segAddWh="",segKpi="",segList="",segPlan="",segItems="",segManual="",segImp="",segLoc="",segScope="",segArr="";
var whPoolS = sectorWarehousesS();
if (whPoolS.length && (!whSel || !whPoolS.some(function(w){ return w.id === whSel; }))) whSel = (defaultCountWhS(whPoolS) || whPoolS[0]).id;  
if (whPoolS.length) segTarget += '<div class="card decide"><div class="rowflex"><label for="whtop" style="font-weight:700">🏭 المخزن المستهدف — اختاره الأول:</label><select id="whtop" class="inp" style="max-width:340px;font-weight:700" onchange="setWhSelS(this.value)">' + whPoolS.map(function(w){ return '<option value="' + w.id + '"' + (w.id === whSel ? " selected" : "") + '>' + esc(w.name) + '</option>'; }).join("") + '</select><span class="small mut">أصناف المخزن ده هي اللي بتتعرض تحت، والإضافة اليدوية ورفع الشيتات (ميزان/إذن إضافة) بيروحوا له — تقدر تغيّره في أي وقت حتى بعد اختيار الملف وقبل التأكيد.</span></div></div>';
if (hasPerm("manageWarehouses") && !canAddWarehouseS()){
segAddWh += '<div class="card" style="border-color:var(--warn)"><h3>🏢 إضافة مخزن جديد</h3><p class="small mut">إضافة مخزن جديد محتاجة صلاحية «إضافة مخزن جديد» — مش مفعّلة لدورك دلوقتي، وبتتفعّل من شاشة الأدمن (صلاحيات الأدوار). دورك يقدر يدير المخازن الموجودة (التواريخ والحالة ووضع الشغل وتعيين العدّادين) من بطاقات المخازن تحت.</p></div>';
}
if (hasPerm("manageWarehouses") && canAddWarehouseS()){
var iAmDivMgr = me && myRoles().indexOf("division_manager") >= 0 && !(adminMode && !adminRole);
var divOpts = iAmDivMgr ? myActiveDivisions() : (S.divisions || []).filter(function(d){ return Number(d.active) === 1; });
segAddWh += '<div class="card set-sec">' + setSecHeadS("addwh", '<h3>➕ إضافة مخزن جديد وجدولته</h3>') + '<div class="set-sec-body"' + setSecBodyAttrS("addwh") + '><div class="grid g3">' +
'<div><label class="lbl" for="wh-name">اسم المخزن</label><input id="wh-name" class="inp" maxlength="80" /></div>' +
'<div><label class="lbl" for="wh-loc">المكان / العنوان</label><input id="wh-loc" class="inp" maxlength="120" /></div>' +
'<div><label class="lbl" for="wh-date">تاريخ الجرد المخطط *</label><input id="wh-date" type="date" class="inp" value="' + todayCairo() + '" required /></div>' +
'<div><label class="lbl" for="wh-time">وقت البدء</label><input id="wh-time" type="time" class="inp" value="09:00" /></div>' +
'<div><label class="lbl" for="wh-plan">عدد الأصناف المخطط</label><input id="wh-plan" type="number" class="inp" min="0" value="0" /></div>' +
'<div><label class="lbl" for="wh-double">🔂 حد العدّ بعدّادين (جنيه)</label><input id="wh-double" type="number" class="inp" min="0" value="' + sectorDoubleDefaultS(iAmDivMgr && divOpts.length ? divOpts[0].name : "") + '" oninput="whDoubleTouchedS=true" /><p class="small mut">الصنف اللي قيمته (السعر × الدفتري) توصل للحدّ ده أو تعدّيه في المخزن ده بيبقى عدّ مزدوج — الافتراضي حسب القطاع (هندسي ١٬٠٠٠٬٠٠٠ — صناعي ٥٠٬٠٠٠ — غيره ١٠٬٠٠٠) وبيتعبّى تلقائيًا مع اختيار القطاع لو لسه ماعدّلتش الرقم بنفسك.</p></div>' +
(S.divisions && S.divisions.length ? '<div><label class="lbl" for="wh-div">' + divisionWord() + (iAmDivMgr ? '' : ' (اختياري)') + '</label><select id="wh-div" class="inp" onchange="whDivChangedS()">' + (iAmDivMgr ? "" : '<option value="">عام — كل الشركة</option>') + divOpts.map(function(d){ return '<option value="' + d.id + '">' + esc(d.name) + '</option>'; }).join("") + '</select>' + (iAmDivMgr ? '<p class="small mut">بصفتك مدير مخازن القطاع، بتضيف مخازن في قطاعك بس.</p>' : "") + '</div>' : "") +
'<div style="display:flex;align-items:flex-end"><button type="button" class="btn" onclick="addWarehouse()">إضافة المخزن</button></div></div></div></div>';
}
 
var kpiPoolIds = {};
whPoolS.forEach(function(w){ kpiPoolIds[w.id] = 1; });
 
var kpiWhS = kpiScopeWhS ? whPoolS.filter(function(w){ return Number(w.id) === Number(whSel); })[0] : null;
var kpiItems = scopedItems().filter(function(i){
if (kpiWhS) return Number(i.warehouse_id) === Number(kpiWhS.id);
return whPoolS.length ? !!kpiPoolIds[i.warehouse_id] : true;
});
var kpiWhN = kpiWhS ? 1 : whPoolS.length;
var kpiScopeName = kpiWhS ? ('المخزن: ' + esc(kpiWhS.name)) : ('القطاع: ' + esc(openSectorNameS() || (divisionWordPl() + ' كلها')));
var kpiScopeBtn = function(v, label){
var on = (!!v === !!kpiScopeWhS);
return '<button type="button" class="' + (on ? "btn" : "ghost") + '" style="min-height:34px;font-size:13px;padding:4px 12px" onclick="kpiScopeSetS(' + (v ? 1 : 0) + ')">' + label + '</button>';
};
segKpi += '<div class="card"><div class="rowflex" style="flex-wrap:wrap;gap:6px;margin-bottom:8px"><b style="font-size:15px">📊 أرقام ' + kpiScopeName + '</b><span class="spacer"></span>' + kpiScopeBtn(0, 'القطاع') + kpiScopeBtn(1, 'المخزن المختار') + '</div>' +
'<div class="grid g4"><div class="kpi"><b>' + num(kpiWhN) + '</b><span>' + (kpiWhN === 1 ? 'مخزن' : 'مخازن') + '</span></div><div class="kpi"><b>' + num(kpiItems.length) + '</b><span>أصناف</span></div><div class="kpi"><b style="color:#15803d">' + num(kpiItems.filter(function(i){ return i.counted_qty != null; }).length) + '</b><span>اتعدّت</span></div><div class="kpi"><b style="color:var(--accent)">' + num(kpiItems.filter(function(i){ return i.counted_qty == null; }).length) + '</b><span>باقي</span></div></div>' +
'<p class="small mut" style="margin:6px 0 0">' + (kpiWhS ? 'أرقام المخزن المختار بس — دوس «القطاع» ترجع لأرقام القطاع كله.' : 'أرقام ' + esc(divisionWordPl()) + ' كلها مع بعض — دوس «المخزن المختار» تقصّرها على مخزن واحد.') + '</p>' +
'<p class="small mut" style="margin:4px 0 0">جارٍ الجرد ' + num(whPoolS.filter(function(w){ return w.status === "active"; }).length) + ' · خلص ' + num(whPoolS.filter(function(w){ return w.status === "done"; }).length) + ' · جرد ' + String(new Date().getFullYear()) + '</p></div>';
segList += '<div class="card"><div class="rowflex" style="flex-wrap:wrap;gap:8px"><h3 style="margin:0">🏭 المخازن وترتيب جردها</h3><span class="spacer"></span><button type="button" class="ghost" style="min-height:38px" onclick="whAllModalS()">📋 عرض كل المخازن</button></div>';
if (!whPoolS.length) segList += '<p class="mut">' + (S.warehouses.length ? 'مفيش مخازن مضافة في الـ' + divisionWord() + ' الحالي لسه — بدّله من القائمة أو اختار «الكل».' : 'لسه مفيش مخازن.') + '</p>';
segList += whPoolS.map(function(w, idx){
var s2 = whStats(w.id);
 
 
var denom = s2.total;
var dpct = denom ? Math.round(s2.counted / denom * 100) : 0;
 
var _gA = whCloseGateS(w.id);
var _canClose = (w.status === "active" && canApproveWhS() && (_gA.ok || _gA.okWithZero));
var apprBig = _canClose ? ('<button type="button" class="btn" style="width:100%;justify-content:center;min-height:52px;font-size:17px;margin:8px 0 2px" onclick="whFinishAskS(' + w.id + ')">' + (_gA.ok ? '✅ اعتماد المخزن' : '✅ سجّل الصفر واعتمد') + '</button>') : '';
var wKind = whChipKindS(w, s2.counted); var badge = wKind === "done" ? '<span class="chip ok">✅ خلص</span>' : wKind === "active" ? '<span class="chip">🔄 جارٍ الجرد</span>' : wKind === "paused" ? '<span class="chip warn">⏸️ متوقف</span>' : '';
var hint = wKind === "pending" ? "الخطوة الجاية: دوس «ابدأ العدّ» — المخزن هيتفعّل ويفتح تبويب العدّ على أصنافه على طول." :
wKind === "paused" ? "المخزن متوقف مؤقتًا — دوس «ابدأ العدّ» للاستئناف والمتابعة من تبويب العدّ." :
wKind === "active" ? "الجرد شغّال دلوقتي — كمّل العدّ من تبويب «العدّ»، واللي بيتم بيبان هنا لحظيًا." :
"المخزن خلص جرده — راجع نتيجته في تبويب «التقارير» (التقرير النهائي ومحضر الجرد).";
var ctrls = "";
if ((wKind === "pending" || wKind === "paused") && canCountS()) ctrls += '<button type="button" class="btn" onclick="startCount(' + w.id + ')">▶ ابدأ العدّ</button>';
if (wKind === "active" && canCountS()) ctrls += '<button type="button" class="btn" onclick="startCount(' + w.id + ')">🧮 كمّل العدّ</button>';
var prints = hasPerm("print") ? '<button type="button" class="ghost" onclick="printLabels(' + w.id + ')">🏷️ ملصقات الرفوف</button><button type="button" class="ghost" onclick="printSheets(' + w.id + ')">🧾 كشوف العدّ الورقية</button><button type="button" class="ghost" onclick="openBarcodePrint(' + w.id + ')">🏷️ طباعة باركود</button><button type="button" class="ghost" onclick="openWarehouseLabel(' + w.id + ')">🏷️ اطبع باركود المخزن</button>' : "";
if (hasPerm("manageWarehouses")){
 
if (wKind === "active" && canApproveWhS()){ ctrls += '<button type="button" class="ghost" onclick="whFinishAskS(' + w.id + ')">✅ اعتماد المخزن</button>'; }
if (w.status === "done") ctrls += '<button type="button" class="ghost" onclick="setWhStatus(' + w.id + ',\'active\')">↩️ إعادة فتح</button>';
ctrls += '<button type="button" class="ghost" onclick="setWhWorkMode(' + w.id + ',\'' + (w.work_mode === "together" ? "split" : "together") + '\')">' + (w.work_mode === "together" ? "✂️ تحويل لتقسيم الشغل" : "🤝 تحويل لعدّ مع بعض") + '</button>';
ctrls += '<button type="button" class="ghost" onclick="setWhTrialS(' + w.id + ',' + (Number(w.trial_mode) === 1 ? 0 : 1) + ')">' + (Number(w.trial_mode) === 1 ? "🧪 إيقاف البروفة" : "🧪 وضع البروفة") + '</button>';
ctrls += '<button type="button" class="ghost" onclick="resetWarehousePrompt(' + w.id + ')">♻️ إعادة تعيين المخزن</button>';
ctrls += '<button type="button" class="danger-btn" onclick="deleteWarehouse(' + w.id + ')">حذف</button>';
}
if (hasPerm("manageItems")) ctrls += '<button type="button" class="ghost" onclick="reqResetPrompt(' + w.id + ')">↩️ طلب إعادة تعيين الأصناف</button>';
return '<div style="border:1px solid var(--border);border-radius:16px;padding:12px;margin-bottom:10px"><div class="rowflex" style="flex-wrap:wrap;gap:6px"><b style="font-size:17px">' + (idx + 1) + '. ' + esc(w.name) + '</b>' + badge + (Number(w.trial_mode) === 1 ? '<span class="chip warn">🧪 وضع البروفة — عدّ تدريبي</span>' : "") + '<span class="chip grey">' + (w.work_mode === "together" ? "🤝 عدّ مع بعض" : "✂️ تقسيم شغل") + '</span><span class="spacer"></span><span class="small mut">اتعدّ ' + s2.counted + ' من ' + arCountS(denom, "صنف") + ' (' + dpct + '٪)' + (Number(w.planned_items) > 0 && Number(w.planned_items) !== s2.total ? ' · المخطط: ' + num(Number(w.planned_items)) : "") + (Number(s2.skipped || 0) ? ' · ' + num(s2.skipped) + ' وُجدوا ومش مضافين (برّه الالتزام)' : "") + '</span>' + (cmSnapFigsStaleS(w.id) ? '<button type="button" class="ghost" style="min-height:34px;font-size:13px" onclick="cmSnapRefreshClickS(' + w.id + ')" title="أرقام لقطة اللجنة المجمّدة بقت مخالفة لأصناف المخزن — دوس لتحديثها على الوضع الحالي">🔄 تحديث أرقام اللجنة</button>' : "") + whPlanChipS(w) + '</div>' +
'<div class="bar" style="margin:7px 0"><i style="width:' + dpct + '%"' + (w.status === "done" ? ' style="background:#15803d"' : "") + '></i></div>' + (whStuckQueueN(w.id) > 0 ? '<div class="warnmsg" style="margin:8px 0">⚠️ فيه ' + num(whStuckQueueN(w.id)) + ' عدّ محفوظ على هذا الجهاز ولسه ما وصلش للسيرفر — المخزن مش هيتقفل قبل المزامنة.' + (onlineNow ? ' <button type="button" class="ghost" onclick="flushQueue()">زامن دلوقتي</button>' : '') + '</div>' : '') + apprBig +
(function(){ var pb = ""; if ((wKind === "pending" || wKind === "paused") && canCountS()) pb = '<button type="button" class="btn" style="min-height:46px;font-size:15px;padding:8px 20px" onclick="startCount(' + w.id + ')">▶ ابدأ العدّ</button>'; else if (wKind === "active" && canCountS()) pb = '<button type="button" class="btn" style="min-height:46px;font-size:15px;padding:8px 20px" onclick="startCount(' + w.id + ')">🧮 كمّل العدّ</button>'; return pb ? ('<div class="rowflex" style="margin-top:8px">' + pb + '</div>') : ""; })() +
'<div class="rowflex" style="margin-top:6px;flex-wrap:wrap;gap:6px"><button type="button" class="ghost" style="min-height:40px" onclick="whOpenMoreS(' + w.id + ')">⚙️ كل الأوامر والتفاصيل</button></div>' +
'<div id="wh-more-' + w.id + '" style="display:none">' +
'<p class="small mut" style="margin:4px 0">📅 تاريخ الجرد: ' + esc(dateArS(w.planned_date) || "—") + ' ' + esc(w.planned_time || "") + (w.location ? ' · 📍 المكان: ' + esc(w.location) : "") + (w.started_at ? ' · بدأ ' + fmtDT(w.started_at) : "") + '</p>' +
'<p class="small" style="margin:4px 0;color:var(--accent);font-weight:600">➡️ ' + hint + '</p>' + (w.status !== "done" ? whSkuDupeBannerHtmlS(w) : "") +
(hasPerm("manageWarehouses") ? '<div class="rowflex" style="margin-top:6px"><label class="small" for="wh-double-' + w.id + '">🔂 حد العدّ بعدّادين (جنيه)</label><input id="wh-double-' + w.id + '" type="number" class="inp" style="max-width:150px" min="0" value="' + (Number(w.double_threshold) > 0 ? Number(w.double_threshold) : 10000) + '" /><button type="button" class="ghost" onclick="saveWhDouble(' + w.id + ')">حفظ الحدّ</button><span class="small mut">الصنف اللي قيمته (السعر × الدفتري) توصل للحدّ ده في المخزن ده بيبقى عدّ مزدوج — الافتراضي حسب القطاع (هندسي ١٬٠٠٠٬٠٠٠ — صناعي ٥٠٬٠٠٠ — غيره ١٠٬٠٠٠).</span></div>' : "") +
(ctrls ? '<div class="rowflex">' + ctrls + '</div>' : "") + (wKind === "active" && hasPerm("manageWarehouses") ? whFinishBlockHtmlS(w) : "") + (prints ? '<div class="rowflex" style="margin-top:6px">' + prints + '</div>' : "") + '</div></div>';
}).join("");
segList += '</div>';
 
if (hasPerm("manageWarehouses")){
segPlan += '<details class="card" id="plan-card"><summary style="cursor:pointer;font-size:1.05rem"><b>🗓️ قسم ١ — خطة الجرد من شيت Excel (تحليل واقتراح جدول)</b> <span class="small mut">— دوس هنا للفتح أو القفل</span></summary>' +
'<p class="small mut">ارفع شيت «مدة الجرد المتوقعة» (أعمدة: اسم المخزن، عدد الأيام المتوقع، تاريخ البدء والانتهاء، اعضاء المخازن، العضو الفنى، ملاحظات) — الشيت بيضيف الخطة، و«اعضاء المخازن» بيتنشئ لهم حسابات أمين مخزن و«العضو الفنى» حسابات عضو فني على مخازنهم. ولو الشيت فيه ورقة بأعضاء لجنة الجرد (الاسم والدور والموبايل) هنقرأها كمان. التطبيق بيطابق المخازن بمخازنك، وبيحسب إجمالي الأيام وكثافة العدّ، وبيقترح جدولًا بتواريخ بداية ونهاية وتوصيات — وتقدر تطبّق التواريخ المقترحة على المخازن المطابقة.</p>' +
'<div class="rowflex"><input type="file" id="plan-file" data-flabel="📁 اختار شيت خطة الجرد" accept=".xlsx,.xls,.csv" class="inp" style="max-width:320px" aria-label="اختار شيت خطة الجرد (Excel أو CSV)" /><label class="small" for="plan-start">بداية الجدول من</label><input type="date" id="plan-start" class="inp" style="max-width:180px" value="' + (planStartS || todayCairo()) + '" onchange="if(planDataS)paintPlanPreview()" /></div>' +
'<div id="plan-preview"></div>' + planLiveHtmlS() + '</details>';
}
 
segItems += '<div class="card"><h3>📦 أصناف مخزن</h3><div class="rowflex"><select id="whsel" class="inp" style="max-width:280px" onchange="setWhSelS(this.value)">' + whPoolS.map(function(w){ return '<option value="' + w.id + '"' + (w.id === whSel ? " selected" : "") + '>' + esc(w.name) + '</option>'; }).join("") + '</select>' +
'<div class="cs-wrap" style="flex:1;max-width:260px"><input id="wh-q" class="inp" style="width:100%" placeholder="🔍 اسم أو كود أو Item Type أو رقمه في الكشف…" autocomplete="off" oninput="whQ=this.value;renderItemsOnly();renderWhSuggest()" onfocus="renderWhSuggest()" /><div id="wh-suggest"></div></div>' +
'<span class="small mut" id="wh-count"></span><button type="button" class="ghost" id="wh-items-toggle" onclick="toggleWhItemsS()">🔽 عرض الأصناف</button>' + (canWipeWhItemsS() ? '<button type="button" class="danger-btn" onclick="deleteAllWhItemsPrompt()">🗑️ مسح كل أصناف المخزن</button>' : "") + '</div><div id="wh-items"></div></div>';
if (hasPerm("manageItems")){
segManual += '<details class="card" id="add-item-card"><summary style="cursor:pointer;font-size:1.05rem"><b>➕ إضافة صنف يدويًا</b> <span class="small mut">— مطوية، دوس هنا للفتح أو القفل</span></summary><div class="grid g3" style="margin-top:10px">' +
'<div><label class="lbl" for="it-name">اسم الصنف</label><input id="it-name" class="inp" maxlength="160" /></div>' +
'<div><label class="lbl" for="it-sku">الكود / SKU</label><div class="rowflex"><input id="it-sku" class="inp" dir="ltr" maxlength="60" style="flex:1" /><button type="button" class="ghost" onclick="openScanner(\'skuform\')">📷 مسح</button></div></div>' +
'<div><label class="lbl" for="it-unit">وحدة القياس</label><input id="it-unit" class="inp" value="قطعة" maxlength="30" /></div>' +
'<div><label class="lbl" for="it-book">الكمية الدفترية (المتوقعة)</label><input id="it-book" type="number" step="any" class="inp" min="0" value="0" /></div>' +
'<div><label class="lbl" for="it-price">سعر الوحدة (ج)</label><input id="it-price" type="number" step="any" class="inp" min="0" value="0" /></div>' +
'<div><label class="lbl" for="it-zone">المنطقة / الرف</label><input id="it-zone" class="inp" maxlength="60" /></div><div><label class="lbl" for="it-section">القسم (اختياري — بيظهر في نطاقات العدّ بالأقسام)</label><input id="it-section" class="inp" maxlength="60" placeholder="مثال: مكوّنات" /></div>' +
'<div><label class="lbl" for="it-common">الاسم الشائع (الدارج)</label><input id="it-common" class="inp" maxlength="120" /></div>' +
typeFieldsHtml("it") +
'<div style="display:flex;align-items:flex-end"><button type="button" class="btn" onclick="addItemManual()">إضافة الصنف للمخزن المختار</button></div></div></details>';
}
if (hasPerm("import")){
var poolI = importTargetsS();
if (!impWhSel || !poolI.some(function(w){ return w.id === impWhSel; })) impWhSel = (poolI.some(function(w){ return w.id === whSel; }) ? whSel : (poolI[0] || {}).id || 0);
segImp += '<div class="card hero" id="import-card" ondragover="event.preventDefault();this.classList.add(\'drop-on\')" ondragleave="this.classList.remove(\'drop-on\')" ondrop="onImpDrop(event)">' +
'<div class="rowflex" style="flex-wrap:wrap;gap:6px"><b style="font-size:16px">📥 استيراد أصناف من شيت</b><span class="small mut">ميزان مراجعة أو أي شيت أصناف — معاينة قبل أي كتابة</span></div>' +
'<div class="rowflex" style="margin-top:8px;flex-wrap:wrap;gap:8px"><label for="imp-wh" style="font-weight:700">🎯 مخزن الشيت:</label><select id="imp-wh" class="inp" style="flex:1;min-width:180px;max-width:340px;font-weight:700" onchange="impSetWhSelS(this.value)">' + poolI.map(function(w){ return '<option value="' + w.id + '"' + (w.id === impWhSel ? " selected" : "") + '>' + esc(w.name) + '</option>'; }).join("") + '</select>' +
'<input type="file" id="imp-file" data-flabel="📁 اختار ملف Excel أو CSV أو Word أو PDF" accept=".xlsx,.xls,.csv,.docx,.pdf" class="inp" style="flex:1;min-width:200px;max-width:340px" aria-label="اختار ملف Excel أو CSV أو Word أو PDF لاستيراد الأصناف" /></div>' +
'<div id="imp-lock-note">' + impLockNoteS(impWhSel) + '</div>' +
'<div class="rowflex" style="margin-top:6px;flex-wrap:wrap;gap:8px"><label class="switchrow" style="border:0;padding:0"><input type="checkbox" id="imp-skipzero" class="big" checked /> تخطي صفوف الصفر اللي مفيهاش موقع/نوع/ملحوظة</label>' + zeroToggleHtml("") +
'<button type="button" class="ghost" style="min-height:36px" onclick="downloadTemplate()">📋 نموذج الشيت</button>' +
'<button type="button" class="ghost" style="min-height:36px" onclick="openMergeDupesS(impWhSel || whSel)">🧹 دمج المكررات</button></div>' +
'<details style="margin-top:6px"><summary class="small mut" style="cursor:pointer">إزاي الرفع بيشتغل؟</summary><p class="small mut" style="margin:6px 0 0">ارفع ملف Excel أو CSV أو Word ‏(docx) أو PDF (جداول نصية) — التطبيق بيتعرف تلقائيًا على صيغة «ميزان مراجعة المخزون» (كود، الاسم، وحدة القياس، رصيد ختامى كمية/قيمة) أو أي جدول فيه أعمدة كود واسم وكمية وباركود، وبيعرض معاينة مصنّفة قبل التأكيد. الكود والباركود بيتحفظوا كنص زي ما هما (أصفار بادئة وحروف)، وعمود الباركود بيتربط بالصنف تلقائيًا — ولو الباركود مربوط بصنف تاني أو متكرر في الشيت هيتلغي ربطه وهيطلعلك تنبيه. قراءة صور القوائم الورقية (OCR) غير مدعومة في التطبيق — اكتب الجدول في Excel أو Word وارفعه. أو اسحب الملف وأفلته هنا. ودمج المكررات: لو مخزن الشيت فيه أصناف مكررة بنفس الاسم والوحدة (من رفعات قديمة) بيوريك معاينة الدمج الأول، وبعد نسخة احتياطية بيجمع أرصدتها وعدّاتها على صف واحد ويمسح النسخ.</p></details>' +
'<div id="imp-preview"></div></div>';
segArr += '<details class="card" style="border-style:dashed"><summary style="cursor:pointer;font-size:1.05rem"><b>📥 قسم ٣ — بضاعة وصلت أثناء الجرد (شيت إذن إضافة)</b> <span class="small mut">— دوس هنا للفتح أو القفل</span></summary>' +
'<p class="warnmsg">⚠️ الكارت ده لرفع شيت «إذن الإضافة» بس — بضاعة وصلت وانتوا بتجردوا. مش لرفع ميزان المراجعة: الميزان بيترفع من كارت «استيراد الأصناف — من أي مصدر» اللي فوق.</p>' +
'<p class="small mut">شيت بأعمدة: كود، اسم، وحدة قياس، كمية، سعر، تاريخ الوصول، رقم إذن الإضافة. صنف جديد بيضاف كـ«إضافة جديدة»، وكود موجود لنفس الصنف بيزوّد كميته الدفترية، وكود بتاع صنف تاني بيترفض.</p>' +
'<div class="rowflex"><input type="file" id="arr-file" accept=".xlsx,.xls,.csv" class="inp" style="max-width:320px" /></div><div id="arr-preview"></div></details>';
}
h = segImp + segList + resetRequestsHtml() + itemEditRequestsHtml() + segKpi + segTarget + segItems + segManual + segArr + segLoc + segScope + segPlan + segAddWh;
return h;
}
function toggleWhItemsS(){ whItemsOpenS = !whItemsOpenS; renderItemsOnly(); }
function whDivChangedS(){ if (whDoubleTouchedS) return; var sel = $("wh-div"); var el = $("wh-double"); if (!el) return; var d = sel ? (S.divisions || []).find(function(x){ return x.id === Number(sel.value); }) : null; el.value = sectorDoubleDefaultS(d ? d.name : ""); }
function deleteAllWhItemsPrompt(){
if (!canWipeWhItemsS()){ setMsg(errMsg(new Error("مسح كل الأصناف للمشرف والمدير بس — دورك الحالي مايقدرش يمسح أصناف مخزن كاملة"))); return; }
var w = whById(whSel);
if (!w){ setMsg(errMsg(new Error("اختار مخزن الأول"))); return; }
var items = S.items.filter(function(i){ return i.warehouse_id === w.id; });
if (!items.length){ setMsg(errMsg(new Error("مخزن «" + w.name + "» فاضي أصلًا — مفيش أصناف تتمسح"))); return; }
openModal('<h3 style="margin-top:0">🗑️ مسح كل أصناف مخزن «' + esc(w.name) + '»؟</h3>' +
'<p class="mut">هيتمسح <b style="color:var(--danger)">' + num(items.length) + ' صنف</b> نهائيًا — الأصناف نفسها بأكوادها وأرصدتها وعدّاتها — والمخزن نفسه هيفضل موجود فاضي، وتقدر تنزّل عليه شيت من الأول بعدها. المسح <b>مش بيترجع</b>، وهو غير «↩️ طلب إعادة تعيين الأصناف» اللي بيصفّر الأرصدة بس ويسيب الأصناف موجودة.</p>' +
'<p class="warnmsg">⬇️ <b>نسخة احتياطية إجبارية:</b> مفيش مسح من غير ما تتنزّل على جهازك الأول نسخة احتياطية (ملف JSON) فيها أصناف المخزن بعدّها الحالي وسجلات العدّ — الزرار اللي تحت بينزّلها وبعدين بينفّذ المسح على طول.</p>' +
'<p id="daw-err" class="small" style="color:var(--danger);font-weight:700"></p>' +
'<div class="rowflex" style="margin-top:10px"><button type="button" class="danger-btn" onclick="doDeleteAllWhItems(' + w.id + ')">⬇️ تنزيل النسخة الاحتياطية والمسح نهائيًا</button><button type="button" class="ghost" onclick="closeModal()">إلغاء</button></div>');
}
function onImpDrop(e){
if (e.preventDefault) e.preventDefault();
var card = $("import-card"); if (card) card.classList.remove("drop-on");
var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
if (f) onImportFile(f);
}
function resetWarehousePrompt(id){
var w = whById(id); if (!w) return;
var items = S.items.filter(function(x){ return x.warehouse_id === id; });
var counted = items.filter(function(x){ return x.counted_qty != null; }).length;
openModal('<h3 style="margin-top:0">♻️ إعادة تعيين مخزن «' + esc(w.name) + '»</h3>' +
'<p class="small mut">اللي هيحصل: الكميات الدفترية والمعدودة والقيم وحركات الافتتاحي/الوارد/الصادر وسجلات العدّ بتاعة <b style="color:var(--text)">' + arCountS(num(items.length), "صنف") + '</b> (منهم ' + num(counted) + ' اتعدّوا) هتتصفّر، والمخزن هيخرج من وضع البروفة لو كان فيه. الأصناف نفسها بأسمائها وأكوادها وباركودها — والمخزن نفسه وحالته — هيفضلوا زي ما هم.</p>' +
'<p class="warnmsg">⬇️ <b>نسخة احتياطية إجبارية:</b> مفيش إعادة تعيين من غير ما تتنزّل على جهازك الأول نسخة احتياطية (ملف JSON) فيها أصناف المخزن بعدّها الحالي وسجلات العدّ — الزرار اللي تحت بينزّلها وبعدين بينفّذ على طول.</p>' +
'<p class="err" id="whreset-err" style="display:none"></p>' +
'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button type="button" class="btn" onclick="resetWarehouseWithBackupS(' + id + ')">⬇️ تنزيل النسخة الاحتياطية وإعادة التعيين</button><button type="button" class="ghost" onclick="closeModal()">إلغاء</button></div>');
}
function reqResetPrompt(wid){
var w = whById(wid); if (!w) return;
var items = scopedItems().filter(function(i){ return i.warehouse_id === wid; });
var totQty = items.reduce(function(s, i){ return s + Number(i.book_qty || 0); }, 0);
var totVal = items.reduce(function(s, i){ return s + Number(i.close_value || 0); }, 0);
var approvers = resetApproversS(w);
openModal('<h3 style="margin-top:0">↩️ طلب إعادة تعيين أرصدة مخزن «' + esc(w.name) + '»</h3>' +
'<p class="small mut">الأصناف اللي هتتأثر: <b style="color:var(--text)">' + num(items.length) + ' صنف</b> · إجمالي الأرصدة الحالية اللي هتتمسح بعد الموافقة: كمية دفترية <b style="color:var(--text)">' + num(totQty) + '</b>' + (totVal ? ' · بقيمة <b style="color:var(--text)">' + num(totVal) + ' ج</b>' : "") + '.</p>' +
'<p class="small mut">الدوسة هنا بتبعت <b>طلب</b> بس — المسح بيتنفذ بعد موافقة ' + (approvers.length ? esc(approvers.join("، ")) : "مدير مخازن القطاع/المشرف") + '، والأصناف نفسها بأسمائها وأكوادها هتفضل موجودة.</p>' +
'<p id="rr-err" class="small" style="color:var(--danger);font-weight:700"></p>' +
'<div class="rowflex" style="margin-top:10px"><button type="button" class="btn" onclick="submitResetRequest(' + wid + ')">📨 تأكيد وإرسال الطلب</button><button type="button" class="ghost" onclick="closeModal()">إلغاء</button></div>');
}
function resetRequestsHtml(){
var rows = S.resetRequests || [];
if (!rows.length) return "";
var h = '<div class="card" id="reset-requests-card"><h3>↩️ طلبات إعادة تعيين أرصدة المخازن</h3><p class="small mut">الطلب المعلّق مينفّذش أي مسح — التنفيذ بيحصل لحظة الموافقة بس، والرفض بيسيب الأرصدة زي ما هي. الموافقة لمدير مخازن قطاع المخزن، ولو مفيش مدير قطاع فلمشرف الجرد.</p>';
h += rows.map(function(r){
var w = whById(r.warehouse_id);
var approvers = resetApproversS(w);
var canDecide = r.status === "pending" && me && approvers.indexOf(me.name) >= 0;
var chip = r.status === "pending" ? '<span class="chip warn">⏳ معلّق — بانتظار ' + esc(approvers.join("، ") || "مدير المخازن/المشرف") + '</span>' : r.status === "approved" ? '<span class="chip ok">✅ اتنفذت إعادة التعيين</span>' : '<span class="chip danger">✋ اترفض</span>';
return '<div style="border:1px solid var(--border);border-radius:12px;padding:10px;margin-top:10px"><div class="rowflex"><b>«' + esc(r.warehouse_name) + '» — ' + arCountS(num(r.items_count), "صنف") + ' · كمية دفترية ' + num(r.total_book_qty) + (Number(r.total_book_value) > 0 && hasPerm("viewMoney") ? ' · ' + money(r.total_book_value) : "") + '</b>' + chip + '</div>' +
'<p class="small mut" style="margin:4px 0 0">طلبها ' + esc(r.requested_by) + ' · ' + fmtDT(r.created_at) + (r.decided_by ? ' · قررها ' + esc(r.decided_by) + (r.decided_at ? ' · ' + fmtDT(r.decided_at) : "") : "") + (r.decision_reason ? ' · السبب: ' + esc(r.decision_reason) : "") + '</p>' +
(canDecide ? '<div class="rowflex" style="margin-top:8px"><button type="button" class="btn" onclick="decideResetRequest(' + r.id + ',true)">✅ موافقة وتنفيذ إعادة التعيين</button><input id="rr-reason-' + r.id + '" class="inp" style="flex:1;min-width:170px" placeholder="سبب الرفض (مطلوب عند الرفض)…" /><button type="button" class="danger-btn" onclick="decideResetRequest(' + r.id + ',false)">✋ رفض</button></div>' : "") +
(r.status === "pending" && !canDecide ? '<p class="small mut" style="margin:6px 0 0">⏳ الطلب معلّق — الموافقة مش من صلاحيتك، هيقررها ' + esc(approvers.join("، ") || "مدير المخازن/المشرف") + '</p>' : "") + '</div>';
}).join("");
return h + "</div>";
}
function itemEditRequestsHtml(){
var rows = S.itemEditRequests || [];
if (!rows.length) return "";
var h = '<div class="card"><h3>✏️ طلبات تعديل بيانات الأصناف — موافقة مزدوجة</h3><p class="small mut">التعديل بيتطبق بعد موافقة المحاسب ومديرة المخازن الاتنين بس — رفض أي طرف فيهم بيرفض الطلب كله، وطول ما الطلب معلّق الصنف بقيمه القديمة.</p>';
h += rows.map(function(r){
var w = whById(r.warehouse_id);
var approvers = itemEditApproversS(w);
var changes = []; try { var p = JSON.parse(r.changes || "[]"); if (Array.isArray(p)) changes = p; } catch(e){}
var sideChip = function(label, st, by, reason, who){
var cls = st === "approved" ? "ok" : st === "rejected" ? "danger" : "warn";
var txt = st === "approved" ? "✅ وافق " + esc(by) : st === "rejected" ? "✋ رفض " + esc(by) + (reason ? " — " + esc(reason) : "") : "⏳ بانتظار " + esc(who.join("، ") || "—");
return '<span class="chip ' + cls + '">' + label + ": " + txt + "</span>";
};
var canAcct = r.status === "pending" && r.acct_status === "pending" && me && approvers.accountants.indexOf(me.name) >= 0;
var canMgr = r.status === "pending" && r.mgr_status === "pending" && me && approvers.managers.indexOf(me.name) >= 0;
var chip = r.status === "pending" ? '<span class="chip warn">⏳ معلّق</span>' : r.status === "approved" ? '<span class="chip ok">✅ اتطبق التعديل</span>' : '<span class="chip danger">✋ اترفض</span>';
return '<div style="border:1px solid var(--border);border-radius:12px;padding:10px;margin-top:10px"><div class="rowflex"><b>«' + esc(r.item_name) + '»' + (r.item_sku ? ' (' + esc(r.item_sku) + ')' : "") + (w ? ' — ' + esc(w.name) : "") + '</b>' + chip + '</div>' +
'<ul class="small" style="margin:6px 0;padding-inline-start:18px">' + changes.map(function(c){ return '<li><b>' + esc(c.label) + ':</b> «' + esc(c.oldValue || "—") + '» ← «<b style="color:var(--accent)">' + esc(c.newValue || "—") + '</b>»</li>'; }).join("") + "</ul>" +
'<div class="rowflex">' + sideChip("المحاسب", r.acct_status, r.acct_by, r.acct_reason, approvers.accountants) + sideChip("مديرة المخازن", r.mgr_status, r.mgr_by, r.mgr_reason, approvers.managers) + "</div>" +
'<p class="small mut" style="margin:4px 0 0">طلبها ' + esc(r.requested_by) + ' · ' + fmtDT(r.created_at) + (r.applied_at ? ' · اتطبق ' + fmtDT(r.applied_at) : "") + "</p>" +
((canAcct || canMgr) ? '<div class="rowflex" style="margin-top:8px"><button type="button" class="btn" onclick="decideItemEditReq(' + r.id + ',true)">✅ موافقة' + (canAcct && canMgr ? " (بصفتي الطرفين)" : canAcct ? " (كمحاسب)" : " (كمديرة مخازن)") + '</button><input id="ie-reason-' + r.id + '" class="inp" style="flex:1;min-width:170px" placeholder="سبب الرفض (مطلوب عند الرفض)…" /><button type="button" class="danger-btn" onclick="decideItemEditReq(' + r.id + ',false)">✋ رفض</button></div>' : "") +
(r.status === "pending" && !canAcct && !canMgr ? '<p class="small mut" style="margin:6px 0 0">⏳ الطلب معلّق — الموافقة للمحاسب ومديرة المخازن، وانت مش من اللي لسه ماقرروش</p>' : "") + "</div>";
}).join("");
return h + "</div>";
}
function wlLabelHtml(){
var w = whById(wlWhId); if (!w) return "";
var s = BC_SIZES[wlSize], q = WL_SIZES[wlSize];
var url = warehouseEntryUrl(S.company.code, w.id);
return '<div class="bclabel" style="width:' + s.w + ';height:' + s.h + '">' +
'<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;width:100%;height:100%">' +
'<div style="display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;align-self:stretch;min-width:0;flex:1;text-align:start;padding:1px 0">' +
'<div style="display:flex;align-items:center;gap:4px"><img src="icon-512.png" alt="Inventory" style="height:' + q.logoH + 'px;border-radius:3px" /><span dir="ltr" style="font-weight:900;letter-spacing:.4px;font-size:' + Math.round(q.logoH * 0.72) + 'px">Inventory</span></div>' +
'<b style="font-size:' + q.nameFs + 'px;line-height:1.25;display:-webkit-box;-webkit-line-clamp:' + q.clamp + ';-webkit-box-orient:vertical;overflow:hidden;max-width:100%">' + esc(w.name) + '</b>' +
'<div style="min-width:0;max-width:100%"><div style="font-size:' + q.coFs + 'px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(S.company.name) + '</div>' +
(wlSize === "s" ? "" : '<div style="font-size:' + q.capFs + 'px">امسح بكاميرا الموبايل لفتح أصناف المخزن ده على طول</div>') + '</div>' +
'</div>' +
'<span data-qr="' + esc(url) + '" data-qrw="' + q.qr + '" data-qrm="1" style="display:block;flex:none" role="img" aria-label="كود QR لفتح أصناف مخزن ' + esc(w.name) + '"></span>' +
'</div></div>';
}
function wlSizesHtml(){ return Object.keys(BC_SIZES).map(function(k){ var s = BC_SIZES[k]; return '<button type="button" class="chip' + (wlSize === k ? "" : " grey") + '" onclick="setWlSize(\'' + k + '\')">' + s.label + ' (' + s.dims + ')</button>'; }).join(" "); }
function setWlSize(k){ wlSize = k; var sz = $("wl-sizes"); if (sz) sz.innerHTML = wlSizesHtml(); var lb = $("wl-labels"); if (lb) lb.innerHTML = wlLabelHtml(); bcDraw(document); }
function openWarehouseLabel(whId){
var w = whById(whId); if (!w) return;
wlWhId = whId;
openModal('<h3 style="margin-top:0">🏷️ باركود المخزن — ' + esc(w.name) + '</h3>' +
'<p class="small mut">اطبعوا الملصق ده على ورق عادي والزقوه على باب المخزن أو جنب مدخله — أي حد يعمل له سكان بكاميرا موبايله هيفتح التطبيق على شاشة تسجيل الدخول الأول، وبعد ما يعدّي الدخول (يختار اسمه ويدخل رقمه السري) بيروح على أصناف المخزن ده على طول، ومسحه من جوه شاشة العدّ بيفتح نفس المخزن برضه. وده غير باركود الأصناف اللي للعدّ صنف صنف.</p>' +
'<div class="rowflex" id="wl-sizes">' + wlSizesHtml() + '</div>' +
'<div class="rowflex" style="margin-top:8px"><button type="button" class="btn" onclick="printWarehouseLabel()">🖨 طباعة الملصق</button></div>' +
'<h4 style="margin:12px 0 6px">المعاينة</h4><div id="wl-labels" style="display:flex;flex-wrap:wrap;gap:8px">' + wlLabelHtml() + '</div>' +
'<p class="small mut" dir="ltr" style="margin-top:8px">' + esc(warehouseEntryUrl(S.company.code, w.id)) + '</p>' +
'<div style="margin-top:12px"><button type="button" class="ghost" onclick="closeModal()">إغلاق</button></div>');
bcDraw(document);
}
function printWarehouseLabel(){
var pa = $("printarea"); if (!pa) return;
var w = whById(wlWhId);
pa.innerHTML = '<h2 style="color:#000">🏷️ باركود المخزن — ' + esc(w ? w.name : "") + ' · ' + esc(S.company.name) + '</h2><div style="display:flex;flex-wrap:wrap;gap:8px">' + wlLabelHtml() + '</div>';
bcDraw(pa);
setTimeout(function(){ window.print(); }, 400);
}
function renderWhSuggest(){
var box = $("wh-suggest"); if (!box) return;
if (!normSearch(whQ)) { box.innerHTML = ""; return; }
var matches = itemSuggestMatches(whQ, "warehouse-items").filter(function(i){ return i.warehouse_id === whSel; });
box.innerHTML = itemSuggestListHtml(matches, "pickWhSuggest");
}
function pickWhSuggest(id){
var it = itemById(id); if (!it) return;
whQ = it.name;
var inp = $("wh-q"); if (inp) inp.value = whQ;
var box = $("wh-suggest"); if (box) box.innerHTML = "";
renderItemsOnly();
}
function cmSnapFigsStaleS(whId){
var sn = null; try { sn = cmSnapGetS(whId); } catch(e){ return false; }
if (!sn || !sn.figs) return false;
if (Number(sn.closedAt || 0) > 0) return false;
var wh = null; try { wh = whById(whId); } catch(e){}
if (wh && wh.status === "done") return false;
var live = 0; try { live = scopedItems().filter(function(i){ return i.warehouse_id === whId; }).length; } catch(e){ return false; }
return Number(sn.figs.itemsN || 0) !== live;
}
function cmSnapRefreshFigsS(whId){
var sn = null; try { sn = cmSnapGetS(whId); } catch(e){ return false; }
if (!sn) return false;
try { sn.figs = cmSnapFigsS(whId); localStorage.setItem(cmSnapKeyS(whId), JSON.stringify(sn)); } catch(e){ return false; }
try { cmPushSnapS(whId).catch(function(){}); } catch(e){}
return true;
}
function cmSnapRefreshClickS(whId){
if (!cmSnapRefreshFigsS(whId)){ setMsg(errMsg(new Error("مفيش لقطة لجنة للمخزن ده — اللقطة بتتعمل أول ما العدّ يبدأ"))); return; }
setMsg(okMsg("✅ اتحدّثت أرقام لقطة اللجنة على الأصناف الحالية — المحضر هيطبع الأرقام الجديدة"));
render();
}
