# Aplikasi Pendataan Kondisi dan Dukungan Siswa

Aplikasi asesmen XI RPL menggunakan Node.js, Express.js, dan MySQL.

## Kebutuhan
- Node.js versi LTS
- MySQL Server 8.x (atau versi kompatibel)
- Visual Studio Code / editor lain
- Browser

## Instalasi
1. Ekstrak folder proyek.
2. Buka folder proyek di VS Code.
3. Jalankan `npm install`.
4. Salin `.env.example` menjadi `.env`.
5. Sesuaikan DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME.
6. Ganti SESSION_SECRET dengan string acak minimal 32 karakter.
7. Jalankan file `skema.sql` melalui MySQL Workbench atau klien MySQL.
8. Jalankan `npm run seed`.
9. Jalankan `npm start`.
10. Buka http://localhost:3000.

## Akun dummy
| Role | Username | Password |
|---|---|---|
| Siswa | siswa1 | Demo123! |
| Siswa | siswa2 | Demo123! |
| Petugas | petugas | Demo123! |

Akun seed tidak menimpa akun yang sudah ada. Gunakan hanya untuk demonstrasi lokal.

## Fitur siswa
- Login dan logout.
- Mengisi dan mengubah formulir kondisi siswa.
- Pilihan “Tidak ingin menjawab” untuk pertanyaan sensitif.
- Melihat status dan pesan tindak lanjut miliknya sendiri.
- Membuat akun sendiri lewat halaman `/register` (peran selalu siswa). Lihat bagian "Fitur tambahan di luar soal".
- (Bonus) Unggah satu foto pendukung JPG/PNG maksimal 1 MB; dapat diganti atau dihapus.

## Fitur petugas
- Login dan logout.
- Melihat daftar dan detail pengajuan.
- Mengubah status, pesan untuk siswa, dan catatan internal.
- Dashboard jumlah pengajuan per status tanpa nama/alamat.
- Ekspor rekap jumlah pengajuan ke Excel.
- Melihat audit log.
- Melihat daftar akun (nama, username, peran, kelas, status pengajuan) di `/petugas/akun`; password tidak pernah ditampilkan.
- Melihat foto pendukung siswa (lewat route yang memeriksa izin).

## Fitur tambahan di luar soal
Soal tidak meminta registrasi, dan matriks hak akses soal tidak memuatnya. Dua fitur berikut ditambahkan atas permintaan, tanpa menambah tabel:
- **Registrasi akun siswa** (`GET/POST /register`): validasi di server (nama 2-100 karakter, username 4-30 karakter huruf kecil/angka/titik/garis bawah dan unik, password 8-64 karakter, konfirmasi harus sama, kelas opsional). Password di-hash bcrypt. Peran **selalu `siswa`**, ditetapkan di server dan tidak dibaca dari form; akun petugas hanya dari seed. Dilindungi token CSRF.
- **Daftar akun untuk petugas** (`GET /petugas/akun`, middleware `requireRole('petugas')`): hanya kolom nama, username, peran, kelas, dan status pengajuan yang dibaca dari database; kolom `password` tidak pernah di-select. Membuka halaman ini tercatat di audit log sebagai aksi `lihat`.
- Batasan: registrasi terbuka untuk siapa saja yang bisa membuka aplikasi dan belum dibatasi jumlah percobaannya. Cukup untuk demonstrasi lokal; untuk produksi tambahkan pembatas laju dan verifikasi.
- Skenario `npm run uji` membuat satu akun uji tetap (`siswa_uji`); akun ini tetap ada di database setelah uji dan akan tampil di daftar akun.

## Struktur
- `config/`: koneksi database.
- `controllers/`: logika aplikasi.
- `middleware/`: autentikasi, role, CSRF, dan unggah foto.
- `routes/`: definisi route.
- `views/`: tampilan HTML.
- `scripts/seed.js`: akun dummy.
- `skema.sql`: tiga tabel database.
- `storage/foto/`: foto yang diunggah (dibuat otomatis, di luar akses URL langsung, tidak masuk git).
- `docs/`: kebutuhan teknis, desain UI + screenshot, foto dummy.

## Pengujian
- Jalankan aplikasi (`npm start`), lalu di terminal lain: `npm run uji`. Hasil berupa tabel di terminal dan file `hasil-uji.md`.
- Catatan hasil pengujian dan uji manual wajib: lihat `TESTING.md`.

## Catatan teknis dan keamanan
- Database asesmen hanya menggunakan tiga tabel: `users`, `pengajuan`, dan `audit_log`.
- Semua input database menggunakan placeholder `?` pada prepared statements.
- Identitas siswa diambil dari session, bukan dari URL/form.
- Route petugas dilindungi middleware pemeriksa role.
- Password disimpan sebagai hash bcrypt.
- Form POST (termasuk registrasi) menggunakan token CSRF.
- Session memakai MemoryStore bawaan express-session untuk memudahkan asesmen lokal. Ini bukan penyimpanan session untuk produksi; jangan deploy aplikasi ini ke internet tanpa menggantinya dengan session store persisten dan meninjau konfigurasi keamanan.
- Foto: hanya JPG/PNG (jenis dicek dari isi berkas), maksimal 1 MB, nama file diacak, disimpan di `storage/foto/`, dan ditampilkan hanya lewat `/foto/:id` yang memeriksa izin (siswa hanya fotonya sendiri; petugas semua).
- Gunakan data dummy saja, jangan masukkan data pribadi siswa sungguhan.

## Batas pengujian
Periksa sintaks dengan `npm run check`. Pemeriksaan sintaks tidak menggantikan pengujian fungsional dengan MySQL aktif dan pengujian manual pada browser.

## Antarmuka (UI/UX)
Tampilan responsif (HP, tablet, desktop) dengan tema terang/gelap otomatis. Rincian desain ada di `DESIGN.md`.
Perubahan tampilan hanya pada `views/` dan teks HTML di controller; logika, database, dan keamanan tidak berubah.
