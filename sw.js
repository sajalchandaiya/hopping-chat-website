/* Offline cache: after one visit the site opens with no internet, like the app.
 * Pages: network first, the saved copy when offline. Everything else: the saved
 * copy at once, refreshed in the background. The deploy stamps VERSION, so each
 * release starts a clean cache.
 */
const VERSION = '__VERSION__';
const CACHE = 'hc-' + VERSION;
const CORE = [
  './', 'index.html', 'styles.css', 'main.js', 'assets/world.js', 'assets/page.js', 'assets/badges.js',
  'play.html', 'assets/play.js', 'plan.html', 'assets/plan.js', 'blog/', 'blog/hi/', 'blog/index.html', 'blog/hi/index.html',
  'privacy.html', 'credits.html', '404.html', 'assets/icon-192.png', 'assets/favicon-32.png',
  'assets/fonts/SpaceGrotesk-700-latin.woff2',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(CORE.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('hc-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { const copy = r.clone(); if (r.ok) caches.open(CACHE).then(c => c.put(req, copy)); return r; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.open(CACHE).then(c => c.match(req, { ignoreSearch: true }).then(hit => {
    const net = fetch(req).then(r => { if (r.ok && r.type === 'basic') c.put(req, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  })));
});
