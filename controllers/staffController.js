const pool = require('../config/db');
const ExcelJS = require('exceljs');
const {
  layout, e, icon, chip, aksiChip, STATUS, dateTime, initial,
  pageHeader, emptyState, statePage, dataTable, tableRow
} = require('../views/layout');

const statuses = [
  ['belum_ditinjau','Belum ditinjau'],['perlu_komunikasi','Perlu komunikasi'],
  ['dirujuk_bk','Dirujuk BK'],['dalam_pendampingan','Dalam pendampingan'],['selesai','Selesai']
];
const statusMap = Object.fromEntries(statuses);

// Label tampilan untuk nilai ENUM (hanya presentasi; nilai di database tidak berubah).
const tinggalLabel = {
  bersama_orang_tua: 'Bersama orang tua', wali_keluarga: 'Wali keluarga', kos: 'Kos',
  lainnya: 'Lainnya', tidak_ingin_menjawab: 'Tidak ingin menjawab'
};
const hunianLabel = {
  layak: 'Layak', cukup: 'Cukup', perlu_perbaikan: 'Perlu perbaikan',
  tidak_ingin_menjawab: 'Tidak ingin menjawab'
};
const keluargaLabel = {
  tinggal_dengan_orang_tua: 'Tinggal dengan orang tua', salah_satu_orang_tua: 'Salah satu orang tua',
  wali_keluarga: 'Wali keluarga', lainnya: 'Lainnya', tidak_ingin_menjawab: 'Tidak ingin menjawab'
};
const fact = (label, value, label2) => {
  const skipped = value === 'tidak_ingin_menjawab';
  return `<div class="fact"><dt>${label}</dt><dd${skipped ? ' class="is-skipped"' : ''}>${e(label2 || value)}</dd></div>`;
};

async function log(userId, action, applicationId = null) {
  await pool.execute('INSERT INTO audit_log (user_id, aksi, pengajuan_id) VALUES (?, ?, ?)',
    [userId, action, applicationId]);
}
// Respons galat bertampilan penuh; kode status tetap sama seperti sebelumnya.
function problem(req, res, status, title, text) {
  return res.status(status).send(layout(title,
    statePage({ iconName: 'alertCircle', title, text, href: '/petugas/pengajuan',
      label: 'Ke daftar pengajuan', code: `Kesalahan ${status}` }),
    req.session.user, res.locals.csrfToken, '/petugas/pengajuan'));
}

exports.dashboard = async (req, res, next) => {
  try {
    const [counts] = await pool.query(
      'SELECT status, COUNT(*) AS jumlah FROM pengajuan GROUP BY status');
    await log(req.session.user.id, 'lihat');
    const countOf = s => Number(counts.find(x => x.status === s)?.jumlah || 0);
    const total = statuses.reduce((sum, [s]) => sum + countOf(s), 0);
    const header = pageHeader({
      title: 'Dashboard petugas',
      subtitle: 'Ringkasan jumlah pengajuan per status. Dashboard tidak menampilkan nama atau alamat siswa.',
      actions: `<a class="btn" href="/petugas/pengajuan">${icon('clipboard', 18)}<span>Lihat daftar pengajuan</span></a>
        <a class="btn btn--secondary" href="/petugas/ekspor">${icon('download', 18)}<span>Ekspor Excel</span></a>
        <a class="btn btn--secondary" href="/petugas/audit">${icon('shield', 18)}<span>Audit log</span></a>`
    });
    const tiles = statuses.map(([s, label]) => {
      const n = countOf(s);
      const pct = total ? Math.round((n / total) * 100) : 0;
      return `<div class="stat stat--${s}"><div class="stat-head"><span class="stat-icon">${icon(STATUS[s].icon, 18)}</span><span>${label}</span></div>
        <div class="stat-value num">${n}</div>
        <div class="bar" aria-hidden="true"><span style="width:${pct}%"></span></div>
        <div class="stat-foot"><span>${pct}% dari total</span></div></div>`;
    }).join('');
    const content = `${header}
      <section class="stats" aria-label="Jumlah pengajuan per status">
        <div class="stat stat--total"><div class="stat-head"><span class="stat-icon">${icon('users', 18)}</span><span>Total pengajuan</span></div>
          <div class="stat-value num">${total}</div>
          <div class="stat-foot"><span>Semua status</span></div></div>
        ${tiles}</section>`;
    res.send(layout('Dashboard Petugas', content, req.session.user, res.locals.csrfToken, '/'));
  } catch (error) { next(error); }
};

exports.list = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.id,u.nama,u.kelas,p.status,p.updated_at
       FROM pengajuan p JOIN users u ON u.id=p.user_id ORDER BY p.updated_at DESC`);
    await log(req.session.user.id, 'lihat');
    const header = pageHeader({
      title: 'Daftar pengajuan',
      subtitle: 'Pengajuan siswa, diurutkan dari pembaruan terbaru.'
    });
    const toolbar = `<div class="toolbar js-only">
      <div class="field"><label class="sr-only" for="filter-q">Cari nama atau kelas</label>
        <div class="input-icon">${icon('search', 18)}<input class="input" id="filter-q" type="search" placeholder="Cari nama atau kelas" autocomplete="off"></div></div>
      <div class="field"><label class="sr-only" for="filter-status">Filter status</label>
        <select class="select" id="filter-status"><option value="">Semua status</option>${statuses.map(([v, t]) =>
          `<option value="${v}">${t}</option>`).join('')}</select></div>
      <p class="help" id="filter-count" role="status">${rows.length} pengajuan</p></div>`;
    const tbody = rows.map(p => tableRow([
      { label: 'Nama', cls: 'cell-main', html: `<span class="person"><span class="avatar" aria-hidden="true">${initial(p.nama)}</span><span>${e(p.nama)}</span></span>` },
      { label: 'Kelas', html: e(p.kelas || '-') },
      { label: 'Status', html: chip(p.status) },
      { label: 'Pembaruan', html: dateTime(p.updated_at) },
      { label: 'Aksi', cls: 'cell-actions', html: `<a class="btn btn--secondary btn--sm" href="/petugas/pengajuan/${p.id}" aria-label="Lihat detail pengajuan ${e(p.nama)}"><span>Detail</span>${icon('chevronRight', 16)}</a>` }
    ], `data-row data-status="${e(p.status)}" data-search="${e(`${p.nama} ${p.kelas || ''}`.toLowerCase())}"`)).join('');
    const body = rows.length
      ? `${toolbar}${dataTable({ label: 'Daftar pengajuan siswa', headers: ['Nama', 'Kelas', 'Status', 'Pembaruan', 'Aksi'], rows: tbody })}
         <div class="card" id="filter-empty" hidden>${emptyState({ iconName: 'search', title: 'Tidak ada hasil', text: 'Ubah kata kunci atau pilih status lain.' })}</div>`
      : `<section class="card">${emptyState({ title: 'Belum ada pengajuan', text: 'Pengajuan akan muncul di sini setelah siswa mengisi formulir.' })}</section>`;
    res.send(layout('Daftar Pengajuan', header + body, req.session.user, res.locals.csrfToken, '/petugas/pengajuan'));
  } catch (error) { next(error); }
};

exports.detail = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) {
      return problem(req, res, 400, 'ID tidak valid', 'Alamat yang dibuka tidak memuat ID pengajuan yang benar.');
    }
    const [rows] = await pool.execute(
      `SELECT p.id,p.alamat,p.status_tinggal,p.kondisi_hunian,p.kondisi_keluarga,
       p.kendala,p.foto,p.status,p.pesan_siswa,p.catatan_internal,u.nama,u.kelas
       FROM pengajuan p JOIN users u ON u.id=p.user_id WHERE p.id=?`, [id]);
    if (!rows.length) {
      return problem(req, res, 404, 'Pengajuan tidak ditemukan', 'Pengajuan yang dicari tidak ada atau sudah dihapus.');
    }
    const p = rows[0];
    await log(req.session.user.id, 'lihat', id);
    const header = pageHeader({
      back: { href: '/petugas/pengajuan', label: 'Daftar pengajuan' },
      title: e(p.nama),
      subtitle: `${e(p.kelas || '-')} &middot; Status saat ini: ${chip(p.status)}`
    });
    const content = `${header}<div class="split split--detail">
      <section class="card" aria-labelledby="data-title"><h2 id="data-title">Data siswa</h2>
        <dl class="facts">
          ${fact('Nama', p.nama)}${fact('Kelas', p.kelas || '-')}${fact('Alamat', p.alamat)}
          ${fact('Status tinggal', p.status_tinggal, tinggalLabel[p.status_tinggal] || p.status_tinggal)}
          ${fact('Kondisi hunian', p.kondisi_hunian, hunianLabel[p.kondisi_hunian] || p.kondisi_hunian)}
          ${fact('Kondisi keluarga', p.kondisi_keluarga, keluargaLabel[p.kondisi_keluarga] || p.kondisi_keluarga)}
          ${fact('Kendala', p.kendala || '-')}
          ${p.foto ? `<div class="fact"><dt>Foto pendukung</dt><dd><a href="/foto/${p.id}" target="_blank" rel="noopener"><img class="photo" src="/foto/${p.id}" alt="Foto pendukung dari ${e(p.nama)}" loading="lazy"></a></dd></div>` : fact('Foto pendukung', '-')}
        </dl></section>
      <section class="card" aria-labelledby="follow-title"><h2 id="follow-title">Tindak lanjut</h2>
      <form class="form" method="post" action="/petugas/pengajuan/${id}" data-busy>
      <input type="hidden" name="_csrf" value="${e(res.locals.csrfToken)}">
      <div class="field"><label for="status">Status</label><select class="select" id="status" name="status" required>${statuses.map(([v,t]) =>
        `<option value="${v}" ${p.status===v?'selected':''}>${t}</option>`).join('')}</select></div>
      <div class="field"><label for="pesan_siswa">Pesan untuk siswa</label>
        <textarea class="textarea" id="pesan_siswa" name="pesan_siswa" maxlength="3000" aria-describedby="pesan-help">${e(p.pesan_siswa)}</textarea>
        <div class="help-row"><p class="help" id="pesan-help">Pesan ini tampil di halaman siswa.</p><span class="help num" data-counter-for="pesan_siswa"></span></div></div>
      <div class="field private"><label class="label" for="catatan_internal">${icon('lock', 16)}<span>Catatan internal (hanya petugas)</span></label>
        <textarea class="textarea" id="catatan_internal" name="catatan_internal" maxlength="3000" aria-describedby="catatan-help">${e(p.catatan_internal)}</textarea>
        <div class="help-row"><p class="help" id="catatan-help">Tidak ditampilkan kepada siswa.</p><span class="help num" data-counter-for="catatan_internal"></span></div></div>
      <div class="form-actions">
        <button type="submit" class="btn" data-busy-label="Menyimpan&hellip;">${icon('checkCircle', 18)}<span class="btn-label">Simpan tindak lanjut</span></button>
        <a class="btn btn--secondary" href="/petugas/pengajuan">Batal</a></div>
      </form></section></div>`;
    res.send(layout('Detail Pengajuan', content, req.session.user, res.locals.csrfToken, '/petugas/pengajuan'));
  } catch (error) { next(error); }
};

exports.update = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const status = req.body.status;
    const pesan = String(req.body.pesan_siswa || '').trim();
    const internal = String(req.body.catatan_internal || '').trim();
    if (!Number.isSafeInteger(id) || id < 1 || !statusMap[status] ||
        pesan.length > 3000 || internal.length > 3000) {
      return problem(req, res, 400, 'Data tidak valid', 'Data tindak lanjut tidak valid. Periksa status dan panjang teks, lalu coba lagi.');
    }
    const [result] = await pool.execute(
      'UPDATE pengajuan SET status=?,pesan_siswa=?,catatan_internal=? WHERE id=?',
      [status, pesan || null, internal || null, id]);
    if (!result.affectedRows) {
      return problem(req, res, 404, 'Pengajuan tidak ditemukan', 'Pengajuan yang dicari tidak ada atau sudah dihapus.');
    }
    await log(req.session.user.id, 'ubah', id);
    res.redirect('/petugas/pengajuan');
  } catch (error) { next(error); }
};

// Daftar akun untuk petugas. Kolom password TIDAK pernah dipilih dari database.
exports.accounts = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT u.id,u.nama,u.username,u.role,u.kelas,p.id AS pengajuan_id,p.status
       FROM users u LEFT JOIN pengajuan p ON p.user_id=u.id
       ORDER BY u.role, u.nama`);
    await log(req.session.user.id, 'lihat');
    const nSiswa = rows.filter(u => u.role === 'siswa').length;
    const header = pageHeader({
      title: 'Daftar akun',
      subtitle: `${rows.length} akun: ${nSiswa} siswa, ${rows.length - nSiswa} petugas. Password tidak pernah ditampilkan.`
    });
    const tbody = rows.map(u => tableRow([
      { label: 'Nama', cls: 'cell-main', html: `<span class="person"><span class="avatar" aria-hidden="true">${initial(u.nama)}</span><span>${e(u.nama)}</span></span>` },
      { label: 'Username', html: e(u.username) },
      { label: 'Peran', html: u.role === 'petugas' ? 'Petugas' : 'Siswa' },
      { label: 'Kelas', html: e(u.kelas || '-') },
      { label: 'Pengajuan', html: u.role !== 'siswa' ? '-' : (u.status ? chip(u.status) : 'Belum mengisi') },
      { label: 'Aksi', cls: 'cell-actions', html: u.pengajuan_id
        ? `<a class="btn btn--secondary btn--sm" href="/petugas/pengajuan/${u.pengajuan_id}" aria-label="Lihat detail pengajuan ${e(u.nama)}"><span>Detail</span>${icon('chevronRight', 16)}</a>` : '-' }
    ])).join('');
    const body = rows.length
      ? dataTable({ label: 'Daftar akun pengguna', headers: ['Nama', 'Username', 'Peran', 'Kelas', 'Pengajuan', 'Aksi'], rows: tbody })
      : `<section class="card">${emptyState({ title: 'Belum ada akun', text: 'Akun akan muncul di sini setelah dibuat.' })}</section>`;
    res.send(layout('Daftar Akun', header + body, req.session.user, res.locals.csrfToken, '/petugas/akun'));
  } catch (error) { next(error); }
};

exports.audit = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT a.id,u.username,a.aksi,a.pengajuan_id,a.waktu
       FROM audit_log a JOIN users u ON u.id=a.user_id
       ORDER BY a.waktu DESC LIMIT 500`);
    await log(req.session.user.id, 'lihat');
    const header = pageHeader({
      title: 'Audit log',
      subtitle: `Mencatat siapa melakukan aksi apa dan kapan.${rows.length ? ` Menampilkan ${rows.length} entri terbaru.` : ''}`
    });
    const tbody = rows.map(x => tableRow([
      { label: 'Pengguna', cls: 'cell-main', html: `<span class="person"><span class="avatar" aria-hidden="true">${initial(x.username)}</span><span>${e(x.username)}</span></span>` },
      { label: 'Aksi', html: aksiChip(x.aksi) },
      { label: 'ID pengajuan', cls: 'num', html: e(x.pengajuan_id ?? '-') },
      { label: 'Waktu', html: dateTime(x.waktu) }
    ])).join('');
    const body = rows.length
      ? dataTable({ label: 'Riwayat aktivitas pengguna', headers: ['Pengguna', 'Aksi', 'ID pengajuan', 'Waktu'], rows: tbody })
      : `<section class="card">${emptyState({ iconName: 'shield', title: 'Belum ada aktivitas', text: 'Aktivitas pengguna akan tercatat di sini.' })}</section>`;
    res.send(layout('Audit Log', header + body, req.session.user, res.locals.csrfToken, '/petugas/audit'));
  } catch (error) { next(error); }
};

exports.exportExcel = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT status, COUNT(*) AS jumlah FROM pengajuan GROUP BY status');
    await log(req.session.user.id, 'ekspor');
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Rekap Pengajuan');
    sheet.columns = [{header:'Status',key:'status',width:30},{header:'Jumlah',key:'jumlah',width:15}];
    statuses.forEach(([status,label]) => sheet.addRow({
      status: label, jumlah: rows.find(x => x.status === status)?.jumlah || 0
    }));
    sheet.getRow(1).font = {bold:true};
    res.setHeader('Content-Type','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition','attachment; filename="laporan-pengajuan.xlsx"');
    await workbook.xlsx.write(res);
    res.end();
  } catch (error) { next(error); }
};
