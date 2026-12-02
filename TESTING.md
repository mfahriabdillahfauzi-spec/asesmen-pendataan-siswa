# Catatan Pengujian (Langkah 8 soal)

Pengujian dilakukan dengan **data dummy** dari `npm run seed`. Isi kolom *Hasil aktual*, *Status*, dan *Bukti*
berdasarkan percobaan Anda sendiri di komputer Anda (dengan MySQL yang aktif), lalu lampirkan screenshot.

## A. Cara menguji

**Otomatis (disarankan, ±5 detik):**
1. Pastikan MySQL aktif, `skema.sql` sudah dijalankan, dan `npm run seed` sudah dijalankan.
2. Terminal 1: `npm start`
3. Terminal 2: `npm run uji`
4. Hasil tercetak di terminal dan tersimpan di **`hasil-uji.md`** (tabel siap tempel, berisi waktu uji). Tempel ke bagian C.

**Manual (untuk bukti screenshot):** ikuti langkah pada tabel B di browser.

## B. Uji wajib dari soal (isi hasil aktual)

| No | Skenario | Langkah | Hasil yang diharapkan | Hasil aktual | Status | Bukti |
|---|---|---|---|---|---|---|
| 1 | Login dengan data salah | Buka `/login`, isi `siswa1` + password salah | Ditolak, tetap di halaman login, tampil "Username atau password salah." | | | |
| 2 | Formulir kosong | Login `siswa1`, kosongkan Alamat, kirim | Ditahan browser; bila dilewati (mis. lewat curl) server menolak dan data tidak tersimpan | | | |
| 3 | Membuka halaman petugas sebagai siswa | Login `siswa1`, buka `/petugas/pengajuan` | 403 "Akses ditolak" | | | |
| 4 | Mengubah id di URL untuk membuka data siswa lain | Login `siswa1`, buka `/petugas/pengajuan/<id siswa2>` | 403, data siswa2 tidak tampil | | | |
| 5 | `catatan_internal` tidak tampil di halaman siswa | Petugas mengisi catatan internal; login `siswa1`, buka Beranda dan Formulir, lalu *View Source* | Teks catatan internal tidak ada; hanya status dan pesan untuk siswa | | | |

## C. Uji tambahan (otomatis)

Tempel isi `hasil-uji.md` di sini setelah menjalankan `npm run uji`. Skenario yang dicakup:
login salah/benar, validasi server (kosong dan nilai dimanipulasi), "tidak ingin menjawab", ubah pengajuan,
akses petugas oleh siswa/tamu, ubah id di URL, privasi `catatan_internal`, dashboard tanpa nama/alamat,
isi ekspor Excel, audit log (login/lihat/ubah/ekspor), CSRF, registrasi akun dan daftar akun petugas, foto (hak akses, tipe, ukuran, hapus),
query berplaceholder, tanpa `SELECT *`, dan logout.

## D. Catatan temuan
- Tuliskan di sini temuan/bug yang Anda temukan dan perbaikannya.
- Fitur tambahan di luar soal: registrasi akun siswa (`/register`) dan daftar akun untuk petugas (`/petugas/akun`). Skenario uji tambahan: validasi registrasi, username ganda, CSRF, peran tidak bisa dinaikkan lewat form, akses daftar akun oleh siswa/tamu ditolak, dan hash password tidak tampil.
- Perbaikan: permintaan POST tanpa token CSRF sebelumnya menampilkan halaman error 500 karena `middleware/csrf.js` memanggil `res.render()` tanpa view engine. Kini menampilkan halaman 403 "Permintaan ditolak" memakai `layout(...)`.
