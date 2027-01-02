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
// how much room a tree needs: most fit into the usual picture, wide ones get a larger one so that no branch is cut off
function treeBox(seed, size) { const w = Math.round(110 * size), h = Math.round(112 * size), ax = w >> 1, ay = h - 6; let a = 0, b = w - 1, c = 0; growTree(seed, size, (x, y) => { a = Math.min(a, x - 2); b = Math.max(b, x + 2); c = Math.min(c, y - 2); }); return { w: b - a + 1, h: h - c, ax: ax - a, ay: ay - c }; }
function deadTree(seed, size) { const D = K.dead, box = treeBox(seed, size); return later(() => drawTree(seed, size, box, D), box); }
// walks along all branches and hands over every dot, measured in the usual picture, with its shade. Only dots inside that picture ask the dice, so every tree keeps its shape
function growTree(seed, size, dot) {
  const r = rng(seed), w = Math.round(110 * size), h = Math.round(112 * size), ax = w >> 1, ay = h - 6;
  const go = (x, y, a, len, wd, n) => { const bend = (r() - .5) * .05; for (let i = 0; i < len; i++) { a += bend + (r() - .5) * .16; x += Math.sin(a); y -= Math.cos(a); const t = lerp(wd, wd * .62, i / len); for (let k = -t; k <= t; k += .5) { const X = Math.round(x + k * Math.cos(a)), Y = Math.round(y + k * Math.sin(a)); if (Y < h) dot(X, Y, clamp(Math.floor((.62 - k / (t + .5) * .42 + ((X > 0 && Y > 0 && X < w ? r() : ih(X + 900, Y + 900)) - .5) * .3) * 5), 0, 4)); } } if (n) for (let i = 0, m = n > 3 ? 3 : 2; i < m; i++) go(x, y, a + (i - (m - 1) / 2) * (.75 + r() * .5) + (r() - .5) * .3, len * (.55 + r() * .28), wd * .6, n - 1); };
  go(ax, ay, (r() - .5) * .3, 30 * size, 5 * size, 4); for (const q of [-1, 1]) go(ax, ay - 2, q * 1.75, 9 * size, 2 * size, 0);
}
function drawTree(seed, size, { w, h, ax, ay }, D) {
  const g = { w, h, ax, ay, px: new Uint32Array(w * h), em: new Uint8Array(w * h) }, dx = ax - (Math.round(110 * size) >> 1), dy = ay - Math.round(112 * size) + 6; growTree(seed, size, (x, y, s) => { x += dx; y += dy; if (x > 0 && y > 0 && x < w && y < h) g.px[y * w + x] = D[s]; });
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
// Signposts and benches have been through a lot: add() picks one of these for every sign and every bench, always the same one at the same place.
// signs9(i, q, dull): i = which kind, q = 1 points to the right, -1 to the left; dull: a board without an arrow, for words that lead nowhere or north and south
const RUST0 = R('#2e1712 #5e2c1a #8e4622 #b86c34 #d89c5c'), ZINC0 = R('#22242c #3e424c #626872 #8a9096 #b4b8b4'), DAUB0 = R('#5a1418 #a8302a #d8583c'), RAG0 = R('#3a2030 #6a3444 #98505a #c07c74');
const arrow0 = (y, l, q, m, o = {}) => box(q * 4, y, 1.6, l, 3.5, .9, m, { rd: .3, tilt: o.tilt || 0, cut: (x, Y) => { const u = (x - q * 4) * q, v = Y - y; return Math.max(u - l + Math.abs(v) * (o.dull ? 0 : 1.15), o.torn ? -u - l + 3 + Math.sin(v * 2.1) * 1.6 : -99) * .7; }, p: (x, Y) => { const u = (x - q * 4) * q, v = Y - y; return Math.abs(v) < .8 && u > -l * .6 && u < l * .55 && zig(x, 3) > .3 ? HC.line : o.paint && (Math.abs(v) < .9 && Math.abs(u) < l * .5 || Math.abs(u - l * .42 + Math.abs(v)) < 1 && Math.abs(v) < 2.6) ? o.paint : noise(x * .5 + y, Y * .6) > .74 ? HC.line : null; } });
const signs9 = (i, q, dull = 0) => [
  () => [limb(V(0, 0, 0), V(0, 24, 0), 1.5, 1.3, C.wood), arrow0(20, 11, q, C.wood, { dull })],
  // leans over, the arrow is torn at the back
  () => [limb(V(-3, 0, 0), V(2, 27, 0), 1.6, 1.2, C.wood), arrow0(21, 12, q, C.wood, { tilt: q * -.16, torn: 1, dull }), ball(-3, 0, 1, [4, 2, 3], C.stone)],
  // two boards, and the lower one has lost its end
  () => [limb(V(0, 0, 0), V(0, 31, 0), 1.6, 1.3, C.wood), arrow0(26, 11, q, C.wood, { tilt: q * .05, dull }), arrow0(17.5, 7.5, -q, C.wood.slice(0, 5), { tilt: q * .2, torn: 1, dull })],
  // a road sign from before: bent pole, rusty plate, holes
  () => [limb(V(0, 0, 0), V(0, 16, 0), 1, 1, ZINC0), limb(V(0, 16, 0), V(q * 2.5, 30, 0), 1, 1, ZINC0), box(q * 2, 26, 1.4, 9, 6, .6, ZINC0, { rd: .6, tilt: q * -.14, cut: (x, y) => Math.max(1.5 - Math.hypot(x - 5, y - 28), 1.1 - Math.hypot(x + 3, y - 23.5), (x * q > 7 && y > 29 ? x * q + y - 38 : -9)) , p: (x, y) => { const u = (x - q * 2) * q, v = y - 26; return noise(x * .3 + 4, y * .34) > .56 ? RUST0 : Math.abs(v) < 1.1 && Math.abs(u) < 5 || !dull && Math.abs(u - 4.6 + Math.abs(v)) < 1.1 && Math.abs(v) < 3.4 ? DAUB0 : null; } })],
  // a piece of scrap metal with an arrow in red paint, wired to two crossed sticks
  () => [limb(V(-7, 0, 0), V(5, 29, 0), 1.2, 1, C.wood), limb(V(7, 0, 0), V(-5, 28, -1), 1.2, 1, C.wood), box(0, 18, 1.8, 10, 5.6, .6, RUST0, { rd: .5, tilt: q * .08, cut: (x, y) => (Math.abs(x) + Math.sin(y * 1.3) * 1.2 - 9.4) * .7, p: (x, y) => { const u = x * q, v = y - 18; return Math.abs(v) < 1.1 && u > -7 && u < 5 || !dull && Math.abs(u - 5.5 + Math.abs(v)) < 1.3 && Math.abs(v) < 4 ? DAUB0.slice(1) : noise(x * .4, y * .4) > .62 ? ZINC0 : null; } })],
  // the board hangs from one last nail, a rag flutters on top
  () => [limb(V(-q * 5, 0, 0), V(-q * 5, 31, 0), 1.6, 1.3, C.wood), limb(V(-q * 6, 29, 0), V(q * 9, 29, 0), 1.1, .9, C.wood), limb(V(q * 7, 28, 0), V(q * 7, 24, 1), .5, .5, ZINC0), box(q * 4, 18, 1, 8, 3.4, .8, C.wood, { rd: .3, tilt: q * .62, p: (x, y) => zig(x + y * .6, 3) < .2 ? HC.line : null }), box(-q * 9, 30, 0, 4, 2, .5, RAG0, { rd: .3, cut: (x, y) => (Math.abs(x + q * 9) + Math.sin(y * 2) - 3.4) * .7 })],
  // a stone with a painted arrow; somebody put the old board against it
  () => [box(0, 9, 0, 8, 11, 3.4, C.stone, { rd: 2.4, tilt: q * .06, p: (x, y, z) => { const u = x * q, v = y - 12; return z > 2 && (Math.abs(v) < .9 && Math.abs(u) < 4.4 || !dull && Math.abs(u - 4.2 + Math.abs(v)) < 1 && Math.abs(v) < 3) ? DAUB0.slice(1) : null; } }), box(q * 9, 5, 3, 1.8, 8, .8, C.wood, { rd: .3, tilt: q * -.5 }), ball(-q * 8, 0, 3, [4, 2.4, 3], C.stone)],
  // broken off: the board lies at the foot of its post and still points the right way
  () => [limb(V(-q * 7, 0, 0), V(-q * 6, 15, 0), 1.6, 1.4, C.wood), limb(V(-q * 6, 14, 0), V(-q * 4.6, 18, .6), 1, .3, C.wood.slice(2)), box(q * 3, 3.4, 5, 10, 3.2, .9, C.wood, { rd: .3, tilt: q * .1, cut: (x, y) => ((x - q * 3) * q - 10 + Math.abs(y - 3.4) * (dull ? 0 : 1.15)) * .7, p: (x, y) => Math.abs(y - 3.4) < .8 && zig(x, 3) > .3 ? HC.line : null }), ball(-q * 7, 0, 1, [4.4, 2, 3.4], C.stone)],
][i]();
// benches: 1 half of the back is gone, 2 one leg gave way, 3 only boards are left
const benches9 = i => i === 1 ? [box(0, 8, 0, 17, 1, 5, C.wood, { cut: (x, y, z) => (x - 11 + Math.sin(z * 1.4) * 1.5 + (z > 1 ? 0 : 9) * -1) * .6 }), box(-6, 15, -5, 11, 3, .9, C.wood, { tilt: -.05, cut: (x, y) => (x - 3 + Math.sin(y * 1.7) * 2) * .7, p: (x, y) => Math.abs(y - 15) < .5 ? HC.line : null }), box(-14, 4, 0, 1.2, 4, 4, C.wood), box(14, 4, 0, 1.2, 4, 4, C.wood), limb(V(14, 8, -5), V(14.6, 13, -5), .9, .4, C.wood), box(9, 1, 8, 7, .7, 1.6, C.wood, { rot: .5 })]
  : i === 2 ? [box(0, 6.6, 0, 17, 1, 5, C.wood, { tilt: .27, p: (x, y, z) => noise(x * .3, z * .4) > .68 ? HC.line : null }), box(-1, 13.6, -5, 16, 3, .9, C.wood, { tilt: .27, cut: (x, y) => (Math.abs(x - 6) < 2 && y > 13 ? 1.5 : -3), p: (x, y) => Math.abs(y - 13.6 + x * .27) < .5 ? HC.line : null }), box(14, 5, 0, 1.2, 5, 4, C.wood), box(-12, 1, 7, 4, 1, 1.2, C.wood, { rot: -.6 }), ball(-15, 0, 2, [4, 2, 3], C.stone)]
  : [box(-3, 1.2, 1, 14, .9, 2.4, C.wood, { rot: .12 }), box(5, 2.4, 5, 11, .8, 2, C.wood, { rot: -.35, tilt: .08 }), box(-9, 4, -4, 1.2, 4.4, 4, C.wood, { tilt: -.2 }), box(12, 1.4, -3, 1.2, 1.4, 4, C.wood), box(2, 1, -6, 9, .8, 1.5, C.wood, { rot: .5, cut: x => (x - 7) * .7 })];
// how a bench of this name is drawn: size and view of its picture, and which states it may be in (one of them by chance)
const SEATS9 = { bench: [[50, 34, 25, 25], { yaw: .2 }, [0, 1, 1, 2, 2, 3]], bench0: [[50, 34, 25, 25], { yaw: .2 }, [0, 1, 2, 2, 3]], seat: [[60, 42, 30, 30], { zoom: 1.4, yaw: 0 }, [0, 0, 1]], pew: [[60, 60, 30, 42], { yaw: 1.15, zoom: 1.4 }, [0, 0, 1, 2]], slab: [[64, 46, 32, 30], { yaw: 0, zoom: 1.5 }, [0, 1, 2, 2], 1] /* 1: has no back */ };
function worn(k, x, y, say = '') {
  if (k === 'sign') { const q = /^(To the west|West|South-west|North-west)/.test(say) ? -1 : 1, dull = q > 0 && !/^(To the east|East|South-east|North-east)/.test(say) ? 1 : 0, i = Math.floor(ih(x + 31, y + 7) * 8), n = 'sign' + i + (q < 0 ? 'l' : dull ? 'd' : ''); SPR[n] ||= sprite(68, 64, 34, 52, signs9(i, q, dull), { yaw: q * -.18, zoom: 1.25 }); return n; }
  const s = SEATS9[k], l = say ? s[2].filter(i => i < 2) : s[2], i = l[Math.floor(ih(x + 5, y + 77) * l.length)]; if (!i) return k; const n = k + 'w' + i; SPR[n] ||= sprite(...s[0], benches9(i).filter((_, j) => !s[3] || i === 3 || j !== 1 && !(i === 1 && j === 4)), s[1]); return n;
}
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
const add = (k, x, y, rad = 0, o = {}) => { x = Math.round(x); y = Math.round(y); if (k === 'sign' || SEATS9[k]) k = worn(k, x, y, o.say); home(x, y).e.push({ s: SPR[k], x, y, z: yOf(x, y), rad, ph: x * .3, ...o }); };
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
function startPool() {
  askHero(gearUp());
  try {
    const url = URL.createObjectURL(new Blob([$('land').textContent, helperCode(), "\nonmessage = e => { const [k, a, b, s] = e.data; if (s) STAMPS = s; if (k === 'init') return; const r = k === 'pic' ? drawPic(a, b) : k === 'pose' ? drawPose(...a) : drawChunk(a, b); postMessage([k, a, b, r], Object.values(r).filter(v => v && v.buffer).map(v => v.buffer)); };"], { type: 'text/javascript' }));
    for (let i = 0, n = clamp((navigator.hardwareConcurrency || 4) - 1, 1, 6); i < n; i++) { const w = new Worker(url); w.job = null; w.onmessage = e => { const [k, a, b, r] = e.data; w.job = null; k === 'pic' ? gotPic(a, b, r) : k === 'pose' ? poses.set(a.join(), r) : landed(a, b, r); feed(); }; w.onerror = () => { pool.splice(pool.indexOf(w), 1); if (w.job) { if (w.job[0] === 'chunk') busy.delete(w.job[2] * HX + w.job[1]); else jobs.push(w.job); } }; w.postMessage(['init', 0, 0, STAMPS]); pool.push(w); }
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
  // and the land at the other end of a journey
  const far9 = aheadR(); if (far9) { const g = far9, X = g.x - W / 2, Y = g.y - yOf(g.x, g.y) - H / 2 - 28; for (let j = Math.floor(Y / CS); j * CS < Y + H; j++) for (let i = Math.floor(X / CS); i * CS < X + W; i++) { const k = j * HX + i, c = chunks.get(k); if (c) c.used = frameNo; else if (!busy.has(k)) l.push([1e5, 'chunk', i, j, 0]); } }
  wanted = l.sort((a, b) => a[0] + a[4] - b[0] - b[4]).map(q => [q[1], q[2], q[3]]); if (pool.length) feed(); else if (wanted.length) { const [, i, j] = wanted[0]; landed(i, j, drawChunk(i, j)); } else if (jobs.length) { const [, a] = jobs.shift(); poses.set(a.join(), drawPose(...a)); }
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
let FARUP = 330, FARSIDE = 120, FARLOW = 0;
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
// Leaping: a world lists its glowing plates in LEAPS ({ x, y, to: [x, y] }). Whoever steps on one flies in a high arc to the other end. up: how far over the ground
let leap9 = null, leapt9 = false, push9 = 0;
function leaping(dt, dx) {
  if (typeof LEAPS === 'undefined') return; if (!leap9) { const p = LEAPS.find(p => Math.hypot(p.x - hero.x, (p.y - hero.y) * 1.3) < 13); if (!p) leapt9 = false; else if (leapt9 && (push9 = dx * (p.to[0] - p.x) > 0 ? push9 + dt : 0) < .3) return; /* just landed here: walking on towards the other end leaps again */ else if (leapt9 || hero.mv) { push9 = 0; leap9 = { t: 0, x: hero.x, y: hero.y, z: yOf(hero.x, hero.y), X: p.to[0], Y: p.to[1], Z: yOf(...p.to) }; hero.act = null; burst(p.x, p.y, 4, K.vio.slice(1), 26, 80); } if (!leap9) return; }
  const l = leap9, k = l.t = Math.min(1, l.t + dt / .95), bow = Math.sin(k * Math.PI); hero.x = lerp(l.x, l.X, k); hero.y = lerp(l.y, l.Y, k) + bow * 66; /* a little towards us, so that the rock does not cover the hero */ hero.yaw = l.X > l.x ? 2 : 6; hero.ph += dt * 5; hero.mv = 2; l.up = lerp(l.z, l.Z, k) + bow * 74 - yOf(hero.x, hero.y); if (Math.random() < dt * 50) parts.push({ x: hero.x, y: hero.y, z: Math.max(0, l.up), vx: 0, vy: 0, vz: 4, t: 0, l: .5, c: K.vio.slice(1) });
  if (k >= 1) { leap9 = null; leapt9 = true; hero.x = l.X; hero.y = l.Y; burst(l.X, l.Y, 3, K.vio.slice(1), 22, 70); }
}
function update(dt) {
  if (pass) { T += dt; return passOn(dt); } veil = Math.max(0, veil - dt * 5); updateRelays(dt);
  T += dt; hero.cast -= dt; const k = (...a) => a.some(q => keys.has(q)) ? 1 : 0; let dx = k('d', 'arrowright') - k('a', 'arrowleft'), dy = k('s', 'arrowdown') - k('w', 'arrowup'); if (leap9) dx = dy = 0; const l = Math.hypot(dx, dy), A = hero.act; if (keys.has(' ') && !leap9) attack();
  if (A) { A.t += dt * 1000; let q = A.t, i = 0; while (i < 6 && q > A.a.ms[i]) q -= A.a.ms[i++]; A.i = Math.min(i, 5); if (i >= A.a.hit && !A.done) { A.done = true; strike(A); } if (i > 5) hero.act = null; }
  hero.mv = 0; if (l) { dx /= l; dy /= l; if (!A) hero.yaw = (Math.round(Math.atan2(dx, dy) / TAU * 8) + 8) % 8; const sp = (A ? 80 : 200) * (fight?.F.slow?.(fight) ?? 1), nx = hero.x + dx * sp * dt, ny = hero.y + dy * sp * .8 * dt, stuck = blocked(hero.x, hero.y); const step = Math.floor(hero.ph / Math.PI - .5); hero.ph += dt * (A ? 11 : 13); hero.mv = A ? 1 : 2; if (stuck || !blocked(nx, hero.y)) hero.x = clamp(nx, 18 - MX, WW + MX - 18); if (stuck || !blocked(hero.x, ny)) hero.y = clamp(ny, 1062, inHouse() ? 1e9 : WH - 40); if (!A && Math.floor(hero.ph / Math.PI - .5) !== step) for (let i = 0; i < 2; i++) parts.push({ x: hero.x - dx * 4 + (Math.random() - .5) * 7, y: hero.y - dy * 3, z: 1, vx: -dx * (14 + i * 14), vy: -dy * 10, vz: 12 + i * 5, t: 0, l: .34, c: K.sand.slice(3, 6) }); }
  leaping(dt, dx); knock();
  // walking into a gate leads to the neighbouring world, with the same hero and weapons
  for (const g of GATES) if (Math.hypot(hero.x - g.x, hero.y - g.y) < g.r) {
    // a cave with both ends in this land needs no new page
    const twin = g.page === PAGE && GATES.find(q => q !== g && q.page === PAGE && q.key === g.key); if (twin) { keys.clear(); goTo(...twin.arrive); return; }
    [hero.x, hero.y] = g.arrive; keys.clear(); $('load').textContent = g.say; $('load').style.display = 'grid'; location.href = g.page + '#' + [who, main, off, 'gate', PAGE, g.key || '', linksOut()].join('|'); return; }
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
// where the first and the last coloured point of each row are, so that the empty rest of a wide picture costs nothing
function spans(s) { const { w, h, px: P } = s, sp = new Int16Array(h * 2); for (let j = 0; j < h; j++) { let a = 0, b = w - 1; while (a < w && !P[j * w + a]) a++; while (b >= a && !P[j * w + b]) b--; sp[j * 2] = a; sp[j * 2 + 1] = b; } s.spOf = P; return s.sp = sp; }
// Draw a picture standing at world point x, y; land in front of it hides it
function blit(s, x, y, sway, light, up = 0, z = yOf(x, y)) {
  if (s.job && !s.job.done && askPic(s.job)) return;
  const X0 = Math.round(x) - s.ax - camX, sy = Math.round(y - z), Y0 = sy - up - s.ay - camY, near = y + 9 + (s.front || 0); /* front: how much further forward a wide thing reaches on the ground */ if (X0 > W || Y0 > H || X0 + s.w < 0 || Y0 + s.h < 0) return;
  const P = s.px, sp = s.spOf === P ? s.sp : spans(s);
  for (let j = 0; j < s.h; j++) { const yy = Y0 + j; if (yy < 0 || yy >= H) continue; const t = (s.ay - j) / s.h, off = sway ? Math.round(sway * t * t * 2) : 0, row = yy * W; const d = X0 + off, o = j * s.w, e = Math.min(sp[j * 2 + 1], W - 1 - d); for (let i = Math.max(sp[j * 2], -d); i <= e; i++) { const c = P[o + i], q = row + d + i; if (c && !(wD[q] > near)) { fb[q] = c; emi[q] = s.em[o + i]; lit[q] = light; } } }
}
function disc(x, y, r, c, e) { for (let j = Math.floor(-r); j <= r; j++) for (let i = Math.floor(-r); i <= r; i++) if (i * i + j * j <= r * r) px(Math.round(x + i), Math.round(y + j), c, e, 255); }
function draw() {
  const lift = leap9 ? Math.round(leap9.up || 0) : 0, hy0 = hero.y - yOf(hero.x, hero.y) - lift; camX = Math.round(clamp(hero.x - W / 2, leftEdge(), rightEdge())) + quakeX(); 
  // the hero always stands in the middle (28 = half the height of a hero, whose y is at the feet)
  camY = Math.round(clamp(hy0 - H / 2 - 28, topEdge(), bottomEdge())) + quakeY(); around(); const MV = mover();
  dyn.fill(0); sky(); const hf = Math.floor(hero.ph / TAU * STEPS[hero.mv]) % STEPS[hero.mv], A = hero.act, hc = A ? A.i + 1 : !main && hero.cast > 0 ? 1 : 0, hs = A ? pose(gearUp(), hero.yaw, 0, 0, hc) : pose(gearUp(), hero.yaw, hf, hero.mv, hc);
  castShadow(dyn, hs, hero.x, hy0, W, H, camX, camY); const live = [{ y: hero.y, f: () => sore > 0 && Math.sin(sore * 38) > .2 || blit(hs, hero.x, hero.y, 0, 245, lift) }];
  for (const m of mobs) if (m.dead <= 0 && Math.abs(m.x - camX - W / 2) < W / 2 + 70 && Math.abs(m.y - camY - H / 2) < H / 2 + (m.area ? 260 : 100)) { const yw = (Math.round(m.a / TAU * 8) + 16) % 8, fr = Math.floor(m.ph / TAU * 8) & 7, s = pose(m.k, yw, fr, 0, m.size || 0); if (!m.away && !m.hide && !(m.up > 40)) castShadow(dyn, s, m.x, m.y - yOf(m.x, m.y), W, H, camX, camY); live.push({ y: m.y, f: () => m.area ? drawFoe(s, m) : blit(s, m.x, m.y, 0, 240) }); }
  for (const c of here9) for (const e of c.e) if (!OFF9.has(e.off) && e.x > camX - 80 - FARSIDE && e.x < camX + W + 80 + FARSIDE && e.y > camY - 60 - FARLOW && e.y < camY + H + FARUP) live.push({ y: e.y, f: () => blit(e.s, e.x, e.y, e.sway ? Math.sin(T * .9 + e.ph) * e.sway : 0, 235, e.top ? -e.top : 0, e.z) });
  extras(live); drawStoxels(live); drawAreas(live); drawRelays(live); for (const f of FIRES) live.push({ y: f.y, f: () => drawFire(f) }); for (const s of shots) live.push({ y: s.y, f: () => { if (s.arrow) return blit(pose(...s.arrow), s.x, s.y, 0, 245, Math.round(s.h - 26)); const Y = s.y - yOf(s.x, s.y) - camY - s.h; disc(s.x - camX, Y, 4, s.c[1], 1); disc(s.x - camX, Y, 2.4, s.c[3], 1); } });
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
  shade(); drawWeather(); post2();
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
  const m = mood, tg = lightNow(); for (const k of ['a', 's', 'k']) for (let i = 0; i < 3; i++) m[k][i] += (tg[k][i] - m[k][i]) * .06; m.g += (tg.g - m.g) * .06; m.au += (tg.au - m.au) * .06;
  const near = l => l[0] > camX - l[3] && l[0] < camX + W + l[3], list = [[hero.x, hero.y, 16 + yOf(hero.x, hero.y), 50, .22, .19, .16], ...FIRES.map(f => [f.x, f.y, f.up + 34 + yOf(f.x, f.y), (f.l?.[0] || 170) + Math.sin(T * 9) * 5, ...(f.l?.slice(1) || [.5, .72, 1.05])])];
  for (const s of shots) { if (s.dim) continue; const c = s.c[1]; list.push([s.x, s.y, 12 + yOf(s.x, s.y), 62, (c & 255) / 170, (c >> 8 & 255) / 190, (c >> 16 & 255) / 170]); } for (const l of [...areaLights(), ...relayLights()]) list.push(l); lights.fill(0);
  for (const s of list.concat(...here9.map(c => c.l))) { if (!near(s)) continue; const [X, Y, up, r, cr, cg, cb] = s, x0 = (X - camX) / 2, y0 = (Y - up - camY) / 2, rr = r / 2; for (let j = Math.max(0, y0 - rr | 0); j < Math.min(LH, y0 + rr); j++) for (let i = Math.max(0, x0 - rr | 0); i < Math.min(LW, x0 + rr); i++) { let d = 1 - Math.hypot(i - x0, (j - y0) * 1.3) / rr; if (d <= 0) continue; d = Math.max(0, Math.floor((d * d + bay(i, j) * .07) * 12) / 12) * m.g; const q = (j * LW + i) * 3; lights[q] += cr * d; lights[q + 1] += cg * d; lights[q + 2] += cb * d; } }
  const [ar, ag, ab] = m.a.map(v => v * gloom * dim9(0)), [sr, sg, sb] = m.s.map(v => v * gloom * dim9(1));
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
let here = '', nameT = 0;
// @maps
function names(dt) { nameT = fight ? -1 : nameT - dt; let p = '', bd = 1; for (const q of PLACES) { const d = Math.hypot(hero.x - q[1], (hero.y - q[2]) * 1.2) / q[3]; if (d < bd) { bd = d; p = q[0]; } } if (p && p !== here && titleT9 <= 0 /* the name of a new world comes first */) { here = p; $('name').textContent = p; $('name').style.opacity = 1; nameT = 3; } if (nameT < 0) $('name').style.opacity = 0; let s = ''; for (const c of here9) for (const e of c.e) if (e.say && Math.hypot(hero.x - e.x, hero.y - e.y) < 38) s = e.door ? e.door.say : e.say; for (const A of nearAreas()) s = FIGHTS[A.play].say?.(A) || s; s = relaySay() || s; if ($('say').textContent !== s) $('say').textContent = s; }
addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (e.target.tagName === 'SELECT') return; if (/^(arrow\w+|[wasd])$/.test(k)) { keys.add(k); if (k.startsWith('arrow')) e.preventDefault(); } if (k === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); keys.add(' '); attack(); } if (k === 'm' && !beam) openMap(!onMap); if (k === 'e' && !e.repeat) relayKey(); if (k === 'tab' && !/^(BUTTON|A|INPUT)$/.test(e.target.tagName)) { e.preventDefault(); if (!e.repeat && !onMap) switchOver(); } if (k === 'escape') onMap ? openMap(false) : switchOver(false); });
addEventListener('keyup', e => keys.delete(e.key.toLowerCase())); addEventListener('blur', () => keys.clear());
$('full').onclick = e => { document.fullscreenElement ? document.exitFullscreen() : $('stage').requestFullscreen(); e.target.blur(); };
for (const b of $('times').children) b.onclick = () => { auto9 = b.dataset.time === 'auto'; if (!auto9) target = b.dataset.time; showTime(); keepClock(); b.blur(); };
// the buttons below the picture: first a world is chosen, then only the places of that world are shown. The list follows the hero into the next world
const groupOf = (l, words) => { const g = document.createElement('optgroup'); g.label = words; g.append(...l); return g; }, byNr = l => [...l].sort((a, b) => a.nr - b.nr);
function showPlaces(w) {
  const add = (t, go, how) => { const b = document.createElement('button'); b.textContent = t; if (how) b.className = how; b.onclick = () => { go(); b.blur(); }; $('go').append(b); }; $('go').replaceChildren(); if (!w) { for (const [n, , , , x, y] of PLACES) add(n, () => goTo(x, y)); return; }
  $('gow').value = w.id; for (const m of w.marks) if (m.k === 'place') add(m.t, () => travel(w, ...m.to)); const e = w.marks.find(m => m.k === 'relay'); if (e) add('Entangler', () => travel(w, ...e.to), 'quantum');
}
for (const [l, words] of [[JOINT, 'The open world'], [ATLAS.worlds.filter(w => !JOINT.includes(w)), 'Below the ground']]) if (l.length) $('gow').append(groupOf(byNr(l).map(w => new Option(titled(w), w.id)), words));
$('gow').onchange = e => { showPlaces(worldOf(e.target.value)); e.target.blur(); }; if (!ATLAS.worlds.length) $('gow').style.display = 'none', showPlaces(null);
let listed = null; function followPlaces() { if (listed && frameNo % 20 || !ATLAS.worlds.length) return; const w = worldHere(); if (w && w !== listed) { listed = w; showPlaces(w); } }
{ const l = byNr(ATLAS.worlds).map(w => [w, AREAS.filter(A => w.marks.some(m => m.boss === A.boss) && w.page === PAGE)]).filter(q => q[1].length); if (l.length) for (const [w, a] of l) $('boss').append(groupOf(a.map(A => new Option(nameOf(A), A.boss)), titled(w))); for (const A of AREAS) if (!l.some(q => q[1].includes(A))) $('boss').append(new Option(nameOf(A), A.boss)); }
if (!AREAS.length) $('bosses').parentNode.style.display = 'none';
// a beaten guardian that is picked here comes back for another fight
$('visit').onclick = e => { const A9 = AREAS.find(A => A.boss === $('boss').value); if (!fight && AWAKE.delete(A9.boss)) { keepAwake(); A9.m = null; } goTo(...AREAS.find(A => A.boss === $('boss').value).visit); e.target.blur(); };
$('next').onclick = e => { $('boss').selectedIndex = ($('boss').selectedIndex + 1) % $('boss').options.length; $('visit').onclick(e); };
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
{ const [h, a, b, g, from, key, links] = decodeURIComponent(location.hash.slice(1)).split('|'), ok = (id, l) => { const q = /^([a-z]+)(\d+)$/.exec(id || ''); return q && l.includes(q[1]) && +q[2] < 16; }; if (Object.hasOwn(HEROES, h)) { $('who').value = HEROES[h].base || h; classes(); $('cls').value = who = h; } if (ok(a, Object.keys(TYPES).slice(0, 10))) { main = a; off = !TWO.test(a) && ok(b, ['shield', 'arcane']) ? b : ''; } link9((links || '').split(',')); keepLinks(); for (const R of RELAYS) if (LINKED.has(R.id)) R.lit = 1; if (g === 'relay') arriveBy(from); if (g === 'at') { const [x, y] = (from || '').split(',').map(Number); if (x > -MX && x < WW + MX && y > 0 && y < WH) spot = [x, y]; } if (g === 'gate') { [hero.x, hero.y] = (GATES.find(q => q.page === from && (q.key || '') === (key || '')) || GATES.find(q => q.page === from) || GATES[0]).arrive; if (!a) main = off = ''; } $('main').value = main; $('off').value = off; }
const stats = window.stats = { ms: 0, worst: 0 };
{
  const t0 = performance.now(); if (SYMBOLS) drawChalk(); furnish(); listPics(); if (spot) goTo(...spot); /* look at the hero from the first moment on */ camX = Math.round(clamp(hero.x - W / 2, leftEdge(), rightEdge())); camY = Math.round(clamp(hero.y - yOf(hero.x, hero.y) - H / 2 - 28, topEdge(), bottomEdge())); startPool(); let last = t0, first = true;
  (function loop(now) {
    const dt = clamp((now - last) / 1000, 0, .05); last = now; const t = performance.now(); frameNo++; const miss = wish();
    // wait for the land after a jump; while walking it is always ready ahead of you
    if (miss && !pass && (first || miss > 5 && !beam)) { $('load').style.display = 'grid'; draw(true); } else { if (first) { first = false; stats.load = performance.now() - t0; } $('load').style.display = 'none'; if (!onMap) { update(dt); passTime(dt); draw(); worldName(dt); names(dt); } nearZones(); mapsLive(); followPlaces(); }
    const ms = performance.now() - t; stats.ms = lerp(stats.ms, ms, .05); stats.worst = Math.max(stats.worst * .995, ms); stats.miss = miss; requestAnimationFrame(loop);
  })(t0);
}
