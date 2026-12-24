/* Salinan takwim umum untuk dibaca tanpa internet. Dikongsi app.html, takwimsekolah.html dan takwimluar.html.
 * Disimpan: nama program, kategori, tarikh, masa, tempat dan senarai cuti (data paparan awam takwim sahaja).
 * Salinan diganti hanya selepas data baharu diterima dengan lengkap. */
window.TakwimLuar = (function () {
  'use strict';
  var EXEC = 'https://script.google.com/macros/s/AKfycbw9hx-_uG9wyayDtPkUSkE9OQSsfhI1joN2X8WPfin27m6x92TTdkjrwSxYXvyk2xeQpw/exec';
  var KUNCI = 'smka-takwim', SEGAR_MS = 6 * 3600000, sedang = null;

  function sah(d) { return !!(d && Array.isArray(d.program) && Array.isArray(d.cuti) && d.masa > 0); }
  function baca() { try { var d = JSON.parse(localStorage.getItem(KUNCI) || 'null'); return sah(d) ? d : null; } catch (e) { return null; } }

  function minta() {
    return new Promise(function (ok, gagal) {
      var cb = 'cb_' + Date.now() + '_' + Math.floor(Math.random() * 1e5), s = document.createElement('script'), siap = false;
      var habis = function (fn, v) { if (siap) return; siap = true; clearTimeout(t); s.remove(); window[cb] = function () { delete window[cb]; }; fn(v); };
      window[cb] = function (d) { habis(ok, d); };
      s.onerror = function () { habis(gagal, new Error('Gagal sambung ke pelayan.')); };
      var t = setTimeout(function () { habis(gagal, new Error('Tamat masa menunggu pelayan.')); }, 25000);
      s.src = EXEC + '?apiAction=takwimLuar&callback=' + cb;
      document.head.appendChild(s);
    });
  }
  /* Ambil salinan baharu jika salinan sedia ada lebih 6 jam (atau paksa). Menyelesaikan true jika salinan diganti. */
  function segar(paksa) {
    var ada = baca();
    if (!navigator.onLine || (!paksa && ada && Math.abs(Date.now() - ada.masa) < SEGAR_MS)) return Promise.resolve(false);
    if (sedang) return sedang;
    sedang = minta().then(function (r) {
      var d = r && r.success ? { masa: Date.now(), program: r.program, cuti: r.cuti } : null;
      if (!sah(d)) return false;
      try { localStorage.setItem(KUNCI, JSON.stringify(d)); return true; } catch (e) { return false; }
    }, function () { return false; }).then(function (v) { sedang = null; return v; });
    return sedang;
  }
  return { baca: baca, segar: segar };
})();
