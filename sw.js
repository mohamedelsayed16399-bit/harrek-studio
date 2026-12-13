/* حرّك — عامل خدمة للأوفلاين: بيخزّن الصفحة وملف تجميع الفيديو، ويشتغل من الكاش لو النت قطع */
const CACHE = 'harrek-v4';
const CORE = ['./', './index.html'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    for (const u of CORE) {
      try { await c.add(new Request(u, { cache: 'reload' })); } catch (err) { /* تجاهل */ }
    }
    try { await c.add(new Request('./mp4-muxer.v1.min.js', { cache: 'reload' })); } catch (err) { /* تجاهل */ }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const ks = await caches.keys();
    await Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  e.respondWith((async () => {
    const hit = await caches.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res && res.ok && res.type === 'basic') {
        const c = await caches.open(CACHE);
        c.put(req, res.clone());
      }
      return res;
    } catch (err) {
      const shell = await caches.match('./index.html', { ignoreSearch: true });
      if (shell) return shell;
      throw err;
    }
  })());
});
