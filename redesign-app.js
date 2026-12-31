
// ==================== STATE & DATA ====================
const SCREENS = [
  { id: 'welcome',         num: '01', name: 'الترحيب (Welcome)',          group: 'البداية',   refs: ['klim3p', 'thehin'],
    note: 'خلفية تدرج عميق مريح للعين بدل الأزرق الحاد، مع بطاقة معاينة عائمة مائلة بأعمدة بيانية حية وشارة +12% وزر أبيض نقي للدخول وزجاجي للديمو.' },
  { id: 'auth',            num: '02', name: 'الدخول وتسجيل الشركة',       group: 'البداية',   refs: ['dw86eg', 'sykx2t', 'cpfvyn'],
    note: 'دمج شاشة الدخول البرتقالية مع نظافة Daftra: 3 تبويبات موحّدة (دخول / تسجيل شركة / كود التفعيل)، علامة مائية خفيفة، علامة صح خضراء، وخيار مسح QR.' },
  { id: 'home',            num: '03', name: 'الرئيسية (Dashboard)',       group: 'الأساسية',  refs: ['9h18wp', 'thehin'],
    note: 'بطاقة رصيد/مبيعات منحنية بإخفاء الأرقام، مع البطاقة المتداخلة المستوحاة من MoneyWise لعرض هدف اليوم بحلقة تقدم، و4 اختصارات Squircle وتنبيهات مرتبة.' },
  { id: 'pos',             num: '04', name: 'الكاشير (بيع جديد)',         group: 'المبيعات',  refs: ['wvpn1g', '5bqwl9'],
    note: 'استبدال أيقونة الصندوق المكررة برسوم Vector مخصصة ونظيفة لكل صنف، تبويبات تصنيف كبسولية، عداد +/- فوري، وشريط فاتورة ديناميكي أسفل الشاشة.' },
  { id: 'invoice',         num: '05', name: 'الفاتورة والدفع',            group: 'المبيعات',  refs: ['sykx2t', 'xc9yn2'],
    note: 'شاشة مكملة لتدفق البيع بتصميم إيصال أنيق بحافة منقطة، اختيار طريقة الدفع (كاش / انستاباي / آجل)، خصم سريع، وطباعة أو مشاركة واتساب.' },
  { id: 'inventory',       num: '06', name: 'الأصناف والمخزون',           group: 'المخزون',   refs: ['78vv24', 'xfwtgu'],
    note: 'مبدّل المخزن، ملخص سريع للنواقص، فلاتر حالة كبسولية، وصفوف أصناف سهلة المسح البصري مع SKU وشارة حالة وتزويد سريع.' },
  { id: 'stocktaking',     num: '07', name: 'الجرد والمحاضر',             group: 'الجرد',     refs: ['xfwtgu', 'xc9yn2'],
    note: 'ملخص إنجاز الجرد بحلقة تقدم، بطاقات بشريط معدود/متبقي ونقطة مزامنة، وBottom Sheet تفاعلية عند الضغط على أي محضر لعرض الإجراءات.' },
  { id: 'stocktake_new',   num: '08', name: 'إضافة جرد جديد',             group: 'الجرد',     refs: ['xcpe7o'],
    note: 'نموذج رأسي هادئ مستوحى من Daftra: اختيار المخزن والتاريخ والملاحظة، وبطاقات Radio مرئية لاختيار طريقة استيراد الأصناف.' },
  { id: 'stocktake_count', num: '09', name: 'العدّ السريع والباركود',     group: 'الجرد',     refs: ['78vv24'],
    note: 'شريط تقدم عدّ حي أعلى الشاشة، فلاتر سريعة، عداد فعلي يحسب الفرق (مطابق / عجز / زيادة) فورًا، وزر مسح الباركود الثابت.' },
  { id: 'accounts',        num: '10', name: 'الحسابات والمصروفات',        group: 'المالية',   refs: ['bolodq', '5bqwl9'],
    note: 'تحفة MoneyWise البصرية: حلقة Donut متعددة القطاعات للميزانية، تنبيه ذكي، أهداف مالية بأشرطة تقدم رفيعة، وقائمة عملاء عليهم متأخرات.' },
  { id: 'reports',         num: '11', name: 'التقارير والإحصائيات',       group: 'المالية',   refs: ['ku8m9t'],
    note: 'مستوحاة من Daftr الإحصائيات العربية: بطاقة KPI مزدوجة بتدرج عميق، رسم أعمدة أسبوعية مزدوج بتلميحات حية، ومحوّل تبويبات + حلقة توزيع.' },
];

const state = {
  mode: 'interactive',
  palette: 'emerald',
  screen: 'home',
  hideNumbers: false,
  authTab: 'login',
  posCat: 'الكل',
  posSearch: '',
  cart: { 1: 2, 2: 3, 4: 1 },
  discountPct: 0,
  paymentMethod: 'كاش',
  invFilter: 'الكل',
  invSearch: '',
  selectedStocktake: null,
  stocktakeImport: 'all',
  stCountFilter: 'الكل',
  accTab: 'الكل',
  repTab: 'مبيعات',
  repSelectedWeek: 2,
  toast: null,
  toastTimer: null,
  products: [
    { id: 1, sku: '#101', name: 'زيت ذرة 1 لتر', cat: 'بقالة', price: 65, stock: 24, min: 8, unit: 'زجاجة', icon: 'oil', tint: '#FEF3DF', color: '#D98218' },
    { id: 2, sku: '#102', name: 'سكر أبيض 1 كجم', cat: 'بقالة', price: 32, stock: 6, min: 15, unit: 'كيس', icon: 'sugar', tint: '#E8F2FC', color: '#2563EB' },
    { id: 3, sku: '#103', name: 'أرز مصري 1 كجم', cat: 'بقالة', price: 36, stock: 42, min: 12, unit: 'كيس', icon: 'rice', tint: '#E7F5EF', color: '#0B7A64' },
    { id: 4, sku: '#104', name: 'شاي ناعم 250 جم', cat: 'مشروبات', price: 48, stock: 18, min: 10, unit: 'علبة', icon: 'tea', tint: '#FBEAE8', color: '#C2410C' },
    { id: 5, sku: '#105', name: 'لبن كامل 1 لتر', cat: 'ألبان', price: 42, stock: 0, min: 10, unit: 'عبوة', icon: 'milk', tint: '#ECF4FE', color: '#0284C7' },
    { id: 6, sku: '#106', name: 'مسحوق غسيل 1 كجم', cat: 'منظفات', price: 85, stock: 4, min: 8, unit: 'عبوة', icon: 'soap', tint: '#F1EDFD', color: '#6D4AFF' },
  ],
  stocktakes: [
    { id: 12, warehouse: 'المخزن الرئيسي', date: '31/12/2026', status: 'مفتوح', synced: false, total: 50, counted: 38 },
    { id: 11, warehouse: 'ثلاجة العرض الأمامية', date: '29/12/2026', status: 'مفتوح', synced: true, total: 24, counted: 18 },
    { id: 10, warehouse: 'مخزن الخامات', date: '24/12/2026', status: 'معتمد', synced: true, total: 65, counted: 65 },
  ],
  countItems: [
    { id: 1, sku: '#101', name: 'زيت ذرة 1 لتر', sys: 24, actual: 24, unit: 'زجاجة' },
    { id: 2, sku: '#102', name: 'سكر أبيض 1 كجم', sys: 8, actual: 6, unit: 'كيس' },
    { id: 3, sku: '#103', name: 'أرز مصري 1 كجم', sys: 40, actual: 42, unit: 'كيس' },
    { id: 4, sku: '#104', name: 'شاي ناعم 250 جم', sys: 18, actual: null, unit: 'علبة' },
    { id: 5, sku: '#105', name: 'لبن كامل 1 لتر', sys: 5, actual: null, unit: 'عبوة' },
  ],
  debts: [
    { id: 1, name: 'سوبر ماركت الهدى', phone: '010••••421', amount: 2150, days: 'متأخر 5 أيام', paid: false },
    { id: 2, name: 'كافيه السعادة', phone: '012••••883', amount: 1450, days: 'متأخر 12 يوم', paid: false },
    { id: 3, name: 'مطعم أبو يوسف', phone: '011••••109', amount: 1150, days: 'يستحق اليوم', paid: false },
  ]
};

// ==================== CUSTOM SVG ICONS & ILLUSTRATIONS ====================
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

// Custom cohesive product vector illustrations (replaces generic repeated blue cube!)
function productIllustration(type, size = 44) {
  const map = {
    oil: `<svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none">
      <rect x="20" y="5" width="8" height="5" rx="2" fill="#B45309"/>
      <path d="M18 10h12l4 9v19a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V19l4-9z" fill="#FBBF24"/>
      <path d="M18 10h6v32h-6a4 4 0 0 1-4-4V19l4-9z" fill="#F59E0B" opacity="0.55"/>
      <rect x="17" y="23" width="14" height="10" rx="3" fill="#FFFBEB"/>
      <path d="M24 25.5c2 2.4 2.8 3.6 2.8 4.6a2.8 2.8 0 0 1-5.6 0c0-1 .8-2.2 2.8-4.6z" fill="#D97706"/>
    </svg>`,
    sugar: `<svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none">
      <path d="M14 9l4 4h12l4-4 1 30a4 4 0 0 1-4 4H17a4 4 0 0 1-4-4l1-30z" fill="#DBEAFE"/>
      <path d="M13 21h22v11H13z" fill="#3B82F6"/>
      <rect x="20" y="24" width="8" height="5" rx="1.5" fill="#EFF6FF"/>
      <path d="M14 9h20l-2 4H16l-2-4z" fill="#93C5FD"/>
      <circle cx="19" cy="36" r="1.4" fill="#60A5FA"/><circle cx="24" cy="38" r="1.2" fill="#60A5FA"/><circle cx="29" cy="36" r="1.4" fill="#60A5FA"/>
    </svg>`,
    rice: `<svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none">
      <rect x="12" y="13" width="24" height="28" rx="6" fill="#0B7A64" opacity="0.88"/>
      <path d="M15 13c0-3 3.5-5 9-5s9 2 9 5" stroke="#065F46" stroke-width="2.5" fill="#10B981" opacity="0.4"/>
      <circle cx="24" cy="27" r="7" fill="#ECFDF5"/>
      <ellipse cx="22" cy="26.5" rx="1.5" ry="3" transform="rotate(-25 22 26.5)" fill="#059669"/>
      <ellipse cx="26.2" cy="27.5" rx="1.5" ry="3" transform="rotate(20 26.2 27.5)" fill="#0B7A64"/>
    </svg>`,
    tea: `<svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none">
      <rect x="11" y="11" width="26" height="30" rx="5" fill="#EA580C"/>
      <rect x="11" y="11" width="26" height="8" rx="4" fill="#C2410C"/>
      <circle cx="24" cy="29" r="7" fill="#FFEDD5"/>
      <path d="M24 33c3.5-1 5-4 4.5-7.5-3.5.5-5.5 2.5-4.5 7.5z" fill="#15803D"/>
      <path d="M24 33c-2.5-.8-3.5-2.8-3.2-5 2.2.3 3.5 1.8 3.2 5z" fill="#16A34A"/>
    </svg>`,
    milk: `<svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none">
      <path d="M16 14l8-7 8 7v26a3 3 0 0 1-3 3H19a3 3 0 0 1-3-3V14z" fill="#E0F2FE"/>
      <path d="M16 14h16l-8-7-8 7z" fill="#38BDF8"/>
      <rect x="16" y="21" width="16" height="12" fill="#0284C7"/>
      <path d="M24 23.5c1.8 2.2 2.6 3.3 2.6 4.2a2.6 2.6 0 0 1-5.2 0c0-.9.8-2 2.6-4.2z" fill="#FFFFFF"/>
      <rect x="25" y="7" width="5" height="3.5" rx="1.2" fill="#0369A1"/>
    </svg>`,
    soap: `<svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none">
      <rect x="19" y="5" width="10" height="5" rx="2" fill="#5B21B6"/>
      <path d="M15 12h18l3 9v18a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4V21l3-9z" fill="#8B5CF6"/>
      <circle cx="24" cy="27" r="7" fill="#F5F3FF"/>
      <circle cx="21" cy="26" r="2.2" fill="#C4B5FD"/>
      <circle cx="26.5" cy="29" r="3" fill="#7C3AED" opacity="0.7"/>
      <circle cx="26" cy="23.5" r="1.4" fill="#A78BFA"/>
    </svg>`,
  };
  return map[type] || map.rice;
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

// Donut multi-segment SVG
function donutSvg(segments, size = 166, stroke = 17, centerTop = '', centerMid = '', centerBot = '') {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const total = segments.reduce((a, s) => a + s.value, 0) || 1;
  let acc = 0;
  const gap = 4;
  const circles = segments.map(s => {
    const len = Math.max(0, (s.value / total) * c - gap);
    const dash = `${len.toFixed(2)} ${(c - len).toFixed(2)}`;
    const off = (-(acc / total) * c).toFixed(2);
    acc += s.value;
    return `<circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${s.color}" stroke-width="${stroke}" stroke-dasharray="${dash}" stroke-dashoffset="${off}" stroke-linecap="butt"/>`;
  }).join('');
  return `<div class="relative inline-flex items-center justify-center" style="width:${size}px;height:${size}px;">
    <svg width="${size}" height="${size}" style="transform:rotate(-90deg);">
      <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(--app-surface-2)" stroke-width="${stroke}"/>
      ${circles}
    </svg>
    <div class="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
      ${centerTop ? `<div class="mb-1">${centerTop}</div>` : ''}
      <div class="text-xl font-extrabold tabular leading-none" style="color:var(--app-ink);">${centerMid}</div>
      ${centerBot ? `<div class="text-xs mt-1" style="color:var(--app-muted);">${centerBot}</div>` : ''}
    </div>
  </div>`;
}

// Money display helper respecting eye toggle
function fmtMoney(n) {
  if (state.hideNumbers) return '•••••';
  return Number(n).toLocaleString('en-US') + ' ج';
}

// Bottom Navigation Bar (floating modern bar inspired by MoneyWise + 9h18wp + Daftr)
function renderBottomNav(active) {
  const items = [
    { id: 'home', label: 'الرئيسية', icon: 'home' },
    { id: 'inventory', label: 'الأصناف', icon: 'box' },
    { id: 'pos', label: 'بيع', icon: 'cart', fab: true },
    { id: 'stocktaking', label: 'الجرد', icon: 'clip' },
    { id: 'reports', label: 'التقارير', icon: 'chart' },
  ];
  return `
  <nav class="relative shrink-0 h-[70px] px-2 flex items-center justify-around z-20 bottom-nav-shadow" style="background:var(--app-surface);border-top-left-radius:24px;border-top-right-radius:24px;">
    ${items.map(it => {
      if (it.fab) {
        return `<button onclick="goScreen('pos')" class="relative -mt-8 flex flex-col items-center cursor-pointer group" aria-label="${it.label}">
          <div class="w-14 h-14 rounded-full hero-grad text-white flex items-center justify-center fab-shadow transition group-hover:scale-105">
            ${svgIcon('cart', 24)}
          </div>
          <span class="text-[11px] font-bold mt-1" style="color:var(--p);">${it.label}</span>
        </button>`;
      }
      const isAct = active === it.id;
      return `<button onclick="goScreen('${it.id}')" class="flex flex-col items-center justify-center gap-0.5 w-14 py-1 cursor-pointer transition">
        <span style="color:${isAct ? 'var(--p)' : 'var(--app-subtle)'};">${svgIcon(it.icon, 21)}</span>
        <span class="text-[11px] ${isAct ? 'font-bold' : 'font-medium'}" style="color:${isAct ? 'var(--p)' : 'var(--app-muted)'};">${it.label}</span>
        ${isAct ? `<span class="w-4 h-0.5 rounded-full mt-0.5" style="background:var(--p);"></span>` : `<span class="w-4 h-0.5"></span>`}
      </button>`;
    }).join('')}
  </nav>`;
}

// ==================== SCREEN RENDERERS ====================
function renderScreen(id) {
  switch (id) {
    case 'welcome':         return screenWelcome();
    case 'auth':            return screenAuth();
    case 'home':            return screenHome();
    case 'pos':             return screenPos();
    case 'invoice':         return screenInvoice();
    case 'inventory':       return screenInventory();
    case 'stocktaking':     return screenStocktaking();
    case 'stocktake_new':   return screenStocktakeNew();
    case 'stocktake_count': return screenStocktakeCount();
    case 'accounts':        return screenAccounts();
    case 'reports':         return screenReports();
    default:                return screenHome();
  }
}

// 1. WELCOME
function screenWelcome() {
  return `
  <div class="flex-1 flex flex-col justify-between hero-grad text-white px-6 pt-5 pb-7 relative overflow-hidden">
    <!-- Ambient soft rings -->
    <div class="absolute -top-16 -left-16 w-56 h-56 rounded-full" style="background:rgba(255,255,255,0.08);"></div>
    <div class="absolute bottom-24 -right-20 w-64 h-64 rounded-full" style="background:rgba(255,255,255,0.06);"></div>

    <div class="relative z-10 flex items-center justify-between">
      <img src="redesign-logo.png" alt="Inventory" width="36" height="36" style="display:block;width:36px;height:36px;flex:none;filter:drop-shadow(0 8px 18px rgba(0,0,0,.38))">
      <button onclick="showToast('تم تجهيز اللغة الإنجليزية في النسخة النهائية')" class="px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer" style="background:rgba(255,255,255,0.16);border:1px solid rgba(255,255,255,0.22);">
        ${svgIcon('globe', 14)} English
      </button>
    </div>

    <div class="relative z-10 text-center space-y-5 my-auto py-4">
      <div class="space-y-2">
        <h2 class="text-[32px] font-extrabold leading-[1.2] tracking-tight">اعرف محلك<br/>ماشي إزاي</h2>
        <p class="text-sm text-white/85 leading-relaxed max-w-[260px] mx-auto">بيع ومخزون وجرد وحسابات يومية في تطبيق واحد مريح للعين وسهل لأي موظف.</p>
      </div>

      <!-- Floating tilted preview card (inspired by klim3p + MoneyWise polish) -->
      <div class="relative mx-auto max-w-[295px] py-3">
        <div class="rounded-3xl p-4 text-right shadow-2xl" style="background:#FFFFFF;color:var(--app-ink);transform:rotate(-2.2deg);">
          <div class="flex items-start justify-between mb-3">
            <div>
              <div class="text-xs font-medium" style="color:var(--app-muted);">مبيعات اليوم</div>
              <div class="text-2xl font-extrabold tabular mt-0.5">8,450 <span class="text-sm font-bold" style="color:var(--p);">ج</span></div>
            </div>
            <span class="px-2.5 py-1 rounded-full text-xs font-bold tabular" style="background:var(--app-success-soft);color:var(--app-success);">+12% ↑</span>
          </div>
          <div class="flex items-end justify-between gap-2 h-24 pt-2 px-1">
            ${[38, 62, 48, 76, 58, 92, 68].map((h, i) => `
              <div class="flex-1 flex flex-col items-center justify-end h-full">
                <div class="w-full rounded-t-lg rounded-b-sm transition-all" style="height:${h}%;background:${i===5 ? 'var(--p)' : 'var(--p-soft-2)'};"></div>
              </div>`).join('')}
          </div>
        </div>
        <!-- Tiny floating pill -->
        <div class="absolute -bottom-1 -left-2 rounded-2xl px-3 py-2 flex items-center gap-2 shadow-xl" style="background:#FFFFFF;color:var(--app-ink);transform:rotate(2deg);">
          <span class="w-7 h-7 rounded-xl flex items-center justify-center" style="background:var(--app-accent-2-soft);color:var(--app-accent-2);">${svgIcon('check', 15)}</span>
          <div class="text-right leading-tight">
            <div class="text-[11px] font-bold">المخزون مظبوط</div>
            <div class="text-[10px]" style="color:var(--app-muted);">آخر جرد منذ ساعة</div>
          </div>
        </div>
      </div>

      <!-- Subtle dots -->
      <div class="flex items-center justify-center gap-1.5 pt-2">
        <span class="w-6 h-1.5 rounded-full bg-white"></span>
        <span class="w-1.5 h-1.5 rounded-full bg-white/40"></span>
        <span class="w-1.5 h-1.5 rounded-full bg-white/40"></span>
      </div>
    </div>

    <div class="relative z-10 space-y-2.5">
      <button onclick="goScreen('auth')" class="w-full py-3.5 rounded-2xl bg-white text-sm font-extrabold shadow-lg cursor-pointer hover:opacity-95 transition" style="color:var(--p);">
        دخول الشركة
      </button>
      <button onclick="goScreen('home')" class="w-full py-3.5 rounded-2xl text-sm font-bold text-white cursor-pointer transition" style="background:rgba(255,255,255,0.16);border:1px solid rgba(255,255,255,0.28);">
        جرّب الديمو المباشر
      </button>
      <div class="text-center text-xs text-white/85 pt-1">
        معندكش حساب؟ <button onclick="state.authTab='signup';goScreen('auth')" class="font-bold underline cursor-pointer">سجّل شركتك مجانًا</button>
      </div>
    </div>
  </div>`;
}

// 2. AUTH (Login / Sign Up / Activation Code — Daftra + dw86eg)
function screenAuth() {
  const t = state.authTab;
  return `
  <div class="phone-scroll relative px-5 pt-3 pb-8" style="background:var(--app-canvas);">
    <!-- Watermark brand shape -->
    <div class="absolute -bottom-10 -left-10 w-56 h-56 rounded-full opacity-[0.045] pointer-events-none" style="border:34px solid var(--p);"></div>

    <div class="flex items-center justify-between mb-4">
      <button onclick="goScreen('welcome')" class="w-9 h-9 rounded-xl app-card flex items-center justify-center cursor-pointer" style="color:var(--app-ink);">
        ${svgIcon('back', 18)}
      </button>
      <div class="flex items-center gap-2">
        <img src="redesign-logo.png" alt="Inventory" width="30" height="30" style="display:block;width:30px;height:30px;flex:none;filter:drop-shadow(0 4px 10px rgba(0,0,0,.2))">
        <span class="font-extrabold text-base">مخزني</span>
      </div>
      <span class="text-xs font-bold px-2.5 py-1 rounded-full" style="background:var(--p-soft);color:var(--p);">عربي</span>
    </div>

    <!-- Segmented Tabs -->
    <div class="p-1 rounded-2xl flex items-center gap-1 mb-5" style="background:var(--app-surface);box-shadow:var(--app-shadow-card);">
      ${[['login','دخول'],['signup','تسجيل شركة'],['code','كود التفعيل']].map(([id,lbl])=>`
        <button onclick="state.authTab='${id}';refreshPhone()" class="flex-1 py-2 rounded-xl text-xs font-bold transition cursor-pointer"
          style="${t===id ? 'background:var(--p);color:#fff;' : 'color:var(--app-muted);'}">${lbl}</button>
      `).join('')}
    </div>

    <div class="app-card p-5 space-y-4">
      ${t === 'login' ? `
        <div class="space-y-1">
          <h2 class="text-xl font-extrabold">أهلًا بعودتك 👋</h2>
          <p class="text-xs" style="color:var(--app-muted);">سجّل دخولك بكود الشركة أو البريد الإلكتروني</p>
        </div>
        <div class="space-y-3">
          <div>
            <label class="text-xs font-semibold block mb-1.5" style="color:var(--app-muted);">البريد الإلكتروني أو كود الشركة *</label>
            <div class="flex items-center gap-2 px-3.5 py-3 rounded-2xl" style="background:var(--app-surface-2);border:1.5px solid var(--p);">
              <span class="text-sm font-medium flex-1" dir="ltr" style="text-align:right;">ahmed@alnoor.app</span>
              <span class="w-5 h-5 rounded-full flex items-center justify-center text-white" style="background:var(--app-success);">${svgIcon('check', 12)}</span>
            </div>
          </div>
          <div>
            <label class="text-xs font-semibold block mb-1.5" style="color:var(--app-muted);">كلمة المرور *</label>
            <div class="flex items-center gap-2 px-3.5 py-3 rounded-2xl" style="background:var(--app-surface-2);border:1px solid var(--app-line);">
              <span class="text-sm flex-1 tracking-widest">••••••••</span>
              <span style="color:var(--app-subtle);">${svgIcon('eyeOff', 16)}</span>
            </div>
          </div>
        </div>
        <button onclick="goScreen('home')" class="w-full py-3.5 rounded-2xl text-sm font-extrabold text-white cursor-pointer" style="background:var(--p);box-shadow:0 10px 20px -8px var(--p-glow);">
          دخول الآن ←
        </button>
        <div class="flex items-center gap-3 text-xs" style="color:var(--app-subtle);">
          <div class="h-px flex-1" style="background:var(--app-line);"></div>أو<div class="h-px flex-1" style="background:var(--app-line);"></div>
        </div>
        <button onclick="showToast('تم فتح كاميرا مسح كود QR')" class="w-full p-3 rounded-2xl flex items-center gap-3 text-right cursor-pointer" style="background:var(--app-surface-2);border:1px solid var(--app-line);">
          <div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style="background:var(--p-soft);color:var(--p);">${svgIcon('qr', 20)}</div>
          <div class="min-w-0">
            <div class="text-xs font-extrabold">امسح كود QR</div>
            <div class="text-[11px]" style="color:var(--app-muted);">استخدم الكود المعروض على شاشة الكمبيوتر</div>
          </div>
        </button>
      ` : t === 'signup' ? `
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-lg font-extrabold">سجّل شركتك</h2>
            <p class="text-xs" style="color:var(--app-muted);">جرّب النظام 30 يومًا مجانًا</p>
          </div>
          <span class="px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1" style="background:var(--app-success-soft);color:var(--app-success);">● متصل بجوجل</span>
        </div>
        <div class="space-y-3">
          <div>
            <label class="text-xs font-semibold block mb-1" style="color:var(--app-muted);">اسم النشاط التجاري *</label>
            <div class="px-3.5 py-2.5 rounded-2xl text-sm font-medium" style="background:var(--app-surface-2);border:1.5px solid var(--p);">محل النور للتجارة</div>
          </div>
          <div>
            <label class="text-xs font-semibold block mb-1" style="color:var(--app-muted);">رقم الموبايل *</label>
            <div class="flex items-center gap-2">
              <div class="px-3 py-2.5 rounded-2xl text-xs font-bold tabular flex items-center gap-1" style="background:var(--app-surface-2);border:1px solid var(--app-line);" dir="ltr">EG +20 ▾</div>
              <div class="flex-1 px-3.5 py-2.5 rounded-2xl text-sm tabular" style="background:var(--app-surface-2);border:1px solid var(--app-line);" dir="ltr">010 2450 8812</div>
            </div>
          </div>
          <div>
            <label class="text-xs font-semibold block mb-1" style="color:var(--app-muted);">رابط شركتك الخاص</label>
            <div class="flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold" style="background:var(--app-surface-2);border:1px solid var(--app-line);">
              <span class="w-5 h-5 rounded-full flex items-center justify-center text-white shrink-0" style="background:var(--app-success);">${svgIcon('check', 12)}</span>
              <span dir="ltr">alnoor-store.<span style="color:var(--app-muted);">makhzani.app</span></span>
            </div>
          </div>
        </div>
        <button onclick="showToast('تم إنشاء الشركة بنجاح!');goScreen('home')" class="w-full py-3.5 rounded-2xl text-sm font-extrabold text-white cursor-pointer" style="background:var(--p);box-shadow:0 10px 20px -8px var(--p-glow);">
          ابدأ الاستخدام مجانًا
        </button>
      ` : `
        <div class="text-center space-y-2 py-1">
          <div class="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center" style="background:var(--app-accent-2-soft);color:var(--app-accent-2);">${svgIcon('key', 24)}</div>
          <h2 class="text-lg font-extrabold">شركتك اتفعلت؟</h2>
          <p class="text-xs" style="color:var(--app-muted);">أدخل كود التحقق المكوّن من 6 أرقام لفك الحساب والبدء فورًا.</p>
        </div>
        <div class="flex items-center justify-center gap-2 py-2" dir="ltr">
          ${['4','8','2','9','—','—'].map((d,i)=>`
            <div class="w-11 h-12 rounded-2xl flex items-center justify-center text-lg font-extrabold tabular"
              style="background:${i<4?'var(--p-soft)':'var(--app-surface-2)'};color:${i<4?'var(--p)':'var(--app-subtle)'};border:1.5px solid ${i===4?'var(--p)':'var(--app-line)'};">${d}</div>
          `).join('')}
        </div>
        <button onclick="showToast('تم تفعيل الشركة بنجاح');goScreen('home')" class="w-full py-3.5 rounded-2xl text-sm font-extrabold text-white cursor-pointer" style="background:var(--p);box-shadow:0 10px 20px -8px var(--p-glow);">
          تأكيد الكود والدخول
        </button>
      `}
    </div>

    <!-- Calm feature cards (replaces busy stacked promo cards in dw86eg) -->
    <div class="mt-5 space-y-2.5">
      <div class="text-xs font-extrabold px-1" style="color:var(--app-ink);">كل جزء في شغلك، شغالين مع بعض</div>
      <div class="grid grid-cols-2 gap-2.5">
        ${[
          ['بيع وكاشير','فواتير سريعة وورديات','cart','var(--p-soft)','var(--p)'],
          ['مخزون ومشتريات','أرصدة وموردين بمكان واحد','box','var(--app-accent-3-soft)','var(--app-accent-3)'],
          ['جرد ومحضر','عدّ بالباركود بدون ورق','clip','var(--app-accent-2-soft)','var(--app-accent-2)'],
          ['تقارير ومتابعة','أرباحك لحظيًا من موبايلك','chart','var(--app-purple-soft)','var(--app-purple)'],
        ].map(([title,sub,ic,bg,col])=>`
          <div class="app-card p-3 flex items-start gap-2.5">
            <div class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style="background:${bg};color:${col};">${svgIcon(ic,17)}</div>
            <div class="min-w-0">
              <div class="text-xs font-bold leading-snug">${title}</div>
              <div class="text-[10.5px] leading-tight mt-0.5" style="color:var(--app-muted);">${sub}</div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  </div>`;
}

// 3. HOME DASHBOARD (MoneyWise overlapping card + 9h18wp Arabic layout)
function screenHome() {
  return `
  <div class="phone-scroll flex-1 pb-5">
    <!-- Hero gradient header -->
    <div class="hero-grad text-white px-5 pt-3 pb-14 rounded-b-[32px] relative overflow-hidden">
      <div class="absolute -top-10 -left-10 w-40 h-40 rounded-full" style="background:rgba(255,255,255,0.08);"></div>
      <div class="relative z-10 flex items-center justify-between mb-5">
        <div class="flex items-center gap-2.5">
          <img src="redesign-logo.png" alt="Inventory" width="34" height="34" style="display:block;width:34px;height:34px;flex:none;filter:drop-shadow(0 6px 14px rgba(0,0,0,.28))">
          <div class="leading-tight">
            <div class="text-sm font-extrabold">محل النور</div>
            <div class="text-xs text-white/80">صباح الخير يا أحمد</div>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <button onclick="showToast('عندك 3 تنبيهات جديدة')" class="w-9 h-9 rounded-xl flex items-center justify-center relative cursor-pointer" style="background:rgba(255,255,255,0.16);">
            ${svgIcon('bell', 18)}
            <span class="absolute top-1.5 right-1.5 w-2 h-2 rounded-full" style="background:#FBBF24;"></span>
          </button>
        </div>
      </div>

      <div class="relative z-10 flex items-center justify-between mb-1">
        <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold" style="background:rgba(255,255,255,0.18);">اليوم · 31 ديسمبر</span>
        <button onclick="state.hideNumbers=!state.hideNumbers;refreshPhone()" class="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer" style="background:rgba(255,255,255,0.16);" title="إخفاء أو إظهار الأرقام">
          ${svgIcon(state.hideNumbers ? 'eyeOff' : 'eye', 16)}
        </button>
      </div>

      <div class="relative z-10 text-center pb-4">
        <div class="text-xs text-white/80 mb-1">مبيعات النهارده</div>
        <div class="text-[34px] font-extrabold tabular tracking-tight leading-none">${fmtMoney(8450)}</div>
      </div>

      <!-- Dashed divider (MoneyWise signature) -->
      <div class="relative z-10 border-t border-dashed border-white/30 pt-3.5 grid grid-cols-3 text-center">
        <div>
          <div class="text-[11px] text-white/75 flex items-center justify-center gap-1">
            <span class="w-4 h-4 rounded-full inline-flex items-center justify-center text-[9px]" style="background:rgba(255,255,255,0.2);">↓</span>مصروفات
          </div>
          <div class="text-sm font-extrabold tabular mt-0.5">${fmtMoney(1200)}</div>
        </div>
        <div class="border-x border-white/20">
          <div class="text-[11px] text-white/75">الخزنة</div>
          <div class="text-sm font-extrabold tabular mt-0.5">${fmtMoney(12300)}</div>
        </div>
        <div>
          <div class="text-[11px] text-white/75 flex items-center justify-center gap-1">
            <span class="w-4 h-4 rounded-full inline-flex items-center justify-center text-[9px]" style="background:rgba(255,255,255,0.2);">↑</span>فواتير
          </div>
          <div class="text-sm font-extrabold tabular mt-0.5">${state.hideNumbers ? '••' : '64'}</div>
        </div>
      </div>
    </div>

    <!-- Overlapping bridge card (MoneyWise signature!) -->
    <div class="px-5 -mt-9 relative z-10">
      <div onclick="goScreen('accounts')" class="app-card-float px-4 py-3.5 flex items-center justify-between gap-3 cursor-pointer">
        <div class="flex items-center gap-3 min-w-0">
          ${ringSvg(78, 52, 5.5, 'var(--p)', 'var(--p-soft)')}
          <div class="min-w-0">
            <div class="text-sm font-extrabold truncate">هدف مبيعات اليوم</div>
            <div class="text-xs mt-0.5 tabular" style="color:var(--app-muted);">
              المحقّق <span class="font-bold" style="color:var(--p);">8,450</span> / 10,800 ج
            </div>
          </div>
        </div>
        <div class="text-left shrink-0">
          <div class="text-xs font-extrabold tabular" style="color:var(--app-ink);">2,350 ج</div>
          <div class="text-[11px]" style="color:var(--app-muted);">متبقي</div>
        </div>
      </div>
    </div>

    <!-- Quick actions -->
    <div class="px-5 mt-5">
      <div class="grid grid-cols-4 gap-2.5 text-center">
        ${[
          ['بيع','cart','pos','var(--p-soft)','var(--p)'],
          ['جرد','clip','stocktaking','var(--app-accent-3-soft)','var(--app-accent-3)'],
          ['حسابات','wallet','accounts','var(--app-accent-2-soft)','var(--app-accent-2)'],
          ['الأصناف','box','inventory','var(--app-purple-soft)','var(--app-purple)'],
        ].map(([lbl,ic,dest,bg,col])=>`
          <button onclick="goScreen('${dest}')" class="flex flex-col items-center gap-1.5 cursor-pointer group">
            <div class="w-14 h-14 rounded-2xl app-card flex items-center justify-center transition group-hover:-translate-y-0.5" style="color:${col};">
              <div class="w-10 h-10 rounded-xl flex items-center justify-center" style="background:${bg};">${svgIcon(ic,20)}</div>
            </div>
            <span class="text-xs font-bold" style="color:var(--app-ink);">${lbl}</span>
          </button>
        `).join('')}
      </div>
    </div>

    <!-- Attention alerts section -->
    <div class="px-5 mt-6 space-y-3">
      <div class="flex items-center justify-between">
        <h3 class="text-sm font-extrabold">محتاج تاخد بالك</h3>
        <button onclick="goScreen('reports')" class="text-xs font-bold cursor-pointer" style="color:var(--p);">التفاصيل ←</button>
      </div>

      <button onclick="state.invFilter='منخفض';goScreen('inventory')" class="w-full app-card p-3.5 flex items-center gap-3 text-right cursor-pointer">
        <div class="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0" style="background:var(--app-accent-2-soft);color:var(--app-accent-2);">${svgIcon('box', 21)}</div>
        <div class="flex-1 min-w-0">
          <div class="text-[13px] font-bold">6 أصناف قربت تخلص</div>
          <div class="text-xs mt-0.5" style="color:var(--app-muted);">راجعها واعمل طلب شراء سريع</div>
        </div>
        <span style="color:var(--app-subtle);">${svgIcon('chevL', 18)}</span>
      </button>

      <button onclick="goScreen('stocktaking')" class="w-full app-card p-3.5 flex items-center gap-3 text-right cursor-pointer">
        <div class="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0" style="background:var(--app-accent-3-soft);color:var(--app-accent-3);">${svgIcon('clip', 21)}</div>
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2">
            <span class="text-[13px] font-bold">جرد المخزن الرئيسي</span>
            <span class="px-2 py-0.5 rounded-full text-[10.5px] font-bold" style="background:var(--p-soft);color:var(--p);">مفتوح</span>
          </div>
          <div class="flex items-center gap-2 mt-1.5">
            <div class="flex-1 h-1.5 rounded-full overflow-hidden" style="background:var(--app-surface-2);">
              <div class="h-full rounded-full" style="width:76%;background:var(--p);"></div>
            </div>
            <span class="text-[11px] font-semibold tabular" style="color:var(--app-muted);">38/50</span>
          </div>
        </div>
        <span style="color:var(--app-subtle);">${svgIcon('chevL', 18)}</span>
      </button>

      <button onclick="state.accTab='متأخرات';goScreen('accounts')" class="w-full app-card p-3.5 flex items-center gap-3 text-right cursor-pointer">
        <div class="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0" style="background:var(--app-danger-soft);color:var(--app-danger);">${svgIcon('wallet', 21)}</div>
        <div class="flex-1 min-w-0">
          <div class="text-[13px] font-bold">3 عملاء عليهم متأخرات</div>
          <div class="text-xs mt-0.5 tabular" style="color:var(--app-muted);">الإجمالي <span class="font-bold" style="color:var(--app-danger);">4,750 ج</span></div>
        </div>
        <span style="color:var(--app-subtle);">${svgIcon('chevL', 18)}</span>
      </button>
    </div>
  </div>
  ${renderBottomNav('home')}`;
}

// 4. POS / NEW SALE (wvpn1g elevated with custom illustrations + live cart)
function screenPos() {
  const cats = ['الكل', 'بقالة', 'مشروبات', 'منظفات', 'ألبان'];
  const list = state.products.filter(p =>
    (state.posCat === 'الكل' || p.cat === state.posCat) &&
    (!state.posSearch || p.name.includes(state.posSearch) || p.sku.includes(state.posSearch))
  );
  const totals = getCartTotals();

  return `
  <div class="flex-1 flex flex-col min-h-0">
    <!-- Top header -->
    <div class="px-5 pt-2 pb-3 space-y-3 shrink-0" style="background:var(--app-surface);border-bottom-left-radius:24px;border-bottom-right-radius:24px;box-shadow:var(--app-shadow-card);">
      <div class="flex items-center justify-between">
        <button onclick="goScreen('home')" class="w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer" style="background:var(--app-surface-2);color:var(--app-ink);">${svgIcon('back', 18)}</button>
        <div class="text-center">
          <h2 class="text-base font-extrabold leading-tight">بيع جديد</h2>
          <div class="text-[11px]" style="color:var(--app-muted);">الكاشير · وردية الصباح</div>
        </div>
        <button onclick="showToast('تم مسح الباركود: زيت ذرة 1 لتر (+1)');addToCart(1)" class="w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer" style="background:var(--p-soft);color:var(--p);">${svgIcon('scan', 19)}</button>
      </div>

      <!-- Search -->
      <div class="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl" style="background:var(--app-surface-2);border:1px solid var(--app-line);">
        <span style="color:var(--app-subtle);">${svgIcon('search', 17)}</span>
        <input id="pos-search-input" value="${state.posSearch}" oninput="state.posSearch=this.value;refreshPhone()" placeholder="ابحث بالاسم أو الباركود..." class="bg-transparent text-xs outline-none flex-1 min-w-0" style="color:var(--app-ink);" />
        ${state.posSearch ? `<button onclick="state.posSearch='';refreshPhone()" class="cursor-pointer" style="color:var(--app-subtle);">${svgIcon('x', 14)}</button>` : ''}
      </div>

      <!-- Category pills -->
      <div class="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
        ${cats.map(c => `
          <button onclick="state.posCat='${c}';refreshPhone()" class="px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer"
            style="${state.posCat===c ? 'background:var(--p);color:#fff;box-shadow:0 4px 12px -3px var(--p-glow);' : 'background:var(--app-surface-2);color:var(--app-muted);'}">${c}</button>
        `).join('')}
      </div>
    </div>

    <!-- Product grid -->
    <div class="phone-scroll flex-1 px-4 pt-4 pb-24">
      <div class="grid grid-cols-2 gap-3">
        ${list.map(p => {
          const qty = state.cart[p.id] || 0;
          return `
          <div class="app-card p-2.5 flex flex-col gap-2 transition" style="${qty>0 ? 'border:1.5px solid var(--p);' : ''}">
            <div class="relative rounded-2xl h-24 flex items-center justify-center" style="background:${p.tint};">
              ${productIllustration(p.icon, 58)}
              <span class="absolute top-2 right-2 px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular" style="background:rgba(255,255,255,0.88);color:${p.stock===0?'var(--app-danger)':p.stock<=p.min?'#B45309':'var(--app-ink)'};">
                ${p.stock===0 ? 'نفذ' : `متاح ${p.stock}`}
              </span>
            </div>
            <div class="px-0.5 space-y-2 flex-1 flex flex-col justify-between">
              <div class="text-xs font-bold leading-snug line-clamp-2">${p.name}</div>
              <div class="flex items-center justify-between gap-1">
                <span class="text-sm font-extrabold tabular" style="color:var(--p);">${p.price} <span class="text-[11px] font-semibold">ج</span></span>
                ${qty === 0 ? `
                  <button onclick="addToCart(${p.id})" class="w-9 h-9 rounded-xl text-white flex items-center justify-center cursor-pointer transition hover:opacity-90" style="background:var(--p);box-shadow:0 4px 10px -3px var(--p-glow);">
                    ${svgIcon('plus', 17)}
                  </button>` : `
                  <div class="flex items-center gap-1 rounded-xl p-0.5" style="background:var(--p-soft);">
                    <button onclick="decCart(${p.id})" class="w-7 h-7 rounded-lg bg-white flex items-center justify-center cursor-pointer" style="color:var(--p);">${svgIcon('minus', 13)}</button>
                    <span class="text-xs font-extrabold tabular w-5 text-center" style="color:var(--p);">${qty}</span>
                    <button onclick="addToCart(${p.id})" class="w-7 h-7 rounded-lg text-white flex items-center justify-center cursor-pointer" style="background:var(--p);">${svgIcon('plus', 13)}</button>
                  </div>`}
              </div>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>

    <!-- Pinned dynamic invoice bar -->
    <div class="absolute bottom-4 inset-x-4 z-20">
      <button onclick="${totals.count>0 ? "goScreen('invoice')" : "showToast('أضف صنف واحد على الأقل')"}"
        class="w-full py-3.5 px-4 rounded-2xl text-white flex items-center justify-between cursor-pointer transition"
        style="background:${totals.count>0 ? 'var(--p-deep)' : 'var(--app-subtle)'};box-shadow:0 12px 28px -6px var(--p-glow);">
        <div class="flex items-center gap-2.5">
          <span class="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center text-xs font-extrabold tabular">${totals.count}</span>
          <span class="text-sm font-extrabold">عرض الفاتورة</span>
        </div>
        <div class="flex items-center gap-1.5 text-sm font-extrabold tabular">
          <span>${totals.sum.toLocaleString('en-US')} ج</span>
          ${svgIcon('chevL', 17)}
        </div>
      </button>
    </div>
  </div>`;
}

// 5. CHECKOUT / INVOICE PREVIEW
function screenInvoice() {
  const items = Object.entries(state.cart)
    .filter(([,q]) => q > 0)
    .map(([id,q]) => ({ p: state.products.find(x => x.id === Number(id)), q }))
    .filter(x => x.p);
  const sub = items.reduce((a, x) => a + x.p.price * x.q, 0);
  const disc = Math.round((sub * state.discountPct) / 100);
  const net = sub - disc;

  return `
  <div class="flex-1 flex flex-col min-h-0">
    <div class="px-5 pt-2 pb-3 flex items-center justify-between shrink-0">
      <button onclick="goScreen('pos')" class="w-9 h-9 rounded-xl app-card flex items-center justify-center cursor-pointer">${svgIcon('back', 18)}</button>
      <div class="text-center">
        <h2 class="text-base font-extrabold">معاينة الفاتورة</h2>
        <div class="text-[11px] tabular" style="color:var(--app-muted);">#INV-2026-0418</div>
      </div>
      <button onclick="state.cart={};showToast('تم مسح الفاتورة');goScreen('pos')" class="px-2.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer" style="color:var(--app-danger);background:var(--app-danger-soft);">مسح</button>
    </div>

    <div class="phone-scroll flex-1 px-5 pb-6 space-y-4">
      <!-- Receipt card -->
      <div class="rounded-t-[24px] overflow-hidden" style="background:var(--app-surface);box-shadow:var(--app-shadow-card);">
        <div class="hero-grad text-white p-4 flex items-center justify-between">
          <div>
            <div class="text-xs text-white/80">الصافي المطلوب</div>
            <div class="text-2xl font-extrabold tabular mt-0.5">${net.toLocaleString('en-US')} ج</div>
          </div>
          <div class="text-left text-xs text-white/85">
            <div class="font-bold">عميل نقدي</div>
            <div class="tabular">${items.reduce((a,x)=>a+x.q,0)} قطعة</div>
          </div>
        </div>

        <div class="p-4 space-y-3">
          ${items.length === 0 ? `<div class="text-center py-6 text-xs" style="color:var(--app-muted);">الفاتورة فارغة — ارجع للكاشير لإضافة أصناف.</div>` :
            items.map(({p,q}) => `
            <div class="flex items-center gap-3 pb-3 border-b border-dashed last:border-b-0 last:pb-0" style="border-color:var(--app-line);">
              <div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style="background:${p.tint};">${productIllustration(p.icon, 28)}</div>
              <div class="flex-1 min-w-0">
                <div class="text-xs font-bold truncate">${p.name}</div>
                <div class="text-[11px] tabular" style="color:var(--app-muted);">${q} × ${p.price} ج</div>
              </div>
              <div class="text-xs font-extrabold tabular">${(q * p.price).toLocaleString('en-US')} ج</div>
            </div>`).join('')}

          <div class="border-t border-dashed pt-3 space-y-1.5 text-xs" style="border-color:var(--app-line);">
            <div class="flex justify-between"><span style="color:var(--app-muted);">الإجمالي الفرعي</span><span class="font-bold tabular">${sub} ج</span></div>
            <div class="flex justify-between"><span style="color:var(--app-muted);">الخصم (${state.discountPct}%)</span><span class="font-bold tabular" style="color:var(--app-success);">- ${disc} ج</span></div>
            <div class="flex justify-between text-sm pt-1"><span class="font-extrabold">الإجمالي النهائي</span><span class="font-extrabold tabular" style="color:var(--p);">${net} ج</span></div>
          </div>
        </div>
        <div class="receipt-edge"></div>
      </div>

      <!-- Discount quick pills -->
      <div class="app-card p-3.5 space-y-2.5">
        <div class="text-xs font-bold">خصم سريع</div>
        <div class="grid grid-cols-3 gap-2">
          ${[0, 5, 10].map(pct => `
            <button onclick="state.discountPct=${pct};refreshPhone()" class="py-2 rounded-xl text-xs font-bold cursor-pointer transition"
              style="${state.discountPct===pct ? 'background:var(--p);color:#fff;' : 'background:var(--app-surface-2);color:var(--app-muted);'}">${pct===0 ? 'بدون خصم' : `${pct}%`}</button>
          `).join('')}
        </div>
      </div>

      <!-- Payment methods -->
      <div class="app-card p-3.5 space-y-2.5">
        <div class="text-xs font-bold">طريقة الدفع</div>
        <div class="grid grid-cols-3 gap-2">
          ${['كاش','انستاباي','آجل'].map(m => `
            <button onclick="state.paymentMethod='${m}';refreshPhone()" class="py-2.5 rounded-xl text-xs font-bold cursor-pointer transition"
              style="${state.paymentMethod===m ? 'background:var(--p-soft);color:var(--p);border:1.5px solid var(--p);' : 'background:var(--app-surface-2);color:var(--app-muted);border:1px solid transparent;'}">${m}</button>
          `).join('')}
        </div>
      </div>

      <!-- Actions -->
      <div class="space-y-2.5 pt-1">
        <button onclick="showToast('تم حفظ الفاتورة وخصم المخزون تلقائيًا');state.cart={};setTimeout(()=>goScreen('home'),900)"
          class="w-full py-3.5 rounded-2xl text-white text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer"
          style="background:var(--p);box-shadow:0 10px 22px -6px var(--p-glow);">
          ${svgIcon('print', 18)} حفظ وطباعة الفاتورة
        </button>
        <button onclick="showToast('تم تجهيز إيصال PDF للمشاركة على واتساب')"
          class="w-full py-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer app-card" style="color:var(--app-ink);">
          ${svgIcon('share', 16)} مشاركة واتساب
        </button>
      </div>
    </div>
  </div>`;
}

// 6. INVENTORY / PRODUCTS LIST (inspired by 78vv24)
function screenInventory() {
  const filters = ['الكل','منخفض','نفذ','نشط'];
  const list = state.products.filter(p => {
    if (state.invSearch && !p.name.includes(state.invSearch) && !p.sku.includes(state.invSearch)) return false;
    if (state.invFilter === 'منخفض') return p.stock > 0 && p.stock <= p.min;
    if (state.invFilter === 'نفذ') return p.stock === 0;
    if (state.invFilter === 'نشط') return p.stock > p.min;
    return true;
  });

  return `
  <div class="flex-1 flex flex-col min-h-0">
    <!-- Calm top header -->
    <div class="hero-grad-soft text-white px-5 pt-2.5 pb-4 rounded-b-[28px] space-y-3 shrink-0">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-base font-extrabold">الأصناف والمخزون</h2>
          <button onclick="showToast('تم فتح قائمة اختيار المخازن')" class="text-xs text-white/80 flex items-center gap-1 cursor-pointer mt-0.5">المخزن الرئيسي ${svgIcon('chevD', 13)}</button>
        </div>
        <button onclick="showToast('فتح نموذج إضافة صنف جديد')" class="px-3 py-1.5 rounded-full text-xs font-bold bg-white flex items-center gap-1 cursor-pointer" style="color:var(--p);">
          ${svgIcon('plus', 14)} صنف
        </button>
      </div>

      <div class="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl" style="background:rgba(255,255,255,0.16);border:1px solid rgba(255,255,255,0.2);">
        ${svgIcon('search', 16)}
        <input id="inv-search-input" value="${state.invSearch}" oninput="state.invSearch=this.value;refreshPhone()" placeholder="ابحث باسم الصنف أو الكود..." class="bg-transparent text-xs text-white placeholder:text-white/70 outline-none flex-1 min-w-0"/>
        <button onclick="showToast('مسح باركود الصنف')" class="cursor-pointer">${svgIcon('scan', 17)}</button>
      </div>
    </div>

    <div class="phone-scroll flex-1 px-4 pt-3.5 pb-4 space-y-3">
      <!-- Summary strip -->
      <div class="grid grid-cols-3 gap-2">
        <div class="app-card p-2.5 text-center">
          <div class="text-base font-extrabold tabular">${state.products.length}</div>
          <div class="text-[11px]" style="color:var(--app-muted);">إجمالي الأصناف</div>
        </div>
        <div class="app-card p-2.5 text-center">
          <div class="text-base font-extrabold tabular" style="color:var(--app-accent-2);">${state.products.filter(x=>x.stock>0&&x.stock<=x.min).length}</div>
          <div class="text-[11px]" style="color:var(--app-muted);">قرب يخلص</div>
        </div>
        <div class="app-card p-2.5 text-center">
          <div class="text-base font-extrabold tabular" style="color:var(--app-danger);">${state.products.filter(x=>x.stock===0).length}</div>
          <div class="text-[11px]" style="color:var(--app-muted);">نفذ</div>
        </div>
      </div>

      <!-- Filter pills -->
      <div class="flex items-center gap-2 overflow-x-auto no-scrollbar">
        ${filters.map(f => `
          <button onclick="state.invFilter='${f}';refreshPhone()" class="px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer"
            style="${state.invFilter===f ? 'background:var(--p);color:#fff;' : 'background:var(--app-surface);color:var(--app-muted);box-shadow:var(--app-shadow-card);'}">${f}</button>
        `).join('')}
      </div>

      <!-- Scannable rows -->
      <div class="space-y-2.5">
        ${list.map(p => {
          const badge = p.stock === 0
            ? ['نفذ', 'var(--app-danger-soft)', 'var(--app-danger)']
            : p.stock <= p.min
              ? ['منخفض', 'var(--app-accent-2-soft)', '#B45309']
              : ['متوفر', 'var(--app-success-soft)', 'var(--app-success)'];
          return `
          <div class="app-card p-3 flex items-center gap-3">
            <div class="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0" style="background:${p.tint};">${productIllustration(p.icon, 32)}</div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2">
                <span class="text-[13px] font-bold truncate">${p.name}</span>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0" style="background:${badge[1]};color:${badge[2]};">${badge[0]}</span>
              </div>
              <div class="text-[11px] tabular mt-0.5" style="color:var(--app-muted);">${p.sku} · سعر البيع ${p.price} ج</div>
            </div>
            <div class="text-center shrink-0 pl-1">
              <div class="text-sm font-extrabold tabular">${p.stock}</div>
              <div class="text-[10px]" style="color:var(--app-muted);">${p.unit}</div>
            </div>
            <button onclick="pRestock(${p.id})" class="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 cursor-pointer" style="background:var(--p-soft);color:var(--p);" title="تزويد +5">
              ${svgIcon('plus', 15)}
            </button>
          </div>`;
        }).join('')}
      </div>
    </div>
  </div>
  ${renderBottomNav('inventory')}`;
}

// 7. STOCKTAKING HUB (xfwtgu + xc9yn2 interactive Bottom Sheet!)
function screenStocktaking() {
  const totalCounted = state.stocktakes.reduce((a,s)=>a+s.counted,0);
  const totalItems = state.stocktakes.reduce((a,s)=>a+s.total,0);
  const overallPct = Math.round((totalCounted / totalItems) * 100);

  return `
  <div class="flex-1 flex flex-col min-h-0 relative">
    <div class="phone-scroll flex-1 px-5 pt-3 pb-24 space-y-4">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-lg font-extrabold">أهلًا، أحمد</h2>
          <p class="text-xs" style="color:var(--app-muted);">محل النور · <span dir="ltr">alnoor.makhzani.app</span></p>
        </div>
        <div class="w-10 h-10 rounded-2xl app-card flex items-center justify-center" style="color:var(--p);">${svgIcon('sync', 18)}</div>
      </div>

      <!-- Summary progress card -->
      <div class="app-card p-4 flex items-center justify-between gap-3">
        <div class="space-y-1">
          <div class="text-xs font-semibold" style="color:var(--app-muted);">إنجاز الجرد هذا الأسبوع</div>
          <div class="text-2xl font-extrabold tabular">${totalCounted} <span class="text-sm font-medium" style="color:var(--app-muted);">/ ${totalItems} صنف</span></div>
          <div class="text-[11px] font-semibold" style="color:var(--app-success);">اضغط على أي محضر لعرض التفاصيل</div>
        </div>
        ${ringSvg(overallPct, 66, 6.5, 'var(--p)', 'var(--p-soft)', 'مكتمل')}
      </div>

      <div class="flex items-center justify-between pt-1">
        <h3 class="text-sm font-extrabold">أحدث محاضر الجرد</h3>
        <span class="text-xs font-bold" style="color:var(--p);">${state.stocktakes.length} محاضر</span>
      </div>

      <div class="space-y-3">
        ${state.stocktakes.map(s => {
          const pct = Math.round((s.counted / s.total) * 100);
          const rem = s.total - s.counted;
          return `
          <button onclick="state.selectedStocktake=${s.id};refreshPhone()" class="w-full app-card p-4 text-right space-y-3 cursor-pointer transition hover:-translate-y-0.5">
            <div class="flex items-start justify-between gap-2">
              <div>
                <div class="text-sm font-extrabold">${s.warehouse}</div>
                <div class="text-[11px] tabular mt-0.5" style="color:var(--app-muted);">${s.total} صنف · ${s.date} · #${s.id}</div>
              </div>
              <div class="flex flex-col items-end gap-1.5">
                <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold" style="${s.status==='مفتوح' ? 'background:var(--p-soft);color:var(--p);' : 'background:var(--app-success-soft);color:var(--app-success);'}">${s.status}</span>
                <span class="text-[11px] font-semibold flex items-center gap-1" style="color:${s.synced?'var(--app-success)':'var(--app-danger)'};">
                  <span class="w-2 h-2 rounded-full" style="background:${s.synced?'var(--app-success)':'var(--app-danger)'};"></span>
                  ${s.synced ? 'متزامن' : 'غير متزامن'}
                </span>
              </div>
            </div>
            <div class="space-y-1.5">
              <div class="h-2 rounded-full overflow-hidden" style="background:var(--app-surface-2);">
                <div class="h-full rounded-full transition-all" style="width:${pct}%;background:${s.status==='معتمد'?'var(--app-success)':'var(--p)'};"></div>
              </div>
              <div class="flex items-center justify-between text-[11px] tabular" style="color:var(--app-muted);">
                <span>المعدود: <strong style="color:var(--app-ink);">${s.counted}</strong></span>
                <span>المتبقي: <strong style="color:var(--app-ink);">${rem}</strong></span>
              </div>
            </div>
          </button>`;
        }).join('')}
      </div>
    </div>

    <!-- Pinned New Stocktaking CTA (Daftra pattern) -->
    <div class="absolute bottom-[78px] inset-x-4 z-10">
      <button onclick="goScreen('stocktake_new')" class="w-full py-3 rounded-2xl text-white text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer"
        style="background:var(--app-success);box-shadow:0 10px 22px -6px rgba(22,163,74,0.4);">
        ${svgIcon('plus', 18)} جرد جديد
      </button>
    </div>
  </div>
  ${renderBottomNav('stocktaking')}`;
}

// 8. ADD STOCKTAKING WIZARD (xcpe7o)
function screenStocktakeNew() {
  return `
  <div class="flex-1 flex flex-col min-h-0" style="background:var(--app-surface);">
    <div class="px-5 pt-3 pb-3 flex items-center justify-between border-b shrink-0" style="border-color:var(--app-line);">
      <h2 class="text-base font-extrabold">إضافة جرد جديد</h2>
      <button onclick="goScreen('stocktaking')" class="w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer" style="background:var(--app-surface-2);">${svgIcon('x', 18)}</button>
    </div>

    <div class="phone-scroll flex-1 p-5 space-y-4">
      <div>
        <label class="text-xs font-bold block mb-1.5" style="color:var(--app-muted);">المخزن المستهدف</label>
        <div class="px-4 py-3 rounded-2xl flex items-center justify-between text-sm font-semibold" style="background:var(--app-surface-2);border:1px solid var(--app-line);">
          <span>مخزن الخامات الرئيسي</span>
          <span style="color:var(--app-muted);">${svgIcon('chevD', 17)}</span>
        </div>
      </div>

      <div>
        <label class="text-xs font-bold block mb-1.5" style="color:var(--app-muted);">التاريخ والوقت</label>
        <div class="px-4 py-3 rounded-2xl flex items-center justify-between text-sm font-semibold tabular" style="background:var(--app-surface-2);border:1px solid var(--app-line);">
          <span>31/12/2026 · 09:41 ص</span>
          <span style="color:var(--p);">${svgIcon('calendar', 18)}</span>
        </div>
      </div>

      <div>
        <label class="text-xs font-bold block mb-1.5" style="color:var(--app-muted);">ملاحظات الجرد (اختياري)</label>
        <textarea rows="3" placeholder="مثال: جرد نهاية العام قبل إقفال السنة..." class="w-full px-4 py-3 rounded-2xl text-xs outline-none resize-none" style="background:var(--app-surface-2);border:1px solid var(--app-line);color:var(--app-ink);"></textarea>
      </div>

      <div class="space-y-2.5 pt-1">
        <div class="text-xs font-bold" style="color:var(--app-muted);">طريقة استيراد الأصناف</div>
        ${[
          ['all', 'كل الأصناف بالمخزن', '50 صنف جاهز للعد الكامل', 'box'],
          ['history', 'أصناف عليها حركة فقط', '32 صنف تم بيعها أو شراؤها', 'trendUp'],
          ['cat', 'تصنيف محدد (بقالة / ألبان)', 'جرد جزئي سريع بدون إيقاف البيع', 'filter'],
        ].map(([id,title,sub,ic]) => {
          const sel = state.stocktakeImport === id;
          return `
          <button onclick="state.stocktakeImport='${id}';refreshPhone()" class="w-full p-3.5 rounded-2xl flex items-center gap-3 text-right cursor-pointer transition"
            style="background:${sel ? 'var(--p-soft)' : 'var(--app-surface-2)'};border:1.5px solid ${sel ? 'var(--p)' : 'var(--app-line)'};">
            <div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style="background:${sel ? '#fff' : 'var(--app-surface)'};color:var(--p);">${svgIcon(ic, 19)}</div>
            <div class="flex-1 min-w-0">
              <div class="text-xs font-extrabold">${title}</div>
              <div class="text-[11px] mt-0.5" style="color:var(--app-muted);">${sub}</div>
            </div>
            <div class="w-5 h-5 rounded-full flex items-center justify-center shrink-0" style="border:2px solid ${sel ? 'var(--p)' : 'var(--app-subtle)'};background:${sel ? 'var(--p)' : 'transparent'};">
              ${sel ? `<span class="w-2 h-2 rounded-full bg-white"></span>` : ''}
            </div>
          </button>`;
        }).join('')}
      </div>
    </div>

    <div class="p-4 border-t shrink-0" style="border-color:var(--app-line);">
      <button onclick="showToast('تم إنشاء محضر الجرد #13');goScreen('stocktake_count')" class="w-full py-3.5 rounded-2xl text-white text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer"
        style="background:var(--app-success);box-shadow:0 10px 22px -6px rgba(22,163,74,0.38);">
        ابدأ الجرد الآن ${svgIcon('chevL', 17)}
      </button>
    </div>
  </div>`;
}

// 9. ACTIVE STOCKTAKE COUNTING & SCAN (78vv24)
function screenStocktakeCount() {
  const counted = state.countItems.filter(i => i.actual !== null).length;
  const total = state.countItems.length;
  const pct = Math.round((counted / total) * 100);
  const filtered = state.countItems.filter(i => {
    if (state.stCountFilter === 'لم يُعد') return i.actual === null;
    if (state.stCountFilter === 'به فرق') return i.actual !== null && i.actual !== i.sys;
    return true;
  });

  return `
  <div class="flex-1 flex flex-col min-h-0 relative">
    <!-- Sticky blue/emerald header -->
    <div class="hero-grad-soft text-white px-5 pt-2.5 pb-4 rounded-b-[26px] space-y-3 shrink-0">
      <div class="flex items-center justify-between">
        <button onclick="goScreen('stocktaking')" class="w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer" style="background:rgba(255,255,255,0.16);">${svgIcon('back', 18)}</button>
        <div class="text-center">
          <div class="text-sm font-extrabold">جرد المخزن الرئيسي #12</div>
          <div class="text-[11px] text-white/80">عدّ فعلي مباشر</div>
        </div>
        <button onclick="showToast('تم حفظ المسودة محليًا ومزامنتها')" class="px-2.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer" style="background:rgba(255,255,255,0.18);">حفظ</button>
      </div>

      <!-- Progress bar -->
      <div class="space-y-1.5">
        <div class="flex justify-between text-xs font-bold tabular">
          <span>المعدود: ${counted}</span>
          <span>المتبقي: ${total - counted}</span>
        </div>
        <div class="h-2.5 rounded-full overflow-hidden" style="background:rgba(255,255,255,0.22);">
          <div class="h-full rounded-full bg-white transition-all" style="width:${pct}%;"></div>
        </div>
      </div>
    </div>

    <div class="phone-scroll flex-1 px-4 pt-3.5 pb-24 space-y-3">
      <!-- Filter pills -->
      <div class="flex items-center gap-2">
        ${['الكل','لم يُعد','به فرق'].map(f => `
          <button onclick="state.stCountFilter='${f}';refreshPhone()" class="px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer"
            style="${state.stCountFilter===f ? 'background:var(--p);color:#fff;' : 'background:var(--app-surface);color:var(--app-muted);box-shadow:var(--app-shadow-card);'}">${f}</button>
        `).join('')}
      </div>

      <!-- Counting rows -->
      <div class="space-y-2.5">
        ${filtered.map(item => {
          const diff = item.actual === null ? null : item.actual - item.sys;
          const diffBadge = diff === null
            ? `<span class="text-[10.5px] font-bold px-2 py-0.5 rounded-full" style="background:var(--app-surface-2);color:var(--app-muted);">لم يُعد</span>`
            : diff === 0
              ? `<span class="text-[10.5px] font-bold px-2 py-0.5 rounded-full" style="background:var(--app-success-soft);color:var(--app-success);">مطابق ✓</span>`
              : `<span class="text-[10.5px] font-bold px-2 py-0.5 rounded-full tabular" style="background:${diff>0?'var(--app-accent-3-soft)':'var(--app-danger-soft)'};color:${diff>0?'var(--app-accent-3)':'var(--app-danger)'};">فرق ${diff>0?'+':''}${diff}</span>`;
          return `
          <div class="app-card p-3.5 space-y-2.5">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <div class="text-[13px] font-bold truncate">${item.name}</div>
                <div class="text-[11px] tabular mt-0.5" style="color:var(--app-muted);">${item.sku} · رصيد النظام: <strong style="color:var(--app-ink);">${item.sys}</strong> ${item.unit}</div>
              </div>
              ${diffBadge}
            </div>
            <div class="flex items-center justify-between pt-2 border-t" style="border-color:var(--app-line);">
              <span class="text-xs font-semibold" style="color:var(--app-muted);">العدد الفعلي</span>
              <div class="flex items-center gap-2">
                <button onclick="adjCount(${item.id}, -1)" class="w-8 h-8 rounded-xl flex items-center justify-center cursor-pointer" style="background:var(--app-surface-2);color:var(--app-ink);">${svgIcon('minus', 14)}</button>
                <span class="w-10 text-center text-sm font-extrabold tabular">${item.actual === null ? '—' : item.actual}</span>
                <button onclick="adjCount(${item.id}, 1)" class="w-8 h-8 rounded-xl text-white flex items-center justify-center cursor-pointer" style="background:var(--p);">${svgIcon('plus', 14)}</button>
              </div>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>

    <!-- Pinned SCAN button (Daftra signature) -->
    <div class="absolute bottom-4 inset-x-4 z-20">
      <button onclick="simulateScan()" class="w-full py-3.5 rounded-2xl text-white text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer"
        style="background:var(--app-success);box-shadow:0 12px 24px -6px rgba(22,163,74,0.45);">
        ${svgIcon('scan', 20)} مسح الباركود
      </button>
    </div>
  </div>`;
}

// 10. ACCOUNTS, EXPENSES & GOALS (MoneyWise showcase!)
function screenAccounts() {
  const donutSegs = [
    { value: 38, color: 'var(--p)' },
    { value: 24, color: 'var(--app-accent-2)' },
    { value: 18, color: 'var(--app-accent-3)' },
    { value: 12, color: 'var(--app-purple)' },
    { value: 8,  color: 'var(--app-danger)' },
  ];

  return `
  <div class="phone-scroll flex-1 px-5 pt-2.5 pb-6 space-y-4">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-lg font-extrabold">الحسابات والميزانية</h2>
        <div class="text-xs" style="color:var(--app-muted);">متابعة المصروفات والأهداف والمتأخرات</div>
      </div>
      <span class="px-3 py-1.5 rounded-full text-xs font-bold app-card flex items-center gap-1" style="color:var(--p);">ديسمبر ${svgIcon('chevD', 13)}</span>
    </div>

    <!-- MoneyWise Hero Donut Card -->
    <div class="app-card p-5 text-center space-y-3">
      ${donutSvg(
        donutSegs, 168, 17,
        `<span class="w-8 h-8 rounded-xl inline-flex items-center justify-center" style="background:var(--p-soft);color:var(--p);">${svgIcon('wallet', 17)}</span>`,
        '7,000 ج',
        'متبقي بالميزانية'
      )}
      <div class="grid grid-cols-2 gap-3 pt-1">
        <div class="rounded-2xl p-2.5" style="background:var(--app-danger-soft);">
          <div class="text-[11px]" style="color:var(--app-muted);">المنصرف</div>
          <div class="text-sm font-extrabold tabular mt-0.5" style="color:var(--app-danger);">8,000 ج</div>
        </div>
        <div class="rounded-2xl p-2.5" style="background:var(--p-soft);">
          <div class="text-[11px]" style="color:var(--app-muted);">الحد الشهري</div>
          <div class="text-sm font-extrabold tabular mt-0.5" style="color:var(--p);">15,000 ج</div>
        </div>
      </div>
      <div class="rounded-xl px-3 py-2 text-[11.5px] font-semibold flex items-center gap-2 text-right" style="background:var(--app-accent-2-soft);color:#92400E;">
        ${svgIcon('warn', 15)}
        <span>استخدمت <strong>80%</strong> من ميزانية إيجار وفواتير الشهر</span>
      </div>
    </div>

    <!-- Sub tabs -->
    <div class="flex items-center gap-2 overflow-x-auto no-scrollbar">
      ${['الكل','مصروفات','أهداف','متأخرات'].map(t => `
        <button onclick="state.accTab='${t}';refreshPhone()" class="px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer"
          style="${state.accTab===t ? 'background:var(--p);color:#fff;' : 'background:var(--app-surface);color:var(--app-muted);box-shadow:var(--app-shadow-card);'}">${t}</button>
      `).join('')}
    </div>

    ${(state.accTab === 'الكل' || state.accTab === 'مصروفات') ? `
    <div class="space-y-2.5">
      <div class="flex items-center justify-between"><h3 class="text-sm font-extrabold">تصنيفات المصروفات</h3><span class="text-xs font-bold" style="color:var(--p);">+ إضافة</span></div>
      ${[
        ['كهرباء ومرافق','85%','2,550','3,000',85,'var(--app-accent-2)','var(--app-accent-2-soft)','spark'],
        ['توريد بقالة','42%','4,200','10,000',42,'var(--p)','var(--p-soft)','box'],
        ['صيانة وتشغيل','110%','2,200','2,000',100,'var(--app-danger)','var(--app-danger-soft)','warn'],
      ].map(([title,pctTxt,spent,lim,pct,col,bg,ic]) => `
        <div class="app-card p-3.5 space-y-2">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0" style="background:${bg};color:${col};">${svgIcon(ic,18)}</div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2">
                <span class="text-xs font-extrabold">${title}</span>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold tabular" style="background:${bg};color:${col};">${pctTxt}</span>
              </div>
              <div class="text-[11px] tabular mt-0.5" style="color:var(--app-muted);">المنصرف ${spent} من ${lim} ج</div>
            </div>
          </div>
          <div class="h-1.5 rounded-full overflow-hidden" style="background:var(--app-surface-2);">
            <div class="h-full rounded-full" style="width:${pct}%;background:${col};"></div>
          </div>
        </div>
      `).join('')}
    </div>` : ''}

    ${(state.accTab === 'الكل' || state.accTab === 'أهداف') ? `
    <div class="space-y-2.5">
      <div class="flex items-center justify-between"><h3 class="text-sm font-extrabold">أهداف المحل (Money Goals)</h3><span class="text-xs font-bold" style="color:var(--p);">الكل</span></div>
      ${[
        ['تجديد ثلاجات العرض', 43, '21,500', '50,000', '15 أبريل', 'var(--app-accent-3)', 'var(--app-accent-3-soft)'],
        ['توسعة قسم الألبان', 72, '18,000', '25,000', '20 فبراير', 'var(--p)', 'var(--p-soft)'],
      ].map(([title,pct,cur,tar,due,col,bg]) => `
        <div class="app-card p-3.5 space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-xl flex items-center justify-center" style="background:${bg};color:${col};">${svgIcon('target', 18)}</div>
              <div class="text-xs font-extrabold">${title}</div>
            </div>
            <span class="text-xs font-extrabold tabular" style="color:${col};">${pct}%</span>
          </div>
          <div class="h-2 rounded-full overflow-hidden" style="background:var(--app-surface-2);">
            <div class="h-full rounded-full" style="width:${pct}%;background:${col};"></div>
          </div>
          <div class="flex justify-between text-[11px] tabular" style="color:var(--app-muted);">
            <span><strong style="color:var(--app-ink);">${cur}</strong> / ${tar} ج</span>
            <span>الموعد: ${due}</span>
          </div>
        </div>
      `).join('')}
    </div>` : ''}

    ${(state.accTab === 'الكل' || state.accTab === 'متأخرات') ? `
    <div class="space-y-2.5">
      <h3 class="text-sm font-extrabold">عملاء عليهم متأخرات</h3>
      ${state.debts.map(d => `
        <div class="app-card p-3.5 flex items-center gap-3">
          <div class="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0" style="background:${d.paid?'var(--app-success-soft)':'var(--app-danger-soft)'};color:${d.paid?'var(--app-success)':'var(--app-danger)'};">${svgIcon(d.paid?'check':'users', 18)}</div>
          <div class="flex-1 min-w-0">
            <div class="text-xs font-extrabold truncate">${d.name}</div>
            <div class="text-[11px] mt-0.5" style="color:var(--app-muted);">${d.paid ? 'تم التحصيل اليوم ✓' : d.days}</div>
          </div>
          <div class="text-left shrink-0 space-y-1">
            <div class="text-xs font-extrabold tabular" style="color:${d.paid?'var(--app-success)':'var(--app-ink)'};">${d.amount.toLocaleString('en-US')} ج</div>
            ${d.paid ? '' : `<button onclick="payDebt(${d.id})" class="px-2.5 py-1 rounded-full text-[10.5px] font-bold text-white cursor-pointer" style="background:var(--p);">تحصيل</button>`}
          </div>
        </div>
      `).join('')}
    </div>` : ''}
  </div>
  ${renderBottomNav('accounts')}`;
}

// 11. REPORTS & INSIGHTS (Daftr ku8m9t Arabic showcase!)
function screenReports() {
  const datasets = {
    'مبيعات': {
      kpiL: ['مصروفات الفترة', '1,200 ج'],
      kpiR: ['إجمالي المبيعات', '8,450 ج'],
      bars: [
        { lbl: 'أسبوع 1', a: 44, b: 18 },
        { lbl: 'أسبوع 2', a: 68, b: 28 },
        { lbl: 'أسبوع 3', a: 94, b: 32 },
        { lbl: 'أسبوع 4', a: 76, b: 24 },
        { lbl: 'أسبوع 5', a: 38, b: 14 },
      ],
      donutVal: '8,450 ج', donutLbl: 'توزيع المبيعات',
      segs: [
        { name: 'بقالة', value: 46, color: 'var(--p)' },
        { name: 'مشروبات', value: 24, color: 'var(--app-accent-2)' },
        { name: 'ألبان', value: 18, color: 'var(--app-accent-3)' },
        { name: 'منظفات', value: 12, color: 'var(--app-purple)' },
      ]
    },
    'آجل': {
      kpiL: ['المحصل هذا الشهر', '3,200 ج'],
      kpiR: ['إجمالي الآجل', '4,750 ج'],
      bars: [
        { lbl: 'أسبوع 1', a: 30, b: 22 },
        { lbl: 'أسبوع 2', a: 54, b: 36 },
        { lbl: 'أسبوع 3', a: 70, b: 48 },
        { lbl: 'أسبوع 4', a: 62, b: 40 },
        { lbl: 'أسبوع 5', a: 26, b: 16 },
      ],
      donutVal: '4,750 ج', donutLbl: 'الذمم المفتوحة',
      segs: [
        { name: 'الهدى', value: 45, color: 'var(--app-accent-2)' },
        { name: 'السعادة', value: 31, color: 'var(--p)' },
        { name: 'أبو يوسف', value: 24, color: 'var(--app-danger)' },
      ]
    },
    'مصروفات': {
      kpiL: ['ثابتة (إيجار/كهرباء)', '5,200 ج'],
      kpiR: ['إجمالي المصروفات', '8,000 ج'],
      bars: [
        { lbl: 'أسبوع 1', a: 62, b: 28 },
        { lbl: 'أسبوع 2', a: 45, b: 30 },
        { lbl: 'أسبوع 3', a: 58, b: 42 },
        { lbl: 'أسبوع 4', a: 78, b: 34 },
        { lbl: 'أسبوع 5', a: 35, b: 18 },
      ],
      donutVal: '8,000 ج', donutLbl: 'حسب البند',
      segs: [
        { name: 'توريد', value: 42, color: 'var(--p)' },
        { name: 'مرافق', value: 28, color: 'var(--app-accent-2)' },
        { name: 'صيانة', value: 18, color: 'var(--app-danger)' },
        { name: 'أخرى', value: 12, color: 'var(--app-accent-3)' },
      ]
    }
  };
  const d = datasets[state.repTab];
  const selBar = d.bars[state.repSelectedWeek] || d.bars[2];

  return `
  <div class="phone-scroll flex-1 px-5 pt-2.5 pb-6 space-y-4">
    <div class="flex items-center justify-between">
      <button onclick="goScreen('home')" class="w-9 h-9 rounded-xl app-card flex items-center justify-center cursor-pointer">${svgIcon('back', 18)}</button>
      <h2 class="text-base font-extrabold">الإحصائيات والتقارير</h2>
      <button onclick="showToast('تم تصدير تقرير ديسمبر PDF بنجاح')" class="w-9 h-9 rounded-xl app-card flex items-center justify-center cursor-pointer" style="color:var(--p);">${svgIcon('download', 18)}</button>
    </div>

    <!-- Dual gradient KPI card (Daftr signature!) -->
    <div class="hero-grad text-white rounded-3xl p-4 grid grid-cols-2 divide-x divide-x-reverse divide-white/20 text-center" style="box-shadow:var(--app-shadow-hero);">
      <div class="pl-2">
        <div class="text-[11px] text-white/80 flex items-center justify-center gap-1.5">
          <span class="w-2 h-2 rounded-full" style="background:var(--app-accent-2);"></span>${d.kpiL[0]}
        </div>
        <div class="text-xl font-extrabold tabular mt-1">${d.kpiL[1]}</div>
      </div>
      <div class="pr-2">
        <div class="text-[11px] text-white/80 flex items-center justify-center gap-1.5">
          <span class="w-2 h-2 rounded-full bg-white"></span>${d.kpiR[0]}
        </div>
        <div class="text-xl font-extrabold tabular mt-1">${d.kpiR[1]}</div>
      </div>
    </div>

    <!-- Overview grouped bar chart -->
    <div class="app-card p-4 space-y-3">
      <div class="flex items-center justify-between">
        <div>
          <div class="text-sm font-extrabold">نظرة عامة</div>
          <div class="text-[11px] tabular" style="color:var(--app-muted);">01 ديسمبر إلى 31 ديسمبر 2026</div>
        </div>
        <span class="px-2.5 py-1 rounded-full text-[11px] font-bold" style="background:var(--app-surface-2);color:var(--app-muted);">شهري ▾</span>
      </div>

      <!-- Active week tooltip -->
      <div class="flex items-center justify-between rounded-xl px-3 py-1.5 text-[11px]" style="background:var(--app-surface-2);">
        <span class="font-bold">${selBar.lbl}</span>
        <div class="flex items-center gap-3 tabular">
          <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full" style="background:var(--p);"></span>${selBar.a * 25} ج</span>
          <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full" style="background:var(--app-accent-2);"></span>${selBar.b * 25} ج</span>
        </div>
      </div>

      <!-- Rounded grouped bars -->
      <div class="grid grid-cols-5 gap-2 items-end h-36 pt-2 px-1">
        ${d.bars.map((b, i) => `
          <button onclick="state.repSelectedWeek=${i};refreshPhone()" class="h-full flex flex-col items-center justify-end gap-2 cursor-pointer group">
            <div class="flex-1 w-full flex items-end justify-center gap-1.5">
              <div class="w-2.5 rounded-full transition-all" style="height:${b.a}%;background:${state.repSelectedWeek===i?'var(--p)':'var(--p-bright)'};opacity:${state.repSelectedWeek===i?1:0.78};"></div>
              <div class="w-2.5 rounded-full transition-all" style="height:${b.b}%;background:var(--app-accent-2);opacity:${state.repSelectedWeek===i?1:0.78};"></div>
            </div>
            <span class="text-[10.5px] ${state.repSelectedWeek===i?'font-extrabold':'font-medium'} whitespace-nowrap" style="color:${state.repSelectedWeek===i?'var(--app-ink)':'var(--app-muted)'};">${b.lbl}</span>
          </button>
        `).join('')}
      </div>
    </div>

    <!-- Segmented pill switcher -->
    <div class="p-1 rounded-2xl flex items-center gap-1" style="background:var(--app-surface);box-shadow:var(--app-shadow-card);">
      ${['مبيعات','آجل','مصروفات'].map(tab => `
        <button onclick="state.repTab='${tab}';refreshPhone()" class="flex-1 py-2 rounded-xl text-xs font-bold transition cursor-pointer"
          style="${state.repTab===tab ? 'background:var(--p-soft);color:var(--p);' : 'color:var(--app-muted);'}">${tab}</button>
      `).join('')}
    </div>

    <!-- Breakdown donut -->
    <div class="app-card p-4 flex items-center gap-4">
      ${donutSvg(d.segs, 126, 15, '', d.donutVal, d.donutLbl)}
      <div class="flex-1 space-y-2 min-w-0">
        ${d.segs.map(s => `
          <div class="flex items-center justify-between text-xs gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${s.color};"></span>
              <span class="font-semibold truncate">${s.name}</span>
            </div>
            <span class="font-extrabold tabular">${s.value}%</span>
          </div>
        `).join('')}
      </div>
    </div>
  </div>
  ${renderBottomNav('reports')}`;
}

// ==================== BOTTOM SHEET & TOAST ====================
function renderOverlays() {
  let html = '';
  if (state.selectedStocktake !== null) {
    const s = state.stocktakes.find(x => x.id === state.selectedStocktake);
    if (s) {
      const rem = s.total - s.counted;
      html += `
      <div onclick="state.selectedStocktake=null;refreshPhone()" class="absolute inset-0 z-30 flex items-end" style="background:rgba(15,23,20,0.44);backdrop-filter:blur(2px);">
        <div onclick="event.stopPropagation()" class="w-full rounded-t-[28px] p-5 space-y-4 sheet-animate" style="background:var(--app-surface);box-shadow:0 -12px 36px rgba(0,0,0,0.2);">
          <div class="w-10 h-1 rounded-full mx-auto" style="background:var(--app-line);"></div>
          <div class="flex items-center justify-between">
            <h3 class="text-base font-extrabold">محضر جرد #${s.id}</h3>
            <button onclick="state.selectedStocktake=null;refreshPhone()" class="px-2.5 py-1 rounded-full text-xs font-bold cursor-pointer" style="background:var(--app-surface-2);color:var(--app-muted);">إغلاق</button>
          </div>
          <div class="space-y-2.5 text-xs">
            <div class="flex justify-between py-2 border-b" style="border-color:var(--app-line);"><span style="color:var(--app-muted);">التاريخ</span><span class="font-bold tabular">${s.date}</span></div>
            <div class="flex justify-between py-2 border-b" style="border-color:var(--app-line);"><span style="color:var(--app-muted);">المخزن</span><span class="font-bold">${s.warehouse}</span></div>
            <div class="flex justify-between items-center py-2 border-b" style="border-color:var(--app-line);"><span style="color:var(--app-muted);">الحالة</span><span class="px-2.5 py-0.5 rounded-full font-bold" style="background:var(--p-soft);color:var(--p);">${s.status}</span></div>
            <div class="flex justify-between items-center py-2 border-b" style="border-color:var(--app-line);"><span style="color:var(--app-muted);">حالة المزامنة</span><span class="font-bold flex items-center gap-1.5" style="color:${s.synced?'var(--app-success)':'var(--app-danger)'};"><span class="w-2 h-2 rounded-full" style="background:${s.synced?'var(--app-success)':'var(--app-danger)'};"></span>${s.synced?'متزامن':'غير متزامن'}</span></div>
            <div class="grid grid-cols-3 gap-2 pt-1 text-center">
              <div class="rounded-xl p-2.5" style="background:var(--app-surface-2);"><div class="text-base font-extrabold tabular">${s.total}</div><div class="text-[10.5px]" style="color:var(--app-muted);">الإجمالي</div></div>
              <div class="rounded-xl p-2.5" style="background:var(--p-soft);"><div class="text-base font-extrabold tabular" style="color:var(--p);">${s.counted}</div><div class="text-[10.5px]" style="color:var(--p);">المعدود</div></div>
              <div class="rounded-xl p-2.5" style="background:var(--app-accent-2-soft);"><div class="text-base font-extrabold tabular" style="color:#B45309;">${rem}</div><div class="text-[10.5px]" style="color:#B45309;">المتبقي</div></div>
            </div>
          </div>
          <div class="space-y-2 pt-1">
            <button onclick="state.selectedStocktake=null;goScreen('stocktake_count')" class="w-full py-3 rounded-2xl text-white text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer" style="background:var(--app-success);">${svgIcon('clip', 17)} ابدأ / كمّل العدّ</button>
            <button onclick="syncStocktake(${s.id})" class="w-full py-3 rounded-2xl text-white text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer" style="background:var(--p);">${svgIcon('sync', 17)} مزامنة الآن</button>
          </div>
        </div>
      </div>`;
    }
  }
  if (state.toast) {
    html += `<div class="absolute bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl text-xs font-bold text-white shadow-xl whitespace-nowrap max-w-[90%] truncate toast-animate" style="background:#0F2320;">
      ${state.toast}
    </div>`;
  }
  return html;
}

// ==================== DESIGN SYSTEM TOKENS VIEW ====================
function renderTokensView() {
  const palNames = {
    emerald: { title: 'الزمردي الهادئ (موصى به لراحة العين)', p: '#0B7A64', deep: '#064E40', bright: '#16B292', canvas: '#F2F6F5', accent2: '#E59A28', accent3: '#2B7BD6' },
    sapphire: { title: 'الأزرق الياقوتي (Daftr / Daftra)', p: '#1D4ED8', deep: '#0F2A66', bright: '#3B82F6', canvas: '#F3F6FB', accent2: '#F29B2E', accent3: '#0D9488' },
    terracotta: { title: 'التيراكوتا الدافئ (تطوير الهوية الحالية)', p: '#B84A24', deep: '#7A2A10', bright: '#E0784D', canvas: '#FAF6F2', accent2: '#0D8B7B', accent3: '#D98A1F' },
  }[state.palette];

  document.getElementById('tokens-container').setAttribute('data-palette', state.palette);
  document.getElementById('tokens-container').innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b" style="border-color:var(--app-line);">
      <div>
        <h2 class="text-xl font-extrabold">نظام التصميم الموحد — ${palNames.title}</h2>
        <p class="text-xs mt-1" style="color:var(--app-muted);">جميع التوكنات مترابطة بحيث تتغير كل الشاشات الـ 11 تلقائيًا بنفس التوازن وراحة العين.</p>
      </div>
      <span class="px-3 py-1.5 rounded-full text-xs font-bold" style="background:var(--p-soft);color:var(--p);">WCAG AA+ Contrast</span>
    </div>

    <!-- Swatches -->
    <div class="space-y-3">
      <h3 class="text-sm font-extrabold">1. لوحة الألوان الأساسية</h3>
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        ${[
          ['Primary', palNames.p, '#FFFFFF'],
          ['Primary Deep', palNames.deep, '#FFFFFF'],
          ['Primary Bright', palNames.bright, '#FFFFFF'],
          ['Canvas Soft', palNames.canvas, 'var(--app-ink)'],
          ['Accent 2', palNames.accent2, '#FFFFFF'],
          ['Accent 3', palNames.accent3, '#FFFFFF'],
        ].map(([label, hex, txt]) => `
          <div class="app-card overflow-hidden">
            <div class="h-20 flex items-end p-2.5 text-xs font-bold tabular" style="background:${hex};color:${txt};">${hex}</div>
            <div class="p-2.5 text-xs font-bold">${label}</div>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- Typography + Elevation -->
    <div class="grid md:grid-cols-2 gap-4">
      <div class="app-card p-5 space-y-3">
        <h3 class="text-sm font-extrabold">2. التسلسل الطباعي (Typography RTL)</h3>
        <div class="space-y-2.5 pt-1">
          <div class="flex items-baseline justify-between border-b pb-2" style="border-color:var(--app-line);">
            <span class="text-3xl font-extrabold tabular">8,450 ج</span>
            <span class="text-xs" style="color:var(--app-muted);">Hero KPI · 32px Bold</span>
          </div>
          <div class="flex items-baseline justify-between border-b pb-2" style="border-color:var(--app-line);">
            <span class="text-lg font-extrabold">محل النور للتجارة</span>
            <span class="text-xs" style="color:var(--app-muted);">Screen Title · 19px Bold</span>
          </div>
          <div class="flex items-baseline justify-between border-b pb-2" style="border-color:var(--app-line);">
            <span class="text-sm font-bold">محتاج تاخد بالك</span>
            <span class="text-xs" style="color:var(--app-muted);">Section · 15px Bold</span>
          </div>
          <div class="flex items-baseline justify-between">
            <span class="text-xs" style="color:var(--app-muted);">رصيد النظام: 24 زجاجة · آخر تحديث اليوم</span>
            <span class="text-xs" style="color:var(--app-muted);">Caption · 12px Regular</span>
          </div>
        </div>
      </div>

      <div class="app-card p-5 space-y-3">
        <h3 class="text-sm font-extrabold">3. الأيقونات والرسوم المخصصة للأصناف</h3>
        <p class="text-xs" style="color:var(--app-muted);">بديل نظيف ومريح لأيقونة الصندوق الزرقاء المكررة، متناسق مع لغة الجرافيك في الصور المرجعية.</p>
        <div class="grid grid-cols-3 sm:grid-cols-6 gap-2.5 pt-1">
          ${state.products.map(p => `
            <div class="flex flex-col items-center gap-1.5">
              <div class="w-14 h-14 rounded-2xl flex items-center justify-center" style="background:${p.tint};">${productIllustration(p.icon, 36)}</div>
              <span class="text-[11px] font-bold">${p.cat}</span>
            </div>
          `).join('')}
        </div>
      </div>
    </div>

    <!-- Components showcase -->
    <div class="grid md:grid-cols-3 gap-4">
      <div class="app-card p-5 space-y-3">
        <h3 class="text-sm font-extrabold">4. الأزرار والحالات</h3>
        <button class="w-full py-3 rounded-2xl text-white text-xs font-extrabold" style="background:var(--p);box-shadow:0 10px 20px -8px var(--p-glow);">زر أساسي (Primary CTA)</button>
        <button class="w-full py-3 rounded-2xl text-xs font-bold" style="background:var(--p-soft);color:var(--p);">زر ثانوي ناعم (Soft)</button>
        <button class="w-full py-3 rounded-2xl text-white text-xs font-extrabold" style="background:var(--app-success);">إجراء تأكيد / جرد جديد</button>
      </div>
      <div class="app-card p-5 space-y-3">
        <h3 class="text-sm font-extrabold">5. الشارات وحالات المزامنة</h3>
        <div class="flex flex-wrap gap-2">
          <span class="px-3 py-1 rounded-full text-xs font-bold" style="background:var(--p-soft);color:var(--p);">مفتوح</span>
          <span class="px-3 py-1 rounded-full text-xs font-bold" style="background:var(--app-success-soft);color:var(--app-success);">متزامن ●</span>
          <span class="px-3 py-1 rounded-full text-xs font-bold" style="background:var(--app-accent-2-soft);color:#B45309;">منخفض</span>
          <span class="px-3 py-1 rounded-full text-xs font-bold" style="background:var(--app-danger-soft);color:var(--app-danger);">غير متزامن ●</span>
          <span class="px-3 py-1 rounded-full text-xs font-bold" style="background:var(--app-accent-3-soft);color:var(--app-accent-3);">+12% ↑</span>
        </div>
        <div class="space-y-1.5 pt-2">
          <div class="flex justify-between text-xs font-bold tabular"><span>تقدم الجرد</span><span>76%</span></div>
          <div class="h-2 rounded-full overflow-hidden" style="background:var(--app-surface-2);"><div class="h-full rounded-full" style="width:76%;background:var(--p);"></div></div>
        </div>
      </div>
      <div class="app-card p-5 flex items-center justify-around">
        ${ringSvg(78, 76, 7, 'var(--p)', 'var(--p-soft)', 'الهدف')}
        ${donutSvg([{value:45,color:'var(--p)'},{value:30,color:'var(--app-accent-2)'},{value:25,color:'var(--app-accent-3)'}], 88, 12, '', '78%', 'مغطى')}
      </div>
    </div>
  `;
}

// ==================== INTERACTIONS ====================
function getCartTotals() {
  let count = 0, sum = 0;
  for (const [id, q] of Object.entries(state.cart)) {
    const p = state.products.find(x => x.id === Number(id));
    if (p && q > 0) { count += q; sum += q * p.price; }
  }
  return { count, sum };
}

function addToCart(id) {
  state.cart[id] = (state.cart[id] || 0) + 1;
  refreshPhone();
}
function decCart(id) {
  state.cart[id] = Math.max(0, (state.cart[id] || 0) - 1);
  if (state.cart[id] === 0) delete state.cart[id];
  refreshPhone();
}
function pRestock(id) {
  const p = state.products.find(x => x.id === id);
  if (p) { p.stock += 5; showToast(`تم إضافة +5 لرصيد ${p.name}`); refreshPhone(); }
}
function syncStocktake(id) {
  const s = state.stocktakes.find(x => x.id === id);
  if (s) { s.synced = true; showToast(`تمت مزامنة محضر الجرد #${id} ✓`); refreshPhone(); }
}
function adjCount(id, delta) {
  const item = state.countItems.find(x => x.id === id);
  if (!item) return;
  if (item.actual === null) item.actual = Math.max(0, item.sys + (delta > 0 ? 0 : -1));
  else item.actual = Math.max(0, item.actual + delta);
  refreshPhone();
}
function simulateScan() {
  const un = state.countItems.find(x => x.actual === null);
  if (un) { un.actual = un.sys; showToast(`تم مسح: ${un.name} (${un.sys} مطابق)`); refreshPhone(); }
  else showToast('كل الأصناف تم عدّها بنجاح ✓');
}
function payDebt(id) {
  const d = state.debts.find(x => x.id === id);
  if (d) { d.paid = true; showToast(`تم تسجيل تحصيل ${d.amount} ج من ${d.name}`); refreshPhone(); }
}

function showToast(msg) {
  state.toast = msg;
  clearTimeout(state.toastTimer);
  refreshPhone();
  state.toastTimer = setTimeout(() => { state.toast = null; refreshPhone(); }, 2200);
}

function goScreen(id) {
  state.screen = id;
  state.selectedStocktake = null;
  if (state.mode !== 'interactive') setViewMode('interactive');
  else refreshAll();
}

function stepScreen(dir) {
  const idx = SCREENS.findIndex(s => s.id === state.screen);
  const next = (idx + dir + SCREENS.length) % SCREENS.length;
  goScreen(SCREENS[next].id);
}

function setViewMode(mode) {
  state.mode = mode;
  document.getElementById('view-interactive').classList.toggle('hidden', mode !== 'interactive');
  document.getElementById('view-gallery').classList.toggle('hidden', mode !== 'gallery');
  document.getElementById('view-tokens').classList.toggle('hidden', mode !== 'tokens');
  refreshAll();
}

function setPalette(pal) {
  state.palette = pal;
  const iconColors = {
    emerald: 'linear-gradient(135deg,#16B292,#064E40)',
    sapphire: 'linear-gradient(135deg,#3B82F6,#0F2A66)',
    terracotta: 'linear-gradient(135deg,#E0784D,#7A2A10)',
  };
  document.getElementById('studio-brand-icon').style.background = iconColors[pal];
  refreshAll();
}

function refreshPhone() {
  const prevActive = document.activeElement;
  const focusId = prevActive && (prevActive.id === 'pos-search-input' || prevActive.id === 'inv-search-input') ? prevActive.id : null;
  const selStart = focusId && typeof prevActive.selectionStart === 'number' ? prevActive.selectionStart : null;
  const selEnd = focusId && typeof prevActive.selectionEnd === 'number' ? prevActive.selectionEnd : null;

  const phoneTheme = document.getElementById('interactive-phone-theme');
  phoneTheme.setAttribute('data-palette', state.palette);
  const sb = document.getElementById('phone-statusbar');
  const darkHeaderScreens = ['welcome', 'home', 'inventory', 'stocktake_count'];
  if (darkHeaderScreens.includes(state.screen)) {
    sb.style.background = 'linear-gradient(90deg, var(--p-bright), var(--p))';
    sb.style.color = '#FFFFFF';
    if (state.screen === 'inventory' || state.screen === 'stocktake_count') {
      sb.style.background = 'var(--p)';
    }
    if (state.screen === 'welcome') sb.style.background = 'transparent';
  } else {
    sb.style.background = 'var(--app-surface)';
    sb.style.color = 'var(--app-ink)';
  }
  const body = document.getElementById('phone-body');
  if (state.screen === 'welcome') {
    sb.style.position = 'absolute'; sb.style.inset = '0 0 auto 0';
    body.className = 'flex-1 flex flex-col min-h-0 relative pt-9';
    document.getElementById('interactive-phone-screen').style.background = 'var(--p-deep)';
  } else {
    sb.style.position = 'relative'; sb.style.inset = '';
    body.className = 'flex-1 flex flex-col min-h-0 relative';
    document.getElementById('interactive-phone-screen').style.background = 'var(--app-canvas)';
  }
  body.innerHTML = renderScreen(state.screen);
  document.getElementById('phone-overlay').innerHTML = renderOverlays();

  if (focusId) {
    const nextInput = document.getElementById(focusId);
    if (nextInput) {
      nextInput.focus();
      if (selStart !== null && selEnd !== null) nextInput.setSelectionRange(selStart, selEnd);
    }
  }
}

function renderGallery() {
  const grid = document.getElementById('gallery-grid');
  grid.innerHTML = SCREENS.map(s => {
    const darkTop = ['welcome','home','inventory','stocktake_count'].includes(s.id);
    const sbBg = s.id==='welcome' ? 'transparent' : darkTop ? 'var(--p)' : 'var(--app-surface)';
    const sbCol = darkTop ? '#fff' : 'var(--app-ink)';
    return `
    <div class="flex flex-col gap-2">
      <div class="mini-phone-wrap app-theme" data-palette="${state.palette}" onclick="goScreen('${s.id}')">
        <div class="mini-phone-inner" style="${s.id==='welcome'?'background:var(--p-deep);':''}">
          <div class="h-8 px-5 flex items-center justify-between text-[11px] font-bold shrink-0" style="background:${sbBg};color:${sbCol};${s.id==='welcome'?'position:absolute;inset:0 0 auto 0;z-index:5;':''}">
            <span>9:41</span>
            <span class="w-16 h-4 rounded-full bg-black/85"></span>
            <span>● ●</span>
          </div>
          <div class="flex-1 flex flex-col min-h-0 ${s.id==='welcome'?'pt-8':''}">${renderScreen(s.id)}</div>
        </div>
      </div>
      <div class="flex items-center justify-between px-1">
        <button onclick="goScreen('${s.id}')" class="text-xs font-bold hover:underline cursor-pointer truncate">${s.num}. ${s.name}</button>
        <span class="text-[11px] px-2 py-0.5 rounded-full bg-[var(--card)] border border-[var(--border)] text-[var(--muted-foreground)] shrink-0">${s.group}</span>
      </div>
    </div>`;
  }).join('');
  scaleMiniPhones();
}

function scaleMiniPhones() {
  document.querySelectorAll('.mini-phone-wrap').forEach(wrap => {
    const inner = wrap.querySelector('.mini-phone-inner');
    if (!inner) return;
    const w = wrap.clientWidth - 12;
    if (w > 0) inner.style.transform = `scale(${w / 390})`;
  });
}

function refreshAll() {
  // Highlight studio tabs
  document.querySelectorAll('.mode-btn').forEach(b => {
    const act = b.dataset.mode === state.mode;
    b.className = 'mode-btn px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap ' +
      (act ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]');
  });
  document.querySelectorAll('.pal-btn').forEach(b => {
    const act = b.dataset.pal === state.palette;
    b.className = 'pal-btn flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap ' +
      (act ? 'bg-[var(--card)] text-[var(--foreground)] shadow-sm font-bold' : 'text-[var(--muted-foreground)]');
  });

  // Update screen list sidebar
  const idx = SCREENS.findIndex(s => s.id === state.screen);
  document.getElementById('screen-counter').textContent = `${idx + 1} / ${SCREENS.length}`;
  document.getElementById('screen-list').innerHTML = SCREENS.map(s => {
    const act = s.id === state.screen;
    return `<button onclick="goScreen('${s.id}')" class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs transition cursor-pointer whitespace-nowrap shrink-0 text-right ${act ? 'bg-[var(--primary)] text-[var(--primary-foreground)] font-bold' : 'hover:bg-[var(--background)] text-[var(--foreground)]'}">
      <span class="flex items-center gap-2"><span class="tabular opacity-75">${s.num}</span><span>${s.name}</span></span>
      <span class="hidden lg:inline text-[10.5px] opacity-70">${s.group}</span>
    </button>`;
  }).join('');

  // Screen notes
  const cur = SCREENS[idx];
  document.getElementById('screen-notes-title').textContent = `${cur.num}. ${cur.name}`;
  document.getElementById('screen-notes-body').textContent = cur.note;
  document.getElementById('screen-notes-ref').innerHTML = cur.refs.map(r => `<span class="px-2 py-0.5 rounded-full text-[11px] bg-[var(--background)] border border-[var(--border)] text-[var(--muted-foreground)]">مرجع: ${r}</span>`).join('');

  if (state.mode === 'interactive') refreshPhone();
  if (state.mode === 'gallery') renderGallery();
  if (state.mode === 'tokens') renderTokensView();
}

window.addEventListener('resize', scaleMiniPhones);
refreshAll();
