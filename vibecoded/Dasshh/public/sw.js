const V="dash-v11",CORE=["./","manifest.json","icon.svg","icon-192.png","icon-512.png","icon-maskable-512.png","icon-maskable-192.png","fonts/martian-mono-latin-wdth-normal.woff2","fonts/barlow-latin-500-normal.woff2","fonts/barlow-latin-600-normal.woff2"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>Promise.allSettled(CORE.map(u=>c.add(u)))))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>clients.claim())));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);
if(e.request.method!="GET"||!(u.origin==location.origin||u.host=="www.gstatic.com"))return;
e.respondWith(caches.open(V).then(async c=>{try{const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone());return r}catch(x){return await c.match(e.request)||(e.request.mode=="navigate"?await c.match("./"):0)||Response.error()}}))});
