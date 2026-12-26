// Dax AI V10 service worker. Keep the app shell small and cache knowledge files
// individually as the encyclopedia/dictionary are opened, avoiding one huge
// addAll() operation that can fail on mobile browsers' cache quotas.
const CACHE = 'dax-ai-v11-2-independent-sentence-lab-v12-2026-12-27';
const SHELL = [
  '/', '/styles.css', '/offline.js', '/offline-tools.js', '/extra-tools.js',
  '/offline-hub.js', '/offline-language.js', '/packs/german.json',
  '/offline-study.js', '/online-advanced.js', '/mini-arcade.js',
  '/offline-live.js', '/thesaurus.json', '/formulas.json', '/app.js',
  '/v9-features.js', '/v11-features.json', '/v11.2-workflows.json', '/dax-self-awareness.json', '/v11-tools.js', '/tutor.js', '/ai-studio.js', '/image-creator.js', '/v114-features.js', '/file-editor.js', '/voice.js', '/manifest.webmanifest',
  '/icons/icon-192.png', '/icons/icon-512.png', '/encyclopedia-extra.json', '/offline-sentence-lab.json'
];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    for (const path of SHELL) {
      try {
        const response = await fetch(path, { credentials: 'same-origin' });
        if (response.ok && !response.redirected) await cache.put(path, response.clone());
      } catch (_) { /* continue; one optional asset must not block installation */ }
    }
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => (key.startsWith('dax-ai-v9-') || key.startsWith('dax-ai-v10-') || key.startsWith('dax-ai-v11-')) && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(request, { ignoreSearch: true });
    const network = fetch(request).then(response => {
      if (response.ok && !response.redirected && url.pathname !== '/login') {
        event.waitUntil(cache.put(request, response.clone()).catch(() => {}));
      }
      return response;
    });
    // When a saved copy exists, don't make a phone wait for a sleeping server.
    try {
      return await Promise.race([network, new Promise((_, reject) => setTimeout(() => reject(new Error('network-timeout')), cached ? 2800 : 25000))]);
    } catch (_) {
      if (cached) return cached;
      if (request.mode === 'navigate') return (await cache.match('/')) || Response.error();
      return Response.error();
    }
  })());
});
