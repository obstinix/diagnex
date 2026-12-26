const CACHE = 'diagnex-__VERSION__', FILES = ["__FILES__"];
self.addEventListener('install', (e) => e.waitUntil(fill().then(() => self.skipWaiting())));
// While a new version is being published, a server can answer with a page in place of a script. Keeping that would break the app
// until the next version, so anything unexpected stops the installation. The browser tries again on the next visit.
async function fill() {
  const got = await Promise.all(FILES.map(async (f) => { const r = await fetch(f, { cache: 'no-cache' }), page = (r.headers.get('content-type') ?? '').includes('text/html'); if (!r.ok || page !== (f === '/')) throw new Error(`Unexpected answer for ${f}`); return [f, r]; }));
  const c = await caches.open(CACHE); await Promise.all(got.map(([f, r]) => c.put(f, r)));
}
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // The page itself comes from the network when there is one, so medical updates arrive at once.
  if (e.request.mode === 'navigate') return e.respondWith(fetch(e.request).catch(() => caches.match('/', { ignoreVary: true })));
  e.respondWith(caches.match(e.request, { ignoreVary: true }).then((hit) => hit ?? fetch(e.request)));
});
