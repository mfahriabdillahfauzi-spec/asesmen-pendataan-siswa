# Daftar Kebutuhan Teknis dan Spesifikasi Perangkat (Langkah 1 soal)

> Salin isi tabel ini ke lembar yang disediakan penguji. Sesuaikan dengan perangkat yang Anda pakai.

## 1. Perangkat keras
| Komponen | Minimum | Direkomendasikan |
|---|---|---|
| Prosesor | Dual-core 2 GHz | Quad-core |
| Memori (RAM) | 4 GB | 8 GB |
| Penyimpanan kosong | 2 GB | 5 GB |
| Layar | 1366×768 | 1920×1080 |
| Periferal | Keyboard, mouse/touchpad | + monitor tambahan |

## 2. Perangkat lunak
| Kebutuhan | Keterangan |
|---|---|
| Sistem operasi | Windows 10/11, Linux, atau macOS |
| Node.js | Versi LTS (18 atau lebih baru) beserta npm |
| MySQL Server | 8.x (atau MariaDB kompatibel) |
| Klien MySQL | MySQL Workbench atau perintah `mysql` |
| Text editor | Visual Studio Code |
| Browser | Chrome, Edge, atau Firefox versi terbaru |

## 3. Pustaka (npm) — lihat `package.json`
`express`, `express-session`, `helmet`, `mysql2`, `bcryptjs`, `dotenv`, `exceljs`.
Unggah foto tidak memakai pustaka tambahan (`middleware/upload.js`).

## 4. Bahan dan data
- Data dummy dari `scripts/seed.js` (2 siswa, 1 petugas); foto dummy `docs/foto-dummy.jpg`.
- File `.env` (kredensial database dan `SESSION_SECRET`) dibuat sendiri dari `.env.example` dan **tidak** dibagikan ke AI/publik.

## 5. Jaringan
- Saat pengembangan: `localhost` (client dan server di komputer yang sama).
- Internet hanya dibutuhkan saat `npm install`.

## 6. Spesifikasi program yang diinterpretasikan
Client–server berbasis web; Node.js + Express.js; database MySQL; dua level hak akses (siswa, petugas);
data pribadi: siswa hanya melihat datanya sendiri dan `catatan_internal` tidak pernah sampai ke siswa.
