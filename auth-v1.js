/* دخول الأعضاء الجديد: موبايل وكلمة سر / جوجل / فيسبوك. شاشة البداية القديمة باقية تحت «خيارات تانية». */
(function(){
"use strict";
var classicGate = window.renderGate, classic = false, on = null, providers = {}, busy = false;
var INTENT = "inv-auth-intent", TXT = {
  bad: "الرقم أو كلمة السر غلط", locked: "محاولات كتير غلط. جرّب بعد ربع ساعة", pending: "حسابك لسه مستني موافقة المدير",
  inactive: "الحساب أو الشركة موقوفين. كلّم المدير", nocompany: "كود الشركة مش صحيح أو الشركة لسه مش مفعّلة",
  badname: "اكتب اسمك", badphone: "اكتب رقم موبايل مصري صحيح", weak: "كلمة السر لازم تكون 8 حروف على الأقل",
  taken: "الرقم أو الحساب ده متسجّل قبل كده", name_taken: "الاسم ده موجود في الشركة. اختار «عندي حساب قديم»", noauth: "سجّل دخولك الأول" };

async function rpc(name, args, opt){
  opt = opt || {};
  var h = baseHeaders();
  delete h["x-member-token"]; delete h["x-member-id"]; delete h["x-company-code"];
  if (opt.code) h["x-company-code"] = opt.code;
  if (opt.token) h["x-member-token"] = opt.token;
  if (opt.oauth) { await googleRefreshS(); var s = googleSessionLoad(); if (s) h["Authorization"] = "Bearer " + s.access_token; }
  var res = await fetch(REST + "/rpc/" + name, { method: "POST", headers: h, body: JSON.stringify(args || {}) });
  if (!res.ok) { var e = new Error("rpc " + name); e.status = res.status; throw e; }
  var t = await res.text(); return t ? JSON.parse(t) : null;
}
/* الشاشة الجديدة بتشتغل بس لو الترحيل متطبق على القاعدة — غير كده القديمة زي ما هي */
var ready = (async function(){
  try { on = (await rpc("auth_linked", {})) === true; } catch(e){ on = false; }
  try { var j = await (await fetch(SB_URL + "/auth/v1/settings", { headers: { apikey: SB_KEY } })).json(); providers = j.external || {}; } catch(e){}
})();

function intent(){ try { return sessionStorage.getItem(INTENT) || ""; } catch(e){ return ""; } }
function setIntent(v){ try { v ? sessionStorage.setItem(INTENT, v) : sessionStorage.removeItem(INTENT); } catch(e){} }
function v(id){ var el = document.getElementById(id); return el ? el.value.trim() : ""; }
function say(t){ var el = document.getElementById("au-msg"); if (el) el.textContent = t || ""; }

var CSS = ".au{max-width:420px;margin:0 auto;padding:24px 16px 120px}.au h1{font-size:24px;margin:8px 0}.au label{display:block;font-weight:700;margin:12px 0 4px}" +
  ".au input{width:100%;box-sizing:border-box;height:52px;border-radius:14px;border:1px solid var(--border);background:var(--surface);padding:0 14px;font-size:16px}" +
  ".au button{width:100%;min-height:52px;border-radius:14px;margin-top:12px;font-weight:800;font-size:16px;border:1.5px solid var(--accent);background:var(--surface);color:var(--accent)}" +
  ".au button.main{background:var(--accent);color:#fff}.au button.link{border:0;background:none;min-height:44px;margin-top:4px}.au-msg{color:var(--danger);font-weight:700;min-height:1.5em;margin-top:8px}";
function field(id, label, type, extra){ return '<label for="' + id + '">' + label + '</label><input id="' + id + '" type="' + type + '" ' + (extra || "") + '>'; }
function phoneField(){ return field("au-phone", "رقم الموبايل", "tel", 'dir="ltr" autocomplete="tel" placeholder="01012345678"'); }
function btn(id, text, cls){ return '<button type="button" id="' + id + '" class="' + (cls || "") + '">' + text + '</button>'; }
function socialBtns(){
  return (providers.google ? btn("au-google", "المتابعة بحساب جوجل") : "") + (providers.facebook ? btn("au-facebook", "المتابعة بحساب فيسبوك") : "");
}
function wire(map){ Object.keys(map).forEach(function(id){ var el = document.getElementById(id); if (el) el.onclick = function(){ run(map[id]); }; }); }
async function run(fn){
  if (busy) return; busy = true; say("");
  try { await fn(); } catch(e){ say("حصلت مشكلة في الاتصال. جرّب تاني"); } finally { busy = false; }
}
function page(html){
  screenName = "gate";
  var pb = document.getElementById("popups"); if (pb) pb.innerHTML = "";
  document.getElementById("app").innerHTML = '<style>' + CSS + '</style><div class="au">' + html + '<div id="au-msg" class="au-msg" role="alert"></div></div>';
  try { navSync(); syncTopPad(); } catch(e){}
}
function oauth(provider, what){
  setIntent(what);
  location.href = SB_URL + "/auth/v1/authorize?provider=" + provider + "&redirect_to=" + encodeURIComponent(location.origin + location.pathname);
}

function loginView(msg){
  page('<h1>تسجيل الدخول</h1>' + phoneField() + field("au-pass", "كلمة السر", "password", 'autocomplete="current-password"') +
    btn("au-go", "دخول", "main") + socialBtns() + btn("au-new", "إنشاء حساب جديد") +
    btn("au-old", "عندي حساب قديم أو نسيت كلمة السر", "link") + btn("au-more", "كود الشركة · تسجيل شركة · تجربة", "link"));
  if (msg) { var t = document.createElement("div"); t.innerHTML = msg; say(t.textContent); }
  wire({
    "au-go": async function(){ await done(await rpc("auth_login", { p_phone: v("au-phone"), p_password: document.getElementById("au-pass").value })); },
    "au-google": async function(){ oauth("google", "login"); }, "au-facebook": async function(){ oauth("facebook", "login"); },
    "au-new": async function(){ registerView(false); },
    "au-old": async function(){ goClassic("اكتب كود الشركة، واختار اسمك وادخل برقمك السري. بعدها هتسجّل موبايلك وكلمة سر جديدة. لو نسيت الرقم السري اطلب من المدير يصفّره."); },
    "au-more": async function(){ goClassic(""); }
  });
}
function registerView(social){
  var sess = social ? googleSessionLoad() : null;
  page('<h1>إنشاء حساب</h1>' + field("au-code", "كود الشركة (من المدير)", "text", 'dir="ltr" autocapitalize="characters"') +
    field("au-name", "الاسم بالكامل", "text", 'maxlength="80" autocomplete="name"') + phoneField() +
    (social ? "" : field("au-pass", "كلمة السر (8 حروف على الأقل)", "password", 'autocomplete="new-password"') + field("au-pass2", "اكتبها تاني", "password", 'autocomplete="new-password"')) +
    btn("au-go", "إنشاء الحساب", "main") + (social ? "" : socialBtns()) + btn("au-back", "رجوع لتسجيل الدخول", "link"));
  if (sess && sess.user) document.getElementById("au-name").value = sess.user.name || "";
  wire({
    "au-go": async function(){
      var pw = social ? "" : document.getElementById("au-pass").value;
      if (!social && pw !== document.getElementById("au-pass2").value) return say("كلمتين السر مش زي بعض");
      var r = await rpc("auth_register", { p_name: v("au-name"), p_phone: v("au-phone"), p_password: pw }, { code: extractGateCode(v("au-code")), oauth: social });
      if (r.status !== "pending") return say(TXT[r.status] || "تعذّر التسجيل");
      page('<h1>حسابك تحت المراجعة</h1><p>بعد موافقة المدير ادخل من شاشة تسجيل الدخول.</p>' + btn("au-back", "رجوع لتسجيل الدخول", "main"));
      wire({ "au-back": async function(){ loginView(); } });
    },
    "au-google": async function(){ oauth("google", "login"); }, "au-facebook": async function(){ oauth("facebook", "login"); },
    "au-back": async function(){ loginView(); }
  });
}
function goClassic(note){ classic = true; classicGate(note ? okMsg(note) : ""); }

async function done(r){
  if (!r || r.status !== "ok") return say(TXT[r && r.status] || "تعذّر الدخول");
  var info = await rpc("login_company_info", { p_code: r.code });
  if (!info) return say(TXT.nocompany);
  companyCode = r.code; localStorage.setItem("inv-code", r.code); rememberCompanyCodeS(r.code, info.name);
  resetCompanyCachesS();
  var c = { id: 0, name: info.name, logo_blob_key: info.logo_url || null, business_type: "", company_kind: info.kind || "", code: r.code, _lightOnly: true };
  S = { company: c }; clearEntryIdentity();
  showLoader("data");
  await gateLoadLightS(c);
  mySessionToken = r.token; mySessionMemberId = r.member_id;
  rememberedSave({ kind: "pin", companyCode: r.code, memberId: r.member_id, memberName: r.name, token: r.token });
  await autoEnterWithToken(r.member_id, r.token);
}
async function afterOAuth(what){
  if (what === "link") {
    var saved = JSON.parse(localStorage.getItem(SESSION_TOKEN_KEY) || "null"), ph = sessionStorage.getItem(INTENT + "-phone") || "";
    var r = saved ? await rpc("auth_link", { p_phone: ph, p_password: "" }, { code: saved.code, token: saved.token, oauth: true }) : { status: "noauth" };
    loginView(r.status === "ok" ? "تم ربط الحساب. دوس المتابعة للدخول" : TXT[r.status]);
    return;
  }
  var res = await rpc("auth_oauth_login", {}, { oauth: true });
  if (res.status === "new") return registerView(true);
  loginView(); await done(res);
}

window.renderGate = function(msg){
  if (classic || window.__OWNER_APP__ || on === false || configMissing()) return classicGate(msg);
  if (on === null) { page('<p>جاري التحميل…</p>'); ready.then(function(){ if (screenName === "gate" && !classic && !S) window.renderGate(msg); }); return; }
  var what = intent();
  if (googleJustInS && googleSessionLoad()) {
    if (!what) { classic = true; return classicGate(msg); } /* تسجيل صاحب شركة جديدة بجوجل */
    googleJustInS = false; setIntent("");
    loginView(); run(function(){ return afterOAuth(what); }); return;
  }
  loginView(msg);
};

/* بعد أي دخول بالطريقة القديمة: اطلب ربط الموبايل مرة */
function linkPrompt(){
  var d = document.createElement("div"); d.className = "modal"; d.id = "au-link";
  d.innerHTML = '<style>' + CSS + '</style><div class="card au" style="padding:16px;max-height:90vh;overflow:auto"><h1>سجّل موبايلك للدخول</h1>' + phoneField() +
    field("au-pass", "كلمة سر جديدة (8 حروف على الأقل)", "password", 'autocomplete="new-password"') + btn("au-go", "حفظ", "main") + socialBtns() +
    btn("au-later", "بعدين", "link") + '<div id="au-msg" class="au-msg" role="alert"></div></div>';
  document.body.appendChild(d);
  async function social(p){
    if (!v("au-phone")) return say("اكتب رقم موبايلك الأول");
    sessionStorage.setItem(INTENT + "-phone", v("au-phone")); oauth(p, "link");
  }
  wire({
    "au-go": async function(){
      var r = await rpc("auth_link", { p_phone: v("au-phone"), p_password: document.getElementById("au-pass").value }, { code: companyCode, token: mySessionToken });
      if (r.status !== "ok") return say(TXT[r.status] || "تعذّر الحفظ");
      d.remove();
    },
    "au-google": function(){ return social("google"); }, "au-facebook": function(){ return social("facebook"); },
    "au-later": async function(){ d.remove(); }
  });
}
var flush = window.afterLoginFlushS;
window.afterLoginFlushS = function(){
  flush.apply(this, arguments);
  setTimeout(async function(){
    try { await ready; if (on && mySessionToken && !document.getElementById("au-link") && !(await rpc("auth_linked", {}, { code: companyCode, token: mySessionToken }))) linkPrompt(); } catch(e){}
  }, 1500);
};

if (typeof screenName !== "undefined" && screenName === "gate" && !S) window.renderGate("");
})();
