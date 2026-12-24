// Tamam owner dashboard v2 · by Mohamed Tony · MT Bokra
// Every call goes to the owner-admin function, which checks the signed-in account is an owner.
const { createClient } = window.supabase;
const SB_URL = 'https://dedvynstrtvamdfzkpkd.supabase.co';
const SB_KEY = 'sb_publishable_A2MYyifGPXEeYAG63-OONQ_3kg_gXuA';
const sb = createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'tamam-owner-auth' } });
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const S = { data: null, me: '', view: 'home', q: '', filter: 'all', sort: 'new', demo: false, metric: 'active', range: 30, loadedAt: null };
const ROLE = { manager: 'مدير', leader: 'تيم ليدر', member: 'عضو' };
const ERR = { not_owner: 'الحساب ده مش حساب المالك.', demo: 'دي حسابات التجربة، مقفولة.', self: 'مينفعش تعمل كده على حسابك.', is_owner: 'مينفعش تمسح حساب مالك.', confirm_mismatch: 'الإيميل اللي كتبته مش مطابق.', failed: 'حصلت مشكلة، جرّب تاني.', not_signed_in: 'سجّل دخول تاني.' };
const DAY = 86400000;
const nf = n => Number(n || 0).toLocaleString('ar-EG');
const fmt = d => d ? new Date(d).toLocaleString('ar-EG', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '—';
const fmtD = d => new Date(d).toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' });
const ago = d => { if (!d) return 'ولا مرة'; const m = (Date.now() - new Date(d)) / 60000; if (m < 60) return 'من شوية'; if (m < 1440) return `من ${nf(Math.round(m / 60))} ساعة`; return `من ${nf(Math.round(m / 1440))} يوم`; };
const days = d => d ? (Date.now() - new Date(d)) / DAY : Infinity;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600); }
const I = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12l9-8 9 8M5 10v10h14V10"/></svg>',
  people: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14.5c2.4 0 4 1.5 4.6 4"/></svg>',
  teams: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="7" height="7" rx="2"/><rect x="14" y="4" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>',
  log: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 7v5l3 2"/><circle cx="12" cy="12" r="9"/></svg>',
  refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/></svg>',
};

// theme
const THEME_KEY = 'tamam-owner-theme';
function applyTheme() { const t = localStorage.getItem(THEME_KEY) || 'auto'; document.documentElement.dataset.dark = (t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches)) ? '1' : '0'; }
applyTheme();

async function call(action, extra = {}) {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) throw new Error('not_signed_in');
  const r = await fetch(SB_URL + '/functions/v1/owner-admin', { method: 'POST', headers: { Authorization: 'Bearer ' + session.access_token, apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ action, ...extra }) });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401) throw new Error('not_signed_in');
  if (!r.ok || !j.ok) throw new Error(j.error || 'failed');
  return j;
}
const msg = e => ERR[e?.message] || ERR.failed;

function renderLogin(err = '') {
  document.title = 'لوحة المالك · تمام';
  $('#app').innerHTML = `<div class="auth"><div class="brandtop"><img src="icons/icon-192.png" alt=""><div><b>تمام · لوحة المالك</b><small>by Mohamed Tony · MT Bokra</small></div></div>
  <form class="panel" id="lf" novalidate><h2>دخول المالك</h2>
    <p class="hint" style="margin-bottom:12px">ادخل بحساب المالك بتاعك في تمام. أي حساب تاني مش هيشوف حاجة.</p>
    <label class="field"><span>الإيميل</span><input class="input" name="email" type="email" dir="ltr" autocomplete="username" required></label>
    <label class="field"><span>كلمة السر</span><input class="input" name="password" type="password" dir="ltr" autocomplete="current-password" required></label>
    <div class="err" id="le" role="alert">${esc(err)}</div><button class="btn wide" id="lb">ادخل</button></form></div>`;
  $('#lf').onsubmit = async e => {
    e.preventDefault(); const fd = new FormData(e.target); $('#lb').disabled = true; $('#le').textContent = '';
    const { error } = await sb.auth.signInWithPassword({ email: String(fd.get('email')).trim(), password: String(fd.get('password')) });
    if (error) { $('#le').textContent = 'الإيميل أو كلمة السر غلط.'; $('#lb').disabled = false; return; }
    load();
  };
}

function skeleton() {
  $('#app').innerHTML = `<div class="shell"><aside class="side"></aside><main aria-busy="true">
    <div class="sk" style="height:46px;width:260px;margin-bottom:18px"></div>
    <div class="kpis">${'<div class="sk" style="height:96px"></div>'.repeat(5)}</div>
    <div class="grid2"><div class="sk" style="height:300px"></div><div class="sk" style="height:300px"></div></div></main></div>`;
}

async function load(soft) {
  if (!soft) skeleton();
  try { const j = await call('overview'); S.data = j.data; S.me = j.me; S.loadedAt = new Date(); render(); }
  catch (e) {
    if (e.message === 'not_signed_in') { await sb.auth.signOut({ scope: 'local' }); return renderLogin(); }
    if (e.message === 'not_owner') { await sb.auth.signOut({ scope: 'local' }); return renderLogin(msg(e)); }
    $('#app').innerHTML = `<div class="auth"><div class="panel" style="text-align:center"><h2>مقدرتش أجيب البيانات</h2><p class="hint" style="margin:8px 0 14px">${esc(msg(e))}</p><button class="btn" id="rt">جرّب تاني</button></div></div>`;
    $('#rt').onclick = () => load();
  }
}

/* ---------- derived data ---------- */
const users = () => S.data.users.filter(u => S.demo || !u.demo);
const teams = () => S.data.teams.filter(t => S.demo || !t.demo);
const health = t => { const d = days(t.last_activity); return d <= 2 ? ['نشط', 'good'] : d <= 7 ? ['هادي', 'warn'] : ['واقف', 'bad']; };
const userState = u => u.locked ? ['مقفول', 'bad'] : days(u.last_active) <= 7 ? ['نشط', 'good'] : u.last_active ? ['مش نشط', 'warn'] : ['مدخلش', 'warn'];
function sumSeries(key, from, to) { const s = S.data.series; return s.slice(Math.max(0, s.length - from), s.length - to).reduce((a, x) => a + (x[key] || 0), 0); }
function delta(cur, prev) {
  if (!prev && !cur) return '<small>زي الأسبوع اللي فات</small>';
  if (!prev) return `<small class="up">جديد الأسبوع ده</small>`;
  const p = Math.round((cur - prev) / prev * 100);
  return p === 0 ? '<small>زي الأسبوع اللي فات</small>' : `<small class="${p > 0 ? 'up' : 'down'}">${p > 0 ? '▲' : '▼'} ${nf(Math.abs(p))}% عن الأسبوع اللي فات</small>`;
}
function attention() {
  const out = [];
  users().filter(u => !u.teams.length && !u.is_admin).forEach(u => out.push({ k: 'w', t: `${u.name || u.email} سجّل ومدخلش أي تيم`, s: `سجّل ${ago(u.created_at)}. ممكن يكون محتاج مساعدة في لينك الدعوة.`, u: u.id }));
  users().filter(u => u.locked).forEach(u => out.push({ k: 'b', t: `${u.name || u.email} مقفول`, s: 'افتحه لو المشكلة اتحلت.', u: u.id }));
  teams().filter(t => days(t.last_activity) > 7).forEach(t => out.push({ k: 'g', t: `تيم «${t.name}» واقف`, s: t.last_activity ? `آخر نشاط ${ago(t.last_activity)}.` : 'محدش عمل فيه حاجة لسه.', team: t.id }));
  return out;
}

/* ---------- shell ---------- */
function render() {
  const att = attention();
  const navs = [['home', 'نظرة عامة', I.home, ''], ['people', 'الناس', I.people, users().length], ['teams', 'التيمات', I.teams, teams().length], ['log', 'السجل', I.log, '']];
  document.title = 'لوحة المالك · تمام';
  $('#app').innerHTML = `<div class="shell">
    <aside class="side" aria-label="الأقسام"><div class="logo"><img src="icons/icon-192.png" alt=""><div><b>تمام</b><small>لوحة المالك · Mohamed Tony</small></div></div>
      ${navs.map(([k, l, ic, n]) => `<button class="nav ${S.view === k ? 'on' : ''}" data-v="${k}" aria-current="${S.view === k ? 'page' : 'false'}">${ic}<span>${l}</span>${n !== '' ? `<span class="n">${nf(n)}</span>` : ''}</button>`).join('')}
      <div class="foot">${esc(S.me)}<button id="so">خروج</button></div></aside>
    <main id="main"></main></div>`;
  document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { S.view = b.dataset.v; render(); scrollTo(0, 0); });
  $('#so').onclick = async () => { await sb.auth.signOut(); renderLogin(); };
  ({ home: vHome, people: vPeople, teams: vTeams, log: vLog })[S.view](att);
}
function head(title, sub) {
  return `<div class="head"><div><h1>${title}</h1><p>${sub}</p></div><div class="tools">
    <button class="tbtn ${S.demo ? 'on' : ''}" id="dm" aria-pressed="${S.demo}">${S.demo ? 'التجربة ظاهرة' : 'اعرض التجربة'}</button>
    <button class="tbtn" id="th" aria-label="الوضع الليلي">${I.moon}</button>
    <button class="tbtn" id="rf">${I.refresh}<span class="hide-s">تحديث</span></button></div></div>`;
}
function wireHead() {
  $('#dm').onclick = () => { S.demo = !S.demo; render(); };
  $('#th').onclick = () => { localStorage.setItem(THEME_KEY, document.documentElement.dataset.dark === '1' ? 'light' : 'dark'); applyTheme(); };
  $('#rf').onclick = () => load(true).then(() => toast('اتحدّث'));
}

/* ---------- overview ---------- */
function vHome(att) {
  const c = S.data.counts, act = teams().filter(t => t.active7 > 0).length;
  const su7 = sumSeries('signups', 7, 0), su14 = sumSeries('signups', 14, 7);
  const dn7 = sumSeries('done', 7, 0), dn14 = sumSeries('done', 14, 7);
  const ms7 = sumSeries('msgs', 7, 0), ms14 = sumSeries('msgs', 14, 7);
  const kpi = (l, v, sub) => `<div class="kpi"><span>${l}</span><b>${v}</b>${sub}</div>`;
  const tl = teams().slice().sort((a, b) => new Date(b.last_activity || 0) - new Date(a.last_activity || 0));
  $('#main').innerHTML = head('أهلاً يا Mohamed', `صورة تمام كلها في مكان واحد · آخر تحديث ${S.loadedAt.toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' })}${S.demo ? ' · فيها بيانات التجربة' : ''}`) + `
    <div class="kpis">
      ${kpi('المستخدمين', nf(c.users), `<small>${nf(su7)} جداد الأسبوع ده</small>`)}
      ${kpi('نشطين آخر ٧ أيام', nf(c.active7), `<small>${c.users ? nf(Math.round(c.active7 / c.users * 100)) : 0}% من المستخدمين</small>`)}
      ${kpi('التيمات', nf(teams().length), `<small>${nf(act)} شغالين الأسبوع ده</small>`)}
      ${kpi('مهام خلصت', nf(dn7), delta(dn7, dn14))}
      ${kpi('رسايل', nf(ms7), delta(ms7, ms14))}
      ${kpi('تسجيلات جديدة', nf(su7), delta(su7, su14))}
    </div>
    <div class="grid2">
      <div>
        <section class="panel"><div class="ph"><div><h2>النشاط يوم بيوم</h2><p>آخر ${nf(S.range)} يوم، من غير حسابات التجربة</p></div>
          <div class="seg" role="tablist">${[['active', 'ناس نشطين'], ['done', 'مهام خلصت'], ['msgs', 'رسايل'], ['signups', 'تسجيلات']].map(([k, l]) => `<button role="tab" aria-selected="${S.metric === k}" data-m="${k}" class="${S.metric === k ? 'on' : ''}">${l}</button>`).join('')}</div>
          <div class="seg">${[7, 14, 30].map(r => `<button data-r="${r}" class="${S.range === r ? 'on' : ''}">${nf(r)} يوم</button>`).join('')}</div></div>
          <div id="chart"></div></section>
        <section class="panel"><div class="ph"><div><h2>صحة التيمات</h2><p>مرتبة بآخر نشاط</p></div><button class="tbtn" data-go="teams">كل التيمات</button></div>
          ${tl.length ? `<div class="tw"><table class="tbl"><thead><tr><th>التيم</th><th class="num">الأعضاء</th><th class="num">نشطين ٧ أيام</th><th class="num">مهام خلصت ٧ أيام</th><th class="hide-s">آخر ١٤ يوم</th><th>الحالة</th></tr></thead><tbody>
          ${tl.slice(0, 8).map(t => { const [hl, hc] = health(t); return `<tr class="click" data-team="${t.id}" tabindex="0"><td><div class="nm">${esc(t.name)}</div><div class="em">${esc(t.owner_email || '')}</div></td><td class="num">${nf(t.members.filter(m => m.active).length)}</td><td class="num">${nf(t.active7)}</td><td class="num">${nf(t.done7)}</td><td class="hide-s">${spark(t.spark)}</td><td><span class="pill ${hc}">${hl}</span></td></tr>`; }).join('')}
          </tbody></table></div>` : '<div class="empty">مفيش تيمات لسه. أول ما مدير يعمل تيم هيظهر هنا.</div>'}</section>
      </div>
      <div>
        <section class="panel"><div class="ph"><div><h2>محتاجين اهتمام</h2><p>${att.length ? (att.length === 1 ? 'حاجة واحدة' : att.length === 2 ? 'حاجتين' : `${nf(att.length)} حاجات`) : 'كله تمام'}</p></div></div>
          ${att.length ? att.slice(0, 8).map(a => `<div class="att"><div class="ic ${a.k}">${a.k === 'b' ? '!' : a.k === 'w' ? '?' : '…'}</div><div style="flex:1"><b>${esc(a.t)}</b><p>${esc(a.s)}</p></div>${a.u ? `<button class="lnk" data-user="${a.u}">افتح</button>` : `<button class="lnk" data-team="${a.team}">افتح</button>`}</div>`).join('') : '<div class="empty">مفيش حد محتاج حاجة دلوقتي.</div>'}</section>
        <section class="panel"><div class="ph"><div><h2>آخر المسجلين</h2></div><button class="tbtn" data-go="people">كل الناس</button></div>
          ${users().slice(0, 6).map(u => { const [sl, sc] = userState(u); return `<div class="att" style="cursor:pointer" data-user="${u.id}" tabindex="0"><div class="ic g">${esc((u.name || u.email).trim()[0] || '?')}</div><div style="flex:1;min-width:0"><b>${esc(u.name || '—')}</b><p>${u.teams.length ? esc(u.teams.map(t => `${t.team} · ${ROLE[t.role] || t.role}`).join('، ')) : 'من غير تيم'} · ${ago(u.created_at)}</p></div><span class="pill ${sc}">${sl}</span></div>`; }).join('') || '<div class="empty">لسه محدش سجّل.</div>'}</section>
      </div>
    </div>`;
  wireHead(); drawChart();
  document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { S.metric = b.dataset.m; vHome(attention()); });
  document.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { S.range = +b.dataset.r; vHome(attention()); });
  document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { S.view = b.dataset.go; render(); });
  wireOpeners();
}
function wireOpeners() {
  document.querySelectorAll('[data-user]').forEach(b => { b.onclick = () => openUser(b.dataset.user); b.onkeydown = e => { if (e.key === 'Enter') openUser(b.dataset.user); }; });
  document.querySelectorAll('[data-team]').forEach(b => { b.onclick = () => openTeam(b.dataset.team); b.onkeydown = e => { if (e.key === 'Enter') openTeam(b.dataset.team); }; });
}
function spark(arr = []) {
  const w = 90, h = 26, max = Math.max(1, ...arr), n = arr.length || 1;
  const pts = arr.map((v, i) => [i * (w / Math.max(1, n - 1)), h - 2 - v / max * (h - 4)]);
  const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" aria-label="النشاط آخر 14 يوم: ${arr.join('، ')}"><path class="ar" d="${line} L${w} ${h} L0 ${h}Z"/><path d="${line}"/></svg>`;
}
function drawChart() {
  const LBL = { active: 'ناس نشطين', done: 'مهام خلصت', msgs: 'رسايل', signups: 'تسجيلات' };
  const s = S.data.series.slice(-S.range), vals = s.map(x => x[S.metric] || 0), max = Math.max(1, ...vals);
  const W = 640, H = 190, pb = 22, pt = 8, ax = 26, bw = (W - ax) / s.length, top = Math.ceil(max / 4) * 4 || 4;
  const y = v => H - pb - v / top * (H - pb - pt);
  const grid = [0, .5, 1].map(f => `<line class="gl" x1="0" x2="${W - ax}" y1="${y(top * f)}" y2="${y(top * f)}"/><text x="${W}" y="${y(top * f) + 4}" text-anchor="end">${nf(Math.round(top * f))}</text>`).join('');
  const bars = s.map((x, i) => { const v = vals[i], bh = Math.max(v ? 3 : 1.5, H - pb - y(v)); return `<rect class="bar ${v ? '' : 'z'}" tabindex="0" x="${(i * bw + bw * .18).toFixed(1)}" y="${(H - pb - bh).toFixed(1)}" width="${(bw * .64).toFixed(1)}" height="${bh.toFixed(1)}" rx="3" data-i="${i}" aria-label="${fmtD(x.d)}: ${v} ${LBL[S.metric]}"/>`; }).join('');
  const lab = [0, Math.floor(s.length / 2), s.length - 1].map(i => `<text x="${(i * bw + bw / 2).toFixed(1)}" y="${H - 5}" text-anchor="middle">${fmtD(s[i].d)}</text>`).join('');
  const total = vals.reduce((a, b) => a + b, 0), best = vals.indexOf(Math.max(...vals));
  $('#chart').innerHTML = `<div class="chart"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${LBL[S.metric]} يوم بيوم">${grid}${bars}${lab}</svg><div class="tip" id="tip"></div></div>
    <div class="sum"><span>المجموع: <b>${nf(total)}</b></span><span>المتوسط في اليوم: <b>${nf(Math.round(total / s.length * 10) / 10)}</b></span>${total ? `<span>أعلى يوم: <b>${fmtD(s[best].d)} (${nf(vals[best])})</b></span>` : ''}</div>`;
  const tip = $('#tip'), box = $('#chart .chart');
  box.querySelectorAll('.bar').forEach(r => {
    const show = () => { const i = +r.dataset.i, rb = r.getBoundingClientRect(), cb = box.getBoundingClientRect(); tip.textContent = `${fmtD(s[i].d)} · ${nf(vals[i])} ${LBL[S.metric]}`; tip.style.left = (rb.left - cb.left + rb.width / 2) + 'px'; tip.style.top = (rb.top - cb.top) + 'px'; tip.style.opacity = 1; };
    r.onmouseenter = show; r.onfocus = show; r.onmouseleave = r.onblur = () => tip.style.opacity = 0;
  });
}

/* ---------- people ---------- */
function vPeople() {
  $('#main').innerHTML = head('الناس', 'كل اللي سجّلوا في تمام. دوس على أي حد عشان تشوف تفاصيله وتساعده.') + `
    <div class="bar"><input class="input" id="q" type="search" placeholder="دوّر باسم أو إيميل أو تيم" value="${esc(S.q)}" aria-label="بحث">
      <select class="input" id="srt" aria-label="الترتيب">${[['new', 'الأحدث تسجيلاً'], ['act', 'آخر نشاط'], ['work', 'الأكثر شغل']].map(([k, l]) => `<option value="${k}" ${S.sort === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
    <div class="bar"><div class="seg" id="flt">${[['all', 'الكل'], ['active', 'نشطين'], ['idle', 'مش نشطين'], ['noteam', 'من غير تيم'], ['manager', 'مديرين'], ['locked', 'مقفولين']].map(([k, l]) => `<button data-f="${k}" class="${S.filter === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
    <section class="panel" style="padding:6px 14px"><div class="tw" id="pl"></div></section>`;
  wireHead();
  const list = () => {
    const q = S.q.trim().toLowerCase();
    let us = users().filter(u => !q || [u.name, u.email, ...u.teams.map(t => t.team)].join(' ').toLowerCase().includes(q));
    us = us.filter(u => ({ all: 1, active: days(u.last_active) <= 7, idle: days(u.last_active) > 7, noteam: !u.teams.length, manager: u.teams.some(t => t.role === 'manager'), locked: u.locked })[S.filter]);
    us.sort((a, b) => S.sort === 'act' ? new Date(b.last_active || 0) - new Date(a.last_active || 0) : S.sort === 'work' ? (b.done30 + b.msgs30) - (a.done30 + a.msgs30) : new Date(b.created_at) - new Date(a.created_at));
    $('#pl').innerHTML = us.length ? `<table class="tbl"><thead><tr><th>الاسم</th><th>التيم والدور</th><th class="hide-s">سجّل</th><th>آخر نشاط</th><th class="num hide-s">مهام ٣٠ يوم</th><th>الحالة</th></tr></thead><tbody>
      ${us.map(u => { const [sl, sc] = userState(u); return `<tr class="click" data-user="${u.id}" tabindex="0"><td><div class="nm">${esc(u.name || '—')} ${u.is_admin ? '<span class="pill me">المالك</span>' : ''}</div><div class="em">${esc(u.email)}</div></td>
        <td>${u.teams.length ? u.teams.map(t => `<div><span class="pill ${t.role === 'manager' ? 'mgr' : ''}">${ROLE[t.role] || t.role}</span> ${esc(t.team)}${t.department ? ` <span class="em" style="display:inline">· ${esc(t.department)}</span>` : ''}</div>`).join('') : '<span class="pill warn">من غير تيم</span>'}</td>
        <td class="hide-s">${fmtD(u.created_at)}</td><td>${ago(u.last_active)}</td><td class="num hide-s">${nf(u.done30)}</td><td><span class="pill ${sc}">${sl}</span></td></tr>`; }).join('')}</tbody></table>` : '<div class="empty">مفيش حد بالبحث أو الفلتر ده.</div>';
    wireOpeners();
  };
  $('#q').oninput = e => { S.q = e.target.value; list(); };
  $('#srt').onchange = e => { S.sort = e.target.value; list(); };
  document.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { S.filter = b.dataset.f; document.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('on', x === b)); list(); });
  list();
}

/* ---------- teams ---------- */
function vTeams() {
  const tl = teams().slice().sort((a, b) => new Date(b.last_activity || 0) - new Date(a.last_activity || 0));
  $('#main').innerHTML = head('التيمات', 'كل تيم بمديره وأعضائه ونشاطه.') + (tl.length ? `<div class="tg">${tl.map(t => teamCard(t)).join('')}</div>` : '<section class="panel empty">مفيش تيمات لسه.</section>');
  wireHead(); wireOpeners();
}
function teamCard(t, full) {
  const [hl, hc] = health(t), act = t.members.filter(m => m.active);
  return `<section class="panel tcard"><div class="tt"><h3>${esc(t.name)}</h3><span class="pill ${hc}">${hl}</span></div>
    <div class="meta">المدير: <span dir="ltr">${esc(t.owner_email || '—')}</span> · اتعمل ${fmtD(t.created_at)} · آخر نشاط ${ago(t.last_activity)}</div>
    <div class="mini"><div><b>${nf(act.length)}</b><span>عضو</span></div><div><b>${nf(t.done7)}</b><span>مهام خلصت ٧ أيام</span></div><div><b>${nf(t.msgs7)}</b><span>رسايل ٧ أيام</span></div></div>
    ${spark(t.spark)}
    <div style="margin-top:8px">${(full ? t.members : act.slice(0, 5)).map(m => `<div class="mem" ${m.user_id ? `data-user="${m.user_id}" tabindex="0" style="cursor:pointer"` : ''}><div class="av">${esc((m.name || '?').trim()[0])}</div><div class="x"><b>${esc(m.name)}</b><small>${esc(m.email || '')}</small></div><span class="pill ${m.role === 'manager' ? 'mgr' : ''}">${ROLE[m.role] || m.role}</span>${m.department ? `<span class="pill">${esc(m.department)}</span>` : ''}${m.active ? '' : '<span class="pill bad">اتشال</span>'}</div>`).join('')}
    ${!full && act.length > 5 ? `<button class="lnk" style="color:var(--accent);font-weight:800;margin-top:6px" data-team="${t.id}">كل الأعضاء (${nf(act.length)})</button>` : ''}</div></section>`;
}
function openTeam(id) {
  const t = S.data.teams.find(x => x.id === id); if (!t) return;
  const o = drawer(teamCard(t, true).replace('class="panel tcard"', 'class="tcard"') + `<button class="btn ghost wide" data-close style="margin-top:14px">قفل</button>`);
  o.querySelectorAll('[data-user]').forEach(b => b.onclick = () => { o.remove(); openUser(b.dataset.user); });
}

/* ---------- log ---------- */
function vLog() {
  const L = { reset_code: 'عمل كود دخول لـ', temp_password: 'عمل كلمة سر مؤقتة لـ', lock: 'قفل حساب', unlock: 'فتح حساب', delete: 'مسح حساب' };
  $('#main').innerHTML = head('السجل', 'كل حاجة اتعملت من لوحة المالك.') + `<section class="panel">${S.data.log.length ? S.data.log.map(l => `<div class="log"><time>${fmt(l.at)}</time><span>${esc(L[l.action] || l.action)} <b dir="ltr">${esc(l.target_email || l.details?.email || '')}</b>${l.details?.reason ? ' · السبب: ' + esc(l.details.reason) : ''}</span></div>`).join('') : '<div class="empty">لسه مفيش حاجة اتعملت من هنا.</div>'}</section>`;
  wireHead();
}

/* ---------- user drawer + actions ---------- */
function drawer(html) {
  const o = document.createElement('div'); o.className = 'ovl'; o.innerHTML = `<div class="drawer" role="dialog" aria-modal="true">${html}</div>`;
  o.onclick = e => { if (e.target === o || e.target.closest('[data-close]')) o.remove(); };
  o.onkeydown = e => { if (e.key === 'Escape') o.remove(); };
  document.body.appendChild(o); setTimeout(() => o.querySelector('button')?.focus(), 30); return o;
}
function openUser(id) {
  const u = S.data.users.find(x => x.id === id); if (!u) return;
  const [sl, sc] = userState(u);
  const o = drawer(`<div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start"><div><h3>${esc(u.name || '—')}</h3><div class="em">${esc(u.email)}</div></div><span class="pill ${sc}">${sl}</span></div>
    <dl class="dl"><dt>سجّل</dt><dd>${fmt(u.created_at)}</dd><dt>آخر دخول</dt><dd>${fmt(u.last_sign_in_at)}</dd><dt>آخر نشاط</dt><dd>${ago(u.last_active)}</dd><dt>مهام خلصت</dt><dd>${nf(u.done30)} في آخر ٣٠ يوم</dd><dt>رسايل</dt><dd>${nf(u.msgs30)} في آخر ٣٠ يوم</dd></dl>
    <div class="sec">التيمات</div>${u.teams.length ? u.teams.map(t => `<div class="mem" data-team="${t.team_id}" tabindex="0" style="cursor:pointer"><div class="av">${esc(t.team.trim()[0])}</div><div class="x"><b>${esc(t.team)}</b><small style="direction:rtl;text-align:right">${ROLE[t.role] || t.role}${t.owner ? ' · صاحب التيم' : ''}${t.department ? ' · ' + esc(t.department) : ''}${t.active ? '' : ' · اتشال'}</small></div></div>`).join('') : '<p class="hint">مش في أي تيم.</p>'}
    ${u.demo ? '<p class="hint" style="margin-top:14px">ده حساب تجربة، مقفول من هنا.</p>' : `<div class="sec">ساعده</div><div class="acts">
      <button class="btn ghost" data-a="make_code">كود دخول</button>${u.is_admin ? '' : `<button class="btn ghost" data-a="temp_password">كلمة سر مؤقتة</button>`}</div>
      ${u.is_admin ? '' : `<div class="sec">لو بيسيء الاستخدام</div><div class="acts"><button class="btn ghost" data-a="${u.locked ? 'unlock' : 'lock'}">${u.locked ? 'افتح الحساب' : 'اقفل الحساب'}</button><button class="btn danger" data-a="delete">امسح نهائي</button></div>`}`}
    <button class="btn ghost wide" data-close style="margin-top:18px">قفل</button>`);
  o.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { o.remove(); act(b.dataset.a, u); });
  o.querySelectorAll('[data-team]').forEach(b => b.onclick = () => { o.remove(); openTeam(b.dataset.team); });
}
function sheet(html) {
  const el = document.createElement('div'); el.className = 'sheet'; el.innerHTML = `<div class="in" role="dialog" aria-modal="true">${html}</div>`;
  el.onclick = e => { if (e.target === el || e.target.closest('[data-close]')) el.remove(); };
  el.onkeydown = e => { if (e.key === 'Escape') el.remove(); };
  document.body.appendChild(el); setTimeout(() => el.querySelector('input,button')?.focus(), 30); return el;
}
function showSecret(title, lead, value) {
  const el = sheet(`<h3>${title}</h3><p>${lead}</p><div class="big">${esc(value)}</div>
    <div class="row2"><button class="btn" id="cp">انسخ</button><button class="btn ghost" data-close>تمام</button></div>`);
  el.querySelector('#cp').onclick = async () => { try { await navigator.clipboard.writeText(value); toast('اتنسخ'); } catch { toast('انسخه بإيدك'); } };
}
async function act(a, u) {
  const who = `<b>${esc(u.name || u.email)}</b> (<span dir="ltr">${esc(u.email)}</span>)`;
  if (a === 'make_code') {
    try { const j = await call('make_code', { user_id: u.id }); showSecret('كود دخول', `ابعت الكود ده لـ ${who}. يفتح تمام، يدوس «نسيت كلمة السر؟»، ويكتب إيميله والكود وكلمة سر جديدة. الكود شغال 30 دقيقة.`, j.code); load(true); }
    catch (e) { toast(msg(e)); }
    return;
  }
  if (a === 'temp_password') {
    const el = sheet(`<h3>كلمة سر مؤقتة</h3><p>هعمل كلمة سر جديدة لـ ${who} والقديمة هتبطل. ابعتهاله، وقوله يغيّرها من «حسابي» أول ما يدخل.</p>
      <div class="row2"><button class="btn" id="go">اعمل كلمة سر</button><button class="btn ghost" data-close>رجوع</button></div>`);
    el.querySelector('#go').onclick = async () => { el.remove(); try { const j = await call('temp_password', { user_id: u.id }); showSecret('كلمة السر المؤقتة', `دي كلمة السر الجديدة لـ ${who}. مش هتظهر تاني.`, j.password); load(true); } catch (e) { toast(msg(e)); } };
    return;
  }
  if (a === 'lock' || a === 'unlock') {
    const lock = a === 'lock';
    const el = sheet(`<h3>${lock ? 'اقفل الحساب' : 'افتح الحساب'}</h3><p>${lock ? `${who} مش هيقدر يدخل تمام لحد ما تفتحه. بياناته بتفضل زي ما هي. لو فاتح دلوقتي، هيتقفل خلال ساعة بالكتير.` : `${who} هيقدر يدخل تاني عادي.`}</p>
      ${lock ? '<label class="field"><span>السبب (اختياري)</span><input class="input" id="rs" maxlength="200"></label>' : ''}
      <div class="row2"><button class="btn ${lock ? 'danger' : ''}" id="go">${lock ? 'اقفل' : 'افتح'}</button><button class="btn ghost" data-close>رجوع</button></div>`);
    el.querySelector('#go').onclick = async () => { const reason = el.querySelector('#rs')?.value || ''; el.remove(); try { await call(a, { user_id: u.id, reason }); toast(lock ? 'اتقفل' : 'اتفتح'); load(true); } catch (e) { toast(msg(e)); } };
    return;
  }
  if (a === 'delete') {
    const owned = u.teams.filter(t => t.owner).map(t => esc(t.team));
    const el = sheet(`<h3>امسح الحساب نهائي</h3><p>هيتمسح ${who} ورسايله ومهامه وعضويته في كل التيمات. ده مينفعش يرجع.${owned.length ? `<br><b>وكمان التيمات اللي هو صاحبها هتتمسح بكل اللي فيها: ${owned.join('، ')}</b>` : ''}</p>
      <label class="field"><span>السبب (اختياري)</span><input class="input" id="rs" maxlength="200"></label>
      <label class="field"><span>اكتب إيميله عشان تأكد</span><input class="input" id="cf" dir="ltr" autocomplete="off"></label>
      <div class="err" id="de" role="alert"></div>
      <div class="row2"><button class="btn danger" id="go" disabled>امسح نهائي</button><button class="btn ghost" data-close>رجوع</button></div>`);
    const cf = el.querySelector('#cf'), go = el.querySelector('#go');
    cf.oninput = () => go.disabled = cf.value.trim().toLowerCase() !== u.email.toLowerCase();
    go.onclick = async () => { go.disabled = true; try { await call('delete', { user_id: u.id, confirm: cf.value.trim(), reason: el.querySelector('#rs').value }); el.remove(); toast('الحساب اتمسح'); load(true); } catch (e) { el.querySelector('#de').textContent = msg(e); go.disabled = false; } };
  }
}

sb.auth.getSession().then(({ data }) => data.session ? load() : renderLogin());
