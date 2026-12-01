// Fenton Crossing Bible Chapel app: offline shell and notification taps. Bump VERSION after each upload.
var VERSION="fcbc-v2";
var SHELL=["./","index.html","logo.png","icon-192.png","icon-512.png","manifest.webmanifest","meetings.ics"];
self.addEventListener("install",function(e){ e.waitUntil(caches.open(VERSION).then(function(c){ return c.addAll(SHELL); }).then(function(){ return self.skipWaiting(); })); });
self.addEventListener("activate",function(e){
  e.waitUntil(caches.keys().then(function(keys){ return Promise.all(keys.filter(function(k){ return k!==VERSION; }).map(function(k){ return caches.delete(k); })); }).then(function(){ return self.clients.claim(); }));
});
// Same-site files: try the network first so updates show up, fall back to the saved copy when offline.
self.addEventListener("fetch",function(e){
  var u=new URL(e.request.url);
  if(e.request.method!=="GET"||u.origin!==self.location.origin) return;
  e.respondWith(fetch(e.request).then(function(r){
    var copy=r.clone(); caches.open(VERSION).then(function(c){ c.put(e.request,copy); }); return r;
  }).catch(function(){ return caches.match(e.request,{ignoreSearch:true}).then(function(m){ return m||caches.match("index.html"); }); }));
});
self.addEventListener("notificationclick",function(e){
  e.notification.close();
  var hash=(e.notification.data&&e.notification.data.hash)||"home";
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(function(list){
    for(var i=0;i<list.length;i++){ if("focus" in list[i]){ list[i].navigate(self.registration.scope+"#"+hash); return list[i].focus(); } }
    return self.clients.openWindow(self.registration.scope+"#"+hash);
  }));
});
