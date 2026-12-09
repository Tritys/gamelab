/* Replaced by finalize-pwa.mjs after either build. */
const PREFIX = 'survival-clicker-' + new URL(self.registration.scope).pathname + '-';
const CACHE_NAME = PREFIX + '1.5.1-dfd3da2ade3e';
const SHELL = ["./icon.svg","./index.html","./manifest.webmanifest","./offline.html","./src/GameConfig.js","./src/core/AudioManager.js","./src/core/Campaign.js","./src/core/GameModel.js","./src/core/GameScene.js","./src/core/SaveManager.js","./src/core/SessionClock.js","./src/i18n/locale.js","./src/main.js","./src/platform/YandexPlatform.js","./src/platform/sdkTypes.js","./src/types.js","./src/ui/GameUI.js","./src/ui/Modal.js","./src/ui/ProductionTabs.js","./src/ui/domPatch.js","./src/ui/format.js","./styles.css","./vendor/PhaserRuntime.js","./vendor/phaser-0YPJO2g1.js"];
self.addEventListener('install', event => { event.waitUntil(!SHELL.length ? Promise.reject(new Error('Development build: offline cache disabled')) : caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL))); });
self.addEventListener('message', event => { if (event.data === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('activate', event => { event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE_NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch', event => {
  const req=event.request, url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope)||url.pathname.endsWith('/sdk.js'))return;
  // Immutable release assets: cache first to avoid mixing module versions mid-session.
  event.respondWith(caches.open(CACHE_NAME).then(async cache=>{
    const cached=await cache.match(req); if(cached)return cached;
    if(req.mode==='navigate'){ const entry=await cache.match('./index.html'); if(entry)return entry; }
    try {const response=await fetch(req);if(response.ok) await cache.put(req,response.clone());return response;}
    catch {return req.mode==='navigate' ? (await cache.match('./offline.html')||Response.error()) : Response.error();}
  }));
});
