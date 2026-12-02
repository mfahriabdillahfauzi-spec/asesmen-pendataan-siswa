// Unggah foto pendukung (bonus): hanya JPG/PNG, maksimal 1 MB, satu berkas.
// Parser multipart ini sengaja kecil dan tanpa dependensi tambahan.
const crypto = require('crypto');
const fs = require('fs/promises');
const path = require('path');
const { layout, statePage } = require('../views/layout');

const MAX_FILE = 1 * 1024 * 1024;          // batas foto: 1 MB
const MAX_BODY = 3 * 1024 * 1024;          // batas seluruh request
const MAX_PARTS = 20;                      // batas jumlah bagian form
// Folder di luar kode tampilan dan TIDAK dilayani express.static,
// sehingga foto tidak bisa dibuka langsung lewat URL.
const FOTO_DIR = path.join(__dirname, '..', 'storage', 'foto');
const NAMA_FOTO = /^[a-f0-9]{32}\.(jpg|png)$/;

// Jenis file ditentukan dari isi (magic bytes), bukan dari nama/ekstensi kiriman klien.
function detectExt(buf) {
  if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return '.png';
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return '.jpg';
  return null;
}

function parseParts(data, boundary, req) {
  const body = {};
  let pos = data.indexOf(boundary);
  let count = 0;
  while (pos !== -1) {
    const next = data.indexOf(boundary, pos + boundary.length);
    if (next === -1) break;
    if (++count > MAX_PARTS) { req.uploadError = 'Formulir tidak valid.'; break; }
    // Isi bagian = antara "\r\n" setelah boundary dan "\r\n" sebelum boundary berikutnya.
    const part = data.subarray(pos + boundary.length + 2, next - 2);
    const split = part.indexOf('\r\n\r\n');
    if (split !== -1) {
      const head = part.subarray(0, split).toString('utf8');
      const content = part.subarray(split + 4);
      const name = /name="([^"]*)"/i.exec(head);
      const isFile = /filename="/i.test(head);
      if (name && isFile && name[1] === 'foto') {
        if (content.length > 0) {                       // kosong = tidak memilih foto
          if (content.length > MAX_FILE) req.uploadError = 'Ukuran foto maksimal 1 MB.';
          else if (!detectExt(content)) req.uploadError = 'Foto harus berformat JPG atau PNG.';
          else req.file = { buffer: content, ext: detectExt(content) };
        }
      } else if (name && !isFile) {
        body[name[1]] = content.toString('utf8');
      }
    }
    pos = next;
  }
  return body;
}

// Dipasang SEBELUM verifyCsrf agar token (_csrf) ikut terbaca dari form multipart.
function parseMultipart(req, res, next) {
  const match = /^multipart\/form-data;\s*boundary=(?:"([^"]+)"|([^;]+))/i.exec(req.headers['content-type'] || '');
  if (!match) return next();                            // bukan multipart: biarkan urlencoded biasa
  const boundary = Buffer.from('--' + (match[1] || match[2]));
  const chunks = [];
  let size = 0;
  let tooLarge = false;
  req.on('data', chunk => {
    size += chunk.length;
    if (size > MAX_BODY) { tooLarge = true; chunks.length = 0; return; }   // buang sisa data
    if (!tooLarge) chunks.push(chunk);
  });
  req.on('error', next);
  req.on('end', () => {
    if (tooLarge) {
      return res.status(413).send(layout('Foto terlalu besar',
        statePage({ iconName: 'alertCircle', code: 'Kesalahan 413', title: 'Ukuran berkas terlalu besar',
          text: 'Foto pendukung maksimal 1 MB. Pilih foto yang lebih kecil lalu coba lagi.',
          href: '/siswa/form', label: 'Kembali ke formulir' }),
        req.session.user, res.locals.csrfToken));
    }
    req.body = parseParts(Buffer.concat(chunks), boundary, req);
    next();
  });
}

async function saveFoto(file) {
  await fs.mkdir(FOTO_DIR, { recursive: true });
  const name = crypto.randomBytes(16).toString('hex') + file.ext;   // nama acak, bukan nama dari pengguna
  await fs.writeFile(path.join(FOTO_DIR, name), file.buffer, { flag: 'wx' });
  return name;
}

async function removeFoto(name) {
  if (!NAMA_FOTO.test(String(name))) return;            // cegah path traversal
  await fs.unlink(path.join(FOTO_DIR, name)).catch(() => {});
}

module.exports = { parseMultipart, saveFoto, removeFoto, FOTO_DIR, NAMA_FOTO, MAX_FILE };
