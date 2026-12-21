const CACHE = 'pulse-core-os-v2';
const ASSETS = ['./', './index.html', './app/', './app/index.html', './styles.css', './pulse.js', './pulse.json', './manifest.webmanifest', './icons/pulse-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png', './widgets/pulse-small-widget.js', './widgets/pulse-medium-widget.js', './widgets/pulse-large-widget.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)).catch(()=>{}); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(m => m || caches.match('./app/index.html'))));
});
