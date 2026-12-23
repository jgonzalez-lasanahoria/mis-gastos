// Primero la red (para recibir mejoras); sin internet, la copia guardada
const C='mis-gastos-1',F=['./','index.html','local.js','foto.js','manifest.webmanifest','icono-192.png','icono-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;if(e.request.url.includes('/lectores/'))return e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(r=>{const k=r.clone();if(r.ok)e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)));return r})));e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{const k=r.clone();if(r.ok)e.waitUntil(caches.open(C).then(c=>c.put(e.request.url.split('?')[0],k)));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||Response.error())))});
