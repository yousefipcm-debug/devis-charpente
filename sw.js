// The newest page when there is internet, the last one kept when there is none (or after 4 seconds of waiting).
const CACHE = 'devis-charpente', FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  const key = r.mode === 'navigate' ? './' : r;
  const fresh = fetch(r.url, { cache: 'no-cache' }).then(async a => { if (a.ok) await (await caches.open(CACHE)).put(key, a.clone()); return a; });
  const kept = () => caches.open(CACHE).then(c => c.match(key));
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(Promise.race([fresh.then(a => a.ok ? a : kept().then(k => k || a)), new Promise(ok => setTimeout(ok, 4000)).then(kept).then(k => k || fresh)]).catch(async () => (await kept()) || Response.error()));
});
