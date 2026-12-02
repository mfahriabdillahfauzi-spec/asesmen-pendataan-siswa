require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('../config/db');

async function seed() {
  const accounts = [
    { nama: 'Siswa Demo 1', username: 'siswa1', password: 'Demo123!', role: 'siswa', kelas: 'XI RPL' },
    { nama: 'Siswa Demo 2', username: 'siswa2', password: 'Demo123!', role: 'siswa', kelas: 'XI RPL' },
    { nama: 'Petugas Demo', username: 'petugas', password: 'Demo123!', role: 'petugas', kelas: null }
  ];

  for (const account of accounts) {
    const [existing] = await pool.execute(
      'SELECT id FROM users WHERE username = ?', [account.username]
    );
    if (existing.length) continue;
    const hash = await bcrypt.hash(account.password, 12);
    await pool.execute(
      'INSERT INTO users (nama,username,password,role,kelas) VALUES (?,?,?,?,?)',
      [account.nama, account.username, hash, account.role, account.kelas]
    );
  }
  console.log('Seed selesai. Akun demo dibuat jika belum tersedia.');
}
seed().catch(error => {
  console.error(error);
  process.exitCode = 1;
}).finally(() => pool.end());
