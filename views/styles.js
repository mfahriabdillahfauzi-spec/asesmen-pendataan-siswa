// Stylesheet aplikasi. Semua warna berasal dari token semantik (variabel CSS);
// tema terang dan gelap dirancang berpasangan. Mobile-first.
module.exports = `
:root{
  color-scheme:light dark;
  --font:ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans","Helvetica Neue",Arial,sans-serif;

  --bg:#f1f6f7; --surface:#ffffff; --surface-2:#f6f9fa;
  --ink:#10242b; --ink-2:#4a5f67;
  --line:#d9e3e6; --input-border:#6f858d;

  --brand:#0e7490; --brand-hover:#0b5f75; --brand-ink:#ffffff;
  --brand-soft:#e0f1f5; --brand-text:#0b5368; --focus:#0e7490;

  --side-bg:#0e2a33; --side-ink:#c9dde3; --side-strong:#ffffff;
  --side-hover:#15404c; --side-active:#1b4b59; --side-line:#26505d; --side-focus:#8fdcee;

  --danger:#b42318; --danger-soft:#fdecea; --danger-ink:#912018;
  --ok-soft:#e3f6ec; --ok-ink:#05603a;

  --st1-bg:#e8edf0; --st1-fg:#34454d;
  --st2-bg:#fef0c7; --st2-fg:#8a3b0b;
  --st3-bg:#ede9fe; --st3-fg:#5b21b6;
  --st4-bg:#dbeafe; --st4-fg:#1e40af;
  --st5-bg:#d1fae5; --st5-fg:#065f46;

  --r-s:8px; --r-m:12px; --r-l:16px;
  --shadow:0 1px 2px rgb(16 36 43/.06),0 1px 1px rgb(16 36 43/.04);
  --ease:cubic-bezier(.2,.7,.2,1);
}
@media (prefers-color-scheme:dark){
  :root{
    --bg:#0a181d; --surface:#102329; --surface-2:#14292f;
    --ink:#e7f2f5; --ink-2:#a3bac2;
    --line:#25414a; --input-border:#6c8791;

    --brand:#2bb3d0; --brand-hover:#4cc4de; --brand-ink:#04232b;
    --brand-soft:#12343d; --brand-text:#7fd6e8; --focus:#7fd6e8;

    --side-bg:#081519; --side-ink:#a9c3cb; --side-strong:#ffffff;
    --side-hover:#102a32; --side-active:#163943; --side-line:#1d3a43;

    --danger:#f97066; --danger-soft:#3a1714; --danger-ink:#fda29b;
    --ok-soft:#0f3a2b; --ok-ink:#9be8c6;

    --st1-bg:#22333a; --st1-fg:#cbd8dd;
    --st2-bg:#3d2e08; --st2-fg:#fcd980;
    --st3-bg:#2e2058; --st3-fg:#cfc2fb;
    --st4-bg:#162f5c; --st4-fg:#b4cdfb;
    --st5-bg:#0f3a2b; --st5-fg:#9be8c6;

    --shadow:0 1px 2px rgb(0 0 0/.35);
  }
}

*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;scroll-padding-top:80px}
body{margin:0;min-height:100vh;min-height:100dvh;background:var(--bg);color:var(--ink);
  font:400 1rem/1.55 var(--font);-webkit-font-smoothing:antialiased}
h1,h2,h3{margin:0;line-height:1.25;letter-spacing:-.01em;text-wrap:balance}
h1{font-size:1.5rem;font-weight:700}
h2{font-size:1.125rem;font-weight:600}
p{margin:0}
a{color:var(--brand-text);text-underline-offset:3px}
.icon{flex:none;display:block}
.muted{color:var(--ink-2)} .small{font-size:.8125rem}
.sr-only{position:absolute!important;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
[hidden]{display:none!important}
time,.num{font-variant-numeric:tabular-nums}
html:not(.js) .js-only{display:none!important}

:focus-visible{outline:3px solid var(--focus);outline-offset:2px;border-radius:4px}
.skip-link{position:fixed;left:12px;top:-60px;z-index:100;padding:10px 16px;border-radius:var(--r-s);
  background:var(--brand);color:var(--brand-ink);font-weight:600;text-decoration:none;transition:top .15s var(--ease)}
.skip-link:focus{top:12px}

/* ---------- Shell ---------- */
.topbar{position:sticky;top:0;z-index:30;display:flex;align-items:center;justify-content:space-between;gap:12px;
  padding:10px 16px;padding-top:calc(10px + env(safe-area-inset-top));
  background:var(--side-bg);color:var(--side-strong)}
.topbar :focus-visible,.sidebar :focus-visible{outline-color:var(--side-focus)}
.brand{display:flex;align-items:center;gap:12px;color:inherit;text-decoration:none;min-width:0}
.brand .mark{width:38px;height:38px;border-radius:10px;display:grid;place-items:center;background:#e0f1f5;color:#0b5368;flex:none}
.brand span{display:grid;line-height:1.2;min-width:0}
.brand strong{font-size:1rem;font-weight:700}
.brand small{font-size:.75rem;color:var(--side-ink)}
.topbar .btn-icon{color:var(--side-strong);border-color:var(--side-line)}
.topbar .btn-icon:hover{background:var(--side-hover)}

main#main{display:grid;grid-template-columns:minmax(0,1fr);align-content:start;gap:20px;width:100%;max-width:1120px;margin:0 auto;
  padding:20px 16px 104px;outline:none}

.sidebar{display:none}
.bottom-nav{position:fixed;left:0;right:0;bottom:0;z-index:30;display:grid;grid-auto-flow:column;grid-auto-columns:1fr;
  background:var(--surface);border-top:1px solid var(--line);padding-bottom:env(safe-area-inset-bottom)}
.bottom-nav a{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;
  min-height:62px;padding:6px 4px;font-size:.75rem;font-weight:600;color:var(--ink-2);text-decoration:none;touch-action:manipulation}
.bottom-nav a[aria-current=page]{color:var(--brand-text)}
.bottom-nav a[aria-current=page]::before{content:"";position:absolute;top:0;left:22%;right:22%;height:3px;border-radius:0 0 3px 3px;background:var(--brand)}

@media (min-width:1024px){
  .shell{display:grid;grid-template-columns:268px minmax(0,1fr);min-height:100dvh}
  .topbar,.bottom-nav{display:none}
  .sidebar{display:flex;flex-direction:column;gap:24px;position:sticky;top:0;height:100dvh;
    padding:22px 14px 18px;background:var(--side-bg);color:var(--side-ink)}
  .sidebar .brand{padding:0 8px;color:var(--side-strong)}
  .side-nav{display:grid;gap:4px}
  .side-nav a{display:flex;align-items:center;gap:12px;min-height:44px;padding:0 12px;border-radius:var(--r-s);
    color:var(--side-ink);font-weight:500;text-decoration:none;transition:background-color .15s,color .15s}
  .side-nav a:hover{background:var(--side-hover);color:var(--side-strong)}
  .side-nav a[aria-current=page]{background:var(--side-active);color:var(--side-strong);font-weight:600}
  .side-user{margin-top:auto;display:grid;gap:12px;padding-top:16px;border-top:1px solid var(--side-line)}
  .user-chip{display:flex;align-items:center;gap:12px;padding:0 8px;min-width:0}
  .user-chip .avatar{background:var(--side-active);color:var(--side-strong)}
  .user-meta{display:grid;line-height:1.25;min-width:0}
  .user-meta strong{color:var(--side-strong);font-size:.9375rem;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .user-meta small{font-size:.8125rem;color:var(--side-ink)}
  main#main{padding:36px 40px 64px}
}

.avatar{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;flex:none;
  background:var(--brand-soft);color:var(--brand-text);font-weight:700;font-size:.9375rem}

/* ---------- Page header ---------- */
.page-header{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px}
.page-title{display:grid;gap:6px;min-width:0}
.page-sub{color:var(--ink-2);max-width:62ch}
.page-actions{display:flex;flex-wrap:wrap;gap:10px}
.back-link{display:inline-flex;align-items:center;gap:6px;width:fit-content;min-height:32px;font-size:.875rem;font-weight:600;text-decoration:none}
.back-link:hover{text-decoration:underline}
@media (min-width:640px){h1{font-size:1.75rem}}

/* ---------- Surfaces ---------- */
.card{background:var(--surface);border:1px solid var(--line);border-radius:var(--r-m);padding:20px;box-shadow:var(--shadow)}
.card>h2{margin-bottom:14px}
.split{display:grid;gap:20px}
@media (min-width:900px){.split{grid-template-columns:minmax(0,1fr) minmax(0,1fr)} .split--detail{grid-template-columns:minmax(0,5fr) minmax(0,4fr)}}

/* ---------- Buttons ---------- */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 18px;
  border:1px solid transparent;border-radius:var(--r-s);background:var(--brand);color:var(--brand-ink);
  font:600 .9375rem/1.2 var(--font);text-decoration:none;cursor:pointer;touch-action:manipulation;
  transition:background-color .15s,border-color .15s,transform .1s}
.btn:hover{background:var(--brand-hover)}
.btn:active{transform:translateY(1px)}
.btn--secondary,.btn.secondary{background:var(--surface);color:var(--ink);border-color:var(--input-border)}
.btn--secondary:hover,.btn.secondary:hover{background:var(--surface-2)}
.btn--block{width:100%}
.btn--sm{min-height:40px;padding:0 14px;font-size:.875rem}
.btn--side{background:transparent;color:var(--side-ink);border-color:var(--side-line);width:100%;justify-content:flex-start}
.btn--side:hover{background:var(--side-hover);color:var(--side-strong)}
.btn[disabled]{opacity:.65;cursor:not-allowed}
.btn[aria-busy=true]::after{content:"";width:14px;height:14px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:spin .7s linear infinite}
.btn-icon{display:inline-grid;place-items:center;width:44px;height:44px;padding:0;border:1px solid var(--input-border);
  border-radius:var(--r-s);background:transparent;color:var(--ink-2);cursor:pointer;touch-action:manipulation}
.btn-icon:hover{background:var(--surface-2)}
@keyframes spin{to{transform:rotate(360deg)}}

/* ---------- Forms ---------- */
.form{display:grid;gap:24px}
.group{display:grid;gap:16px;margin:0;padding:0;border:0;min-width:0}
.group legend{padding:0;margin-bottom:4px;font-size:1.0625rem;font-weight:600}
.group-note{margin-top:-8px;font-size:.875rem;color:var(--ink-2)}
.fields{display:grid;gap:16px}
@media (min-width:720px){.fields--2{grid-template-columns:1fr 1fr}.fields--2 .span-2{grid-column:1/-1}}
.field{display:grid;gap:6px;min-width:0;align-content:start}
.field label,.label{font-size:.9375rem;font-weight:600}
.req{color:var(--danger);margin-left:2px}
.opt{font-weight:400;color:var(--ink-2)}
.help{font-size:.8125rem;color:var(--ink-2)}
.help-row{display:flex;justify-content:space-between;gap:12px}
.help.num{white-space:nowrap}
.input,.select,.textarea{width:100%;min-height:44px;padding:10px 12px;font:inherit;font-size:1rem;color:var(--ink);
  background:var(--surface);border:1px solid var(--input-border);border-radius:var(--r-s);
  transition:border-color .15s,box-shadow .15s}
.textarea{min-height:120px;resize:vertical;line-height:1.5}
.input:hover,.select:hover,.textarea:hover{border-color:var(--ink-2)}
.input:focus-visible,.select:focus-visible,.textarea:focus-visible{outline:3px solid var(--focus);outline-offset:1px;border-color:var(--focus)}
.input-wrap{position:relative;display:flex}
.input-wrap .input{padding-right:52px}
.input-wrap .toggle{position:absolute;right:2px;top:2px;width:40px;height:40px;border:0;border-radius:6px}
.input-icon{position:relative}
.input-icon .icon{position:absolute;left:12px;top:50%;transform:translateY(-50%);color:var(--ink-2);pointer-events:none}
.input-icon .input{padding-left:40px}
.photo-current{display:grid;gap:8px;margin:0 0 4px;justify-items:start}
.photo-preview{display:grid;gap:8px;margin:12px 0 4px;justify-items:start}
.photo-preview[hidden]{display:none}
.photo{display:block;max-width:100%;max-height:240px;object-fit:contain;border-radius:var(--r-s);border:1px solid var(--line);background:var(--surface-2)}
.check{display:flex;align-items:center;gap:10px;min-height:44px;font-weight:500;cursor:pointer}
.check input{width:20px;height:20px;accent-color:var(--brand)}
input[type=file].input{padding:8px;cursor:pointer}
.input::file-selector-button{margin-right:12px;min-height:32px;padding:0 12px;border:1px solid var(--input-border);border-radius:6px;background:var(--surface-2);color:var(--ink);font:600 .875rem var(--font);cursor:pointer}
.field-error{font-size:.875rem;font-weight:600;color:var(--danger-ink)}
.private{display:grid;gap:6px;padding:14px;border:1px dashed var(--input-border);border-radius:var(--r-s);background:var(--surface-2)}
.private .label{display:flex;align-items:center;gap:8px}
.form-actions{display:flex;flex-wrap:wrap;gap:10px;padding-top:4px}
.form-actions .btn{flex:1 1 160px}
@media (min-width:720px){.form-actions .btn{flex:0 0 auto}}

/* ---------- Alerts / empty / state ---------- */
.alert{display:flex;gap:12px;align-items:flex-start;padding:12px 14px;border-radius:var(--r-s);border:1px solid transparent;outline-offset:2px}
.alert p{padding-top:1px}
.alert--error{background:var(--danger-soft);color:var(--danger-ink);border-color:var(--danger)}
.alert--success{background:var(--ok-soft);color:var(--ok-ink);border-color:var(--ok-ink)}
.alert--info{background:var(--brand-soft);color:var(--brand-text);border-color:var(--brand)}
.notice{padding:12px 14px;background:var(--brand-soft);color:var(--brand-text);border-radius:var(--r-s)}
.error{color:var(--danger-ink)}
.empty{display:grid;justify-items:center;gap:10px;padding:40px 20px;text-align:center;color:var(--ink-2)}
.empty h2{color:var(--ink)} .empty p{max-width:44ch}
.empty .btn{margin-top:8px}
.card:has(>.empty){padding:0}
.state{display:grid;justify-items:center;gap:12px;text-align:center;padding:36px 24px}
.state p{color:var(--ink-2);max-width:44ch}
.state .btn{margin-top:8px}
.state-icon{display:grid;place-items:center;width:56px;height:56px;border-radius:50%;background:var(--brand-soft);color:var(--brand-text)}
.state-code{font-size:.8125rem;font-weight:600;color:var(--ink-2)}
main#main.guest{display:grid;grid-template-columns:minmax(0,1fr);gap:0;max-width:none;margin:0;padding:0;min-height:100vh;min-height:100dvh;align-content:stretch}
.guest>.state{margin:auto;width:min(480px,calc(100% - 32px))}

/* ---------- Chips ---------- */
.chip{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;font-size:.8125rem;font-weight:600;
  line-height:1.3;white-space:nowrap;background:var(--st1-bg);color:var(--st1-fg)}
.chip--belum_ditinjau{background:var(--st1-bg);color:var(--st1-fg)}
.chip--perlu_komunikasi{background:var(--st2-bg);color:var(--st2-fg)}
.chip--dirujuk_bk{background:var(--st3-bg);color:var(--st3-fg)}
.chip--dalam_pendampingan{background:var(--st4-bg);color:var(--st4-fg)}
.chip--selesai{background:var(--st5-bg);color:var(--st5-fg)}
.chip--aksi{background:var(--surface-2);color:var(--ink);border:1px solid var(--line)}
.tag{display:inline-block;background:var(--brand-soft);color:var(--brand-text);padding:4px 10px;border-radius:999px;font-size:.8125rem;font-weight:600}

/* ---------- Student status ---------- */
.status-card{display:grid;gap:14px;align-content:start}
.status-top{display:flex;align-items:center;gap:14px}
.status-badge{display:grid;place-items:center;width:56px;height:56px;border-radius:16px;flex:none}
.status-badge--belum_ditinjau{background:var(--st1-bg);color:var(--st1-fg)}
.status-badge--perlu_komunikasi{background:var(--st2-bg);color:var(--st2-fg)}
.status-badge--dirujuk_bk{background:var(--st3-bg);color:var(--st3-fg)}
.status-badge--dalam_pendampingan{background:var(--st4-bg);color:var(--st4-fg)}
.status-badge--selesai{background:var(--st5-bg);color:var(--st5-fg)}
.status-top h2{margin:0 0 4px}
.status-hint{color:var(--ink-2)}
.message-box{padding:14px 16px;border-radius:var(--r-s);background:var(--surface-2);border:1px solid var(--line);white-space:pre-wrap;overflow-wrap:anywhere}
.message-box.is-empty{color:var(--ink-2);font-style:italic}
.meta{display:flex;align-items:center;gap:8px;font-size:.875rem;color:var(--ink-2)}

/* ---------- Staff dashboard ---------- */
.stats{display:grid;gap:12px;grid-template-columns:repeat(2,minmax(0,1fr))}
.stat--total{grid-column:1/-1}
@media (min-width:720px){.stats{gap:16px;grid-template-columns:repeat(3,minmax(0,1fr))}.stat--total{grid-column:auto}}
.stat{display:grid;gap:10px;padding:18px;background:var(--surface);border:1px solid var(--line);border-radius:var(--r-m);box-shadow:var(--shadow)}
.stat-head{display:flex;align-items:center;gap:10px;font-size:.9375rem;font-weight:600}
@media (max-width:719px){.stat{padding:14px}.stat-head{flex-direction:column;align-items:flex-start;gap:8px;font-size:.875rem;overflow-wrap:anywhere}.stat-value{font-size:1.875rem}}
.stat-icon{display:grid;place-items:center;width:34px;height:34px;border-radius:10px;flex:none}
.stat-value{font-size:2.125rem;font-weight:700;line-height:1;letter-spacing:-.02em}
.stat-foot{display:flex;justify-content:space-between;gap:8px;font-size:.8125rem;color:var(--ink-2)}
.bar{height:6px;border-radius:99px;background:var(--surface-2);box-shadow:inset 0 0 0 1px var(--line);overflow:hidden}
.bar>span{display:block;height:100%;border-radius:99px;background:currentColor}
.stat--total{background:var(--brand);border-color:var(--brand);color:var(--brand-ink)}
.stat--total .stat-icon{background:rgb(255 255 255/.18);color:inherit}
.stat--total .stat-foot{color:inherit;opacity:.9}
.stat--total .bar{display:none}
.stat--belum_ditinjau .stat-icon{background:var(--st1-bg);color:var(--st1-fg)} .stat--belum_ditinjau .bar{color:var(--st1-fg)}
.stat--perlu_komunikasi .stat-icon{background:var(--st2-bg);color:var(--st2-fg)} .stat--perlu_komunikasi .bar{color:var(--st2-fg)}
.stat--dirujuk_bk .stat-icon{background:var(--st3-bg);color:var(--st3-fg)} .stat--dirujuk_bk .bar{color:var(--st3-fg)}
.stat--dalam_pendampingan .stat-icon{background:var(--st4-bg);color:var(--st4-fg)} .stat--dalam_pendampingan .bar{color:var(--st4-fg)}
.stat--selesai .stat-icon{background:var(--st5-bg);color:var(--st5-fg)} .stat--selesai .bar{color:var(--st5-fg)}

/* ---------- Toolbar ---------- */
.toolbar{display:grid;gap:10px}
.toolbar .help{align-self:center}
@media (min-width:720px){.toolbar{grid-template-columns:minmax(0,1fr) 220px auto;align-items:center}}

/* ---------- Tables ---------- */
.table-wrap{overflow-x:auto;background:var(--surface);border:1px solid var(--line);border-radius:var(--r-m);box-shadow:var(--shadow)}
table{width:100%;border-collapse:collapse;font-size:.9375rem}
th{padding:12px 16px;text-align:left;font-size:.8125rem;font-weight:600;color:var(--ink-2);background:var(--surface-2);border-bottom:1px solid var(--line);white-space:nowrap}
td{padding:14px 16px;border-bottom:1px solid var(--line);vertical-align:middle}
tbody tr:last-child td{border-bottom:0}
tbody tr:hover td{background:var(--surface-2)}
td:not(.cell-main){white-space:nowrap}
.person{display:flex;align-items:center;gap:12px;min-width:0;font-weight:600}
.cell-actions{text-align:right;white-space:nowrap}
@media (max-width:719px){
  .rtable thead{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
  .rtable,.rtable tbody,.rtable tr,.rtable td{display:block;width:100%}
  .rtable tr{padding:14px 16px;border-bottom:1px solid var(--line)}
  .rtable tbody tr:last-child{border-bottom:0}
  .rtable td,.rtable tbody tr:hover td{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:6px 0;border:0;text-align:right;background:transparent}
  .rtable td::before{content:attr(data-label);flex:none;font-size:.8125rem;font-weight:600;color:var(--ink-2);text-align:left}
  .rtable td.cell-main::before{display:none}
  .rtable td.cell-main{justify-content:flex-start;text-align:left;padding-bottom:10px}
  .rtable td.cell-actions{justify-content:flex-end;padding-top:12px}
  .rtable td.cell-actions::before{display:none}
  .rtable td.cell-actions .btn{width:100%}
}

/* ---------- Detail facts ---------- */
.facts{display:grid;margin:0}
.fact{display:grid;gap:2px;padding:12px 0;border-bottom:1px solid var(--line)}
.fact:first-child{padding-top:0} .fact:last-child{padding-bottom:0;border-bottom:0}
.fact dt{font-size:.8125rem;font-weight:600;color:var(--ink-2)}
.fact dd{margin:0;overflow-wrap:anywhere;white-space:pre-wrap}
.fact dd.is-skipped{color:var(--ink-2);font-style:italic}
@media (min-width:640px){.fact{grid-template-columns:170px minmax(0,1fr);gap:16px}}

/* ---------- Login ---------- */
.auth{display:grid;min-height:100vh;min-height:100dvh;align-content:start}
.auth-aside{display:flex;flex-direction:column;gap:32px;padding:20px 20px 22px;padding-top:calc(20px + env(safe-area-inset-top));background:var(--side-bg);color:var(--side-ink)}
.auth-aside .brand{color:var(--side-strong)}
.auth-copy{display:none}
.auth-panel{display:grid;place-items:start center;padding:28px 16px 40px}
.auth-card{width:100%;max-width:420px;display:grid;gap:20px}
.auth-card .page-sub{margin-top:6px}
.auth-note{font-size:.8125rem;color:var(--ink-2)}
@media (min-width:900px){
  .auth{grid-template-columns:minmax(380px,5fr) minmax(0,6fr);align-content:stretch}
  .auth-aside{justify-content:space-between;padding:40px 48px}
  .auth-copy{display:grid;gap:28px;max-width:440px}
  .auth-copy h2{font-size:1.875rem;line-height:1.2;color:var(--side-strong);font-weight:700}
  .points{list-style:none;margin:0;padding:0;display:grid;gap:16px}
  .points li{display:flex;gap:14px;align-items:flex-start;line-height:1.45}
  .points .icon{margin-top:2px;color:var(--side-focus)}
  .auth-panel{place-items:center;padding:48px}
}

@media (prefers-reduced-motion:reduce){
  *,*::before,*::after{transition-duration:.01ms!important;animation-duration:.01ms!important;animation-iteration-count:1!important;scroll-behavior:auto!important}
  .btn:active{transform:none}
}
`;
