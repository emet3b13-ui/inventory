
 
(function(){
  "use strict";

   
  var offQ = [], revQ = [];
  function offKey(){ return "inv-offline-pos-" + (S && S.company ? S.company.id : 0); }
  function revKey(){ return "inv-offline-pos-review-" + (S && S.company ? S.company.id : 0); }
  function offLoad(){
    try { var r = localStorage.getItem(offKey()); var p = r ? JSON.parse(r) : []; offQ = Array.isArray(p) ? p : []; } catch(e){ offQ = []; }
    try { var r2 = localStorage.getItem(revKey()); var p2 = r2 ? JSON.parse(r2) : []; revQ = Array.isArray(p2) ? p2 : []; } catch(e){ revQ = []; }
  }
  function offSave(){ try { localStorage.setItem(offKey(), JSON.stringify(offQ)); } catch(e){} }
  function revSave(){ try { localStorage.setItem(revKey(), JSON.stringify(revQ)); } catch(e){} }
  function offCount(){ return offQ.length; }
  function revCount(){ return revQ.length; }
  function offAdd(inv){ offQ.push(inv); offSave(); }
  function revAdd(inv, why){
    inv.why = String(why || ""); inv.reviewed = false;
    revQ.push(inv); revSave();
  }
  function revClear(){
    revQ = revQ.filter(function(x){ return !x.reviewed; }); revSave();
  }
  window.posOffLoadS = offLoad;
  window.posOffCountS = offCount;
  window.posRevCountS = revCount;
  window.posRevClearS = revClear;

   
  var guard = null;       
  var guardBusy = false;
  function guardKey(){ return "inv-pos-guard-" + (S && S.company ? S.company.id : 0); }
  function guardProbe(){
    return new Promise(function(resolve){
      if (guard !== null) { resolve(guard); return; }
      if (guardBusy) { resolve(false); return; }
      guardBusy = true;
      if (LOCAL_DEMO) { guard = true; guardBusy = false; resolve(true); return; }
      var body = { p_till_id: -1, p_lines: [], p_pay_method: "cash", p_paid: 0, p_party_id: null,
        p_invoice_discount: 0, p_supervisor_id: null, p_supervisor_pin: null,
        p_client_ref: "probe-" + Date.now() };
      fetch(REST + "/rpc/pos_sale_v2", { method: "POST", headers: baseHeaders(), body: JSON.stringify(body) })
        .then(function(res){ return res.text().then(function(t){ return { status: res.status, text: t }; }); })
        .then(function(r){
           
          var missing = (r.status === 404 && /PGRST202/.test(r.text));
          guard = !missing; guardBusy = false;
          try { if (guard) localStorage.setItem(guardKey(), "1"); } catch(e){}
          resolve(guard);
        })
        .catch(function(){ guardBusy = false; resolve(false); });  
    });
  }
  function guardKnown(){ return guard === true; }
  window.posGuardCheckS = function(force){
    if (force) { guard = null; try { localStorage.removeItem(guardKey()); } catch(e){} }
    return guardProbe();
  };

   
  function salePayload(lines, opts){
    return {
      p_till_id: opts.tillId,
      p_lines: lines.map(function(l){ return { item_id: l.itemId, qty: Number(l.qty) || 0, price: Number(l.price) || 0, line_discount: Number(l.discount) || 0 }; }),
      p_pay_method: opts.payMethod,
      p_paid: Number(opts.paid) || 0,
      p_party_id: Number(opts.partyId) || null,
      p_invoice_discount: Number(opts.invDisc) || 0,
      p_supervisor_id: opts.supId || null,
      p_supervisor_pin: opts.supId ? opts.supPin : null
    };
  }
  function callSale(payload, clientRef){
    var args = payload;
    /* p_client_ref إجباري في الدالة الجديدة على السيرفر — قبل كده كان بيتبعت بس لو
       الفحص المخزّن قال إن الشكل الجديد موجود، فأول فاتورة في جلسة جديدة كانت بترجع
       «الدالة مش موجودة» والسيرفر ما بيسجّلش الفاتورة. */
    if (clientRef) { args = JSON.parse(JSON.stringify(payload)); args.p_client_ref = clientRef; }
    return sbRpc("pos_sale_v2", args);
  }
  window.posCallSaleS = callSale;

   
  function localReceipt(inv, res){
    return { seq: inv.temp_no, number: inv.temp_no, at: inv.at, tillName: inv.till_name, cashier: inv.cashier,
      lines: inv.lines.map(function(l){ return { name: l.name, qty: l.qty, price: l.price, discount: Number(l.discount) || 0 }; }),
      gross: inv.gross, disc: inv.disc, tax: inv.tax, total: inv.total,
      payMethod: inv.pay_method, paid: inv.paid_now, paidExact: false, hasPaid: true,
      change: inv.pay_method === "cash" ? posR2S(inv.paid_now - inv.total) : 0,
      soldOut: [], qr: "", pending: true, clientRef: inv.client_ref };
  }

   
  var flushing = false;
  function flushQueue(){
    if (flushing || !S) return Promise.resolve();
    offLoad();
    if (!offQ.length) { render(); return Promise.resolve(); }
    flushing = true;
    return guardProbe().then(function(ok){
      if (!ok) { flushing = false; render(); return; }
      var list = offQ.slice(), remaining = [], done = 0, firstErr = "";
      var chain = Promise.resolve();
      list.forEach(function(inv, i){
        chain = chain.then(function(){
          if (remaining.length) return;  
          return callSale(inv.payload, inv.client_ref).then(function(res){
            done++;
            /* الفاتورة اللي كانت متحفوظة على الجهاز بتاخد رقم السيرفر بعد الرفع */
            if (res && res.invoice_seq != null){
              inv.number = res.number || res.invoice_seq; inv.seq = res.invoice_seq; inv.synced = true;
              try {
                if (posReceiptS && posReceiptS.pending && posReceiptS.clientRef === inv.client_ref){
                  posReceiptS.seq = res.invoice_seq; posReceiptS.number = res.number || res.invoice_seq; posReceiptS.pending = false;
                }
              } catch(eR2){}
            }
          }).catch(function(e){
            if (isNetErr(e)) { remaining = list.slice(i); return; }
            revAdd(inv, (e && e.message) ? e.message : String(e));
          });
        });
      });
      return chain.then(function(){
        offQ = remaining; offSave();
        flushing = false;
        if (done > 0){
          setMsg(okMsg("🔄 اترفعت " + num(done) + " فاتورة كانت محفوظة على الجهاز"));
          posLoadedS = false;
          return loadPosDataS().catch(function(){}).then(function(){ render(); });
        }
        if (remaining.length) setMsg(errMsg(new Error("لسه " + num(remaining.length) + " فاتورة في الطابور — هتترفع أول ما النت يرجع")));
        render();
      });
    });
  }
  window.posOffFlushS = flushQueue;

   
  window.posOffBarHtmlS = function(){
    if (!flushing) offLoad();
    var n = offQ.length;
    if (!n && onlineNow) return "";
    var txt, bg, fg;
    if (!onlineNow){
      txt = "📴 بدون نت — البيع شغال" + (n ? " · " + num(n) + " فاتورة مستنية الرفع" : "");
      bg = "#b45309"; fg = "#fff";
    } else if (flushing){
      txt = "🔄 بيرفع " + num(n) + " فاتورة…";
      bg = "#b45309"; fg = "#fff";
    } else if (!guardKnown() && !LOCAL_DEMO){
      txt = "⏳ " + num(n) + " فاتورة مستنية — الحماية (client_ref) لسه متفعّلتش على السيرفر، مش هتترفع غير بعد ما تتشغّل. مفيش فاتورة هتتكرر قبل كده.";
      bg = "#b45309"; fg = "#fff";
    } else {
      txt = "⬆️ " + num(n) + " فاتورة مستنية الرفع";
      bg = "#b45309"; fg = "#fff";
    }
    return '<div style="background:' + bg + ';color:' + fg + ';border-radius:12px;padding:9px 12px;margin-bottom:10px;font-weight:800;font-size:13.5px;display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
      '<span style="flex:1;min-width:150px">' + esc(txt) + '</span>' +
      (n && onlineNow ? '<button type="button" onclick="posOffFlushS()" style="border:0;border-radius:9px;padding:7px 11px;font-family:inherit;font-weight:800;cursor:pointer">🔄 ارفع دلوقتي</button>' : "") +
      (n && !guardKnown() && !LOCAL_DEMO && onlineNow ? '<button type="button" onclick="posGuardCheckS(true).then(function(){render();})" style="border:0;border-radius:9px;padding:7px 11px;font-family:inherit;font-weight:800;cursor:pointer">🔁 افحص تاني</button>' : "") +
      '</div>';
  };

   
  window.posRevHtmlS = function(){
    if (!flushing) offLoad();
    if (!revQ.length) return "";
    return '<div class="card" style="border:2px solid var(--danger);margin-top:10px">' +
      '<div class="rowflex"><b style="flex:1">⚠️ فواتير محتاجة مراجعة (' + num(revQ.length) + ')</b>' +
      '<button type="button" class="ghost" onclick="posRevClearS();render()">مسح اللي اتراجع</button></div>' +
      '<p class="small mut" style="margin:6px 0">دي فواتير اترفضت من السيرفر بخطأ منطقي (رصيد مش كفاية، وردية مقفولة…) ومش هتترفع لوحدها. الكاشير بيشوفها هنا والمشرف يراجعها ويعيد تسجيلها.</p>' +
      revQ.map(function(inv, i){
        return '<div style="border-top:1px solid var(--border);padding:8px 0">' +
          '<div class="rowflex"><b>' + esc(inv.temp_no) + '</b><span class="small mut">' + esc(fmtDT(inv.at)) + ' · ' + esc(inv.cashier || "") + '</span><span class="spacer"></span><b>' + money(inv.total) + '</b></div>' +
          '<div class="small" style="color:var(--danger);margin-top:3px">' + esc(inv.why || "") + '</div>' +
          '<div class="small mut">' + inv.lines.map(function(l){ return esc(l.name) + " × " + num(l.qty); }).join(" · ") + '</div>' +
          '<div class="rowflex" style="margin-top:6px;gap:6px"><button type="button" class="ghost" onclick="posRevRetryS(' + i + ')">🔄 جرّب ترفعها تاني</button>' +
          '<button type="button" class="ghost" onclick="posRevDropS(' + i + ')">🗑️ شيلها من القائمة</button></div>' +
          '</div>';
      }).join("") + '</div>';
  };
  window.posRevRetryS = function(i){
    offLoad();
    var inv = revQ[i]; if (!inv) return;
    revQ.splice(i, 1); revSave();
    offAdd(inv); offSave();
    flushQueue();
  };
  window.posRevDropS = function(i){
    offLoad();
    revQ.splice(i, 1); revSave(); render();
  };

   
  /* رسالة الكاشير: بيفضل يبان في شريط فوق + توست، عشان أي رفض يبان وميبقاش سكوت */
  function posSayS(t){
    try { setMsg(errMsg(new Error(String(t || "")))); } catch(e){}
    try { showToastS(String(t || "")); } catch(e2){}
  }
  window.posSayS = posSayS;

  var prevPosPayS = posPayS;
  posPayS = async function(){
    var till = posTillByIdS(posTillIdS);
    var shift = till ? posOpenShiftForTillS(till.id) : null;
    if (!till || !shift){ setMsg(errMsg(new Error("مفيش وردية مفتوحة على الدرج ده — افتح الوردية الأول"))); return; }
    if (!posCartS.length) return;
    var t = posTotalsS();
    var typed = Number(posPaidS) || 0;
    var paid = typed > 0 ? posR2S(typed) : t.total;
    if (paid > t.total + 0.005){ setMsg(errMsg(new Error("المدفوع أكبر من الإجمالي — قلّل المبلغ أو رجّع الباقي للعميل"))); return; }
    var remainder = posR2S(t.total - paid);
    var partyId = Number(posPartyIdS) || 0;
    if (remainder > 0.005 && !partyId){
      setMsg(errMsg(new Error("فاضل " + money(remainder) + " آجل — اختار العميل الأول من زرار «👤 عميل» جنب الإجمالي")));
      return;
    }
    if (remainder > 0.005 && !guardKnown() && !LOCAL_DEMO){
      /* الشكل الجديد للسيرفر لسه ما اتأكدش في الجلسة دي — بنفحصه دلوقتي بدل ما نرفض،
         ولو مش موجود بنقولها بصراحة من غير أي اسم ملف أو دالة. */
      await posGuardCheckS(false);
      if (!guardKnown()){
        posSayS("الدفع الجزئي مش جاهز على السيرفر دلوقتي — الفاتورة ما اتحفظتش. جرّب تحدّث الصفحة، أو سجّل الفاتورة كاش كاملة. لو المشكلة كمّلت كلّم الدعم.");
        return;
      }
    }
    var supId = Number(posSupIdS) || null;
    var snapshot = posCartS.map(function(l){ return { name: l.name, qty: l.qty, price: l.price, discount: Number(l.discount) || 0 }; });
    var clientRef = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : ("cr-" + Date.now() + "-" + Math.floor(Math.random() * 1e6));
    var payload = salePayload(posCartS, {
      tillId: till.id, payMethod: posPayMethodS, paid: paid, partyId: partyId,
      invDisc: t.invDisc, supId: supId, supPin: posSupPinS
    });
    function clearCart(){
      posCartS = []; posPaidS = ""; posInvDiscS = ""; posSupPinS = ""; posPartyIdS = 0;
    }
    function offlineSave(err){
      offLoad();
      var n = offQ.length + 1;
      var inv = {
        client_ref: clientRef, at: Date.now(), temp_no: "OFF-" + n,
        till_id: till.id, till_name: till.name, shift_id: shift.id,
        lines: snapshot.map(function(l, i){ return { item_id: posCartS[i] ? posCartS[i].itemId : null, name: l.name, qty: l.qty, price: l.price, discount: l.discount }; }),
        pay_method: posPayMethodS, paid_now: paid, party_id: partyId || null,
        invoice_discount: t.invDisc, supervisor_id: supId, cashier: me ? me.name : "",
        gross: t.gross, disc: t.disc, tax: t.tax, total: t.total,
        payload: payload
      };
      offAdd(inv);
       
      inv.lines.forEach(function(l){
        for (var i = 0; i < S.items.length; i++){ if (Number(S.items[i].id) === Number(l.item_id)){ S.items[i].book_qty = posR2S((Number(S.items[i].book_qty) || 0) - (Number(l.qty) || 0)); break; } }
      });
      posReceiptS = localReceipt(inv, null);
      clearCart();
      setMsg(okMsg((err ? "⚠️ السيرفر ماردّش — " : "📴 مفيش نت — ") + "الفاتورة " + inv.temp_no + " اتحفظت على الجهاز وهتترفع لوحدها أول ما النت يرجع (" + num(offQ.length) + " في الطابور)"));
      render();
      posPrintReceiptS();
    }
    if (!onlineNow){ offlineSave(false); return; }
    try {
      var res = await callSale(payload, clientRef);
      if (!res || res.invoice_seq == null){
        posSayS("السيرفر مارجّعش رقم فاتورة — الفاتورة ما اتحفظتش. جرّب تاني، ولو اتكرر كلّم الدعم.");
        return;
      }
      var paidAmt = paid;
      posReceiptS = { seq: res.invoice_seq, number: res.number, at: Date.now(), tillName: till.name, cashier: me ? me.name : "",
        lines: snapshot, gross: t.gross, disc: Number(res.discount_total) || 0, tax: Number(res.tax_total) || 0, total: Number(res.total) || 0,
        payMethod: posPayMethodS, paid: paidAmt, paidExact: remainder <= 0.005, hasPaid: true,
        change: posPayMethodS === "cash" ? posR2S(paidAmt - Number(res.total)) : 0,
        creditLeft: remainder > 0.005 ? remainder : 0,
        soldOut: res.sold_out_of_stock || [], qr: "" };
      clearCart();
      setMsg(okMsg("✅ اتحفظت الفاتورة رقم " + res.invoice_seq + " واتخصم رصيدها من المخزن" +
        (remainder > 0.005 ? " — مدفوع " + money(paid) + " وفاضل " + money(remainder) + " آجل على العميل" : "") +
        ((res.sold_out_of_stock || []).length ? " — ⚠️ اتباع من غير رصيد: " + res.sold_out_of_stock.join("، ") : "")));
      if (window.QRCodeGen && QRCodeGen.toDataURL){
        var qrText = "فاتورة " + posReceiptS.seq + " | " + new Date(posReceiptS.at).toISOString() + " | الإجمالي " + posReceiptS.total + " ج";
        try { posReceiptS.qr = await QRCodeGen.toDataURL(qrText, { width: 220, margin: 2, errorCorrectionLevel: "M" }); } catch(e){}
      }
      posLoadedS = false; await loadPosDataS(); render();
      posPrintReceiptS();
    } catch(e){
      if (isNetErr(e) || !onlineNow){ offlineSave(true); return; }
      setMsg(errMsg(e));
    }
  };

   
  var prevPosCloseShiftS = posCloseShiftS;
  posCloseShiftS = async function(shiftId){
    offLoad();
    if (offQ.length){
      setMsg(errMsg(new Error("فيه " + num(offQ.length) + " فاتورة لسه في طابور الرفع — ارفعهم الأول (زرار «ارفع دلوقتي» فوق شاشة البيع) وبعدين اقفل الوردية")));
      return;
    }
    return prevPosCloseShiftS.apply(this, arguments);
  };

   
  var prevPosShiftLiveS = posShiftLiveS;
  posShiftLiveS = function(shift){
    var out = prevPosShiftLiveS.apply(this, arguments);
    try {
      var docs = posDocsS.filter(function(d){ return Number(d.pos_shift_id) === Number(shift.id) && !d.voided_at && d.status !== "voided" && d.kind === "sale"; });
      var cash = 0, credit = 0;
      /* نفس حساب السيرفر وقت التقفيل بالحرف: الكاش = فواتير الكاش بكاملها،
         والآجل = فواتير الآجل بكاملها. قبل كده المدفوع من فاتورة آجل كان بيتحسب كاش
         هنا، فالشاشة كانت تقول «متوقع ٦٥٠» والتقفيل يقول ٦٠٠. */
      docs.forEach(function(d){
        var m = posDocMethodS(d), total = Number(d.total || 0);
        if (m === "cash") cash += total;
        else if (m === "credit") credit += total;
      });
       
      var nonCashCard = out.card, nonCashTransfer = out.transfer;
      out.cash = posR2S(cash);
      out.credit = posR2S(credit);
      out.card = nonCashCard; out.transfer = nonCashTransfer;
      out.expected = posR2S(Number(shift.opening_cash || 0) + cash - Number(out.returnsCash || 0) - Number(out.expenses || 0) + Number(out.deposits || 0) - Number(out.withdrawals || 0));
    } catch(e){}
    return out;
  };
  var prevPosPartyBalanceS = posPartyBalanceS;
  posPartyBalanceS = function(p){
    try {
      if (shopLoadedS && typeof shopBalanceS === "function") return shopBalanceS(p);
      var bal = Number(p.opening_balance) || 0;
      posDocsS.forEach(function(d){
        if (Number(d.party_id) !== Number(p.id) || d.voided_at || d.status === "voided") return;
        var total = Number(d.total) || 0;
        if (d.kind === "sale"){
          var m = posDocMethodS(d);
          var paidPart = (d.paid_amount == null) ? (m === "credit" ? 0 : total) : Math.min(Math.max(Number(d.paid_amount) || 0, 0), total);
          bal += (total - paidPart);
        } else if (d.kind === "return") bal -= total;
      });
      return posR2S(bal);
    } catch(e){ return prevPosPartyBalanceS.apply(this, arguments); }
  };

   
  window.addEventListener("online", function(){ try { offLoad(); if (offQ.length) flushQueue(); } catch(e){} });
  setInterval(function(){
    try { if (!S) return; offLoad(); if (offQ.length && onlineNow && !flushing) flushQueue(); } catch(e){}
  }, 60000);

   
  window.__v188 = { offLoad: offLoad, offSave: offSave, offQ: function(){ return offQ; }, revQ: function(){ return revQ; }, flush: flushQueue, guardProbe: guardProbe, guardKnown: guardKnown, salePayload: salePayload };
})();
