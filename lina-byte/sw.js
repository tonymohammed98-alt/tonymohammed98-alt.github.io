// Serves the game from the phone once every file is there; until then it stays out of the way.
const C='lina-byte',S=self.registration.scope;let list=null,at=0;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
// one page load, one version: the list is read again only when a page is opened
const active=async fresh=>{if(!list||fresh){const c=await caches.open(C);if(fresh){const n=await c.match(S+'__next');if(n){await c.put(S+'__active',n);await c.delete(S+'__next')}}const r=await c.match(S+'__active');list=r?await r.json():null}return list};
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||!q.url.startsWith(S))return;const u=new URL(q.url);
  if(u.searchParams.has('net')){u.searchParams.delete('net');e.respondWith(fetch(u.href,{cache:q.cache==='default'?'no-cache':q.cache}));return}
  let p=decodeURIComponent(u.href.slice(S.length).split(/[?#]/)[0]);const nav=q.mode==='navigate';if(nav&&(p===''||p==='index.html'))p='index.html';
  e.respondWith((async()=>{const l=await active(nav),f=l?.f[p];if(f){const r=await(await caches.open(C)).match(S+p+'?h='+f[0]);if(r)return r}return fetch(q)})())});
