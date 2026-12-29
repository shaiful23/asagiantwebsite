/* Service Worker - SMK Asajaya
 * Hanya cache "kulit" aplikasi (halaman pembungkus + ikon) supaya app
 * dibuka pantas & boleh dipasang. Data sebenar sentiasa diambil terus
 * dari Google Apps Script (tidak dicache) supaya maklumat sentiasa terkini.
 * Naikkan nombor versi bila fail di folder ini diubah.
 */
const CACHE = 'smka-shell-v23';
const SHELL = [
  './',
  './index.html',
  './app',
  './assets/shell/kit-ui.css?v=1',
  './assets/shell/shell.css?v=10',
  './assets/shell/kit-ui.js?v=1',
  './assets/shell/katalog.js?v=13',
  './assets/shell/shell.js?v=21',
  // Imbasan QR e-Disiplin, e-Kehadiran dan e-Asrama: mesti lengkap supaya kamera berfungsi tanpa internet
  './ed',
  './e-disiplinqrscanner',
  './assets/imbas/giliran.js?v=3',
  './assets/imbas/imbas.css?v=1',
  './assets/imbas/html5-qrcode-2.3.8.min.js',
  './assets/imbas/ikon.woff2',
  './assets/imbas/lexend-latin.woff2',
  // e-Kehadiran kelas
  './hk',
  './kehadiranqrscanner',
  './assets/imbas/kelas-luar.js?v=3',
  './assets/imbas/kelas-luar.css?v=1',
  './assets/imbas/plus-jakarta-sans-latin.woff2',
  // e-Asrama
  './ea',
  './e-asramaqrscanner',
  './assets/imbas/asrama-luar.js?v=1',
  // Takwim baca sahaja
  './takwimsekolah',
  './takwimluar',
  './assets/takwim/takwim-luar.js?v=1',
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

// Kunci cache halaman: tanpa ?query dan tanpa .html (/ed.html dan /ed ialah halaman yang sama)
const kunciHalaman = (p) => { p = p.replace(/\.html$/, ''); return p === '/' || p === '/index' ? './index.html' : p; };
// WiFi ada tetapi internet mati: rangkaian boleh tergantung lama. Halaman ini guna salinan selepas 4 saat.
const SEGERA = /^\/(app|ed|e-disiplinqrscanner|hk|kehadiranqrscanner|ea|e-asramaqrscanner|takwimluar)$/;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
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
    // Rangkaian dahulu; jika luar talian (atau terlalu lambat untuk halaman SEGERA), papar salinan yang disimpan
    const k = kunciHalaman(url.pathname);
    let simpanan;
    const rangkaian = fetch(req).then((res) => {
      if (res.ok) { const salin = res.clone(); simpanan = caches.open(CACHE).then((c) => c.put(k, salin)); }
      return res;
    });
    e.waitUntil(rangkaian.then(() => simpanan).catch(() => {}));
    const sandaran = () => caches.match(k)
      .then((r) => r || caches.match('./index.html'))
      .then((r) => r || caches.match('./offline.html'));
    if (!SEGERA.test(k)) { e.respondWith(rangkaian.catch(sandaran)); return; }
    e.respondWith(new Promise((siap) => {
      const t = setTimeout(() => caches.match(k).then((r) => { if (r) siap(r); }), 4000);
      rangkaian.then((r) => { clearTimeout(t); siap(r); }, () => { clearTimeout(t); siap(sandaran()); });
    }));
    return;
  }
  e.respondWith(caches.match(req).then((r) => r || fetch(req)));
});
