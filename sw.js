// Cambia este número cada vez que actualices la app (opcional, ayuda a limpiar cachés viejas).
const CACHE='mi-dia-v16';
const BASE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./js/core.js','./js/auth.js','./js/sync.js','./js/qr.js','./js/link.js','./js/notifications.js','./js/backup.js','./js/dashboard.js','./js/pwa.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// Primero la red (así siempre ves la última versión). Si no hay internet o tarda, usa lo guardado.
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const c=res.clone();caches.open(CACHE).then(h=>h.put(r,c))}return res});
  const wait=new Promise((_,no)=>setTimeout(no,3500));
  e.respondWith(Promise.race([net,wait]).catch(()=>caches.match(r).then(m=>m||net)));
});

self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{for(const c of l){if('focus' in c)return c.focus()}return clients.openWindow('./')}))});
