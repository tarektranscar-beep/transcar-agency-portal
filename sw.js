const CACHE_NAME='tc-agency-shell-v6';
const SHELL_URLS=['/','/index.html'];
const CDN_HOSTS=new Set(['esm.sh','cdn.jsdelivr.net','unpkg.com']);
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE_NAME);
  for(const url of SHELL_URLS){try{const response=await fetch(url,{cache:'reload'});if(response.ok)await cache.put(url,response)}catch(e){}}
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(key=>key.startsWith('tc-agency-shell-')&&key!==CACHE_NAME).map(key=>caches.delete(key)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  if(url.origin===self.location.origin){
    if(request.mode==='navigate'){
      event.respondWith((async()=>{
        try{const response=await fetch(request);if(response.ok){const cache=await caches.open(CACHE_NAME);await cache.put('/',response.clone())}return response}
        catch(e){const cache=await caches.open(CACHE_NAME);return (await cache.match(request))||(await cache.match('/'))||(await cache.match('/index.html'))||Response.error()}
      })());
      return;
    }
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE_NAME),cached=await cache.match(request);
      if(cached)return cached;
      try{const response=await fetch(request);if(response.ok)await cache.put(request,response.clone());return response}catch(e){return cached||Response.error()}
    })());
    return;
  }
  if(CDN_HOSTS.has(url.hostname)){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE_NAME),cached=await cache.match(request);
      if(cached)return cached;
      try{const response=await fetch(request);if(response.ok&&response.type!=='opaque')await cache.put(request,response.clone());return response}catch(e){return cached||Response.error()}
    })());
  }
});
