const version='kino-pwa-01'
const shell=['./','index.html','style.css','app.js','ru.woff2','en.woff2','mark.svg','icon180.png','icon192.png','icon512.png','manifest.webmanifest']
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(shell)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('kino-pwa-')&&k!==version)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 const path=e.request.url.slice(self.registration.scope.length).split('?')[0]||'./'
 if(!shell.includes(path))return
 e.respondWith(caches.open(version).then(async c=>(await c.match(path))||fetch(e.request)))
})
