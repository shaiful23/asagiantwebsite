/* =========================================================================
   Imbasan pulang/kembali e-Asrama luar talian: dikongsi ea.html dan e-asramaqrscanner.html.
   Muat selepas giliran.js. Telefon hanya menyimpan kod QR, pulang/kembali, masa dan nama warden;
   nama, bilik dan gambar penghuni tidak disimpan. Pelayan menyusun rekod ikut masa imbasan sebenar.
   opsyen: { api, nama, berjaya, ditolak, ubah, hantarApa (pilihan) }
   ========================================================================= */
window.AsramaLuar = function (opsyen) {
  'use strict';
  var label = function (jenis) { return jenis === 'CheckIn' ? 'Kembali ke asrama' : 'Pulang ke rumah'; };
  var medan = function (x) { return { k: x.kod, jenis: x.jenis, h: x.id, masa: x.masa, tk: new Date().toISOString() }; };
  var G = GiliranImbas({
    kunci: 'ea_luar',
    api: opsyen.api, nama: opsyen.nama, berjaya: opsyen.berjaya, ditolak: opsyen.ditolak, ubah: opsyen.ubah,
    hantarApa: opsyen.hantarApa || function (x) { return ['rekodTerus', medan(x)]; },
    kekal: function (r) { return r.semak ? r.amaran : ''; },            // direkod, tetapi warden perlu menyemak rekod penghuni
    fail: ['/ea', '/e-asramaqrscanner', '/assets/imbas/giliran.js?v=3', '/assets/imbas/asrama-luar.js?v=1', '/assets/imbas/imbas.css?v=1', '/assets/imbas/kelas-luar.css?v=1', '/assets/imbas/html5-qrcode-2.3.8.min.js', '/assets/imbas/ikon.woff2'],
    teks: {
      tolak: 'Baca sebab setiap imbasan. Cuba semula untuk menghantarnya lagi, atau padam jika tidak diperlukan.',
      padam: 'Padam imbasan ini daripada telefon? Jika ia belum diterima, rekod pulang atau kembali ini tidak akan dibuat.',
      lama: 'Buat rekod manual untuk penghuni ini jika perlu.',
      daftar: 'Daftar semula melalui e-Asrama › Imbas QR › Daftar telefon.',
      tiket: 'Tutup halaman ini dan buka semula pengimbas dari Portal Warden.',
      tajuk: function (x) { return label(x.jenis) + ' · kod …' + String(x.kod).slice(-6); }
    }
  });
  // Simpan satu imbasan. 'ada' = imbasan terakhir kod ini, jenis sama, masih menunggu dihantar.
  function simpan(kod, jenis) {
    var l = G.tertangguh().filter(function (x) { return x.kod === kod; }), akhir = l[l.length - 1];
    if (akhir && akhir.jenis === jenis) return { status: 'ada', x: akhir };
    return G.tambah(kod, { jenis: jenis });
  }
  // Kod daripada kad penghuni: pautan …/ea?k=KOD, atau KodQR / ID lama tanpa pautan. '' jika QR lain.
  function kodDariQR(t) {
    var m = /^https:\/\/(?:www\.)?smkasajaya\.my\/ea(?:\.html)?\?(?:.*&)?k=([A-Za-z0-9]{4,20})/.exec(t);
    return m ? m[1].toUpperCase() : /^[A-Za-z0-9_-]{2,40}$/.test(t) ? t : '';
  }
  // Hantar dahulu imbasan lama bagi kod yang sama supaya urutan pulang/kembali betul. true jika tiada yang tertinggal.
  async function dahulukan(kod, kecuali) {
    var l = G.tertangguh().filter(function (x) { return x.kod === kod && x.id !== kecuali; });
    for (var i = 0; i < l.length; i++) {
      var h = await G.hantar(l[i]);
      if (h.jenis === 'OK') { if (opsyen.berjaya) opsyen.berjaya(l[i], h.r); }
      else if (h.jenis === 'TOLAK') { if (opsyen.ditolak) opsyen.ditolak(l[i], h.r); }
      else return h;
    }
    return true;
  }
  async function hantar(x) { var d = await dahulukan(x.kod, x.id); return d === true ? G.hantar(x) : d; }
  return Object.assign({}, G, { hantar: hantar, dahulukan: dahulukan, simpan: simpan, medan: medan, label: label, kodDariQR: kodDariQR });
};
