// Lets the app open quickly and install to the home screen.
// Only the app's own files are cached; your data always comes live from Supabase.
const CACHE = 'tracker-v19';
const FILES = [
  './',
  'index.html',
  'sprites.js',
  'config.js',
  'manifest.webmanifest',
  'icons/icon-192.png?v=orange1',
  'icons/icon-512.png?v=orange1',
  'icons/apple-touch-icon.png?v=orange1',
  'icons/icon-maskable-512.png?v=orange1'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => /^tracker-v\d+$/.test(k) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Cache the public app shell only. Local artwork and reviews stay out of the cache.
const shell = new Set(FILES.map(file => new URL(file, self.location.href).href));

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !shell.has(request.url)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request);
      if (response.ok) {
        await cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    } catch (error) {
      const cached = await cache.match(request);
      if (cached) return cached;
      throw error;
    }
  })());
});
