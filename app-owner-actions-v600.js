/* V601 — لوحة صاحب التطبيق:
   1) «عرض الأعضاء» كان بيموت لأن ownerShowSection مالهاش تعريف (7 أزرار بتستدعيها).
   2) «موافقة» / «رفض» على عضو مستني، من الإشعار نفسه.
   3) بعد الموافقة: كارت رسالة جاهزة + زرار «انسخ»، وإشعار جوه التطبيق للعضو (جدول notices الموجود).
   كل الكتابة بتمر على مسارات اللوحة نفسها: obUpdateMember / obDelete / obAudit / sbInsertH. */
(function () {
  if (typeof window.ownerShowSection !== "function") {
    window.ownerShowSection = function (sec, cid) {
      try { window.ownerGoS(sec, cid); } catch (e) {}
    };
  }

  function escS(x) {
    return String(x == null ? "" : x).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function companyRow(cid) {
    return window.obFetch("/companies?select=code,name&id=eq." + encodeURIComponent(cid))
      .then(function (rows) { return (rows && rows[0]) || null; })
      .catch(function () { return null; });
  }

  function approvalCardHtml(code, name) {
    var link = (typeof window.appEntryUrl === "function") ? window.appEntryUrl(code) : ("https://inventory-eg.pages.dev/?code=" + encodeURIComponent(code));
    var msg = "شركتك اتفعّلت على جرد المخازن ✅\n"
      + "كود شركتك: " + code + "\n"
      + "ادخل من اللينك: " + link + "\n"
      + "اختار اسمك، وحط رقم سري ٤ أرقام بتاعك.";
    return '<div style="text-align:right">'
      + '<div style="font-weight:900;font-size:16px;margin-bottom:6px">✅ اتوافق على «' + escS(name) + '»</div>'
      + '<p class="small mut" style="margin:0 0 8px">ابعتله الرسالة دي واتساب — جاهزة بالكود واللينك:</p>'
      + '<textarea id="own-msg-txt" readonly rows="6" style="width:100%;font:inherit;font-size:13px;line-height:1.7;padding:10px;border:1px solid #d8d8d8;border-radius:10px;background:#fafafa;resize:none">' + escS(msg) + '</textarea>'
      + '<div style="display:flex;gap:8px;margin-top:10px">'
      + '<button type="button" class="btn" style="flex:1" onclick="ownerCopyMsg()">📋 انسخ الرسالة</button>'
      + '<button type="button" class="ghost" style="flex:0 0 auto" onclick="ownerCloseModalS()">تمام</button>'
      + "</div></div>";
  }

  window.ownerCloseModalS = function () {
    try {
      if (typeof window.closeModal === "function") return window.closeModal();
      var ov = document.querySelector(".modal-ov,.ovl,.overlay");
      if (ov) ov.remove();
    } catch (e) {}
  };

  window.ownerCopyMsg = function () {
    var t = document.getElementById("own-msg-txt");
    if (!t) return;
    function done() { try { window.setMsg(window.okMsg("اتنسخت الرسالة ✅ ابعتها واتساب")); } catch (e) {} }
    function sel() {
      try { t.focus(); t.select(); document.execCommand("copy"); } catch (e) {}
      done();
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(t.value).then(done, sel);
      } else sel();
    } catch (e) { sel(); }
  };

  window.ownerDecideMember = async function (cid, mid, approve) {
    cid = Number(cid) || 0; mid = Number(mid) || 0;
    if (!mid) return;
    try {
      if (approve) {
        await window.obUpdateMember(mid, { status: "approved" });
      } else {
        await window.obDelete("members", { id: "eq." + mid });
      }
      try {
        await window.obAudit(cid, approve ? "موافقة على عضو ✅" : "رفض طلب انضمام ✕",
          (approve ? "اتوافق على العضو #" : "اترفض واتشال العضو #") + mid + " من لوحة صاحب التطبيق");
      } catch (e) {}

      var memName = "";
      if (approve) {
        try {
          var mrow = await window.obFetch("/members?select=name&id=eq." + encodeURIComponent(mid));
          memName = (mrow && mrow[0] && mrow[0].name) || "";
        } catch (e) {}
        var co = await companyRow(cid);
        var code = co && co.code ? String(co.code) : "";
        var cname = (co && co.name) || "";
        // إشعار جوه التطبيق للعضو — لو مش متاح، يتخطى بهدوء
        if (code) {
          try {
            var link = (typeof window.appEntryUrl === "function") ? window.appEntryUrl(code) : "";
            await window.sbInsertH("notices", [{
              company_id: cid,
              target_name: memName,
              icon: "✅",
              text: "تمت الموافقة على انضمامك ✅ · كود شركتك: " + code + " · ادخل من اللينك: " + link,
              tone: "info",
              created_at: Date.now()
            }], { "x-company-code": code });
          } catch (e) {}
        }
        try { await window.renderOwnerPanel(true); } catch (e) {}
        if (code) {
          try {
            window.openModal(approvalCardHtml(code, memName || (co && co.name) || ""));
            return;
          } catch (e) {}
        }
      }
      try { await window.renderOwnerPanel(true); } catch (e) {}
      try { window.setMsg(window.okMsg(approve ? "اتوافق على العضو — يقدر يدخل باسمه" : "اترفض الطلب واتشال من القايمة")); } catch (e) {}
    } catch (e) {
      try { window.setMsg(window.errMsg(e)); } catch (e2) {}
    }
  };
})();
