/* V533 — رقم النسخة في الفوتر يقرا من نفس مصدر الميتا (inventory-version) بدل ما يكون ثابت في الكور. */
(function () {
  function sync() {
    var meta = document.querySelector('meta[name="inventory-version"]');
    var v = meta && meta.getAttribute('content');
    if (!v) return;
    try { if (window.APP_VERSION !== v) window.APP_VERSION = v; } catch (e) { }
    try {
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
      var n, hits = [];
      while ((n = walker.nextNode())) {
        if (n.nodeValue && /V\d{3}\b/.test(n.nodeValue) && n.nodeValue.length < 80) hits.push(n);
      }
      hits.forEach(function (t) { t.nodeValue = t.nodeValue.replace(/V\d{3}\b/g, v); });
    } catch (e) { }
  }
  function start() {
    sync();
    setInterval(sync, 4000);
    new MutationObserver(function () { setTimeout(sync, 300); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
