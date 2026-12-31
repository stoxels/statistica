// ================================================================ The land of the Null Hypothesis Void: a dark place where parts of the world are simply missing
// Everything here is pure calculation: ask heightAt(x, y) how high the land is and paint(...) what colour it has.
// The land lies at about 130, the canals in the east at 72, the great whirl at 60; the chasm has no floor.
const K = {
  sand: R('#10181b #1b282b #2b3b3d #415553 #5d736c #80958a #a6b8aa'), road: R('#161b1e #283032 #3e4847 #58645f #78857c #9ca89c'), trail: R('#1c2424 #303c3a #4a5852 #68766c #8a9788 #aeb8a4'), rock: R('#0c1114 #182024 #28343a #3e4d50 #596a6a #7c8d88 #a6b4aa'),
  brick: R('#12181a #222b2d #374342 #525f5b #728077 #98a496 #c0c8b6'), dark: R('#07090d #0d1217 #151d24 #202c33 #304046 #465a5e'), vio: R('#2c0c58 #5a20b0 #9448f0 #c88cff #f0dcff'), hole: R('#030407 #070a10 #0d141c #16222c #243844 #3a5a66 #5c8890'), dead: R('#0e1214 #1c2426 #2e3a3a #465450 #64736a'),
  ash: R('#15111c #241d2f #382e46 #4f425e #6b5c7a #8c7c98'), mist: R('#18242a #26383f #394f57 #516c73 #718f93 #9cb8b6'), moss: R('#111a18 #1c2a27 #2c403a #41584e #5b7266 #7d9182'), slab: R('#1a2224 #2c3838 #435250 #5e6e68 #7e8e84 #a4b0a2 #ccd2c0'),
  grass: R('#22382e #38564a #547a68 #7aa48c'), cloth: R('#101418 #1e262c #303c42 #485860 #687a7e #92a2a0'), gold: R('#1c9490 #8cf4e0 #e4fffa'), fire: R('#0c6a78 #1cb8b8 #7cf4e4 #f0fffc'), strata: R('#1c2628 #2c3a3b #3a4a49 #4b5c58 #33423f #263334 #44544f #586a63 #2a3737 #3f4f4b'),
  sea: R('#06191f #0a3038 #105058 #18807e #2cac9e #66dcc8 #bcf6e8'), obs: R('#05070c #0b1118 #131e28 #1e2f3c #2f4a58 #4a7484 #86b4bc'), bone: R('#2a3536 #46575a #6a8082 #94acaa #c0d4ce #ecf8f2'),
};
// ---------------------------------------------------------------- where everything is (positions follow the painted map)
const CAMP = { x: -999, y: -999 }, GATE = { x: 330, y: 4030 }, EYE = { x: 3860, y: 2680, a: 1190, b: 680 }, ISLE = { x: 3860, y: 2660, a: 450, b: 300 }, PLAZA = { x0: 560, x1: 2080, y0: 3240, y1: 4290 }, HIGH = { x: 5560, y: 1560, a: 880, b: 410 }, SLAB = { x: 5400, y: 1560, a: 200, b: 104 }, FIRE = { x: 1380, y: 1500, a: 640, b: 350, h: 330 };
const MAZE = { x0: 2560, y0: 1300, c: 120, r: 104, nx: 16, ny: 5 }, CANAL = { x0: 5240, y0: 2240, y1: 3620, u: 330, v: 276 }, BASTION = { x: 2740, y: 3032, r: 136 };
// name, centre, size, arrival point
const PLACES = [
  ['The Z-Range Plaza', 1320, 3780, 900, 1320, 3960], ['The Alpha Chasm', 1300, 2560, 620, 1290, 2280], ['The Bridge of Significance', 2740, 3030, 420, 2740, 3060], ['The Citadel of H0', 3860, 2640, 480, 3700, 2850], ['The Null Maelstrom', 3860, 3300, 520, 3590, 3440],
  ['The Valley of Type I Errors', 3520, 1560, 960, 3500, 1892], ['The H1 Highlands', 5560, 1560, 780, 5400, 1730], ['The P-Value Delta', 5900, 2900, 780, 5150, 2560], ['The Mists of Type II Errors', 3900, 4020, 1100, 3610, 4065],
];
const flows = ls => lines(ls.map(curve)), wide = ls => index(ls.map(curve).flatMap(p => p.slice(1).map((q, i) => [p[i], q])), ([p, q]) => [Math.min(p[0], q[0]) - 460, Math.min(p[1], q[1]) - 400, Math.max(p[0], q[0]) + 460, Math.max(p[1], q[1]) + 400]);
// the great bridge from the plaza to the citadel, the old bridge over the chasm, and the causeway in the south: from, to, half width
const DECK = [[1960, 3338, 3500, 2732, 62, 1], [1290, 2850, 1290, 2290, 40], [3590, 3400, 3700, 2860, 40]].map(([a, b, c, d, w, big]) => ({ a, b, dx: c - a, dy: d - b, w, big, l: Math.hypot(c - a, d - b) }));
const ROAD = flows([[[330, 4110, 26], [440, 4090, 26], [600, 4060, 28]], [[1900, 3362, 34], [2740, 3031, 34], [3520, 2724, 34]], [[3590, 3440, 26], [3700, 2850, 26]], [[1290, 2880, 24], [1290, 2260, 24]]]);
const TRAIL = flows([
  [[2060, 4060, 24], [2350, 4130, 22], [2700, 4120, 22], [3100, 4000, 22], [3610, 4065, 22], [4200, 4120, 22], [4811, 4011, 22], [5200, 3830, 22], [5460, 3680, 22], [5520, 3600, 22]], [[3610, 4065, 20], [3560, 3800, 20], [3600, 3600, 20], [3590, 3420, 24]], [[3100, 4000, 18], [2900, 3760, 18], [2800, 3480, 18], [2745, 3150, 20]],
  [[1290, 3260, 22], [1310, 3080, 22], [1290, 2840, 24]], [[1290, 2300, 24], [1330, 2180, 22], [1439, 2080, 20]], [[1290, 2290, 22], [1700, 2250, 20], [2158, 2180, 20], [2480, 2030, 20], [2800, 1920, 22], [3500, 1888, 22], [4100, 1892, 22], [4460, 1900, 22], [4660, 1760, 24], [4880, 1650, 24], [5180, 1620, 22]],
  [[5400, 1700, 22], [5540, 1800, 24], [5560, 1960, 26], [5540, 2130, 24], [5380, 2190, 20], [5150, 2230, 20]], [[4460, 1900, 20], [4780, 2050, 20], [5040, 2170, 20], [5150, 2360, 20], [5148, 2700, 20], [5140, 3050, 20], [5130, 3330, 20], [5010, 3640, 20], [4811, 4011, 20]],
  [[1330, 2180, 16], [960, 2060, 16], [560, 1980, 16], [330, 1760, 16], [330, 1440, 16], [560, 1250, 16]], [[1310, 3080, 16], [960, 3040, 16], [620, 2980, 16], [260, 3000, 16]], [[5200, 3830, 16], [5640, 3900, 16], [6040, 4020, 16], [6360, 4180, 16]], [[5400, 1690, 16], [5760, 1730, 16], [6100, 1620, 16], [6060, 1430, 16], [5700, 1360, 16], [5300, 1370, 16], [5080, 1480, 16], [5120, 1630, 16]],
  [[4200, 4120, 16], [4160, 3860, 16], [4260, 3620, 16], [4620, 3480, 16], [5130, 3330, 16]], [[3500, 1888, 20], [3500, 1800, 20]],
]);
// the way up to the rim of the volcano
const CLIMB = flows([[[1420, 2040, 24], [1410, 1900, 22], [1390, 1740, 20], [1380, 1574, 24]]]);
const RAMP = lines([[[4560, 1830, 60], [4880, 1650, 60], [5100, 1620, 60]], [[5540, 1800, 62], [5560, 1960, 62], [5550, 2120, 62]]]);
// ---------------------------------------------------------------- the chasm: from the west below the volcano, then a bend south under the great bridge
const RIFT = wide([[[-300, 2500, 150], [260, 2470, 140], [760, 2590, 130], [1290, 2560, 165], [1760, 2600, 150], [2110, 2730, 140], [2330, 2960, 135], [2440, 3220, 130], [2500, 3460, 90], [2530, 3640, 16]], [[760, 2590, 90], [620, 2760, 60], [540, 2900, 8]], [[1760, 2600, 80], [1850, 2420, 46], [1960, 2330, 6]]]);
const wob = (x, y) => (noise(x * .012 + 3, y * .015) - .5) * 70 + (noise(x * .045, y * .055) - .5) * 24, gap = (x, y) => lineD(RIFT, x, y) + wob(x, y), inE = (o, x, y) => Math.hypot((x - o.x) / o.a, (y - o.y) / o.b), jag = (x, y) => (noise(x * .006 + 11, y * .008) - .5) * .5 + (noise(x * .04, y * .05) - .5) * .09;
// distance to the shore of the whirl, negative on the water
const shore = (x, y) => (inE(EYE, x, y) - 1) * 640 + (noise(x * .01 + 40, y * .013) - .5) * 60 + (noise(x * .05, y * .06) - .5) * 14, isle = (x, y) => (inE(ISLE, x, y) - 1) * 300 + (noise(x * .016 + 9, y * .02) - .5) * 70 + (noise(x * .06, y * .07) - .5) * 16;
// ---------------------------------------------------------------- places where the world has been erased, in square bites
const LOST = [[720, 2230, 120], [2300, 2420, 80], [250, 2200, 90], [5960, 3830, 130], [2960, 4300, 120], [4480, 3790, 110], [160, 3420, 120], [6420, 2090, 120], [1880, 2960, 90], [4720, 4290, 130], [2620, 1130, 70], [3260, 3790, 74], [6520, 3990, 100], [380, 4330, 70], [4620, 1240, 90], [900, 3180, 60]];
function gone(x, y) { let hit = false; for (const [a, b, r] of LOST) { if (Math.abs(x - a) > r * 1.7 || Math.abs(y - b) > r * 1.4) continue; const i = Math.floor(x / 22), j = Math.floor(y / 18), d = Math.hypot(i * 22 + 11 - a, (j * 18 + 9 - b) * 1.35) / r; if (d + (ih(i, j) - .5) * .9 < 1) hit = true; } return hit && lineD(TRAIL, x, y) > 26 && lineD(ROAD, x, y) > 26; }
// ---------------------------------------------------------------- the labyrinth
// E[j][i]: is there a wall east of room i, j; S[j][i]: south of it. A few walls have fallen, so there is always more than one way
const [WE, WS2, RUIN] = (() => {
  const { nx, ny } = MAZE, r = rng(1111), E = Array.from({ length: ny }, () => Array(nx).fill(1)), S = Array.from({ length: ny }, () => Array(nx).fill(1)), seen = new Set([8 + 4 * nx]), st = [[8, 4]];
  while (st.length) { const [i, j] = st[st.length - 1], o = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => i + a >= 0 && j + b >= 0 && i + a < nx && j + b < ny && !seen.has(i + a + (j + b) * nx)); if (!o.length) { st.pop(); continue; } const [a, b] = o[r() * o.length | 0]; if (a) E[j][Math.min(i, i + a)] = 0; else S[Math.min(j, j + b)][i] = 0; seen.add(i + a + (j + b) * nx); st.push([i + a, j + b]); }
  for (let k = 0; k < 15; k++) if (r() < .5) E[r() * ny | 0][r() * (nx - 1) | 0] = 0; else S[r() * (ny - 1) | 0][r() * nx | 0] = 0;
  for (const c of [3, 11]) { for (const j of [1, 2]) E[j][c] = 0; S[1][c] = S[1][c + 1] = 0; } // two courts for the statues
  for (const c of [8, 2, 13]) S[ny - 1][c] = 0; E[1][nx - 1] = 0; return [E, S, r() * 99];
})();
const inMaze = (x, y, m = 0) => x > MAZE.x0 - m && x < MAZE.x0 + MAZE.nx * MAZE.c + m && y > MAZE.y0 - m && y < MAZE.y0 + MAZE.ny * MAZE.r + m;
function wallAt(x, y) {
  const { x0, y0, c, r, nx, ny } = MAZE, T = 12; if (!inMaze(x, y, T)) return 0; const i = Math.floor((x - x0) / c), j = Math.floor((y - y0) / r), u = x - x0 - i * c, v = y - y0 - j * r, I = clamp(i, 0, nx - 1), J = clamp(j, 0, ny - 1);
  const e = (a, b) => a < 0 ? (b === 3 ? 0 : 1) : WE[b][a], s = (a, b) => b < 0 ? 1 : WS2[b][a]; let k = 0;
  if ((u < T || u > c - T) && (v < T || v > r - T)) k = 2; else if (u < T && e(i - 1, J) || u > c - T && e(i, J) || i < 0 && e(-1, J) || i >= nx && e(nx - 1, J)) k = 1; else if (v < T && s(I, j - 1) || v > r - T && s(I, j) || j < 0 || j >= ny && s(I, ny - 1)) k = 1;
  if (!k) return 0; if (k === 2) return 52; const n = noise(x * .012 + RUIN, y * .012); return 44 - (n > .7 ? 24 : n > .62 ? 11 : 0);
}
// ---------------------------------------------------------------- standing stones and small ruins
const PARTS = [], part = (t, x, y, o) => { const p = { t, x, y, id: PARTS.length, ...o }; PARTS.push(p); return p; };
for (const [x, y, w, h] of [[4990, 1500, 30, 130], [5130, 1360, 36, 170], [5330, 1290, 32, 140], [5560, 1290, 42, 214], [5760, 1370, 36, 168], [5880, 1530, 32, 142], [5760, 1650, 26, 104], [6200, 1500, 34, 150], [6300, 1640, 26, 98], [5010, 1690, 26, 92], [4860, 1530, 24, 84]]) part('mono', x, y, { w, d: w * .62, h });
for (const [x, y, w, d, h] of [[640, 2110, 66, 12, 40], [580, 2160, 12, 42, 28], [4930, 3830, 64, 12, 38], [4990, 3880, 12, 42, 26], [2300, 3880, 66, 12, 42], [2360, 3930, 12, 40, 28], [6260, 3860, 66, 12, 44], [6200, 3910, 12, 44, 30], [2250, 1850, 60, 12, 40]]) part('ruin', x, y, { w, d, h });
const BUILT = index(PARTS, p => [p.x - p.w - 12, p.y - p.d - 12, p.x + p.w + 12, p.y + p.d + 12]);
function built(x, y) {
  let h = 0; built.p = null; for (const p of at(BUILT, x, y)) {
    const X = (x - p.x) / p.w, Y = (y - p.y) / p.d; let v = p.h; if (Math.max(Math.abs(X), Math.abs(Y)) > 1) continue;
    if (p.t === 'mono') { const e = Math.max(Math.abs(X) + Math.abs(Y) * .12, Math.abs(Y)) + (noise(x * .08 + p.id * 7, y * .1) - .5) * .14; if (e > 1) continue; v = p.h * (.92 + X * (p.id & 1 ? .1 : -.1)) - Math.max(0, e - .7) * 46 + (noise(x * .06, p.id * 3) - .5) * 12; } else v *= .35 + Math.floor(noise(x * .03 + p.id * 9, y * .03) * 4) / 4 * .8;
    if (v > h) { h = v; built.p = p; } } return h;
}
// ---------------------------------------------------------------- the canals: straight channels that lean a little, basins between them
// 0 quay, 1 water, 2 a slab across a channel; far: how deep inside the area
function canal(x, y) {
  const { x0, y0, y1, u, v } = CANAL, X = x - x0 - (y - y0) * .22 - 40, Y = y - y0 - 30; canal.far = Math.min(x - x0 - (y - y0) * .02, y - y0, y1 - y); if (canal.far < 0) return 0; if (X < 0 || Y < 0) return 0;
  const a = X % u, b = Y % v, i = Math.floor(X / u), j = Math.floor(Y / v), va = a < 62, vb = b < 50; canal.i = i; canal.j = j; if (y > y1 - 60) return 0;
  if (va && vb) return 1; if (va) return Math.abs(b - 50 - (v - 50) / 2) < 25 ? 2 : 1; if (vb) return Math.abs(a - 62 - (u - 62) / 2) < 27 ? 2 : 1;
  return (i * 2 + j) % 3 !== 1 && a > 62 + 62 && a < u - 62 && b > 50 + 54 && b < v - 54 ? 1 : 0;
}
const LINK = flows([[[5330, 2566, 24], [5150, 2590, 26], [4960, 2620, 34]], [[5400, 3110, 24], [5140, 3120, 26], [4800, 3060, 34]]]), CROSS = lines([[[5148, 2520, 30], [5148, 2670, 30]], [[5138, 3050, 30], [5138, 3190, 30]]]);
// ---------------------------------------------------------------- the shape of the land
const inPlaza = (x, y, m = 0) => x > PLAZA.x0 - m && x < PLAZA.x1 + m && y > PLAZA.y0 - m && y < PLAZA.y1 + m, offPlaza = (x, y) => Math.max(PLAZA.x0 - x, x - PLAZA.x1, PLAZA.y0 - y, y - PLAZA.y1), offMaze = (x, y) => Math.max(MAZE.x0 - x, x - MAZE.x0 - MAZE.nx * MAZE.c, MAZE.y0 - y, y - MAZE.y0 - MAZE.ny * MAZE.r), offCanal = (x, y) => Math.max(CANAL.x0 - x, CANAL.y0 - y, y - CANAL.y1);
const QUIET = [[GATE.x, GATE.y + 40, 150, 280], [BASTION.x, BASTION.y, 140, 260], ...PARTS.filter(p => p.t === 'ruin').map(p => [p.x, p.y, 80, 150])], QUIETS = index(QUIET, q => [q[0] - q[3], q[1] - q[3], q[0] + q[3], q[1] + q[3]]);
function calm(x, y) {
  let k = Math.min(smooth01(20, 130, gap(x, y)), smooth01(20, 130, shore(x, y))); if (!k) return 0; k = Math.min(k, smooth01(14, 100, lineD(TRAIL, x, y)), smooth01(14, 100, lineD(ROAD, x, y)), smooth01(20, 150, offPlaza(x, y)), smooth01(20, 130, offMaze(x, y)), smooth01(10, 140, offCanal(x, y)), smooth01(1.1, 1.4, inE(HIGH, x, y)), smooth01(.95, 1.25, inE(FIRE, x, y)));
  for (const q of at(QUIETS, x, y)) k = Math.min(k, smooth01(q[2], q[3], Math.hypot(x - q[0], (y - q[1]) * 1.3))); return k;
}
const base = (x, y) => lerp(130 + (fbm(x * .0019, y * .0026) - .5) * 50 * Math.min(smooth01(20, 300, offPlaza(x, y)), smooth01(20, 260, offMaze(x, y)), smooth01(90, 400, shore(x, y))), 84, smooth01(230, 20, offCanal(x, y)));
const CRAG = (() => { const r = rng(1121), o = []; for (let t = 0; t < 3000 && o.length < 70; t++) { const slim = o.length < 26, x = 90 + r() * 6420, y = 1130 + r() * 3230, w = slim ? 16 + r() * 15 : 18 + r() * r() * 50; if (calm(x, y) < .95 || LOST.some(l => Math.hypot(l[0] - x, l[1] - y) < l[2] + w + 60) || lineD(TRAIL, x, y) < w + 34 || o.some(c => Math.hypot(c[0] - x, c[1] - y) < c[2] + w + 70 && r() < .9)) continue; o.push([x, y, w, w * (.6 + r() * .25), slim ? 40 + r() * 60 : 14 + w * (.5 + r() * .6)]); } return o; })();
const BLOCKS = index(CRAG, c => [c[0] - c[2] - 20, c[1] - c[3] - 20, c[0] + c[2] + 20, c[1] + c[3] + 20]), FAR = 1010, wall11 = d => .42 * smooth01(0, 7, d) + .58 * smooth01(20, 27, d);
// cracks: violet round the volcano and the chasm, sea-green round the highlands and the citadel
const VEIN = (() => { const r = rng(1012), L = []; const run = (x, y, a, n, w, d) => { const p = [[x, y, w]]; for (let i = 0; i < n; i++) { a += (r() - .5) * .9; const l = 44 + r() * 50; x += Math.cos(a) * l; y += Math.sin(a) * l * .72; p.push([x, y, w * (1 - (i + 1) / n) + .9]); if (d && r() < .42) run(x, y, a + (r() < .5 ? -1 : 1) * (.6 + r() * .5), 2 + r() * 3 | 0, w * (1 - i / n) * .7, d - 1); } if (p.length > 1) L.push(p); };
  for (const [x, y, n, l, w, d = 2] of [[1380, 1880, 6, 6, 7], [900, 1840, 4, 5, 6], [1900, 1780, 4, 5, 6], [500, 2330, 4, 5, 6], [1560, 2380, 4, 4, 6], [2080, 2480, 3, 5, 6], [1000, 2800, 4, 5, 6], [2100, 3040, 3, 4, 5], [5400, 1560, 5, 6, 6, 0], [5900, 1700, 3, 4, 5, 0], [5060, 2060, 3, 4, 5, 1], [6050, 2090, 3, 4, 5, 1], [3860, 2700, 9, 4, 7]]) for (let i = 0; i < n; i++) run(x, y, i / n * TAU + r() * .8, l, w, d); return lines(L); })();
const violet = x => x < 2600, rot = (x, y) => shore(x, y) < 0 ? .5 : gap(x, y) < 60 ? .6 : isle(x, y) < 0 ? .8 : inE(FIRE, x, y) < 1.3 ? .4 : .12;
// a deck: which one, and how far across it (0 middle, 1 edge)
function deck(x, y) { for (const p of DECK) { const t = ((x - p.a) * p.dx + (y - p.b) * p.dy) / (p.l * p.l); if (t < 0 || t > 1) continue; const s = ((x - p.a) * p.dy - (y - p.b) * p.dx) / p.l; if (Math.abs(s) > p.w) continue; deck.p = p; deck.t = t; deck.s = s; return lerp(p.ha, p.hb, t); } return -1; }
function rawH(x, y) {
  if (y < FAR + (noise(x * .012, 8) - .5) * 44) { rawH.m = 1; return 0; }
  const cm = calm(x, y); let m = 0, h = base(x, y);
  const tk = smooth01(.3, .8, cm) * smooth01(.46, .58, noise(x * .0018 + 9, y * .0024)); if (tk > 0) { const q = (h + (noise(x * .009, y * .012) - .5) * 30) / 28, f = Math.floor(q), t = q - f; h = lerp(h, (f + smooth01(.42, .54, t)) * 28, tk); if (t > .4 && t < .56 && tk > .5) m = 5; }
  h += cm ? (fbm(x * .008, y * .011) - .5) * 9 * cm : 0;
  for (const c of at(BLOCKS, x, y)) { const E = Math.hypot((x - c[0]) / c[2], (y - c[1]) / c[3]) + (noise(x * .05, y * .06) - .5) * .4; if (E < 1) { h += c[4] * Math.sqrt(1 - E * E) * (.75 + noise(x * .06 + 5, y * .08) * .5); m = 2; } }
  // the dead volcano: folds run down its sides, violet light still glows in its mouth
  const v = inE(FIRE, x, y); if (v < 1.12) { const cl = smooth01(8, 60, lineD(CLIMB, x, y)), fold = Math.abs(noise(Math.atan2(y - FIRE.y, x - FIRE.x) * 5 + 20, v * 2.4) - .5) * 2, k = Math.max(0, 1 - v / 1.12), q = FIRE.h * k ** 1.55 * 1.18 + cl * (fold - .5) * 30 * smooth01(0, .3, k) * smooth01(.94, .8, k) + cl * (noise(x * .03, y * .04) - .5) * 12 * smooth01(0, .2, k), rim = FIRE.h * .93; if (q > rim) { h += rim - (q - rim) * 1.5; m = 14; } else { h += q; if (q > 12 && lineD(CLIMB, x, y) > 0) m = 3; } }
  // the highlands: a table of rock with two ways up
  const e = inE(HIGH, x, y); if (e < 1.4) { const d = (1 - e) * 440 + (noise(x * .012 + 5, y * .015) - .5) * 80 + (noise(x * .05 + 5, y * .06) - .5) * 20, r = lineD(RAMP, x, y); let k = wall11(d); if (k > .02 && k < .98) m = 5; if (r < 46) { const q = smooth01(46, 6, r), g = smooth01(1.3, .82, e); k = lerp(k, g, q); if (q > .7) m = 0; } h = lerp(h, 222 + (fbm(x * .006, y * .008) - .5) * 14 * smooth01(20, 120, lineD(TRAIL, x, y)), k); }
  { const q = 1 - inE(SLAB, x, y) + (noise(x * .04, y * .05) - .5) * .05; if (q > 0) { h = 222 + (q > .1 ? 12 : 6); m = 7; } }
  if (offMaze(x, y) < 14) { const w = wallAt(x, y); h = 130 + w; m = w ? 4 : 15; }
  // the plaza: two low steps, large tiles, some of them gone
  { const q = -offPlaza(x, y); if (q > 0) { h = 130 + (q > 16 ? 12 : 6); m = 7; } }
  // canals and basins
  const c = canal(x, y); if (canal.far > 0) { h = 84; m = c === 1 ? 9 : c === 2 ? 8 : 7; if (c === 1) h = 72; if (c === 2) h = 86; } else { const d = lineD(LINK, x, y) + (noise(x * .03, y * .04) - .5) * 12; if (d < 8 && shore(x, y) > -40) { if (lineD(CROSS, x, y) < 0 && d < 8) { h = base(x, y) + 2; m = 8; } else if (d < 0) { h = lerp(60, 72, smooth01(5040, 5260, x)); m = 9; } } }
  // the chasm without a floor
  const g = gap(x, y); if (g < 0) { const k = wall11(-g); h = lerp(h, 0, k); m = k > .985 ? 11 : 5; }
  // the great whirl and the rock in its middle
  const s = shore(x, y); if (s < 10) { const i = isle(x, y); if (i < 0) { const k = wall11(-i); h = lerp(60, 118 + (fbm(x * .01, y * .014) - .5) * 16 * smooth01(16, 90, lineD(ROAD, x, y)), k); m = k < .985 ? 5 : 0; } else if (s < 0) { h = 60; m = 9; } else h -= 8 * smooth01(10, 0, s); }
  // erased
  if (gone(x, y) && (m < 2 || m === 5 || m === 7) && s > 30 && g > 14) { h -= 30; m = 12; }
  const bh = built(x, y); if (bh > 3) { const p = built.p; h = (p.t === 'mono' ? 218 : base(p.x, p.y)) + bh; m = 4; }
  rawH.m = m; return h;
}
for (const p of DECK) { p.ha = rawH(p.a, p.b); p.hb = rawH(p.a + p.dx, p.b + p.dy); }
const railing = (x, y) => { const b = Math.hypot(x - BASTION.x, (y - BASTION.y) * 1.15); if (b < BASTION.r) return b > BASTION.r - 11 && !(Math.abs(x - 2745) < 34 && y > BASTION.y) ? 2 : 1; return 0; };
function heightAt(x, y) {
  const h = rawH(x, y), d = deck(x, y); heightAt.m = rawH.m; let top = d, edge = d >= 0 && deck.p.w - Math.abs(deck.s) < 11, b = 0;
  if (Math.abs(x - BASTION.x) < 150 && Math.abs(y - BASTION.y) < 130 && (b = railing(x, y))) { const p = DECK[0], t = clamp(((x - p.a) * p.dx + (y - p.b) * p.dy) / (p.l * p.l), 0, 1), z = lerp(p.ha, p.hb, t); if (d < 0) { top = z; edge = b === 2; } else edge = false; }
  // posts and railing: a wall as high as a knee, open where the bridge ends
  if (top >= 0 && (top > h - 30 || heightAt.m === 9 || heightAt.m === 11)) { heightAt.m = 6; if (edge && !(d >= 0 && (deck.t < .012 || deck.t > .988))) { heightAt.m = 13; const u = d >= 0 && !b ? deck.t * deck.p.l : Math.atan2(y - BASTION.y, x - BASTION.x) * BASTION.r; return top + ((u % 74) + 74) % 74 < 15 ? top + 22 : top + 15; } return top; }
  return h;
}
// ---------------------------------------------------------------- colouring
const WAVE = (() => { const t = new Float32Array(262144); for (let j = 0; j < 512; j++) for (let i = 0; i < 512; i++) { const u = i / 32, v = j / 32, a = clamp(u - 14, 0, 2) / 2, b = clamp(v - 14, 0, 2) / 2; let n = noise(u + 40, v + 40); if (a) n = lerp(n, noise(u + 24, v + 40), a); if (b) n = lerp(n, a ? lerp(noise(u + 40, v + 24), noise(u + 24, v + 24), a) : noise(u + 40, v + 24), b); t[j << 9 | i] = n; } return t; })(), wave = (u, v) => WAVE[(v * 32 & 511) << 9 | u * 32 & 511];
// for every spot of the whirl: how far round it lies, and on which ring of the spiral
const SW = 1260, SH = 740; let SPIN = null; const spin = () => { SPIN = new Uint16Array(SW * SH * 2); for (let j = 0; j < SH; j++) for (let i = 0; i < SW; i++) { const X = (i - SW / 2) * 2 / EYE.a, Y = (j - SH / 2) * 2 / EYE.b, r = Math.hypot(X, Y), a = Math.atan2(Y, X) / TAU + .5; SPIN[(j * SW + i) * 2] = a * 512 & 511; SPIN[(j * SW + i) * 2 + 1] = (r ** .8 * 330 - a * 512 + 1024) & 511; } };
// which moving thing is at a spot (1 whirl, 2 mist in the chasm, 3 canal): worked out once per spot, because it is asked for every picture
const KINDW = (WW >> 1) + 1, KIND = new Uint8Array(KINDW * ((WH >> 1) + 200));
function kindAt(x, y) { const q = (y >> 1) * KINDW + (x >> 1); return KIND[q] || (KIND[q] = shore(x, y) < 12 ? 1 : gap(x, y) < 0 ? 2 : 3); }
function moving(x, y, t, row) {
  const kind = kindAt(x, y); moving.k = 0; const i = (x - EYE.x + SW) >> 1, j = (y - EYE.y + SH) >> 1;
  if (i >= 0 && j >= 0 && i < SW && j < SH && kind === 1) {
    if (!SPIN) spin(); const q = (j * SW + i) * 2, u = SPIN[q], v = SPIN[q + 1], e = inE(EYE, x, y), s = t * 26, n = WAVE[(v * 2 & 511) << 9 | (u + s & 511)] * .62 + WAVE[(v * 5 & 511) << 9 | (u * 2 + s * 1.7 & 511)] * .38, lift = .28 * smooth01(1, .42, e) - .12, k = clamp(Math.floor((n * 1.08 - .13 + lift + bay(x, y) * .1) * 7), 0, 6); moving.k = k - 1; return K.sea[k];
  }
  if (kind === 2) { const n = wave(x * .011 + t * .05, y * .02 - t * .03) * .7 + wave(x * .03 - t * .07, y * .05) * .3, k = Math.floor((n * 1.2 - .25 + bay(x, y) * .12) * 6), c = x > 1900 ? K.hole : K.ash; return k > 1 ? c[clamp(k - 1, 0, 3)] : K.hole[0]; }
  const n = wave(x * .014 + t * .08, y * .05 - t * .06) * .7 + wave(x * .05 - t * .06, y * .15) * .3, k = clamp(Math.floor((n + .02 + bay(x, y) * .1) * 7), 1, n > .72 ? 5 : 4); moving.k = k - 1; return K.sea[k];
}
const HAZE = hex('#2c4246'), GROUND = [K.sand, K.moss, K.ash, K.mist, K.dark];
// which part is this? 0 dark slate, 1 mossy ground, 2 violet ash, 3 pale ground in the mist, 4 black rock of the citadel
function zone(x, y) { const j = jag(x, y); if (isle(x, y) < 14) return 4; if (inE(FIRE, x, y) < 1.7 + j * 1.4 || gap(x, y) < 70 + j * 160 && x < 2300) return 2; if (y > 3560 - j * 300 && x > 2180 + j * 300 && x < 5500 + j * 300) return 3; return noise(x * .0021 + 60, y * .0029 + 20) + j * .3 > .52 || inE(HIGH, x, y) < 1 ? 1 : 0; }
const meadow = (x, y) => noise(x * .0022 + 33, y * .003 + 5);
function paint(x, y, row, face, slope, h, m, dx, dy) {
  if (m === 1) { out.e = 0; return 0; }
  const up = y - row, l = Math.hypot(dx, dy, 1), li = (dx * .55 + .72 - dy * .5) / l, dit = bay(x, row) * .09; let s = .52 + (li - .72) * .75; out.e = 0;
  const pick = (r, v) => r[clamp(Math.floor((v + dit) * r.length), 0, r.length - 1)], light = (r, v, e = 1) => { out.e = e; return r[clamp(v, 0, r.length - 1)]; }, fog = c => { const k = y < 1260 ? Math.round(smooth01(1260, FAR, y) * 6) / 6 : 0; return k ? mixc(c, HAZE, k * .6) : c; }, fine = (noise(x * .35, y * .5) - .5) * .13;
  if (m === 9 || m === 11) return moving(x, y, 0, row);
  if (m === 12) return ih(x >> 1, row >> 1) > .9985 ? light(K.sea, 4) : K.hole[0];
  if (face && gone(x, y - 14)) { const q = (h - up) / 26 + bay(x, row) * .3; return q > 1 ? K.hole[0] : mixc(K.strata[3], K.hole[0], Math.round(clamp(q, 0, 1) * 5) / 5); }
  if (m === 4) return paintBuilt(x, y, row, face, h, li, pick, light);
  if (m === 6 || m === 13) return paintDeck(x, y, row, face, h, m, li, pick, light, fine);
  if (m === 14) { const c = clamp((h - 400) / 40, 0, 1); return face ? pick(K.ash, .2 + fine) : light(K.vio, clamp(Math.floor(((1 - c) * .5 + noise(x * .045, y * .08) * .75 - .12 + bay(x, y) * .12) * 4), 0, 3), 1); }
  if (m === 3) { const n = noise(x * .03, row * .09), a = Math.atan2(y - FIRE.y, x - FIRE.x), c = Math.abs(noise(a * 9 + 30, inE(FIRE, x, y) * 1.7) - .5) + Math.abs(noise(x * .06, row * .05) - .5) * .12, k = inE(FIRE, x, y); if (y > FIRE.y - 60 && c < .03 * (1.05 - k)) return light(K.vio, k < .4 ? 3 : k < .7 ? 2 : 1, 2); return fog(pick(K.ash, .42 + (li - .66) * 1.15 + (n - .5) * .26 + fine)); }
  if (m === 2) return fog(pick(zone(x, y) === 2 ? K.ash : K.rock, .46 + (li - .66) + (noise(x * .2, row * .2) - .5) * .26 + (noise(x * .05, row * .16) - .5) * .2));
  // walls of rock: dark layers, here and there light runs down them
  if ((m === 5 || !m || m === 7) && slope > 2.4 && (face || m === 5)) {
    const deep = gap(x, y) < 20, high = inE(HIGH, x, y) < 1.3, wv = (noise(x * .011, y * .02) - .5) * 16, cr = noise(x * .085, row * .012) * .6 + noise(x * .2, row * .05) * .4;
    if (m === 7 && inPlaza(x, y, 4)) return pick(K.slab, .4 + fine); if (m === 7 && offCanal(x, y) < 0) return pick(K.brick, ((x % 26) + 26) % 26 < 1.2 ? .16 : .42 + fine + (up > h - 4 ? .2 : 0));
    if (high) { const c = Math.abs(noise(x * .02, row * .006 + 8) - .5); if (c < .022 && noise(x * .008, 4) > .42) return light(K.sea, c < .008 ? 5 : c < .015 ? 4 : 3, 2); }
    if (deep) { const c = Math.abs(noise(x * .028, row * .013 + 5) - .5) + Math.abs(noise(x * .1, row * .06) - .5) * .1; if (c < .026 * smooth01(0, 110, up)) return light(violet(x) ? K.vio : K.sea, c < .012 ? 3 : 2, 2); }
    const c = (x < 2300 && zone(x, y) === 2 ? K.ash : K.strata)[x < 2300 && zone(x, y) === 2 ? clamp(Math.floor(2.4 + (cr - .5) * 5 + (li - .6) * 2), 0, 5) : ((Math.floor((up + wv) / 8.5) % 10) + 10) % 10]; return fog(mixc(c, K.dark[1], Math.round(clamp((deep ? .8 * smooth01(120, 10, up) : .05) + (.62 - li) * .6 + (cr < .36 ? .3 : 0) + dit, 0, .92) * 8) / 8));
  }
  const n = fbm(x * .02, y * .03); s = .54 + (li - .72) * .85 + (n - .5) * .4 + fine;
  if (m === 8) return pick(K.slab, .6 + (li - .72) * .5 + ((((x + y * .3) % 27) + 27) % 27 < 1.4 ? -.3 : 0) + fine);
  if (m === 7) return paintFloor(x, y, li, n, fine, pick, light);
  if (m === 15) { const e = plates(x + noise(x * .03, y * .03) * 8, y * 1.35, 34), d = noise(x * .012 + 4, y * .016); if (d > .6) return pick(K.moss, s - .06); return pick(K.brick, e < 1.4 ? .16 : .46 + (plates.id - .5) * .16 + (n - .5) * .3 + fine); }
  const ve = lineD(VEIN, x, y) + (noise(x * .08, y * .1) - .5) * 3.4; if (ve < .8) { const r = violet(x) ? K.vio : K.sea.slice(2); if (ve < -3.4) return light(r, ve < -5.4 ? 3 : 2, 2); if (ve < -1.6) return light(r, 1, 2); return K.hole[ve < 0 ? 0 : 1]; }
  const wear = (noise(x * .05, y * .07 + 50) - .5) * 16; if (lineD(ROAD, x, y) + wear < 0) { const p = plates(x, y * 1.4, 26); return pick(K.road, p < 1.5 ? .2 : .56 + (li - .72) * .7 + (plates.id - .5) * .2 + fine); } if (lineD(CLIMB, x, y) + wear * .5 < 0) return pick(K.ash, .74 + (li - .72) * .8 + (n - .5) * .4 + fine); if (lineD(TRAIL, x, y) + wear * .5 < 0) return fog(pick(K.trail, .5 + (li - .72) * .8 + (n - .5) * .4 + fine));
  const z = zone(x + (noise(x * .05, y * .06) - .5) * 60, y + (noise(x * .05 + 9, y * .06) - .5) * 44), e = plates(x + noise(x * .04, y * .05) * 18, y * 1.35, z === 3 ? 74 : 96), id = plates.id, on = noise(x * .006 + 7, y * .008 + 3), wd = .6 + on * 1.8;
  if (z === 4 && isle(x, y) < 0 && isle(x, y) > -26 && noise(x * .03, y * .04) > .56) return light(K.sea, 2, 2); if (e < wd) return fog(pick(GROUND[z], .14)); if (e < wd + 1.8 && dy > -.3) s += .08; if (on > .5) { const e2 = plates(x + noise(x * .06 + 5, y * .07) * 12 + 900, y * 1.35, 33); if (e2 < .85) return fog(pick(GROUND[z], s - .22)); s += (plates.id - .5) * .05; }
  return fog(pick(GROUND[z], s + (id - .5) * .12));
}
// floors of stone: the plaza with its great table of tiles, the round slab in the highlands, the quays of the canals
function paintFloor(x, y, li, n, fine, pick, light) {
  if (inPlaza(x, y, 2)) {
    const q = -offPlaza(x, y), X = x - 700, Y = y - 3480; if (q < 17) return pick(K.slab, q < 2 || q > 14.5 ? .3 : .66 + fine);
    if (X > 0 && Y > 0 && X < 1240 && Y < 620) { const a = Math.floor(X / 62), b = Math.floor(Y / 44.3), u = X - a * 62, v = Y - b * 44.3, r = ih(a + 3, b + 70), edge = Math.min(u, 62 - u, v, 44.3 - v), live = noise(a * .31 + 5, b * .43) > .55; if (edge < 1.4) return live ? light(K.sea, 3, 2) : K.sea[1]; if (edge < 2.6 && live) return K.sea[1]; if (r > .93) return edge < 4 ? K.dark[1] : pick(K.dark, .3 + fine); if (r > .87 && edge > 7) return light(K.sea, edge > 9 ? 2 : 3, 2); return pick(live ? K.slab : K.brick, .5 + (r - .5) * .22 + (n - .5) * .3 + fine + (edge < 4 ? -.08 : 0)); }
    const a = Math.floor(x / 88), b = Math.floor(y / 66), u = x - a * 88, v = y - b * 66, r = ih(a, b), edge = Math.min(u, 88 - u, v, 66 - v), c = plates(x + 500, y * 1.35, 60); if (edge < 1.3 || r > .6 && c < 1.1) return pick(K.brick, .18); if (noise(x * .014 + 9, y * .019) + (n - .5) * .5 > .66) return pick(K.moss, .5 + (n - .5) * .5 + fine); return pick(K.slab, .5 + (r - .5) * .2 + (n - .5) * .3 + (li - .72) * .5 + fine);
  }
  if (inE(SLAB, x, y) < 1.1) { const q = inE(SLAB, x, y), c = plates(x + 40, y * 1.8, 84), v = Math.abs(q - .72); if (q > .9) return pick(K.slab, .44 + fine); if (c < 2.2) return light(K.sea, c < 1.1 ? 5 : 3, 2); if (v < .02) return pick(K.slab, .24); return pick(K.slab, .72 + (plates.id - .5) * .16 + (n - .5) * .24 + fine); }
  // quays: big slabs with a lighter rim along the water
  const c = [[7, 0], [-7, 0], [0, 6], [0, -6]].some(([a, b]) => canal(x + a, y + b) === 1), X = x - (y - CANAL.y0) * .22, a = Math.floor(X / 44), b = Math.floor(y / 36), e = Math.min(X - a * 44, y - b * 36), r = ih(a, b + 9); if (c) return pick(K.slab, .74 + fine); if (e < 1.2) return pick(K.brick, .18); if (noise(x * .012, y * .016 + 30) > .64) return pick(K.moss, .5 + (n - .5) * .5 + fine); return pick(K.brick, .52 + (r - .5) * .2 + (n - .5) * .3 + (li - .72) * .5 + fine);
}
// the bridges: slabs on top, a railing, arches below
function paintDeck(x, y, row, face, h, m, li, pick, light, fine) {
  const d = deck(x, y), p = d >= 0 ? deck.p : DECK[0], u = d >= 0 ? deck.t * p.l : x, s = d >= 0 ? deck.s : 0, down = h - (y - row);
  if (face && down > 4) {
    if (p.big || Math.abs(p.dx) > 200) { const w = 236, a = (((u + 60) % w) + w) % w - w / 2, z = down - (m === 13 ? 15 : 0), r = 82, arch = z > 26 && Math.abs(a) < r && (z - 26 - r * .62 > 0 || Math.hypot(a, (z - 26 - r * .62) * 1.6) < r); if (arch && railing(x, y) === 0) { const rim = Math.abs(a) > r - 9 || z < 40 && Math.hypot(a, (z - 26 - r * .62) * 1.6) > r - 11; return rim ? pick(K.brick, .5 + fine) : mixc(K.hole[1], K.sea[1], clamp((z - 40) / 90, 0, .8)); } }
    if (m === 13 && down < 14) return pick(K.slab, .5 + fine + ((((u % 74) + 74) % 74) < 15 ? .1 : -.06)); const r = Math.floor(down / 11), q = ((u + (r & 1) * 13) % 26 + 26) % 26; return pick(K.brick, (down % 11 < 1.2 || q < 1.2 ? .18 : .42 + (ih(Math.floor((u + (r & 1) * 13) / 26), r) - .5) * .18) + fine);
  }
  if (m === 13) return pick(K.slab, .84 + fine); const a = Math.floor(u / 46), b = Math.floor((s + 200 + (a & 1) * 17) / 34), e = Math.min(u - a * 46, (s + 200 + (a & 1) * 17) - b * 34); if (d < 0) { const c = plates(x, y * 1.35, 40); return pick(K.slab, c < 1.5 ? .22 : .58 + (plates.id - .5) * .2 + fine); } return pick(K.slab, e < 1.4 ? .22 : .58 + (ih(a, b) - .5) * .22 + (noise(x * .02, y * .03) - .5) * .24 + fine);
}
function paintBuilt(x, y, row, face, h, li, pick, light) {
  const bh = built(x, y), p = built.p, fine = (noise(x * .3, row * .35) - .5) * .16;
  if (p && p.t === 'mono') { const Q = y - row - 218, c = Math.abs(noise(x * .05 + p.id * 9, row * .024) - .5); if (c < .02 * smooth01(.8, .1, Q / p.h)) return light(K.sea, c < .008 ? 5 : 3, 2); return pick(K.slab, (face ? .4 : .76) + (li - .7) * .5 + (noise(x * .05, row * .03) - .5) * .4 + fine); }
  const b = p ? base(p.x, p.y) : 130, up = y - row - b, r = Math.floor(up / 10), flat = p ? p.w > p.d : Math.abs((((y - MAZE.y0) % MAZE.r) + MAZE.r) % MAZE.r - MAZE.r / 2) > MAZE.r / 2 - 13, u = (flat ? x : y) + (r & 1) * 11, br = ((up % 10) + 10) % 10 < 1 || ((u % 22) + 22) % 22 < 1 ? -.2 : (ih(Math.floor(u / 22), r) - .5) * .18, green = noise(x * .02 + 4, row * .03 + y * .01) > .62;
  if (!face) return pick(green ? K.moss : K.slab, .7 + (li - .7) * .3 + br * .3 + fine); return pick(green ? K.moss : K.brick, .44 + br + fine + (up < 6 ? -.14 : up > h - b - 5 ? .14 : 0));
}
// how high things can reach up here: this much land south of a square has to be looked at too
function tallest(X0, R0) { return X0 < 2300 && R0 < 2000 ? 500 : X0 > 4300 && R0 < 2300 ? 470 : 240; }
const MOVES = new Set([9, 11]); // whirl, canals and the mist in the chasm
// ---------------------------------------------------------------- where you can walk
const BARRED = new Set([1, 2, 3, 4, 9, 11, 12, 13, 14]), barred = m => BARRED.has(m);
function solid(x, y) {
  if (x < 18 || x > WW - 18 || y < 1072 || y > WH - 40) return true; const h = yOf(x, y); if (BARRED.has(heightAt.m)) return true;
  for (const [a, b] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) if (Math.abs(yOf(x + a, y + b) - h) > 7) return true; return false;
}
