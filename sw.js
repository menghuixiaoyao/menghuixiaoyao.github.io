// v1876: dict persistent cache (only download when missing); index SWR; hashed assets cache-first.
var CACHE='mhxy-assets-v1', DICT='mhxy-dict-v1', PAGE='mhxy-page-v1';
self.addEventListener('install',function(e){self.skipWaiting();});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.map(function(k){return (k===CACHE||k===DICT||k===PAGE)?null:caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('fetch',function(e){
 var u; try{u=new URL(e.request.url);}catch(_){return;}
 if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(e.request.mode==='navigate'){
  e.respondWith(caches.open(PAGE).then(function(c){return c.match('/index.html').then(function(hit){
   var net=fetch(e.request).then(function(r){if(r&&r.ok)c.put('/index.html',r.clone());return r;}).catch(function(){return hit;});
   return hit||net;
  });}));
  return;
 }
 if(!u.searchParams.has('h'))return;
 var isDict=/i18n-dict/.test(u.pathname);
 e.respondWith(caches.open(isDict?DICT:CACHE).then(function(c){return c.match(e.request).then(function(hit){
  if(hit)return hit;
  return fetch(e.request).then(function(r){if(r&&r.ok)c.put(e.request,r.clone());return r;});
 });}));
});
