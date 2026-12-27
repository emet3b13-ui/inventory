/* Inventory Pro — المرحلة ١
   شاشات جديدة بالكامل في صفحة مستقلة (pro.html). مفيش أي تعديل على index.html
   ولا على أي شاشة شغالة. القراءة كلها عن طريق دوال `pro_*` المربوطة بالجلسة
   والشركة، فمحل ما بيشوفش محل تاني. */
(function () {
  "use strict";
  var CFG = window.INVENTORY_CONFIG || {};
  var ST = { ctx: null, view: "dash", items: [], q: "", wh: "", status: "", item: null, draft: [], busy: 0, err: "", online: navigator.onLine };

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function n(v) { var x = Number(v); return isFinite(x) ? x.toLocaleString("en-US", { maximumFractionDigits: 2 }) : "—"; }
  function eg(v) { return v == null ? "—" : n(v) + " ج"; }

  function sess() {
    try { return JSON.parse(localStorage.getItem("inv-session-token") || "{}") || {}; } catch (e) { return {}; }
  }
  function rpc(fn, args) {
    var s = sess();
    if (!s.token) return Promise.reject(new Error("سجّل دخولك من التطبيق الأول — الصفحه دي بتقرا جلستك من هناك"));
    var h = { "Content-Type": "application/json", apikey: CFG.SUPABASE_ANON_KEY, Authorization: "Bearer " + CFG.SUPABASE_ANON_KEY };
    if (s.code) h["x-company-code"] = s.code;
    h["x-member-token"] = s.token;
    if (s.memberId) h["x-member-id"] = String(s.memberId);
    return fetch(CFG.SUPABASE_URL + "/rest/v1/rpc/" + fn, { method: "POST", headers: h, body: JSON.stringify(args || {}) })
      .then(function (r) { return r.text().then(function (t) { if (!r.ok) throw new Error((JSON.parse(t || "{}").message) || ("خطأ " + r.status)); return t ? JSON.parse(t) : null; }); });
  }

  /* ---------- المسودة المحلية (مسح) ---------- */
  var DK = "pro:draft";
  function draftLoad() { try { ST.draft = JSON.parse(localStorage.getItem(DK) || "[]") || []; } catch (e) { ST.draft = []; } }
  function draftSave() { try { localStorage.setItem(DK, JSON.stringify(ST.draft)); } catch (e) {} }
  function draftAdd(row, qty) {
    var i = -1;
    for (var k = 0; k < ST.draft.length; k++) if (ST.draft[k].id === row.id) i = k;
    var rec = { id: row.id, name: row.name, sku: row.sku, warehouse: row.warehouse, server: Number(row.qty) || 0, counted: Number(qty) || 0, at: Date.now() };
    if (i >= 0) ST.draft[i] = rec; else ST.draft.push(rec);
    draftSave();
  }

  /* ---------- الرسم ---------- */
  function shell(body) {
    var side = [["dash", "لوحة التحكم"], ["products", "الأصناف"], ["scan", "الجرد بالمسح"]];
    return '<div class="pro-shell">' +
      '<aside class="pro-side"><h1>Inventory Pro</h1>' + side.map(function (x) {
        return '<button class="' + (ST.view === x[0] ? "on" : "") + '" onclick="ProUI.go(\'' + x[0] + '\')">' + x[1] + '</button>';
      }).join("") + '</aside>' +
      '<main class="pro-main">' + body + '</main>' +
      '<nav class="pro-nav">' + side.map(function (x) {
        return '<button class="' + (ST.view === x[0] ? "on" : "") + '" onclick="ProUI.go(\'' + x[0] + '\')">' + x[1] + '</button>';
      }).join("") + '</nav></div>';
  }
  function top(title, extra) {
    return '<div class="pro-top"><h2>' + title + '</h2>' + (extra || "") +
      '<button class="pro-btn ghost" onclick="ProUI.theme()">' + (document.documentElement.getAttribute("data-pro-theme") === "pro" ? "ثيم الهوية" : "الثيم الأخضر") + '</button></div>';
  }
  function errBox() { return ST.err ? '<div class="pro-err">' + esc(ST.err) + '</div>' : ""; }

  function viewDash() {
    var rows = ST.items, total = 0, low = 0, out = 0, haveCost = ST.ctx && ST.ctx.can_cost;
    rows.forEach(function (r) {
      if (r.value != null) total += Number(r.value) || 0;
      if (r.status === "low") low++;
      if (r.status === "out") out++;
    });
    var inOut = ST.draft.length;
    var body = top("لوحة التحكم", '<button class="pro-btn" onclick="ProUI.go(\'scan\')">ابدأ الجرد بالمسح</button>') + errBox() +
      '<div class="pro-kpis">' +
        '<div class="pro-kpi"><span>قيمة المخزون</span><b class="pro-num">' + (haveCost ? eg(total) : "مخفي عن دورك") + '</b></div>' +
        '<div class="pro-kpi"><span>أصناف منخفضة</span><b class="pro-num">' + n(low) + '</b></div>' +
        '<div class="pro-kpi"><span>أصناف نافدة</span><b class="pro-num">' + n(out) + '</b></div>' +
        '<div class="pro-kpi"><span>مسودات الجرد</span><b class="pro-num">' + n(inOut) + '</b></div>' +
      '</div>' +
      '<div class="pro-card" style="margin-top:12px"><b>أول ١٠ أصناف محتاجة انتباه</b>' +
        (rows.filter(function (r) { return r.status !== "ok"; }).slice(0, 10).map(function (r) {
          return '<div class="pro-row"><span>' + esc(r.name) + ' <span class="pro-mut">· ' + esc(r.warehouse || "") + '</span></span>' +
            '<span class="pro-badge ' + (r.status === "out" ? "pro-bad" : "pro-warn") + '">' + (Number(r.qty) < 0 ? "رصيد بالسالب" : r.status === "out" ? "نافد" : "منخفض") + ' <bdi class="pro-num">' + n(r.qty) + '</bdi></span></div>';
        }).join("") || '<div class="pro-empty">مفيش أصناف محتاجة انتباه — كل الأصناف فوق حد إعادة الطلب.</div>') +
      '</div>' +
      '<p class="pro-mut" style="font-size:12px;margin-top:8px">كل رقم فوق من أرصدة الأصناف نفسها (الكمية × متوسط التكلفة) — مفيش رقم محسوب هنا. الرسم الشهري وتنبيهات إعادة الطلب بيوصلوا بعد ما تتراكم حركات.</p>';
    return shell(body);
  }

  function viewProducts() {
    var body = top("الأصناف", '<button class="pro-btn" onclick="ProUI.reload()">تحديث</button>') + errBox() +
      '<div class="pro-filters">' +
        '<input class="pro-input" style="flex:1;min-width:180px" placeholder="دوّر بالاسم أو SKU أو الباركود" value="' + esc(ST.q) + '" oninput="ProUI.setQ(this.value)">' +
        '<select onchange="ProUI.setWh(this.value)"><option value="">كل المخازن</option>' + (ST.ctx.warehouses || []).map(function (w) {
          return '<option value="' + w.id + '"' + (String(ST.wh) === String(w.id) ? " selected" : "") + '>' + esc(w.name) + '</option>';
        }).join("") + '</select>' +
        '<select onchange="ProUI.setStatus(this.value)">' +
          ["", "ok", "low", "out"].map(function (s) {
            var lbl = s === "" ? "كل الحالات" : s === "ok" ? "متاح" : s === "low" ? "منخفض" : "نافد";
            return '<option value="' + s + '"' + (ST.status === s ? " selected" : "") + '>' + lbl + '</option>';
          }).join("") + '</select>' +
      '</div>' +
      '<div class="pro-wrap"><table class="pro-tbl"><thead><tr><th>الصنف</th><th>SKU</th><th>المخزن</th><th>الكمية</th><th>حد الطلب</th>' +
        (ST.ctx.can_cost ? '<th>التكلفة</th><th>القيمة</th>' : "") + '<th>الحالة</th></tr></thead><tbody>' +
        (ST.items.map(function (r) {
          return '<tr onclick="ProUI.openItem(' + r.id + ')" style="cursor:pointer"><td>' + esc(r.name) + '</td><td class="pro-num">' + esc(r.sku || "—") + '</td><td>' + esc(r.warehouse || "—") + '</td>' +
            '<td class="pro-num">' + n(r.qty) + '</td><td class="pro-num">' + n(r.reorder) + '</td>' +
            (ST.ctx.can_cost ? '<td class="pro-num">' + eg(r.cost) + '</td><td class="pro-num">' + eg(r.value) + '</td>' : "") +
            '<td><span class="pro-badge ' + (r.status === "out" ? "pro-bad" : r.status === "low" ? "pro-warn" : "pro-ok") + '">' + (Number(r.qty) < 0 ? "سالب" : r.status === "out" ? "نافد" : r.status === "low" ? "منخفض" : "متاح") + '</span></td></tr>';
        }).join("") || '<tr><td colspan="8"><div class="pro-empty">مفيش أصناف مطابقة للفلتر ده.</div></td></tr>') +
      '</tbody></table></div>' +
      '<p class="pro-mut" style="font-size:12px;margin-top:8px">التكلفة والقيمة بيظهروا حسب صلاحية العضو — أمين المخزن ما بيشوفهمش.</p>';
    return shell(body);
  }

  function viewItem() {
    var it = ST.item;
    if (!it) return shell(top("كارت الصنف") + '<div class="pro-empty">اختار صنف من جدول الأصناف.</div>');
    var body = top("كارت الصنف", '<button class="pro-btn ghost" onclick="ProUI.go(\'products\')">رجوع</button>') +
      '<div class="pro-card"><b style="font-size:18px">' + esc(it.name) + '</b>' +
        '<p class="pro-mut" style="margin:6px 0"><bdi class="pro-num">' + esc(it.sku || "—") + '</bdi> · باركود <bdi class="pro-num">' + esc(it.barcode || "—") + '</bdi></p>' +
        '<div class="pro-row"><span>الرصيد في ' + esc(it.warehouse || "") + '</span><b class="pro-num">' + n(it.qty) + ' ' + esc(it.unit || "") + '</b></div>' +
        '<div class="pro-row"><span>حد إعادة الطلب</span><b class="pro-num">' + n(it.reorder) + '</b></div>' +
        (it.cost != null ? '<div class="pro-row"><span>متوسط التكلفة</span><b class="pro-num">' + eg(it.cost) + '</b></div>' : '<div class="pro-row"><span>التكلفة</span><span class="pro-mut">مخفية عن دورك</span></div>') +
        (it.expiry ? '<div class="pro-row"><span>الصلاحية</span><b class="pro-num">' + esc(it.expiry) + '</b></div>' : "") +
      '</div>' +
      '<div class="pro-card"><b>الرصيد في كل مخزن</b>' +
        ((it.balances || []).map(function (b) {
          return '<div class="pro-row"><span>' + esc(b.warehouse) + '</span><b class="pro-num">' + n(b.qty) + '</b></div>';
        }).join("") || '<p class="pro-mut">الصنف ده مش مربوط بكتالوج، فمفيش صفوف تانية تتقارن.</p>') + '</div>' +
      '<div class="pro-card"><b>آخر الحركات</b>' +
        ((it.movements || []).map(function (m) {
          return '<div class="pro-row"><span class="pro-mut">' + esc(new Date(Number(m.at)).toLocaleString("ar-EG")) + '</span><b class="pro-num">' + esc(m.kind) + ' · ' + n(m.qty) + '</b></div>';
        }).join("") || '<p class="pro-mut">مفيش حركات مسجّلة للصنف ده.</p>') + '</div>' +
      '<p class="pro-mut" style="font-size:12px">اقتراح الرف وطباعة الملصق في المرحلة ٣.</p>';
    return shell(body);
  }

  function viewScan() {
    var body = top("الجرد بالمسح", '<button class="pro-btn ghost" onclick="ProUI.clearDraft()">امسح المسودة</button>') +
      (ST.online ? "" : '<div class="pro-err">إنت أوفلاين — الشغل بيتحفظ في مسودة على الجهاز، وبيترفع لما النت يرجع.</div>') +
      '<div class="pro-card"><b>امسح الباركود أو اكتب الكود</b>' +
        '<input class="pro-input" id="pro-code" placeholder="باركود أو SKU" style="margin:10px 0" onkeydown="if(event.key===\'Enter\')ProUI.find()">' +
        '<div class="pro-row"><span>الكمية المعدودة</span><input class="pro-input" id="pro-qty" type="number" inputmode="decimal" style="width:120px" placeholder="0"></div>' +
        '<button class="pro-btn" style="margin-top:10px;width:100%" onclick="ProUI.find()">سجّل الصنف</button>' +
      '</div>' +
      '<div class="pro-card"><b>المسودة (' + ST.draft.length + ')</b>' +
        (ST.draft.map(function (d) {
          var diff = Number(d.counted) - Number(d.server);
          return '<div class="pro-row"><span>' + esc(d.name) + ' <span class="pro-mut">· ' + esc(d.warehouse || "") + '</span></span>' +
            '<span><bdi class="pro-num">' + n(d.counted) + '</bdi> <span class="pro-badge ' + (diff === 0 ? "pro-ok" : diff > 0 ? "pro-warn" : "pro-bad") + '">' + (diff > 0 ? "+" : "") + n(diff) + '</span></span></div>';
        }).join("") || '<div class="pro-empty">مفيش مسح لسه. امسح أول صنف.</div>') +
        (ST.draft.length ? '<button class="pro-btn" style="margin-top:10px;width:100%" onclick="ProUI.go(\'conflict\')">مراجعة الفروق</button>' : "") +
      '</div>' +
      '<p class="pro-mut" style="font-size:12px">المسودة ما بترفعش رصيد لوحدها — أي تغيير رصيد بيمشي من حركة مخزنية بعد التأكيد.</p>';
    return shell(body);
  }

  function viewConflict() {
    var rows = ST.draft;
    var body = top("تسوية الفروق", '<button class="pro-btn ghost" onclick="ProUI.go(\'scan\')">رجوع للمسح</button>') +
      (rows.length ? '<div class="pro-card"><b>الفرق بين عدّك ورصيد السيرفر</b>' +
        rows.map(function (d) {
          var diff = Number(d.counted) - Number(d.server);
          return '<div class="pro-row"><span>' + esc(d.name) + '</span><span>السيرفر <bdi class="pro-num">' + n(d.server) + '</bdi> · عدّك <bdi class="pro-num">' + n(d.counted) + '</bdi> · فرق <b class="pro-num">' + (diff > 0 ? "+" : "") + n(diff) + '</b></span></div>';
        }).join("") +
        '<div class="pro-row"><span>المسودة محفوظة على الجهاز لحد ما تختار.</span></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">' +
          '<button class="pro-btn" onclick="ProUI.resolve(\'recount\')">أعيد العد</button>' +
          '<button class="pro-btn ghost" onclick="ProUI.resolve(\'apply\')">طبّق الفرق على الرصيد الجديد</button>' +
          '<button class="pro-btn ghost" onclick="ProUI.resolve(\'server\')">سيب رصيد السيرفر</button>' +
        '</div></div>' : '<div class="pro-empty">مفيش فروق — مفيش مسودة فيها عدّ.</div>');
    return shell(body);
  }

  /* ---------- الحالة والأفعال ---------- */
  function render() {
    var v = ST.view === "dash" ? viewDash() : ST.view === "products" ? viewProducts() : ST.view === "item" ? viewItem() : ST.view === "scan" ? viewScan() : viewConflict();
    $("app").innerHTML = v;
  }
  function needLogin(title, msg) {
    $("app").innerHTML = '<div class="pro-card" style="margin:20px"><b>' + title + '</b><p class="pro-mut">' + msg + '</p>' +
      '<a class="pro-btn" href="/" style="display:inline-block;text-decoration:none;margin-top:8px">افتح التطبيق</a></div>';
  }
  function boot() {
    draftLoad();
    var th = localStorage.getItem("pro:theme");
    if (th) document.documentElement.setAttribute("data-pro-theme", th);
    if (!sess().token) { return needLogin("سجّل دخولك من التطبيق الأول", "الشاشات دي بتقرا نفس جلستك من التطبيق على نفس الموقع. افتح التطبيق، ادخل بحسابك، وبعدين ارجع للينك ده."); }
    $("app").innerHTML = shell('<div class="pro-skel"></div><div class="pro-skel"></div>');
    rpc("pro_ctx", {}).then(function (c) {
      ST.ctx = c || {};
      return load();
    }).catch(function (e) {
      if (/سجّل دخولك|session|JWT|401|403/i.test(String(e.message))) {
        return needLogin("جلستك مش شغالة على الصفحه دي", "افتح التطبيق وسجّل دخولك، وبعدين ارجع للينك ده — الصفحه بتقرا نفس الجلسة.");
      }
      ST.err = e.message; render();
    });
  }
  function load() {
    ST.busy = 1;
    return rpc("pro_products", { p_warehouse: ST.wh ? Number(ST.wh) : null, p_q: ST.q || null, p_status: ST.status || null })
      .then(function (rows) { ST.items = rows || []; ST.err = ""; ST.busy = 0; render(); })
      .catch(function (e) { ST.busy = 0; ST.err = e.message; render(); });
  }

  window.ProUI = {
    go: function (v) { ST.view = v; if (v === "products" || v === "dash") { load(); } else render(); },
    reload: function () { load(); },
    setQ: function (v) { ST.q = v; clearTimeout(window.__pt); window.__pt = setTimeout(load, 350); },
    setWh: function (v) { ST.wh = v; load(); },
    setStatus: function (v) { ST.status = v; load(); },
    openItem: function (id) {
      ST.err = "";
      rpc("pro_item", { p_item_id: Number(id) }).then(function (d) { ST.item = d; ST.view = "item"; render(); })
        .catch(function (e) { ST.err = e.message; render(); });
    },
    theme: function () {
      var cur = document.documentElement.getAttribute("data-pro-theme") === "pro" ? "brand" : "pro";
      document.documentElement.setAttribute("data-pro-theme", cur);
      try { localStorage.setItem("pro:theme", cur); } catch (e) {}
      render();
    },
    find: function () {
      var code = (($("pro-code") || {}).value || "").trim();
      var qty = Number((($("pro-qty") || {}).value || "").trim());
      if (!code) { ST.err = "اكتب أو امسح كود الصنف الأول"; return render(); }
      ST.err = "";
      var hit = null;
      for (var i = 0; i < ST.items.length; i++) {
        var r = ST.items[i];
        if (String(r.sku || "") === code || String(r.barcode || "") === code) { hit = r; break; }
      }
      if (!hit) { ST.err = "الصنف مش في القايمة المحمّلة — ابحث عنه في الأصناف الأول"; return render(); }
      draftAdd(hit, isFinite(qty) ? qty : 0);
      ST.view = "scan"; render();
    },
    clearDraft: function () { ST.draft = []; draftSave(); render(); },
    resolve: function (what) {
      if (what === "recount") { ST.view = "scan"; return render(); }
      if (what === "server") { ST.draft = []; draftSave(); ST.view = "scan"; return render(); }
      ST.err = "تطبيق الفرق على الرصيد بيتعمل من حركة مخزنية — لسه مش مفعّل في المرحلة ١";
      ST.view = "conflict"; render();
    }
  };

  window.addEventListener("online", function () { ST.online = true; render(); });
  window.addEventListener("offline", function () { ST.online = false; render(); });
  document.addEventListener("DOMContentLoaded", boot);
  if (document.readyState !== "loading") boot();
})();
