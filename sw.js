// Offline support. Online: always checks for the newest files first (so updates show up on the next launch).
// Offline: falls back to the saved copy.
const CACHE = 'daily-v5';
const ASSETS = ['./', 'index.html', 'OverusedGrotesk-Roman.woff2', 'manifest.webmanifest',
                'apple-touch-icon.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => Promise.all(ASSETS.map(a => fetch(a, { cache: 'reload' }).then(r => c.put(a, r)))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req.url, { cache: 'no-cache' }).then(r => {
      if (r && r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req.url, copy)); }
      return r;
    }).catch(() => caches.match(req.url, { ignoreSearch: true }).then(hit => hit || caches.match('index.html')))
  );
});
