self.addEventListener("fetch",e=>{const u=new URL(e.request.url);
if(e.request.method!="GET"||!(u.origin==location.origin||u.host=="www.gstatic.com"))return;
e.respondWith(caches.open("plan").then(async c=>{try{const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone());return r}catch(x){return await c.match(e.request)||Response.error()}}))});
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(caches.open("plan").then(c=>c.addAll(["./"])).then(()=>clients.claim())));
