/* =========================================================================
   e-Kehadiran kelas semasa tiada internet: dikongsi hk.html dan kehadiranqrscanner.html.
   Data murid dalam telefon (localStorage hk_kelas):
   - hanya NAMA murid bagi kelas dalam jadual guru yang mendaftar telefon ini, dengan kod rawak;
     tiada No. KP dan tiada gambar;
   - luput 7 hari selepas dimuat turun (dipadam bila mana-mana halaman ini atau /app dibuka);
   - dipadam bila telefon dinyahdaftar, dibatalkan atau didaftar oleh guru lain.
   Rekod yang menunggu dihantar (ekhd_luar) menyimpan kod murid, bukan nama.
   ========================================================================= */
window.KelasLuar = (function () {
  'use strict';
  var K = 'hk_kelas', HARI_MS = 86400000, HARI = ['AHAD', 'ISNIN', 'SELASA', 'RABU', 'KHAMIS', 'JUMAAT', 'SABTU'];
  var nama = function (s) { return String(s || '').toUpperCase().replace(/\s+/g, ' ').trim(); };
  var minit = function (h) { var p = String(h || '').split(':'); return Number(p[0]) * 60 + Number(p[1]); };
  function buang() { try { localStorage.removeItem(K); } catch (e) {} }

  // Data kelas milik guru ini yang belum luput, atau null
  function baca(guru) {
    var v = null; try { v = JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) {}
    if (!v) return null;
    var umur = Date.now() - v.masa;
    if (!v.kelas || nama(v.oleh) !== nama(guru) || !(umur < (v.hariSimpan || 7) * HARI_MS) || umur < -HARI_MS) { buang(); return null; }
    return v;
  }
  // Muat turun semula jika lebih 12 jam. Menyelesaikan jawapan pelayan, atau null jika tidak perlu / gagal.
  function segar(api, guru, paksa) {
    var ada = baca(guru);
    if (!paksa && ada && Date.now() - ada.masa < HARI_MS / 2) return Promise.resolve(null);
    return api('kelasLuarTalian', {}, 45000).then(function (r) {
      if (r && r.success) { r.oleh = guru; r.masa = Date.now(); delete r.success; try { localStorage.setItem(K, JSON.stringify(r)); } catch (e) { buang(); } }
      return r;
    }, function () { return null; });
  }
  function cari(guru, kod) {
    var v = baca(guru), k = String(kod || '').trim().toUpperCase(); if (!v) return { ada: false };
    var padan = function (x) { return String(x.kod).toUpperCase() === k || (!!x.kodLain && x.kodLain === k) || nama(x.kelas) === nama(k); };
    var saya = v.kelas.filter(padan)[0], lain = saya ? null : (v.kelasLain || []).filter(padan)[0];
    return { ada: true, saya: saya, lain: lain, v: v };
  }
  // Data borang, bentuk sama seperti jawapan imbasKelas. null jika kelas ini tiada dalam telefon.
  function borang(guru, kod, masa) {
    var c = cari(guru, kod); if (!c.saya) return null;
    var k = c.saya, v = c.v, d = new Date(masa), hari = HARI[d.getDay()], m = d.getHours() * 60 + d.getMinutes();
    var j = k.jadual.filter(function (x) { return x.hari === hari && m >= minit(x.mula) - 10 && m < (x.tamat ? minit(x.tamat) : 1440); })[0] || null;
    return { luar: true, dimuat: v.masa, kelas: k.kelas, bilik: k.bilik, hari: hari, slot: j ? { slot: j.mula, mula: j.mula, tamat: j.tamat } : null,
      jadual: j ? { subjek: j.subjek, milikSaya: true } : null, subjekCadangan: j ? j.subjek : (k.jadual[0] || {}).subjek || v.subjekSaya[0] || '', jenisCadangan: 'GURU SUBJEK',
      subjekSaya: v.subjekSaya, senaraiSubjek: v.senaraiSubjek, senaraiJenis: v.senaraiJenis, sebab: v.sebab,
      murid: k.murid.map(function (x) { return { k: x.k, nama: x.nama, hadir: true, kodSebab: '' }; }) };
  }
  function giliran(o) {                                                 // o: { api, nama, ubah, buka, berjaya }
    return window.GiliranImbas({
      kunci: 'ekhd_luar', api: o.api, nama: o.nama, ubah: o.ubah, buka: o.buka, berjaya: o.berjaya, tamat: 40000,
      hantarApa: function (x) {
        var d = x.data || {};
        return ['rekodKehadiranSubjek', { idPermintaan: 'L' + x.id, kelas: x.nama || x.kod, subjek: d.subjek, jenis: d.jenis, bilik: d.bilik, catatan: d.catatan,
          tidakHadir: JSON.stringify(d.tidakHadir || []), masa: x.masa, simpan: x.simpan, tk: new Date().toISOString() }];
      },
      kekal: function (r) {
        if (r.kekalBaharu) return r.message;
        if (r.sebabDitukar && r.sebabDitukar.length) return 'Rekod sudah diterima. Sebab "ponteng kelas" ditukar mengikut rekod Guru Tingkatan (tidak hadir ke sekolah) bagi: ' + r.sebabDitukar.join(', ') + '.';
        return '';
      },
      teks: { benda: 'rekod kelas', tolak: 'Baca nota setiap rekod. Buka borang untuk membetulkannya, atau padam jika sudah selesai.', padam: 'Padam rekod kelas ini dari telefon?',
        lama: 'Rekod sesi ini melalui e-Kehadiran jika perlu.', daftar: 'Daftar semula melalui e-Kehadiran › Imbas QR Kelas › Daftar telefon.',
        tajuk: function (x) { var d = x.data; return (x.nama || 'Kod ' + x.kod) + (d ? ' · ' + d.subjek + ' · ' + (d.tidakHadir || []).length + ' tidak hadir' : ''); } },
      fail: ['/hk', '/kehadiranqrscanner', '/assets/imbas/giliran.js?v=3', '/assets/imbas/kelas-luar.js?v=3', '/assets/imbas/kelas-luar.css?v=1', '/assets/imbas/imbas.css?v=1', '/assets/imbas/html5-qrcode-2.3.8.min.js', '/assets/imbas/ikon.woff2', '/assets/phosphor/fill.css'],
      sedia: function () {
        var v = baca(o.nama()); if (!v) return { ya: false, teks: 'Senarai kelas belum disimpan. Biarkan halaman ini terbuka sebentar dengan internet.' };
        var t = function (ms) { return new Date(ms).toLocaleDateString('ms-MY', { day: 'numeric', month: 'short' }); };
        if (!v.kelas.length) return { ya: true, teks: 'Sedia offline. Tiada kelas dalam jadual anda, jadi hanya kelas dan masa disimpan.' };
        return { ya: true, teks: 'Sedia offline: ' + v.kelas.length + ' kelas anda disimpan sehingga ' + t(v.masa + (v.hariSimpan || 7) * HARI_MS) };
      }
    });
  }
  return { baca: baca, segar: segar, cari: cari, borang: borang, buang: buang, giliran: giliran };
})();
