import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { dress, makeProbes, shoot, probeOf, PICK } from './look.js';
import { Walk, EYE } from './walk.js';

const $ = (q) => document.querySelector(q);
const T = {
  ar: { title: 'شقتي', load: 'بيحمّل الشقة…', fail: 'الشقة مش راضية تحمّل. جرّب تفتح الصفحة تاني.', bright: 'الإضاءة', speed: 'سرعة المشي', walk: 'اسحب عشان تبص حواليك، ودوس على الأرض عشان تمشي لها.', orbit: 'اسحب عشان تلف الشقة، ودوس على أي أوضة عشان تدخلها.', tour: 'جولة تلقائية', top: 'نظرة من فوق', set: 'إعدادات', paint: 'الألوان والأرضيات', lang: 'EN',
    walls: 'لون الحوائط', floors: 'الأرضيات', kitchen: 'لون دواليب المطبخ', whole: 'الشقة كلها', here: 'الأوضة دي', reset: 'رجّع الأصلي', close: 'إقفال', tiled: 'الحمام متبلط بالبلاط البيج بتاعك.', notes: 'المقاسات والحوائط والأبواب والشبابيك من مخططات الشقة. ارتفاع السقف وعمق البلكونة والمباني اللي بره تقديرية، والعفش اقتراح تصميم.' },
  en: { title: 'My apartment', load: 'Loading the apartment…', fail: 'The apartment would not load. Try opening the page again.', bright: 'Brightness', speed: 'Walking speed', walk: 'Drag to look around. Tap the floor to walk there.', orbit: 'Drag to turn the apartment. Tap a room to go in.', tour: 'Guided tour', top: 'View from above', set: 'Settings', paint: 'Colours and floors', lang: 'ع',
    walls: 'Wall colour', floors: 'Floors', kitchen: 'Kitchen cabinets', whole: 'Whole apartment', here: 'This room', reset: 'Back to the original', close: 'Close', tiled: 'The bathroom keeps your beige tile.', notes: 'Sizes, walls, doors and windows follow the apartment plans. Ceiling height, balcony depth and the buildings outside are estimates. Furniture is a design proposal.' },
};
// name, where you arrive, what you look at, label point and real size
const ROOMS = [
  { k: 'living', ar: 'الريسبشن', en: 'Living room', at: [2.98, 4.25], see: [0.75, 1.42, 0.95], lab: [1.7, 2.6], size: '3.42 × 4.77 m' },
  { k: 'kitchen', ar: 'المطبخ', en: 'Kitchen', at: [1.5, 6.38], see: [2.8, 6.98, 1.0], lab: [2.2, 6.5], size: '1.87 × 2.29 m' },
  { k: 'laundry', ar: 'بلكونة الغسالة', en: 'Laundry', at: [3.12, 6.72], see: [4.75, 6.78, 0.95], lab: [4.0, 6.85], size: '1.64 × 0.84 m' },
  { k: 'corr', ar: 'الطرقة', en: 'Hall', at: [3.72, 3.6], see: [6.2, 3.75, 1.2], lab: [4.2, 3.6], size: '1.50 × 1.04 m' },
  { k: 'bath', ar: 'الحمام', en: 'Bathroom', at: [4.38, 4.52], see: [4.12, 6.1, 0.95], lab: [4.25, 5.2], size: '1.36 × 1.94 m' },
  { k: 'master', ar: 'أوضة النوم الماستر', en: 'Master bedroom', at: [5.45, 5.42], see: [7.6, 3.95, 0.85], lab: [6.6, 4.5], size: '3.04 × 3.32 m' },
  { k: 'kids', ar: 'أوضة الأطفال', en: 'Kids room', at: [4.36, 2.66], see: [6.1, 0.75, 0.8], lab: [5.3, 1.4], size: '3.11 × 2.96 m' },
  { k: 'balcony', ar: 'البلكونة', en: 'Balcony', at: [1.42, 0.0], see: [2.9, -4, 0.55], lab: [1.7, -0.4], size: '3.42 × 1.20 m' },
  { k: 'entry', ar: 'المدخل', en: 'Entrance', at: [0.6, 7.15], see: [0.8, 3.2, 1.25], lab: [0.6, 6.4], size: '1.16 × 2.43 m' },
];
const TOUR = ['entry', 'living', 'kitchen', 'laundry', 'kids', 'bath', 'master', 'balcony', 'living'];
const START = ROOMS[0];
let lang = 'ar'; try { lang = localStorage.getItem('lang') || 'ar'; } catch { /* private mode */ }

// ---------------------------------------------------------------- stage
const view = $('#view'), renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
let dpr = Math.min(devicePixelRatio || 1, 2);
renderer.setPixelRatio(dpr); renderer.toneMapping = THREE.CustomToneMapping; renderer.toneMappingExposure = 1.1; view.append(renderer.domElement);
const plain = new THREE.Color(0xe4dccf), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(70, 1, 0.06, 400);
const orbit = new OrbitControls(cam, view); orbit.enableDamping = true; orbit.dampingFactor = 0.08; orbit.minDistance = 4; orbit.maxDistance = 40; orbit.maxPolarAngle = 1.25; orbit.enabled = false; orbit.zoomSpeed = 0.8;
let dirty = true, W = 1, H = 1, groups = null, probes = null, walk = null, nav = null, sky = null;
const wake = () => { dirty = true; };
orbit.addEventListener('change', wake);
function size() { W = view.clientWidth || 1; H = view.clientHeight || 1; renderer.setSize(W, H, false); cam.aspect = W / H; lens(); wake(); }
function lens() { cam.fov = mode === 'walk' ? (W < H ? 78 : 64) : 40; cam.updateProjectionMatrix(); }

// ---------------------------------------------------------------- state
let mode = 'walk', zone = 'living', tour = -1, tourWait = 0;
const me = { x: 2.98, y: 4.25, z: 0, yaw: 0, pitch: -0.05, eye: 0 };   // plan metres, z is the floor underfoot
let route = null, turn = null;                                              // path being walked, view being turned to
const keys = {}, stick = { x: 0, y: 0 };
const yawTo = (x, y, a, b) => Math.atan2(-(a - x), -(b - y));
const near = (a) => Math.atan2(Math.sin(a), Math.cos(a));

function zoneAt(x, y) { for (const [k, rs] of Object.entries(nav.zones)) for (const r of rs) if (x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]) return k; return null; }
let spot = [99, 99];
function show() {
  const up = mode === 'walk', inside = up, eyes = inside ? walk.seen(me.x, me.y, nav).add(zone) : null; spot = [me.x, me.y];
  scene.background = up ? sky : plain;
  for (const g of Object.values(groups)) {
    const { zone: z, up: u } = g.userData;
    if (z === 'cap') { g.visible = !up; continue; }
    if (z === 'far') { g.visible = up; continue; }
    if (u && !up) { g.visible = false; continue; }
    g.visible = !inside || !(z in nav.zones) || eyes.has(z);
  }
}
function setZone() { const z = zoneAt(me.x, me.y); const n = z || zone; if (n !== zone) { zone = n; show(); needProbe(probeOf(zone)); mark(); } else if (Math.hypot(me.x - spot[0], me.y - spot[1]) > 0.2) show(); }

function go(k) {
  const r = ROOMS.find((q) => q.k === k); if (!r || !walk) return;
  const was = mode; stopTour(false);
  if (was !== 'walk') { enter(r); return; }
  walkTo(r.at[0], r.at[1], r.see);
}
function pose(r) { const [x, y] = r.at; me.x = x; me.y = y; me.z = walk.ground(x, y, 0.02) ?? 0; me.eye = me.z; me.yaw = yawTo(x, y, r.see[0], r.see[1]); me.pitch = Math.atan2(r.see[2] - EYE - me.z, Math.hypot(r.see[0] - x, r.see[1] - y)); }
function enter(r) { setMode('walk'); route = null; turn = null; pose(r); zone = ''; setZone(); hint('walk'); wake(); }
function walkTo(x, y, see) {
  const p = walk.path(me.x, me.y, x, y); if (!p) return false;
  if (p.length < 2) { route = null; turn = see ? { see, t: 1.2 } : null; return true; }
  let L = 0; const s = [0]; for (let i = 1; i < p.length; i++) { L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); s.push(L); }
  route = { p, s, L, d: 0, v: tour >= 0 ? 1.25 : Math.max(1.5, Math.min(3.2, L / 3.2)), see }; turn = null; wake(); return true;
}
function along(R, d) { d = Math.max(0, Math.min(R.L, d)); let i = 1; while (i < R.s.length - 1 && R.s[i] < d) i++; const a = R.s[i - 1], t = R.s[i] > a ? (d - a) / (R.s[i] - a) : 0; return [R.p[i - 1][0] + (R.p[i][0] - R.p[i - 1][0]) * t, R.p[i - 1][1] + (R.p[i][1] - R.p[i - 1][1]) * t]; }

function setMode(m) {
  mode = m; const w = m === 'walk'; orbit.enabled = !w; $('#stick').hidden = !w || !touch; $('#bTop').setAttribute('aria-pressed', String(!w)); $('#labels').hidden = w; $('#map').hidden = !w; lens();
  if (!w) { route = turn = null; const f = W < H ? 1.95 : 1; cam.position.set(4.03, 14.6 * f, 3.3 + 5.2 * f); orbit.target.set(4.03, 0, 3.3); orbit.update(); }
  if (groups) show(); mark(); wake();
}
function startTour() { const r0 = ROOMS.find((q) => q.k === TOUR[0]); if (mode !== 'walk') enter(r0); tour = 0; tourWait = 0.6; $('#bTour').setAttribute('aria-pressed', 'true'); pose(r0); zone = ''; setZone(); wake(); }
function stopTour(clear = true) { if (tour < 0) return; tour = -1; $('#bTour').setAttribute('aria-pressed', 'false'); if (clear) route = turn = null; }

// ---------------------------------------------------------------- every frame
function step(dt) {
  if (mode !== 'walk') { orbit.update(); return; }
  if (route) {
    const R = route, ease = Math.min(1, 0.25 + R.d / 0.8, 0.12 + (R.L - R.d) / 0.9); R.d += R.v * ease * dt;
    const [x, y] = along(R, R.d); me.x = x; me.y = y; const g = walk.ground(x, y, me.z + 0.05); if (g !== null) me.z = g;
    const left = R.L - R.d, [ax, ay] = along(R, R.d + 1.1);
    let want = me.yaw, p = -0.04;
    if (R.see && left < 1.3) { want = yawTo(x, y, R.see[0], R.see[1]); p = Math.atan2(R.see[2] - EYE - me.z, Math.hypot(R.see[0] - x, R.see[1] - y)); }
    else if (Math.hypot(ax - x, ay - y) > 0.15 && (R.see || left > 0.8)) want = yawTo(x, y, ax, ay);
    me.yaw += near(want - me.yaw) * Math.min(1, dt * 4.2); me.pitch += (p - me.pitch) * Math.min(1, dt * 3);
    if (R.d >= R.L - 0.01) { route = null; if (R.see) turn = { see: R.see, t: 1.2 }; }
    dirty = true;
  } else if (turn) {
    const s = turn.see, k = Math.min(1, dt * 4); me.yaw += near(yawTo(me.x, me.y, s[0], s[1]) - me.yaw) * k; me.pitch += (Math.atan2(s[2] - EYE - me.z, Math.hypot(s[0] - me.x, s[1] - me.y)) - me.pitch) * k;
    turn.t -= dt; if (turn.t <= 0) turn = null; dirty = true;
  }
  if (tour >= 0 && !route && !turn) {
    tourWait -= dt; me.yaw += dt * 0.09; dirty = true;
    if (tourWait <= 0) { tour++; if (tour >= TOUR.length) stopTour(); else { const r = ROOMS.find((q) => q.k === TOUR[tour]); walkTo(r.at[0], r.at[1], r.see); tourWait = 2.6; } }
  }
  const f = (keys.f ? 1 : 0) - (keys.b ? 1 : 0) - stick.y, s = (keys.r ? 1 : 0) - (keys.l ? 1 : 0) + stick.x, q = (keys.tr ? 1 : 0) - (keys.tl ? 1 : 0);
  if (q) { me.yaw -= q * 1.7 * dt; turn = null; dirty = true; }
  if (Math.abs(f) + Math.abs(s) > 0.02) {
    if (route || tour >= 0) stopTour(); route = turn = null;
    const n = Math.max(1, Math.hypot(f, s)), v = +$('#sp').value * dt / n, c = Math.cos(me.yaw), d = Math.sin(me.yaw);
    [me.x, me.y, me.z] = walk.move(me.x, me.y, me.z, (-d * f + c * s) * v, (-c * f - d * s) * v); dirty = true;
  }
  if (Math.abs(me.eye - me.z) > 0.002) { me.eye += (me.z - me.eye) * Math.min(1, dt * 9); dirty = true; }
  if (dirty) {
    setZone(); const e = me.eye + EYE, c = Math.cos(me.pitch);
    cam.position.set(me.x, e, me.y); cam.lookAt(me.x - Math.sin(me.yaw) * c, e + Math.sin(me.pitch), me.y - Math.cos(me.yaw) * c);
  }
}
// reflections: the room you stand in first, the others when the page is idle
const queue = []; let pmrem = null;
function needProbe(k) { if (!probes || probes[k].ready) return; const i = queue.indexOf(k); if (i >= 0) queue.splice(i, 1); queue.unshift(k); }
function probeWork() {
  const k = queue.shift(); if (!k || probes[k].ready) return;
  const vis = Object.values(groups).map((g) => [g, g.visible]); const c = probes[k].pos.value, eyes = k === 'out' ? null : walk.seen(c.x, c.z, nav); for (const [g] of vis) g.visible = g.userData.zone !== 'cap' && (!eyes || !(g.userData.zone in nav.zones) || eyes.has(g.userData.zone));
  const e = renderer.toneMapping; shoot(renderer, scene, probes[k], pmrem, k === 'living' || k === 'bath' ? 256 : 128); renderer.toneMapping = e;
  for (const [g, v] of vis) g.visible = v; wake();
}
let last = 0, slow = 0, fast = 0, count = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000 || 0.016), raw = now - last; last = now;
  step(dt);
  if (queue.length && ++count % 6 === 0) probeWork();
  if (!dirty) return;
  // keep it smooth: lower the pixel ratio on phones that struggle, raise it again when there is room
  if (raw > 42 && raw < 400) slow++; else if (raw < 24) fast++;
  if (slow > 24) { slow = fast = 0; if (dpr > 1) { dpr = Math.max(1, dpr - 0.25); renderer.setPixelRatio(dpr); size(); } } else if (slow + fast > 240) slow = fast = 0;
  dirty = mode !== 'walk' ? false : dirty; renderer.render(scene, cam); dirty = false; if (mode === 'walk') drawMap(); else place();
}

// ---------------------------------------------------------------- map, labels, chips
const mc = $('#map canvas'), mx = mc.getContext('2d'); let mapBase = null;
const MX = -0.3, MY = -1.05, MS = 336 / 8.66, mp = (x, y) => [(x - MX) * MS, (y - MY) * MS];
function baseMap() {
  mapBase = document.createElement('canvas'); mapBase.width = mc.width; mapBase.height = mc.height; const c = mapBase.getContext('2d');
  const R = (w) => { const [a, b] = mp(w[0], w[1]); c.fillRect(a, b, (w[2] - w[0]) * MS, (w[3] - w[1]) * MS); };
  c.fillStyle = '#e9e1d4'; c.fillRect(0, 0, mc.width, mc.height); c.fillStyle = '#fbf8f3'; Object.values(nav.zones).flat().forEach(R); c.fillStyle = '#fbf8f3'; nav.floor.forEach(R);
  c.fillStyle = '#3b362f'; nav.map.forEach(R); c.fillStyle = '#7fb3d0'; nav.win.forEach(R);
}
function drawMap() {
  if (!mapBase) return; mx.drawImage(mapBase, 0, 0); const [x, y] = mp(me.x, me.y), a = -me.yaw - Math.PI / 2;
  mx.fillStyle = 'rgba(31,74,56,.25)'; mx.beginPath(); mx.moveTo(x, y); mx.arc(x, y, 60, a - 0.55, a + 0.55); mx.fill(); mx.fillStyle = '#1f4a38'; mx.beginPath(); mx.arc(x, y, 11, 0, 7); mx.fill(); mx.lineWidth = 4; mx.strokeStyle = '#fff'; mx.stroke();
}
$('#map').addEventListener('click', (e) => { const r = mc.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 8.66 + MX, y = (e.clientY - r.top) / r.height * 9 + MY; stopTour(); walkTo(x, y); });
const v3 = new THREE.Vector3(), labs = [];
function place() { for (const [el, r] of labs) { v3.set(r.lab[0], 1.2, r.lab[1]).project(cam); el.style.transform = `translate(${((v3.x + 1) / 2 * W).toFixed(1)}px,${((1 - v3.y) / 2 * H).toFixed(1)}px) translate(-50%,-50%)`; } }
function mark() { if (!$('#paint').hidden) swatches(); for (const b of $('#rooms').children) { const on = mode === 'walk' && b.dataset.k === zone; if (on !== b.classList.contains('on')) { b.classList.toggle('on', on); if (on) b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); } } }
let ht = 0; function hint(k) { const h = $('#hint'); h.textContent = T[lang][k]; h.style.opacity = 1; clearTimeout(ht); ht = setTimeout(() => { h.style.opacity = 0; }, 5200); }
function words() {
  const t = T[lang]; document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-t]').forEach((e) => { e.textContent = t[e.dataset.t]; }); const lt = $('#lt'); if (lt) lt.textContent = t.load; $('#bLang').textContent = t.lang; $('#bLang').setAttribute('aria-label', lang === 'ar' ? 'English' : 'العربية');
  $('#bTour').setAttribute('aria-label', t.tour); $('#bTour').title = t.tour; $('#bTop').setAttribute('aria-label', t.top); $('#bTop').title = t.top; $('#bSet').setAttribute('aria-label', t.set); $('#bSet').title = t.set; $('#bPaint').setAttribute('aria-label', t.paint); $('#bPaint').title = t.paint; $('#pClose').setAttribute('aria-label', t.close);
  $('#rooms').replaceChildren(...ROOMS.map((r) => { const b = document.createElement('button'); b.textContent = r[lang]; b.dataset.k = r.k; b.onclick = () => go(r.k); return b; }));
  labs.length = 0; $('#labels').replaceChildren(...ROOMS.map((r) => { const b = document.createElement('button'); b.className = 'lab'; b.append(r[lang]); const s = document.createElement('small'); s.textContent = r.size; b.append(s); b.onclick = () => enter(r); labs.push([b, r]); return b; }));
  swatches(); mark(); wake();
}

// ---------------------------------------------------------------- colours, floors and kitchen cabinets
const ROOMKEY = { living: 'liv', corr: 'liv', entry: 'liv', kitchen: 'kit', laundry: 'kit', master: 'mas', kids: 'kid' }, FLOORKEY = { ...ROOMKEY, entry: 'kit' };
const WALLS = [['design', null], ['white', '#f3f0ea'], ['beige', '#e2d3bb'], ['greige', '#cfc6b9'], ['grey', '#c3c4c3'], ['sage', '#b7c1a9'], ['blue', '#b9c8d1'], ['rose', '#dcbfb1'], ['olive', '#8b8f74']];
const FLOORS = [['design', null], ['oak', 'f_oak.webp', 1.9, 0.42], ['herringbone', 'f_herring.webp', 3, 0.4], ['walnut', 'f_walnut.webp', 1.9, 0.38], ['cream', 'f_cream.webp', 2.4, 0.2], ['grey', 'f_grey.webp', 2.4, 0.24]];
const CABS = [['design', null], ['white', '#f0eee9'], ['sage', '#8fa38a'], ['navy', '#2f3e52'], ['wood', 'k_wood.webp'], ['black', '#2b2a2a']];
const NAMES = { ar: { design: 'الأصلي', white: 'أبيض', beige: 'بيج', greige: 'جريج', grey: 'رمادي', sage: 'أخضر هادي', blue: 'أزرق هادي', rose: 'وردي ترابي', olive: 'زيتي', oak: 'خشب أرو', herringbone: 'باركيه هيرنجبون', walnut: 'خشب جوز', cream: 'بورسلين كريمي', navy: 'كحلي', wood: 'خشب', black: 'أسود' }, en: { design: 'As designed', white: 'White', beige: 'Beige', greige: 'Greige', grey: 'Grey', sage: 'Sage', blue: 'Soft blue', rose: 'Dusty rose', olive: 'Olive', oak: 'Oak planks', herringbone: 'Herringbone', walnut: 'Walnut', cream: 'Cream porcelain', navy: 'Navy', wood: 'Wood', black: 'Black' } };
const FNAME = { ar: { grey: 'بورسلين رمادي' }, en: { grey: 'Grey porcelain' } };
const DESIGN = { w: { liv: '#e6ddcf', kit: '#eae3d6', mas: '#d8cdbd', kid: '#d5dacb' }, f: { liv: 'f_oak.webp', kit: 'f_cream.webp', mas: 'f_oak.webp', kid: 'f_oak.webp' }, k: '#8d8984' };
const GEO = { fliv: 1.9, fmas: 1.9, fkid: 1.9, fkit: 2.4, kcab: 1 };      // metres one picture covers in the model
let pickNow = { w: {}, f: {}, k: 'design' }, whole = true; const pics = {};
const tex = (f) => pics[f] || (pics[f] = fetch(f).then((r) => { if (!r.ok) throw new Error(f); return r.blob(); }).then((b) => pic(b, true, false)));
function fresh(...ks) { for (const k of ks) { probes[k].ready = false; queue.unshift(k); } wake(); }
const picture = (o) => (o[1] && o[1][0] !== '#' ? tex(o[1]) : Promise.resolve(null));
function dressUp(base, o, img) {
  for (const m of PICK[base] || []) {
    const was = m.userData.was; if (m.map && m.map !== was.map) m.map.dispose();
    if (o[0] === 'design') { m.color.copy(was.color); m.map = was.map; m.normalMap = was.normalMap; m.roughness = was.roughness; }
    else if (img) { const t = img.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.repeat.setScalar(GEO[base] / (o[2] || 1.4)); t.needsUpdate = true; m.color.set(0xffffff); m.map = t; m.normalMap = null; m.roughness = o[3] ?? was.roughness; }
    else { m.color.set(o[1]); m.map = null; }
    m.needsUpdate = true;
  }
  wake();
}
const PROBE4 = { liv: ['living', 'hall', 'entry'], kit: ['kitchen', 'laundry'], mas: ['master'], kid: ['kids'] };
const latest = {};      // the newest tap wins, however long a picture takes to arrive
async function choose(kind, name, save = true) {
  const o = (kind === 'k' ? CABS : kind === 'w' ? WALLS : FLOORS).find((q) => q[0] === name), rk = (kind === 'w' ? ROOMKEY : FLOORKEY)[zone], ks = kind === 'k' ? [] : whole ? ['liv', 'kit', 'mas', 'kid'] : rk ? [rk] : [];
  const n = latest[kind] = (latest[kind] || 0) + 1; if (kind === 'k') pickNow.k = name; else for (const k of ks) pickNow[kind][k] = name;
  swatches(); const img = await picture(o); if (kind === 'k' && n !== latest.k) return;
  if (kind === 'k') { dressUp('kcab', o, img); fresh('kitchen'); }
  else for (const k of ks) if (pickNow[kind][k] === name) { dressUp(kind + k, o, img); fresh(...PROBE4[k]); }
  if (save) try { localStorage.setItem('flat-look', JSON.stringify(pickNow)); } catch { /* private mode */ }
}
function recall() {
  try { const s = JSON.parse(localStorage.getItem('flat-look') || 'null'); if (!s) return; for (const [kind, list] of [['w', WALLS], ['f', FLOORS]]) for (const k of ['liv', 'kit', 'mas', 'kid']) { const o = list.find((q) => q[0] === (s[kind] || {})[k]); if (o && o[0] !== 'design') { pickNow[kind][k] = o[0]; picture(o).then((img) => { if (pickNow[kind][k] === o[0]) dressUp(kind + k, o, img); }); } } const c = CABS.find((q) => q[0] === s.k); if (c && c[0] !== 'design') { pickNow.k = c[0]; picture(c).then((img) => dressUp('kcab', c, img)); } } catch { /* nothing kept */ }
  swatches();
}
function swatches() {
  const t = T[lang], wk = ROOMKEY[zone] || 'liv', fk = FLOORKEY[zone] || 'liv';
  const row = (el, list, cur, kind, first) => el.replaceChildren(...list.map((o) => {
    const b = document.createElement('button'), i = document.createElement('i'), n = document.createElement('span'), v = o[1] || first;
    i.style.background = v[0] === '#' ? v : `center/170% url(t_${v})`; n.textContent = (kind === 'f' && FNAME[lang][o[0]]) || NAMES[lang][o[0]]; b.append(i, n); b.setAttribute('aria-pressed', String(cur === o[0])); b.dataset.o = kind + ':' + o[0]; b.onclick = () => choose(kind, o[0]).catch((e) => console.error(e)); return b;
  }));
  const same = (o) => { const v = ['liv', 'kit', 'mas', 'kid'].map((k) => o[k] || 'design'); return v.every((q) => q === v[0]) ? v[0] : ''; };
  row($('#sw'), WALLS, whole ? same(pickNow.w) : pickNow.w[wk] || 'design', 'w', DESIGN.w[wk]); row($('#sf'), FLOORS, whole ? same(pickNow.f) : pickNow.f[fk] || 'design', 'f', DESIGN.f[fk]); row($('#sk'), CABS, pickNow.k, 'k', DESIGN.k);
  $('#sAll').setAttribute('aria-pressed', String(whole)); $('#sOne').setAttribute('aria-pressed', String(!whole)); $('#tiled').hidden = zone !== 'bath';
  for (const b of $('#sw').children) b.disabled = !whole && !ROOMKEY[zone]; for (const b of $('#sf').children) b.disabled = !whole && !FLOORKEY[zone];
}
function paintOpen(on) { $('#paint').hidden = !on; document.body.classList.toggle('painting', on); $('#bPaint').setAttribute('aria-pressed', String(on)); if (on) { $('#panel').hidden = true; $('#bSet').setAttribute('aria-pressed', 'false'); swatches(); } }
$('#bPaint').onclick = () => paintOpen($('#paint').hidden); $('#pClose').onclick = () => paintOpen(false);
$('#sAll').onclick = () => { whole = true; swatches(); }; $('#sOne').onclick = () => { whole = false; swatches(); };
$('#sReset').onclick = async () => { const w = whole; whole = true; await choose('w', 'design'); await choose('f', 'design'); await choose('k', 'design'); whole = w; swatches(); };

// ---------------------------------------------------------------- hands
const touch = matchMedia('(pointer:coarse)').matches; let drag = null;
view.addEventListener('pointerdown', (e) => { view.focus({ preventScroll: true }); if (drag) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now(), moved: false }; });
addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return; if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 7) drag.moved = true;
  if (mode === 'walk' && drag.moved) { const k = (cam.fov * Math.PI / 180) / H * 1.15; me.yaw += (e.clientX - drag.x) * k; me.pitch = Math.max(-1.2, Math.min(1.1, me.pitch + (e.clientY - drag.y) * k)); turn = null; if (tour >= 0) stopTour(); else if (route) route.see = null; dirty = true; }
  drag.x = e.clientX; drag.y = e.clientY;
});
const ray = new THREE.Raycaster();
addEventListener('pointerup', (e) => {
  if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; if (d.moved || performance.now() - d.t > 450 || !walk || e.target.closest('.card,button,nav,#stick,#paint')) return;
  ray.setFromCamera({ x: e.clientX / W * 2 - 1, y: 1 - e.clientY / H * 2 }, cam); const o = ray.ray.origin, v = ray.ray.direction;
  if (mode === 'walk') { if (v.y > -0.03) return; const t = (me.z - o.y) / v.y; if (t > 16) return; stopTour(); walkTo(o.x + v.x * t, o.z + v.z * t); return; }
  const t = -o.y / v.y, x = o.x + v.x * t, y = o.z + v.z * t, z = zoneAt(x, y); const r = ROOMS.find((q) => q.k === z) ; if (r) enter(r);
});
addEventListener('pointercancel', () => { drag = null; });
const st = $('#stick'), knob = $('#stick i'); let sid = null;
const pull = (e) => { const r = st.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } stick.x = Math.abs(x) < 0.12 ? 0 : x; stick.y = Math.abs(y) < 0.12 ? 0 : y; knob.style.transform = `translate(${x * R * 0.6}px,${y * R * 0.6}px)`; };
st.addEventListener('pointerdown', (e) => { e.preventDefault(); sid = e.pointerId; st.setPointerCapture(sid); pull(e); });
st.addEventListener('pointermove', (e) => { if (e.pointerId === sid) pull(e); });
for (const n of ['pointerup', 'pointercancel']) st.addEventListener(n, () => { sid = null; stick.x = stick.y = 0; knob.style.transform = ''; });
const KEY = { ArrowUp: 'f', KeyW: 'f', ArrowDown: 'b', KeyS: 'b', KeyA: 'l', KeyD: 'r', ArrowLeft: 'tl', ArrowRight: 'tr', KeyQ: 'tl', KeyE: 'tr' };
addEventListener('keydown', (e) => { const k = KEY[e.code]; if (!k || (e.target.matches && e.target.matches('input')) || mode !== 'walk') return; keys[k] = true; e.preventDefault(); });
addEventListener('keyup', (e) => { const k = KEY[e.code]; if (k) keys[k] = false; }); addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
view.addEventListener('wheel', (e) => { if (mode !== 'walk' || !walk) return; e.preventDefault(); const s = -Math.sign(e.deltaY) * 0.22; [me.x, me.y, me.z] = walk.move(me.x, me.y, me.z, -Math.sin(me.yaw) * s, -Math.cos(me.yaw) * s); route = null; wake(); }, { passive: false });
$('#bLang').onclick = () => { lang = lang === 'ar' ? 'en' : 'ar'; try { localStorage.setItem('lang', lang); } catch { /* private mode */ } words(); };
$('#bTop').onclick = () => { if (!walk) return; stopTour(); if (mode === 'walk') { setMode('orbit'); hint('orbit'); } else enter(ROOMS.find((r) => r.k === zone) || START); };
$('#bTour').onclick = () => { if (!walk) return; if (tour >= 0) stopTour(); else startTour(); };
$('#bSet').onclick = () => { const p = $('#panel'); p.hidden = !p.hidden; if (!p.hidden) paintOpen(false); $('#bSet').setAttribute('aria-pressed', String(!p.hidden)); };
$('#ex').oninput = (e) => { renderer.toneMappingExposure = +e.target.value; wake(); };

// ---------------------------------------------------------------- load
const FILES = [['arch.glb', 0], ['detail.glb', 0], ['nav.json', 0], ['lm0.webp', 0], ['lm1.webp', 0], ['sky.jpg', 0]];
async function fetchAll() {
  const sizes = await fetch('sizes.json').then((r) => r.json()), total = Object.values(sizes).reduce((a, b) => a + b, 0); let got = 0; const out = {};
  await Promise.all(FILES.map(async ([f]) => {
    const r = await fetch(f); if (!r.ok) throw new Error(f + ' ' + r.status); const parts = [];
    if (r.body && r.body.getReader) { const rd = r.body.getReader(); for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; $('#bar i').style.width = Math.min(97, got / total * 97) + '%'; } out[f] = new Blob(parts); } else out[f] = await r.blob();
  }));
  return out;
}
const pic = async (blob, srgb, flip) => { const t = new THREE.Texture(await createImageBitmap(blob, { imageOrientation: flip ? 'flipY' : 'none', colorSpaceConversion: 'none', premultiplyAlpha: 'none' })); t.flipY = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.needsUpdate = true; return t; };
async function start() {
  words(); size(); new ResizeObserver(() => { size(); if (mode === 'walk') { dirty = true; } }).observe(view);
  const d = await fetchAll(); nav = JSON.parse(await d['nav.json'].text()); walk = new Walk(nav); baseMap();
  const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
  L.register((p) => { const kept = {}; p.loadTextureImage = (t, i) => kept[t] || (kept[t] = p.getDependency('bufferView', p.json.images[i].bufferView).then((b) => pic(new Blob([b], { type: p.json.images[i].mimeType }), false, false)).then((x) => { x.wrapS = x.wrapT = THREE.RepeatWrapping; x.generateMipmaps = true; x.minFilter = THREE.LinearMipmapLinearFilter; return x; })); return { name: 'pictures' }; });   // decode pictures straight from the file
  const parse = async (f) => L.parseAsync(await d[f].arrayBuffer(), '');
  const [a, b, l0, l1, s] = [await parse('arch.glb'), await parse('detail.glb'), await pic(d['lm0.webp'], false, false), await pic(d['lm1.webp'], false, false), await pic(d['sky.jpg'], true, true)];
  for (const t of [l0, l1]) { t.channel = 1; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; }
  s.mapping = THREE.EquirectangularReflectionMapping; scene.background = s; scene.backgroundIntensity = 2.6; sky = s;
  probes = makeProbes(); const all = new THREE.Group(); all.add(a.scene, b.scene); groups = dress(all, probes, [l0, l1], Math.min(8, renderer.capabilities.getMaxAnisotropy())); scene.add(...Object.values(groups));
  pmrem = new THREE.PMREMGenerator(renderer); pose(START); zone = ''; setMode('walk'); setZone(); recall();
  for (const k of ['living', 'out']) { if (!probes[k].ready) { queue.unshift(k); probeWork(); } } queue.push(...Object.keys(probes).filter((k) => !probes[k].ready));
  const h = location.hash.slice(1); if (h === 'top') setMode('orbit'); else { const r = ROOMS.find((q) => q.k === h); if (r) enter(r); }
  requestAnimationFrame(frame); $('#bar i').style.width = '100%'; setTimeout(() => { $('#load').style.opacity = 0; setTimeout(() => { $('#load').remove(); }, 750); hint(mode === 'walk' ? 'walk' : 'orbit'); }, 250);
  setTimeout(() => walk.buildGrid(), 400);
}
start().catch((e) => { console.error(e); $('#lt').textContent = T[lang].fail + ' (' + String(e && e.message || e).slice(0, 120) + ')'; });
