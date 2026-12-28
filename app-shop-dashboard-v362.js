
 
(function(){
  "use strict";

   
  var fastCache = null;
  function fastItems(){
    if (fastCache) return fastCache;
    var till = posTillByIdS(posTillIdS);
    var wh = till ? Number(till.warehouse_id) : 0;
    var since = Date.now() - 30 * 86400000;
    var saleIds = {};
    posDocsS.forEach(function(d){
      if (d.kind === "sale" && !d.voided_at && d.status !== "voided" && Number(d.created_at || 0) >= since) saleIds[d.id] = 1;
    });
    var qtyById = {};
    posLinesS.forEach(function(l){
      if (!saleIds[l.document_id]) return;
      var k = Number(l.item_id) || 0; if (!k) return;
      qtyById[k] = (qtyById[k] || 0) + (Number(l.qty) || 0);
    });
    var out = [], seen = {};
     
    S.items.forEach(function(it){ if (Number(it.fast_moving) === 1 && (!wh || Number(it.warehouse_id) === wh)){ seen[it.id] = 1; out.push(it); } });
    Object.keys(qtyById).sort(function(a, b){ return qtyById[b] - qtyById[a]; }).forEach(function(k){
      if (seen[k]) return;
      var it = null;
      for (var i = 0; i < S.items.length; i++) if (Number(S.items[i].id) === Number(k)) { it = S.items[i]; break; }
      if (!it) return;
      if (wh && Number(it.warehouse_id) !== wh) return;
      seen[it.id] = 1; out.push(it);
    });
    fastCache = out.slice(0, 8);
    return fastCache;
  }
  function fastGridHtml(){
    if (!S || !posTillsS.length) return "";
    var list = fastItems();
    if (!list.length) return "";
    return '<div style="margin-top:12px"><div class="rowflex"><b class="small">⚡ الأكثر مبيعًا عندك</b><span class="spacer"></span><span class="small mut">دوسة تضيفه للسلة</span></div>' +
      '<div class="pos-fast-grid" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-top:6px">' +
      list.map(function(it){
        var zero = Number(it.book_qty || 0) <= 0;
        return '<button type="button" onclick="posAddItemByIdS(' + it.id + ')" style="border:1px solid ' + (zero ? '#e7b4b4' : 'var(--border)') + ';border-radius:12px;background:var(--accent-soft);padding:8px 3px;font-family:inherit;cursor:pointer;min-height:66px;display:flex;flex-direction:column;gap:3px;align-items:center;justify-content:center;overflow:hidden">' +
          '<span style="font-weight:800;font-size:11.5px;line-height:1.3;text-align:center;display:block;width:100%;word-break:break-word;padding:0 1px">' + esc(it.name) + '</span>' +
          '<span style="font-size:11px;opacity:.8">' + money(it.price) + (zero ? ' · خلص' : '') + '</span></button>';
      }).join("") + '</div></div>';
  }
  function addItemById(id){
    var it = null;
    for (var i = 0; i < S.items.length; i++) if (Number(S.items[i].id) === Number(id)) { it = S.items[i]; break; }
    if (!it) return;
    posAddLineS(it, 1);
    if (Number(it.is_weighed) === 1) setMsg(okMsg("⚖️ «" + it.name + "» بالوزن — اكتب الوزن من الكيبورد تحت السطر"));
    render();
  }
  function setWeight(idx, v){
    var l = posCartS[idx]; if (!l) return;
    var q = Number(v);
    if (!(q > 0)){ setMsg(errMsg(new Error("الوزن لازم يكون أكبر من صفر"))); render(); return; }
    l.qty = Math.round(q * 1000) / 1000;
    render();
  }
  function weightPad(idx){
    var l = posCartS[idx]; if (!l) return "";
    return '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:0 0 8px 0">' +
      '<span class="small mut">⚖️ وزن:</span>' +
      '<button type="button" class="ghost" style="min-height:40px" onclick="posSetWeightS(' + idx + ',0.5)">½ كيلو</button>' +
      '<button type="button" class="ghost" style="min-height:40px" onclick="posSetWeightS(' + idx + ',1)">1 كيلو</button>' +
      '<button type="button" class="ghost" style="min-height:40px" onclick="posSetWeightS(' + idx + ',0.25)">ربع</button>' +
      '<input type="number" min="0" step="0.001" inputmode="decimal" value="' + l.qty + '" placeholder="وزن حر" aria-label="وزن حر" style="width:98px;min-height:40px" onchange="posSetWeightS(' + idx + ',this.value)" />' +
      '</div>';
  }

   
  function customerSheet(){
    var list = posPartiesS.slice().sort(function(a, b){ return String(a.name).localeCompare(String(b.name), "ar"); });
    openModal('<h3 style="margin-top:0">👤 اختار العميل</h3>' +
      '<input id="pos-cust-q" class="inp" style="width:100%;margin-bottom:8px" placeholder="ابحث بالاسم أو الموبايل" oninput="posCustomerFilterS(this.value)" />' +
      '<div id="pos-cust-list">' + customerRows(list) + '</div>' +
      '<div class="rowflex" style="margin-top:10px;gap:8px;flex-wrap:wrap">' +
      '<button type="button" class="ghost" onclick="posPartyIdS=0;closeModal();render()">بدون عميل (كاش)</button>' +
      '<button type="button" class="ghost" onclick="closeModal()">إغلاق</button></div>');
  }
  function customerRows(list){
    if (!list.length) return '<p class="small mut">مفيش عملاء مسجلين — أضف عميل من شاشة العملاء.</p>';
    return list.slice(0, 60).map(function(p){
      var bal = posPartyBalanceS(p);
      return '<button type="button" onclick="posPickCustomerS(' + p.id + ')" style="display:flex;width:100%;text-align:right;gap:8px;align-items:center;border:1px solid var(--border);border-radius:12px;background:#fff;padding:10px;margin-bottom:6px;font-family:inherit;cursor:pointer;min-height:48px">' +
        '<span style="flex:1;font-weight:800">' + esc(p.name) + (p.phone ? ' <span class="small mut" dir="ltr">' + esc(p.phone) + '</span>' : '') + '</span>' +
        '<span class="small" style="' + (bal > 0.005 ? "color:var(--danger);font-weight:800" : "opacity:.6") + '">' + (bal > 0.005 ? money(bal) + " عليه" : "مفيش رصيد") + '</span></button>';
    }).join("");
  }
  function pickCustomer(id){ posPartyIdS = Number(id) || 0; closeModal(); render(); }
  function filterCustomers(q){
    var t = String(q || "").trim();
    var list = posPartiesS.filter(function(p){ return !t || String(p.name).indexOf(t) >= 0 || String(p.phone || "").indexOf(t) >= 0; });
    var box = $("pos-cust-list"); if (box) box.innerHTML = customerRows(list);
  }

   
  function paidNow(t){
    var typed = Number(posPaidS) || 0;
    if (typed > 0) return typed;
    return posPayMethodS === "credit" ? 0 : t.total;
  }
  function partialOut(t){
    var paid = paidNow(t);
    var rem = posR2S(t.total - paid);
    var party = posPartyByIdS(posPartyIdS);
    var showM = hasPerm("viewMoney");
    var h = "";
    if (rem > 0.005){
      h += '<div class="rowflex" style="justify-content:space-between;margin-top:8px;padding-top:8px;border-top:1px dashed var(--border)"><span>الباقي آجل</span><b style="color:var(--danger);font-size:17px">' + money(rem) + '</b></div>';
      if (party && showM){
        var after = posR2S(posPartyBalanceS(party) + rem);
        var lim = Number(party.credit_limit) || 0;
        h += '<div class="small" style="margin-top:4px">رصيد «' + esc(party.name) + '» بعده: <b>' + money(after) + '</b>' +
          (lim > 0 ? ' · حد الائتمان ' + money(lim) + (after > lim + 0.005 ? ' <b style="color:var(--danger)">— تعدّى الحد</b>' : '') : '') + '</div>';
      } else if (!party){
        h += '<div class="small" style="color:var(--danger);margin-top:4px">لازم تختار العميل عشان الباقي يتسجل عليه</div>';
      }
    } else if (rem < -0.005){
      h += '<div class="rowflex" style="justify-content:space-between;margin-top:8px;padding-top:8px;border-top:1px dashed var(--border)"><span>الباقي للعميل</span><b style="color:#1f7a3d;font-size:17px">' + money(-rem) + '</b></div>';
    } else {
      h += '<div class="small" style="margin-top:8px;color:#1f7a3d;font-weight:800">✅ مدفوع بالكامل</div>';
    }
    return h;
  }
  function partialHtml(t){
    var typed = Number(posPaidS) || 0;
    var val = typed > 0 ? typed : (posPayMethodS === "credit" ? "" : t.total);
    function chip(label, amount){ return '<button type="button" class="ghost" style="min-height:40px;flex:1;min-width:64px" onclick="posSetPaidS(' + amount + ')">' + label + '</button>'; }
    return '<div class="pos-partial-panel" style="margin-top:10px;border:1px dashed var(--border);border-radius:12px;padding:10px">' +
      '<div class="rowflex" style="justify-content:space-between;align-items:center"><b>💵 المدفوع دلوقتي</b>' +
      '<input id="pos-paid-now" type="number" min="0" step="0.01" inputmode="decimal" value="' + esc(val) + '" style="width:132px;min-height:44px;font-size:16px;font-weight:800" oninput="posPaidS=this.value;posPartialRefreshS()" /></div>' +
      '<div class="rowflex pos-partial-chips" style="gap:6px;margin-top:8px">' + chip("كل المبلغ", t.total) + chip("نص", posR2S(t.total / 2)) + chip("100", 100) + chip("صفر", 0) + '</div>' +
      '<div id="pos-partial-out">' + partialOut(t) + '</div></div>';
  }
  function payBtnLabel(t){
    var paid = paidNow(t);
    var rem = posR2S(t.total - paid);
    if (rem > 0.005) return "✅ تمام — " + money(paid) + " كاش و" + money(rem) + " آجل";
    if (rem < -0.005) return "💰 دفع — الباقي للعميل " + money(-rem);
    return "💰 دفع وطباعة الإيصال (F4)";
  }

   
  function daysFromToday(dateStr){
    try {
      var d = String(dateStr || "").slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return null;
      var t = new Date(d + "T00:00:00").getTime();
      var now = new Date(todayCairo() + "T00:00:00").getTime();
      return Math.round((t - now) / 86400000);
    } catch(e){ return null; }
  }
  var dashDataS = null, dashBusy = false;
  function dashEnsure(){
    if (dashBusy || !S || !S.company) return;
    if (dashDataS && Date.now() - dashDataS.at < 60000) return;
    dashBusy = true;
    var cid = S.company.id, b = shopTodayBoundsS();
    sbSelect("shop_documents", { select: "*", company_id: "eq." + cid, kind: "eq.sale", created_at: "gte." + b.from, order: "id.desc", limit: "300" })
      .then(function(docs){
        var ids = (docs || []).map(function(d){ return d.id; });
        if (!ids.length) return { docs: docs || [], lines: [] };
        return sbSelectAll("shop_document_lines", { select: "*", company_id: "eq." + cid, document_id: "in.(" + ids.join(",") + ")" })
          .then(function(lines){ return { docs: docs, lines: lines || [] }; });
      })
      .then(function(res){
        dashDataS = { at: Date.now(), docs: res.docs, lines: res.lines };
        dashBusy = false;
        try { if (screenName === "app" && tab === "home") render(); } catch(e){}
      })
      .catch(function(){ dashBusy = false; });
  }
  function dashHtml(){
    var showM = hasPerm("viewMoney");
    try { dashEnsure(); } catch(e){}
    var shift = null;
    for (var i = 0; i < posShiftsS.length; i++){ if (!posShiftsS[i].closed_at){ shift = posShiftsS[i]; break; } }
    var live = shift ? posShiftLiveS(shift) : null;
    var salesDocs = dashDataS ? dashDataS.docs.filter(function(d){ return !d.voided_at && d.status !== "voided"; }).sort(function(a, b){ return Number(b.created_at) - Number(a.created_at); }) : [];
    var salesTotal = 0, salesCount = salesDocs.length;
    var ids = {};
    salesDocs.forEach(function(d){ salesTotal += Number(d.total || 0); ids[d.id] = 1; });
    var profit = 0;
    if (dashDataS) dashDataS.lines.forEach(function(l){
      if (!ids[l.document_id]) return;
      profit += (Number(l.unit_price || 0) - Number(l.unit_cost || 0)) * Number(l.qty || 0) - Number(l.line_discount || 0);
    });
    var drawer = live ? Number(live.expected || 0) : 0;

    var hr = new Date().getHours();
    var greet = hr < 12 ? "صباح الخير" : "مساء الخير";
    var dayLabel = "";
    try { dayLabel = new Date().toLocaleDateString("ar-EG-u-nu-latn", { weekday: "long", day: "numeric", month: "long" }); } catch(e){}

    var h = '<div style="display:flex;align-items:flex-start;gap:10px;margin:2px 0 12px">' +
      '<div style="flex:1;min-width:0">' +
        '<div style="font-size:22px;font-weight:800;line-height:1.25">' + greet + (me ? " يا " + esc(me.name) : "") + '</div>' +
        '<div class="small mut" style="margin-top:3px">' + esc(dayLabel) + '</div>' +
      '</div>' +
      (shift ? '<span class="chip ok">🟢 شغال</span>' : '<span class="chip warn">⚪ مقفول</span>') +
      '</div>';

     
    h += '<div class="card" style="padding:14px 6px;margin:0"><div class="rowflex" style="justify-content:center;margin-bottom:8px"><b style="font-size:15px">النهاردة</b></div>' +
      '<div style="display:flex;align-items:stretch;text-align:center">' +
      '<div style="flex:1;min-width:0;padding:0 4px"><div class="small mut">مبيعات</div><div style="font-size:19px;font-weight:800;margin-top:3px">' + (showM ? money(salesTotal) : "—") + '</div><div class="small mut" style="font-size:11px">' + num(salesCount) + ' فاتورة</div></div>' +
      '<div style="width:1px;background:var(--border)"></div>' +
      '<div style="flex:1;min-width:0;padding:0 4px"><div class="small mut">الربح</div><div style="font-size:19px;font-weight:800;margin-top:3px;color:' + (profit < 0 ? "#b91c1c" : "#1f7a3d") + '">' + (showM ? money(posR2S(profit)) : "—") + '</div><div class="small mut" style="font-size:11px">تقريبي</div></div>' +
      '<div style="width:1px;background:var(--border)"></div>' +
      '<div style="flex:1;min-width:0;padding:0 4px"><div class="small mut">الدرج</div><div style="font-size:19px;font-weight:800;margin-top:3px">' + (showM ? money(drawer) : "—") + '</div><div class="small mut" style="font-size:11px">' + (shift ? "وردية " + esc(shopPeriodNameS(shift)) : "مفيش وردية") + '</div></div>' +
      '</div></div>';

     
    var outItems = S.items.filter(function(it){ return Number(it.book_qty || 0) <= 0; });
    var creditParties = posPartiesS.filter(function(p){ return posPartyBalanceS(p) > 0.005; });
    var creditTotal = 0, oldest = null;
    creditParties.forEach(function(p){
      creditTotal += Math.max(posPartyBalanceS(p), 0);
       
      if (shopLoadedS){
        var oldCr = shopPartyCreditInfoS(p).oldestCreditAt;
        if (oldCr != null && (oldest == null || oldCr < oldest)) oldest = oldCr;
        return;
      }
      posDocsS.forEach(function(d){
        if (Number(d.party_id) !== Number(p.id) || d.kind !== "sale" || d.voided_at || d.status === "voided" || posDocMethodS(d) !== "credit") return;
        if (oldest == null || Number(d.created_at) < oldest) oldest = Number(d.created_at);
      });
    });
    var yShift = shift && shopCairoDayS(shift.opened_at) < todayCairo();
    var expSoon = [];
    for (var k = 0; k < S.items.length; k++){
      var dd = daysFromToday(S.items[k].expiry_date);
      if (dd != null && dd >= 0 && dd <= 30) expSoon.push({ it: S.items[k], d: dd });
    }
    var rows = [];
    rows.push(outItems.length
      ? { e: "📦", t: arCountS(num(outItems.length), "صنف") + " خلص رصيده", s: "دوس تشوفهم وتطلب", b: "شوفهم", act: "goTab('products')" }
      : { e: "📦", t: "مفيش أصناف خلصت", s: "كل الأصناف فيها رصيد", b: "تمام ✓", act: "" });
    rows.push(isShopBizS() && !shopLoadedS && !shopLoadErrS
      ? { e: "📒", t: "فلوس العملاء", s: "بنحسبها دلوقتي", b: "", act: "" }
      : creditParties.length
      ? { e: "📒", t: arCountS(num(creditParties.length), "عميل") + " عليهم فلوس", s: (showM ? money(creditTotal) : "فلوس آجلة") + (oldest ? " · أقدمها من " + num(Math.max(0, Math.round((Date.now() - oldest) / 86400000))) + " يوم" : ""), b: "الحسابات", act: "shopDashGoS('accounts')" }
      : { e: "📒", t: "مفيش فلوس عند العملاء", s: "كله متحصّل", b: "تمام ✓", act: "" });
    rows.push(yShift
      ? { e: "🌙", t: "وردية " + esc(shopPeriodNameS(shift)) + " من امبارح لسه مفتوحة", s: "اقفلها عشان الدرج يتظبط", b: "اقفلها", act: "shopDashGoS('shift')" }
      : { e: "🌙", t: shift ? "الوردية مفتوحة النهاردة" : "مفيش وردية مفتوحة", s: shift ? "من " + esc(fmtDT(shift.opened_at)) : "افتح وردية عشان الكاش يتحسب", b: shift ? "الوردية" : "افتح", act: "shopDashGoS('shift')" });
    rows.push(expSoon.length
      ? { e: "⏳", t: arCountS(num(expSoon.length), "صنف") + " قرب ينتهي", s: "خلال ٣٠ يوم", b: "شوفهم", act: "goTab('products')" }
      : { e: "⏳", t: "مفيش صلاحيات قربت تنتهي", s: "خلال ٣٠ يوم", b: "تمام ✓", act: "" });

    h += '<div class="rowflex" style="margin:14px 0 8px"><b>محتاج منك حاجة</b><span class="spacer"></span><span class="small mut">' + num(rows.filter(function(r){ return !!r.act; }).length) + '</span></div>';
    h += rows.map(function(r){
      var on = !!r.act;
      return '<div class="card" style="display:flex;align-items:center;gap:10px;padding:11px;margin:0 0 8px">' +
        '<div style="width:38px;height:38px;border-radius:12px;background:var(--accent-soft);display:flex;align-items:center;justify-content:center;font-size:18px;flex:0 0 auto;' + (on ? "" : "opacity:.55") + '">' + r.e + '</div>' +
        '<div style="flex:1;min-width:0"><div style="font-weight:800;font-size:14.5px">' + r.t + '</div><div class="small mut" style="margin-top:2px">' + r.s + '</div></div>' +
        (on ? '<button type="button" onclick="' + r.act + '" style="border:0;border-radius:11px;padding:9px 12px;font-family:inherit;font-weight:800;font-size:13.5px;cursor:pointer;white-space:nowrap;background:var(--accent-soft);color:var(--accent-deep)">' + r.b + '</button>'
            : '<span class="small" style="color:#1f7a3d;font-weight:800;white-space:nowrap">' + r.b + '</span>') +
        '</div>';
    }).join("");

     
    var last = salesDocs.length ? salesDocs[0] : null;
    h += '<div class="card" style="margin:12px 0 0;padding:12px">' +
      '<div class="rowflex"><b style="flex:1">🧾 آخر فاتورة</b></div>' +
      (last
        ? '<div class="rowflex" style="margin-top:6px"><span class="small mut">#' + num(last.invoice_seq != null ? last.invoice_seq : last.number) + ' · ' + esc(fmtDT(last.created_at)) + ' · ' + esc(posPayLabelS(posDocMethodS(last)).replace(/^\S+\s/, "")) + '</span><span class="spacer"></span><b>' + money(last.total) + '</b></div>'
        : '<div class="small mut" style="margin-top:6px">لسه مفيش فاتورة متسجلة.</div>') +
      '<button type="button" onclick="shopDashSellS()" style="width:100%;margin-top:10px;border:0;border-radius:14px;background:var(--accent-fill, var(--accent));color:#fff;font-family:inherit;font-weight:800;font-size:17px;padding:14px;cursor:pointer">🛒 بيع جديد</button>' +
      '</div>';
    return h;
  }
  function dashGoS(where){
    if (where === "accounts"){ goTab("shop"); shopViewS = "accounts"; render(); return; }
    if (where === "shift"){ goTab("pos"); posViewS = "shift"; render(); return; }
  }
  function dashSellS(){
    goTab("pos"); posViewS = "sell"; render(); posFocusScanS();
  }

   
  window.posFastGridHtmlS = fastGridHtml;
  window.posAddItemByIdS = addItemById;
  window.posSetWeightS = setWeight;
  window.posWeightPadHtmlS = weightPad;
  window.posCustomerSheetS = customerSheet;
  window.posPickCustomerS = pickCustomer;
  window.posCustomerFilterS = filterCustomers;
  window.posPartialHtmlS = partialHtml;
  window.posPayBtnLabelS = payBtnLabel;
  window.posSetPaidS = function(v){ posPaidS = String(Number(v) || 0); render(); };
  window.posPartialRefreshS = function(){
    var el = $("pos-partial-out"); if (el) el.innerHTML = partialOut(posTotalsS());
    var btn = $("pos-pay-lbl"); if (btn) btn.textContent = payBtnLabel(posTotalsS());
  };

  var prevShopDocCashS = shopDocCashS;
  shopDocCashS = function(d){
    try {
      if (d && d.kind === "sale" && d.paid_amount != null){
        var total = Number(d.total || 0);
        return Math.min(Math.max(Number(d.paid_amount) || 0, 0), total);
      }
    } catch(e){}
    return prevShopDocCashS.apply(this, arguments);
  };


  window.posMenuOpenS = false;
  window.posMoreMenuS = function(){ window.posMenuOpenS = !window.posMenuOpenS; render(); };
  var prevPosSetView = posSetViewS;
  posSetViewS = function(v){ window.posMenuOpenS = false; return prevPosSetView.apply(this, arguments); };

  var prevShiftHtml = posShiftHtmlS;
  posShiftHtmlS = function(){ return prevShiftHtml.apply(this, arguments) + posRevHtmlS(); };

  var prevHome = homeHtml;
  homeHtml = function(){
    try {
      if (S && S.company && !isGoldCompany() && modulePosOnS()){
        if (!posLoadedS && !posLoadingS){
          try { loadPosDataS().then(function(){ try { if (screenName === "app" && tab === "home") render(); } catch(e){} }); } catch(e){}
        }
         
        if (isShopBizS() && !shopLoadedS && !shopLoadingS && !shopLoadErrS){
          try { loadShopDataS().then(function(){ try { if (screenName === "app" && tab === "home") render(); } catch(e){} }); } catch(e){}
        }
         
        if (!(demoFullS() && navLayoutS() !== "shop")) return dashHtml();
      }
    } catch(e){}
    return prevHome.apply(this, arguments);
  };
  window.shopDashHtmlS = dashHtml;
  window.shopDashGoS = dashGoS;
  window.shopDashSellS = dashSellS;
})();
