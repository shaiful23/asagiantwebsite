/* Katalog sistem untuk aplikasi SMK Asajaya (/app).
 *
 * Setiap item menunjuk kepada HALAMAN PEMBUNGKUS di smkasajaya.my (contoh /teachin), bukan terus
 * ke URL /exec Apps Script. Log masuk dan kawalan akses kekal dalam setiap sistem (Pusat SSO);
 * senarai ini hanya pintasan, tidak membuka sebarang data.
 *
 * Tambah sistem baharu: tambah satu baris di sini (laluan halaman pembungkus yang sedia ada).
 *   k  = kategori: guru | portal | murid | dashboard | imbas | pentadbir
 *   g  = kumpulan dalam "Sistem anda" (lihat SMKA_KUMPULAN di bawah). Untuk alih kad, tukar nilai g sahaja.
 *        Ini susunan paparan semata-mata; siapa boleh buka sistem apa tetap ditentukan oleh Pusat SSO.
 *        Sistem Pusat SSO yang tiada g tetap dipaparkan, dalam "Lain-lain" di hujung senarai.
 *   w  = warna ikon: biru | merah | hijau | kuning | ungu
 *   lama = nama dahulu dalam Pusat SSO yang dipaparkan sebagai n (selagi nama di Konsol SSO belum ditukar)
 *   sorok = true -> tidak dipaparkan sebagai kad di mana-mana senarai (portal yang hanya senarai pautan ke sistem lain)
 *   atas = true -> buka di tetingkap sendiri (halaman yang enggan dibenamkan, cth. Konsol SSO)
 */
window.SMKA_KATALOG = [
  // ---- Guru & Staf ----
  { p: '/teachin', g: 'staf', x: 'AKfycbzPeZxkpU2Wg1ZJGGnBQNlQ2t5uUfSqxEk7IVShb-6RvaFm_f1J40h4-ilD0_S-hVgg', n: 'eJadual Waktu & Teach-In', d: 'Jadual guru, jadual kelas & guru ganti', i: 'chalkboard-teacher', k: 'guru', w: 'biru' },
  { p: '/dashboardbilik', g: 'urus', x: 'AKfycbyJY6vcHuQyHLRtQuiiyvhoyJxrKHw47knSNu5dHNLk6kYsNaWp35qDwSbJCACs2kHa', n: 'Tempahan Bilik Khas', d: 'Tempah makmal & bilik khas', i: 'door-open', k: 'guru', w: 'hijau' },
  { p: '/erph', g: 'pdp', x: 'AKfycbzHxyIHMhM_ZHzYVgCxOV4Caqysqc5oA2i_uQ1nYRrAQn_zmzPJdCA7E75G_7HdEMQ', n: 'e-RPH', d: 'Rancangan pengajaran harian', i: 'notebook', k: 'guru', w: 'biru' },
  { p: '/epbd', g: 'taksir', x: 'AKfycbwHllBZ-y2rwpqpyMJO4qfpgj0tOhv2-lpQVZGtlcaI_rcvkXnuionQJM2lZcU8zTqLMQ', n: 'e-PBD', d: 'Pentaksiran bilik darjah', i: 'check-square-offset', k: 'guru', w: 'hijau' },
  { p: '/ekbat', g: 'pdp', x: 'AKfycbwfjBvxygUkqgi1b2mZhfYBCDDbjmhbd-lSb5oO-cZS2Esdat0bY9O98YFQSyqNFVWG', n: 'eKBAT PdP', lama: ['ISSPK KBAT PdP (eKBAT)'], d: 'Instrumen Standard Penilaian Pembudayaan Kemahiran Berfikir Aras Tinggi', i: 'brain', k: 'guru', w: 'ungu' },
  { p: '/pbppp', g: 'staf', x: 'AKfycbxBfkheY1p_LJVJL90CH7yxMib_EYd5IPUzWw0j8hMws-Wi655LV7bbwX9_tYrE0mpf', n: 'e-PBPPP', d: 'Penilaian bersepadu', i: 'clipboard-text', k: 'guru', w: 'kuning' },
  { p: '/kajiantindakan', g: 'pdp', x: 'AKfycbzJSLtD3G5IS20a1aeLkf_tyHIkkY4CUcW3-6g9BU_qOyrCv50Z_1DfDxuezgBKZzFUjA', n: 'eKajian Tindakan', lama: ['eLaporan KT'], d: 'Penjana laporan kajian tindakan menggunakan AI', i: 'robot', k: 'guru', w: 'ungu' },
  { p: '/sabg', g: 'staf', x: 'AKfycbyDiD5JRktdAVs2dCR9XSH3l1OpE9HX1_6vZVS4bqu4D_xZDyEBqNRWofgAhGcRTFX7', n: 'eAgihan Beban Guru', d: 'Sistem Agihan Beban Guru (SABG)', i: 'users-three', k: 'guru', w: 'biru' },
  { p: '/uruswarga', g: 'staf', x: 'AKfycbwQmIl2GPFfkrSbgnwgFxb9TYAmubWJxe5vRL9mMZx_ij2xdUOkanzquATcQBfZwTm9jw', n: 'Urus Warga', d: 'Rekod staf & gambar profil', i: 'user-focus', k: 'guru', w: 'biru' },
  { p: '/takwimsekolah', g: 'urus', x: 'AKfycbw9hx-_uG9wyayDtPkUSkE9OQSsfhI1joN2X8WPfin27m6x92TTdkjrwSxYXvyk2xeQpw', n: 'Takwim Sekolah', d: 'Kalendar aktiviti', i: 'calendar-dots', k: 'guru', w: 'merah' },
  { p: '/epanduan', g: 'urus', x: 'AKfycbwjmhg1apjhL_2R0Jt4drWjHjUSTvr-yXi2w6adCnccZ811b9qdYPsOkxvvIu8-iOJleA', n: 'e-Panduan', d: 'Buku panduan pengurusan', i: 'book-open-text', k: 'guru', w: 'biru' },
  { p: '/smartopr', g: 'urus', x: 'AKfycbw9OUrFxGeo10fda14JF6wmrZ0_x25ybtSbDeyAu1KRMwjEfdU2Yi3Ppz3coCQE7_OLWg', n: 'Penjana Smart OPR', d: 'Laporan satu muka', i: 'files', k: 'guru', w: 'kuning' },
  { p: '/pemeriksakertasomr', g: 'taksir', x: 'AKfycbzDTckR2DZY-fD1DcC_WGqo8Q8dpFHXob6iFBTCauW1q90KKZheVrgo6gLStIcQY6BF', n: 'Pemeriksa Kertas OMR', d: 'Semak jawapan objektif', i: 'exam', k: 'guru', w: 'hijau' },
  { p: '/rekodkehadiranprogram', g: 'urus', x: 'AKfycby1gKgxsKNOK08nI5T8sOTC6X8-eYOWsscqRIWT5u4NVuwquGdt9e90ZYEHNqR_5hCy', n: 'Kehadiran Program', d: 'Rekod hadir program', i: 'user-check', k: 'guru', w: 'hijau' },
  { p: '/ehadirpelajar', g: 'hem', x: 'AKfycbyAZ1w461wI9FaNEMTc8gXGCgMHI65B6GuLUwWQHAG8Oqkbbb72gnPLRfWgZ1twAzWG', n: 'e-Hadir Pelajar', d: 'Kehadiran harian murid', i: 'calendar-check', k: 'guru', w: 'biru' },
  { p: '/edata', g: 'hem', x: 'AKfycbwQfZgh8PKlhOqouL-buWprcjQyy5CGTB06N7cAc3g4gT1OUuWhJznhC99cpzAU6La3mg', n: 'e-Data & Enrolmen', d: 'Data murid & kelas', i: 'address-book', k: 'guru', w: 'ungu' },
  { p: '/e-disiplin', g: 'hem', x: 'AKfycbyq4Xz2V_J9HRlXJjOOkM_c5LARh1deihup0c7S9XuNrScvTOAIqCH4uHLSsvHdtGfsjg', n: 'eDisiplin', d: 'Rekod kesalahan disiplin beserta tindakan hukuman', i: 'shield-check', k: 'guru', w: 'merah' },
  { p: '/e-kokoguru', g: 'koko', x: 'AKfycbz--3tJIFj9Tq8D11i5NEVSIIzF6KfhQnO-ARXyb3SIXOZK9cjFIdr_ew4QMFMHzvwV', n: 'e-Kokurikulum (Guru)', d: 'Unit beruniform, kelab, sukan', i: 'medal', k: 'guru', w: 'kuning' },
  { p: '/epajsk', g: 'koko', x: 'AKfycbyffyeM1rWznJHt9Xzw8JYqxY9XIOxtSFa9UsVm_f1O33PHk-dF-y5_qJb7GV4C09MZKw', n: 'e-PAJSK', d: 'Markah PAJSK', i: 'trophy', k: 'guru', w: 'kuning' },
  { p: '/rumahsukan', g: 'koko', x: 'AKfycbwgVtF5_wIVukW2TaZVeBAm9MMhJq9HN1ujID-cf9NU6s9rM7fn2f931JFG1jNlyHgMDQ', n: 'Rumah Sukan', d: 'Pengurusan rumah sukan', i: 'soccer-ball', k: 'guru', w: 'hijau' },
  { p: '/e-asramawarden', g: 'hem', x: 'AKfycbyF390k8Vk29iccnGEb6DZyob6eQDCM8qm_lwnH2Wo234cpLS4xqHfELTg5j9V1IjlX9w', n: 'e-Asrama (Warden)', d: 'Pengurusan asrama', i: 'bed', k: 'guru', w: 'biru' },
  { p: '/headcountspm', g: 'taksir', x: 'AKfycbwGiSqwE-Arp2a8YlZKBvPumDT2e_WKvC3jmxTwLulSdi9NnS1br9E_28concZxAlvJlA', n: 'Headcount SPM', d: 'Sasaran & analisis SPM', i: 'target', k: 'guru', w: 'merah' },
  { p: '/headcountstpm', g: 'taksir', x: 'AKfycbzYDIiCH_GOpCeKKbXwv3MXsLm0hw49CAV-wOX9dcfVGJQAYZf-n2DykBfJyFTyyPuy', n: 'Headcount STPM', d: 'Sasaran & analisis STPM', i: 'target', k: 'guru', w: 'ungu' },
  { p: '/spp-mr', g: 'taksir', x: 'AKfycbwsg0MD36ycFm7vUMavcCM6XEQ2i4Pst1C4-1EeNZf6JELc_kPWN_xuR_TS1dswdFZt2A', n: 'Peperiksaan MR', d: 'Pengurusan peperiksaan', i: 'books', k: 'guru', w: 'biru' },
  { p: '/sijilakuanpelajar-t5', g: 'hem', x: 'AKfycbzB-DTaFnHi3ZeNmnzdLxF3liy1AQwU8CPNHxrV7hp2hM5OkjzZlvrbnIV8Sm3xWEE', n: 'Sijil Akuan T5', d: 'Sijil akuan pelajar', i: 'certificate', k: 'guru', w: 'kuning' },
  { p: '/sijilakuanpelajar-t6', g: 'hem', x: 'AKfycbwkTp2fr_ikGdwOU7lLl2hX-aV-MWNEz53eIyo9Z7Zpjf2bTEWSXQmH9dgMSORsRbVb_Q', n: 'Sijil Akuan T6', d: 'Sijil akuan pelajar', i: 'certificate', k: 'guru', w: 'ungu' },
  { p: '/sijilberhentisekolah-gt', g: 'hem', x: 'AKfycbxN4Va5iCRA5_v8b83VMbYYprogyJ_raem38y7EbYafp0V6yAKpYrxgyKe7nGpVP_Qv', n: 'Sijil Berhenti (Guru Kelas)', d: 'Permohonan sijil berhenti', i: 'certificate', k: 'guru', w: 'merah' },
  { p: '/pecutankimia-guru', x: 'AKfycbyOp9xHO-uYuiKmQXXF1iWDPyZfa-Ne0CrVyjuVg0totye5Uz4ykuz92yrsfmhwE7Cq3Q', n: 'Pecutan Kimia (Guru)', d: 'Dashboard guru', i: 'flask', k: 'guru', w: 'hijau' },

  // ---- Tiada halaman pembungkus (dibuka terus melalui Pusat SSO; dipadankan dengan ID deployment sahaja) ----
  { x: 'AKfycbyQ7RjnOLBAoftKKWGcPQs9wyB_zJCU6_FfoMK-ws0BGFZ1jSGuVlgJz26UynpoLqjoLg', g: 'urus', n: 'Sistem Pengurusan SK@S', d: 'Skor & profil kualiti sekolah', i: 'seal-check', k: 'guru', w: 'biru' },
  // Laman web: kad disorok (sudah ada tab Utama). Pendaftarannya dalam Pusat SSO MESTI kekal: tab Aplikasi log masuk melaluinya.
  { x: 'AKfycbz2QrxnomP7KdRKV2rYEA1bUI5WZc9vD3wtgGqmSXxaGeKPoR9-_SkZwhbZkFBxB_H2', n: 'Laman Web SMK Asajaya', d: 'Laman web rasmi', i: 'globe-hemisphere-east', k: 'portal', sorok: true, w: 'biru' },

  // ---- Portal ----
  // sorok: portal pelancar sahaja; setiap sistem di dalamnya sudah ada kad sendiri mengikut akses Pusat SSO.
  // Bot Telegram dan manualnya (dahulu dalam Portal Pengurusan) kini dalam tab Lagi. e-Bidang ialah sistem penuh, jadi kekal.
  { p: '/portalpengurusansmka', x: 'AKfycbztgIFJtZ-tvwya9mkcIw9gC6YLkbYdysFhxWC3ZQowNlNCDjddsy58ms_r8SLlB_zLyg', n: 'Portal Pengurusan', d: 'Pengurusan bersepadu', i: 'buildings', k: 'portal', sorok: true, w: 'biru' },
  { p: '/portalbidang', x: 'AKfycbzg-Awbj3e4K_mFgIPTW0ELJAZS-gqn_0nx1IG9BCYYUwjnUXuYCdjAtaQOn3Xx7PrIeA', n: 'Bidang Kurikulum', d: 'Portal bidang kurikulum', i: 'book-bookmark', k: 'portal', sorok: true, w: 'ungu' },
  { p: '/bidangbahasa', g: 'pdp', x: 'AKfycby-qz5gppYQs1HwIevqGnhYjJ3XAuWlZDIRdvfNCfxa9XK4xyyKXqXSYkOQSI84TXZClg', n: 'Bidang Bahasa', d: 'Portal bidang', i: 'globe-hemisphere-east', k: 'portal', w: 'merah' },
  { p: '/bidangsains&matematik', g: 'pdp', x: 'AKfycbxd1mZag4HrdlmpQkh_2ERUB6NbRXNuspYRAl0iokYLOn_UNejG1mRMNA86u5c3OZ3-', n: 'Bidang Sains & Matematik', d: 'Portal bidang', i: 'atom', k: 'portal', w: 'hijau' },
  { p: '/bidangkemanusiaan', g: 'pdp', x: 'AKfycbxifwp2H5Euzb0c-FB_fXY4HN5t7mo0-Y2tcW-9qx6ktLuXWDRyU842WrkL5Fq-vpBq', n: 'Bidang Kemanusiaan', d: 'Portal bidang', i: 'users', k: 'portal', w: 'kuning' },
  { p: '/bidangteknik&vokasional', g: 'pdp', x: 'AKfycbz100sp_J9jIwT0u-M6_XZVtRK0j7IG9YmVbk4ExVBPeaxKmVE8un8jWJS95DyfOKkV', n: 'eBidang Teknik & Vokasional', d: 'Portal bidang', i: 'lightning', k: 'portal', w: 'biru' },
  { p: '/portalguru-perdana', x: 'AKfycbzz5-DklNCYThbtprKMBbOBoNVOwfxd53U4Ut2mhDNwe1BFVIwMLJgix0noEbd8OqfjTw', n: 'Portal Guru Perdana', d: 'Guru perdana', i: 'chalkboard', k: 'portal', sorok: true, w: 'biru' },
  { p: '/portalppki', x: 'AKfycbwHZd6PeGcDtC1o66uwdL9YPip8ftlsjnRGznRQc8FCAZD_zL4ZLfxIuR5aQX7uufdb', n: 'Portal PPKI', d: 'Program pendidikan khas', i: 'heart', k: 'portal', sorok: true, w: 'merah' },
  { p: '/portalgate', x: 'AKfycbztMPgeP5hrWbIdCoBnrn48vwTWP-4AM9zRQFA6jVMtUSEnFMVPr0-O920WnDFEX8jEWg', n: 'Portal GATE', d: 'Program GATE', i: 'star', k: 'portal', sorok: true, w: 'kuning' },

  // ---- Murid ----
  { p: '/portalakademikpelajar', x: 'AKfycbx8_vFL0_P8ZM769GqMBWEpcBepOMBi89Af9e-yzTdAQoDOxrWONrWO9nMLm7kWO5AcSQ', n: 'Portal Akademik Pelajar', d: 'Keputusan & akademik', i: 'student', k: 'murid', w: 'biru', sorok: true },
  { p: '/e-disiplinmurid', g: 'hem', x: 'AKfycbyq4Xz2V_J9HRlXJjOOkM_c5LARh1deihup0c7S9XuNrScvTOAIqCH4uHLSsvHdtGfsjg', n: 'e-Disiplin (Murid)', d: 'Rekod disiplin saya', i: 'shield-check', k: 'murid', w: 'merah' },
  { p: '/e-kokomurid', g: 'koko', x: 'AKfycbz--3tJIFj9Tq8D11i5NEVSIIzF6KfhQnO-ARXyb3SIXOZK9cjFIdr_ew4QMFMHzvwV', n: 'e-Kokurikulum (Murid)', d: 'Penglibatan koko saya', i: 'medal', k: 'murid', w: 'kuning' },
  { p: '/e-asramamurid', g: 'hem', x: 'AKfycbyF390k8Vk29iccnGEb6DZyob6eQDCM8qm_lwnH2Wo234cpLS4xqHfELTg5j9V1IjlX9w', n: 'e-Asrama (Penghuni)', d: 'Portal penghuni asrama', i: 'bed', k: 'murid', w: 'biru' },
  { p: '/rumahsukanmurid', g: 'koko', x: 'AKfycbwgVtF5_wIVukW2TaZVeBAm9MMhJq9HN1ujID-cf9NU6s9rM7fn2f931JFG1jNlyHgMDQ', n: 'Rumah Sukan (Murid)', d: 'Portal murid', i: 'soccer-ball', k: 'murid', w: 'hijau' },
  { p: '/deklarasipelajar', g: 'hem', x: 'AKfycbxvV0IwHA8X8LzCLDLdHyql07aQJfqEDDmj0Vw1HflxwnsIDA8vUdzosH-nAJjiWDom', n: 'Deklarasi Pelajar', d: 'Borang deklarasi', i: 'identification-card', k: 'murid', w: 'ungu' },
  { p: '/pecutankimia', x: 'AKfycbyOp9xHO-uYuiKmQXXF1iWDPyZfa-Ne0CrVyjuVg0totye5Uz4ykuz92yrsfmhwE7Cq3Q', n: 'Pecutan Akhir Kimia', d: 'Latihan kimia SPM', i: 'flask', k: 'murid', w: 'hijau' },
  { p: '/sainsinteraktif', x: 'AKfycbwlmMhfiz_EEyvfRbrg0Pw0lIo1p-ZU0ldVLC6JWaC7oKvST3RLYDYpPBNslTWWXsmJ6g', n: 'SainsInteraktif', d: 'Pembelajaran sains', i: 'atom', k: 'murid', w: 'ungu' },
  { p: '/sijilberhentisekolah', g: 'hem', x: 'AKfycbxN4Va5iCRA5_v8b83VMbYYprogyJ_raem38y7EbYafp0V6yAKpYrxgyKe7nGpVP_Qv', n: 'Sijil Berhenti Sekolah', d: 'Mohon sijil berhenti', i: 'certificate', k: 'murid', w: 'kuning' },

  // ---- Dashboard ----
  { p: '/dashboardkehadiran', g: 'staf', x: 'AKfycbw7vddtuDTNnaY4mrITxHqYH_MadMTPVYxTvFeL3YT85iZbaacH8ISdCkyOahuKudCz', n: 'Kehadiran Staf', d: 'Analisis kehadiran staf', i: 'chart-bar', k: 'dashboard', w: 'biru' },
  { p: '/keberadaanguru', g: 'staf', x: 'AKfycbwRVf_HRCBDQr2aU6KBOlUJPggXVw_iu10ZuLDbV-QJgotpngqvIBATV8MNUazf_HLXyg', n: 'Keberadaan Guru', d: 'Di mana guru sekarang', i: 'map-pin', k: 'dashboard', w: 'hijau' },
  { p: '/keberadaanstaf', g: 'staf', x: 'AKfycbymxQfnkW69uzVhbYYjS84RM3SlTx2m6DWY-ckUzh0hATlNKYFWUV7HffERKKeHRZI5ww', n: 'Keberadaan Staf', d: 'Staf sokongan', i: 'map-pin', k: 'dashboard', w: 'kuning' },
  { p: '/dashboardpejabat', g: 'staf', x: 'AKfycbwUARtipsxt-D-v8NQkJdC90sij-t23LXwovkj_bVmM3SnS_FkcFODvyymqo1RIrTtW', n: 'Keberadaan Pengurusan', d: 'Pengurusan & staf AKP', i: 'gauge', k: 'dashboard', w: 'ungu' },
  { p: '/dashboardsainsinteraktif', x: 'AKfycbwBTo_-1R50_zjl0v2haWQGbfMwRp8q0GWNhweq-BCnJDHzOIfIVQQXp0zXXiZWr8VmAQ', n: 'Dashboard SainsInteraktif', d: 'Prestasi SainsInteraktif', i: 'chart-line-up', k: 'dashboard', w: 'merah' },

  // ---- Imbas (tab Imbas) ----
  // Imbas Terus: peranti didaftar sekali oleh staf yang ada akses (dalam sistem) + PIN; tanpa itu hanya arahan dipaparkan.
  { p: '/ed', n: 'Imbas Terus e-Disiplin', d: 'Peranti berdaftar · boleh luar talian', i: 'lightning', k: 'imbas', w: 'merah' },
  { p: '/ea', n: 'Imbas Terus e-Asrama', d: 'Peranti berdaftar · boleh luar talian', i: 'lightning', k: 'imbas', w: 'hijau' },
  { p: '/hk', n: 'Imbas Terus e-Kehadiran', d: 'Peranti berdaftar · boleh luar talian', i: 'lightning', k: 'imbas', w: 'biru' },
  { p: '/pengimbasomr', n: 'Pengimbas OMR', d: 'Diproses dalam peranti ini', i: 'scan', k: 'imbas', w: 'ungu' },
  // ---- Pentadbir (tab Lagi) ----
  { p: '/konsolsso', n: 'Konsol Pentadbir SSO', d: 'Akaun, akses & audit', i: 'shield-star', k: 'pentadbir', w: 'biru', atas: true },
  { p: '/adminsmart', g: 'urus', x: 'AKfycbwDySz0lbumdrYb9HZ5Y2d6sKrowGFF5UIravnTmcSbG3hIdZPNBFj4K_d9AniwnZaMNA', n: 'eHebahan', lama: ['SMART'], d: 'Sistem hebahan & rekod respon', i: 'user-circle-gear', k: 'pentadbir', w: 'ungu' },
  { p: '/dashboardpejabat-admin', g: 'staf', x: 'AKfycbwUARtipsxt-D-v8NQkJdC90sij-t23LXwovkj_bVmM3SnS_FkcFODvyymqo1RIrTtW', n: 'Admin Keberadaan Pengurusan', d: 'Kemas kini keberadaan', i: 'user-circle-gear', k: 'pentadbir', w: 'kuning' }
];

// Kategori yang dipaparkan dalam tab Aplikasi. Sistem guru/staf, portal dan dashboard SENGAJA tidak
// dipaparkan secara statik (keputusan cikgu, 21 Dis 2026): kad guru & staf hanya muncul dalam "Sistem anda"
// selepas log masuk di tab Aplikasi, mengikut akses Pusat SSO. Entri di atas membekalkan ikon dan tajuknya.
window.SMKA_KATEGORI = [
  { k: 'murid', n: 'Murid', i: 'student' }
];

// Kumpulan dalam "Sistem anda", mengikut susunan paparan. Kumpulan tanpa kad untuk pengguna itu tidak dipaparkan.
window.SMKA_KUMPULAN = [
  { g: 'pdp', n: 'Pengajaran & bidang', i: 'chalkboard-teacher' },
  { g: 'taksir', n: 'Pentaksiran & peperiksaan', i: 'exam' },
  { g: 'hem', n: 'Hal ehwal murid', i: 'student' },
  { g: 'koko', n: 'Kokurikulum', i: 'medal' },
  { g: 'staf', n: 'Guru & staf', i: 'users-three' },
  { g: 'urus', n: 'Pengurusan sekolah', i: 'buildings' }
];
