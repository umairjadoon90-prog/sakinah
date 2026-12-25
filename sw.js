// Keeps the whole app on the phone, so it opens without internet. Recitation still streams.
const VERSION = 'sakinah-e63424b3dce2', FILES = ["./", "app.js", "icon-180.png", "icon-192.png", "icon-512.png", "manifest.webmanifest", "media/AmiriQuran.ttf", "media/Cormorant.ttf", "media/Nastaliq.ttf", "media/rain.wav", "media/river.wav", "media/sea.wav", "media/wind.wav"];
self.addEventListener('install', (e) => e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('sakinah-') && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const { request: r } = e;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const hit = await caches.match(r.mode === 'navigate' ? './' : r.url, { ignoreSearch: true, cacheName: VERSION });
    if (!hit) return fetch(r);
    const range = /bytes=(\d+)-(\d*)/.exec(r.headers.get('range') || '');
    if (!range) return hit;
    // Safari plays sound only from partial (206) answers.
    const body = await hit.arrayBuffer(), from = +range[1], to = range[2] ? Math.min(+range[2], body.byteLength - 1) : body.byteLength - 1;
    if (from > to) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${body.byteLength}` } });
    return new Response(body.slice(from, to + 1), { status: 206, headers: { 'Content-Type': hit.headers.get('Content-Type') || 'audio/wav', 'Content-Range': `bytes ${from}-${to}/${body.byteLength}`, 'Content-Length': String(to - from + 1), 'Accept-Ranges': 'bytes' } });
  })());
});
