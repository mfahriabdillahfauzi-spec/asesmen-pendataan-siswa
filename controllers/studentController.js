const pool = require('../config/db');
const { saveFoto, removeFoto } = require('../middleware/upload');
const { layout, e, icon, chip, STATUS, dateTime, pageHeader, alertBox, emptyState } = require('../views/layout');

const tinggal = [
  ['bersama_orang_tua','Bersama orang tua'],['wali_keluarga','Wali keluarga'],
  ['kos','Kos'],['lainnya','Lainnya'],['tidak_ingin_menjawab','Tidak ingin menjawab']
];
const hunian = [
  ['layak','Layak'],['cukup','Cukup'],['perlu_perbaikan','Perlu perbaikan'],
  ['tidak_ingin_menjawab','Tidak ingin menjawab']
];
const keluarga = [
  ['tinggal_dengan_orang_tua','Tinggal dengan orang tua'],
  ['salah_satu_orang_tua','Salah satu orang tua'],['wali_keluarga','Wali keluarga'],
  ['lainnya','Lainnya'],['tidak_ingin_menjawab','Tidak ingin menjawab']
];
function select(name, label, choices, value) {
  const placeholder = value ? '' : '<option value="" disabled selected>Pilih salah satu</option>';
  return `<div class="field"><label for="f-${name}">${label} <span class="req" aria-hidden="true">*</span></label>
    <select class="select" id="f-${name}" name="${name}" required>${placeholder}${choices.map(([v,t]) =>
    `<option value="${v}" ${value === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div>`;
}
async function log(userId, action, applicationId = null) {
  await pool.execute('INSERT INTO audit_log (user_id, aksi, pengajuan_id) VALUES (?, ?, ?)',
    [userId, action, applicationId]);
}

exports.home = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT id, status, pesan_siswa, updated_at
       FROM pengajuan WHERE user_id = ?`,
      [req.session.user.id]
    );
    await log(req.session.user.id, 'lihat', rows[0]?.id || null);
    const p = rows[0];
    const s = p && STATUS[p.status];
    const header = pageHeader({
      title: `Halo, ${e(req.session.user.nama)}`,
      subtitle: 'Ini adalah halaman pribadi. Kamu hanya dapat melihat status dan pesan tindak lanjut pengajuan milikmu.',
      actions: p ? `<a class="btn" href="/siswa/form">${icon('pencil', 18)}<span>Ubah formulir</span></a>` : ''
    });
    const saved = req.query.msg === 'saved' ? alertBox('success', 'Pengajuan berhasil disimpan.') : '';
    const body = p ? `<div class="split">
      <section class="card status-card" aria-labelledby="st-title">
        <div class="status-top"><span class="status-badge status-badge--${p.status}">${icon(s ? s.icon : 'clock', 28)}</span>
          <div><h2 id="st-title">Status pengajuan</h2>${chip(p.status)}</div></div>
        ${s ? `<p class="status-hint">${s.hint}</p>` : ''}
        <p class="meta">${icon('clock', 16)}<span>Pembaruan terakhir: ${dateTime(p.updated_at)}</span></p>
      </section>
      <section class="card" aria-labelledby="msg-title"><h2 id="msg-title">Pesan dari petugas</h2>
        <div class="message-box${p.pesan_siswa ? '' : ' is-empty'}">${e(p.pesan_siswa || 'Belum ada pesan tindak lanjut.')}</div>
      </section></div>`
      : `<section class="card">${emptyState({
        iconName: 'fileText', title: 'Belum ada pengajuan',
        text: 'Isi formulir kondisi agar petugas dapat meninjau dan menindaklanjutinya.',
        action: `<a class="btn" href="/siswa/form">${icon('fileText', 18)}<span>Isi formulir kondisi</span></a>`
      })}</section>`;
    res.send(layout('Beranda Siswa', header + saved + body, req.session.user, res.locals.csrfToken, '/'));
  } catch (error) { next(error); }
};

exports.formPage = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT alamat,status_tinggal,kondisi_hunian,kondisi_keluarga,kendala,id,foto
       FROM pengajuan WHERE user_id = ?`, [req.session.user.id]);
    const p = rows[0] || {};
    const header = pageHeader({
      back: { href: '/', label: 'Beranda' },
      title: 'Formulir kondisi siswa',
      subtitle: 'Isi dengan nyaman dan sesuai keadaan. Pertanyaan sensitif boleh dijawab dengan &ldquo;Tidak ingin menjawab&rdquo;.'
    });
    const content = `${header}
      ${res.locals.error ? alertBox('error', res.locals.error) : ''}
      <form class="card form" method="post" action="/siswa/form" enctype="multipart/form-data" data-busy>
      <input type="hidden" name="_csrf" value="${e(res.locals.csrfToken)}">
      <p class="help">Kolom bertanda <span class="req" aria-hidden="true">*</span> wajib diisi.</p>
      <fieldset class="group"><legend>Tempat tinggal</legend>
        <div class="fields fields--2">
          <div class="field span-2"><label for="alamat">Alamat <span class="req" aria-hidden="true">*</span></label>
            <input class="input" id="alamat" name="alamat" maxlength="255" required value="${e(p.alamat)}" aria-describedby="alamat-help">
            <p class="help" id="alamat-help">Tulis alamat tempat tinggalmu saat ini.</p></div>
          ${select('status_tinggal','Status tinggal',tinggal,p.status_tinggal)}
          ${select('kondisi_hunian','Kondisi hunian',hunian,p.kondisi_hunian)}
        </div></fieldset>
      <fieldset class="group"><legend>Keluarga</legend>
        <div class="fields fields--2">${select('kondisi_keluarga','Kondisi keluarga',keluarga,p.kondisi_keluarga)}</div></fieldset>
      <div class="group">
        <div class="field"><label for="kendala">Kendala <span class="opt">(opsional)</span></label>
          <textarea class="textarea" id="kendala" name="kendala" maxlength="3000" aria-describedby="kendala-help">${e(p.kendala)}</textarea>
          <div class="help-row"><p class="help" id="kendala-help">Ceritakan hal yang menghambatmu, bila ada.</p>
            <span class="help num" data-counter-for="kendala"></span></div></div></div>
      <div class="group">
        <div class="field"><label for="foto">Foto pendukung <span class="opt">(opsional)</span></label>
          ${p.foto ? `<figure class="photo-current"><img class="photo" src="/foto/${p.id}" alt="Foto pendukung yang sudah kamu unggah">
            <label class="check"><input type="checkbox" name="hapus_foto" value="1"><span>Hapus foto ini</span></label></figure>` : ''}
          <input class="input" id="foto" type="file" name="foto" accept="image/jpeg,image/png" data-max-bytes="1048576" aria-describedby="foto-help foto-error">
          <p class="help" id="foto-help">JPG atau PNG, maksimal 1 MB.${p.foto ? ' Memilih foto baru akan mengganti foto lama.' : ''}</p>
          <p class="field-error" id="foto-error" role="alert" hidden></p>
          <figure class="photo-preview" id="foto-preview-wrap" hidden>
            <figcaption class="help">Preview foto yang akan diunggah</figcaption>
            <img class="photo" id="foto-preview" alt="Preview foto yang dipilih">
          </figure></div></div>
      <div class="form-actions">
        <button type="submit" class="btn" data-busy-label="Menyimpan&hellip;">${icon('checkCircle', 18)}<span class="btn-label">Simpan pengajuan</span></button>
        <a class="btn btn--secondary" href="/">Batal</a></div>
      </form>`;
    res.send(layout('Formulir Siswa', content, req.session.user, res.locals.csrfToken, '/siswa/form'));
  } catch (error) { next(error); }
};

exports.saveForm = async (req, res, next) => {
  try {
    const b = req.body;
    if (req.uploadError) {
      res.locals.error = req.uploadError;
      return exports.formPage(req, res);
    }
    const allowed = {
      status_tinggal: tinggal.map(x => x[0]),
      kondisi_hunian: hunian.map(x => x[0]),
      kondisi_keluarga: keluarga.map(x => x[0])
    };
    const alamat = String(b.alamat || '').trim();
    const kendala = String(b.kendala || '').trim();
    if (!alamat || alamat.length > 255 || kendala.length > 3000 ||
        !allowed.status_tinggal.includes(b.status_tinggal) ||
        !allowed.kondisi_hunian.includes(b.kondisi_hunian) ||
        !allowed.kondisi_keluarga.includes(b.kondisi_keluarga)) {
      res.locals.error = 'Periksa kembali isian. Ada data wajib yang kosong atau tidak valid.';
      return exports.formPage(req, res);
    }
    await pool.execute(
      `INSERT INTO pengajuan
       (user_id,alamat,status_tinggal,kondisi_hunian,kondisi_keluarga,kendala)
       VALUES (?,?,?,?,?,?)
       ON DUPLICATE KEY UPDATE alamat=VALUES(alamat),
       status_tinggal=VALUES(status_tinggal),kondisi_hunian=VALUES(kondisi_hunian),
       kondisi_keluarga=VALUES(kondisi_keluarga),kendala=VALUES(kendala)`,
      [req.session.user.id, alamat, b.status_tinggal, b.kondisi_hunian,
       b.kondisi_keluarga, kendala || null]
    );
    const [rows] = await pool.execute('SELECT id FROM pengajuan WHERE user_id = ?',
      [req.session.user.id]);
    if (req.file || b.hapus_foto === '1') {
      const [lama] = await pool.execute('SELECT foto FROM pengajuan WHERE user_id = ?',
        [req.session.user.id]);
      const baru = req.file ? await saveFoto(req.file) : null;
      await pool.execute('UPDATE pengajuan SET foto = ? WHERE user_id = ?',
        [baru, req.session.user.id]);
      if (lama[0] && lama[0].foto) await removeFoto(lama[0].foto);
    }
    await log(req.session.user.id, 'ubah', rows[0].id);
    return res.redirect('/?msg=saved');
  } catch (error) { next(error); }
};
