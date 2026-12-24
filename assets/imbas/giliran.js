/* =========================================================================
   Baris gilir imbasan luar talian. Lalai: e-Disiplin (ed.html dan e-disiplinqrscanner.html).
   e-Kehadiran kelas menggunakannya melalui kelas-luar.js dengan opsyen hantarApa, teks, fail, sedia, kekal dan buka.
   e-Asrama menggunakannya melalui asrama-luar.js dengan opsyen hantarApa, teks, fail dan kekal.
   Peraturan:
   - Setiap imbasan disimpan dalam telefon DAHULU, kemudian dihantar.
   - Imbasan hanya dipadam selepas pelayan mengesahkan ia diterima.
   - Ralat sementara dicuba semula; ralat kekal masuk senarai "Perlu semakan".
   - Yang disimpan hanya kod QR, masa dan nama guru pengimbas; bukan nama atau No. KP murid.
   Entri: { id, kod, masa (ISO), hari, oleh, cuba, sebab }  (sebab = perlu semakan)
   e-Kehadiran menambah: { nama, data, simpan, belum }  (belum = kelas dan masa sahaja, murid belum ditanda)
   e-Asrama menambah: { jenis }  (CheckOut = pulang, CheckIn = kembali)
   ========================================================================= */
window.GiliranImbas = function (opsyen) {
  'use strict';
  var K = opsyen.kunci, KP = K + '_putus', HARI = 14, HAD_CUBA = 5;
  var menyegerak = false, mati = '', gagal = 0, cubaSemula = 0, terbang = {};
  var T = { benda: 'imbasan', tolak: 'Imbasan ini tidak diterima. Semak kad murid, kemudian cuba semula atau padam.', padam: 'Padam imbasan ini? Kehadiran murid ini tidak akan direkod.',
    lama: 'Rekod kehadiran murid ini secara manual jika perlu.', daftar: 'Daftar semula melalui e-Disiplin › Kamera telefon.', tiket: 'Tutup halaman ini dan buka semula Mula imbas dari e-Disiplin.', tajuk: function (x) { return 'Kod ' + x.kod; } };
  Object.keys(opsyen.teks || {}).forEach(function (k) { T[k] = opsyen.teks[k]; });
  var hantarApa = opsyen.hantarApa || function (x) { return ['catatKehadiran', { kod: x.kod, masa: x.masa, tk: new Date().toISOString() }]; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var nama = function (s) { return String(s || '').toUpperCase().replace(/\s+/g, ' ').trim(); };
  var saya = function () { return nama(opsyen.nama && opsyen.nama()); };
  var ubah = function () { if (opsyen.ubah) opsyen.ubah(); };

  // ---- simpanan
  function baca() { try { var a = JSON.parse(localStorage.getItem(K) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function tulis(a) {                                                   // true hanya jika benar-benar tersimpan
    var s = JSON.stringify(a);
    try { localStorage.setItem(K, s); return localStorage.getItem(K) === s; } catch (e) { return false; }
  }
  function kemas(id, fn) { var a = baca(); a.forEach(function (x) { if (x.id === id) fn(x); }); return tulis(a); }
  function buang(id) { return tulis(baca().filter(function (x) { return x.id !== id; })); }
  var z = function (n) { return String(n).padStart(2, '0'); };
  var hari = function (d) { return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); };

  // hasil.status: 'baru' | 'ada' (murid sama, hari sama, belum dihantar) | 'gagal' (telefon tidak boleh menyimpan)
  // lagi (pilihan): medan tambahan; entri sebegini sentiasa disimpan berasingan
  function tambah(kod, lagi) {
    var d = new Date(), h = hari(d), a = baca();
    var ada = !lagi && a.filter(function (x) { return x.kod === kod && x.hari === h && !x.sebab; })[0];
    if (ada) return { status: 'ada', x: ada };
    var x = { id: d.getTime().toString(36) + Math.random().toString(36).slice(2, 6), kod: kod, masa: d.toISOString(), hari: h, oleh: saya() };
    if (lagi) Object.keys(lagi).forEach(function (k) { x[k] = lagi[k]; });
    a.push(x);
    return { status: tulis(a) ? 'baru' : 'gagal', x: x };
  }

  // ---- kumpulan
  var orangLain = function (x) { return !!(x.oleh && saya() && nama(x.oleh) !== saya()); };
  var tertangguh = function () { return baca().filter(function (x) { return !x.sebab && !x.belum && !orangLain(x); }); };
  var belum = function () { return baca().filter(function (x) { return x.belum && !x.sebab && !orangLain(x); }); };
  var lain = function () { return baca().filter(function (x) { return !x.sebab && orangLain(x); }); };
  var semakan = function () { return baca().filter(function (x) { return x.sebab; }); };

  // ---- talian. navigator.onLine kekal true bila WiFi ada tetapi internet mati, jadi kegagalan sebenar diingat sebentar.
  function putus(ya) { try { ya ? localStorage.setItem(KP, String(Date.now())) : localStorage.removeItem(KP); } catch (e) {} }
  function talianBaik() { if (!navigator.onLine) return false; var t = 0; try { t = Number(localStorage.getItem(KP)) || 0; } catch (e) {} return !(t && Math.abs(Date.now() - t) < 30000); }

  function jenis(r) {
    if (r && r.success) return 'OK';
    if (r && r.kod && /^(SIBUK|PERANTI|TIKET|TOLAK)$/.test(r.kod)) return r.kod;
    var m = String((r && r.message) || '');                             // pelayan versi lama: tiada kod
    if (/PERANTI TIDAK BERDAFTAR|DIBATALKAN/i.test(m)) return 'PERANTI';
    if (/TIKET|SESI|LOG MASUK/i.test(m)) return 'TIKET';
    if (/KOD QR TIDAK SAH|DINYAHAKTIFKAN|MASA IMBASAN/i.test(m)) return 'TOLAK';
    if (/lock timeout|holding the lock|too many|simultaneous|timed out|try again|server error/i.test(m)) return 'SIBUK';
    return 'LAIN';
  }

  // Hantar satu entri. Menyelesaikan { jenis, r }; jenis PUTUS jika pelayan tidak dapat dihubungi.
  function hantar(x) {
    if (terbang[x.id]) return terbang[x.id];
    var apa = hantarApa(x);
    var janji = opsyen.api(apa[0], apa[1], opsyen.tamat || 15000).then(function (r) {
      putus(false);
      var j = jenis(r); mati = '';
      var kekal = j === 'OK' && opsyen.kekal && opsyen.kekal(r);          // diterima tetapi guru perlu tahu sesuatu
      if (kekal) kemas(x.id, function (y) { y.sebab = kekal; });
      else if (j === 'OK') buang(x.id);
      else if (j === 'TOLAK') kemas(x.id, function (y) { y.sebab = r.message || 'Ditolak oleh pelayan.'; });
      else if (j === 'PERANTI' || j === 'TIKET') mati = j;
      else if (j === 'LAIN') kemas(x.id, function (y) { y.cuba = (y.cuba || 0) + 1; if (y.cuba >= HAD_CUBA) y.sebab = (r && r.message) || 'Pelayan tidak dapat memproses imbasan ini.'; });
      return { jenis: j, r: r || {} };
    }, function () { putus(true); return { jenis: 'PUTUS', r: {} }; }).then(function (h) { delete terbang[x.id]; ubah(); return h; });
    terbang[x.id] = janji;
    return janji;
  }

  // Hantar semua yang tertangguh, satu demi satu. Menyelesaikan bilangan yang berjaya.
  async function segerak(paksa) {
    if (menyegerak || !navigator.onLine) return 0;
    if (!paksa && (mati || Date.now() < cubaSemula)) return 0;
    var had = Date.now() - HARI * 86400000, n = 0;
    tertangguh().concat(belum()).forEach(function (x) { if (!(Date.parse(x.masa) >= had)) kemas(x.id, function (y) { y.sebab = 'Melebihi ' + HARI + ' hari. ' + T.lama; }); });
    var q = tertangguh(); if (!q.length) { ubah(); return 0; }
    menyegerak = true; ubah();
    try {
      for (var i = 0; i < q.length; i++) {
        if (terbang[q[i].id]) continue;                                 // sedang dihantar oleh imbasan terus
        if (!baca().some(function (y) { return y.id === q[i].id; })) continue;   // tab lain sudah menghantarnya
        var h = await hantar(q[i]);
        if (h.jenis === 'OK') { n++; gagal = 0; cubaSemula = 0; if (opsyen.berjaya) opsyen.berjaya(q[i], h.r); continue; }
        if (h.jenis === 'TOLAK') { if (opsyen.ditolak) opsyen.ditolak(q[i], h.r); continue; }
        gagal++; cubaSemula = Date.now() + Math.min(120000, 5000 * Math.pow(2, gagal - 1)) + Math.random() * 3000;
        if (h.jenis !== 'LAIN') break;                                  // talian, pelayan sibuk atau pendaftaran: berhenti dahulu
      }
    } finally { menyegerak = false; ubah(); }
    return n;
  }

  // ---- paparan: tertangguh, milik guru lain, perlu semakan
  function papar(el) {
    if (!el) return;
    var t = tertangguh(), l = lain(), s = semakan(), bl = belum(), h = '', on = navigator.onLine;
    if (t.length && mati) h += '<div class="luar bad"><span class="ms">lock_clock</span><div class="grow"><b>' + t.length + ' ' + T.benda + ' belum dihantar</b>' + (mati === 'PERANTI'
      ? 'Telefon ini tidak lagi berdaftar. ' + T.daftar : 'Tiket pengimbas telah tamat. ' + T.tiket) + ' Data kekal dalam telefon dan dihantar selepas itu.</div></div>';
    else if (t.length) h += '<div class="luar"><span class="ms">' + (on ? 'cloud_upload' : 'cloud_off') + '</span><div class="grow"><b>' + t.length + ' ' + T.benda + ' disimpan, belum disahkan</b>' +
      (on ? 'Dihantar sendiri selagi halaman ini terbuka.' : 'Tiada internet. Buka semula halaman ini bila internet pulih.') + '</div><button type="button" data-gl="hantar"' + (on && !menyegerak ? '' : ' disabled') + '>' + (menyegerak ? 'Menghantar…' : 'Hantar sekarang') + '</button></div>';
    if (l.length) h += '<div class="luar"><span class="ms">info</span><div class="grow"><b>' + l.length + ' ' + T.benda + ' oleh ' + esc(l[0].oleh) + '</b>Belum dihantar kerana telefon ini kini digunakan oleh guru lain.</div><button type="button" data-gl="ambil">Hantar atas nama saya</button></div>';
    var masaTeks = function (x) { var d = new Date(x.masa); return isNaN(d) ? '' : d.toLocaleDateString('ms-MY', { day: 'numeric', month: 'short' }) + ', ' + z(d.getHours()) + ':' + z(d.getMinutes()); };
    var butang = function (g, x, n, c) { return '<button type="button"' + (c ? ' class="' + c + '"' : '') + ' data-gl="' + g + '" data-id="' + esc(x.id) + '">' + n + '</button>'; };
    if (bl.length) h += '<section class="gl-semak"><h2><span class="ms">schedule</span>Perlu dilengkapkan (' + bl.length + ')</h2><p>Kelas dan masa sudah disimpan, tetapi murid belum ditanda. Lengkapkan bila ada internet.</p>' + bl.map(function (x) {
      return '<div class="gl-x"><b>' + esc(T.tajuk(x)) + '</b><small>' + esc(masaTeks(x)) + '</small><div>' + butang('buka', x, 'Lengkapkan') + butang('padam', x, 'Padam', 'buang') + '</div></div>'; }).join('') + '</section>';
    if (s.length) h += '<section class="gl-semak"><h2><span class="ms">warning</span>Perlu semakan (' + s.length + ')</h2><p>' + T.tolak + '</p>' + s.map(function (x) {
      return '<div class="gl-x"><b>' + esc(T.tajuk(x)) + '</b><small>' + esc(masaTeks(x)) + ' · ' + esc(x.sebab) + '</small><div>' + (opsyen.buka ? butang('buka', x, 'Buka borang') : butang('semula', x, 'Cuba semula')) + butang('padam', x, 'Padam', 'buang') + '</div></div>'; }).join('') + '</section>';
    if (el.__gl !== h) { el.__gl = h; el.innerHTML = h; }
    el.hidden = !h;
    el.onclick = function (e) {
      var b = e.target.closest('[data-gl]'); if (!b) return; var id = b.dataset.id;
      if (b.dataset.gl === 'hantar') { mati = ''; segerak(true); }
      if (b.dataset.gl === 'ambil') { var a = baca(), me = saya(); a.forEach(function (x) { if (!x.sebab && orangLain(x)) x.oleh = me; }); tulis(a); ubah(); segerak(true); }
      if (b.dataset.gl === 'buka') opsyen.buka(baca().filter(function (x) { return x.id === id; })[0]);
      if (b.dataset.gl === 'semula') { kemas(id, function (x) { delete x.sebab; x.cuba = 0; }); ubah(); segerak(true); }
      if (b.dataset.gl === 'padam' && confirm(T.padam)) { buang(id); ubah(); }
    };
  }

  // ---- "Sedia offline": semua fail pengimbas sudah ada dalam telefon
  async function sediaOffline() {
    try {
      if (!('caches' in window) || !navigator.serviceWorker || !navigator.serviceWorker.controller) return false;
      var perlu = opsyen.fail || ['/ed', '/e-disiplinqrscanner', '/assets/imbas/giliran.js?v=3', '/assets/imbas/imbas.css?v=1', '/assets/imbas/html5-qrcode-2.3.8.min.js', '/assets/imbas/ikon.woff2'];
      var ada = await Promise.all(perlu.map(function (u) { return caches.match(u); }));
      return ada.every(Boolean);
    } catch (e) { return false; }
  }
  async function paparSedia(el) {
    if (!el) return;
    var ya = await sediaOffline(), lagi = ya && opsyen.sedia ? opsyen.sedia() : null;   // opsyen.sedia: { ya, teks }
    if (lagi) ya = lagi.ya;
    el.className = 'gl-sedia ' + (ya ? 'ya' : 'tidak');
    el.innerHTML = '<span class="ms">' + (ya ? 'cloud_done' : 'cloud_off') + '</span>' + (lagi ? esc(lagi.teks) : ya ? 'Sedia offline' : 'Belum sedia offline. Biarkan halaman ini terbuka sebentar dengan internet.');
    el.hidden = false;
  }

  // ---- automatik
  function mula() {
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
    window.addEventListener('online', function () { putus(false); cubaSemula = Date.now() + Math.random() * 8000; ubah(); });   // jarakkan telefon supaya tidak serentak
    window.addEventListener('offline', ubah);
    window.addEventListener('storage', function (e) { if (e.key === K) ubah(); });
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') segerak(); });
    setInterval(function () { if (tertangguh().length) segerak(); }, 5000);
    if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('controllerchange', ubah);
    ubah(); setTimeout(segerak, 800);
  }

  return { tambah: tambah, buang: buang, hantar: hantar, segerak: segerak, talianBaik: talianBaik, tertangguh: tertangguh, semua: baca, putus: putus, papar: papar, paparSedia: paparSedia, mula: mula };
};
// Tunggu janji paling lama ms; menyelesaikan null jika belum siap (penghantaran diteruskan di latar).
window.GiliranImbas.tunggu = function (janji, ms) { return Promise.race([janji, new Promise(function (ok) { setTimeout(function () { ok(null); }, ms); })]); };
