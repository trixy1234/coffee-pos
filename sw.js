// Keeps the app working with no internet. Bump VERSION when the app changes.
const VERSION='pos-v1';
const FILES=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return; // sheet calls go straight to the network
  // try the network (for updates) but fall back to the saved copy fast when the internet is slow
  e.respondWith((async()=>{
    const cached=await caches.match(e.request,{ignoreSearch:true});
    const net=fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(VERSION).then(x=>x.put(e.request,c))}return r});
    if(!cached)return net.catch(()=>caches.match('index.html'));
    return Promise.race([net.catch(()=>cached),new Promise(r=>setTimeout(()=>r(cached),2500))]);
  })());
});
