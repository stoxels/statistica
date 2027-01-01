// ================================================================ The land of Probability Peaks
// Everything here is pure calculation: ask heightAt(x, y) how high the land is and paint(...) what colour it has.
const K = {
  sand: R('#2c2230 #49393c #6c544a #92745a #b4946c #d0b284 #e6cc9e'), road: R('#4c4040 #746458 #988672 #b8a68c #d4c4a6 #ebdfc2'), trail: R('#5a4a48 #7e6a5c #a28c72 #c0a888 #d6c29e'),
  rock: R('#17121f #28202f #3e3342 #594a58 #786672 #9a8788 #bca89c'), tan: R('#221a26 #3a2e34 #5a4840 #7e6650 #a28662 #c2a47c #dcc49c'), slate: R('#15121d #221d2c #342d3e #4a4252 #645a68 #847884'),
  brick: R('#1c1824 #38303c #5a5058 #7e7272 #a2948a #c6b6a2'), vio: R('#2c0c58 #5a20b0 #9448f0 #c88cff #f0dcff'), hole: R('#07040e #120a20 #24123e #3c1a6c #6a2cb4 #a45cf4 #e4c0ff'),
  dead: R('#120e16 #221a20 #382b2c #52413c #6e5a4e'), cloth: R('#33281f #5a4835 #84704f #ab946b #cbb68a #e2d2ac'), ash: R('#1e1a26 #302b3a #48414e #645a62 #80746f #9d9084 #bcb09c'), clay: R('#2a1c28 #452c34 #6a4440 #8f604c #b27f5c #cda070 #e4c492'), grass: R('#4c3c28 #7a6238 #a88a4c #cfb06a'), gold: R('#b87818 #ffc840 #fff0a0'), wood: R('#1c1310 #38241a #573c28 #7a573a #9a7450 #bd9870'), tile: R('#2c1418 #4a2224 #6c3430 #8a4a3e #a4644e'), metal: R('#14141c #2a2c38 #454957 #666c7c #8e94a2 #bcc0c8'), teal: R('#0c4448 #148088 #30c8c8 #88f4ec'), lamp: R('#8a3c14 #e08428 #ffc458 #fff0b4'), blue: R('#3878c8 #70b8f0 #c0e8ff #ffffff'), slime: R('#3c4a34 #566c40 #7c9450 #a8c068 #d8ec9c'), shell: R('#34262e #5a4444 #86685a #b09078 #d2b696 #ecdcbc'),
};
// ---------------------------------------------------------------- where everything is (positions follow the painted map)
const MONO = { x: 2736, y: 2080, r: 230 }, CAMP = { x: 3804, y: 3832 }, HAM = { x: 1200, y: 3274, w: 340, h: 200 }, MAST = [1806, 2520], TOWER = { x: 4344, y: 3955 }; // TOWER: the fallen watchtower of the camp
// The Snail's Hollow, the place of the guardian: a sunken floor inside a rim that winds like the shell of a snail. a, b = half width and depth.
// The rim starts in the south-west, goes once around clockwise, and then runs on further out; the way in lies between its two ends.
const SNAIL9 = { x: 3790, y: 2300, a: 300, b: 190 }, SLIME9 = lines([curve([[3440, 2016, 9], [3488, 2130, 12], [3432, 2235, 13], [3424, 2330, 14], [3480, 2415, 15], [3590, 2452, 16], [3700, 2420, 17], [3790, 2325, 22]])]);
const snailE = (x, y) => Math.hypot((x - SNAIL9.x) / SNAIL9.a, (y - SNAIL9.y) / SNAIL9.b), rimR = f => 1 + .42 * smooth01(.75, 1.15, f);
// how high the rim is here (0 = none); snailRim.f: how far along the rim, for its ribs
function snailRim(x, y) {
  const E = snailE(x, y); if (E > 1.62 || E < .8) return 0; const X = x - SNAIL9.x, Y = y - SNAIL9.y, l = Math.hypot(X, Y) / E, t = mod9(Math.atan2(Y / SNAIL9.b, X / SNAIL9.a) / TAU - .375, 1), south = smooth01(-.5, .7, Y / SNAIL9.b / E), w = 21 + (noise(x * .05, y * .06) - .5) * 9; let v = 0;
  for (const f of [t, t + 1]) { if (f > 1.27) continue; const d = Math.abs(E - rimR(f)) * l, k = Math.min(1, (1 - d / w) * 2.6) * smooth01(-.004, .035, f) * smooth01(1.27, 1.2, f); if (k > v) { v = k; snailRim.f = f; } }
  return v <= 0 ? 0 : v * lerp(44, 19, south) * (.9 + noise(x * .03 + 8, y * .04) * .2);
}
// Small places, each with a Stoxel and a thing to look at (things-peaks.js, scenes9): centre, half width, half depth. The ground there is level.
// toss: coins, tip: a balance, box: a box plot one can walk into, mean: pillars and their average, urn: a sample, meet: two circles, fall: a Galton board
const SCENE = { toss: { x: 1990, y: 3925, a: 158, b: 98 }, tip: { x: 2540, y: 3030, a: 122, b: 84 }, box: { x: 1720, y: 1392, a: 262, b: 80 }, mean: { x: 3640, y: 2996, a: 176, b: 82 }, urn: { x: 4520, y: 3440, a: 172, b: 104 }, meet: { x: 4392, y: 2316, a: 158, b: 90 }, fall: { x: 5350, y: 2010, a: 158, b: 86 } };
const sceneE = (q, x, y) => Math.hypot((x - q.x) / q.a, (y - q.y) / q.b), sceneAt = (x, y, m = 1) => { for (const k in SCENE) { const q = SCENE[k]; if (Math.abs(x - q.x) < q.a * m && Math.abs(y - q.y) < q.b * m && sceneE(q, x, y) < m) return k; } return ''; };
// the jetty that leads through the whirl to the foot of the monolith; below 0: on it
const PIER9 = { x: 2736, y: 2156, a: 56, b: 38 }, pierD = (x, y) => Math.min((Math.hypot((x - PIER9.x) / PIER9.a, (y - PIER9.y) / PIER9.b) - 1) * 38, Math.max(Math.abs(x - PIER9.x) - 21, PIER9.y - y, y - 2232));
// the walls of the box plot, measured from its middle: the box with three openings, and a cap at the end of each whisker
const boxWall = (X, Y) => { const ax = Math.abs(X + 10), ay = Math.abs(Y); return (ax < 92 && ay < 58 && (ax > 82 && ay > 21 || ay > 49 && !(Y > 0 && ax < 30))) || ay < 32 && (Math.abs(X + 236) < 6 || Math.abs(X - 186) < 6); };
// ---------------------------------------------------------------- The Sunken Bell: the Massif turned upside down, a hole in the shape of a bell
// Measured from the middle of its floor. In the north the wall is steep: there the front of the old city is carved into the rock, with the gate to
// Distribution Den (FRONT8 = its line). Everywhere else the land sinks like a bell, and a way winds down from the north-west once around (WAY8).
// a, b = half width and depth of the floor, A, B, N = of the hole (B south, N north), low and top: how high the floor and the edge lie
const PIT9 = { x: 3130, y: 4420, a: 165, b: 85, A: 390, B: 335, N: 105, low: -150, top: 34 }, FRONT8 = PIT9.y - PIT9.N;
const reach8 = (u, v, a, b, p) => (Math.abs(u / a) ** p + Math.abs(v / b) ** p) ** (-1 / p), in8 = (u, v) => v > 0 ? reach8(u, v, PIT9.a, PIT9.b, 2) : reach8(u, v, PIT9.a, PIT9.N, 4), out8 = (u, v) => v > 0 ? reach8(u, v, PIT9.A, PIT9.B, 2) : reach8(u, v, PIT9.A, PIT9.N, 2.6);
// 0 or less: on the floor, 1: at the edge, more: outside
const pitE = (x, y) => { const X = x - PIT9.x, Y = y - PIT9.y; if (Math.abs(X) < 157 && Y < 0 && Y >= -PIT9.N) return Math.max(-.6, -Math.hypot(X / 400, Y / 260) - .15); /* the square in front of the gate */ const r = Math.hypot(X, Y) || 1, i = in8(X / r, Y / r), o = out8(X / r, Y / r); return r < i ? r / i - 1 : r < o ? (r - i) / (o - i) : r / o; }, deep8 = E => E <= 0 ? PIT9.low : E >= 1 ? PIT9.top : lerp(PIT9.low, PIT9.top, E * .5 + smooth01(0, 1, E) * .5);
const nearPit = (x, y, m = 0) => Math.abs(x - PIT9.x) < PIT9.A + m && y > FRONT8 - m && y < PIT9.y + PIT9.B + m;
const WAY8 = (() => {
  const at8 = (deg, E) => { const u = Math.cos(deg / 180 * Math.PI), v = Math.sin(deg / 180 * Math.PI), i = in8(u, v), o = out8(u, v), r = E < 0 ? i * (1 + E) : E > 1 ? o * E : lerp(i, o, E); return [PIT9.x + u * r, PIT9.y + v * r]; };
  const c = curve([[197, 1.16], [193, 1.02], [187, .92], [176, .83], [160, .75], [140, .66], [118, .57], [95, .48], [72, .39], [50, .29], [30, .17], [15, .04], [2, -.25], [0, -.5]].map(([d, E]) => [...at8(d, E), E])), p = [];
  for (let i = 1; i < c.length; i++) { const [a, b, e] = c[i - 1], [u, v, f] = c[i], n = Math.ceil(Math.hypot(u - a, v - b) / 6); for (let k = 0; k < n; k++) p.push([lerp(a, u, k / n), lerp(b, v, k / n), 25, deep8(lerp(e, f, k / n))]); } return p;
})();
const way8 = (() => { const w = 240, h = 140, X0 = 2660, Y0 = 4264, D = new Float32Array(w * h).fill(NaN), H = new Float32Array(w * h), node = q => { const x = X0 + q % w * 4, y = Y0 + (q / w | 0) * 4; let b = 1e9, e = 0; for (const p of WAY8) { const d = Math.hypot(p[0] - x, p[1] - y) - p[2]; if (d < b) { b = d; e = p[3]; } } D[q] = b; H[q] = e; };
  return (x, y) => { const u = (x - X0) / 4, v = (y - Y0) / 4, i = Math.floor(u), j = Math.floor(v); way8.h = 0; if (i < 0 || j < 0 || i >= w - 1 || j >= h - 1) return 999; const q = j * w + i, a = u - i, b = v - j; let d = 0, e = 0; for (const [k, s] of [[q, (1 - a) * (1 - b)], [q + 1, a * (1 - b)], [q + w, (1 - a) * b], [q + w + 1, a * b]]) { if (!(D[k] === D[k])) node(k); d += D[k] * s; e += H[k] * s; } way8.h = e; return d; }; })();
// three broad steps in front of the gate
const porch8 = (X, y) => { const e = Math.max(y - FRONT8 - 34, X - 126); return e < 0 ? 15 : e < 8 ? 10 : e < 16 ? 5 : 0; };
// how high the land is in the hole; pitAt.m: 21 rock, 22 floor and way, 0 the ground around it
function pitAt(x, y, h) {
  const E0 = pitE(x, y); pitAt.m = -1; if (E0 > 1.6) return h; const d = way8(x, y), e = way8.h, X = Math.abs(x - PIT9.x), wild = smooth01(4, 60, d) * (y < PIT9.y ? smooth01(150, 210, X) : 1);
  if (d < 0 && E0 > -.12 && E0 < 1.14) { pitAt.m = 22; return lerp(e, PIT9.top, smooth01(1.02, 1.12, E0)); }
  if (E0 <= 0) { pitAt.m = 22; return PIT9.low + porch8(X, y); } if (X < 157 && y < FRONT8 && y > FRONT8 - 7) { pitAt.m = 21; return PIT9.top; } // the upper edge of the carved front
  const E = E0 + (noise(x * .016 + 3, y * .02) - .5) * .16 * wild + (noise(x * .06, y * .07 + 8) - .5) * .05 * wild; if (E >= 1) { pitAt.m = 0; return lerp(PIT9.top, h, smooth01(1.08, 1.6, E0)); }
  // layers of rock: broad steps, sharper in the north where one looks at them
  const s = E * 7 + noise(x * .01 + 40, y * .012) * .8, f = s - Math.floor(s), k = (y < PIT9.y + 60 ? .75 : .3) * wild; pitAt.m = 21; let v = deep8(clamp(E + (smooth01(.55, .95, f) - f) / 7 * k, .01, 1)); const q = smooth01(18, 0, d); return q ? lerp(v, e, q) : v;
}
const pit9 = (X0, R0) => X0 + CS > PIT9.x - PIT9.A - 20 && X0 < PIT9.x + PIT9.A + 20 && R0 > FRONT8 - 300 && R0 < PIT9.y + PIT9.B + 200 ? 160 : 0; // land below the sea: the pictures have to look for it further north
// name, centre, size, arrival point
const PLACES = [
  ['The First Toss', 1990, 3925, 190, 1990, 3990], ['The Tipping Point', 2540, 3030, 160, 2530, 3112], ['The Quartile Court', 1720, 1392, 270, 1710, 1474], ['The Average Row', 3640, 2996, 190, 3560, 3068], ['The Spilled Sample', 4520, 3440, 190, 4520, 3530], ['The Meeting Circles', 4392, 2316, 170, 4392, 2386], ['The Falling Stones', 5350, 2010, 200, 5358, 2080],
  ['The Sunken Bell', 3130, 4440, 400, 2790, 4300],
  ['Sample Size Camp', 3804, 3832, 470, 3870, 3890], ['The Mean Ascent', 3990, 2690, 330, 4010, 2672], ['Variance Valley', 3570, 1900, 420, 3600, 1880], ['The Median Monolith', 2736, 2080, 440, 2690, 2222], ['Data Station', 1690, 2600, 260, 1760, 2700],
  ['Hypothesis Testing Hamlet', 1200, 3300, 560, 1350, 3560], ['Confidence Interval Ridges', 800, 1770, 640, 700, 1962], ['Standard Deviation Escarpment', 5900, 3080, 640, 5900, 3650], ['Bell Curve Massif', 4300, 1430, 620, 4235, 1810], ["The Snail's Hollow", 3760, 2290, 400, 3450, 2075],
];
let ROAD = lines([curve([[2790, 3334, 62], [3270, 3064, 60], [3690, 2794, 54], [4200, 2584, 46], [4650, 2314, 40], [4770, 2014, 36], [4560, 1774, 32], [4200, 1624, 28], [4095, 1459, 25], [4260, 1309, 22], [4350, 1160, 18]])]);
let TRAIL0, TRAIL = lines(TRAIL0 = [
  [[3790, 3640, 20], [3700, 3380, 20], [3450, 3150, 19], [3330, 3040, 18]], [[1350, 3280, 15], [1350, 3560, 18], [1700, 3800, 18], [2300, 3700, 18], [2790, 3360, 20]], [[2800, 3250, 16], [2600, 2850, 16], [2736, 2380, 18]],
  [[1700, 3800, 15], [1950, 3200, 15], [1900, 2700, 15], [1650, 2250, 15], [1250, 1900, 15], [1000, 1880, 14], [860, 1890, 12]], [[4500, 2430, 15], [4860, 2760, 16], [5100, 3100, 16], [5290, 3300, 18]], [[4000, 3980, 16], [4500, 4200, 17], [5200, 4250, 17], [6580, 4330, 18]],
  [[1700, 3800, 15], [1100, 4000, 16], [500, 4180, 16], [20, 4250, 18]], [[2880, 2360, 13], [3250, 2200, 14], [3570, 1894, 15], [3900, 1750, 14], [4200, 1640, 14]], [[1250, 1900, 13], [1700, 1960, 13], [2150, 1700, 14], [2500, 1400, 14], [3100, 1300, 14], [3700, 1190, 14], [4250, 1230, 14]],
  [[1900, 2700, 12], [2300, 2950, 12], [2600, 2850, 12]], [[4770, 2014, 13], [5000, 1800, 13], [5120, 1520, 13], [4900, 1250, 12], [4500, 1190, 12]], [[650, 4150, 12], [430, 3600, 12], [600, 3000, 12], [900, 2500, 12], [1300, 2250, 12], [1650, 2250, 12]],
].map(curve));
const CHASM0 = [[[3020, 2400, 0], [3230, 2480, 30], [3500, 2560, 38], [3780, 2750, 42], [3960, 2950, 38], [4120, 3150, 26], [4180, 3280, 0]], [[3720, 1290, 0], [3560, 1480, 26], [3400, 1700, 34], [3180, 1880, 28], [3040, 1930, 0]], [[4960, 2420, 0], [5120, 2600, 28], [5260, 2860, 32], [5300, 3080, 22], [5310, 3180, 0]], [[1960, 1960, 0], [2100, 2120, 26], [2120, 2360, 32], [2230, 2560, 24], [2380, 2660, 0]], [[2350, 3900, 0], [2620, 3960, 28], [2900, 4110, 32], [3200, 4130, 24], [3390, 4210, 0]]].map(curve); let CHASM = lines(CHASM0);
// how strongly the violet corruption shows here: centre, reach, strength
const CLEFT = lines([curve([[4190, 3726, 0], [4090, 3744, 5], [3990, 3800, 7], [3930, 3792, 6], [3880, 3764, 3], [3850, 3770, 0]]), curve([[3990, 3800, 5], [4010, 3850, 4], [3980, 3880, 0]])]); // the ground split under the camp when the world broke
const BURN = [[3985, 3932, 62, 34], [3804, 3834, 44, 26], [3560, 3932, 36, 20]];
const SPOT = index([[2736, 2080, 330, 200, 1], [4300, 1690, 620, 120, .62], [5330, 2820, 130, 420, .85], [1750, 1880, 380, 150, .75], [3830, 2700, 200, 130, .9], [1200, 3680, 420, 90, .5], [3400, 1650, 200, 200, .75], [2180, 2350, 170, 220, .7], [2900, 4080, 330, 110, .7], [2300, 1250, 200, 80, .75], [560, 2650, 190, 130, .7], [4550, 3500, 170, 120, .65], [5050, 1350, 160, 120, .7]], p => [p[0] - p[2] * 3, p[1] - p[3] * 3, p[0] + p[2] * 3, p[1] + p[3] * 3]);
const rot = (x, y) => { let b = 0; for (const p of at(SPOT, x, y)) b = Math.max(b, bump(x, y, p[0], p[1], p[2], p[3]) * p[4]); return b; };
// table mountains: centre, half width, half depth, height, tilt, carved brackets
const TABLE0 = [[420, 1360, 360, 95, 150, .07, 1], [1250, 1450, 215, 80, 122, .07, 1], [1830, 1660, 180, 66, 100, .1, 1], [330, 2040, 300, 85, 108, .07, 1], [900, 1700, 130, 50, 66, .05, 0], [1560, 1210, 170, 50, 90, .05, 0], [2280, 1240, 120, 46, 74, .1, 0]], TABLE = [TABLE0[2], TABLE0[5], TABLE0[6]]; // the others made room for the ridges; the full list still decides where the crags fall
const CARVE = !SYMBOLS ? [] : TABLE.flatMap(c => c[6] ? [[-.62, 1], [-.36, -1], [.28, 1], [.56, -1]].map(([f, d]) => [c[0] + c[2] * f, 14 + (c[4] + c[2] * f * c[5]) * .62, d, 24, c]) : []);
const PEAK = [[1500, 912, 240, 36, 46]];
const RAMP = []; // the stairs of the escarpment, filled in where its steps are (STEP9)
const RUIN = [[2350, 3080, 70, 44, 3], [700, 2760, 86, 50, 5], [4880, 3640, 80, 46, 8], [3060, 1560, 60, 40, 11], [5130, 1720, 70, 44, 13], [2060, 4180, 90, 50, 17], [420, 3720, 64, 42, 19], [2650, 1650, 50, 34, 23]], RUINS = index(RUIN, r => [r[0] - r[2] - 20, r[1] - r[3] - 20, r[0] + r[2] + 20, r[1] + r[3] + 20]);
const QUIET = [[3804, 3832, 430, 560], [1200, 3300, 430, 560], [2736, 2140, 260, 400], [4350, 1060, 560, 760], [1830, 2600, 90, 180], ...RUIN.map(r => [r[0], r[1], r[2] + 20, r[2] + 90])];
const calm = (x, y) => { let k = Math.min(smooth01(16, 120, lineD(ROAD, x, y)), smooth01(14, 100, lineD(TRAIL, x, y)), smooth01(10, 80, lineD(CHASM, x, y))); for (const q of QUIET) { const dx = x - q[0], dy = (y - q[1]) * 1.3; if (Math.abs(dx) < q[3] && Math.abs(dy) < q[3]) k = Math.min(k, smooth01(q[2], q[3], Math.hypot(dx, dy))); } return k; };
// rock towers strewn over the desert, never on a path
// ---------------------------------------------------------------- the Bell Curve Massif: one mountain in the shape of a bell, with a way up and a cave in the summit
// Everything is measured from the middle (MU9): a half width, b half depth in front, c half depth behind (nobody sees that side), h height.
// On the way (WAY9) the ground is as high as the mountain is there, so the path winds up in bends. A bend is given by its direction (90 = straight
// to the south) and how far out it lies (1 = foot, 0 = summit). Where the way is widest there is room to rest: LEDGE9 with Stoxel 13, and the summit.
const MU9 = { x: 4300, y: 1200, a: 900, b: 540, c: 340, h: 430 }, SIDE9 = [[3772, 1200, 340, 370, 285], [4842, 1210, 310, 340, 245]], side9 = q => q >= 1 ? 0 : (1 - q) ** 1.45, G9 = 14;
const at9 = (deg, E) => [MU9.x + Math.cos(deg / 180 * Math.PI) * E * MU9.a, MU9.y + Math.sin(deg / 180 * Math.PI) * E * MU9.b], bell9 = E => E >= 1 ? 0 : (Math.exp(-2.9 * E * E) - .055) / .945;
const massE = (x, y) => Math.hypot((x - MU9.x) / MU9.a, (y - MU9.y) / (y > MU9.y ? MU9.b : MU9.c)), LEDGE9 = at9(137, .57), SUMMIT9 = [MU9.x, 1264], MOUTH9 = 1212;
const WAY9 = (() => {
  const bends = [[97, 1.1], [94, 1], [84, .93], [68, .88], [54, .83], [47, .78], [52, .73], [70, .7], [90, .67], [110, .64], [126, .61], [137, .57], [128, .51], [110, .47], [90, .44], [70, .41], [54, .375], [48, .33], [54, .28], [60, .22], [68, .16]], p = [], c = curve([...bends.map(([d, E]) => [...at9(d, E), 26]), [...SUMMIT9, 26]]);
  for (let i = 1; i < c.length; i++) { const [a, b] = c[i - 1], [u, v] = c[i], n = Math.ceil(Math.hypot(u - a, v - b) / 7); for (let k = 0; k < n; k++) p.push([lerp(a, u, k / n), lerp(b, v, k / n), 26, 0]); }
  let top = 0; for (const q of p) q[3] = top = Math.max(top, bell9(massE(q[0], q[1])) * MU9.h);
  for (const [[x, y], r, flat] of [[LEDGE9, 68, 120], [SUMMIT9, 62, 72]]) { const m = p.reduce((a, q) => Math.hypot(q[0] - x, q[1] - y) < Math.hypot(a[0] - x, a[1] - y) ? q : a); p.big = m[3]; for (const q of p) if (Math.hypot(q[0] - x, q[1] - y) < flat) q[3] = m[3]; p.push([x, y, r, m[3], 1]); }
  const l = p.filter(q => !q[4]), s = l.map((_, i) => { let a = 0, n = 0; for (let k = -8; k <= 8; k++) if (l[i + k]) { a += l[i + k][3]; n++; } return a / n; }); l.forEach((q, i) => { q[3] = s[i]; }); return p;
})();
// how far a spot is from the edge of the way (below 0: on it) and how high the way is there; worked out once for every 4th point
const W9 = { x: 3480, y: 1130, w: 420, h: 180 }, way9 = (() => {
  const D = new Float32Array(W9.w * W9.h).fill(NaN), H = new Float32Array(W9.w * W9.h);
  const node = q => { const x = W9.x + q % W9.w * 4, y = W9.y + (q / W9.w | 0) * 4; let b = 1e9, e = 0; for (const p of WAY9) { const d = Math.hypot(p[0] - x, p[1] - y) - p[2]; if (d < b) { b = d; e = p[3]; } } D[q] = b; H[q] = e; };
  return (x, y) => { const u = (x - W9.x) / 4, v = (y - W9.y) / 4, i = Math.floor(u), j = Math.floor(v); way9.h = 0; if (i < 0 || j < 0 || i >= W9.w - 1 || j >= W9.h - 1) return 999; const q = j * W9.w + i, a = u - i, b = v - j; let d = 0, h = 0; for (const [k, s] of [[q, (1 - a) * (1 - b)], [q + 1, a * (1 - b)], [q + W9.w, (1 - a) * b], [q + W9.w + 1, a * b]]) { if (!(D[k] === D[k])) node(k); d += D[k] * s; h += H[k] * s; } way9.h = h; return d; };
})();
// the rock around the mouth of the cave: a steep front, and behind it the last bit of the summit with the great crystals
function horn9(x, y) { const Y = MOUTH9 - y; if (Y < 0 || Y > 130) return 0; const X = Math.abs(x - MU9.x), e = X / (118 + (noise(y * .05, 8) - .5) * 30) + (noise(x * .05 + 7, 3) - .5) * .22 * smooth01(26, 60, X); return e >= 1 ? 0 : 64 * (1 - e * e * e) + Math.min(Y, 60) * 1.35 * (1 - e) - Math.max(0, Y - 60) * 1.2; }
// how high the mountain stands above the plain; mass9.m: 16 rock, 17 the way
function mass9(x, y) {
  mass9.m = 0; if (x < 3380 || x > 5230 || y < 820 || y > 1810) return 0; const d = way9(x, y), e = way9.h, near9 = smooth01(4, 80, d); if (d < 0 && !(y <= MOUTH9 && Math.abs(x - MU9.x) < 90)) { mass9.m = 17; return e; }
  const E = massE(x, y) + (noise(x * .009 + 5, y * .012) - .5) * .17 * near9; let h = 0;
  if (E < 1) { const a = Math.atan2((y - MU9.y) * 1.6, x - MU9.x), c = Math.cos(a), s = Math.sin(a), f = 1 - Math.abs(noise(c * 4.6 + 9 + E * .5, s * 4.6 + 9) - .5) * 3.4, g = 1 - Math.abs(noise(c * 12 + 30, s * 12 + 30 + E * 2.2) - .5) * 3; h = bell9(E) * MU9.h + (f * 52 + g * 24 - 24) * smooth01(1, .7, E) * smooth01(.12, .4, E) * (.25 + .75 * near9); }
  // the two smaller summits beside it
  for (const [a, b, u, v, H] of SIDE9) { const X = (x - a) / u, Y = (y - b) / v, q = Math.hypot(X, Y) + (noise(x * .014 + a, y * .016) - .5) * .2; if (q < 1) { const an = Math.atan2(Y, X), k = side9(q) * H * (1 + (noise(Math.cos(an) * 3 + a, Math.sin(an) * 3 + 9) - .5) * .5 * smooth01(.03, .3, q)); h = Math.cbrt(Math.max(0, h) ** 3 + k ** 3); } }
  h = Math.max(0, h); const k = smooth01(15, 0, d); if (k) h = lerp(h, e, k); const q = horn9(x, y); if (q) h = Math.max(h, WAY9[WAY9.length - 1][3]) + q; if (h > 1.5 + noise(x * .05, y * .07) * 7) mass9.m = 16; return h;
}
// ---------------------------------------------------------------- the Confidence Interval Ridges
// Seven long ridges, each one an attempt to catch the truth: worked stone at both ends, a mark in the middle. The golden line from north to
// south is the truth. Six ridges cross it (there the path goes through a gap), the violet one misses it. [middle, y, half length, misses]
const TRUTH = { x: 760, a: 1226, b: 2292 }, RIDGE = [[712, 1330, 290], [806, 1470, 226], [690, 1610, 330], [852, 1750, 256], [1010, 1890, 172, 1], [812, 2030, 360], [704, 2170, 214]];
const atRidges = (x, y, m = 0) => x > 300 - m && x < 1240 + m && y > 1240 - m && y < 2240 + m;
function ridgeAt(x, y) {
  for (const r of RIDGE) { const Y = Math.abs(y - r[1]); if (Y > 34) continue; const X = Math.abs(x - r[0]), n = (noise(x * .06, y * .06 + r[1]) - .5) * 7; ridgeAt.r = r;
    if (Math.abs(X - r[2]) < 13 && Y < 30) { ridgeAt.cap = 1; return 64; } if (X < r[2] && Y + n < 14 && (r[3] || Math.abs(x - TRUTH.x) > 27)) { ridgeAt.cap = 0; return 42 + noise(x * .02, r[1]) * 9; } } return 0;
}
// ---------------------------------------------------------------- the Data Station: a paved yard with one long house
const YARD = { x: 1682, y: 2600, w: 186, d: 122 }, yardD = (x, y) => Math.max(Math.abs(x - YARD.x) - YARD.w, Math.abs(y - YARD.y) - YARD.d);
const POST9 = [{ x: 1626, y: 2540, w: 104, d: 30, h: 56 }, { x: 1572, y: 2534, w: 42, d: 22, h: 88 }], POST8 = [1712, 2652]; // the house, its tower, and where the Stoxel stands
// ---------------------------------------------------------------- Hypothesis Testing Hamlet: the first trial site of the Guild
// The question was whether a Stoxel can be solved at all. Fourteen attempts failed, the fifteenth worked: fifteen stones stand around the great scales.
// Everything is measured from the middle of the walls (HAM). hall: with the way down into the cellar (a room in land-outpost.js, HOMES)
const COURT = { X: 0, Y: 62, a: 146, b: 82 }, HALL9 = { X: 0, Y: -112, w: 122, d: 46 }, COT = { X: -262, Y: 72, w: 58, d: 34 }, BELFRY = { X: -262, Y: -122, w: 30, d: 22 }, TIER = { X: 222, Y: 48 }, FRONT9 = -58;
const TRIALS = Array.from({ length: 15 }, (_, i) => { const a = Math.PI / 2 + (i + 1) / 15 * TAU; return [Math.round(COURT.X + Math.cos(a) * 172), Math.round(COURT.Y + Math.sin(a) * 98)]; });
const mod9 = (v, n) => ((v % n) + n) % n;
function hamAt(X, Y, x, y) {
  const inn = (b, m = 0) => Math.abs(X - b.X) < b.w - m && Math.abs(Y - b.Y) < b.d - m; hamAt.k = '';
  if (Math.abs(X) < 36 && Y > -68 && Y < FRONT9) { hamAt.k = 'hall'; return 100 - Math.abs(X) * .7; }
  if (inn(HALL9)) { hamAt.k = 'hall'; const dy = Y - HALL9.Y, roof = X < -34 + (noise(3, y * .09) - .5) * 44, n = Math.max(0, noise(x * .035 + 4, dy > 0 ? 3 : 9) - .42) * 120; if (roof) { hamAt.k = 'hallroof'; return 72 + (HALL9.d - Math.abs(dy)) * .85; } if (!inn(HALL9, 9)) return Math.max(26, (dy > 0 ? 72 : 96) - n + (ih(Math.floor(x / 8), 6) > .5 ? 6 : 0)); hamAt.k = 'floor'; return noise(x * .1, y * .12) > .62 ? 12 : 2; }
  if (Math.abs(X - COT.X - 34) < 8 && Math.abs(Y - COT.Y + 6) < 7) { hamAt.k = 'stack'; return 92; } if (inn(COT)) { hamAt.k = 'cot'; return 42 + (COT.d - Math.abs(Y - COT.Y)) * .85; }
  if (inn(BELFRY)) { hamAt.k = 'belfry'; return 128 + (Math.floor((X + 400) / 9) & 1 && !inn(BELFRY, 6) ? 9 : 0) - (inn(BELFRY, 6) ? 8 : 0); }
  return 0;
}
const CRAG = (() => { const r = rng(4242), o = []; for (let t = 0; t < 900 && o.length < 84; t++) { const x = 60 + r() * 5150, y = 1240 + r() * 3130, w = 22 + r() * r() * 74; if (calm(x, y) < .95 || lineD(TRAIL, x, y) < w + 30 || lineD(ROAD, x, y) < w + 40 || TABLE0.some(c => Math.abs(x - c[0]) < c[2] + w + 60 && Math.abs(y - c[1]) < c[3] + w + 70) || o.some(c => Math.hypot(c[0] - x, c[1] - y) < c[2] + w + 24 && r() < .8)) continue; o.push([x, y, w, w * (.45 + r() * .3), 24 + w * (.5 + r() * .7), (r() - .5) * .3, 0]); } 
  // the two ways in from the Outpost: the old road in the south-west and a path further north
  // the road now ends at the foot of the Massif, where the way up begins; the crack starts beside the mountain, and the two trails lead around its foot
  ROAD = lines([curve([[2790, 3334, 62], [3270, 3064, 60], [3690, 2794, 54], [4200, 2584, 46], [4650, 2314, 40], [4770, 2070, 36], [4640, 1920, 33], [4420, 1866, 31], [4260, 1830, 29], [4222, 1785, 27], [4235, 1735, 25]])]);
  CHASM = lines([curve([[3500, 1520, 0], [3440, 1610, 24], [3340, 1740, 34], [3180, 1880, 28], [3040, 1930, 0]]), ...CHASM0.filter((_, i) => i !== 1)]);
  TRAIL0 = TRAIL0.map(l => l === TRAIL0[7] ? curve([[2880, 2360, 13], [3250, 2200, 14], [3570, 1894, 15], [3900, 1850, 14], [4230, 1836, 14]]) : l === TRAIL0[8] ? curve([[1250, 1900, 13], [1700, 1960, 13], [2150, 1700, 14], [2500, 1400, 14], [2860, 1420, 14], [3190, 1590, 14], [3400, 1770, 14], [3590, 1880, 14]]) : l === TRAIL0[10] ? curve([[4770, 2050, 13], [5000, 1830, 13], [5120, 1520, 13]]) : l);
  TRAIL = lines([...TRAIL0.map((l, i) => i === 1 ? curve([[1322, 3360, 12], [1346, 3392, 14], [1350, 3470, 16], [1350, 3560, 18], [1700, 3800, 18], [2300, 3700, 18], [2790, 3360, 20]]) : i === 3 ? curve([[1700, 3800, 15], [1950, 3200, 15], [1900, 2700, 15], [1650, 2250, 15], [1250, 1900, 15]]) : l),
    // the way along the golden line of the ridges, with a branch to the crossing in the east
    curve([[1250, 1900, 14], [1190, 1956, 14], [1000, 1962, 13], [780, 1960, 13]]), [[760, 1190, 19], [760, 2310, 19]], curve([[760, 2310, 17], [790, 2400, 13], [900, 2500, 12]]), curve([[3440, 2010, 12], [3488, 2120, 14], [3440, 2215, 12]]),
    curve([[-476, 3860, 36], [-236, 4050, 28], [20, 4250, 18]]), curve([[-876, 2700, 20], [-556, 2780, 20], [-256, 2960, 20], [4, 3180, 18], [204, 3390, 16], [430, 3600, 13]]),
    // the two ways to The Sunken Bell: from the camp along its northern edge, and from the road in the west
    curve([[4000, 3980, 14], [3700, 4050, 14], [3500, 4170, 14], [3300, 4238, 14], [3040, 4246, 14], [2860, 4270, 14], [2730, 4330, 16], [2694, 4306, 14]]), curve([[2300, 3700, 14], [2430, 3880, 14], [2560, 4090, 14], [2660, 4230, 14], [2708, 4318, 16]]),
    // the two ways out to Sampling Savanna: the southern trail runs on, and a path leads from the ramp over the high plateau
    ...NORTH ? [[[3300, 450, 18], [3080, 630, 18], [2700, 750, 18], [2350, 860, 18], [2290, 960, 18], [2430, 1070, 18], [2520, 1180, 18], [2540, 1300, 16], [2500, 1400, 16]], [[5620, 340, 18], [5670, 490, 18], [5600, 660, 18], [5480, 860, 18], [5420, 1060, 18], [5330, 1280, 18], [5120, 1520, 16]], [[900, 740, 18], [900, 920, 18], [850, 1080, 18], [760, 1190, 18]], [[-236, 540, 18], [-56, 660, 18], [300, 720, 18], [900, 740, 18], [1600, 760, 18], [2100, 800, 18], [2350, 860, 18]]].map(curve) : [], curve([[6580, 4330, 18], [6800, 4290, 18], [7000, 4160, 17], [7240, 3890, 17], [7480, 3600, 16], [7650, 3290, 17]]), /* along the foot of the escarpment, up the three stairs and over the high plateau */ curve([[5250, 3300, 18], [5380, 3420, 17], [5560, 3560, 17], [5780, 3650, 17], [5985, 3640, 17]]), [[5985, 3640, 17], [5985, 3570, 17]], [[5985, 3458, 15], [5985, 3270, 15]], curve([[5985, 3150, 15], [5900, 3080, 14], [5800, 3030, 13]]), [[5985, 3166, 15], [5985, 2955, 15]], /* to The Falling Stones */ curve([[4990, 1845, 13], [5080, 1930, 13], [5180, 2050, 13], [5300, 2092, 14], [5430, 2085, 14]]), curve([[5985, 2840, 16], [6110, 2822, 16], [6270, 2828, 16], [6400, 2802, 16], [6560, 2760, 16], [6800, 2680, 16], [7080, 2670, 16], [7356, 2700, 16]])]);
  for (const k in SCENE) QUIET.push([SCENE[k].x, SCENE[k].y, SCENE[k].a, SCENE[k].a * 1.7]);
  QUIET.push([MU9.x, 1360, 640, 900], [760, 1740, 560, 700], [YARD.x, YARD.y, 210, 300]);
  return o.filter(c => !(Math.abs(c[0] - PIT9.x) < PIT9.A + c[2] + 70 && c[1] > FRONT8 - c[3] - 110 && c[1] < PIT9.y + PIT9.B + c[3] + 60) && massE(c[0], c[1]) > 1.12 + c[2] / 400 && lineD(ROAD, c[0], c[1]) > c[2] + 34 && !atRidges(c[0], c[1], c[2] + 40) && yardD(c[0], c[1] - 30) > c[2] + 50 && Math.hypot(c[0] - TOWER.x, c[1] - TOWER.y) > 90 && lineD(TRAIL, c[0], c[1]) > c[2] + 30 && snailE(c[0], c[1]) > 1.62 + c[2] / 190 && !Object.values(SCENE).some(q => Math.hypot((c[0] - q.x) / (q.a + c[2] + 26), (c[1] - q.y) / (q.b + c[3] + 60)) < 1)); })();
const MESA = index([...TABLE, ...CRAG], c => [c[0] - c[2] - 70, c[1] - c[3] - 80, c[0] + c[2] + 70, c[1] + c[3] + 80]);
const escEdge = y => 5860 + 130 * Math.sin(y * .0026) + (noise(y * .006, 4) - .5) * 190;
// South of y = 2560 the high cliff fans out into three broad steps, each exactly as high as the others: one, two and three standard deviations.
// front: where a step ends in the south (its wall faces the viewer), from its western tip on; back: from the tip up to the cliff
const STEP9 = [
  { front: [[5440, 2960], [5520, 3170], [5640, 3330], [5800, 3440], [6000, 3520], [6300, 3580], [6800, 3630]], back: [[5440, 2960], [5530, 2770], [5700, 2640], [5930, 2520]] },
  { front: [[5620, 2830], [5690, 2980], [5800, 3110], [6000, 3225], [6300, 3290], [6800, 3340]], back: [[5620, 2830], [5710, 2690], [5940, 2520]] },
  { front: [[5790, 2700], [5850, 2800], [5990, 2910], [6200, 2975], [6800, 3040]], back: [[5790, 2700], [5950, 2520]] }], RISE9 = 57;
const along9 = (l, x) => { for (let i = 1; i < l.length; i++) if (x <= l[i][0]) return lerp(l[i - 1][1], l[i][1], (x - l[i - 1][0]) / (l[i][0] - l[i - 1][0])); return l[l.length - 1][1]; };
// how many steps up a spot is (0 to 3); stepAt.d: how far it is from the edge in front of it
function stepAt(x, y) {
  const wx = x + (noise(y * .02, 31) - .5) * 34, wy = y + (noise(x * .018, 32) - .5) * 38; let n = 0; stepAt.d = 0;
  for (const s of STEP9) { if (wx < s.front[0][0]) break; const f = along9(s.front, wx) - wy, b = wx < s.back[s.back.length - 1][0] ? wy - along9(s.back, wx) : 1e3; if (f < 0 || b < 0) break; n++; stepAt.d = Math.min(f, b); } return n;
}
function rawHeight(x, y) {
  let m = 0, h = 6 + fbm(x * .004, y * .006) * 20;
  const cm = calm(x, y);
  // low steps in the desert: steep in some places, gentle enough to walk up in others
  if (cm > 0) { const n = fbm(x * .0028 + 50, y * .004 + 50), g = noise(x * .004 + 9, y * .005), tw = lerp(.005, .085, smooth01(.38, .62, g)); for (const lv of [.5, .62]) { const k = smooth01(lv - tw, lv + tw, n); h += 27 * k * cm * smooth01(100, 210, Math.hypot(x - 4450, (y - 3930) * 1.3)); if (tw < .03 && k > .02 && k < .98 && cm > .35) m = 3; } }
  const camp = Math.hypot((x - CAMP.x) / 400, (y - CAMP.y) / 230), cl = 1 - smooth01(.88, 1.02, camp + (noise(x * .02, y * .027) - .5) * .16); h = lerp(h, 26, cl); if (cl > .35) m = 6;
  const vd = Math.hypot(x - MONO.x, (y - MONO.y) * 1.8) / MONO.r; h = lerp(h, 6, 1 - smooth01(.8, 1.25, vd)); if (vd < 1) m = 9;
  // bell-shaped mountains
  if (y < 1200) { let g = 0; for (const p of PEAK) g = Math.max(g, bump(x, y, p[0], p[1], p[2], p[3]) * p[4]);
    if (g > 3) { const rg = 1 - Math.abs(noise(x * .034 + y * .006, y * .03 + 8) * 2 - 1), r2 = 1 - Math.abs(noise(x * .09, y * .07 + 40) * 2 - 1), q = g * (.8 + rg * .24 + r2 * .1); h += q; if (q > 6 + noise(x * .03, y * .06) * 26) m = 2; }
    if (!NORTH && y < 885) { const far = (34 + 46 * noise(x * .012 + 3, 5) + 22 * noise(x * .04, 9)) * bump(0, y, 0, 800, 1, 26); if (far > g) { h = Math.max(h, 6 + far); m = 8; } } }
  for (const c of at(MESA, x, y)) {
    const dx = Math.abs(x - c[0]) - c[2] + (noise(x * .05, y * .05 + 20) - .5) * 26, dy = Math.abs(y - c[1] + (x - c[0]) * -.05) - c[3] + (noise(x * .07 + 9, 3) - .5) * 20, d = c[6] || c[2] > 100 ? Math.max(dx, dy) : (Math.hypot(dx + c[2], (dy + c[3]) * c[2] / c[3]) - c[2]) * .8;
    if (d < 40) { const top = c[4] + (x - c[0]) * c[5] + (noise(x * .03, y * .05) - .5) * 10, talus = 22 * Math.exp(-Math.max(d, 0) / 11); if (d < 0) { h = Math.max(h, 10 + top * smooth01(1, -4, d)); m = 3; } else if (talus > 3) { h += talus * (.6 + noise(x * .12, y * .12)); if (talus > 9) m = 3; } }
  }
  { const E = massE(x, y); if (E < 1.3 && m !== 9) { const k = smooth01(1.3, 1.04, E); h = lerp(h, G9, k); if (k > .5) m = 0; const q = mass9(x, y); if (q) { h += q; if (mass9.m) { rawHeight.m = mass9.m; return h; } } } }
  // the escarpment: rows of rock columns with broken plateaus on top
  if (x > 5160 && y > 1250) {
    const k = Math.floor(x / 15), v = Math.floor(y / 11), j = ih(k, 3), jv = ih(v, 11), edge = escEdge(y) + jv * 24;
    if (x > edge && y < 2560 && y > 1330 + j * 20) { h = 172 + lerp(ih(k, 7) * 30 - 6, 14 + noise(x * .02, y * .03) * 16, smooth01(0, 46, x - edge)); m = 5; }
    else if (y >= 2500 && y < 3700) { const n = stepAt(k * 15 + 7, y + j * 16); if (n) { h = 15 + RISE9 * n + lerp(ih(k, 7 + n) * 20 - 8, 3 + noise(x * .02, y * .03) * 8, smooth01(0, 40, stepAt.d)); m = 5; }
      else { const k9 = smooth01(5170, 5430, x) * smooth01(260, 120, y - along9(STEP9[0].front, x)) * smooth01(-160, -60, y - along9(STEP9[0].front, x)); if (k9 > 0) { h = lerp(h, 13 + fbm(x * .012, y * .016) * 6, k9); if (k9 > .4) m = 0; } } } // level ground at its foot, so that no dune hides the first wall
  }
  if (atRidges(x, y, 60)) { const e = smooth01(-60, 40, Math.min(x - 300, 1240 - x, y - 1240, 2240 - y)); h = lerp(h, 13 + fbm(x * .012, y * .016) * 5, e); if (e > .5) m = 0; const r = ridgeAt(x, y); if (r) { rawHeight.m = 13; return 14 + r; } }
  const yd = yardD(x, y); if (yd < 70) { h = lerp(16, h, smooth01(4, 70, yd)); if (yd < 40) m = 0; if (yd < 0) { m = 15; for (const b of POST9) if (Math.abs(x - b.x) < b.w && Math.abs(y - b.y) < b.d) { const rim = Math.abs(x - b.x) > b.w - 4 || Math.abs(y - b.y) > b.d - 4; h = Math.max(h, 16 + b.h + (rim ? 4 : 0)); m = 14; } if (m === 14) { rawHeight.m = m; return h; } } }
  { const E = snailE(x, y); if (E < 2) { h = lerp(lerp(18, 32, smooth01(.7, 1.5, E)), h, smooth01(1.45, 2, E)); if (E < 1.62) { m = 0; const q = snailRim(x, y); if (q > 0) { rawHeight.m = q > 5 ? 18 : 0; return h + q; } } } }
  { const k = sceneAt(x, y, 1.6); if (k) { const q = SCENE[k], E = sceneE(q, x, y); h = lerp(h, 14, smooth01(1.6, 1.08, E)); if (E < 1.3) m = 0; if (k === 'box' && boxWall(x - q.x, y - q.y)) { rawHeight.m = 19; return 38; } } }
  if (Math.abs(x - PIER9.x) < 60 && y > 2100 && y < 2236) { const d = pierD(x, y); if (d < 0) { rawHeight.m = 20; return lerp(13, h, smooth01(2212, 2232, y)); } }
  if (nearPit(x, y, 260)) { const v = pitAt(x, y, h); if (pitAt.m >= 0) { if (pitAt.m) { rawHeight.m = pitAt.m; return v; } h = v; m = 0; } }
  // small ruins
  for (const r of at(RUINS, x, y)) { const X = Math.abs(x - r[0]), Y = y - r[1], ay = Math.abs(Y); if (X < r[2] && ay < r[3]) { const wall = X > r[2] - 8 || ay > r[3] - 7; if (wall && !(Y > 0 && Math.abs(x - r[0] - 12) < 16)) { const w = 46 * (1 - Math.max(0, noise(x * .035 + r[4] * 5, y * .035) - .36) * 3) + (ih(Math.floor(x / 8), r[4]) > .5 ? 6 : 0); if (w > 5) { h = 12 + w; m = 4; } } else if (noise(x * .04, y * .055 + r[4]) > .5) m = 7; } }
  // the hamlet: outer wall with towers, what is left of two houses, and everything of hamAt inside
  const X = x - HAM.x, Y = y - HAM.y;
  if (Math.abs(X) < 390 && Math.abs(Y) < 250) {
    const ruin = (k, s) => ih(Math.floor((X + 400) / s), k), wall = (h0, k) => Math.max(0, h0 * (1 - Math.max(0, noise(x * .03 + k, y * .03) - .5) * 3.6) + (ruin(k, 8) > .5 ? 6 : 0)), inBox = (a, b, w, d) => Math.abs(X - a) < w && Math.abs(Y - b) < d; let w = 0;
    if (Math.abs(Math.abs(Y) - HAM.h) < 7 && Math.abs(X) < HAM.w && !(Y > 0 && Math.abs(X - 150) < 27)) w = wall(Y > 0 ? 40 : 54, Y > 0 ? 3 : 8);
    if (Math.abs(Math.abs(X) - HAM.w) < 9 && Math.abs(Y) < HAM.h) w = Math.max(0, 46 * (1 - Math.max(0, noise(x * .03, y * .03 + 30) - .48) * 3.5) + (ih(Math.floor(y / 8), 5) > .5 ? 6 : 0));
    for (const [a, b, r, t] of [[-340, -200, 23, 108], [340, -200, 23, 78], [-340, 200, 23, 84], [340, 200, 23, 60], [112, 200, 14, 78], [188, 200, 14, 70], [0, -200, 0, 70]]) if (inBox(a, b, r, r * .8)) w = Math.max(w, t + (Math.floor((X - a + 50) / 5) & 1 ? 7 : 0) - (ruin(a, 6) > .7 ? 14 : 0));
    for (const [a, b, u, d] of [[246, -122, 42, 28], [262, 150, 34, 24]]) if (inBox(a, b, u, d) && !inBox(a, b, u - 7, d - 6) && !(Y > b && Math.abs(X - a - 6) < 11)) w = Math.max(w, 24 + ruin(a, 6) * 18);
    const q = hamAt(X, Y, x, y); if (q) { rawHeight.m = 12; return 12 + q; }
    if (w > 5) { h = 12 + w; m = 4; } else if (Math.hypot((X - COURT.X) / COURT.a, (Y - COURT.Y) / COURT.b) < 1.45) { h = 12; m = 0; } else if (Math.abs(X) < HAM.w && Math.abs(Y) < HAM.h) { h = lerp(h, 12, .8); if (noise(x * .03, y * .045 + 70) > .58) m = 7; }
  }
  // deep cracks with violet light; paths cross them on natural bridges
  const cd = lineD(CHASM, x, y); if (cd < 14) { const e = cd + (noise(x * .045, y * .06) - .5) * 24; if (e < 0) { const b = Math.min(lineD(ROAD, x, y), lineD(TRAIL, x, y)) + (noise(x * .09, y * .09) - .5) * 6; if (b > 6) { h = Math.min(h, 12) - 74 * smooth01(0, -5, e) * smooth01(6, 9, b); m = 11; } } }
  rawHeight.m = m; return h;
}
for (const [i, X] of [[0, 5985], [1, 5985], [2, 5985]]) { const f = along9(STEP9[i].front, X); RAMP.push([X, f + 62, X, f - 62, 42]); }
for (const r of RAMP) { r[5] = rawHeight(r[0], r[1]); r[6] = rawHeight(r[2], r[3]); }
const STAIRS = 13;
function heightAt(x, y) {
  for (const r of RAMP) { const dx = r[2] - r[0], dy = r[3] - r[1], l = Math.hypot(dx, dy), t = ((x - r[0]) * dx + (y - r[1]) * dy) / (l * l), s = Math.abs((x - r[0]) * dy - (y - r[1]) * dx) / l; if (t > 0 && t < 1 && s < r[4] + 11) { /* stairs of cut stone with a low wall on both sides */ const e = lerp(r[5], r[6], t); heightAt.m = 10; return s > r[4] ? e + 13 : e; /* even ground; the treads are painted on (paint), so nobody trips */ } }
  const h = rawHeight(x, y); heightAt.m = rawHeight.m; return h;
}
// ---------------------------------------------------------------- colouring
const seam = (x, y, s) => Math.abs(noise(x * .021 * s + 31, y * .024 * s + 17) - .5 + (noise(x * .1, y * .1) - .5) * .12);
function moving(x, y, t) { const vx = x - MONO.x, vy = (y - MONO.y) * 1.8, r = Math.hypot(vx, vy) / MONO.r, n = noise(vx * .034 + 20, vy * .034 + 20), bb = bay(x, y); if (r + (n - .5) * .22 + bb * .1 >= .94) return 0; const v = .5 + .5 * Math.sin(Math.atan2(vy, vx) * 3 + Math.log(r + .06) * 6.5 + t * 2.1), k = clamp(Math.floor((v * .62 + n * .28 + (.5 - r) * .34 + bb * .1) * 7), 0, 6); moving.k = k; return K.hole[k]; }
// every region has its own ground: 0 golden sand, 1 grey ash (dead woods, mountain foot, corruption), 2 red clay
const woods = (x, y) => noise(x * .0022 + 80, y * .0028 + 10) + .17 * bump(x, y, 700, 3000, 520, 420) - (Math.abs(x - HAM.x) < HAM.w && Math.abs(y - HAM.y) < HAM.h + 60 ? .4 : 0) - .3 * bump(x, y, CAMP.x, CAMP.y, 700, 420) - .25 * bump(x, y, 3570, 1900, 500, 400);
const zone = (x, y) => { const j = (bay(x, y) - .5) * .05 + (noise(x * .05, y * .07) - .5) * .1; if (massE(x, y) + j * 1.5 + (noise(x * .006, 3) - .5) * .3 < 1.12 || woods(x, y) + j > .66 || rot(x, y) + j * 3 > .62 || y - 1240 + j * 900 + (noise(x * .006, 3) - .5) * 160 < 0) return 1; return noise(x * .0016 + 33, y * .0021 + 5) + j > .57 ? 2 : 0; };
function paint(x, y, row, face, slope, h, m, dx, dy) {
  const up = y - row;
  const l = Math.hypot(dx, dy, 1), li = (dx * .55 + .72 - dy * .5) / l, dit = (bay(x, row) + .0) * .09, bad = rot(x, y); let ramp = K.sand, s = .52 + (li - .72) * .75; out.e = 0;
  const pick = (r, v) => r[clamp(Math.floor((v + dit) * r.length), 0, r.length - 1)];
  if (m === 9) return moving(x, y, 0) || K.sand[2];
  if (m === 19) { const fine = (noise(x * .3, (face ? row : y) * .4) - .5) * .16, up = y - row - 14; return face ? pick(K.road, .56 + bricks(x, up, 13, 8) + (li - .72) * .3 + fine - (up < 4 ? .14 : 0)) : pick(K.road, .84 + fine); }
  if (m > 20) return paintPit(x, y, row, face, h, m, li, pick);
  if (m === 20) return paintPier(x, y, row, face, li, pick);
  if (m === 12) return paintHam(x, y, row, face, li, pick); if (m === 13) return paintRidge(x, y, row, face, li, pick); if (m === 18) return paintRim(x, y, row, face, li, pick); if (m > 15) return paintMass(x, y, row, face, h, m, li, pick); if (m > 13) return paintPost(x, y, row, face, m, li, pick);
  if (m === 2 || m === 8) {
    // mountain rock: gullies, warm light on the left, dark at the foot
    if (m === 8) return mixc(pick(K.rock, .5 + (li - .5) * .4 + (noise(x * .08 + row * .05, row * .05) - .5) * .5), hex('#6a5a80'), .55);
    let P = PEAK[0], b = 0; for (const p of PEAK) { const v = bump(x, y, p[0], p[1], p[2], p[3]) * p[4]; if (v > b) { b = v; P = p; } }
    // u stays the same from the summit to the foot, so spurs and gullies run downhill and fan out
    const t = clamp((row - P[1] + P[4]) / P[4], 0, 1.3), wide = P[2] * (t * .95 + .42), wob = ((noise(x * .02 + 5, row * .03) - .5) * 26 + (noise(x * .07, row * .09) - .5) * 9) * (.15 + t * .85);
    const rel = dx => { const u = (x - P[0] + wob + dx) / wide, a = noise(u * 2.6 + P[0], t * .7 + 4), b = noise(u * 6.5 + 40 + P[0], t * 2.2), c = noise(u * 17 + 9, t * 7); rel.a = a; return Math.abs(a - .5) * 2.5 + Math.abs(b - .5) * .8 + c * .2; };
    const L = rel(-2.2), a0 = rel.a, R2 = rel(2.2), a1 = rel.a, mid = rel(0), v = Math.abs(rel.a - .5) / (Math.abs(a1 - a0) / 4.4 + .0012); s = .4 + (R2 - L) * 2.1 + (mid - .55) * .34 + (noise(x * .22, row * .2) - .5) * .3 + (noise(x * .09, row * .06) - .5) * .22 - Math.max(0, t - .8) * .35;
    if (v < 1.7 && t > .22 && noise(x * .03 + 70, row * .025) > .47) { out.e = 2; return K.vio[v < .8 ? 3 : 1]; } if (v < 3 && t > .22) return K.rock[0];
    return pick(R2 > L - .03 && noise(x * .022, row * .022 + 60) + (R2 - L) > .5 ? K.tan : K.rock, s);
  }
  if (m === 11) {
    // inside a crack: rock walls that end in violet light
    const deep = clamp(-up / 58, 0, 1) + (noise(x * .1, up * .08) - .5) * .5; if (deep > .72) { out.e = 1; return K.hole[clamp(Math.floor(2 + (deep - .72) * 9 + noise(x * .07, y * .1) * 2 + bay(x, row) * .6), 2, 6)]; }
    return pick(noise(x * .03, 8) > .6 ? K.tan : K.slate, .72 - deep * .62 + (noise(x * .22, up * .05) - .5) * .4 + (noise(x * .04, up * .2) - .5) * .2);
  }
  if (m === 10) { // the stairs: pale treads, dark risers, and a low wall on both sides
    const r = RAMP.find(r => Math.abs(x - r[0]) < r[4] + 12 && y >= r[3] - 1 && y <= r[1] + 1) || RAMP[0], fine = (noise(x * .3, (face ? row : y) * .4) - .5) * .14, s = Math.abs(x - r[0]); if (s > r[4]) return pick(K.road, face ? .4 + bricks(x, up, 13, 7) + fine : s > r[4] + 9.5 || s < r[4] + 1.4 ? .42 : (mod9(y, 21) < 1.3 ? .5 : .8 + (ih(Math.floor(y / 21), x > r[0] ? 1 : 2) - .5) * .16) + fine);
    const t = (r[1] - y) / (r[1] - r[3]) * STAIRS, q = Math.floor(t), f = t - q; return pick(K.road, (face || f < .2 ? .36 : f < .32 ? .82 : mod9(x - r[0] + (q & 1) * 11, 22) < 1.2 ? .4 : .62 + (ih(Math.floor((x - r[0] + (q & 1) * 11) / 22), q + 50) - .5) * .24) - smooth01(30, 42, s) * .16 + fine); }
  if (m === 3) {
    if (!face) { const e = fbm(x * .03, y * .045), p = plates(x + noise(x * .07, y * .07) * 12, y * 1.4, 30); return pick(e > .54 ? K.rock : K.tan, p < 1.3 ? .2 : .56 + (plates.id - .5) * .2 + (li - .72) * .5 + (noise(x * .3, y * .4) - .5) * .2); }
    let g = .5 + (noise(x * .16, up * .02 + 5) - .5) * .75 + (noise(x * .02, up * .14) - .5) * .4 - (up < 14 ? .14 : 0) + (h - up < 4 ? .2 : 0);
    for (const [bx, bu, d, hh, c] of CARVE) if (Math.abs(x - bx) < 20 && Math.abs(y - c[1] - c[3]) < 60) { const u = (x - bx) * d, v = up - bu; if (u >= 0 && u < 17 && v > -hh && v < hh && (u < 5 || Math.abs(v) > hh - 6)) return K.road[u < 1 || v > hh - 1 ? 1 : u > 3 && u < 5 ? 3 : 5]; }
    if (bad > .22 && seam(x, up, 2) < .013) { out.e = 2; return K.vio[seam(x, up, 2) < .006 ? 3 : 1]; }
    return pick(K.tan, g);
  }
  if (m === 5) {
    if (!face && lineD(TRAIL, x, y) + (noise(x * .05, y * .07 + 50) - .5) * 8 < 0) return pick(K.trail, .5 + (li - .72) * .8 + (noise(x * .35, y * .5) - .5) * .2); // the path over the high plateau
    // the first step is warm and sandy, the second one grey, the high plateau dark
    const k = ((x % 15) + 15) % 15; if (!face) { const p = plates(x + noise(x * .06, y * .06) * 14, y * 1.4, 46), tn = noise(x * .006, y * .008) + (plates.id - .5) * .3 + (bay(x, y) - .5) * .12 + (y > 2500 && h < 190 && x > 5380 ? h < 105 ? .4 : h < 162 ? .12 : 0 : 0); return pick(tn > .68 ? K.tan : tn > .4 ? K.rock : K.slate, p < 1.4 ? .16 : .54 + (plates.id - .5) * .2 + (li - .72) * .7 + (fbm(x * .05, y * .07) - .5) * .5); }
    if (seam(x, up, 1.7) < .011 && up < 150) { out.e = 2; return K.vio[seam(x, up, 1.7) < .006 ? 3 : 1]; }
    return pick(noise(Math.floor(x / 15) * .7, 4) > .62 ? K.tan : K.slate, .72 - k * .034 + (noise(x * .3, up * .05) - .5) * .3 - (up < 16 ? .12 : 0) + (h - up < 3 ? .2 : 0) + (k < 1 ? -.35 : 0));
  }
  if (m === 4) {
    if (!face) return pick(K.brick, .9 + (noise(x * .3, y * .3) - .5) * .4);
    const r = Math.floor(up / 6), u = x + (r & 1) * 5, X = x - HAM.x, Y = y - HAM.y, gap = up % 6 < 1 || u % 10 < 1;
    return pick(K.brick, (gap ? .2 : .58 + (ih(Math.floor(u / 10), r) - .5) * .34) - (up < 20 ? .08 : 0) + (noise(x * .05, up * .06) - .5) * .3);
  }
  if (m === 0) { const k = sceneAt(x, y, 1.12), c = k && paintScene(k, x, y, li, pick); if (c) return c; }
  // the golden line of the ridges, and the court of the hamlet
  if (m === 0 && y > TRUTH.a && y < TRUTH.b && Math.abs(x - TRUTH.x) < 24) { const d = Math.abs(x - TRUTH.x), b = mod9(y, 34); if (d < 2.4) { out.e = 2; return K.gold[d < 1 ? 2 : 1]; } if (d < 4) return K.road[1]; if (d < 17 + noise(3, y * .1) * 6) return pick(K.road, b < 1.4 || Math.abs(d - 11) < .8 ? .34 : .74 + (ih(Math.floor(y / 34), x > TRUTH.x ? 1 : 2) - .5) * .2 + (li - .72) * .6 + (noise(x * .3, y * .4) - .5) * .12); }
  if (m === 0 || m === 7) { const X = x - HAM.x - COURT.X, Y = y - HAM.y - COURT.Y, e = Math.hypot(X / COURT.a, Y / COURT.b); if (e < 1.02) {
    // a round floor of pale slabs; from each of the fifteen stones a line runs to the scales, and only the last one is golden
    const an = mod9(Math.atan2(Y / COURT.b, X / COURT.a) - Math.PI / 2, TAU) / TAU * 15, i = Math.round(an) % 15, off = Math.abs(an - Math.round(an)) / 15 * TAU * e * 110; if (e > .97) return pick(K.road, .3); if (Math.abs(e - .9) < .012 || Math.abs(e - .36) < .016) return pick(K.gold, .1);
    if (e > .38 && e < .88 && off < 1.5) { if (!i) { out.e = 2; return K.gold[1]; } return K.road[1]; } const r = Math.floor(e * 7), a9 = Math.atan2(Y / COURT.b, X / COURT.a) / TAU * (6 + r * 6) + r * .37, gap = mod9(e * 7, 1) < .09 || mod9(a9, 1) < .035 + .02 / (e + .2); if (noise(x * .05 + 20, y * .07) > .8) return pick(K.clay, .5 + (li - .72)); return pick(K.road, (gap ? .3 : .66 + (ih(Math.floor(a9) + 60, r) - .5) * .2) + (noise(x * .3, y * .4) - .5) * .12); } }
  // open ground
  const zn = zone(x, y), G = zn === 1 ? K.ash : zn === 2 ? K.clay : K.sand, n = fbm(x * .02, y * .03), fine = (noise(x * .35, y * .5) - .5) * .12, wx = x + noise(x * .04, y * .05) * 16, wy = y * 1.35 + noise(x * .04 + 9, y * .05) * 16, e = plates(wx, wy, 40), id = plates.id;
  s = .57 + (li - .72) * .85 + (n - .5) * .62 + fine;
  const rd = lineD(ROAD, x, y), wear = (noise(x * .05, y * .07 + 50) - .5) * 16;
  if (rd + wear < 0) { const p = plates(x + noise(x * .1, y * .1) * 4, y * 1.5, 17); if (plates.id > .1 + smooth01(-12, 0, rd + wear) * .5) { if (bad > .55 && p < 1.4 && noise(x * .03, y * .03) > .5) { out.e = 2; return K.vio[2]; } return pick(K.road, p < 1.5 ? .18 : .66 + (plates.id - .5) * .34 + (li - .72) * .6 + fine); } s += .06; }
  const td = lineD(TRAIL, x, y);
  if (slope < 4 && bad > .36 && e < (bad - .3) * 5.2 && noise(x * .017, y * .02 + 60) > .36) { if (e < (bad - .42) * 3) { out.e = 2; return K.vio[e < .5 ? 3 : e < 1.2 ? 2 : 1]; } return K.hole[1]; }
  if (m === 0 && Math.abs(x - HAM.x) < HAM.w && Math.abs(y - HAM.y) < HAM.h) s -= .13;
  // the slime of the Snail: a wet track from the path to where it sleeps, and puddles that never dried
  if (m === 0 && x > 3300 && x < 4240 && y > 1980 && y < 2620) { const E = snailE(x, y), q = lineD(SLIME9, x, y) + (noise(x * .06 + 3, y * .08) - .5) * 15, pool = E < .93 ? noise(x * .012 + 40 + noise(x * .02, y * .03 + 50) * 1.1, y * .019 + 7 + noise(x * .02 + 70, y * .03) * 1.1) + noise(x * .06, y * .08) * .1 : 0, k = Math.max(smooth01(3, -5, q), smooth01(.7, .725, pool));
    if (k > .03 && k > bay(x, y) * .9 + .05) { const wet = noise(x * .07 + 60, y * .13 + 4), hem = k < .9; return pick(K.slime, (hem ? .3 : .52) + (li - .72) * .7 + (wet > .68 ? .3 : wet > .6 ? .16 : 0) + (n - .5) * .3); } if (E < 1.5) s -= .07 * smooth01(1.5, .9, E); }
  if (td + wear * .5 < 0 && m !== 6) return pick(K.trail, .62 + (li - .72) * .8 + (n - .5) * .4 + fine);
  if (chalkAt(x, y)) return G[1];
  if (m === 6) {
    // the camp: bare slabs where the wind blows, sand and trodden earth over the rest, soot, and one glowing crack
    const cr = lineD(CLEFT, x, y) + (noise(x * .11, y * .14) - .5) * 5; if (cr < -2.4) { out.e = 2; return K.vio[cr < -4.6 ? 3 : cr < -3.4 ? 2 : 1]; } if (cr < .6) return K.hole[1];
    let soot = 0; for (const b of BURN) soot = Math.max(soot, 1 - Math.hypot((x - b[0]) / b[2], (y - b[1]) / b[3]) + (noise(x * .08, y * .1) - .5) * .6); if (soot > .28 + bay(x, y) * .14) return pick(K.ash, .14 + (1 - soot) * .3 + fine);
    const in0 = 1 - Math.hypot((x - CAMP.x) / 330, (y - CAMP.y) / 185), drift = noise(x * .011 + 5, y * .017 + 9) + in0 * .3 + (noise(x * .07, y * .1) - .5) * .16 + (bay(x, y) - .5) * .05; if (drift > .56) return pick(drift > .74 ? K.trail : K.sand, .4 + (li - .72) * .8 + (n - .5) * .55 + fine * 1.3);
    const p = plates(x, y * 1.4, 34); return pick(K.slate, p < 1.2 ? .16 : .6 + (plates.id - .5) * .24 + (li - .72) * .9 + fine * 1.4 + (n - .5) * .3);
  }
  if (m === 7) { const p = plates(x, y * 1.4, 13); return pick(K.slate, p < 1.4 ? .2 : .62 + (plates.id - .5) * .3 + fine); }
  if (noise(x * .009 + 7, y * .012 + 3) > .44 && slope < 4 && e < .95) return pick(G, s - .3);
  if (bad > .3) s -= (bad - .3) * .42;
  if (!NORTH && y < 960) s -= (960 - y) * .002;
  return pick(G, s + (id - .5) * .07);
}
// how high things can reach up here: this much land south of a square has to be looked at too
function tallest(X0, R0) { const D = Math.abs(X0 + 128 - MU9.x); if (D < 1080 && R0 > 200 && R0 < 1760) return D < 300 ? 620 : D < 780 ? 480 : 310; let t = X0 > 5000 || R0 < 1250; for (const c of TABLE) if (Math.abs(X0 + 128 - c[0]) < c[2] + 190 && R0 < c[1] + 220 && R0 + CS > c[1] - 480) t = true; if (Math.abs(X0 + 128 - HAM.x) < 560 && Math.abs(R0 + 128 - HAM.y) < 700) t = true; return t ? 270 : 165; }
const MOVES = new Set([9]); // the vortex
// ---------------------------------------------------------------- the ridges, the Data Station and the houses of the hamlet, seen close up
const bricks = (x, up, w = 13, h = 8) => { const r = Math.floor(up / h), u = x + (r & 1) * w * .5; return mod9(up, h) < 1 || mod9(u, w) < 1 ? -.2 : (ih(Math.floor(u / w) + 90, r + 40) - .5) * .2; }, bow = (X, w, up, hi) => Math.abs(X) < w && up >= 0 && up < hi - (w - Math.sqrt(Math.max(0, w * w - X * X)));
const glowing = (r, i, e = 1) => { out.e = e; return r[clamp(Math.floor(i), 0, r.length - 1)]; };
function paintRidge(x, y, row, face, li, pick) {
  ridgeAt(x, y); const r = ridgeAt.r, cap = ridgeAt.cap, up = y - row - 14, fine = (noise(x * .3, (face ? up : y) * .4) - .5) * .16;
  if (cap) return !face ? pick(r[3] ? K.slate : K.road, (Math.abs(Math.abs(x - r[0]) - r[2]) > 9 || Math.abs(y - r[1]) > 26 ? .5 : .84) + fine) : pick(r[3] ? K.slate : K.road, (up > 56 ? .86 : up > 53 ? .3 : .6 + bricks(x, up, 13, 9)) + (li - .72) * .3 + fine - (up < 5 ? .14 : 0));
  if (r[3] && seam(x, face ? up * 1.3 : y, 2.4) < .016) { out.e = 2; return K.vio[seam(x, face ? up * 1.3 : y, 2.4) < .008 ? 3 : 1]; }
  if (!face) { const e = Math.abs(y - r[1]); return pick(r[3] ? K.slate : K.tan, .74 - (e > 9 ? .16 : 0) + (li - .72) * .4 + (plates(x, y * 1.4, 22) < 1.2 ? -.2 : (plates.id - .5) * .16) + fine); }
  return pick(r[3] ? K.slate : K.tan, .5 + (noise(x * .012, up * .24) - .5) * .7 + (noise(x * .2, up * .04) - .5) * .34 + (up > 38 ? .1 : 0) - (up < 7 ? .16 : 0) + fine);
}
// the rim of the Snail's Hollow: ribs like on an old shell, darker towards the ground
function paintRim(x, y, row, face, li, pick) {
  snailRim(x, y); const f = snailRim.f * 74, rib = mod9(f, 1), fine = (noise(x * .3, (face ? row : y) * .4) - .5) * .16, band = noise(Math.floor(f) * .7, 5); if (face) return pick(K.shell, .5 + (rib < .16 ? -.24 : rib < .3 ? .12 : 0) + (band - .5) * .3 + (li - .72) * .3 + fine);
  return pick(K.shell, .72 + (rib < .14 ? -.22 : 0) + (band - .5) * .24 + (li - .72) * .8 + fine);
}
function paintPost(x, y, row, face, m, li, pick) {
  const fine = (noise(x * .3, y * .4) - .5) * .1;
  if (m === 15) { // the yard: square slabs, and cables that lead from the Stoxel to the house and to the mast
    const e = yardD(x, y), [a, b] = POST8; if (e > -5) return pick(K.metal, e > -1.5 ? .3 : .62 + fine);
    const c1 = y > 2560 && y < b && Math.abs(x - a - Math.sin(y * .09) * 4), c2 = x > a && x < MAST[0] && Math.abs(y - lerp(b, MAST[1] + 6, smooth01(a, MAST[0], x))); for (const [c, s] of [[c1, y], [c2, x]]) if (c !== false && c < 2.2) return c < 1.2 && mod9(s, 17) < 5 ? glowing(K.teal, 2, 2) : K.metal[0];
    const s = noise(x * .015 + 6, y * .02) * .7 + noise(x * .08, y * .1) * .3; if (s > .66) return pick(K.sand, .55 + fine * 2 + (li - .72)); const g = mod9(x, 34) < 1.2 || mod9(y, 24) < 1.2; return pick(K.slate, (g ? .26 : .7 + (ih(Math.floor(x / 34), Math.floor(y / 24)) - .5) * .16) + fine);
  }
  const b = POST9.find(q => Math.abs(x - q.x) < q.w && Math.abs(y - q.y) < q.d && (q !== POST9[0] || !(Math.abs(x - POST9[1].x) < POST9[1].w && Math.abs(y - POST9[1].y) < POST9[1].d))) || POST9[0], X = x - b.x, up = y - row - 16, a = Math.abs(X);
  if (!face) return pick(K.metal, a > b.w - 4 || Math.abs(y - b.y) > b.d - 4 ? .84 + fine : .5 + (mod9(x, 26) < 1 || mod9(y, 20) < 1 ? -.16 : 0) + fine);
  if (b === POST9[1]) { const U = up - 60; for (const q of [-24, 0, 24]) if (Math.abs(X - q) < 8 && U > 2 && U < 19) return Math.abs(X - q) > 6.6 || U < 3.4 || U > 17.6 ? K.metal[4] : glowing(K.lamp, 1 + (U > 10 ? 1 : 0)); return up > 86 ? pick(K.metal, .9) : pick(K.metal, .56 + bricks(x, up, 21, 13) * .8 + (li - .72) * .3 + fine); }
  if (up > b.h - 1) return pick(K.metal, .9); if (up > b.h - 5) return pick(K.gold, .1); if (a > b.w - 5) return pick(K.metal, .74 + fine);
  // two great reels of tape, a wall of small lamps, the door
  for (const q of [-76, -36]) { const d = Math.hypot(X - q, up - 28), an = Math.atan2(up - 28, X - q); if (d < 17.5) return d > 15.6 ? K.metal[5] : d < 3 ? K.metal[1] : d < 5 ? K.metal[5] : d < 13 && mod9(an * 3 / TAU + q, 1) < .3 ? K.metal[1] : pick(K.wood, .3 + (mod9(d, 2.6) < 1 ? .2 : 0)); if (Math.abs(X - q) < 19.5 && Math.abs(up - 28) < 20) return pick(K.metal, .26 + fine); }
  if (Math.abs(up - 46.5) < 1 && X > -76 && X < -36) return K.wood[1];
  { const u = X - 4, v = up - 11; if (Math.abs(u) < 17 && v > 0 && v < 36) { if (Math.abs(u) > 15 || v < 1.6 || v > 34.4) return K.metal[5]; const i = Math.floor((u + 15) / 5), j = Math.floor(v / 5), k = ih(i + 7, j + 3); return mod9(u + 15, 5) > 1 && mod9(v, 5) > 1.4 && mod9(v, 5) < 4.6 ? k > .5 ? glowing(k > .84 ? K.lamp : K.teal, 2) : K.teal[0] : K.metal[0]; } }
  { const u = X - 50; if (Math.abs(u) < 14 && up < 37) return Math.abs(u) > 11.6 || up > 34.6 ? pick(K.metal, .86) : Math.abs(u) < .8 ? K.metal[0] : up > 20 && up < 30 && Math.abs(u) > 3 && Math.abs(u) < 9 ? glowing(K.lamp, 2) : pick(K.metal, .34 + fine); if (Math.abs(u) < 5 && up > 40 && up < 45) return glowing(K.lamp, 3); }
  if (Math.abs(X - 84) < 11 && up > 14 && up < 38) return Math.abs(X - 84) > 9 || up < 16 || up > 36 || Math.abs(X - 84) < .8 ? K.metal[4] : glowing(K.lamp, up > 26 ? 2 : 1);
  return pick(K.metal, .5 + bricks(x, up, 24, 14) * .7 + (li - .72) * .3 + fine - (up < 5 ? .12 : 0));
}
// the Massif: spurs and gullies run from the summit to the foot and fan out, with violet cracks in between; the way up is paved like the road below
function paintMass(x, y, row, face, h, m, li, pick) {
  const fine = (noise(x * .35, (face ? row : y) * .5) - .5) * .14, X = x - MU9.x;
  if (m === 17 && !face) {
    const d = way9(x, y), p = plates(x + noise(x * .1, y * .1) * 4, y * 1.5, 16), rim = d + (noise(x * .07, y * .09) - .5) * 9 > -6; if (rim) return pick(K.rock, .62 + (li - .72) * .5 + fine); if (plates.id < .16) return pick(K.trail, .6 + (li - .72) * .7 + fine);
    return pick(K.road, p < 1.5 ? .24 : .68 + (plates.id - .5) * .26 + (li - .72) * .6 + fine);
  }
  if (m === 17) return pick(K.road, .42 + (mod9(row, 6) < 1.5 ? .3 : 0) + fine); // steps where the way is steep
  // the mouth of the cave
  if (face && y > MOUTH9 - 3 && Math.abs(X) < 34) { const up = y - row - G9 - WAY9[WAY9.length - 1][3]; if (bow(X, 20, up, 46)) { const g = up / 46 + Math.abs(X) / 40; return g < .5 + bay(x, row) * .3 ? glowing(K.vio, 1.9 - g * 2.4, 2) : K.hole[g > .95 ? 0 : 1]; } if (bow(X, 27, up, 54)) return pick(K.rock, .84 - Math.abs(X) * .008 + (mod9(Math.atan2(up - 26, X) * 4, 1) < .12 ? -.4 : 0) + fine); }
  let cx = MU9.x, r0 = 660, r1 = 1720, W0 = MU9.a, b = bell9(massE(x, y)) * MU9.h; for (const [a, q, u, v, H] of SIDE9) { const k = side9(Math.hypot((x - a) / u, (y - q) / v)) * H; if (k > b) { b = k; cx = a; r0 = q - H - 20; r1 = q + v; W0 = u; } }
  const t = clamp((row - r0) / (r1 - r0), 0, 1.2), Q = Math.sqrt(W0 / MU9.a), wide = W0 * (t * .9 + .16), wob = ((noise(x * .02 + 5, row * .02) - .5) * 30 + (noise(x * .07, row * .06) - .5) * 9) * (.2 + t);
  const rel = d => { const u = (x - cx + wob + d) / wide, a = noise(u * 3.6 * Q + cx, t * .3 + 4), c = noise(u * 9 * Q + 40 + cx, t * 2.4), e = noise(u * 24 * Q + 9, t * 14); rel.u = u; rel.a = a; return Math.abs(a - .5) * 2.5 + Math.abs(c - .5) * .9 + e * .22; };
  const L = rel(-2.2), a0 = rel.a, R2 = rel(2.2), a1 = rel.a, mid = rel(0), v = Math.abs(rel.a - .5) / (Math.abs(a1 - a0) / 4.4 + .0012), on = m === 16 ? way9(x, y) : 99;
  const s = .47 + (li - .72) * (face ? .3 : .62) + (R2 - L) * 1.5 * smooth01(-.05, W0 < 500 ? .5 : .2, t) + (mid - .55) * .26 + (noise(x * .22, row * .2) - .5) * .24 + (noise(x * .05, row * .16) - .5) * .2 - (face && y - row < G9 + 12 ? .12 : 0) - Math.max(0, t - .86) * .5;
  if (on > 12 && v < 1.6 && t > .12 && noise(x * .012 + 70, row * .011) > .52) { out.e = 2; return K.vio[v < .8 ? 3 : 1]; } if (on > 12 && v < 2.8 && t > .12) return K.rock[1];
  return pick(noise(rel.u * 7 * Q + 90 + cx, t * 1.3) * .55 + (li - .62) * .5 + (R2 - L) * 1.1 + (noise(x * .11, row * .11) - .5) * .3 + (bay(x, row) - .5) * .1 > .36 ? K.tan : K.rock, s);
}
function paintHam(x, y, row, face, li, pick) {
  const X = x - HAM.x, Y = y - HAM.y; hamAt(X, Y, x, y); const k = hamAt.k, up = y - row - 12, fine = (noise(x * .3, (face ? up : y) * .4) - .5) * .12;
  const tiles = (R0, t, v = .56) => { const r = Math.floor(t / 7), s = x + 400 + (r & 1) * 5, moss = noise(x * .05, y * .07) > .68 ? -.12 : 0; return pick(R0, v + (li - .7) * .4 + (ih(Math.floor(s / 10), r) - .5) * .26 + (mod9(s, 10) < 1 || mod9(t, 7) < 1.2 ? -.2 : 0) + moss + fine); }, wall = (v, w, h) => pick(K.brick, v + bricks(x, up, w, h) + (noise(x * .05, up * .06) - .5) * .2 + fine - (up < 8 ? .1 : 0));
  if (k === 'floor') return pick(K.slate, .4 + (mod9(x, 18) < 1 || mod9(y, 13) < 1 ? -.2 : 0) + fine); if (k === 'hallroof' && !face) return tiles(K.slate, HALL9.d - Math.abs(Y - HALL9.Y), .6);
  if (k === 'hall' || k === 'hallroof') {
    if (!face) return pick(K.brick, .88 + fine); const a = Math.abs(X);
    if (Y > -68 && a < 36) { // the porch: wide stairs go down into violet light, above them a pair of scales in gold
      if (bow(X, 19, up, 48)) { const s = Math.floor(up / 6), in9 = 19 - s * 1.6; return Math.abs(X) > in9 ? pick(K.brick, .16) : mod9(up, 6) < 1.6 ? glowing(K.vio, 3.6 - up / 14, 2) : glowing(K.vio, 1.6 - up / 28 + bay(x, row), 4); } if (bow(X, 24, up, 53)) return pick(K.road, .74 + (mod9(Math.atan2(up - 30, X) * 8, 2) < .3 ? -.24 : 0) + fine);
      const U = up - 72; if (Math.abs(X) < .9 && U > -10 && U < 8 || Math.abs(U - 6) < .9 && Math.abs(X) < 13 || Math.abs(Math.abs(X) - 12) < 1 && U > (X > 0 ? -5 : -1) && U < 6 || Math.abs(X) < 5 && Math.abs(U + 10) < 1 || Math.abs(Math.abs(X) - 12) < 5 && Math.abs(U + (X > 0 ? 5 : 1)) < 1.2) return K.gold[1]; return up > 97 - a * .7 ? pick(K.road, .84) : wall(.66, 13, 8);
    }
    for (const q of [-96, -62, 62, 96]) { if (bow(X - q, 7, up - 20, 34)) return X < 0 && Math.abs(X - q) > .8 && mod9(up, 9) > 1 ? glowing(K.lamp, 1) : K.hole[1]; if (bow(X - q, 10, up - 17, 40)) return pick(K.road, .66 + fine); } return Math.abs(up - 62) < 2 ? pick(K.road, .6 + fine) : wall(.54, 12, 7);
  }
  if (k === 'stack') return face ? pick(K.clay, .5 + bricks(x, up, 9, 6) + fine) : Math.abs(X - COT.X - 34) < 4 && Math.abs(Y - COT.Y + 6) < 3.5 ? K.hole[0] : pick(K.clay, .8 + fine);
  if (k === 'cot') { const u = X - COT.X, a = Math.abs(u); if (!face) return tiles(K.tile, COT.d - Math.abs(Y - COT.Y), .64); if (up > 39) return pick(K.wood, .3 + fine);
    if (a < 11 && up < 31) return a > 9 || up > 29 ? pick(K.wood, .84) : Math.abs(u - 5) < 1.2 && Math.abs(up - 14) < 1.2 ? K.gold[1] : pick(K.wood, (mod9(u, 5) < 1 ? .3 : .56) + fine);
    for (const q of [-36, 36]) if (Math.abs(u - q) < 11 && up > 12 && up < 30) return Math.abs(u - q) > 9 || up < 14 || up > 28 || Math.abs(u - q) < .8 || Math.abs(up - 21) < .7 ? pick(K.wood, .8) : glowing(K.lamp, up > 21 ? 2 : 1); if (up < 8) return wall(.5, 11, 6); return a > COT.w - 4 || Math.abs(a - 20) < 1.6 || Math.abs(up - 34) < 1.4 ? pick(K.wood, .5 + fine) : pick(K.road, .74 + (noise(x * .1, up * .2) - .5) * .2 + fine); }
  if (k === 'belfry') { const u = X - BELFRY.X, a = Math.abs(u); if (!face) return pick(K.brick, .84 + fine); if (bow(u, 15, up - 84, 34)) { const v = up - 88; return v > 2 && v < 20 && a < (v < 5 ? 9.4 : 7.4 - Math.max(0, v - 13) * .8) ? K.gold[u < -2 ? 2 : u < 4 ? 1 : 0] : v > 0 && v <= 2 && a < 2 ? K.metal[1] : K.hole[1]; } if (bow(u, 19, up - 80, 42)) return pick(K.road, .7 + fine); if (Math.abs(up - 74) < 2) return pick(K.road, .6); if (a < 3 && (up > 24 && up < 38 || up > 48 && up < 62)) return K.hole[0]; return wall(.54, 12, 7); }
  return pick(K.brick, .5 + fine);
}
// The Sunken Bell: layers of rock that grow darker towards the bottom, the way down, and the front of the city in the north wall
const LAYER8 = [K.slate, K.slate, K.rock, K.vio.slice(0, 1).concat(K.slate.slice(1)), K.rock, K.tan, K.rock, K.clay, K.tan, K.sand];
function paintPit(x, y, row, face, h, m, li, pick) {
  const X = x - PIT9.x, a = Math.abs(X), hi = face ? y - row : h, up = hi - PIT9.low, fine = (noise(x * .35, (face ? row : y) * .5) - .5) * .14, gloom9 = smooth01(150, 0, up) * .15;
  if (face && y < FRONT8 + 8 && a < 158) {
    const worn = noise(x * .035 + 6, up * .04) + (noise(x * .13, up * .13) - .5) * .3, st = v => pick(K.road, v - .1 + fine + (worn > .72 ? -.14 : 0) - (up < 6 ? .15 : 0));
    // the gate: an arch in three steps, each one further back; behind it the stairs lead down, and deep below lies the old city
    const v0 = up - 15, shade = .22 * smooth01(70, 122, up) + .1 * smooth01(122, 60, a);
    if (bow(X, 33, v0, 92)) {
      if (v0 < 15) { const n = v0 < 7 ? 0 : v0 < 12 ? 1 : 2; return pick(K.road, [.86, .56, .32][n] - (v0 > 5.6 && v0 < 7 || v0 > 11 && v0 < 12 ? .3 : 0) + fine); } // the first steps, then it goes down steeply
      const far = i => 20 + 40 * Math.exp(-((i * 5 / 15) ** 2)) * (.8 + ih(i + 9, 31) * .3), i = Math.floor((X + 2.5) / 5), u = mod9(X + 2.5, 5), top = far(i); // the houses stand like the bars of a bell curve
      if (v0 < top && u >= 1) { const q = Math.floor((top - v0) / 5); return u >= 2 && u < 4 && mod9(top - v0, 5) > 2 && ih(i + 20, q + 60) > .38 ? glowing(K.lamp, ih(i, q) > .4 ? 1 : 0, 2) : K.vio[0]; }
      return glowing(K.vio, 3.9 - (v0 - 15) / 21 - Math.abs(X) / 40 + bay(x, row) * .9, 1); }
    for (const [w, t, v] of [[37, 96, .34], [42, 101, .62], [48, 107, .9]]) if (bow(X, w, v0, t)) { const joint = v0 > t - w ? mod9(Math.atan2(v0 - (t - w), X) * 5.1, 1) < .09 : mod9(v0, 12) < 1.3; return st(v - (joint ? .26 : 0) + (X > 0 ? -.07 : .05)); }
    // the wall behind the columns lies in their shade
    if (a < 122 && up < 124) return st(.44 + bricks(x, up, 17, 10) * .7 - shade);
    // on both sides, cut into the bare rock: the windows of houses, only a few with a light
    if (up < 134) for (const [q, v, w, t] of [[133, 24, 6, 19], [147, 52, 5, 16], [130, 72, 6, 18], [145, 96, 5, 15]]) if (bow(a - q, w + 2.4, up - v + 2, t + 4.4)) return bow(a - q, w, up - v, t) ? (X > 0 ? v === 52 : v === 72 || v === 24) ? glowing(K.lamp, up - v > 7 ? 1 : 0, 2) : K.hole[0] : pick(K.road, .5 + fine);
  }
  if (m === 22) {
    if (face) return pick(K.road, .4 + (mod9(row, 6) < 1.5 ? .24 : 0) + fine); const E = pitE(x, y), d = way8(x, y);
    if (E > 0) { const p = plates(x + noise(x * .1, y * .1) * 4, y * 1.5, 16); if (d + (noise(x * .07, y * .09) - .5) * 9 > -6) return pick(K.rock, .6 + (li - .72) * .5 - gloom9 + fine); return pick(plates.id < .2 ? K.trail : K.road, (p < 1.5 ? .22 : .64 + (plates.id - .5) * .26) + (li - .72) * .6 - gloom9 + fine); }
    if (porch8(a, y) && y < PIT9.y) { const e = Math.max(y - FRONT8 - 34, a - 126), t = mod9(e, 8); return pick(K.road, (e >= 0 && t < 1.5 || e < 0 && e > -2 ? .92 : e < 0 && (mod9(x, 26) < 1.3 || mod9(y - FRONT8, 13) < 1.2) ? .4 : .68) + (ih(Math.floor(x / 26), Math.floor((y - FRONT8) / 13)) - .5) * .14 + (li - .72) * .5 + fine); }
    // the floor of the city: rings of slabs around the middle, a strip of pale stone to the gate, sand that has trickled in
    const Y = (y - PIT9.y) * 1.5, r = Math.hypot(X, Y), sand = noise(x * .02 + 9, y * .03 + 4) + (noise(x * .1, y * .13) - .5) * .3 - smooth01(-.25, 0, E) * -.16; if (y < PIT9.y && a < 25) return a > 22.5 ? K.slate[1] : pick(K.road, (mod9(y, 17) < 1.4 ? .26 : .6 + (ih(Math.floor(y / 17), 6) - .5) * .2) + fine); if (sand > .72) return pick(K.sand, .4 + (li - .72) + (noise(x * .05, y * .08) - .5) * .3 + fine);
    const q = Math.floor(r / 23), n = 6 + q * 6, t = Math.atan2(Y, X) / TAU * n + q * .37; if (q === 2 && mod9(r, 23) < 2.4) return glowing(K.vio, mod9(r, 23) < 1.2 ? 2 : 1, 2); return pick(K.slate, (mod9(r, 23) < 1.5 || mod9(t, 1) < 1.5 * n / (TAU * r + 9) ? .2 : .66 + (ih(Math.floor(t) + 40, q) - .5) * .24) + fine);
  }
  const crease = face && y < FRONT8 + 8 && a < 158 ? smooth01(128, 156, a) * .34 : 0, b = (up + (noise(x * .012 + 5, y * .012 + up * .02) - .5) * 26) / 19, i = clamp(Math.floor(b), 0, 9), f = b - Math.floor(b), v9 = seam(x, face ? up * 1.4 : y, 1.8); if (up < 105 && v9 < .012 && noise(x * .012, y * .02 + 5) > .42) { out.e = 2; return K.vio[v9 < .006 ? 3 : 1]; }
  return pick(LAYER8[i], .54 + (ih(i, 77) - .5) * .16 - (f < .12 ? .2 : 0) + (li - .72) * (face ? .3 : .75) + (noise(x * .2, up * .06) - .5) * .24 + (noise(x * .05, y * .07) - .5) * .26 - gloom9 - crease + fine);
}
// ---------------------------------------------------------------- the small places with a Stoxel: what lies on the ground there. 0 = nothing, the normal ground shows
const COIN9 = R('#2e1c14 #5a381e #8c5c28 #b8863a #dcb45c #f4dc94');
function paintPier(x, y, row, face, li, pick) {
  const fine = (noise(x * .3, (face ? row : y) * .4) - .5) * .14, up = y - row; if (face) return pick(K.slate, .5 + bricks(x, up, 12, 6) + fine); const d = pierD(x, y), X = x - PIER9.x, Y = (y - PIER9.y) * 1.45, r = Math.hypot(X, Y);
  if (d > -3) return pick(K.road, .8 + fine); if (d > -5) return K.slate[1]; if (y > PIER9.y + 34) return pick(K.road, (mod9(y, 15) < 1.4 ? .3 : .62 + (ih(Math.floor(y / 15), 4) - .5) * .2) + fine); if (Math.abs(r - 41) < 1.3) return glowing(K.vio, 2, 2);
  return pick(K.slate, (plates(x, y * 1.4, 17) < 1.3 ? .24 : .66 + (plates.id - .5) * .2) + fine);
}
function paintScene(k, x, y, li, pick) {
  const q = SCENE[k], X = x - q.x, Y = y - q.y, fine = (noise(x * .35, y * .5) - .5) * .12, sand9 = noise(x * .035 + 11, y * .05 + 3) + (noise(x * .12, y * .16) - .5) * .3, sh = (li - .72) * .8 + fine;
  if (k === 'toss') { // a giant coin lies flat on the ground: a rim, a ring of beads, and a sun
    const r = Math.hypot(X, Y * 1.5), a = Math.atan2(Y * 1.5, X); if (r > 122) return 0; if (r > 119) return K.sand[0]; if (r < 112 && sand9 > .74) return 0; if (r > 108) return pick(COIN9, .72 + (Y < 0 ? -.2 : .12) + sh); if (r > 105) return COIN9[0];
    if (r > 92 && r < 101) { const b = mod9(a / TAU * 44, 1) - .5; if (Math.hypot(b * r * TAU / 44, r - 96.5) < 3.6) return pick(COIN9, .86 + sh); } if (Math.abs(r - 86) < 1.2) return COIN9[1];
    const w = Math.abs(mod9(a / TAU * 12, 1) - .5), ray = r > 44 && r < 80 && w < (80 - r) / 36 * .34; return pick(COIN9, (ray ? .88 : r < 38 ? .8 : .52) + (Math.abs(r - 38) < 1.4 ? -.4 : 0) + sh + (noise(x * .05, y * .07) - .5) * .25); }
  if (k === 'tip') { // a scale on the ground: marks at even steps, and a golden one under the point where everything balances
    if (Math.abs(Y - 18) > 15 || Math.abs(X) > 112) return 0; if (Math.abs(X) < 2.2) return glowing(K.gold, Math.abs(X) < 1 ? 2 : 1, 2); const g = Math.abs(mod9(X + 9, 18) - 9), long = Math.abs(mod9(X + 45, 90) - 45) < 2; if (Math.abs(Y - 18) > 12.6) return pick(K.road, .3 + fine); if (g < 1.2 && Y - 18 < (long ? 9 : 0)) return K.road[0]; return sand9 > .72 ? 0 : pick(K.road, .7 + sh); }
  if (k === 'box') { // the whiskers are paths, the box has a floor of slabs, the median is a golden line across it
    const ax = Math.abs(X + 10), ay = Math.abs(Y); if (ax < 84 && ay < 52) { if (Math.abs(X + 14) < 2.4) return glowing(K.gold, Math.abs(X + 14) < 1.1 ? 2 : 1, 2); if (Math.abs(X + 14) < 5) return K.road[1]; const g = mod9(X, 26) < 1.1 || mod9(Y + 6, 18) < 1.1; return pick(X < -14 ? K.slate : K.road, (g ? .28 : .68 + (ih(Math.floor(X / 26), Math.floor((Y + 6) / 18)) - .5) * .16) + sh); }
    if (X > -230 && X < 180 && ay < 13) return ay > 10.5 ? pick(K.road, .3) : sand9 > .76 ? 0 : pick(K.road, (mod9(X, 21) < 1.3 ? .3 : .72 + (ih(Math.floor(X / 21), 8) - .5) * .2) + sh); const o = Math.hypot(X - 238, Y * 1.45); return o < 19 ? o > 16 ? pick(K.road, .3) : glowing(K.vio, o < 12 ? 1 : 2, 2) : 0; }
  if (k === 'mean') { if (Math.abs(X) > 158 || Y < -52 || Y > -4) return 0; const e = Math.min(158 - Math.abs(X), Y + 52, -4 - Y); if (e < 2.5) return pick(K.road, .3 + fine); return pick(K.road, (mod9(X + 22, 44) < 1.3 || Math.abs(Y + 28) < .8 ? .32 : .7 + (ih(Math.floor((X + 22) / 44), Y > -28 ? 1 : 2) - .5) * .2) + sh); }
  if (k === 'urn') { // the ground is trodden flat where the urn has poured itself out
    const d = Math.hypot((X - 24) / 122, (Y - 16) / 56) + (noise(x * .04, y * .06) - .5) * .5; return d < .8 ? pick(K.trail, .5 + d * .16 + sh + (plates(x, y * 1.4, 26) < 1.1 ? -.16 : 0)) : 0; }
  if (k === 'meet') { // two round floors that overlap
    const Z = Y * 1.5, R9 = 88, d1 = Math.hypot(X + 48, Z), d2 = Math.hypot(X - 48, Z), a = d1 < R9, b = d2 < R9; if (!a && !b) return 0; if (Math.abs(d1 - R9 + 3) < 3 || Math.abs(d2 - R9 + 3) < 3) return pick(K.road, .84 + fine); if (Math.abs(d1 - R9 + 8) < 1.6 || Math.abs(d2 - R9 + 8) < 1.6) return K.slate[0];
    const p = plates(x, y * 1.45, 11), v = .5 + (plates.id - .5) * .4 + sh; if (a && b) return p < 1.1 ? K.vio[0] : glowing(K.vio, plates.id > .7 ? 2 : 1, 2); if (p < 1.1) return K.slate[0]; const C = a ? K.teal : COIN9; return plates.id > .9 && C === K.teal ? glowing(C, 2, 2) : pick(C, C === K.teal ? .16 + v * .5 : v + .1); }
  // the board for the falling stones stands on a floor of planks
  if (Math.abs(X + 44) < 66 && Y > -34 && Y < 14) return pick(K.wood, (mod9(Y, 8) < 1.1 || Math.abs(X + 44) > 64 ? .24 : .56 + (ih(Math.floor(Y / 8) + 9, 3) - .5) * .2) + fine); return 0;
}
// ---------------------------------------------------------------- where you can walk
const CLIMB = [0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0];
function solid(x, y) {
  if (!NORTH && y < 1062 || y > WH - 40 || pierD(x, y) > -3 && Math.hypot(x - MONO.x, (y - MONO.y) * 1.8) < MONO.r * .82) return true;
  const h = yOf(x, y), m = heightAt.m; if (CLIMB[m] && (h > 26 || m === 11 || m === 21)) return true;
  return Math.max(Math.abs(yOf(x + 3, y) - h), Math.abs(yOf(x - 3, y) - h), Math.abs(yOf(x, y + 3) - h), Math.abs(yOf(x, y - 3) - h)) > 5;
}
const barred = (m, h) => CLIMB[m] && (h > 26 || m === 11 || m === 21);
