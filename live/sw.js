// INOVEX Live Translation - service worker.
// 1) Saves the app so it opens fast and installs to the home screen.
// 2) Adds the two security headers GitHub Pages can't send. They let the translator use all of the
//    phone's processor cores (without them it runs on one core, several times slower).
// The AI models themselves are saved by the AI library in the browser's cache, not here.
const CACHE = 'ilt-v2';
const SHELL = ['./', 'index.html', 'trainer.html', 'watch.html', 'css/app.css', 'js/common.js', 'js/trainer.js',
  'js/watch.js', 'js/audio.js', 'js/worker.js', 'js/capture-worklet.js', 'js/coi.js', 'glossary.json',
  'manifest.webmanifest', 'img/logo.png', 'img/icon-512.png', 'img/apple-touch-icon.png', 'img/favicon-32.png',
  'samples/speedtest_ar.mp3'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('ilt-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

function isolate(res) {
  if (!res || res.status === 0 || res.type === 'opaque' || res.type === 'opaqueredirect') return res;
  const h = new Headers(res.headers);
  h.set('Cross-Origin-Embedder-Policy', 'require-corp');
  h.set('Cross-Origin-Opener-Policy', 'same-origin');
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // App files: newest from the network, saved copy when offline.
    e.respondWith((async () => {
      try {
        const res = await fetch(req, { cache: 'no-cache' });  // always check for a newer version
        if (res.ok) { const c = await caches.open(CACHE); c.put(req, res.clone()); }
        return isolate(res);
      } catch {
        const hit = await caches.match(req, { ignoreSearch: true });
        return isolate(hit || Response.error());
      }
    })());
  } else if (url.hostname === 'cdn.jsdelivr.net') {
    // Libraries (fixed versions): saved copy first.
    e.respondWith((async () => {
      const hit = await caches.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok && res.type !== 'opaque') { const c = await caches.open(CACHE); c.put(req, res.clone()); }
      return res;
    })());
  }
});
