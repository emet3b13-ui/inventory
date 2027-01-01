/* V575 — العمود اليمين: كل الموديولات ظاهرة. عرض بس: الفتح بيتم بزرار القائمة الأصلي،
   فالصلاحيات والتفعيل زي ما هما. اللي مش مفتوح بيظهر بحالته ومش بيتداس. */
(function () {
  'use strict';
  var NAV_ID = { shop: 'shop:home', shopsale: 'shop:sale', shopbuy: 'shop:buy', shopaccounts: 'shop:accounts', shopclose: 'shop:close', shopparts: 'shop:parts', gold_portal: 'gold:goldportal', company_portal: 'coportal' };

  function status(m, api) {
    if (m.ready === 'in_development') return 'قريبًا';
    var on = (m.screens || []).some(function (s) { return api.screenAllowed(s); });
    return on ? 'مش متاح لحسابك' : 'مش مفعّل';
  }

  function build(box, inDrawer) {
    var api = window.InventoryModules;
    if (!api || !api.CATALOG || typeof navSecsS !== 'function') return;
    var open = {};
    navSecsS().forEach(function (sec) { sec.ids.forEach(function (id) { open[id] = 1; }); });
    var wrap = document.createElement('div');
    wrap.className = 'allmods';
    var h = document.createElement('div');
    h.className = 'allmods-h';
    h.textContent = 'كل الموديولات';
    wrap.appendChild(h);
    Object.keys(api.CATALOG).forEach(function (key) {
      if (key === 'core') return;
      var m = api.CATALOG[key], target = '';
      (m.screens || []).some(function (s) { var id = NAV_ID[s] || s; if (open[id]) target = id; return !!target; });
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'allmods-row' + (target ? '' : ' off');
      var n = document.createElement('span');
      n.textContent = m.name;
      b.appendChild(n);
      if (target) {
        b.onclick = function () { goNav(target, inDrawer); };
      } else {
        b.disabled = true;
        var t = document.createElement('small');
        t.textContent = status(m, api);
        b.appendChild(t);
      }
      wrap.appendChild(b);
    });
    box.appendChild(wrap);
  }

  /* نفس كود الضغطة اللي القائمة الأصلية بتستخدمه */
  function goNav(id) {
    if (typeof navItemClickS !== 'function') return;
    var b = document.createElement('button');
    b.setAttribute('onclick', navItemClickS(id).replace(/&#39;/g, "'"));
    b.hidden = true;
    document.body.appendChild(b);
    b.click();
    b.remove();
  }

  /* «دفتر الأستاذ» كان بيظهر باسمه الداخلي acct */
  try { if (typeof NAV_NAMES_S === 'object' && !NAV_NAMES_S.acct) NAV_NAMES_S.acct = 'دفتر الأستاذ'; } catch (e) { }

  function tick() {
    var boxes = document.querySelectorAll('.drawer-nav, .nv-side .nv-list');
    for (var i = 0; i < boxes.length; i++) {
      if (!boxes[i].querySelector('.allmods')) {
        try { build(boxes[i], boxes[i].classList.contains('drawer-nav')); } catch (e) { }
      }
    }
  }
  new MutationObserver(tick).observe(document.documentElement, { childList: true, subtree: true });
  tick();
})();
