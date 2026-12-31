// ================================================================ The land of Bayesian Bay: a dark violet sea that turns around a black hole, with a ring of coasts, wrecks and ruins
// Everything here is pure calculation: ask heightAt(x, y) how high the land is and paint(...) what colour it has.
// The sea lies at 16, the shores at about 44, the crystal headland and the cliffs of the strait 110 higher.
const K = {
  sand: R('#1c1a24 #302c3a #4a4452 #686070 #8a8090 #aca2ae #cec6cc'), road: R('#191822 #2b2935 #423e4c #5c5664 #7a7280 #9c94a0'), trail: R('#26222c #3a343e #564c54 #766a6e #968888 #b8aaa4'), rock: R('#0e0d15 #1b1923 #2b2834 #403c4a #5a5464 #7a7282 #a096a6'), slate: R('#13121b #22202b #35323f #4a4656 #625c6e #7e7688'),
  brick: R('#15141d #262430 #3c3946 #575260 #746d7c #968e9a #bab2ba'), dark: R('#08070e #100e19 #1a1826 #272336 #38324a #504866'), vio: R('#2c0c58 #5a20b0 #9448f0 #c88cff #f0dcff'), hole: R('#030207 #0a0713 #150e26 #261845 #48289a #7c4ce0 #c8a8ff'), dead: R('#100e16 #1e1a24 #322c38 #4c4450 #6a606a'), cloth: R('#17151c #2a2730 #413c46 #5c555e #7c747a #9c9496'),
  dune: R('#2e2830 #4a4044 #6a5c58 #8c7a6e #ac9a86 #ccbca4'), moss: R('#16181e #252a30 #383f42 #505853 #6c7466 #8c9280'), wet: R('#14121c #201d2b #302b3c #433c50 #5a5168 #746a82'), ash: R('#1a1720 #2d2836 #443d4e #5f5669 #7d7387 #9c92a4'),
  sea: R('#0a0714 #140f27 #21193f #32275a #48397a #6a58a0 #a896cc'), mag: R('#4a0c50 #9420a0 #e050e0 #ff9cf4 #ffe4fc'), plank: R('#15121a #28232c #3e3740 #584e56 #766a6e #988a88'), grass: R('#2c2a36 #46424e #66606a #8a8286'), gold: R('#7a3cc0 #c08cff #f4e4ff'), fire: R('#c04818 #f08828 #ffc850 #fff4c0'), gilt: R('#2c2018 #54401f #8a6a2c #bc9848 #e4cc84'),
};
// ---------------------------------------------------------------- where everything is (positions follow the painted map)
const CAVE13 = { x: 6240, y: 4030 }, CAMP = { x: 5700, y: 2560 }, GATE = { x: 6090, y: 2030 }, EYE = { x: 3350, y: 2620, a: 1190, b: 590 }, KEEP = { x: 4046, y: 1470 }, TIPS = [[1330, 1500], [2150, 1730]], OBEL = [[4965, 3985], [5930, 3770]], WRECK = { x: 640, y: 3260 };
// name, centre, size, arrival point
const PLACES = [
  ['The Abandoned High-Tide Harbor', 5740, 2260, 820, 5900, 2330], ['The Silent Keep', 4046, 1480, 460, 4046, 1640], ['The Ruined Posterior Promontory', 1700, 1700, 1000, 1700, 1800], ['The Great Bayesian Void-Maelstrom', 3350, 2620, 1100, 3380, 3150],
  ['The Credible Interval Straits', 5300, 3680, 620, 4850, 3860], ['The Wreck of the Steadfast Prior', 660, 3280, 460, 830, 3500],
];
const flows = ls => lines(ls.map(curve)), wide = ls => index(ls.map(curve).flatMap(p => p.slice(1).map((q, i) => [p[i], q])), ([p, q]) => { const w = Math.max(p[2], q[2]) + 330; return [Math.min(p[0], q[0]) - w, Math.min(p[1], q[1]) - w, Math.max(p[0], q[0]) + w, Math.max(p[1], q[1]) + w]; });
// the land: broad strokes with a half width; everything else is sea
let LAND0, TRAIL0, ALONE = true; let LAND = wide(LAND0 = [
  [[-200, 1300, 320], [160, 1800, 380], [260, 2350, 330], [270, 2850, 330], [330, 3350, 380], [420, 3900, 460], [500, 4500, 460]], [[100, 1640, 380], [760, 1600, 340], [1360, 1620, 300], [1950, 1800, 230], [2420, 1960, 170], [2790, 2090, 120]], [[330, 2850, 200], [700, 2830, 150], [930, 2840, 130]], [[400, 3500, 300], [700, 3600, 240], [930, 3760, 200], [980, 4040, 190], [1040, 4260, 220]],
  [[500, 4400, 300], [1200, 4230, 280], [1800, 4020, 250], [2450, 4020, 250], [3050, 4240, 230], [3750, 4330, 230], [4350, 4260, 290], [4800, 4080, 250], [5060, 4150, 210]], [[-200, 4680, 300], [5000, 4680, 300]],
  [[6860, 1200, 330], [6860, 3400, 330]], [[6800, 1300, 420], [6420, 1750, 440], [6060, 2280, 380], [6200, 2700, 330], [6700, 2950, 420]], [[6100, 2400, 260], [5620, 2520, 200], [5440, 2540, 120]], [[6750, 2900, 360], [6500, 3300, 330], [6050, 3370, 260], [5600, 3340, 190], [5430, 3450, 100]], [[6750, 3300, 340], [6500, 3700, 360], [6420, 4200, 340], [6400, 4800, 340]], [[6300, 3560, 330], [6020, 3700, 270], [5900, 3950, 220], [5960, 4300, 230], [6000, 4800, 260]],
]);
// islands: centre, half width, half height
const ISLES = [[4046, 1500, 350, 210], [1848, 3040, 190, 120], [2490, 3480, 130, 80], [3900, 3525, 160, 92], [3350, 3120, 150, 82], [5140, 3580, 130, 88], [3260, 1880, 120, 72], [3640, 1690, 96, 60], [1440, 3330, 90, 56], [4560, 3420, 100, 62], [4480, 2960, 84, 50], [4937, 1896, 130, 78], [2240, 2560, 70, 42]];
// the old harbour wall (stone) and the bridges and piers (planks)
const MOLE = flows([[[5480, 2530, 42], [5180, 2400, 40], [5010, 2300, 42], [4895, 2225, 88], [4888, 2120, 42], [4900, 2060, 38], [4930, 1920, 40]]]);
const BRIDGE = flows([
  [[4900, 1850, 23], [4640, 1690, 23], [4330, 1560, 23]], [[3780, 1580, 22], [3700, 1640, 22], [3640, 1690, 22]], [[3640, 1700, 22], [3460, 1800, 22], [3300, 1870, 22]], [[3210, 1900, 22], [3000, 2000, 22], [2790, 2080, 22]],
  [[980, 2870, 23], [1330, 2980, 23], [1720, 3030, 23]], [[1870, 3110, 23], [1890, 3460, 23], [1900, 3860, 23]], [[1980, 3090, 22], [2250, 3280, 22], [2440, 3440, 22]], [[2500, 3520, 22], [2540, 3680, 22], [2560, 3850, 22]],
  [[3780, 4170, 24], [3850, 3860, 24], [3900, 3570, 24]], [[3820, 3480, 22], [3600, 3300, 22], [3420, 3150, 22]], [[4000, 3510, 22], [4280, 3440, 22], [4520, 3420, 22]], [[4590, 3450, 22], [4700, 3700, 22], [4780, 3930, 22]],
  [[5450, 3460, 23], [5300, 3530, 23], [5190, 3570, 23]], [[5090, 3610, 23], [4990, 3760, 23], [4900, 3900, 23]], [[5180, 4150, 24], [5460, 4170, 24], [5780, 4140, 24]],
  [[5560, 2400, 24], [5420, 2310, 24], [5290, 2230, 24]], [[5700, 2120, 24], [5500, 2060, 24], [5330, 1980, 24]], [[5640, 2660, 22], [5520, 2790, 22], [5420, 2880, 22]], [[6060, 2690, 22], [5880, 2800, 22], [5740, 2900, 22]],
]);
const ROAD = flows([[[6090, 2090, 30], [6060, 2230, 28], [5960, 2380, 28], [5760, 2490, 28], [5480, 2530, 30]], [[6060, 2230, 26], [5880, 2170, 26], [5690, 2120, 26]], [[5900, 2430, 24], [5760, 2440, 24], [5560, 2400, 24]]]);
let TRAIL = flows(TRAIL0 = [
  [[5960, 2380, 22], [6150, 2620, 22], [6380, 2900, 22], [6420, 3150, 20], [6200, 3420, 20], [5850, 3480, 20], [5600, 3460, 20], [5440, 3465, 20]], [[6420, 3150, 18], [6560, 3500, 18], [6540, 3900, 18], [6440, 4130, 18], [6420, 4380, 18]], [[6200, 3420, 18], [6120, 3300, 18], [5900, 3260, 18], [5620, 3280, 18]],
  [[4900, 3900, 22], [4820, 4020, 22], [4640, 4180, 22], [4200, 4270, 22], [3780, 4220, 22], [3300, 4290, 20], [2900, 4180, 20], [2470, 3900, 20], [2100, 3980, 20], [1810, 3920, 20], [1400, 4170, 20], [1000, 4100, 20], [871, 3800, 22], [830, 3520, 22]], [[4820, 4020, 18], [5000, 4120, 18], [5180, 4150, 20]], [[5780, 4140, 20], [6000, 4180, 18], [6240, 4160, 18], [6440, 4130, 18]], [[4200, 4270, 16], [4420, 4390, 16], [4700, 4330, 16]],
  [[830, 3520, 20], [560, 3440, 20], [420, 3200, 20], [440, 2920, 20], [620, 2850, 20], [960, 2860, 20]], [[440, 2920, 20], [300, 2600, 20], [330, 2250, 20], [380, 2000, 20], [520, 1800, 22], [900, 1700, 22], [1346, 1720, 22], [1700, 1800, 20], [1973, 1940, 20], [2300, 1990, 20], [2560, 2050, 20], [2790, 2090, 20]], [[380, 2000, 16], [240, 1700, 16], [360, 1420, 16], [760, 1400, 16], [1100, 1420, 16]], [[1000, 4100, 16], [640, 4240, 16], [300, 4060, 16], [240, 3700, 16], [420, 3440, 16]],
  [[4046, 1660, 24], [4180, 1610, 20], [4330, 1560, 22]], [[4046, 1660, 20], [3900, 1620, 20], [3780, 1580, 20]], [[1740, 3040, 18], [1860, 3090, 18], [1980, 3090, 18]],
]);
// In the joined land: the canyon river of Parameter Plains flows into the sea (the same line as STREAM in land-plains.js, 3840 further north),
// the sea ends at a coast in the north and in the south, and five trails lead out (land-plains.js and land-outpost.js have the same lines)
const INFLOW = flows([[[4200, 20, 62], [4560, 290, 64], [4800, 560, 70], [4860, 720, 74], [4890, 920, 84], [4880, 1120, 104], [4860, 1340, 140]]]), NEWLAND = [[[5300, 1000, 260], [5560, 1150, 260]], [[5560, 1150, 260], [5600, 1400, 170], [5640, 1650, 130], [5690, 1900, 120], [5720, 2100, 110]], [[540, 900, 260], [680, 1100, 240], [760, 1300, 220]], [[5060, 1000, 130], [5180, 1150, 140], [5500, 1180, 200]], [[6900, 3300, 330], [6900, 4900, 330]]];
const NEWTRAIL = [...NORTH ? [[[700, 470, 18], [640, 620, 18], [560, 800, 18], [600, 1000, 18], [700, 1160, 18], [760, 1400, 16]], [[4580, 90, 18], [4710, 250, 18], [4860, 420, 18], [4985, 620, 18], [5040, 800, 18], [5050, 1010, 18], [5160, 1180, 18], [5400, 1220, 18], [5590, 1180, 18]], [[5500, 450, 20], [5480, 620, 20], [5520, 800, 20], [5560, 1000, 20], [5590, 1180, 20], [5600, 1400, 20], [5640, 1650, 20], [5690, 1900, 20], [5690, 2120, 20]]] : [], ...SOUTH ? [[[1000, 4100, 18], [980, 4260, 18], [900, 4540, 18], [820, 4790, 18], [700, 5040, 18], [620, 5340, 18], [700, 5640, 18], [820, 5980, 16]], [[6000, 4180, 18], [5960, 4400, 18], [5860, 4640, 18], [5800, 4920, 18], [5760, 5220, 18], [5840, 5500, 18], [5930, 5780, 18], [5860, 6040, 18], [5640, 6200, 16]], [[6240, 4070, 20], [6246, 4120, 18], [6240, 4165, 18]]] : [], ...EAST ? [[[5590, 1180, 18], [5800, 1080, 18], [6100, 980, 18], [6420, 920, 18], [6700, 900, 18], [7156, 880, 18], [7556, 900, 18], [7856, 860, 18]], [[6420, 4380, 18], [6600, 4500, 18], [6956, 4560, 18], [7556, 4580, 18], [8256, 4600, 18], [8756, 4640, 18], [9006, 4700, 18]]] : []]; // the last two: around the lake to Expectation Plateau
const inE = (o, x, y) => Math.hypot((x - o.x) / o.a, (y - o.y) / o.b), jag = (x, y) => jagC(x, y), jag0 = (x, y) => (noise(x * .006 + 11, y * .008) - .5) * .5 + (noise(x * .04, y * .05) - .5) * .09, meadow = (x, y) => noise(x * .0022 + 33, y * .003 + 5);
// how far a point is from the sea (negative: in the water)
// Smooth things that are asked for very often are worked out once every 4 steps and blended in between
const GX = -320, GY = -320, GW = Math.ceil((WW + 960) / 4), GH = Math.ceil((WH + 1400) / 4);
function coarse(fn) {
  let g = []; const node = (i, j) => { const b = g[j >> 5] || (g[j >> 5] = new Float32Array(GW * 32).fill(NaN)), q = (j & 31) * GW + i, v = b[q]; return v === v ? v : b[q] = fn(i * 4 + GX, j * 4 + GY); };
  const ask = (x, y) => { const u = (x - GX) / 4, v = (y - GY) / 4, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= GW - 1 || j >= GH - 1) return fn(x, y); const a = u - i, b = v - j, p = node(i, j); if (!a && !b) return p; const q = node(i + 1, j), r = node(i, j + 1), s = node(i + 1, j + 1); return (p + (q - p) * a) * (1 - b) + (r + (s - r) * a) * b; }; ask.clear = () => { g = []; }; return ask;
}
const shore = coarse((x, y) => shore0(x, y));
function shore0(x, y) { const n = (noise(x * .0085 + 4, y * .011) - .5) * 96 + (noise(x * .034, y * .042) - .5) * 30; let d = -Math.min(lineD(LAND, x, y), 600) + n; if (d < 90) for (const [a, b, c, e] of ISLES) if (Math.abs(x - a) < c * 1.6 && Math.abs(y - b) < e * 1.7) d = Math.max(d, (1 - Math.hypot((x - a) / c, (y - b) / e)) * e * 1.1 + n * .34);
  if (ALONE) return d; if (NORTH && y < 1500) { d = Math.max(d, 1070 + (noise(x * .003 + 8, 5) - .5) * 90 - y + n); d = Math.min(d, lineD(INFLOW, x, y) + (noise(x * .022, (y + 3840) * .03) - .5) * 26); } if (SOUTH) d = Math.max(d, y - 4425 + n); return d; }
// high ground: the crystal headland in the north-west, the cliffs of the strait, the walls of rock behind the harbour, the hill of the temple
const TABLE = wide([[[-150, 1250, 200], [420, 1480, 150], [900, 1500, 170], [1350, 1540, 170], [1850, 1690, 130], [2200, 1800, 70]], [[5740, 3290, 80], [5980, 3330, 150], [6400, 3260, 150], [6800, 3150, 200]], [[6250, 3640, 130], [5990, 3760, 130], [5890, 3880, 70]]]);
const wob = (x, y) => (noise(x * .012 + 7, y * .015) - .5) * 60 + (noise(x * .05, y * .06) - .5) * 18;
const RIDGE = [[6500, 1420, 420, 190, 230], [6640, 1800, 210, 230, 210], [6100, 1500, 300, 130, 170], [6330, 1880, 170, 130, 150], [6620, 2240, 130, 190, 160]];
function peaks(x, y) { let h = 0; if (x > 320 && x < 5600) return 0; const n = noise(x * .02, y * .026), fold = Math.abs(noise(x * .013 + 5, y * .01) - .5) * 2; for (const [a, b, c, d, e] of RIDGE) { const E = Math.hypot((x - a) / c, (y - b) / d) / 1.35; if (E < 1) h = Math.max(h, e * Math.min(1, (1 - E) * 2.1) ** 1.2 * (.72 + n * .35 + fold * .2)); } return h; }
// ---------------------------------------------------------------- buildings: walls of the harbour, foundations of the temple
const PARTS = [], part = (t, x, y, o) => { const p = { t, x, y, id: PARTS.length, ...o }; PARTS.push(p); return p; };
for (const [x, y, w, d, h] of [[5870, 1930, 96, 15, 92], [5760, 1990, 15, 70, 70], [6250, 2110, 70, 15, 60], [5850, 2650, 110, 14, 54], [5746, 2620, 14, 42, 40], [5954, 2606, 14, 50, 62], [6330, 2420, 80, 14, 66], [6396, 2480, 14, 62, 46], [4470, 4130, 70, 13, 40], [4406, 4170, 13, 46, 30], [2620, 4250, 74, 13, 42], [2690, 4290, 13, 46, 30], [180, 2420, 13, 60, 40], [120, 2370, 62, 13, 46], [6200, 3080, 66, 13, 44]]) part('ruin', x, y, { w, d, h });
part('arch', 6180, 2300, { w: 92, d: 17, h: 112 }); part('step', KEEP.x, KEEP.y, { w: 176, d: 78, h: 10 }); part('step', KEEP.x, KEEP.y - 2, { w: 162, d: 66, h: 18 });
const BUILT = index(PARTS, p => [p.x - p.w - 12, p.y - p.d - 12, p.x + p.w + 12, p.y + p.d + 12]);
function built(x, y) {
  let h = 0; built.p = null; for (const p of at(BUILT, x, y)) { const ax = Math.abs(x - p.x) / p.w, ay = Math.abs(y - p.y) / p.d; if (Math.max(ax, ay) > 1) continue; let v = p.h; if (p.t === 'ruin') { const u = p.w > p.d ? x : y; v *= .4 + Math.floor(noise(u * .03 + p.id * 9, 4) * 4) / 4 * .9; } else if (p.t === 'arch') v -= noise(x * .03, 9) > .7 ? 16 : 0; if (v > h) { h = v; built.p = p; } }
  return h;
}
// ---------------------------------------------------------------- the shape of the land
const wayD = (x, y) => Math.min(lineD(TRAIL, x, y), lineD(ROAD, x, y)), onStone = (x, y) => lineD(MOLE, x, y) < 0;
function calm(x, y) {
  let k = smooth01(26, 110, shore(x, y)); if (k) k = Math.min(k, smooth01(14, 90, lineD(TRAIL, x, y))); if (k) k = Math.min(k, smooth01(14, 110, lineD(ROAD, x, y)), smooth01(20, 100, lineD(BRIDGE, x, y)), smooth01(16, 100, lineD(MOLE, x, y))); if (!k) return 0;
  return Math.min(k, smooth01(180, 320, Math.hypot(x - GATE.x, (y - GATE.y - 50) * 1.4)), smooth01(80, 170, Math.hypot(x - CAMP.x, y - CAMP.y)), smooth01(230, 340, Math.hypot(x - WRECK.x, (y - WRECK.y) * 1.2)), smooth01(200, 300, Math.hypot(x - KEEP.x, (y - KEEP.y) * 1.5)));
}
const calmC = coarse((x, y) => calm(x, y)), jagC = coarse((x, y) => jag0(x, y));
const CRAG = (() => { const r = rng(1213), o = []; for (let t = 0; t < 3400 && o.length < 74; t++) { const x = 60 + r() * 6480, y = 1130 + r() * 3240, w = 17 + r() * r() * 50; if (calm(x, y) < .9 || peaks(x, y) > 4 || wayD(x, y) < w + 30 || shore(x, y) < w + 10 || PARTS.some(p => Math.abs(p.x - x) < p.w + w + 30 && Math.abs(p.y - y) < p.d + w + 60) || [...TIPS, ...OBEL].some(q => Math.hypot(q[0] - x, q[1] - y) < 190) || o.some(c => Math.hypot(c[0] - x, c[1] - y) < c[2] + w + 60 && r() < .85)) continue; o.push([x, y, w, w * (.6 + r() * .25), 18 + w * (.5 + r() * .7)]); }
  if (!NORTH && !SOUTH) return o; ALONE = false; shore.clear(); LAND = wide([...LAND0, ...NEWLAND]); TRAIL = flows([...TRAIL0, ...NEWTRAIL]); return o.filter(c => wayD(c[0], c[1]) > c[2] + 24 && Math.hypot(c[0] - CAVE13.x, c[1] - CAVE13.y) > c[2] + 100); })();
// rocks that stand in the sea, and single stones along the coast
const REEF = (() => { const r = rng(77), o = []; for (let t = 0; t < 3000 && o.length < 60; t++) { const x = 300 + r() * 6200, y = 1300 + r() * 3000, w = 12 + r() * r() * 34, d = shore(x, y); if (d > -w - 14 || d < -230 || lineD(BRIDGE, x, y) < w + 26 || lineD(MOLE, x, y) < w + 26 || inE(EYE, x, y) < .8 || o.some(c => Math.hypot(c[0] - x, c[1] - y) < c[2] + w + 40)) continue; o.push([x, y, w, w * .62, 26 + w * (.5 + r() * .8)]); } return o; })();
const BLOCKS = index([...CRAG, ...REEF], c => [c[0] - c[2] - 20, c[1] - c[3] - 20, c[0] + c[2] + 20, c[1] + c[3] + 20]), FAR = 1010;
// broken veins of light that run through the rock
const VEIN = (() => { const r = rng(1214), L = []; const run = (x, y, a, n, w, d) => { const p = [[x, y, w]]; for (let i = 0; i < n; i++) { a += (r() - .5) * .9; const l = 40 + r() * 50; x += Math.cos(a) * l; y += Math.sin(a) * l * .72; p.push([x, y, w * (1 - (i + 1) / n) + .8]); if (d && r() < .4) run(x, y, a + (r() < .5 ? -1 : 1) * (.6 + r() * .5), 2 + r() * 3 | 0, w * (1 - i / n) * .7, d - 1); } if (p.length > 1) L.push(p); };
  for (const [x, y, n, l, w] of [[1330, 1520, 6, 6, 6], [2150, 1750, 4, 4, 5], [6340, 2600, 3, 5, 4], [5560, 3340, 4, 5, 5], [4965, 4000, 4, 5, 5], [3340, 3110, 5, 3, 5], [4046, 1600, 5, 4, 4], [330, 2700, 3, 6, 5], [2300, 4060, 3, 6, 5], [3500, 4280, 3, 6, 5], [6480, 3700, 3, 6, 5], [600, 4060, 3, 6, 4], [1848, 3040, 3, 3, 4]]) for (let i = 0; i < n; i++) run(x, y, i / n * TAU + r() * .8, l, w * .62, 1); return lines(L); })();
// violet dust in the air near the crystals (used by the page)
const rot = (x, y) => Math.max(0, ...TIPS.map(([a, b]) => .6 * smooth01(420, 80, Math.hypot(x - a, (y - b) * 1.3))));
// which part is this? 0 dark slate, 1 mossy stone, 2 wet beach, 3 pale dunes, 4 cracked rock of the headland and the cliffs
const BEACH = [[660, 3480, 420, 330], [2150, 3860, 420, 190], [3500, 4180, 460, 170], [500, 2700, 330, 200], [6300, 2800, 300, 170], [6350, 4200, 260, 260]];
const tableD = coarse((x, y) => -lineD(TABLE, x, y) + wob(x, y));
function zone(x, y) { const j = jag(x, y); if (tableD(x, y) > -8 || peaks(x, y) > 20) return 4; for (const [a, b, c, d] of BEACH) if (Math.hypot((x - a) / c, (y - b) / d) < 1 + j) return shore(x, y) < 130 + j * 120 ? 2 : 3; if (y > 3700 && y > 3930 + j * 420) return 3; return noise(x * .0021 + 60, y * .0029 + 20) + j * .3 > .52 ? 1 : 0; }
function heightAt(x, y) {
  if (!NORTH && y < FAR + (noise(x * .012, 8) - .5) * 44) { heightAt.m = 1; return 0; }
  const d = shore(x, y); let m = 0, h = 16; for (const c of at(BLOCKS, x, y)) { const E = Math.hypot((x - c[0]) / c[2], (y - c[1]) / c[3]) + (noise(x * .05, y * .06) - .5) * .4; if (E < 1 && d < 0) { heightAt.m = 2; return 10 + c[4] * Math.sqrt(1 - E * E) * (.75 + noise(x * .06 + 5, y * .08) * .5); } }
  const bd = d < 60 ? lineD(BRIDGE, x, y) : 1e9, md = lineD(MOLE, x, y);
  if (md < 0 && d < 40) { heightAt.m = 6; return 44; } if (bd < 0 && d < 22) { heightAt.m = 8; return 44; } if (d < 0) { heightAt.m = 9; return 16; }
  const cm = calmC(x, y), pk = peaks(x, y), tr = wayD(x, y); h = 44 + 26 * smooth01(60, 330, d) + (fbm(x * .0022, y * .003) - .5) * 26 * smooth01(40, 260, d) + (cm ? (fbm(x * .008, y * .011) - .5) * 14 * cm : 0);
  // terraces of slate away from the paths
  const tk = smooth01(.3, .8, cm) * smooth01(14, 0, pk); if (tk > 0) { const q = (h + (noise(x * .009, y * .012) - .5) * 26) / 17, f = Math.floor(q), t = q - f; h = lerp(h, (f + smooth01(.4, .54, t)) * 17, tk); if (t > .39 && t < .56 && cm > .6) m = 5; }
  { const e = tableD(x, y); if (e > -270) { const steep = smooth01(0, 15, e) * .62 + smooth01(26, 42, e + (noise(x * .03, y * .04) - .5) * 30) * .38, soft = smooth01(-265, 70, e), rp = smooth01(130, 50, tr); h += 112 * lerp(steep, soft, rp); if (e > -2 && e < 46 && rp < .3) m = 5; } }
  // the hill of the temple
  { const e = Math.hypot((x - KEEP.x) / 262, (y - KEEP.y) / 132) + jag(x, y) * .2, rp = smooth01(90, 20, Math.abs(x - KEEP.x) - 34) * (y > KEEP.y ? 1 : 0); if (e < 1.5 && Math.abs(x - KEEP.x) < 400) { h += 34 * lerp(smooth01(1.02, .92, e), smooth01(1.42, .74, e), rp); if (e > .9 && e < 1.03 && rp < .3) m = 5; } }
  h += pk; if (pk > 24) m = 3;
  for (const c of at(BLOCKS, x, y)) { const E = Math.hypot((x - c[0]) / c[2], (y - c[1]) / c[3]) + (noise(x * .05, y * .06) - .5) * .4; if (E < 1) { h += c[4] * Math.sqrt(1 - E * E) * (.75 + noise(x * .06 + 5, y * .08) * .5); m = 2; } }
  if (pk < 40 && d < 40) { let b = 0; for (const [a, B, c, e] of BEACH) b = Math.max(b, smooth01(1.1, .8, Math.hypot((x - a) / c, (y - B) / e))); const low = lerp(Math.min(h, 40), 17, b); h = lerp(low, h, smooth01(b ? 0 : 3, b ? 40 : 30, d)); if (d < 5 && !m) m = 18; }
  if (m !== 2 && pk < 1) { const q = Math.min(bd, md); if (q < 60) { h = lerp(44, h, smooth01(4, 60, q)); if (m === 5 || m === 18) m = 0; } }
  // level ground for the cave to Expectation Plateau
  if (Math.abs(x - CAVE13.x) < 210 && Math.abs(y - CAVE13.y - 30) < 160) { const k = smooth01(1, .55, Math.hypot((x - CAVE13.x) / 210, (y - CAVE13.y - 30) / 160)); h = lerp(h, 74, k); if (k > .5 && m === 5) m = 0; }
  const bh = built(x, y); if (bh) { const p = built.p; if (p.t !== 'step') { h = Math.max(h, hBase(p) + bh); m = 4; } else { h += bh * smooth01(p.d + 1, p.d - 5, Math.abs(y - p.y)) * smooth01(p.w + 1, p.w - 5, Math.abs(x - p.x)); m = 7; } }
  heightAt.m = m; return h;
}
// the ground a wall stands on, asked once for every wall
function hBase(p) { if (p.b === undefined) { p.b = 0; const d = shore(p.x, p.y), e = tableD(p.x, p.y); p.b = 44 + 26 * smooth01(60, 330, d) + 112 * smooth01(0, 15, e); } return p.b; }
// ---------------------------------------------------------------- colouring
const WAVE = (() => { const t = new Float32Array(262144); for (let j = 0; j < 512; j++) for (let i = 0; i < 512; i++) { const u = i / 32, v = j / 32, a = clamp(u - 14, 0, 2) / 2, b = clamp(v - 14, 0, 2) / 2; let n = noise(u + 40, v + 40); if (a) n = lerp(n, noise(u + 24, v + 40), a); if (b) n = lerp(n, a ? lerp(noise(u + 40, v + 24), noise(u + 24, v + 24), a) : noise(u + 40, v + 24), b); t[j << 9 | i] = n; } return t; })(), wave = (u, v) => WAVE[(v * 32 & 511) << 9 | u * 32 & 511];
// the great whirl: for every spot its place on a spiral, worked out once
const SW = EYE.a, SH = EYE.b, RAT = EYE.a / EYE.b; let SPIN = null; const spin = () => { SPIN = new Uint16Array(SW * SH * 2); for (let j = 0; j < SH; j++) for (let i = 0; i < SW; i++) { const X = (i - SW / 2) * 2, Y = (j - SH / 2) * 2 * RAT, l = Math.log(Math.hypot(X, Y) + 1), a = Math.atan2(Y, X) / TAU; SPIN[(j * SW + i) * 2] = (a * 2 + l * .95 + 8) * 512 & 511; SPIN[(j * SW + i) * 2 + 1] = l * 88 & 511; } };
// how far out in the sea a spot is, in steps of 2: worked out once per spot, because it is asked for every picture
const OUTW = (WW + 1900) >> 1, OUT = new Uint8Array(OUTW * ((WH >> 1) + 420)); function seaD(x, y) { const q = (y >> 1) * OUTW + (x + 1100 >> 1); if (x < -1090 || x >= WW + 790) return 200; if (x < -300) { const e = shore(-300, y); return e > 0 ? 200 : Math.min(250, -e - 300 - x >> 1); } return OUT[q] || (OUT[q] = clamp(Math.round(-Math.max(shore(x, y), -Math.min(lineD(MOLE, x, y), 400)) / 2), 1, 250)); }
function moving(x, y, t, row) {
  moving.k = 0; const s9 = seaD(x, y) * 2, b = bay(x, y), i = (x - EYE.x + SW) >> 1, j = (y - EYE.y + SH) >> 1, X = (x - EYE.x) / EYE.a, Y = (y - EYE.y) / EYE.b, e = Math.sqrt(X * X + Y * Y);
  // foam: a line that comes and goes at the shore, and rows of low waves in front of it
  if (s9 < 46) { const n = wave(x * .021, y * .03 + t * .03), f = s9 * .15 - t * .9 + n * 5, w = Math.sin(f); if (s9 < 5 + n * 9 + Math.sin(t * .9 + n * 6) * 3) return K.sea[n + b * .2 > .5 ? 6 : 5]; if (w > .8 + s9 * .004 && n > .36) return K.sea[5]; }
  if (i >= 0 && j >= 0 && i < SW && j < SH && e < .9 + b * .34) {
    if (!SPIN) spin(); const q = (j * SW + i) * 2, u = SPIN[q] + t * 34, v = SPIN[q + 1] + t * 9, n = WAVE[(v * 2 & 511) << 9 | (u & 511)] * .62 + WAVE[(v * 5 & 511) << 9 | (u * 2 + t * 20 & 511)] * .38, r = clamp((e - .2) / .5, 0, 1), z = WAVE[(v * 1.3 + 90 & 511) << 9 | (u * .8 & 511)];
    if (e < .235 + (n - .5) * .13) return K.hole[e < .2 + (n - .5) * .13 ? 0 : 1];
    if (Math.abs(z - .5) < .03 * (1.1 - e) && WAVE[(v * 3 & 511) << 9 | (u * 1.5 + 200 & 511)] > .42) { moving.k = 5; return K.mag[Math.abs(z - .5) < .01 ? 3 : 2]; }
    return K.sea[clamp(Math.floor((n * (.62 + r * .52) - .16 + r * .14 + b * .1) * 7), 0, n > .74 && r > .3 ? 6 : 5)];
  }
  const n = wave(x * .008 + y * .006 + t * .04, y * .036 - x * .002 - t * .04) * .5 + wave(x * .034 - t * .07, y * .12 + x * .004) * .32 + wave(x * .0021 + 3, y * .0043 + t * .008) * .2, k = clamp(Math.floor((n * 1.06 - .1 + b * .09) * 7), 1, n > .74 ? 5 : 4); return K.sea[k];
}
const HAZE = hex('#3a3350'), GROUND = [K.slate, K.moss, K.wet, K.dune, K.ash];
function paint(x, y, row, face, slope, h, m, dx, dy) {
  if (m === 1) { out.e = 0; return 0; }
  const up = y - row, l = Math.hypot(dx, dy, 1), li = (dx * .55 + .72 - dy * .5) / l, dit = bay(x, row) * .09; let s = .52 + (li - .72) * .75; out.e = 0;
  const pick = (r, v) => r[clamp(Math.floor((v + dit) * r.length), 0, r.length - 1)], light = (r, v, e = 1) => { out.e = e; return r[clamp(v, 0, r.length - 1)]; }, fog = c => { const k = !NORTH && y < 1260 ? Math.round(smooth01(1260, FAR, y) * 6) / 6 : 0; return k ? mixc(c, HAZE, k * .7) : c; }, fine = (noise(x * .35, y * .5) - .5) * .13;
  if (m === 9) return moving(x, y, 0, row);
  if (m === 4) return paintBuilt(x, y, row, face, h, li, pick, light);
  if (m === 2) { const n = (noise(x * .05, row * .16) - .5) * .2, wet = h < 40 && row > y - 24 ? -.16 : 0; return pick(K.rock, .5 + wet + (li - .66) + (noise(x * .2, row * .2) - .5) * .26 + n); }
  if (m === 8) { const u = lineU(x, y); return face ? pick(K.plank, .16 + (h - (y - row) > 34 ? -.1 : .06)) : ih(Math.floor(u / 9), 7) > .955 ? K.sea[1] : pick(K.plank, .62 + (((u % 9) + 9) % 9 < 1.3 ? -.32 : 0) + (ih(Math.floor(u / 9), 5) - .5) * .26 + fine); }
  if (m === 6 || m === 7) { if (face) { const r = Math.floor(row / 9), q = x + (r & 1) * 12; return pick(K.brick, .34 + (((row % 9) + 9) % 9 < 1 || ((q % 24) + 24) % 24 < 1 ? -.2 : (ih(Math.floor(q / 24), r) - .5) * .16) + fine); } const e = plates(x, y * 1.4, 34), g = m === 6 ? lineD(MOLE, x, y) > -7 : 0; return pick(K.brick, g ? .82 + fine : e < 1.4 ? .24 : .6 + (plates.id - .5) * .2 + (li - .72) * .7 + fine); }
  // the edge of the land: dark wet rock, now and then with a glowing seam
  if (face && shore(x, y - 6) < 34 && m !== 3) { const c = noise(x * .06, row * .03) * .6 + noise(x * .16, row * .08) * .3; return pick(K.rock, .1 + c * .8 - (h - up < 6 ? .12 : 0)); }
  const vd = lineD(VEIN, x + (noise(x * .05, y * .05) - .5) * 26, y + (noise(x * .05 + 9, y * .05) - .5) * 20); if (vd < 0 && !face && slope < 2.6 && m !== 3 && lineD(BRIDGE, x, y) > 30) { const q = noise(x * .02 + 3, y * .03); return q > .42 ? light(K.mag, vd < -1.9 ? 3 : vd < -.7 ? 2 : 1, 2) : K.dark[0]; } if (vd < 3.4 && !m && dy > -.3) return pick(K.dark, .3 + fine);
  if (m === 18) return pick(K.wet, .22 + fine + (noise(x * .05, y * .06) - .5) * .2);
  if ((m === 5 || !m) && slope > 2.2 && (face || m === 5)) { const n = noise(x * .035, row * .012) * .5 + noise(x * .12, row * .06) * .4; return fog(pick(K.rock, .2 + n * .74 + (li - .6) * .4)); }
  const n = fbm(x * .02, y * .03), rd = lineD(ROAD, x, y), tr = lineD(TRAIL, x, y), wear = (noise(x * .05, y * .07 + 50) - .5) * 16; s = .56 + (li - .72) * .88 + (n - .5) * .5 + fine;
  if (m === 3) { const c = noise(x * .03 + 7, y * .012 + up * .01) - .5; return fog(pick(K.rock, .48 + (li - .7) * 1.15 + c * .36 + fine)); }
  if (rd + wear < 0) { const p = plates(x, y * 1.5, 25); return pick(K.road, p < 1.5 ? .2 : .6 + (li - .72) * .7 + (n - .5) * .3 + (plates.id - .5) * .2 + fine); }
  if (tr + wear * .5 < 0) return fog(pick(K.trail, .54 + (li - .72) * .8 + (n - .5) * .4 + fine));
  const jx = x + (noise(x * .05, y * .06) - .5) * 60, jy = y + (noise(x * .05 + 9, y * .06) - .5) * 44, z = zone(jx, jy), d = shore(x, y);
  if (z === 2 && d < 50) { const w = Math.sin(d * .3 + n * 7); return pick(K.wet, s - .16 + (w > .9 ? .2 : 0)); }
  const big = z !== 3 && z !== 2, e = plates(x + noise(x * .04, y * .05) * 16, y * 1.35, big ? 62 : 90), id = plates.id, on = noise(x * .009 + 7, y * .012 + 3); if (e < (big ? 1.5 : 1) && (big || on > .56)) return fog(pick(GROUND[z], s - .36)); if (big && e < 3.4 && dy > -.3) s += .09;
  const p = noise(x * .012 + 70, y * .016) + (noise(x * .08, y * .1) - .5) * .3; if (z === 0 && p > .78) return fog(pick(K.ash, s)); if (z === 1 && p < .36) return fog(pick(K.slate, s)); if (z === 3 && p > .72) return fog(pick(K.ash, s + .04)); if (z === 3 && Math.sin((y + noise(x * .02, y * .02) * 50) * .32) > .86 && n > .5) s += .1;
  return fog(pick(GROUND[z], s + (id - .5) * (big ? .16 : .04)));
}
// how far along its bridge a spot lies (for the planks)
function lineU(x, y) { let b = 1e9, u = 0; for (const [p, q] of at(BRIDGE, x, y)) { const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1, t = ((x - p[0]) * dx + (y - p[1]) * dy) / L, d = Math.abs((x - p[0]) * dy - (y - p[1]) * dx) / L + Math.max(0, -t, t - L); if (d < b) { b = d; u = (x * dx + y * dy) / L; } } return u; }
function paintBuilt(x, y, row, face, h, li, pick, light) {
  built(x, y); const p = built.p; if (!p) return K.brick[3]; const b = p.b ?? 60, X = x - p.x, up = (face ? p.y + p.d : y) - row - b, fine = (noise(x * .3, row * .35) - .5) * .16, r = Math.floor(up / 11), u = x + (r & 1) * 10, br = ((up % 11) + 11) % 11 < 1 || ((u % 20) + 20) % 20 < 1 ? -.2 : (ih(Math.floor(u / 20), r) - .5) * .18;
  if (!face) return pick(K.brick, .74 + (li - .7) * .3 + br * .4 + fine);
  if (p.t === 'arch' || p.w > 90) { const q = p.t === 'arch' ? Math.abs(X) : Math.abs((((X + 900) % 80) + 80) % 80 - 40), w = p.t === 'arch' ? 34 : 15, top = p.t === 'arch' ? 46 : 26, k = up < top ? w : w * Math.sqrt(Math.max(0, 1 - ((up - top) / (w * .9)) ** 2)); if (q < k && up > (p.t === 'arch' ? 0 : 14)) return K.hole[up < 30 ? 1 : 0]; if (q < k + 5 && up > 8) return pick(K.brick, .78 + fine); }
  return pick(K.brick, .5 + br + fine - X / (p.w || 1) * .08 - (up < 8 ? .12 : 0));
}
// how high things can reach up here: this much land south of a square has to be looked at too
function tallest(X0, R0) { return X0 > 5600 && R0 < 2300 ? 400 : R0 < 2000 && X0 < 2600 || X0 > 5200 ? 230 : 130; }
const MOVES = new Set([9]); // the sea and the maelstrom
// ---------------------------------------------------------------- where you can walk
const BARRED = new Set([1, 2, 4, 9]);
function solid(x, y) {
  if (x < 18 || !EAST && x > WW - 18 || !NORTH && y < 1072 || !SOUTH && y > WH - 40) return true; const h = yOf(x, y); if (BARRED.has(heightAt.m) || heightAt.m === 3 && peaks(x, y) > 40) return true;
  for (const [a, b] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) if (Math.abs(yOf(x + a, y + b) - h) > 7) return true; return false;
}
const barred = m => BARRED.has(m);
