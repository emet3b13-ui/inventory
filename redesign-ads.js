/* V510 — إعلانات الترحيب بسلوك الفيديو: 4 سلايدات + شريط تقدّم مقسّم + حركة لكل سلايد */
(function(){
  var DUR = 4500;
  var SLIDES = [
    { id:'reports',
      t:'قرارك<br/>على أرقام',
      s:'تقارير المبيعات والمخزون والأرباح — من غير ورق ولا حسبات يدوية.',
      badge:'تصدير PDF · Excel' },
    { id:'ops',
      t:'إدارة متكاملة..<br/>ورؤية أوضح',
      s:'المبيعات والمخزون والجرد والحسابات ودفتر العمل في منظومة واحدة.',
      badge:'فاتورة جديدة · 274 ج' },
    { id:'scan',
      t:'بيع أسرع<br/>بمسحة واحدة',
      s:'تمسح الباركود بالكاميرا، الصنف يتفتح، والفاتورة تتم في ثانية.',
      badge:'المخزون انخفض لوحده' },
    { id:'count',
      t:'جرد دقيق<br/>بلا أوراق',
      s:'العدّ من الملف وتوثيق فروقات الأصناف، والفرق يظهر في التقرير على طول.',
      badge:'المستند يعتبر موثّق' }
  ];
  window.__wa = window.__wa || { i:0, timer:null };

  function donutCard(){
    var segs = [
      {len:44, off:0,  color:'var(--p)',            rot:-90},
      {len:32, off:0,  color:'var(--app-accent-2)', rot:-90+158.4},
      {len:24, off:0,  color:'var(--app-accent-3)', rot:-90+273.6}
    ];
    return '<div class="wa-donut-wrap"><svg class="wa-donut" width="132" height="132" viewBox="0 0 128 128" aria-hidden="true">' +
      segs.map(function(s,i){
        return '<circle class="arc" pathLength="100" cx="64" cy="64" r="50" stroke="'+s.color+'"' +
          ' transform="rotate('+s.rot+' 64 64)" style="--len:'+s.len+';--off:0;animation-delay:'+(0.05+i*0.22)+'s"></circle>';
      }).join('') +
      '</svg><div class="wa-donut-mid"><b>3,260 ج</b><span>صافي الربح</span></div></div>';
  }
  function barsCard(){
    var hs=[46,72,58,88,64,96,78];
    return '<div class="wa-bars">' + hs.map(function(h,i){
      return '<i style="height:'+h+'%;background:var(--p);opacity:'+(i===5?'1':'.34')+';animation-delay:'+(0.06+i*0.08)+'s"></i>';
    }).join('') + '</div>';
  }
  function scanCard(){
    var bars='';
    for(var i=0;i<34;i++){
      var h=[86,52,94,64,78,44,90,58,70,84,48,92,62,76,54,88,46,80,66,72,50,90,60,82,56,74,68,86,52,78,64,88,58,70][i];
      bars += '<i style="height:'+h+'%"></i>';
    }
    return '<div class="wa-bc"><div class="wa-bc-bars">'+bars+'</div><span class="wa-scan"></span></div>';
  }
  function rowsCard(){
    var rows=[['زيت ذرة 1 لتر','24'],['سكر أبيض 1 كجم','18'],['شاي ناعم 250 جم','12'],['أرز مصري 1 كجم','42']];
    return '<div class="wa-rows">' + rows.map(function(r,i){
      return '<div class="wa-row" style="animation-delay:'+(0.1+i*0.22)+'s">'+
        '<span class="wa-chk" style="animation-delay:'+(0.35+i*0.22)+'s">✓</span>'+
        '<b style="font-weight:800;color:var(--app-ink)">'+r[0]+'</b><em>'+r[1]+'</em></div>';
    }).join('') + '</div>';
  }
  function cardFor(id){
    if(id==='reports') return donutCard();
    if(id==='ops') return barsCard();
    if(id==='scan') return scanCard();
    return rowsCard();
  }

  window.wGo = function(i){
    window.__wa.i = (i + SLIDES.length) % SLIDES.length;
    if(window.state) state.screen = 'welcome';
    refreshPhone();
  };
  window.wSwipe = function(e){
    var t = e.changedTouches && e.changedTouches[0];
    if(!t || window.__wa.x == null) return;
    var dx = t.clientX - window.__wa.x; window.__wa.x = null;
    if(Math.abs(dx) > 40) window.wGo(window.__wa.i + (dx < 0 ? 1 : -1));
  };

  window.screenWelcome = function(){
    var i = window.__wa.i, sl = SLIDES[i];
    var segs = SLIDES.map(function(_,k){
      var cls = k < i ? 'full' : (k === i ? 'on' : '');
      return '<i class="'+cls+'" onclick="wGo('+k+')" role="button" aria-label="إعلان '+(k+1)+'"><b></b></i>';
    }).join('');
    return `
  <div class="wa-wrap hero-grad text-white"
       ontouchstart="window.__wa.x=(event.changedTouches&&event.changedTouches[0].clientX)"
       ontouchend="wSwipe(event)">
    <div class="absolute -top-16 -left-16 w-56 h-56 rounded-full" style="background:rgba(255,255,255,0.08);"></div>
    <div class="absolute bottom-24 -right-20 w-64 h-64 rounded-full" style="background:rgba(255,255,255,0.06);"></div>

    <div class="wa-segs relative z-10">${segs}</div>

    <div class="wa-head relative z-10">
      <div class="wa-logo"><img src="redesign-logo.png" alt="Inventory" width="36" height="36" style="display:block;width:36px;height:36px"></div>
      <button class="wa-pill" onclick="showToast('تم تجهيز اللغة الإنجليزية في النسخة النهائية')">
        ${svgIcon('globe', 14)} English
      </button>
    </div>

    <div class="wa-body relative z-10">
      <h2 class="wa-title">${sl.t}</h2>
      <p class="wa-sub">${sl.s}</p>
      <div class="wa-card">
        ${cardFor(sl.id)}
        <span class="wa-badge">${svgIcon('check', 13)} ${sl.badge}</span>
      </div>
    </div>

    <div class="wa-cta relative z-10">
      <button class="b1" onclick="goScreen('auth')">دخول الشركة</button>
      <button class="b2" onclick="goScreen('home')">جرّب الديمو</button>
      <div class="wa-reg">معندكش حساب؟ <button onclick="state.authTab='signup';goScreen('auth')">سجّل شركتك</button></div>
    </div>
  </div>`;
  };

  function tick(){
    try{
      if(!window.state || state.screen !== 'welcome') return;
      window.__wa.i = (window.__wa.i + 1) % SLIDES.length;
      refreshPhone();
    }catch(e){}
  }
  if(window.__wa.timer) clearInterval(window.__wa.timer);
  window.__wa.timer = setInterval(tick, DUR);
})();
