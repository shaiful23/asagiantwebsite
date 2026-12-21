/* Shell aplikasi SMK Asajaya (/app)
 * - Skrin: Utama (laman web rasmi), Aplikasi (pelancar sistem), Imbas (QR/OMR), Lagi (pasang, pentadbir).
 * - Sistem dibuka dalam "lapisan" (iframe halaman pembungkus smkasajaya.my/<halaman>). Halaman pembungkus
 *   itu sendiri memuatkan sistem Apps Script dan mengendalikan log masuk SSO seperti biasa.
 * - Shell tidak menyimpan atau membaca sebarang data murid/staf. Storan tempatan hanya menyimpan
 *   senarai laluan halaman yang baru dibuka (contoh "/teachin").
 */
(function () {
  'use strict';
  var VERSI = '1.0 (Dis 2026)';
  var KATALOG = window.SMKA_KATALOG || [], KATEGORI = window.SMKA_KATEGORI || [];
  var KUNCI_TERKINI = 'smka-app-terkini';
  var $ = function (id) { return document.getElementById(id); };
  var dipasang = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  var ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  var cariItem = function (p) {
    var k = String(p || '').split('?')[0].replace(/\.html$/i, '');
    for (var i = 0; i < KATALOG.length; i++) if (KATALOG[i].p === k && KATALOG[i].k !== 'imbas-sistem') return KATALOG[i];
    return null;
  };
  var ikon = function (nama, warna, tag) {
    var s = document.createElement(tag || 'span'); s.className = 'ikon-apl ' + (warna || 'biru');
    var i = document.createElement('i'); i.className = 'ph-fill ph-' + nama; s.appendChild(i); return s;
  };

  /* ================= Skrin ================= */
  var SUBTAJUK = { 'skrin-aplikasi': 'Aplikasi sekolah', 'skrin-imbas': 'Imbas QR & OMR', 'skrin-lagi': 'Tetapan & pautan' };
  var HASH = { 'skrin-utama': '', 'skrin-aplikasi': '#aplikasi', 'skrin-imbas': '#imbas', 'skrin-lagi': '#lagi' };
  function tukar(id) {
    if (!$(id)) id = 'skrin-utama';
    document.body.classList.toggle('di-utama', id === 'skrin-utama');
    KitUI.tukarSkrin(id);
    if (SUBTAJUK[id]) $('subtajuk').textContent = SUBTAJUK[id];
    if (id === 'skrin-aplikasi') $('seksyenTerkini').hidden = !!$('cari').value || !binaTerkini();
    semakTalian();
    try { history.replaceState(history.state, '', location.pathname + location.search + HASH[id]); } catch (e) { }
  }
  document.querySelectorAll('.ma-nav-item[data-skrin]').forEach(function (b) {
    b.addEventListener('click', function () {
      var id = b.getAttribute('data-skrin');
      if (!$('lapisan').hidden) tutupLapisan(true);
      tukar(id);
    });
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-ke]');
    if (a) { e.preventDefault(); tukar(a.getAttribute('data-ke')); }
    var b = e.target.closest && e.target.closest('[data-buka]');
    if (b) { e.preventDefault(); bukaSistem(b.getAttribute('data-buka')); }
  });

  /* ================= Aplikasi ================= */
  var kategoriAktif = (KATEGORI[0] || {}).k || 'murid';
  var KAT_PAPAR = KATEGORI.map(function (c) { return c.k; }).concat(['imbas']);
  function kadApl(it, kelasTambahan) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'kad-apl ' + (kelasTambahan || '');
    b.setAttribute('data-buka', it.p);
    b.appendChild(ikon(it.i, it.w));
    var t = document.createElement('div');
    var n = document.createElement('b'); n.textContent = it.n; t.appendChild(n);
    var d = document.createElement('small'); d.textContent = it.d; t.appendChild(d);
    b.appendChild(t);
    return b;
  }
  function binaCip() {
    var w = $('cipKategori'); w.textContent = '';
    w.hidden = KATEGORI.length < 2;
    KATEGORI.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'ma-cip' + (c.k === kategoriAktif ? ' aktif' : '');
      b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', c.k === kategoriAktif ? 'true' : 'false');
      var i = document.createElement('i'); i.className = 'ph ph-' + c.i; b.appendChild(i);
      b.appendChild(document.createTextNode(c.n));
      b.addEventListener('click', function () { kategoriAktif = c.k; binaCip(); binaSenarai(); });
      w.appendChild(b);
    });
  }
  function normal(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
  function binaSenarai() {
    var q = normal($('cari').value), w = $('senaraiAplikasi'), ada = 0;
    w.textContent = '';
    var kats = KATEGORI.length < 2 ? KATEGORI : KATEGORI.filter(function (c) { return c.k === kategoriAktif; });
    // Carian juga merangkumi halaman Imbas
    if (q) kats = kats.concat([{ k: 'imbas', n: 'Imbas', i: 'qr-code' }]);
    kats.forEach(function (c) {
      var item = KATALOG.filter(function (it) {
        return it.k === c.k && (!q || normal(it.n + ' ' + it.d + ' ' + it.p).indexOf(q) >= 0);
      });
      if (!item.length) return;
      ada += item.length;
      var s = document.createElement('div'); s.className = 'kumpulan';
      var h = document.createElement('div'); h.className = 'ma-seksyen-kepala';
      var h2 = document.createElement('h2'); var hi = document.createElement('i'); hi.className = 'ph ph-' + c.i; h2.appendChild(hi);
      h2.appendChild(document.createTextNode(c.n)); h.appendChild(h2);
      var p = document.createElement('p'); p.textContent = item.length + ' sistem'; h.appendChild(p);
      s.appendChild(h);
      var g = document.createElement('div'); g.className = 'grid-apl';
      item.forEach(function (it) { g.appendChild(kadApl(it)); });
      s.appendChild(g); w.appendChild(s);
    });
    $('kosongCari').hidden = ada > 0;
    $('seksyenTerkini').hidden = !!q || !binaTerkini();
  }
  $('cari').addEventListener('input', binaSenarai);

  function bacaTerkini() { try { var a = JSON.parse(localStorage.getItem(KUNCI_TERKINI) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function catatTerkini(p) {
    if (!cariItem(p)) return;
    var a = bacaTerkini().filter(function (x) { return x !== p; }); a.unshift(p);
    try { localStorage.setItem(KUNCI_TERKINI, JSON.stringify(a.slice(0, 8))); } catch (e) { }
  }
  function binaTerkini() {
    var w = $('senaraiTerkini'); w.textContent = '';
    var a = bacaTerkini().map(cariItem).filter(function (it) { return it && KAT_PAPAR.indexOf(it.k) >= 0; });
    a.forEach(function (it) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'terkini'; b.setAttribute('data-buka', it.p);
      b.appendChild(ikon(it.i, it.w));
      var s = document.createElement('span'); s.textContent = it.n; b.appendChild(s);
      w.appendChild(b);
    });
    return a.length;
  }

  /* ================= Imbas & Pentadbir ================= */
  function binaImbas() {
    var w = $('senaraiImbas'); w.textContent = '';
    KATALOG.filter(function (it) { return it.k === 'imbas'; }).forEach(function (it) { w.appendChild(kadApl(it, 'kad-imbas')); });

  }
  function binaPentadbir() {
    var w = $('menuPentadbir'); w.textContent = '';
    KATALOG.filter(function (it) { return it.k === 'pentadbir'; }).forEach(function (it) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ma-menu-item'; b.setAttribute('data-buka', it.p);
      b.appendChild(ikon(it.i, it.w));
      var t = document.createElement('div'); t.textContent = it.n;
      var s = document.createElement('small'); s.textContent = it.d; t.appendChild(s); b.appendChild(t);
      var ap = document.createElement('i'); ap.className = 'ph ' + (it.atas ? 'ph-arrow-square-out' : 'ph-caret-right') + ' anak-panah'; b.appendChild(ap);
      w.appendChild(b);
    });
  }

  /* ================= Lapisan sistem ================= */
  var RE_LALUAN = /^\/[A-Za-z0-9&._-]+(\?[^#\s]*)?$/;      // halaman di domain ini sahaja
  var lapisanUrl = '';
  function bukaSistem(laluan) {
    laluan = String(laluan || '');
    if (!RE_LALUAN.test(laluan) || /^\/(app|index)(\.html)?(\?|$)/.test(laluan)) return;
    var it = cariItem(laluan);
    // Halaman yang enggan dibenamkan (cth. Konsol SSO): buka dalam tetingkap yang sama, dengan bar kembali ke /app
    if (it && it.atas) { location.href = laluan + (laluan.indexOf('?') < 0 ? '?' : '&') + 'dari=app'; return; }
    if (!navigator.onLine && !/^\/(ed|ea)(\?|$)/.test(laluan)) { KitUI.toast('Tiada sambungan internet.', 'ralat'); return; }
    catatTerkini(laluan.split('?')[0]);

    var L = $('lapisan'), badan = L.querySelector('.lapisan-badan');
    var lama = badan.querySelector('iframe'); if (lama) lama.remove();
    $('lapisanTajuk').textContent = it ? it.n : 'Memuatkan…';
    $('lapisanIkon').firstElementChild.className = 'ph-fill ph-' + (it ? it.i : 'squares-four');
    var pm = $('lapisanPemuat'); pm.classList.remove('hilang');

    var f = document.createElement('iframe');
    f.title = it ? it.n : 'Sistem SMK Asajaya';
    // Kamera untuk pengimbas QR (termasuk sistem Apps Script di dalam halaman pembungkus)
    f.setAttribute('allow', 'camera *; microphone *; geolocation *; clipboard-write *; fullscreen *');
    f.addEventListener('load', function () {
      pm.classList.add('hilang'); sembunyiSplash();
      if (!it) { try { var t = f.contentDocument && f.contentDocument.title; if (t) $('lapisanTajuk').textContent = t.split(/[|·—-]/)[0].trim(); } catch (e) { } }
    });
    setTimeout(function () { pm.classList.add('hilang'); }, 9000);
    f.src = laluan;
    lapisanUrl = laluan.split('?')[0];       // jangan simpan kod log masuk
    badan.appendChild(f);

    if (L.hidden) {
      L.hidden = false; L.classList.remove('keluar'); L.classList.add('masuk');
      try { history.pushState({ lapisan: 1 }, '', location.pathname + location.hash); } catch (e) { }
    }
  }
  function tutupLapisan(segera) {
    var L = $('lapisan'); if (L.hidden) return;
    var selesai = function () {
      L.hidden = true; L.classList.remove('masuk', 'keluar');
      var f = L.querySelector('iframe'); if (f) f.remove();
      binaTerkini(); $('seksyenTerkini').hidden = !!$('cari').value || !bacaTerkini().length;
    };
    if (segera === true) selesai(); else { L.classList.add('keluar'); setTimeout(selesai, 200); }
  }
  $('btnTutupLapisan').addEventListener('click', function () {
    if (history.state && history.state.lapisan) history.back(); else tutupLapisan();
  });
  window.addEventListener('popstate', function () { if (!$('lapisan').hidden) tutupLapisan(); });
  $('btnMuatLapisan').addEventListener('click', function () {
    var f = $('lapisan').querySelector('iframe'); if (!f) return;
    $('lapisanPemuat').classList.remove('hilang');
    f.src = lapisanUrl;
  });
  $('btnLuarLapisan').addEventListener('click', function () { if (lapisanUrl) window.open(lapisanUrl, '_blank', 'noopener'); });

  /* ================= Pasang (PWA) ================= */
  var tunda = null;
  function kemasPasang() {
    var kad = $('kadPasang');
    if (dipasang) {
      kad.classList.add('sudah');
      $('pasangTajuk').textContent = 'Aplikasi sudah dipasang';
      $('pasangTeks').textContent = 'Terima kasih! Sistem dikemas kini secara automatik setiap kali anda membuka aplikasi.';
    } else if (ios) {
      $('pasangTeks').textContent = 'Di Safari: tekan butang Kongsi, kemudian pilih "Tambah ke Skrin Utama" (Add to Home Screen).';
      $('btnPasang').innerHTML = '<i class="ph ph-share-network"></i>Cara pasang';
    }
    $('btnPasangAtas').hidden = dipasang || !tunda;
  }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); tunda = e; kemasPasang(); });
  window.addEventListener('appinstalled', function () { dipasang = true; tunda = null; kemasPasang(); KitUI.toast('Aplikasi SMK Asajaya dipasang.', 'ok'); });
  function pasang() {
    if (tunda) { tunda.prompt(); tunda.userChoice.finally(function () { tunda = null; kemasPasang(); }); return; }
    if (ios) { KitUI.toast('Tekan Kongsi, kemudian "Tambah ke Skrin Utama".', 'amaran'); return; }
    KitUI.toast('Guna menu pelayar: "Pasang aplikasi" / "Install app".', 'amaran');
  }
  $('btnPasang').addEventListener('click', pasang);
  $('btnPasangAtas').addEventListener('click', pasang);

  /* ================= Lagi ================= */
  $('btnKongsi').addEventListener('click', function () {
    var data = { title: 'Aplikasi SMK Asajaya', text: 'Laman web dan semua sistem digital SMK Asajaya dalam satu aplikasi.', url: 'https://smkasajaya.my/app' };
    if (navigator.share) { navigator.share(data).catch(function () { }); return; }
    try { navigator.clipboard.writeText(data.url).then(function () { KitUI.toast('Pautan disalin.', 'ok'); }); } catch (e) { KitUI.toast(data.url, 'ok'); }
  });
  $('btnKemasKini').addEventListener('click', function () {
    KitUI.toast('Menyemak kemas kini…', 'amaran');
    var muat = function () { location.reload(); };
    if (!('serviceWorker' in navigator)) return muat();
    navigator.serviceWorker.getRegistration().then(function (r) { return r ? r.update() : null; }).then(muat, muat);
  });
  $('btnPadamTerkini').addEventListener('click', function () {
    try { localStorage.removeItem(KUNCI_TERKINI); } catch (e) { }
    binaTerkini(); $('seksyenTerkini').hidden = true; KitUI.toast('Senarai dikosongkan.', 'ok');
  });
  $('versi').textContent = VERSI;

  /* ================= Talian & splash ================= */
  function semakTalian() {
    var luar = !navigator.onLine;
    $('cipLuarTalian').hidden = !luar;
    $('luarTalian').hidden = !(luar && document.body.classList.contains('di-utama'));
  }
  window.addEventListener('online', semakTalian);
  window.addEventListener('offline', semakTalian);
  var splashHilang = false;
  function sembunyiSplash() {
    if (splashHilang) return; splashHilang = true;
    var s = $('splash'); s.classList.add('hilang'); setTimeout(function () { s.remove(); }, 450);
  }
  $('laman').addEventListener('load', sembunyiSplash);
  setTimeout(sembunyiSplash, navigator.onLine ? 8000 : 600);

  if ('serviceWorker' in navigator) window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () { }); });

  /* ================= Mula ================= */
  binaCip(); binaSenarai(); binaImbas(); binaPentadbir(); kemasPasang();
  var awal = { '#aplikasi': 'skrin-aplikasi', '#imbas': 'skrin-imbas', '#lagi': 'skrin-lagi' }[location.hash] || 'skrin-utama';
  // Pintasan manifest: /app?skrin=aplikasi
  var mSkrin = /[?&]skrin=(aplikasi|imbas|lagi)(?:&|$)/.exec(location.search);
  if (mSkrin) awal = 'skrin-' + mSkrin[1];
  tukar(awal);

  // Dihantar oleh halaman pembungkus (sso-wrap.js) bila dibuka di luar shell dalam aplikasi yang dipasang:
  // /app?buka=%2Fteachin%3Fcode%3D...  -> buka dalam lapisan, buang dari bar alamat.
  var mBuka = /[?&]buka=([^&#]+)/.exec(location.search);
  if (mBuka) {
    var laluan = ''; try { laluan = decodeURIComponent(mBuka[1]); } catch (e) { }
    try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { }
    if (RE_LALUAN.test(laluan)) { if (awal === 'skrin-utama') tukar('skrin-aplikasi'); bukaSistem(laluan); }
  } else if (mSkrin) {
    try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { }
  }
  window.SMKA_SHELL = { buka: bukaSistem, tukar: tukar };
})();
