/* Service Worker - SMK Asajaya
 * Hanya cache "kulit" aplikasi (halaman pembungkus + ikon) supaya app
 * dibuka pantas & boleh dipasang. Data sebenar sentiasa diambil terus
 * dari Google Apps Script (tidak dicache) supaya maklumat sentiasa terkini.
 * Naikkan nombor versi bila fail di folder ini diubah.
 */
const CACHE = 'smka-shell-v10';
const SHELL = [
  './',
  './index.html',
  './app',
  './assets/shell/kit-ui.css?v=1',
  './assets/shell/shell.css?v=6',
  './assets/shell/kit-ui.js?v=1',
  './assets/shell/katalog.js?v=7',
  './assets/shell/shell.js?v=10',
  './assets/phosphor/regular.css',
  './assets/phosphor/fill.css',
  './assets/phosphor/Phosphor.woff2',
  './assets/phosphor/Phosphor-Fill.woff2',
  './sso-wrap.js?v=4',
  './offline.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // jangan sentuh Google/CDN

  if (req.mode === 'navigate') {
    // Rangkaian dahulu; jika luar talian, papar halaman offline
    e.respondWith(
      // Simpan setiap halaman di bawah laluannya sendiri (tanpa ?query) — sebelum ini setiap halaman
      // ditulis ganti ke index.html. Halaman Imbas Terus (/ed) kini boleh dibuka walaupun luar talian.
      fetch(req)
        .then((res) => { if (res.ok) { const k = url.pathname === '/' ? './index.html' : url.pathname, salin = res.clone(); caches.open(CACHE).then((c) => c.put(k, salin)); } return res; })
        .catch(() => caches.match(url.pathname === '/' ? './index.html' : url.pathname)
          .then((r) => r || caches.match('./index.html'))
          .then((r) => r || caches.match('./offline.html')))
    );
    return;
  }
  e.respondWith(caches.match(req).then((r) => r || fetch(req)));
});
