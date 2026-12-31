/* V517 — محرك المناسبات والإجازات التلقائي (مصر 2027) — 5 شاشات بنفس نظام تصميم التطبيق.
   مناسبة واحدة = ملف إعدادات واحد. اختيار مناسبة بيغيّر طابع التطبيق كله في مكانه. */
var OC_PAL = {
  emerald: { p:'#0B7A64', deep:'#053B30', mid:'#0F9176', accent:'#E5BD67', accentDeep:'#8A6314', accentSoft:'#FCF5E6', accentInk:'#241A05', canvas:'#F2F6F5', ink:'#0F2320', muted:'#5C706C', name:'زمردي + ذهبي شامبين' },
  royal:   { p:'#1E3A8A', deep:'#0C1A42', mid:'#2563EB', accent:'#F0C76B', accentDeep:'#8A6314', accentSoft:'#FCF5E6', accentInk:'#241A05', canvas:'#F2F5FB', ink:'#0F1A2E', muted:'#5C6C84', name:'أزرق ليلي + ذهبي' },
  warm:    { p:'#A84224', deep:'#551D0D', mid:'#C85A34', accent:'#F2CF82', accentDeep:'#7C5511', accentSoft:'#FBF3E2', accentInk:'#241A05', canvas:'#FAF6F2', ink:'#241712', muted:'#766257', name:'تيراكوتا دافئ + شامبين' },
  sage:    { p:'#2F6F4E', deep:'#183C2A', mid:'#3F8E65', accent:'#E9C46A', accentDeep:'#7C5D14', accentSoft:'#FAF4E1', accentInk:'#241A05', canvas:'#F4F8F4', ink:'#14261C', muted:'#5B7064', name:'أخضر ربيعي هادئ' },
  plum:    { p:'#5B3A66', deep:'#2D1A34', mid:'#784E86', accent:'#ECC87B', accentDeep:'#7C5A12', accentSoft:'#FBF4E4', accentInk:'#241A05', canvas:'#F7F4F8', ink:'#231628', muted:'#6F5D75', name:'برقوقي هادئ فاخر' }
};

var OCC = [
  { id:'newyear', name:'رأس السنة', full:'ليلة رأس السنة 2026 → 2027', cat:'موسمي', date:'31 ديسمبر – 1 يناير', tentative:false, on:true, tone:'emerald', motif:'newyear',
    badge:'31 ديسمبر · إقفال السنة', headline:'كل سنة وأنت وشركتك بألف خير يا أحمد', sub:'عارفين إن جرد آخر السنة تقيل… إحنا معاك خطوة بخطوة عشان نقفل 2026 على نضافة ونبدأ 2027 صح.',
    hours:'مواعيد اليوم: 9 ص – 11 م (تجهيز الإقفال)', task:'جرد إقفال 2026 السنوي', taskSub:'تم عدّ 38 من 50 صنف — باقي 12 صنف', pct:76,
    msg:'كل عام وأنتم شركاء نجاحنا في «محل النور» ✨ سنة 2027 سعيدة عليكم، وشكرًا لثقتكم فينا طول 2026.', perk:'كود NEW2027 — خصم 5% أول طلب' },
  { id:'coptic', name:'عيد الميلاد', full:'عيد الميلاد المجيد', cat:'موسمي', date:'الخميس 7 يناير 2027', tentative:false, on:true, tone:'royal', motif:'star',
    badge:'إجازة رسمية · 7 يناير', headline:'كل عام وكل إخوتنا وعملائنا بألف خير', sub:'مناسبة جميلة لتجديد الود مع كل عملائنا وشركائنا، وإعلان مواعيد عمل المحل في الإجازة.',
    hours:'مواعيد الإجازة: 12 ظ – 10 م', task:'إشعار مواعيد إجازة 7 يناير', taskSub:'تم إبلاغ فريق الوردية الصباحية', pct:100,
    msg:'أجمل التهاني بمناسبة عيد الميلاد المجيد من «محل النور» 🌟 نتمنى لكم سنة مليئة بالسلام والخير.', perk:'توصيل مجاني على طلبات العيد' },
  { id:'jan25', name:'25 يناير', full:'ثورة يناير وعيد الشرطة', cat:'وطني', date:'الاثنين 25 يناير 2027', tentative:true, on:true, tone:'warm', motif:'national',
    badge:'إجازة وطنية رسمية', headline:'كل عام ومصر وشعبها بخير وأمان', sub:'يوم إجازة رسمية — راجع جدول الورديات ومواعيد توريد البضائع قبل بداية اليوم.',
    hours:'قد تُرحّل الإجازة بقرار مجلس الوزراء', task:'تنظيم ورديات إجازة يناير', taskSub:'تأكيد استلام شحنات الموردين مبكرًا', pct:60,
    msg:'كل عام وأنتم بخير ومصر دايمًا في أمان واستقرار — يسعدنا خدمتكم في «محل النور» طوال أيام الأسبوع.', perk:'' },
  { id:'ramadan', name:'رمضان كريم', full:'بداية شهر رمضان المبارك', cat:'إسلامي', date:'~8–9 فبراير 2027', tentative:true, on:true, tone:'royal', motif:'lantern',
    badge:'موسم رمضان المبارك', headline:'رمضان كريم · أعاده الله عليكم بالخير', sub:'جهّزنا لك وضع رمضان الهادئ: متابعة مخزون السلع الأساسية وتعديل مواعيد العمل قبل الإفطار.',
    hours:'مواعيد رمضان: 10 ص – 4:30 م · 8 م – 1 ص', task:'تجهيز مخزون سلع رمضان', taskSub:'راجع أرصدة الزيت والسكر والأرز والشاي', pct:84,
    msg:'رمضان كريم من «محل النور» 🌙 كل عام وأنتم إلى الله أقرب، وبنذكّركم بتوافر كل مستلزمات الشهر الكريم بأسعار مميزة.', perk:'عروض كراتين رمضان للعملاء' },
  { id:'eid_fitr', name:'عيد الفطر', full:'عيد الفطر المبارك', cat:'إسلامي', date:'~9–12 مارس 2027', tentative:true, on:true, tone:'emerald', motif:'crescent',
    badge:'عيد الفطر المبارك', headline:'عيد فطر سعيد · تقبّل الله طاعتكم', sub:'بعد مجهود موسم رمضان، شارك عملاءك فرحة العيد وابعتلهم تهنئة دافئة باسم محلك مع إشعار موعد إعادة الفتح.',
    hours:'إجازة 1 و2 العيد · الفتح ثالث يوم 10 ص', task:'إقفال حسابات موسم رمضان', taskSub:'مراجعة الخزنة والآجل قبل إجازة العيد', pct:92,
    msg:'عيد فطر مبارك عليكم وعلى أحبابكم ✨ من فريق «محل النور»، تقبّل الله منا ومنكم وجعل أيامكم كلها أعياد.', perk:'عيديتك: خصم 5% أول طلب بعد العيد' },
  { id:'sinai', name:'تحرير سيناء', full:'عيد تحرير سيناء', cat:'وطني', date:'الأحد 25 أبريل 2027', tentative:false, on:true, tone:'warm', motif:'national',
    badge:'25 أبريل · إجازة رسمية', headline:'كل عام ومصر بخير في عيد تحرير سيناء', sub:'إجازة رسمية — اضبط مواعيد العمل وملاحظات الفاتورة ليعرف عملاؤك أن المحل متاح أو مغلق.',
    hours:'مواعيد اليوم: 11 ص – 11 م', task:'تحديث إشعار مواعيد الإجازة', taskSub:'إضافة ملاحظة قصيرة أسفل الفاتورة', pct:100,
    msg:'تحية فخر واعتزاز في ذكرى عيد تحرير سيناء — كل عام وأنتم بخير من أسرة «محل النور».', perk:'' },
  { id:'labour', name:'عيد العمال', full:'عيد العمال', cat:'وطني', date:'السبت 1 مايو 2027', tentative:false, on:true, tone:'sage', motif:'team',
    badge:'1 مايو · تحية لفريقنا', headline:'شكرًا لكل إيد بتشتغل وبتتعب معانا', sub:'أحلى مناسبة تقول فيها شكرًا لفريق الكاشير والمخازن والمندوبين على التزامهم طول السنة.',
    hours:'مواعيد اليوم: إجازة أو وردية مخفّفة', task:'رسالة شكر + مكافأة بسيطة للفريق', taskSub:'اعتماد جدول إجازة السبت بالتناوب', pct:70,
    msg:'كل عام وكل إيد عاملة بألف خير بمناسبة عيد العمال — نعتز بفريقنا ونفخر بخدمتكم في «محل النور».', perk:'' },
  { id:'sham', name:'شم النسيم', full:'عيد شم النسيم', cat:'موسمي', date:'الاثنين 3 مايو 2027', tentative:false, on:true, tone:'sage', motif:'spring',
    badge:'ربيع 2027 · إجازة رسمية', headline:'شم نسيم سعيد ويوم ربيع مبهج', sub:'طابع ربيعي هادئ ومنعش لتذكير العملاء بتوفر المنتجات الطازجة وعروض اليوم العائلي.',
    hours:'مواعيد اليوم: 10 ص – 12 ص', task:'متابعة نواقص الطلب المرتفع اليوم', taskSub:'تنبيه سريع للألبان والمشروبات الباردة', pct:68,
    msg:'شم نسيم سعيد عليكم وعلى العائلة 🌸 يوم جميل ومليان فرحة من «محل النور» — مستعدين لكل طلباتكم.', perk:'عرض الربيع: توصيل سريع للطلبات' },
  { id:'eid_adha', name:'عيد الأضحى', full:'وقفة عرفات وعيد الأضحى المبارك', cat:'إسلامي', date:'~15–19 مايو 2027', tentative:true, on:true, tone:'emerald', motif:'crescent',
    badge:'أيام مباركة · عيد الأضحى', headline:'عيد أضحى مبارك · كل عام وأنتم بخير', sub:'أطول إجازة في السنة — تأكد من جدولة تسليمات العملاء وتذكير الآجل قبل الوقفة بكل لباقة.',
    hours:'العمل ينتظم ثالث أيام العيد إن شاء الله', task:'تأكيد طلبات قبل وقفة عرفات', taskSub:'تم تأكيد 14 من 18 طلب مسبق', pct:78,
    msg:'تقبّل الله صالح الأعمال وأعاد عليكم عيد الأضحى باليُمن والبركات ✨ كل عام وأنتم بخير من «محل النور».', perk:'تذكير لطيف: مواعيد العمل بالعيد' },
  { id:'hijri', name:'السنة الهجرية', full:'رأس السنة الهجرية 1449 هـ', cat:'إسلامي', date:'~6 يونيو 2027', tentative:true, on:true, tone:'plum', motif:'lantern',
    badge:'1 محرم 1449 هـ', headline:'عام هجري سعيد ومبارك 1449 هـ', sub:'بداية هجرية جديدة بلمسة هادئة ووقورة لتهنئة العملاء والموردين وشركاء العمل.',
    hours:'إجازة رسمية — يُحدَّد حسب القرار الرسمي', task:'مراجعة عقود التوريد النصف سنوية', taskSub:'تحضير ملخص النصف الأول من 2027', pct:50,
    msg:'كل عام وأنتم بخير بمناسبة العام الهجري الجديد 1449 هـ 🌙 جعله الله عام خير وبركة ورزق واسع علينا وعليكم.', perk:'' },
  { id:'june30', name:'30 يونيو', full:'ثورة 30 يونيو', cat:'وطني', date:'الأربعاء 30 يونيو 2027', tentative:true, on:true, tone:'warm', motif:'national',
    badge:'إجازة وطنية + منتصف السنة', headline:'كل عام ومصر بخير · ختام نصف العام', sub:'تصادف منتصف السنة المالية! وقت مثالي لجرد نصف سنوي سريع ومشاركة العملاء تهنئة خفيفة.',
    hours:'مواعيد اليوم: 11 ص – 11 م', task:'جرد نصف السنة الاختياري', taskSub:'مقارنة مبيعات النصف الأول بالهدف', pct:62,
    msg:'كل عام وأنتم بخير بمناسبة ذكرى 30 يونيو — شكرًا لاستمراركم مع «محل النور» طول النصف الأول من 2027.', perk:'' },
  { id:'july23', name:'23 يوليو', full:'عيد ثورة 23 يوليو', cat:'وطني', date:'الجمعة 23 يوليو 2027', tentative:false, on:true, tone:'warm', motif:'national',
    badge:'إجازة وطنية رسمية', headline:'كل عام ومصر بخير في عيد الثورة', sub:'إجازة رسمية هادئة مع تنبيه مواعيد العمل لعملائك ورسالة تقدير سريعة.',
    hours:'مواعيد الجمعة: 2 ظ – 12 ص', task:'تجهيز وردية المساء', taskSub:'التأكد من جاهزية الكاشير والطابعة', pct:90,
    msg:'أجمل التهاني بمناسبة ذكرى ثورة 23 يوليو — كل عام ومصرنا الغالية بخير من أسرة «محل النور».', perk:'' },
  { id:'mawlid', name:'المولد النبوي', full:'المولد النبوي الشريف', cat:'إسلامي', date:'~14 أغسطس 2027', tentative:true, on:true, tone:'plum', motif:'star',
    badge:'ذكرى عطرة · 12 ربيع الأول', headline:'كل عام وأنتم بخير بمناسبة المولد النبوي', sub:'مظهر وقور ومريح للعين، مع تهنئة رقيقة لعملائك وأسرتك في هذه الذكرى المباركة.',
    hours:'إجازة رسمية · مواعيد مختصرة بالمساء', task:'إرسال تهنئة المولد لأهم العملاء', taskSub:'إرسال جماعي منظم على واتساب', pct:40,
    msg:'بمناسبة ذكرى المولد النبوي الشريف، يتقدم «محل النور» بأطيب التهاني لكم ولعائلاتكم الكريمة ✨ كل عام وأنتم بخير.', perk:'' },
  { id:'oct6', name:'6 أكتوبر', full:'عيد القوات المسلحة (نصر أكتوبر)', cat:'وطني', date:'الأربعاء 6 أكتوبر 2027', tentative:true, on:true, tone:'royal', motif:'national',
    badge:'6 أكتوبر · يوم العزة والنصر', headline:'كل عام ومصر بخير في ذكرى نصر أكتوبر', sub:'مظهر وطني راقٍ وهادئ (بدون صخب)، مع تنبيه واضح لمواعيد العمل بالإجازة.',
    hours:'مواعيد اليوم: 12 ظ – 11 م', task:'نشر مواعيد العمل في إجازة أكتوبر', taskSub:'مشاركة الصورة على واتساب وفيسبوك', pct:100,
    msg:'بكل الفخر والاعتزاز نهنئكم بذكرى نصر أكتوبر المجيد — كل عام ومصر وشعبها بألف خير من «محل النور».', perk:'' }
];

var SCREENS = [
  { id:'splash', num:'01', name:'شاشة التهنئة', owner:false },
  { id:'home', num:'02', name:'الرئيسية + المهام', owner:false },
  { id:'card', num:'03', name:'كارت العميل (واتساب)', owner:true },
  { id:'calendar', num:'04', name:'تقويم 2027 والإعدادات', owner:true },
  { id:'custom', num:'05', name:'أضف إجازة خاصة', owner:true }
];
function ocScreens(){ return SCREENS.filter(function(s){ return state.role==='owner' || !s.owner; }); }
function ocIsOwner(){ return state.role==='owner'; }

var state = { screen:'splash', occ:'ramadan', filter:'الكل', role:'owner' };

function ocOcc(){ return OCC.filter(function(o){return o.id===state.occ;})[0] || OCC[0]; }
function ocPal(){ return OC_PAL[ocOcc().tone] || OC_PAL.emerald; }
function ocEsc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

/* ---------- زخارف المناسبات (SVG خفيف ومتحرك بهدوء) ---------- */
function ocMotif(kind, a){
  var A = a || '#F0C76B';
  var m = {
    newyear:'<svg class="occ-motif" width="180" height="104" viewBox="0 0 180 104" fill="none">'
      +'<g class="oc-burst1" stroke="'+A+'" stroke-width="2" stroke-linecap="round"><line x1="34" y1="40" x2="34" y2="22"/><line x1="34" y1="64" x2="34" y2="82"/><line x1="14" y1="52" x2="24" y2="52"/><line x1="44" y1="52" x2="54" y2="52"/><line x1="20" y1="38" x2="27" y2="45"/><line x1="41" y1="59" x2="48" y2="66"/><line x1="48" y1="38" x2="41" y2="45"/><line x1="27" y1="59" x2="20" y2="66"/><circle cx="34" cy="52" r="2.4" fill="#fff" stroke="none"/></g>'
      +'<g class="oc-burst2" stroke="'+A+'" stroke-width="2" stroke-linecap="round"><line x1="146" y1="34" x2="146" y2="18"/><line x1="146" y1="58" x2="146" y2="74"/><line x1="128" y1="46" x2="137" y2="46"/><line x1="155" y1="46" x2="164" y2="46"/><line x1="133" y1="33" x2="139" y2="39"/><line x1="153" y1="53" x2="159" y2="59"/><circle cx="146" cy="46" r="2.2" fill="#fff" stroke="none"/></g>'
      +'<circle class="oc-tw1" cx="88" cy="30" r="2.6" fill="#fff"/><circle class="oc-tw2" cx="108" cy="70" r="2" fill="'+A+'"/><circle class="oc-tw3" cx="70" cy="74" r="1.8" fill="#fff"/>'
      +'<text x="90" y="62" text-anchor="middle" font-family="inherit" font-size="26" font-weight="800" fill="#fff">2027</text></svg>',
    lantern:'<svg class="occ-motif" width="150" height="112" viewBox="0 0 180 120" fill="none">'
      +'<g class="oc-swing"><line x1="90" y1="0" x2="90" y2="18" stroke="'+A+'" stroke-width="1.6"/><path d="M74 20h32l-4 6H78z" fill="'+A+'"/>'
      +'<path d="M70 30h40l8 20-8 26H70l-8-26z" fill="'+A+'" opacity=".22" stroke="'+A+'" stroke-width="2"/>'
      +'<path d="M78 36h24l5 15-5 18H78l-5-18z" fill="'+A+'" opacity=".30"/>'
      +'<ellipse class="oc-glow" cx="90" cy="52" rx="9" ry="12" fill="#FFF3D6"/>'
      +'<path d="M80 78h20l-3 5H83z" fill="'+A+'"/><line x1="90" y1="83" x2="90" y2="94" stroke="'+A+'" stroke-width="1.6"/></g>'
      +'<circle class="oc-tw1" cx="34" cy="34" r="2.4" fill="#fff"/><circle class="oc-tw2" cx="146" cy="52" r="2" fill="'+A+'"/><circle class="oc-tw3" cx="126" cy="24" r="1.8" fill="#fff"/></svg>',
    crescent:'<svg class="occ-motif" width="150" height="112" viewBox="0 0 180 120" fill="none">'
      +'<circle class="oc-spin-rev" cx="90" cy="58" r="44" fill="none" stroke="'+A+'" stroke-width="1.2" stroke-dasharray="2 10" opacity=".6"/>'
      +'<g class="oc-rock"><path d="M104 26a34 34 0 1 0 0 64 27 27 0 0 1 0-64z" fill="'+A+'"/><path d="M96 40a22 22 0 0 1 0 36 26 26 0 0 0 0-36z" fill="#fff" opacity=".28"/></g>'
      +'<circle class="oc-tw1" cx="40" cy="34" r="2.6" fill="#fff"/><circle class="oc-tw2" cx="56" cy="76" r="2" fill="'+A+'"/><circle class="oc-tw3" cx="30" cy="62" r="1.8" fill="#fff"/></svg>',
    star:'<svg class="occ-motif" width="150" height="112" viewBox="0 0 180 120" fill="none">'
      +'<circle class="oc-spin" cx="90" cy="56" r="44" fill="none" stroke="'+A+'" stroke-width="1.2" stroke-dasharray="3 9" opacity=".65"/>'
      +'<g class="oc-bloom"><path d="M90 22l7.6 20.4L118 36l-13.6 17.6L118 71l-20.4-6.4L90 85l-7.6-20.4L62 71l13.6-17.4L62 36l20.4 6.4z" fill="'+A+'"/></g>'
      +'<circle class="oc-tw1" cx="42" cy="40" r="2.6" fill="#fff"/><circle class="oc-tw2" cx="138" cy="60" r="2.2" fill="'+A+'"/><circle class="oc-tw3" cx="120" cy="30" r="1.8" fill="#fff"/><circle class="oc-tw2" cx="58" cy="82" r="1.8" fill="#fff"/></svg>',
    national:'<svg class="occ-motif" width="170" height="100" viewBox="0 0 180 104" fill="none">'
      +'<g class="oc-wave1"><rect x="30" y="30" width="120" height="12" rx="6" fill="#CE1126"/></g>'
      +'<g class="oc-wave2"><rect x="30" y="46" width="120" height="12" rx="6" fill="#fff" opacity=".92"/></g>'
      +'<g class="oc-wave3"><rect x="30" y="62" width="120" height="12" rx="6" fill="#0F1F1C" opacity=".8"/></g>'
      +'<circle class="oc-tw1" cx="26" cy="24" r="2.4" fill="'+A+'"/><circle class="oc-tw2" cx="154" cy="80" r="2" fill="'+A+'"/></svg>',
    team:'<svg class="occ-motif" width="160" height="104" viewBox="0 0 180 104" fill="none">'
      +'<g class="oc-bob1"><circle cx="60" cy="48" r="14" fill="'+A+'"/><path d="M38 84c0-12 10-20 22-20s22 8 22 20z" fill="'+A+'" opacity=".55"/></g>'
      +'<g class="oc-bob2"><circle cx="90" cy="40" r="16" fill="#fff" opacity=".92"/><path d="M64 84c0-14 12-22 26-22s26 8 26 22z" fill="#fff" opacity=".55"/></g>'
      +'<g class="oc-bob3"><circle cx="120" cy="48" r="14" fill="'+A+'"/><path d="M98 84c0-12 10-20 22-20s22 8 22 20z" fill="'+A+'" opacity=".55"/></g></svg>',
    spring:'<svg class="occ-motif" width="150" height="112" viewBox="0 0 180 120" fill="none">'
      +'<g class="oc-bloom"><g fill="'+A+'"><ellipse cx="90" cy="42" rx="10" ry="16"/><ellipse cx="90" cy="70" rx="10" ry="16"/><ellipse cx="76" cy="56" rx="16" ry="10"/><ellipse cx="104" cy="56" rx="16" ry="10"/></g><circle cx="90" cy="56" r="8" fill="#fff" opacity=".9"/></g>'
      +'<circle class="oc-tw1" cx="44" cy="44" r="2.4" fill="#fff"/><circle class="oc-tw2" cx="136" cy="70" r="2" fill="'+A+'"/><circle class="oc-tw3" cx="118" cy="34" r="1.8" fill="#fff"/></svg>'
  };
  return m[kind] || m.star;
}

/* ---------- شريط المناسبات ---------- */
function ocStrip(){
  var cur = ocOcc().id;
  var html = '<span class="lbl">المناسبة:</span>' + OCC.map(function(o){
    var p = OC_PAL[o.tone] || OC_PAL.emerald;
    return '<button type="button" class="occ-pill' + (o.id===cur?' on':'') + '" style="--dot:' + p.p + '" onclick="ocSet(\'' + o.id + '\')">'
      + '<i></i>' + ocEsc(o.name) + (o.on?'':' · موقوف') + '</button>';
  }).join('');
  return html;
}

/* ---------- 01 شاشة التهنئة ---------- */
function ocSplash(){
  var o = ocOcc(), p = ocPal();
  return '<div class="occ-splash occ-grad screen-fade">'
    + '<div class="occ-row"><span class="occ-badge occ-badge-glass">' + ocEsc(o.badge) + '</span>'
    + '<button type="button" class="occ-pill" style="background:rgba(255,255,255,.16);color:#fff;border-color:rgba(255,255,255,.3)" onclick="goScreen(\'home\')">تخطّي للعمل ←</button></div>'
    + '<div class="mid">' + ocMotif(o.motif, p.accent)
    + '<div class="txt"><h1 class="occ-h1">' + ocEsc(o.headline) + '</h1>'
    + '<p class="occ-sub" style="color:rgba(255,255,255,.88);margin-top:8px">' + ocEsc(o.sub) + '</p></div></div>'
    + '<div class="occ-glass occ-card-pad" style="text-align:right">'
    + '<div style="font-size:11px;font-weight:800;color:' + p.accent + '">مواعيد / تنبيه اليوم</div>'
    + '<div style="font-size:12.5px;font-weight:700;margin-top:3px">' + ocEsc(o.hours) + '</div></div>'
    + '<div style="display:grid;gap:9px">'
    + (ocIsOwner() ? '<button type="button" class="occ-btn occ-btn-accent" onclick="goScreen(\'card\')">ابعت تهنئة «' + ocEsc(o.name) + '» لعملائك</button>' : '')
    + '<button type="button" class="occ-btn occ-btn-ghost" onclick="goScreen(\'home\')">الدخول للرئيسية ومهام اليوم ←</button></div>'
    + '</div>';
}

/* ---------- 02 الرئيسية + المهام ---------- */
function ocHome(){
  var o = ocOcc(), p = ocPal();
  return '<div class="phone-scroll screen-fade" style="padding-bottom:22px">'
    + '<div class="occ-hero occ-grad" style="color:#fff;padding:16px 18px 30px;border-radius:0 0 28px 28px">'
    + '<div class="occ-hero-inner">'
    + '<div><div class="occ-badge occ-badge-glass">● ' + ocEsc(o.full) + '</div>'
    + '<div style="font-size:15px;font-weight:800;margin-top:10px">محل النور</div>'
    + '<div style="font-size:11.5px;color:rgba(255,255,255,.82);margin-top:2px">' + ocEsc(o.date) + (o.tentative?' (تقديري)':'') + ' · ' + ocEsc(o.cat) + '</div></div>'
    + '<div class="occ-hero-kpi"><div style="font-size:11.5px;color:rgba(255,255,255,.82)">مبيعات اليوم</div>'
    + '<div class="occ-kpi tabular" style="margin-top:2px">8,450 ج</div></div>'
    + '</div></div>'
    + '<div class="occ-cards">'
    + '<div class="app-card occ-card-pad" style="border-color:' + p.accent + '80">'
    + '<div class="occ-row"><div><div style="font-size:13px;font-weight:800">' + ocEsc(o.task) + '</div>'
    + '<div style="font-size:11px;color:var(--app-muted);margin-top:2px">' + ocEsc(o.taskSub) + '</div></div>'
    + '<span class="tabular" style="font-size:14px;font-weight:800;color:' + p.p + '">' + o.pct + '%</span></div>'
    + '<div class="occ-bar" style="margin-top:9px"><span style="width:' + o.pct + '%"></span></div></div>'
    + '<div class="app-card occ-card-pad"><div style="font-size:11.5px;font-weight:800;color:' + p.accentDeep + '">ملاحظة مواعيد العمل على الفاتورة</div>'
    + '<div style="font-size:11.5px;color:var(--app-muted);margin-top:3px">' + ocEsc(o.hours) + '</div></div>'
    + (ocIsOwner() ? '<button type="button" class="app-card occ-card-pad" style="text-align:right;background:' + p.accentSoft + ';border-color:' + p.accent + '66;cursor:pointer;font:inherit" onclick="goScreen(\'card\')">'
      + '<div style="font-size:12.5px;font-weight:800;color:' + p.accentDeep + '">شارك عملاءك تهنئة «' + ocEsc(o.name) + '»</div>'
      + '<div style="font-size:11px;color:var(--app-muted);margin-top:3px">بطاقة جاهزة باسم محلك للإرسال بضغطة زر على واتساب ←</div></button>' : '')
    + '<div class="app-card occ-card-pad occ-note occ-full"><b style="color:var(--app-ink)">إدارة ذكية بدون مجهود:</b> المظهر ده بيظهر طوال أيام المناسبة بس، وبعدها التطبيق بيرجع للونه الأساسي تلقائيًا من غير أي تحديث.</div>'
    + '</div></div>';
}

/* ---------- 03 كارت العميل ---------- */
function ocCard(){
  var o = ocOcc(), p = ocPal();
  return '<div class="phone-scroll screen-fade" style="padding:14px 14px 22px">'
    + '<div class="occ-row" style="margin-bottom:10px"><button type="button" class="occ-btn occ-btn-line" style="width:auto;padding:8px 12px;min-height:34px;font-size:11.5px" onclick="goScreen(\'splash\')">→ رجوع</button>'
    + '<div style="font-size:13px;font-weight:800">بطاقة تهنئة العميل</div><span style="width:64px"></span></div>'
    + '<div class="occ-card-grid">'
    + '<div class="occ-client-card occ-grad">'
    + '<span class="occ-badge occ-badge-glass">' + ocEsc(o.full) + '</span>'
    + '<div style="margin:10px 0 8px">' + ocMotif(o.motif, p.accent) + '</div>'
    + '<p style="font-size:12.5px;line-height:1.9;margin:0">' + ocEsc(o.msg) + '</p>'
    + (o.perk ? '<div style="margin-top:11px"><span style="display:inline-block;background:' + p.accent + ';color:' + p.accentInk + ';border-radius:12px;padding:7px 12px;font-size:11.5px;font-weight:800">' + ocEsc(o.perk) + '</span></div>' : '')
    + '<div style="margin-top:12px;padding-top:10px;border-top:1px solid rgba(255,255,255,.22);font-size:10.5px;color:rgba(255,255,255,.82)">مع تحيات أسرة <b>محل النور</b> · ' + ocEsc(o.hours) + '</div></div>'
    + '<div class="app-card occ-card-pad"><div style="font-size:12px;font-weight:800">الفئات المستهدفة للإرسال</div>'
    + '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">'
    + '<span class="occ-chip on">أوفى العملاء (VIP) ✓</span><span class="occ-chip on">العملاء النشطين ✓</span><span class="occ-chip">العملاء الغائبين</span></div></div>'
    + '<div style="display:grid;gap:8px">'
    + '<button type="button" class="occ-btn occ-btn-green" onclick="ocToast(\'تم إرسال بطاقة «' + ocEsc(o.name) + '» إلى 18 عميل على واتساب ✓\')">إرسال على واتساب (18 عميل)</button>'
    + '<button type="button" class="occ-btn occ-btn-line" onclick="ocToast(\'تم تجهيز صورة البطاقة للمشاركة على فيسبوك وإنستجرام\')">حفظ الصورة للمشاركة على السوشيال</button></div>'
    + '</div></div>';
}

/* ---------- 04 تقويم 2027 ---------- */
function ocCalendar(){
  var cats = ['الكل','إسلامي','وطني','موسمي'];
  var list = OCC.filter(function(o){ return state.filter==='الكل' || o.cat===state.filter; });
  var on = OCC.filter(function(o){return o.on;}).length;
  var o = ocOcc(), p = ocPal();
  var cfg = { key:o.id, name:o.name, date:o.date, category:o.cat, tone:o.tone, palette:OC_PAL[o.tone].name, motif:o.motif,
    enabled:o.on, screen_headline:o.headline, hours_note:o.hours, linked_task:o.task, whatsapp_perk:o.perk||null };
  return '<div class="phone-scroll screen-fade" style="padding:14px 14px 24px">'
    + '<div class="occ-row" style="align-items:flex-start"><div><div style="font-size:15px;font-weight:800">تقويم المناسبات والإجازات — مصر 2027</div>'
    + '<div class="occ-note" style="margin-top:3px">الأعياد الإسلامية تقديرية فلكيًا وتُؤكَّد برؤية الهلال، والإجازات الرسمية قد تُرحّل بقرار مجلس الوزراء.</div></div>'
    + '<span class="occ-badge tabular" style="white-space:nowrap">مفعّل ' + on + ' / ' + OCC.length + '</span></div>'
    + '<div class="occ-filters" style="margin:12px 0 12px">' + cats.map(function(c){
        return '<button type="button" class="occ-filter' + (state.filter===c?' on':'') + '" onclick="ocFilter(\'' + c + '\')">' + (c==='الكل'?'الكل':c==='إسلامي'?'أعياد إسلامية':c==='وطني'?'إجازات رسمية':'مناسبات عامة') + '</button>';
      }).join('') + '</div>'
    + '<div class="occ-cal" id="oc-cal-grid">' + list.map(function(x){
        var xp = OC_PAL[x.tone] || OC_PAL.emerald;
        return '<div class="occ-cal-card">'
          + '<div class="occ-row"><span class="occ-tag" style="background:' + xp.p + '">' + ocEsc(x.cat) + '</span>'
          + '<button type="button" class="occ-toggle ' + (x.on?'on':'off') + '" onclick="ocToggle(\'' + x.id + '\')">' + (x.on?'مفعّل ✓':'موقوف') + '</button></div>'
          + '<h3>' + ocEsc(x.full) + '</h3>'
          + '<div style="font-size:11.5px;color:var(--app-muted)">' + ocEsc(x.date) + (x.tentative?' · تقديري':'') + '</div>'
          + '<div style="font-size:11.5px;color:var(--app-muted);line-height:1.7">' + ocEsc(x.task) + '</div>'
          + '<button type="button" class="occ-btn occ-btn-line" style="min-height:34px;padding:8px;font-size:11.5px" onclick="ocPreview(\'' + x.id + '\')">معاينة التصميم على الهاتف ←</button></div>';
      }).join('') + '</div>'
    + '<div class="app-card occ-card-pad" style="margin-top:14px">'
    + '<div style="font-size:12.5px;font-weight:800">ملف إعدادات المناسبة المختارة — محرّك واحد مش 14 تصميم</div>'
    + '<div class="occ-note" style="margin:3px 0 8px">كل مناسبة = ملف JSON صغير: الاسم، التاريخ، الطابع اللوني، الزخرفة، رسالة الشاشة، رسالة واتساب، وملاحظة المواعيد.</div>'
    + '<pre class="occ-pre">' + ocEsc(JSON.stringify(cfg, null, 2)) + '</pre></div>'
    + '</div>';
}

/* ---------- 05 أضف إجازة خاصة ---------- */
function ocCustom(){
  var tones = Object.keys(OC_PAL);
  return '<div class="phone-scroll screen-fade" style="padding:14px 14px 24px">'
    + '<div style="font-size:15px;font-weight:800">إضافة أي إجازة أو مناسبة خاصة بالمحل</div>'
    + '<div class="occ-note" style="margin:3px 0 12px">زي: ذكرى افتتاح الفرع، إجازة صيانة، جرد نص السنة — وتتحوّل فورًا لمعاينة حية على الهاتف.</div>'
    + '<div class="occ-custom-grid"><div class="occ-form">'
    + '<div class="occ-field"><label>اسم الإجازة / المناسبة</label><input id="c-name" class="oc-in" value="ذكرى افتتاح محل النور" oninput="ocLive()" /></div>'
    + '<div class="occ-field"><label>التاريخ</label><input id="c-date" class="oc-in" value="15 سبتمبر 2027" oninput="ocLive()" /></div>'
    + '<div class="occ-field"><label>عنوان التهنئة القصير</label><input id="c-title" class="oc-in" value="كل سنة و«محل النور» بيكم أكبر" oninput="ocLive()" /></div>'
    + '<div class="occ-field"><label>الطابع اللوني الهادئ</label><select id="c-tone" class="oc-in" onchange="ocLive()">'
    + tones.map(function(t){ return '<option value="' + t + '">' + OC_PAL[t].name + '</option>'; }).join('') + '</select></div>'
    + '<div class="occ-field"><label>مهمة تشغيلية أو تنبيه مواعيد</label><input id="c-task" class="oc-in" value="مراجعة عروض الافتتاح + تجهيز المخزون للعملاء" oninput="ocLive()" /></div>'
    + '<div class="occ-field"><label>رسالة التهنئة للعملاء على واتساب</label><textarea id="c-msg" class="oc-in" rows="3" oninput="ocLive()">بمناسبة ذكرى افتتاح «محل النور»، بنشكركم على ثقتكم الدائمة فينا وهديتكم خصم خاص 10% طوال اليوم!</textarea></div>'
    + '<div class="occ-field"><label>مكافأة / عرض اختياري بالكارت</label><input id="c-perk" class="oc-in" value="كود: ANNIV10 (خصم 10%)" oninput="ocLive()" /></div>'
    + '<button type="button" class="occ-btn occ-btn-accent" style="margin-top:4px" onclick="ocAdd()">إضافة ومعاينة الإجازة على الهاتف ←</button>'
    + '</div><div id="oc-preview"></div></div></div>';
}

function ocPreviewCard(){
  var tone = (document.getElementById('c-tone')||{}).value || 'emerald';
  var p = OC_PAL[tone] || OC_PAL.emerald;
  var name = (document.getElementById('c-name')||{}).value || 'إجازة خاصة';
  var date = (document.getElementById('c-date')||{}).value || '';
  var title = (document.getElementById('c-title')||{}).value || name;
  var msg = (document.getElementById('c-msg')||{}).value || '';
  var perk = (document.getElementById('c-perk')||{}).value || '';
  return '<div style="font-size:11.5px;font-weight:800;color:var(--app-muted);margin-bottom:6px">معاينة فورية</div>'
    + '<div class="occ-client-card" style="background:radial-gradient(circle at 84% 8%, ' + p.accent + '4D 0%, transparent 44%), linear-gradient(155deg,' + p.mid + ',' + p.p + ' 46%,' + p.deep + ')">'
    + '<span class="occ-badge occ-badge-glass">' + ocEsc(date) + '</span>'
    + '<div style="margin:10px 0 8px">' + ocMotif('star', p.accent) + '</div>'
    + '<div style="font-size:16px;font-weight:800;line-height:1.5">' + ocEsc(title) + '</div>'
    + '<p style="font-size:11.5px;line-height:1.9;margin:8px 0 0;color:rgba(255,255,255,.92)">' + ocEsc(msg) + '</p>'
    + (perk ? '<div style="margin-top:10px"><span style="display:inline-block;background:' + p.accent + ';color:' + p.accentInk + ';border-radius:12px;padding:6px 11px;font-size:11px;font-weight:800">' + ocEsc(perk) + '</span></div>' : '')
    + '<div style="margin-top:12px;padding-top:9px;border-top:1px solid rgba(255,255,255,.22);font-size:10.5px;color:rgba(255,255,255,.82)">' + ocEsc(name) + ' · ' + p.name + '</div></div>';
}

/* ---------- أحداث ---------- */
function ocLive(){ var el = document.getElementById('oc-preview'); if (el) el.innerHTML = ocPreviewCard(); }
function ocSet(id){ state.occ = id; refresh(); }
function ocFilter(c){ state.filter = c; refresh(); }
function ocPreview(id){ state.occ = id; state.screen = 'splash'; refresh(); }
function ocToggle(id){
  var o = OCC.filter(function(x){return x.id===id;})[0];
  if (!o) return;
  o.on = !o.on;
  var g = document.getElementById('oc-cal-grid');
  if (g && state.screen === 'calendar') { refresh(); ocToast(o.on ? 'اتفعّلت: ' + o.name : 'اتوقفت: ' + o.name); }
  else refresh();
}
function ocAdd(){
  var g = function(id){ var e = document.getElementById(id); return e ? e.value.trim() : ''; };
  var name = g('c-name') || 'إجازة خاصة';
  var date = g('c-date') || 'تاريخ مخصص';
  var title = g('c-title') || name;
  var tone = (document.getElementById('c-tone')||{}).value || 'emerald';
  var task = g('c-task') || 'متابعة تجهيزات اليوم';
  var msg = g('c-msg') || 'كل عام وأنتم بخير!';
  var perk = g('c-perk');
  var id = 'custom_' + Date.now();
  OCC.unshift({ id:id, name:name, full:name, cat:'موسمي', date:date, tentative:false, on:true, tone:tone, motif:'star',
    badge:'إجازة خاصة · ' + date, headline:title, sub:'تم إنشاء المناسبة من إعدادات محلك، وبتظهر بنفس الهيكل وراحة العين.',
    hours:'مواعيد اليوم: حسب إعداداتك', task:task, taskSub:'مهمة مرتبطة بالمناسبة', pct:50, msg:msg, perk:perk });
  state.occ = id; state.screen = 'splash';
  refresh();
  ocToast('تمت إضافة «' + name + '» ومعاينتها ✓');
}
function ocToast(msg){
  var el = document.getElementById('phone-overlay');
  if (!el) return;
  el.innerHTML = '<div class="toast-animate" style="position:absolute;left:50%;bottom:22px;transform:translate(-50%,0);z-index:60;max-width:88%;'
    + 'background:#0F1F1C;color:#fff;border-radius:14px;padding:10px 14px;font-size:11.5px;font-weight:800;box-shadow:0 14px 30px -14px rgba(0,0,0,.6)">'
    + ocEsc(msg) + '</div>';
  clearTimeout(window.__ocT);
  window.__ocT = setTimeout(function(){ el.innerHTML = ''; }, 2600);
}

/* ---------- الرندر ---------- */
function refresh(){
  var o = ocOcc(), p = ocPal();
  var frame = document.getElementById('interactive-phone-theme');
  if (frame) frame.setAttribute('data-occ', o.tone);
  var strip = document.getElementById('occ-strip');
  if (strip) {
    strip.style.display = ocIsOwner() ? '' : 'none';
    strip.innerHTML = ocIsOwner() ? ocStrip() : '';
    var act = strip.querySelector('.occ-pill.on');
    if (act) { try { act.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (e) {} }
  }
  var body = document.getElementById('phone-body');
  if (!body) return;
  body.setAttribute('data-screen', state.screen);
  var html = state.screen === 'home' ? ocHome() : state.screen === 'card' ? ocCard() : state.screen === 'calendar' ? ocCalendar() : state.screen === 'custom' ? ocCustom() : ocSplash();
  body.innerHTML = html;
  if (state.screen === 'custom') ocLive();
  paintNav();
}

function ocRoleBtns(){
  return '<button type="button" class="oc-rb' + (ocIsOwner()?' on':'') + '" onclick="ocSetRole(\'owner\')">صاحب المحل</button>'
       + '<button type="button" class="oc-rb' + (ocIsOwner()?'':' on') + '" onclick="ocSetRole(\'user\')">مستخدم</button>';
}
function ocSetRole(r){
  state.role = r;
  if (r === 'user' && ['calendar','custom','card'].indexOf(state.screen) >= 0) state.screen = 'splash';
  document.body.classList.toggle('oc-role-user', r === 'user');
  refresh();
}
function paintNav(){
  var rb = document.getElementById('oc-rolebar'); if (rb) rb.innerHTML = ocRoleBtns();
  var rd = document.getElementById('oc-role'); if (rd) rd.innerHTML = ocRoleBtns();
  var list = document.getElementById('screen-list');
  if (list) list.innerHTML = ocScreens().map(function(s){
    return '<button type="button" class="' + (s.id===state.screen?'on':'') + '" onclick="goScreen(\'' + s.id + '\')" style="display:flex;align-items:center;gap:9px;width:100%;text-align:right;padding:9px 11px;border:0;border-radius:12px;background:'
      + (s.id===state.screen?'var(--p)':'transparent') + ';color:' + (s.id===state.screen?'#fff':'var(--app-ink,#0F1F1C)') + ';font:inherit;font-size:13px;font-weight:700;cursor:pointer;min-height:40px">'
      + '<i style="font-style:normal;font-size:11px;opacity:.6;min-width:16px">' + s.num + '</i>' + s.name + '</button>';
  }).join('');
  var vis = ocScreens();
  var i = vis.map(function(s){return s.id;}).indexOf(state.screen);
  var c = document.getElementById('nv-count'); if (c) c.textContent = (i+1) + '/' + vis.length;
  var counter = document.getElementById('screen-counter');
  if (counter) counter.textContent = ocIsOwner() ? ('شاشة ' + (i+1) + ' من ' + vis.length + ' · ' + OCC.length + ' مناسبة في 2027')
                                                 : ('شاشة ' + (i+1) + ' من ' + vis.length + ' · وضع المستخدم');
  var sheetList = document.querySelector('.nv-list');
  if (sheetList) sheetList.innerHTML = vis.map(function(s){
    return '<button type="button" data-go="' + s.id + '" class="' + (s.id===state.screen?'on':'') + '"><i>' + s.num + '</i>' + s.name + '</button>';
  }).join('');
  var chip = document.getElementById('oc-now');
  if (chip) chip.textContent = ocOcc().name;
}

function goScreen(id){ if (!ocIsOwner() && ['card','calendar','custom'].indexOf(id) >= 0) return; state.screen = id; refresh(); var b = document.querySelector('#phone-body .phone-scroll, #phone-body .occ-splash'); if (b) b.scrollTop = 0; window.scrollTo(0,0); }

/* ---------- التنقل (نفس نمط باقي الصفحات) ---------- */
(function(){
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/></svg>';
  var fab = document.createElement('button');
  fab.className = 'nv-fab'; fab.type = 'button'; fab.setAttribute('aria-label','الشاشات');
  fab.innerHTML = ICON + '<span>الشاشات</span><b id="nv-count"></b>';
  var bar = document.querySelector('.r5-mobilebar');
  if (bar) { fab.classList.add('nv-inbar'); bar.appendChild(fab); } else document.body.appendChild(fab);
  var back = document.createElement('div'); back.className = 'nv-back';
  var sheet = document.createElement('div'); sheet.className = 'nv-sheet'; sheet.setAttribute('role','dialog');
  sheet.innerHTML = '<div class="nv-grip"></div><div class="nv-head"><h3>شاشات محرك المناسبات</h3>'
    + '<button class="nv-close" type="button" aria-label="قفل">✕</button></div><div class="nv-list"></div>';
  document.body.appendChild(back); document.body.appendChild(sheet);
  function open(){ paintNav(); back.classList.add('on'); sheet.classList.add('on'); }
  function close(){ back.classList.remove('on'); sheet.classList.remove('on'); }
  fab.addEventListener('click', open);
  back.addEventListener('click', close);
  sheet.querySelector('.nv-close').addEventListener('click', close);
  sheet.addEventListener('click', function(e){
    var b = e.target.closest('[data-go]');
    if (b) { goScreen(b.dataset.go); close(); }
  });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') close(); });
  refresh();
})();
