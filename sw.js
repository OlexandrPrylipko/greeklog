// GreekLOG service worker — bump VERSION on every release
const VERSION = '0.2.9';
const CACHE = 'greeklog-' + VERSION;
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-64.png', './icon-180.png', './icon-192.png', './icon-512.png', './onb-1-l.webp', './onb-1-d.webp', './onb-2-l.webp', './onb-2-d.webp', './onb-3-l.webp', './onb-3-d.webp', './onb-4-l.webp', './onb-4-d.webp'];
const LIB = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2/dist/umd/supabase.js';
const CDN = ['cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com']; // бібліотека синхронізації і шрифт — у кеш, щоб працювало офлайн

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL).then(() => c.add(LIB).catch(() => {}))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (CDN.includes(u.hostname)) { // спершу кеш, у фоні оновлюємо
    e.respondWith(caches.open(CACHE).then(c => c.match(req).then(hit => {
      const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }).catch(() => hit || Response.error());
      return hit || net;
    })));
    return;
  }
  if (u.origin !== location.origin) return; // Google Sheets, Supabase API — завжди з мережі
  if (u.pathname.endsWith('/version.json')) return; // номер версії — завжди з мережі, не кешуємо
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put('./index.html', c)); return r; }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); return r; })));
});
