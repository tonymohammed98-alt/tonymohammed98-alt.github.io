// Tamam v2 service worker: serve the app from the phone's cache first, refresh it in the background.
const CACHE = 'tamam2-v20';
const SHELL = ['./', './index.html', './styles.css?v=20', './app.js?v=20', './vendor/supabase.js?v=2.49.4', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  const font = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !font)) return; // data calls always go to the network
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: e.request.mode === 'navigate' });
    const net = fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; }).catch(() => hit || c.match('./index.html'));
    // Pages come from the network first when online, so a new version shows on the first open; files stay cache-first.
    if (e.request.mode === 'navigate') return net.then(r => r || hit).catch(() => hit);
    return hit || net;
  }));
});
