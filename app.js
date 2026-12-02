require('dotenv').config();

const express = require('express');
const session = require('express-session');
const helmet = require('helmet');
const pool = require('./config/db');
const { csrfToken } = require('./middleware/csrf');
const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes');
const staffRoutes = require('./routes/staffRoutes');
const fotoRoutes = require('./routes/fotoRoutes');
const { requireLogin } = require('./middleware/auth');
const { layout, statePage } = require('./views/layout');

const app = express();
const PORT = Number(process.env.PORT || 3000);

if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
  throw new Error('SESSION_SECRET wajib diisi minimal 32 karakter pada file .env');
}

app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.urlencoded({ extended: false, limit: '20kb' }));
app.use(session({
  name: 'asesmen.sid',
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 2 * 60 * 60 * 1000
  }
}));
app.use(csrfToken);

app.use(authRoutes);

app.get('/', requireLogin, (req, res, next) => {
  if (req.session.user.role === 'siswa') return studentRoutes(req, res, next);
  return staffRoutes(req, res, next);
});

// Route khusus role dipasang sebagai router terpisah.
app.use('/', studentRoutes);
app.use('/', staffRoutes);
app.use(fotoRoutes);

app.get('/health', async (req, res, next) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) { next(error); }
});

app.use((req, res) => {
  res.status(404).send(layout('Tidak ditemukan',
    statePage({ iconName: 'search', code: 'Kesalahan 404', title: 'Halaman tidak ditemukan',
      text: 'Alamat yang dibuka tidak tersedia. Periksa kembali tautannya atau kembali ke beranda.' }),
    req.session.user, res.locals.csrfToken));
});

app.use((error, req, res, next) => {
  console.error(error);
  if (res.headersSent) return next(error);
  res.status(500).send(layout('Kesalahan server',
    statePage({ iconName: 'alertCircle', code: 'Kesalahan 500', title: 'Terjadi kesalahan',
      text: 'Terjadi gangguan pada server. Muat ulang halaman; jika masih berlanjut, hubungi administrator.' }),
    req.session.user, res.locals.csrfToken));
});

async function start() {
  await pool.query('SELECT 1');
  app.listen(PORT, () => {
    console.log(`Aplikasi berjalan di http://localhost:${PORT}`);
  });
}
start().catch(error => {
  console.error('Gagal menghubungkan ke MySQL:', error.message);
  process.exit(1);
});
