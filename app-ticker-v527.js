/* ============================================================
   V527 — شريط الأخبار في الهيدر: ٣ رسائل بس من بيانات العدّ الحقيقية،
   بيلف بينهم واحدة واحدة. مفيش رقم مخترع: أي حساب مش متاح بيقول «مش متاح لسه».
   القيم المالية بتحترم canSeeMoney().
   ============================================================ */
(function () {
  var IDX = 0, MSG = [], timer = null;

  function costOf(i) {
    var c = [i.cost, i.avg_cost, i.avg_cost_moving, i.unit_cost, i.avgCost, i.cost_price];
    for (var k = 0; k < c.length; k++) if (c[k] != null && isFinite(Number(c[k])) && Number(c[k]) > 0) return Number(c[k]);
    return null;
  }
  function money(v) { try { return fmtMoney(Math.round(v)) } catch (e) { return Math.round(v) + ' ج' } }
  function n(v) { try { return num(v) } catch (e) { return String(v) } }

  function compute() {
    var out = [];
    var items = [], counted = [], total = 0;
    try { items = scopedItems().filter(function (i) { return 'found_skip' !== i.origin }); } catch (e) { items = []; }
    total = items.length;
    counted = items.filter(function (i) { return null != i.counted_qty; });

    var varQty = 0, varVal = 0, valKnown = false, conflicts = 0, dual = 0;
    counted.forEach(function (i) {
      var d = Number(i.counted_qty) - Number(i.book_qty || 0);
      varQty += d;
      var c = costOf(i);
      if (c != null) { varVal += d * c; valKnown = true; }
    });
    items.forEach(function (i) { try { if (itemHasConflict(i)) conflicts++; } catch (e) { } });
    try { dual = dualAwaitRowsS(dualRowsS()).length; } catch (e) { dual = 0; }

    var moneyOK = false;
    try { moneyOK = !!canSeeMoney(); } catch (e) { moneyOK = false; }

    /* 1) العجز والزيادة */
    if (!counted.length) out.push('⚖️ العجز والزيادة: لسه مفيش أصناف اتعدّت');
    else {
      var sign = varQty > 0 ? 'زيادة' : varQty < 0 ? 'عجز' : 'مطابق';
      var s = '⚖️ ' + sign + ': ' + n(Math.abs(varQty)) + ' وحدة';
      if (moneyOK && valKnown) s += ' · ' + money(Math.abs(varVal));
      else if (!moneyOK) s += ' · المبالغ مخفية لحسابك';
      out.push(s);
    }

    /* 2) المشكلة والحل */
    if (conflicts > 0) out.push('⚖️ ' + n(conflicts) + ' صنف عدّاتهم متعارضة — افتح «تحليل الفروقات» واحسمهم');
    else if (dual > 0) out.push('🔂 ' + n(dual) + ' صنف مستني عدّاد تاني — «قايمة العدّ المزدوج» فيها الحل');
    else if (total - counted.length > 0) out.push('⏳ باقي ' + n(total - counted.length) + ' صنف ما اتعدّوش — كمّل من شاشة العدّ');
    else out.push('✅ مفيش مشاكل واقفة — كل الأصناف اتعدّت');

    /* 3) المتوقع */
    var first = null, last = null;
    counted.forEach(function (i) {
      var t = Number(i.counted_at || 0);
      if (t > 0) { if (!first || t < first) first = t; if (!last || t > last) last = t; }
    });
    var mins = first && last ? (last - first) / 60000 : 0;
    var left = total - counted.length;
    if (counted.length < 3 || !mins || mins <= 0) out.push('📈 المتوقع: مش متاح لسه — محتاج عدّ أكتر');
    else {
      var rate = counted.length / mins;
      var eta = left > 0 ? Math.ceil(left / rate) : 0;
      var s2 = '📈 المتوقع: ';
      if (left <= 0) s2 += 'العدّ خلص';
      else s2 += 'بالمعدل الحالي (' + n(Math.round(rate * 60)) + ' صنف/ساعة) فاضل ~' + n(eta) + ' دقيقة';
      out.push(s2);
    }
    return out;
  }

  function render() {
    var bar = document.getElementById('ticker-v527');
    if (!bar) return;
    MSG = compute();
    bar.innerHTML = MSG.map(function (t, i) {
      return '<span class="tk-msg' + (i === IDX % MSG.length ? ' on' : '') + '">' + t + '</span>';
    }).join('');
  }

  function mount() {
    var tick = document.querySelector('.ticker');
    if (!tick) return;
    tick.style.setProperty('display', 'block', 'important');
    tick.style.setProperty('min-height', '34px', 'important');
    var old = tick.querySelector('.track');
    if (old) old.style.display = 'none';
    var bar = tick.querySelector('#ticker-v527');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'ticker-v527';
      tick.appendChild(bar);
      render();
      IDX = 0;
    }
  }

  function start() {
    mount();
    render();
    clearInterval(timer);
    timer = setInterval(function () {
      mount();
      if (!MSG.length) { render(); return; }
      IDX = (IDX + 1) % MSG.length;
      var bar = document.getElementById('ticker-v527');
      if (!bar) { render(); return; }
      var els = bar.querySelectorAll('.tk-msg');
      if (els.length !== MSG.length) { render(); return; }
      for (var i = 0; i < els.length; i++) els[i].classList.toggle('on', i === IDX);
    }, 6000);
    new MutationObserver(function () { if (!document.getElementById('ticker-v527')) { mount(); render(); } })
      .observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
