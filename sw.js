// Speichert die Steuerseite im Browser, damit sie ohne Internet startet
const LAGER='kipper-1',SEITE='kipper_steuerung.html';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(LAGER).then(c=>c.add(new Request(SEITE,{cache:'reload'}))))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  if(e.request.mode!=='navigate'||!new URL(e.request.url).pathname.endsWith('/'+SEITE))return;
  e.respondWith((async()=>{
    const lager=await caches.open(LAGER),alt=await lager.match(SEITE);
    const netz=fetch(e.request,{cache:'no-cache'}).then(async r=>{if(r.ok)await lager.put(SEITE,r.clone());return r});
    if(!alt)return netz;
    netz.catch(()=>{});
    // Mit Netz die neueste Fassung, nach 3 Sekunden oder bei Fehler die gespeicherte
    return Promise.race([netz.then(r=>r.ok?r:alt,()=>alt),new Promise(f=>setTimeout(f,3000,alt))]);
  })())});
