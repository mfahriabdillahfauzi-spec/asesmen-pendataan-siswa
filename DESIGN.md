# Panduan Desain Antarmuka

Antarmuka dirancang untuk dua kelompok pengguna: siswa (menyampaikan kondisi pribadi) dan petugas (menindaklanjuti).
Arah desain: tenang, tepercaya, mudah dibaca. Dirancang dengan panduan UI/UX Pro Max (aksesibilitas, target sentuh,
responsif, formulir & umpan balik, navigasi adaptif).

## Letak kode
- `views/styles.js` – token warna (terang + gelap), tipografi, komponen CSS.
- `views/ui.js` – ikon SVG, chip status, format tanggal (WIB), komponen kecil (header halaman, alert, empty state, tabel).
- `views/layout.js` – kerangka halaman: sidebar (desktop ≥1024px), top bar + bottom nav (mobile), perilaku JS progresif.
- Controller hanya menyusun HTML dari komponen di atas; tidak ada perubahan query/validasi/otorisasi.

## Token utama
| Peran | Terang | Gelap |
|---|---|---|
| Latar / permukaan | #f1f6f7 / #ffffff | #0a181d / #102329 |
| Teks / teks sekunder | #10242b / #4a5f67 | #e7f2f5 / #a3bac2 |
| Aksen (tombol) | #0e7490 (teks putih 5,4:1) | #2bb3d0 (teks gelap 6,6:1) |
| Batas kolom isian | #6f858d (≥3:1) | #6c8791 (≥3:1) |

Status memakai warna **dan** ikon + teks (tidak hanya warna): belum ditinjau, perlu komunikasi, dirujuk BK,
dalam pendampingan, selesai. Semua pasangan teks/latar ≥ 4,5:1.

## Prinsip
- Mobile-first; breakpoint 720px (tabel → kartu) dan 1024px (sidebar). Target sentuh ≥ 44px; font input 16px.
- Tanpa permintaan jaringan eksternal (font sistem, ikon SVG inline): aman untuk data siswa dan berjalan offline.
- Fokus terlihat, tautan lewati-konten, `prefers-reduced-motion` dan `prefers-color-scheme` dihormati.
- Halaman tetap berfungsi tanpa JavaScript; JS hanya menambah: lihat password, hitung karakter, filter daftar, status "menyimpan".
