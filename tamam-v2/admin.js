// Tamam owner dashboard · by Mohamed Tony · MT Bokra
// Only the owner account can load data: every call goes to the owner-admin function, which checks it.
const { createClient } = window.supabase;
const SB_URL = 'https://dedvynstrtvamdfzkpkd.supabase.co';
const SB_KEY = 'sb_publishable_A2MYyifGPXEeYAG63-OONQ_3kg_gXuA';
const sb = createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'tamam-owner-auth' } });
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const S = { data: null, me: '', tab: 'users', q: '', demo: false };
const ROLE = { manager: 'مدير', leader: 'تيم ليدر', member: 'عضو' };
const ERR = { not_owner: 'الحساب ده مش حساب المالك.', demo: 'دي حسابات التجربة، مقفولة.', self: 'مينفعش تعمل كده على حسابك.', is_owner: 'مينفعش تمسح حساب مالك.', confirm_mismatch: 'الإيميل اللي كتبته مش مطابق.', failed: 'حصلت مشكلة، جرّب تاني.', not_signed_in: 'سجّل دخول تاني.' };
const fmt = d => d ? new Date(d).toLocaleString('ar-EG', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '—';
const ago = d => { if (!d) return 'لسه'; const m = (Date.now() - new Date(d)) / 60000; if (m < 60) return 'من شوية'; if (m < 1440) return `من ${Math.round(m / 60)} ساعة`; return `من ${Math.round(m / 1440)} يوم`; };
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600); }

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
  $('#app').innerHTML = `<div class="top"><div class="t"><h1>تمام · لوحة المالك</h1><div class="by">by Mohamed Tony · MT Bokra</div></div></div>
  <div class="auth"><form class="card" id="lf" novalidate><h2>دخول المالك</h2>
    <p class="hint" style="margin-bottom:10px">ادخل بحساب المالك بتاعك في تمام. أي حساب تاني مش هيشوف حاجة.</p>
    <label class="field"><span>الإيميل</span><input class="input" name="email" type="email" dir="ltr" autocomplete="username" required></label>
    <label class="field"><span>كلمة السر</span><input class="input" name="password" type="password" dir="ltr" autocomplete="current-password" required></label>
    <div class="err" id="le">${esc(err)}</div><button class="btn wide" id="lb">ادخل</button></form></div>`;
  $('#lf').onsubmit = async e => {
    e.preventDefault(); const fd = new FormData(e.target); $('#lb').disabled = true; $('#le').textContent = '';
    const { error } = await sb.auth.signInWithPassword({ email: String(fd.get('email')).trim(), password: String(fd.get('password')) });
    if (error) { $('#le').textContent = 'الإيميل أو كلمة السر غلط.'; $('#lb').disabled = false; return; }
    load();
  };
}

async function load() {
  $('#app').innerHTML = `<div class="loader"><div class="spin"></div>لحظة…</div>`;
  try { const j = await call('overview'); S.data = j.data; S.me = j.me; render(); }
  catch (e) {
    if (e.message === 'not_signed_in') { await sb.auth.signOut({ scope: 'local' }); return renderLogin(); }
    if (e.message === 'not_owner') await sb.auth.signOut({ scope: 'local' });
    renderLogin(msg(e));
  }
}

function render() {
  const c = S.data.counts;
  const tile = (n, l) => `<div class="stat"><b>${n}</b><span>${l}</span></div>`;
  $('#app').innerHTML = `<div class="top"><div class="t"><h1>تمام · لوحة المالك</h1><div class="by">by Mohamed Tony · MT Bokra</div></div>
    <span class="who">${esc(S.me)}</span><button class="tbtn" id="rf">تحديث</button><button class="tbtn" id="so">خروج</button></div>
  <div class="wrap">
    <div class="stats">${tile(c.users, 'مستخدم')}${tile(c.new7, 'جداد الأسبوع ده')}${tile(c.active7, 'نشطين الأسبوع ده')}${tile(c.teams, 'تيم')}${tile(c.tasks, 'مهمة')}${tile(c.msgs7, 'رسالة الأسبوع ده')}${tile(c.locked, 'حساب مقفول')}</div>
    <div class="tabs">${[['users', 'المستخدمين'], ['teams', 'التيمات'], ['log', 'السجل']].map(([k, l]) => `<button data-tab="${k}" class="${S.tab === k ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div id="body"></div>
    <p class="hint" style="margin-top:14px">حسابات التجربة (@teamboard.example) مقفولة من هنا. كل كود أو كلمة سر مؤقتة أو قفل أو مسح بيتسجل في السجل.</p>
  </div>`;
  $('#rf').onclick = load;
  $('#so').onclick = async () => { await sb.auth.signOut(); renderLogin(); };
  document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { S.tab = b.dataset.tab; render(); });
  ({ users: vUsers, teams: vTeams, log: vLog })[S.tab]();
}

function vUsers() {
  $('#body').innerHTML = `<div class="bar"><input class="input" id="q" placeholder="دوّر باسم أو إيميل أو تيم" value="${esc(S.q)}">
    <label class="ck"><input type="checkbox" id="dm" ${S.demo ? 'checked' : ''}> اعرض حسابات التجربة</label></div><div class="card" id="ul"></div>`;
  const list = () => {
    const q = S.q.trim().toLowerCase();
    const us = S.data.users.filter(u => (S.demo || !u.demo) && (!q || [u.name, u.email, ...u.teams.map(t => t.team)].join(' ').toLowerCase().includes(q)));
    $('#ul').innerHTML = us.length ? us.map(u => `<div class="urow">
      <div><div class="nm">${esc(u.name || '—')} ${u.is_admin ? '<span class="chip me">المالك</span>' : ''} ${u.locked ? '<span class="chip lock">مقفول</span>' : ''} ${u.demo ? '<span class="chip demo">تجربة</span>' : ''}</div><div class="em">${esc(u.email)}</div></div>
      <div class="chips">${u.teams.length ? u.teams.map(t => `<span class="chip ${t.role === 'manager' ? 'mgr' : ''}">${esc(t.team)} · ${ROLE[t.role] || t.role}${t.owner ? ' · صاحبه' : ''}${t.department ? ' · ' + esc(t.department) : ''}${t.active ? '' : ' · اتشال'}</span>`).join('') : '<span class="chip">من غير تيم</span>'}</div>
      <div class="dates">سجّل: ${fmt(u.created_at)}<br>آخر نشاط: ${ago(u.last_active)}</div>
      <div class="acts">${u.demo ? '' : `<button class="btn ghost" data-a="make_code" data-u="${u.id}">كود دخول</button>
        ${u.is_admin ? '' : `<button class="btn ghost" data-a="temp_password" data-u="${u.id}">كلمة سر مؤقتة</button>
        <button class="btn ghost" data-a="${u.locked ? 'unlock' : 'lock'}" data-u="${u.id}">${u.locked ? 'افتح' : 'اقفل'}</button>
        <button class="btn danger" data-a="delete" data-u="${u.id}">امسح</button>`}`}</div></div>`).join('') : '<div class="empty">مفيش حد بالبحث ده.</div>';
    document.querySelectorAll('[data-a]').forEach(b => b.onclick = () => act(b.dataset.a, S.data.users.find(x => x.id === b.dataset.u)));
  };
  $('#q').oninput = e => { S.q = e.target.value; list(); };
  $('#dm').onchange = e => { S.demo = e.target.checked; list(); };
  list();
}

function vTeams() {
  const ts = S.data.teams.filter(t => S.demo || !t.demo);
  $('#body').innerHTML = `<div class="bar"><label class="ck"><input type="checkbox" id="dm" ${S.demo ? 'checked' : ''}> اعرض تيم التجربة</label></div>` + (ts.length ? ts.map(t => `<div class="card team">
    <h2>${esc(t.name)} ${t.demo ? '<span class="chip demo">تجربة</span>' : ''}</h2>
    <div class="meta">صاحبه: <span dir="ltr">${esc(t.owner_email || '—')}</span> · اتعمل ${fmt(t.created_at)} · ${t.tasks} مهمة · آخر نشاط ${ago(t.last_activity)}</div>
    <div class="mlist">${t.members.map(m => `<div class="mi"><b>${esc(m.name)}</b>${ROLE[m.role] || m.role}${m.department ? ' · ' + esc(m.department) : ''}${m.active ? '' : ' · اتشال'}<small>${esc(m.email || '')}</small></div>`).join('')}</div></div>`).join('') : '<div class="card empty">مفيش تيمات لسه.</div>');
  $('#dm').onchange = e => { S.demo = e.target.checked; vTeams(); };
}

function vLog() {
  const L = { reset_code: 'عمل كود دخول لـ', temp_password: 'عمل كلمة سر مؤقتة لـ', lock: 'قفل حساب', unlock: 'فتح حساب', delete: 'مسح حساب' };
  $('#body').innerHTML = `<div class="card">${S.data.log.length ? S.data.log.map(l => `<div class="log"><time>${fmt(l.at)}</time><span>${esc(L[l.action] || l.action)} <b dir="ltr">${esc(l.target_email || l.details?.email || '')}</b>${l.details?.reason ? ' · السبب: ' + esc(l.details.reason) : ''}</span></div>`).join('') : '<div class="empty">لسه مفيش حاجة اتعملت.</div>'}</div>`;
}

function sheet(html) {
  const el = document.createElement('div'); el.className = 'sheet'; el.innerHTML = `<div class="in">${html}</div>`;
  el.onclick = e => { if (e.target === el || e.target.closest('[data-close]')) el.remove(); };
  document.body.appendChild(el); return el;
}
function showSecret(title, lead, value) {
  const el = sheet(`<h3>${title}</h3><p>${lead}</p><div class="big">${esc(value)}</div>
    <div class="row2"><button class="btn" id="cp">انسخ</button><button class="btn ghost" data-close>تمام</button></div>`);
  el.querySelector('#cp').onclick = async () => { try { await navigator.clipboard.writeText(value); toast('اتنسخ'); } catch { toast('انسخه بإيدك'); } };
}

async function act(a, u) {
  if (!u) return;
  const who = `<b>${esc(u.name || u.email)}</b> (<span dir="ltr">${esc(u.email)}</span>)`;
  if (a === 'make_code') {
    try { const j = await call('make_code', { user_id: u.id }); showSecret('كود دخول', `ابعت الكود ده لـ ${who}. يفتح تمام، يدوس «نسيت كلمة السر؟»، ويكتب إيميله والكود وكلمة سر جديدة. الكود شغال 30 دقيقة.`, j.code); load(); }
    catch (e) { toast(msg(e)); }
    return;
  }
  if (a === 'temp_password') {
    const el = sheet(`<h3>كلمة سر مؤقتة</h3><p>هعمل كلمة سر جديدة لـ ${who} وكلمة السر القديمة هتبطل. ابعتهاله، وقوله يغيّرها من «حسابي» أول ما يدخل.</p>
      <div class="row2"><button class="btn" id="go">اعمل كلمة سر</button><button class="btn ghost" data-close>رجوع</button></div>`);
    el.querySelector('#go').onclick = async () => { el.remove(); try { const j = await call('temp_password', { user_id: u.id }); showSecret('كلمة السر المؤقتة', `دي كلمة السر الجديدة لـ ${who}. مش هتظهر تاني.`, j.password); load(); } catch (e) { toast(msg(e)); } };
    return;
  }
  if (a === 'lock' || a === 'unlock') {
    const lock = a === 'lock';
    const el = sheet(`<h3>${lock ? 'اقفل الحساب' : 'افتح الحساب'}</h3><p>${lock ? `${who} مش هيقدر يدخل تمام لحد ما تفتحه. بياناته بتفضل زي ما هي. لو فاتح دلوقتي، هيتقفل خلال ساعة بالكتير.` : `${who} هيقدر يدخل تاني عادي.`}</p>
      ${lock ? '<label class="field"><span>السبب (اختياري)</span><input class="input" id="rs" maxlength="200"></label>' : ''}
      <div class="row2"><button class="btn ${lock ? 'danger' : ''}" id="go">${lock ? 'اقفل' : 'افتح'}</button><button class="btn ghost" data-close>رجوع</button></div>`);
    el.querySelector('#go').onclick = async () => { const reason = el.querySelector('#rs')?.value || ''; el.remove(); try { await call(a, { user_id: u.id, reason }); toast(lock ? 'اتقفل' : 'اتفتح'); load(); } catch (e) { toast(msg(e)); } };
    return;
  }
  if (a === 'delete') {
    const owned = u.teams.filter(t => t.owner).map(t => esc(t.team));
    const el = sheet(`<h3>امسح الحساب نهائي</h3><p>هيتمسح ${who} ورسايله ومهامه وعضويته في كل التيمات. ده مينفعش يرجع.${owned.length ? `<br><b>وكمان التيمات اللي هو صاحبها هتتمسح بكل اللي فيها: ${owned.join('، ')}</b>` : ''}</p>
      <label class="field"><span>السبب (اختياري)</span><input class="input" id="rs" maxlength="200"></label>
      <label class="field"><span>اكتب إيميله عشان تأكد</span><input class="input" id="cf" dir="ltr" autocomplete="off"></label>
      <div class="err" id="de"></div>
      <div class="row2"><button class="btn danger" id="go" disabled>امسح نهائي</button><button class="btn ghost" data-close>رجوع</button></div>`);
    const cf = el.querySelector('#cf'), go = el.querySelector('#go');
    cf.oninput = () => go.disabled = cf.value.trim().toLowerCase() !== u.email.toLowerCase();
    go.onclick = async () => { go.disabled = true; try { await call('delete', { user_id: u.id, confirm: cf.value.trim(), reason: el.querySelector('#rs').value }); el.remove(); toast('الحساب اتمسح'); load(); } catch (e) { el.querySelector('#de').textContent = msg(e); go.disabled = false; } };
  }
}

sb.auth.getSession().then(({ data }) => data.session ? load() : renderLogin());
