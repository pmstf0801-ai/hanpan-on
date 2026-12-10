/* 한판 ON 오프라인 지원: 온라인이면 항상 새 index.html 을 받고, 끊겼을 때만 저장본을 쓴다. */
const CACHE = 'hanpan-on-v0.7.0';
const FILES = ['./index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  if (e.request.mode === 'navigate' || u.pathname.endsWith('/index.html') || u.pathname.endsWith('/')) {
    e.respondWith((async () => { const c = await caches.open(CACHE); try { const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 3500);
      const r = await fetch('./index.html', { cache: 'no-store', signal: ctl.signal }); clearTimeout(t); if (!r.ok) throw 0; c.put('./index.html', r.clone()); return r; }
      catch (x) { return (await c.match('./index.html')) || Response.error(); } })());
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(h => h || fetch(e.request)));
});
