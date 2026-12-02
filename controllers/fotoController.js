const pool = require('../config/db');
const { layout, statePage } = require('../views/layout');
const { FOTO_DIR, NAMA_FOTO } = require('../middleware/upload');

const MIME = { '.jpg': 'image/jpeg', '.png': 'image/png' };

// Foto hanya dilayani lewat route ini setelah izin diperiksa:
// siswa hanya boleh melihat fotonya sendiri; petugas boleh melihat semua.
exports.show = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const user = req.session.user;
    let row = null;
    if (Number.isSafeInteger(id) && id >= 1) {
      const [rows] = await pool.execute('SELECT user_id, foto FROM pengajuan WHERE id = ?', [id]);
      row = rows[0];
    }
    const boleh = row && row.foto && NAMA_FOTO.test(row.foto) &&
      (user.role === 'petugas' || row.user_id === user.id);
    if (!boleh) {                                       // 404 yang sama untuk "tidak ada" maupun "bukan milikmu"
      return res.status(404).send(layout('Tidak ditemukan',
        statePage({ iconName: 'search', code: 'Kesalahan 404', title: 'Foto tidak ditemukan',
          text: 'Foto yang diminta tidak tersedia.' }),
        user, res.locals.csrfToken));
    }
    res.sendFile(row.foto, {
      root: FOTO_DIR, dotfiles: 'deny',
      headers: {
        'Content-Type': MIME[row.foto.slice(-4)],
        'Cache-Control': 'private, no-store',
        'Content-Disposition': 'inline'
      }
    }, err => { if (err && !res.headersSent) next(err); });
  } catch (error) { next(error); }
};
