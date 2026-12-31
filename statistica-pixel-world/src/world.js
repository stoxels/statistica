// ================================================================ Walking through a world of Statistica
const cache = new Map(), memo = (k, fn) => { let s = cache.get(k); if (!s) cache.set(k, s = fn()); return s; };
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const $ = id => document.getElementById(id);
// ---------------------------------------------------------------- chalk formulas on the ground
function chalk(x, y, s, fn) { const c = mk(150 * s, 90 * s), g = c.getContext('2d'); g.scale(s, s); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 2 / s; g.font = 'italic 19px Georgia, serif'; fn(g); const w = c.width, h = Math.floor(c.height * .8), d = g.getImageData(0, 0, w, c.height).data, b = new Uint8Array(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) b[j * w + i] = d[(Math.floor(j / .8) * w + i) * 4 + 3] > 90 ? 1 : 0; STAMPS.push({ x: Math.round(x - w / 2), y: Math.round(y - h / 2), w, h, b }); }
const bell = (g, w = 100) => { g.beginPath(); for (let i = 0; i <= w; i++) g.lineTo(20 + i, 70 - 52 * Math.exp(-((i - w / 2) ** 2) / (w * 3.2))); g.stroke(); g.beginPath(); g.moveTo(14, 6); g.lineTo(14, 70); g.lineTo(136, 70); g.stroke(); g.setLineDash([3, 3]); g.beginPath(); g.moveTo(20 + w / 2, 18); g.lineTo(20 + w / 2, 70); g.stroke(); g.setLineDash([]); g.fillText('μ', 14 + w / 2, 87); };
// ---------------------------------------------------------------- things that stand in the landscape
// Drawing all pictures at the start would take seconds. later() gives back a picture that is drawn when somebody first looks at it.
// In the joined land the background helpers draw it before that and hand it in with take (see joined-things.js).
// make: a function that returns the finished picture; size: its size, if that is known beforehand
const PICS = [], FACTS = ['w', 'h', 'ax', 'ay', 'px', 'em'];
function later(make, size = {}) {
  const o = {}, job = { o, done: false, skip: false, take(r) { if (job.done) return; job.done = true; for (const k of FACTS) Object.defineProperty(o, k, { value: r[k], enumerable: true, configurable: true, writable: true }); } };
  for (const k of FACTS) if (k in size) o[k] = size[k]; else Object.defineProperty(o, k, { get() { job.take(make()); return o[k]; }, enumerable: true, configurable: true });
  Object.defineProperty(o, 'job', { value: job }); PICS.push(job); return o;
}
const sprite = (w, h, ax, ay, P, o) => later(() => render(w, h, ax, ay, P, { yaw: .5, pitch: .4, ...o }), { w, h, ax, ay });
const crystal = (x, z, h, r, tl, ro) => box(x, h * .8 - 2, z, r, h, r, K.vio, { e: 1, tip: 1.6, rot: ro, tilt: tl, rd: .3 });
const cluster = (s, seed) => { const r = rng(seed), P = [crystal(0, 0, 15 * s, 4 * s, .04, .6)]; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + r(), k = .4 + r() * .4; P.push(crystal(Math.cos(a) * 5.5 * s, Math.sin(a) * 5 * s, 14 * s * k, 3 * s * (k + .2), -Math.cos(a) * .55, r() * 1.5)); } return P; };
const stone = seed => { const r = rng(seed), P = [], n = 1 + (seed % 3); for (let i = 0; i < n; i++) { const R0 = i ? 4 + r() * 3 : 9 + r() * 4, cx = i ? (r() < .5 ? -1 : 1) * (9 + r() * 4) : 0, cz = i ? 3 + r() * 4 : 0, pl = Array.from({ length: 9 }, () => { const a = r() * TAU, e = r() * 1.5 - .2; return [Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e), R0 * (.6 + r() * .3)]; }); P.push(ball(cx, R0 * .45, cz, [R0 * 1.2, R0 * .95, R0], K.rock, { cut: (x, y, z) => { let m = -y - 1; for (const q of pl) m = Math.max(m, (x - cx) * q[0] + (y - R0 * .45) * q[1] + (z - cz) * q[2] - q[3]); return m; }, tx: (x, y, z) => (noise(x * .5 + seed * 9, y * .5 + z * .4) - .5) * .22 })); } return P; };
function deadTree(seed, size) { const w = Math.round(110 * size), h = Math.round(112 * size), D = K.dead; return later(() => drawTree(seed, size, w, h, D), { w, h, ax: w >> 1, ay: h - 6 }); }
function drawTree(seed, size, w, h, D) {
  const r = rng(seed), ax = w >> 1, ay = h - 6, g = { w, h, ax, ay, px: new Uint32Array(w * h), em: new Uint8Array(w * h) };
  const go = (x, y, a, len, wd, n) => { const bend = (r() - .5) * .05; for (let i = 0; i < len; i++) { a += bend + (r() - .5) * .16; x += Math.sin(a); y -= Math.cos(a); const t = lerp(wd, wd * .62, i / len); for (let k = -t; k <= t; k += .5) { const X = Math.round(x + k * Math.cos(a)), Y = Math.round(y + k * Math.sin(a)); if (X > 0 && Y > 0 && X < w && Y < h) g.px[Y * w + X] = D[clamp(Math.floor((.62 - k / (t + .5) * .42 + (r() - .5) * .3) * 5), 0, 4)]; } } if (n) for (let i = 0, m = n > 3 ? 3 : 2; i < m; i++) go(x, y, a + (i - (m - 1) / 2) * (.75 + r() * .5) + (r() - .5) * .3, len * (.55 + r() * .28), wd * .6, n - 1); };
  go(ax, ay, (r() - .5) * .3, 30 * size, 5 * size, 4); for (const q of [-1, 1]) go(ax, ay - 2, q * 1.75, 9 * size, 2 * size, 0);
  const o = g.px.slice(), ink = hex('#140e1c'); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (!o[y * w + x] && (o[y * w + x - 1] || o[y * w + x + 1] || o[y * w - w + x])) g.px[y * w + x] = ink; return g;
}
const mast = () => later(drawMast, { w: 96, h: 250, ax: 48, ay: 240 });
function drawMast() {
  const k = 1.6, w = 96, h = 250, ax = 48, ay = 240, g = { w, h, ax, ay, px: new Uint32Array(w * h), em: new Uint8Array(w * h) }, I = R('#17121c #4a3c44 #86706a #c8a890');
  const dot = (X, Y, c, e) => { X = Math.round(X); Y = Math.round(Y); if (X >= 0 && Y >= 0 && X < w && Y < h) { g.px[Y * w + X] = c; g.em[Y * w + X] = e || 0; } }, ln = (a, b, c, d, i, wd = 1) => { const n = Math.ceil(Math.hypot(c - a, d - b) * k); for (let t = 0; t <= n; t++) for (let j = 0; j < wd; j++) dot(lerp(a, c, t / n) * k + j, lerp(b, d, t / n) * k, I[i]); }, hw = y => lerp(4, 17, clamp((y - 34) / 116, 0, 1) ** 1.4);
  for (let y = 34; y < 148; y += 11.4) { const a = hw(y), b = hw(y + 11.4), e = Math.min(150, y + 11.4); ln(30 - a, y, 30 + b, e, 1, 2); ln(30 + a, y, 30 - b, e, 1, 2); ln(30 - a, y, 30 + a, y, 2, 2); ln(30 - a, y, 30 - b, e, 3, 3); ln(30 + a - 1, y, 30 + b - 1, e, 1, 3); }
  ln(30, 8, 30, 34, 3, 3); for (const [x, y] of [[20, 22], [38, 20], [17, 40], [41, 44]]) { ln(x, y, 30, y + 4, 1, 2); for (let i = 0; i < 4; i += .5) ln(x + i, y - 7, x + i, y + 6, i < 2 ? 3 : 1); }
  for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) dot(47 + i, 7 + j, K.vio[3], 1);
  const o = g.px.slice(); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (!o[y * w + x] && (o[y * w + x - 1] || o[y * w + x + 1])) g.px[y * w + x] = I[0]; return g;
}
const tent = seed => [box(0, 10, 0, 19, 13, 15, K.cloth, { rd: .3, cut: (x, y) => (Math.abs(x) * 1.18 + y - 22 + Math.sin(x * .5) * .8) * .62, p: (x, y, z) => z > 13.5 && Math.abs(x) < (17 - y) * .42 ? HC.line : noise(x * .16 + seed * 5, y * .16 + z * .16) > .73 ? HC.line : noise(z * .35 + seed, x * .1) > .62 ? K.cloth.slice(0, 5) : null }), limb(V(0, 0, 15), V(0, 25, 15), .9, .8, C.wood), limb(V(0, 0, -15), V(0, 25, -15), .9, .8, C.wood), limb(V(0, 22, -16), V(0, 22, 17), .8, .8, C.wood)];
const crate = [box(0, 6, 0, 7, 6, 6, C.wood, { rd: .3, p: (x, y, z) => Math.abs(x) > 5.6 || y > 10.4 || y < 1.6 || Math.abs(z) > 4.8 && Math.abs(x) > 5 ? null : zig(x + 40, 3.6) < .2 ? C.wood.slice(0, 2) : C.wood.slice(0, 5) })];
const glyph = (x, y) => ih(Math.floor(x / 1.6) + 50, Math.floor(y / 1.6)) > .5 && Math.abs(((y % 9) + 9) % 9 - 4.5) < 3 && Math.abs(x) < 4;
const obelisk = [box(0, 14, 0, 14, 22, 13, K.rock, { rot: .15, tilt: .07, rd: .6, p: (x, y) => noise(x * .25 + 3, y * .13) > .485 && noise(x * .25 + 3, y * .13) < .53 ? { glow: K.vio.slice(2, 3) } : null, tx: (x, y, z) => (noise(x * .3, y * .3 + z * .2) - .5) * .3 }), box(1, 82, 0, 12.5, 45, 11.5, K.rock, { rot: .1, tilt: -.05, tip: .62, rd: .5, p: (x, y, z, nx, ny, nz) => glyph(nz > .6 ? x : z, y) && y < 108 && y > 44 ? { glow: K.vio.slice(2, 4) } : Math.abs(y - 41 - Math.sin(x * .7) * 2) < 2 ? { glow: K.vio.slice(3) } : null, tx: (x, y, z) => (noise(x * .25, y * .12 + z * .2) - .5) * .4 })];
const post = (g, h) => [box(0, h / 2, 0, 2, h / 2, 1.8, g ? K.gold : C.wood, { rd: .3, tip: 1.2, e: g })];
const bench = [box(0, 8, 0, 17, 1, 5, C.wood), box(0, 15, -5, 17, 3, .9, C.wood, { p: (x, y) => Math.abs(y - 15) < .5 ? HC.line : null }), box(-14, 4, 0, 1.2, 4, 4, C.wood), box(14, 4, 0, 1.2, 4, 4, C.wood)];
const signP = [limb(V(0, 0, 0), V(0, 24, 0), 1.5, 1.3, C.wood), box(4, 20, 1.6, 11, 3.6, .9, C.wood, { rd: .4, p: (x, y) => Math.abs(y - 20) < .8 && x > -4 && x < 11 && zig(x, 3) > .3 ? HC.line : null })];
const NUM = { 0: [7, 5, 5, 5, 7], 1: [2, 6, 2, 2, 7], 2: [7, 1, 7, 4, 7], 3: [7, 1, 3, 1, 7], 4: [5, 5, 7, 1, 1], 5: [7, 4, 7, 1, 7], 6: [7, 4, 7, 5, 7], 7: [7, 1, 2, 2, 2], 8: [7, 5, 7, 5, 7], 9: [7, 5, 7, 1, 7], C: [7, 4, 4, 4, 7], A: [2, 5, 7, 5, 5] };
const column = seed => [box(0, 12 + seed * 5, 0, 6.5, 14 + seed * 5, 6, K.rock, { rd: 1, tilt: (seed - 1) * .09, tx: (x, y, z) => (Math.sin(x * 1.6) * .12) + (noise(x * .3 + seed * 7, y * .2) - .5) * .4, cut: (x, y) => y - 22 - seed * 10 + Math.sin(x * .8 + seed) * 2.5 }), box(0, 1, 0, 9.5, 2.6, 8.5, K.rock, { rd: .8 })];
const cart = [box(0, 9, 0, 14, 3, 8, C.wood, { rd: .4, tilt: .16 }), box(-13, 14, 0, 1.2, 5, 8, C.wood, { tilt: .16 }), ring(3, 6, 9, 6, 1.1, C.wood), limb(V(3, 6, 9), V(3, 12, 9), .6, .6, C.wood), limb(V(-3, 6, 9), V(9, 6, 9), .6, .6, C.wood), limb(V(13, 7, 5), V(27, 2, 6), 1, .8, C.wood)];
// a cave mouth in a heap of rock; glow = colour of the light from the other side
const caveMouth = (glow, torch) => { const pl = Array.from({ length: 16 }, (_, i) => { const r = rng(i * 7 + 3), a = r() * TAU, e = r() * 1.3; return [Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e), 40 + r() * 9]; }), hole = (x, y) => y > 0 && Math.abs(x) < (y < 26 ? 17 : Math.sqrt(Math.max(0, 289 - (y - 26) ** 2)));
  return [ball(0, 6, -6, [62, 52, 24], K.rock, { cut: (x, y, z) => { let m = -y - 1; for (const q of pl) m = Math.max(m, x * q[0] * .72 + (y - 6) * q[1] * .9 + (z + 6) * q[2] * 1.7 - q[3]); return m; }, tx: (x, y, z) => (noise(x * .2 + 5, y * .2 + z * .1) - .5) * .4, p: (x, y, z, nx, ny, nz) => z > 2 && hole(x, y) ? (Math.abs(x) < 9 && y < 24 + noise(x * .3, 4) * 6 ? { glow: glow.slice(y < 8 ? 2 : y < 17 ? 1 : 0, (y < 8 ? 2 : y < 17 ? 1 : 0) + 1) } : K.hole.slice(0, 1)) : null }),
    ...Array.from({ length: 9 }, (_, i) => { const a = i / 8 * Math.PI; return box(Math.cos(a) * 20, 26 + Math.sin(a) * 20, 17, 4, 4.4, 4, K.brick, { rot: 0, tilt: a, rd: .8 }); }), ...[-1, 1].flatMap(q => [0, 1, 2].map(i => box(q * 20.5, 4 + i * 8.4, 17, 4.4, 4, 4, K.brick, { rd: .8 }))), ...(torch ? [-1, 1].flatMap(q => [limb(V(q * 33, 12, 20), V(q * 34, 26, 22), 1, 1.3, C.wood), ball(q * 34, 30, 22, [2.6, 4.4, 2.6], K.gold, { e: 1 })]) : [])]; };
const SPR = {}, stones = [], cells = new Map(), HX = Math.ceil((WW + 2 * MX) / CS), LX = -MX / CS;
// The land is sorted into squares of 256; each square makes up its own rocks, trees, grass and creatures the first time you come near
function raw(cx, cy) { const k = cy * HX + cx; let c = cells.get(k); if (!c) cells.set(k, c = { cx, cy, e: [], t: [], l: [], m: [], done: 0 }); return c; }
const home = (x, y) => raw(clamp(Math.floor(x / CS), LX, HX + LX - 1), y / CS | 0);
const add = (k, x, y, rad = 0, o = {}) => { x = Math.round(x); y = Math.round(y); home(x, y).e.push({ s: SPR[k], x, y, z: yOf(x, y), rad, ph: x * .3, ...o }); };
const lamp = (x, y, up, r, a, b, c) => home(x, y).l.push([x, y, up + yOf(x, y), r, a, b, c]);
const GHOST = { w: 1, h: 1, ax: 0, ay: 0, px: new Uint32Array(1), em: new Uint8Array(1) }, blocker = (x, y, rad) => home(x, y).e.push({ s: GHOST, x, y, z: 0, rad, ph: 0 });
function gateway(x, y, glow, l, torch) { SPR.cave = sprite(170, 112, 85, 84, caveMouth(glow, torch), { yaw: 0, pitch: .3, zoom: 1.25 }); add('cave', x, y, 0); for (const q of [-1, 1]) { blocker(x + q * 52, y - 4, 30); blocker(x + q * 34, y + 6, 14); } blocker(x, y - 24, 26); lamp(x, y + 26, 14, ...l); }
const nearE = (x, y, f) => { const cx = Math.floor(x / CS), cy = y / CS | 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const c = cells.get((cy + j) * HX + cx + i); if (c && cx + i >= LX && cx + i < HX + LX) for (const e of c.e) if (f(e)) return true; } return false; };
const FREE = Uint8Array.from(atob(BAKED.free), c => c.charCodeAt(0)), FW = Math.ceil((WW + 2 * MX) / 16), freeAt = (x, y) => { const q = (y >> 4) * FW + (x + MX >> 4); return x > -MX && y > 0 && x < WW + MX && y < WH && FREE[q >> 3] >> (q & 7) & 1; };
function castShadow(buf, s, x, y, bw, bh, ox, oy) {
  for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) if (s.px[j * s.w + i]) { const u = s.ay - j; if (u < -4) continue; const X = Math.round(x + (i - s.ax) + u * .5) - ox, Y = Math.round(y + u * .2) - oy; for (let k = 0; k < 2; k++) if (X >= 0 && X < bw && Y - k >= 0 && Y - k < bh) buf[(Y - k) * bw + X] = 1; }
}
const blocked = (x, y) => solid(x, y) || typeof propAt === 'function' && propAt(x, y) || Math.hypot(x - CAMP.x, (y - CAMP.y) * 1.4) < 14 || nearE(x, y, e => e.rad && Math.abs(e.x - x) < 45 && Math.hypot(x - e.x, (y - e.y) * 1.7) < (e.door ? e.door.rad : e.rad));
// @world
// ---------------------------------------------------------------- squares of finished land, drawn in the background
const chunks = new Map(), busy = new Set(), jobs = [], pool = []; let frameNo = 0;
// Walking poses are drawn in the background; until one is ready, the closest finished pose is shown
const poses = new Map(), asked = new Set(), lastPose = {};
function askPose(a, front) { const k = a.join(); if (asked.has(k)) return; asked.add(k); jobs[front ? 'unshift' : 'push'](['pose', a, 0]); }
function pose(...a) {
  const k = a.join(), s = poses.get(k); if (s) return lastPose[a[0]] = s; askPose(a, true);
  for (let f = 0; f < STEPS[2]; f++) { const q = poses.get([a[0], a[1], f, a[3], 0].join()); if (q) return q; }
  if (lastPose[a[0]]) return lastPose[a[0]]; const q = drawPose(...a); poses.set(k, q); return lastPose[a[0]] = q;
}
function askHero(k) { const l = [], n = k.includes('|') ? 6 : 1; for (let y = 0; y < 8; y++) { l.push([k, y, 0, 0, 0]); for (let i = 1; i <= n; i++) l.push([k, y, 0, 0, i]); for (let f = 0; f < STEPS[2]; f++) l.push([k, y, f, 2, 0]); } for (const a of l.reverse()) askPose(a, true); }
function landed(cx, cy, r) {
  if (unfinished(cx, cy, r)) return;
  const k = cy * HX + cx; busy.delete(k); chunks.set(k, { ...r, used: frameNo });
  // shadows of trees, rocks and tents that fall on this square
  for (let j = cy - 1; j <= cy + 2; j++) for (let i = Math.max(LX, cx - 1); i <= Math.min(HX + LX - 1, cx + 1); i++) for (const e of cell(i, j).e) if (!e.top) castShadow(r.sh, e.s, e.x, e.y - e.z, CS, CS, cx * CS, cy * CS);
  if (chunks.size > 130) { const old = [...chunks].sort((a, b) => a[1].used - b[1].used); for (let i = 0; i < 25; i++) chunks.delete(old[i][0]); }
}
// the map shows only the zone the hero is in; it is drawn in two halves by the helpers, once per zone
const maps = new Map(); // zone -> { parts, img }
function askMap(n, now) { let q = maps.get(n); if (!q) { maps.set(n, q = { parts: [], img: null }); jobs.push(['map', [n, 0], 550], ['map', [n, 550], 1100]); } if (now) jobs.sort((a, b) => (b[0] === 'map' && b[1][0] === n) - (a[0] === 'map' && a[1][0] === n)); /* an opened map goes first */ return q; }
function gotMap([n, a], r) { maps.get(n).parts.push([a, r]); if (onMap && n === mapN) openMap(true); }
function startPool() {
  askHero(gearUp());
  try {
    const url = URL.createObjectURL(new Blob([$('land').textContent, helperCode(), "\nonmessage = e => { const [k, a, b, s] = e.data; if (s) STAMPS = s; if (k === 'init') return; const r = k === 'pic' ? drawPic(a, b) : k === 'map' ? drawMap(a, b) : k === 'pose' ? drawPose(...a) : drawChunk(a, b); postMessage([k, a, b, r], Object.values(r).filter(v => v && v.buffer).map(v => v.buffer)); };"], { type: 'text/javascript' }));
    for (let i = 0, n = clamp((navigator.hardwareConcurrency || 4) - 1, 1, 6); i < n; i++) { const w = new Worker(url); w.job = null; w.onmessage = e => { const [k, a, b, r] = e.data; w.job = null; k === 'pic' ? gotPic(a, b, r) : k === 'map' ? gotMap(a, r) : k === 'pose' ? poses.set(a.join(), r) : landed(a, b, r); feed(); }; w.onerror = () => { pool.splice(pool.indexOf(w), 1); if (w.job) { if (w.job[0] === 'chunk') busy.delete(w.job[2] * HX + w.job[1]); else jobs.push(w.job); } }; w.postMessage(['init', 0, 0, STAMPS]); pool.push(w); }
  } catch { pool.length = 0; }
}
let wanted = [];
function feed() { for (const w of pool) if (!w.job) { let j = nextPic(true); if (!j && (j = wanted.shift())) busy.add(j[2] * HX + j[1]); j ||= jobs.shift() || nextPic(false); if (!j) return; w.job = j; w.postMessage(j); } }
// ask for the land in view first, then a wide border, further ahead in the walking direction
function wish() {
  const l = [], mx = camX + W / 2 + (hero.mv ? Math.sin(hero.yaw / 8 * TAU) * 260 : 0), my = camY + H / 2 + (hero.mv ? Math.cos(hero.yaw / 8 * TAU) * 260 : 0); let miss = 0;
  for (let j = Math.floor(camY / CS) - 1; j <= Math.floor((camY + H) / CS) + 1; j++) for (let i = Math.floor(camX / CS) - 2; i <= Math.floor((camX + W - 1) / CS) + 2; i++) { if (i < LX || i >= HX + LX || j < 0) continue; const k = j * HX + i, c = chunks.get(k); if (c) { c.used = frameNo; continue; } const vis = i * CS < camX + W && (i + 1) * CS > camX && j * CS < camY + H && (j + 1) * CS > camY; if (vis) miss++; if (!busy.has(k)) l.push([vis ? 0 : 1e6, 'chunk', i, j, Math.hypot(i * CS + 128 - mx, j * CS + 128 - my)]); }
  // the room behind a door is drawn before somebody goes in
  for (const d of HOUSED()) { const go = Math.hypot(d.x - hero.x, d.y - hero.y) < 260 ? [d.ix, d.iy] : Math.hypot(d.ix - hero.x, d.iy - hero.y) < 500 ? [d.x, d.y] : null; if (go) { const X = go[0] - W / 2, Y = go[1] - yOf(...go) - H / 2 - 28; for (let j = Math.floor(Y / CS); j * CS < Y + H; j++) for (let i = Math.floor(X / CS); i * CS < X + W; i++) { const k = j * HX + i, c = chunks.get(k); if (c) c.used = frameNo; else if (!busy.has(k)) l.push([2e6, 'chunk', i, j, 0]); } } }
  wanted = l.sort((a, b) => a[0] + a[4] - b[0] - b[4]).map(q => [q[1], q[2], q[3]]); if (pool.length) feed(); else if (wanted.length) { const [, i, j] = wanted[0]; landed(i, j, drawChunk(i, j)); } else if (jobs.length) { const [k, a, b] = jobs.shift(); if (k === 'map') gotMap(a, drawMap(a, b)); else poses.set(a.join(), drawPose(...a)); }
  return miss;
}
// ---------------------------------------------------------------- moving things
const hero = { x: START[0], y: START[1], yaw: 7, ph: 0, mv: 0, cast: 0, act: null }, shots = [], parts = [], fire = [], keys = new Set(); let who = 'stox', main = 'sword2', off = 'shield4', T = 0, camX = 0, camY = 0;
const DUST = { slime: ['slimeA', 'slimeB', 'slimeC'], rat: ['olive', 'moss', 'grey'], bat: ['purple', 'beige', 'maroon'], mosquito: ['blood', 'blood', 'blood'], ant: ['rust', 'slate', 'violet'], bee: ['yellow', 'yellow', 'yellow'], ladybug: ['red', 'red', 'red'], moth: ['orange', 'tan', 'teal'], spider: ['purple', 'green', 'moss'], frog: ['olive', 'green', 'leaf'], owl: ['grey', 'rust', 'brown'], beetle: ['teal', 'yellow', 'red'],
  ghost: ['ghostA', 'ghostB', 'ghostC'], snake: ['scale', 'teal', 'ghostC'], eye: ['eyeW', 'eyeW', 'eyeW'], crab: ['shellA', 'moss', 'rust'], skull: ['skull', 'skull', 'skull'], crystal: ['teal', 'ice', 'violet'], wizard: ['robeA', 'robeB', 'robeC', 'robeD', 'robeB'], scorpion: ['black', 'slate', 'black'], tiger: ['tiger', 'tigerB', 'tigerB'], golem: ['stone', 'stone', 'sand'], crocodile: ['scale', 'croc', 'croc'], lion: ['mane', 'sand', 'mane'],
  troll: ['trollA', 'trollB', 'trollC'], genie: ['djinn', 'djinnB', 'djinn'], werewolf: ['wolfA', 'wolfA', 'wolfB'], pumpkin: ['gourd', 'gourd', 'gourd'], gorilla: ['ape', 'apeB', 'ape'], demon: ['imp', 'imp', 'imp'], ogre: ['ogreA', 'ogreB', 'ogreC'], alien: ['skinA', 'skinB', 'skinC', 'skinB', 'skinA'], dragon: ['ember', 'membG', 'membV'], unicorn: ['holo', 'ivory', 'ivory'], skull_lord: ['skull', 'skull', 'skull'], cyclone: ['storm', 'stormB', 'stormC'],
  brain: ['brainA', 'brainB', 'brainC'], vampire: ['suit', 'wine', 'suit'], oni: ['oniR', 'oniR', 'oniR'], ufo: ['hullA', 'hullB', 'hullC'], moon: ['moonA', 'moonB', 'moonA'], golem_iron: ['rustI', 'rustI', 'rustI'], rhino: ['rhA', 'rhB', 'rhC'], meteor: ['rockA', 'rockB', 'rockC'], bison: ['bisA', 'bisB', 'bisC'], starspawn: ['octA', 'octB', 'octC'], zombie: ['rot', 'rot', 'rot'], volcano: ['basalt', 'basalt', 'basalt'],
  boss_ember: ['lavaR'], boss_brutus: ['crust'], boss_snail: ['shellB'] };
// The colours a monster falls apart into: from the table above, else the colour its body has the most of
const DUSTS = {}, dustOf = k => DUSTS[k] ||= (() => { const n = k.slice(0, -1), c = MON.M[(DUST[n] || [])[+k.slice(-1)] || (DUST[n] || [])[0]]; if (c) return c; const N = new Map(); for (const p of MON.LIST[n][1](0, +k.slice(-1))) if (Array.isArray(p.m) && p.m.length) N.set(p.m.join('|'), [(N.get(p.m.join('|'))?.[0] || 0) + 1, p.m]); return [...N.values()].sort((a, b) => b[0] - a[0])[0]?.[1] || WHITE; })();
let here9 = [], mobs = [], tufts = [], cellKey = '';
// everything in the squares around the picture
// how far beyond the picture things are looked for: to the south (high land shows them further up) and to the sides; a world with a high mountain says so itself (REACH)
let FARUP = 330, FARSIDE = 0, FARLOW = 0;
function around() { if (typeof REACH !== 'undefined') [FARUP, FARSIDE, FARLOW = 0] = typeof REACH === 'function' ? REACH() : REACH; const a = Math.max(LX, Math.floor((camX - 130 - FARSIDE) / CS)), b = Math.min(HX + LX - 1, Math.floor((camX + W + 130 + FARSIDE) / CS)), c = Math.max(0, Math.floor((camY - 80 - FARLOW) / CS)), d = Math.floor((camY + H + FARUP) / CS), k = [a, b, c, d].join(); if (k === cellKey) return; cellKey = k; here9 = []; for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) here9.push(cell(i, j)); mobs = here9.flatMap(q => q.m).concat(areaMobs()); for (const k of new Set(mobs.map(m => m.k + ',' + (m.size || 0)))) for (let f = 0; f < 8; f++) for (let y = 0; y < 8; y++) { const [n, z] = k.split(','); askPose([n, y, f, 0, +z]); } tufts = here9.flatMap(q => q.t).sort((p, q) => p.y - q.y); }
function burst(x, y, z, cols, n, sp) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = Math.random() * sp; parts.push({ x, y, z, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .6, vz: 20 + Math.random() * sp, t: 0, l: .4 + Math.random() * .6, c: cols }); } }
// What the hero looks like: with gear in the hands the name gets longer (see poses.js)
const gearUp = () => main ? `${who}|${main}|${off}` : who, faceV = () => { const a = hero.yaw / 8 * TAU; return [Math.sin(a), Math.cos(a)]; };
function attack() { if (!main) return castSpell(); if (!hero.act) hero.act = { t: 0, i: 0, a: ATTACK[GEAR.get(main).type], done: false }; }
// One hit on a monster: small ones burst right away, bosses are in a fight (areas.js)
function hitMob(m, c, x, y, n = 1) {
  if (m.area) return hitFoe(m, c, x, y, n);
  if (m.hp > n) { m.hp -= n; burst(x, y, 12, c, 24, 45); return; }
  m.hp = m.hits; m.dead = m.hits ? 15 : 6; burst(m.x, m.y, m.go === 'fly' ? 18 : 9, dustOf(m.k), 50, 65); burst(m.x, m.y, 10, c, 24, 50);
}
const sizeOf = m => MON.LIST[m.k.slice(0, -1)][2] * .28 * (m.size || 1), WHITE = R('#a8bcd4 #dce8f4 #ffffff');
// The moment a swing connects or a shot leaves the weapon
function strike({ a }) {
  const W = GEAR.get(main), glow = GEAR.glowOf(W), [sx, sy] = faceV(), big = /^great/.test(W.type);
  if (a.reach) { for (const m of mobs) { if (m.dead > 0 || m.away) continue; const dx = m.x - hero.x, dy = (m.y - hero.y) * 1.25, d = Math.hypot(dx, dy); if (d > a.reach + sizeOf(m) || d > 14 && (dx * sx + dy * sy) / d < (a.stab ? .6 : .2)) continue; hitMob(m, glow || WHITE, (m.x + hero.x + sx * 20) / 2, (m.y + hero.y + sy * 16) / 2, big ? 2 : 1); const k = big ? 12 : 6, nx = m.x + dx / (d || 1) * k, ny = m.y + dy / (d || 1) * k * .8; if (m.dead <= 0 && !m.area && !blocked(nx, ny)) { m.x = nx; m.y = ny; } } knockProps(a.reach, sx, sy); if (W.type === 'greatmaul') burst(hero.x + sx * 34, hero.y + sy * 28, 1, K.sand.slice(2, 6), 26, 55); }
  if (a.shoot) { const ar = a.shoot === 'arrow', v = ar ? 330 : 190, c = glow ? [...glow, HC.white[0]] : ar ? [...WHITE, HC.white[0]] : HEROES[who].magic; shots.push({ x: hero.x + sx * 20, y: hero.y + sy * 15, vx: sx * v, vy: sy * v * .74, t: 0, h: ar ? 34 : 31, c, arrow: ar && ['arrow:' + (W.spark || ''), hero.yaw, 0, 0, 0], dim: ar && !glow }); }
}
function castSpell() { if (hero.cast > 0) return; hero.cast = .35; const a = hero.yaw / 8 * TAU; shots.push({ x: hero.x + Math.sin(a) * 9, y: hero.y + Math.cos(a) * 7, vx: Math.sin(a) * 170, vy: Math.cos(a) * 125, t: 0, h: 16, c: HEROES[who].magic }); }
// ---------------------------------------------------------------- walking through the door of a house: the picture goes dark, the hero changes place, and it opens again once the room is drawn
let pass = null, veil = 0; const HOUSED = () => typeof DOORS === 'undefined' ? [] : DOORS, inHouse = () => typeof indoors === 'function' && indoors(hero.y), homeDoor = () => HOUSED().reduce((b, d) => Math.hypot(d.ix - hero.x, d.iy - hero.y) < Math.hypot(b.ix - hero.x, b.iy - hero.y) ? d : b);
function knock() { if (!hero.mv || hero.act) return; const n = Math.cos(hero.yaw / 8 * TAU); for (const d of HOUSED()) { if (n < -.5 && Math.abs(hero.x - d.x) < 15 && hero.y > d.y - 4 && hero.y < d.y + 11) pass = { t: 0, x: d.ix, y: d.iy, yaw: 4, name: d.name }; if (n > .5 && Math.abs(hero.x - d.ix) < 19 && hero.y > d.iy + 17 && hero.y < d.iy + 50) pass = { t: 0, x: d.x, y: d.y + 17, yaw: 0, name: '' }; } }
function passOn(dt) {
  hero.mv = 0; if (!pass.gone) { veil = Math.min(1, veil + dt * 7); if (veil < 1) return; hero.x = pass.x; hero.y = pass.y; hero.yaw = pass.yaw; shots.length = parts.length = 0; pass.gone = 1; here = pass.name; $('name').textContent = here; $('name').style.opacity = here ? 1 : 0; nameT = here ? 3 : 0; return; }
  pass.gone++; pass.t += dt; if (pass.gone > 4 && !stats.miss || pass.t > 5) pass = null;
}
function update(dt) {
  if (pass) { T += dt; return passOn(dt); } veil = Math.max(0, veil - dt * 5);
  T += dt; hero.cast -= dt; const k = (...a) => a.some(q => keys.has(q)) ? 1 : 0; let dx = k('d', 'arrowright') - k('a', 'arrowleft'), dy = k('s', 'arrowdown') - k('w', 'arrowup'); const l = Math.hypot(dx, dy), A = hero.act; if (keys.has(' ')) attack();
  if (A) { A.t += dt * 1000; let q = A.t, i = 0; while (i < 6 && q > A.a.ms[i]) q -= A.a.ms[i++]; A.i = Math.min(i, 5); if (i >= A.a.hit && !A.done) { A.done = true; strike(A); } if (i > 5) hero.act = null; }
  hero.mv = 0; if (l) { dx /= l; dy /= l; if (!A) hero.yaw = (Math.round(Math.atan2(dx, dy) / TAU * 8) + 8) % 8; const sp = (A ? 80 : 200) * (fight?.F.slow?.(fight) ?? 1), nx = hero.x + dx * sp * dt, ny = hero.y + dy * sp * .8 * dt, stuck = blocked(hero.x, hero.y); const step = Math.floor(hero.ph / Math.PI - .5); hero.ph += dt * (A ? 11 : 13); hero.mv = A ? 1 : 2; if (stuck || !blocked(nx, hero.y)) hero.x = clamp(nx, 18 - MX, WW + MX - 18); if (stuck || !blocked(hero.x, ny)) hero.y = clamp(ny, 1062, inHouse() ? 1e9 : WH - 40); if (!A && Math.floor(hero.ph / Math.PI - .5) !== step) for (let i = 0; i < 2; i++) parts.push({ x: hero.x - dx * 4 + (Math.random() - .5) * 7, y: hero.y - dy * 3, z: 1, vx: -dx * (14 + i * 14), vy: -dy * 10, vz: 12 + i * 5, t: 0, l: .34, c: K.sand.slice(3, 6) }); }
  knock();
  // walking into a gate leads to the neighbouring world, with the same hero and weapons
  for (const g of GATES) if (Math.hypot(hero.x - g.x, hero.y - g.y) < g.r) {
    // a cave with both ends in this land needs no new page
    const twin = g.page === PAGE && GATES.find(q => q !== g && q.page === PAGE && q.key === g.key); if (twin) { keys.clear(); goTo(...twin.arrive); return; }
    [hero.x, hero.y] = g.arrive; keys.clear(); $('load').textContent = g.say; $('load').style.display = 'grid'; location.href = g.page + '#' + [who, main, off, 'gate', PAGE, g.key || ''].join('|'); return; }
  updateAreas(dt); for (const m of mobs) { if (m.area) continue; if (m.dead > 0) { if ((m.dead -= dt) <= 0) { m.x = m.hx; m.y = m.hy; } continue; } m.ph += dt * m.step; if (Math.random() < dt * .5) m.a = Math.random() < .5 || Math.hypot(m.x - m.hx, m.y - m.hy) > 70 ? Math.atan2(m.hx - m.x, m.hy - m.y) : Math.random() * TAU; if (m.go !== 'hop' || Math.sin(m.ph) > 0) { const v = m.speed * (m.go === 'hop' ? 1.5 : .8), nx = m.x + Math.sin(m.a) * v * dt, ny = m.y + Math.cos(m.a) * v * .7 * dt; if (!blocked(nx, ny)) { m.x = nx; m.y = ny; } } }
  for (const s of shots) { s.t += dt; s.h = Math.max(16, s.h - dt * 22); s.x += s.vx * dt; s.y += s.vy * dt; if (!s.dim) parts.push({ x: s.x, y: s.y, z: s.h - 2 + Math.random() * 4, vx: 0, vy: 0, vz: 8, t: 0, l: .35, c: s.c }); { const p = propAt(s.x, s.y); if (p) { if (p.on && p.fuse == null && fight) p.fuse = .5; if (p.wake && !fight) begin(p.wake); fight?.F.shot?.(fight, p); burst(s.x, s.y, 16, s.c, 14, 40); s.t = 9; continue; } } for (const m of mobs) if (m.dead <= 0 && !m.away && Math.hypot(m.x - s.x, m.y - s.y) < sizeOf(m)) { hitMob(m, s.c, s.x, s.y); s.t = 9; break; } if (s.t < 9 && (s.t > 1.3 || yOf(s.x, s.y) > yOf(s.x - s.vx * dt * 3, s.y - s.vy * dt * 3) + 14)) { burst(s.x, s.y, 14, s.c, s.dim ? 8 : 24, 45); s.t = 9; } }
  for (let i = shots.length; i--;) if (shots[i].t > 1.3) shots.splice(i, 1);
  if (Math.random() < dt * 34) { const x = camX + Math.random() * W, y = camY + 60 + Math.random() * H; if (y > 1070 && y < WH && Math.random() < rot(x, y)) parts.push({ x, y, z: 0, vx: 0, vy: 0, vz: 10 + Math.random() * 10, t: 0, l: 2.4, c: MOTE }); }
  for (const p of parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z = Math.max(0, p.z + p.vz * dt); if (p.vx) p.vz -= 110 * dt; } for (let i = parts.length; i--;) if (parts[i].t > parts[i].l) parts.splice(i, 1);
  for (let i = 0; i < 2; i++) if (Math.random() < dt * 34) fire.push({ x: (Math.random() - .5) * 10, y: 0, t: 0, l: .5 + Math.random() * .5, r: 2.4 + Math.random() * 2, w: Math.random() * TAU }); for (const f of fire) { f.t += dt; f.y += dt * 25; f.x *= 1 - dt * 1.5; } for (let i = fire.length; i--;) if (fire[i].t > fire[i].l) fire.splice(i, 1);
}
// @areas
// ---------------------------------------------------------------- drawing one frame
const cv = $('view'), cx = cv.getContext('2d'), lo = mk(W, H), lx = lo.getContext('2d'), img = lx.createImageData(W, H), fb = new Uint32Array(img.data.buffer), gl = mk(W, H), gx = gl.getContext('2d'), gimg = gx.createImageData(W, H), gb = new Uint32Array(gimg.data.buffer), sm = mk(W / 4, H / 4), sx = sm.getContext('2d');
const lit = new Uint8Array(W * H), emi = new Uint8Array(W * H), dyn = new Uint8Array(W * H), wG = new Uint32Array(W * H), wD = new Uint16Array(W * H), wL = new Uint8Array(W * H), wS = new Uint8Array(W * H), LW = W >> 1, LH = H >> 1, lights = new Float32Array(LW * LH * 3), MOTE = K.vio.slice(1), GLOW = new Set([HC.mStox, HC.mSyla, HC.mTrix, MOTE]);
let mood = structuredClone(TIME.dusk), target = 'dusk';
const px = (x, y, c, e, l) => { if (x >= 0 && y >= 0 && x < W && y < H) { const q = y * W + x; fb[q] = c; emi[q] = e; lit[q] = l; } };
// Draw a picture standing at world point x, y; land in front of it hides it
function blit(s, x, y, sway, light, up = 0, z = yOf(x, y)) {
  if (s.job && !s.job.done && askPic(s.job)) return;
  const X0 = Math.round(x) - s.ax - camX, sy = Math.round(y - z), Y0 = sy - up - s.ay - camY, near = y + 9 + (s.front || 0); /* front: how much further forward a wide thing reaches on the ground */ if (X0 > W || Y0 > H || X0 + s.w < 0 || Y0 + s.h < 0) return;
  for (let j = 0; j < s.h; j++) { const yy = Y0 + j; if (yy < 0 || yy >= H) continue; const t = (s.ay - j) / s.h, off = sway ? Math.round(sway * t * t * 2) : 0, row = yy * W; for (let i = 0; i < s.w; i++) { const c = s.px[j * s.w + i], X = X0 + i + off; if (c && X >= 0 && X < W && !(wD[row + X] > near)) px(X, yy, c, s.em[j * s.w + i], light); } }
}
function disc(x, y, r, c, e) { for (let j = Math.floor(-r); j <= r; j++) for (let i = Math.floor(-r); i <= r; i++) if (i * i + j * j <= r * r) px(Math.round(x + i), Math.round(y + j), c, e, 255); }
function draw() {
  const hy0 = hero.y - yOf(hero.x, hero.y); camX = Math.round(clamp(hero.x - W / 2, leftEdge(), rightEdge())) + quakeX(); 
  // the hero always stands in the middle (28 = half the height of a hero, whose y is at the feet)
  camY = Math.round(clamp(hy0 - H / 2 - 28, topEdge(), bottomEdge())) + quakeY(); around(); const MV = mover();
  dyn.fill(0); sky(); const hf = Math.floor(hero.ph / TAU * STEPS[hero.mv]) % STEPS[hero.mv], A = hero.act, hc = A ? A.i + 1 : !main && hero.cast > 0 ? 1 : 0, hs = A ? pose(gearUp(), hero.yaw, 0, 0, hc) : pose(gearUp(), hero.yaw, hf, hero.mv, hc);
  castShadow(dyn, hs, hero.x, hy0, W, H, camX, camY); const live = [{ y: hero.y, f: () => sore > 0 && Math.sin(sore * 38) > .2 || blit(hs, hero.x, hero.y, 0, 245) }];
  for (const m of mobs) if (m.dead <= 0 && Math.abs(m.x - camX - W / 2) < W / 2 + 70 && Math.abs(m.y - camY - H / 2) < H / 2 + (m.area ? 260 : 100)) { const yw = (Math.round(m.a / TAU * 8) + 16) % 8, fr = Math.floor(m.ph / TAU * 8) & 7, s = pose(m.k, yw, fr, 0, m.size || 0); if (!m.away && !m.hide && !(m.up > 40)) castShadow(dyn, s, m.x, m.y - yOf(m.x, m.y), W, H, camX, camY); live.push({ y: m.y, f: () => m.area ? drawFoe(s, m) : blit(s, m.x, m.y, 0, 240) }); }
  for (const c of here9) for (const e of c.e) if (!OFF9.has(e.off) && e.x > camX - 80 - FARSIDE && e.x < camX + W + 80 + FARSIDE && e.y > camY - 60 - FARLOW && e.y < camY + H + FARUP) live.push({ y: e.y, f: () => blit(e.s, e.x, e.y, e.sway ? Math.sin(T * .9 + e.ph) * e.sway : 0, 235, e.top ? -e.top : 0, e.z) });
  extras(live); drawStoxels(live); drawAreas(live); for (const f of FIRES) live.push({ y: f.y, f: () => drawFire(f) }); for (const s of shots) live.push({ y: s.y, f: () => { if (s.arrow) return blit(pose(...s.arrow), s.x, s.y, 0, 245, Math.round(s.h - 26)); const Y = s.y - yOf(s.x, s.y) - camY - s.h; disc(s.x - camX, Y, 4, s.c[1], 1); disc(s.x - camX, Y, 2.4, s.c[3], 1); } });
  live.sort((a, b) => a.y - b.y); const cs = Math.floor(T * 5), beat = Math.sin(T * 1.6) * .5 + .5;
  for (let cy = Math.floor(camY / CS); cy * CS < camY + H; cy++) for (let cx = Math.floor(camX / CS); cx * CS < camX + W; cx++) { const c = chunks.get(cy * HX + cx), a = Math.max(0, camX - cx * CS), b = Math.min(CS, camX + W - cx * CS), o = cx * CS + a - camX; for (let r = Math.max(0, camY - cy * CS); r < CS && cy * CS + r < camY + H; r++) { const t = (cy * CS + r - camY) * W + o, f = r * CS + a, n = r * CS + b; if (c) { wG.set(c.g.subarray(f, n), t); wD.set(c.d.subarray(f, n), t); wL.set(c.l.subarray(f, n), t); wS.set(c.sh.subarray(f, n), t); } else { wG.fill(K.sand[1], t, t + b - a); wD.fill(0, t, t + b - a); wL.fill(0, t, t + b - a); wS.fill(1, t, t + b - a); } } }
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = i + camX, q = j * W + i; let c = wG[q]; emi[q] = 0;
    if (!c) { fb[q] = skyB[(j >> 1) * (W >> 1) + (i >> 1)]; emi[q] = 3; continue; }
    if (wL[q] === 3) { const v = MV.f(x - MV.x, wD[q] - MV.y, T, j + camY - MV.y); if (v) { c = v; emi[q] = MV.f.k > 3 ? 1 : 0; } }
    else if (wL[q]) { emi[q] = 1; if (wL[q] === 2 && beat + noise(x * .02, j * .02 + camY * .02) < .62) emi[q] = 4; }
    fb[q] = c; const L = cloudT[((j + camY >> 1) + (cs >> 2) & 255) << 8 | (x >> 1) - cs & 255]; lit[q] = wS[q] || dyn[q] ? L * .3 | 0 : L;
  }
  drawMarks(); let li = 0; while (li < live.length && live[li].y < camY) live[li++].f();
  let ti = tufts.findIndex(t => t.y > camY - 10); if (ti < 0) ti = tufts.length;
  for (; ti < tufts.length && tufts[ti].y < camY + H + 60; ti++) {
    const t = tufts[ti]; while (li < live.length && live[li].y <= t.y) live[li++].f(); const i = t.x - camX; if (i < -8 || i > W + 8 || field9.gone(t.x, t.y)) continue; const sy = Math.round(t.y - t.z), j = sy - camY, jq = Math.min(j, H - 1) * W + clamp(i, 0, W - 1); if (j < 0 || j >= H + 12 || wD[jq] > t.y + 9) continue;
    const push = Math.abs(t.x - hero.x) < 9 && Math.abs(t.y - hero.y) < 6 ? 3 : 0, bend = Math.sin(T * 1.7 + t.x * .045) * 1.1 + (noise(t.x * .02 - T * .9, t.y * .03) - .5) * 4 + push, L = wS[jq] ? 70 : 230;
    for (let b = 0; b < t.n; b++) { const o = b - t.n / 2, h = t.h - Math.abs(o) | 0; for (let k = 0; k < h; k++) { const u = k / h; px(Math.round(i + o * (1 + u * .9) + bend * u * u), j - k, (t.g || K.grass)[Math.min(3, 1 + u * 2.6 | 0)], 0, L); } }
  }
  while (li < live.length) live[li++].f();
  // land and buildings that hide the hero turn see-through where he stands
  { const X0 = Math.round(hero.x) - hs.ax - camX, Y0 = Math.round(hy0) - hs.ay - camY; for (let j = 0; j < hs.h; j++) for (let i = (Y0 + j & 1); i < hs.w; i += 2) { const c = hs.px[j * hs.w + i], a = X0 + i, b = Y0 + j; if (c && a >= 0 && b >= 0 && a < W && b < H && wD[b * W + a] > hero.y + 9) px(a, b, c, hs.em[j * hs.w + i], 255); } }
  for (const p of parts) { const c = p.c[clamp(Math.floor((1 - p.t / p.l) * p.c.length), 0, p.c.length - 1)], x = Math.round(p.x - camX + (p.c === MOTE ? Math.sin(T * 2 + p.y) * 3 : 0)), y = Math.round(p.y - yOf(p.x, p.y) - p.z - camY), e = GLOW.has(p.c) ? 1 : 0; px(x, y, c, e, 255); if (p.c !== MOTE && p.t < p.l * .6) { px(x + 1, y, c, e, 255); px(x, y + 1, c, e, 255); } }
  shade(); post2();
}
const cloudT = new Uint8Array(65536); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) cloudT[y << 8 | x] = clamp((fbm(x / 32, y / 32, 8) - .36) * 5, 0, 1) * 85 + 170;
function drawFire(o) {
  const x = o.x - camX, y = o.y - yOf(o.x, o.y) - o.up - camY, z = o.k; if (x < -60 * z || x > W + 60 * z || y < -20 || y > H + 90 * z) return;
  // land and buildings in front hide the fire
  const spot = (X, Y, r, c) => { for (let j = Math.floor(-r); j <= r; j++) for (let i = Math.floor(-r); i <= r; i++) if (i * i + j * j <= r * r) { const a = Math.round(X + i), b = Math.round(Y + j); if (a >= 0 && b >= 0 && a < W && b < H && !(wD[b * W + a] > o.y + 9)) px(a, b, c, 1, 255); } };
  if (o.ring) for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; disc(x + Math.cos(a) * 11, y + 1 + Math.sin(a) * 6, 2.3, C.stone[1 + (i % 2)], 0); px(Math.round(x + Math.cos(a) * 11) - 1, Math.round(y + Math.sin(a) * 6), C.stone[4], 0, 255); }
  if (o.ring) for (let k = -7; k <= 7; k++) { px(x + k, Math.round(y - (k + 7) * .35), C.wood[2], 0, 255); px(x + k, Math.round(y - (7 - k) * .35), C.wood[3], 0, 255); }
  for (const [s, c] of [[1, o.c[0]], [.74, o.c[1]], [.48, o.c[2]], [.24, o.c[3]]]) for (const f of fire) { const t = f.t / f.l, r = f.r * (1 - t * t) * s * 1.25; if (r > .4 && t < .55 + s * .45) spot(x + (f.x + Math.sin(T * 6 + f.w) * t * 1.6) * z, y - 2 - f.y * z * (o.tall || 1), r * z, c); }
}
let glows = 0;
function shade() {
  glows = 0;
  const m = mood, tg = TIME[target]; for (const k of ['a', 's', 'k']) for (let i = 0; i < 3; i++) m[k][i] += (tg[k][i] - m[k][i]) * .06; m.g += (tg.g - m.g) * .06; m.au += (tg.au - m.au) * .06;
  const near = l => l[0] > camX - l[3] && l[0] < camX + W + l[3], list = [[hero.x, hero.y, 16 + yOf(hero.x, hero.y), 50, .22, .19, .16], ...FIRES.map(f => [f.x, f.y, f.up + 34 + yOf(f.x, f.y), (f.l?.[0] || 170) + Math.sin(T * 9) * 5, ...(f.l?.slice(1) || [.5, .72, 1.05])])];
  for (const s of shots) { if (s.dim) continue; const c = s.c[1]; list.push([s.x, s.y, 12 + yOf(s.x, s.y), 62, (c & 255) / 170, (c >> 8 & 255) / 190, (c >> 16 & 255) / 170]); } for (const l of areaLights()) list.push(l); lights.fill(0);
  for (const s of list.concat(...here9.map(c => c.l))) { if (!near(s)) continue; const [X, Y, up, r, cr, cg, cb] = s, x0 = (X - camX) / 2, y0 = (Y - up - camY) / 2, rr = r / 2; for (let j = Math.max(0, y0 - rr | 0); j < Math.min(LH, y0 + rr); j++) for (let i = Math.max(0, x0 - rr | 0); i < Math.min(LW, x0 + rr); i++) { let d = 1 - Math.hypot(i - x0, (j - y0) * 1.3) / rr; if (d <= 0) continue; d = Math.max(0, Math.floor((d * d + bay(i, j) * .07) * 12) / 12) * m.g; const q = (j * LW + i) * 3; lights[q] += cr * d; lights[q + 1] += cg * d; lights[q + 2] += cb * d; } }
  const [ar, ag, ab] = m.a.map(v => v * gloom), [sr, sg, sb] = m.s.map(v => v * gloom);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const q = j * W + i, c = fb[q], e = emi[q]; gb[q] = 0; if (e === 1) { gb[q] = c; glows++; continue; }
    let r, g, b; if (e === 3) { r = m.k[0]; g = m.k[1]; b = m.k[2]; } else if (e === 4) { r = g = b = .74; } else { const l = lit[q] / 255, k = ((j >> 1) * LW + (i >> 1)) * 3; r = ar + sr * l + lights[k]; g = ag + sg * l + lights[k + 1]; b = ab + sb * l + lights[k + 2]; }
    r *= c & 255; g *= c >> 8 & 255; b *= c >> 16 & 255; fb[q] = (255 << 24 | (b > 255 ? 255 : b) << 16 | (g > 255 ? 255 : g) << 8 | (r > 255 ? 255 : r)) >>> 0;
  }
}
const vig = (() => { const c = mk(W, H), x = c.getContext('2d'), im = x.createImageData(W, H), d = new Uint32Array(im.data.buffer); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) d[j * W + i] = (Math.floor(clamp(clamp((Math.hypot(i - W / 2, j - H / 2) - 210) / 270, 0, 1) * .6 + (bay(i, j) - .5) * .03, 0, 1) * 255) << 24 | 0x18060e) >>> 0; x.putImageData(im, 0, 0); return c; })();
// Glow and dark corners are added at pixel size, then the whole picture is enlarged once
function post2() {
  lx.globalCompositeOperation = 'source-over'; lx.globalAlpha = 1; lx.putImageData(img, 0, 0);
  if (glows) { gx.putImageData(gimg, 0, 0); sx.globalCompositeOperation = 'copy'; sx.drawImage(gl, 0, 0, W / 4, H / 4); lx.globalCompositeOperation = 'lighter'; lx.globalAlpha = .5; lx.drawImage(sm, 0, 0, W, H); lx.globalAlpha = .26; lx.drawImage(sm, -11, -11, W + 22, H + 22); lx.globalCompositeOperation = 'source-over'; lx.globalAlpha = 1; }
  lx.drawImage(vig, 0, 0); if (veil > 0) { lx.fillStyle = `rgba(7,5,12,${veil})`; lx.fillRect(0, 0, W, H); } if (flash > 0) { lx.fillStyle = `rgba(255,236,214,${Math.min(.95, flash)})`; lx.fillRect(0, 0, W, H); } cx.imageSmoothingEnabled = false; cx.globalCompositeOperation = 'copy'; cx.drawImage(lo, 0, 0, W * 2, H * 2); drawHearts();
}
// the hearts of the hero in a fight with a guardian, top left
const HEART9 = ['.##.##.', '#######', '#######', '#######', '.#####.', '..###..', '...#...'];
function drawHearts() {
  if (!fight?.hearts) return; cx.globalCompositeOperation = 'source-over'; const s = 5, n = fight.F.hearts;
  for (let h = 0; h < n; h++) { const on = h < fight.hearts, X = 26 + h * 44, Y = 26; for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [0, 0]]) HEART9.forEach((r, j) => { for (let i = 0; i < 7; i++) if (r[i] === '#') { cx.fillStyle = ox || oy ? '#1c1024' : !on ? '#4a4058' : j < 3 && i > 0 && i < 3 && j > 0 ? '#ffb0a0' : j > 3 ? '#b82c4c' : '#e84c60'; cx.fillRect(X + (i + ox) * s, Y + (j + oy) * s, s, s); } }); }
}
// ---------------------------------------------------------------- map, names, controls
let here = '', nameT = 0, onMap = false, mapN = 0, mapB = null, mapImg = null; const mapC = $('mapc');
// Trees and buildings are stamped onto the land; whatever belongs to a neighbouring zone is darkened
function finishMap(q, n) {
  const B = mapBox(n), h = B.h, I = mk(1100, h), x = I.getContext('2d'), im = x.createImageData(1100, h), d = new Uint32Array(im.data.buffer), dep = I.dep = new Uint16Array(1100 * h);
  for (const [a, p] of q.parts) for (let j = 0; j < h; j++) for (let i = 0; i < p.w; i++) { const v = p.g[j * p.w + i]; d[j * 1100 + a + i] = v ? v === K.black ? v : mixc(v, hex('#c8a468'), .18) : typeof mapSky === 'function' ? mapSky((a + i) * B.s + B.x, j * B.s + B.y) : SKY[clamp((j / h * 14 + (fbm(i * .03 + a * .03, j * .09) - .5) * .8 + bay(i, j) * .08) * 4 | 0, 0, 7)]; dep[j * 1100 + a + i] = p.d[j * p.w + i]; }
  const step = Math.max(1, B.s | 0), list = []; if (n >= 0) /* the map of all worlds is too small for single things */ for (let j = Math.max(0, B.y / CS | 0); j * CS < B.y + h * B.s + 400; j++) for (let i = Math.max(LX, Math.floor(B.x / CS)); i <= Math.min(HX + LX - 1, Math.floor((B.x + 1100 * B.s) / CS)); i++) list.push(...cell(i, j).e.filter(e => !e.sway && (e.rad > 24 || e.top)));
  for (const e of list.sort((a, b) => a.y - b.y)) for (let j = 0; j < e.s.h; j += step) for (let i = 0; i < e.s.w; i += step) { const v = e.s.px[j * e.s.w + i], X = (e.x - B.x + i - e.s.ax) / B.s | 0, Y = (e.y - e.z + (e.top || 0) + j - e.s.ay - B.y) / B.s | 0; if (v && X >= 0 && X < 1100 && Y >= 0 && Y < h) d[Y * 1100 + X] = v; }
  const dim = hex('#120c1c'); if (B.mine) for (let j = 0; j < h; j++) for (let i = 0; i < 1100; i++) { const o = j * 1100 + i; if (dep[o] && !B.mine(Math.round(i * B.s + B.x), dep[o])) d[o] = mixc(d[o], dim, .72); }
  x.putImageData(im, 0, 0); q.parts = []; return I;
}
// What the map shows on top of the land: places, Stoxels, bosses, caves, and signs to the neighbouring worlds. SPOTS9 keeps them for the mouse: [x, y, reach, words, where to]
const WORLD9 = { outpost: ["The Cartographers' Outpost", 0], peaks: ['Probability Peaks', 1], den: ['Distribution Den', 2], savanna: ['Sampling Savanna', 3], vortex: ['The Vortex of Possibilities', 4], rift: ['Regression Rift', 5], forest: ['Frequency Forest', 6], stocha: ['Stochapolis', 7], hinter: ['Hypothesis Hinterlands', 8], delta: ['Data Delta', 9], plains: ['Parameter Plains', 10], void: ['Null Hypothesis Void', 11], bay: ['Bayesian Bay', 12], plateau: ['Expectation Plateau', 13], nexus: ['The Nexus', 14] };
const CAVE9 = { 'distribution-den.html': 'Gate to Distribution Den', 'vortex-of-possibilities.html': 'Cave to The Vortex of Possibilities', 'null-hypothesis-void.html': 'Gate to the Null Hypothesis Void', 'boss-caves.html': 'A small cave', 'index.html': 'Way back up' };
const JOIN9 = typeof ZONES !== 'undefined', named = id => WORLD9[id] ? (WORLD9[id][1] ? WORLD9[id][1] + '  ' : '') + WORLD9[id][0] : ''; let SPOTS9 = [], hover = '';
// the Stoxels a guardian still keeps asleep
const asleep = (t, x, y) => AREAS.find(A => A.guard === t && !AWAKE.has(A.boss) && Math.hypot(A.x - x, A.y - y) < 700);
function plaque(g, t, x, y, o = {}) { const w = g.measureText(t).width / 2 + 9, h = o.h || 12; g.fillStyle = o.back || 'rgba(24,16,34,.86)'; g.strokeStyle = o.edge || '#8a6c4c'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(x - w, y - h, w * 2, h * 2, 5); g.fill(); g.stroke(); g.fillStyle = o.ink || '#fbeecb'; g.fillText(t, x, y + 1); }
function openMap(on, n) {
  const box9 = $('map'); if (on && !onMap) mapN = zoneHere(); if (on && n !== undefined) mapN = n; onMap = on; box9.style.display = on ? 'block' : 'none'; if (!on) return;
  const g = mapC.getContext('2d'), q = askMap(mapN, true), whole = mapN < 0; g.fillStyle = '#0c0912'; g.fillRect(0, 0, 1100, 720); mapB = mapBox(mapN); mapImg = null; SPOTS9 = []; if ((whole || zoneReady(mapN)) && q.parts.length === 2) q.img = finishMap(q, mapN);
  $('mapname').textContent = whole ? 'The World of Statistica' : JOIN9 ? named(ZONES[mapN].id) : document.title.replace(/^Statistica: | in pixels$/g, ''); $('mapall').style.display = JOIN9 ? '' : 'none'; $('mapall').textContent = whole ? 'Back to this world' : 'All worlds'; tellMap('');
  g.textAlign = 'center'; g.textBaseline = 'middle'; if (!q.img) { g.fillStyle = '#fbeecb'; g.font = '24px Georgia, serif'; g.fillText('Drawing the map...', 550, 360); feed(); return; }
  mapImg = q.img; const B = mapB, MY = (720 - B.h) / 2 | 0; mapB.top = MY; g.drawImage(mapImg, 0, MY); const P = (x, y) => [(x - B.x) / B.s, (y - yOf(x, y) - B.y) / B.s + MY], inside = (x, y) => !B.mine || B.mine(x, y), at9 = inHouse() ? homeDoor() : hero, [HX9, HY9] = P(at9.x, at9.y);
  if (whole) {
    g.font = '600 17px Georgia, serif'; for (const z of ZONES) { const [X, Y] = [(z.ox + ZW / 2 - B.x) / B.s, (z.oy + 1650 - B.y) / B.s + MY], mine = z.n === zoneHere(); plaque(g, named(z.id), X, Y, { h: 14, edge: mine ? '#ffd050' : undefined }); SPOTS9.push([X, Y, 90, named(z.id) + ': click to open its map', null, z.n]); }
  } else {
    const told = [[HX9, HY9 - 4, 14, 14]], marks = [], free = (x, y, w) => x - w > 4 && x + w < 1096 && y > 14 && y < 706 && !told.some(t => Math.abs(t[0] - x) < t[2] + w && Math.abs(t[1] - y) < t[3] + 12);
    const mark = (x, y, r, words, draw) => { const [X, Y] = P(x, y); marks.push([X, Y - 4, draw]); told.push([X, Y - 4, r + 2, r]); SPOTS9.push([X, Y - 4, r + 6, words, [x, y]]); };
    for (const [t, x, y] of stones) { if (!inside(x, y)) continue; const guard = asleep(t, x, y), a = +t ? 'Stoxel ' + t : t === 'C' ? 'The Convergence Trial' : 'The Ascension Trial'; mark(x, y, 11, guard ? a + ', asleep. ' + MON.LIST[guard.boss.slice(0, -1)][0] + ' guards it' : a, (X, Y) => { g.beginPath(); g.arc(X, Y, 11, 0, TAU); g.fillStyle = guard ? '#66616e' : +t ? '#7a3cd8' : '#d8902a'; g.fill(); g.lineWidth = 2; g.strokeStyle = guard ? '#a8c468' : '#fff'; g.stroke(); g.fillStyle = '#fff'; g.font = '700 13px "Segoe UI", sans-serif'; g.fillText(t, X, Y + .5); }); }
    for (const A of AREAS) { if (!inside(A.x, A.y)) continue; const beaten = AWAKE.has(A.boss), name = nameOf(A); mark(A.x, A.y + (A.guard ? A.sign || 90 : 0), 12, A.task ? name + (beaten ? ' is over' : A.task) : beaten ? name + ' is beaten' : name + (A.guard ? ', guardian of Stoxel ' + A.guard : ', a boss'), (X, Y) => { g.beginPath(); for (const [a, b] of [[0, -13], [13, 0], [0, 13], [-13, 0]]) g.lineTo(X + a, Y + b); g.closePath(); g.fillStyle = beaten ? '#3c8c44' : '#c02c38'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#ffe0a0'; g.stroke(); g.fillStyle = '#fff'; g.font = '700 15px "Segoe UI", sans-serif'; g.fillText(beaten ? '\u2713' : '!', X, Y + .5); }); }
    for (const c of GATES) { if (!inside(c.x, c.y)) continue; mark(c.x, c.y, 10, CAVE9[c.page] || 'A cave', (X, Y) => { g.fillStyle = '#120c18'; g.strokeStyle = '#e0b070'; g.lineWidth = 2.5; g.beginPath(); g.arc(X, Y - 1, 8, Math.PI, 0); g.lineTo(X + 8, Y + 8); g.lineTo(X - 8, Y + 8); g.closePath(); g.fill(); g.stroke(); }); }
    if (JOIN9) { const z = ZONES[mapN]; g.font = '600 14px Georgia, serif'; for (const [e, t, x, y] of [['west', '\u25c0 ', 0, 360], ['east', ' \u25b6', 1100, 360], ['north', '\u25b2 ', 550, MY + 16], ['south', '\u25bc ', 550, MY + B.h - 16]]) { const o = z[e]; if (!o) continue; const s = e === 'east' ? WORLD9[o.id][0] + t : t + WORLD9[o.id][0], w = g.measureText(s).width / 2 + 9, X = clamp(x, w + 5, 1095 - w); let Y = y; for (const d of [0, 34, -34, 68, -68, 102, -102]) if (free(X, y + d, w)) { Y = y + d; break; } told.push([X, Y, w, 13]); marks.push([X, Y, () => { g.font = '600 14px Georgia, serif'; plaque(g, s, X, Y, { back: 'rgba(20,44,60,.9)', edge: '#6cb8d8', ink: '#dff4ff' }); }]); SPOTS9.push([X, Y, w, 'To ' + WORLD9[o.id][0] + ': click to open its map', null, o.n, 13]); } }
    // names look for a free spot near their place, so that no name covers a mark or another name
    g.font = '600 16px Georgia, serif'; for (const [t, x, y] of PLACES) { if (!inside(x, y)) continue; const [X, Y] = P(x, y), w = g.measureText(t).width / 2 + 9, a = clamp(X, w + 5, 1095 - w); let b = null; for (const d of [26, -30, 48, -52, 70, -74, 92]) { for (const s of [0, w * .6, -w * .6, w + 16, -w - 16]) if (!b && free(clamp(a + s, w + 5, 1095 - w), Y + d, w)) b = [clamp(a + s, w + 5, 1095 - w), Y + d]; if (b) break; } b ||= [a, clamp(Y + 26, 16, 704)]; told.push([...b, w, 12]); plaque(g, t, ...b); SPOTS9.push([...b, w, t, null, null, 12, [x, y]]); }
    for (const [X, Y, draw] of marks) draw(X, Y);
  }
  // the hero: an arrow that points where they look
  g.save(); g.translate(HX9, HY9 - 4); g.rotate(Math.PI - hero.yaw / 8 * TAU); g.fillStyle = '#fff'; g.strokeStyle = '#d02040'; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); for (const [a, b] of [[0, -12], [9, 9], [0, 4], [-9, 9]]) g.lineTo(a, b); g.closePath(); g.stroke(); g.fill(); g.restore(); if (inside(at9.x, at9.y)) SPOTS9.push([HX9, HY9 - 4, 12, 'You are here']);
}
const tellMap = s => { hover = s; $('maptip').textContent = s || (mapN < 0 ? 'Click a world to open its map' : 'Click anywhere to go there'); };
const onMapAt = e => { const r = mapC.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1100, (e.clientY - r.top) / r.height * 720]; }, spotAt = (x, y) => SPOTS9.filter(s => Math.abs(s[0] - x) < s[2] && Math.abs(s[1] - y) < (s[6] || Math.min(s[2], 18))).sort((a, b) => (a[6] || 0) - (b[6] || 0) || Math.hypot(a[0] - x, a[1] - y) - Math.hypot(b[0] - x, b[1] - y))[0];
function goTo(x, y) { for (let r = 0; r < 700; r += 5) for (let a = 0; a < 24; a++) { const X = x + Math.cos(a / 24 * TAU) * r, Y = y + Math.sin(a / 24 * TAU) * r; if (freeAt(X, Y)) cell(Math.floor(X / CS), Y / CS | 0); if (freeAt(X, Y) && !blocked(X, Y)) { hero.x = X; hero.y = Y; hero.yaw = 4; shots.length = parts.length = 0; openMap(false); return; } } }
function names(dt) { nameT = fight ? -1 : nameT - dt; if (!(frameNo % 90) && !jobs.length) askMap(zoneHere()); /* the map is ready before it is opened */ let p = '', bd = 1; for (const q of PLACES) { const d = Math.hypot(hero.x - q[1], (hero.y - q[2]) * 1.2) / q[3]; if (d < bd) { bd = d; p = q[0]; } } if (p && p !== here) { here = p; $('name').textContent = p; $('name').style.opacity = 1; nameT = 3; } if (nameT < 0) $('name').style.opacity = 0; let s = ''; for (const c of here9) for (const e of c.e) if (e.say && Math.hypot(hero.x - e.x, hero.y - e.y) < 38) s = e.door ? e.door.say : e.say; for (const A of nearAreas()) s = FIGHTS[A.play].say?.(A) || s; if ($('say').textContent !== s) $('say').textContent = s; }
addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (e.target.tagName === 'SELECT') return; if (/^(arrow\w+|[wasd])$/.test(k)) { keys.add(k); if (k.startsWith('arrow')) e.preventDefault(); } if (k === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); keys.add(' '); attack(); } if (k === 'm') openMap(!onMap); if (k === 'escape') openMap(false); });
addEventListener('keyup', e => keys.delete(e.key.toLowerCase())); addEventListener('blur', () => keys.clear());
mapC.addEventListener('click', e => {
  if (!mapImg) return; const [x, y] = onMapAt(e), s = spotAt(x, y); if (s?.[5] !== undefined && s[5] !== null) return openMap(true, s[5]); if (s?.[4]) return goTo(...s[4]); if (s?.[7]) { const p = PLACES.find(p => p[1] === s[7][0] && p[2] === s[7][1]); return goTo(p[4], p[5]); }
  const a = x | 0, b = y - mapB.top | 0; if (a < 0 || a >= 1100 || b < 0 || b >= mapImg.height) return; const X = a * mapB.s + mapB.x, Y = mapImg.dep[b * 1100 + a] || mapB.y + 530; if (mapN < 0) { const n = owner(Math.round(X), Math.round(Y)); return n >= 0 ? openMap(true, n) : undefined; } goTo(X, Y);
});
mapC.addEventListener('mousemove', e => { const s = mapImg && spotAt(...onMapAt(e)), w = s ? s[3] : ''; if (w !== hover) tellMap(w); });
$('mapall').onclick = e => { openMap(true, mapN < 0 ? zoneHere() : -1); e.target.blur(); }; $('mapx').onclick = () => openMap(false);
$('mapb').onclick = e => { openMap(!onMap); e.target.blur(); }; $('full').onclick = e => { document.fullscreenElement ? document.exitFullscreen() : $('stage').requestFullscreen(); e.target.blur(); };
for (const b of $('times').children) b.onclick = () => { target = b.dataset.time; for (const q of $('times').children) q.setAttribute('aria-pressed', q === b); b.blur(); };
for (const [n, , , , x, y] of PLACES) { const b = document.createElement('button'); b.textContent = n; b.onclick = () => { goTo(x, y); b.blur(); }; $('go').append(b); }
for (const A of AREAS) $('boss').append(new Option(nameOf(A), A.boss));
if (!AREAS.length) $('bosses').parentNode.style.display = 'none';
// a beaten guardian that is picked here comes back for another fight
$('visit').onclick = e => { const A9 = AREAS.find(A => A.boss === $('boss').value); if (!fight && AWAKE.delete(A9.boss)) { keepAwake(); A9.m = null; } goTo(...AREAS.find(A => A.boss === $('boss').value).visit); e.target.blur(); };
$('next').onclick = e => { $('boss').selectedIndex = ($('boss').selectedIndex + 1) % AREAS.length; $('visit').onclick(e); };
for (const k of ['stox', 'syla', 'trix']) $('who').append(new Option(HEROES[k].name, k));
const classes = () => { const w = $('who').value; $('cls').replaceChildren(new Option('No class', w), ...Object.keys(HEROES).filter(k => HEROES[k].base === w).map(k => new Option(HEROES[k].name, k))); who = w; }; classes(); 
// weapon and other hand; two-handed pieces need both hands
const TYPES = { sword: 'Swords', dagger: 'Daggers', axe: 'Axes', mace: 'Maces', greatsword: 'Greatswords (two hands)', greatmaul: 'Great mauls (two hands)', wand: 'Wands', sceptre: 'Sceptres', staff: 'Staffs (two hands)', bow: 'Bows (two hands)', shield: 'Shields', arcane: 'Off-hand items' }, TWO = /^great|^staff|^bow/;
for (const t in TYPES) { const g = document.createElement('optgroup'); g.label = TYPES[t]; GEAR.list[t].forEach((q, i) => g.append(new Option(q.name, t + i))); $(t === 'shield' || t === 'arcane' ? 'off' : 'main').append(g); }
function changed(e) { hero.act = null; for (const k of poses.keys()) if (k.includes('|') && !k.startsWith(gearUp() + ',')) { poses.delete(k); asked.delete(k); } $('main').value = main; $('off').value = off; $('off').disabled = !main; askHero(gearUp()); feed(); e?.target.blur(); }
$('main').onchange = e => { main = e.target.value; if (!main || TWO.test(main)) off = ''; changed(e); }; $('off').onchange = e => { off = e.target.value; if (off && TWO.test(main)) main = 'sword2'; changed(e); };
$('who').onchange = e => { classes(); changed(e); }; $('cls').onchange = e => { who = e.target.value; changed(e); };
let spot = null;
// the weapon page can send a hero with gear over: index.html#stox|sword3|shield4 ; the world map sends one to a spot: ...|at|x,y
{ const [h, a, b, g, from, key] = decodeURIComponent(location.hash.slice(1)).split('|'), ok = (id, l) => { const q = /^([a-z]+)(\d+)$/.exec(id || ''); return q && l.includes(q[1]) && +q[2] < 16; }; if (Object.hasOwn(HEROES, h)) { $('who').value = HEROES[h].base || h; classes(); $('cls').value = who = h; } if (ok(a, Object.keys(TYPES).slice(0, 10))) { main = a; off = !TWO.test(a) && ok(b, ['shield', 'arcane']) ? b : ''; } if (g === 'at') { const [x, y] = (from || '').split(',').map(Number); if (x > -MX && x < WW + MX && y > 0 && y < WH) spot = [x, y]; } if (g === 'gate') { [hero.x, hero.y] = (GATES.find(q => q.page === from && (q.key || '') === (key || '')) || GATES.find(q => q.page === from) || GATES[0]).arrive; if (!a) main = off = ''; } $('main').value = main; $('off').value = off; }
const stats = window.stats = { ms: 0, worst: 0 };
{
  const t0 = performance.now(); if (SYMBOLS) drawChalk(); furnish(); const todo = PICS.filter(p => !p.skip); /* drawn here while the helpers draw the land */ if (spot) goTo(...spot); /* look at the hero from the first moment on */ camX = Math.round(clamp(hero.x - W / 2, leftEdge(), rightEdge())); camY = Math.round(clamp(hero.y - yOf(hero.x, hero.y) - H / 2 - 28, topEdge(), bottomEdge())); startPool(); let last = t0, first = true;
  (function loop(now) {
    const dt = clamp((now - last) / 1000, 0, .05); last = now; const t = performance.now(); frameNo++; const miss = wish(); while (todo.length && performance.now() - t < 80) todo.shift().o.px;
    // wait for the land after a jump; while walking it is always ready ahead of you
    if (first && todo.length || miss && !pass && (first || miss > 5)) { $('load').style.display = 'grid'; draw(true); } else { if (first) { first = false; stats.load = performance.now() - t0; } $('load').style.display = 'none'; if (!onMap) update(dt); draw(); names(dt); nearZones(); }
    const ms = performance.now() - t; stats.ms = lerp(stats.ms, ms, .05); stats.worst = Math.max(stats.worst * .995, ms); stats.miss = miss; requestAnimationFrame(loop);
  })(t0);
}
