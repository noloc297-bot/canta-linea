// Siempre se usa la versión de internet; la guardada solo sale si no hay conexión.
const C="fotograma";
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(clients.claim()));
self.addEventListener("fetch",e=>{
  const r=e.request;
  if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r).then(x=>{
    if(x.ok){const y=x.clone();e.waitUntil(caches.open(C).then(c=>c.put(r,y)))}
    return x;
  }).catch(async()=>await caches.match(r,{ignoreSearch:r.mode==="navigate"})||Response.error()));
});
