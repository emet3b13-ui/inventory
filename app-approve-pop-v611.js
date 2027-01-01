/* V611 — بوب «تمت الموافقة على شركتك»:
   • بيتخزن على السيرفر كصف في جدول notices (نفس الجدول اللي التطبيق بيستخدمه) — مفيش أي تغيير في قاعدة البيانات.
   • بيظهر كل فتحة لحد ما العضو يدوس «يلا نبدأ»، وبعدها الصف بيتشال من السيرفر → مفيش تكرار على أي جهاز.
   • لو النت قطع: علامة «اتقفل» على الجهاز بتمنع رجوعه، ومحاولة المسح بتتعاد في الخلفية لما النت يرجع.
   • العضو اللي دخل قبل الموافقة مش هيلاقي الصف أصلاً (الصف بيتكتب وقت الموافقة). */
(function () {
  var MARK = 'تمت الموافقة';
  function key(mid) { return 'inv-appr-seen-' + mid; }
  function flag(mid) { try { return localStorage.getItem(key(mid)) === '1'; } catch (e) { return false; } }
  function setFlag(mid) { try { localStorage.setItem(key(mid), '1'); } catch (e) {} }
  function findNotice() {
    try {
      if (typeof S === 'undefined' || !S || !Array.isArray(S.notices) || !me) return null;
      var list = S.notices.filter(function (n) {
        return n && n.target_name === me.name && String(n.text || '').indexOf(MARK) === 0 && !n.__apvGone;
      });
      return list.length ? list[list.length - 1] : null;
    } catch (e) { return null; }
  }
  function companyName() {
    try { return (S && S.company && S.company.name) || ''; } catch (e) { return ''; }
  }
  function companyCode() {
    try { return (S && S.company && S.company.code) || ''; } catch (e) { return ''; }
  }
  function escS(x) {
    return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function build(n) {
    var ov = document.createElement('div');
    ov.className = 'apv-ov'; ov.id = 'apv-ov';
    ov.innerHTML = '<div class="apv-card" role="dialog" aria-modal="true" aria-label="تمت الموافقة على شركتك">'
      + '<div class="apv-ic" aria-hidden="true">✓</div>'
      + '<h2 class="apv-t">تمت الموافقة على شركتك 🎉</h2>'
      + '<p class="apv-s">أهلًا بيك في <b>' + escS(companyName()) + '</b> — حسابك اتفعّل وكل حاجة جاهزة.</p>'
      + '<div class="apv-code"><b id="apv-code-txt">' + escS(companyCode()) + '</b>'
      + '<button type="button" class="apv-cp" onclick="apvCopy()">📋 انسخ</button></div>'
      + '<p class="apv-note">ده كود شركتك — شاركه مع فريقك عشان يدخلوا معاك.</p>'
      + '<button type="button" class="apv-go" onclick="apvStart()">يلا نبدأ</button></div>';
    document.body.appendChild(ov);
    confetti();
    try { document.body.style.overflow = 'hidden'; } catch (e) {}
  }
  function reduced() { try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } }
  /* تناثر ورق احتفالي: عناصر CSS بس، ٨٥٠ مللي وتتشال، وبتحترم تقليل الحركة */
  function confetti() {
    if (reduced()) return;
    try {
      var box = document.createElement('div');
      box.className = 'apv-conf'; box.id = 'apv-conf';
      var cols = ['#E0784D', '#B84A24', '#F29B2E', '#E8A87C', '#FFF1E4', '#C95B33'];
      var html = '';
      for (var i = 0; i < 34; i++) {
        var left = Math.round((i / 34) * 100 + (Math.random() * 4 - 2));
        var dx = Math.round(Math.random() * 120 - 60);
        var rot = 360 + Math.round(Math.random() * 360);
        var delay = Math.round(Math.random() * 120);
        var dur = 700 + Math.round(Math.random() * 250);
        var top0 = Math.round(-25 + Math.random() * 55);
        html += '<i style="left:' + left + '%;top:' + top0 + '%;--dx:' + dx + 'px;--rot:' + rot + 'deg;background:' + cols[i % cols.length]
          + ';animation-delay:' + delay + 'ms;animation-duration:' + dur + 'ms;'
          + 'width:' + (9 + (i % 3) * 3) + 'px;height:' + (14 + (i % 4) * 4) + 'px"></i>';
      }
      box.innerHTML = html;
      document.body.appendChild(box);
      setTimeout(function () { try { var b = document.getElementById('apv-conf'); if (b) b.remove(); } catch (e) {} }, 1100);
    } catch (e) {}
  }

  window.apvCopy = function () {
    var t = document.getElementById('apv-code-txt');
    var txt = t ? t.textContent : '';
    function done() { try { setMsg(okMsg('اتنسخ كود الشركة ✅')); } catch (e) {} }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, done);
      else done();
    } catch (e) { done(); }
  };
  window.apvStart = function () {
    var n = window.__apvNotice || null;
    try { if (me && me.id) setFlag(me.id); } catch (e) {}
    try { var ov = document.getElementById('apv-ov'); if (ov) ov.remove(); } catch (e) {}
    try { document.body.style.overflow = ''; } catch (e) {}
    window.__apvNotice = null;
    if (n && n.id) {
      try { S.notices = (S.notices || []).filter(function (x) { return x.id !== n.id; }); } catch (e) {}
      try {
        sbDelete('notices', { id: 'eq.' + n.id, company_id: 'eq.' + S.company.id }).catch(function () {
          try { localStorage.setItem('inv-appr-del-' + n.id, '1'); } catch (e) {}
        });
      } catch (e) {
        try { localStorage.setItem('inv-appr-del-' + n.id, '1'); } catch (e2) {}
      }
    }
  };
  function retryDeletes() {
    try {
      if (typeof S === 'undefined' || !S || !Array.isArray(S.notices)) return;
      S.notices.forEach(function (n) {
        try {
          if (n && localStorage.getItem('inv-appr-del-' + n.id) === '1') {
            sbDelete('notices', { id: 'eq.' + n.id, company_id: 'eq.' + S.company.id })
              .then(function () { localStorage.removeItem('inv-appr-del-' + n.id); })
              .catch(function () {});
          }
        } catch (e) {}
      });
    } catch (e) {}
  }
  function tick() {
    try {
      if (document.getElementById('apv-ov')) return;
      if (typeof me === 'undefined' || !me || !me.id) return;
      var n = findNotice();
      if (!n) { retryDeletes(); return; }
      if (flag(me.id)) { retryDeletes(); return; }   // اتقفل على الجهاز → سيب الصف يتشال في الخلفية
      window.__apvNotice = n;
      build(n);
    } catch (e) {}
  }
  var n = 0;
  var iv = setInterval(function () { n++; tick(); if (n > 120) clearInterval(iv); }, 1000);
  try { document.addEventListener('DOMContentLoaded', function () { setTimeout(tick, 1500); }); } catch (e) {}
})();
