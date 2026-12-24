// Walking rules: floors, collisions and path finding. No graphics in here, so it can be tested on its own.
export const EYE = 1.6, R = 0.21, STEP = 0.36;

export class Walk {
  constructor(nav) { this.box = nav.box; this.floor = nav.floor; this.grid = null; }

  // height of the floor under (x, y) that someone standing at height z can step on, or null
  ground(x, y, z) {
    let best = null;
    for (const f of this.floor) {
      if (x < f[0] || x > f[2] || y < f[1] || y > f[3]) continue;
      if (f[4] <= z + STEP && (best === null || f[4] > best)) best = f[4];
    }
    return best !== null && z - best <= 0.62 ? best : null;
  }

  hit(x, y, z, r = R) {
    for (const b of this.box) {
      if (b[4] > z + 1.7 || b[5] < z + 0.12) continue;
      const dx = Math.max(b[0] - x, 0, x - b[2]), dy = Math.max(b[1] - y, 0, y - b[3]);
      if (dx * dx + dy * dy < r * r) return true;
    }
    return false;
  }

  // one small move with sliding along walls; returns [x, y, floorHeight]
  move(x, y, z, dx, dy) {
    const go = (nx, ny) => { const g = this.ground(nx, ny, z); return g === null || this.hit(nx, ny, g) ? null : [nx, ny, g]; };
    return go(x + dx, y + dy) || go(x + dx, y) || go(x, y + dy) || [x, y, z];
  }

  // zones in sight from a spot: straight lines in every direction, stopped by walls, passing through doors
  seen(x, y, nav) {
    const N = 100, M = 100, X0 = -1, Y0 = -1.5, names = Object.keys(nav.zones);
    if (!this.zg) { this.zg = new Uint8Array(N * M); names.forEach((k, i) => { for (const r of nav.zones[k]) for (let b = Math.max(0, Math.floor((r[1] - Y0) * 10)); b < Math.min(M, Math.ceil((r[3] - Y0) * 10)); b++) for (let a = Math.max(0, Math.floor((r[0] - X0) * 10)); a < Math.min(N, Math.ceil((r[2] - X0) * 10)); a++) this.zg[b * N + a] = i + 1; }); }
    const out = new Set(), W = nav.walls;
    for (const [ox, oy] of [[0, 0], [0.28, 0], [-0.28, 0], [0, 0.28], [0, -0.28]]) {
      const px = x + ox, py = y + oy; if (W.some((w) => px > w[0] && px < w[2] && py > w[1] && py < w[3])) continue;
      for (let i = 0; i < 480; i++) {
        const a = i * Math.PI / 240 + 0.001, dx = Math.cos(a), dy = Math.sin(a); let t = 24;
        for (const w of W) { const a0 = (w[0] - px) / dx, a1 = (w[2] - px) / dx, b0 = (w[1] - py) / dy, b1 = (w[3] - py) / dy, lo = Math.max(Math.min(a0, a1), Math.min(b0, b1)), hi = Math.min(Math.max(a0, a1), Math.max(b0, b1)); if (hi > lo && hi > 0 && lo < t) t = Math.max(0, lo); }
        for (let d = 0; d < t; d += 0.2) { const u = Math.floor((px + dx * d - X0) * 10), v = Math.floor((py + dy * d - Y0) * 10); if (u < 0 || v < 0 || u >= N || v >= M) break; const z = this.zg[v * N + u]; if (z) out.add(names[z - 1]); }
      }
    }
    return out;
  }

  // ---- path finding on a 10 cm grid of the flat
  buildGrid() {
    const s = 0.1, x0 = -1, y0 = -1.5, w = 100, h = 100, g = new Float32Array(w * h).fill(NaN), near = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x = x0 + (i + 0.5) * s, y = y0 + (j + 0.5) * s, z = this.ground(x, y, 0.02);
      if (z === null || z > 0.05 || this.hit(x, y, z, 0.225)) continue;
      g[j * w + i] = z; near[j * w + i] = this.hit(x, y, z, 0.42) ? 1 : 0;
    }
    this.grid = { s, x0, y0, w, h, g, near };
  }
  cell(x, y) { const G = this.grid; return [Math.floor((x - G.x0) / G.s), Math.floor((y - G.y0) / G.s)]; }
  nearest(x, y, max = 14) {
    const G = this.grid, [a, b] = this.cell(x, y); let best = null, bd = 1e9;
    for (let j = Math.max(0, b - max); j <= Math.min(G.h - 1, b + max); j++) for (let i = Math.max(0, a - max); i <= Math.min(G.w - 1, a + max); i++) {
      if (Number.isNaN(G.g[j * G.w + i])) continue;
      const d = (i - a) ** 2 + (j - b) ** 2; if (d < bd) { bd = d; best = j * G.w + i; }
    }
    return best;
  }
  path(ax, ay, bx, by) {
    if (!this.grid) this.buildGrid();
    const G = this.grid, { w, g, near } = G, st = this.nearest(ax, ay), en = this.nearest(bx, by);
    if (st === null || en === null) return null;
    const cost = new Float64Array(g.length).fill(Infinity), from = new Int32Array(g.length).fill(-1), heap = [];
    const ex = en % w, ey = (en / w) | 0, H = (n) => Math.hypot((n % w) - ex, ((n / w) | 0) - ey);
    const push = (n, f) => { let i = heap.length; heap.push([f, n]); while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return t[1]; };
    cost[st] = 0; push(st, H(st));
    while (heap.length) {
      const n = pop(); if (n === en) break;
      const x = n % w, y = (n / w) | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= G.h) continue;
        const m = Y * w + X; if (Number.isNaN(g[m]) || Math.abs(g[m] - g[n]) > STEP) continue;
        if (dx && dy && (Number.isNaN(g[y * w + X]) || Number.isNaN(g[Y * w + x]))) continue;
        const c = cost[n] + Math.hypot(dx, dy) * (near[m] ? 1.9 : 1);
        if (c < cost[m] - 1e-6) { cost[m] = c; from[m] = n; push(m, c + H(m)); }
      }
    }
    if (from[en] < 0 && en !== st) return null;
    let p = []; for (let n = en; n >= 0; n = from[n]) p.push([G.x0 + (n % w + 0.5) * G.s, G.y0 + (((n / w) | 0) + 0.5) * G.s]);
    p.reverse(); p[0] = [ax, ay];
    // straighten: keep only the corners a person would really take
    const free = (a, b) => {
      const k = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.05); let last = null;
      for (let i = 1; i <= k; i++) {
        const [c, d] = this.cell(a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k), z = g[d * w + c];
        if (Number.isNaN(z) || near[d * w + c] || (last !== null && Math.abs(z - last) > STEP)) return false;
        last = z;
      }
      return true;
    };
    const o = [p[0]]; let i = 0;
    while (i < p.length - 1) { let j = Math.min(p.length - 1, i + 90); while (j > i + 1 && !free(p[i], p[j])) j--; o.push(p[j]); i = j; }
    return o;
  }
}
