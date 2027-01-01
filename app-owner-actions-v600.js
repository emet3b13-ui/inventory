/* V600 — إصلاحات لوحة صاحب التطبيق:
   1) «عرض الأعضاء» كان بيموت لأن الدالة ownerShowSection مالهاش تعريف في الكود (7 أزرار بتستدعيها).
   2) موافقة/رفض عضو من الإشعار نفسه (ownerDecideMember).
   كل الدوال بتستخدم نفس مسارات الكتابة الموجودة في اللوحة (obUpdateMember / obDelete / obAudit). */
(function () {
  if (typeof window.ownerShowSection !== "function") {
    window.ownerShowSection = function (sec, cid) {
      try { window.ownerGoS(sec, cid); } catch (e) { }
    };
  }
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
      try { await window.renderOwnerPanel(true); } catch (e) {}
      try { window.setMsg(window.okMsg(approve ? "اتوافق على العضو — يقدر يدخل باسمه" : "اترفض الطلب واتشال من القايمة")); } catch (e) {}
    } catch (e) {
      try { window.setMsg(window.errMsg(e)); } catch (e2) {}
    }
  };
})();
