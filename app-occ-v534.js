/* ============================================================
   V534 — المناسبات الموسمية جوّه التطبيق (مصر 2027).
   • اختيارية: مفتاح في إعدادات صاحب المحل (company_settings.settings.occasionsOn)
     ومقفولة افتراضيًا. مفيش تغيير في قاعدة البيانات — نفس عمود settings.
   • لما تتفعّل: كارت في الرئيسية بالمناسبة الجاية + مودال بكل المناسبات.
   • التعديل لصاحب المحل/المدير بس.
   ============================================================ */
(function () {
  var OCC = [
    { id: 'newyear', name: 'رأس السنة', full: 'ليلة رأس السنة 2026 → 2027', cat: 'موسمي', date: '31 ديسمبر – 1 يناير', iso: '2026-12-31', tentative: false },
    { id: 'coptic', name: 'عيد الميلاد', full: 'عيد الميلاد المجيد', cat: 'موسمي', date: 'الخميس 7 يناير 2027', iso: '2027-01-07', tentative: false },
    { id: 'jan25', name: '25 يناير', full: 'ثورة يناير وعيد الشرطة', cat: 'وطني', date: 'الاثنين 25 يناير 2027', iso: '2027-01-25', tentative: true },
    { id: 'ramadan', name: 'رمضان كريم', full: 'بداية شهر رمضان المبارك', cat: 'إسلامي', date: '~8–9 فبراير 2027', iso: '2027-02-08', tentative: true },
    { id: 'eid_fitr', name: 'عيد الفطر', full: 'عيد الفطر المبارك', cat: 'إسلامي', date: '~9–12 مارس 2027', iso: '2027-03-09', tentative: true },
    { id: 'sinai', name: 'تحرير سيناء', full: 'عيد تحرير سيناء', cat: 'وطني', date: 'الأحد 25 أبريل 2027', iso: '2027-04-25', tentative: false },
    { id: 'labour', name: 'عيد العمال', full: 'عيد العمال', cat: 'وطني', date: 'السبت 1 مايو 2027', iso: '2027-05-01', tentative: false },
    { id: 'sham', name: 'شم النسيم', full: 'عيد شم النسيم', cat: 'موسمي', date: 'الاثنين 3 مايو 2027', iso: '2027-05-03', tentative: false },
    { id: 'eid_adha', name: 'عيد الأضحى', full: 'وقفة عرفات وعيد الأضحى المبارك', cat: 'إسلامي', date: '~15–19 مايو 2027', iso: '2027-05-15', tentative: true },
    { id: 'hijri', name: 'السنة الهجرية', full: 'رأس السنة الهجرية 1449 هـ', cat: 'إسلامي', date: '~6 يونيو 2027', iso: '2027-06-06', tentative: true },
    { id: 'june30', name: '30 يونيو', full: 'ثورة 30 يونيو', cat: 'وطني', date: 'الأربعاء 30 يونيو 2027', iso: '2027-06-30', tentative: true },
    { id: 'july23', name: '23 يوليو', full: 'عيد ثورة 23 يوليو', cat: 'وطني', date: 'الجمعة 23 يوليو 2027', iso: '2027-07-23', tentative: false },
    { id: 'mawlid', name: 'المولد النبوي', full: 'المولد النبوي الشريف', cat: 'إسلامي', date: '~14 أغسطس 2027', iso: '2027-08-14', tentative: true },
    { id: 'oct6', name: '6 أكتوبر', full: 'عيد القوات المسلحة (نصر أكتوبر)', cat: 'وطني', date: 'الأربعاء 6 أكتوبر 2027', iso: '2027-10-06', tentative: true }
  ];

  function on() { try { return !!settingS('occasionsOn'); } catch (e) { return false; } }
  function isOwnerish() {
    try {
      if (typeof is_owner === 'function' && is_owner()) return true;
      var r = (typeof myRoles === 'function' ? myRoles() : []) || [];
      return r.indexOf('chairman') >= 0 || r.indexOf('manager') >= 0 || r.indexOf('cfo') >= 0;
    } catch (e) { return false; }
  }
  function daysTo(iso) {
    var t = new Date(iso + 'T00:00:00').getTime();
    var now = Date.now();
    return Math.ceil((t - now) / 86400000);
  }
  function nextOcc() {
    var up = OCC.filter(function (o) { return daysTo(o.iso) >= 0; }).sort(function (a, b) { return daysTo(a.iso) - daysTo(b.iso); });
    return up[0] || null;
  }

  /* ---------- كارت الرئيسية ---------- */
  function homeCard() {
    var v = document.getElementById('view');
    if (!v) return;
    var old = document.getElementById('occ-card-v534');
    var isHome = (typeof tab !== 'undefined' && tab) ? tab === 'home'
      : (!!(v.querySelector('.v96-card') || v.querySelector('.mv-ht')) && !v.querySelector('.items-screen') && !v.querySelector('.cm-top'));
    if (!on() || !isHome) { if (old) old.remove(); return; }
    var n = nextOcc();
    if (!n) { if (old) old.remove(); return; }
    var d = daysTo(n.iso);
    var when = d === 0 ? 'النهاردة' : d === 1 ? 'بكرة' : 'بعد ' + d + ' يوم';
    if (old) old.remove();
    var el = document.createElement('div');
    el.id = 'occ-card-v534';
    el.className = 'occ-card';
    el.innerHTML = '<div class="occ-ic">🎉</div><div class="occ-tx"><b>' + n.full + '</b>'
      + '<span>' + n.date + ' · ' + when + (n.tentative ? ' · التاريخ تقريبي' : '') + '</span></div>'
      + '<button type="button" class="occ-btn" onclick="occListV534()">الكل</button>';
    v.insertBefore(el, v.firstChild);
  }

  /* ---------- مودال كل المناسبات ---------- */
  window.occListV534 = function () {
    var rows = OCC.map(function (o) {
      var d = daysTo(o.iso);
      return '<div class="occ-row"><div class="occ-row-tx"><b>' + o.full + '</b><span>' + o.date + (o.tentative ? ' · تقريبي' : '') + '</span></div>'
        + '<span class="occ-chip">' + o.cat + '</span><span class="occ-d">' + (d >= 0 ? d + ' يوم' : 'خلص') + '</span></div>';
    }).join('');
    openModal('<h3 style="margin-top:0">🎉 مناسبات مصر 2027 (' + OCC.length + ')</h3>'
      + '<p class="small mut">المواعيد الرسمية مؤكدة، والمواسم الإسلامية تقريبية لحد ما تعلن الرؤية.</p>'
      + '<div class="occ-list">' + rows + '</div>'
      + '<div class="rowflex" style="margin-top:12px"><button type="button" class="ghost" onclick="closeModal()">إغلاق</button></div>');
  };

  /* ---------- مفتاح الإعدادات (صاحب المحل بس) ---------- */
  function settingsCard() {
    var v = document.getElementById('view');
    if (!v) return;
    var old = document.getElementById('occ-set-v534');
    var isSettings = (typeof tab !== 'undefined' && tab) ? tab === 'settings'
      : (!!(v.innerText || '').indexOf('إعدادات الشركة') >= 0);
    if (!isSettings || !isOwnerish()) { if (old) old.remove(); return; }
    if (old) return;
    var el = document.createElement('div');
    el.id = 'occ-set-v534';
    el.className = 'occ-set';
    el.innerHTML = '<div><b>🎉 المناسبات الموسمية</b><span>تذكير بمناسبات مصر وإجازاتها جوّه التطبيق. اختيارية.</span></div>'
      + '<button type="button" class="occ-sw' + (on() ? ' on' : '') + '" onclick="occToggleV534()" aria-pressed="' + (on() ? 'true' : 'false') + '">' + (on() ? 'مفعّلة' : 'مقفولة') + '</button>';
    v.insertBefore(el, v.firstChild);
  }
  window.occToggleV534 = function () {
    if (!isOwnerish()) { try { setMsg(errMsg(new Error('المفتاح ده لصاحب المحل أو المدير بس'))) } catch (e) { } return; }
    var next = !on();
    try { saveSettingsS({ occasionsOn: next }); } catch (e) { }
    var sw = document.querySelector('#occ-set-v534 .occ-sw');
    if (sw) { sw.className = 'occ-sw' + (next ? ' on' : ''); sw.textContent = next ? 'مفعّلة' : 'مقفولة'; sw.setAttribute('aria-pressed', next ? 'true' : 'false'); }
    setTimeout(function () { settingsCard(); homeCard(); }, 300);
    try { setMsg(okMsg(next ? '🎉 المناسبات اتفعّلت' : 'المناسبات اتقفلت')) } catch (e) { }
  };

  function tick() { try { homeCard(); settingsCard(); } catch (e) { } }
  function start() {
    tick();
    document.addEventListener('click', function () { setTimeout(tick, 700); }, true);
    new MutationObserver(function () { setTimeout(tick, 350); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
