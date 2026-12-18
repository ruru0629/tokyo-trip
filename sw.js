// Tokyo trip guide offline cache
var CACHE = 'tokyo-trip-v26-20261219';
var CORE = ['./', './index.html'];
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(CORE); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.map(function(k){ return k === CACHE ? null : caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  /* 網頁本身：先抓網路最新版，離線才用快取，確保更新馬上生效 */
  if (e.request.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/')) {
    e.respondWith(fetch(e.request).then(function(res){
      if (res && res.status === 200) {
        var copy = res.clone();
        caches.open(CACHE).then(function(c){ c.put(e.request, copy); });
      }
      return res;
    }).catch(function(){ return caches.match(e.request, {ignoreSearch:true}); }));
    return;
  }
  e.respondWith(caches.match(e.request, {ignoreSearch:true}).then(function(cached){
    var network = fetch(e.request).then(function(res){
      if (res && res.status === 200) {
        var copy = res.clone();
        caches.open(CACHE).then(function(c){ c.put(e.request, copy); });
      }
      return res;
    }).catch(function(){ return cached; });
    return cached || network;
  }));
});
