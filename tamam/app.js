// Tamam (تمام) · by Mohamed Tony · MT Bokra
// Multi-team task board: a manager signs up, creates a team, invites team leaders with a link.
// Look and feel follow the original leaders' board (green header, stats strip, task cards, bottom bar, chat button).
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';

const SB_URL = 'https://dedvynstrtvamdfzkpkd.supabase.co';
const SB_KEY = 'sb_publishable_A2MYyifGPXEeYAG63-OONQ_3kg_gXuA';
const sb = createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'teamboard-auth' } });
// Public demo accounts (a shared sample team, kept separate from real teams by row-level security)
const DEMO = { mgr: 'manager@teamboard.example', ldr: 'karim@teamboard.example', pw: 'TeamBoard-demo-2026' };

/* ---------------- text ---------------- */
const T = {
  ar: {
    app: 'تمام', by: 'by Mohamed Tony · MT Bokra', lang: 'EN', signout: 'خروج',
    heroTitle: 'لوحة مهام لتيمك، في جيبك', heroLead: 'اعمل تيم، ابعت لينك لليدرز بتوعك، وتابع المهام اليومية والأسبوعية من الموبايل.',
    f1: 'مهام يومية وأسبوعية ومهام بميعاد', f2: 'كل ليدر يشوف مهامه بس، والمدير يشوف الكل', f3: 'شات للتيم وشات خاص مع كل ليدر',
    signup: 'اعمل حساب', signin: 'دخول', name: 'اسمك', email: 'الإيميل', password: 'كلمة السر (8 حروف على الأقل)',
    haveAcc: 'عندك حساب؟', noAcc: 'لسه معندكش حساب؟', wait: 'لحظة…',
    invitedTo: (t, m) => `${m} بيدعوك تنضم لتيم «${t}»`, badInvite: 'لينك الدعوة ده مش شغال. اطلب لينك جديد من المدير.',
    eBadEmail: 'اكتب إيميل صحيح', eShort: 'كلمة السر لازم تبقى 8 حروف أو أكتر', eName: 'اكتب اسمك', eExists: 'الإيميل ده عليه حساب، ادخل بيه', eLogin: 'الإيميل أو كلمة السر غلط', eGeneric: 'حصلت مشكلة، جرب تاني',
    newTeam: 'اعمل التيم بتاعك', newTeamLead: 'اختار اسم للتيم، وبعدها هتاخد لينك تبعته لليدرز.', teamName: 'اسم التيم', yourName: 'اسمك زي ما التيم هيشوفه', create: 'اعمل التيم',
    demoTitle: 'جرّب الأول من غير حساب', demoMgr: 'جرّب كمدير', demoLdr: 'جرّب كليدر',
    gm: 'صباح الخير', ga: 'مساء الخير', ge: 'مساء الخير',
    leftToday: n => n ? `باقي ${n} النهارده` : 'خلصت كل حاجة النهارده', teamToday: 'دي صورة التيم النهارده',
    sToday: 'النهارده', sWeek: 'الأسبوع ده', sLate: 'متأخر', sLeaders: 'ليدرز', sDone: 'خلصان النهارده',
    needsYou: 'محتاجك', dueSoon: n => `${n} قرّب ميعاده`, nLate: n => `${n} متأخر`, teamLate: n => `في التيم ${n} مهمة متأخرة`,
    secToday: 'النهارده', secWeek: 'الأسبوع ده', secOnce: 'مهام بميعاد', ofDone: (d, t) => `${d} من ${t} خلصانين`,
    dragHint: 'اسحب من ⋮⋮ عشان ترتب', allClear: 'خلصت كل مهام النهارده. تمام!',
    daily: 'يومي', weekly: 'أسبوعي', once: 'مرة واحدة', own: 'ضافها بنفسه',
    late: d => `متأخر · ${d}`, dueToday: 'ميعادها النهارده', dueTmrw: 'ميعادها بكرة', dueOn: d => `ميعادها ${d}`,
    noTasks: 'مفيش مهام هنا لسه', addPh: 'ضيف مهمة…', add: 'ضيف', forWho: 'لمين', allLeaders: 'كل الليدرز', due: 'الميعاد',
    noLeaders: 'لسه مفيش ليدرز في التيم. افتح «التيم» من تحت وابعت لينك الدعوة.', today: 'النهارده', week: 'الأسبوع',
    nToday: 'النهارده', nWeek: 'الأسبوع', nCheckin: 'تشيك إن', nTeam: 'التيم', nReviews: 'المراجعات', nDeleted: 'المحذوفات',
    inviteTitle: 'لينك الدعوة', inviteLead: 'ابعت اللينك ده لليدرز. أي حد يفتحه ويعمل حساب بيدخل التيم كليدر.',
    copy: 'انسخ', share: 'شير', whatsapp: 'واتساب', newLink: 'لينك جديد', newLinkQ: 'اللينك القديم هيبطل يشتغل. متأكد؟', copied: 'اتنسخ',
    members: 'أعضاء التيم', manager: 'مدير', leader: 'ليدر', remove: 'شيل', removeQ: n => `تشيل ${n} من التيم؟`, rename: 'اسم التيم', save: 'احفظ', saved: 'اتحفظ',
    rvTitle: 'مراجعات المدير', rvLead: 'حاجات بتراجعها على كل ليدر، وتعلّم عليها لما تتعمل.', rvText: 'هتراجع إيه؟', noRv: 'مفيش مراجعات لسه',
    delTitle: 'اتشالت من الليدرز', delLead: 'أي مهمة حد يمسحها بتيجي هنا، وتقدر ترجّعها.', noDel: 'مفيش حاجة اتمسحت', restore: 'رجّعها', deletedBy: (n, w) => `مسحها ${n} · ${w}`, restored: 'رجعت',
    delQ: 'تمسح المهمة دي؟', delDone: 'اتمسحت. المدير يقدر يرجعها.', delDoneMgr: 'اتمسحت، تلاقيها في المحذوفات',
    mgrChecked: 'المدير راجع معاك', cheers: ['تمام!', 'برافو، كمّل', 'واحدة كمان خلصت', 'يلا اللي بعدها'],
    ciTitle: 'تشيك إن النهارده', ciMood: 'عامل إيه النهارده؟', ciWin: 'أحسن حاجة عملتها', ciBlock: 'في حاجة موقفاك؟', ciSaved: 'اتبعت للمدير',
    chat: 'الشات', chatSub: 'التيم كله، أو خاص بينك وبين المدير', room: 'التيم كله', roomMgr: 'المدير (خاص)', typeMsg: 'اكتب رسالة…', send: 'ابعت', noMsgs: 'لسه مفيش رسايل هنا',
    theme: 'خليها على ذوقك', colour: 'اللون', mode: 'الوضع', field: 'أخضر', nile: 'نيلي', blue: 'أزرق', day: 'نهار', night: 'ليل', auto: 'تلقائي',
    themeHint: 'التلقائي بيمشي مع إعداد الموبايل. اختيارك بيتحفظ على الجهاز ده.', done: 'تمام',
    install: 'نزّل التطبيق على موبايلك', installBtn: 'تثبيت', iosHint: 'من زرار المشاركة اختار «Add to Home Screen»',
    offline: 'مفيش نت دلوقتي', switchTeam: 'التيم', footer: 'تمام · by Mohamed Tony · MT Bokra',
  },
  en: {
    app: 'Tamam', by: 'by Mohamed Tony · MT Bokra', lang: 'ع', signout: 'Sign out',
    heroTitle: 'Your team’s task board, in your pocket', heroLead: 'Create a team, send your team leaders a link, and follow daily and weekly tasks from your phone.',
    f1: 'Daily, weekly and dated tasks', f2: 'Each leader sees only their own tasks, the manager sees all', f3: 'Team chat plus a private chat with each leader',
    signup: 'Create account', signin: 'Sign in', name: 'Your name', email: 'Email', password: 'Password (8+ characters)',
    haveAcc: 'Already have an account?', noAcc: 'New here?', wait: 'One moment…',
    invitedTo: (t, m) => `${m} invited you to join “${t}”`, badInvite: 'This invite link no longer works. Ask your manager for a new one.',
    eBadEmail: 'Enter a valid email', eShort: 'Password needs 8 or more characters', eName: 'Enter your name', eExists: 'This email already has an account, sign in instead', eLogin: 'Wrong email or password', eGeneric: 'Something went wrong, try again',
    newTeam: 'Create your team', newTeamLead: 'Pick a team name. Then you get a link to send to your leaders.', teamName: 'Team name', yourName: 'Your name as the team sees it', create: 'Create team',
    demoTitle: 'Try it first, no account needed', demoMgr: 'Try as manager', demoLdr: 'Try as team leader',
    gm: 'Good morning', ga: 'Good afternoon', ge: 'Good evening',
    leftToday: n => n ? `${n} left today` : 'All done today', teamToday: 'Here is your team today',
    sToday: 'Today', sWeek: 'This week', sLate: 'Late', sLeaders: 'Leaders', sDone: 'Done today',
    needsYou: 'Needs you', dueSoon: n => `${n} due soon`, nLate: n => `${n} late`, teamLate: n => `${n} late tasks across the team`,
    secToday: 'Today', secWeek: 'This week', secOnce: 'Dated tasks', ofDone: (d, t) => `${d} of ${t} done`,
    dragHint: 'Drag ⋮⋮ to reorder', allClear: 'Everything for today is done. Tamam!',
    daily: 'Daily', weekly: 'Weekly', once: 'One-off', own: 'Added by them',
    late: d => `Was due ${d}`, dueToday: 'Due today', dueTmrw: 'Due tomorrow', dueOn: d => `Due ${d}`,
    noTasks: 'No tasks here yet', addPh: 'Add a task…', add: 'Add', forWho: 'For', allLeaders: 'All leaders', due: 'Due',
    noLeaders: 'No leaders in the team yet. Open “Team” below and send the invite link.', today: 'Today', week: 'Week',
    nToday: 'Today', nWeek: 'This week', nCheckin: 'Check-in', nTeam: 'Team', nReviews: 'Reviews', nDeleted: 'Deleted',
    inviteTitle: 'Invite link', inviteLead: 'Send this link to your leaders. Anyone who opens it and signs up joins as a leader.',
    copy: 'Copy', share: 'Share', whatsapp: 'WhatsApp', newLink: 'New link', newLinkQ: 'The old link will stop working. Continue?', copied: 'Copied',
    members: 'Team members', manager: 'Manager', leader: 'Leader', remove: 'Remove', removeQ: n => `Remove ${n} from the team?`, rename: 'Team name', save: 'Save', saved: 'Saved',
    rvTitle: 'Manager reviews', rvLead: 'Things you check on each leader, ticked when done.', rvText: 'What will you review?', noRv: 'No reviews yet',
    delTitle: 'Deleted by leaders', delLead: 'Any task someone deletes lands here, and you can restore it.', noDel: 'Nothing deleted', restore: 'Restore', deletedBy: (n, w) => `Deleted by ${n} · ${w}`, restored: 'Restored',
    delQ: 'Delete this task?', delDone: 'Deleted. Your manager can restore it.', delDoneMgr: 'Deleted, it is in the Deleted tab',
    mgrChecked: 'Your manager checked', cheers: ['Nice one!', 'Done and dusted.', 'Another one down.', 'Yalla, next!'],
    ciTitle: 'Today’s check-in', ciMood: 'How is today going?', ciWin: 'Best thing you did', ciBlock: 'Anything blocking you?', ciSaved: 'Sent to your manager',
    chat: 'Chat', chatSub: 'The whole team, or private with your manager', room: 'Whole team', roomMgr: 'Manager (private)', typeMsg: 'Write a message…', send: 'Send', noMsgs: 'No messages here yet',
    theme: 'Make it yours', colour: 'Colour', mode: 'Mode', field: 'Field green', nile: 'Nile blue', blue: 'Deep blue', day: 'Day', night: 'Night', auto: 'Auto',
    themeHint: 'Auto follows your phone’s day or night setting. Your choice is saved on this device.', done: 'Done',
    install: 'Install the app on your phone', installBtn: 'Install', iosHint: 'Tap Share, then “Add to Home Screen”',
    offline: 'You are offline', switchTeam: 'Team', footer: 'Tamam · by Mohamed Tony · MT Bokra',
  }
};
let LANG = localStorage.getItem('tb-lang') || 'ar';
const t = (k, ...a) => { const v = T[LANG][k] ?? T.en[k] ?? k; return typeof v === 'function' ? v(...a) : v; };
const locale = () => (LANG === 'ar' ? 'ar-EG' : 'en-GB');
function applyLang() {
  document.documentElement.lang = LANG; document.documentElement.dir = LANG === 'ar' ? 'rtl' : 'ltr';
  document.title = t('app') + ' · MT Bokra';
}
applyLang();

/* ---------------- theme (same palettes as the original board) ---------------- */
const THEME = { pal: 'field', mode: 'auto' };
try { const x = JSON.parse(localStorage.getItem('tamam_theme') || '{}'); if (['field', 'nile', 'blue'].includes(x.pal)) THEME.pal = x.pal; if (['day', 'night', 'auto'].includes(x.mode)) THEME.mode = x.mode; } catch (e) {}
const MQ = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
function applyTheme() {
  const r = document.documentElement; r.dataset.pal = THEME.pal;
  r.dataset.dark = THEME.mode === 'night' || (THEME.mode === 'auto' && MQ && MQ.matches) ? '1' : '0';
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = getComputedStyle(r).getPropertyValue('--hd').trim();
}
if (MQ && MQ.addEventListener) MQ.addEventListener('change', applyTheme);
applyTheme();
const PALS = [['field', '#1d5c43'], ['nile', '#0b5c73'], ['blue', '#1e3a8a']];
function openTheme() {
  const el = document.createElement('div'); el.className = 'tsheet';
  const draw = () => { el.innerHTML = `<div class="in" role="dialog" aria-label="${t('theme')}"><h3>${t('theme')}</h3>
    <div class="lab">${t('colour')}</div><div class="opts">${PALS.map(([k, c]) => `<button data-pal="${k}" class="${THEME.pal === k ? 'on' : ''}"><i class="sw" style="background:${c}"></i>${t(k)}</button>`).join('')}</div>
    <div class="lab">${t('mode')}</div><div class="opts">${['day', 'night', 'auto'].map(k => `<button data-mode="${k}" class="${THEME.mode === k ? 'on' : ''}">${t(k)}</button>`).join('')}</div>
    <div class="hint" style="margin-top:10px">${t('themeHint')}</div>
    <button class="btn done" id="tdone">${t('done')}</button></div>`; };
  draw(); document.body.appendChild(el);
  el.onclick = e => {
    if (e.target === el || e.target.id === 'tdone') return el.remove();
    const p = e.target.closest('[data-pal]'), m = e.target.closest('[data-mode]');
    if (p) THEME.pal = p.dataset.pal; if (m) THEME.mode = m.dataset.mode;
    if (p || m) { try { localStorage.setItem('tamam_theme', JSON.stringify(THEME)); } catch (_) {} applyTheme(); draw(); }
  };
}

/* ---------------- helpers ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => ymd(new Date());
const addDays = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return ymd(d); };
const weekStart = () => { const d = new Date(); d.setDate(d.getDate() - d.getDay()); return ymd(d); };
const periodOf = tk => tk.type === 'daily' ? 'd' + today() : tk.type === 'weekly' ? 'w' + weekStart() : 'once';
const initials = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const shortDate = s => new Date(s + 'T12:00:00').toLocaleDateString(locale(), { day: 'numeric', month: 'short' });
const ago = iso => new Date(iso).toLocaleString(locale(), { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const timeOnly = iso => new Date(iso).toLocaleTimeString(locale(), { hour: 'numeric', minute: '2-digit' });
const greeting = () => { const h = new Date().getHours(); return h < 12 ? t('gm') : h < 17 ? t('ga') : t('ge'); };
const ICON = {
  tick: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/></svg>',
  grip: '<svg viewBox="0 0 12 18"><circle cx="3" cy="3" r="1.6"/><circle cx="9" cy="3" r="1.6"/><circle cx="3" cy="9" r="1.6"/><circle cx="9" cy="9" r="1.6"/><circle cx="3" cy="15" r="1.6"/><circle cx="9" cy="15" r="1.6"/></svg>',
  theme: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor"/></svg>',
  chat: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>',
  today: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
  week: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  checkin: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5s1.2 1.5 3.5 1.5 3.5-1.5 3.5-1.5M9 9.5h.01M15 9.5h.01"/>',
  team: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5M16 4.5a3.5 3.5 0 0 1 0 7M18 15c2 .6 3.2 2.2 3.5 5"/>',
  reviews: '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>',
  deleted: '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/>',
};
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove('show'), 2400); }
function fail(e) { console.error(e); toast(e?.message && !/fetch/i.test(e.message) ? e.message : t('eGeneric')); }

/* ---------------- state ---------------- */
const S = { user: null, teams: [], teamId: null, me: null, team: null, members: [], tasks: [], comps: [], reviews: [], ticks: [], checkins: [], tab: null, sel: null, room: 'team', msgs: [], unread: {}, chan: null, chatOpen: false };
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
  if (!S.user) return renderAuth('signup');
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
  S.tab = 'today'; S.sel = null; S.room = 'team'; S.unread = {}; S.chatOpen = false;
  await loadData();
  subscribe();
  renderBoard();
}
async function loadData() {
  const tid = S.teamId, per = ['d' + today(), 'w' + weekStart(), 'once'];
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
    if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return softRefresh();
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
function toggleLang(after) { LANG = LANG === 'ar' ? 'en' : 'ar'; localStorage.setItem('tb-lang', LANG); applyLang(); after(); }
const brandBar = right => `<div class="brand"><div><div class="name">${t('app')}</div><span class="by">${t('by')}</span></div><div class="right">${right}</div></div>`;
const themeBtn = `<button class="tbtn" data-theme aria-label="${t('theme')}">${ICON.theme}</button>`;
function wireTop(root, rerender) {
  root.querySelectorAll('[data-theme]').forEach(b => b.onclick = openTheme);
  root.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => toggleLang(rerender));
  root.querySelectorAll('[data-out]').forEach(b => b.onclick = signOut);
}

/* ---------------- auth screens ---------------- */
async function renderAuth(mode) {
  document.body.classList.remove('lv');
  const code = pendingJoin();
  let inv = null;
  if (code) { const { data } = await sb.rpc('team_by_code', { p_code: code }); inv = data?.[0] || null; if (!inv) localStorage.removeItem('tb-join'); }
  const su = mode === 'signup';
  $('#app').innerHTML = `
  <header class="hero tall">
    ${brandBar(`${themeBtn}<button class="tbtn" data-lang>${t('lang')}</button>`)}
    <div class="hello"><div>
      ${inv ? `<h1>${t('app')}</h1><div class="invite">${esc(t('invitedTo', inv.team_name, inv.manager_name))}</div>` : code ? `<div class="invite">${t('badInvite')}</div>` : `
      <h1>${t('heroTitle')}</h1><p>${t('heroLead')}</p>
      <div class="feat"><div><i>✓</i>${t('f1')}</div><div><i>✓</i>${t('f2')}</div><div><i>✓</i>${t('f3')}</div></div>`}
    </div></div>
  </header>
  <div class="authwrap">
    <form id="af" class="card" style="margin-top:0" novalidate>
      <h2>${su ? t('signup') : t('signin')}</h2>
      ${su ? `<label class="field"><span>${t('name')}</span><input class="input" name="name" autocomplete="name" maxlength="60" required></label>` : ''}
      <label class="field"><span>${t('email')}</span><input class="input" name="email" type="email" autocomplete="email" dir="ltr" required></label>
      <label class="field"><span>${t('password')}</span><input class="input" name="password" type="password" autocomplete="${su ? 'new-password' : 'current-password'}" dir="ltr" minlength="8" required></label>
      <div class="err" id="aerr"></div>
      <button class="btn wide" id="ab">${su ? t('signup') : t('signin')}</button>
      <div class="switch">${su ? t('haveAcc') : t('noAcc')} <button type="button" class="link" id="sw">${su ? t('signin') : t('signup')}</button></div>
    </form>
    ${code ? '' : `<div class="card"><h2>${t('demoTitle')}</h2><div class="addrow" style="margin-top:6px"><button class="btn ghost" style="flex:1" data-demo="mgr">${t('demoMgr')}</button><button class="btn ghost" style="flex:1" data-demo="ldr">${t('demoLdr')}</button></div></div>`}
    <footer>${t('footer')}</footer>
  </div>`;
  wireTop($('#app'), () => renderAuth(mode));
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
    const er = $('#aerr'), b = $('#ab'), reset = () => { b.disabled = false; b.textContent = su ? t('signup') : t('signin'); };
    er.textContent = '';
    if (su && !name) return er.textContent = t('eName');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return er.textContent = t('eBadEmail');
    if (pw.length < 8) return er.textContent = t('eShort');
    b.disabled = true; b.textContent = t('wait');
    try {
      if (su) {
        const r = await fetch(SB_URL + '/functions/v1/signup', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SB_KEY }, body: JSON.stringify({ email, password: pw, name }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) { er.textContent = j.error === 'exists' ? t('eExists') : j.error === 'bad_email' ? t('eBadEmail') : j.error === 'short_password' ? t('eShort') : t('eGeneric'); return reset(); }
      }
      const { data, error } = await sb.auth.signInWithPassword({ email, password: pw });
      if (error) { er.textContent = t('eLogin'); return reset(); }
      S.user = data.user;
      try { await afterLogin(); } catch (x) { fail(x); }
    } catch (x) { console.error(x); er.textContent = t('eGeneric'); reset(); }
  };
}
function renderCreateTeam() {
  document.body.classList.remove('lv');
  const nm = S.user.user_metadata?.name || '';
  $('#app').innerHTML = `
  <header class="hero tall">${brandBar(`${themeBtn}<button class="tbtn" data-out>${t('signout')}</button>`)}
    <div class="hello"><div><h1>${t('newTeam')}</h1><p>${t('newTeamLead')}</p></div></div></header>
  <div class="authwrap"><form id="cf" class="card" style="margin-top:0" novalidate>
    <label class="field"><span>${t('teamName')}</span><input class="input" name="team" maxlength="80" required></label>
    <label class="field"><span>${t('yourName')}</span><input class="input" name="me" maxlength="60" value="${esc(nm)}" required></label>
    <div class="err" id="cerr"></div>
    <button class="btn wide" id="cb">${t('create')}</button>
  </form></div>`;
  wireTop($('#app'), renderCreateTeam);
  $('#cf').onsubmit = async e => {
    e.preventDefault();
    const fd = new FormData(e.target), team = String(fd.get('team')).trim(), me = String(fd.get('me')).trim();
    if (!team || !me) return $('#cerr').textContent = t('eName');
    $('#cb').disabled = true;
    const { data, error } = await sb.rpc('create_team', { p_name: team, p_display_name: me });
    if (error) { $('#cb').disabled = false; return $('#cerr').textContent = error.message; }
    await loadTeams(); S.teamId = data; await openTeam(); S.tab = 'team'; renderMain();
  };
}
async function signOut() { if (S.chan) sb.removeChannel(S.chan); await sb.auth.signOut(); localStorage.removeItem('tb-team'); location.reload(); }

/* ---------------- task maths ---------------- */
const live = () => S.tasks.filter(x => !x.deleted_at);
const compOf = tk => S.comps.find(c => c.task_id === tk.id && c.period === periodOf(tk));
const isDone = tk => !!compOf(tk);
const isLate = tk => tk.type === 'once' && tk.due && tk.due < today() && !isDone(tk);
const isSoon = tk => tk.type === 'once' && tk.due && tk.due >= today() && tk.due <= addDays(today(), 1) && !isDone(tk);
const openNow = tk => tk.type !== 'once' || !isDone(tk) || (compOf(tk)?.done_at || '').slice(0, 10) === today();
const sortT = l => l.slice().sort((a, b) => a.sort_order - b.sort_order);
const todayList = l => sortT(l.filter(x => (x.type === 'daily' || x.type === 'once') && openNow(x)));
const weekList = l => sortT(l.filter(x => x.type === 'weekly'));
const cnt = l => ({ done: l.filter(isDone).length, total: l.length });
const pctOf = c => c.total ? Math.round(c.done / c.total * 100) : 0;

/* ---------------- board shell ---------------- */
function tabsFor() {
  return isMgr() ? [['today', 'nToday', 'today'], ['team', 'nTeam', 'team'], ['reviews', 'nReviews', 'reviews'], ['deleted', 'nDeleted', 'deleted']]
    : [['today', 'nToday', 'today'], ['week', 'nWeek', 'week'], ['checkin', 'nCheckin', 'checkin']];
}
function renderBoard() {
  document.body.classList.add('lv');
  $('#app').innerHTML = `<header class="hero" id="hero"></header><div class="stats" id="stats"></div><main id="main"></main>
    <nav class="bnav" id="bnav"></nav><button class="chfab" id="chfab" aria-label="${t('chat')}">${ICON.chat}<span class="chb" id="chb" hidden></span></button>`;
  $('#chfab').onclick = openChat;
  renderMain();
}
function renderHero() {
  const multi = S.teams.length > 1;
  let sub;
  if (isMgr()) sub = t('teamToday');
  else { const c = cnt(todayList(live().filter(x => x.assignee === S.user.id))); sub = t('leftToday', c.total - c.done); }
  const dateLine = new Date().toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' });
  $('#hero').innerHTML = `${brandBar(`${themeBtn}<button class="tbtn" data-lang>${t('lang')}</button><button class="tbtn" data-out>${t('signout')}</button>`)}
    <div class="hello"><div style="min-width:0">
      ${multi ? `<select class="teamsel" id="ts" aria-label="${t('switchTeam')}">${S.teams.map(x => `<option value="${x.team_id}" ${x.team_id === S.teamId ? 'selected' : ''}>${esc(x.teams.name)}</option>`).join('')}</select>` : ''}
      <h1>${esc(greeting())}، ${esc(S.me.display_name)}</h1><p>${esc(dateLine)} · ${esc(sub)}</p></div>
      ${multi ? '' : `<div class="streak"><i></i>${esc(S.team?.name || '')}</div>`}</div>`;
  if (LANG === 'en') $('#hero h1').textContent = `${greeting()}, ${S.me.display_name}`;
  wireTop($('#hero'), renderBoard);
  if (multi) $('#ts').onchange = async e => { S.teamId = e.target.value; await openTeam(); };
}
function statTile(key, val, lbl, pct) {
  return `<button class="stat ${S.tab === key ? 'on' : ''}" data-go="${key}"><div class="val">${val}</div><div class="lbl">${lbl}</div>${pct == null ? '' : `<div class="tr"><i style="width:${pct}%"></i></div>`}</button>`;
}
function renderStats() {
  let h;
  if (isMgr()) {
    const L = leaders(), all = live().filter(x => L.some(l => l.user_id === x.assignee));
    const c = cnt(todayList(all)), late = all.filter(isLate).length;
    h = statTile('today', pctOf(c) + '%', t('sDone'), pctOf(c)) + statTile('team', L.length, t('sLeaders'), null) + statTile('late', late, t('sLate'), null);
  } else {
    const mine = live().filter(x => x.assignee === S.user.id), a = cnt(todayList(mine)), w = cnt(weekList(mine)), late = mine.filter(isLate).length;
    h = statTile('today', `${a.done}/${a.total}`, t('sToday'), pctOf(a)) + statTile('week', `${w.done}/${w.total}`, t('sWeek'), pctOf(w)) + statTile('late', late, t('sLate'), null);
  }
  $('#stats').innerHTML = h;
  $('#stats').querySelectorAll('[data-go]').forEach(b => b.onclick = () => { S.tab = b.dataset.go === 'late' ? 'today' : b.dataset.go; renderMain(); });
}
function renderNav() {
  $('#bnav').innerHTML = `<div class="in">${tabsFor().map(([k, l, ic]) => `<button class="${S.tab === k ? 'on' : ''}" data-tab="${k}"><svg viewBox="0 0 24 24">${ICON[ic]}</svg>${t(l)}</button>`).join('')}</div>`;
  $('#bnav').querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { S.tab = b.dataset.tab; renderMain(); scrollTo(0, 0); });
  const n = Object.values(S.unread).filter(Boolean).length, chb = $('#chb');
  if (chb) { chb.hidden = !n; chb.textContent = n; }
}
function renderMain() {
  if (!$('#main')) return;
  renderHero(); renderStats(); renderNav();
  const views = { today: isMgr() ? vMgrToday : vToday, week: vWeek, checkin: vCheckin, team: vTeam, reviews: vReviews, deleted: vDeleted };
  (views[S.tab] || views.today)($('#main'));
}

/* ---------------- task UI ---------------- */
function dueChip(tk) {
  if (tk.type !== 'once' || !tk.due) return '';
  if (isDone(tk)) return `<span class="chip">${esc(t('dueOn', shortDate(tk.due)))}</span>`;
  if (tk.due < today()) return `<span class="chip late">${esc(t('late', shortDate(tk.due)))}</span>`;
  if (tk.due === today()) return `<span class="chip today">${t('dueToday')}</span>`;
  if (tk.due === addDays(today(), 1)) return `<span class="chip due">${t('dueTmrw')}</span>`;
  return `<span class="chip">${esc(t('dueOn', shortDate(tk.due)))}</span>`;
}
function taskRow(tk) {
  const d = isDone(tk), own = isMgr() && tk.created_by === tk.assignee;
  const cls = d ? 'done' : isLate(tk) ? 'late' : isSoon(tk) ? 'due' : '';
  return `<div class="task ${cls}" data-id="${tk.id}">
    <button class="check" data-tick="${tk.id}" aria-label="${esc(tk.title)}" aria-pressed="${d}">${ICON.tick}</button>
    <div class="t-body"><div class="t-title">${esc(tk.title)}</div>
      <div class="t-meta"><span class="chip">${t(tk.type)}</span>${dueChip(tk)}${own ? `<span class="chip own">${t('own')}</span>` : ''}</div></div>
    <span class="grip" aria-label="reorder">${ICON.grip}</span>
    <button class="x" data-del="${tk.id}" aria-label="delete">${ICON.trash}</button>
  </div>`;
}
function section(title, list, empty = true) {
  if (!list.length && !empty) return '';
  const c = cnt(list);
  return `<div class="sec-head"><h2>${title}</h2><span class="meta">${list.length ? t('ofDone', c.done, c.total) : ''}</span></div>
    ${list.length ? `<div class="list">${list.map(taskRow).join('')}</div>` : `<div class="empty">${t('noTasks')}</div>`}`;
}
function wireTasks(root) {
  root.querySelectorAll('[data-tick]').forEach(b => b.onclick = () => toggleTask(b.dataset.tick));
  root.querySelectorAll('[data-del]').forEach(b => b.onclick = () => delTask(b.dataset.del));
  root.querySelectorAll('.list').forEach(enableDrag);
}
async function toggleTask(id) {
  const tk = S.tasks.find(x => x.id === id); if (!tk) return;
  const per = periodOf(tk), was = isDone(tk);
  if (was) S.comps = S.comps.filter(c => !(c.task_id === id && c.period === per));
  else S.comps.push({ task_id: id, period: per, done_by: S.user.id, done_at: new Date().toISOString() });
  renderMain();
  if (!was) { const el = document.querySelector(`.task[data-id="${id}"]`); if (el) el.classList.add('pop'); const ch = t('cheers'); toast(ch[Math.floor(Math.random() * ch.length)]); }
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
  list.querySelectorAll('.grip').forEach(h => h.addEventListener('pointerdown', e => {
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
function addForm(forMgr, preset, defType = 'daily') {
  const who = forMgr ? `<select class="input" name="who" aria-label="${t('forWho')}" style="flex:1 1 130px"><option value="all">${t('allLeaders')}</option>${leaders().map(l => `<option value="${l.user_id}" ${preset === l.user_id ? 'selected' : ''}>${esc(l.display_name)}</option>`).join('')}</select>` : '';
  return `<form class="card af" novalidate data-type="${defType}">
    <div class="addrow"><input class="input" name="title" maxlength="300" placeholder="${t('addPh')}" required><button class="btn">${t('add')}</button></div>
    <div class="addrow" style="margin-top:8px">${who}<div class="seg" style="flex:2 1 220px">${['daily', 'weekly', 'once'].map(x => `<button type="button" data-ty="${x}" class="${x === defType ? 'on' : ''}">${t(x)}</button>`).join('')}</div></div>
    <label class="field due" style="display:${defType === 'once' ? 'flex' : 'none'}"><span>${t('due')}</span><input class="input" type="date" name="due"></label>
  </form>`;
}
function wireAdd(root) {
  root.querySelectorAll('form.af').forEach(f => {
    let ty = f.dataset.type;
    f.querySelectorAll('[data-ty]').forEach(b => b.onclick = () => { ty = b.dataset.ty; f.querySelectorAll('[data-ty]').forEach(x => x.classList.toggle('on', x === b)); f.querySelector('.due').style.display = ty === 'once' ? 'flex' : 'none'; });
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
function installBar() {
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone || localStorage.getItem('tb-noinstall')) return '';
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (!deferredPrompt && !ios) return '';
  return `<div class="installbar"><img src="icons/icon-192.png" width="30" height="30" style="border-radius:8px" alt=""><div style="flex:1"><b>${t('install')}</b>${ios ? `<div class="hint">${t('iosHint')}</div>` : ''}</div>${!ios ? `<button class="btn small" id="inst">${t('installBtn')}</button>` : ''}<button class="x" id="noinst" aria-label="close">✕</button></div>`;
}
function wireInstall(root) {
  const b = $('#inst', root); if (b) b.onclick = async () => { deferredPrompt?.prompt(); deferredPrompt = null; renderMain(); };
  const n = $('#noinst', root); if (n) n.onclick = () => { localStorage.setItem('tb-noinstall', '1'); renderMain(); };
}
function dueBar(list) {
  const soon = list.filter(isSoon).length, late = list.filter(isLate).length;
  if (!soon && !late) return '';
  return `<div class="duebar ${late && !soon ? 'bad' : ''}"><div>${t('needsYou')}: ${[soon ? t('dueSoon', soon) : '', late ? t('nLate', late) : ''].filter(Boolean).join('، ')}</div></div>`;
}

/* ---------------- leader views ---------------- */
function vToday(m) {
  const mine = live().filter(x => x.assignee === S.user.id), list = todayList(mine), c = cnt(list);
  const checked = S.reviews.filter(r => S.ticks.some(x => x.review_id === r.id && x.leader_id === S.user.id && x.period === rvPeriod(r)));
  m.innerHTML = installBar() + dueBar(mine) + section(t('secToday'), list) +
    (list.length ? `<div class="ordhint" style="margin-top:6px">${t('dragHint')}</div>` : '') +
    (c.total && c.done === c.total ? `<div class="allclear"><span style="font-size:22px">🎉</span>${t('allClear')}</div>` : '') +
    addForm(false, null, 'daily') +
    (checked.length ? `<div class="focus"><div class="fh">${t('mgrChecked')}</div>${checked.map(r => `<div class="fi">✓ ${esc(r.text)}</div>`).join('')}</div>` : '') +
    `<footer>${t('footer')}</footer>`;
  wireTasks(m); wireAdd(m); wireInstall(m);
}
function vWeek(m) {
  const mine = live().filter(x => x.assignee === S.user.id);
  m.innerHTML = section(t('secWeek'), weekList(mine)) + addForm(false, null, 'weekly') + `<footer>${t('footer')}</footer>`;
  wireTasks(m); wireAdd(m);
}
function vCheckin(m) {
  const ci = S.checkins.find(c => c.user_id === S.user.id) || {};
  const moods = ['😄', '🙂', '😐', '😕', '😫'];
  m.innerHTML = `<div class="sec-head"><h2>${t('ciTitle')}</h2></div><form class="card" id="cif" style="margin-top:0">
    <div class="field"><span>${t('ciMood')}</span><div class="mood">${moods.map(x => `<button type="button" data-md="${x}" class="${ci.mood === x ? 'on' : ''}">${x}</button>`).join('')}</div></div>
    <label class="field"><span>${t('ciWin')}</span><textarea class="input" name="win" maxlength="500">${esc(ci.win || '')}</textarea></label>
    <label class="field"><span>${t('ciBlock')}</span><textarea class="input" name="blocker" maxlength="500">${esc(ci.blocker || '')}</textarea></label>
    <button class="btn wide" style="margin-top:12px">${t('save')}</button></form>`;
  let mood = ci.mood || '';
  m.querySelectorAll('[data-md]').forEach(b => b.onclick = () => { mood = b.dataset.md; m.querySelectorAll('[data-md]').forEach(x => x.classList.toggle('on', x === b)); });
  $('#cif').onsubmit = async e => {
    e.preventDefault(); const fd = new FormData(e.target);
    const row = { team_id: S.teamId, user_id: S.user.id, day: today(), mood, win: String(fd.get('win')).trim(), blocker: String(fd.get('blocker')).trim(), updated_at: new Date().toISOString() };
    const { error } = await sb.from('checkins').upsert(row); if (error) return fail(error);
    S.checkins = S.checkins.filter(c => c.user_id !== S.user.id).concat(row); toast(t('ciSaved'));
  };
}

/* ---------------- manager views ---------------- */
function vMgrToday(m) {
  const L = leaders(), all = live().filter(x => L.some(l => l.user_id === x.assignee)), late = all.filter(isLate).length;
  if (!L.length) { m.innerHTML = `<div class="card">${t('noLeaders')}</div>`; return; }
  if (!S.sel || !L.some(l => l.user_id === S.sel)) S.sel = L[0].user_id;
  const sel = L.find(l => l.user_id === S.sel), mine = all.filter(x => x.assignee === sel.user_id);
  const td = todayList(mine), wk = weekList(mine), ct = cnt(td), cw = cnt(wk), ci = S.checkins.find(c => c.user_id === sel.user_id);
  m.innerHTML = installBar() + (late ? `<div class="duebar bad"><div>${t('needsYou')}: ${t('teamLate', late)}</div></div>` : '') +
    `<div class="grid5">${L.map(l => {
      const lm = all.filter(x => x.assignee === l.user_id), a = cnt(todayList(lm)), w = cnt(weekList(lm)), ll = lm.filter(isLate).length;
      return `<button class="lcard ${l.user_id === S.sel ? 'on' : ''}" style="--c:${esc(l.color)}" data-sel="${l.user_id}">
        <div class="top"><div class="av">${esc(initials(l.display_name))}</div><div style="min-width:0"><h3>${esc(l.display_name)}</h3><div class="sub">${ll ? esc(t('nLate', ll)) : esc(t('ofDone', a.done, a.total))}</div></div></div>
        <div class="bars"><div class="bar">${t('today')} ${a.done}/${a.total}<div class="track"><div class="fill" style="width:${pctOf(a)}%"></div></div></div>
        <div class="bar">${t('week')} ${w.done}/${w.total}<div class="track"><div class="fill" style="width:${pctOf(w)}%"></div></div></div></div></button>`;
    }).join('')}</div>
    <div class="card" style="--c:${esc(sel.color)}"><div class="lpanel-h"><div class="av">${esc(initials(sel.display_name))}</div><b style="flex:1">${esc(sel.display_name)}</b><span class="pill">${pctOf(ct)}%</span></div>
      ${ci && (ci.mood || ci.win) ? `<div class="ci">${esc(ci.mood)} ${ci.win ? esc(ci.win) : ''}</div>` : ''}${ci?.blocker ? `<div class="needs">⚠ ${esc(ci.blocker)}</div>` : ''}</div>` +
    section(t('secToday'), td) + section(t('secWeek'), wk, false) +
    addForm(true, sel.user_id, 'daily') + `<footer>${t('footer')}</footer>`;
  m.querySelectorAll('[data-sel]').forEach(b => b.onclick = () => { S.sel = b.dataset.sel; renderMain(); });
  wireTasks(m); wireAdd(m); wireInstall(m);
}
function inviteUrl() { return location.origin + location.pathname.replace(/index\.html$/, '') + '?join=' + (S.team?.invite_code || ''); }
function vTeam(m) {
  const url = inviteUrl(), msg = (LANG === 'ar' ? `انضم لتيم «${S.team.name}» على تطبيق تمام: ` : `Join “${S.team.name}” on Tamam: `) + url;
  m.innerHTML = `
    <div class="card"><h2>${t('inviteTitle')}</h2><p class="hint">${t('inviteLead')}</p>
      <div class="linkrow"><code>${esc(url)}</code>
        <button class="btn small" id="cp">${t('copy')}</button>
        ${navigator.share ? `<button class="btn small ghost" id="sh">${t('share')}</button>` : ''}
        <a class="btn small ghost" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${t('whatsapp')}</a>
        <button class="btn small ghost" id="nl">${t('newLink')}</button></div></div>
    <div class="card"><h2>${t('rename')}</h2><form class="addrow" id="rn"><input class="input" name="n" maxlength="80" value="${esc(S.team.name)}"><button class="btn">${t('save')}</button></form></div>
    <div class="card"><h2>${t('members')}</h2>
      ${S.members.filter(x => x.active).map(x => `<div class="mem"><div class="av" style="--c:${esc(x.color)}">${esc(initials(x.display_name))}</div>
        <b>${esc(x.display_name)}</b><span class="pill">${x.role === 'manager' ? t('manager') : t('leader')}</span>
        ${x.role === 'leader' ? `<button class="btn small ghost" data-rm="${x.user_id}">${t('remove')}</button>` : ''}</div>`).join('')}</div>
    <footer>${t('footer')}</footer>`;
  $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(url); toast(t('copied')); } catch { prompt('', url); } };
  if ($('#sh')) $('#sh').onclick = () => navigator.share({ title: t('app'), text: msg }).catch(() => {});
  $('#nl').onclick = async () => { if (!confirm(t('newLinkQ'))) return; const { data, error } = await sb.rpc('new_invite_code', { p_team: S.teamId }); if (error) return fail(error); S.team.invite_code = data; renderMain(); };
  $('#rn').onsubmit = async e => { e.preventDefault(); const n = String(new FormData(e.target).get('n')).trim(); if (!n) return; const { error } = await sb.from('teams').update({ name: n }).eq('id', S.teamId); if (error) return fail(error); S.team.name = n; S.me.teams.name = n; toast(t('saved')); renderMain(); };
  m.querySelectorAll('[data-rm]').forEach(b => b.onclick = async () => { if (!confirm(t('removeQ', memberName(b.dataset.rm)))) return; const { error } = await sb.from('members').update({ active: false }).eq('team_id', S.teamId).eq('user_id', b.dataset.rm); if (error) return fail(error); await loadData(); renderMain(); });
}
const rvPeriod = r => r.repeat === 'daily' ? 'd' + today() : r.repeat === 'weekly' ? 'w' + weekStart() : 'once';
function vReviews(m) {
  const L = leaders();
  m.innerHTML = `<div class="card"><h2>${t('rvTitle')}</h2><p class="hint">${t('rvLead')}</p>
    <form id="rf" style="margin-top:10px"><div class="addrow"><input class="input" name="text" maxlength="300" placeholder="${t('rvText')}"><button class="btn">${t('add')}</button></div>
      <div class="seg" style="margin-top:8px">${['daily', 'weekly', 'once'].map(x => `<button type="button" data-rp="${x}" class="${x === 'weekly' ? 'on' : ''}">${t(x)}</button>`).join('')}</div></form>
    ${S.reviews.length ? S.reviews.map(r => { const per = rvPeriod(r), on = l => S.ticks.some(x => x.review_id === r.id && x.leader_id === l && x.period === per), all = L.length && L.every(l => on(l.user_id));
      return `<div class="rrow ${all ? 'alldone' : ''}"><div class="rhead"><span class="rt">${esc(r.text)}</span><span class="pill">${t(r.repeat)}</span><button class="x" data-rrm="${r.id}" aria-label="remove">${ICON.trash}</button></div>
      <div class="chips">${L.map(l => `<button class="chipbtn ${on(l.user_id) ? 'on' : ''}" style="--c:${esc(l.color)}" data-rt="${r.id}" data-l="${l.user_id}">${on(l.user_id) ? '✓ ' : ''}${esc(l.display_name)}</button>`).join('')}</div></div>`; }).join('') : `<div class="empty" style="margin-top:10px">${t('noRv')}</div>`}</div>
    <footer>${t('footer')}</footer>`;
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
  m.innerHTML = `<div class="card"><h2>${t('delTitle')}</h2><p class="hint">${t('delLead')}</p>
    ${d.length ? d.map(x => `<div class="drow"><div class="t-body"><div class="t-title">${esc(x.title)}</div><div class="hint"><span class="chip">${t(x.type)}</span> ${esc(memberName(x.assignee))} · ${esc(t('deletedBy', memberName(x.deleted_by), ago(x.deleted_at)))}</div></div>
      <button class="btn small ghost" data-rs="${x.id}">${t('restore')}</button></div>`).join('') : `<div class="empty" style="margin-top:10px">${t('noDel')}</div>`}</div>
    <footer>${t('footer')}</footer>`;
  m.querySelectorAll('[data-rs]').forEach(b => b.onclick = async () => { const { error } = await sb.rpc('restore_task', { p_id: b.dataset.rs }); if (error) return fail(error); const tk = S.tasks.find(x => x.id === b.dataset.rs); tk.deleted_at = null; tk.deleted_by = null; toast(t('restored')); renderMain(); });
}

/* ---------------- chat (button + full panel, like the original) ---------------- */
function rooms() { return isMgr() ? [['team', t('room')], ...leaders().map(l => ['dm:' + l.user_id, l.display_name])] : [['team', t('room')], ['dm:' + S.user.id, t('roomMgr')]]; }
async function loadMsgs() {
  const { data, error } = await sb.from('messages').select('*').eq('team_id', S.teamId).eq('room', S.room).order('created_at', { ascending: false }).limit(100);
  if (error) return fail(error);
  S.msgs = (data || []).reverse(); S.unread[S.room] = false;
}
async function openChat() {
  S.chatOpen = true;
  let el = $('#chat'); if (!el) { el = document.createElement('div'); el.id = 'chat'; el.className = 'chpanel'; document.body.appendChild(el); }
  el.innerHTML = `<div class="chhead"><div><b>${t('chat')}</b><span class="chsub">${esc(S.team?.name || '')}</span></div><button class="chx" id="chx" aria-label="close">✕</button></div>
    <div class="chrooms" id="chrooms"></div><div class="chlist" id="msgs"></div>
    <form class="chsend" id="cmp"><textarea name="b" rows="1" maxlength="2000" placeholder="${t('typeMsg')}"></textarea><button class="btn">${t('send')}</button></form>`;
  $('#chx').onclick = () => { S.chatOpen = false; el.remove(); renderNav(); };
  const ta = el.querySelector('textarea');
  ta.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#cmp').requestSubmit(); } };
  $('#cmp').onsubmit = async e => {
    e.preventDefault(); const body = ta.value.trim(); if (!body) return; ta.value = '';
    const { data, error } = await sb.from('messages').insert({ team_id: S.teamId, room: S.room, sender: S.user.id, body }).select().single();
    if (error) { ta.value = body; return fail(error); }
    if (!S.msgs.some(x => x.id === data.id)) { S.msgs.push(data); drawMsgs(); }
  };
  await loadMsgs(); drawRooms(); drawMsgs(); renderNav();
}
function drawRooms() {
  const box = $('#chrooms'); if (!box) return;
  box.innerHTML = rooms().map(([k, l]) => `<button data-room="${k}" class="${S.room === k ? 'on' : ''}">${esc(l)}${S.unread[k] ? '<span class="n"></span>' : ''}</button>`).join('');
  box.querySelectorAll('[data-room]').forEach(b => b.onclick = async () => { S.room = b.dataset.room; await loadMsgs(); drawRooms(); drawMsgs(); renderNav(); });
}
function drawMsgs() {
  const box = $('#msgs'); if (!box) return;
  box.innerHTML = S.msgs.length ? S.msgs.map(x => `<div class="chmsg ${x.sender === S.user.id ? 'me' : ''}">${x.sender !== S.user.id ? `<div class="who">${esc(memberName(x.sender))}</div>` : ''}<div class="tx">${esc(x.body)}</div><div class="tm">${timeOnly(x.created_at)}</div></div>`).join('') : `<div class="chempty">${t('noMsgs')}</div>`;
  box.scrollTop = box.scrollHeight;
}
function onMsg(x) {
  if (S.chatOpen && x.room === S.room) { if (!S.msgs.some(y => y.id === x.id)) { S.msgs.push(x); drawMsgs(); } return; }
  if (x.sender !== S.user.id) { S.unread[x.room] = true; drawRooms(); if ($('#bnav')) renderNav(); }
}

/* ---------------- PWA ---------------- */
let deferredPrompt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; if ($('#main') && S.tab === 'today') renderMain(); });
addEventListener('offline', () => toast(t('offline')));
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
sb.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_OUT' && S.user) location.reload(); });

boot().catch(e => { console.error(e); $('#app').innerHTML = `<div class="loader"><div><p class="err">${esc(t('eGeneric'))}</p><button class="btn" onclick="location.reload()">↻</button></div></div>`; });
