const C='bassment-v127',SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!=='bassment-data').map(x=>caches.delete(x)))));self.clients.claim();});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(u.origin!==location.origin||u.pathname.includes('/api/'))return; // Bandcamp en de lokale API nooit cachen
  // altijd bij de server navragen (no-cache = controleren, niet blind de browsercache van 10 min gebruiken), zodat een update meteen zichtbaar is
  const fr=e.request.method==='GET'&&(e.request.mode==='navigate'||/\.(html|js|json|webmanifest)$|\/$/.test(u.pathname))?fetch(e.request.url,{cache:'no-cache',credentials:'same-origin'}):fetch(e.request);
  e.respondWith(fr.then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r;}).catch(()=>caches.match(e.request)));
});
