/* حرّك — عامل خدمة للأوفلاين
   الصفحة نفسها: شبكة الأول (عشان التحديثات توصل على طول) والكاش احتياطي.
   الملفات التانية: الكاش الأول. */
const CACHE = 'harrek-v244';
const CORE = ['./render-worker.js', './worker-grade.js', './chars.js', './index.html', './app.css', './app-core.js', './app-scene.js', './app-anim.js', './app-export.js', './app-ui.js', './app-ui-inspector.js', './app-ui-media.js', './app-ui-share.js', './app-ui-events.js', './app-ui-extra.js', './mp4-muxer.v1.min.js', './bg-eg.js', './music.js', './episode.js', './kufi.js', './fonts2a.js', './fonts2b.js',
  './manifest.webmanifest', './bg-street-night.svg', './bg-room.svg'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    for (const u of CORE) {
      try {
        const res = await fetch(new Request(u, { cache: 'reload' }));
        /* منخزّنش رد فاضي — كان بيخلّي الموقع يفتح على ملفات 0 بايت */
        if (res && res.status === 200 && res.headers.get('content-length') !== '0') await c.put(u, res);
      } catch (err) { /* تجاهل */ }
    }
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

function isDoc(req, url) {
  if (req.mode === 'navigate') return true;
  if (/\.html?$/i.test(url.pathname)) return true;
  return /\/$/.test(url.pathname);
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  if (isDoc(req, url)) {
    e.respondWith((async () => {
      try {
        const res = await fetch(req, { cache: 'no-store' });
        if (res && res.ok) {
          const c = await caches.open(CACHE);
          c.put('./index.html', res.clone());
        }
        return res;
      } catch (err) {
        const hit = await caches.match('./index.html', { ignoreSearch: true });
        if (hit && hit.headers.get('content-length') !== '0') return hit;
        throw err;
      }
    })());
    return;
  }

  /* ملفات الكود: شبكة الأول — عشان التحديث يوصل من غير ما المستخدم يعمل refresh مرتين.
     لو مفيش نت، الكاش الاحتياطي بيشتغل زي الأول. */
  const isCode = /\.(js|css)$/i.test(url.pathname);
  if (isCode) {
    e.respondWith((async () => {
      try {
        const res = await fetch(req, { cache: 'no-store' });
        if (res && res.ok && res.type === 'basic') {
          const c = await caches.open(CACHE);
          c.put(req, res.clone());
        }
        return res;
      } catch (err) {
        const hit = await caches.match(req, { ignoreSearch: true });
        if (hit && hit.headers.get('content-length') !== '0') return hit;
        throw err;
      }
    })());
    return;
  }

  e.respondWith((async () => {
    const hit = await caches.match(req, { ignoreSearch: true });
    /* الرد الفاضي مش نسخة صالحة — بنروح للشبكة بدل ما نسلّم ملف فاضي */
    if (hit && hit.headers.get('content-length') !== '0') return hit;
    const res = await fetch(req);
    if (res && res.ok && res.type === 'basic') {
      const c = await caches.open(CACHE);
      c.put(req, res.clone());
    }
    return res;
  })());
});
