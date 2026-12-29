// MT Bokra by Mohamed Tony. Each part looks for its own section, so the same file serves every page.
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ar = document.documentElement.lang === 'ar', still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const wa = (t) => 'https://wa.me/201008702744?text=' + encodeURIComponent(t);
$$('[data-wa]').forEach((a) => { a.href = wa(a.dataset.wa); });
const bar = $('#bar'), onScroll = [];
let tick = 0;
addEventListener('scroll', () => { tick ||= requestAnimationFrame(() => { tick = 0; onScroll.forEach((f) => f()); }); }, { passive: true });
// A row of buttons is one Tab stop; arrow keys move inside it
const rove = (els) => els.forEach((el, i) => el.addEventListener('keydown', (e) => {
  const d = { ArrowDown: 1, ArrowUp: -1, ArrowRight: ar ? -1 : 1, ArrowLeft: ar ? 1 : -1 }[e.key]; if (!d) return;
  e.preventDefault(); const to = els[(i + d + els.length) % els.length]; els.forEach((x) => { x.tabIndex = x === to ? 0 : -1; }); to.focus();
}));

// Phone menu
const menu = $('#menu'), nav = $('#nav');
const shut = (open = false) => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
menu.addEventListener('click', () => shut(!nav.classList.contains('open')));
nav.addEventListener('click', () => shut());
addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { shut(); menu.focus(); } });
document.addEventListener('click', (e) => { if (!bar.contains(e.target)) shut(); });

// Changing language keeps your place on the page
$('#lang').addEventListener('click', (e) => {
  const here = $$('main > section[id]').findLast((s) => s.getBoundingClientRect().top < innerHeight * 0.4);
  if (here && here.id !== 'top') e.currentTarget.hash = here.id;
});

// The change button: green marble, burgundy and travertine, black and white marble. The choice is remembered.
const root = document.documentElement, lookBtn = $('#look'), said = $('#lookname');
const LOOK = { 1: ar ? 'رخام أخضر ونحاس' : 'Green marble and brass', 2: ar ? 'نبيتي وترافرتين' : 'Burgundy and travertine', 3: ar ? 'رخام أبيض وأسود' : 'Black and white marble' };
const tint = () => { $('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue($('.hero') ? '--paper' : '--barbg').trim(); };
let quiet = 0, busy = false;
tint();
lookBtn.addEventListener('click', async () => {
  if (busy) return; busy = true;
  const k = String(root.dataset.look % 3 + 1), n = ['brass', 'wine', 'black'][k - 1];
  const files = [`t-${['green', 'trav', 'white'][k - 1]}`]; if ($('.ink')) files.push(`i-${n}${innerWidth <= 700 ? '-m' : ''}`);
  await Promise.race([Promise.allSettled(files.map((f) => { const i = new Image(); i.src = `img/${f}.webp`; return i.decode(); })), new Promise((r) => setTimeout(r, 1500))]);
  const put = () => { root.dataset.look = k; mtInk($('.ink')); tint(); dispatchEvent(new Event('look')); };
  if (document.startViewTransition && !still) document.startViewTransition(put); else put();
  try { localStorage.setItem('mtb-look', k); } catch {}
  said.textContent = LOOK[k]; said.classList.add('on'); clearTimeout(quiet); quiet = setTimeout(() => said.classList.remove('on'), 1900); busy = false;
});

// 1. The house: three rooms light by themselves, scrolling lights the rest, a tap switches one, then night falls
const hero = $('.hero');
if (hero) {
  const now = $('#now'), who = $('#who'), first = now.textContent, polys = $$('.hit polygon');
  const order = ['entry', 'living', 'master', 'majlis', 'dining', 'kitchen', 'stair', 'girls', 'boys'], own = {}, on = {}, auto = new Set();
  let lit = false;
  const words = ar ? { n: (k) => `منوّر ${k} من 9`, all: 'خلاص، البيت منوّر. انزل وادخله.', off: 'اتطفت', c: '، ' } : { n: (k) => `${k} of 9 lit`, all: 'All lit. Scroll down and step inside.', off: 'off', c: ', ' };
  const load = (img) => { if (!img || !img.dataset.src) return; const so = img.previousElementSibling; so.srcset = so.dataset.srcset; img.src = img.dataset.src; delete img.dataset.src; };
  const calm = () => { hero.classList.remove('calm'); hero.classList.toggle('calm', $('.say').offsetHeight > innerHeight * (innerWidth < 900 ? 0.62 : 0.86)); };
  const paint = (last) => {
    const span = hero.offsetHeight - innerHeight, p = span > 0 ? Math.min(1, Math.max(0, scrollY / span)) : 0;
    if (p > 0.02) { order.forEach((r) => load($('.r-' + r))); load($('.dusk')); }
    order.forEach((r, i) => {
      const want = own[r] ?? (auto.has(r) || p > 0.06 + i * 0.07);
      if (want === !!on[r]) return;
      on[r] = want; load($('.r-' + r)); $('.r-' + r).classList.toggle('on', want); $(`[data-r=${r}]`).setAttribute('aria-pressed', want);
    });
    const k = order.filter((r) => on[r]).length, dark = p > 0.72;
    if (dark !== lit) { lit = dark; hero.classList.toggle('lit', lit); if (lit) who.hidden = true; }
    bar.classList.toggle('lit', lit); bar.classList.toggle('solid', scrollY > (hero.classList.contains('calm') ? 10 : hero.offsetHeight - innerHeight + 12));
    const t = last ? $(`[data-r=${last}]`).getAttribute('aria-label') + (on[last] ? '' : ' ' + words.off) + words.c + words.n(k) : k === 9 ? words.all : k > 3 ? words.n(k) : first;
    if (now.textContent !== t) now.textContent = t;
  };
  const name = (g) => { const b = g.getBBox(); who.textContent = g.getAttribute('aria-label'); who.style.left = (b.x + b.width / 2) / 24 + '%'; who.style.top = (b.y + b.height / 2) / 18 + '%'; who.hidden = false; };
  polys.forEach((g) => {
    const flip = () => { const r = g.dataset.r; own[r] = !on[r]; paint(r); name(g); };
    g.addEventListener('click', flip);
    g.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { load($('.r-' + g.dataset.r)); name(g); } });
    g.addEventListener('focus', () => { if (g.matches(':focus-visible')) name(g); });
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
  });
  rove(polys); $('#house').addEventListener('pointerleave', () => { who.hidden = true; });
  calm(); document.fonts?.ready.then(calm); let wide = innerWidth;
  addEventListener('look', () => { calm(); setTimeout(() => document.fonts?.ready.then(() => { calm(); paint(); }), 60); });
  addEventListener('resize', () => { if (innerWidth !== wide) { wide = innerWidth; calm(); } paint(); });
  onScroll.push(() => paint()); paint();
  ['entry', 'living', 'master'].forEach((r, i) => setTimeout(() => { auto.add(r); paint(); }, still ? 0 : 700 + i * 550));
}

// 2. The blue hour house: rooms, arrows, a swipe, and the living room walls
const view = $('#view');
let tone = '';
if (view) {
  const tabs = $$('#tabs button'), pots = $$('#pots button'), cap = $('#cap'), label = $('#tone');
  let at = tabs.findIndex((b) => b.dataset.v === 'living'), wall = 'b-living', run = 0;
  const show = (file, alt) => {
    const me = ++run, next = new Image(); next.sizes = '100vw'; next.srcset = `img/${file}-m.webp 900w, img/${file}.webp 1440w`; next.src = `img/${file}.webp`;
    const put = () => { if (me !== run) return; view.srcset = next.srcset; view.src = next.src; view.alt = alt; if (!still) view.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' }); };
    next.decode().then(put, put);
  };
  const room = (i, move = true) => {
    at = (i + tabs.length) % tabs.length; const b = tabs[at];
    tabs.forEach((x) => { x.setAttribute('aria-pressed', x === b); x.tabIndex = x === b ? 0 : -1; });
    cap.innerHTML = ''; cap.append(b.textContent + ' ', Object.assign(document.createElement('bdi'), { textContent: `${at + 1} / ${tabs.length}` }));
    show(b.dataset.v === 'living' ? wall : 'b-' + b.dataset.v, b.textContent);
    if (move) b.parentElement.scrollTo({ left: b.offsetLeft - (b.parentElement.clientWidth - b.offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' });
  };
  tabs.forEach((b, i) => b.addEventListener('click', () => room(i))); rove(tabs);
  $('#next').addEventListener('click', () => room(at + 1)); $('#prev').addEventListener('click', () => room(at - 1));
  let x0 = null; const frame = $('#frame');
  frame.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  frame.addEventListener('touchend', (e) => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) room(at + (d < 0 ? 1 : -1) * (ar ? -1 : 1)); });
  pots.forEach((b) => b.addEventListener('click', () => {
    pots.forEach((x) => x.setAttribute('aria-pressed', x === b)); wall = b.dataset.img; label.textContent = b.textContent; tone = wall === 'b-living' ? '' : b.textContent;
    room(tabs.findIndex((t) => t.dataset.v === 'living')); write();
  }));
}

// 3. Empty and furnished
const slide = $('#slide');
if (slide) {
  const drag = $('#drag'), setX = (v) => slide.style.setProperty('--x', v + '%');
  let touched = false;
  drag.addEventListener('input', () => { touched = true; setX(drag.value); });
  const seen = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return; seen.disconnect(); if (still) return;
    const a = ar ? 6 : 94, t0 = performance.now();
    const go = (t) => { if (touched) return; const k = Math.min(1, (t - t0) / 1500), v = a + (52 - a) * (1 - (1 - k) ** 4); setX(v); drag.value = v; if (k < 1) requestAnimationFrame(go); };
    requestAnimationFrame(go);
  }, { threshold: 0.45 });
  seen.observe(slide);
}

// 4. The order writes its own WhatsApp message from the answers
const form = $('#form');
function write() {
  if (!form) return;
  const have = $('[name=have]:checked').value, what = $('[name=what]:checked').value, firm = what === 'company', size = $('#size').value.trim(), place = $('#place').value.trim();
  $('#haves').hidden = firm;
  let t;
  if (ar) {
    t = firm ? 'أهلاً MT Bokra، إحنا شركة تشطيب ومحتاجين تصميمات 3D لعملائنا.' : `أهلاً MT Bokra، ممكن أشوف ${what} 3D؟`;
    if (size) t += ` المساحة حوالي ${size} متر${place ? '،' : '.'}`;
    if (place) t += `${size ? '' : ' المكان'} في ${place}.`;
    if (tone) t += ` وعجبني لون الحيطة «${tone}».`;
    t += firm ? ' ممكن تفاصيل الباقة الشهرية؟' : ` عندي ${have} ${have === 'صور' ? 'وهبعتها' : 'وهبعته'} هنا.`;
  } else {
    t = firm ? "Hi MT Bokra, we're a finishing company and need 3D designs for our clients." : `Hi MT Bokra, I'd like to see ${what} in 3D.`;
    if (size || place) t += ` It's${size ? ` about ${size} m²` : ''}${place ? ` in ${place}` : ''}.`;
    if (tone) t += ` I liked the "${tone}" wall colour.`;
    t += firm ? ' Could you send me the details of the monthly package?' : ` I have ${have} and I'll send ${have === 'photos' ? 'them' : 'it'} here.`;
  }
  $('#msg').textContent = t; $('#send').href = wa(t);
}
if (form) { form.addEventListener('input', write); form.addEventListener('submit', (e) => { e.preventDefault(); $('#send').focus(); }); write(); }

// 5. Videos load only when asked for, one at a time
const near = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.poster = e.target.dataset.poster; near.unobserve(e.target); } }), { rootMargin: '600px' });
$$('.reel').forEach((r) => {
  const v = $('video', r); near.observe(v);
  $('button', r).addEventListener('click', () => { $$('.reel video').forEach((o) => o !== v && o.pause()); r.classList.add('play'); v.controls = true; v.play().catch(() => {}); v.focus(); });
});

// 6. Your shop's name on the sign
const shop = $('#shop');
if (shop) {
  const sign = $('#sign'), blank = sign.textContent, go = $('#shopgo');
  const name = () => {
    const n = shop.value.trim(); sign.textContent = n || blank; sign.style.fontSize = n.length > 12 ? '1.6rem' : '';
    go.href = wa(ar ? `أهلاً MT Bokra، ممكن تفاصيل عن موقع لمحل${n ? ' «' + n + '»' : 'ي'}؟` : `Hi MT Bokra, I'd like to know about a website for my shop${n ? ' "' + n + '"' : ''}.`);
  };
  shop.addEventListener('input', name); name();
}

// 7. The sample store: one outfit colour, one screen
const wear = $('#wear');
if (wear) {
  const phone = $('#gb'), box = $('#sample'), all = $$('button', wear), src = (c) => `img/gb-${c}-${ar ? 'ar' : 'en'}.webp`;
  const load = () => all.forEach((b) => { new Image().src = src(b.dataset.c); });
  new IntersectionObserver((s, o) => { if (s[0].isIntersecting) { o.disconnect(); load(); } }).observe(wear);
  wear.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    all.forEach((x) => x.setAttribute('aria-pressed', x === b)); phone.src = src(b.dataset.c); box.dataset.c = b.dataset.c;
  });
}

// 8. On phones, a way to the prices stays in reach, but never over the order form or a video
const bottom = $('#dock');
if (bottom) {
  const hide = ['#order', '#videos', '#contact'].map((s) => $(s));
  const dock = () => bottom.classList.toggle('up', hero.getBoundingClientRect().bottom < innerHeight * 0.3 && !hide.some((s) => { const b = s.getBoundingClientRect(); return b.top < innerHeight * 0.85 && b.bottom > 120; }));
  onScroll.push(dock); dock();
}
}
