const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { layout, e, icon, alertBox } = require('../views/layout');

exports.loginPage = (req, res) => {
  if (req.session.user) return res.redirect('/');
  const content = `<div class="auth">
  <section class="auth-aside" aria-labelledby="aside-title">
    <div class="brand"><span class="mark">${icon('cap', 22)}</span>
      <span><strong>Pendataan Siswa</strong><small>Kondisi &amp; dukungan</small></span></div>
    <div class="auth-copy">
      <h2 id="aside-title">Sampaikan kondisimu, petugas akan menindaklanjuti.</h2>
      <ul class="points">
        <li>${icon('fileText', 20)}<span>Isi formulir dan ubah kapan saja bila ada perubahan.</span></li>
        <li>${icon('shield', 20)}<span>Pertanyaan sensitif boleh dijawab dengan &ldquo;Tidak ingin menjawab&rdquo;.</span></li>
        <li>${icon('message', 20)}<span>Pantau status dan pesan tindak lanjut dari petugas.</span></li>
      </ul>
    </div>
  </section>
  <section class="auth-panel">
    <div class="auth-card">
      <div><h1>Masuk</h1><p class="page-sub">Masuk menggunakan akun siswa atau petugas.</p></div>
      ${req.query.msg === 'registered' ? alertBox('success', 'Akun berhasil dibuat. Silakan masuk dengan username dan password barumu.') : ''}
      ${res.locals.error ? alertBox('error', res.locals.error) : ''}
      <form class="form" method="post" action="/login" data-busy>
        <input type="hidden" name="_csrf" value="${e(res.locals.csrfToken)}">
        <div class="field"><label for="username">Username</label>
          <input class="input" id="username" name="username" maxlength="50" required autocomplete="username" autocapitalize="none" spellcheck="false"></div>
        <div class="field"><label for="password">Password</label>
          <div class="input-wrap">
            <input class="input" id="password" type="password" name="password" required autocomplete="current-password">
            <button type="button" class="btn-icon toggle js-only" data-toggle-password aria-controls="password" aria-pressed="false" aria-label="Tampilkan password">
              <span data-on>${icon('eye', 20)}</span><span data-off hidden>${icon('eyeOff', 20)}</span></button>
          </div></div>
        <button type="submit" class="btn btn--block" data-busy-label="Memproses&hellip;"><span class="btn-label">Masuk</span></button>
      </form>
      <p class="auth-note">Belum punya akun? <a href="/register">Buat akun siswa</a>. Akun demonstrasi tersedia di README.md.</p>
    </div>
  </section></div>`;
  res.send(layout('Login', content, null, res.locals.csrfToken));
};

// Registrasi akun siswa. Peran SELALU 'siswa' (ditetapkan di server, tidak dibaca dari form);
// akun petugas hanya dibuat lewat seed/administrator database.
exports.registerPage = (req, res) => {
  if (req.session.user) return res.redirect('/');
  const f = res.locals.form || {};
  const content = `<div class="auth">
  <section class="auth-aside" aria-labelledby="aside-title">
    <div class="brand"><span class="mark">${icon('cap', 22)}</span>
      <span><strong>Pendataan Siswa</strong><small>Kondisi &amp; dukungan</small></span></div>
    <div class="auth-copy">
      <h2 id="aside-title">Buat akunmu sendiri, lalu isi formulir kapan pun siap.</h2>
      <ul class="points">
        <li>${icon('lock', 20)}<span>Passwordmu disimpan dalam bentuk acak (hash) dan tidak bisa dibaca siapa pun.</span></li>
        <li>${icon('shield', 20)}<span>Datamu hanya bisa dilihat olehmu dan petugas yang menindaklanjuti.</span></li>
      </ul>
    </div>
  </section>
  <section class="auth-panel">
    <div class="auth-card">
      <div><h1>Buat akun</h1><p class="page-sub">Isi data berikut untuk membuat akun siswa.</p></div>
      ${res.locals.error ? alertBox('error', res.locals.error) : ''}
      <form class="form" method="post" action="/register" data-busy>
        <input type="hidden" name="_csrf" value="${e(res.locals.csrfToken)}">
        <div class="field"><label for="nama">Nama lengkap <span class="req" aria-hidden="true">*</span></label>
          <input class="input" id="nama" name="nama" maxlength="100" required autocomplete="name" value="${e(f.nama)}"></div>
        <div class="field"><label for="username">Username <span class="req" aria-hidden="true">*</span></label>
          <input class="input" id="username" name="username" minlength="4" maxlength="30" required autocomplete="username" autocapitalize="none" spellcheck="false" value="${e(f.username)}" aria-describedby="username-help">
          <p class="help" id="username-help">4&ndash;30 karakter: huruf kecil, angka, titik, atau garis bawah.</p></div>
        <div class="field"><label for="kelas">Kelas <span class="opt">(opsional)</span></label>
          <input class="input" id="kelas" name="kelas" maxlength="20" value="${e(f.kelas)}" placeholder="Contoh: XI RPL"></div>
        <div class="field"><label for="password">Password <span class="req" aria-hidden="true">*</span></label>
          <input class="input" id="password" type="password" name="password" minlength="8" maxlength="64" required autocomplete="new-password" aria-describedby="password-help">
          <p class="help" id="password-help">Minimal 8 karakter.</p></div>
        <div class="field"><label for="konfirmasi">Ulangi password <span class="req" aria-hidden="true">*</span></label>
          <input class="input" id="konfirmasi" type="password" name="konfirmasi" minlength="8" maxlength="64" required autocomplete="new-password"></div>
        <button type="submit" class="btn btn--block" data-busy-label="Membuat akun&hellip;"><span class="btn-label">Buat akun</span></button>
      </form>
      <p class="auth-note">Sudah punya akun? <a href="/login">Masuk</a></p>
    </div>
  </section></div>`;
  res.send(layout('Buat akun', content, null, res.locals.csrfToken));
};

exports.register = async (req, res, next) => {
  try {
    if (req.session.user) return res.redirect('/');
    const nama = String(req.body.nama || '').trim().replace(/\s+/g, ' ');
    const username = String(req.body.username || '').trim().toLowerCase();
    const kelas = String(req.body.kelas || '').trim();
    const password = String(req.body.password || '');
    const konfirmasi = String(req.body.konfirmasi || '');
    res.locals.form = { nama, username, kelas };           // password tidak pernah dikirim balik
    const gagal = pesan => { res.locals.error = pesan; return exports.registerPage(req, res); };
    if (nama.length < 2 || nama.length > 100) return gagal('Nama diisi 2 sampai 100 karakter.');
    if (!/^[a-z0-9_.]{4,30}$/.test(username)) {
      return gagal('Username 4 sampai 30 karakter: huruf kecil, angka, titik, atau garis bawah.');
    }
    if (kelas.length > 20 || !/^[A-Za-z0-9 .-]*$/.test(kelas)) {
      return gagal('Kelas maksimal 20 karakter (huruf, angka, spasi, titik, atau strip).');
    }
    if (password.length < 8 || password.length > 64) return gagal('Password 8 sampai 64 karakter.');
    if (password !== konfirmasi) return gagal('Konfirmasi password tidak sama.');
    const hash = await bcrypt.hash(password, 12);
    try {
      await pool.execute(
        'INSERT INTO users (nama,username,password,role,kelas) VALUES (?,?,?,?,?)',
        [nama, username, hash, 'siswa', kelas || null]
      );
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') return gagal('Username sudah dipakai. Coba username lain.');
      throw error;
    }
    res.redirect('/login?msg=registered');
  } catch (error) { next(error); }
};

exports.login = async (req, res, next) => {
  try {
    const username = String(req.body.username || '').trim();
    const password = String(req.body.password || '');
    if (!username || !password || username.length > 50 || password.length > 200) {
      res.locals.error = 'Username atau password salah.';
      return exports.loginPage(req, res);
    }
    const [rows] = await pool.execute(
      'SELECT id, nama, username, password, role FROM users WHERE username = ? LIMIT 1',
      [username]
    );
    if (!rows.length || !(await bcrypt.compare(password, rows[0].password))) {
      res.locals.error = 'Username atau password salah.';
      return exports.loginPage(req, res);
    }
    req.session.regenerate(async err => {
      if (err) return next(err);
      req.session.user = {
        id: rows[0].id, nama: rows[0].nama,
        username: rows[0].username, role: rows[0].role
      };
      try {
        await pool.execute('INSERT INTO audit_log (user_id, aksi) VALUES (?, ?)', [rows[0].id, 'login']);
        res.redirect('/');
      } catch (error) { next(error); }
    });
  } catch (error) { next(error); }
};

exports.logout = (req, res, next) => {
  req.session.destroy(err => {
    if (err) return next(err);
    res.clearCookie('asesmen.sid');
    res.redirect('/login');
  });
};
