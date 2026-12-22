// Lets the installed app open without internet. The network always comes first, and past the browser's own saved copy,
// because two players on different versions cannot race each other.
const STORE='kestrel-1',FILES=['./','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(STORE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('kestrel-')&&n!==STORE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const page=e.request.mode==='navigate',key=page?'./':e.request;
  e.respondWith((async()=>{
    const c=await caches.open(STORE),stop=new AbortController(),t=setTimeout(()=>stop.abort(),6000);
    try{const r=await fetch(page?u.href:e.request,{cache:'no-cache',signal:stop.signal});if(r.ok)await c.put(key,r.clone());return r}
    catch(x){return await c.match(key)||Response.error()}
    finally{clearTimeout(t)}})())});
