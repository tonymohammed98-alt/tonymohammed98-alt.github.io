import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { dress, makeProbes, shoot, probeOf } from './look.js';
import { Walk, EYE } from './walk.js';

const $ = (q) => document.querySelector(q);
const T = {
  ar: { title: 'بيت وقت الغروب', load: 'بيحمّل البيت…', fail: 'البيت مش راضي يحمّل. جرّب تفتح الصفحة تاني.', bright: 'الإضاءة', speed: 'سرعة المشي', walk: 'اسحب عشان تبص حواليك، ودوس على الأرض عشان تمشي لها.', orbit: 'اسحب عشان تلف البيت، ودوس على أي أوضة عشان تدخلها.', tour: 'جولة تلقائية', top: 'نظرة من فوق', set: 'إعدادات', lang: 'EN', notes: 'الحوائط والأبواب والشبابيك من المخطط، والمقاسات مقروءة منه بالتقريب. العفش والألوان والإضاءة اقتراح تصميم.' },
  en: { title: 'House at blue hour', load: 'Loading the house…', fail: 'The house would not load. Try opening the page again.', bright: 'Brightness', speed: 'Walking speed', walk: 'Drag to look around. Tap the floor to walk there.', orbit: 'Drag to turn the house. Tap a room to go in.', tour: 'Guided tour', top: 'View from above', set: 'Settings', lang: 'ع', notes: 'Walls, doors and windows follow the plan, and sizes are read from it, so they are approximate. Furniture, colours and lighting are a design proposal.' },
};
// name, where you arrive, what you look at, label point and size as written on the plan
const ROOMS = [
  { k: 'entry', ar: 'المدخل', en: 'Entrance', at: [8.5, 20.6], see: [8.5, 15, 1.3], lab: [8.5, 14.2], size: '3.2 × 3.8 m' },
  { k: 'men', ar: 'المجلس', en: 'Majlis', at: [10.8, 14.15], see: [13.2, 18.3, 0.9], lab: [12.4, 16.6], size: '4.1 × 5.9 m' },
  { k: 'dining', ar: 'أوضة السفرة', en: 'Dining room', at: [5.95, 14.6], see: [1.9, 13.1, 0.9], lab: [3.4, 13.9], size: '6.4 × 3.8 m' },
  { k: 'hall', ar: 'الصالة', en: 'Family hall', at: [9.5, 11.0], see: [5.2, 7.6, 1.05], lab: [6.4, 8.7], size: '3.5 × 5.9 m' },
  { k: 'living', ar: 'المعيشة', en: 'Living room', at: [10.2, 11.2], see: [14.6, 9.0, 0.95], lab: [12.9, 9.7], size: '7.4 × 4.1 m' },
  { k: 'kitchen', ar: 'المطبخ', en: 'Kitchen', at: [3.85, 8.2], see: [1.0, 6.5, 1.05], lab: [2.3, 7.4], size: '4.1 × 3.2 m' },
  { k: 'master', ar: 'أوضة النوم الرئيسية', en: 'Master bedroom', at: [3.8, 4.6], see: [0.9, 2.3, 0.9], lab: [2.3, 2.9], size: '4.1 × 5.3 m' },
  { k: 'mwc', ar: 'حمام الرئيسية', en: 'Master bathroom', at: [5.75, 3.4], see: [4.95, 1.8, 1.1], lab: [5.35, 2.7], size: '1.6 × 2.0 m' },
  { k: 'girls', ar: 'أوضة البنات', en: "Girls' room", at: [9.3, 5.1], see: [6.9, 2.5, 0.9], lab: [8.2, 3.6], size: '3.7 × 3.9 m' },
  { k: 'boys', ar: 'أوضة الولاد', en: "Boys' room", at: [11.3, 5.0], see: [14.1, 2.4, 0.9], lab: [12.4, 2.9], size: '4.1 × 5.3 m' },
  { k: 'bath2', ar: 'الحمام', en: 'Bathroom', at: [12.25, 6.25], see: [14.2, 6.8, 1.05], lab: [13.2, 6.6], size: '2.5 × 1.6 m' },
  { k: 'wc3', ar: 'حمام الضيوف', en: 'Guest bathroom', at: [12.65, 12.35], see: [14.3, 12.65, 1.05], lab: [13.4, 12.56], size: '2.1 × 1.2 m' },
  { k: 'balc', ar: 'البلكونة', en: 'Balcony', at: [5.85, 0.8], see: [9.2, 0.3, 1.0], lab: [7.3, 0.6], size: '5.5 × 1.2 m' },
  { k: 'stair', ar: 'السلم', en: 'Stairs', at: [3.95, 11.3], see: [1.6, 9.9, 1.3], lab: [2.3, 10.5], size: '1.1 m' },
];
const TOUR = ['entry', 'men', 'dining', 'stair', 'hall', 'kitchen', 'living', 'girls', 'boys', 'bath2', 'master', 'balc', 'hall'];
let lang = 'ar'; try { lang = localStorage.getItem('lang') || 'ar'; } catch { /* private mode */ }

// ---------------------------------------------------------------- stage
const view = $('#view'), renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
let dpr = Math.min(devicePixelRatio || 1, 2);
renderer.setPixelRatio(dpr); renderer.toneMapping = THREE.CustomToneMapping; renderer.toneMappingExposure = 1.1; view.append(renderer.domElement);
const plain = new THREE.Color(0x161f33), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(70, 1, 0.06, 400);
const orbit = new OrbitControls(cam, view); orbit.enableDamping = true; orbit.dampingFactor = 0.08; orbit.minDistance = 6; orbit.maxDistance = 62; orbit.maxPolarAngle = 1.25; orbit.enabled = false; orbit.zoomSpeed = 0.8;
let dirty = true, W = 1, H = 1, groups = null, probes = null, walk = null, nav = null, sky = null;
const wake = () => { dirty = true; };
orbit.addEventListener('change', wake);
function size() { W = view.clientWidth || 1; H = view.clientHeight || 1; renderer.setSize(W, H, false); cam.aspect = W / H; lens(); wake(); }
function lens() { cam.fov = mode === 'walk' ? (W < H ? 78 : 64) : 40; cam.updateProjectionMatrix(); }

// ---------------------------------------------------------------- state
let mode = 'walk', zone = 'out', tour = -1, tourWait = 0;
const me = { x: 8.5, y: 20.6, z: -0.48, yaw: 0, pitch: -0.05, eye: -0.48 };   // plan metres, z is the floor underfoot
let route = null, turn = null;                                              // path being walked, view being turned to
const keys = {}, stick = { x: 0, y: 0 };
const yawTo = (x, y, a, b) => Math.atan2(-(a - x), -(b - y));
const near = (a) => Math.atan2(Math.sin(a), Math.cos(a));

function zoneAt(x, y) { for (const [k, rs] of Object.entries(nav.zones)) for (const r of rs) if (x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]) return k; return null; }
let spot = [99, 99];
function show() {
  const up = mode === 'walk', inside = up && zone !== 'out', eyes = inside ? walk.seen(me.x, me.y, nav).add(zone) : null; spot = [me.x, me.y];
  scene.background = up ? sky : plain;
  for (const g of Object.values(groups)) {
    const { zone: z, up: u } = g.userData;
    if (z === 'cap') { g.visible = !up; continue; }
    if (u && !up) { g.visible = false; continue; }
    g.visible = !inside || !(z in nav.zones) || eyes.has(z);
  }
}
function setZone() { const z = zoneAt(me.x, me.y); const n = z || (me.x < 0 || me.y < 0 || me.x > 15.4 || me.y > 16 && me.x < 10 || me.y > 19.5 ? 'out' : zone); if (n !== zone) { zone = n; show(); needProbe(probeOf(zone)); mark(); } else if (Math.hypot(me.x - spot[0], me.y - spot[1]) > 0.2) show(); }

function go(k) {
  const r = ROOMS.find((q) => q.k === k); if (!r || !walk) return;
  const was = mode; stopTour(false);
  if (was !== 'walk') { enter(r); return; }
  walkTo(r.at[0], r.at[1], r.see);
}
function pose(r) { const [x, y] = r.at; me.x = x; me.y = y; me.z = walk.ground(x, y, 0.02) ?? 0; me.eye = me.z; me.yaw = yawTo(x, y, r.see[0], r.see[1]); me.pitch = Math.atan2(r.see[2] - EYE - me.z, Math.hypot(r.see[0] - x, r.see[1] - y)); }
function enter(r) { setMode('walk'); route = null; turn = null; pose(r); zone = ''; setZone(); hint('walk'); wake(); }
function walkTo(x, y, see) {
  if (me.z > 0.1) { me.z = me.eye = 0; me.x = 3.9; me.y = 10.5; }        // coming back down from the stairs
  const p = walk.path(me.x, me.y, x, y); if (!p) return false;
  if (p.length < 2) { route = null; turn = see ? { see, t: 1.2 } : null; return true; }
  let L = 0; const s = [0]; for (let i = 1; i < p.length; i++) { L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); s.push(L); }
  route = { p, s, L, d: 0, v: tour >= 0 ? 1.7 : Math.max(2.2, Math.min(5.5, L / 3.6)), see }; turn = null; wake(); return true;
}
function along(R, d) { d = Math.max(0, Math.min(R.L, d)); let i = 1; while (i < R.s.length - 1 && R.s[i] < d) i++; const a = R.s[i - 1], t = R.s[i] > a ? (d - a) / (R.s[i] - a) : 0; return [R.p[i - 1][0] + (R.p[i][0] - R.p[i - 1][0]) * t, R.p[i - 1][1] + (R.p[i][1] - R.p[i - 1][1]) * t]; }

function setMode(m) {
  mode = m; const w = m === 'walk'; orbit.enabled = !w; $('#stick').hidden = !w || !touch; $('#bTop').setAttribute('aria-pressed', String(!w)); $('#labels').hidden = w; $('#map').hidden = !w; lens();
  if (!w) { route = turn = null; const f = W < H ? 1.66 : 1; cam.position.set(7.7, 27.5 * f, 9.6 + 11 * f); orbit.target.set(7.7, 0, W < H ? 10 : 9.9); orbit.update(); }
  if (groups) show(); mark(); wake();
}
function startTour() { if (mode !== 'walk') enter(ROOMS[0]); tour = 0; tourWait = 0.6; $('#bTour').setAttribute('aria-pressed', 'true'); pose(ROOMS[0]); zone = ''; setZone(); wake(); }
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
  const e = renderer.toneMapping; shoot(renderer, scene, probes[k], pmrem, k === 'hall' ? 256 : 128); renderer.toneMapping = e;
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
const MS = 20.7, MY = 0.75, mp = (x, y) => [x * MS, (y + MY) * MS];
function baseMap() {
  mapBase = document.createElement('canvas'); mapBase.width = mc.width; mapBase.height = mc.height; const c = mapBase.getContext('2d');
  const R = (r) => c.fillRect(r[0] * MS, (r[1] + MY) * MS, (r[2] - r[0]) * MS, (r[3] - r[1]) * MS);
  c.fillStyle = '#121a2b'; c.fillRect(0, 0, 336, 432); c.fillStyle = '#24314d'; for (const z of Object.values(nav.zones)) z.forEach(R);
  c.fillStyle = '#dfe6f5'; nav.walls.forEach(R); c.fillStyle = '#6fa0ff'; nav.win.forEach(R);
}
function drawMap() {
  if (!mapBase) return; mx.drawImage(mapBase, 0, 0); const [x, y] = mp(Math.max(0.3, Math.min(15.8, me.x)), Math.max(0.3, Math.min(19.6, me.y))), a = -me.yaw - Math.PI / 2;
  mx.fillStyle = 'rgba(255,214,160,.30)'; mx.beginPath(); mx.moveTo(x, y); mx.arc(x, y, 60, a - 0.55, a + 0.55); mx.fill(); mx.fillStyle = '#ffb36b'; mx.beginPath(); mx.arc(x, y, 11, 0, 7); mx.fill(); mx.lineWidth = 4; mx.strokeStyle = '#fff'; mx.stroke();
}
$('#map').addEventListener('click', (e) => { const r = mc.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 336 / MS, y = (e.clientY - r.top) / r.height * 432 / MS - MY; stopTour(); walkTo(x, y); });
const v3 = new THREE.Vector3(), labs = [];
function place() { for (const [el, r] of labs) { v3.set(r.lab[0], 1.2, r.lab[1]).project(cam); el.style.transform = `translate(${((v3.x + 1) / 2 * W).toFixed(1)}px,${((1 - v3.y) / 2 * H).toFixed(1)}px) translate(-50%,-50%)`; } }
function mark() { for (const b of $('#rooms').children) { const on = mode === 'walk' && (b.dataset.k === (zone === 'corr' ? 'hall' : zone === 'mlob' ? 'master' : zone === 'lob' ? 'men' : zone) || (b.dataset.k === 'entry' && zone === 'out')); if (on !== b.classList.contains('on')) { b.classList.toggle('on', on); if (on) b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); } } }
let ht = 0; function hint(k) { const h = $('#hint'); h.textContent = T[lang][k]; h.style.opacity = 1; clearTimeout(ht); ht = setTimeout(() => { h.style.opacity = 0; }, 5200); }
function words() {
  const t = T[lang]; document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-t]').forEach((e) => { e.textContent = t[e.dataset.t]; }); const lt = $('#lt'); if (lt) lt.textContent = t.load; $('#bLang').textContent = t.lang; $('#bLang').setAttribute('aria-label', lang === 'ar' ? 'English' : 'العربية');
  $('#bTour').setAttribute('aria-label', t.tour); $('#bTour').title = t.tour; $('#bTop').setAttribute('aria-label', t.top); $('#bTop').title = t.top; $('#bSet').setAttribute('aria-label', t.set); $('#bSet').title = t.set;
  $('#rooms').replaceChildren(...ROOMS.map((r) => { const b = document.createElement('button'); b.textContent = r[lang]; b.dataset.k = r.k; b.onclick = () => go(r.k); return b; }));
  labs.length = 0; $('#labels').replaceChildren(...ROOMS.filter((r) => r.k !== 'stair').map((r) => { const b = document.createElement('button'); b.className = 'lab'; b.append(r[lang]); const s = document.createElement('small'); s.textContent = r.size; b.append(s); b.onclick = () => enter(r.k === 'entry' ? { ...r, at: [8.5, 15.3], see: [8.5, 11.8, 1.2] } : r); labs.push([b, r]); return b; }));
  mark(); wake();
}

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
  if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; if (d.moved || performance.now() - d.t > 450 || !walk || e.target.closest('.card,button,nav,#stick')) return;
  ray.setFromCamera({ x: e.clientX / W * 2 - 1, y: 1 - e.clientY / H * 2 }, cam); const o = ray.ray.origin, v = ray.ray.direction;
  if (mode === 'walk') { if (v.y > -0.03) return; const t = (me.z - o.y) / v.y; if (t > 16) return; stopTour(); walkTo(o.x + v.x * t, o.z + v.z * t); return; }
  const t = -o.y / v.y, x = o.x + v.x * t, y = o.z + v.z * t, z = zoneAt(x, y); const r = ROOMS.find((q) => q.k === z) || (z === 'corr' ? ROOMS[3] : z === 'mlob' ? ROOMS[6] : z === 'lob' ? ROOMS[1] : null); if (r) enter(r.k === 'entry' ? { ...r, at: [8.5, 15.3], see: [8.5, 11.8, 1.2] } : r);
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
$('#bTop').onclick = () => { if (!walk) return; stopTour(); if (mode === 'walk') { setMode('orbit'); hint('orbit'); } else enter(ROOMS.find((r) => r.k === (zone in nav.vis ? zone : 'hall')) || ROOMS[3]); };
$('#bTour').onclick = () => { if (!walk) return; if (tour >= 0) stopTour(); else startTour(); };
$('#bSet').onclick = () => { const p = $('#panel'); p.hidden = !p.hidden; $('#bSet').setAttribute('aria-pressed', String(!p.hidden)); };
$('#ex').oninput = (e) => { renderer.toneMappingExposure = +e.target.value; wake(); };

// ---------------------------------------------------------------- load
const FILES = [['arch.glb', 0], ['detail.glb', 0], ['nav.json', 0], ['lm0.webp', 0], ['lm1.webp', 0], ['lm2.webp', 0], ['sky.jpg', 0]];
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
  L.register((p) => { const kept = {}; p.loadTextureImage = (t, i) => kept[t] || (kept[t] = p.getDependency('bufferView', p.json.images[i].bufferView).then((b) => pic(new Blob([b], { type: p.json.images[i].mimeType }), false, false)).then((x) => { x.wrapS = x.wrapT = THREE.RepeatWrapping; x.generateMipmaps = true; x.minFilter = THREE.LinearMipmapLinearFilter; return x; })); return { name: 'house_pictures' }; });   // decode pictures straight from the file
  const parse = async (f) => L.parseAsync(await d[f].arrayBuffer(), '');
  const [a, b, l0, l1, l2, s] = [await parse('arch.glb'), await parse('detail.glb'), await pic(d['lm0.webp'], false, false), await pic(d['lm1.webp'], false, false), await pic(d['lm2.webp'], false, false), await pic(d['sky.jpg'], true, true)];
  for (const t of [l0, l1, l2]) { t.channel = 1; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; }
  s.mapping = THREE.EquirectangularReflectionMapping; scene.background = s; scene.backgroundIntensity = 2.0; sky = s;
  probes = makeProbes(); const all = new THREE.Group(); all.add(a.scene, b.scene); groups = dress(all, probes, [l0, l1, l2], Math.min(8, renderer.capabilities.getMaxAnisotropy())); scene.add(...Object.values(groups));
  pmrem = new THREE.PMREMGenerator(renderer); pose(ROOMS[0]); zone = ''; setMode('walk'); setZone();
  for (const k of ['hall', 'entry', 'out']) { if (!probes[k].ready) { queue.unshift(k); probeWork(); } } queue.push(...Object.keys(probes).filter((k) => !probes[k].ready));
  const h = location.hash.slice(1); if (h === 'top') setMode('orbit'); else { const r = ROOMS.find((q) => q.k === h); if (r) enter(r); }
  requestAnimationFrame(frame); $('#bar i').style.width = '100%'; setTimeout(() => { $('#load').style.opacity = 0; setTimeout(() => { $('#load').remove(); }, 750); hint(mode === 'walk' ? 'walk' : 'orbit'); }, 250);
  setTimeout(() => walk.buildGrid(), 400);
}
start().catch((e) => { console.error(e); $('#lt').textContent = T[lang].fail + ' (' + String(e && e.message || e).slice(0, 120) + ')'; });
