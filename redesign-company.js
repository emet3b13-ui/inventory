/* V514 — شاشات الشركة (الرئيسية · الجرد والعدّ · التقارير) — نفس أيقونات ونظام تصميم ملف محمود */
function svgIcon(name, size = 20, cls = '') {
  const s = `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" class="${cls}"`;
  const map = {
    home: `<svg ${s}><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.8V20a1 1 0 0 0 1 1h4.5v-6h3v6H18a1 1 0 0 0 1-1V9.8"/></svg>`,
    box: `<svg ${s}><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.3 7L12 12l8.7-5"/><path d="M12 22V12"/></svg>`,
    cart: `<svg ${s}><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2.5 3h2.8l2.2 11.2a1.5 1.5 0 0 0 1.5 1.2h8.8a1.5 1.5 0 0 0 1.4-1.1L21 7H6"/></svg>`,
    clip: `<svg ${s}><rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 4v1H9V4z"/><path d="M9 11l2 2 4-4"/><path d="M9 16.5h6"/></svg>`,
    chart: `<svg ${s}><path d="M4 20V12"/><path d="M10 20V6"/><path d="M16 20v-9"/><path d="M22 20H2"/></svg>`,
    wallet: `<svg ${s}><rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M16 12h2.5"/><path d="M2.5 9.5h19"/></svg>`,
    users: `<svg ${s}><circle cx="9" cy="8" r="3.2"/><path d="M3 19c0-3 2.7-5 6-5s6 2 6 5"/><circle cx="17.5" cy="9" r="2.3"/><path d="M16.5 14.3c2.5.4 4.5 2 4.5 4.7"/></svg>`,
    bell: `<svg ${s}><path d="M18 8a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M13.7 20a2 2 0 0 1-3.4 0"/></svg>`,
    eye: `<svg ${s}><path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/></svg>`,
    eyeOff: `<svg ${s}><path d="M3 3l18 18"/><path d="M10.6 10.6a2.5 2.5 0 0 0 2.8 2.8"/><path d="M9.9 5.3A10.7 10.7 0 0 1 12 5c6.2 0 10 7 10 7a17 17 0 0 1-3 3.9"/><path d="M6.4 6.6A17 17 0 0 0 2 12s3.8 7 10 7a10.4 10.4 0 0 0 4.3-.9"/></svg>`,
    search: `<svg ${s}><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.8-3.8"/></svg>`,
    scan: `<svg ${s}><path d="M4 8V6a2 2 0 0 1 2-2h2"/><path d="M16 4h2a2 2 0 0 1 2 2v2"/><path d="M20 16v2a2 2 0 0 1-2 2h-2"/><path d="M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M7 12h10"/></svg>`,
    qr: `<svg ${s}><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 14h3v3h-3z"/><path d="M20 14v.01"/><path d="M14 20h3"/><path d="M20 17v4"/></svg>`,
    back: `<svg ${s}><path d="M9 18l6-6-6-6"/></svg>`,
    chevL: `<svg ${s}><path d="M15 18l-6-6 6-6"/></svg>`,
    chevD: `<svg ${s}><path d="M6 9l6 6 6-6"/></svg>`,
    plus: `<svg ${s}><path d="M12 5v14M5 12h14"/></svg>`,
    minus: `<svg ${s}><path d="M5 12h14"/></svg>`,
    check: `<svg ${s}><path d="M20 6L9 17l-5-5"/></svg>`,
    sync: `<svg ${s}><path d="M21 12a9 9 0 0 0-15.5-6.2L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 15.5 6.2L21 16"/><path d="M21 21v-5h-5"/></svg>`,
    download: `<svg ${s}><path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 20h16"/></svg>`,
    print: `<svg ${s}><path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><rect x="6" y="14" width="12" height="7" rx="1"/></svg>`,
    share: `<svg ${s}><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.3 13.3l7.4 4.4M15.7 6.3L8.3 10.7"/></svg>`,
    calendar: `<svg ${s}><rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M8 2.5v4M16 2.5v4M3 9.5h18"/></svg>`,
    globe: `<svg ${s}><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>`,
    target: `<svg ${s}><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>`,
    warn: `<svg ${s}><circle cx="12" cy="12" r="9"/><path d="M12 8v4.5"/><circle cx="12" cy="16" r="0.6" fill="currentColor"/></svg>`,
    key: `<svg ${s}><circle cx="7.5" cy="14.5" r="4"/><path d="M10.5 11.5L20 2"/><path d="M16 6l2.5 2.5"/></svg>`,
    store: `<svg ${s}><path d="M3 9l2-5h14l2 5"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M5 12v8h14v-8"/></svg>`,
    filter: `<svg ${s}><path d="M4 6h16M7 12h10M10 18h4"/></svg>`,
    x: `<svg ${s}><path d="M18 6L6 18M6 6l12 12"/></svg>`,
    spark: `<svg ${s}><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/></svg>`,
    trendUp: `<svg ${s}><path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/></svg>`,
    trendDown: `<svg ${s}><path d="M3 7l6 6 4-4 8 8"/><path d="M14 17h7v-7"/></svg>`,
  };
  return map[name] || map.box;
}

// Ring progress SVG (MoneyWise style)
function ringSvg(pct, size = 64, stroke = 6, color = 'var(--p)', track = 'var(--p-soft)', label = '') {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (c * Math.max(0, Math.min(100, pct))) / 100;
  return `<div class="relative inline-flex items-center justify-center shrink-0" style="width:${size}px;height:${size}px;">
    <svg width="${size}" height="${size}" style="transform:rotate(-90deg);">
      <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${track}" stroke-width="${stroke}"/>
      <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}"
              stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}" stroke-linecap="round"/>
    </svg>
    <div class="absolute inset-0 flex flex-col items-center justify-center leading-none">
      <span class="font-bold tabular" style="font-size:${Math.max(11, Math.round(size*0.21))}px;color:var(--app-ink);">${pct}%</span>
      ${label ? `<span style="font-size:10px;color:var(--app-muted);margin-top:2px;">${label}</span>` : ''}
    </div>
  </div>`;
}

/* V514 — تصور شاشات الشركة على نفس نظام التصميم: الرئيسية · الجرد والعدّ · التقارير
   الحسابات والمخازن في المقدمة، مفيش نقطة بيع. */

const SCREENS = [
  { id: 'c_home',    num: '01', name: 'الرئيسية (شركة)',      group: 'الشركة', note: 'موديول الحسابات والمخازن في المقدمة: خزينة وذمم، ملخص حسابات الشهر، اختصارات الموديولات، حالة الجرد، وأعمار المتأخرات. مفيش نقطة بيع.' },
  { id: 'c_count',   num: '02', name: 'الجرد والعدّ',          group: 'الشركة', note: 'جرد متعدد المخازن: نسبة إنجاز إجمالية، مطابق/عجز/زيادة، قيمة الفرق، وكارت لكل مخزن بحالته وفريقه والحركة متوقفة عليه.' },
  { id: 'c_reports', num: '03', name: 'التقارير',              group: 'الشركة', note: 'تقارير حسابات ومخازن وضريبية: قائمة الدخل، المركز المالي، التدفقات، ميزان المراجعة، أعمار الديون، تقييم وحركة المخازن، فروق الجرد، ضريبة القيمة المضافة وإقفال السنة.' }
];

const state = {
  screen: 'c_home',
  palette: 'emerald',
  hideNumbers: false,
  repTab: 'مالية',
  toast: null,
  toastTimer: null,
};

function fmt(n) {
  if (state.hideNumbers) return '•••••';
  return Number(n).toLocaleString('en-US');
}

function showToast(msg) {
  state.toast = msg;
  refreshPhone();
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(function () { state.toast = null; refreshPhone(); }, 2200);
}

function goScreen(id) { state.screen = id; refreshAll(); }

function setPalette(p) { state.palette = p; refreshAll(); }

function setMobilePalette(p) {
  setPalette(p);
  document.querySelectorAll('.r5-mobilebar .pal-btn, .r5-pals .pal-btn').forEach(function (b) {
    var on = b.dataset.pal === p;
    b.style.background = on ? 'var(--p)' : '#fff';
    b.style.color = on ? '#fff' : '#5C706C';
    b.style.borderColor = on ? 'var(--p)' : '#E3E9E8';
  });
}

/* ===== الشريط السفلي للشركة: 3 شاشات بس (مفيش بيع) ===== */
function companyNav(active) {
  var items = [
    { id: 'c_home', label: 'الرئيسية', icon: 'home' },
    { id: 'c_count', label: 'الجرد', icon: 'clip' },
    { id: 'c_reports', label: 'التقارير', icon: 'chart' },
  ];
  return '<nav class="company-nav relative shrink-0 h-[70px] px-4 flex items-center justify-around z-20 bottom-nav-shadow" style="background:var(--app-surface);border-top-left-radius:24px;border-top-right-radius:24px;">' +
    items.map(function (it) {
      var act = active === it.id;
      return '<button onclick="goScreen(\'' + it.id + '\')" class="flex flex-col items-center justify-center gap-0.5 w-24 py-1 cursor-pointer transition">' +
        '<span style="color:' + (act ? 'var(--p)' : 'var(--app-subtle)') + ';">' + svgIcon(it.icon, 22) + '</span>' +
        '<span class="text-[11px] ' + (act ? 'font-bold' : 'font-medium') + '" style="color:' + (act ? 'var(--p)' : 'var(--app-muted)') + ';">' + it.label + '</span>' +
        (act ? '<span class="w-5 h-0.5 rounded-full mt-0.5" style="background:var(--p);"></span>' : '<span class="w-5 h-0.5"></span>') +
        '</button>';
    }).join('') + '</nav>';
}

/* ===== 01 · الرئيسية للشركة ===== */
function cHome() {
  var modules = [
    { t: 'الحسابات', s: 'قيود وأرصدة', ic: 'wallet', col: 'var(--p)', bg: 'var(--p-soft)', go: 'c_reports' },
    { t: 'المخازن', s: '4 مخازن', ic: 'box', col: 'var(--app-accent-2)', bg: 'var(--app-accent-2-soft)', go: 'c_count' },
    { t: 'الجرد', s: '2 جاري', ic: 'clip', col: 'var(--app-accent-3)', bg: 'var(--app-accent-3-soft)', go: 'c_count' },
    { t: 'التقارير', s: '27 تقرير', ic: 'chart', col: 'var(--app-purple)', bg: 'var(--app-purple-soft)', go: 'c_reports' },
  ];
  var kpis = [
    { l: 'الخزينة والبنك', v: 486200, ic: 'wallet' },
    { l: 'مستحق على العملاء', v: 212400, ic: 'trendUp' },
    { l: 'مستحق للموردين', v: 168900, ic: 'trendDown' },
  ];
  var ageing = [
    { l: '0 – 30 يوم', v: 18400, pct: 100, col: 'var(--p)' },
    { l: '31 – 60 يوم', v: 15200, pct: 83, col: 'var(--app-accent-2)' },
    { l: '61 – 90 يوم', v: 8700, pct: 47, col: 'var(--app-accent-3)' },
    { l: 'أكتر من 90', v: 4500, pct: 24, col: 'var(--app-danger)' },
  ];
  return `
  <div class="phone-scroll flex-1 pb-24">
    <div class="hero-grad text-white px-5 pt-3 pb-16 rounded-b-[32px] relative overflow-hidden">
      <div class="absolute -top-10 -left-10 w-40 h-40 rounded-full" style="background:rgba(255,255,255,0.08);"></div>
      <div class="relative z-10 flex items-center justify-between mb-4">
        <div class="flex items-center gap-2.5">
          <img src="redesign-logo.png" alt="Inventory" width="34" height="34" style="display:block;width:34px;height:34px;flex:none;filter:drop-shadow(0 6px 14px rgba(0,0,0,.28))">
          <div class="leading-tight">
            <div class="text-sm font-extrabold">شركة النور للتجارة</div>
            <div class="text-[11px] text-white/80">موديول الحسابات والمخازن</div>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <button onclick="showToast('عندك 4 تنبيهات: متأخرات ومخزون')" class="w-9 h-9 rounded-xl flex items-center justify-center relative cursor-pointer" style="background:rgba(255,255,255,0.16);">
            ${svgIcon('bell', 18)}
            <span class="absolute top-1.5 right-1.5 w-2 h-2 rounded-full" style="background:#FBBF24;"></span>
          </button>
          <button onclick="state.hideNumbers=!state.hideNumbers;refreshPhone()" class="w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer" style="background:rgba(255,255,255,0.16);" title="إخفاء أو إظهار الأرقام">
            ${svgIcon(state.hideNumbers ? 'eyeOff' : 'eye', 17)}
          </button>
        </div>
      </div>

      <div class="relative z-10 flex items-center justify-between mb-3">
        <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold" style="background:rgba(255,255,255,0.18);">اليوم · 31 ديسمبر 2026</span>
        <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold" style="background:rgba(255,255,255,0.18);">شركة · 4 مخازن</span>
      </div>

      <div class="relative z-10 grid grid-cols-3 gap-2">
        ${kpis.map(function (k) {
          return '<div class="rounded-2xl p-2.5" style="background:rgba(255,255,255,0.14);border:1px solid rgba(255,255,255,0.16);">' +
            '<div class="text-[10.5px] text-white/80 leading-tight">' + k.l + '</div>' +
            '<div class="text-[13px] font-extrabold tabular mt-1">' + fmt(k.v) + '</div>' +
            '<div class="text-[10px] text-white/70 mt-0.5">جنيه</div></div>';
        }).join('')}
      </div>
    </div>

    <div class="px-5 -mt-10 space-y-3 relative z-10 c-body">
      <!-- ملخص الحسابات -->
      <div class="app-card p-4 space-y-3 c-sec-a">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span class="w-8 h-8 rounded-xl inline-flex items-center justify-center" style="background:var(--p-soft);color:var(--p);">${svgIcon('wallet', 16)}</span>
            <span class="text-[13px] font-extrabold">ملخص الحسابات</span>
          </div>
          <span class="px-2.5 py-1 rounded-full text-[10.5px] font-bold" style="background:var(--app-surface-2);color:var(--app-muted);">ديسمبر 2026</span>
        </div>
        ${[
          ['الإيرادات', 412800, 100, 'var(--p)'],
          ['المصروفات', 328500, 80, 'var(--app-accent-2)'],
          ['صافي الربح', 84300, 20, 'var(--app-success)'],
        ].map(function (r) {
          return '<div class="space-y-1">' +
            '<div class="flex items-center justify-between text-[11.5px]"><span style="color:var(--app-muted);">' + r[0] + '</span><span class="font-extrabold tabular" style="color:' + r[3] + ';">' + fmt(r[1]) + ' ج</span></div>' +
            '<div class="h-1.5 rounded-full overflow-hidden" style="background:var(--app-surface-2);"><div class="h-full rounded-full" style="width:' + r[2] + '%;background:' + r[3] + ';"></div></div></div>';
        }).join('')}
        <div class="flex items-center justify-between pt-1" style="border-top:1px solid var(--app-line);">
          <span class="text-[11px]" style="color:var(--app-muted);">هامش الربح</span>
          <span class="text-[11.5px] font-extrabold" style="color:var(--app-success);">20.4% · +6.2% ${svgIcon('trendUp', 13)}</span>
        </div>
      </div>

      <!-- الموديولات -->
      <div class="grid grid-cols-4 gap-2 c-sec-d">
        ${modules.map(function (m) {
          return '<button onclick="goScreen(\'' + m.go + '\')" class="app-card py-3 px-1 flex flex-col items-center gap-1.5 cursor-pointer">' +
            '<span class="w-10 h-10 rounded-2xl flex items-center justify-center" style="background:' + m.bg + ';color:' + m.col + ';">' + svgIcon(m.ic, 20) + '</span>' +
            '<span class="text-[11px] font-extrabold leading-none">' + m.t + '</span>' +
            '<span class="text-[9.5px] leading-none" style="color:var(--app-muted);">' + m.s + '</span></button>';
        }).join('')}
      </div>

      <!-- حالة الجرد -->
      <div class="app-card p-4 space-y-3 c-sec-b">
        <div class="flex items-center justify-between">
          <span class="text-[13px] font-extrabold">حالة الجرد</span>
          <button onclick="goScreen('c_count')" class="text-[11px] font-bold cursor-pointer" style="color:var(--p);">متابعة العدّ ←</button>
        </div>
        ${[
          { w: 'المخزن الرئيسي', st: 'جارٍ', pct: 62, done: 372, all: 600, col: 'var(--p)', bg: 'var(--p-soft)' },
          { w: 'مخزن فرع المعادي', st: 'لم يبدأ', pct: 0, done: 0, all: 320, col: 'var(--app-accent-2)', bg: 'var(--app-accent-2-soft)' },
        ].map(function (w) {
          return '<div class="space-y-1.5">' +
            '<div class="flex items-center justify-between"><span class="text-[11.5px] font-bold">' + w.w + '</span>' +
            '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold" style="background:' + w.bg + ';color:' + w.col + ';">' + w.st + '</span></div>' +
            '<div class="h-1.5 rounded-full overflow-hidden" style="background:var(--app-surface-2);"><div class="h-full rounded-full" style="width:' + w.pct + '%;background:' + w.col + ';"></div></div>' +
            '<div class="text-[10.5px] tabular" style="color:var(--app-muted);">' + w.done + ' من ' + w.all + ' صنف</div></div>';
        }).join('')}
        <div class="rounded-xl px-3 py-2 text-[11px] font-semibold flex items-center gap-2" style="background:var(--app-accent-2-soft);color:#92400E;">
          ${svgIcon('warn', 15)}<span>الحركة متوقفة على المخزن الرئيسي لحد ما الجرد يتعتمد</span>
        </div>
      </div>

      <!-- المتأخرات وأعمار الديون -->
      <div class="app-card p-4 space-y-3 c-sec-c">
        <div class="flex items-center justify-between">
          <span class="text-[13px] font-extrabold">المتأخرات</span>
          <span class="text-[13px] font-extrabold tabular" style="color:var(--app-danger);">${fmt(46800)} ج</span>
        </div>
        ${ageing.map(function (a) {
          return '<div class="flex items-center gap-2">' +
            '<span class="text-[10.5px] shrink-0" style="width:70px;color:var(--app-muted);">' + a.l + '</span>' +
            '<div class="flex-1 h-2 rounded-full overflow-hidden" style="background:var(--app-surface-2);"><div class="h-full rounded-full" style="width:' + a.pct + '%;background:' + a.col + ';"></div></div>' +
            '<span class="text-[10.5px] font-bold tabular shrink-0" style="width:58px;text-align:left;">' + fmt(a.v) + '</span></div>';
        }).join('')}
        <div class="flex items-center justify-between pt-1" style="border-top:1px solid var(--app-line);">
          <span class="text-[11px]" style="color:var(--app-muted);">3 عملاء متأخرين · أقدم 21 يوم</span>
          <button onclick="showToast('كشف أعمار الديون جاهز للتصدير')" class="text-[11px] font-bold cursor-pointer" style="color:var(--p);">كشف الأعمار ←</button>
        </div>
      </div>
    </div>
  </div>
  ${companyNav('c_home')}`;
}

/* ===== 02 · الجرد والعدّ (متعدد المخازن) ===== */
function cCount() {
  var stores = [
    { w: 'المخزن الرئيسي', code: 'WH-01', st: 'جارٍ', pct: 62, done: 372, all: 600, team: 3, col: 'var(--p)', bg: 'var(--p-soft)', act: 'متابعة العدّ', frozen: true },
    { w: 'مخزن فرع المعادي', code: 'WH-02', st: 'لم يبدأ', pct: 0, done: 0, all: 320, team: 0, col: 'var(--app-accent-2)', bg: 'var(--app-accent-2-soft)', act: 'بدء الجرد', frozen: false },
    { w: 'مخزن الخامات', code: 'WH-03', st: 'معتمد', pct: 100, done: 120, all: 120, team: 2, col: 'var(--app-success)', bg: 'var(--app-success-soft)', act: 'عرض المحضر', frozen: false },
    { w: 'مخزن التوزيع (سيارات)', code: 'WH-04', st: 'جارٍ', pct: 60, done: 120, all: 200, team: 1, col: 'var(--app-accent-3)', bg: 'var(--app-accent-3-soft)', act: 'متابعة العدّ', frozen: true },
  ];
  return `
  <div class="phone-scroll flex-1 pb-24">
    <div class="hero-grad text-white px-5 pt-3 pb-14 rounded-b-[32px] relative overflow-hidden">
      <div class="absolute -top-12 -right-12 w-44 h-44 rounded-full" style="background:rgba(255,255,255,0.07);"></div>
      <div class="relative z-10 flex items-center justify-between mb-4">
        <div class="flex items-center gap-2.5">
          <img src="redesign-logo.png" alt="Inventory" width="34" height="34" style="display:block;width:34px;height:34px;flex:none;filter:drop-shadow(0 6px 14px rgba(0,0,0,.28))">
          <div class="leading-tight">
            <div class="text-sm font-extrabold">الجرد والعدّ</div>
            <div class="text-[11px] text-white/80">شركة النور للتجارة · 4 مخازن</div>
          </div>
        </div>
        <button onclick="showToast('اختيار المخزن من القائمة تحت')" class="w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer" style="background:rgba(255,255,255,0.16);">${svgIcon('filter', 17)}</button>
      </div>
      <div class="relative z-10 flex items-center justify-between">
        <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold" style="background:rgba(255,255,255,0.18);">1,240 صنف إجمالي</span>
        <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold" style="background:rgba(255,255,255,0.18);">فريق 6 عدّادين</span>
      </div>
    </div>

    <div class="px-5 -mt-9 space-y-3 relative z-10 c-body c-body-count">
      <!-- إنجاز العدّ -->
      <div class="app-card p-4 c-sec-a">
        <div class="flex items-center gap-4">
          ${ringSvg(65, 84, 9, 'var(--p)', 'var(--p-soft)', 'مكتمل')}
          <div class="flex-1 min-w-0 space-y-1">
            <div class="text-[13px] font-extrabold">تم عدّ 810 من 1,240</div>
            <div class="text-[11px]" style="color:var(--app-muted);">430 صنف متبقي · 2 مخزن شغّال</div>
            <div class="text-[11px] font-bold tabular" style="color:var(--app-danger);">قيمة الفرق −18,400 ج</div>
          </div>
        </div>
        <div class="grid grid-cols-3 gap-2 mt-3">
          ${[['مطابق', 744, 'var(--app-success)', 'var(--app-success-soft)'], ['عجز', 41, 'var(--app-danger)', 'var(--app-danger-soft)'], ['زيادة', 25, 'var(--app-accent-2)', 'var(--app-accent-2-soft)']].map(function (c) {
            return '<div class="rounded-xl p-2 text-center" style="background:' + c[3] + ';">' +
              '<div class="text-[15px] font-extrabold tabular" style="color:' + c[2] + ';">' + c[1] + '</div>' +
              '<div class="text-[10px]" style="color:var(--app-muted);">' + c[0] + '</div></div>';
          }).join('')}
        </div>
      </div>

      <!-- المخازن -->
      <div class="c-wh space-y-3">
      <div class="c-wh-head flex items-center justify-between px-1">
        <h3 class="text-sm font-extrabold">المخازن</h3>
        <button onclick="showToast('إضافة مخزن جديد — في التصميم الكامل')" class="text-[11px] font-bold cursor-pointer" style="color:var(--p);">+ مخزن</button>
      </div>

      <div class="grid grid-cols-1 gap-2.5">
      ${stores.map(function (s) {
        return '<div class="app-card p-3.5 space-y-2.5">' +
          '<div class="flex items-start justify-between gap-2">' +
            '<div class="flex items-center gap-2.5 min-w-0">' +
              '<span class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style="background:' + s.bg + ';color:' + s.col + ';">' + svgIcon('box', 17) + '</span>' +
              '<div class="min-w-0"><div class="text-[12px] font-extrabold truncate">' + s.w + '</div>' +
              '<div class="text-[10px] tabular" style="color:var(--app-muted);">' + s.code + ' · ' + (s.team ? s.team + ' عدّادين' : 'مفيش فريق بعد') + '</div></div>' +
            '</div>' +
            '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0" style="background:' + s.bg + ';color:' + s.col + ';">' + s.st + '</span>' +
          '</div>' +
          '<div class="h-1.5 rounded-full overflow-hidden" style="background:var(--app-surface-2);"><div class="h-full rounded-full" style="width:' + s.pct + '%;background:' + s.col + ';"></div></div>' +
          '<div class="flex items-center justify-between">' +
            '<span class="text-[10.5px] tabular" style="color:var(--app-muted);">' + s.done + ' / ' + s.all + ' صنف' + (s.frozen ? ' · الحركة متوقفة' : '') + '</span>' +
            '<button onclick="showToast(\'' + s.act + ' — ' + s.w + '\')" class="px-3 py-1 rounded-full text-[10.5px] font-bold cursor-pointer" style="background:' + s.col + ';color:#fff;">' + s.act + '</button>' +
          '</div></div>';
      }).join('')}
      </div>

      <div class="rounded-2xl px-3.5 py-2.5 text-[11px] font-semibold flex items-center gap-2" style="background:var(--app-surface-2);color:var(--app-muted);">
        ${svgIcon('sync', 15)}<span>آخر مزامنة للعدّ من الموبايل: 9:41 ص · 3 أجهزة متصلة</span>
      </div>
      </div>
    </div>
  </div>
  ${companyNav('c_count')}`;
}

/* ===== 03 · التقارير (حسابات ومخازن) ===== */
function cReports() {
  var tabs = ['مالية', 'مخازن', 'ضريبية'];
  var data = {
    'مالية': [
      ['قائمة الدخل', 'ديسمبر 2026 · اتولدت النهاردة', 'chart', 'var(--p)', 'var(--p-soft)'],
      ['المركز المالي', 'حتى 31 ديسمبر 2026', 'clip', 'var(--app-accent-3)', 'var(--app-accent-3-soft)'],
      ['التدفقات النقدية', 'ديسمبر 2026', 'sync', 'var(--app-accent-2)', 'var(--app-accent-2-soft)'],
      ['ميزان المراجعة', 'كل الحسابات · متوازن ✓', 'wallet', 'var(--app-purple)', 'var(--app-purple-soft)'],
      ['أعمار الديون', 'عملاء وموردين · 4 فترات', 'users', 'var(--app-danger)', 'var(--app-danger-soft)'],
    ],
    'مخازن': [
      ['تقييم المخزون', '4 مخازن · 1,240 صنف', 'box', 'var(--p)', 'var(--p-soft)'],
      ['حركة المخازن', 'تحويلات وإذون · ديسمبر', 'sync', 'var(--app-accent-3)', 'var(--app-accent-3-soft)'],
      ['فروق الجرد', 'آخر محضر معتمد 24/12', 'clip', 'var(--app-accent-2)', 'var(--app-accent-2-soft)'],
      ['أصناف بدون حركة', '86 صنف · أكتر من 90 يوم', 'filter', 'var(--app-danger)', 'var(--app-danger-soft)'],
      ['حدود إعادة الطلب', '12 صنف تحت الحد', 'warn', 'var(--app-purple)', 'var(--app-purple-soft)'],
    ],
    'ضريبية': [
      ['ضريبة القيمة المضافة', 'نوفمبر · تم التقديم', 'key', 'var(--p)', 'var(--p-soft)'],
      ['إقفال السنة المالية', '2026 · مسودة', 'calendar', 'var(--app-accent-3)', 'var(--app-accent-3-soft)'],
      ['إقرار المرتبات والتأمينات', 'ديسمبر 2026', 'users', 'var(--app-accent-2)', 'var(--app-accent-2-soft)'],
    ],
  };
  var months = [['يوليو', 58], ['أغسطس', 66], ['سبتمبر', 72], ['أكتوبر', 84], ['نوفمبر', 92], ['ديسمبر', 100]];
  var rows = data[state.repTab];

  return `
  <div class="phone-scroll flex-1 px-5 pt-2.5 pb-24 space-y-4 c-rep-page">
    <div class="flex items-center justify-between">
      <button onclick="goScreen('c_home')" class="w-9 h-9 rounded-xl app-card flex items-center justify-center cursor-pointer">${svgIcon('back', 18)}</button>
      <div class="text-center leading-tight">
        <h2 class="text-base font-extrabold">التقارير</h2>
        <div class="text-[10.5px]" style="color:var(--app-muted);">شركة النور للتجارة</div>
      </div>
      <button onclick="showToast('تصدير التقرير PDF · Excel')" class="w-9 h-9 rounded-xl app-card flex items-center justify-center cursor-pointer" style="color:var(--p);">${svgIcon('download', 18)}</button>
    </div>

    <!-- KPI مزدوج -->
    <div class="rounded-3xl p-4 text-white relative overflow-hidden c-sec-a" style="background:linear-gradient(135deg,var(--p-bright),var(--p-deep));box-shadow:var(--app-shadow-hero);">
      <div class="absolute -bottom-10 -left-6 w-32 h-32 rounded-full" style="background:rgba(255,255,255,0.08);"></div>
      <div class="relative z-10 flex items-center justify-between mb-3">
        <span class="text-[11px] text-white/80">الفترة: ديسمبر 2026</span>
        <span class="px-2 py-0.5 rounded-full text-[10px] font-bold" style="background:rgba(255,255,255,0.2);">مقارنة بنوفمبر</span>
      </div>
      <div class="relative z-10 grid grid-cols-2 gap-3">
        <div>
          <div class="text-[11px] text-white/80">الإيرادات</div>
          <div class="text-xl font-extrabold tabular mt-0.5">${fmt(412800)} <span class="text-xs">ج</span></div>
          <div class="text-[10.5px] text-white/75 mt-0.5 flex items-center gap-1">${svgIcon('trendUp', 12)} +8.4%</div>
        </div>
        <div class="border-r border-white/20 pr-3">
          <div class="text-[11px] text-white/80">صافي الربح</div>
          <div class="text-xl font-extrabold tabular mt-0.5">${fmt(84300)} <span class="text-xs">ج</span></div>
          <div class="text-[10.5px] text-white/75 mt-0.5 flex items-center gap-1">${svgIcon('trendUp', 12)} +6.2%</div>
        </div>
      </div>
    </div>

    <!-- أعمدة 6 شهور -->
    <div class="app-card p-4 c-sec-b">
      <div class="flex items-center justify-between mb-3">
        <span class="text-[12.5px] font-extrabold">الإيرادات آخر 6 شهور</span>
        <span class="text-[10.5px]" style="color:var(--app-muted);">بالجنيه</span>
      </div>
      <div class="flex items-end justify-between gap-2" style="height:96px;">
        ${months.map(function (m, i) {
          var last = i === months.length - 1;
          return '<div class="flex-1 flex flex-col items-center justify-end gap-1" style="height:100%;">' +
            '<div class="w-full rounded-t-lg" style="height:' + m[1] + '%;background:' + (last ? 'var(--p)' : 'var(--p-soft-2)') + ';"></div>' +
            '<span class="text-[9.5px] ' + (last ? 'font-extrabold' : '') + '" style="color:' + (last ? 'var(--p)' : 'var(--app-muted)') + ';">' + m[0] + '</span></div>';
        }).join('')}
      </div>
    </div>

    <!-- تبويبات + قائمة -->
    <div class="c-rep space-y-3">
    <div class="flex items-center gap-2 overflow-x-auto no-scrollbar">
      ${tabs.map(function (t) {
        return '<button onclick="state.repTab=\'' + t + '\';refreshPhone()" class="px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer" style="' +
          (state.repTab === t ? 'background:var(--p);color:#fff;' : 'background:var(--app-surface);color:var(--app-muted);box-shadow:var(--app-shadow-card);') + '">' + t + '</button>';
      }).join('')}
    </div>

    <!-- قائمة التقارير -->
    <div class="grid grid-cols-1 gap-2">
      ${rows.map(function (r) {
        return '<button onclick="showToast(\'فتح تقرير: ' + r[0] + '\')" class="app-card p-3 w-full flex items-center gap-3 text-right cursor-pointer">' +
          '<span class="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0" style="background:' + r[4] + ';color:' + r[3] + ';">' + svgIcon(r[2], 18) + '</span>' +
          '<span class="flex-1 min-w-0"><span class="block text-[12px] font-extrabold">' + r[0] + '</span>' +
          '<span class="block text-[10.5px] mt-0.5" style="color:var(--app-muted);">' + r[1] + '</span></span>' +
          '<span style="color:var(--app-subtle);">' + svgIcon('chevL', 17) + '</span></button>';
      }).join('')}
    </div>

    <div class="rounded-2xl px-3.5 py-2.5 text-[11px] flex items-center gap-2" style="background:var(--app-surface-2);color:var(--app-muted);">
      ${svgIcon('warn', 15)}<span>التقارير المالية بتتولد من القيود المرحّلة بس — أي قيد مسودة مش بيظهر في الأرقام</span>
    </div>
    </div>
  </div>
  ${companyNav('c_reports')}`;
}

function renderOverlays() {
  if (!state.toast) return '';
  return '<div class="absolute left-1/2 bottom-24 z-50 px-4 py-2.5 rounded-2xl text-white text-xs font-bold shadow-lg toast-animate" style="background:rgba(15,35,32,.92);transform:translateX(-50%);">' + state.toast + '</div>';
}

function renderScreen(id) {
  switch (id) {
    case 'c_home': return cHome();
    case 'c_count': return cCount();
    case 'c_reports': return cReports();
    default: return cHome();
  }
}

function refreshPhone() {
  var phoneTheme = document.getElementById('interactive-phone-theme');
  phoneTheme.setAttribute('data-palette', state.palette);
  var sb = document.getElementById('phone-statusbar');
  var darkTop = ['c_home', 'c_count'].indexOf(state.screen) >= 0;
  sb.style.background = darkTop ? 'linear-gradient(90deg, var(--p-bright), var(--p))' : 'var(--app-surface)';
  sb.style.color = darkTop ? '#FFFFFF' : 'var(--app-ink)';
  document.getElementById('interactive-phone-screen').style.background = 'var(--app-canvas)';
  document.getElementById('phone-body').innerHTML = renderScreen(state.screen);
  document.getElementById('phone-overlay').innerHTML = renderOverlays();
  var body = document.getElementById('phone-body');
  body.className = 'flex-1 flex flex-col min-h-0 relative';
  var sc = body.querySelector('.phone-scroll');
  if (sc) sc.scrollTop = 0;
  paintNav();
}

function refreshAll() {
  var idx = SCREENS.findIndex(function (s) { return s.id === state.screen; });
  var counter = document.getElementById('screen-counter');
  if (counter) counter.textContent = (idx + 1) + ' / ' + SCREENS.length;
  var list = document.getElementById('screen-list');
  if (list) {
    list.innerHTML = SCREENS.map(function (s) {
      var act = s.id === state.screen;
      return '<button onclick="goScreen(\'' + s.id + '\')" class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs transition cursor-pointer whitespace-nowrap shrink-0 text-right" style="' +
        (act ? 'background:var(--p);color:#fff;font-weight:800;' : 'color:var(--app-ink);') + '">' +
        '<span class="flex items-center gap-2"><span class="tabular opacity-75">' + s.num + '</span><span>' + s.name + '</span></span></button>';
    }).join('');
  }
  refreshPhone();
}

/* ===== زرار «الشاشات» على الموبايل + Bottom Sheet ===== */
(function navInit() {
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" width="16" height="16"><rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/></svg>';
  var PAL = [['emerald', 'زمردي'], ['sapphire', 'ياقوتي'], ['terracotta', 'تيراكوتا']];
  var chip = document.getElementById('cp-screens');
  var back = document.createElement('div'); back.className = 'nv-back';
  var sheet = document.createElement('div'); sheet.className = 'nv-sheet'; sheet.setAttribute('role', 'dialog');
  sheet.innerHTML = '<div class="nv-grip"></div>' +
    '<div class="nv-head"><h3>شاشات الشركة</h3><button class="nv-close" type="button" aria-label="قفل">✕</button></div>' +
    '<div class="nv-pals">' + PAL.map(function (p) { return '<button type="button" data-pal="' + p[0] + '">' + p[1] + '</button>'; }).join('') + '</div>' +
    '<div class="nv-list"></div>';
  document.body.appendChild(back); document.body.appendChild(sheet);
  var list = sheet.querySelector('.nv-list');

  window.paintNav = function () {
    list.innerHTML = SCREENS.map(function (s) {
      var on = s.id === state.screen;
      return '<button type="button" data-go="' + s.id + '" class="' + (on ? 'on' : '') + '"><i>' + s.num + '</i>' + s.name + '</button>';
    }).join('');
    sheet.querySelectorAll('.nv-pals button').forEach(function (b) { b.classList.toggle('on', b.dataset.pal === state.palette); });
    var i = SCREENS.findIndex(function (s) { return s.id === state.screen; });
    var c = document.getElementById('nv-count'); if (c) c.textContent = (i + 1) + '/' + SCREENS.length;
  };
  function open() { paintNav(); back.classList.add('on'); sheet.classList.add('on'); }
  function close() { back.classList.remove('on'); sheet.classList.remove('on'); }
  if (chip) chip.addEventListener('click', open);
  window.openScreens = open;
  back.addEventListener('click', close);
  sheet.querySelector('.nv-close').addEventListener('click', close);
  sheet.addEventListener('click', function (e) {
    var b = e.target.closest('[data-go]');
    if (b) { goScreen(b.dataset.go); window.scrollTo(0, 0); close(); return; }
    var p = e.target.closest('[data-pal]');
    if (p) { setMobilePalette(p.dataset.pal); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
})();

refreshAll();
