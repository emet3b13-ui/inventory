/* إدارة المحلات — تاب واحد بيجمع التحكم في صفحة المحل + داشبورد بأرقام حقيقية.
   الأرقام كلها من cu_shop_stats (اللي بيقرا cu_visits و cu_requests و cu_links و cu_after).
   مفيش رقم بيتحسب في الواجهة، ومفيش صفر بيتعرض بدل رقم لسه مش موجود. */
(function () {
  "use strict";
  var VIEWS = [["morning", "☀️ لوحة الصبح"], ["pulse", "📈 نبض المحل"], ["live", "🔴 مراقبة حيّة"]];
  var ST = { slug: "", boss: false, view: "", data: null, reqs: null, loading: 0, err: "", timer: null, days: 30, tried: 0, demo: false, startedAt: 0 };
  var DEMO_BADGE = "أرقام تجريبية";

  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function view() { if (!ST.view) ST.view = ls("shopadm:view") || "morning"; return ST.view; }
  function n(x) { return (x == null || isNaN(Number(x))) ? null : Number(x); }
  function num(x) { var v = n(x); return v == null ? "—" : v.toLocaleString("en-US"); }
  function egp(x) { var v = n(x); return v == null ? "—" : v.toLocaleString("en-US", { maximumFractionDigits: 0 }) + " ج"; }
  function esc(x) { return String(x == null ? "" : x).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function cairoDay(d) { try { return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit" }).format(d || new Date()); } catch (e) { return ""; } }
  function todayStr() { return cairoDay(new Date()); }
  function hm(iso) { try { return new Intl.DateTimeFormat("ar-EG", { timeZone: "Africa/Cairo", hour: "2-digit", minute: "2-digit" }).format(new Date(iso)); } catch (e) { return ""; } }
  function isToday(iso) { try { return cairoDay(new Date(iso)) === todayStr(); } catch (e) { return false; } }

  /* الرسم: بينده دالة الرسم بتاعة التطبيق. لازم window.render بالاسم الكامل —
     الدالة المحلية اللي كانت هنا كانت بتنده نفسها (نفس الاسم) فالتاب ما كانش بيتحدّث. */
  function paint() { try { if (typeof window !== "undefined" && typeof window.render === "function") window.render(); } catch (e) {} }

  /* أرقام نموذجية للوضع التجريبي — عشان صاحب المحل يشوف شكل الشاشات وأرقامها
     وهو بيجرّب. مفيش أي رقم منها بيتحسب هنا، ومفيش أي حاجة منها بتوصل السيرفر. */
  function demoStats() {
    var days = [];
    for (var i = 29; i >= 0; i--) {
      var d = new Date(); d.setDate(d.getDate() - i);
      days.push({ d: cairoDay(d), n: 3 + ((i * 7) % 6) });
    }
    return {
      demo: true, days: ST.days, theme: "warm", style: "hero", monthly: 0,
      visits: 126, requests: 38, customers_new: 14, customers_returning: 9, customers_total: 23,
      visits_by_day: days,
      visits_by_hour: [{ h: 10, n: 6 }, { h: 11, n: 9 }, { h: 12, n: 4 }, { h: 13, n: 3 }, { h: 16, n: 7 }, { h: 17, n: 11 }, { h: 18, n: 14 }, { h: 19, n: 8 }, { h: 20, n: 5 }, { h: 21, n: 2 }],
      by_kind: { order: 22, booking: 16 },
      by_status: { new: 11, accepted: 9, done: 16, cancelled: 2 },
      top_items: [{ name: "لبن جهينة ١ لتر", n: 9 }, { name: "أرز مصري ١ كيلو", n: 6 }, { name: "زيت عافية ١ لتر", n: 4 }],
      top_services: [{ name: "قص شعر", n: 8 }, { name: "حلاقة دقن", n: 5 }, { name: "تنظيف بشرة", n: 3 }],
      money: { orders: 22, bookings: 16, orders_total: 4820, bookings_total: 2640 },
      stars: 4.6, reviews: 11
    };
  }
  function demoReqs() {
    var now = Date.now(), out = [];
    var seeds = [["order", "طلب توصيل", "أحمد سعيد", 25, "new"], ["booking", "قص شعر", "محمود كامل", 95, "new"],
      ["order", "طلب توصيل", "سارة علي", 190, "accepted"], ["booking", "حلاقة دقن", "خالد فتحي", 300, "done"],
      ["order", "طلب من الفرع", "منى حسن", 1450, "new"]];
    seeds.forEach(function (x) {
      out.push({ kind: x[0], service: x[1], staff: x[2], status: x[4], created_at: new Date(now - x[3] * 60000).toISOString() });
    });
    return out;
  }

  /* حارس التحميل: لو أول تحميل علّق (سباق مع الجلسة مثلًا) الشاشة ما تفضلش
     واقفة على «بنحمّل الأرقام…» للأبد — بنفكّها ونعيد المحاولة لوحدنا. */
  function loadWatchdog() {
    if (!ST.loading) { ST.startedAt = 0; return; }
    if (!ST.startedAt) { ST.startedAt = Date.now(); return; }
    if (Date.now() - ST.startedAt < 9000) return;
    ST.loading = 0; ST.startedAt = 0;
    if (!ST.data) { ST.slug = ""; ST.reqs = null; ST.tried = 0; ST.err = ""; }
  }

  async function load() {
    if (ST.loading) return;
    ST.loading++; ST.startedAt = Date.now(); ST.err = "";
    paint();
    if (typeof LOCAL_DEMO !== "undefined" && LOCAL_DEMO) {
      ST.demo = true; ST.slug = "demo"; ST.data = demoStats(); ST.reqs = demoReqs();
      ST.loading = Math.max(0, ST.loading - 1); ST.startedAt = 0; ST.tried = 1; paint(); return;
    }
    try {
      if (!ST.slug) {
        var ib = await sbRpc("cu_inbox", {});
        if (ib && ib.shop && ib.shop.slug) { ST.slug = ib.shop.slug; ST.boss = !!ib.boss; }
        ST.reqs = (ib && ib.requests) || [];
      }
      if (ST.slug) ST.data = await sbRpc("cu_shop_stats", { p_slug: ST.slug, p_days: ST.days });
      if (ST.slug && ST.data) {
        try { var fl = await sbRpc("cu_shop_flags", { p_slug: ST.slug }); if (fl) ST.data.monthly = fl.monthly; } catch (e) {}
      }
    } catch (e) {
      /* رسالة للمستخدم بالعربي بس — مفيش أسماء دوال ولا كلام تقني */
      ST.err = "مش قادرين نجيب أرقام المحل دلوقتي. جرّب «تحديث» بعد شوية، ولو كمّلت مشكلة كلّم الدعم.";
    }
    ST.loading = Math.max(0, ST.loading - 1);
    ST.startedAt = 0;
    ST.tried = 1;
    paint();
  }

  function liveTick() {
    if (typeof tab !== "undefined" && tab !== "shopadmin") return;
    if (document.hidden) return;
    if (view() !== "live") return;
    if (!ST.slug) return;
    sbRpc("cu_shop_stats", { p_slug: ST.slug, p_days: ST.days }).then(function (d) { ST.data = d; paint(); }).catch(function () {});
  }
  function ensureTimer() {
    if (ST.timer) return;
    ST.timer = setInterval(liveTick, 45000);
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && typeof tab !== "undefined" && tab === "shopadmin" && view() === "live") liveTick();
    });
  }

  window.shopAdmView = function (v) { ST.view = v; ls("shopadm:view", v); paint(); };
  window.shopAdmReload = function () { ST.data = null; ST.reqs = null; ST.slug = ""; load(); };

  function segHtml() {
    var v = view();
    return '<div class="card" style="padding:8px"><div class="rowflex" style="gap:6px;flex-wrap:nowrap;overflow:auto">' +
      VIEWS.map(function (x) {
        return '<button type="button" class="' + (v === x[0] ? "btn" : "ghost") + '" style="flex:1;min-height:42px;font-size:13px;font-weight:800;white-space:nowrap" onclick="shopAdmView(\'' + x[0] + '\')">' + x[1] + '</button>';
      }).join("") + '</div></div>';
  }

  function kpi(label, val, sub) {
    return '<div class="card" style="flex:1;min-width:130px"><div class="small mut">' + esc(label) + '</div><div style="font-size:24px;font-weight:900;margin:4px 0">' + val + '</div>' + (sub ? '<div class="small mut">' + esc(sub) + '</div>' : "") + '</div>';
  }

  function bars(rows, key, lab) {
    if (!rows || !rows.length) return '<p class="mut small">مفيش بيانات كفاية لسه.</p>';
    var max = Math.max.apply(null, rows.map(function (r) { return n(r[key]) || 0; })) || 1;
    return '<div style="display:flex;gap:6px;align-items:flex-end;height:110px;margin:8px 0">' + rows.map(function (r) {
      var v = n(r[key]) || 0, h = Math.max(3, Math.round(v / max * 100));
      return '<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:4px">' +
        '<span class="small mut" style="font-size:10px">' + num(v) + '</span>' +
        '<div style="width:100%;height:' + h + '%;border-radius:6px 6px 2px 2px;background:var(--ac,#c2410c);opacity:.85"></div>' +
        '<span class="small mut" style="font-size:10px">' + esc(lab ? lab(r) : (r.d || r.h)) + '</span></div>';
    }).join("") + '</div>';
  }

  function morningView(d) {
    var today = todayStr();
    var vToday = 0, vKnown = false;
    (d.visits_by_day || []).forEach(function (x) { if (String(x.d) === today) { vToday = n(x.n) || 0; vKnown = true; } });
    var rq = ST.reqs || [], todayRq = rq.filter(function (r) { return isToday(r.created_at); });
    var todayBook = todayRq.filter(function (r) { return r.kind === "booking"; }).length;
    var todayOrders = todayRq.filter(function (r) { return r.kind !== "booking"; }).length;
    var money = d.money || null;
    var avg = money && money.orders ? (n(money.orders_total) || 0) / money.orders : null;
    return '<div class="rowflex" style="gap:10px;flex-wrap:wrap">' +
      kpi("زيارات النهاردة", vKnown ? num(vToday) : "—", vKnown ? "" : "العدّاد بدأ من النهاردة") +
      kpi("طلبات النهاردة", num(todayOrders), "من صفحة المحل") +
      kpi("حجوزات النهاردة", num(todayBook), "") +
      (money ? kpi("متوسط الفاتورة", avg == null ? "—" : egp(avg), "آخر " + d.days + " يوم") : kpi("متوسط الفاتورة", "—", "مش متاح لدورك")) +
      '</div>' +
      '<div class="card"><b>محتاجاك النهاردة</b>' +
      '<div class="small mut" style="margin-top:6px">' + (todayRq.length ? "عندك " + num(todayRq.length) + " حركة من العملاء النهاردة — افتح «مراقبة حيّة» تشوفهم بالوقت." : "مفيش حركة من العملاء النهاردة لسه.") + '</div></div>' +
      '<div class="card"><b>آخر ' + d.days + ' يوم</b><div class="rowflex" style="gap:10px;flex-wrap:wrap;margin-top:8px">' +
      kpi("زيارات", num(d.visits), "") + kpi("طلبات", num(d.requests), "") + kpi("عملاء جداد", num(d.customers_new), "") + kpi("راجعين", num(d.customers_returning), "") +
      '</div></div>';
  }

  function pulseView(d) {
    var hours = (d.visits_by_hour || []).slice().sort(function (a, b) { return (n(a.h) || 0) - (n(b.h) || 0); });
    var best = hours.slice().sort(function (a, b) { return (n(b.n) || 0) - (n(a.n) || 0); }).slice(0, 3);
    var items = d.top_items || [], svcs = d.top_services || [];
    return '<div class="card"><b>الزيارات بالساعة</b>' + bars(hours, "n", function (r) { return (r.h == null ? "" : r.h + ":00"); }) +
      (best.length ? '<div class="small mut">أحسن ساعات: ' + best.map(function (b) { return (b.h + ":00") + " (" + num(b.n) + ")"; }).join(" · ") + '</div>' : "") + '</div>' +
      '<div class="card"><b>الأكثر طلبًا</b>' +
      (items.length ? items.map(function (i) { return '<div class="rowflex" style="justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--ln,#eee)"><span>' + esc(i.name || "—") + '</span><b>' + num(i.n) + ' طلب</b></div>'; }).join("") :
        '<p class="small mut">لسه مفيش طلبات بأصناف في الفترة دي.</p>') + '</div>' +
      '<div class="card"><b>أكتر الخدمات</b>' +
      (svcs.length ? svcs.map(function (i) { return '<div class="rowflex" style="justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--ln,#eee)"><span>' + esc(i.name) + '</span><b>' + num(i.n) + '</b></div>'; }).join("") :
        '<p class="small mut">لسه مفيش حجوزات في الفترة دي.</p>') + '</div>' +
      '<div class="card"><b>العملاء</b><div class="rowflex" style="gap:10px;flex-wrap:wrap;margin-top:8px">' +
      kpi("إجمالي", num(d.customers_total), "") + kpi("جداد", num(d.customers_new), "آخر " + d.days + " يوم") + kpi("راجعين", num(d.customers_returning), "") +
      '</div>' + (d.stars != null ? '<div class="small mut" style="margin-top:8px">تقييم: ' + esc(String(d.stars)) + ' من 5 (' + num(d.reviews) + ' تقييم)</div>' : "") + '</div>';
  }

  function liveView(d) {
    var rq = (ST.reqs || []).slice().sort(function (a, b) { return String(b.created_at).localeCompare(String(a.created_at)); }).slice(0, 25);
    var todayRq = rq.filter(function (r) { return isToday(r.created_at); });
    var list = todayRq.length ? todayRq : rq;
    return '<div class="card"><div class="rowflex" style="justify-content:space-between;align-items:center"><b>' + (todayRq.length ? "حركة النهاردة" : "آخر الحركة") + '</b><span class="small mut">بيتحدّث لوحده كل ٤٥ ثانية</span></div>' +
      (list.length ? list.map(function (r) {
        var st = String(r.status || "");
        var chip = st === "new" ? "جديد" : st === "accepted" ? "مقبول" : st === "done" ? "خلص" : st === "cancelled" ? "ملغي" : st;
        return '<div class="rowflex" style="justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px solid var(--ln,#eee)">' +
          '<span style="min-width:0"><b>' + esc(r.service || r.kind || "طلب") + '</b><span class="small mut" style="display:block">' + esc(r.staff || r.answer || "") + '</span></span>' +
          '<span style="text-align:end;white-space:nowrap"><b>' + hm(r.created_at) + '</b><span class="chip" style="margin-inline-start:6px">' + esc(chip) + '</span></span></div>';
      }).join("") : '<p class="small mut">مفيش حركة لسه.</p>') + '</div>';
  }

  function demoNote() {
    if (!ST.demo) return "";
    return '<div class="card" style="border:2px dashed var(--ac,#c2410c);background:transparent"><div class="rowflex" style="gap:8px;align-items:center"><span class="chip" style="background:var(--ac,#c2410c);color:#fff;font-weight:800">أرقام تجريبية</span><b>دي أرقام نموذجية عشان تشوف شكل الشاشة</b></div>' +
      '<div class="small mut" style="margin-top:6px">أرقام محل حقيقي بتظهر بعد ما تفتح صفحة المحل في شركتك — نفس الشاشات بالظبط.</div></div>';
  }

  function hubHtml() {
    var slug = ST.demo ? "" : (ST.slug || "");
    var link = slug ? "https://inventory-customers.pages.dev/c/s/" + slug + "/" : "";
    return '<div class="card"><b>صفحة المحل</b>' +
      '<div class="small mut" style="margin:6px 0">' + (slug ? "الرابط: <bdi>" + esc(link) + "</bdi>" : "الصفحة لسه ما اتفتحتش للمحل ده.") + '</div>' +
      '<div class="rowflex" style="gap:8px;flex-wrap:wrap">' +
      (link ? '<button type="button" class="btn" onclick="window.open(\'' + link + '\',\'_blank\')">افتح الصفحة</button><button type="button" class="ghost" onclick="navigator.clipboard.writeText(\'' + link + '\')">انسخ الرابط</button>' : "") +
      '<button type="button" class="ghost" onclick="goTab(\'shop\')">المحتوى والأسعار</button>' +
      '<button type="button" class="ghost" onclick="goTab(\'settings\')">المواعيد والتواصل</button>' +
      '</div></div>';
  }

  function themePickerHtml(d) {
    var cur = (d && d.theme) || "warm";
    var opts = [["warm", "دافي", "بقع ناعمة وحركة هادية"], ["night", "ليلي", "غامق وكروت زجاجية"], ["chic", "حيادي شيك", "أبيض تحريري وخطوط"], ["graphic", "جرافيك", "نقش عربي وكروت حادة"]];
    return '<div class="card"><b>شكل الصفحة</b><div class="small mut" style="margin:6px 0">بيتخزن لكل محل في الداتا — أي عميل يفتح الصفحة بيشوفه.</div>' +
      '<div class="rowflex" style="gap:8px;flex-wrap:wrap">' + opts.map(function (o) {
        return '<button type="button" class="' + (cur === o[0] ? "btn" : "ghost") + '" style="flex:1;min-width:140px;min-height:56px;text-align:start;padding:8px 12px" onclick="shopAdmSetLook(\'' + o[0] + '\',null)"><b>' + o[1] + '</b><span class="small mut" style="display:block">' + o[2] + '</span></button>';
      }).join("") + '</div></div>';
  }

  function stylePickerHtml(d) {
    var cur = (d && d.style) || "hero";
    var opts = [["hero", "الهيرو والحجز السريع", true], ["catalogue", "كتالوج بالصور", false], ["menu", "قائمة الأسعار", false]];
    return '<div class="card"><b>اتجاه الصفحة</b><div class="small mut" style="margin:6px 0">«الهيرو» هو الشكل الشغال دلوقتي. التانيين محفوظين كاختيار وهيتنفذوا في تحديث جاي.</div>' +
      '<div class="rowflex" style="gap:8px;flex-wrap:wrap">' + opts.map(function (o) {
        var on = cur === o[0];
        return '<button type="button" class="' + (on ? "btn" : "ghost") + '" style="flex:1;min-width:140px;min-height:52px" ' + (o[2] ? 'onclick="shopAdmSetLook(null,\'' + o[0] + '\')"' : 'disabled') + '><b>' + o[1] + '</b>' + (o[2] ? "" : '<span class="small mut" style="display:block">قريبًا</span>') + '</button>';
      }).join("") + '</div></div>';
  }

  function monthlyToggleHtml(d) {
    var on = Number(d && d.monthly) === 1;
    return '<div class="card"><b>العلاج الشهري</b><div class="small mut" style="margin:6px 0">فعّله لو المحل بيبيع علاج شهري — بيظهر للعميل في صفحة المحل كوسم، ومش بيظهر خالص لو مقفول.</div>' +
      '<button type="button" class="' + (on ? "btn" : "ghost") + '" style="min-height:52px" onclick="shopAdmSetMonthly(' + (on ? 0 : 1) + ')">' + (on ? "مفعّل ✓ — اقفله" : "مقفول — فعّله") + '</button></div>';
  }

  window.shopAdmSetMonthly = function (on) {
    sbRpc("cu_look_set", { p_slug: ST.slug, p_monthly: Number(on) ? 1 : 0 }).then(function (r) {
      if (ST.data) ST.data.monthly = r.monthly;
      if (typeof setMsg === "function") setMsg('<div class="ok">اتحفظ ✓</div>');
      paint();
    }).catch(function () { if (typeof setMsg === "function") setMsg('<div class="err">مش قادرين نحفظ الاختيار دلوقتي — جرّب تاني.</div>'); });
  };

  window.shopAdmSetLook = function (theme, style) {
    var args = { p_slug: ST.slug };
    if (theme) args.p_theme = theme;
    if (style) args.p_style = style;
    sbRpc("cu_look_set", args).then(function (r) {
      if (ST.data) { ST.data.theme = r.theme; ST.data.style = r.style; }
      if (typeof setMsg === "function") setMsg('<div class="ok">اتحفظ ✓</div>');
      paint();
    }).catch(function () { if (typeof setMsg === "function") setMsg('<div class="err">مش قادرين نحفظ الاختيار دلوقتي — جرّب تاني.</div>'); });
  };

  window.shopAdminHtmlS = function () {
    loadWatchdog();
    if (!ST.slug && !ST.loading && !ST.err) { setTimeout(load, 30); ensureTimer(); }
    var d = ST.data;
    var body = "";
    if (ST.err) body = '<div class="card"><b>مش قادرين نجيب أرقام المحل</b><p class="small mut">' + esc(ST.err) + '</p><button type="button" class="ghost" onclick="shopAdmReload()">جرّب تاني</button></div>';
    else if (!d && ST.tried) body = '<div class="card"><b>مفيش صفحة مربوطة بالمحل ده</b><p class="small mut">الأرقام بتظهر لما يكون للمحل صفحة عملاء. تقدر تفتحها من «المحتوى والأسعار» أو من إعدادات المحل.</p>' +
      (typeof LOCAL_DEMO !== "undefined" && LOCAL_DEMO ? '<p class="small mut">وضع تجريبي: أرقام صفحة المحل بتتقرا من السيرفر، فمش بتظهر جوه الديمو.</p>' : '') +
      '<div class="rowflex" style="gap:8px;flex-wrap:wrap"><button type="button" class="ghost" onclick="goTab(\'shop\')">افتح المحل</button><button type="button" class="ghost" onclick="shopAdmReload()">جرّب تاني</button></div></div>';
    else if (!d) body = '<div class="card"><span class="mut">بنحمّل الأرقام…</span></div>';
    else {
      var v = view();
      body = (v === "morning" ? morningView(d) : v === "pulse" ? pulseView(d) : liveView(d));
      body += hubHtml() + themePickerHtml(d) + stylePickerHtml(d) + monthlyToggleHtml(d);
    }
    return '<div class="rowflex" style="justify-content:space-between;align-items:center;margin-bottom:8px">' +
      '<div><h2 style="margin:0">🏪 إدارة المحلات</h2><div class="small mut">كل حاجة عن صفحة المحل، وأرقامها الحقيقية</div></div>' +
      '<button type="button" class="ghost" onclick="shopAdmReload()">🔄 تحديث</button></div>' +
      segHtml() + demoNote() + body;
  };

  try {
    if (typeof TABS !== "undefined" && !TABS.some(function (t) { return t[0] === "shopadmin"; })) {
      TABS.push(["shopadmin", "🏪 إدارة المحلات", function () { return typeof isShopBizS === "function" ? isShopBizS() : false; }]);
    }
    if (typeof NAV_NAMES_S === "object") NAV_NAMES_S.shopadmin = "🏪 إدارة المحلات";
    if (typeof NAV_SECS_S !== "undefined") {
      NAV_SECS_S.forEach(function (s) { if (s[0] === "sell" && s[3].indexOf("shopadmin") < 0) s[3].push("shopadmin"); });
    }
    var _ph = window.panelHtml;
    if (typeof _ph === "function") {
      window.panelHtml = function () { if (typeof tab !== "undefined" && tab === "shopadmin") return window.shopAdminHtmlS(); return _ph.apply(this, arguments); };
    }
  } catch (e) {}
})();
