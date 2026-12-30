const PREFIX='analise-financeira-'+self.registration.scope+'-';
const CACHE=PREFIX+'v1.4.6';
const ASSETS=['./','./index.html','./styles.css?v=1.4.6','./finance.js?v=1.4.6','./app.js?v=1.4.6','./rates.js?v=1.4.6','./fii-data.js?v=1.4.6','./help.js?v=1.4.6','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
  const url=new URL(req.url);
  const allowed=ASSETS.some(asset=>new URL(asset,self.registration.scope).href===url.href);
  if(req.mode==='navigate'){
    event.respondWith(fetch(req).catch(()=>caches.open(CACHE).then(cache=>cache.match('./index.html'))));return;
  }
  if(allowed)event.respondWith(caches.open(CACHE).then(cache=>cache.match(req)).then(hit=>hit||fetch(req)));
});
