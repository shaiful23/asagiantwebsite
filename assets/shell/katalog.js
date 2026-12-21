/* Katalog sistem untuk aplikasi SMK Asajaya (/app).
 *
 * Setiap item menunjuk kepada HALAMAN PEMBUNGKUS di smkasajaya.my (contoh /teachin), bukan terus
 * ke URL /exec Apps Script. Log masuk dan kawalan akses kekal dalam setiap sistem (Pusat SSO);
 * senarai ini hanya pintasan, tidak membuka sebarang data.
 *
 * Tambah sistem baharu: tambah satu baris di sini (laluan halaman pembungkus yang sedia ada).
 *   k  = kategori: guru | portal | murid | dashboard | imbas | pentadbir
 *   w  = warna ikon: biru | merah | hijau | kuning | ungu
 *   atas = true -> buka di tetingkap sendiri (halaman yang enggan dibenamkan, cth. Konsol SSO)
 */
window.SMKA_KATALOG = [
  // ---- Guru & Staf ----
  { p: '/teachin', n: 'e-Teach-In', d: 'Guru tiada & guru ganti', i: 'chalkboard-teacher', k: 'guru', w: 'biru' },
  { p: '/dashboardbilik', n: 'Tempahan Bilik Khas', d: 'Tempah makmal & bilik khas', i: 'door-open', k: 'guru', w: 'hijau' },
  { p: '/erph', n: 'e-RPH', d: 'Rancangan pengajaran harian', i: 'notebook', k: 'guru', w: 'biru' },
  { p: '/epbd', n: 'e-PBD', d: 'Pentaksiran bilik darjah', i: 'check-square-offset', k: 'guru', w: 'hijau' },
  { p: '/ekbat', n: 'e-KBAT', d: 'Bank soalan KBAT', i: 'brain', k: 'guru', w: 'ungu' },
  { p: '/pbppp', n: 'e-PBPPP', d: 'Penilaian bersepadu', i: 'clipboard-text', k: 'guru', w: 'kuning' },
  { p: '/kajiantindakan', n: 'Kajian Tindakan AI', d: 'Penjana kajian tindakan', i: 'robot', k: 'guru', w: 'ungu' },
  { p: '/sabg', n: 'Agihan Beban Guru', d: 'Sistem SABG', i: 'users-three', k: 'guru', w: 'biru' },
  { p: '/takwimsekolah', n: 'Takwim Sekolah', d: 'Kalendar aktiviti', i: 'calendar-dots', k: 'guru', w: 'merah' },
  { p: '/epanduan', n: 'e-Panduan', d: 'Buku panduan pengurusan', i: 'book-open-text', k: 'guru', w: 'biru' },
  { p: '/smartopr', n: 'Penjana Smart OPR', d: 'Laporan satu muka', i: 'files', k: 'guru', w: 'kuning' },
  { p: '/pemeriksakertasomr', n: 'Pemeriksa Kertas OMR', d: 'Semak jawapan objektif', i: 'exam', k: 'guru', w: 'hijau' },
  { p: '/rekodkehadiranprogram', n: 'Kehadiran Program', d: 'Rekod hadir program', i: 'user-check', k: 'guru', w: 'hijau' },
  { p: '/ehadirpelajar', n: 'e-Hadir Pelajar', d: 'Kehadiran harian murid', i: 'calendar-check', k: 'guru', w: 'biru' },
  { p: '/edata', n: 'e-Data & Enrolmen', d: 'Data murid & kelas', i: 'address-book', k: 'guru', w: 'ungu' },
  { p: '/e-disiplin', n: 'e-Disiplin (Staf)', d: 'Rekod & merit disiplin', i: 'shield-check', k: 'guru', w: 'merah' },
  { p: '/e-kokoguru', n: 'e-Kokurikulum (Guru)', d: 'Unit beruniform, kelab, sukan', i: 'medal', k: 'guru', w: 'kuning' },
  { p: '/epajsk', n: 'e-PAJSK', d: 'Markah PAJSK', i: 'trophy', k: 'guru', w: 'kuning' },
  { p: '/rumahsukan', n: 'Rumah Sukan', d: 'Pengurusan rumah sukan', i: 'soccer-ball', k: 'guru', w: 'hijau' },
  { p: '/e-asramawarden', n: 'e-Asrama (Warden)', d: 'Pengurusan asrama', i: 'bed', k: 'guru', w: 'biru' },
  { p: '/headcountspm', n: 'Headcount SPM', d: 'Sasaran & analisis SPM', i: 'target', k: 'guru', w: 'merah' },
  { p: '/headcountstpm', n: 'Headcount STPM', d: 'Sasaran & analisis STPM', i: 'target', k: 'guru', w: 'ungu' },
  { p: '/spp-mr', n: 'Peperiksaan MR', d: 'Pengurusan peperiksaan', i: 'books', k: 'guru', w: 'biru' },
  { p: '/sijilakuanpelajar-t5', n: 'Sijil Akuan T5', d: 'Sijil akuan pelajar', i: 'certificate', k: 'guru', w: 'kuning' },
  { p: '/sijilakuanpelajar-t6', n: 'Sijil Akuan T6', d: 'Sijil akuan pelajar', i: 'certificate', k: 'guru', w: 'ungu' },
  { p: '/sijilberhentisekolah-gt', n: 'Sijil Berhenti (Guru Kelas)', d: 'Permohonan sijil berhenti', i: 'certificate', k: 'guru', w: 'merah' },
  { p: '/pecutankimia-guru', n: 'Pecutan Kimia (Guru)', d: 'Dashboard guru', i: 'flask', k: 'guru', w: 'hijau' },

  // ---- Portal ----
  { p: '/portalpengurusansmka', n: 'Portal Pengurusan', d: 'Pengurusan bersepadu', i: 'buildings', k: 'portal', w: 'biru' },
  { p: '/portalbidang', n: 'Bidang Kurikulum', d: 'Portal bidang kurikulum', i: 'book-bookmark', k: 'portal', w: 'ungu' },
  { p: '/bidangbahasa', n: 'Bidang Bahasa', d: 'Portal bidang', i: 'globe-hemisphere-east', k: 'portal', w: 'merah' },
  { p: '/bidangsains&matematik', n: 'Bidang Sains & Matematik', d: 'Portal bidang', i: 'atom', k: 'portal', w: 'hijau' },
  { p: '/bidangkemanusiaan', n: 'Bidang Kemanusiaan', d: 'Portal bidang', i: 'users', k: 'portal', w: 'kuning' },
  { p: '/bidangteknik&vokasional', n: 'Bidang Teknik & Vokasional', d: 'Portal VOTEK', i: 'lightning', k: 'portal', w: 'biru' },
  { p: '/portalguru-perdana', n: 'Portal Guru Perdana', d: 'Guru perdana', i: 'chalkboard', k: 'portal', w: 'biru' },
  { p: '/portalppki', n: 'Portal PPKI', d: 'Program pendidikan khas', i: 'heart', k: 'portal', w: 'merah' },
  { p: '/portalgate', n: 'Portal GATE', d: 'Program GATE', i: 'star', k: 'portal', w: 'kuning' },

  // ---- Murid ----
  { p: '/portalakademikpelajar', n: 'Portal Akademik Pelajar', d: 'Keputusan & akademik', i: 'student', k: 'murid', w: 'biru' },
  { p: '/e-disiplinmurid', n: 'e-Disiplin (Murid)', d: 'Rekod disiplin saya', i: 'shield-check', k: 'murid', w: 'merah' },
  { p: '/e-kokomurid', n: 'e-Kokurikulum (Murid)', d: 'Penglibatan koko saya', i: 'medal', k: 'murid', w: 'kuning' },
  { p: '/e-asramamurid', n: 'e-Asrama (Penghuni)', d: 'Portal penghuni asrama', i: 'bed', k: 'murid', w: 'biru' },
  { p: '/rumahsukanmurid', n: 'Rumah Sukan (Murid)', d: 'Portal murid', i: 'soccer-ball', k: 'murid', w: 'hijau' },
  { p: '/deklarasipelajar', n: 'Deklarasi Pelajar', d: 'Borang deklarasi', i: 'identification-card', k: 'murid', w: 'ungu' },
  { p: '/pecutankimia', n: 'Pecutan Akhir Kimia', d: 'Latihan kimia SPM', i: 'flask', k: 'murid', w: 'hijau' },
  { p: '/sainsinteraktif', n: 'SainsInteraktif', d: 'Pembelajaran sains', i: 'atom', k: 'murid', w: 'ungu' },
  { p: '/sijilberhentisekolah', n: 'Sijil Berhenti Sekolah', d: 'Mohon sijil berhenti', i: 'certificate', k: 'murid', w: 'kuning' },

  // ---- Dashboard ----
  { p: '/dashboardkehadiran', n: 'Kehadiran Staf', d: 'Analisis kehadiran staf', i: 'chart-bar', k: 'dashboard', w: 'biru' },
  { p: '/keberadaanguru', n: 'Keberadaan Guru', d: 'Di mana guru sekarang', i: 'map-pin', k: 'dashboard', w: 'hijau' },
  { p: '/keberadaanstaf', n: 'Keberadaan Staf', d: 'Staf sokongan', i: 'map-pin', k: 'dashboard', w: 'kuning' },
  { p: '/dashboardpejabat', n: 'Keberadaan Pengurusan', d: 'Pengurusan & staf AKP', i: 'gauge', k: 'dashboard', w: 'ungu' },
  { p: '/dashboardsainsinteraktif', n: 'Dashboard SainsInteraktif', d: 'Prestasi SainsInteraktif', i: 'chart-line-up', k: 'dashboard', w: 'merah' },

  // ---- Imbas (tab Imbas) ----
  // Imbas Terus: peranti didaftar sekali oleh staf yang ada akses (dalam sistem) + PIN; tanpa itu hanya arahan dipaparkan.
  { p: '/ed', n: 'Imbas Terus e-Disiplin', d: 'Peranti berdaftar · boleh luar talian', i: 'lightning', k: 'imbas', w: 'merah' },
  { p: '/ea', n: 'Imbas Terus e-Asrama', d: 'Peranti berdaftar · boleh luar talian', i: 'lightning', k: 'imbas', w: 'hijau' },
  { p: '/pengimbasomr', n: 'Pengimbas OMR', d: 'Diproses dalam peranti ini', i: 'scan', k: 'imbas', w: 'ungu' },
  // Pengimbas QR yang perlu tiket sesi: dibuka dari dalam sistem selepas log masuk SSO, jadi kad membuka sistem itu.
  { p: '/ehadirpelajar', n: 'Imbas QR Kelas', d: 'Log masuk e-Hadir, kemudian Imbas QR', i: 'qr-code', k: 'imbas-sistem', w: 'biru' },
  { p: '/e-disiplin', n: 'Imbas QR e-Disiplin', d: 'Log masuk e-Disiplin, kemudian Kamera', i: 'shield-check', k: 'imbas-sistem', w: 'merah' },
  { p: '/e-asramawarden', n: 'Imbas QR Asrama', d: 'Log masuk Portal Warden, kemudian Imbas QR', i: 'bed', k: 'imbas-sistem', w: 'hijau' },

  // ---- Pentadbir (tab Lagi) ----
  { p: '/konsolsso', n: 'Konsol Pentadbir SSO', d: 'Akaun, akses & audit', i: 'shield-star', k: 'pentadbir', w: 'biru', atas: true },
  { p: '/adminsmart', n: 'Portal Admin SMART', d: 'Pentadbir Sistem SMART', i: 'user-circle-gear', k: 'pentadbir', w: 'ungu' },
  { p: '/dashboardpejabat-admin', n: 'Admin Keberadaan Pengurusan', d: 'Kemas kini keberadaan', i: 'user-circle-gear', k: 'pentadbir', w: 'kuning' }
];

window.SMKA_KATEGORI = [
  { k: 'semua', n: 'Semua', i: 'squares-four' },
  { k: 'guru', n: 'Guru & Staf', i: 'chalkboard-teacher' },
  { k: 'portal', n: 'Portal', i: 'buildings' },
  { k: 'murid', n: 'Murid', i: 'student' },
  { k: 'dashboard', n: 'Dashboard', i: 'chart-bar' }
];
