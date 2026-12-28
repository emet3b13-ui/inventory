
 
posSellHtmlS = function(){
  var till = posTillByIdS(posTillIdS);
  var shift = till ? posOpenShiftForTillS(till.id) : null;
  var h = posOffBarHtmlS() + '<div class="card pos-sell-header"><div class="rowflex pos-till-row" style="flex-wrap:wrap;gap:10px">' +
    '<label><b>الدرج</b> <select id="pos-till" onchange="posTillChangeS(this.value)">' +
    (posTillsS.filter(function(t){ return Number(t.active) !== 0; }).map(function(t){ return '<option value="' + t.id + '"' + (Number(posTillIdS) === Number(t.id) ? " selected" : "") + '>' + esc(t.name) + (t.device_label ? " · " + esc(t.device_label) : "") + '</option>'; }).join("") || '<option value="0">— مفيش أدراج ظاهرة لحسابك —</option>') + '</select></label>' +
    (shift ? '<span class="chip ok">🟢 وردية مفتوحة من ' + esc(fmtDT(new Date(shift.opened_at).getTime())) + ' · فتحها ' + esc(shift.opened_by || "") + ' · كاش بداية ' + money(shift.opening_cash) + '</span>'
           : '<span class="chip warn">🔴 مفيش وردية مفتوحة على الدرج ده</span> <button type="button" class="btn" style="min-height:44px" onclick="posSetViewS(\'shift\')">فتح وردية</button>') +
    '</div>';
  if (!posTillsS.length) h += '<p class="mut" style="margin:10px 0 0">مفيش أدراج مقروءة لحسابك — الأدراج بتتقرا بصلاحية شاشة الوردية (pos_shift). فعّل الدرج من تبويب «الوردية والأدراج» أو راجع شاشاتك من صاحب التطبيق.</p>';
   
  if (posHoldsS.length){
    var holdsTotal = posHoldsS.reduce(function(s, x){ return s + Number(x.total || 0); }, 0);
    h += '<div style="margin-top:10px"><b>⏸️ فواتير معلّقة: ' + num(posHoldsS.length) + ' · إجماليها ' + money(holdsTotal) + '</b><div class="rowflex" style="flex-wrap:wrap;gap:8px;margin-top:6px">' +
      posHoldsS.map(function(x){ return '<button type="button" class="ghost" style="min-height:44px" onclick="posResumeHoldS(' + x.id + ')">▶️ ' + esc(x.by_name || "فاتورة") + ' · ' + money(x.total) + ' · ' + esc(fmtDT(new Date(x.created_at).getTime())) + '</button>'; }).join("") + '</div></div>';
  }
   
  h += '<div class="rowflex pos-scan-row" style="margin-top:12px;gap:8px"><input id="pos-scan" type="text" placeholder="📷 امسح الباركود أو اكتب الكود ودوس Enter" autocomplete="off" style="flex:1;min-height:48px;font-size:17px" onkeydown="if(event.key===\'Enter\'){event.preventDefault();posScanAddS();}" ' + (shift ? "" : "disabled") + ' />' +
    '<button type="button" class="btn" style="min-height:48px" onclick="posScanAddS()" ' + (shift ? "" : "disabled") + '>➕ إضافة</button></div>';
  h += posFastGridHtmlS();
  if (posScanUnknownS){
    h += '<div class="warnmsg" style="margin-top:10px">⚠️ الباركود ده مش مسجّل: <b dir="ltr">' + esc(posScanUnknownS) + '</b><div class="rowflex" style="margin-top:8px;gap:8px;flex-wrap:wrap">' +
      '<button type="button" class="btn" style="min-height:44px" onclick="posQuickModeS=\'full\';render()">➕ ضيف صنف</button>' +
      '<button type="button" class="ghost" style="min-height:44px" onclick="posQuickModeS=\'quick\';render()">⚡ إضافة سريعة</button>' +
      '<button type="button" class="ghost" style="min-height:44px" onclick="posScanUnknownS=\'\';posQuickModeS=\'\';render()">✖️ إغلاق</button></div>' +
      (posQuickModeS ? '<div class="rowflex" style="margin-top:8px;gap:8px;flex-wrap:wrap;align-items:end">' +
        '<label>اسم الصنف <input id="pos-qa-name" type="text" style="min-width:170px" /></label>' +
        '<label>سعر البيع <input id="pos-qa-price" type="number" min="0" step="0.01" style="width:110px" /></label>' +
        (posQuickModeS === "full" ? '<label>سعر الشراء <input id="pos-qa-cost" type="number" min="0" step="0.01" style="width:110px" /></label><label>الفئة <input id="pos-qa-cat" type="text" style="width:120px" /></label>' : '') +
        '<button type="button" class="btn" style="min-height:44px" onclick="posQuickAddSubmitS()">' + (posQuickModeS === "full" ? "حفظ الصنف وإضافته للفاتورة" : "إضافة سريعة وإضافتها للفاتورة") + '</button></div>' +
        (posQuickModeS === "quick" ? '<p class="small mut" style="margin:6px 0 0">الإضافة السريعة بتسجل الصنف برصيد صفر وحالة «محتاج ضبط» وبيظهر في تقرير الأصناف المحتاجة ضبط.</p>' : '') : '') +
      '</div>';
  }
  if (!shift){ h += '<p class="mut" style="margin:10px 0 0">البيع بيشتغل على وردية مفتوحة للدرج المختار بس — افتح الوردية الأول.</p></div>'; return h; }
   
  var t = posTotalsS();
  var lines = posCartS.map(function(l, idx){
    var lineTotal = posR2S((Number(l.qty) || 0) * (Number(l.price) || 0) - (Number(l.discount) || 0));
    return '<div class="rowflex pos-line" style="border-bottom:1px solid var(--border);padding:8px 0;gap:8px;flex-wrap:wrap"><div style="flex:1;min-width:130px"><b>' + esc(l.name) + '</b>' + (l.weighed ? ' <span class="chip">⚖️ بالوزن</span>' : '') + '<div class="small mut">الرصيد الدفتري: ' + num(l.bookQty) + (Number(l.bookQty) <= 0 ? ' · <span style="color:var(--danger)">هيتباع من غير رصيد</span>' : '') + '</div></div>' +
      '<label>الكمية <input type="number" min="0" step="' + (l.weighed ? "0.001" : "1") + '" value="' + l.qty + '" style="width:90px;min-height:44px" onchange="posSetLineQtyS(' + idx + ',this.value)" /></label>' +
      '<label>السعر <input type="number" min="0" step="0.01" value="' + l.price + '" style="width:100px;min-height:44px" onchange="posSetLinePriceS(' + idx + ',this.value)" ' + (hasPerm("pos_cost") ? "" : 'title="تعديل السعر بيحتاج موافقة مشرف"') + ' /></label>' +
      '<label>خصم <input type="number" min="0" step="0.01" value="' + (l.discount || 0) + '" style="width:90px;min-height:44px" onchange="posSetLineDiscS(' + idx + ',this.value)" ' + (hasPerm("pos_discount") ? "" : "disabled") + ' /></label>' +
      '<b style="min-width:80px;text-align:end">' + money(lineTotal) + '</b>' +
      '<button type="button" class="ghost" style="min-height:44px" onclick="posRemoveLineS(' + idx + ')" aria-label="حذف السطر">🗑️</button></div>' + (l.weighed ? posWeightPadHtmlS(idx) : "");
  }).join("");
  h += '<div style="display:grid;grid-template-columns:1fr;gap:12px;margin-top:12px" class="pos-cols"><div class="card pos-invoice" style="margin:0"><h3 style="margin-top:0">🧾 الفاتورة</h3>' + (lines || '<p class="mut">الفاتورة فاضية — امسح باركود أو اكتب كود صنف في مخزن الدرج.</p>') + '</div>' +
    '<div class="card pos-checkout" style="margin:0"><h3 style="margin-top:0">💰 الإجمالي والدفع</h3>' +
    '<div class="rowflex" style="justify-content:space-between"><span>الإجمالي قبل الخصم</span><b>' + money(t.gross) + '</b></div>' +
    '<div class="rowflex" style="justify-content:space-between;align-items:center"><span>خصم الفاتورة</span><input type="number" min="0" step="0.01" value="' + esc(posInvDiscS) + '" style="width:110px;min-height:44px" onchange="posInvDiscS=this.value;render()" ' + (hasPerm("pos_discount") ? "" : "disabled") + ' /></div>' +
    (t.disc ? '<div class="rowflex" style="justify-content:space-between"><span>إجمالي الخصم</span><b>− ' + money(t.disc) + '</b></div>' : '') +
    (t.tax ? '<div class="rowflex" style="justify-content:space-between"><span>الضريبة (' + num(posSettingsS ? posSettingsS.tax_rate : 0) + '٪)</span><b>' + money(t.tax) + '</b></div>' : '') +
    '<div class="rowflex pos-grand-total" style="justify-content:space-between;font-size:20px;border-top:2px solid var(--border);padding-top:8px;margin-top:6px"><span><b>الصافي المستحق</b></span><b>' + money(t.total) + '</b></div>' +
    '<button type="button" class="ghost pos-customer-select" style="min-height:44px;width:100%;margin-top:8px;font-weight:800" onclick="posCustomerSheetS()">👤 ' + (posPartyByIdS(posPartyIdS) ? esc(posPartyByIdS(posPartyIdS).name) : "اختار العميل") + '</button>' +
    '<div class="rowflex pos-pay-methods" style="margin-top:10px;gap:8px;flex-wrap:wrap">' + ["cash", "card", "transfer", "credit"].map(function(m){ return '<button type="button" class="' + (posPayMethodS === m ? "btn" : "ghost") + '" style="min-height:48px;flex:1" onclick="posPayMethodS=\'' + m + '\';render()">' + posPayLabelS(m) + '</button>'; }).join("") + '</div>' +
    (posPayMethodS === "cash" ? '<label class="pos-cash-paid" style="display:block;margin-top:10px">المدفوع <input id="pos-paid" type="number" min="0" step="0.01" value="' + esc(posPaidS) + '" style="width:150px;min-height:48px;font-size:17px" oninput="posPaidS=this.value;posChangeSyncS()" /></label>' +
      '<div id="pos-change" class="pos-cash-change" style="font-size:22px;margin-top:6px">' + posChangeHtmlS(t) + '</div>' : '') +
    (posPayMethodS === "credit" ? posCreditHtmlS() : '') + posPartialHtmlS(t) +
    '<div class="rowflex pos-action-row" style="margin-top:12px;gap:8px;flex-wrap:wrap">' +
    '<button type="button" class="btn" style="min-height:52px;flex:2;font-size:17px" onclick="posPayS()" ' + (!posCartS.length ? "disabled" : "") + '>' + posPayBtnLabelS(t) + '</button>' +
    '<button type="button" class="ghost" style="min-height:52px;flex:1" onclick="posHoldS()" ' + (!posCartS.length || !onlineNow ? "disabled" : "") + '>⏸️ تعليق (F2)</button>' +
    (posCartS.length ? '<button type="button" class="ghost" style="min-height:52px" onclick="posClearCartS()">🧹 تفريغ</button>' : '') + '</div>' +
    '<p class="small mut pos-shortcuts-note" style="margin:8px 0 0">اختصارات: F2 تعليق · F3 استكمال أول معلّقة · F4 دفع كاش · F8 طباعة آخر إيصال · Esc تفريغ خانة المسح. بعد الدفع الفاتورة بتتحفظ ورقمها بييجي من السيرفر والرصيد بيتخصم فورًا — مفيش زرار حفظ.</p>' +
    '</div></div></div>';
  var needSup = posNeedsSupS();
  if (needSup) h += posSupBlockHtmlS(needSup);
  if (posReceiptS) h += posReceiptCardHtmlS(posReceiptS);
  return h;
};
