// Tamam (تمام) · by Mohamed Tony · MT Bokra
// Multi-team task board: a manager signs up, creates a team, invites team leaders with a link.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';

const SB_URL = 'https://dedvynstrtvamdfzkpkd.supabase.co';
const SB_KEY = 'sb_publishable_A2MYyifGPXEeYAG63-OONQ_3kg_gXuA';
const sb = createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'teamboard-auth' } });
const appName = () => (LANG === 'ar' ? 'تمام' : 'Tamam');
// Public demo accounts (a shared sample team, kept separate from real teams by row-level security)
const DEMO = { mgr: 'manager@teamboard.example', ldr: 'karim@teamboard.example', pw: 'TeamBoard-demo-2026' };

/* ---------------- text ---------------- */
const T = {
  ar: {
    by: 'من MT Bokra · Mohamed Tony', lang: 'EN', signout: 'خروج',
    heroTitle: 'لوحة مهام لتيمك، في جيبك', heroLead: 'اعمل تيم، ابعت لينك لليدرز بتوعك، وتابع المهام اليومية والأسبوعية من الموبايل.',
    f1: 'مهام يومية وأسبوعية ومهام بميعاد', f2: 'كل ليدر يشوف مهامه بس، والمدير يشوف الكل', f3: 'شات للتيم وشات خاص مع كل ليدر',
    signup: 'اعمل حساب', signin: 'دخول', name: 'اسمك', email: 'الإيميل', password: 'كلمة السر (8 حروف على الأقل)',
    haveAcc: 'عندك حساب؟', noAcc: 'لسه معندكش حساب؟', wait: 'لحظة…',
    invitedTo: (t, m) => `${m} بيدعوك تنضم لتيم «${t}»`, badInvite: 'لينك الدعوة ده مش شغال. اطلب لينك جديد من المدير.',
    eBadEmail: 'اكتب إيميل صحيح', eShort: 'كلمة السر لازم تبقى 8 حروف أو أكتر', eName: 'اكتب اسمك', eExists: 'الإيميل ده عليه حساب، ادخل بيه', eLogin: 'الإيميل أو كلمة السر غلط', eGeneric: 'حصلت مشكلة، جرب تاني',
    newTeam: 'اعمل التيم بتاعك', newTeamLead: 'اختار اسم للتيم، وبعدها هتاخد لينك تبعته لليدرز.', teamName: 'اسم التيم', yourName: 'اسمك زي ما التيم هيشوفه', create: 'اعمل التيم',
    joinTitle: 'انضم للتيم', join: 'انضم', orNew: 'أو اعمل تيم جديد بتاعك',
    hi: n => `أهلاً ${n}`, mgrSub: 'دي صورة التيم النهارده', ldrSub: 'دي مهامك النهارده',
    tToday: 'النهارده', tTeam: 'التيم', tReviews: 'المراجعات', tDeleted: 'المحذوفات', tChat: 'الشات', tMine: 'مهامي', tCheckin: 'تشيك إن',
    leaders: 'ليدرز', doneToday: 'خلصان النهارده', late: 'متأخر',
    daily: 'يومي', weekly: 'أسبوعي', once: 'مرة واحدة', due: 'الميعاد', lateTag: 'متأخر', ownTag: 'ضافها بنفسه',
    noTasks: 'مفيش مهام لسه', addTask: '+ ضيف مهمة', taskTitle: 'المهمة', assignTo: 'لمين', allLeaders: 'كل الليدرز', add: 'ضيف',
    noLeaders: 'لسه مفيش ليدرز في التيم. روح لـ«التيم» وابعت لينك الدعوة.',
    inviteTitle: 'لينك الدعوة', inviteLead: 'ابعت اللينك ده لليدرز. أي حد يفتحه ويعمل حساب بيدخل التيم كليدر.',
    copy: 'انسخ', share: 'شير', whatsapp: 'واتساب', newLink: 'لينك جديد', newLinkQ: 'اللينك القديم هيبطل يشتغل. متأكد؟', copied: 'اتنسخ',
    members: 'أعضاء التيم', manager: 'مدير', leader: 'ليدر', remove: 'شيل', removeQ: n => `تشيل ${n} من التيم؟`, rename: 'اسم التيم', save: 'احفظ', saved: 'اتحفظ',
    rvTitle: 'مراجعات المدير', rvLead: 'حاجات بتراجعها على كل ليدر، وتعلّم عليها لما تتعمل.', rvText: 'هتراجع إيه؟', noRv: 'مفيش مراجعات لسه',
    delTitle: 'اتشالت من الليدرز', delLead: 'أي مهمة حد يمسحها بتيجي هنا، وتقدر ترجّعها.', noDel: 'مفيش حاجة اتمسحت', restore: 'رجّعها', deletedBy: (n, w) => `مسحها ${n} · ${w}`, restored: 'رجعت',
    delQ: 'تمسح المهمة دي؟', delDone: 'اتمسحت. المدير يقدر يرجعها.', delDoneMgr: 'اتمسحت، تلاقيها في المحذوفات',
    ringLbl: (d, t) => `${d} من ${t} خلصانين`, mgrChecked: 'المدير راجع معاك', dragHint: 'اسحب من ⋮⋮ عشان ترتب',
    ciTitle: 'تشيك إن النهارده', ciMood: 'عامل إيه النهارده؟', ciWin: 'أحسن حاجة عملتها', ciBlock: 'في حاجة موقفاك؟', ciSaved: 'اتبعت للمدير',
    room: 'التيم كله', roomMgr: 'المدير (خاص)', typeMsg: 'اكتب رسالة…', send: 'ابعت', noMsgs: 'لسه مفيش رسايل هنا',
    install: 'نزّل التطبيق على موبايلك', installBtn: 'تثبيت', iosHint: 'من زرار المشاركة اختار «Add to Home Screen»',
    demoTitle: 'جرّب الأول من غير حساب', demoMgr: 'جرّب كمدير', demoLdr: 'جرّب كليدر',
    offline: 'مفيش نت دلوقتي', switchTeam: 'التيم', footer: 'تمام · تطبيق من MT Bokra · Mohamed Tony',
  },
  en: {
    by: 'by MT Bokra · Mohamed Tony', lang: 'ع', signout: 'Sign out',
    heroTitle: 'Your team’s task board, in your pocket', heroLead: 'Create a team, send your team leaders a link, and follow daily and weekly tasks from your phone.',
    f1: 'Daily, weekly and dated tasks', f2: 'Each leader sees only their own tasks, the manager sees all', f3: 'Team chat plus a private chat with each leader',
    signup: 'Create account', signin: 'Sign in', name: 'Your name', email: 'Email', password: 'Password (8+ characters)',
    haveAcc: 'Already have an account?', noAcc: 'New here?', wait: 'One moment…',
    invitedTo: (t, m) => `${m} invited you to join “${t}”`, badInvite: 'This invite link no longer works. Ask your manager for a new one.',
    eBadEmail: 'Enter a valid email', eShort: 'Password needs 8 or more characters', eName: 'Enter your name', eExists: 'This email already has an account, sign in instead', eLogin: 'Wrong email or password', eGeneric: 'Something went wrong, try again',
    newTeam: 'Create your team', newTeamLead: 'Pick a team name. Then you get a link to send to your leaders.', teamName: 'Team name', yourName: 'Your name as the team sees it', create: 'Create team',
    joinTitle: 'Join the team', join: 'Join', orNew: 'or create a team of your own',
    hi: n => `Hi ${n}`, mgrSub: 'Here is your team today', ldrSub: 'Here are your tasks today',
    tToday: 'Today', tTeam: 'Team', tReviews: 'Reviews', tDeleted: 'Deleted', tChat: 'Chat', tMine: 'My tasks', tCheckin: 'Check-in',
    leaders: 'Leaders', doneToday: 'Done today', late: 'Late',
    daily: 'Daily', weekly: 'Weekly', once: 'One-off', due: 'Due', lateTag: 'Late', ownTag: 'Added by them',
    noTasks: 'No tasks yet', addTask: '+ Add a task', taskTitle: 'Task', assignTo: 'For', allLeaders: 'All leaders', add: 'Add',
    noLeaders: 'No leaders in the team yet. Open “Team” and send the invite link.',
    inviteTitle: 'Invite link', inviteLead: 'Send this link to your leaders. Anyone who opens it and signs up joins as a leader.',
    copy: 'Copy', share: 'Share', whatsapp: 'WhatsApp', newLink: 'New link', newLinkQ: 'The old link will stop working. Continue?', copied: 'Copied',
    members: 'Team members', manager: 'Manager', leader: 'Leader', remove: 'Remove', removeQ: n => `Remove ${n} from the team?`, rename: 'Team name', save: 'Save', saved: 'Saved',
    rvTitle: 'Manager reviews', rvLead: 'Things you check on each leader, ticked when done.', rvText: 'What will you review?', noRv: 'No reviews yet',
    delTitle: 'Deleted by leaders', delLead: 'Any task someone deletes lands here, and you can restore it.', noDel: 'Nothing deleted', restore: 'Restore', deletedBy: (n, w) => `Deleted by ${n} · ${w}`, restored: 'Restored',
    delQ: 'Delete this task?', delDone: 'Deleted. Your manager can restore it.', delDoneMgr: 'Deleted, it is in the Deleted tab',
    ringLbl: (d, t) => `${d} of ${t} done`, mgrChecked: 'Your manager checked', dragHint: 'Drag ⋮⋮ to reorder',
    ciTitle: 'Today’s check-in', ciMood: 'How is today going?', ciWin: 'Best thing you did', ciBlock: 'Anything blocking you?', ciSaved: 'Sent to your manager',
    room: 'Whole team', roomMgr: 'Manager (private)', typeMsg: 'Write a message…', send: 'Send', noMsgs: 'No messages here yet',
    install: 'Install the app on your phone', installBtn: 'Install', iosHint: 'Tap Share, then “Add to Home Screen”',
    demoTitle: 'Try it first, no account needed', demoMgr: 'Try as manager', demoLdr: 'Try as team leader',
    offline: 'You are offline', switchTeam: 'Team', footer: 'Tamam · by MT Bokra, Mohamed Tony',
  }
};
let LANG = localStorage.getItem('tb-lang') || 'ar';
const t = (k, ...a) => { const v = T[LANG][k] ?? T.en[k] ?? k; return typeof v === 'function' ? v(...a) : v; };
function applyLang() { document.documentElement.lang = LANG; document.documentElement.dir = LANG === 'ar' ? 'rtl' : 'ltr'; document.title = (LANG === 'ar' ? 'تمام' : 'Tamam') + ' · MT Bokra'; }
applyLang();

/* ---------------- helpers ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => ymd(new Date());
const weekStart = () => { const d = new Date(); d.setDate(d.getDate() - d.getDay()); return ymd(d); };
const periodOf = tk => tk.type === 'daily' ? 'd' + today() : tk.type === 'weekly' ? 'w' + weekStart() : 'once';
const initials = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const ago = iso => { const d = new Date(iso); return d.toLocaleString(LANG === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }); };
const timeOnly = iso => new Date(iso).toLocaleTimeString(LANG === 'ar' ? 'ar-EG' : 'en-GB', { hour: 'numeric', minute: '2-digit' });
const ICON = {
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/></svg>',
  grip: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>',
};
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove('show'), 2400); }
function fail(e) { console.error(e); toast(e?.message && !/fetch/i.test(e.message) ? e.message : t('eGeneric')); }

/* ---------------- state ---------------- */
const S = { user: null, teams: [], teamId: null, me: null, members: [], tasks: [], comps: [], reviews: [], ticks: [], checkins: [], tab: null, room: 'team', msgs: [], unread: {}, chan: null, open: {} };
const qs = new URLSearchParams(location.search);
if (qs.get('join')) { localStorage.setItem('tb-join', qs.get('join').replace(/[^a-f0-9]/gi, '').slice(0, 20)); history.replaceState(null, '', location.pathname); }
const pendingJoin = () => localStorage.getItem('tb-join');
const isMgr = () => S.me?.role === 'manager';
const memberName = id => S.members.find(m => m.user_id === id)?.display_name || '—';
const leaders = () => S.members.filter(m => m.role === 'leader' && m.active);

/* ---------------- boot ---------------- */
async function boot() {
  const { data: { session } } = await sb.auth.getSession();
  S.user = session?.user || null;
  if (!S.user) return renderAuth(pendingJoin() ? 'signup' : 'signup');
  await afterLogin();
}
async function afterLogin() {
  const code = pendingJoin();
  if (code) {
    try {
      const nm = S.user.user_metadata?.name || S.user.email.split('@')[0];
      const { data, error } = await sb.rpc('join_team', { p_code: code, p_display_name: nm });
      localStorage.removeItem('tb-join');
      if (error) throw error;
      localStorage.setItem('tb-team', data);
    } catch (e) { localStorage.removeItem('tb-join'); toast(t('badInvite')); }
  }
  await loadTeams();
  if (!S.teams.length) return renderCreateTeam();
  const saved = localStorage.getItem('tb-team');
  S.teamId = S.teams.find(x => x.team_id === saved) ? saved : S.teams[0].team_id;
  await openTeam();
}
async function loadTeams() {
  const { data, error } = await sb.from('members').select('team_id, role, display_name, color, active, teams!members_team_id_fkey(name, invite_code, owner_id)').eq('user_id', S.user.id).eq('active', true);
  if (error) throw error;
  S.teams = data || [];
}
async function openTeam() {
  localStorage.setItem('tb-team', S.teamId);
  S.me = S.teams.find(x => x.team_id === S.teamId);
  S.tab = isMgr() ? 'today' : 'mine';
  S.room = 'team'; S.unread = {};
  await loadData();
  subscribe();
  renderBoard();
}
async function loadData() {
  const tid = S.teamId;
  const per = ['d' + today(), 'w' + weekStart(), 'once'];
  const r = await Promise.all([
    sb.from('members').select('*').eq('team_id', tid).order('joined_at'),
    sb.from('tasks').select('*').eq('team_id', tid).order('sort_order'),
    sb.from('completions').select('task_id,period,done_by,done_at').eq('team_id', tid).in('period', per),
    sb.from('reviews').select('*').eq('team_id', tid).eq('active', true).order('created_at'),
    sb.from('review_ticks').select('*').eq('team_id', tid).in('period', per),
    sb.from('checkins').select('*').eq('team_id', tid).eq('day', today()),
    sb.from('teams').select('*').eq('id', tid).single(),
  ]);
  const err = r.find(x => x.error); if (err) throw err.error;
  [S.members, S.tasks, S.comps, S.reviews, S.ticks, S.checkins] = r.slice(0, 6).map(x => x.data || []);
  S.team = r[6].data;
}
let refreshT;
function softRefresh() {
  clearTimeout(refreshT);
  refreshT = setTimeout(async () => {
    const a = document.activeElement;
    if (a && /INPUT|TEXTAREA/.test(a.tagName) && $('main')?.contains(a)) return softRefresh();
    try { await loadData(); renderMain(); } catch (e) { console.warn(e); }
  }, 600);
}
function subscribe() {
  if (S.chan) sb.removeChannel(S.chan);
  const f = 'team_id=eq.' + S.teamId;
  S.chan = sb.channel('team-' + S.teamId)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: f }, p => onMsg(p.new))
    .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks', filter: f }, softRefresh)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'completions', filter: f }, softRefresh)
    .subscribe();
}

/* ---------------- auth screens ---------------- */
async function renderAuth(mode) {
  const code = pendingJoin();
  let inv = null;
  if (code) { const { data } = await sb.rpc('team_by_code', { p_code: code }); inv = data?.[0] || null; if (!inv) { localStorage.removeItem('tb-join'); } }
  const su = mode === 'signup';
  $('#app').innerHTML = `
  <div class="auth">
    <div class="logo"><img src="icons/icon-192.png" alt=""><div><b>${appName()}</b><small>${t('by')}</small></div><span class="sp"></span><button class="btn ghost sm" id="lng">${t('lang')}</button></div>
    ${inv ? `<div class="invite">${esc(t('invitedTo', inv.team_name, inv.manager_name))}</div>` : code ? `<div class="invite" style="background:var(--badb)">${t('badInvite')}</div>` : `
    <h1>${t('heroTitle')}</h1><p class="lead">${t('heroLead')}</p>
    <div class="feat"><div><i>✓</i>${t('f1')}</div><div><i>✓</i>${t('f2')}</div><div><i>✓</i>${t('f3')}</div></div>`}
    <form id="af" class="card" style="margin-top:12px" novalidate>
      <h2>${su ? t('signup') : t('signin')}</h2>
      ${su ? `<label class="field"><span>${t('name')}</span><input class="in" name="name" autocomplete="name" maxlength="60" required></label>` : ''}
      <label class="field"><span>${t('email')}</span><input class="in" name="email" type="email" autocomplete="email" dir="ltr" required></label>
      <label class="field"><span>${t('password')}</span><input class="in" name="password" type="password" autocomplete="${su ? 'new-password' : 'current-password'}" dir="ltr" minlength="8" required></label>
      <div class="err" id="aerr"></div>
      <button class="btn wide" id="ab">${su ? t('signup') : t('signin')}</button>
      <div class="switch">${su ? t('haveAcc') : t('noAcc')} <button type="button" class="link" id="sw">${su ? t('signin') : t('signup')}</button></div>
    </form>
    ${code ? '' : `<div class="card"><h2>${t('demoTitle')}</h2><div class="rowf"><button class="btn ghost" style="flex:1" data-demo="mgr">${t('demoMgr')}</button><button class="btn ghost" style="flex:1" data-demo="ldr">${t('demoLdr')}</button></div></div>`}
    <div class="foot">${t('footer')}</div>
  </div>`;
  $('#lng').onclick = () => { LANG = LANG === 'ar' ? 'en' : 'ar'; localStorage.setItem('tb-lang', LANG); applyLang(); renderAuth(mode); };
  document.querySelectorAll('[data-demo]').forEach(b => b.onclick = async () => {
    b.disabled = true; b.textContent = t('wait');
    const { data, error } = await sb.auth.signInWithPassword({ email: DEMO[b.dataset.demo], password: DEMO.pw });
    if (error) { b.disabled = false; return fail(error); }
    S.user = data.user; localStorage.removeItem('tb-team');
    try { await afterLogin(); } catch (x) { fail(x); b.disabled = false; b.textContent = t(b.dataset.demo === 'mgr' ? 'demoMgr' : 'demoLdr'); }
  });
  $('#sw').onclick = () => renderAuth(su ? 'signin' : 'signup');
  $('#af').onsubmit = async e => {
    e.preventDefault();
    const fd = new FormData(e.target), email = String(fd.get('email') || '').trim(), pw = String(fd.get('password') || ''), name = String(fd.get('name') || '').trim();
    const er = $('#aerr'), b = $('#ab');
    er.textContent = '';
    if (su && !name) return er.textContent = t('eName');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return er.textContent = t('eBadEmail');
    if (pw.length < 8) return er.textContent = t('eShort');
    b.disabled = true; b.textContent = t('wait');
    try {
      if (su) {
        const r = await fetch(SB_URL + '/functions/v1/signup', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SB_KEY }, body: JSON.stringify({ email, password: pw, name }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) { er.textContent = j.error === 'exists' ? t('eExists') : j.error === 'bad_email' ? t('eBadEmail') : j.error === 'short_password' ? t('eShort') : t('eGeneric'); b.disabled = false; b.textContent = t('signup'); return; }
      }
      const { data, error } = await sb.auth.signInWithPassword({ email, password: pw });
      if (error) { er.textContent = t('eLogin'); b.disabled = false; b.textContent = su ? t('signup') : t('signin'); return; }
      S.user = data.user;
      try { await afterLogin(); } catch (x) { fail(x); }
    } catch (x) { console.error(x); er.textContent = t('eGeneric'); b.disabled = false; b.textContent = su ? t('signup') : t('signin'); }
  };
}
function renderCreateTeam() {
  const nm = S.user.user_metadata?.name || '';
  $('#app').innerHTML = `
  <div class="auth">
    <div class="logo"><img src="icons/icon-192.png" alt=""><div><b>${appName()}</b><small>${t('by')}</small></div><span class="sp"></span><button class="btn ghost sm" id="out">${t('signout')}</button></div>
    <h1>${t('newTeam')}</h1><p class="lead">${t('newTeamLead')}</p>
    <form id="cf" class="card" novalidate>
      <label class="field"><span>${t('teamName')}</span><input class="in" name="team" maxlength="80" required></label>
      <label class="field"><span>${t('yourName')}</span><input class="in" name="me" maxlength="60" value="${esc(nm)}" required></label>
      <div class="err" id="cerr"></div>
      <button class="btn wide" id="cb">${t('create')}</button>
    </form>
  </div>`;
  $('#out').onclick = signOut;
  $('#cf').onsubmit = async e => {
    e.preventDefault();
    const fd = new FormData(e.target), team = String(fd.get('team')).trim(), me = String(fd.get('me')).trim();
    if (!team || !me) return $('#cerr').textContent = t('eName');
    $('#cb').disabled = true;
    const { data, error } = await sb.rpc('create_team', { p_name: team, p_display_name: me });
    if (error) { $('#cb').disabled = false; return $('#cerr').textContent = error.message; }
    await loadTeams(); S.teamId = data; await openTeam(); S.tab = 'team'; renderBoard();
  };
}
async function signOut() { if (S.chan) sb.removeChannel(S.chan); await sb.auth.signOut(); localStorage.removeItem('tb-team'); location.reload(); }

/* ---------------- board ---------------- */
function tabsFor() {
  return isMgr() ? [['today', t('tToday')], ['team', t('tTeam')], ['reviews', t('tReviews')], ['deleted', t('tDeleted')], ['chat', t('tChat')]]
    : [['mine', t('tMine')], ['checkin', t('tCheckin')], ['chat', t('tChat')]];
}
function renderBoard() {
  const multi = S.teams.length > 1;
  $('#app').innerHTML = `
  <header class="top">
    <div class="row">
      <div class="brand"><img src="icons/icon-192.png" alt=""><div>${appName()}<small>${t('by')}</small></div></div>
      <span class="sp"></span>
      <button class="chip" id="lng">${t('lang')}</button>
      <button class="chip" id="out">${t('signout')}</button>
    </div>
    <div class="hello">
      ${multi ? `<select class="teamsel" id="ts" aria-label="${t('switchTeam')}">${S.teams.map(x => `<option value="${x.team_id}" ${x.team_id === S.teamId ? 'selected' : ''}>${esc(x.teams.name)}</option>`).join('')}</select>` : `<p>${esc(S.team?.name || '')}</p>`}
      <h1>${esc(t('hi', S.me.display_name))}</h1>
      <p>${isMgr() ? t('mgrSub') : t('ldrSub')}</p>
    </div>
  </header>
  <nav class="tabs" id="tabs"></nav>
  <main id="main"></main>`;
  $('#lng').onclick = () => { LANG = LANG === 'ar' ? 'en' : 'ar'; localStorage.setItem('tb-lang', LANG); applyLang(); renderBoard(); };
  $('#out').onclick = signOut;
  if (multi) $('#ts').onchange = async e => { S.teamId = e.target.value; S.me = S.teams.find(x => x.team_id === S.teamId); await openTeam(); };
  renderMain();
}
function renderTabs() {
  $('#tabs').innerHTML = tabsFor().map(([k, l]) => `<button class="tab ${S.tab === k ? 'on' : ''}" data-tab="${k}">${l}${k === 'chat' && Object.values(S.unread).some(Boolean) && S.tab !== 'chat' ? '<span class="dot"></span>' : ''}</button>`).join('');
  $('#tabs').querySelectorAll('.tab').forEach(b => b.onclick = () => { S.tab = b.dataset.tab; renderMain(); });
}
function renderMain() {
  if (!$('#main')) return;
  renderTabs();
  const m = $('#main');
  const views = { today: vToday, team: vTeam, reviews: vReviews, deleted: vDeleted, chat: vChat, mine: vMine, checkin: vCheckin };
  (views[S.tab] || vMine)(m);
}

/* ---------------- task bits ---------------- */
const live = () => S.tasks.filter(x => !x.deleted_at);
const isDone = tk => S.comps.some(c => c.task_id === tk.id && c.period === periodOf(tk));
const isLate = tk => tk.type === 'once' && tk.due && tk.due < today() && !isDone(tk);
const openNow = tk => tk.type !== 'once' || !isDone(tk) || (S.comps.find(c => c.task_id === tk.id && c.period === 'once')?.done_at || '').slice(0, 10) === today();
function progress(list) { const l = list.filter(openNow); return { done: l.filter(isDone).length, total: l.length }; }
function taskRow(tk, { drag = false } = {}) {
  const d = isDone(tk);
  const own = tk.created_by === tk.assignee && isMgr();
  return `<div class="task ${d ? 'done' : ''}" data-id="${tk.id}">
    <button class="tick" data-tick="${tk.id}" aria-label="done" aria-pressed="${d}">${ICON.check}</button>
    <div class="tbody"><div class="tt">${esc(tk.title)}</div>
      <div class="tmeta">${tk.type === 'once' && tk.due ? `<span class="tag ${isLate(tk) ? 'late' : ''}">${isLate(tk) ? t('lateTag') + ' · ' : t('due') + ' '}${esc(tk.due)}</span>` : ''}${own ? `<span class="tag own">${t('ownTag')}</span>` : ''}</div></div>
    ${drag ? `<button class="ib handle" aria-label="reorder">${ICON.grip}</button>` : ''}
    <button class="ib" data-del="${tk.id}" aria-label="delete">${ICON.trash}</button>
  </div>`;
}
function groups(list, drag) {
  const out = [];
  for (const ty of ['daily', 'weekly', 'once']) {
    const l = list.filter(x => x.type === ty && openNow(x)).sort((a, b) => a.sort_order - b.sort_order);
    if (!l.length) continue;
    out.push(`<h3>${t(ty)}</h3><div class="tlist" data-type="${ty}">${l.map(x => taskRow(x, { drag })).join('')}</div>`);
  }
  return out.join('') || `<div class="empty">${t('noTasks')}</div>`;
}
function wireTasks(root) {
  root.querySelectorAll('[data-tick]').forEach(b => b.onclick = () => toggleTask(b.dataset.tick));
  root.querySelectorAll('[data-del]').forEach(b => b.onclick = () => delTask(b.dataset.del));
  root.querySelectorAll('.tlist').forEach(enableDrag);
}
async function toggleTask(id) {
  const tk = S.tasks.find(x => x.id === id); if (!tk) return;
  const per = periodOf(tk), was = isDone(tk);
  if (was) S.comps = S.comps.filter(c => !(c.task_id === id && c.period === per));
  else S.comps.push({ task_id: id, period: per, done_by: S.user.id, done_at: new Date().toISOString() });
  renderMain();
  const { error } = was ? await sb.from('completions').delete().eq('task_id', id).eq('period', per)
    : await sb.from('completions').insert({ task_id: id, team_id: S.teamId, period: per, done_by: S.user.id });
  if (error) { fail(error); await loadData(); renderMain(); }
}
async function delTask(id) {
  if (!confirm(t('delQ'))) return;
  const { error } = await sb.rpc('delete_task', { p_id: id });
  if (error) return fail(error);
  const tk = S.tasks.find(x => x.id === id); if (tk) { tk.deleted_at = new Date().toISOString(); tk.deleted_by = S.user.id; }
  toast(isMgr() ? t('delDoneMgr') : t('delDone')); renderMain();
}
function enableDrag(list) {
  list.querySelectorAll('.handle').forEach(h => h.addEventListener('pointerdown', e => {
    const item = h.closest('.task'); e.preventDefault(); h.setPointerCapture(e.pointerId);
    const before = [...list.children].map(x => x.dataset.id);
    const off = e.clientY - item.getBoundingClientRect().top;
    item.classList.add('dragging');
    const move = ev => {
      item.style.transform = '';
      const y = ev.clientY; let nb = null;
      for (const s of [...list.children]) { if (s === item) continue; const r = s.getBoundingClientRect(); if (y < r.top + r.height / 2) { nb = s; break; } }
      if (nb) { if (nb !== item.nextElementSibling) list.insertBefore(item, nb); } else if (list.lastElementChild !== item) list.appendChild(item);
      item.style.transform = `translateY(${y - off - item.getBoundingClientRect().top}px)`;
    };
    const up = async () => {
      h.removeEventListener('pointermove', move); h.removeEventListener('pointerup', up); h.removeEventListener('pointercancel', up);
      item.classList.remove('dragging'); item.style.transform = '';
      const ids = [...list.children].map(x => x.dataset.id);
      if (ids.join() === before.join()) return;
      ids.forEach((id, i) => { const tk = S.tasks.find(x => x.id === id); if (tk) tk.sort_order = i + 1; });
      const { error } = await sb.rpc('reorder_tasks', { p_ids: ids }); if (error) fail(error);
    };
    h.addEventListener('pointermove', move); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
  }));
}
function addForm(forMgr, preset) {
  const opts = forMgr ? `<label class="field"><span>${t('assignTo')}</span><select class="in" name="who"><option value="all">${t('allLeaders')}</option>${leaders().map(l => `<option value="${l.user_id}" ${preset === l.user_id ? 'selected' : ''}>${esc(l.display_name)}</option>`).join('')}</select></label>` : '';
  return `<details class="add"><summary>${t('addTask')}</summary>
    <form class="af" novalidate>
      <label class="field"><span>${t('taskTitle')}</span><input class="in" name="title" maxlength="300" required></label>
      ${opts}
      <div class="seg" role="radiogroup">${['daily', 'weekly', 'once'].map((x, i) => `<button type="button" data-ty="${x}" class="${i === 0 ? 'on' : ''}">${t(x)}</button>`).join('')}</div>
      <label class="field due" style="display:none;margin-top:10px"><span>${t('due')}</span><input class="in" type="date" name="due"></label>
      <button class="btn sm" style="margin-top:10px">${t('add')}</button>
    </form></details>`;
}
function wireAdd(root) {
  root.querySelectorAll('form.af').forEach(f => {
    let ty = 'daily';
    f.querySelectorAll('[data-ty]').forEach(b => b.onclick = () => { ty = b.dataset.ty; f.querySelectorAll('[data-ty]').forEach(x => x.classList.toggle('on', x === b)); f.querySelector('.due').style.display = ty === 'once' ? 'block' : 'none'; });
    f.onsubmit = async e => {
      e.preventDefault();
      const fd = new FormData(f), title = String(fd.get('title') || '').trim(); if (!title) return;
      const who = isMgr() ? String(fd.get('who') || 'all') : S.user.id;
      const ids = who === 'all' ? leaders().map(l => l.user_id) : [who];
      if (!ids.length) return toast(t('noLeaders'));
      const rows = ids.map(a => ({ team_id: S.teamId, assignee: a, type: ty, title, due: ty === 'once' ? (fd.get('due') || null) : null, created_by: S.user.id }));
      const { data, error } = await sb.from('tasks').insert(rows).select();
      if (error) return fail(error);
      S.tasks.push(...data); renderMain();
    };
  });
}
function ring(p) {
  const pct = p.total ? Math.round(p.done / p.total * 100) : 0, C = 2 * Math.PI * 32;
  return `<svg class="ring" viewBox="0 0 76 76" role="img" aria-label="${pct}%"><circle class="bg" cx="38" cy="38" r="32"/><circle class="fg" cx="38" cy="38" r="32" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct / 100)}" transform="rotate(-90 38 38)"/><text x="38" y="44" text-anchor="middle">${pct}%</text></svg>`;
}
function installBar() {
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone || localStorage.getItem('tb-noinstall')) return '';
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (!deferredPrompt && !ios) return '';
  return `<div class="installbar"><img src="icons/icon-192.png" width="32" height="32" style="border-radius:9px" alt=""><div style="flex:1"><b>${t('install')}</b>${ios ? `<div class="muted">${t('iosHint')}</div>` : ''}</div>${!ios ? `<button class="btn sm" id="inst">${t('installBtn')}</button>` : ''}<button class="ib" id="noinst" aria-label="close">✕</button></div>`;
}
function wireInstall(root) {
  const b = $('#inst', root); if (b) b.onclick = async () => { deferredPrompt?.prompt(); deferredPrompt = null; renderMain(); };
  const n = $('#noinst', root); if (n) n.onclick = () => { localStorage.setItem('tb-noinstall', '1'); renderMain(); };
}

/* ---------------- manager views ---------------- */
function vToday(m) {
  const L = leaders();
  const all = live().filter(x => L.some(l => l.user_id === x.assignee));
  const p = progress(all), late = all.filter(isLate).length;
  m.innerHTML = installBar() + `
    <div class="stat"><div><b>${L.length}</b><span>${t('leaders')}</span></div><div><b>${p.total ? Math.round(p.done / p.total * 100) : 0}%</b><span>${t('doneToday')}</span></div><div><b style="color:${late ? 'var(--bad)' : 'inherit'}">${late}</b><span>${t('late')}</span></div></div>
    ${L.length ? `<div class="card">${addForm(true)}</div>` : `<div class="card empty">${t('noLeaders')}</div>`}
    ${L.map(l => {
      const mine = all.filter(x => x.assignee === l.user_id), lp = progress(mine), ci = S.checkins.find(c => c.user_id === l.user_id);
      const pct = lp.total ? Math.round(lp.done / lp.total * 100) : 0, op = S.open[l.user_id] ?? L.length <= 2;
      return `<div class="card">
        <div class="lhead" data-open="${l.user_id}" role="button" tabindex="0" aria-expanded="${op}" style="cursor:pointer"><div class="av" style="background:${esc(l.color)}">${esc(initials(l.display_name))}</div>
          <div style="flex:1;min-width:0"><div class="nm">${esc(l.display_name)}</div><div class="bar"><i style="width:${pct}%"></i></div><div class="muted">${t('ringLbl', lp.done, lp.total)}</div></div>
          <div class="pct">${pct}%</div><span class="muted" aria-hidden="true" style="font-size:18px">${op ? '▾' : (LANG === 'ar' ? '◂' : '▸')}</span></div>
        ${ci ? `<div class="ci">${esc(ci.mood)} ${ci.win ? '<b>✓</b> ' + esc(ci.win) : ''}${ci.blocker ? ' · <b>⚠</b> ' + esc(ci.blocker) : ''}</div>` : ''}
        ${op ? groups(mine, true) : ''}
      </div>`;
    }).join('')}`;
  m.querySelectorAll('[data-open]').forEach(h => h.onclick = () => { const id = h.dataset.open; S.open[id] = !(S.open[id] ?? leaders().length <= 2); renderMain(); });
  wireTasks(m); wireAdd(m); wireInstall(m);
}
function inviteUrl() { return location.origin + location.pathname.replace(/index\.html$/, '') + '?join=' + (S.team?.invite_code || ''); }
function vTeam(m) {
  const url = inviteUrl(), msg = (LANG === 'ar' ? `انضم لتيم «${S.team.name}» على تطبيق تمام: ` : `Join “${S.team.name}” on Tamam: `) + url;
  m.innerHTML = `
    <div class="card"><h2>${t('inviteTitle')}</h2><p class="muted" style="margin-bottom:10px">${t('inviteLead')}</p>
      <div class="codebox"><code>${esc(url)}</code></div>
      <div class="rowf" style="margin-top:10px">
        <button class="btn sm" id="cp">${t('copy')}</button>
        ${navigator.share ? `<button class="btn sm ghost" id="sh">${t('share')}</button>` : ''}
        <a class="btn sm ghost" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${t('whatsapp')}</a>
        <span class="sp"></span><button class="btn sm ghost" id="nl">${t('newLink')}</button>
      </div></div>
    <div class="card"><h2>${t('rename')}</h2><form class="rowf" id="rn"><input class="in" name="n" maxlength="80" value="${esc(S.team.name)}"><button class="btn sm">${t('save')}</button></form></div>
    <div class="card"><h2>${t('members')}</h2>
      ${S.members.filter(x => x.active).map(x => `<div class="mem"><div class="av" style="background:${esc(x.color)};width:32px;height:32px;border-radius:10px;font-size:13px">${esc(initials(x.display_name))}</div>
        <div style="flex:1"><b>${esc(x.display_name)}</b></div><span class="pill">${x.role === 'manager' ? t('manager') : t('leader')}</span>
        ${x.role === 'leader' ? `<button class="btn sm ghost" data-rm="${x.user_id}">${t('remove')}</button>` : ''}</div>`).join('')}
    </div>`;
  $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(url); toast(t('copied')); } catch { prompt('', url); } };
  if ($('#sh')) $('#sh').onclick = () => navigator.share({ title: appName(), text: msg }).catch(() => {});
  $('#nl').onclick = async () => { if (!confirm(t('newLinkQ'))) return; const { data, error } = await sb.rpc('new_invite_code', { p_team: S.teamId }); if (error) return fail(error); S.team.invite_code = data; renderMain(); };
  $('#rn').onsubmit = async e => { e.preventDefault(); const n = String(new FormData(e.target).get('n')).trim(); if (!n) return; const { error } = await sb.from('teams').update({ name: n }).eq('id', S.teamId); if (error) return fail(error); S.team.name = n; S.me.teams.name = n; toast(t('saved')); renderBoard(); S.tab = 'team'; renderMain(); };
  m.querySelectorAll('[data-rm]').forEach(b => b.onclick = async () => { if (!confirm(t('removeQ', memberName(b.dataset.rm)))) return; const { error } = await sb.from('members').update({ active: false }).eq('team_id', S.teamId).eq('user_id', b.dataset.rm); if (error) return fail(error); await loadData(); renderMain(); });
}
const rvPeriod = r => r.repeat === 'daily' ? 'd' + today() : r.repeat === 'weekly' ? 'w' + weekStart() : 'once';
function vReviews(m) {
  m.innerHTML = `<div class="card"><h2>${t('rvTitle')}</h2><p class="muted">${t('rvLead')}</p>
    <form id="rf" style="margin-top:10px"><input class="in" name="text" maxlength="300" placeholder="${t('rvText')}">
      <div class="rowf" style="margin-top:8px"><div class="seg" style="flex:1">${['daily', 'weekly', 'once'].map((x, i) => `<button type="button" data-rp="${x}" class="${i === 1 ? 'on' : ''}">${t(x)}</button>`).join('')}</div><button class="btn sm">${t('add')}</button></div></form></div>
    <div class="card">${S.reviews.length ? S.reviews.map(r => `<div class="rv"><div class="rowf"><b style="flex:1">${esc(r.text)}</b><span class="pill">${t(r.repeat)}</span><button class="ib" data-rrm="${r.id}" aria-label="remove">${ICON.trash}</button></div>
      <div class="rvticks">${leaders().map(l => { const on = S.ticks.some(x => x.review_id === r.id && x.leader_id === l.user_id && x.period === rvPeriod(r)); return `<button class="${on ? 'on' : ''}" data-rt="${r.id}" data-l="${l.user_id}">${on ? '✓ ' : ''}${esc(l.display_name)}</button>`; }).join('')}</div></div>`).join('') : `<div class="empty">${t('noRv')}</div>`}</div>`;
  let rp = 'weekly';
  m.querySelectorAll('[data-rp]').forEach(b => b.onclick = () => { rp = b.dataset.rp; m.querySelectorAll('[data-rp]').forEach(x => x.classList.toggle('on', x === b)); });
  $('#rf').onsubmit = async e => { e.preventDefault(); const text = String(new FormData(e.target).get('text')).trim(); if (!text) return; const { data, error } = await sb.from('reviews').insert({ team_id: S.teamId, text, repeat: rp }).select().single(); if (error) return fail(error); S.reviews.push(data); renderMain(); };
  m.querySelectorAll('[data-rrm]').forEach(b => b.onclick = async () => { const { error } = await sb.from('reviews').update({ active: false }).eq('id', b.dataset.rrm); if (error) return fail(error); S.reviews = S.reviews.filter(r => r.id !== b.dataset.rrm); renderMain(); });
  m.querySelectorAll('[data-rt]').forEach(b => b.onclick = async () => {
    const r = S.reviews.find(x => x.id === b.dataset.rt), per = rvPeriod(r), l = b.dataset.l;
    const on = S.ticks.some(x => x.review_id === r.id && x.leader_id === l && x.period === per);
    const { error } = on ? await sb.from('review_ticks').delete().match({ review_id: r.id, leader_id: l, period: per })
      : await sb.from('review_ticks').insert({ review_id: r.id, team_id: S.teamId, leader_id: l, period: per });
    if (error) return fail(error);
    if (on) S.ticks = S.ticks.filter(x => !(x.review_id === r.id && x.leader_id === l && x.period === per)); else S.ticks.push({ review_id: r.id, leader_id: l, period: per });
    renderMain();
  });
}
function vDeleted(m) {
  const d = S.tasks.filter(x => x.deleted_at).sort((a, b) => b.deleted_at.localeCompare(a.deleted_at));
  m.innerHTML = `<div class="card"><h2>${t('delTitle')}</h2><p class="muted" style="margin-bottom:6px">${t('delLead')}</p>
    ${d.length ? d.map(x => `<div class="task"><div class="tbody"><div class="tt">${esc(x.title)}</div><div class="tmeta"><span class="tag">${t(x.type)}</span>${esc(memberName(x.assignee))} · ${esc(t('deletedBy', memberName(x.deleted_by), ago(x.deleted_at)))}</div></div>
      <button class="btn sm ghost" data-rs="${x.id}">${t('restore')}</button></div>`).join('') : `<div class="empty">${t('noDel')}</div>`}</div>`;
  m.querySelectorAll('[data-rs]').forEach(b => b.onclick = async () => { const { error } = await sb.rpc('restore_task', { p_id: b.dataset.rs }); if (error) return fail(error); const tk = S.tasks.find(x => x.id === b.dataset.rs); tk.deleted_at = null; tk.deleted_by = null; toast(t('restored')); renderMain(); });
}

/* ---------------- leader views ---------------- */
function vMine(m) {
  const mine = live().filter(x => x.assignee === S.user.id), p = progress(mine);
  const checked = S.reviews.filter(r => S.ticks.some(x => x.review_id === r.id && x.leader_id === S.user.id && x.period === rvPeriod(r)));
  m.innerHTML = installBar() + `
    <div class="card"><div class="ringwrap">${ring(p)}<div><div style="font-weight:800;font-size:17px">${t('ringLbl', p.done, p.total)}</div><div class="muted">${t('dragHint')}</div></div></div></div>
    <div class="card">${groups(mine, true)}<div class="addrow">${addForm(false)}</div></div>
    ${checked.length ? `<div class="card"><h2>${t('mgrChecked')}</h2>${checked.map(r => `<div class="muted">✓ ${esc(r.text)}</div>`).join('')}</div>` : ''}`;
  wireTasks(m); wireAdd(m); wireInstall(m);
}
function vCheckin(m) {
  const ci = S.checkins.find(c => c.user_id === S.user.id) || {};
  const moods = ['😄', '🙂', '😐', '😕', '😫'];
  m.innerHTML = `<form class="card" id="cif"><h2>${t('ciTitle')}</h2>
    <div class="field"><span>${t('ciMood')}</span><div class="mood">${moods.map(x => `<button type="button" data-md="${x}" class="${ci.mood === x ? 'on' : ''}">${x}</button>`).join('')}</div></div>
    <label class="field"><span>${t('ciWin')}</span><textarea class="in" name="win" maxlength="500">${esc(ci.win || '')}</textarea></label>
    <label class="field"><span>${t('ciBlock')}</span><textarea class="in" name="blocker" maxlength="500">${esc(ci.blocker || '')}</textarea></label>
    <button class="btn wide">${t('save')}</button></form>`;
  let mood = ci.mood || '';
  m.querySelectorAll('[data-md]').forEach(b => b.onclick = () => { mood = b.dataset.md; m.querySelectorAll('[data-md]').forEach(x => x.classList.toggle('on', x === b)); });
  $('#cif').onsubmit = async e => {
    e.preventDefault(); const fd = new FormData(e.target);
    const row = { team_id: S.teamId, user_id: S.user.id, day: today(), mood, win: String(fd.get('win')).trim(), blocker: String(fd.get('blocker')).trim(), updated_at: new Date().toISOString() };
    const { error } = await sb.from('checkins').upsert(row); if (error) return fail(error);
    S.checkins = S.checkins.filter(c => c.user_id !== S.user.id).concat(row); toast(t('ciSaved'));
  };
}

/* ---------------- chat ---------------- */
function rooms() { return isMgr() ? [['team', t('room')], ...leaders().map(l => ['dm:' + l.user_id, l.display_name])] : [['team', t('room')], ['dm:' + S.user.id, t('roomMgr')]]; }
async function loadMsgs() {
  const { data, error } = await sb.from('messages').select('*').eq('team_id', S.teamId).eq('room', S.room).order('created_at', { ascending: false }).limit(100);
  if (error) return fail(error);
  S.msgs = (data || []).reverse(); S.unread[S.room] = false;
}
async function vChat(m) {
  m.innerHTML = `<div class="card chat"><div class="rooms">${rooms().map(([k, l]) => `<button data-room="${k}" class="${S.room === k ? 'on' : ''}">${esc(l)}${S.unread[k] ? ' •' : ''}</button>`).join('')}</div>
    <div class="msgs" id="msgs"></div>
    <form class="compose" id="cmp"><input class="in" name="b" maxlength="2000" placeholder="${t('typeMsg')}" autocomplete="off"><button class="btn sm">${t('send')}</button></form></div>`;
  m.querySelectorAll('[data-room]').forEach(b => b.onclick = async () => { S.room = b.dataset.room; await vChat(m); });
  $('#cmp').onsubmit = async e => {
    e.preventDefault(); const inp = e.target.b, body = inp.value.trim(); if (!body) return; inp.value = '';
    const { data, error } = await sb.from('messages').insert({ team_id: S.teamId, room: S.room, sender: S.user.id, body }).select().single();
    if (error) { inp.value = body; return fail(error); }
    if (!S.msgs.some(x => x.id === data.id)) { S.msgs.push(data); drawMsgs(); }
  };
  await loadMsgs(); drawMsgs(); renderTabs();
}
function drawMsgs() {
  const box = $('#msgs'); if (!box) return;
  box.innerHTML = S.msgs.length ? S.msgs.map(x => `<div class="msg ${x.sender === S.user.id ? 'me' : ''}">${x.sender !== S.user.id ? `<div class="who">${esc(memberName(x.sender))}</div>` : ''}<div>${esc(x.body)}</div><div class="at">${timeOnly(x.created_at)}</div></div>`).join('') : `<div class="empty" style="text-align:center;margin:auto">${t('noMsgs')}</div>`;
  box.scrollTop = box.scrollHeight;
}
function onMsg(x) {
  if (S.tab === 'chat' && x.room === S.room) { if (!S.msgs.some(y => y.id === x.id)) { S.msgs.push(x); drawMsgs(); } return; }
  if (x.sender !== S.user.id) { S.unread[x.room] = true; if ($('#tabs')) renderTabs(); }
}

/* ---------------- PWA ---------------- */
let deferredPrompt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; if ($('#main') && (S.tab === 'today' || S.tab === 'mine')) renderMain(); });
addEventListener('offline', () => toast(t('offline')));
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
sb.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_OUT' && S.user) location.reload(); });

boot().catch(e => { console.error(e); $('#app').innerHTML = `<div class="auth"><p class="err">${esc(t('eGeneric'))}</p><button class="btn" onclick="location.reload()">↻</button></div>`; });
