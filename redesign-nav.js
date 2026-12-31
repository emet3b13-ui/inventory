/* V512 — تنقل الموبايل: زرار «الشاشات» + Bottom Sheet + الافتراضي شاشة الترحيب */
(function(){
  var PAL = [['emerald','زمردي'],['sapphire','ياقوتي'],['terracotta','تيراكوتا']];
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/></svg>';

  // 1) الافتراضي: شاشة الترحيب
  try{ if(typeof state !== 'undefined'){ state.screen = 'welcome'; refreshAll(); } }catch(e){}

  // 2) الزرار + الشيت
  var fab = document.createElement('button');
  fab.className = 'nv-fab'; fab.type='button'; fab.setAttribute('aria-label','الشاشات');
  fab.innerHTML = ICON + '<span>الشاشات</span><b id="nv-count"></b>';
  // V515 — الزرار في الشريط اللي فوق، مش عايم فوق المحتوى
  var bar = document.querySelector('.r5-mobilebar');
  if (bar) { fab.classList.add('nv-inbar'); bar.appendChild(fab); }
  else { document.body.appendChild(fab); }

  var back = document.createElement('div'); back.className='nv-back';
  var sheet = document.createElement('div'); sheet.className='nv-sheet'; sheet.setAttribute('role','dialog');
  sheet.innerHTML = '<div class="nv-grip"></div>'+
    '<div class="nv-head"><h3>الشاشات</h3><button class="nv-close" type="button" aria-label="قفل">✕</button></div>'+
    '<div class="nv-pals">'+PAL.map(function(p){return '<button type="button" data-pal="'+p[0]+'">'+p[1]+'</button>';}).join('')+'</div>'+
    '<div class="nv-list"></div>';
  document.body.appendChild(back); document.body.appendChild(sheet);

  var list = sheet.querySelector('.nv-list');

  function paint(){
    list.innerHTML = SCREENS.map(function(s){
      var on = s.id === state.screen;
      return '<button type="button" data-go="'+s.id+'" class="'+(on?'on':'')+'"><i>'+s.num+'</i>'+s.name+'</button>';
    }).join('');
    sheet.querySelectorAll('.nv-pals button').forEach(function(b){ b.classList.toggle('on', b.dataset.pal === state.palette); });
    var i = SCREENS.findIndex(function(s){return s.id === state.screen;});
    var c = document.getElementById('nv-count'); if(c) c.textContent = (i+1)+'/11';
    fab.classList.toggle('nv-up', state.screen === 'welcome');
  }
  function open(){ paint(); back.classList.add('on'); sheet.classList.add('on'); }
  function close(){ back.classList.remove('on'); sheet.classList.remove('on'); }

  fab.addEventListener('click', open);
  back.addEventListener('click', close);
  sheet.querySelector('.nv-close').addEventListener('click', close);
  sheet.addEventListener('click', function(e){
    var b = e.target.closest('[data-go]');
    if(b){
      goScreen(b.dataset.go);
      document.querySelectorAll('#phone-body .phone-scroll').forEach(function(el){ el.scrollTop = 0; });
      window.scrollTo(0,0);
      paint(); close();
      return;
    }
    var p = e.target.closest('[data-pal]');
    if(p){ setPalette(p.dataset.pal); paint(); }
  });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape') close(); });
  paint();
})();
