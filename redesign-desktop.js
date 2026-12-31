/* V515 — المعاينة على الديسكتوب: كل شاشة بتاخد attribute عشان الـCSS يعرف يوزّعها في أعمدة،
   والقوايم بتاخد كلاس d-list (وعنوان القسم d-head) عشان تتقسم كروت في عمودين.
   الموبايل مش بيتأثر لأن كل الـCSS جوه media من 1100px. */
(function () {
  var body = document.getElementById('phone-body');
  if (!body) return;
  /* [رقم العنصر داخل .phone-scroll, هل أول عنصر جوه القايمة عنوان قسم؟] */
  var LISTS = {
    home: [[4, true]],
    inventory: [[3, false]],
    stocktaking: [[4, false]],
    stocktake_count: [[2, false]],
    accounts: [[4, true], [5, true], [6, true]]
  };

  function tag() {
    try {
      var scr = (typeof state !== 'undefined' && state.screen) ? state.screen : '';
      if (scr && body.dataset.screen !== scr) body.dataset.screen = scr;
      var scroll = body.querySelector('.phone-scroll');
      if (!scroll) return;
      var kids = scroll.children, i;
      for (i = 0; i < kids.length; i++) kids[i].classList.remove('d-list');
      (LISTS[scr] || []).forEach(function (cfg) {
        var el = kids[cfg[0] - 1];
        if (!el) return;
        el.classList.add('d-list');
        if (cfg[1] && el.firstElementChild) el.firstElementChild.classList.add('d-head');
      });
    } catch (e) {}
  }
  tag();
  new MutationObserver(tag).observe(body, { childList: true, subtree: true });
})();
