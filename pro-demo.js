/* ============================================================
   Inventory Pro — وضع الديمو (pro.html?demo=1)
   • بيشتغل بس لما يكون فيه demo=1 في الـURL. أي فتح عادي بيفضل على التوكن.
   • بيقرا من نفس المخزن المحلي اللي التطبيق بيسجل فيه ديمو الشركة
     (localStorage["inv-local-db-v1"]) — مفيش أي صلاحية أعلى ولا service_role.
   • مش بيكتب أي حاجة في localStorage: التوكن الوهمي بيترد من الذاكرة بس،
     فلو حد عنده جلسة حقيقية ما بتتلمسش.
   ============================================================ */
(function () {
  var DEMO_ON = /[?&]demo=1\b/.test(location.search);
  if (!DEMO_ON) return;

  var LDB_KEY = 'inv-local-db-v1';
  var COMPANY = 777001;

  function tables() {
    try {
      var p = JSON.parse(localStorage.getItem(LDB_KEY) || 'null');
      return (p && p.tables) ? p.tables : {};
    } catch (e) { return {}; }
  }
  function rows(name) {
    var t = tables()[name];
    return Array.isArray(t) ? t : [];
  }
  function num(v) { var x = Number(v); return isFinite(x) ? x : 0; }

  /* التوكن الوهمي: من الذاكرة، مش مكتوب على القرص */
  var FAKE_SESSION = JSON.stringify({ token: 'demo-local', code: 'DEMO', memberId: COMPANY });
  var origGet = Storage.prototype.getItem;
  Storage.prototype.getItem = function (k) {
    var v = origGet.call(this, k);
    if (k === 'inv-session-token' && !v) return FAKE_SESSION;
    return v;
  };

  function whName(id) {
    var w = rows('warehouses').filter(function (x) { return String(x.id) === String(id); })[0];
    return w ? w.name : '—';
  }

  function products() {
    var out = rows('items').filter(function (i) { return i && i.is_stock_item !== 0; }).map(function (i) {
      var qty = num(i.book_qty);
      var reorder = num(i.min_qty);
      var cost = num(i.avg_cost) || num(i.cost_price);
      return {
        id: i.id,
        sku: i.sku || '',
        barcode: i.barcode || '',
        name: i.name || '',
        warehouse: whName(i.warehouse_id),
        warehouse_id: i.warehouse_id,
        qty: qty,
        reorder: reorder,
        status: qty <= 0 ? 'out' : (qty <= reorder ? 'low' : 'ok'),
        cost: cost,
        value: Math.round(qty * cost * 100) / 100,
        price: num(i.price)
      };
    });
    return out;
  }

  function proCtx() {
    return {
      company_id: COMPANY,
      can_cost: true,
      warehouses: rows('warehouses').map(function (w) { return { id: w.id, name: w.name, status: w.status }; })
    };
  }
  function proProducts(args) {
    var all = products();
    if (args && args.p_warehouse) all = all.filter(function (r) { return String(r.warehouse_id) === String(args.p_warehouse); });
    if (args && args.p_status) all = all.filter(function (r) { return r.status === args.p_status; });
    if (args && args.p_q) {
      var q = String(args.p_q).toLowerCase();
      all = all.filter(function (r) {
        return (r.name || '').toLowerCase().indexOf(q) >= 0 || (r.sku || '').toLowerCase().indexOf(q) >= 0 || (r.barcode || '').indexOf(q) >= 0;
      });
    }
    return all;
  }
  function proItem(args) {
    var id = args && args.p_item_id;
    var it = rows('items').filter(function (x) { return String(x.id) === String(id); })[0] || null;
    var moves = rows('stock_moves').filter(function (m) { return String(m.item_id) === String(id); });
    return { item: it, moves: moves };
  }
  function proUsers() {
    return {
      members: rows('members').map(function (m) { return { id: m.id, name: m.name, role: m.role, perms: m.perms || null }; }),
      roles: [],
      custom_roles: [],
      audit: [],
      can_manage: false
    };
  }

  /* جدول من المخزن المحلي، مع فلتر company_id وlimit لو موجودين */
  function tableRows(table, qs) {
    var list = rows(table).filter(function (r) { return r && (r.company_id == null || String(r.company_id) === String(COMPANY)); });
    var m = /company_id=eq\.([^&]+)/.exec(qs || '');
    if (m) list = list.filter(function (r) { return String(r.company_id) === decodeURIComponent(m[1]); });
    var lim = /limit=(\d+)/.exec(qs || '');
    if (lim) list = list.slice(0, Number(lim[1]));
    return list;
  }

  function json(body, status) {
    return new Response(JSON.stringify(body), { status: status || 200, headers: { 'Content-Type': 'application/json' } });
  }

  var origFetch = window.fetch;
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    if (url.indexOf('/rest/v1/') < 0) return origFetch.apply(this, arguments);
    var rpc = /\/rest\/v1\/rpc\/([a-z_0-9]+)/i.exec(url);
    if (rpc) {
      var fn = rpc[1];
      var body = {};
      try { body = JSON.parse((init && init.body) || '{}'); } catch (e) { }
      if (fn === 'pro_ctx') return Promise.resolve(json(proCtx()));
      if (fn === 'pro_products') return Promise.resolve(json(proProducts(body)));
      if (fn === 'pro_item') return Promise.resolve(json(proItem(body)));
      if (fn === 'pro_users') return Promise.resolve(json(proUsers()));
      return Promise.resolve(json({ message: 'وضع الديمو: الدالة ' + fn + ' مش متاحة هنا' }, 400));
    }
    var t = /\/rest\/v1\/([a-z_0-9]+)\?(.*)$/i.exec(url);
    if (t) return Promise.resolve(json(tableRows(t[1], t[2])));
    return origFetch.apply(this, arguments);
  };

  /* علامة صغيرة على الشاشة إن ده وضع ديمو */
  window.addEventListener('DOMContentLoaded', function () {
    var d = document.createElement('div');
    d.setAttribute('role', 'status');
    d.style.cssText = 'position:fixed;bottom:10px;left:10px;z-index:9999;background:#c2410c;color:#fff;font:600 12px/1.4 "IBM Plex Sans Arabic",system-ui;padding:6px 10px;border-radius:999px;box-shadow:0 6px 18px rgba(0,0,0,.18)';
    d.textContent = 'وضع تجريبي — بيانات الديمو على الجهاز ده بس';
    document.body.appendChild(d);
  });
})();
