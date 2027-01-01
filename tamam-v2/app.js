// Tamam (تمام) · by Mohamed Tony · MT Bokra
// Multi-team task board: a manager signs up, creates a team, invites team leaders with a link.
// v2: swipe to delete or finish, hold to reorder, stars, streaks, 7-day trend, instant start from cache.
// Look and feel follow the original leaders' board (green header, stats strip, task cards, bottom bar, chat button).
const { createClient } = window.supabase; // vendor/supabase.js (same-origin, cached for offline)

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
    sent: 'اتبعتت', seen: 'اتشافت', seenBy: n => `شافها ${n}`,
    nTasks: 'المهام', markDone: 'خلصت', undoDone: 'رجّعها', del: 'امسح', undo: 'تراجع', star: 'مهمة مهمة',
    swipeHint: 'اسحب المهمة يمين لما تخلص، شمال عشان تتمسح، ودوس عليها شوية عشان ترتبها',
    streak: n => `${n} يوم ورا بعض`, trend: 'آخر 7 أيام', suggest: 'اقتراحات سريعة',
    tpl: ['راجع الكيو أول الشيفت', 'ابعت ملخص آخر الشيفت', 'كوتشينج لـ 2 إيجنت', '1:1 مع كل إيجنت', 'حدّث شيت الحضور'],
    gm: 'صباح الخير', ga: 'مساء الخير', ge: 'مساء الخير',
    leftToday: n => n ? `باقي ${n} النهارده` : 'خلصت كل حاجة النهارده', teamToday: 'دي صورة التيم النهارده',
    sToday: 'النهارده', sWeek: 'الأسبوع ده', sLate: 'متأخر', sLeaders: 'في التيم', sDone: 'خلصان النهارده',
    needsYou: 'محتاجك', dueSoon: n => `${n} قرّب ميعاده`, nLate: n => `${n} متأخر`, teamLate: n => `في التيم ${n} مهمة متأخرة`,
    secToday: 'النهارده', secWeek: 'الأسبوع ده', secOnce: 'مهام بميعاد', ofDone: (d, t) => `${d} من ${t} خلصانين`,
    dragHint: 'اسحب من ⋮⋮ عشان ترتب', allClear: 'خلصت كل مهام النهارده. تمام!',
    daily: 'يومي', weekly: 'أسبوعي', once: 'مرة واحدة', own: 'ضافها بنفسه',
    late: d => `متأخر · ${d}`, dueToday: 'ميعادها النهارده', dueTmrw: 'ميعادها بكرة', dueOn: d => `ميعادها ${d}`,
    noTasks: 'مفيش مهام هنا لسه', addPh: 'ضيف مهمة…', add: 'ضيف', forWho: 'لمين', allLeaders: 'كل الليدرز', due: 'الميعاد',
    noLeaders: 'لسه مفيش ليدرز في التيم. افتح «التيم» من تحت وابعت لينك الدعوة.', today: 'النهارده', week: 'الأسبوع',
    nToday: 'النهارده', nWeek: 'الأسبوع', nCheckin: 'تشيك إن', nTeam: 'التيم', nReviews: 'المراجعات', nDeleted: 'المحذوفات',
    inviteTitle: 'لينك الدعوة', inviteLead: 'ابعت اللينك ده للتيم. اللي يفتحه يعمل حساب ويختار دوره: تيم ليدر أو عضو، وقسمه.',
    copy: 'انسخ', share: 'شير', whatsapp: 'واتساب', newLink: 'لينك جديد', newLinkQ: 'اللينك القديم هيبطل يشتغل. متأكد؟', copied: 'اتنسخ',
    members: 'أعضاء التيم', manager: 'مدير', leader: 'ليدر', remove: 'شيل', removeQ: n => `تشيل ${n} من التيم؟`, rename: 'اسم التيم', save: 'احفظ', saved: 'اتحفظ',
    rvTitle: 'مراجعات المدير', rvLead: 'حاجات بتراجعها على كل ليدر، وتعلّم عليها لما تتعمل.', rvText: 'هتراجع إيه؟', noRv: 'مفيش مراجعات لسه',
    delTitle: 'اتشالت من الليدرز', delLead: 'أي مهمة حد يمسحها بتيجي هنا، وتقدر ترجّعها.', noDel: 'مفيش حاجة اتمسحت', restore: 'رجّعها', deletedBy: (n, w) => `مسحها ${n} · ${w}`, restored: 'رجعت',
    delQ: 'تمسح المهمة دي؟', delDone: 'اتمسحت. المدير يقدر يرجعها.', delDoneMgr: 'اتمسحت، تلاقيها في المحذوفات',
    mgrChecked: 'المدير راجع معاك', cheers: ['تمام!', 'برافو، كمّل', 'واحدة كمان خلصت', 'يلا اللي بعدها', 'عاش يا بطل', 'شغل نضيف'], starWeek: 'نجم الأسبوع', mile: n => `${n} أيام ورا بعض خلصت كل مهامك. إنت نار!`,
    ciTitle: 'تشيك إن النهارده', ciMood: 'عامل إيه النهارده؟', ciWin: 'أحسن حاجة عملتها', ciBlock: 'في حاجة موقفاك؟', ciSaved: 'اتبعت للمدير',
    chat: 'الشات', chatSub: 'التيم كله، أو خاص بينك وبين المدير', room: 'التيم كله', roomMgr: 'المدير (خاص)', typeMsg: 'اكتب رسالة…', send: 'ابعت', noMsgs: 'لسه مفيش رسايل هنا',
    theme: 'خليها على ذوقك', colour: 'اللون', mode: 'الوضع', field: 'أخضر', nile: 'نيلي', blue: 'أزرق', day: 'نهار', night: 'ليل', auto: 'تلقائي',
    themeHint: 'التلقائي بيمشي مع إعداد الموبايل. اختيارك بيتحفظ على الجهاز ده.', done: 'تمام',
    install: 'نزّل التطبيق على موبايلك', installBtn: 'تثبيت', iosHint: 'من زرار المشاركة اختار «Add to Home Screen»',
    roleLbl: 'دورك', roleMgr: 'مدير (هعمل تيم)', roleLdr: 'تيم ليدر', roleMem: 'عضو في التيم', dept: 'القسم', deptPh: 'مثلاً: خدمة العملاء',
    rManager: 'مدير', rLeader: 'تيم ليدر', rMember: 'عضو', otherDept: 'قسم تاني', owner: 'الأدمن', editMember: 'غيّر', editTitle: n => `دور ${n} وقسمه`,
    ownerOnly: 'الأدمن (صاحب التيم) بس هو اللي يغيّر الأدوار.', myDept: 'قسمي', joinTitle: 'ادخل التيم بتاعك', joinLead: 'افتح لينك الدعوة اللي المدير بعتهولك، أو الصقه هنا.',
    joinPh: 'لينك الدعوة أو الكود', joinBtn: 'ادخل التيم', iAmMgr: 'أنا مدير وعايز أعمل تيم',
    account: 'حسابي', chPw: 'غيّر كلمة السر', newPw: 'كلمة السر الجديدة (8 حروف على الأقل)', pwSaved: 'كلمة السر اتغيرت',
    privacy: 'الخصوصية', delAcc: 'امسح حسابي', delAccLead: 'هيتمسح حسابك ومهامك ورسايلك. ده مش بيترجع.',
    delAccOwner: n => `انت صاحب تيم «${n}». لو مسحت حسابك، التيم كله هيتمسح بمهامه ورسايله عند كل الليدرز.`,
    delType: 'اكتب «امسح» عشان تأكد', delWord: 'امسح', delConfirm: 'امسح الحساب نهائي', accDeleted: 'حسابك اتمسح', demoNoDel: 'حسابات التجربة مينفعش تتمسح', demoLocked: 'ده تيم تجربة، فالتغيير مقفول هنا. على تيمك الحقيقي هيشتغل عادي.', roleOf: 'الدور',
    forgot: 'نسيت كلمة السر؟', resetTitle: 'ادخل بكود من المدير', resetLead: 'اطلب من المدير بتاعك يعمل لك «كود دخول» من صفحة التيم. الكود بيشتغل مرة واحدة لمدة نص ساعة.',
    codeLbl: 'الكود (6 أرقام)', resetBtn: 'غيّر كلمة السر وادخل', badCode: 'الكود غلط أو وقته خلص. اطلب كود جديد من المدير.', mgrForgot: 'لو انت المدير ونسيت كلمة السر، شوف طريقة التواصل في صفحة الخصوصية.', back: 'رجوع',
    resetCode: 'كود دخول', codeFor: n => `كود دخول لـ ${n}`, codeLead: 'ابعته له. بيشتغل مرة واحدة لمدة نص ساعة، ويخليه يختار كلمة سر جديدة من «نسيت كلمة السر؟».',
    codeMsg: c => `كود الدخول بتاعك على تمام: ${c}\nافتح التطبيق، دوس «نسيت كلمة السر؟»، واكتب الإيميل والكود ده. بيشتغل لمدة نص ساعة.`,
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
    sent: 'Sent', seen: 'Seen', seenBy: n => `Seen by ${n}`,
    nTasks: 'Tasks', markDone: 'Done', undoDone: 'Undo', del: 'Delete', undo: 'Undo', star: 'Important',
    swipeHint: 'Swipe a task right when it is done, left to delete, and hold it to reorder',
    streak: n => `${n}-day streak`, trend: 'Last 7 days', suggest: 'Quick ideas',
    tpl: ['Check the queue at shift start', 'Send the end-of-shift summary', 'Coach 2 agents', '1:1 with each agent', 'Update the attendance sheet'],
    gm: 'Good morning', ga: 'Good afternoon', ge: 'Good evening',
    leftToday: n => n ? `${n} left today` : 'All done today', teamToday: 'Here is your team today',
    sToday: 'Today', sWeek: 'This week', sLate: 'Late', sLeaders: 'In team', sDone: 'Done today',
    needsYou: 'Needs you', dueSoon: n => `${n} due soon`, nLate: n => `${n} late`, teamLate: n => `${n} late tasks across the team`,
    secToday: 'Today', secWeek: 'This week', secOnce: 'Dated tasks', ofDone: (d, t) => `${d} of ${t} done`,
    dragHint: 'Drag ⋮⋮ to reorder', allClear: 'Everything for today is done. Tamam!',
    daily: 'Daily', weekly: 'Weekly', once: 'One-off', own: 'Added by them',
    late: d => `Was due ${d}`, dueToday: 'Due today', dueTmrw: 'Due tomorrow', dueOn: d => `Due ${d}`,
    noTasks: 'No tasks here yet', addPh: 'Add a task…', add: 'Add', forWho: 'For', allLeaders: 'All leaders', due: 'Due',
    noLeaders: 'No leaders in the team yet. Open “Team” below and send the invite link.', today: 'Today', week: 'Week',
    nToday: 'Today', nWeek: 'This week', nCheckin: 'Check-in', nTeam: 'Team', nReviews: 'Reviews', nDeleted: 'Deleted',
    inviteTitle: 'Invite link', inviteLead: 'Send this link to your leaders. Whoever opens it signs up and picks their role (team leader or member) and department.',
    copy: 'Copy', share: 'Share', whatsapp: 'WhatsApp', newLink: 'New link', newLinkQ: 'The old link will stop working. Continue?', copied: 'Copied',
    members: 'Team members', manager: 'Manager', leader: 'Leader', remove: 'Remove', removeQ: n => `Remove ${n} from the team?`, rename: 'Team name', save: 'Save', saved: 'Saved',
    rvTitle: 'Manager reviews', rvLead: 'Things you check on each leader, ticked when done.', rvText: 'What will you review?', noRv: 'No reviews yet',
    delTitle: 'Deleted by leaders', delLead: 'Any task someone deletes lands here, and you can restore it.', noDel: 'Nothing deleted', restore: 'Restore', deletedBy: (n, w) => `Deleted by ${n} · ${w}`, restored: 'Restored',
    delQ: 'Delete this task?', delDone: 'Deleted. Your manager can restore it.', delDoneMgr: 'Deleted, it is in the Deleted tab',
    mgrChecked: 'Your manager checked', cheers: ['Nice one!', 'Done and dusted.', 'Another one down.', 'Yalla, next!', 'Great work!', 'Clean job.'], starWeek: 'Star of the week', mile: n => `${n} days in a row with everything done. You're on fire!`,
    ciTitle: 'Today’s check-in', ciMood: 'How is today going?', ciWin: 'Best thing you did', ciBlock: 'Anything blocking you?', ciSaved: 'Sent to your manager',
    chat: 'Chat', chatSub: 'The whole team, or private with your manager', room: 'Whole team', roomMgr: 'Manager (private)', typeMsg: 'Write a message…', send: 'Send', noMsgs: 'No messages here yet',
    theme: 'Make it yours', colour: 'Colour', mode: 'Mode', field: 'Field green', nile: 'Nile blue', blue: 'Deep blue', day: 'Day', night: 'Night', auto: 'Auto',
    themeHint: 'Auto follows your phone’s day or night setting. Your choice is saved on this device.', done: 'Done',
    install: 'Install the app on your phone', installBtn: 'Install', iosHint: 'Tap Share, then “Add to Home Screen”',
    roleLbl: 'Your role', roleMgr: 'Manager (I’ll create a team)', roleLdr: 'Team leader', roleMem: 'Team member', dept: 'Department', deptPh: 'e.g. Customer Service',
    rManager: 'Manager', rLeader: 'Team leader', rMember: 'Member', otherDept: 'Other department', owner: 'Admin', editMember: 'Edit', editTitle: n => `${n}’s role and department`,
    ownerOnly: 'Only the admin (team owner) can change roles.', myDept: 'My department', joinTitle: 'Join your team', joinLead: 'Open the invite link your manager sent you, or paste it here.',
    joinPh: 'Invite link or code', joinBtn: 'Join team', iAmMgr: 'I’m a manager and want to create a team',
    account: 'My account', chPw: 'Change password', newPw: 'New password (8+ characters)', pwSaved: 'Password changed',
    privacy: 'Privacy', delAcc: 'Delete my account', delAccLead: 'Your account, tasks and messages will be deleted. This can’t be undone.',
    delAccOwner: n => `You own the team “${n}”. Deleting your account deletes the whole team, with its tasks and messages, for every leader.`,
    delType: 'Type DELETE to confirm', delWord: 'DELETE', delConfirm: 'Delete account for good', accDeleted: 'Your account was deleted', demoNoDel: 'Demo accounts can’t be deleted', demoLocked: 'This is the demo team, so changes are locked here. It works on your real team.', roleOf: 'Role',
    forgot: 'Forgot password?', resetTitle: 'Sign in with a code from your manager', resetLead: 'Ask your manager to make you a “sign-in code” on the Team page. It works once, for 30 minutes.',
    codeLbl: 'Code (6 digits)', resetBtn: 'Set new password and sign in', badCode: 'Wrong or expired code. Ask your manager for a new one.', mgrForgot: 'If you are the manager and forgot your password, see how to reach us on the Privacy page.', back: 'Back',
    resetCode: 'Sign-in code', codeFor: n => `Sign-in code for ${n}`, codeLead: 'Send it to them. It works once, for 30 minutes, and lets them pick a new password from “Forgot password?”.',
    codeMsg: c => `Your Tamam sign-in code: ${c}\nOpen the app, tap “Forgot password?”, and enter your email and this code. It works for 30 minutes.`,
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
  tickBig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/></svg>',
  grip: '<svg viewBox="0 0 12 18"><circle cx="3" cy="3" r="1.6"/><circle cx="9" cy="3" r="1.6"/><circle cx="3" cy="9" r="1.6"/><circle cx="9" cy="9" r="1.6"/><circle cx="3" cy="15" r="1.6"/><circle cx="9" cy="15" r="1.6"/></svg>',
  theme: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor"/></svg>',
  chat: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.2-4 4.2-6 8-6s6.8 2 8 6"/></svg>',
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
const S = { reads: [], hist: [], user: null, teams: [], teamId: null, me: null, team: null, members: [], tasks: [], comps: [], reviews: [], ticks: [], checkins: [], tab: null, sel: null, room: 'team', msgs: [], unread: {}, chan: null, chatOpen: false };
const qs = new URLSearchParams(location.search);
if (qs.get('join')) { localStorage.setItem('tb-join', qs.get('join').replace(/[^a-f0-9]/gi, '').slice(0, 20)); history.replaceState(null, '', location.pathname); }
const pendingJoin = () => localStorage.getItem('tb-join');
const isMgr = () => S.me?.role === 'manager';
const memberName = id => S.members.find(m => m.user_id === id)?.display_name || '—';
const leaders = () => S.members.filter(m => m.role !== 'manager' && m.active);
const roleName = r => t(r === 'manager' ? 'rManager' : r === 'member' ? 'rMember' : 'rLeader');
const isOwner = () => S.team?.owner_id === S.user?.id;
const ownerDept = () => (S.members.find(m => m.user_id === S.team?.owner_id)?.department || '').trim();
const deptChip = m => { const d = (m.department || '').trim(); if (!d) return ''; const other = ownerDept() && d !== ownerDept(); return `<span class="chip dept ${other ? 'other' : ''}" title="${other ? esc(t('otherDept')) : ''}">${other ? '↗ ' : ''}${esc(d)}</span>`; };
const roleChip = m => `<span class="chip role r-${esc(m.role)}">${esc(roleName(m.role))}${m.user_id === S.team?.owner_id ? ' · ' + esc(t('owner')) : ''}</span>`;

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
      const md = S.user.user_metadata || {};
      const { data, error } = await sb.rpc('join_team', { p_code: code, p_display_name: nm, p_role: md.role === 'member' ? 'member' : 'leader', p_department: md.department || null });
      localStorage.removeItem('tb-join');
      if (error) throw error;
      localStorage.setItem('tb-team', data);
    } catch (e) { localStorage.removeItem('tb-join'); toast(t('badInvite')); }
  }
  const cachedTeams = !code && readTeamsCache();
  if (cachedTeams && cachedTeams.length) { S.teams = cachedTeams; loadTeams().then(saveTeamsCache).catch(() => {}); }
  else { await loadTeams(); saveTeamsCache(); }
  if (!S.teams.length) return ['leader', 'member'].includes(S.user.user_metadata?.role) ? renderJoin() : renderCreateTeam();
  const saved = localStorage.getItem('tb-team');
  S.teamId = S.teams.find(x => x.team_id === saved) ? saved : S.teams[0].team_id;
  await openTeam();
}
async function loadTeams() {
  const { data, error } = await sb.from('members').select('team_id, role, display_name, color, active, department, teams!members_team_id_fkey(name, invite_code, owner_id)').eq('user_id', S.user.id).eq('active', true);
  if (error) throw error;
  S.teams = data || [];
}
async function openTeam() {
  localStorage.setItem('tb-team', S.teamId);
  S.me = S.teams.find(x => x.team_id === S.teamId);
  S.tab = 'today'; S.sel = null; S.room = 'team'; S.unread = {}; S.chatOpen = false; S.hist = [];
  if (readCache()) {
    renderBoard(); // instant start from what this phone saw last time
    loadData().then(() => { saveCache(); renderMain(); }).catch(e => { console.warn(e); if (!navigator.onLine) toast(t('offline')); });
  } else { await loadData(); saveCache(); renderBoard(); }
  subscribe();
  if (qs.get('open') === 'chat') { history.replaceState(null, '', location.pathname); setTimeout(openChat, 300); }
  loadHistory().then(() => { saveCache(); renderMain(); }).catch(() => {});
}
/* ---- local cache so the app opens instantly ---- */
const CK = () => 'tamam_c_' + S.user.id + '_' + S.teamId;
function saveCache() { try { localStorage.setItem(CK(), JSON.stringify({ day: today(), members: S.members, tasks: S.tasks, comps: S.comps, reviews: S.reviews, ticks: S.ticks, checkins: S.checkins, team: S.team, hist: S.hist })); } catch (e) {} }
function readCache() {
  try { const c = JSON.parse(localStorage.getItem(CK()) || 'null'); if (!c || !c.team) return false; const same = c.day === today();
    Object.assign(S, { members: c.members, tasks: c.tasks, comps: same ? c.comps : [], reviews: c.reviews, ticks: same ? c.ticks : [], checkins: same ? c.checkins : [], team: c.team, hist: c.hist || [] }); return true;
  } catch (e) { return false; }
}
function saveTeamsCache() { try { localStorage.setItem('tamam_t_' + S.user.id, JSON.stringify(S.teams)); } catch (e) {} }
function readTeamsCache() { try { return JSON.parse(localStorage.getItem('tamam_t_' + S.user.id) || 'null'); } catch (e) { return null; } }
function clearCache() { try { Object.keys(localStorage).filter(k => /^tamam_[ct]_/.test(k)).forEach(k => localStorage.removeItem(k)); } catch (e) {} }
/* ---- history for streaks and the 7-day trend ---- */
async function loadHistory() {
  const days = [...Array(14)].map((_, i) => 'd' + addDays(today(), -i));
  const { data, error } = await sb.from('completions').select('task_id,period,done_by').eq('team_id', S.teamId).in('period', days);
  if (!error) S.hist = data || [];
}
function dayStats(uid, day) {
  const ts = S.tasks.filter(x => x.type === 'daily' && x.assignee === uid && String(x.created_at).slice(0, 10) <= day && (!x.deleted_at || String(x.deleted_at).slice(0, 10) > day));
  const ids = new Set(ts.map(x => x.id));
  const src = day === today() ? S.comps : S.hist;
  return { done: src.filter(c => c.period === 'd' + day && ids.has(c.task_id)).length, total: ts.length };
}
function streakOf(uid) {
  let n = 0; const t0 = dayStats(uid, today()); if (t0.total && t0.done >= t0.total) n++;
  for (let i = 1; i < 14; i++) { const d = dayStats(uid, addDays(today(), -i)); if (d.total && d.done >= d.total) n++; else break; }
  return n;
}
function trendBars(uid) {
  return `<div class="trend" aria-label="${t('trend')}">${[...Array(7)].map((_, i) => { const d = addDays(today(), i - 6), st = dayStats(uid, d), p = st.total ? Math.round(st.done / st.total * 100) : 0;
    return `<div class="tb ${i === 6 ? 'now' : ''}"><div class="tbf"><i style="height:${Math.max(p, 5)}%"></i></div><span>${new Date(d + 'T12:00:00').toLocaleDateString(locale(), { weekday: 'narrow' })}</span></div>`; }).join('')}</div>`;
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
    if ((a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) || DRAG || document.querySelector('.swipe.swiping')) return softRefresh();
    try { await loadData(); renderMain(); } catch (e) { console.warn(e); }
  }, 600);
}
function subscribe() {
  if (S.chan) sb.removeChannel(S.chan);
  const f = 'team_id=eq.' + S.teamId;
  S.chan = sb.channel('team-' + S.teamId)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: f }, p => onMsg(p.new))
    .on('postgres_changes', { event: '*', schema: 'public', table: 'chat_reads', filter: f }, p => p.new && onRead(p.new))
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
  root.querySelectorAll('[data-acc]').forEach(b => b.onclick = openAccount);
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
      ${su ? `<label class="field"><span>${t('name')}</span><input class="input" name="name" autocomplete="name" maxlength="60" required></label>
      <div class="field"><span>${t('roleLbl')}</span><div class="seg" id="rolesel">${(inv ? ['leader', 'member'] : ['manager', 'leader', 'member']).map((r, i) => `<button type="button" data-role="${r}" class="${i === 0 ? 'on' : ''}">${t(r === 'manager' ? 'roleMgr' : r === 'member' ? 'roleMem' : 'roleLdr')}</button>`).join('')}</div></div>
      <label class="field"><span>${t('dept')}</span><input class="input" name="department" maxlength="60" placeholder="${t('deptPh')}"></label>` : ''}
      <label class="field"><span>${t('email')}</span><input class="input" name="email" type="email" autocomplete="email" dir="ltr" required></label>
      <label class="field"><span>${t('password')}</span><input class="input" name="password" type="password" autocomplete="${su ? 'new-password' : 'current-password'}" dir="ltr" minlength="8" required></label>
      <div class="err" id="aerr"></div>
      <button class="btn wide" id="ab">${su ? t('signup') : t('signin')}</button>
      <div class="switch">${su ? t('haveAcc') : t('noAcc')} <button type="button" class="link" id="sw">${su ? t('signin') : t('signup')}</button></div>
      ${su ? '' : `<div class="switch"><button type="button" class="link" id="fg">${t('forgot')}</button></div>`}
    </form>
    ${code ? '' : `<div class="card"><h2>${t('demoTitle')}</h2><div class="addrow" style="margin-top:6px"><button class="btn ghost" style="flex:1" data-demo="mgr">${t('demoMgr')}</button><button class="btn ghost" style="flex:1" data-demo="ldr">${t('demoLdr')}</button></div></div>`}
    <footer>${t('footer')} · <a href="privacy.html">${t('privacy')}</a></footer>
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
  let ROLE = inv ? 'leader' : 'manager';
  if ($('#rolesel')) $('#rolesel').querySelectorAll('[data-role]').forEach(b => b.onclick = () => { ROLE = b.dataset.role; $('#rolesel').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); });
  if ($('#fg')) $('#fg').onclick = renderReset;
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
        const r = await fetch(SB_URL + '/functions/v1/signup', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SB_KEY }, body: JSON.stringify({ email, password: pw, name, role: ROLE, department: String(fd.get('department') || '').trim() }) });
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
    <label class="field"><span>${t('dept')}</span><input class="input" name="dept" maxlength="60" value="${esc(S.user.user_metadata?.department || '')}" placeholder="${t('deptPh')}"></label>
    <div class="err" id="cerr"></div>
    <button class="btn wide" id="cb">${t('create')}</button>
  </form></div>`;
  wireTop($('#app'), renderCreateTeam);
  $('#cf').onsubmit = async e => {
    e.preventDefault();
    const fd = new FormData(e.target), team = String(fd.get('team')).trim(), me = String(fd.get('me')).trim();
    if (!team || !me) return $('#cerr').textContent = t('eName');
    $('#cb').disabled = true;
    const { data, error } = await sb.rpc('create_team', { p_name: team, p_display_name: me, p_department: String(fd.get('dept') || '').trim() || null });
    if (error) { $('#cb').disabled = false; return $('#cerr').textContent = error.message; }
    await loadTeams(); S.teamId = data; await openTeam(); S.tab = 'team'; renderMain();
  };
}
async function signOut() { clearCache(); if (S.chan) sb.removeChannel(S.chan); await sb.auth.signOut(); localStorage.removeItem('tb-team'); location.reload(); }

/* ---------------- task maths ---------------- */
const live = () => S.tasks.filter(x => !x.deleted_at);
const compOf = tk => S.comps.find(c => c.task_id === tk.id && c.period === periodOf(tk));
const isDone = tk => !!compOf(tk);
const isLate = tk => tk.type === 'once' && tk.due && tk.due < today() && !isDone(tk);
const isSoon = tk => tk.type === 'once' && tk.due && tk.due >= today() && tk.due <= addDays(today(), 1) && !isDone(tk);
const openNow = tk => tk.type !== 'once' || !isDone(tk) || ymd(new Date(compOf(tk)?.done_at || 0)) === today();
const sortT = l => l.slice().sort((a, b) => (b.starred ? 1 : 0) - (a.starred ? 1 : 0) || a.sort_order - b.sort_order);
const todayList = l => sortT(l.filter(x => (x.type === 'daily' || x.type === 'once') && openNow(x)));
const weekList = l => sortT(l.filter(x => x.type === 'weekly'));
const cnt = l => ({ done: l.filter(isDone).length, total: l.length });
const pctOf = c => c.total ? Math.round(c.done / c.total * 100) : 0;

/* ---------------- board shell ---------------- */
function tabsFor() {
  return isMgr() ? [['today', 'nTasks', 'today'], ['team', 'nTeam', 'team'], ['reviews', 'nReviews', 'reviews'], ['deleted', 'nDeleted', 'deleted']]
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
  $('#hero').innerHTML = `${brandBar(`${themeBtn}<button class="tbtn" data-lang>${t('lang')}</button><button class="tbtn" data-acc aria-label="${t('account')}">${ICON.user}</button>`)}
    <div class="hello"><div style="min-width:0">
      ${multi ? `<select class="teamsel" id="ts" aria-label="${t('switchTeam')}">${S.teams.map(x => `<option value="${x.team_id}" ${x.team_id === S.teamId ? 'selected' : ''}>${esc(x.teams.name)}</option>`).join('')}</select>` : ''}
      <h1>${esc(greeting())}، ${esc(S.me.display_name)}</h1><p>${esc(dateLine)} · ${esc(sub)}</p><p class="herorole">${esc(roleName(S.me.role))}${S.me.department ? ' · ' + esc(S.me.department) : ''}</p></div>
      ${heroSide(multi)}</div>`;
  if (LANG === 'en') $('#hero h1').textContent = `${greeting()}, ${S.me.display_name}`;
  wireTop($('#hero'), renderBoard);
  if (multi) $('#ts').onchange = async e => { S.teamId = e.target.value; await openTeam(); };
}
function heroSide(multi) {
  if (isMgr()) return multi ? '' : `<div class="streak"><i></i>${esc(S.team?.name || '')}</div>`;
  const c = cnt(todayList(live().filter(x => x.assignee === S.user.id))), p = pctOf(c), st = streakOf(S.user.id), C = 2 * Math.PI * 24;
  return `<div class="hside">${st ? `<div class="streak ${st >= 3 ? 'hot' : ''}"><span class="fl">🔥</span> ${esc(t('streak', st))}</div>` : ''}<div class="hring ${p === 100 ? 'full' : ''}"><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="24" class="bg"/><circle cx="30" cy="30" r="24" class="fg" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - p / 100)}"/></svg><b>${p}%</b></div></div>`;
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
  const key = S.tab + '|' + (S.tab === 'today' && isMgr() ? '' : S.sel) + '|' + S.teamId, mm = $('#main');
  (views[S.tab] || views.today)(mm);
  if (key !== S.viewKey) {
    S.viewKey = key; mm.classList.add('enter');
    mm.querySelectorAll('.swipe,.lcard').forEach((el, i) => el.style.animationDelay = Math.min(i, 12) * 35 + 'ms');
    clearTimeout(S.enterT); S.enterT = setTimeout(() => { mm.classList.remove('enter'); mm.querySelectorAll('.swipe,.lcard').forEach(el => el.style.animationDelay = ''); }, 1000);
  }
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
  const cls = [d ? 'done' : isLate(tk) ? 'late' : isSoon(tk) ? 'due' : '', tk.starred ? 'starred' : ''].join(' ');
  return `<div class="swipe" data-id="${tk.id}">
    <div class="sw-bg sw-done"><span>${ICON.tickBig}</span><b>${d ? t('undoDone') : t('markDone')}</b></div>
    <div class="sw-bg sw-del"><b>${t('del')}</b><span>${ICON.trash}</span></div>
    <div class="task ${cls}">
      <button class="check" data-tick="${tk.id}" aria-label="${esc(tk.title)}" aria-pressed="${d}">${ICON.tick}</button>
      <div class="t-body"><div class="t-title">${esc(tk.title)}</div>
        <div class="t-meta"><span class="chip">${t(tk.type)}</span>${dueChip(tk)}${own ? `<span class="chip own">${t('own')}</span>` : ''}</div></div>
      <button class="star ${tk.starred ? 'on' : ''}" data-star="${tk.id}" aria-label="${t('star')}" aria-pressed="${!!tk.starred}">${ICON.star}</button>
    </div></div>`;
}
function section(title, list, empty = true) {
  if (!list.length && !empty) return '';
  const c = cnt(list);
  return `<div class="sec-head"><h2>${title}</h2><span class="meta">${list.length ? t('ofDone', c.done, c.total) : ''}</span></div>
    ${list.length ? `<div class="list">${list.map(taskRow).join('')}</div>` : `<div class="empty">${t('noTasks')}</div>`}`;
}
function wireTasks(root) {
  root.querySelectorAll('[data-tick]').forEach(b => b.onclick = () => toggleTask(b.dataset.tick));
  root.querySelectorAll('[data-star]').forEach(b => b.onclick = () => starTask(b.dataset.star));
  root.querySelectorAll('.list').forEach(enableGestures);
}
async function toggleTask(id) {
  const tk = S.tasks.find(x => x.id === id); if (!tk) return;
  const per = periodOf(tk), was = isDone(tk), before = !isMgr() && allDoneToday(); // read before the tick is added
  if (was) S.comps = S.comps.filter(c => !(c.task_id === id && c.period === per));
  else S.comps.push({ task_id: id, period: per, done_by: S.user.id, done_at: new Date().toISOString() });
  renderMain();
  if (!was) {
    const el = document.querySelector(`.swipe[data-id="${id}"] .task`); if (el) { el.classList.add('pop'); sparkle(el.querySelector('.check') || el); }
    if (navigator.vibrate) navigator.vibrate(12);
    if (!isMgr() && !before && allDoneToday()) {
      confetti(); const st = streakOf(S.user.id), mk = 'tamam_mile_' + S.user.id + '_' + today();
      if ([3, 7, 14].includes(st) && !localStorage.getItem(mk)) { localStorage.setItem(mk, '1'); setTimeout(confetti, 900); toast(t('mile', st)); } else toast(t('allClear'));
    }
    else { const ch = t('cheers'); toast(ch[Math.floor(Math.random() * ch.length)]); }
  }
  const { error } = was ? await sb.from('completions').delete().eq('task_id', id).eq('period', per)
    : await sb.from('completions').insert({ task_id: id, team_id: S.teamId, period: per, done_by: S.user.id });
  if (error) { fail(error); await loadData(); renderMain(); }
}
function allDoneToday() { const c = cnt(todayList(live().filter(x => x.assignee === S.user.id))); return c.total > 0 && c.done === c.total; }
async function starTask(id) {
  const tk = S.tasks.find(x => x.id === id); if (!tk) return;
  tk.starred = !tk.starred; renderMain();
  const { error } = await sb.rpc('star_task', { p_id: id, p_on: tk.starred });
  if (error) { tk.starred = !tk.starred; fail(error); renderMain(); }
}
async function delTask(id) {
  const tk = S.tasks.find(x => x.id === id); if (!tk) return;
  tk.deleted_at = new Date().toISOString(); tk.deleted_by = S.user.id; renderMain();
  const { error } = await sb.rpc('delete_task', { p_id: id });
  if (error) { tk.deleted_at = null; tk.deleted_by = null; renderMain(); return fail(error); }
  toastAction(isMgr() ? t('delDoneMgr') : t('delDone'), t('undo'), async () => {
    const cur = () => S.tasks.find(x => x.id === id);
    const c = cur(); if (c) { c.deleted_at = null; c.deleted_by = null; } renderMain();
    const { error: e2 } = await sb.rpc('restore_task', { p_id: id });
    if (e2) { const c2 = cur(); if (c2) { c2.deleted_at = new Date().toISOString(); } renderMain(); return fail(e2); }
  });
}
/* ---------------- roles and departments ---------------- */
function editMember(uid) {
  const x = S.members.find(m => m.user_id === uid); if (!x) return;
  let role = x.role;
  const el = sheet(`<h3>${esc(t('editTitle', x.display_name))}</h3>
    <div class="lab">${t('roleOf')}</div>
    <div class="seg" id="ers">${['manager', 'leader', 'member'].map(r => `<button type="button" data-r="${r}" class="${r === role ? 'on' : ''}">${esc(roleName(r))}</button>`).join('')}</div>
    <div class="lab">${t('dept')}</div><input class="input" id="erd" maxlength="60" value="${esc(x.department || '')}" placeholder="${t('deptPh')}">
    <div class="err" id="ere"></div>
    <button class="btn wide" id="ers2" style="margin-top:10px">${t('save')}</button>
    <button class="btn ghost wide" data-close style="margin-top:8px">${t('back')}</button>`);
  el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { role = b.dataset.r; el.querySelectorAll('[data-r]').forEach(y => y.classList.toggle('on', y === b)); });
  el.querySelector('#ers2').onclick = async () => {
    const dep = el.querySelector('#erd').value.trim();
    const { error } = await sb.rpc('set_member', { p_team: S.teamId, p_user: uid, p_role: role, p_department: dep });
    if (error) return el.querySelector('#ere').textContent = /demo/i.test(error.message) ? t('demoLocked') : error.message;
    x.role = role; x.department = dep || null; el.remove(); toast(t('saved')); renderMain();
  };
}
function renderJoin() {
  document.body.classList.remove('lv');
  $('#app').innerHTML = `<header class="hero tall">${brandBar(`${themeBtn}<button class="tbtn" data-out>${t('signout')}</button>`)}
    <div class="hello"><div><h1>${t('joinTitle')}</h1><p>${t('joinLead')}</p></div></div></header>
    <div class="authwrap"><form id="jf" class="card" style="margin-top:0" novalidate>
      <label class="field"><span>${t('joinPh')}</span><input class="input" name="code" dir="ltr" required></label>
      <div class="err" id="jerr"></div>
      <button class="btn wide" id="jb">${t('joinBtn')}</button>
      <div class="switch"><button type="button" class="link" id="jm">${t('iAmMgr')}</button></div>
    </form></div>`;
  wireTop($('#app'), renderJoin);
  $('#jm').onclick = renderCreateTeam;
  $('#jf').onsubmit = async e => {
    e.preventDefault();
    const raw = String(new FormData(e.target).get('code') || ''), m = raw.match(/join=([a-f0-9]+)/i), code = (m ? m[1] : raw).replace(/[^a-f0-9]/gi, '').slice(0, 20);
    if (!code) return $('#jerr').textContent = t('badInvite');
    localStorage.setItem('tb-join', code); $('#jb').disabled = true;
    try { await afterLogin(); } catch (x) { fail(x); $('#jb').disabled = false; }
  };
}
/* ---------------- account, password and sign-in codes (store requirements) ---------------- */
function sheet(html) {
  const el = document.createElement('div'); el.className = 'tsheet';
  el.innerHTML = `<div class="in" role="dialog">${html}</div>`;
  el.onclick = e => { if (e.target === el || e.target.closest('[data-close]')) el.remove(); };
  document.body.appendChild(el); return el;
}
const isDemoUser = () => /@teamboard\.example$/i.test(S.user?.email || '');
function openAccount() {
  const owned = S.teams.filter(x => x.teams?.owner_id === S.user.id);
  const el = sheet(`<h3>${t('account')}</h3>
    <div class="acc"><b>${esc(S.me?.display_name || S.user.user_metadata?.name || '')}</b><span dir="ltr">${esc(S.user.email)}</span>${S.me ? `<span>${esc(roleName(S.me.role))}${S.me.team_id && S.teams.find(x => x.team_id === S.teamId)?.teams?.owner_id === S.user.id ? ' · ' + esc(t('owner')) : ''}</span>` : ''}</div>
    ${S.me ? `<div class="lab">${t('myDept')}</div><form id="mdf" class="addrow" novalidate><input class="input" name="d" maxlength="60" value="${esc(S.me.department || '')}" placeholder="${t('deptPh')}"><button class="btn">${t('save')}</button></form>` : ''}
    <div class="lab">${t('chPw')}</div>
    <form id="pwf" class="addrow" novalidate><input class="input" type="password" name="pw" autocomplete="new-password" dir="ltr" minlength="8" placeholder="${t('newPw')}"><button class="btn">${t('save')}</button></form>
    <div class="err" id="pwerr"></div>
    <div class="acclinks"><a class="btn ghost small" href="privacy.html">${t('privacy')}</a><button class="btn ghost small" data-out>${t('signout')}</button></div>
    <div class="dz"><div class="lab">${t('delAcc')}</div>
      <p class="hint">${owned.length ? owned.map(x => esc(t('delAccOwner', x.teams.name))).join('<br>') : t('delAccLead')}</p>
      <label class="field"><span>${t('delType')}</span><input class="input" id="dw" autocomplete="off"></label>
      <button class="btn danger wide" id="dab" disabled>${t('delConfirm')}</button></div>
    <button class="btn ghost wide" data-close style="margin-top:10px">${t('done')}</button>`);
  el.querySelector('[data-out]').onclick = signOut;
  if (el.querySelector('#mdf')) el.querySelector('#mdf').onsubmit = async e => {
    e.preventDefault(); const d = String(new FormData(e.target).get('d') || '').trim();
    const { error } = await sb.rpc('set_my_department', { p_team: S.teamId, p_department: d });
    if (error) return fail(error);
    S.me.department = d || null; const mm = S.members.find(m => m.user_id === S.user.id); if (mm) mm.department = d || null;
    saveTeamsCache(); toast(t('saved')); renderMain();
  };
  el.querySelector('#pwf').onsubmit = async e => {
    e.preventDefault(); const pw = String(new FormData(e.target).get('pw') || ''), er = el.querySelector('#pwerr'); er.textContent = '';
    if (isDemoUser()) return er.textContent = t('demoNoDel');
    if (pw.length < 8) return er.textContent = t('eShort');
    const { error } = await sb.auth.updateUser({ password: pw });
    if (error) return er.textContent = t('eGeneric');
    e.target.reset(); toast(t('pwSaved'));
  };
  const dw = el.querySelector('#dw'), dab = el.querySelector('#dab');
  dw.oninput = () => { dab.disabled = dw.value.trim().toUpperCase() !== t('delWord').toUpperCase(); };
  dab.onclick = async () => {
    if (isDemoUser()) return toast(t('demoNoDel'));
    dab.disabled = true; dab.textContent = t('wait');
    try {
      const { data: { session } } = await sb.auth.getSession();
      const r = await fetch(SB_URL + '/functions/v1/delete-account', { method: 'POST', headers: { Authorization: 'Bearer ' + session.access_token, apikey: SB_KEY, 'Content-Type': 'application/json' }, body: '{}' });
      if (!r.ok) throw new Error('delete failed ' + r.status);
      clearCache(); localStorage.removeItem('tb-team'); await sb.auth.signOut({ scope: 'local' }).catch(() => {});
      alert(t('accDeleted')); location.reload();
    } catch (x) { console.error(x); toast(t('eGeneric')); dab.disabled = false; dab.textContent = t('delConfirm'); }
  };
}
async function makeCode(uid) {
  const { data, error } = await sb.rpc('make_reset_code', { p_team: S.teamId, p_user: uid });
  if (error) return fail(error);
  const nm = memberName(uid), msg = t('codeMsg', data);
  const el = sheet(`<h3>${esc(t('codeFor', nm))}</h3><div class="bigcode" dir="ltr">${esc(data)}</div><p class="hint">${t('codeLead')}</p>
    <div class="acclinks"><button class="btn small" id="ccp">${t('copy')}</button><a class="btn small ghost" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">${t('whatsapp')}</a></div>
    <button class="btn ghost wide" data-close style="margin-top:10px">${t('done')}</button>`);
  el.querySelector('#ccp').onclick = async () => { try { await navigator.clipboard.writeText(msg); toast(t('copied')); } catch { prompt('', msg); } };
}
function renderReset() {
  document.body.classList.remove('lv');
  $('#app').innerHTML = `<header class="hero tall">${brandBar(`${themeBtn}<button class="tbtn" data-lang>${t('lang')}</button>`)}
    <div class="hello"><div><h1>${t('resetTitle')}</h1><p>${t('resetLead')}</p></div></div></header>
    <div class="authwrap"><form id="rsf" class="card" style="margin-top:0" novalidate>
      <label class="field"><span>${t('email')}</span><input class="input" name="email" type="email" autocomplete="email" dir="ltr" required></label>
      <label class="field"><span>${t('codeLbl')}</span><input class="input" name="code" inputmode="numeric" autocomplete="one-time-code" dir="ltr" maxlength="6" required></label>
      <label class="field"><span>${t('newPw')}</span><input class="input" name="password" type="password" autocomplete="new-password" dir="ltr" minlength="8" required></label>
      <div class="err" id="rserr"></div>
      <button class="btn wide" id="rsb">${t('resetBtn')}</button>
      <p class="hint" style="margin-top:10px">${t('mgrForgot')}</p>
      <div class="switch"><button type="button" class="link" id="rsback">${t('back')}</button></div>
    </form><footer>${t('footer')} · <a href="privacy.html">${t('privacy')}</a></footer></div>`;
  wireTop($('#app'), renderReset);
  $('#rsback').onclick = () => renderAuth('signin');
  $('#rsf').onsubmit = async e => {
    e.preventDefault(); const fd = new FormData(e.target), email = String(fd.get('email') || '').trim(), code = String(fd.get('code') || '').replace(/\D/g, ''), pw = String(fd.get('password') || '');
    const er = $('#rserr'), b = $('#rsb'); er.textContent = '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return er.textContent = t('eBadEmail');
    if (code.length !== 6) return er.textContent = t('badCode');
    if (pw.length < 8) return er.textContent = t('eShort');
    b.disabled = true; b.textContent = t('wait');
    try {
      const r = await fetch(SB_URL + '/functions/v1/reset-with-code', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SB_KEY }, body: JSON.stringify({ email, code, password: pw }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { er.textContent = j.error === 'bad_code' ? t('badCode') : j.error === 'short_password' ? t('eShort') : t('eGeneric'); b.disabled = false; b.textContent = t('resetBtn'); return; }
      const { data, error } = await sb.auth.signInWithPassword({ email, password: pw });
      if (error) throw error; S.user = data.user; await afterLogin();
    } catch (x) { console.error(x); er.textContent = t('eGeneric'); b.disabled = false; b.textContent = t('resetBtn'); }
  };
}
/* Swipe left to delete, swipe right to finish, press and hold anywhere to drag into a new order. */
let DRAG = null;
document.addEventListener('touchmove', e => { if (DRAG) e.preventDefault(); }, { passive: false });
function enableGestures(list) {
  list.querySelectorAll('.swipe').forEach(row => {
    const card = row.querySelector('.task');
    card.addEventListener('pointerdown', e => {
      if (e.button > 0 || e.target.closest('button')) return;
      const x0 = e.clientX, y0 = e.clientY; let mode = null, dx = 0, holdT;
      const before = [...list.children].map(x => x.dataset.id);
      const startDrag = () => {
        mode = 'drag'; DRAG = row; row.classList.add('dragging'); document.body.classList.add('dragon');
        try { card.setPointerCapture(e.pointerId); } catch (_) {}
        if (navigator.vibrate) navigator.vibrate(15);
        row._off = y0 - row.getBoundingClientRect().top;
      };
      holdT = setTimeout(startDrag, 380);
      const move = ev => {
        if (mode === 'drag') {
          ev.preventDefault(); row.style.transform = '';
          const y = ev.clientY; let nb = null;
          for (const s of [...list.children]) { if (s === row) continue; const r = s.getBoundingClientRect(); if (y < r.top + r.height / 2) { nb = s; break; } }
          if (nb) { if (nb !== row.nextElementSibling) list.insertBefore(row, nb); } else if (list.lastElementChild !== row) list.appendChild(row);
          row.style.transform = `translateY(${y - row._off - row.getBoundingClientRect().top}px)`;
          return;
        }
        const mx = ev.clientX - x0, my = ev.clientY - y0;
        if (!mode) {
          if (Math.abs(my) > 10 && Math.abs(my) > Math.abs(mx)) { clearTimeout(holdT); if (e.pointerType === 'mouse') { startDrag(); return move(ev); } return end(); }
          if (Math.abs(mx) > 10 && Math.abs(mx) > Math.abs(my)) { clearTimeout(holdT); mode = 'swipe'; try { card.setPointerCapture(e.pointerId); } catch (_) {} row.classList.add('swiping'); }
        }
        if (mode === 'swipe') {
          dx = Math.max(-160, Math.min(160, mx)); card.style.transform = `translateX(${dx}px)`;
          row.classList.toggle('to-del', dx < -24); row.classList.toggle('to-done', dx > 24);
          row.classList.toggle('armed', Math.abs(dx) > 96);
        }
      };
      const end = async () => {
        clearTimeout(holdT);
        card.removeEventListener('pointermove', move); card.removeEventListener('pointerup', end); card.removeEventListener('pointercancel', end);
        if (mode === 'swipe') {
          row.classList.remove('swiping'); card.style.transition = 'transform .25s'; 
          const id = row.dataset.id;
          if (dx < -96) { card.style.transform = 'translateX(-110%)'; setTimeout(() => delTask(id), 180); }
          else { card.style.transform = ''; row.classList.remove('to-del', 'to-done', 'armed'); setTimeout(() => card.style.transition = '', 260); if (dx > 96) toggleTask(id); }
        } else if (mode === 'drag') {
          DRAG = null; document.body.classList.remove('dragon'); row.classList.remove('dragging'); row.style.transform = '';
          const ids = [...list.children].map(x => x.dataset.id);
          if (ids.join() === before.join()) return;
          ids.forEach((id, i) => { const tk = S.tasks.find(x => x.id === id); if (tk) tk.sort_order = i + 1; });
          const { error } = await sb.rpc('reorder_tasks', { p_ids: ids }); if (error) fail(error);
        }
      };
      card.addEventListener('pointermove', move); card.addEventListener('pointerup', end); card.addEventListener('pointercancel', end);
    });
    card.addEventListener('contextmenu', e => e.preventDefault());
  });
}
function toastAction(msg, label, fn) {
  const el = $('#toast'); el.innerHTML = `<span>${esc(msg)}</span><button class="tact">${esc(label)}</button>`; el.classList.add('show');
  el.querySelector('.tact').onclick = () => { el.classList.remove('show'); fn(); };
  clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove('show'), 5000);
}
function sparkle(el) {
  const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  const p = document.createElement('div'); p.className = 'plus1'; p.textContent = '+1'; p.style.left = x + 'px'; p.style.top = y + 'px';
  document.body.appendChild(p); setTimeout(() => p.remove(), 950);
  const cs = ['var(--sun)', 'var(--accent)', '#ff6fb5'];
  for (let i = 0; i < 10; i++) {
    const s = document.createElement('i'), a = i / 10 * Math.PI * 2, d = 26 + Math.random() * 14;
    s.className = 'spark'; s.style.cssText = `left:${x - 3}px;top:${y - 3}px;background:${cs[i % 3]};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px`;
    document.body.appendChild(s); setTimeout(() => s.remove(), 650);
  }
}
function weekScore(uid) {
  let sum = 0, n = 0;
  for (let i = 0; i < 7; i++) { const d = dayStats(uid, addDays(today(), -i)); if (d.total) { sum += d.done / d.total; n++; } }
  return n ? sum / n : 0;
}
function confetti() {
  const cs = ['#f5c542', '#3fcf8e', '#2f5fd0', '#ff6fb5', '#ffffff'];
  for (let i = 0; i < 60; i++) {
    const p = document.createElement('i'); p.className = 'confetti';
    p.style.cssText = `left:${Math.random() * 100}vw;background:${cs[i % cs.length]};animation-delay:${Math.random() * .3}s;transform:rotate(${Math.random() * 360}deg)`;
    document.body.appendChild(p); setTimeout(() => p.remove(), 2200);
  }
}
function addForm(forMgr, preset, defType = 'daily') {
  const who = forMgr ? `<select class="input" name="who" aria-label="${t('forWho')}" style="flex:1 1 130px"><option value="all">${t('allLeaders')}</option>${leaders().map(l => `<option value="${l.user_id}" ${preset === l.user_id ? 'selected' : ''}>${esc(l.display_name)}</option>`).join('')}</select>` : '';
  return `<form class="card af" novalidate data-type="${defType}">
    <div class="addrow"><input class="input" name="title" maxlength="300" placeholder="${t('addPh')}" required><button class="btn">${t('add')}</button></div>
    <div class="addrow" style="margin-top:8px">${who}<div class="seg" style="flex:2 1 220px">${['daily', 'weekly', 'once'].map(x => `<button type="button" data-ty="${x}" class="${x === defType ? 'on' : ''}">${t(x)}</button>`).join('')}</div></div>
    <label class="field due" style="display:${defType === 'once' ? 'flex' : 'none'}"><span>${t('due')}</span><input class="input" type="date" name="due"></label>
    ${forMgr ? `<div class="tpl"><span>${t('suggest')}</span>${t('tpl').map(x => `<button type="button" class="chipbtn" data-tpl="${esc(x)}">${esc(x)}</button>`).join('')}</div>` : ''}
  </form>`;
}
function wireAdd(root) {
  root.querySelectorAll('form.af').forEach(f => {
    let ty = f.dataset.type;
    f.querySelectorAll('[data-tpl]').forEach(b => b.onclick = () => { f.title.value = b.dataset.tpl; f.title.focus(); });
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
    (list.length ? `<div class="ordhint">${t('swipeHint')}</div>` : '') +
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
  let star = null, best = 0;
  if (L.length > 1) L.forEach(l => { const sc = weekScore(l.user_id); if (sc > best + 1e-9) { best = sc; star = l.user_id; } else if (Math.abs(sc - best) < 1e-9) star = best > 0 ? null : star; });
  m.innerHTML = installBar() + (late ? `<div class="duebar bad"><div>${t('needsYou')}: ${t('teamLate', late)}</div></div>` : '') +
    `<div class="grid5">${L.map(l => {
      const lm = all.filter(x => x.assignee === l.user_id), a = cnt(todayList(lm)), w = cnt(weekList(lm)), ll = lm.filter(isLate).length;
      return `<button class="lcard ${l.user_id === S.sel ? 'on' : ''}" style="--c:${esc(l.color)}" data-sel="${l.user_id}">
        <div class="top"><div class="av">${esc(initials(l.display_name))}</div><div style="min-width:0"><h3>${esc(l.display_name)}</h3><div class="sub">${ll ? esc(t('nLate', ll)) : esc(t('ofDone', a.done, a.total))}</div></div></div>
        <div class="lmeta">${l.user_id === star ? `<span class="crown">👑 ${t('starWeek')}</span>` : ''}${roleChip(l)}${deptChip(l)}</div>
        <div class="bars"><div class="bar">${t('today')} ${a.done}/${a.total}<div class="track"><div class="fill" style="width:${pctOf(a)}%"></div></div></div>
        <div class="bar">${t('week')} ${w.done}/${w.total}<div class="track"><div class="fill" style="width:${pctOf(w)}%"></div></div></div></div></button>`;
    }).join('')}</div>
    <div class="card" style="--c:${esc(sel.color)}"><div class="lpanel-h"><div class="av">${esc(initials(sel.display_name))}</div><b style="flex:1">${esc(sel.display_name)}</b><span class="pill">${pctOf(ct)}%</span></div><div class="lmeta" style="margin:-2px 0 8px">${roleChip(sel)}${deptChip(sel)}</div>
      ${trendBars(sel.user_id)}${streakOf(sel.user_id) ? `<div class="hint" style="margin-top:4px">🔥 ${esc(t('streak', streakOf(sel.user_id)))}</div>` : ''}
      ${ci && (ci.mood || ci.win) ? `<div class="ci">${esc(ci.mood)} ${ci.win ? esc(ci.win) : ''}</div>` : ''}${ci?.blocker ? `<div class="needs">⚠ ${esc(ci.blocker)}</div>` : ''}</div>` +
    section(t('secToday'), td) + section(t('secWeek'), wk, false) + (td.length || wk.length ? `<div class="ordhint">${t('swipeHint')}</div>` : '') +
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
        <div class="memi"><b>${esc(x.display_name)}</b><div class="lmeta">${roleChip(x)}${deptChip(x)}</div></div>
        ${isOwner() && x.user_id !== S.team.owner_id ? `<button class="btn small ghost" data-edit="${x.user_id}">${t('editMember')}</button>` : ''}
        ${x.role !== 'manager' ? `<button class="btn small ghost" data-code="${x.user_id}">${t('resetCode')}</button><button class="btn small ghost" data-rm="${x.user_id}">${t('remove')}</button>` : ''}</div>`).join('')}
      ${isOwner() ? '' : `<p class="hint" style="margin-top:8px">${t('ownerOnly')}</p>`}</div>
    <footer>${t('footer')}</footer>`;
  $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(url); toast(t('copied')); } catch { prompt('', url); } };
  if ($('#sh')) $('#sh').onclick = () => navigator.share({ title: t('app'), text: msg }).catch(() => {});
  $('#nl').onclick = async () => { if (!confirm(t('newLinkQ'))) return; const { data, error } = await sb.rpc('new_invite_code', { p_team: S.teamId }); if (error) return fail(error); S.team.invite_code = data; renderMain(); };
  $('#rn').onsubmit = async e => { e.preventDefault(); const n = String(new FormData(e.target).get('n')).trim(); if (!n) return; const { error } = await sb.from('teams').update({ name: n }).eq('id', S.teamId); if (error) return fail(error); S.team.name = n; S.me.teams.name = n; toast(t('saved')); renderMain(); };
  m.querySelectorAll('[data-code]').forEach(b => b.onclick = () => makeCode(b.dataset.code));
  m.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => editMember(b.dataset.edit));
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
  const r = await sb.from('chat_reads').select('user_id,last_read_id,read_at').eq('team_id', S.teamId).eq('room', S.room);
  S.reads = r.data || [];
  markRead();
}
/* read receipts: each person stores the last message they saw in a room */
let readT;
function markRead() {
  const last = S.msgs.length ? S.msgs[S.msgs.length - 1].id : 0; if (!last) return;
  const mine = S.reads.find(x => x.user_id === S.user.id); if (mine && mine.last_read_id >= last) return;
  clearTimeout(readT);
  readT = setTimeout(() => sb.from('chat_reads').upsert({ team_id: S.teamId, room: S.room, user_id: S.user.id, last_read_id: last, read_at: new Date().toISOString() }).then(() => {}), 400);
}
function seenBy(m) { return S.reads.filter(r => r.user_id !== S.user.id && r.last_read_id >= m.id).map(r => memberName(r.user_id)); }
function seenLine(m) {
  const names = seenBy(m);
  if (!names.length) return `<span class="rc">✓ ${t('sent')}</span>`;
  const dm = S.room !== 'team';
  return `<span class="rc seen">✓✓ ${dm ? t('seen') : esc(t('seenBy', names.slice(0, 3).join('، ') + (names.length > 3 ? ' +' + (names.length - 3) : '')))}</span>`;
}
function onRead(r) {
  if (!S.chatOpen || r.room !== S.room || r.team_id !== S.teamId) return;
  S.reads = S.reads.filter(x => x.user_id !== r.user_id).concat(r); drawMsgs(false);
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
function drawMsgs(scroll = true) {
  const box = $('#msgs'); if (!box) return;
  const lastMine = [...S.msgs].reverse().find(x => x.sender === S.user.id);
  box.innerHTML = S.msgs.length ? S.msgs.map(x => { const me = x.sender === S.user.id;
    return `<div class="chmsg ${me ? 'me' : ''}">${!me ? `<div class="who">${esc(memberName(x.sender))}</div>` : ''}<div class="tx">${esc(x.body)}</div><div class="tm">${timeOnly(x.created_at)}${me ? ' · ' + (x === lastMine ? seenLine(x) : (seenBy(x).length ? '<span class="rc seen">✓✓</span>' : '<span class="rc">✓</span>')) : ''}</div></div>`; }).join('') : `<div class="chempty">${t('noMsgs')}</div>`;
  if (scroll) box.scrollTop = box.scrollHeight;
}
function onMsg(x) {
  if (S.chatOpen && x.room === S.room) { if (!S.msgs.some(y => y.id === x.id)) { S.msgs.push(x); drawMsgs(); markRead(); } return; }
  if (x.sender !== S.user.id) { S.unread[x.room] = true; drawRooms(); if ($('#bnav')) renderNav(); }
}

/* ---------------- PWA ---------------- */
let deferredPrompt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; if ($('#main') && S.tab === 'today') renderMain(); });
addEventListener('offline', () => toast(t('offline')));
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
sb.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_OUT' && S.user) location.reload(); });

boot().catch(e => { console.error(e); $('#app').innerHTML = `<div class="loader"><div><p class="err">${esc(t('eGeneric'))}</p><button class="btn" onclick="location.reload()">↻</button></div></div>`; });
