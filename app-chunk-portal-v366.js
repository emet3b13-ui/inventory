/* Inventory V366 — lazy module chunk: portal. Extracted verbatim from app-core-v365.js.
   Loaded on demand by loadChunkS() in app-core-v366.js. Do not edit here unless the same change is made in the app source. */
function cpFld(id, label, val, type){ return '<div><label class="lbl" for="' + id + '">' + esc(label) + '</label><input id="' + id + '" class="inp" type="' + (type || "text") + '" value="' + esc(val == null ? "" : String(val)) + '" /></div>'; }
function coPortalHtml(){
 
if (modulePortalEnabled() && !portalSettingsAllowedS()) return portalHomeCardHtml() + '<p class="small mut" style="margin:8px 2px 0;line-height:1.8">إعدادات صفحة العملاء للمشرف بس — دوس الزر اللي فوق وهتفتح لك صفحة العملاء زي ما العميل شايفها بالظبط.</p>';
if (!modulePortalEnabled()) return '<div class="card"><h2 style="margin-top:0">🌐 صفحة العملاء</h2><p class="mut">قسم صفحة العملاء مقفول لشركتكم — تفعيله بيتم من لوحة صاحب التطبيق، وبعدها هتقدروا تدير محتوى صفحتكم من هنا.</p></div>';
if (coPortal.mig) return '<div class="card"><h2 style="margin-top:0">🌐 صفحة العملاء</h2><p class="err">شاشة صفحة العملاء محتاجة ترحيل قاعدة البيانات: محتاج تفعيل من الدعم، وبعدين حدّث الصفحة. باقي التطبيق شغّال زي ما هو.</p><div class="rowflex"><button type="button" class="btn" onclick="coPortal.loaded=false;coPortalLoad(true)">🔄 إعادة المحاولة</button><button type="button" class="ghost" onclick="download(\'supabase-migration-company-portal.sql\', COMPANY_PORTAL_MIGRATION_SQL, \'text/sql;charset=utf-8\')">⬇️ تنزيل ملف الترحيل</button></div></div>';
if (!coPortal.loaded) return '<div class="card"><div class="skel" style="height:22px;width:45%"></div><div class="skel" style="height:44px;margin-top:14px"></div><div class="skel" style="height:44px;margin-top:10px"></div><p class="mut" style="margin-top:10px">⏳ جارٍ تحميل إعدادات صفحة العملاء…</p></div>';
var st = coPortal.settings || cpSettingsDefault();
var url = portalJoinUrlFor(S.company.code);
var newReqs = coPortal.requests.filter(function(r){ return r.status === "new"; }).length;
var h = portalHomeCardHtml() + '<div class="card"><h3 style="margin-top:0">🌐 صفحة عملاء ' + esc(S.company.name) + '</h3>' +
'<p class="small mut">دي صفحة شركتكم العامة للعملاء — منتجاتكم وعروض الأسعار وطلبات العملاء ودعمكم الفني، بهوية شركتكم الغالبة. ابعتوا الرابط ده لعملائكم (أو باركود «صفحة العملاء» في تبويب «الشركة»): بيفتح للعميل نموذج تسجيل بياناته على طول في وضع العميل، وبعد التسجيل بتفتح له صفحته:</p>' +
'<p dir="ltr" style="word-break:break-all"><b>' + esc(url) + '</b></p>' +
'<div class="rowflex"><button type="button" class="ghost" onclick="copyQrLink(\'cust\')">📋 نسخ الرابط</button><button type="button" class="ghost" onclick="printQrPoster(\'cust\')">🖨️ طباعة بوستر الباركود</button></div>' +
'<label class="switchrow" style="margin-top:12px"><input type="checkbox" id="cp-enabled" class="big"' + (Number(st.portal_enabled) !== 0 ? " checked" : "") + ' /> صفحة العملاء شغّالة ومتاحة للزوار (بتتحفظ مع زرار حفظ المحتوى اللي تحت)</label></div>';
 
h += '<div class="card"><h3 style="margin-top:0">🎨 محتوى الصفحة وهوية الشركة</h3>' +
cpFld("cp-slogan", "شعار تسويقي (سطر تحت اسم الشركة)", st.slogan) +
'<div style="margin-top:10px"><label class="lbl" for="cp-design">تصميم صفحة العميل — أول شاشة العميل المسجّل ما يفتح</label><select id="cp-design" class="inp">' +
[["account", "١ — الطلبات أولًا: أحدث طلب وحالته + أزرار سريعة (منتجات/عرض سعر/دعم)"], ["services", "٢ — الخدمات: «تحتاج تعمل إيه النهاردة؟» + اختصارات المنتجات وعرض السعر والطلبات والدعم"], ["tracking", "٣ — المتابعة: حالة طلباتك مرحلة مرحلة + سجل طلباتك"]].map(function(o){ return '<option value="' + o[0] + '"' + (String(st.page_design || "services") === o[0] ? " selected" : "") + '>' + o[1] + '</option>'; }).join("") +
'</select><p class="small mut" style="margin:6px 0 0;line-height:1.8">الزائر اللي لسه مسجّلش بيشوف دايمًا تصميم الزائر (المنتجات وأرقام التواصل + تسجيل الدخول + طلبات مقفولة). جرّب التصميمات الأربعة وقارن بينها من «👁️ شوفها كعميل» فوق — مفتاح التصميمات هناك للتجربة بس، واللي بيتحفظ هنا هو اللي العميل بيشوفه فعلًا.</p></div>' +
'<div style="margin-top:10px"><label class="lbl" for="cp-about">نبذة عن الشركة</label><textarea id="cp-about" class="inp" rows="3">' + esc(st.about || "") + '</textarea></div>' +
'<div class="grid g2" style="margin-top:10px">' + cpFld("cp-hero", "رابط صورة الغلاف الرئيسية", st.hero_image_url, "url") + cpFld("cp-herocredit", "اعتماد الصورة (يظهر صغيرًا تحتها)", st.hero_credit) + '</div>' +
'<h4 style="margin:16px 0 6px">📞 أرقام التواصل وكل قنواته</h4><div class="grid g2">' +
cpFld("cp-phone", "تليفون أرضي", st.phone, "tel") + cpFld("cp-mobile", "موبايل", st.mobile, "tel") +
cpFld("cp-fax", "فاكس", st.fax, "tel") + cpFld("cp-email", "إيميل", st.email, "email") +
cpFld("cp-whatsapp", "واتساب (أرقام دولية من غير +)", st.whatsapp, "tel") + cpFld("cp-support", "واتساب خدمة العملاء", st.support_whatsapp, "tel") +
cpFld("cp-website", "الموقع الإلكتروني", st.website || S.company.website || "", "url") + cpFld("cp-address", "العنوان", st.address) +
cpFld("cp-fb", "فيسبوك (رابط)", st.social_facebook, "url") + cpFld("cp-ig", "إنستجرام (رابط)", st.social_instagram, "url") +
cpFld("cp-tt", "تيك توك (رابط)", st.social_tiktok, "url") + cpFld("cp-in", "لينكد إن (رابط)", st.social_linkedin, "url") +
cpFld("cp-loc", "رابط العنوان على الخريطة", st.social_location, "url") + '</div>' +
'<h4 style="margin:16px 0 6px">🤖 الدعم الفني بالذكاء الاصطناعي</h4>' +
'<label class="switchrow"><input type="checkbox" id="cp-ai" class="big"' + (Number(st.ai_enabled) !== 0 ? " checked" : "") + ' /> شات الدعم الفني الذكي ظاهر في الصفحة (بيجاوب من منتجاتكم وتواصلكم وفروعكم المنشورة هنا)</label>' +
cpFld("cp-aiwelcome", "رسالة ترحيب الشات", st.ai_welcome) +
'<div style="margin-top:12px"><button type="button" class="btn" onclick="coPortalSaveSettings()">💾 حفظ محتوى الصفحة</button></div></div>';
 
var pd = coPortal.prodDraft ? (coPortal.products.filter(function(p){ return Number(p.id) === Number(coPortal.prodDraft); })[0] || null) : null;
h += '<div class="card"><h3 style="margin-top:0">📦 كتالوج المنتجات (' + num(coPortal.products.length) + ')</h3>' +
'<p class="small mut">المنتجات دي بتظهر للعميل بالاسم والتصنيف والوصف والمواصفات والصورة وشارة التوفر بس — من غير أسعار ولا كميات. وأصناف المخزون اللي تعلّموا «إظهار في صفحة العملاء» بتظهر جنبها تلقائيًا لو متوفرة.</p>' +
(coPortal.products.length ? coPortal.products.map(function(p){
return '<div class="rowflex" style="border-bottom:1px solid var(--border);padding:8px 0">' +
(p.image_url ? '<img src="' + esc(p.image_url) + '" alt="" style="width:52px;height:52px;border-radius:10px;object-fit:cover" />' : '<span style="font-size:26px">📦</span>') +
'<div style="flex:1;min-width:140px"><b>' + esc(p.name) + '</b><div class="small mut">' + esc(p.category || "") + (p.specs ? ' · ' + esc(p.specs) : '') + '</div></div>' +
'<span class="chip ' + (Number(p.active) === 1 ? 'ok' : 'grey') + '">' + (Number(p.active) === 1 ? 'ظاهر' : 'مخفي') + '</span>' +
'<button type="button" class="ghost" onclick="coPortalProdEdit(' + p.id + ')">✏️ تعديل</button>' +
'<button type="button" class="ghost" onclick="coPortalProdToggle(' + p.id + ')">' + (Number(p.active) === 1 ? 'إخفاء' : 'إظهار') + '</button>' +
'<button type="button" class="danger-btn" onclick="coPortalProdDelete(' + p.id + ')">حذف</button></div>';
}).join("") : '<p class="mut">لسه مفيش منتجات في الكتالوج — ضيف أول منتج من النموذج اللي تحت.</p>') +
'<h4 style="margin:14px 0 6px">' + (pd ? '✏️ تعديل منتج' : '➕ إضافة منتج') + '</h4><div class="grid g2">' +
cpFld("cpp-name", "اسم المنتج", pd ? pd.name : "") + cpFld("cpp-cat", "التصنيف", pd ? pd.category : "") +
cpFld("cpp-specs", "المواصفات (سطر قصير)", pd ? pd.specs : "") + cpFld("cpp-img", "رابط صورة المنتج", pd ? pd.image_url : "", "url") +
cpFld("cpp-sort", "ترتيب العرض", pd ? String(pd.sort_order || 0) : "0", "number") + '</div>' +
'<div style="margin-top:10px"><label class="lbl" for="cpp-desc">وصف المنتج</label><textarea id="cpp-desc" class="inp" rows="2">' + esc(pd ? pd.description || "" : "") + '</textarea></div>' +
'<div class="rowflex" style="margin-top:10px"><button type="button" class="btn" onclick="coPortalProdSave()">💾 ' + (pd ? 'حفظ التعديل' : 'إضافة المنتج') + '</button>' + (pd ? '<button type="button" class="ghost" onclick="coPortal.prodDraft=null;render()">إلغاء التعديل</button>' : '') + '</div></div>';
 
var bd = coPortal.branchDraft ? (coPortal.branches.filter(function(b){ return Number(b.id) === Number(coPortal.branchDraft); })[0] || null) : null;
h += '<div class="card"><h3 style="margin-top:0">📍 فروع الشركة (' + num(coPortal.branches.length) + ')</h3>' +
(coPortal.branches.length ? coPortal.branches.map(function(b){
return '<div class="rowflex" style="border-bottom:1px solid var(--border);padding:8px 0"><div style="flex:1;min-width:140px"><b>📍 ' + esc(b.name) + '</b><div class="small mut">' + esc(b.address || "") + (b.phone ? ' · ' + esc(b.phone) : '') + '</div></div>' +
'<span class="chip ' + (Number(b.active) === 1 ? 'ok' : 'grey') + '">' + (Number(b.active) === 1 ? 'ظاهر' : 'مخفي') + '</span>' +
'<button type="button" class="ghost" onclick="coPortalBranchEdit(' + b.id + ')">✏️ تعديل</button>' +
'<button type="button" class="ghost" onclick="coPortalBranchToggle(' + b.id + ')">' + (Number(b.active) === 1 ? 'إخفاء' : 'إظهار') + '</button>' +
'<button type="button" class="danger-btn" onclick="coPortalBranchDelete(' + b.id + ')">حذف</button></div>';
}).join("") : '<p class="mut">لسه مفيش فروع معروضة — ضيف فرع من النموذج اللي تحت.</p>') +
'<h4 style="margin:14px 0 6px">' + (bd ? '✏️ تعديل فرع' : '➕ إضافة فرع') + '</h4><div class="grid g2">' +
cpFld("cpb-name", "اسم الفرع", bd ? bd.name : "") + cpFld("cpb-address", "العنوان", bd ? bd.address : "") +
cpFld("cpb-phone", "تليفون الفرع", bd ? bd.phone : "", "tel") + cpFld("cpb-whatsapp", "واتساب الفرع", bd ? bd.whatsapp : "", "tel") +
cpFld("cpb-hours", "مواعيد العمل", bd ? bd.hours : "") + cpFld("cpb-map", "رابط الخريطة", bd ? bd.map_url : "", "url") + '</div>' +
'<div class="rowflex" style="margin-top:10px"><button type="button" class="btn" onclick="coPortalBranchSave()">💾 ' + (bd ? 'حفظ التعديل' : 'إضافة الفرع') + '</button>' + (bd ? '<button type="button" class="ghost" onclick="coPortal.branchDraft=null;render()">إلغاء التعديل</button>' : '') + '</div></div>';
 
h += '<div class="card"><h3 style="margin-top:0">🛎️ طلبات خدمة العملاء (' + num(coPortal.requests.length) + ')' + (newReqs ? ' — <span class="chip warn">' + num(newReqs) + ' جديد</span>' : '') + '</h3>' +
(coPortal.requests.length ? coPortal.requests.map(function(r){
return '<div style="border:1px solid var(--border);border-radius:14px;padding:10px 12px;margin-top:8px"><div class="rowflex"><b>' + esc(r.name || "عميل") + '</b>' + (r.cust_company ? '<span class="small mut">' + esc(r.cust_company) + '</span>' : '') + '<span class="small mut" dir="ltr">' + esc(r.phone || "") + '</span><span class="chip ' + (r.status === "done" ? 'ok' : 'warn') + '">' + (r.status === "done" ? '✅ تم التعامل' : '🆕 جديد') + '</span><span class="spacer"></span><span class="small mut">' + esc(portalTimeStr(r.created_at)) + '</span></div>' +
(r.subject ? '<div style="margin-top:4px"><b>' + esc(r.subject) + '</b></div>' : '') +
(r.message ? '<p class="small" style="margin:4px 0;line-height:1.8">' + esc(r.message) + '</p>' : '') +
'<div class="rowflex" style="margin-top:6px">' + (r.phone ? '<a class="ghost" style="text-decoration:none" href="https://wa.me/' + esc(String(r.phone).replace(/[^0-9]/g, "")) + '" target="_blank" rel="noopener noreferrer" rel="noreferrer">💬 واتساب العميل</a>' : '') +
(r.status === "done" ? '<button type="button" class="ghost" onclick="coPortalReqStatus(' + r.id + ',\'new\')">إعادة فتح</button>' : '<button type="button" class="btn" onclick="coPortalReqStatus(' + r.id + ',\'done\')">✅ تم التعامل</button>') + '</div></div>';
}).join("") : '<p class="mut">لسه مفيش طلبات — أول طلب من صفحة العملاء هيظهر هنا، وهيوصلك إشعار جوه التطبيق في نفس اللحظة.</p>') + '</div>';
 
h += '<div class="card"><h3 style="margin-top:0">👥 عملاء الصفحة المسجّلون (' + num(coPortal.customers.length) + ')</h3>' +
'<p class="small mut" style="margin:0 0 8px;line-height:1.8">🧾 زرار «سجل النشاط» بيوريك خط كل عميل الزمني جوه صفحة عملاء شركتكم بس: فتحات الصفحة، المنتجات اللي شافها، طلبات عروض الأسعار والدعم، وتسجيله — تصرفات جوه التطبيق بس، مفيش أي تتبع برّه التطبيق.</p>' +
(coPortal.eventsMig ? '<p class="err">سجل الأحداث محتاج تفعيل من الدعم <button type="button" class="linkbtn" style="font-weight:800" onclick="download(\'supabase-migration-portal-events.sql\', PORTAL_EVENTS_MIGRATION_SQL, \'text/sql;charset=utf-8\')">⬇️ تنزيل ملف التفعيل</button> — لحد ما يتفعّل، السجل بيعرض التسجيل والطلبات المحفوظة بس.</p>' : '') +
(coPortal.customers.length ? '<div class="tblwrap"><table><thead><tr><th>الاسم</th><th>الموبايل</th><th>شركة العميل</th><th>الإيميل</th><th>اتسجل</th><th>النشاط</th></tr></thead><tbody>' + coPortal.customers.map(function(cu){
var open = Number(coPortal.timelineFor) === Number(cu.id);
var row = '<tr><td><b>' + esc(cu.name) + '</b></td><td dir="ltr">' + esc(cu.phone) + '</td><td>' + esc(cu.cust_company || "—") + '</td><td dir="ltr">' + esc(cu.email || "—") + '</td><td class="small mut">' + esc(portalTimeStr(cu.created_at)) + '</td><td><button type="button" class="ghost" onclick="coPortalTimelineToggle(' + cu.id + ')">🧾 ' + (open ? 'إخفاء السجل' : 'سجل النشاط') + '</button></td></tr>';
if (open) row += '<tr><td colspan="6" style="background:var(--accent-soft)"><b>🧾 سجل نشاط ' + esc(cu.name) + ' جوه صفحة العملاء</b>' + coPortalTimelineHtml(cu) + '</td></tr>';
return row;
}).join("") + '</tbody></table></div>' : '<p class="mut">لسه مفيش عملاء سجلوا من الصفحة — أول تسجيل هيظهر هنا باسمه وموبايله وشركته.</p>') + '</div>';
return h;
}
function coPortalProdEdit(id){ coPortal.prodDraft = id; render(); var el = $("cpp-name"); if (el) el.focus(); }
function coPortalBranchEdit(id){ coPortal.branchDraft = id; render(); var el = $("cpb-name"); if (el) el.focus(); }
function coPortalTimelineToggle(id){
coPortal.timelineFor = Number(coPortal.timelineFor) === Number(id) ? 0 : Number(id);
render();
}
function coPortalTimelineHtml(cu){
var mine = function(x){ return (cu.id && x.customer_id != null && Number(x.customer_id) === Number(cu.id)) || (cu.phone && x.phone === cu.phone); };
var items = (coPortal.events || []).filter(mine).map(function(e){ return { at: Number(e.created_at) || 0, kind: e.kind || "", label: e.label || "", meta: e.meta || "" }; });
if (!items.some(function(x){ return x.kind === "register"; }) && cu.created_at) items.push({ at: Number(cu.created_at) || 0, kind: "register", label: "سجّل في صفحة العملاء", meta: "" });
var seenTickets = {};
items.forEach(function(x){ if (x.meta){ try { var m = JSON.parse(x.meta); if (m && m.ticket != null) seenTickets[x.kind + ":" + m.ticket] = 1; } catch(e){} } });
(coPortal.requests || []).filter(mine).forEach(function(r){
var kind = r.subject === "طلب عرض سعر" ? "quote" : "support";
if (seenTickets[kind + ":" + r.id]) return;
items.push({ at: Number(r.created_at) || 0, kind: kind, label: kind === "quote" ? "طلب عرض سعر" : (r.subject || "طلب خدمة عملاء"), meta: JSON.stringify({ ticket: r.id }) });
});
items.sort(function(a, b){ return b.at - a.at; });
if (!items.length) return '<p class="small mut" style="margin:6px 0">لسه مفيش نشاط مسجّل للعميل ده جوه صفحة العملاء.</p>';
var icons = { open: "🌐", register: "📝", product: "📦", quote: "💰", support: "🛎️" };
var names = { open: "فتح صفحة العملاء", register: "سجّل في صفحة العملاء", product: "شاف منتج", quote: "طلب عرض سعر", support: "طلب خدمة عملاء" };
return '<div style="margin-top:6px">' + items.slice(0, 60).map(function(x){
var ticket = "";
if (x.meta){ try { var mm = JSON.parse(x.meta); if (mm && mm.ticket != null) ticket = ' · 🎟️ #' + mm.ticket; } catch(e){} }
return '<div class="rowflex" style="padding:5px 0;border-bottom:1px dashed var(--border)"><span aria-hidden="true">' + (icons[x.kind] || "•") + '</span><span style="flex:1;min-width:140px">' + esc(x.label || names[x.kind] || x.kind) + ticket + '</span><span class="small mut">' + esc(portalTimeStr(x.at)) + '</span></div>';
}).join("") + (items.length > 60 ? '<p class="small mut" style="margin:6px 0 0">… ولسه فيه ' + num(items.length - 60) + ' حدث أقدم — المعروض أحدث ٦٠ حدث بس.</p>' : '') + '</div>';
}
