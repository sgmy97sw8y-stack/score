const CACHE='score-app-v0.4.0';
const FILES=['./','./index.html','./manifest.webmanifest','./src/app.js','./src/components/views.js','./src/components/profiles-view.js','./src/core/profiles.js','./src/core/dom.js','./src/core/model.js','./src/core/storage.js','./src/core/registry.js','./src/core/timer.js','./src/games/generic/index.js','./src/games/coinche/index.js','./src/games/coinche/flow.js','./src/games/coinche/views.js','./src/games/coinche/memo.js','./src/games/forest/index.js','./src/games/forest/views.js','./src/styles/base.css','./src/styles/themes.css','./assets/fonts/DMSans_400Regular.ttf','./assets/fonts/DMSans_700Bold.ttf','./assets/icons/icon-192.png','./assets/icons/icon-512.png','./assets/icons/maskable-512.png','./assets/icons/apple-touch-icon.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES.map(url=>new Request(url,{cache:"reload"}))))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('score-app-')&&key!==CACHE)await caches.delete(key);await self.clients.claim();})()));
self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')self.skipWaiting();});
self.addEventListener('fetch',event=>{const req=event.request,u=new URL(req.url);if(req.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE);const cached=await cache.match(req,{ignoreSearch:false});if(cached)return cached;
 try{const response=await fetch(req);if(response.ok&&response.type==='basic')await cache.put(req,response.clone());return response;}catch(err){if(req.mode==='navigate'){const fallback=await cache.match('./index.html');if(fallback)return fallback;}return Response.error();}
 })());
});
