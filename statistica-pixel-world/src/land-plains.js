// ================================================================ The land of Parameter Plains: a wide golden plain, dry and cracked, cut open by a deep valley
// Everything here is pure calculation: ask heightAt(x, y) how high the land is and paint(...) what colour it has.
// The plain lies at about 118, the floor of the valley and the canyon at 14.
const K = {
  sand: R('#4a3420 #7a5a34 #a8824c #cca468 #e4c486 #f2dca6 #faeec4'), road: R('#3e3028 #604a3a #846a50 #a4886a #c2a684 #dcc6a2'), trail: R('#5a4028 #80603c #a68252 #c6a06a #dcbc86 #eed6a4'), rock: R('#17121a #2a222c #453a42 #665860 #8a7a7a #ae9c92 #d0c0ac'), tan: R('#2a1c1a #4a3228 #704e38 #987050 #bc946c #dab88c #f0d8b0'), slate: R('#0b0a10 #15141d #222029 #34313c #4a4652 #686270'),
  brick: R('#1e1a1e #342e32 #504848 #706660 #928678 #b4a692'), dark: R('#0b0911 #15111e #221b2e #32283f #483b58 #645476'), vio: R('#2c0c58 #5a20b0 #9448f0 #c88cff #f0dcff'), hole: R('#06040c #0e0a18 #1c1230 #341a5a #6030a8 #9c58f0 #e0c0ff'), dead: R('#1c1416 #32241f #523c2e #765a42 #987a5a'), cloth: R('#2c2420 #4a3c32 #6c5a48 #907a5e #b49c7c #d4c09c'), ash: R('#201d26 #37333e #544e5a #756e78 #979098 #bab4b6'),
  pale: R('#54402c #846a48 #b0926a #d0b48a #e8d2a8 #f6e8c6'), umber: R('#38261c #5e4028 #87603a #ac8250 #ccA26c #e4c08c'), rot: R('#1e1622 #342636 #50404c #705e62 #94807a #b8a494'), floor: R('#1c1520 #32262e #503e40 #725a52 #947a68 #b69a80'),
  grass: R('#5a4820 #86702e #ae9644 #d4be6a'), leaf: R('#0e1a14 #1a3020 #2c4a2c #44683a #668a4c'), lawn: R('#18241a #263a24 #3a5430 #54703e #768c50 #98a868'), gold: R('#b87818 #ffc840 #fff0a0'), blue: R('#3878c8 #70b8f0 #c0e8ff #ffffff'), lamp: R('#8a3c14 #e08428 #ffc458 #fff0b4'), fire: R('#c04818 #f08828 #ffc850 #fff4c0'), wine: R('#1e0a14 #3a1424 #5c2238 #80364e #a4566a'),
  strata: R('#7a4a2a #a87040 #cc9458 #e2b476 #b87c46 #94592e #d2a062 #ecca92 #a4683a #c48a52'), pool: R('#0e081a #1c1232 #2f1f50 #473276 #66509a #9480c4 #d6c8f0'), plank: R('#1c1416 #33251f #4e3a2c #6e543e #90724f #b09468'),
};
// ---------------------------------------------------------------- where everything is (positions follow the painted map)
const CAMP = { x: 5640, y: 4250 }, GATE = { x: 3400, y: 4160 }, VOID = { x: 1440, y: 1470 }, SHORE = { x: 5830, y: 4150 }, FALL = { x: 3933, y: 2490, w: 62 }, GROVE = { x: 5270, y: 1590, a: 610, b: 300 }, BIAS = { x: 5340, y: 2960 }, PREC = { x: 6090, y: 2990 }, HALL = { x0: 470, x1: 1980, y0: 3440, y1: 4200 }, ROSE = { x: 6080, y: 4020, r: 150 };
const MONO = [['ARITHMETIC MEAN', 640, 2400, 60, 300], ['GEOMETRIC MEAN', 1080, 2060, 54, 286], ['HARMONIC MEAN', 1645, 2460, 52, 232], ['QUADRATIC MEAN', 2070, 2210, 54, 262]];
// name, centre, size, arrival point
const PLACES = [
  ['The Mean Monoliths', 1360, 2280, 900, 1420, 2560], ['The Correlation River', 3400, 1900, 640, 3920, 1960], ['The Degrees of Freedom Grove', 5270, 1600, 620, 5260, 1980], ['The Variance Valley', 3450, 2850, 620, 2960, 3000],
  ['The Bias and Precision Spires', 5720, 2980, 640, 5720, 3120], ['Correlation Canyon', 4250, 3800, 620, 4700, 3850], ['The Estimated Enclave', 1220, 3820, 800, 1660, 3560],
];
const flows = ls => lines(ls.map(curve)), wide = ls => index(ls.map(curve).flatMap(p => p.slice(1).map((q, i) => [p[i], q])), ([p, q]) => [Math.min(p[0], q[0]) - 480, Math.min(p[1], q[1]) - 400, Math.max(p[0], q[0]) + 480, Math.max(p[1], q[1]) + 400]);
const ROAD = flows([[[3400, 4220, 30], [3470, 4110, 26], [3560, 3960, 26], [3450, 3720, 24], [3310, 3500, 24], [3330, 3310, 24], [3450, 3218, 26]]]);
const TRAIL0 = [
  [[3830, 3058, 24], [3920, 3020, 22], [4100, 2990, 22], [4400, 3150, 20], [4732, 3330, 20], [5050, 3270, 20], [5400, 3190, 20], [5735, 3110, 22]], [[5735, 3110, 20], [5710, 2900, 20], [5450, 2740, 20], [5100, 2670, 20], [4778, 2640, 20], [4420, 2690, 20], [4180, 2705, 22], [4060, 2684, 24]], [[4778, 2640, 20], [4620, 2420, 20], [4409, 2200, 20], [4180, 2010, 18], [3920, 1950, 20], [3800, 2020, 22], [3792, 2050, 24]],
  [[3752, 2180, 24], [3720, 2240, 22], [3560, 2340, 20], [3227, 2400, 20], [2800, 2430, 20], [2400, 2400, 20], [2070, 2350, 20], [1900, 2480, 20], [1640, 2590, 20], [1250, 2560, 20], [880, 2500, 20]], [[3227, 2400, 20], [3380, 2490, 20], [3480, 2552, 22], [3594, 2581, 24]], [[880, 2500, 20], [960, 2720, 20], [1250, 2990, 20], [1520, 3190, 20], [1660, 3330, 22], [1660, 3560, 24]],
  [[1660, 3330, 18], [1900, 3210, 18], [2200, 3110, 18], [2560, 3060, 18], [2900, 3000, 18], [3140, 2960, 16]], [[1940, 3850, 22], [2200, 3880, 20], [2560, 4010, 20], [2950, 4140, 20], [3380, 4230, 22]], [[3330, 3320, 18], [2900, 3340, 18], [2500, 3340, 18], [2100, 3280, 18], [1900, 3210, 18]],
  // the next two keep a little more to the west where the land goes on to Data Delta
  [[4778, 2640, 18], [4950, 2320, 18], [5140, 2100, 18], [5260, 1960, 20], [5270, 1720, 18]], [[5735, 3110, 18], [5930, 3170, 18], [6120, 3160, 18], [EAST ? 6170 : 6330, 3400, 18], [EAST ? 6140 : 6320, 3760, 18], [6100, 4010, 18], [5820, 4260, 18], [5500, 4290, 18], [5330, 4100, 18], [5480, 3790, 18], [5560, 3480, 18], [5400, 3190, 18]], [[5480, 3560, 18], [5240, 3590, 18], [4900, 3760, 18], [4620, 3910, 18], [4400, 3850, 16]],
  [[4409, 2200, 16], [4540, 1850, 16], [4380, 1520, 16], [3900, 1390, 16], [3620, 1330, 16]], [[2070, 2350, 16], [2380, 2060, 16], [2560, 1700, 16], [2200, 1480, 16], [1700, 1560, 16], [1240, 1800, 16], [1130, 2140, 16], [1250, 2560, 16]], [[5260, 1960, 16], [5800, 2020, 16], [6240, 1840, 16], [EAST ? 6110 : 6420, 2300, 16], [EAST ? 6080 : 6200, 2700, 16], [5710, 2900, 16]], [[880, 2500, 16], [420, 2620, 16], [280, 3000, 16], [270, 3500, 16], [300, 4100, 16], [700, 4310, 16], [1100, 4290, 16], [1100, 4060, 18]], [[1100, 4290, 16], [1800, 4310, 16], [2560, 4240, 16], [2950, 4140, 16]],
].map(curve);
let TRAIL = lines(TRAIL0);
// ---------------------------------------------------------------- water, valley and canyon
const RIVER = flows([[[3300, 960, 22], [3420, 1200, 26], [3330, 1360, 30], [3110, 1440, 34], [3240, 1550, 38], [3640, 1590, 42], [3810, 1670, 46], [3500, 1780, 48], [3020, 1840, 50], [3090, 1980, 52], [3560, 2070, 54], [4020, 2160, 58], [4170, 2270, 60], [4010, 2380, 62], [3933, 2500, 64]]]);
const STREAM = wide([[[3933, 2470, 74], [3860, 2680, 100], [3680, 2830, 130], [3560, 2960, 110], [3600, 3130, 72], [3700, 3330, 58], [3900, 3600, 56], [4200, 3860, 62], [4560, 4130, 64], [4800, 4400, 70], [4860, 4560, 74], ...SOUTH ? [[4890, 4760, 84], [4880, 4960, 104], [4860, 5180, 140]] : []], [[3480, 2900, 110], [3280, 2900, 40]]]);
const VALE = wide([[[2290, 3090, 14], [2560, 3050, 70], [2900, 2980, 130], [3260, 2900, 210], [3560, 2830, 250], [3820, 2690, 200], [3933, 2560, 130]], [[3560, 2880, 230], [3610, 3130, 172], [3730, 3380, 186], [3960, 3640, 216], [4260, 3900, 240], [4600, 4180, 262], [4880, 4560, 280], ...SOUTH ? [[4900, 4760, 290], [4890, 4960, 300], [4880, 5200, 300]] : []]]), GULLY = wide([[[4400, 3900, 150], [4700, 3830, 120], [5000, 3690, 86], [5280, 3570, 54], [5440, 3530, 20]]]);
const wob = (x, y) => (noise(x * .009 + 3, y * .011) - .5) * 84 + (noise(x * .036, y * .044) - .5) * 26, gap = (x, y) => Math.min(lineD(VALE, x, y), lineD(GULLY, x, y)) + wob(x, y), RUFF = (x, y) => (noise(x * .022, y * .03) - .5) * 26;
// violet cracks that run out from the places where the values were changed
const VEIN = (() => { const r = rng(1010), L = []; const run = (x, y, a, n, w, d) => { const p = [[x, y, w]]; for (let i = 0; i < n; i++) { a += (r() - .5) * .9; const l = 44 + r() * 50; x += Math.cos(a) * l; y += Math.sin(a) * l * .72; p.push([x, y, w * (1 - (i + 1) / n) + .9]); if (d && r() < .42) run(x, y, a + (r() < .5 ? -1 : 1) * (.6 + r() * .5), 2 + r() * 3 | 0, w * (1 - i / n) * .7, d - 1); } if (p.length > 1) L.push(p); };
  for (const [x, y, n, l, w] of [...MONO.map(m => [m[1], m[2] + 20, 6, 6, 6]), [2330, 3090, 5, 8, 7], [2600, 2900, 3, 6, 6], [4080, 2450, 4, 7, 6], [2030, 3500, 3, 5, 5], [2010, 4150, 4, 6, 6], [440, 3440, 3, 4, 5], [BIAS.x, BIAS.y + 10, 5, 5, 6], [PREC.x, PREC.y + 10, 5, 5, 6], [5450, 3540, 3, 5, 5], [2950, 3420, 3, 5, 5]]) for (let i = 0; i < n; i++) run(x, y, i / n * TAU + r() * .8, l, w, 2); return lines(L); })();
const HURT = [...MONO.map(m => [m[1], m[2], 330]), [BIAS.x, BIAS.y, 330], [PREC.x, PREC.y, 330], [2300, 3080, 300], [4090, 2440, 230]];
const rot = (x, y) => { let k = 0; for (const [a, b, c] of HURT) if (Math.abs(x - a) < c && Math.abs(y - b) < c) k = Math.max(k, smooth01(1, .25, Math.hypot(x - a, (y - b) * 1.3) / c)); return k; }, inE = (o, x, y) => Math.hypot((x - o.x) / o.a, (y - o.y) / o.b), jag = (x, y) => (noise(x * .006 + 11, y * .008) - .5) * .5 + (noise(x * .04, y * .05) - .5) * .09, inHall = (x, y, m = 0) => x > HALL.x0 - m && x < HALL.x1 + m && y > HALL.y0 - m && y < HALL.y1 + m, meadow = (x, y) => noise(x * .0022 + 33, y * .003 + 5);
// which part is this? 0 golden sand, 1 pale flats, 2 brown earth, 3 the lawn of the grove, 4 ground that has gone grey
function zone(x, y) { const j = jag(x, y); if (inE(GROVE, x, y) < 1.06 + j * .3) return 3; if (rot(x, y) > .42 + j * 1.3) return 4; const n = noise(x * .0021 + 60, y * .0029 + 20) + j * .3; return n > .64 ? 1 : n < .33 ? 2 : 0; }
// ---------------------------------------------------------------- buildings: monoliths, the walls of the Enclave, small ruins
const PARTS = [], part = (t, x, y, o) => { const p = { t, x, y, id: PARTS.length, ...o }; PARTS.push(p); return p; };
for (const [n, x, y, w, h] of MONO) part('mono', x, y, { w, d: 40, h, n });
{ const { x0, x1, y0, y1 } = HALL, wall = (a, b, c, d, h, o) => part('wall', (a + c) / 2, (b + d) / 2, { w: (c - a) / 2 + 13, d: (d - b) / 2 + 13, h, b: 118, ...o }), post = (x, y, h) => part('post', x, y, { w: 24, d: 22, h, b: 118 });
  wall(x0, y0, 1592, y0, 58); wall(1728, y0, x1, y0, 58); wall(x0, y0, x0, y1, 50); wall(x1, y0, x1, 3770, 50); wall(x1, 3930, x1, y1, 50); wall(x0, y1, 1030, y1, 26, { low: 1 }); wall(1170, y1, x1, y1, 26, { low: 1 });
  for (const [x, y, h] of [[x0, y0, 82], [x1, y0, 82], [x0, y1, 58], [x1, y1, 58], [1592, y0, 96], [1728, y0, 96], [x1, 3770, 70], [x1, 3930, 70], [1030, y1, 40], [1170, y1, 40]]) post(x, y, h); }
for (const [x, y, w, d, h] of [[2460, 1330, 70, 12, 44], [2540, 1380, 12, 44, 30], [4860, 4130, 14, 60, 40], [4930, 4080, 70, 12, 46], [6300, 1430, 64, 12, 40], [6360, 1480, 12, 46, 28], [600, 1500, 70, 12, 42], [540, 1550, 12, 40, 26], [2700, 3700, 66, 12, 40], [2640, 3745, 12, 40, 28]]) part('ruin', x, y, { w, d, h });
const BUILT = index(PARTS, p => [p.x - p.w - 12, p.y - p.d - 12, p.x + p.w + 12, p.y + p.d + 12]);
function built(x, y) {
  let h = 0; built.p = null;
  for (const p of at(BUILT, x, y)) {
    const ax = Math.abs(x - p.x) / p.w, ay = Math.abs(y - p.y) / p.d, e = Math.max(ax, ay); if (e > 1) continue; let v = p.h;
    if (p.t === 'mono') v = e > .6 ? p.h * smoothLin(1, .6, e) + 10 : p.h + 10 + 46 * (1 - e / .6);
    else if (p.t === 'post') v += e < .74 ? 8 : 0;
    else if (p.t === 'wall') { const n = noise(x * .014 + p.id * 7, y * .014 + 3); v -= p.low ? Math.floor(n * 3.4) * 8 : n > .72 ? 22 : n > .64 ? 11 : 0; }
    else v *= .35 + Math.floor(noise(x * .03 + p.id * 9, y * .03) * 4) / 4 * .8;
    if (v > h) { h = v; built.p = p; }
  }
  return h;
}
function smoothLin(a, b, v) { return clamp((v - a) / (b - a), 0, 1); }
// ---------------------------------------------------------------- bridges: from, to, half width, how far they hang down
const DECK = [[3584, 2579, 4070, 2685, 24, 18], [3444, 3220, 3836, 3055, 24, 18], [3794, 2036, 3750, 2196, 25, 0], [4306, 3812, 4150, 3968, 24, 0]].map(([a, b, c, d, w, s]) => ({ a, b, dx: c - a, dy: d - b, w, s, l: Math.hypot(c - a, d - b), flat: Math.abs(c - a) > Math.abs(d - b) }));
function deck(x, y) { for (const p of DECK) { const t = p.flat ? (x - p.a) / p.dx : (y - p.b) / p.dy; if (t < 0 || t > 1) continue; const s = p.flat ? y - p.b - p.dy * t : x - p.a - p.dx * t; if (Math.abs(s) > p.w) continue; deck.p = p; deck.t = t; return lerp(p.ha, p.hb, t) - p.s * 4 * t * (1 - t); } return -1; }
// ---------------------------------------------------------------- the shape of the land
const near = (x, y, r) => lineD(TRAIL, x, y) < r || lineD(ROAD, x, y) < r;
const QUIET = [[GATE.x, GATE.y + 40, 150, 280], [CAMP.x, CAMP.y, 80, 180], ...MONO.map(m => [m[1], m[2] + 10, 110, 230]), [BIAS.x, BIAS.y, 190, 300], [PREC.x, PREC.y, 190, 300], [ROSE.x, ROSE.y, 180, 280], ...PARTS.filter(p => p.t === 'ruin').map(p => [p.x, p.y, 80, 150])], QUIETS = index(QUIET, q => [q[0] - q[3], q[1] - q[3], q[0] + q[3], q[1] + q[3]]);
function calm(x, y) {
  let k = smooth01(24, 120, gap(x, y)); if (k) k = Math.min(k, smooth01(14, 100, lineD(TRAIL, x, y)), smooth01(14, 110, lineD(ROAD, x, y)), smooth01(10, 90, lineD(RIVER, x, y))); if (!k) return 0;
  const hx = Math.max(HALL.x0 - x, x - HALL.x1, HALL.y0 - y, y - HALL.y1); k = Math.min(k, smooth01(40, 170, hx), smooth01(1.04, 1.4, inE(GROVE, x, y))); for (const q of at(QUIETS, x, y)) k = Math.min(k, smooth01(q[2], q[3], Math.hypot(x - q[0], (y - q[1]) * 1.3))); return k;
}
const base = (x, y) => 118 + (fbm(x * .0019, y * .0026) - .5) * 52 * Math.min(smooth01(120, 460, Math.hypot(x - FALL.x, y - FALL.y)), smooth01(40, 330, Math.max(HALL.x0 - x, x - HALL.x1, HALL.y0 - y, y - HALL.y1))) + 26 * smooth01(1330, 1060, y) * smooth01(120, 420, Math.abs(x - 3380));
const CRAG = (() => { const r = rng(1717), o = []; for (let t = 0; t < 3000 && o.length < 74; t++) { const slim = o.length < 18, x = 90 + r() * 6420, y = 1130 + r() * 3230, w = slim ? 16 + r() * 16 : 18 + r() * r() * 52; if (calm(x, y) < .95 || near(x, y, w + 34) || o.some(c => Math.hypot(c[0] - x, c[1] - y) < c[2] + w + 70 && r() < .9)) continue; o.push([x, y, w, w * (.6 + r() * .25), slim ? 44 + r() * 50 : 14 + w * (.45 + r() * .5), slim ? 5 : 2]); }
  if (!EAST) return o; TRAIL = lines([...TRAIL0, curve([[6240, 1840, 18], [6420, 1800, 18], [6656, 1790, 18], [6900, 1830, 18], [7040, 1800, 18], [7170, 1720, 20]]), curve([[6080, 2700, 18], [6240, 2730, 18], [6420, 2740, 18], [6640, 2700, 18], [6900, 2610, 18], [7156, 2560, 16]]), curve([[1660, 1572, 16], [1540, 1590, 16], [1452, 1556, 18]]), curve([[1452, 1556, 18], [1400, 1660, 16], [1280, 1750, 16]]), [[5840, 4200, 18], [5825, 4262, 18]], ...SOUTH ? [[[700, 470, 18], [640, 620, 18], [560, 800, 18], [600, 1000, 18], [700, 1160, 18], [760, 1400, 16]], [[4580, 90, 18], [4710, 250, 18], [4860, 420, 18], [4985, 620, 18], [5040, 800, 18], [5050, 1010, 18], [5160, 1180, 18], [5400, 1220, 18], [5590, 1180, 18]], [[5500, 450, 20], [5480, 620, 20], [5520, 800, 20], [5560, 1000, 20], [5590, 1180, 20], [5600, 1400, 20], [5640, 1650, 20], [5690, 1900, 20], [5690, 2120, 20]], [[5590, 1180, 18], [5800, 1080, 18], [6100, 980, 18], [6420, 920, 18], [6700, 900, 18], [7156, 880, 18], [7556, 900, 18], [7856, 860, 18]]].map(l => curve(l.map(([a, b, c]) => [a, b + 3840, c]))) : []]); return o.filter(c => lineD(TRAIL, c[0], c[1]) > c[2] + 24 && Math.hypot(c[0] - VOID.x, c[1] - VOID.y) > c[2] + 110 && Math.hypot(c[0] - SHORE.x, c[1] - SHORE.y) > c[2] + 100); })(); // two ways east to Data Delta
// low table mountains in the empty corners of the plain
const MESA = [[330, 1960, 170, 90, 62], [3000, 1230, 130, 60, 50], [4860, 1230, 130, 60, 54], [6330, 2560, 130, 80, 58], [2280, 2740, 130, 70, 48], [2360, 3620, 140, 80, 52], [5900, 3560, 130, 70, 48], [3080, 3950, 110, 64, 44], [1700, 1250, 190, 70, 66], [170, 2320, 110, 70, 50]];
const BLOCKS = index([...MESA.map(m => [...m, 5]), ...CRAG], c => [c[0] - c[2] - 60, c[1] - c[3] - 60, c[0] + c[2] + 60, c[1] + c[3] + 60]), FAR = 1010, wall10 = d => .42 * smooth01(0, 7, d) + .58 * smooth01(20, 27, d);
function rawH(x, y) {
  if (y < FAR + (noise(x * .012, 8) - .5) * 44) { rawH.m = 1; return 0; }
  const cm = calm(x, y), g = gap(x, y); let m = 0, h = base(x, y);
  // low steps in the ground, as if it had sunk piece by piece
  const tk = smooth01(.3, .8, cm) * smooth01(.5, .62, noise(x * .0016 + 9, y * .0021)); if (tk > 0) { const q = (h + (noise(x * .009, y * .012) - .5) * 30) / 24, f = Math.floor(q), t = q - f; h = lerp(h, (f + smooth01(.42, .54, t)) * 24, tk); if (t > .4 && t < .56 && tk > .5) m = 5; }
  h += cm ? (fbm(x * .008, y * .011) - .5) * 9 * cm : 0;
  for (const c of at(BLOCKS, x, y)) {
    if (c[5] === 5) { const dx = Math.abs(x - c[0]) - c[2], dy = Math.abs(y - c[1]) - c[3], big = c[2] > 60, d = (dx > 0 || dy > 0 ? Math.hypot(Math.max(0, dx), Math.max(0, dy) * 1.25) : Math.max(dx, dy)) + (noise(x * .02 + 5, y * .025) - .5) * (big ? 56 : 9) + (noise(x * .06 + 5, y * .07) - .5) * (big ? 16 : 5); if (d < 26) { const k = big ? wall10(8 - d) : .55 * smooth01(4, -2, d) + .45 * smooth01(-c[2] * .35, -c[2] * .35 - 4, d); h += c[4] * Math.min(k, 1) * (big ? smooth01(0, .3, cm) : 1) + (d > 0 ? 6 * smooth01(26, 0, d) * cm : 6 * cm); if (k > .01 && k < .985 || !big && k > 0) m = 5; } }
    else { const E = Math.hypot((x - c[0]) / c[2], (y - c[1]) / c[3]) + (noise(x * .05, y * .06) - .5) * .4; if (E < 1) { h += c[4] * Math.sqrt(1 - E * E) * (.75 + noise(x * .06 + 5, y * .08) * .5); m = 2; } }
  }
  // the river on the plain, and the edge where it falls
  if (Math.abs(x - FALL.x) + (noise(y * .05, 3) - .5) * 12 < FALL.w && y > 2400 && y < 2640) { const lip = FALL.y + (noise(x * .05, 5) - .5) * 14; rawH.m = 9; return y < lip ? 109 : 5; }
  if (y < 2520) { const d = lineD(RIVER, x, y) + RUFF(x, y); if (d < 0) { rawH.m = 9; return base(x, y) - 9; } if (d < 12) { h = lerp(base(x, y) - 5, h, smooth01(0, 12, d)); m = 18; } }
  // valley and canyon: walls with a ledge, a floor, and two ways down (from the west, and through the gully in the east)
  if (g < 0) {
    const w = wob(x, y), a = lineD(VALE, x, y) + w, b = lineD(GULLY, x, y) + w, F = 14 + fbm(x * .012, y * .015) * 7, dv = smooth01(2320, 2980, x), dg = smooth01(5430, 4760, x); let k = 0, top = h;
    if (a < 0) { k = wall10(-a) * dv; h = lerp(top, F, k); } if (b < 0) { const q = wall10(-b) * dg; if (q > k) { k = q; h = lerp(top, F, q); } }
    const deep = a < 0 && (b >= 0 || dv > dg) ? dv : dg, c = k / (deep || 1); m = deep > .08 && c > .02 && c < .985 ? 5 : 16;
    const s = lineD(STREAM, x, y) + RUFF(x, y); if (h < 60 && s < 12) { if (s < 0) { rawH.m = 9; return 5; } h = lerp(8, h, smooth01(2, 12, s)); if (m === 16) m = 18; }
  }
  const bh = built(x, y); if (bh > 3) { const p = built.p; h = (p.b ?? base(p.x, p.y)) + bh; m = 4; }
  rawH.m = m; return h;
}
for (const p of DECK) { p.ha = rawH(p.a, p.b); p.hb = rawH(p.a + p.dx, p.b + p.dy); }
function heightAt(x, y) { const h = rawH(x, y), d = deck(x, y); heightAt.m = rawH.m; if (d > h + (rawH.m === 9 ? 0 : 3)) { heightAt.m = 8; return d; } return h; }
// ---------------------------------------------------------------- colouring
const WAVE = (() => { const t = new Float32Array(262144); for (let j = 0; j < 512; j++) for (let i = 0; i < 512; i++) { const u = i / 32, v = j / 32, a = clamp(u - 14, 0, 2) / 2, b = clamp(v - 14, 0, 2) / 2; let n = noise(u + 40, v + 40); if (a) n = lerp(n, noise(u + 24, v + 40), a); if (b) n = lerp(n, a ? lerp(noise(u + 40, v + 24), noise(u + 24, v + 24), a) : noise(u + 40, v + 24), b); t[j << 9 | i] = n; } return t; })(), wave = (u, v) => WAVE[(v * 32 & 511) << 9 | u * 32 & 511];
function moving(x, y, t, row) {
  if (Math.abs(x - FALL.x) < 90 && y > 2440 && y < FALL.y + 14 && row > y - 107) { const n = wave(x * .15, row * .02 - t * 2.2) * .75 + (wave(x * .08 + 5, 3) - .5) * .7 + .18; return K.pool[clamp(Math.floor((n + bay(x, row) * .1) * 7), 2, 6)]; }
  const low = y > 2480 ? 0 : .06, n = wave(x * .016 + t * .07, y * .05 - t * .11) * .7 + wave(x * .055 - t * .05, y * .17 - t * .16) * .3; return K.pool[clamp(Math.floor((n * .95 + low + bay(x, y) * .1) * 7), 1, n > .74 ? 6 : n > .62 ? 5 : 4)];
}
const HAZE = hex('#a89a86'), GROUND = [K.sand, K.pale, K.umber, K.lawn, K.rot];
// what can be seen under a hanging bridge: the land north of it, looked up once for every column
let ux = -1, uy = -1; const UN = [];
function under(x, y, row) {
  if (ux !== x || uy !== y) { ux = x; uy = y; UN.length = 0; for (let k = 0; k < 64; k++) { const Y = y - k * 3; UN.push([Y, rawH(x, Y), rawH.m]); } }
  let q = UN.length - 1; for (let k = 0; k < UN.length; k++) if (UN[k][0] - UN[k][1] <= row) { q = k; break; } const [Y, h, m] = UN[q], dx = (rawH(x + 2, Y) - rawH(x - 2, Y)) / 4, dy = (rawH(x, Y + 2) - rawH(x, Y - 2)) / 4, face = row > Y - h + 3, shade = Y > y - 50 ? .5 : .12, r = Y - 1; if (m === 9) { const c = moving(x, r, 0, row); out.e = 3; out.d = r; return c; }
  const c = paint(x, r, row, face, face ? 9 : 1, h, m, dx, dy), e = out.e; out.d = r; out.e = e; return e ? c : mixc(c, K.dark[1], shade);
}
function paint(x, y, row, face, slope, h, m, dx, dy) {
  out.d = 0; if (m === 1) { out.e = 0; return 0; }
  const up = y - row, l = Math.hypot(dx, dy, 1), li = (dx * .55 + .72 - dy * .5) / l, dit = bay(x, row) * .09; let s = .52 + (li - .72) * .75; out.e = 0;
  const pick = (r, v) => r[clamp(Math.floor((v + dit) * r.length), 0, r.length - 1)], light = (r, v, e = 1) => { out.e = e; return r[clamp(v, 0, r.length - 1)]; }, fog = c => { const k = HAZY && y < 1300 ? Math.round(smooth01(1300, FAR, y) * 6) / 6 : 0; return k ? mixc(c, HAZE, k * .7) : c; };
  const fine = (noise(x * .35, y * .5) - .5) * .13;
  if (m === 9) return moving(x, y, 0, row);
  if (m === 4) return paintBuilt(x, y, row, face, h, li, pick, light);
  if (m === 8) { deck(x, y); const p = deck.p, a = p.flat ? x : y; if (face && up < h - 7) return under(x, y, row); return pick(K.plank, face ? .22 : .6 + (((a % 11) + 11) % 11 < 1.6 ? -.36 : 0) + (ih(Math.floor(a / 11), 5) - .5) * .28 + fine); }
  if (m === 2) { const n = (noise(x * .05, row * .16) - .5) * .2; return fog(pick(K.tan, .5 + (li - .66) + (noise(x * .2, row * .2) - .5) * .26 + n)); }
  // striped walls: every layer has its own colour
  if ((m === 5 || !m || m === 18) && slope > 2.4 && (face || m === 5)) { const deep = gap(x, y) < 20, v = up + (noise(x * .011, y * .02) - .5) * 16 + (noise(x * .07, up * .1) - .5) * 4, c = K.strata[((Math.floor(v / 8.5) % 10) + 10) % 10], cr = noise(x * .085, row * .012) * .6 + noise(x * .2, row * .05) * .4, w = cr < .36 ? .62 : clamp((deep ? .42 * smooth01(120, 20, up) : .1) + (.62 - li) * .7 + dit * 1.4 + (cr < .44 ? .2 : 0), 0, .62); return fog(mixc(c, K.dark[2], Math.round(w * 8) / 8)); }
  // around the ring to the Null Hypothesis Void the ground has lost its colour, and bits of it are missing
  if (!m && Math.abs(x - VOID.x) < 230 && Math.abs(y - VOID.y - 10) < 180) { const d = Math.hypot(x - VOID.x, (y - VOID.y - 10) * 1.35) / 170 + (noise(x * .03, y * .04) - .5) * .5, i = Math.floor(x / 14), j = Math.floor(y / 11); if (d + (ih(i, j) - .5) * .5 < .86) { if (d > .6 && ih(i, j + 5) > .87) return K.hole[0]; const e = plates(x, y * 1.35, 38); return pick(K.slate, e < 1.4 ? .12 : .6 + (li - .72) * .8 + (plates.id - .5) * .16 + fine); } }
  const n = fbm(x * .02, y * .03), rd = lineD(ROAD, x, y), tr = lineD(TRAIL, x, y), wear = (noise(x * .05, y * .07 + 50) - .5) * 16; s = .56 + (li - .72) * .85 + (n - .5) * .4 + fine;
  if (m === 18) { const v = noise(x * .03, y * .04); if (h < 60 && v > .6) return light(K.vio, v > .74 ? 1 : 0, 1); return pick(h < 60 ? K.floor : K.umber, .3 + fine); }
  // veins of the wrong values, bright in the middle
  const ve = lineD(VEIN, x, y) + (noise(x * .08, y * .1) - .5) * 3.4; if (ve < .8 && m !== 16) { if (ve < -3.4) return light(K.vio, ve < -5.4 ? 3 : 2, 2); if (ve < -1.6) return light(K.vio, 1, 2); return K.hole[ve < 0 ? 1 : 2]; }
  if (m === 16) { if (tr + wear * .5 < 0) return pick(K.trail, .42 + (li - .72) * .8 + fine); const e = plates(x + noise(x * .04, y * .05) * 16, y * 1.35, 46); return pick(K.floor, e < 1.3 ? .14 : s - .06 + (plates.id - .5) * .14); }
  if (Math.abs(x - ROSE.x) < 190 && Math.abs(y - ROSE.y) < 150) { const c = paintRose(x, y, li, n, fine, pick); if (c !== null) return c; }
  if (inHall(x, y, -6)) { const w = Math.min(x - HALL.x0, HALL.x1 - x, y - HALL.y0, HALL.y1 - y), e = plates(Math.round(x / 2) * 2 + noise(x * .03, y * .03) * 8, y * 1.4, 40), dust = noise(x * .012 + 4, y * .016) + (noise(x * .07, y * .09) - .5) * .3; if (dust > .56 || tr + wear < 0) return pick(K.trail, .5 + (n - .5) * .4 + (li - .72) + fine - (w < 26 ? .16 : 0)); return pick(K.brick, e < 1.5 ? .24 : .62 + (plates.id - .5) * .2 + fine - (w < 26 ? .16 : 0)); }
  if (rd + wear < 0) { const p = plates(x, y * 1.5, 24); return pick(K.road, p < 1.5 ? .26 : .62 + (li - .72) * .7 + (n - .5) * .3 + (plates.id - .5) * .2 + fine); }
  if (tr + wear * .5 < 0) return fog(pick(K.trail, .56 + (li - .72) * .8 + (n - .5) * .4 + fine));
  const jx = x + (noise(x * .05, y * .06) - .5) * 60, jy = y + (noise(x * .05 + 9, y * .06) - .5) * 44, z = zone(jx, jy); if (chalkAt(x, y)) return GROUND[z][z ? 5 : 1];
  if (z === 3) { const p = noise(x * .03, y * .04 + 7); return pick(p > .68 ? K.umber : K.lawn, s + (p - .5) * .3); }
  // the cracked plates: large ones, each broken into smaller ones
  const e = plates(x + noise(x * .04, y * .05) * 18, y * 1.35, 92), id = plates.id, on = noise(x * .006 + 7, y * .008 + 3), wd = .8 + on * 2.2; if (e < wd) return fog(pick(GROUND[z], z === 4 ? .08 : .2)); if (e < wd + 1.8 && dy > -.3) s += .09;
  if (on > .4 || z === 4) { const e2 = plates(x + noise(x * .06 + 5, y * .07) * 12 + 900, y * 1.35, 31); if (e2 < .85) return fog(pick(GROUND[z], s - .24)); s += (plates.id - .5) * .05; }
  return fog(pick(GROUND[z], s + (id - .5) * .12));
}
// a compass of stone set into the ground
function paintRose(x, y, li, n, fine, pick) {
  const X = x - ROSE.x, Y = (y - ROSE.y) * 1.35, r = Math.hypot(X, Y) / ROSE.r + (noise(x * .05, y * .06) - .5) * .05; if (r > 1) return null; if (noise(x * .02 + 8, y * .026) * .7 + noise(x * .06 + 30, y * .08) * .4 > .74) return null; const a = Math.atan2(Y, X), cr = plates(x, y * 1.4, 30) < 1.1; if (cr || Math.abs(r - .97) < .02) return pick(K.brick, .2);
  if (r > .84) return pick(K.brick, .62 + ((Math.floor(a / TAU * 32) & 1) ? .14 : -.06) + fine); const arm = (o, len, w) => { let best = 9, side = 0; for (let i = 0; i < 4; i++) { const q = i * TAU / 4 + o, u = X * Math.cos(q) + Y * Math.sin(q), v = -X * Math.sin(q) + Y * Math.cos(q); if (u > 0) { const k = Math.abs(v) / w + u / len; if (k < best) { best = k; side = v; } } } return best < 1 ? (side > 0 ? 1 : -1) : 0; };
  const A = arm(0, 122, 20), B = arm(TAU / 8, 82, 15); if (A) return pick(A > 0 ? K.slate : K.pale, A > 0 ? .7 + fine : .8 + fine); if (B) return pick(B > 0 ? K.brick : K.road, B > 0 ? .3 + fine : .74 + fine); return pick(K.brick, .72 + (li - .72) + (n - .5) * .3 + fine);
}
function paintBuilt(x, y, row, face, h, li, pick, light) {
  built(x, y); const p = built.p; if (!p) return K.brick[3]; const b = p.b ?? base(p.x, p.y), X = x - p.x, up = (face && p.t !== 'mono' ? p.y + p.d : y) - row - b, fine = (noise(x * .3, row * .35) - .5) * .16;
  if (p.t === 'mono') {
    // dark smooth stone with a light and a dark side, violet cracks climbing up from the foot
    const Q = y - row - b, ax = X / p.w, ay = (y - p.y) / p.d, front = Math.abs(ay) >= Math.abs(ax) - .02, c = Math.abs(noise(x * .045 + p.id * 9, row * .021) - .5) + Math.abs(noise(x * .11 + 40, row * .06) - .5) * .28, cl = 118 * (1 - Math.abs(ax) * .3);
    if (Q < cl && c < .034 * (1 - Q / cl) + .012 && ay > -.2) return c < .02 * (1 - Q / cl) + .004 ? light(K.vio, Q < 50 ? 3 : 2, 2) : light(K.vio, 1, 2);
    if (h - b > p.h + 11) return pick(K.slate, front && ay > 0 ? .7 + fine : ax < 0 ? .92 : .4); const seam = Math.abs(((Q + 900) % 58) - 1) < 1 && Q > 20 ? -.14 : 0; return pick(K.slate, (front ? .6 : ax < 0 ? .84 : .3) + fine + seam + (noise(x * .02, row * .05) - .5) * .2 + Q / p.h * .1);
  }
  const r = Math.floor(up / 10), u = (p.w > p.d ? x : y) + (r & 1) * 10, br = ((up % 10) + 10) % 10 < 1 || ((u % 20) + 20) % 20 < 1 ? -.2 : (ih(Math.floor(u / 20), r) - .5) * .18, pale = noise(x * .02 + 4, row * .03) > .62;
  if (!face) return pick(pale ? K.road : K.brick, .8 + (li - .7) * .3 + br * .4 + fine);
  if (up < 26 && p.b && p.x > 1500 && noise(x * .06, 9) > .62 && Math.abs(noise(x * .07, row * .05) - .5) < .05) return light(K.vio, 1, 2);
  return pick(pale ? K.road : K.brick, .5 + br + fine + (up < 6 ? -.12 : 0));
}
// how high things can reach up here: this much land south of a square has to be looked at too
function tallest(X0, R0) { return X0 < 2300 && R0 > 1500 && R0 < 2700 ? 540 : 270; }
const MOVES = new Set([9]); // river, waterfall and stream
// ---------------------------------------------------------------- where you can walk
const BARRED = new Set([1, 2, 4, 9]), barred = m => BARRED.has(m);
function solid(x, y) {
  if (x < 18 || !EAST && x > WW - 18 || y < 1072 || !SOUTH && y > WH - 40) return true; const h = yOf(x, y); if (BARRED.has(heightAt.m)) return true;
  for (const [a, b] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) if (Math.abs(yOf(x + a, y + b) - h) > 7) return true; return false;
}
