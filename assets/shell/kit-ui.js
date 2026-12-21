/* Kit UI Mudah Alih SMK Asajaya (skrip) - SALINAN dari repo gas-smk-asajaya _shared/KitUISkrip.html (21 Dis 2026). */
(function () {
  'use strict';
  var KitUI = window.KitUI = window.KitUI || {};
  var gerakKurang = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var sentuh = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

  /* ---------- Header tetap: bayang bila halaman ditatal; FAB mengecil bila tatal ke bawah ---------- */
  var yAkhir = 0, dijadual = false;
  function semakTatal() {
    dijadual = false;
    var y = window.scrollY || document.documentElement.scrollTop || 0;
    var k = document.querySelector('.ma-kepala');
    if (k) k.classList.toggle('bertindan', y > 4);
    var fab = document.querySelector('.ma-fab');
    if (fab && Math.abs(y - yAkhir) > 6) fab.classList.toggle('kecil', y > yAkhir && y > 80);
    yAkhir = y;
  }
  window.addEventListener('scroll', function () { if (!dijadual) { dijadual = true; requestAnimationFrame(semakTatal); } }, { passive: true });

  /* ---------- Skrin & peralihan ----------
     KitUI.tukarSkrin('view-x')  -> papar <section class="ma-skrin" id="view-x">, sorot .ma-nav-item[data-skrin="view-x"].
     Arah gelongsor ikut susunan butang dalam bar navigasi. Kedudukan tatal setiap skrin diingati. */
  var skrinSemasa = null, tatalSkrin = {};
  function indeksSkrin(id) {
    var b = Array.prototype.slice.call(document.querySelectorAll('.ma-nav-item[data-skrin]'));
    for (var i = 0; i < b.length; i++) if (b[i].getAttribute('data-skrin') === id) return i;
    return -1;
  }
  KitUI.tukarSkrin = function (id) {
    var baru = document.getElementById(id);
    if (!baru) return;
    if (!skrinSemasa) { var a = document.querySelector('.ma-skrin.aktif'); skrinSemasa = a ? a.id : null; }
    var lama = skrinSemasa;
    document.querySelectorAll('.ma-nav-item[data-skrin]').forEach(function (b) {
      var on = b.getAttribute('data-skrin') === id;
      b.classList.toggle('aktif', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    if (lama === id) { baru.classList.add('aktif'); return; }
    if (lama) tatalSkrin[lama] = window.scrollY;
    var iLama = indeksSkrin(lama), iBaru = indeksSkrin(id);
    var kelas = (iLama < 0 || iBaru < 0) ? 'masuk-pudar' : (iBaru > iLama ? 'masuk-kanan' : 'masuk-kiri');
    document.querySelectorAll('.ma-skrin').forEach(function (s) {
      s.classList.remove('aktif', 'masuk-kanan', 'masuk-kiri', 'masuk-pudar');
    });
    baru.classList.add('aktif');
    if (!gerakKurang) { void baru.offsetWidth; baru.classList.add(kelas); }
    window.scrollTo(0, tatalSkrin[id] || 0);
    skrinSemasa = id;
    var fab = document.querySelector('.ma-fab'); if (fab) fab.classList.remove('kecil');
  };
  KitUI.skrinSemasa = function () { return skrinSemasa; };

  /* ---------- Helaian bawah (modal) ----------
     <div class="ma-helaian" id="x"><div class="ma-helaian-kotak"><div class="ma-pemegang"></div>...</div></div>
     KitUI.buka('x'), KitUI.tutup('x'). Tutup dengan: ketik latar, kekunci Escape, atau seret pemegang ke bawah. */
  var pemanggilTutup = {};
  KitUI.bilaTutup = function (id, fn) { pemanggilTutup[id] = fn; };
  KitUI.buka = function (id) {
    var h = document.getElementById(id); if (!h) return;
    h.classList.remove('tutup-anim');
    h.classList.add('buka');
    document.documentElement.style.overflow = 'hidden';
    var kotak = h.querySelector('.ma-helaian-kotak'); if (kotak) { kotak.style.transform = ''; kotak.scrollTop = 0; }
    // Papan kekunci telefon tidak dibuka sendiri; di komputer, fokus ke medan pertama.
    if (!sentuh) {
      var f = h.querySelector('input:not([readonly]):not([type=hidden]),textarea,.ma-btn');
      if (f) setTimeout(function () { try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); } }, 80);
    }
  };
  KitUI.tutup = function (id) {
    var h = document.getElementById(id); if (!h || !h.classList.contains('buka')) return;
    var selesai = function () {
      h.classList.remove('buka', 'tutup-anim');
      if (!document.querySelector('.ma-helaian.buka')) document.documentElement.style.overflow = '';
    };
    if (gerakKurang) selesai(); else { h.classList.add('tutup-anim'); setTimeout(selesai, 200); }
    if (pemanggilTutup[id]) { try { pemanggilTutup[id](); } catch (e) { } }
  };
  KitUI.tutupSemua = function () {
    document.querySelectorAll('.ma-helaian.buka').forEach(function (h) { KitUI.tutup(h.id); });
  };
  document.addEventListener('click', function (e) {
    var h = e.target;
    if (h && h.classList && h.classList.contains('ma-helaian') && h.classList.contains('buka')) KitUI.tutup(h.id);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') KitUI.tutupSemua(); });

  // Seret pemegang ke bawah untuk menutup helaian
  var seret = null;
  document.addEventListener('pointerdown', function (e) {
    var p = e.target.closest && e.target.closest('.ma-pemegang'); if (!p) return;
    var kotak = p.closest('.ma-helaian-kotak');
    seret = { kotak: kotak, y0: e.clientY, dy: 0, id: kotak.parentNode.id };
    kotak.style.transition = 'none';
    try { p.setPointerCapture(e.pointerId); } catch (er) { }
  });
  document.addEventListener('pointermove', function (e) {
    if (!seret) return;
    seret.dy = Math.max(0, e.clientY - seret.y0);
    seret.kotak.style.transform = 'translateY(' + seret.dy + 'px)';
  });
  function tamatSeret() {
    if (!seret) return;
    var s = seret; seret = null;
    s.kotak.style.transition = 'transform .2s cubic-bezier(.22,.61,.36,1)';
    if (s.dy > 90) { s.kotak.style.transform = 'translateY(100%)'; setTimeout(function () { KitUI.tutup(s.id); s.kotak.style.transition = ''; }, 180); }
    else { s.kotak.style.transform = ''; setTimeout(function () { s.kotak.style.transition = ''; }, 200); }
  }
  document.addEventListener('pointerup', tamatSeret);
  document.addEventListener('pointercancel', tamatSeret);

  /* ---------- Toast ----------
     KitUI.toast('Teks', 'ok' | 'ralat' | 'amaran'). Perlu <div class="ma-toast" id="ma-toast"><i></i><span></span></div>
     (dicipta sendiri jika tiada). */
  var pemasaToast;
  KitUI.toast = function (teks, jenis) {
    jenis = jenis || 'ok';
    var t = document.getElementById('ma-toast');
    if (!t) {
      t = document.createElement('div'); t.id = 'ma-toast'; t.className = 'ma-toast';
      t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite');
      t.appendChild(document.createElement('i')); t.appendChild(document.createElement('span'));
      document.body.appendChild(t);
    }
    t.className = 'ma-toast tunjuk ' + jenis;
    t.querySelector('i').className = jenis === 'ok' ? 'ph-fill ph-check-circle' : (jenis === 'amaran' ? 'ph-fill ph-info' : 'ph-fill ph-warning-circle');
    t.querySelector('span').textContent = teks;
    clearTimeout(pemasaToast);
    pemasaToast = setTimeout(function () { t.classList.remove('tunjuk'); }, 3800);
  };

  /* ---------- Lencana bar navigasi ---------- */
  KitUI.lencana = function (id, n) {
    var el = document.getElementById(id); if (!el) return;
    el.textContent = n > 99 ? '99+' : String(n || 0);
    if (n) el.removeAttribute('data-kosong'); else el.setAttribute('data-kosong', '');
  };
})();
