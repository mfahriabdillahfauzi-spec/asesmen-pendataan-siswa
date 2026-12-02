const ui = require('./ui');
const css = require('./styles');
const { e, icon, initial } = ui;

const NAV = {
  siswa: [
    { href: '/', label: 'Beranda', icon: 'home' },
    { href: '/siswa/form', label: 'Formulir', icon: 'fileText' }
  ],
  petugas: [
    { href: '/', label: 'Dashboard', icon: 'dashboard' },
    { href: '/petugas/pengajuan', label: 'Pengajuan', icon: 'clipboard' },
    { href: '/petugas/akun', label: 'Akun', icon: 'users' },
    { href: '/petugas/audit', label: 'Audit log', icon: 'shield' }
  ]
};
const ROLE_LABEL = { siswa: 'Siswa', petugas: 'Petugas' };

const FAVICON = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#0e7490"/>' +
  '<path d="M16 8 5 13.5l11 5.5 9-4.5V21h2v-8z" fill="#fff"/><path d="M9 17.5V21c0 1.7 3.1 3 7 3s7-1.3 7-3v-3.5l-7 3.5z" fill="#fff"/></svg>');

const brand = href => `<a class="brand" href="${href}"><span class="mark">${icon('cap', 22)}</span>
  <span><strong>Pendataan Siswa</strong><small>Kondisi &amp; dukungan</small></span></a>`;

function navLinks(user, active) {
  return (NAV[user.role] || NAV.siswa).map(n =>
    `<a href="${n.href}"${n.href === active ? ' aria-current="page"' : ''}>${icon(n.icon, 20)}<span>${n.label}</span></a>`).join('');
}

function appShell(content, user, csrfToken, active) {
  const logout = cls => `<form method="post" action="/logout">
    <input type="hidden" name="_csrf" value="${e(csrfToken)}">${cls}</form>`;
  return `<div class="shell">
  <aside class="sidebar">
    ${brand('/')}
    <nav class="side-nav" aria-label="Menu utama">${navLinks(user, active)}</nav>
    <div class="side-user">
      <div class="user-chip"><span class="avatar" aria-hidden="true">${initial(user.nama)}</span>
        <span class="user-meta"><strong>${e(user.nama)}</strong><small>${ROLE_LABEL[user.role] || ''}</small></span></div>
      ${logout(`<button type="submit" class="btn btn--side">${icon('logOut', 20)}<span>Keluar</span></button>`)}
    </div>
  </aside>
  <div class="column">
    <header class="topbar">${brand('/')}
      ${logout(`<button type="submit" class="btn-icon" aria-label="Keluar dari akun ${e(user.nama)}">${icon('logOut', 20)}</button>`)}
    </header>
    <main id="main" tabindex="-1">${content}</main>
  </div>
  <nav class="bottom-nav" aria-label="Menu utama">${navLinks(user, active)}</nav>
</div>`;
}

// Perilaku progresif (halaman tetap berfungsi tanpa JavaScript).
const SCRIPT = `(function(){
var d=document;
function each(s,f){Array.prototype.forEach.call(d.querySelectorAll(s),f)}
var a=d.querySelector('[data-autofocus]');if(a){a.focus()}
each('[data-toggle-password]',function(b){b.addEventListener('click',function(){
  var i=d.getElementById(b.getAttribute('aria-controls')),show=i.type==='password';
  i.type=show?'text':'password';b.setAttribute('aria-pressed',show?'true':'false');
  b.setAttribute('aria-label',show?'Sembunyikan password':'Tampilkan password');
  b.querySelector('[data-on]').hidden=show;b.querySelector('[data-off]').hidden=!show;})});
each('form[data-busy]',function(f){f.addEventListener('submit',function(){
  var b=f.querySelector('button[type=submit]');if(!b)return;
  setTimeout(function(){var l=b.querySelector('.btn-label'),t=b.getAttribute('data-busy-label');
    if(l&&t){l.textContent=t}b.disabled=true;b.setAttribute('aria-busy','true')},0)})});
window.addEventListener('pageshow',function(ev){if(ev.persisted){each('button[aria-busy]',function(b){b.disabled=false;b.removeAttribute('aria-busy')})}});
each('[data-counter-for]',function(c){var t=d.getElementById(c.getAttribute('data-counter-for'));
  function u(){c.textContent=t.value.length+' / '+t.maxLength}t.addEventListener('input',u);u()});
each('[data-max-bytes]',function(i){i.addEventListener('change',function(){
  var m=d.getElementById(i.id+'-error'),f=i.files&&i.files[0],wrap=d.getElementById(i.id+'-preview-wrap'),img=d.getElementById(i.id+'-preview');
  if(f&&(f.size>Number(i.getAttribute('data-max-bytes'))||!/^image\\/(jpeg|png)$/.test(f.type))){
    m.textContent=f.size>Number(i.getAttribute('data-max-bytes'))?'Ukuran foto maksimal 1 MB. Pilih foto yang lebih kecil.':'Foto harus berformat JPG atau PNG.';
    m.hidden=false;i.value='';if(wrap)wrap.hidden=true;if(img)img.removeAttribute('src');return;
  }
  m.hidden=true;
  if(wrap&&img){
    if(f){img.src=URL.createObjectURL(f);wrap.hidden=false;var old=d.querySelector('[name=hapus_foto]');if(old)old.checked=false;}
    else{wrap.hidden=true;img.removeAttribute('src');}
  }
})});
var q=d.getElementById('filter-q');
if(q){var s=d.getElementById('filter-status'),rows=Array.prototype.slice.call(d.querySelectorAll('[data-row]')),
  cnt=d.getElementById('filter-count'),empty=d.getElementById('filter-empty');
  function run(){var t=q.value.trim().toLowerCase(),st=s.value,n=0;
    rows.forEach(function(r){var ok=(!t||r.getAttribute('data-search').indexOf(t)>-1)&&(!st||r.getAttribute('data-status')===st);r.hidden=!ok;if(ok)n++});
    cnt.textContent=(n===rows.length?n:n+' dari '+rows.length)+' pengajuan';empty.hidden=n!==0}
  q.addEventListener('input',run);s.addEventListener('change',run)}
})();`;

// active: href menu yang sedang aktif (opsional), mis. '/petugas/pengajuan'.
function layout(title, content, user = null, csrfToken = '', active = '') {
  const body = user
    ? appShell(content, user, csrfToken, active)
    : `<main id="main" class="guest" tabindex="-1">${content}</main>`;
  return `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#0e2a33">
<title>${e(title)} | Pendataan Siswa</title>
<link rel="icon" href="${FAVICON}">
<script>document.documentElement.classList.add('js')</script>
<style>${css}</style>
</head>
<body>
<a class="skip-link" href="#main">Lewati ke konten utama</a>
${body}
<script>${SCRIPT}</script>
</body></html>`;
}

module.exports = { layout, ...ui };
