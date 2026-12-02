// Helper tampilan bersama. Hanya menghasilkan HTML; tidak menyentuh database/session.

const e = value => String(value ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

// Ikon SVG inline (gaya garis 1.75px, 24x24) agar tidak butuh jaringan/CDN.
const ICONS = {
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  dashboard: '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
  clipboard: '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
  fileText: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  logOut: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
  logIn: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" x2="3" y1="12" y2="12"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
  eye: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/>',
  pencil: '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  message: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  send: '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  checkCircle: '<path d="M21.801 10A10 10 0 1 1 17 3.335"/><path d="m9 11 3 3L22 4"/>',
  alertCircle: '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  arrowLeft: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  inbox: '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  ban: '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
  cap: '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'
};

const icon = (name, size = 20) =>
  `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;

// Status pengajuan: label, ikon, dan penjelasan singkat untuk siswa.
const STATUS = {
  belum_ditinjau: { label: 'Belum ditinjau', icon: 'clock',
    hint: 'Pengajuanmu sudah masuk dan menunggu untuk ditinjau petugas.' },
  perlu_komunikasi: { label: 'Perlu komunikasi', icon: 'message',
    hint: 'Petugas perlu berkomunikasi denganmu. Baca pesan dari petugas.' },
  dirujuk_bk: { label: 'Dirujuk BK', icon: 'send',
    hint: 'Pengajuanmu diteruskan ke guru BK untuk ditindaklanjuti.' },
  dalam_pendampingan: { label: 'Dalam pendampingan', icon: 'heart',
    hint: 'Kamu sedang mendapatkan pendampingan.' },
  selesai: { label: 'Selesai', icon: 'checkCircle',
    hint: 'Tindak lanjut untuk pengajuan ini sudah selesai.' }
};

const chip = status => {
  const s = STATUS[status];
  return s
    ? `<span class="chip chip--${status}">${icon(s.icon, 14)}<span>${s.label}</span></span>`
    : `<span class="chip">${e(status)}</span>`;
};

const AKSI = {
  login: ['Login', 'logIn'], lihat: ['Lihat', 'eye'],
  ubah: ['Ubah', 'pencil'], ekspor: ['Ekspor', 'download']
};
const aksiChip = aksi => {
  const a = AKSI[aksi];
  return a
    ? `<span class="chip chip--aksi">${icon(a[1], 14)}<span>${a[0]}</span></span>`
    : `<span class="chip chip--aksi">${e(aksi)}</span>`;
};

// Tanggal/waktu dalam format Indonesia (WIB). Menerima Date atau string.
const dtf = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric', month: 'short', year: 'numeric',
  hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta'
});
function dateTime(value) {
  if (!value) return '-';
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return e(value);
  return `<time datetime="${d.toISOString()}">${e(dtf.format(d))}</time>`;
}

const initial = name => {
  const first = [...String(name ?? '').trim()][0];
  return e((first || '?').toUpperCase());
};

// title/subtitle/actions diberikan sebagai HTML yang sudah aman (gunakan e() untuk data).
function pageHeader({ title, subtitle = '', actions = '', back = null }) {
  return `<header class="page-header"><div class="page-title">
    ${back ? `<a class="back-link" href="${back.href}">${icon('arrowLeft', 16)}<span>${back.label}</span></a>` : ''}
    <h1>${title}</h1>${subtitle ? `<p class="page-sub">${subtitle}</p>` : ''}</div>
    ${actions ? `<div class="page-actions">${actions}</div>` : ''}</header>`;
}

// message adalah teks biasa; di-escape di sini.
function alertBox(type, message) {
  const live = type === 'error' ? 'role="alert" tabindex="-1" data-autofocus' : 'role="status"';
  const name = type === 'error' ? 'alertCircle' : type === 'success' ? 'checkCircle' : 'info';
  return `<div class="alert alert--${type}" ${live}>${icon(name, 20)}<p>${e(message)}</p></div>`;
}

function emptyState({ iconName = 'inbox', title, text = '', action = '' }) {
  return `<div class="empty">${icon(iconName, 28)}<h2>${title}</h2>${text ? `<p>${text}</p>` : ''}${action}</div>`;
}

// Halaman penuh untuk 403/404/500 dan sejenisnya.
function statePage({ iconName = 'alertCircle', title, text, href = '/', label = 'Kembali ke beranda', code = '' }) {
  return `<section class="card state">
    <span class="state-icon">${icon(iconName, 28)}</span>
    ${code ? `<p class="state-code">${e(code)}</p>` : ''}
    <h1>${title}</h1><p>${text}</p>
    <a class="btn" href="${href}">${label}</a></section>`;
}

// Tabel dengan peran ARIA eksplisit agar tetap terbaca sebagai tabel
// ketika CSS mengubahnya menjadi kartu pada layar kecil.
function dataTable({ label, headers, rows, attrs = '' }) {
  return `<div class="table-wrap"><table class="rtable" role="table" ${attrs}>
    <caption class="sr-only">${e(label)}</caption>
    <thead role="rowgroup"><tr role="row">${headers.map(h =>
      `<th role="columnheader" scope="col">${h}</th>`).join('')}</tr></thead>
    <tbody role="rowgroup">${rows}</tbody></table></div>`;
}
// cells: [{ label, html, cls? }]; label dipakai sebagai judul kolom di tampilan kartu.
const tableRow = (cells, attrs = '') =>
  `<tr role="row" ${attrs}>${cells.map(c =>
    `<td role="cell" data-label="${e(c.label)}"${c.cls ? ` class="${c.cls}"` : ''}>${c.html}</td>`).join('')}</tr>`;

module.exports = {
  e, icon, chip, aksiChip, STATUS, dateTime, initial,
  pageHeader, alertBox, emptyState, statePage, dataTable, tableRow
};
