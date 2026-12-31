/* V502 — إعلانات تفاعلية في شاشة الترحيب: تبديل تلقائي + سحب + ضغط على النقاط */
(function(){
  var SLIDES=[
    {h:'اعرف محلك<br/>ماشي إزاي',p:'بيع ومخزون وجرد وحسابات يومية في تطبيق واحد مريح للعين وسهل لأي موظف.',
     k:'مبيعات اليوم',v:'8,450',b:'+12% ↑',pi1:'المخزون مظبوط',pi2:'آخر جرد منذ ساعة',bars:[38,62,48,76,58,92,68],hi:5},
    {h:'كل صنف<br/>تحت عينك',p:'أصنافك ومخزونك في مكان واحد، والنواقص بتظهر لك قبل ما تخلص من المحل.',
     k:'أصناف قربت تخلص',v:'6',b:'تنبيه',pi1:'جرد مفتوح',pi2:'38 من 50 اتعدّوا',bars:[70,52,80,44,66,58,72],hi:2},
    {h:'قرارك<br/>على أرقام',p:'تقارير المبيعات والأرباح والمصروفات من غير ورق ولا حسبات يدوية.',
     k:'صافي الربح',v:'3,260',b:'+9% ↑',pi1:'تقرير جاهز',pi2:'PDF · Excel',bars:[45,58,72,50,84,62,90],hi:6}
  ];
  window.__wslide=0;
  window.wGo=function(i){
    window.__wslide=(i+SLIDES.length)%SLIDES.length;
    refreshPhone();
    window.__wArm&&window.__wArm();
  };
  window.wSwipe=function(e){
    var t=e.changedTouches&&e.changedTouches[0]; if(!t||!window.__wx) return;
    var dx=t.clientX-window.__wx; window.__wx=null;
    if(Math.abs(dx)>40) window.wGo(window.__wslide+(dx<0?1:-1));
  };
  window.screenWelcome=function(){
    var s=SLIDES[window.__wslide];
    return `
  <div class="flex-1 flex flex-col justify-between hero-grad text-white px-6 pt-5 pb-7 relative overflow-hidden"
       ontouchstart="window.__wx=(event.changedTouches&&event.changedTouches[0].clientX)||null" ontouchend="wSwipe(event)">
    <div class="absolute -top-16 -left-16 w-56 h-56 rounded-full" style="background:rgba(255,255,255,0.08);"></div>
    <div class="absolute bottom-24 -right-20 w-64 h-64 rounded-full" style="background:rgba(255,255,255,0.06);"></div>

    <div class="relative z-10 flex items-center justify-between">
      <div class="w-11 h-11 rounded-2xl bg-white flex items-center justify-center shadow-lg" style="color:var(--p);">
        ${svgIcon('box', 24)}
      </div>
      <button onclick="showToast('تم تجهيز اللغة الإنجليزية في النسخة النهائية')" class="px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer" style="background:rgba(255,255,255,0.16);border:1px solid rgba(255,255,255,0.22);">
        ${svgIcon('globe', 14)} English
      </button>
    </div>

    <div class="relative z-10 text-center space-y-5 my-auto py-4">
      <div class="space-y-2">
        <h2 class="text-[32px] font-extrabold leading-[1.2] tracking-tight">${s.h}</h2>
        <p class="text-sm text-white/85 leading-relaxed max-w-[260px] mx-auto">${s.p}</p>
      </div>

      <div class="relative mx-auto max-w-[295px] py-3">
        <div class="rounded-3xl p-4 text-right shadow-2xl" style="background:#FFFFFF;color:var(--app-ink);transform:rotate(-2.2deg);">
          <div class="flex items-start justify-between mb-3">
            <div>
              <div class="text-xs font-medium" style="color:var(--app-muted);">${s.k}</div>
              <div class="text-2xl font-extrabold tabular mt-0.5">${s.v} <span class="text-sm font-bold" style="color:var(--p);">ج</span></div>
            </div>
            <span class="px-2.5 py-1 rounded-full text-xs font-bold tabular" style="background:var(--app-success-soft);color:var(--app-success);">${s.b}</span>
          </div>
          <div class="flex items-end justify-between gap-2 h-24 pt-2 px-1">
            ${s.bars.map(function(h,i){return `
              <div class="flex-1 flex flex-col items-center justify-end h-full">
                <div class="w-full rounded-t-lg rounded-b-sm transition-all" style="height:${h}%;background:${i===s.hi?'var(--p)':'var(--p-soft-2)'};"></div>
              </div>`;}).join('')}
          </div>
        </div>
        <div class="absolute -bottom-1 -left-2 rounded-2xl px-3 py-2 flex items-center gap-2 shadow-xl" style="background:#FFFFFF;color:var(--app-ink);transform:rotate(2deg);">
          <span class="w-7 h-7 rounded-xl flex items-center justify-center" style="background:var(--app-accent-2-soft);color:var(--app-accent-2);">${svgIcon('check', 15)}</span>
          <div class="text-right leading-tight">
            <div class="text-[11px] font-bold">${s.pi1}</div>
            <div class="text-[10px]" style="color:var(--app-muted);">${s.pi2}</div>
          </div>
        </div>
      </div>

      <div class="flex items-center justify-center gap-1.5 pt-2">
        ${SLIDES.map(function(_,i){return `<button onclick="wGo(${i})" aria-label="إعلان ${i+1}" class="cursor-pointer" style="width:${i===window.__wslide?'24px':'6px'};height:6px;border-radius:999px;background:${i===window.__wslide?'#fff':'rgba(255,255,255,0.4)'};transition:all .25s"></button>`;}).join('')}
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
  };
  /* مؤقّت التبديل التلقائي */
  setInterval(function(){
    try{ if(state.screen==='welcome'){ window.__wslide=(window.__wslide+1)%SLIDES.length; refreshPhone(); } }catch(e){}
  },5200);
})();
