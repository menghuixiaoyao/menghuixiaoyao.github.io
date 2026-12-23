// v1898: dict persistent cache (only download when missing); index SWR; hashed assets cache-first.
var CACHE='mhxy-assets-v48', DICT='mhxy-dict-v1', PAGE='mhxy-page-v50'; // v1927 强制换新，防 index/main 版本错配面板变坏
self.addEventListener('install',function(e){self.skipWaiting();e.waitUntil(fetch('index.html',{cache:'no-store'}).then(function(r){return r.text();}).then(function(t){var urls=[];var re=/(?:src|href)="([^"]+\.(?:js|webp|png)\?h=[0-9a-f]+)"/g,m;while((m=re.exec(t))){urls.push(m[1]);}return Promise.all([caches.open(PAGE).then(function(c){return c.put('/index.html',new Response(t,{headers:{'Content-Type':'text/html'}}));}),caches.open(CACHE).then(function(c){return c.addAll(urls.filter(function(u){return u.indexOf('.js?h=')>=0;})).catch(function(){});})]);}).catch(function(){}));}); // v1878-speed 安装时预缓存首页与哈希脚本，二次打开直接出壳
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.map(function(k){return (k===CACHE||k===DICT||k===PAGE)?null:caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('fetch',function(e){
 var u; try{u=new URL(e.request.url);}catch(_){return;}
 if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(e.request.mode==='navigate'){
  var _explicit=/[?&]_?v=/.test(u.search);
  e.respondWith(caches.open(PAGE).then(function(c){return c.match('/index.html').then(function(hit){
   var net=fetch(e.request,{cache:'no-store'}).then(function(r){if(r&&r.ok)c.put('/index.html',r.clone());return r;});
   if(hit&&!_explicit){ e.waitUntil(net.catch(function(){})); return hit; }
   return net.catch(function(){return hit;});
  });}));
  return;
 }
 if(!u.searchParams.has('h'))return;
 var isDict=/i18n-dict/.test(u.pathname);
 e.respondWith(caches.open(isDict?DICT:CACHE).then(function(c){return c.match(e.request).then(function(hit){
  if(hit)return hit;
  return fetch(e.request).then(function(r){if(r&&r.ok){c.put(e.request,r.clone());c.keys().then(function(ks){if(ks.length>80){var ex=ks.slice(0,ks.length-80);ex.forEach(function(k){c.delete(k);});}});}return r;}); // v1878-speed 哈希资源缓存上限 80 条，旧哈希自然淘汰
 });}));
});
