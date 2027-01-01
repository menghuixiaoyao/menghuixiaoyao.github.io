// v1898: dict persistent cache (only download when missing); index SWR; hashed assets cache-first.
var CACHE='mhxy-assets-v119', DICT='mhxy-dict-v1', PAGE='mhxy-page-v121', IMG='mhxy-img-v1'; // v2082 按需加载 // v2081 图片SWR缓存 // v2080 // v2050 // v2026 // v1927 强制换新，防 index/main 版本错配面板变坏
self.addEventListener('install',function(e){self.skipWaiting();e.waitUntil(fetch('index.html',{cache:'no-store'}).then(function(r){return r.text();}).then(function(t){return caches.open(PAGE).then(function(c){return c.put('/index.html',new Response(t,{headers:{'Content-Type':'text/html'}}));});}).catch(function(){}));}); // v1990 安装只缓存首页, 不再addAll重下全部脚本抢刷新带宽; 缓存名不变保留已缓存哈希脚本
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.map(function(k){return (k===CACHE||k===DICT||k===PAGE||k===IMG)?null:caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('fetch',function(e){
 var u; try{u=new URL(e.request.url);}catch(_){return;}
 if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(e.request.mode==='navigate'){
  if(u.pathname!=='/'&&u.pathname!=='/index.html')return; // go127 go/panel must not be served cached text index
  // v1990 刷新快: 先给缓存主界面秒开, 后台更新; 带?v=/_v=显式更新才等网络, 2.5秒没回来也先给缓存
  e.respondWith(caches.open(PAGE).then(function(c){return c.match('/index.html').then(function(hit){
   var net=fetch(e.request,{cache:'no-store'}).then(function(r){if(r&&r.ok)c.put('/index.html',r.clone());return r;});
   if(!hit) return net.catch(function(){return Response.error();});
   var explicit=u.searchParams.has('v')||u.searchParams.has('_v');
   if(!explicit){ e.waitUntil(net.catch(function(){})); return hit; }
   return Promise.race([net,new Promise(function(res){setTimeout(function(){res(hit);},2500);})]).catch(function(){return hit;});
  });}));
  return;
 }
 if(/\/(av|star|novel-img)\//.test(u.pathname)||/\.(webp|png|jpg|jpeg)$/.test(u.pathname)){
  e.respondWith(caches.open(IMG).then(function(c){return c.match(e.request).then(function(hit){
   var net=fetch(e.request).then(function(r){if(r&&r.ok){c.put(e.request,r.clone());c.keys().then(function(ks){if(ks.length>300){ks.slice(0,ks.length-300).forEach(function(k){c.delete(k);});}});}return r;}).catch(function(){return hit;});
   return hit||net;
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
