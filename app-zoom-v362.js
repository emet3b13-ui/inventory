
 
(function(){
  var MIN = 0.7, MAX = 1.5, STEP = 0.1, KEY = "inventory-ui-zoom", POS_KEY = "inventory-ui-zoom-pos";
  function clamp(z){ z = Math.round(z * 10) / 10; return Math.min(MAX, Math.max(MIN, z)); }
  function load(){ try { var z = parseFloat(localStorage.getItem(KEY) || "1"); return clamp(isFinite(z) ? z : 1); } catch(e){ return 1; } }
  var zoom = load();
  var ctl = document.createElement("div");
  ctl.id = "zoom-ctl";
  ctl.setAttribute("role", "group");
  ctl.setAttribute("aria-label", "حجم الشاشة — تكبير وتصغير، اسحب الكبسولة لتحريكها");
  ctl.title = "اسحب الكبسولة لتحريكها";
  ctl.innerHTML =
    '<button type="button" id="zoom-out" aria-label="تصغير الشاشة" title="تصغير الشاشة (الحد الأدنى 70%)">−</button>' +
    '<button type="button" id="zoom-pct" class="zoom-pct" dir="ltr" aria-label="حجم الشاشة الحالي — دوس للرجوع إلى 100%" title="دوس للرجوع إلى 100%">100%</button>' +
    '<button type="button" id="zoom-in" aria-label="تكبير الشاشة" title="تكبير الشاشة (الحد الأقصى 150%)">+</button>';
   
  var pos = { dx: 0, dy: 0 };
  try {
    var saved = JSON.parse(localStorage.getItem(POS_KEY) || "null");
    if (saved && isFinite(saved.dx) && isFinite(saved.dy)) pos = { dx: saved.dx, dy: saved.dy };
  } catch(e){}
  function savePos(){ try { localStorage.setItem(POS_KEY, JSON.stringify(pos)); } catch(e){} }
  var painted = { dx: 0, dy: 0 };
  function clampPos(){
    var r = ctl.getBoundingClientRect();
    if (!r.width || !r.height) return;
     
    var baseLeft = r.left - painted.dx, baseTop = r.top - painted.dy;
    pos.dx = Math.min(window.innerWidth - 4 - r.width - baseLeft, Math.max(4 - baseLeft, pos.dx));
    pos.dy = Math.min(window.innerHeight - 4 - r.height - baseTop, Math.max(4 - baseTop, pos.dy));
  }
  function paintPos(){
    painted = { dx: pos.dx, dy: pos.dy };
    ctl.style.transform = "translate(" + pos.dx + "px," + pos.dy + "px)";
  }
   
  var idleTimer = null, wokeAt = 0, justWoke = false;
  function wake(){
    if (ctl.classList.contains("zoom-idle")) { wokeAt = Date.now(); ctl.classList.remove("zoom-idle"); clampPos(); paintPos(); }
    if (idleTimer) clearTimeout(idleTimer);
    idleTimer = setTimeout(function(){ ctl.classList.add("zoom-idle"); }, 2600);
  }
  function apply(save){
    zoom = clamp(zoom);
    document.documentElement.style.zoom = zoom === 1 ? "" : String(zoom);
    var pct = ctl.querySelector("#zoom-pct");
    pct.textContent = Math.round(zoom * 100) + "%";
    ctl.querySelector("#zoom-in").disabled = zoom >= MAX;
    ctl.querySelector("#zoom-out").disabled = zoom <= MIN;
     
    ctl.style.zoom = String(1 / zoom);
    var baseBottom = window.innerWidth <= 700 ? 72 : 14;
    ctl.style.bottom = "calc(" + (baseBottom / zoom) + "px + env(safe-area-inset-bottom))";
    ctl.style.insetInlineEnd = (14 / zoom) + "px";
    clampPos();
    paintPos();
    if (save) { try { localStorage.setItem(KEY, String(zoom)); } catch(e){} }
  }
  ctl.querySelector("#zoom-in").addEventListener("click", function(){ zoom = clamp(zoom + STEP); apply(true); wake(); });
  ctl.querySelector("#zoom-out").addEventListener("click", function(){ zoom = clamp(zoom - STEP); apply(true); wake(); });
  ctl.querySelector("#zoom-pct").addEventListener("click", function(){ zoom = 1; apply(true); wake(); });
   
  var drag = null, suppressClick = false;
  ctl.addEventListener("pointerdown", function(e){
    wake();
    justWoke = Date.now() - wokeAt < 120;  
    drag = { id: e.pointerId, startX: e.clientX, startY: e.clientY, dx: pos.dx, dy: pos.dy, moved: false };
  });
  window.addEventListener("pointermove", function(e){
    if (!drag || e.pointerId !== drag.id) return;
    var mx = e.clientX - drag.startX, my = e.clientY - drag.startY;
    if (!drag.moved && Math.hypot(mx, my) < 7) return;
    drag.moved = true;
    ctl.classList.add("zoom-dragging");
    pos.dx = drag.dx + mx;
    pos.dy = drag.dy + my;
    clampPos();
    paintPos();
    wake();
    if (e.cancelable) e.preventDefault();
  }, { passive: false });
  function endDrag(e){
    if (!drag || e.pointerId !== drag.id) return;
    if (drag.moved) {  
      var r = ctl.getBoundingClientRect(); pos.dx += r.left + r.width / 2 < window.innerWidth / 2 ? -9999 : 9999; clampPos(); paintPos(); suppressClick = true; justWoke = false; savePos(); }
    drag = null;
    ctl.classList.remove("zoom-dragging");
    wake();
  }
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);
  ctl.addEventListener("click", function(e){
    if (suppressClick || justWoke) { suppressClick = false; justWoke = false; e.preventDefault(); e.stopPropagation(); return; }
    wake();
  }, true);
  ctl.addEventListener("pointerenter", wake);
  ctl.addEventListener("focusin", wake);
  window.addEventListener("resize", function(){ apply(false); });
  function mount(){ if (!document.body) return; document.body.appendChild(ctl); apply(false); wake(); }
  if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);
  window.InventoryZoom = {
    get: function(){ return zoom; },
    set: function(z){ zoom = clamp(z); apply(true); wake(); return zoom; },
    resetPos: function(){ pos = { dx: 0, dy: 0 }; savePos(); apply(false); wake(); },
    min: MIN, max: MAX
  };
})();
