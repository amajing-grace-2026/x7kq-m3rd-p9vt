// Service worker "Seberapa Entrepreneur kamu?" — jaringan dulu, cache cadangan saat offline.
// Naikkan CACHE setiap rilis.
const CACHE = 'entrepreneur-quiz-v10';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './favicon-32.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  // Cache Storage dipakai bersama semua aplikasi di origin ini: hapus hanya cache lama milik sendiri
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => /^entrepreneur-quiz-v\d+$/.test(k) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.url.split('?')[0].endsWith('.mp4')) return; // video banner langsung dari jaringan (Safari perlu Range)
  if (req.method !== 'GET') return;
  e.respondWith(fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: true, cacheName: CACHE })
    .then(hit => hit || (req.mode === 'navigate' ? caches.match('./index.html', { cacheName: CACHE }) : Response.error()))));
});
