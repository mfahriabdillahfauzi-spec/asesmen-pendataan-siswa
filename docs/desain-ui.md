# Desain User Interface (Langkah 5 soal)

## a. Fitur minimal dan pembagian hak akses
| Fitur | Siswa | Petugas | Halaman / route |
|---|:-:|:-:|---|
| Login | ✓ | ✓ | `GET/POST /login` |
| Membuat akun (tambahan, di luar soal) | tamu | | `GET/POST /register` |
| Logout | ✓ | ✓ | `POST /logout` |
| Mengisi dan mengubah formulir kondisi siswa (+ foto opsional) | ✓ | | `/siswa/form` |
| Melihat status dan pesan tindak lanjut | ✓ | | `/` (beranda siswa) |
| Melihat daftar dan detail pengajuan | | ✓ | `/petugas/pengajuan`, `/petugas/pengajuan/:id` |
| Mengubah status dan mencatat tindak lanjut | | ✓ | `POST /petugas/pengajuan/:id` |
| Dashboard jumlah pengajuan dan ekspor laporan | | ✓ | `/`, `/petugas/ekspor` |
| Melihat audit log | | ✓ | `/petugas/audit` |
| Melihat daftar akun (tambahan, di luar soal) | | ✓ | `/petugas/akun` |
| Melihat foto (dengan pemeriksaan izin) | pemilik | semua | `/foto/:id` |

## b. Kaidah UI/UX yang diterapkan
- **Responsif:** HP (menu bawah, tabel menjadi kartu), tablet, desktop (sidebar). Tema terang/gelap otomatis.
- **Aksesibilitas:** kontras teks ≥ 4,5:1 (semua pasangan warna dihitung), fokus terlihat, tautan "lewati ke konten",
  label terhubung ke setiap kolom, status memakai ikon + teks (tidak hanya warna), target sentuh ≥ 44px.
- **Umpan balik:** pesan error di dekat formulir dan menerima fokus, notifikasi berhasil, status "Menyimpan…" pada tombol.
- **Konsistensi:** satu sistem warna, ikon, dan komponen di semua halaman (lihat `DESIGN.md`).
- **Aman sebagai antarmuka:** catatan internal ditandai gembok dan hanya ada di sisi petugas.

## c. Bahasa formulir yang ramah dan tidak menghakimi
- Sapaan netral ("Halo, …"), kalimat pengantar: "Isi dengan nyaman dan sesuai keadaan."
- Pertanyaan sensitif selalu punya pilihan **"Tidak ingin menjawab"** dan siswa tetap bisa mengirim.
- Kendala dan foto bersifat opsional; kata "wajib" hanya untuk data yang benar-benar dibutuhkan.
- Penjelasan status ditulis sederhana, mis. "Pengajuanmu sudah masuk dan menunggu untuk ditinjau petugas."

## d. Struktur kode (MVC)
`routes/` (alamat + middleware) → `controllers/` (logika, query) → `config/db.js` (koneksi) · `views/` (tampilan) · `middleware/` (login/role, CSRF, upload).

## Tampilan
| Login (desktop) | Login (HP) |
|---|---|
| ![](screenshots/01-login-desktop.png) | ![](screenshots/02-login-mobile.png) |

**Siswa** — beranda dan formulir (dengan foto dummy)

![](screenshots/03-siswa-beranda.png)
![](screenshots/04-siswa-formulir.png)
![](screenshots/05-siswa-formulir-mobile.png)

**Petugas** — dashboard, daftar, detail, audit log

![](screenshots/06-petugas-dashboard.png)
![](screenshots/07-petugas-daftar.png)
![](screenshots/08-petugas-daftar-mobile.png)
![](screenshots/09-petugas-detail.png)
![](screenshots/10-petugas-audit.png)

**Mode gelap**

![](screenshots/11-petugas-dashboard-gelap.png)

*Seluruh tampilan memakai data dummy.*
