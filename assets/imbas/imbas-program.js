/* Pengimbas QR untuk e-Hadir Program.
 * Kamera tidak dibenarkan di dalam iframe Apps Script, jadi halaman pembungkus ini yang mengimbas.
 * Sistem -> {smka:'hp-imbas', no}   Halaman -> {smka:'hp-buka'|'hp-kod'|'hp-tutup', no, kod?, ralat?}
 * Hanya kod 6 angka daripada QR program dihantar kembali, dan hanya kepada iframe sistem ini. */
(function () {
  'use strict';
  var bingkai = document.querySelector('iframe'), PUSTAKA = '/assets/imbas/html5-qrcode-2.3.8.min.js', kini = null;

  function dalamBingkai(w) {
    for (var i = 0; w && i < 8; i++) { if (w === bingkai.contentWindow) return true; if (w === w.parent) return false; w = w.parent; }
    return false;
  }
  function muat() {
    if (window.Html5Qrcode) return Promise.resolve();
    return new Promise(function (ok, gagal) {
      var s = document.createElement('script'); s.src = PUSTAKA; s.onload = ok;
      s.onerror = function () { s.remove(); gagal(new Error('pustaka')); }; document.head.appendChild(s);
    });
  }
  function lukis() {
    var d = document.createElement('div');
    d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Imbas QR program');
    d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#0b1430;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:20px;box-sizing:border-box;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:center';
    d.innerHTML = '<div style="font-weight:800;font-size:19px">Imbas QR pada skrin program</div>' +
      '<div id="hpKamera" style="width:min(86vw,58vh,420px);min-height:200px;border-radius:18px;overflow:hidden;background:#000"></div>' +
      '<div id="hpNota" role="status" style="font-size:14.5px;line-height:1.45;min-height:42px;max-width:360px">Membuka kamera…</div>' +
      '<button type="button" style="min-height:50px;padding:0 26px;border-radius:14px;border:1.5px solid rgba(255,255,255,.5);background:transparent;color:#fff;font:700 15px system-ui,sans-serif">Taip kod sahaja</button>';
    d.querySelector('button').onclick = function () { tutup({}); };
    document.body.appendChild(d); return d;
  }
  function hentiKamera(k) {
    if (k.q && k.hidup) { k.hidup = false; k.q.stop().then(function () { k.q.clear(); }, function () {}).then(function () { k.d.remove(); }); k.d.style.display = 'none'; }
    else k.d.remove();
  }
  function tutup(o) {
    var k = kini; if (!k) return; kini = null; hentiKamera(k);
    k.win.postMessage(Object.assign({ smka: 'hp-tutup', no: k.no }, o), k.asal);
  }
  function kod(teks) {
    var k = kini, m = /[?&]hp=(\d{6})(?:[&#]|$)/.exec(teks); if (!k) return;
    if (!m) { k.d.querySelector('#hpNota').textContent = 'Ini bukan QR program. Imbas QR yang dipaparkan pada skrin.'; return; }
    kini = null; hentiKamera(k);
    try { navigator.vibrate(60); } catch (e) {}
    k.win.postMessage({ smka: 'hp-kod', no: k.no, kod: m[1] }, k.asal);
  }

  window.addEventListener('message', function (ev) {
    var d = ev.data;
    if (!d || d.smka !== 'hp-imbas' || typeof d.no !== 'number') return;
    if (!/^https:\/\/[a-z0-9-]+-script\.googleusercontent\.com$/.test(ev.origin) || !dalamBingkai(ev.source)) return;
    if (kini) { var lama = kini; kini = null; hentiKamera(lama); }
    var k = kini = { win: ev.source, asal: ev.origin, no: d.no, d: lukis() };
    k.win.postMessage({ smka: 'hp-buka', no: k.no }, k.asal);
    muat().then(function () {
      if (kini !== k) return;
      k.q = new Html5Qrcode('hpKamera', { formatsToSupport: [0], verbose: false });
      return k.q.start({ facingMode: 'environment' }, { fps: 10, aspectRatio: 1 }, function (t) { if (kini === k) kod(String(t)); }, function () {}).then(function () {
        k.hidup = true;
        if (kini !== k) { hentiKamera(k); return; }
        k.d.querySelector('#hpNota').textContent = 'Halakan kamera ke QR. Ia dibaca sendiri.';
      });
    }).catch(function (e) {
      if (kini !== k) return;
      tutup({ ralat: /NotAllowed|Permission/i.test(String(e)) ? 'Kebenaran kamera ditolak. Benarkan kamera untuk smkasajaya.my, atau taip kod 6 angka pada skrin.' : 'Kamera tidak dapat dibuka. Taip kod 6 angka pada skrin.' });
    });
  });
})();
