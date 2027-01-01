/* V602 — إيقاف/تشغيل سلايدر الترحيب.
   السلايدر بيتحرك لوحده كل 5.2 ثانية (wslTimer في app-theme-v458.js). ده بيضيف زرار
   «إيقاف/شغّل» جنب زرار اللغة، بيفضل محفوظ على الجهاز، وبيوقف أنيميشن المسح كمان. */
(function () {
  var KEY = 'inv-wsl-paused';
  var MS = 5200, timer = null, paused = false;
  function $(id) { return document.getElementById(id); }
  function reduced() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function idx() {
    var cards = document.querySelectorAll('#wsl-view .wsl-s');
    for (var i = 0; i < cards.length; i++) if (cards[i].className.indexOf('on') > -1) return i;
    return 0;
  }
  function label(btn, p) {
    if (!btn) return;
    btn.textContent = p ? '▶ شغّل' : '⏸ إيقاف';
    btn.setAttribute('aria-pressed', p ? 'true' : 'false');
    btn.setAttribute('aria-label', p ? 'تشغيل سلايدر الترحيب' : 'إيقاف سلايدر الترحيب');
  }
  function pause() {
    paused = true;
    try { window.wslStop && window.wslStop(); } catch (e) {}
    if (timer) { clearInterval(timer); timer = null; }
    var w = $('wsl'); if (w) w.className = 'wsl wsl-paused';
    label($('wsl-pause'), true);
  }
  function play() {
    paused = false;
    var w = $('wsl'); if (w) w.className = 'wsl';
    if (timer) clearInterval(timer);
    timer = setInterval(function () { try { window.wslGo && window.wslGo(idx() + 1); } catch (e) {} }, MS);
    label($('wsl-pause'), false);
  }
  window.wslToggle = function () {
    if (paused) { play(); try { localStorage.removeItem(KEY); } catch (e) {} }
    else { pause(); try { localStorage.setItem(KEY, '1'); } catch (e) {} }
  };
  function mount() {
    var top = document.querySelector('#wsl .wsl-top');
    if (!top || $('wsl-pause')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'wsl-pause'; b.className = 'wsl-pill wsl-pause';
    b.addEventListener('click', function (e) { try { e.preventDefault(); e.stopPropagation(); } catch (x) {} window.wslToggle(); });
    label(b, false);
    var lang = top.querySelector('.wsl-pill');
    if (lang && lang !== b) top.insertBefore(b, lang); else top.appendChild(b);
    var wantPause = false;
    try { wantPause = localStorage.getItem(KEY) === '1'; } catch (e) {}
    if (wantPause || reduced()) pause();
  }
  function boot() {
    mount();
    if ($('wsl-pause')) return;
    var n = 0, t = setInterval(function () {
      n++; mount();
      if ($('wsl-pause') || n > 240) clearInterval(t);
    }, 250);
    try {
      var mo = new MutationObserver(function () {
        if ($('wsl-pause')) { mo.disconnect(); return; }
        mount();
      });
      mo.observe(document.body, { childList: true, subtree: true });
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
