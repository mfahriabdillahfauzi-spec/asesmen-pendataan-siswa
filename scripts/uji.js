// Uji fungsional otomatis untuk aplikasi yang SEDANG BERJALAN.
//   1. Pastikan MySQL aktif, skema sudah dibuat, dan `npm run seed` sudah dijalankan.
//   2. Jalankan aplikasi:   npm start
//   3. Di terminal lain:    npm run uji
// Hasil dicetak sebagai tabel Markdown dan disimpan ke hasil-uji.md (tempel ke TESTING.md).
// Hanya memakai data dummy dari seed. Butuh Node.js 18+.
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const PASSWORD = process.env.UJI_PASSWORD || 'Demo123!';
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');

class Client {
  constructor() { this.cookies = new Map(); }
  async req(url, opts = {}) {
    const headers = { ...(opts.headers || {}) };
    if (this.cookies.size) headers.cookie = [...this.cookies].map(([k, v]) => `${k}=${v}`).join('; ');
    const res = await fetch(BASE + url, { redirect: 'manual', ...opts, headers });
    for (const c of (res.headers.getSetCookie ? res.headers.getSetCookie() : [])) {
      const kv = c.split(';')[0]; const i = kv.indexOf('=');
      const k = kv.slice(0, i), v = kv.slice(i + 1);
      if (!v || /expires=thu, 01 jan 1970/i.test(c)) this.cookies.delete(k); else this.cookies.set(k, v);
    }
    const body = Buffer.from(await res.arrayBuffer());
    return { status: res.status, location: res.headers.get('location') || '',
      type: res.headers.get('content-type') || '', body, text: body.toString('utf8') };
  }
  get(url) { return this.req(url); }
  post(url, fields) { return this.req(url, { method: 'POST', body: new URLSearchParams(fields) }); }
  postFile(url, fields, file) {
    const fd = new FormData();
    for (const [k, v] of Object.entries(fields)) fd.append(k, v);
    if (file) fd.append('foto', new Blob([file.data], { type: file.type }), file.name);
    return this.req(url, { method: 'POST', body: fd });
  }
  async token(url) {
    const m = /name="_csrf" value="([a-f0-9]+)"/.exec((await this.get(url)).text);
    if (!m) throw new Error('Token CSRF tidak ditemukan di ' + url);
    return m[1];
  }
  async login(username, password = PASSWORD) {
    return this.post('/login', { _csrf: await this.token('/login'), username, password });
  }
}

const rows = [];
function cek(skenario, harapan, ok, aktual) {
  rows.push({ no: rows.length + 1, skenario, harapan, aktual: String(aktual), ok: !!ok });
  console.log(`${ok ? 'LULUS' : 'GAGAL'}  ${rows.length}. ${skenario}  ->  ${aktual}`);
}
const form = (alamat, extra = {}) => ({
  alamat, status_tinggal: 'kos', kondisi_hunian: 'cukup', kondisi_keluarga: 'lainnya', kendala: '', ...extra
});
const idDariDaftar = (html, nama) => {
  const re = /href="\/petugas\/pengajuan\/(\d+)" aria-label="Lihat detail pengajuan ([^"]+)"/g;
  let m; while ((m = re.exec(html))) if (m[2] === nama) return m[1];
  return null;
};

async function main() {
  const rand = Math.random().toString(36).slice(2, 8);
  const RAHASIA = `CATATAN-RAHASIA-${rand}`, PESAN = `PESAN-UNTUK-SISWA-${rand}`;
  const ALAMAT1 = `Jl. Uji Siswa Satu ${rand}`, ALAMAT2 = `Jl. Uji Siswa Dua ${rand}`;
  const anon = new Client(), s1 = new Client(), s2 = new Client(), pt = new Client();

  // --- Login ---
  let r = await anon.login('siswa1', 'password-salah');
  cek('Login dengan password salah', 'Ditolak: tetap di halaman login + pesan error', r.status === 200 && r.text.includes('Username atau password salah'), `HTTP ${r.status}`);
  r = await anon.login('tidak_ada_user', 'apa-saja');
  cek('Login dengan username yang tidak ada', 'Ditolak dengan pesan yang sama (tidak membocorkan akun)', r.status === 200 && r.text.includes('Username atau password salah'), `HTTP ${r.status}`);
  r = await s1.login('siswa1');
  cek('Login siswa1 dengan data benar', 'Dialihkan ke beranda (/)', r.status === 302 && r.location === '/', `HTTP ${r.status} -> ${r.location}`);
  await s2.login('siswa2'); await pt.login('petugas');

  // --- Formulir siswa ---
  let t = await s1.token('/siswa/form');
  r = await s1.post('/siswa/form', { _csrf: t, ...form('') });
  cek('Formulir dengan alamat kosong', 'Ditolak server + pesan error, data tidak disimpan', r.status === 200 && r.text.includes('Periksa kembali isian'), `HTTP ${r.status}`);
  r = await s1.post('/siswa/form', { _csrf: t, ...form('Jl. X', { status_tinggal: 'nilai_palsu' }) });
  cek('Formulir dengan nilai pilihan tidak valid (dimanipulasi)', 'Ditolak server', r.status === 200 && r.text.includes('Periksa kembali isian'), `HTTP ${r.status}`);
  r = await s1.post('/siswa/form', { _csrf: t, ...form(ALAMAT1, { status_tinggal: 'tidak_ingin_menjawab', kondisi_hunian: 'tidak_ingin_menjawab' }) });
  cek('Siswa1 mengirim formulir dengan "tidak ingin menjawab"', 'Tetap bisa dikirim -> /?msg=saved', r.status === 302 && r.location === '/?msg=saved', `HTTP ${r.status} -> ${r.location}`);
  r = await s2.post('/siswa/form', { _csrf: await s2.token('/siswa/form'), ...form(ALAMAT2) });
  cek('Siswa2 mengirim formulir', 'Tersimpan -> /?msg=saved', r.status === 302, `HTTP ${r.status}`);
  r = await s1.post('/siswa/form', { _csrf: await s1.token('/siswa/form'), ...form(ALAMAT1, { kendala: 'Diubah oleh siswa1' }) });
  cek('Siswa1 mengubah pengajuannya', 'Tersimpan (satu siswa = satu pengajuan)', r.status === 302, `HTTP ${r.status}`);

  // --- Petugas: ambil id pengajuan ---
  const daftar = (await pt.get('/petugas/pengajuan')).text;
  const id1 = idDariDaftar(daftar, 'Siswa Demo 1'), id2 = idDariDaftar(daftar, 'Siswa Demo 2');
  cek('Petugas melihat daftar pengajuan', 'Daftar memuat pengajuan siswa1 & siswa2', id1 && id2, `id siswa1=${id1}, siswa2=${id2}`);
  if (!id1 || !id2) throw new Error('Pengajuan siswa1/siswa2 tidak ditemukan di daftar petugas.');
  r = await pt.get('/petugas/pengajuan/' + id1);
  cek('Petugas melihat detail pengajuan', 'Detail tampil (200) lengkap dengan data siswa', r.status === 200 && r.text.includes(ALAMAT1), `HTTP ${r.status}`);

  // --- Kontrol akses ---
  r = await anon.get('/petugas/pengajuan');
  cek('Belum login membuka halaman petugas', 'Dialihkan ke /login', r.status === 302 && r.location === '/login', `HTTP ${r.status} -> ${r.location}`);
  r = await s1.get('/petugas/pengajuan');
  cek('Siswa membuka /petugas/pengajuan', '403 Akses ditolak', r.status === 403, `HTTP ${r.status}`);
  r = await s1.get('/petugas/pengajuan/' + id2);
  cek('Siswa1 mengubah id di URL untuk membuka data siswa2', '403 (route petugas dilindungi middleware role)', r.status === 403 && !r.text.includes(ALAMAT2), `HTTP ${r.status}`);
  r = await s1.post('/petugas/pengajuan/' + id2, { _csrf: await s1.token('/siswa/form'), status: 'selesai', pesan_siswa: 'x', catatan_internal: 'x' });
  cek('Siswa mencoba mengubah status pengajuan lewat POST', '403, data tidak berubah', r.status === 403, `HTTP ${r.status}`);
  r = await s1.get('/petugas/audit');
  cek('Siswa membuka audit log', '403', r.status === 403, `HTTP ${r.status}`);
  r = await s1.get('/petugas/ekspor');
  cek('Siswa mengunduh ekspor', '403', r.status === 403, `HTTP ${r.status}`);

  // --- Privasi catatan internal ---
  r = await pt.post('/petugas/pengajuan/' + id1, { _csrf: await pt.token('/petugas/pengajuan/' + id1), status: 'perlu_komunikasi', pesan_siswa: PESAN, catatan_internal: RAHASIA });
  cek('Petugas mengubah status, pesan_siswa, catatan_internal', 'Tersimpan -> kembali ke daftar', r.status === 302 && r.location === '/petugas/pengajuan', `HTTP ${r.status}`);
  const beranda = await s1.get('/'), formSiswa = await s1.get('/siswa/form');
  cek('Siswa melihat pesan_siswa & status', 'Pesan dan status tampil di beranda siswa', beranda.text.includes(PESAN) && beranda.text.includes('Perlu komunikasi'), 'pesan tampil: ' + beranda.text.includes(PESAN));
  cek('catatan_internal tidak tampil di halaman siswa', 'Teks catatan internal tidak ada di beranda maupun formulir siswa', !beranda.text.includes(RAHASIA) && !formSiswa.text.includes(RAHASIA) && !/catatan_internal/.test(beranda.text + formSiswa.text), 'tidak ditemukan');
  const b2 = await s2.get('/');
  cek('Siswa2 tidak melihat data/pesan siswa1', 'Tidak ada alamat/pesan/catatan siswa1 di halaman siswa2', !b2.text.includes(ALAMAT1) && !b2.text.includes(PESAN) && !b2.text.includes(RAHASIA), 'tidak ditemukan');
  const f2 = await s2.get('/siswa/form');
  cek('Formulir siswa2 hanya berisi data siswa2', 'Alamat milik siswa2, bukan siswa1', f2.text.includes(ALAMAT2) && !f2.text.includes(ALAMAT1), 'sesuai');

  // --- Dashboard & ekspor ---
  const dash = await pt.get('/');
  cek('Dashboard petugas hanya agregat', 'Ada jumlah per status; tanpa nama/alamat siswa', dash.text.includes('Total pengajuan') && !dash.text.includes('Siswa Demo') && !dash.text.includes(ALAMAT1) && !dash.text.includes(ALAMAT2), 'sesuai');
  r = await pt.get('/petugas/ekspor');
  let isiXlsx = '';
  try { const wb = new ExcelJS.Workbook(); await wb.xlsx.load(r.body); wb.eachSheet(ws => ws.eachRow(row => { isiXlsx += row.values.join('|') + '\n'; })); } catch (e) { isiXlsx = 'GAGAL BACA: ' + e.message; }
  cek('Ekspor Excel', 'File .xlsx berisi rekap per status, tanpa nama/alamat', r.status === 200 && /spreadsheetml/.test(r.type) && isiXlsx.includes('Status') && isiXlsx.includes('Jumlah') && !isiXlsx.includes('Siswa Demo') && !isiXlsx.includes('Jl.'), `HTTP ${r.status}, ${r.type.split(';')[0]}`);

  // --- Audit log ---
  const audit = (await pt.get('/petugas/audit')).text;
  cek('Audit log mencatat login, lihat, ubah, ekspor', 'Keempat aksi tampil di riwayat', ['Login', 'Lihat', 'Ubah', 'Ekspor'].every(k => audit.includes('<span>' + k + '</span>')), 'keempat aksi ditemukan: ' + ['Login', 'Lihat', 'Ubah', 'Ekspor'].every(k => audit.includes('<span>' + k + '</span>')));

  // --- CSRF ---
  r = await s1.post('/siswa/form', form('Tanpa token'));
  cek('POST tanpa token CSRF', 'Tidak diproses (status >= 400)', r.status >= 400, `HTTP ${r.status}`);

  // --- Bonus: foto ---
  const tok = () => s2.token('/siswa/form');
  r = await s2.postFile('/siswa/form', { _csrf: await tok(), ...form(ALAMAT2) }, { data: PNG, type: 'image/png', name: 'foto-dummy.png' });
  cek('Siswa2 mengunggah foto PNG dummy', 'Tersimpan -> /?msg=saved', r.status === 302 && r.location === '/?msg=saved', `HTTP ${r.status}`);
  r = await s2.get('/foto/' + id2);
  cek('Pemilik membuka fotonya lewat route /foto/:id', '200 image/png, isi sama dengan yang diunggah', r.status === 200 && r.type.startsWith('image/png') && r.body.equals(PNG), `HTTP ${r.status}, ${r.type}`);
  r = await s1.get('/foto/' + id2);
  cek('Siswa1 membuka foto siswa2 (ubah id di URL)', '404, foto tidak terkirim', r.status === 404 && !r.type.startsWith('image/'), `HTTP ${r.status}`);
  r = await anon.get('/foto/' + id2);
  cek('Belum login membuka foto', 'Dialihkan ke /login', r.status === 302 && r.location === '/login', `HTTP ${r.status}`);
  r = await pt.get('/foto/' + id2);
  cek('Petugas membuka foto siswa', '200 image/png', r.status === 200 && r.type.startsWith('image/png'), `HTTP ${r.status}`);
  const detail2 = (await pt.get('/petugas/pengajuan/' + id2)).text;
  cek('Detail petugas menampilkan foto', 'Tag <img> mengarah ke /foto/:id (bukan nama file)', detail2.includes(`src="/foto/${id2}"`), 'sesuai');
  r = await anon.get('/storage/foto/apa-saja.png');
  cek('Folder penyimpanan tidak bisa dibuka lewat URL', '404', r.status === 404, `HTTP ${r.status}`);
  r = await s2.postFile('/siswa/form', { _csrf: await tok(), ...form(ALAMAT2) }, { data: Buffer.from('ini bukan gambar'), type: 'image/png', name: 'palsu.png' });
  cek('Unggah file bukan gambar (teks bernama .png)', 'Ditolak: hanya JPG/PNG', r.status === 200 && r.text.includes('JPG atau PNG'), `HTTP ${r.status}`);
  r = await s2.postFile('/siswa/form', { _csrf: await tok(), ...form(ALAMAT2) }, { data: Buffer.concat([PNG, Buffer.alloc(1.2 * 1024 * 1024)]), type: 'image/png', name: 'besar.png' });
  cek('Unggah foto 1,2 MB (melebihi batas 1 MB)', 'Ditolak: ukuran maksimal 1 MB', r.status === 200 && r.text.includes('Ukuran foto maksimal 1 MB'), `HTTP ${r.status}`);
  r = await s2.postFile('/siswa/form', { _csrf: await tok(), ...form(ALAMAT2) }, { data: Buffer.concat([PNG, Buffer.alloc(3.5 * 1024 * 1024)]), type: 'image/png', name: 'sangat-besar.png' });
  cek('Unggah berkas 3,5 MB', '413 (ditolak sebelum diproses)', r.status === 413, `HTTP ${r.status}`);
  r = await s2.post('/siswa/form', { _csrf: await tok(), ...form(ALAMAT2), hapus_foto: '1' });
  const sesudah = await s2.get('/foto/' + id2);
  cek('Siswa2 menghapus foto', 'Foto terhapus; /foto/:id kembali 404', r.status === 302 && sesudah.status === 404, `HTTP ${r.status}, lalu ${sesudah.status}`);

  // --- Registrasi akun & daftar akun (petugas) ---
  const rg = new Client(), NAMA_RG = 'Siswa Uji Daftar', USER_RG = 'siswa_uji', PASS_RG = 'UjiDaftar123!';
  const dform = (o = {}) => ({ nama: NAMA_RG, username: USER_RG, kelas: 'XI RPL', password: PASS_RG, konfirmasi: PASS_RG, ...o });
  const kirimDaftar = async o => rg.post('/register', { _csrf: await rg.token('/register'), ...dform(o) });
  r = await anon.get('/register');
  cek('Tamu membuka halaman daftar', 'Formulir "Buat akun" tampil (200)', r.status === 200 && r.text.includes('Buat akun'), `HTTP ${r.status}`);
  r = await kirimDaftar({ nama: '' });
  cek('Daftar dengan nama kosong', 'Ditolak server + pesan error', r.status === 200 && r.text.includes('Nama diisi'), `HTTP ${r.status}`);
  r = await kirimDaftar({ username: 'a b' });
  cek('Daftar dengan username tidak valid', 'Ditolak server + pesan error', r.status === 200 && r.text.includes('Username 4 sampai 30'), `HTTP ${r.status}`);
  r = await kirimDaftar({ password: 'abc', konfirmasi: 'abc' });
  cek('Daftar dengan password terlalu pendek', 'Ditolak server + pesan error', r.status === 200 && r.text.includes('Password 8 sampai 64'), `HTTP ${r.status}`);
  r = await kirimDaftar({ konfirmasi: 'beda-sekali-123' });
  cek('Daftar dengan konfirmasi password berbeda', 'Ditolak server + pesan error', r.status === 200 && r.text.includes('Konfirmasi password tidak sama'), `HTTP ${r.status}`);
  r = await kirimDaftar({ role: 'petugas' });
  cek('Daftar akun baru (form diselipi role=petugas)', 'Dibuat -> /login?msg=registered (atau "sudah dipakai" bila akun uji ada dari uji sebelumnya)', (r.status === 302 && r.location === '/login?msg=registered') || (r.status === 200 && r.text.includes('Username sudah dipakai')), `HTTP ${r.status} -> ${r.location}`);
  r = await kirimDaftar();
  cek('Daftar dengan username yang sudah dipakai', 'Ditolak: "Username sudah dipakai"', r.status === 200 && r.text.includes('Username sudah dipakai'), `HTTP ${r.status}`);
  r = await rg.post('/register', dform());
  cek('Daftar tanpa token CSRF', 'Tidak diproses (status >= 400)', r.status >= 400, `HTTP ${r.status}`);
  r = await rg.login(USER_RG, PASS_RG);
  cek('Login dengan akun hasil registrasi', 'Berhasil -> beranda (/)', r.status === 302 && r.location === '/', `HTTP ${r.status} -> ${r.location}`);
  r = await rg.get('/register');
  cek('Pengguna yang sudah login membuka halaman daftar', 'Dialihkan ke /', r.status === 302 && r.location === '/', `HTTP ${r.status} -> ${r.location}`);
  r = await rg.get('/');
  cek('Beranda akun baru', 'Belum ada pengajuan (200)', r.status === 200 && r.text.includes('Belum ada pengajuan'), `HTTP ${r.status}`);
  r = await rg.get('/petugas/pengajuan');
  cek('Akun hasil registrasi membuka halaman petugas (role diselipkan)', '403: peran tetap siswa', r.status === 403, `HTTP ${r.status}`);
  r = await rg.get('/petugas/akun');
  cek('Siswa membuka daftar akun', '403', r.status === 403, `HTTP ${r.status}`);
  r = await anon.get('/petugas/akun');
  cek('Belum login membuka daftar akun', 'Dialihkan ke /login', r.status === 302 && r.location === '/login', `HTTP ${r.status} -> ${r.location}`);
  r = await pt.get('/petugas/akun');
  cek('Petugas melihat daftar akun', 'Memuat akun siswa1, siswa2, petugas, dan akun hasil registrasi; tanpa hash password', r.status === 200 && ['siswa1', 'siswa2', 'petugas', USER_RG, NAMA_RG].every(k => r.text.includes(k)) && !/\$2[aby]\$/.test(r.text), `HTTP ${r.status}`);

  // --- Analisis statis kode ---
  const baca = d => fs.readdirSync(path.join(__dirname, '..', d)).filter(f => f.endsWith('.js')).map(f => [d + '/' + f, fs.readFileSync(path.join(__dirname, '..', d, f), 'utf8')]);
  const sumber = [...baca('controllers'), ...baca('middleware'), ...baca('scripts').filter(([n]) => !n.endsWith('uji.js'))];
  const interpolasi = sumber.filter(([, s]) => /pool\.(execute|query)\(\s*[`'"][^`'"]*(\$\{|'\s*\+)/.test(s)).map(([n]) => n);
  cek('Semua query memakai placeholder (?)', 'Tidak ada variabel yang digabung langsung ke teks SQL', interpolasi.length === 0, interpolasi.length ? 'melanggar: ' + interpolasi.join(', ') : 'tidak ada pelanggaran');
  const bintang = sumber.filter(([, s]) => /SELECT\s+\*/i.test(s)).map(([n]) => n);
  cek('Tidak ada SELECT * pada data yang dikirim ke siswa', 'Kolom dipilih eksplisit', bintang.length === 0, bintang.length ? bintang.join(', ') : 'tidak ada');

  // --- Logout ---
  r = await s1.post('/logout', { _csrf: await s1.token('/siswa/form') });
  const setelah = await s1.get('/');
  cek('Logout', 'Session dihapus; beranda mengalihkan ke /login', r.status === 302 && setelah.status === 302 && setelah.location === '/login', `HTTP ${r.status}, lalu ${setelah.status} -> ${setelah.location}`);

  const lulus = rows.filter(x => x.ok).length;
  const md = ['| No | Skenario | Hasil yang diharapkan | Hasil aktual | Status |', '|---|---|---|---|---|',
    ...rows.map(x => `| ${x.no} | ${x.skenario} | ${x.harapan} | ${x.aktual.replace(/\|/g, '/')} | ${x.ok ? 'LULUS' : 'GAGAL'} |`),
    '', `Ringkasan: ${lulus}/${rows.length} skenario lulus. Waktu uji: ${new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })} WIB. Alamat uji: ${BASE}`].join('\n');
  fs.writeFileSync(path.join(__dirname, '..', 'hasil-uji.md'), md + '\n');
  console.log(`\n${lulus}/${rows.length} skenario lulus. Tabel disimpan di hasil-uji.md`);
  process.exitCode = lulus === rows.length ? 0 : 1;
}
main().catch(e => { console.error('\nUji berhenti:', e.message, '\nPastikan aplikasi berjalan di', BASE, 'dan seed sudah dijalankan.'); process.exit(2); });
