// App offline bhi khule. Files badlo to version number badhao.
const CACHE = 'utsav-v1';
const FILES = ['./','index.html','styles.css','app.js','posters.js','ai-worker.js','manifest.webmanifest','vendor/lame.min.js','icons/icon-192.png','icons/icon-512.png','fonts/mukta-devanagari-400-normal.woff2','fonts/mukta-devanagari-700-normal.woff2','fonts/mukta-devanagari-800-normal.woff2','fonts/mukta-latin-400-normal.woff2','fonts/mukta-latin-700-normal.woff2','fonts/mukta-latin-800-normal.woff2','fonts/rozha-one-devanagari-400-normal.woff2','fonts/rozha-one-latin-400-normal.woff2',];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('utsav-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || (url.origin !== location.origin && url.hostname !== 'cdn.jsdelivr.net')) return;
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  })));
});
