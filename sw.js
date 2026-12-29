'use strict';
const CACHE='snow-words-pwa-v1';
const BASE=new URL('./',self.location.href);
const FILES=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES.map(path=>new URL(path,BASE).href))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('snow-words-pwa-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==BASE.origin||!url.pathname.startsWith(BASE.pathname))return;
  if(request.mode==='navigate'){
    event.respondWith(fetch(request).then(async response=>{
      if(!response.ok)throw Error('Network unavailable');
      const cache=await caches.open(CACHE);await cache.put(new URL('./index.html',BASE).href,response.clone());return response;
    }).catch(()=>caches.open(CACHE).then(cache=>cache.match(new URL('./index.html',BASE).href))));
    return;
  }
  event.respondWith(caches.open(CACHE).then(async cache=>{
    const saved=await cache.match(request);if(saved)return saved;
    const response=await fetch(request);if(response.ok)await cache.put(request,response.clone());return response;
  }));
});
