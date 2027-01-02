/* Shell aplikasi SMK Asajaya (/app)
 * - Skrin: Utama (laman web rasmi), Aplikasi (pelancar sistem), Imbas (QR/OMR), Lagi (pasang, pentadbir).
 * - Sistem dibuka dalam "lapisan" (iframe halaman pembungkus smkasajaya.my/<halaman>). Halaman pembungkus
 *   itu sendiri memuatkan sistem Apps Script dan mengendalikan log masuk SSO seperti biasa.
 * - Shell tidak menyimpan atau membaca sebarang data murid/staf. Storan tempatan hanya menyimpan
 *   salinan takwim umum (assets/takwim/takwim-luar.js), senarai laluan halaman yang baru dibuka (contoh "/teachin") dan kumpulan kad mana yang dibuka/ditutup.
 */
(function () {
  'use strict';
  var VERSI = '1.0 (Dis 2026)';
  var KATALOG = window.SMKA_KATALOG || [], KATEGORI = window.SMKA_KATEGORI || [], KUMPULAN = window.SMKA_KUMPULAN || [];
  var KUNCI_TERKINI = 'smka-app-terkini', KUNCI_LIPAT = 'smka-app-kumpulan';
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
    if (id === 'skrin-aplikasi') muatPintu();
    if (id === 'skrin-aplikasi') paparTerkini();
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
    var c = e.target.closest && e.target.closest('[data-sso]');
    if (c) { e.preventDefault(); bukaSso(Number(c.getAttribute('data-sso'))); }
  });

  /* ================= Aplikasi ================= */
  var kategoriAktif = (KATEGORI[0] || {}).k || 'murid';
  var KAT_PAPAR = KATEGORI.map(function (c) { return c.k; }).concat(['imbas']);
  function kadApl(it, kelasTambahan) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'kad-apl ' + (kelasTambahan || '');
    if (it.sso != null) b.setAttribute('data-sso', String(it.sso)); else b.setAttribute('data-buka', it.p);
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
  function gridApl(item) {
    var g = document.createElement('div'); g.className = 'grid-apl';
    item.forEach(function (it) { g.appendChild(kadApl(it)); });
    return g;
  }
  // "Sistem anda" dipecah ikut SMKA_KUMPULAN dengan garis pemisah; sistem tanpa kumpulan jatuh ke "Lain-lain" supaya tidak hilang
  function binaSubKumpulan(s, item) {
    var dikenal = KUMPULAN.map(function (k) { return k.g; });
    KUMPULAN.concat([{ g: '', n: 'Lain-lain', i: 'squares-four' }]).forEach(function (k) {
      var isi = item.filter(function (it) { return k.g ? it.g === k.g : dikenal.indexOf(it.g) < 0; })
        .sort(function (a, b) { return a.turutan - b.turutan || a.sso - b.sso; });
      if (!isi.length) return;
      s.appendChild(seksyenLipat(k.g || 'lain', k.n, k.i, isi));
    });
  }
  // Seksyen dengan tajuk yang boleh dibuka/ditutup. Pilihan diingat pada peranti ini (kunci kumpulan sahaja, tiada data pengguna);
  // sebelum dipilih: tertutup di telefon, terbuka di komputer. Semasa mencari, semua hasil sentiasa terbuka.
  function bacaLipat() { try { var o = JSON.parse(localStorage.getItem(KUNCI_LIPAT) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function seksyenLipat(kunci, nama, ik, isi) {
    var pilihan = bacaLipat()[kunci], mencari = !!normal($('cari').value);
    var buka = mencari || (typeof pilihan === 'boolean' ? pilihan : matchMedia('(min-width:900px)').matches);
    var sek = document.createElement('section'); sek.className = 'sub-kumpulan';
    var h = document.createElement('h3'), t = document.createElement('button');
    var i = document.createElement('i'), n = document.createElement('span'), b = document.createElement('small'), p = document.createElement('i');
    t.type = 'button'; i.className = 'ph ph-' + ik; n.textContent = nama; b.textContent = isi.length; p.className = 'ph ph-caret-down panah-lipat';
    b.setAttribute('aria-label', isi.length + ' sistem');
    [i, n, b, p].forEach(function (x) { t.appendChild(x); });
    var g = gridApl(isi); g.id = 'kumpulan-' + kunci; t.setAttribute('aria-controls', g.id);
    var set = function (on) { t.setAttribute('aria-expanded', on ? 'true' : 'false'); g.hidden = !on; };
    set(buka);
    t.addEventListener('click', function () {
      var on = g.hidden; set(on);
      if (normal($('cari').value)) return;                   // tutup/buka semasa mencari tidak diingat
      try { var o = bacaLipat(); o[kunci] = on; localStorage.setItem(KUNCI_LIPAT, JSON.stringify(o)); } catch (e) { }
    });
    h.appendChild(t); sek.appendChild(h); sek.appendChild(g);
    return sek;
  }
  function binaSenarai() {
    var q = normal($('cari').value), w = $('senaraiAplikasi'), ada = 0;
    w.textContent = '';
    var padan = function (it) { return !q || normal(it.n + ' ' + it.d + ' ' + (it.p || '')).indexOf(q) >= 0; };
    // Murid yang sudah log masuk nampak "Sistem anda" sahaja (keputusan cikgu, 28 Dis 2026); kad borang lama kekal untuk yang belum log masuk
    var muridSahaja = muridMasuk && sistemSaya.length > 0;
    // Halaman log masuk (guru dan murid) memaparkan borang sahaja (keputusan cikgu, 29 Dis 2026). Murid yang belum boleh
    // guna log masuk DELIMa dan bekas murid masuk melalui pautan kecil pada borang murid (#helaianMurid).
    $('kotakCari').hidden = !sudahMasuk;
    if (!sudahMasuk) { $('kosongCari').hidden = true; paparTerkini(); return; }
    var kumpulan = [];
    // Sistem guru & staf: hanya selepas log masuk, mengikut senarai yang dibenarkan Pusat SSO
    if (sistemSaya.length) kumpulan.push({ n: 'Sistem anda', i: 'key', kelas: 'sistem-saya', item: sistemSaya.filter(padan) });
    var kats = KATEGORI.length < 2 ? KATEGORI : KATEGORI.filter(function (c) { return c.k === kategoriAktif; });
    if (muridSahaja) kats = [];
    else if (q) kats = kats.concat([{ k: 'imbas', n: 'Imbas', i: 'qr-code' }]);     // carian juga merangkumi halaman Imbas
    kats.forEach(function (c) { kumpulan.push({ k: c.k, n: c.n, i: c.i, item: KATALOG.filter(function (it) { return it.k === c.k && padan(it) && !it.sorok; }) }); });
    kumpulan.forEach(function (c) {
      if (!c.item.length) return;
      ada += c.item.length;
      var s = document.createElement('div'); s.className = 'kumpulan ' + (c.kelas || '');
      // Selepas log masuk, seksyen lain (Murid) juga boleh dilipat supaya kad guru tidak tenggelam; murid tanpa log masuk nampak seperti biasa
      if (sistemSaya.length && !c.kelas) { s.appendChild(seksyenLipat(c.k, c.n, c.i, c.item)); w.appendChild(s); return; }
      var h = document.createElement('div'); h.className = 'ma-seksyen-kepala';
      var h2 = document.createElement('h2'); var hi = document.createElement('i'); hi.className = 'ph ph-' + c.i; h2.appendChild(hi);
      h2.appendChild(document.createTextNode(c.n)); h.appendChild(h2);
      var p = document.createElement('p'); p.textContent = c.item.length + ' sistem'; h.appendChild(p);
      s.appendChild(h);
      if (c.kelas === 'sistem-saya') binaSubKumpulan(s, c.item); else s.appendChild(gridApl(c.item));
      w.appendChild(s);
    });
    $('kosongCari').hidden = ada > 0;
    paparTerkini();
  }
  function paparTerkini() {
    $('seksyenTerkini').hidden = !sudahMasuk || !!$('cari').value || (muridMasuk && sistemSaya.length > 0) || !binaTerkini();
  }
  function binaSistemMurid() {
    var w = $('menuMurid'); w.textContent = '';
    KATALOG.filter(function (it) { return it.k === 'murid' && !it.sorok; }).forEach(function (it) {
      var b = itemBot(it.i, it.w, it.n, it.d, function () { KitUI.tutup('helaianMurid'); bukaSistem(it.p); });
      b.setAttribute('data-laluan', it.p); w.appendChild(b);
    });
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
    var a = bacaTerkini().map(cariItem).filter(function (it) { return it && !it.sorok && KAT_PAPAR.indexOf(it.k) >= 0; });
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

  /* ================= Bot Telegram (tab Lagi) =================
   * Data dihantar oleh #pintu (apl-bot) hanya selepas log masuk; dikosongkan bila log keluar. */
  var IKON_BOT = { 'bi-calendar2-check': 'calendar-check', 'bi-send-check-fill': 'paper-plane-tilt', 'bi-door-open': 'door-open', 'bi-broadcast': 'broadcast', 'bi-clipboard2-data': 'chart-bar', 'bi-geo-alt': 'map-pin' };
  var WARNA_BOT = ['biru', 'hijau', 'merah', 'ungu', 'kuning'];
  var senaraiBot = [], keadaanBot = 'luar';                  // luar | muat | ralat | sedia
  function itemBot(ik, warna, tajuk, kecil, klik) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'ma-menu-item';
    b.appendChild(ikon(ik, warna));
    var t = document.createElement('div'); t.textContent = tajuk;
    var s = document.createElement('small'); s.textContent = kecil; t.appendChild(s); b.appendChild(t);
    var ap = document.createElement('i'); ap.className = 'ph ph-caret-right anak-panah'; b.appendChild(ap);
    if (klik) b.addEventListener('click', klik); else b.disabled = true;
    return b;
  }
  var tungguBot = 0;
  function muatkanBot() {
    keadaanBot = 'muat'; binaBot(); clearTimeout(tungguBot);
    tungguBot = setTimeout(function () { if (keadaanBot === 'muat') { keadaanBot = 'ralat'; binaBot(); } }, 30000);
  }
  function binaBot() {
    var w = $('menuBot'); w.textContent = '';
    if (keadaanBot === 'luar') w.appendChild(itemBot('lock-key', 'biru', 'Log masuk untuk lihat bot', 'Log masuk sekali di tab Aplikasi', function () { tukar('skrin-aplikasi'); }));
    else if (keadaanBot === 'muat') w.appendChild(itemBot('telegram-logo', 'biru', 'Memuatkan senarai bot…', 'Sila tunggu sebentar'));
    else if (keadaanBot === 'ralat') w.appendChild(itemBot('warning-circle', 'merah', 'Senarai bot gagal dimuatkan', 'Ketik untuk cuba lagi', function () {
      if (!pintuWin) return; muatkanBot(); pintuWin.postMessage({ smka: 'apl-bot-minta' }, pintuAsal);
    }));
    else if (!senaraiBot.length) w.appendChild(itemBot('telegram-logo', 'biru', 'Tiada bot buat masa ini', 'Senarai diurus oleh Penyelaras ICT'));
    else senaraiBot.forEach(function (b, n) {
      w.appendChild(itemBot(IKON_BOT[b.ikon] || 'telegram-logo', WARNA_BOT[n % WARNA_BOT.length], String(b.nama || 'Bot'), String(b.penerangan || ''), function () { bukaBot(b); }));
    });
  }
  // Teks manual dari Sheet boleh mengandungi <b>…</b>; selain itu dipaparkan sebagai teks biasa (tiada innerHTML)
  function teksTebal(el, teks) {
    String(teks).split(/<b>([\s\S]*?)<\/b>/i).forEach(function (x, i) {
      if (i % 2) { var b = document.createElement('b'); b.textContent = x; el.appendChild(b); } else el.appendChild(document.createTextNode(x));
    });
  }
  function pautan(id, u, re) { var a = $(id), ok = re.test(String(u || '')); a.hidden = !ok; if (ok) a.href = u; else a.removeAttribute('href'); }
  function bukaBot(b) {
    $('botNama').textContent = b.nama; $('botUsername').textContent = b.username || '';
    pautan('botBuka', b.url, /^https:\/\/(t|telegram)\.me\/[A-Za-z0-9_]+/);
    pautan('botSimulasi', b.simulasi, /^https:\/\/[^\s"'<>]+$/);
    var w = $('botLangkah'); w.textContent = '';
    (Array.isArray(b.manual) ? b.manual : []).forEach(function (t) { var li = document.createElement('li'); teksTebal(li, t); w.appendChild(li); });
    KitUI.buka('helaianBot');
  }
  $('btnTutupBot').addEventListener('click', function () { KitUI.tutup('helaianBot'); });

  /* ================= Lapisan sistem ================= */
  var RE_LALUAN = /^\/[A-Za-z0-9&._-]+(\?[^#\s]*)?$/;      // halaman di domain ini sahaja
  var RE_GAS = /^https:\/\/script\.google\.com\/(a\/[a-z0-9.-]+\/)?macros\/s\/[A-Za-z0-9_-]+\/exec(\?[^#\s]*)?$/;   // sistem sekolah (pautan SSO)
  var lapisanUrl = '';
  function bukaSistem(laluan, opsyen) {
    laluan = String(laluan || ''); opsyen = opsyen || {};
    var gas = RE_GAS.test(laluan);
    if (!gas && (!RE_LALUAN.test(laluan) || /^\/(app|index)(\.html)?(\?|$)/.test(laluan))) return;
    var it = opsyen.item || (gas ? null : cariItem(laluan));
    // Halaman yang enggan dibenamkan (cth. Konsol SSO): buka dalam tetingkap yang sama, dengan bar kembali ke /app
    if (it && it.atas) { location.href = laluan + (laluan.indexOf('?') < 0 ? '?' : '&') + 'dari=app'; return; }
    if (!navigator.onLine && /^\/takwimsekolah(\?|$)/.test(laluan)) { laluan = '/takwimluar'; gas = false; }
    if (!navigator.onLine && !/^\/(ed|hk|ea|takwimluar)(\?|$)/.test(laluan)) { KitUI.toast('Tiada sambungan internet.', 'ralat'); return; }
    if (!gas && !opsyen.item) catatTerkini(laluan.split('?')[0]);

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
    lapisanUrl = gas ? '' : laluan.split('?')[0];       // jangan simpan kod log masuk / tiket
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
      paparTerkini();
    };
    if (segera === true) selesai(); else { L.classList.add('keluar'); setTimeout(selesai, 200); }
  }
  // Jangan guna history.back() di sini: sejarah pelayar dikongsi dengan iframe, jadi ia boleh mengundurkan halaman
  // DI DALAM sistem (Apps Script) dan memaparkan googleusercontent.com yang kosong, bukan menutup lapisan.
  $('btnTutupLapisan').addEventListener('click', function () {
    if (history.state && history.state.lapisan) { try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { } }
    tutupLapisan();
  });
  window.addEventListener('popstate', function () { if (!$('lapisan').hidden) tutupLapisan(); });
  $('btnMuatLapisan').addEventListener('click', function () {
    var f = $('lapisan').querySelector('iframe'); if (!f) return;
    if (!lapisanUrl || /^\/buka$/.test(lapisanUrl)) { KitUI.toast('Tutup dan buka semula sistem dari kad.', 'amaran'); return; }
    $('lapisanPemuat').classList.remove('hilang');
    f.src = lapisanUrl;
  });
  $('btnLuarLapisan').addEventListener('click', function () {
    if (lapisanUrl && !/^\/buka$/.test(lapisanUrl)) window.open(lapisanUrl, '_blank', 'noopener'); else KitUI.toast('Tutup dan buka semula sistem dari kad.', 'amaran');
  });

  /* ================= Log masuk guru & staf (Pusat SSO) =================
   * Iframe #pintu = website GAS ?page=aplikasi. Ia menyimpan token SSO dan menghantar ke sini hanya:
   *   apl-sedia / apl-tinggi {h} / apl-sesi {masuk, nama, senarai:[{nama,url,alias}]} / apl-pautan {id, url|tiket|ralat} / apl-toast {teks}
   *   apl-bot {senarai|ralat} (manual bot untuk tab Lagi) / apl-langkah {langkah, ic} / apl-ralat {teks} (log masuk gagal)
   *   apl-murid {url, rahsia | info | ralat, tukar} (log masuk murid) / apl-rehat (murid tidak aktif 30 minit: masih guna sistem?)
   * Shell meminta: apl-murid {langkah: mula|selesai|kod|lupa, ...} / apl-masuk {ic, kl} / apl-lupa {ic} / apl-buka {id, url} / apl-bot-minta / apl-keluar. Mesej diterima hanya dari kotak pasir Apps Script di dalam #pintu. */
  var ASAL_GAS = /^https:\/\/[a-z0-9-]+-script\.googleusercontent\.com$/;
  var pintuWin = null, pintuAsal = '', senaraiSso = [], sistemSaya = [], menunggu = {};
  function muatPintu() {
    var f = $('pintu');
    if (!f.getAttribute('src') && navigator.onLine) f.src = f.getAttribute('data-src');
  }
  // Borang log masuk shell. Jika guru menekan butang sebelum #pintu siap dimuatkan, permintaan ditahan dalam memori
  // dan dihantar sebaik sahaja 'apl-sedia' diterima. Kata laluan dihantar hanya kepada asal Apps Script #pintu.
  var pintuSedia = false, tugasPintu = null, hadMasuk = 0, btnMasukAsal = $('btnMasuk').innerHTML;
  function ralatMasuk(t) { var e = $('ralatMasuk'); e.lastElementChild.textContent = t || ''; e.hidden = !t; }
  function sibukMasuk(on) {
    var b = $('btnMasuk'); clearTimeout(hadMasuk); b.disabled = on; $('btnLupa').disabled = on;
    b.innerHTML = on ? '<i class="ph ph-circle-notch ma-putar"></i>Sila tunggu…' : btnMasukAsal;
    if (!on) tugasPintu = null;
    sibukMurid(on);
  }
  function mintaPintu(d) {
    var lapor = d.smka === 'apl-murid' ? ralatMurid : ralatMasuk;
    if (!navigator.onLine) return lapor('Tiada sambungan internet.');
    lapor(''); sibukMasuk(true); muatPintu();
    if (pintuSedia) pintuWin.postMessage(d, pintuAsal); else tugasPintu = d;
    hadMasuk = setTimeout(function () {
      sibukMasuk(false); lapor('Tiada jawapan daripada pelayan. Sila cuba lagi.');
      if (!pintuSedia) $('pintu').removeAttribute('src');    // muat semula pada cubaan seterusnya
    }, 45000);
  }
  function langkahPintu(d) {
    var log = d.langkah === 'l-masuk';
    $('zonPintu').classList.toggle('guna-pintu', !log);
    if (!log) { sibukMasuk(false); ralatMasuk(''); $('masukKl').value = ''; lihatKl(false); }
    else if (d.ic) $('masukIc').value = String(d.ic).slice(0, 14);
  }
  function lihatKl(papar) {
    $('masukKl').type = papar ? 'text' : 'password'; $('btnLihatKl').firstElementChild.className = 'ph ' + (papar ? 'ph-eye-slash' : 'ph-eye');
    $('btnLihatKl').setAttribute('aria-label', papar ? 'Sorok kata laluan' : 'Papar kata laluan');
  }
  $('btnLihatKl').addEventListener('click', function () { lihatKl($('masukKl').type === 'password'); });
  $('borangMasuk').addEventListener('submit', function (e) {
    e.preventDefault();
    if ($('btnMasuk').disabled) return;
    var ic = $('masukIc').value.replace(/\D/g, ''), kl = $('masukKl').value;
    if (ic.length !== 12) return ralatMasuk('Sila masukkan No. KP 12 digit.');
    if (!kl) return ralatMasuk('Sila masukkan kata laluan.');
    mintaPintu({ smka: 'apl-masuk', ic: ic, kl: kl });
  });
  $('btnLupa').addEventListener('click', function () { mintaPintu({ smka: 'apl-lupa', ic: $('masukIc').value }); });
  /* ----- Murid (Google DELIMa) -----
   * No. KP -> #pintu meminta alamat Google daripada Pusat SSO (ID DELIMa sudah diisi) -> tetingkap ini pergi ke Google ->
   * pintu-murid (Apps Script) kembali ke /app#murid=<kod>. 'rahsia' disimpan pada peranti ini sahaja: kod tanpa rahsia
   * ditolak, jadi pautan yang dihantar oleh orang lain tidak boleh digunakan. Dibuang selepas digunakan atau 15 minit. */
  var KUNCI_NIAT = 'smka-murid-niat', RE_GOOGLE = /^https:\/\/accounts\.google\.com\/AccountChooser\?[^\s"'<>]+$/;
  var muridMasuk = false, sudahMasuk = false, modKod = false;
  function bacaNiat() {
    try {
      var o = JSON.parse(localStorage.getItem(KUNCI_NIAT) || 'null');
      if (o && Date.now() - o.t < 15 * 60000 && RE_GOOGLE.test(o.url)) return o;
      localStorage.removeItem(KUNCI_NIAT);
    } catch (e) { }
    return null;
  }
  function buangNiat() { try { localStorage.removeItem(KUNCI_NIAT); } catch (e) { } }
  function pilihSiapa(murid) {
    $('borangMasuk').hidden = murid; $('borangMurid').hidden = !murid;
    $('siapaGuru').setAttribute('aria-selected', murid ? 'false' : 'true'); $('siapaMurid').setAttribute('aria-selected', murid ? 'true' : 'false');
  }
  function ralatMurid(t) { var e = $('ralatMurid'); e.lastElementChild.textContent = t || ''; e.hidden = !t; if (t) infoMurid(''); }
  function infoMurid(t, pautanLuar) {
    var e = $('infoMurid'), s = e.lastElementChild; s.textContent = t || ''; e.hidden = !t;
    if (t && pautanLuar) { var a = document.createElement('a'); a.href = pautanLuar[0]; a.textContent = pautanLuar[1]; s.appendChild(document.createTextNode(' ')); s.appendChild(a); }
  }
  function sibukMurid(on) {
    var b = $('btnMurid'), i = document.createElement('i'); b.disabled = $('btnLupaMurid').disabled = $('btnKodMurid').disabled = on;
    b.textContent = on ? 'Sila tunggu…' : modKod ? 'Log masuk' : 'Teruskan ke Google';
    i.className = on ? 'ph ph-circle-notch ma-putar' : modKod ? 'ph ph-sign-in' : 'ph ph-google-logo'; b.insertBefore(i, b.firstChild);
  }
  function tetapModKod(on) {
    modKod = on; $('medanKodMurid').hidden = !on; $('muridKod').value = '';
    $('muridTeks').textContent = on ? 'Masukkan No. KP dan kod 8 aksara daripada guru kelas. Kod sah 15 minit dan boleh digunakan sekali.'
      : 'Masukkan No. KP sahaja. ID DELIMa anda diisi secara automatik, kemudian taip kata laluan DELIMa di laman Google.';
    $('btnKodMurid').textContent = on ? 'Log masuk dengan DELIMa' : 'Saya ada kod daripada guru';
    ralatMurid(''); sibukMurid(false);
  }
  function icMurid() { var ic = $('muridIc').value.replace(/\D/g, ''); if (ic.length === 12) return ic; ralatMurid('Sila masukkan No. KP 12 digit.'); $('muridIc').focus(); return ''; }
  $('siapaGuru').addEventListener('click', function () { pilihSiapa(false); });
  $('siapaMurid').addEventListener('click', function () { pilihSiapa(true); });
  $('btnSistemMurid').addEventListener('click', function () { KitUI.buka('helaianMurid'); });
  $('btnTutupMurid').addEventListener('click', function () { KitUI.tutup('helaianMurid'); });
  $('btnKodMurid').addEventListener('click', function () { tetapModKod(!modKod); });
  $('borangMurid').addEventListener('submit', function (e) {
    e.preventDefault();
    if ($('btnMurid').disabled) return;
    var ic = icMurid(), kod = $('muridKod').value.replace(/[^A-Za-z0-9]/g, ''); if (!ic) return;
    if (modKod && kod.length !== 8) return ralatMurid('Kod mesti 8 aksara.');
    infoMurid(''); buangNiat();
    mintaPintu(modKod ? { smka: 'apl-murid', langkah: 'kod', ic: ic, kod: kod } : { smka: 'apl-murid', langkah: 'mula', ic: ic });
  });
  $('btnLupaMurid').addEventListener('click', function () { var ic = icMurid(); if (ic) { infoMurid(''); mintaPintu({ smka: 'apl-murid', langkah: 'lupa', ic: ic }); } });
  function terimaMurid(d) {
    sibukMasuk(false);
    if (d.ralat) {
      ralatMurid(String(d.ralat));
      if (d.tukar) infoMurid('Peranti dikongsi?', ['https://accounts.google.com/Logout', 'Log keluar semua akaun Google']);
      return;
    }
    if (d.info) { ralatMurid(''); return infoMurid(String(d.info)); }
    if (!RE_GOOGLE.test(String(d.url || '')) || !/^[A-Za-z0-9_-]{20,100}$/.test(String(d.rahsia || ''))) return ralatMurid('Gagal. Sila cuba lagi.');
    try { localStorage.setItem(KUNCI_NIAT, JSON.stringify({ r: d.rahsia, url: d.url, t: Date.now() })); }
    catch (e) { return ralatMurid('Pelayar ini menyekat storan. Matikan mod peribadi atau minta kod daripada guru kelas.'); }
    sibukMurid(true); location.href = d.url;
  }
  // Kembali dari Google: /app#murid=<kod> atau /app#murid-tukar (akaun Google yang salah). Kod dibuang dari bar alamat serta-merta.
  function dariGoogle() {
    var m = /^#murid(?:=([A-Za-z0-9_-]{20,600}\.[A-Za-z0-9_-]{43})|-tukar)$/.exec(location.hash);
    if (!m) return false;
    try { history.replaceState(null, '', location.pathname + '#aplikasi'); } catch (e) { }
    pilihSiapa(true);
    var niat = bacaNiat();
    if (!niat) ralatMurid('Log masuk telah tamat masa atau dimulakan di pelayar lain. Sila mula semula.');
    else if (!m[1]) { sibukMurid(true); location.href = niat.url; }
    else { buangNiat(); mintaPintu({ smka: 'apl-murid', langkah: 'selesai', kod: m[1], rahsia: niat.r }); }
    return true;
  }
  tetapModKod(false);
  window.addEventListener('pageshow', function (e) { if (e.persisted) sibukMurid(false); });      // butang Kembali dari Google

  function dariPintu(ev) {
    var f = $('pintu'); if (!f.contentWindow || !ev.source) return false;
    // Apps Script membenamkan kod halaman 2 tingkat di bawah iframe (script.google.com -> sandboxFrame -> userHtmlFrame),
    // jadi naik beberapa tingkat induk untuk memastikan pengirim berada di dalam #pintu.
    try {
      for (var w = ev.source, i = 0; w && i < 4; i++) { if (w === f.contentWindow) return true; if (w === w.parent) break; w = w.parent; }
    } catch (e) { }
    return false;
  }
  // Pusat SSO menghantar alamat sistem dalam bentuk ringkas 'gas:<ID deployment>'; pautan penuh /s/<ID>/exec juga diterima
  function idGas(u) { var m = /(?:^gas:|\/s\/)([A-Za-z0-9_-]+)(?:$|\/(?:exec|dev))/.exec(String(u || '')); return m ? m[1] : ''; }
  function laluanAlias(u) { var m = /^https:\/\/(?:www\.)?smkasajaya\.my(\/[A-Za-z0-9&._-]+)/.exec(String(u || '')); return m ? m[1].replace(/\.html$/i, '') : ''; }
  // Nama kad ialah nama dalam Pusat SSO, kecuali nama itu nama lama yang disenaraikan dalam katalog (medan lama)
  function namaKad(nama, it) {
    nama = String(nama || '').trim();
    return it && (!nama || (it.lama || []).indexOf(nama) >= 0) ? it.n : nama || 'Sistem';
  }
  function petaSso(a, n) {
    // Padankan sistem SSO dengan katalog (ikon + halaman pembungkus) melalui alias domain atau ID deployment
    var calon = [a.url].concat(a.alias || []), it = null;
    calon.forEach(function (u) { var p = laluanAlias(u); if (!it && p) it = KATALOG.filter(function (k) { return k.p === p; })[0] || null; });
    if (!it) {
      var id = idGas(a.url), sama = KATALOG.filter(function (k) { return k.x && k.x === id; });
      it = sama.filter(function (k) { return /^(guru|portal|dashboard|pentadbir)$/.test(k.k); })[0] || sama[0] || null;
    }
    // Murid: guna entri portal murid bagi sistem yang sama (cth. /e-kokomurid, bukan /e-kokoguru)
    if (muridMasuk && it && it.k !== 'murid') it = KATALOG.filter(function (k) { return k.k === 'murid' && k.x === it.x; })[0] || it;
    // Alias pertama boleh jadi halaman murid (cth. e-Asrama); "Sistem anda" untuk staf, jadi guna penerangan entri stafnya
    var staf = !muridMasuk && it && it.k === 'murid' && it.x ? KATALOG.filter(function (k) { return k.x === it.x && k.k === 'guru'; })[0] : null;
    return { sso: n, atas: !!(it && it.atas), n: namaKad(a.nama, staf || it), d: it ? (staf || it).d : 'Sistem sekolah', i: it ? it.i : 'squares-four', w: it ? it.w : 'biru', p: it ? it.p : '', x: it ? it.x : idGas(a.url), g: it ? it.g || '' : '', turutan: it ? KATALOG.indexOf(it) : KATALOG.length, sorok: !!(it && it.sorok) };
  }
  function bukaSso(n) {
    var a = senaraiSso[n], it = sistemSaya.filter(function (s) { return s.sso === n; })[0];
    if (!a || !pintuWin) return KitUI.toast('Sila log masuk dahulu.', 'amaran');
    if (it && it.p === '/takwimsekolah' && !navigator.onLine) return bukaSistem(it.p, { item: it });   // salinan terakhir
    if (it && it.atas && it.p) return bukaSistem(it.p);      // cth. Konsol SSO: log masuk sendiri, tidak boleh dibenamkan
    var id = Math.random().toString(36).slice(2, 12);
    menunggu[id] = it;
    pintuWin.postMessage({ smka: 'apl-buka', id: id, url: a.url }, pintuAsal);
    setTimeout(function () { if (menunggu[id]) { delete menunggu[id]; KitUI.toast('Tiada jawapan. Cuba lagi.', 'ralat'); } }, 15000);
  }
  function terimaPautan(d) {
    var it = menunggu[d.id]; if (!it) return; delete menunggu[d.id];
    if (d.ralat) return KitUI.toast(String(d.ralat), 'ralat');
    var op = { item: it };
    if (typeof d.tiket === 'string' && /^[A-Za-z0-9_-]{20,100}$/.test(d.tiket)) return bukaSistem('/buka?t=' + d.tiket, op);
    var u = String(d.url || ''), m;
    // Pautan sedia Pusat SSO: tukar ke halaman pembungkus supaya kod diserahkan seperti biasa (sso-wrap.js)
    if ((m = /^https:\/\/(?:www\.)?smkasajaya\.my(\/[A-Za-z0-9&._-]+(?:\?[^#\s]*)?)$/.exec(u))) return bukaSistem(muridMasuk && it.p ? it.p + (m[1].indexOf('?') < 0 ? '' : m[1].slice(m[1].indexOf('?'))) : m[1], op);
    if (RE_GAS.test(u)) {
      var kod = /[?&]code=([A-Za-z0-9_-]{20,1600})(?:&|$)/.exec(u);
      if (kod && it.p && it.x && idGas(u) === it.x) return bukaSistem(it.p + '?code=' + kod[1], op);
      return bukaSistem(u, op);
    }
    KitUI.toast('Pautan sistem tidak sah.', 'ralat');
  }
  window.addEventListener('message', function (ev) {
    if (!ASAL_GAS.test(ev.origin) || !dariPintu(ev)) return;
    var d = ev.data; if (!d || typeof d !== 'object' || typeof d.smka !== 'string') return;
    pintuWin = ev.source; pintuAsal = ev.origin;
    if (d.smka === 'apl-sedia') {
      pintuSedia = true;
      if (tugasPintu) { pintuWin.postMessage(tugasPintu, pintuAsal); tugasPintu = null; }
    }
    else if (d.smka === 'apl-langkah') langkahPintu(d);
    else if (d.smka === 'apl-ralat') { sibukMasuk(false); ralatMasuk(String(d.teks || 'Log masuk gagal.')); }
    else if (d.smka === 'apl-murid') terimaMurid(d);
    else if (d.smka === 'apl-rehat') { if ($('lapisan').hidden) pintuWin.postMessage({ smka: 'apl-keluar', tamat: true }, pintuAsal); }
    else if (d.smka === 'apl-tinggi') { var h = Math.max(0, Math.min(1400, Number(d.h) || 0)); $('pintu').style.height = h + 'px'; }
    else if (d.smka === 'apl-sesi') {
      sudahMasuk = !!d.masuk; muridMasuk = !!(d.masuk && d.murid); $('cari').value = '';
      KitUI.tutup('helaianMurid');
      if (muridMasuk) { $('muridIc').value = ''; tetapModKod(false); }
      senaraiSso = d.masuk && Array.isArray(d.senarai) ? d.senarai.slice(0, 200).filter(function (a) { return a && typeof a.url === 'string'; }) : [];
      sistemSaya = senaraiSso.map(petaSso).filter(function (s) { return !s.sorok; });
      binaSenarai();
      if (sistemSaya.some(function (s) { return s.p === '/takwimsekolah'; })) setTimeout(function () { TakwimLuar.segar(); }, 3000 + Math.random() * 12000);
      senaraiBot = [];
      if (muridMasuk) { keadaanBot = 'sedia'; binaBot(); }      // manual bot untuk guru & staf sahaja
      else if (d.masuk) muatkanBot(); else { keadaanBot = 'luar'; KitUI.tutup('helaianBot'); binaBot(); }
      if (!d.masuk && d.murid) { pilihSiapa(true); infoMurid('Guna peranti dikongsi? Akaun Google anda masih terbuka.', ['https://accounts.google.com/Logout', 'Log keluar Google']); }
      if (!d.masuk) { menunggu = {}; if ($('lapisan').hidden === false) tutupLapisan(true); if (d.mesej) KitUI.toast(String(d.mesej), 'ok'); }
      else KitUI.toast('Selamat datang, ' + (String(d.nama || '').replace(/\s+/g, ' ').trim() || 'pengguna') + '.', 'ok');
    }
    else if (d.smka === 'apl-pautan') terimaPautan(d);
    else if (d.smka === 'apl-bot') {
      if (keadaanBot === 'luar') return;
      senaraiBot = Array.isArray(d.senarai) ? d.senarai.slice(0, 50).filter(function (b) { return b && typeof b === 'object'; }) : [];
      keadaanBot = d.ralat ? 'ralat' : 'sedia'; binaBot();
    }
    else if (d.smka === 'apl-toast') KitUI.toast(String(d.teks || ''), 'ok');
  });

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
    $('btnTakwimLuar').hidden = $('menuTakwimLuar').hidden = !TakwimLuar.baca();
    $('luarTalian').hidden = !(luar && document.body.classList.contains('di-utama'));
  }
  window.addEventListener('online', semakTalian);
  window.addEventListener('offline', semakTalian);
  // Nama murid untuk e-Kehadiran luar talian luput 7 hari (assets/imbas/kelas-luar.js): padam walaupun /hk tidak dibuka
  try { var kl = JSON.parse(localStorage.getItem('hk_kelas') || 'null'); if (kl && !(Date.now() - kl.masa < 7 * 86400000)) localStorage.removeItem('hk_kelas'); } catch (e) {}
  var splashHilang = false;
  function sembunyiSplash() {
    if (splashHilang) return; splashHilang = true;
    var s = $('splash'); s.classList.add('hilang'); setTimeout(function () { s.remove(); }, 450);
  }
  $('laman').addEventListener('load', sembunyiSplash);
  // Sediakan sambungan log masuk lebih awal di belakang tabir, selepas laman Utama siap
  $('laman').addEventListener('load', muatPintu);
  setTimeout(muatPintu, 5000);
  window.addEventListener('online', muatPintu);
  setTimeout(sembunyiSplash, navigator.onLine ? 8000 : 600);

  if ('serviceWorker' in navigator) window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () { }); });

  /* ================= Mula ================= */
  binaCip(); binaSenarai(); binaImbas(); binaBot(); binaSistemMurid(); binaPentadbir(); kemasPasang();
  var SKRIN_HASH = { '#aplikasi': 'skrin-aplikasi', '#imbas': 'skrin-imbas', '#lagi': 'skrin-lagi' };
  var awal = dariGoogle() ? 'skrin-aplikasi' : SKRIN_HASH[location.hash] || 'skrin-utama';
  // Buang ?source=pwa supaya pautan /app#aplikasi dari laman web (tab Utama) hanya menukar skrin, bukan memuat semula aplikasi
  if (/^\?source=(pwa|app)$/.test(location.search)) { try { history.replaceState(history.state, '', location.pathname + location.hash); } catch (e) { } }
  window.addEventListener('hashchange', function () { if (dariGoogle()) return tukar('skrin-aplikasi'); if ($('lapisan').hidden) tukar(SKRIN_HASH[location.hash] || 'skrin-utama'); });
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
