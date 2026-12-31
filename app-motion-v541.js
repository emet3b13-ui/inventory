/* V541 — عدّاد الأرقام الكبيرة في الرئيسية بس. بيقف لوحده بعد نص ثانية. */
(function () {
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { }
  if (reduce) return;

  var running = false;
  function numOf(txt) {
    var m = String(txt).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).match(/-?[\d,]+(\.\d+)?/);
    if (!m) return null;
    var v = parseFloat(m[0].replace(/,/g, ''));
    return isFinite(v) ? v : null;
  }
  function fmt(v, decimals) {
    var s = decimals ? v.toFixed(decimals) : String(Math.round(v));
    var parts = s.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  }
  function countUp(el, target, decimals, suffix) {
    var start = performance.now(), dur = 520;
    function step(now) {
      var t = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = fmt(target * eased, decimals) + suffix;
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = fmt(target, decimals) + suffix;
    }
    requestAnimationFrame(step);
  }
  var ckpDone = false;
  function countCockpit() {
    if (ckpDone) return;
    var ck = document.getElementById('ckp-v558');
    if (!ck) return;
    if (ck.classList.contains('ckp-mv-done')) { ckpDone = true; return; }
    var v0 = document.getElementById('view');
    if (v0 && v0.querySelector('.pos-v531, .cm-top, .count-v532')) { ckpDone = true; return; }
    var big = ck.querySelector('.ckp-big');
    var minis = Array.prototype.slice.call(ck.querySelectorAll('.ckp-mini b'));
    var nodes = (big ? [big] : []).concat(minis).slice(0, 5);
    if (!nodes.length) return;
    ckpDone = true;
    nodes.forEach(function (el, i) {
      var raw = (el.textContent || '').trim();
      var val = numOf(raw);
      if (val == null || Math.abs(val) < 1) return;
      var m = raw.match(/([\d٠-٩][\d٠-٩,]*\.\d+)/);
      var decimals = m ? m[1].split('.')[1].length : 0;
      setTimeout(function () {
        try { el.setAttribute('data-mv-final', fmt(val, decimals)); } catch (e) { }
        countUp(el, val, decimals, '');
      }, i * 40);
    });
  }
  function run() {
    countCockpit();
    if (running) return;
    var v = document.getElementById('view');
    if (!v || !v.querySelector('.home-hero')) return;
    /* شاشات العد والكاشير ممنوعة من أي حركة */
    if (v.querySelector('.pos-v531, .cm-top, .count-v532')) return;
    var nodes = Array.from(v.querySelectorAll('.home-hero *')).filter(function (e) {
      return e.children.length === 0 && /[\d٠-٩]/.test(e.textContent || '') && (e.textContent || '').trim().length <= 14;
    }).slice(0, 6);
    if (!nodes.length) return;
    running = true;
    nodes.forEach(function (el) {
      var raw = el.textContent.trim();
      var val = numOf(raw);
      if (val == null || Math.abs(val) < 1) return;
      var m = raw.match(/([\d٠-٩][\d٠-٩,]*\.\d+)/);
      var decimals = m ? m[1].split('.')[1].length : 0;
      var suffix = /ج\s*$/.test(raw) ? ' ج' : '';
      var target = val;
      try { el.setAttribute('data-mv-final', fmt(target, decimals)); } catch (e) { }
      var before = el.textContent;
      countUp(el, target, decimals, suffix);
      setTimeout(function () { if (el.textContent.length > 40) el.textContent = before; }, 900);
    });
    setTimeout(function () { running = false; }, 900);
  }
  function tick() { try { run(); } catch (e) { } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tick); else tick();
  document.addEventListener('click', function () { setTimeout(tick, 500); }, true);
  new MutationObserver(function () { setTimeout(tick, 260); }).observe(document.body, { childList: true, subtree: true });
})();
