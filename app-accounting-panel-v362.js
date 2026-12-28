
 
(function(){
"use strict";
var CHART=[["1010","الخزينة","asset"],["1020","البنك","asset"],["1030","مقاصة بطاقات","asset"],["1100","عملاء","asset"],["1200","المخزون بالتكلفة","asset"],["2010","موردون","liability"],["2110","ضريبة مستحقة","liability"],["3010","رأس المال","equity"],["3020","أرباح مرحّلة","equity"],["4010","مبيعات","revenue"],["4030","فائض جرد","revenue"],["4090","مرتجعات مبيعات","revenue"],["5010","تكلفة البضاعة المباعة","expense"],["6010","مصروفات تشغيل","expense"],["6020","عجز جرد / هالك مخزون","expense"]];
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function financeOn(){try{return !!(window.S&&S.company&&Number(S.company.module_accounts)===1);}catch(e){return false;}}
function isAccountant(){try{if(window.adminMode)return true;var r=(typeof memberRoles==="function"&&window.me)?memberRoles(me):[];return r.indexOf("accountant")>=0||r.indexOf("cfo")>=0||r.indexOf("finance_sector_manager")>=0;}catch(e){return false;}}
function toast(t){try{if(typeof showToastS==="function")showToastS(t);}catch(e){}}
function qKey(){return "inv-acct-queue-"+(S&&S.company?S.company.id:"x");}
function loadQ(){try{return JSON.parse(localStorage.getItem(qKey())||"[]");}catch(e){return[];}}
function saveQ(q){try{localStorage.setItem(qKey(),JSON.stringify(q));}catch(e){}}
function payCode(kind,paymentType){
 if(paymentType==="card")return "1030";
 if(paymentType==="bank"||paymentType==="transfer")return "1020";
 if(paymentType==="credit")return (kind==="purchase"||kind==="purchase_return")?"2010":"1100";
 return "1010";
}
async function postMovement(m){
 if(!financeOn()||window.LOCAL_DEMO)return null;
 var args={p_company_id:Number(S.company.id),p_kind:m.kind,p_source_id:String(m.sourceId),
  p_date:m.date,p_amount_minor:Math.round(Number(m.amount||0)*100),
  p_cost_minor:m.cost==null?null:Math.round(Number(m.cost)*100),
  p_pay_code:m.payCode||"1010",p_actor:(window.me&&me.name)||"system"};
 try{
  var r=await sbRpc("acct_post_document",args);
  toast(r&&r.idempotent_replay?"القيد موجود بالفعل — لم يتكرر":"اترحّل القيد في الخلفية ✓");
  return r;
 }catch(e){
  var q=loadQ();q.push({args:args,error:e&&e.message?e.message:String(e)});saveQ(q);
  toast("الحركة اتحفظت لكن القيد ما اترحّلش: "+(e&&e.message?e.message:e)+" — في قائمة إعادة المحاولة ("+q.length+")");
  return null;
 }
}
async function retryQueue(){
 var q=loadQ(),left=[];
 for(var i=0;i<q.length;i++){try{await sbRpc("acct_post_document",q[i].args);}catch(e){left.push({args:q[i].args,error:e&&e.message?e.message:String(e)});}}
 saveQ(left);
 toast(left.length?("لسه "+left.length+" قيد مستني: "+left[0].error):"كل القيود المعلقة اترحّلت ✓");
 renderPanel(true);return left.length;
}
 
if(typeof sbInsert==="function"&&!window.__acctHooked){
 window.__acctHooked=true;
 var origInsert=sbInsert;
 sbInsert=async function(table,rows,opts){
  var res=await origInsert(table,rows,opts);
  try{
   if(financeOn()&&!window.LOCAL_DEMO&&table==="shop_expenses"&&Array.isArray(res)){
    for(var i=0;i<res.length;i++){var r=res[i];
     postMovement({kind:"expense",sourceId:"exp:"+r.id,amount:r.amount,cost:null,payCode:"1010",
      date:new Date(r.created_at||Date.now()).toISOString().slice(0,10)});}
   }
   if(financeOn()&&!window.LOCAL_DEMO&&table==="shop_document_lines"&&Array.isArray(rows)&&rows.length){
    var docId=rows[0].document_id;
    var cost=rows.reduce(function(s,l){return s+Number(l.qty||0)*Number(l.unit_cost||0);},0);
    sbSelect("shop_documents",{select:"*",id:"eq."+docId,company_id:"eq."+S.company.id}).then(function(docs){
     var d=docs&&docs[0];if(!d)return;
     var kind={sale:"sale",purchase:"purchase",return:"sale_return",purchase_return:"purchase_return"}[d.kind];
     if(!kind)return;
     postMovement({kind:kind,sourceId:"doc:"+d.id,amount:d.total,cost:cost,
      payCode:payCode(kind,d.payment_type),
      date:new Date(d.created_at||Date.now()).toISOString().slice(0,10)});
    }).catch(function(e){toast("الحركة اتحفظت لكن القيد ما اترحّلش: "+(e&&e.message?e.message:e));});
   }
  }catch(e){}
  return res;
 };
}
function computeStatements(accounts,lines){
 var chart=(accounts&&accounts.length)?accounts.map(function(a){return[a.code,a.name_ar,a.account_type];}):CHART;
 var bal={};
 (lines||[]).forEach(function(l){bal[l.account_code]=(bal[l.account_code]||0)+Number(l.debit_minor||0)-Number(l.credit_minor||0);});
 function sum(type){return chart.filter(function(c){return c[2]===type;}).reduce(function(s,c){return s+(bal[c[0]]||0);},0);}
 var assets=sum("asset"),liabilities=-sum("liability"),equity=-sum("equity");
 var revenue=-sum("revenue"),expenses=sum("expense"),profit=revenue-expenses;
 return{chart:chart,bal:bal,assets:assets,liabilities:liabilities,equity:equity,revenue:revenue,
  expenses:expenses,profit:profit,balanced:assets===liabilities+equity+profit};
}
function money(minor){return (Number(minor||0)/100).toLocaleString("ar-EG",{minimumFractionDigits:2,maximumFractionDigits:2})+" ج";}
var panelOpen=false,panelData=null;
async function loadPanel(){
 var cid=S.company.id;
 var accounts=await sbSelect("acct_accounts",{select:"*",company_id:"eq."+cid});
 var lines=await sbSelectAll("acct_journal_lines",{select:"*",company_id:"eq."+cid});
 var entries=await sbSelect("acct_journal_entries",{select:"*",company_id:"eq."+cid,order:"id.desc",limit:"20"});
 return{accounts:accounts,lines:lines,entries:entries};
}
function tableHtml(title,rows){
 return "<details open style='margin:8px 0'><summary><b>"+esc(title)+"</b></summary>"+
 "<div style='overflow-x:auto'><table style='width:100%;border-collapse:collapse'>"+rows+"</table></div></details>";
}
async function renderPanel(force){
 var old=document.getElementById("acct-panel");
 if(!financeOn()||!window.S||!S.company||window.screenName!=="app"){if(old)old.remove();return;}
  
 var hasFin=false;try{hasFin=navSecsS().some(function(x){return x.ids.indexOf("fin")>=0||x.ids.indexOf("gold:goldfin")>=0;});}catch(e){}
 if(!(tab==="fin"||(tab==="goldmodule"&&goldView==="goldfin")||(!hasFin&&tab==="assets"))){if(old)old.remove();return;}
 var wrap=document.querySelector(".wrap");if(!wrap)return;
 if(old&&!force)return;
 if(old)old.remove();
 var q=loadQ();
 var box=document.createElement("section");box.id="acct-panel";box.dir="rtl";
 box.style.cssText="background:var(--card,#fff);color:var(--text,#111);border:1px solid var(--border,#ccc);border-radius:14px;padding:12px;margin:10px 0;max-width:100%;box-sizing:border-box";
 var head="<b>القوائم المالية — من القيود المرحّلة في الخلفية</b>"+
  "<div class='small mut'>الشجرة مقترحة حتى اعتماد المحاسب · تكلفة المخزون: متوسط مرجح (إعداد)"+
  (q.length?" · قيود معلقة: "+q.length+" <button type='button' class='ghost' id='acct-retry'>إعادة المحاولة</button>":"")+"</div>"+
  "<button type='button' class='ghost' id='acct-toggle' style='margin-top:10px;min-height:44px'>"+(panelOpen?"إخفاء القوائم":"عرض ميزان المراجعة وقائمة الدخل والميزانية")+"</button><div id='acct-body'></div>";
 box.innerHTML=head;
 var main=wrap.querySelector("main#view");
 if(main&&main.parentNode===wrap)wrap.insertBefore(box,main);else wrap.appendChild(box);
 var rb=document.getElementById("acct-retry");if(rb)rb.onclick=function(){retryQueue();};
 document.getElementById("acct-toggle").onclick=async function(){
  panelOpen=!panelOpen;
  if(!panelOpen){renderPanel(true);return;}
  var body=document.getElementById("acct-body");body.innerHTML="جارٍ التحميل…";
  try{
   panelData=await loadPanel();
   var st=computeStatements(panelData.accounts,panelData.lines);
   var tb=st.chart.map(function(c){var b=st.bal[c[0]]||0;
    return "<tr><td>"+esc(c[0])+" "+esc(c[1])+"</td><td>"+(b>0?money(b):"—")+"</td><td>"+(b<0?money(-b):"—")+"</td></tr>";}).join("");
   var inc=st.chart.filter(function(c){return c[2]==="revenue"||c[2]==="expense";}).map(function(c){
    var b=st.bal[c[0]]||0;return "<tr><td>"+esc(c[1])+"</td><td>"+money(c[2]==="revenue"?-b:b)+"</td></tr>";}).join("")+
    "<tr><td><b>صافي الربح</b></td><td><b>"+money(st.profit)+"</b></td></tr>";
   var sheet="<tr><td>الأصول</td><td>"+money(st.assets)+"</td></tr>"+
    "<tr><td>الخصوم</td><td>"+money(st.liabilities)+"</td></tr>"+
    "<tr><td>حقوق الملكية</td><td>"+money(st.equity)+"</td></tr>"+
    "<tr><td>ربح الفترة</td><td>"+money(st.profit)+"</td></tr>"+
    "<tr><td><b>الميزانية متوازنة؟</b></td><td><b>"+(st.balanced?"أيوه ✓":"لا — راجع القيود")+"</b></td></tr>";
   var entriesHtml=(panelData.entries||[]).map(function(e){
    return "<div class='small'>قيد #"+e.id+" · "+esc(e.source_type)+" · "+esc(e.entry_date)+" · "+esc(e.status)+
     (isAccountant()&&e.status==="posted"?" <button type='button' data-acct-cancel='"+e.id+"'>إلغاء بقيد عكسي</button>":"")+"</div>";}).join("");
   body.innerHTML=tableHtml("ميزان المراجعة — مدين ودائن لكل حساب",tb)+
    tableHtml("قائمة الدخل — إيرادات ومصروفات وصافي الربح",inc)+
    tableHtml("الميزانية العمومية — أصول مقابل خصوم وملكية وربح",sheet)+
    "<details><summary><b>آخر القيود</b></summary>"+(entriesHtml||"<div class='small mut'>مفيش قيود لسه — الشجرة بتتزرع بأمر المالك بعد اعتماد المحاسب.</div>")+"</details>"+
    (isAccountant()?"<div style='margin-top:8px'><label>إقفال فترة (محاسب فقط) <input id='acct-period' placeholder='2026-12' style='max-width:110px'></label> <button type='button' id='acct-close'>إقفال الفترة</button></div>":"<div class='small mut'>إقفال الفترة وإلغاء القيد لصلاحية محاسب فقط.</div>");
   body.querySelectorAll("[data-acct-cancel]").forEach(function(b){b.onclick=async function(){
    var reason=prompt("سبب إلغاء القيد (إلزامي)");if(!reason)return;
    try{await sbRpc("acct_cancel_entry",{p_company_id:Number(S.company.id),p_entry_id:Number(b.getAttribute("data-acct-cancel")),p_date:new Date().toISOString().slice(0,10),p_reason:reason,p_actor:(me&&me.name)||"accountant"});
     toast("اتلغى القيد بقيد عكسي ✓");panelOpen=true;renderPanel(true);
     setTimeout(function(){var t=document.getElementById("acct-toggle");if(t)t.click();},50);
    }catch(e){toast("ما اتلغاش: "+(e&&e.message?e.message:e));}
   };});
   var cb=document.getElementById("acct-close");
   if(cb)cb.onclick=async function(){
    var p=document.getElementById("acct-period").value.trim();
    if(!/^\d{4}-\d{2}$/.test(p)){toast("اكتب الفترة بصيغة 2026-12");return;}
    try{await sbRpc("acct_close_period",{p_company_id:Number(S.company.id),p_period:p,p_actor:(me&&me.name)||"accountant"});
     toast("اتقفلت فترة "+p+" ✓");}catch(e){toast("ما اتقفلتش: "+(e&&e.message?e.message:e));}
   };
  }catch(e){body.innerHTML="<div class='err'>تعذر تحميل القوائم: "+esc(e&&e.message?e.message:e)+"</div>";}
 };
}
window.InventoryAccounting={financeOn:financeOn,isAccountant:isAccountant,postMovement:postMovement,
 retryQueue:retryQueue,computeStatements:computeStatements,payCode:payCode,CHART:CHART};
var scheduled=false;
function sync(){if(scheduled)return;scheduled=true;
 requestAnimationFrame(function(){scheduled=false;try{renderPanel(false);}catch(e){}});}
new MutationObserver(sync).observe(document.documentElement,{childList:true,subtree:true});
document.addEventListener("DOMContentLoaded",sync);sync();
})();
