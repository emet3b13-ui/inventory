/* أيقونة العملاء: بيحفظ شكل الصفحة بس. الطلبات والأسعار دايمًا من السيرفر */
var C="inv-cust-10",F=["/c/","app.js","app.css","start.js","config.js","manifest.json","jsqr.min.js","icon-192.png","fonts/plex-arabic-400.woff2","fonts/plex-arabic-700.woff2","fonts/plex-latin-400.woff2","fonts/plex-latin-700.woff2"];
self.addEventListener("install",function(e){e.waitUntil(caches.open(C).then(function(c){return Promise.all(F.map(function(u){return c.add(u).catch(function(){})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x.indexOf("inv-cust-")===0&&x!==C}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){var u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;
e.respondWith(fetch(e.request).then(function(r){if(r.ok){var k=r.clone();caches.open(C).then(function(c){c.put(e.request.mode==="navigate"?u.pathname:e.request,k)})}return r}).catch(function(){
 if(e.request.mode==="navigate"&&u.pathname.indexOf("/c/")===0)return caches.match(u.pathname).then(function(m){return m||caches.match("/c/")});
 return caches.match(e.request,{ignoreSearch:true})}))});
