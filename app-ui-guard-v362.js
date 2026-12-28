
 
(function(){
 if(typeof document==="undefined")return;
 var dismissed=false,timer=null;
 function sized(el){
  if(!el)return false;
  var r=el.getBoundingClientRect();
  return r.width>=10&&r.height>=10;
 }
 function visible(el){
  if(!sized(el))return false;
  var r=el.getBoundingClientRect();
  var x=Math.min(innerWidth-2,Math.max(2,r.left+r.width/2));
  var y=Math.min(innerHeight-2,Math.max(2,r.top+Math.min(40,r.height/2)));
  var hit=document.elementFromPoint(x,y);
  return !!hit&&(hit===el||el.contains(hit)||hit.contains(el));
 }
 function alive(){
  var overlays=document.querySelectorAll("#modal-root .modal .box,.greg-sheet,.portal-modal,[role='dialog'],.support-panel,.popups .pop");
  for(var i=0;i<overlays.length;i++)if(sized(overlays[i]))return true;
  var app=document.getElementById("app");
  if(app&&!document.getElementById("boot-splash")&&sized(app)&&(app.innerText||"").trim().length>20)return true;
  return visible(app)||visible(document.querySelector(".gate-wrap"))||visible(document.querySelector("main,.wrap"));
 }
 function stopTimer(){if(timer){clearInterval(timer);timer=null;}}
 function check(){
  var card=document.getElementById("imu-repair");
  if(alive()){if(card)card.remove();stopTimer();return;}
  if(dismissed||card)return;
  var d=document.createElement("div");d.id="imu-repair";d.dir="rtl";
  d.innerHTML="<b>Inventory</b><p>الصفحة لم تظهر كاملة. جرّب إعادة التحميل؛ ولو استمرت المشكلة امسح كاش التطبيق المحلي. تنبيه: مسح الكاش قد يفقد تغييرات غير متزامنة على الجهاز، وبيانات السيرفر تبقى كما هي.</p><button type='button' id='imu-retry'>إعادة التحميل</button><button type='button' id='imu-clear'>مسح الكاش المحلي وإعادة التحميل</button><button type='button' id='imu-close'>إغلاق</button>";
  document.body.appendChild(d);
  document.getElementById("imu-retry").onclick=function(){location.reload();};
  document.getElementById("imu-clear").onclick=async function(){try{if(window.caches){var ks=await caches.keys();await Promise.all(ks.map(function(k){return caches.delete(k);}));}if(navigator.serviceWorker){var regs=await navigator.serviceWorker.getRegistrations();await Promise.all(regs.map(function(r){return r.unregister();}));}}catch(e){}location.reload();};
  document.getElementById("imu-close").onclick=function(){dismissed=true;var c=document.getElementById("imu-repair");if(c)c.remove();stopTimer();};
  if(!timer)timer=setInterval(check,3000);
 }
 setTimeout(check,6000);setTimeout(check,12000);
})();

 
(function(root){
"use strict";
var DAY=86400000, DEFAULT_GRACE=7;
var CATALOG={
 core:{name:"الأساس والإدارة",code:"CORE",section:"التشغيل",ready:"available",req:[],any:[],screens:["home","team","attendance","company","perms","log","help","settings","owner_modules"]},
 warehouse:{name:"المخازن والجرد",code:"MM/WM",section:"التشغيل",ready:"available",req:["core"],any:[],screens:["countday","count","distribute","requests","warehouses","compare","reports","products"]},
 procurement:{name:"المشتريات والموردين",code:"MM",section:"التشغيل",ready:"partial",req:["warehouse"],any:[],screens:["shopbuy"]},
 sales:{name:"المبيعات والعملاء",code:"SD",section:"التشغيل",ready:"partial",req:["warehouse"],any:[],screens:["shop","shopsale"]},
 pos:{name:"نقطة البيع وإدارة المحل",code:"POS",section:"التشغيل",ready:"available",req:["warehouse","sales"],any:[],blockedKinds:["gold"],screens:["pos"]},
 finance:{name:"الحسابات والخزينة والبنوك",code:"FI",section:"المالية والإدارة",ready:"partial",req:["core"],any:[],screens:["shopaccounts","shopclose","fin"]},
 costing:{name:"التكاليف والربحية",code:"CO",section:"المالية والإدارة",ready:"in_development",req:["finance"],any:[],screens:[]},
 manufacturing:{name:"التصنيع والإنتاج",code:"PP",section:"التشغيل",ready:"in_development",req:["warehouse"],any:[],screens:[]},
 quality_maintenance:{name:"الجودة والصيانة والأصول",code:"QM/PM",section:"التشغيل",ready:"partial",req:["warehouse"],any:[],screens:["assets"]},
 projects_service:{name:"المشروعات والخدمات",code:"PS",section:"المالية والإدارة",ready:"in_development",req:["core"],any:[],screens:[]},
 hr_payroll:{name:"الموارد البشرية والرواتب",code:"HCM",section:"المالية والإدارة",ready:"partial",req:["core"],any:[],screens:["hr_payroll"]},
 crm_portals:{name:"العملاء والتسويق والبوابات",code:"CRM",section:"النمو والربط",ready:"partial",req:["sales"],any:[],screens:["coportal","company_portal","gold_portal"]},
 analytics:{name:"التقارير والتحليلات",code:"BI",section:"النمو والربط",ready:"partial",req:["core"],any:[],screens:["analytics","reports-hub","advice"]},
 integrations:{name:"الربط والتكامل",code:"API",section:"النمو والربط",ready:"partial",req:["core"],any:[],screens:["integrations"]},
 tax_eta:{name:"الربط الضريبي ETA",code:"ETA",section:"النمو والربط",ready:"in_development",req:["finance"],any:[["sales","pos"]],screens:["tax_eta_documents"]},
 pharmacy:{name:"حزمة الصيدلية",code:"PHARMA",section:"حزم الأنشطة",ready:"available",req:["warehouse","procurement","pos"],any:[],types:["pharmacy"],screens:["pharmamodule"]},
 gold:{name:"حزمة الذهب",code:"GOLD",section:"حزم الأنشطة",ready:"available",req:["warehouse","sales","finance"],any:[],types:["gold"],kinds:["gold"],screens:["goldmodule","market","zakat"]},
 car_parts:{name:"حزمة قطع الغيار",code:"PARTS",section:"حزم الأنشطة",ready:"available",req:["warehouse","procurement","sales"],any:[],types:["car_parts"],screens:["shopparts"]},
 supermarket:{name:"حزمة السوبر ماركت",code:"RETAIL",section:"حزم الأنشطة",ready:"partial",req:["warehouse","procurement","pos"],any:[],types:["supermarket"],screens:["supermarket"]}
};
var KEYS=Object.keys(CATALOG);
var TEMPLATES={
 stocktake_only:{name:"جرد فقط",modules:["core","warehouse"]},
 shop:{name:"محل",modules:["core","warehouse","procurement","sales","pos","finance"]},
 trading:{name:"شركة تجارية أو توزيع",modules:["core","warehouse","procurement","sales","finance","crm_portals","analytics"]},
 factory:{name:"مصنع",modules:["core","warehouse","procurement","sales","finance","costing","manufacturing","quality_maintenance","hr_payroll","analytics"]},
 pharmacy:{name:"صيدلية",modules:["core","warehouse","procurement","sales","pos","finance","pharmacy"]},
 gold:{name:"محل ذهب",modules:["core","warehouse","sales","finance","crm_portals","gold"]},
 car_parts:{name:"قطع غيار",modules:["core","warehouse","procurement","sales","pos","finance","car_parts"]},
 supermarket:{name:"سوبر ماركت",modules:["core","warehouse","procurement","sales","pos","finance","supermarket"]},
 services:{name:"خدمات ومشروعات",modules:["core","projects_service","finance","hr_payroll"]}
};
var ACTIVITIES={
 warehouse:{label:"شركة / مخازن",businessType:"company",headline:"مخزنك تحت السيطرة، من العدّ لحد المحضر",sub:"جرد دقيق بالاسم أو الباركود أو الوزن، وكل فرق بسبب واضح وتقرير جاهز للاعتماد.",strip:["warehouse","procurement","finance","analytics","tax_eta"]},
 shop:{label:"محل / كاشير",businessType:"other",headline:"محلك ومخزنك في نظام واحد",sub:"بيع وكاشير ومشتريات وحسابات، مع جرد سريع يعرفك الفرق ومكانه.",strip:["pos","warehouse","procurement","sales","finance","tax_eta"]},
 pharmacy:{label:"صيدلية",businessType:"pharmacy",headline:"صلاحيات ونواقص قبل ما تبقى مشكلة",sub:"تشغيلات وبدائل وطلبية مقترحة، وكل حركة مربوطة بالمخزن والحسابات.",strip:["pharmacy","pos","procurement","warehouse","tax_eta"]},
 gold:{label:"ذهب",businessType:"gold",headline:"الجرام والعيار محسوبين صح",sub:"بيع وشراء وكسر وبوابة عميل، مع مخزن وجرد منفصلين عن حسابات الذهب.",strip:["gold","sales","finance","crm_portals","tax_eta"]},
 car_parts:{label:"قطع غيار",businessType:"car_parts",headline:"القطعة الصح من أول بحث",sub:"OEM وبدائل وتوافق سيارات وضمان وطلبات خاصة، مربوطة بالمخزن والمبيعات.",strip:["car_parts","warehouse","procurement","sales","tax_eta"]},
 supermarket:{label:"سوبر ماركت",businessType:"supermarket",headline:"رف وكاشير ومخزن بيتكلموا مع بعض",sub:"بيع سريع وصلاحيات وعروض وجرد من غير ما توقف المحل.",strip:["supermarket","pos","procurement","warehouse","tax_eta"]}
};
var SCREEN_MODULE={};
KEYS.forEach(function(k){CATALOG[k].screens.forEach(function(s){SCREEN_MODULE[s]=k;});});
SCREEN_MODULE.smart="analytics";
var SCREEN_MODULE_ANY={smart:["warehouse","analytics"],analytics:["warehouse","analytics"],"reports-hub":["warehouse","analytics"]};
SCREEN_MODULE.acct="finance";
SCREEN_MODULE.screens="core";
SCREEN_MODULE.custapp="crm_portals";
var ROLE_SCREENS={
 owner:null, manager:null,
 accountant:["home","team","attendance","reports","compare","analytics","reports-hub","fin","shopaccounts","shopclose","company","log","help"],
 storekeeper:["home","countday","count","distribute","requests","warehouses","team","attendance","assets","reports","help"],
 counter:["home","count","requests","warehouses","attendance","help"],
 cashier:["home","pos","shop","shopsale","products","attendance","help"],
 restricted:["home","count","attendance","help"]
};
function clone(x){return JSON.parse(JSON.stringify(x));}
function companyCtx(c){c=c||{};return{id:Number(c.id||0),name:c.name||"",businessType:c.business_type||c.businessType||"company",kind:c.company_kind||c.companyKind||c.kind||(c.business_type==="gold"?"gold":"company"),active:c.active==null?true:Number(c.active)!==0||c.active===true,demo:!!c.demo,legacy:c};}
function assignments(on,status){status=status||"on";var set={};(on||[]).forEach(function(k){set[k]=1;});return KEYS.map(function(k){return{moduleKey:k,status:k==="core"?"on":(set[k]?status:"off"),startsAt:null,endsAt:null,graceDays:DEFAULT_GRACE,settings:{}};});}
function legacyAssignments(company){
 var c=companyCtx(company), f=c.legacy||{};
 if(c.id===1||/Sigma Engineering/i.test(c.name))return assignments(["core","warehouse","crm_portals"]);
 if(c.id===15||/GV JEWELRY/i.test(c.name))return assignments(["core","warehouse","sales","finance","crm_portals","gold"]);
 var on={core:1};
 if(Number(f.module_inventory)===1)on.warehouse=1;
 if(Number(f.module_accounts)===1){on.finance=1;if(c.businessType==="gold"||c.kind==="gold"){on.warehouse=1;on.sales=1;on.gold=1;}}
 if(Number(f.module_portal)===1)on.crm_portals=1;
 if(Number(f.module_pharmacy)===1){["warehouse","procurement","sales","pos","pharmacy"].forEach(function(k){on[k]=1;});}
 if(Number(f.module_parts)===1){["warehouse","procurement","sales","car_parts"].forEach(function(k){on[k]=1;});}
 if(Number(f.module_pos)===1&&c.kind!=="gold"){["warehouse","sales","pos"].forEach(function(k){on[k]=1;});}
 return assignments(KEYS.filter(function(k){return on[k];}));
}
function normalizeRows(rows,company,loadError){
 var diagnostics=[];
 if(loadError||!Array.isArray(rows)||rows.length===0){
  diagnostics.push(loadError?("تعذر تحميل company_modules: "+loadError):"لا توجد صفوف company_modules؛ يعمل التوافق الرجعي بالمفاتيح القديمة.");
  return{assignments:legacyAssignments(company),source:"legacy_fallback",diagnostics:diagnostics};
 }
 var seen={},map={};
 rows.forEach(function(r){
  var k=r.module_key||r.moduleKey;
  if(!CATALOG[k]){diagnostics.push("موديول مجهول تم تجاهله: "+String(k));return;}
  if(seen[k]){diagnostics.push("صف مكرر تم تجاهله: "+CATALOG[k].name);return;}
  seen[k]=1;
  var status=["off","trial","on"].indexOf(r.status)>=0?r.status:"off";
  if(status!==r.status)diagnostics.push("حالة غير صحيحة لـ"+CATALOG[k].name+"؛ عوملت كمقفلة.");
  map[k]={moduleKey:k,status:k==="core"?"on":status,startsAt:r.starts_at||r.startsAt||null,endsAt:r.ends_at||r.endsAt||null,graceDays:r.grace_days==null?(r.graceDays==null?DEFAULT_GRACE:r.graceDays):r.grace_days,settings:r.settings_json||r.settings||{}};
 });
 KEYS.forEach(function(k){if(!map[k]){map[k]={moduleKey:k,status:k==="core"?"on":"off",startsAt:null,endsAt:null,graceDays:DEFAULT_GRACE,settings:{}};diagnostics.push("صف ناقص عومل كمقفل: "+CATALOG[k].name);}});
 return{assignments:KEYS.map(function(k){return map[k];}),source:"company_modules",diagnostics:diagnostics};
}
function baseEffective(company,a,now){
 var c=companyCtx(company),key=a.moduleKey,stored=key==="core"?"on":a.status;
 if(!c.active)return{moduleKey:key,storedStatus:stored,effectiveStatus:"off",reason:"company_inactive",inGrace:false};
 if(key==="core")return{moduleKey:key,storedStatus:"on",effectiveStatus:"on",reason:"core",inGrace:false};
 if(stored==="off")return{moduleKey:key,storedStatus:stored,effectiveStatus:"off",reason:"off",inGrace:false};
 var d=CATALOG[key];
 if(d.ready==="in_development"&&!c.demo)return{moduleKey:key,storedStatus:stored,effectiveStatus:"off",reason:"in_development",inGrace:false};
 if(d.types&&d.types.indexOf(c.businessType)<0)return{moduleKey:key,storedStatus:stored,effectiveStatus:"off",reason:"activity_mismatch",inGrace:false};
 if(d.kinds&&d.kinds.indexOf(c.kind)<0)return{moduleKey:key,storedStatus:stored,effectiveStatus:"off",reason:"company_kind_mismatch",inGrace:false};
 if(d.blockedKinds&&d.blockedKinds.indexOf(c.kind)>=0)return{moduleKey:key,storedStatus:stored,effectiveStatus:"off",reason:"company_kind_blocked",inGrace:false};
 if(a.startsAt&&now<Number(a.startsAt))return{moduleKey:key,storedStatus:stored,effectiveStatus:"off",reason:"not_started",inGrace:false};
 if(a.endsAt){
  var grace=(a.graceDays==null?DEFAULT_GRACE:Number(a.graceDays))*DAY;
  if(now>Number(a.endsAt)+grace)return{moduleKey:key,storedStatus:stored,effectiveStatus:"off",reason:"expired",inGrace:false};
  if(now>Number(a.endsAt))return{moduleKey:key,storedStatus:stored,effectiveStatus:stored,reason:"grace",inGrace:true};
 }
 return{moduleKey:key,storedStatus:stored,effectiveStatus:stored,reason:"active",inGrace:false};
}
function effectiveModules(company,list,now){
 now=now||Date.now();var map={};(list||[]).forEach(function(a){map[a.moduleKey]=a;});
 var out={};KEYS.forEach(function(k){out[k]=baseEffective(company,map[k]||{moduleKey:k,status:"off"},now);});
 var changed=true,guard=0;
 while(changed&&guard++<25){changed=false;KEYS.forEach(function(k){
  if(out[k].effectiveStatus==="off")return;
  var a=map[k]||{},legacy=a.settings&&a.settings.legacyException;
  var c=companyCtx(company);
  if(k==="crm_portals"&&(c.id===1||/Sigma Engineering/i.test(c.name)))legacy=true;
  if(legacy)return;
  var missing=CATALOG[k].req.some(function(d){return out[d].effectiveStatus==="off";})||CATALOG[k].any.some(function(g){return !g.some(function(d){return out[d].effectiveStatus!=="off";});});
  if(missing){out[k]={moduleKey:k,storedStatus:out[k].storedStatus,effectiveStatus:"off",reason:"missing_dependency",inGrace:false};changed=true;}
 });}
 return out;
}
function expiryAlerts(list,now){
 now=now||Date.now();var alerts=[];
 (list||[]).forEach(function(a){if(!a.endsAt||a.status==="off")return;var days=Math.ceil((Number(a.endsAt)-now)/DAY);
  if(days<=7&&days>3)alerts.push({moduleKey:a.moduleKey,days:days,level:7});
  else if(days<=3&&days>1)alerts.push({moduleKey:a.moduleKey,days:days,level:3});
  else if(days<=1&&days>=0)alerts.push({moduleKey:a.moduleKey,days:days,level:1});
  else if(days<0){var left=Math.ceil((Number(a.endsAt)+(a.graceDays==null?DEFAULT_GRACE:a.graceDays)*DAY-now)/DAY);if(left>=0)alerts.push({moduleKey:a.moduleKey,days:left,level:"grace"});}
 });
 return alerts;
}
function dependencyClosure(keys){
 var out={core:1};
 function visit(k){if(out[k])return;out[k]=1;CATALOG[k].req.forEach(visit);CATALOG[k].any.forEach(function(g){if(!g.some(function(x){return out[x];}))visit(g[0]);});}
 (keys||[]).forEach(visit);return KEYS.filter(function(k){return out[k];});
}
function validate(company,list,now){
 var errors=[],seen={},c=companyCtx(company);
 if(!Array.isArray(list)||list.length!==19)errors.push("الحفظ يحتاج حالة الموديولات الـ19 كاملة.");
 (list||[]).forEach(function(a){
  if(!CATALOG[a.moduleKey]){errors.push("موديول غير معروف: "+a.moduleKey);return;}
  if(seen[a.moduleKey])errors.push("الموديول مكرر: "+CATALOG[a.moduleKey].name);seen[a.moduleKey]=1;
  if(["off","trial","on"].indexOf(a.status)<0)errors.push("حالة غير صحيحة: "+CATALOG[a.moduleKey].name);
  if(a.moduleKey==="core"&&a.status!=="on")errors.push("الأساس والإدارة إلزامي ولا يمكن قفله.");
  if(a.status==="trial"&&!a.endsAt)errors.push("الموديول التجريبي يحتاج تاريخ انتهاء: "+CATALOG[a.moduleKey].name);
  if(a.startsAt&&a.endsAt&&Number(a.endsAt)<=Number(a.startsAt))errors.push("تاريخ الانتهاء قبل البدء: "+CATALOG[a.moduleKey].name);
  var g=a.graceDays==null?DEFAULT_GRACE:a.graceDays;
  if(!Number.isInteger(g)||g<0||g>30)errors.push("فترة السماح من 0 إلى 30 يومًا: "+CATALOG[a.moduleKey].name);
  if(a.status!=="off"){
   var d=CATALOG[a.moduleKey];
   if(d.ready==="in_development"&&!c.demo)errors.push(d.name+" قيد التطوير ولا يُفعّل لشركة حقيقية.");
   if(d.types&&d.types.indexOf(c.businessType)<0)errors.push(d.name+" لا يناسب نشاط الشركة.");
   if(d.kinds&&d.kinds.indexOf(c.kind)<0)errors.push(d.name+" لا يناسب نوع الشركة.");
   if(d.blockedKinds&&d.blockedKinds.indexOf(c.kind)>=0)errors.push(d.name+" مقفل لنوع الشركة الحالي.");
   if(a.moduleKey==="tax_eta"&&a.status==="on"&&!(a.settings&&a.settings.etaReady))errors.push("ETA لا يُفعّل إنتاجيًا قبل اعتماد البيانات والأكواد والتوقيع وبيئة الاختبار.");
  }
 });
 var eff=effectiveModules(company,list,now);
 KEYS.forEach(function(k){var a=(list||[]).find(function(x){return x.moduleKey===k;});if(!a||a.status==="off"||eff[k].reason!=="missing_dependency")return;
  var legacy=a.settings&&a.settings.legacyException;if(k==="crm_portals"&&(c.id===1||/Sigma Engineering/i.test(c.name)))legacy=true;
  if(!legacy)errors.push(CATALOG[k].name+" يحتاج اعتمادياته مفعّلة أولًا.");});
 return errors;
}
function templateDiff(company,current,templateKey){
 var t=TEMPLATES[templateKey];if(!t)throw new Error("قالب غير معروف");
 var c=companyCtx(company),skipped=t.modules.filter(function(k){return CATALOG[k].ready==="in_development"&&!c.demo;});
 var wanted=dependencyClosure(t.modules.filter(function(k){return skipped.indexOf(k)<0;}));
 var next=KEYS.map(function(k){var old=(current||[]).find(function(a){return a.moduleKey===k;})||{};return{moduleKey:k,status:k==="core"?"on":(wanted.indexOf(k)>=0?(old.status&&old.status!=="off"?old.status:"on"):"off"),startsAt:old.startsAt||null,endsAt:old.endsAt||null,graceDays:old.graceDays==null?DEFAULT_GRACE:old.graceDays,settings:old.settings||{}};});
 var opened=[],closed=[];
 next.forEach(function(a){var old=(current||[]).find(function(x){return x.moduleKey===a.moduleKey;});var os=old?old.status:"off";if(os==="off"&&a.status!=="off")opened.push(a.moduleKey);if(os!=="off"&&a.status==="off")closed.push(a.moduleKey);});
 return{assignments:next,opened:opened,closed:closed,skippedInDevelopment:skipped};
}
function legacyPreview(company,list,now){
 var eff=effectiveModules(company,list,now),c=companyCtx(company),on=function(k){return eff[k].effectiveStatus!=="off";};
 return{module_accounts:on("finance")||on("gold")?1:0,module_inventory:on("warehouse")?1:0,module_portal:on("crm_portals")?1:0,module_pharmacy:on("pharmacy")?1:0,module_parts:on("car_parts")?1:0,module_pos:c.kind==="gold"?0:(on("pos")?1:0)};
}
function visibleScreens(ctx){
 var eff=effectiveModules(ctx.company,ctx.assignments,ctx.now),role=ctx.role||"restricted";
 var roleScreens=ROLE_SCREENS[role],companyScreens=ctx.companyScreens||null,memberScreens=ctx.memberScreens||null;
 var expiredAll=KEYS.some(function(k){return eff[k].reason==="expired";})&&!KEYS.some(function(k){return k!=="core"&&eff[k].effectiveStatus!=="off";});
 return Object.keys(SCREEN_MODULE).filter(function(screen){
  var mod=SCREEN_MODULE[screen];
  if(!screenModuleAllowed(screen,eff))return false;
  if(expiredAll&&mod!=="core")return false;
  if(companyScreens&&companyScreens.indexOf(screen)<0)return false;
  if(roleScreens&&roleScreens.indexOf(screen)<0)return false;
  if(memberScreens&&memberScreens.indexOf(screen)<0)return false;
  if(ctx.sectorAllowed===false&&["warehouses","count","distribute","assets"].indexOf(screen)>=0)return false;
  return true;
 });
}
function upsells(ctx){
 if(["owner","manager","supervisor"].indexOf(ctx.role)<0)return[];
 var eff=effectiveModules(ctx.company,ctx.assignments,ctx.now);
 return KEYS.filter(function(k){return eff[k].effectiveStatus==="off"&&CATALOG[k].ready!=="in_development";});
}
function OwnerStore(companies){
 this.companies={};this.audit=[];this.idempotency={};this.failNext=false;
 var self=this;(companies||[]).forEach(function(c){self.companies[c.id]=clone(c);});
}
OwnerStore.prototype.save=function(companyId,list,version,idempotencyKey){
 if(this.idempotency[idempotencyKey])return clone(this.idempotency[idempotencyKey]);
 var c=this.companies[companyId];if(!c)throw new Error("الشركة غير موجودة.");
 if(version!==c.version)throw new Error("اتعدلت الموديولات من جلسة تانية؛ حدّث الشاشة وراجع قبل الحفظ.");
 var errors=validate(c,list);if(errors.length)throw new Error(errors.join(" "));
 if(this.failNext){this.failNext=false;throw new Error("فشل محاكاة بعد بدء الكتابة؛ اتعمل تراجع كامل ومفيش حاجة اتحفظت.");}
 var before=clone(c.assignments);c.assignments=clone(list);c.version++;
 var result={ok:true,version:c.version,legacy:legacyPreview(c,list),simulated:true};
 this.audit.push({companyId:companyId,before:before,after:clone(list),at:Date.now()});
 this.idempotency[idempotencyKey]=clone(result);return result;
};
var api={CATALOG:CATALOG,KEYS:KEYS,TEMPLATES:TEMPLATES,ACTIVITIES:ACTIVITIES,SCREEN_MODULE:SCREEN_MODULE,DEFAULT_GRACE:DEFAULT_GRACE,assignments:assignments,legacyAssignments:legacyAssignments,normalizeRows:normalizeRows,effectiveModules:effectiveModules,expiryAlerts:expiryAlerts,dependencyClosure:dependencyClosure,validate:validate,templateDiff:templateDiff,legacyPreview:legacyPreview,visibleScreens:visibleScreens,upsells:upsells,OwnerStore:OwnerStore,companyCtx:companyCtx};
api.VERSION="V122-register-tab-compact-alerts";root.InventoryModules=api;root.InventoryModulesTest=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;

 
if(typeof document==="undefined")return;
var state={loadedFor:"",loadingFor:"",redirectedFor:"",assignments:null,source:"",diagnostics:[],activity:"warehouse",ownerCompanyId:null,ownerDraft:null,ownerMessage:"",ownerLoading:false,ownerSaving:false,templatePreview:null,navRenderedFor:""};
 api.screenAllowed=function(screen){if(!loadAfterPin())return false;return screenModuleAllowed(screen,effectiveModules(currentCompany(),state.assignments));};
 api.isStocktakeOnly=function(){if(!loadAfterPin())return false;return stocktakeOnlyEffective(effectiveModules(currentCompany(),state.assignments));};
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function currentCompany(){try{return root.S&&root.S.company?root.S.company:null;}catch(e){return null;}}
function currentMember(){try{return root.me||null;}catch(e){return null;}}
function isOwnerPanel(){try{if(root.screenName==="ownerpanel")return true;if(root.screenName&&root.screenName!=="ownerpanel")return false;}catch(e){}return !!document.getElementById("owner-body")&&!!document.querySelector('[onclick*="ownerTogglePos"],[onclick*="ownerToggleParts"]');}
function roleOf(){
 try{if(root.adminMode)return"owner";}catch(e){}
 var m=currentMember();if(!m)return"restricted";
 var roles=[];try{roles=typeof root.myRoles==="function"?root.myRoles():[m.role];}catch(e){roles=[m.role];}
 if(roles.indexOf("manager")>=0||roles.indexOf("chairman")>=0||roles.indexOf("cfo")>=0)return"manager";
 if(roles.indexOf("accountant")>=0)return"accountant";
 if(roles.indexOf("storekeeper")>=0)return"storekeeper";
 if(roles.indexOf("counter")>=0)return"counter";
 return"restricted";
}
function imuHeaders(owner){
 var h={};try{h=typeof root.baseHeaders==="function"?root.baseHeaders():{};}catch(e){}
 if(owner){try{if(root.ownerPw)h["x-owner-pw"]=root.ownerPw;}catch(e){}}
 return h;
}
async function imuFetch(path,opts,owner){
 opts=opts||{};opts.headers=Object.assign(imuHeaders(owner),opts.headers||{});
 var base="";try{base=root.REST||((root.SB_URL||"")+"/rest/v1");}catch(e){}
 if(!base)throw new Error("إعدادات Supabase غير متاحة");
 var res=await fetch(base+path,opts);
 var text=await res.text();var data=null;try{data=text?JSON.parse(text):null;}catch(e){}
 if(!res.ok)throw new Error((data&&(data.message||data.hint||data.details))||text||("HTTP "+res.status));
 return data;
}
async function fetchCompanyModules(company,owner){
 return imuFetch("/company_modules?select=company_id,module_key,status,starts_at,ends_at,grace_days,source,template_key,settings_json&company_id=eq."+encodeURIComponent(company.id),{method:"GET"},owner);
}
function loadAfterPin(){
 var c=currentCompany(),m=currentMember();
 var inApp=false;try{inApp=root.screenName==="app";}catch(e){}
 if(!inApp||!c||!Number(c.id)||!m||!m.id){if(!inApp){state.loadedFor="";state.loadingFor="";state.assignments=null;state.navRenderedFor="";}return false;}
 var key=c.id+":"+m.id+":"+(root.LOCAL_DEMO?"demo":"real");
 if(state.loadedFor===key&&state.assignments)return true;
 if(state.loadingFor===key)return false;
 state.loadingFor=key;state.assignments=null;
 if(root.LOCAL_DEMO){
  var act=ACTIVITIES[state.activity],tmpl={warehouse:"stocktake_only",shop:"shop",pharmacy:"pharmacy",gold:"gold",car_parts:"car_parts",supermarket:"supermarket"}[state.activity];
  var demo=templateDiff({id:0,business_type:act.businessType,company_kind:act.businessType==="gold"?"gold":"shop",active:1,demo:true},assignments(["core"]),tmpl);
  state.loadedFor=key;state.loadingFor="";state.assignments=demo.assignments;state.source="demo_template";state.diagnostics=["ديمو موسوم؛ لا كتابة في شركة حقيقية."];return true;
 }
 fetchCompanyModules(c,false).then(function(rows){
  if(state.loadingFor!==key)return;
  var normalized=normalizeRows(rows,c,null);
  state.loadedFor=key;state.loadingFor="";state.assignments=normalized.assignments;state.source=normalized.source;state.diagnostics=normalized.diagnostics;sync();
 }).catch(function(e){
  if(state.loadingFor!==key)return;
  var normalized=normalizeRows(null,c,e&&e.message?e.message:String(e));
  state.loadedFor=key;state.loadingFor="";state.assignments=normalized.assignments;state.source=normalized.source;state.diagnostics=normalized.diagnostics;sync();
 });
 return false;
}
function injectFirstScreen(){
 var gate=document.querySelector(".gate-wrap");if(!gate||document.getElementById("modules-first-screen"))return;
 var saved="";try{saved=localStorage.getItem("inv-code")||localStorage.getItem("inv-company-code")||localStorage.getItem("inv-last-company-code")||"";if(saved==="DEMO")saved="";}catch(e){}
 var act=ACTIVITIES[state.activity];
 var box=document.createElement("section");box.id="modules-first-screen";box.className="imu-card";box.dir="rtl";
 box.innerHTML='<div class="imu-test">الموديولات حسب نشاط شركتك</div>'+
 '<h2>'+esc(act.headline)+'</h2><p class="imu-muted">'+esc(act.sub)+'</p>'+
 (saved?'<div class="imu-return"><b>أهلًا بيك تاني</b><span>آخر كود على الجهاز: <b dir="ltr">'+esc(saved)+'</b> — المتابعة لسه محتاجة اختيار اسمك وPIN.</span><button type="button" id="imu-continue">متابعة بنفس الكود</button></div>':"")+
 '<h3>جديد على Inventory؟ اختر نشاطك</h3><p class="imu-muted">النشاط يغيّر الرسالة والديمو والموديولات المعروضة. التجربة ٣٠ يوم مجانًا للكل + ٦ شهور لأول ١٠ شركات.</p>'+
 '<div class="imu-activities">'+Object.keys(ACTIVITIES).map(function(k){return'<button type="button" data-imu-activity="'+k+'" class="'+(k===state.activity?"on":"")+'">'+esc(ACTIVITIES[k].label)+'</button>';}).join("")+'</div>'+
 '<div class="imu-chips">'+act.strip.map(function(k){return'<span>'+esc(CATALOG[k].name)+(k==="tax_eta"?" — حسب التفعيل":"")+'</span>';}).join("")+'</div>'+
 '<div class="imu-actions"><button type="button" id="imu-demo">جرّب الديمو — بيانات تجريبية</button><button type="button" id="imu-register" class="ghost">سجّل شركتك وانتظر التفعيل</button></div>'+
 '<p class="imu-note">عندك كود شركة؟ استخدم كارت الدخول فوق: الكود يعرض اسم الشركة واللوجو فقط، ثم تختار اسمك وتدخل PIN. التسجيل الحالي يبقى بانتظار تفعيل صاحب التطبيق، والتجربة المجانية بتبدأ من لحظة التفعيل.</p>';
 var codeInput=document.getElementById("gate-code"),codeCard=codeInput&&codeInput.closest?codeInput.closest(".card"):null;
 if(codeCard&&codeCard.parentNode===gate)gate.insertBefore(box,codeCard.nextSibling);
 else{var ads=document.getElementById("gate-ads");if(ads&&ads.parentNode===gate)gate.insertBefore(box,ads);else gate.appendChild(box);}
 box.querySelectorAll("[data-imu-activity]").forEach(function(b){b.onclick=function(){state.activity=b.getAttribute("data-imu-activity");box.remove();injectFirstScreen();};});
 var cont=document.getElementById("imu-continue");if(cont)cont.onclick=function(){var inp=document.getElementById("gate-code");if(inp){inp.value=saved;inp.focus();inp.scrollIntoView({block:"center"});}};
 document.getElementById("imu-demo").onclick=function(){if(typeof root.enterDemo==="function")root.enterDemo(ACTIVITIES[state.activity].businessType);};
 document.getElementById("imu-register").onclick=function(){if(typeof root.openGateMore==="function")root.openGateMore();var r=document.getElementById("reg-name");if(r)r.scrollIntoView({block:"center"});};
}
function moduleOn(eff,k){return !!(eff[k]&&eff[k].effectiveStatus!=="off");}
function stocktakeOnlyEffective(eff){return moduleOn(eff,"warehouse")&&KEYS.every(function(k){return k==="core"||k==="warehouse"||!moduleOn(eff,k);});}
function screenModuleAllowed(screen,eff){
 if(screen==="shop")return ["sales","procurement","finance","pos","car_parts","pharmacy","supermarket"].some(function(k){return moduleOn(eff,k);});
 var mod=SCREEN_MODULE[screen],any=SCREEN_MODULE_ANY[screen]||[mod];
 if(!mod||!any.some(function(k){return moduleOn(eff,k);}))return false;
 if(stocktakeOnlyEffective(eff)&&mod==="core")return screen==="home"||screen==="settings";
 return true;
}
var ACTION_SCREEN={startCount:"count",openCountItem:"count",toggleLatestCountsS:"count",goReport:"reports",closeWhMinutesS:"reports",printOfficialMinutes:"reports",cmWhOpenS:"warehouses",addIssue:"warehouses"};
function narrowModuleNav(eff){
 document.querySelectorAll("[onclick]").forEach(function(el){
  var oc=el.getAttribute("onclick")||"",hide=false,m;
  m=/goTab\(['"]([^'"]+)['"]\)/.exec(oc);
  if(m&&!screenModuleAllowed(m[1],eff))hide=true;
  m=/shopGoS\(['"]([^'"]+)['"]\)/.exec(oc);
  if(m){
   var shopMap={sale:"sales",buy:"procurement",accounts:"finance",close:"pos",parts:"car_parts"};
   if(shopMap[m[1]]&&!moduleOn(eff,shopMap[m[1]]))hide=true;
  }
  if(/goldGo\(/.test(oc)&&!moduleOn(eff,"gold"))hide=true;
  if(/pharmaGo\(/.test(oc)&&!moduleOn(eff,"pharmacy"))hide=true;
  Object.keys(ACTION_SCREEN).forEach(function(fn){if(new RegExp("\\b"+fn+"\\s*\\(").test(oc)&&!screenModuleAllowed(ACTION_SCREEN[fn],eff))hide=true;});
  if(hide){el.style.display="none";el.setAttribute("data-imu-module-hidden","1");}
 });
}
function injectWorkspaceBar(){
 if(!loadAfterPin())return;
 var wrap=document.querySelector(".wrap");if(!wrap)return;
 var c=currentCompany(),role=roleOf(),eff=effectiveModules(c,state.assignments),alerts=expiryAlerts(state.assignments);
 var grace=KEYS.filter(function(k){return eff[k].inGrace;});
 var expired=KEYS.filter(function(k){return eff[k].reason==="expired";});
 narrowModuleNav(eff);
 try{root.navHideEmptyS();}catch(e){}
  
 try{
  var curTab=root.tab,redirectKey=state.loadedFor+":"+curTab;
  if(curTab&&curTab!=="home"&&!screenModuleAllowed(curTab,eff)&&state.redirectedFor!==redirectKey&&typeof root.goTab==="function"){
   state.redirectedFor=redirectKey;root.goTab("home");return;
  }
 }catch(e){}
 var old=document.getElementById("modules-workspace-bar");if(old)old.remove();
 var currentTab="";try{currentTab=root.tab||"";}catch(e){}
 var mustShow=alerts.length||grace.length||expired.length||(role==="owner"&&state.diagnostics.length);
 if(!mustShow&&currentTab!=="company")return;
 var bar=document.createElement("section");bar.id="modules-workspace-bar";bar.className="imu-bar";bar.dir="rtl";
 var html='<b>موديولات شركتك</b><span>'+KEYS.filter(function(k){return eff[k].effectiveStatus!=="off";}).map(function(k){return esc(CATALOG[k].name);}).join(" · ")+'</span>';
 if(alerts.length)html+='<div class="imu-alert">تنبيه انتهاء: '+alerts.map(function(a){return esc(CATALOG[a.moduleKey].name)+" ("+(a.level==="grace"?"داخل السماح، باقي "+a.days+" يوم":"باقي "+a.days+" يوم")+")";}).join("، ")+'</div>';
 if(grace.length)html+='<div class="imu-grace">أنت داخل فترة سماح 7 أيام؛ الشغل مستمر طبيعي. جدّد قبل انتهائها حتى لا تُقفل الموديولات المنتهية.</div>';
 if(expired.length&&!KEYS.some(function(k){return k!=="core"&&eff[k].effectiveStatus!=="off";}))html+='<div class="imu-expired">انتهت فترة السماح. المتاح الآن الشاشات الأساسية والتجديد وتصدير نسخة احتياطية؛ بياناتك محفوظة.</div>';
 if(role==="owner"&&state.diagnostics.length)html+='<details class="imu-diagnostic"><summary>تشخيص المالك فقط — مصدر الموديولات: '+esc(state.source)+'</summary>'+state.diagnostics.map(esc).join("<br>")+'</details>';
 var ups=upsells({company:c,assignments:state.assignments,role:role});
 if(ups.length&&(role==="manager"||role==="owner"))html+='<details><summary>فرص ترقية للمدير فقط</summary><div class="imu-chips">'+ups.map(function(k){return"<span>"+esc(CATALOG[k].name)+"</span>";}).join("")+'</div></details>';
 bar.innerHTML=html;
 var nav=wrap.querySelector("nav.nv-side"),main=wrap.querySelector("main#view");
 if(main&&main.parentNode===wrap)wrap.insertBefore(bar,main);
 else if(nav&&nav.parentNode===wrap)wrap.insertBefore(bar,nav.nextSibling);
 else wrap.insertBefore(bar,wrap.children[1]||null);
}
function ownerCompaniesList(){try{return (root.ownerCache&&root.ownerCache.companies)||[];}catch(e){return[];}}
function ownerCompany(){var list=ownerCompaniesList();if(!list.length)return null;if(!state.ownerCompanyId||!list.some(function(c){return Number(c.id)===Number(state.ownerCompanyId);}))state.ownerCompanyId=Number(list[0].id);return list.find(function(c){return Number(c.id)===Number(state.ownerCompanyId);});}
async function ensureOwnerDraft(){
 var c=ownerCompany();if(!c)return null;
 if(state.ownerDraft&&state.ownerDraft.companyId===Number(c.id))return state.ownerDraft;
 if(state.ownerLoading)return null;state.ownerLoading=true;state.ownerMessage="جارٍ تحميل موديولات الشركة…";
 try{
  var rows=await fetchCompanyModules(c,true);
  var normalized=normalizeRows(rows,c,null);
  state.ownerDraft={companyId:Number(c.id),version:Number(c.modules_version||0),assignments:normalized.assignments,source:normalized.source,diagnostics:normalized.diagnostics};
  state.ownerMessage=normalized.source==="legacy_fallback"?"تعذر تحميل company_modules؛ المعروض توافق رجعي بالمفاتيح القديمة.":"";
 }catch(e){
  var fallback=normalizeRows(null,c,e&&e.message?e.message:String(e));
  state.ownerDraft={companyId:Number(c.id),version:Number(c.modules_version||0),assignments:fallback.assignments,source:fallback.source,diagnostics:fallback.diagnostics};
  state.ownerMessage="تعذر تحميل company_modules؛ المعروض توافق رجعي بالمفاتيح القديمة.";
 }
 state.ownerLoading=false;var old=document.getElementById("modules-owner-screen");if(old)old.remove();renderOwnerModules();return state.ownerDraft;
}
function renderOwnerModules(){
 var app=document.getElementById("app");if(!app||document.getElementById("modules-owner-screen"))return;
 if(!isOwnerPanel()||!document.getElementById("ow-mods"))return;
 if(Number(state.ownerCompanyId)!==Number(root.ownerCoS)){state.ownerCompanyId=Number(root.ownerCoS);state.ownerDraft=null;state.ownerMessage="";}
 var _oc=ownerCompany();if(!_oc)return;
 if(!state.ownerDraft||state.ownerDraft.companyId!==Number(_oc.id)){ensureOwnerDraft();return;}
 document.querySelectorAll('[onclick*="ownerTogglePos"],[onclick*="ownerToggleParts"],[onclick*="ownerTogglePharmacy"],[onclick*="ownerToggleModule"]').forEach(function(b){b.style.display="none";b.setAttribute("data-imu-replaced","1");});
 var c=ownerCompany(),draft=state.ownerDraft,eff=effectiveModules(c,draft.assignments),legacy=legacyPreview(c,draft.assignments);
 var sections={};KEYS.forEach(function(k){(sections[CATALOG[k].section]=sections[CATALOG[k].section]||[]).push(k);});
 var box=document.createElement("section");box.id="modules-owner-screen";box.className="imu-card imu-owner";box.dir="rtl";
 var A=function(k){return draft.assignments.find(function(x){return x.moduleKey===k;});};
 box.innerHTML='<h2>الموديولات</h2><p class="imu-muted">القفل بيخفي بس، ومبيمسحش أي بيانات. التغيير بيتطبق لما تدوس احفظ.</p>'+
 '<select id="imu-owner-company" hidden><option value="'+c.id+'">'+esc(c.name)+'</option></select>'+
 '<label for="imu-template">ابدأ من قالب جاهز</label><div class="imu-row ow-tpl"><select id="imu-template">'+Object.keys(TEMPLATES).map(function(k){return'<option value="'+k+'">'+esc(TEMPLATES[k].name)+'</option>';}).join("")+'</select><button type="button" id="imu-template-preview" class="ghost">شوف الفرق</button></div><div id="imu-template-diff" class="imu-note"></div>'+
 Object.keys(sections).map(function(sec){var ks=sections[sec].filter(function(k){return k!=="core";});if(!ks.length)return"";return'<h3>'+esc(sec)+'</h3><div class="imu-grid">'+ks.map(function(k){
  var a=A(k),dev=CATALOG[k].ready==="in_development",on=a.status!=="off",live=eff[k].effectiveStatus!=="off";
  return'<article class="imu-module'+(on?" on":"")+'"><div class="ow-row"><span><b>'+esc(CATALOG[k].name)+'</b><small>'+(dev?"لسه تحت التطوير":!on?"مقفول":!live?"مفتوح بس مش شغال: محتاج موديول تاني أو نشاط مناسب":a.status==="trial"?"تجربة"+(a.endsAt?" لحد "+new Date(a.endsAt).toLocaleDateString("en-GB"):""):"شغال")+'</small></span>'+
  '<button type="button" class="ow-sw'+(on?" on":"")+'" role="switch" aria-checked="'+on+'" aria-label="'+esc(CATALOG[k].name)+'" data-imu-sw="'+k+'"'+(dev&&!on?" disabled":"")+'><i></i></button></div>'+
  (on?'<details><summary>تجربة ومواعيد</summary><label>الحالة</label><select data-imu-status="'+k+'">'+["on","trial","off"].map(function(s){return'<option value="'+s+'"'+(a.status===s?" selected":"")+'>'+({off:"مقفول",trial:"تجربة لمدة",on:"مفتوح"}[s])+'</option>';}).join("")+'</select><label>ينتهي</label><input type="date" data-imu-ends="'+k+'" value="'+(a.endsAt?new Date(a.endsAt).toISOString().slice(0,10):"")+'"><label>أيام سماح بعدها</label><input type="number" min="0" max="30" data-imu-grace="'+k+'" value="'+(a.graceDays==null?7:a.graceDays)+'"></details>':'<select data-imu-status="'+k+'" hidden><option value="off" selected></option><option value="on"></option></select>')+'</article>';
 }).join("")+'</div>';}).join("")+
 '<details><summary>تفاصيل فنية</summary><p>الشاشات: '+visibleScreens({company:c,assignments:draft.assignments,role:"manager"}).join("، ")+'</p><pre dir="ltr">'+esc(JSON.stringify(legacy,null,2))+'</pre></details>'+
 '<div class="imu-savebar"><button type="button" id="imu-owner-save">احفظ الموديولات</button><button type="button" id="imu-owner-reload" class="ghost">رجّع المحفوظ</button><span id="imu-owner-message" role="status">'+esc(state.ownerMessage)+'</span></div>';
 box.querySelectorAll("[data-imu-sw]").forEach(function(b){b.onclick=function(){var k=b.getAttribute("data-imu-sw"),sel=box.querySelector('[data-imu-status="'+k+'"]');sel.value=A(k).status==="off"?"on":"off";sel.onchange();};});
 var ownerBody=document.getElementById("owner-body"),companiesCard=document.getElementById("owner-companies-card");
 var slot=document.getElementById("ow-mods");if(slot)slot.appendChild(box);
 else if(companiesCard&&companiesCard.parentNode)companiesCard.parentNode.insertBefore(box,companiesCard);
 else if(ownerBody)ownerBody.insertBefore(box,ownerBody.firstChild);
 else{var wrap=document.querySelector(".wrap")||app;wrap.insertBefore(box,wrap.children[1]||null);}
 document.getElementById("imu-owner-company").onchange=function(e){state.ownerCompanyId=Number(e.target.value);state.ownerDraft=null;state.ownerMessage="";box.remove();renderOwnerModules();};
 document.getElementById("imu-template-preview").onclick=function(){
  var key=document.getElementById("imu-template").value,diff=templateDiff(c,draft.assignments,key);state.templatePreview=diff;
  document.getElementById("imu-template-diff").innerHTML="هيتفتح: "+(diff.opened.map(function(k){return CATALOG[k].name;}).join("، ")||"لا شيء")+"<br>هيتقفل: "+(diff.closed.map(function(k){return CATALOG[k].name;}).join("، ")||"لا شيء")+"<br>مستبعد قيد التطوير: "+(diff.skippedInDevelopment.map(function(k){return CATALOG[k].name;}).join("، ")||"لا شيء")+'<br><button type="button" id="imu-template-apply">تطبيق كمسودة</button>';
  document.getElementById("imu-template-apply").onclick=function(){draft.assignments=diff.assignments;box.remove();renderOwnerModules();};
 };
 box.querySelectorAll("[data-imu-status]").forEach(function(sel){sel.onchange=function(){
  var k=sel.getAttribute("data-imu-status"),a=draft.assignments.find(function(x){return x.moduleKey===k;});
  if(sel.value==="off"){
   var dependents=KEYS.filter(function(x){return x!==k&&draft.assignments.find(function(y){return y.moduleKey===x;}).status!=="off"&&(CATALOG[x].req.indexOf(k)>=0||CATALOG[x].any.some(function(g){return g.indexOf(k)>=0;}));});
   if(dependents.length){state.ownerMessage="مش هينفع تقفل "+CATALOG[k].name+" لأن "+dependents.map(function(x){return CATALOG[x].name;}).join("، ")+" معتمد عليه.";box.remove();renderOwnerModules();return;}
  }
  a.status=sel.value;
  if(sel.value!=="off")dependencyClosure([k]).forEach(function(dep){var d=draft.assignments.find(function(x){return x.moduleKey===dep;});if(d.status==="off")d.status=dep==="core"?"on":"on";});
  if(sel.value==="trial"&&!a.endsAt)a.endsAt=Date.now()+30*DAY;
  box.remove();renderOwnerModules();
 };});
 box.querySelectorAll("[data-imu-ends]").forEach(function(inp){inp.onchange=function(){var a=draft.assignments.find(function(x){return x.moduleKey===inp.getAttribute("data-imu-ends");});a.endsAt=inp.value?new Date(inp.value+"T23:59:59").getTime():null;};});
 box.querySelectorAll("[data-imu-grace]").forEach(function(inp){inp.onchange=function(){var a=draft.assignments.find(function(x){return x.moduleKey===inp.getAttribute("data-imu-grace");});a.graceDays=Number(inp.value);};});
 document.getElementById("imu-owner-reload").onclick=function(){state.ownerDraft=null;state.ownerMessage="";box.remove();renderOwnerModules();};
 document.getElementById("imu-owner-save").onclick=async function(){
  if(state.ownerSaving)return;
  var msg=document.getElementById("imu-owner-message"),btn=document.getElementById("imu-owner-save");
  var errors=validate(c,draft.assignments);if(errors.length){state.ownerMessage=errors.join(" ");msg.textContent=state.ownerMessage;return;}
  state.ownerSaving=true;btn.disabled=true;msg.textContent="جارٍ الحفظ على السيرفر…";
  var payload=draft.assignments.map(function(a){return{module_key:a.moduleKey,status:a.status,starts_at:a.startsAt||null,ends_at:a.endsAt||null,grace_days:a.graceDays==null?7:Number(a.graceDays),source:a.source||"manual",template_key:a.templateKey||null,settings:a.settings||{}};});
  var allowLegacy=payload.some(function(a){return a.settings&&a.settings.legacyException;})||Number(c.id)===1;
  var idem="imu-"+c.id+"-"+draft.version+"-"+Date.now()+"-"+Math.random().toString(36).slice(2,12);
  try{
   var result=await imuFetch("/rpc/owner_save_company_modules",{method:"POST",body:JSON.stringify({p_company_id:Number(c.id),p_assignments:payload,p_expected_version:Number(draft.version),p_idempotency_key:idem,p_allow_legacy_exceptions:allowLegacy})},true);
   if(!result||result.version==null)throw new Error("السيرفر لم يؤكد نسخة الحفظ");
   draft.version=Number(result.version);c.modules_version=draft.version;
   state.ownerMessage="اتحفظت الموديولات على السيرفر — نسخة "+draft.version+(result.idempotent_replay?" (نتيجة محفوظة من نفس طلب الحفظ)":"")+".";
  }catch(e){state.ownerMessage="لم يتم الحفظ: "+(e&&e.message?e.message:String(e));}
  state.ownerSaving=false;btn.disabled=false;msg.textContent=state.ownerMessage;
 };
}
var scheduled=false;
function sync(){
 if(scheduled)return;scheduled=true;
 requestAnimationFrame(function(){scheduled=false;try{
  var ready=loadAfterPin();
  if(ready&&state.navRenderedFor!==state.loadedFor){
   state.navRenderedFor=state.loadedFor;
   var current="";try{current=root.tab||"";}catch(e){}
   if(current&&current!=="home"&&!screenModuleAllowed(current,effectiveModules(currentCompany(),state.assignments))&&typeof root.goTab==="function")root.goTab("home");
   else if(typeof root.render==="function")root.render();
  }
  injectFirstScreen();injectWorkspaceBar();renderOwnerModules();
 }catch(e){if(window.console)console.warn("modules-ui",e);}});
}
new MutationObserver(sync).observe(document.documentElement,{childList:true,subtree:true});
document.addEventListener("DOMContentLoaded",sync);sync();
})(typeof window!=="undefined"?window:globalThis);
