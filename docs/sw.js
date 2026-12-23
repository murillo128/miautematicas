const prefix = 'miautematicas-' + self.registration.scope + '-';
const revision = '162d7529ed41bf4d';
const current = prefix + revision;
const files = ["app.js", "apple-touch-icon.png", "art/cats-blink.png", "art/cats-duo.png", "art/cats-extra-blink.png", "art/cats-extra-happy.png", "art/cats-extra-idle.png", "art/cats-happy.png", "art/cats-idle.png", "art/yarn-coral.png", "cat-assets.css", "cats.js", "fonts/Nunito-Bold.ttf", "fonts/Nunito-Regular.ttf", "fonts/OFL.txt", "icon-192.png", "icon-512.png", "index.html", "install.js", "privacy.js", "site.webmanifest", "sounds.js", "styles.css"];
const urls = new Set(files.map(f => new URL(f === 'index.html' ? './' : f,self.registration.scope).href));
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(current);
  try {
    // Keep an older HTTP/CDN entry out of the new offline bundle.
    await cache.addAll([...urls].map(url => new Request(url + '?v=' + revision, {cache:'reload',redirect:'error'})));
  } catch (error) {
    await caches.delete(current);
    throw error;
  }
  // Take over only after the entire new edition is available offline.
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (key.startsWith(prefix) && key !== current) await caches.delete(key);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = '';
  if (url.href === self.registration.scope + 'index.html') url.pathname = new URL(self.registration.scope).pathname;
  if (!urls.has(url.href)) return;
  event.respondWith(caches.open(current).then(cache => cache.match(url.href + '?v=' + revision))
    .then(response => response || fetch(event.request)));
});
