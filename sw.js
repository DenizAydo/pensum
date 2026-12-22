/* Hält die Web-App offline bereit. Neue Fassungen gelten ab dem nächsten Öffnen. */
const CACHE = 'pensum-app-b0c265182856', FILES = ["./","manifest.webmanifest","icon-192.png","icon-512.png","icon-maskable.png","apple-touch-icon.png"];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  // Nur eigene alte Fassungen entfernen, die Adresse kann noch andere Seiten beherbergen.
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('pensum-app-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    return (e.request.mode === 'navigate' ? await c.match('./') : await c.match(e.request, { ignoreSearch: true })) || fetch(e.request);
  })());
});
