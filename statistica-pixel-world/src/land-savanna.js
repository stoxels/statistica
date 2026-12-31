// ================================================================ The land of Sampling Savanna: golden grassland under a storm sky
// Everything here is pure calculation: ask heightAt(x, y) how high the land is and paint(...) what colour it has.
const K = {
  sand: R('#2e2219 #54402a #7e623a #a6864c #c6a662 #dcc382 #eddba6'), road: R('#4a3c2e #6e5a42 #94795a #b49a74 #cdb48c #e0cca8'), trail: R('#5a472e #80673f #a68852 #c4a669 #d8bf86'),
  rock: R('#15111c #251e2e #3a3042 #544758 #72626e #948288 #b8a6a4'), tan: R('#1e1820 #362b30 #544442 #766052 #987e64 #b89e7a #d2bc98'), slate: R('#120f1a #1f1a2a #302839 #473c4e #625466 #827082'),
  brick: R('#17131f #2c2632 #4a404a #6a5c60 #8c7c78 #ae9e92'), vio: R('#2c0c58 #5a20b0 #9448f0 #c88cff #f0dcff'), hole: R('#07040e #120a20 #24123e #3c1a6c #6a2cb4 #a45cf4 #e4c0ff'),
  dead: R('#15101a #281e22 #40302e #5a4538 #76604c'), cloth: R('#3a2430 #62404a #8e6660 #b8947a #d6ba96 #ecd8b4'), ash: R('#231d22 #3c3234 #5a4c46 #7a685a #988470 #b4a088 #ccbca4'), clay: R('#2e2414 #52401e #7a6028 #9e8034 #be9c44 #d6b85c #e8d284'),
  grass: R('#6a5424 #967830 #c49e44 #e6c86e'), leaf: R('#1e2414 #343c1a #525a24 #747a30 #969640 #b8b258'), gold: R('#b87818 #ffc840 #fff0a0'), blue: R('#3878c8 #70b8f0 #c0e8ff #ffffff'), lamp: R('#8a3c14 #e08428 #ffc458 #fff0b4'), fire: R('#c04818 #f08828 #ffc850 #fff4c0'),
  plaster: R('#1e1820 #3c3234 #64544e #8a7664 #ac967c #ccb698'), roof: R('#17131e #2a2232 #423648 #5e4c5c #7c6672 #9c848a'), rot2: R('#0c0716 #1a0e2e #2e1650 #48207c #6a34b0 #9458e0 #c89cff'), water: R('#12303c #1c4a56 #2a6a72 #42908e #6cb8ac #a4dccc #dcf8ec'),
};
// ---------------------------------------------------------------- where everything is (positions follow the painted map)
const CAMP = { x: 6060, y: 3560 }, GATE = { x: 6300, y: 4230 }, POST = { x: 950, y: 2210 }, HOLE = { x: 2460, y: 3080, a: 780, b: 410 }, CAVE = { x: 2540, y: 2950 }, SQ = { x: 4870, y: 1990 }, TOWN = { x: 4765, y: 2930 }, TENT = { x: 5880, y: 3200, r: 150 }, POOL = { x: 5900, y: 2680, a: 190, b: 88 };
// name, centre, size, arrival point
const PLACES = [
  ['The Sampling Station', 5930, 3300, 480, 5890, 3420], ['Frequency Town', 4765, 2900, 520, 4765, 2980], ['The Bimodal Assembly', 4870, 1930, 620, 4870, 2050], ["The Outlier's Cave", 2470, 3080, 720, 2520, 3180], ['Normal Distribution Bluffs', 3900, 3700, 620, 3900, 3900],
  ['The Central Limit Post', 950, 2250, 400, 960, 2350], ['The Monolith Field', 2900, 1300, 1300, 2950, 1330], ['The Waterhole', 5900, 2680, 330, 5880, 2810], ['The Burnt Sample', 1900, 4400, 360, 1900, 4205],
];
// the place of the guardian: a round patch of dry grass above the cliff, and scorched earth all around it. emberE: 1 at the edge of the patch
const EMBER9 = { x: 1900, y: 4410, a: 300, b: 190 }, BURN9 = R('#141016 #1f191e #2c2426 #3c3130 #50423c #66564a');
const emberE = (x, y) => Math.abs(x - EMBER9.x) > 640 || Math.abs(y - EMBER9.y) > 410 ? 9 : Math.hypot((x - EMBER9.x) / EMBER9.a, (y - EMBER9.y) / EMBER9.b);
// the same with a ragged edge: the ground is burnt from 1 to 1.42, and under the sleeping guardian below .2
const burnE = (x, y) => { const E = emberE(x, y); return E > 2 ? 9 : E + ((noise(x * .02, y * .027) - .5) * .34 + (noise(x * .09, y * .12) - .5) * .14) * smooth01(0, .5, E); }, burnt = (x, y) => { const q = burnE(x, y); return q < .2 || q > 1 && q < 1.42; };
const ROAD = lines([curve([[6300, 4260, 26], [6090, 3960, 26], [5800, 3600, 26], [5400, 3400, 24], [5150, 3130, 24], [4960, 2980, 26], [4765, 2950, 40]]), curve([[4765, 2950, 36], [4700, 2720, 26], [4720, 2520, 24], [4960, 2360, 24], [5020, 2200, 26], [4870, 2030, 50]])]);
let TRAIL0, WAY, TRAIL = lines(TRAIL0 = [
  [[4960, 2980, 18], [5320, 2800, 17], [5640, 2540, 17], [5850, 2270, 17], [5500, 2110, 17], [5100, 2130, 18]], [[4870, 2030, 20], [4480, 2090, 18], [4160, 1920, 17], [3860, 1600, 17], [3600, 1420, 17], [3060, 1330, 17], [2520, 1290, 17], [2100, 1560, 17], [1760, 2000, 17], [1610, 2370, 17]],
  [[1610, 2370, 16], [1250, 2440, 16], [960, 2370, 17], [700, 2700, 16], [980, 3230, 17], [1160, 3720, 16], [1690, 4130, 17], [2300, 4230, 16], [2980, 4180, 17], [3500, 4070, 16], [3900, 3910, 17], [4500, 3850, 16], [5100, 3780, 16], [5800, 3600, 18]],
  [[1610, 2370, 15], [1760, 2700, 16], [2060, 3090, 17], [2500, 3200, 20], [2900, 3190, 17], [3300, 3020, 16], [3800, 2960, 16], [4300, 3010, 16], [4765, 2950, 20]], [[2500, 3200, 16], [2660, 3480, 16], [2860, 3800, 16], [2980, 4180, 16]], [[1610, 2370, 14], [2200, 2260, 14], [2800, 2280, 14], [3400, 2320, 14], [4000, 2420, 14], [4720, 2520, 15]], [[3400, 2320, 13], [3300, 1900, 13], [3500, 1600, 13], [3600, 1420, 13]], [[5850, 2270, 13], [6150, 2500, 13], [6180, 2860, 13], [5980, 3080, 13], [5890, 3420, 14], [5800, 3600, 15]],
].map(curve));
let RIVER0; // the violet river: from the monoliths into the crater and out again
let RIVER = lines(RIVER0 = [[[3070, 1090, 16], [3290, 1300, 22], [3100, 1500, 26], [2830, 1660, 30], [3080, 1880, 34], [3560, 2060, 38], [3680, 2210, 40], [3420, 2470, 40], [3140, 2700, 40], [2960, 2900, 34], [2700, 3080, 0]], [[2250, 3130, 0], [2080, 3270, 34], [1840, 3470, 36], [1420, 3700, 32], [1080, 4010, 30], [820, 4240, 28], [700, 4460, 28]]].map(curve));
const CHASM = lines([
  [[3240, 3200, 0], [3460, 3240, 14], [3700, 3180, 16], [3960, 3260, 0]], [[2050, 3400, 0], [2180, 3640, 18], [2100, 3900, 20], [2240, 4080, 0]], [[1660, 3050, 0], [1420, 3010, 16], [1240, 3090, 14], [1090, 2980, 0]], [[2350, 2660, 0], [2230, 2480, 14], [2000, 2440, 16], [1880, 2300, 0]], [[1090, 2330, 0], [1300, 2220, 14], [1500, 2060, 0]], [[830, 2330, 0], [640, 2430, 14], [420, 2400, 0]],
  [[3780, 2130, 0], [4000, 2150, 18], [4180, 2230, 0]], [[3330, 3790, 0], [3180, 3920, 14], [3230, 4090, 0]], [[4500, 3650, 0], [4720, 3560, 16], [4960, 3620, 0]], [[3340, 1420, 0], [3480, 1230, 12], [3700, 1170, 0]], [[2560, 1500, 0], [2380, 1420, 12], [2200, 1230, 0]],
].map(curve));
const SPOT = index([[2500, 3040, 520, 260, 1], [950, 2260, 210, 130, .95], [2950, 1290, 760, 160, .52], [3900, 3760, 420, 130, .5], [4870, 1880, 460, 130, .34], [3500, 2150, 280, 200, .5]], p => [p[0] - p[2] * 3, p[1] - p[3] * 3, p[0] + p[2] * 3, p[1] + p[3] * 3]);
const rot = (x, y) => { let b = 0; for (const p of at(SPOT, x, y)) b = Math.max(b, bump(x, y, p[0], p[1], p[2], p[3]) * p[4]); const c = lineD(CHASM, x, y), r = lineD(RIVER, x, y); if (c < 90) b = Math.max(b, .82 * (1 - Math.max(0, c) / 90)); if (r < 90) b = Math.max(b, .62 * (1 - Math.max(0, r) / 90)); return b; };
// ---------------------------------------------------------------- buildings: box, gable (roof ridge along x or y), spire (steep pyramid roof), tent
const PARTS = [], part = (t, s, x, y, o) => PARTS.push({ t, s, x, y, id: PARTS.length, ...o });
// The Bimodal Assembly: the heights of its houses have two peaks, and a high tower stands on each
{ const r = rng(311), two = x => Math.exp(-(((x - 4590) / 130) ** 2)) + Math.exp(-(((x - 5150) / 130) ** 2)); for (const [y, xs] of [[1770, [4250, 4345, 4440, 4530, 4650, 4740, 4840, 4925, 5020, 5095, 5210, 5300, 5390, 5480]], [1880, [4270, 4365, 5380, 5470]], [2010, [4330, 5420]]]) for (const x of xs) { const h = 26 + two(x) * 62 + r() * 12, ruin = r() < .3; part(ruin ? 'box' : 'gable', 'dark', x, y, { w: 34 + r() * 8, d: 26, h: ruin ? 34 : h, g: .9 + r() * .4, ridge: r() < .4 ? 'x' : 'y', ruin, door: (r() - .5) * 24 }); }
  for (const [x, h, sp] of [[4590, 128, 118], [5150, 158, 128]]) { part('gable', 'dark', x, 1868, { w: 58, d: 42, h: 74, g: .9, ridge: 'y', big: 1 }); part('spire', 'dark', x, 1884, { w: 27, d: 24, h, sp, tower: 1 }); for (const q of [-1, 1]) { part('spire', 'dark', x + q * 70, 1898, { w: 12, d: 11, h: 64, sp: 44 }); part('spire', 'dark', x + q * 70, 1836, { w: 13, d: 11, h: 92, sp: 48 }); } } }
// Frequency Town: crooked houses around a market square
for (const [x, y, w, d, h, ridge, ruin] of [[4430, 2700, 46, 30, 50, 'x'], [4545, 2680, 38, 30, 64, 'y'], [4850, 2690, 44, 32, 70, 'y'], [4960, 2700, 42, 30, 46, 'x'], [5070, 2740, 40, 30, 40, 'x', 1], [4350, 2800, 40, 32, 58, 'y'], [4470, 2820, 44, 30, 42, 'x'], [5010, 2840, 42, 30, 60, 'y'], [5130, 2880, 40, 30, 44, 'x'], [4310, 2920, 44, 30, 40, 'x', 1], [4440, 2935, 38, 30, 54, 'y'], [4380, 3100, 44, 30, 46, 'x'], [4520, 3120, 40, 32, 52, 'y'], [4660, 3150, 44, 30, 40, 'x'], [4850, 3150, 40, 32, 50, 'y'], [4990, 3190, 44, 30, 40, 'x', 1], [4600, 2580, 40, 28, 44, 'x', 1], [4860, 2560, 40, 28, 38, 'x']]) part(ruin ? 'box' : 'gable', 'town', x, y, { w, d, h: ruin ? 32 : h, g: ridge === 'x' ? .95 : .85, ridge, ruin, door: ih(x, y) * 30 - 15 });
part('spire', 'town', 4300, 2720, { w: 24, d: 20, h: 92, sp: 52 });
// The Central Limit Post, the big tent, and walls that were left out in the grass
part('box', 'post', POST.x, POST.y, { w: 58, d: 32, h: 172, bat: 1 }); part('tent', 'tent', TENT.x, TENT.y, { r: TENT.r, h: 44 });
for (const [x, y] of [[5500, 4060], [3300, 2560], [1300, 1700], [600, 3500], [1950, 2050], [4150, 1300], [5750, 1500], [3050, 3560], [1300, 4260], [5350, 2380], [6250, 1950]]) part('box', 'dark', x, y, { w: 52, d: 36, h: 32, ruin: 1, door: ih(x, 3) * 40 - 20 });
const BUILT = index(PARTS, p => { const w = p.w ?? p.r, d = p.d ?? p.r; return [p.x - w - 14, p.y - d - 14, p.x + w + 14, p.y + d + 14]; });
function built(x, y) {
  let h = 0; built.p = null;
  for (const p of at(BUILT, x, y)) {
    const X = x - p.x, Y = y - p.y, ax = Math.abs(X), ay = Math.abs(Y); let v = p.h;
    if (p.t === 'tent') { const d = Math.hypot(X, Y * 1.45) / p.r, a = Math.atan2(Y * 1.45, X), k = d * (1 + .035 * Math.cos(a * 12)); if (k > 1) continue; v = p.h + 88 * (1 - k) ** 1.25 + (k < .06 ? 16 : 0); }
    else {
      if (ax > p.w || ay > p.d) continue;
      if (p.ruin) { if ((ax < p.w - 7 && ay < p.d - 6) || Y > 0 && Math.abs(X - p.door) < 12) continue; v = p.h * (1.25 - Math.max(0, noise(x * .04 + p.id * 5, y * .04) - .35) * 3) + (ih(Math.floor(x / 7), p.id) > .5 ? 5 : 0); if (v < 5) continue; }
      else if (p.t === 'gable') v += p.ridge === 'x' ? (p.d - ay) * p.g : (p.w - ax) * p.g; else if (p.t === 'spire') v += (1 - Math.max(ax / p.w, ay / p.d)) ** 1.15 * p.sp; else if (p.bat && (ax > p.w - 6 || ay > p.d - 6)) v += (ay > p.d - 6 ? Math.floor((X + 600) / 12) & 1 : Math.floor((Y + 600) / 12) & 1) ? 13 : 3;
    }
    if (v > h) { h = v; built.p = p; }
  }
  return h;
}
// ---------------------------------------------------------------- the shape of the land
const HERD = [[4000, 3350], [3700, 2700], [3000, 2480], [2300, 2050], [1500, 2700], [5400, 3950], [4400, 3400], [1950, 1800], [600, 3050], [3900, 1950]]; // where the herds graze: all along the same route
const QUIET = [[5930, 3300, 330, 430], [4730, 2880, 470, 570], [4870, 1920, 640, 740], [2460, 3080, 800, 900], [3900, 3700, 640, 740], [950, 2260, 230, 330], [5900, 2680, 210, 300], [6290, 4260, 160, 230], ...PARTS.filter(p => p.ruin).map(p => [p.x, p.y, 70, 130])], QUIETS = index(QUIET, q => [q[0] - q[3], q[1] - q[3], q[0] + q[3], q[1] + q[3]]);
const calm = (x, y) => { let k = Math.min(smooth01(16, 120, lineD(ROAD, x, y)), smooth01(14, 100, lineD(TRAIL, x, y)), smooth01(10, 80, lineD(CHASM, x, y)), smooth01(16, 90, lineD(RIVER, x, y)), NORTH ? Math.max(smooth01(1120, 1220, y), smooth01(1060, 980, y)) : smooth01(1120, 1220, y)); for (const q of at(QUIETS, x, y)) k = Math.min(k, smooth01(q[2], q[3], Math.hypot(x - q[0], (y - q[1]) * 1.3))); return k; };
// the bluffs: five table mountains whose heights follow a bell curve. centre, half width, half depth, height
const BLUFF = [[3330, 3700, 70, 44, 48], [3580, 3670, 108, 60, 88], [3900, 3640, 150, 76, 168], [4220, 3670, 108, 60, 88], [4470, 3700, 70, 44, 48]];
// the monolith field: hundreds of samples, and together their heights form a bell curve too
const COLS = (() => { const r = rng(626), o = []; for (let t = 0; t < 5000 && o.length < 215; t++) { const x = 900 + r() * 4300, y = 1095 + r() ** 1.3 * 560, bell = Math.exp(-(((x - 2950) / 780) ** 2)); if (r() > .25 + bell * .75 || r() > .3 + bell && y > 1300) continue; const w = 15 + r() * 15, H = (34 + 250 * bell * (.25 + r() * .75)) * (1 - (y - 1095) / 1100); if (lineD(TRAIL, x, y) < w + 22 || lineD(RIVER, x, y) < w + 14 || lineD(CHASM, x, y) < w + 8 || o.some(c => Math.abs(c[0] - x) < c[2] + w + 22 && Math.abs(c[1] - y) < 52)) continue; o.push([x | 0, y | 0, w, w * .44, H, (r() - .5) * .08, o.length]); } return o; })(), COLI = index(COLS, c => [c[0] - 50, c[1] - 50, c[0] + 50, c[1] + 50]);
// round heaps of boulders out in the grass
const CRAG = (() => { const r = rng(8181), o = []; for (let t = 0; t < 1500 && o.length < 62; t++) { const x = 100 + r() * 6400, y = 1300 + r() * 3050, w = 20 + r() * r() * 60; if (calm(x, y) < .95 || lineD(TRAIL, x, y) < w + 30 || lineD(ROAD, x, y) < w + 40 || HERD.some(h => Math.hypot(h[0] - x, h[1] - y) < 190) || COLS.some(c => Math.hypot(c[0] - x, c[1] - y) < w + 70) || o.some(c => Math.hypot(c[0] - x, c[1] - y) < c[2] + w + 30 && r() < .8)) continue; o.push([x, y, w, w * (.55 + r() * .25), 16 + w * (.45 + r() * .5)]); }
  // the two ways in from Probability Peaks: the southern trail, and a path that comes down from the high plateau
  // ... and the two ways out to Regression Rift: from the waterhole up to the lake, and a fork from the cave road past the table mountains
  const ways = [curve([[-76, 4330, 18], [144, 4290, 18], [344, 4160, 17], [584, 3890, 17], [824, 3600, 16], [994, 3290, 17]]), curve([[-671, 3085, 16], [-546, 3010, 16], [-346, 2860, 16], [-96, 2760, 16], [144, 2680, 16], [424, 2670, 16], [700, 2700, 16]]), curve([[6165, 2560, 15], [6350, 2600, 15], [6560, 2560, 15], [6770, 2480, 15], [6970, 2400, 15], [7076, 2300, 14]]), curve([[6230, 4160, 20], [6400, 3900, 18], [6560, 3620, 18], [6756, 3420, 17], [7076, 3395, 16], [7416, 3260, 16]]),
  // in the joined land three trails come down from The Nexus, between the monoliths and around them
  ...NORTH ? [curve([[1660, 430, 18], [1480, 560, 18], [1200, 720, 18], [920, 870, 18], [720, 1040, 18], [700, 1200, 17], [710, 1380, 16], [830, 1550, 16], [1000, 1695, 16], [1160, 1845, 16], [1390, 1885, 16], [1530, 2020, 16], [1560, 2160, 16], [1610, 2300, 16]]), curve([[3380, 600, 30], [3440, 740, 24], [3560, 880, 20], [3670, 1010, 17], [3760, 1085, 13], [3846, 1170, 13], [3844, 1245, 13], [3764, 1286, 13], [3722, 1350, 13], [3700, 1430, 14], [3600, 1420, 16]]), curve([[4860, 425, 18], [4980, 550, 18], [5180, 660, 18], [5340, 800, 18], [5440, 960, 18], [5460, 1120, 18], [5460, 1300, 17], [5470, 1520, 16], [5570, 1700, 16], [5585, 1860, 16], [5540, 2010, 16], [5500, 2110, 16]])] : []]; WAY = lines(ways); TRAIL = lines([...TRAIL0, ...ways]);
  return o.filter(c => lineD(TRAIL, c[0], c[1]) > c[2] + 24 && emberE(c[0], c[1]) > 1.6 + c[2] / 190); })();
if (NORTH) RIVER = lines([...RIVER0, curve([[3070, 1096, 16], [3110, 1030, 14], [3080, 970, 9], [3100, 920, 0]])]); // it rises from a spring on the slope
const MESA = index([...BLUFF.map(b => [...b, 1]), ...CRAG], c => [c[0] - c[2] - 110, c[1] - c[3] - 110, c[0] + c[2] + 110, c[1] + c[3] + 110]);
const RAMP = [[3290, 3850, 3510, 3690, 30]], FAR = 1010; // beyond FAR there is only sky
function rawHeight(x, y) {
  if (!NORTH && y < FAR) { rawHeight.m = 1; return 0; }
  let m = 0, h = 10 + fbm(x * .0026, y * .0036) * 34; const cm = calm(x, y); h = lerp(16, h, .25 + cm * .75); if (y < 1130) h = NORTH ? h + 104 * smooth01(1090, 540, y) : lerp(8, h, smooth01(FAR, 1130, y));
  // long soft steps in the land
  if (cm > 0) { const n = fbm(x * .0022 + 150, y * .0034 + 50), tw = lerp(.012, .09, smooth01(.3, .55, noise(x * .004 + 9, y * .005))), k = smooth01(.56 - tw, .56 + tw, n); h += 26 * k * cm; if (tw < .03 && k > .02 && k < .98 && cm > .35) m = 3; }
  // the crater: steep all around, gentle where a path leads in
  { const E = Math.hypot((x - HOLE.x) / HOLE.a, (y - HOLE.y) / HOLE.b) + (noise(x * .007, y * .009) - .5) * .13; if (E < 1.25) { const s = lerp(.7, .968, smooth01(24, 120, Math.min(lineD(TRAIL, x, y), lineD(RIVER, x, y) + 20))), k = 1 - smooth01(s, 1, E); h = lerp(h, 22, 1 - smooth01(1, 1.25, E)); h += E > 1 ? 7 * (1 - smooth01(1, 1.12, E)) : 7 * smooth01(.9, 1, E); h -= 62 * k; if (k > .02) m = k < .97 && s > .9 ? 3 : 16; } }
  // the mound with the cave
  { const dx = (x - CAVE.x) / 215, dy = (y - CAVE.y) / (y > CAVE.y ? 62 : 120), E = Math.hypot(dx, dy) + (noise(x * .03, y * .03) - .5) * .22; if (E < 1) { h += 128 * Math.min(1, (1 - E) * (y > CAVE.y ? 3.4 : 1.7)) ** .8 * (.86 + noise(x * .035 + 9, y * .05) * .3); m = 17; } }
  for (const c of at(MESA, x, y)) {
    if (c[5]) { const dx = Math.abs(x - c[0]) - c[2], dy = Math.abs(y - c[1]) - c[3], a = Math.atan2(y - c[1], x - c[0]), flute = (noise(a * 5 + c[0], 4) - .5) * 26 + (noise(a * 14 + c[0], 9) - .5) * 12, d0 = (dx > 0 || dy > 0 ? Math.hypot(Math.max(0, dx), Math.max(0, dy) * 1.35) : Math.max(dx, dy)) , d = d0 + flute * smooth01(-26, 2, d0); if (d < 110) { const top = c[4] * smooth01(5, -9, d), skirt = c[4] * .42 * Math.exp(-Math.max(0, d) / 30) * (.6 + lerp(.5, noise(a * 7 + 3, d * .02), smooth01(-24, 4, d)) * .8); if (d < 6) { h = Math.max(h, 14 + skirt * .8 + top * .62 + (noise(x * .03, y * .04) - .5) * 5); m = 5; } else { h += skirt * .8 * smooth01(110, 70, d); if (skirt > 9 + noise(x * .06, y * .06) * 9) m = 5; } } }
    else { const dx = (x - c[0]) / c[2], dy = (y - c[1]) / c[3], E = Math.hypot(dx, dy) + (noise(x * .05, y * .06) - .5) * .4; if (E < 1) { h += c[4] * Math.sqrt(1 - E * E) * (.75 + noise(x * .06 + 5, y * .08) * .5); m = 2; } }
  }
  { const E = Math.hypot((x - POOL.x) / POOL.a, (y - POOL.y) / POOL.b) + (noise(x * .014, y * .018) - .5) * .3; if (E < 1) { h = 4; m = 9; } else if (E < 1.35) { h = lerp(6, h, (E - 1) / .35); if (E < 1.16) m = 18; } }
  const rv = lineD(RIVER, x, y); if (rv < 24) { const w = rv + (noise(x * .03, y * .04) - .5) * 30; if (w < 14) { const b = Math.min(lineD(ROAD, x, y), lineD(TRAIL, x, y)) + (noise(x * .09, y * .09) - .5) * 6; if (b > 7) { if (w < 0) { h -= 13; m = 9; } else h -= 13 * smooth01(14, 0, w); } } }
  const cd = lineD(CHASM, x, y); if (cd < 14) { const c = cd + (noise(x * .045, y * .06) - .5) * 24; if (c < 0) { const b = Math.min(lineD(ROAD, x, y), lineD(TRAIL, x, y)) + (noise(x * .09, y * .09) - .5) * 6; if (b > 6) { h = Math.min(h, 12) - 74 * smooth01(0, -5, c) * smooth01(6, 9, b); m = 11; } } }
  // the guardian's place is almost flat, without cracks and steps
  { const E = emberE(x, y); if (E < 2) { h = lerp(lerp(24, 30, smooth01(.5, 1.3, E)), h, smooth01(1.4, 2, E)); if (E < 1.6) m = 0; } }
  for (const c of at(COLI, x, y)) { const X = x - c[0], Y = y - c[1]; if (Math.abs(X) < c[2] + (noise(y * .2, c[6]) - .5) * 2 && Math.abs(Y) < c[3]) { h = 12 + c[4] + X * c[5] * 3 + (noise(x * .14, y * .14 + c[6]) - .5) * 9; m = 12; } else if (m === 0 && Math.abs(X) < c[2] + 13 && Math.abs(Y) < c[3] + 12) h += 5 * smooth01(13, 0, Math.max(Math.abs(X) - c[2], Math.abs(Y) - c[3])); }
  const bh = built(x, y); if (bh > 4) { h = 14 + bh; m = 4; }
  rawHeight.m = m; return h;
}
for (const r of RAMP) { r[5] = rawHeight(r[0], r[1]); r[6] = rawHeight(r[2], r[3]); }
function heightAt(x, y) {
  for (const r of RAMP) { const dx = r[2] - r[0], dy = r[3] - r[1], l = Math.hypot(dx, dy), t = ((x - r[0]) * dx + (y - r[1]) * dy) / (l * l), s = Math.abs((x - r[0]) * dy - (y - r[1]) * dx) / l; if (t > 0 && t < 1 && s < r[4] + (noise(x * .08, y * .08) - .5) * 8) { const e = lerp(r[5], r[6], t), k = Math.min(smooth01(0, .12, t), smooth01(1, .93, t)); const h = k < 1 ? lerp(rawHeight(x, y), e, k) : e; heightAt.m = 10; return h; } }
  const h = rawHeight(x, y); heightAt.m = rawHeight.m; return h;
}
// ---------------------------------------------------------------- colouring
const seam = (x, y, s) => Math.abs(noise(x * .021 * s + 31, y * .024 * s + 17) - .5 + (noise(x * .1, y * .1) - .5) * .12);
// the violet river and the clean waterhole
function moving(x, y, t) {
  const b = bay(x, y); if (Math.abs(x - POOL.x) < 260 && Math.abs(y - POOL.y) < 130) { const n = noise(x * .03 + t * .16, y * .08 - t * .08) * .6 + noise(x * .09 - t * .22, y * .2 + 50) * .4, E = Math.hypot((x - POOL.x) / POOL.a, (y - POOL.y) / POOL.b); moving.k = 0; return K.water[clamp(Math.floor((n * .8 + E * .22 - .08 + b * .1) * 7), 0, 6)]; }
  const n = noise(x * .022 + t * .1, y * .035 - t * .3) * .6 + noise(x * .07 - t * .12, y * .09 - t * .5) * .4, w = lineD(RIVER, x, y), k = clamp(Math.floor((n * .86 + clamp(-w / 60, 0, .3) - .27 + b * .1) * 7), 0, 6); moving.k = k > 3 ? 6 : 0; return K.rot2[k];
}
// every region has its own ground: 0 golden sand, 1 ashen earth near the corruption, 2 dry grass
const woods = (x, y) => noise(x * .0021 + 8, y * .0029 + 31);
const zone = (x, y) => { const j = (bay(x, y) - .5) * .05 + (noise(x * .05, y * .07) - .5) * .1; if (rot(x, y) + j * 3 > .5) return 1; return meadow(x, y) + j > .47 ? 2 : 0; };
const meadow = (x, y) => noise(x * .0019 + 33, y * .0026 + 5) * .75 + noise(x * .007 + 3, y * .01) * .25 + .22 * bump(x, y, POOL.x, POOL.y, 380, 230) - .3 * bump(x, y, 2460, 3080, 800, 460);
const line = (x, y, a, b, c, d) => { const dx = c - a, dy = d - b, t = clamp(((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(x - a - dx * t, y - b - dy * t); };
const arch = (u, v, w, h) => v > 0 && Math.abs(u) < (v < h ? w : w * (1 - ((v - h) / (w * 1.7)) ** 1.6));
const HAZE = hex('#8c7482');
function paint(x, y, row, face, slope, h, m, dx, dy) {
  if (m === 1) { out.e = 0; return 0; }
  const up = y - row, l = Math.hypot(dx, dy, 1), li = (dx * .55 + .72 - dy * .5) / l, dit = bay(x, row) * .09, bad = rot(x, y); let s = .52 + (li - .72) * .75; out.e = 0;
  const pick = (r, v) => r[clamp(Math.floor((v + dit) * r.length), 0, r.length - 1)], light = (r, v) => { out.e = 1; return r[clamp(v, 0, r.length - 1)]; }, crack = (u, v, s, w = .012) => { const q = seam(u, v, s); if (q < w) { out.e = 2; return K.vio[q < w * .45 ? 3 : 1]; } return 0; };
  if (m === 9) return moving(x, y, 0);
  if (m === 11) { const deep = clamp(-up / 58, 0, 1) + (noise(x * .1, up * .08) - .5) * .5; if (deep > .72) { out.e = 1; return K.hole[clamp(Math.floor(2 + (deep - .72) * 9 + noise(x * .07, y * .1) * 2 + bay(x, row) * .6), 2, 6)]; } return pick(noise(x * .03, 8) > .5 ? K.tan : K.slate, .72 - deep * .62 + (noise(x * .22, up * .05) - .5) * .4); }
  if (m === 12) {
    // a monolith: lit front, dark right side, chips and glowing cracks
    let c = null; for (const q of at(COLI, x, y)) if (Math.abs(x - q[0]) < q[2] + 2 && Math.abs(y - q[1]) < q[3] + 1) c = q; if (!c) return K.rock[2]; const u = (x - c[0]) / c[2], far = smooth01(1300, 1095, c[1]) * .34; let v;
    if (!face) v = .72 + (noise(x * .2, y * .2) - .5) * .3; else { v = (u < .38 ? .47 - u * .08 : .24) + (noise(x * .18 + c[6], up * .05) - .5) * .26 + (noise(x * .05 + c[6], up * .12) - .5) * .16 + (u < -.86 ? .16 : 0) - (Math.abs(u - .38) < .06 ? -.1 : 0) - (up < 18 ? .1 : 0); if (ih(c[6], 7) > .5) { const g = crack(x + c[6] * 40, up, 1.5, .014 * smooth01(150, 20, up)); if (g) return g; } if (noise(x * .03 + c[6], up * .02) > .72 && (up % 23) < 1.2) v -= .16; }
    const col = pick(K.rock, v); return far > .02 ? mixc(col, HAZE, Math.round(far * 6) / 6) : col;
  }
  if (m === 5) { // bluffs: fluted dark rock, worn light tops
    if (!face && li > .55 && slope < 3) { const p = plates(x + noise(x * .07, y * .07) * 12, y * 1.4, 30); return pick(K.tan, p < 1.3 ? .24 : .56 + (plates.id - .5) * .2 + (li - .72) * .5 + (noise(x * .3, y * .4) - .5) * .18); }
    const g = bad > .2 && crack(x, up, 1.8); if (g) return g; return pick(K.rock, .43 + (li - .6) * .55 + (noise(x * .13, up * .015 + 5) - .5) * .7 + (noise(x * .02, up * .13) - .5) * .34 - (up < 14 ? .1 : 0) + (noise(x * .3, row * .3) - .5) * .12);
  }
  if (m === 17) { // the mound of the Outlier's Cave
    const u = x - CAVE.x + (noise(up * .06, 4) - .5) * 8, v = up + 24, deep = 58 - Math.abs(u); if (y > CAVE.y - 14 && deep > 0 && v < Math.sqrt(deep * (116 - deep)) * 1.32 + (noise(x * .13, 7) - .5) * 9) { const k = clamp(deep / 40, 0, 1) * clamp(1.1 - v / 90, .2, 1); if (deep < 6 || v > Math.sqrt(deep * (116 - deep)) * 1.32 - 6) return K.hole[2]; return v < 16 && noise(x * .13, 5) > .6 && k < .8 ? light(K.hole, 3) : K.hole[k > .4 ? 0 : 1]; }
    const g = crack(x, up, 1.4); if (g) return g; const f = noise((x - CAVE.x) * .05 + up * .03, up * .014), f2 = noise((x - CAVE.x + 7) * .05 + up * .03, up * .014); return pick(K.rock, .46 + (f2 - f) * 2.3 + (li - .6) * .4 + (noise(x * .2, up * .16) - .5) * .26);
  }
  if (m === 4) return paintBuilt(x, y, row, face, up - 14, h - 14, li, pick, light);
  if (m === 2) { const c = noise(x * .035, y * .05); return pick(c > .5 ? K.tan : K.ash, .5 + (li - .66) * 1 + (noise(x * .2, row * .2) - .5) * .26 + (noise(x * .05, row * .16) - .5) * .2 - (up < 10 ? .06 : 0)); }
  if (m === 3 && face) { const g = bad > .3 && crack(x, up, 2); if (g) return g; return pick(bad > .3 ? K.rock : K.tan, .52 + (noise(x * .16, up * .02 + 5) - .5) * .7 + (noise(x * .02, up * .14) - .5) * .4 + (h - up < 4 ? .2 : 0)); }
  // open ground
  const zn = zone(x, y), G = zn === 1 ? K.ash : zn === 2 ? K.clay : K.sand, n = fbm(x * .02, y * .03), fine = (noise(x * .35, y * .5) - .5) * .13, wx = x + noise(x * .04, y * .05) * 16, wy = y * 1.35 + noise(x * .04 + 9, y * .05) * 16, e = plates(wx, wy, 46), id = plates.id;
  s = .6 + (li - .72) * .85 + (n - .5) * .5 + fine; if (m === 16 || m === 3) { if (slope < 4 && bad > .3 && e < 3 && noise(x * .011 + 4, y * .014 + 60) > .57) { out.e = 2; return K.vio[e < .7 ? 3 : e < 1.5 ? 2 : 0]; } if (e < 1.4) return pick(K.rock, .12); return pick(K.rock, s - .06 + (id - .5) * .13 + (noise(x * .006, y * .009) - .5) * .25); }
  if (m === 18) return pick(K.clay, .34 + fine * 2);
  if (m === 10) return pick(K.trail, .58 + (li - .72) * .5 + fine * 2);
  const rd = lineD(ROAD, x, y), wear = (noise(x * .05, y * .07 + 50) - .5) * 18, haze = !NORTH && y < 1110 ? Math.round(smooth01(1110, FAR, y) * 5) / 5 : 0, done = c => haze ? mixc(c, HAZE, haze * .8) : c;
  // cobbles in the two towns, wheel tracks on the road outside
  const city = Math.min(Math.hypot((x - TOWN.x) / 210, (y - TOWN.y) / 130), Math.hypot((x - SQ.x) / 330, (y - SQ.y) / 100)) + (noise(x * .03, y * .04) - .5) * .4; if (city < 1) { const p = plates(x + noise(x * .1, y * .1) * 4, y * 1.5, 16); if (plates.id > .08 + smooth01(.7, 1, city) * .6) return pick(K.brick, p < 1.4 ? .2 : .6 + (plates.id - .5) * .3 + fine); }
  if (slope < 4 && bad > .36 && e < (bad - .3) * 5.4 && noise(x * .017, y * .02 + 60) > .34) { if (e < (bad - .42) * 3) { out.e = 2; return K.vio[e < .5 ? 3 : e < 1.2 ? 2 : 1]; } return K.hole[1]; }
  // around the guardian: burnt black, with cracks that still glow; under it a bed of ash
  if (!face && emberE(x, y) < 1.8 && !(lineD(TRAIL, x, y) + wear * .5 < 0)) {
    const q = burnE(x, y) + dit * .8 - .04, bed = q < .2; if (bed || q > .97 && q < 1.42) {
      if (e < (bed ? 2 : 1.5) && noise(x * .013 + 4, y * .017 + 60) > (bed ? .3 : .56)) { out.e = 2; return K.fire[e < .7 ? 1 : 0]; }
      return bed ? pick(K.ash, s - .3 + q + fine) : pick(BURN9, s - .2 + smooth01(1.2, 1.42, q) * .2 + smooth01(1.08, .97, q) * .22 + (id - .5) * .16 + fine - (e < 1 ? .14 : 0));
    }
  }
  if (rd + wear < 0) { const c = Math.abs(rd + 13 + wear * .3); return pick(K.road, .6 + (li - .72) * .7 + (n - .5) * .4 + fine - (c < 2.4 ? .15 : 0) + (noise(x * .2, y * .25) > .78 ? .16 : 0)); }
  if (lineD(TRAIL, x, y) + wear * .5 < 0) return done(pick(K.trail, .6 - (zn === 0 && lineD(WAY, x, y) + wear * .5 < 0 ? .16 : 0) + (li - .72) * .8 + (n - .5) * .4 + fine));
  if (chalkAt(x, y)) return G[1];
  if (zn === 2) { const b = noise(x * .5, y * .16) + noise(x * .09, y * .13) * .5; return done(pick(K.clay, s - .1 + (b - .75) * .34)); }
  if (noise(x * .009 + 7, y * .012 + 3) > .4 && slope < 4 && e < 1) return done(pick(G, s - .3));
  if (bad > .3) s -= (bad - .3) * .4; return done(pick(G, s + (id - .5) * .07));
}
// walls, roofs and the tent; up and h count from the foot of the building
function paintBuilt(x, y, row, face, up, h, li, pick, light) {
  built(x, y); const p = built.p; if (!p) return K.brick[3]; const X = x - p.x, Y = y - p.y, fine = (noise(x * .3, row * .35) - .5) * .16, C0 = p.s === 'town' ? K.plaster : p.s === 'post' ? K.brick : K.slate, lit = ih(p.id, 41) > .45;
  const bricks = (w, hh) => { const r = Math.floor(up / hh), u = x + (r & 1) * w / 2; return ((up % hh) + hh) % hh < 1 || ((u % w) + w) % w < 1 ? -.18 : (ih(Math.floor(u / w), r) - .5) * .2; };
  if (p.t === 'tent') {
    const a = Math.atan2(Y * 1.45, X), d = Math.hypot(X, Y * 1.45) / p.r, t = a / TAU * 24, i = Math.floor(t + 48), f = t + 48 - i; let v = .62 - X / p.r * .26 + Math.sin(f * Math.PI) * .12 + fine * .7; if (d < .07) return pick(K.gold, .5 - X * .04);
    if (up < 40 && Y > 0) { if (Math.abs(X) < 26 - up * .32) return Math.abs(X) < 10 && up < 26 ? light(K.lamp, up < 14 ? 1 : 0) : K.hole[1]; if (Math.abs(X) < 32 - up * .3) return pick(K.cloth, .86); if (up > 33) return pick(K.cloth, v + (Math.floor(X / 5) & 1 ? .2 : -.1)); return pick(i & 1 ? K.cloth : K.roof, v - .14); }
    if (up < 52 && d > .9) return pick(K.cloth, Math.floor(a * 40) & 1 ? .9 : .4); const c = Math.abs(d - .62); if (c < .05) return pick(K.cloth, (Math.floor(a * 26) & 1 ? .3 : .8) - X / p.r * .2); if (noise(x * .07 + 3, y * .09) > .77) return pick(K.cloth, .16); return pick(i & 1 ? K.cloth : K.roof, v + (i & 1 ? 0 : .06));
  }
  if (!face || (p.t === 'gable' || p.t === 'spire') && h > p.h + 2 && (p.t === 'spire' || p.ridge === 'x')) {
    if (p.t === 'gable') { if (p.ridge === 'x') { const t = p.d - Math.abs(Y), r = Math.floor((t + up * .4) / 4); return pick(K.roof, (Y > 0 ? .56 : .4) + (t > p.d - 1.5 ? .24 : 0) + (((x + (r & 1) * 4) % 8 + 8) % 8 < 1 || ((t + up * .4) % 4) < .9 ? -.12 : 0) + fine + (noise(x * .05, y * .08 + p.id) > .72 ? -.22 : 0)); } const k = Math.abs(X), r = Math.floor(k / 4); return pick(K.roof, (X < 0 ? .62 : .36) + (k < 1.5 ? .2 : 0) + (k % 4 < 1 || ((y + (r & 1) * 3) % 7 + 7) % 7 < 1 ? -.12 : 0) + fine + (noise(x * .06, y * .06 + p.id) > .74 ? -.22 : 0)); }
    if (p.t === 'spire') { const k = X / (p.w * Math.max(.12, 1 - (h - p.h) / p.sp)); return pick(K.roof, (k < -.25 ? .66 : k < .3 ? .5 : .28) + (up % 9 < 1 ? -.12 : 0) + fine); }
    return pick(C0, .72 + (li - .72) * .3 + fine);
  }
  if (p.s === 'post') { // the watchtower with the formulas of the Central Limit Theorem
    if (up > 142) { if (up < 150) return pick(C0, Math.floor((X + 600) / 9) & 1 ? .16 : .76); return pick(C0, .62 + bricks(16, 9) + fine - X / p.w * .1); }
    if (Math.abs(X) < 11 && up < 30 && arch(X, up, 11, 17)) return Math.abs(X) > 9 ? pick(C0, .86) : K.hole[0]; if (arch(X, up, 15, 18)) return pick(C0, .8); for (const q of [-30, 30]) { if (arch(X - q, up - 112, 5, 14)) return light(K.vio, 2); if (arch(X - q, up - 110, 7.4, 16)) return pick(C0, .84); }
    const u = X + 2, v = up - 58; if (SYMBOLS && (Math.min(line(u, v, -26, 0, 26, 0), line(u, v, -26, 0, -26, 28)) < .8 || Math.abs(v - 3 - 21 * Math.exp(-u * u / 110)) < 1.1 + Math.abs(u) * .03 && Math.abs(u) < 24)) return K.brick[5];
    const c = Math.abs(X + 34 - up * .16 + (noise(up * .05, 3) - .5) * 16); if (up < 96 && c < 1.6) { out.e = 2; return K.vio[c < .7 ? 3 : 1]; } return pick(C0, .56 + bricks(17, 10) + fine - X / p.w * .1 - (up < 9 ? .12 : 0));
  }
  if (p.ruin) return pick(C0, .56 + bricks(12, 7) + fine); const w = p.w, top = p.h; let v = .54 + fine - (up < 7 ? .1 : 0) - X / w * .06;
  if (p.t === 'spire') { if (Math.abs(up - top + 3) < 2.4 || Math.abs(up - top * .55) < 1.6) return pick(C0, .84); if (p.tower) for (const b of [22, 78]) { if (arch(X, up - b - (b > 50 ? top - 128 : 0), 7, 26)) return Math.abs(X) < .8 ? K.slate[0] : light(b > 50 ? K.lamp : K.vio, b > 50 ? 1 : 2); if (arch(X, up - b + 2 - (b > 50 ? top - 128 : 0), 9.6, 28)) return pick(C0, .82); } else if (Math.abs(X) < 2.2 && (up % 30) > 14 && (up % 30) < 25) return lit ? light(K.lamp, 1) : K.hole[0]; return pick(C0, v + bricks(12, 7) * .8 + (X > w * .55 ? -.14 : 0)); }
  if (p.big) { if (arch(X, up, 13, 20)) return K.hole[0]; for (const q of [-36, 36]) if (arch(X - q, up - 12, 6, 24)) return light(K.vio, 1); return pick(C0, v + bricks(12, 7) * .8); }
  if (Math.abs(X - p.door) < 6.5 && up < 19) return Math.abs(X - p.door) > 5.2 || up > 17.4 ? pick(K.dead, .9) : lit ? light(K.lamp, up < 9 ? 1 : 0) : K.hole[0];
  for (let k = 0; k < 3; k++) { const b = 26 + k * 24; if (up > b && up < b + 10 && b + 13 < top + (p.ridge === 'y' ? (w - Math.abs(X)) * p.g - 4 : 0)) { const q = ((X + 200) % 20) - 10; if (Math.abs(q) < 3.6 && Math.abs(X) < w - 6) return Math.abs(q) < .6 ? K.dead[1] : lit && ih(Math.floor((X + 200) / 20), k + p.id) > .45 ? light(K.lamp, 1 + (up - b > 5)) : K.hole[0]; } }
  // timber frames in the town, plain stone in the city
  if (p.s === 'town' && (Math.abs(up - 23) < 1.3 || Math.abs(Math.abs(X) - w + 1.5) < 1.5 || h - up < 2.5 || Math.abs(Math.abs(X) - Math.abs(((up - 23) * .8 + 60) % 60) ) < .9 && up > 23 && up < 46)) return pick(K.dead, .62); return pick(C0, v + (p.s === 'town' ? (noise(x * .05, up * .05 + p.id) > .56 ? bricks(10, 6) - .04 : 0) : bricks(12, 7)));
}
// how high things can reach up here: this much land south of a square has to be looked at too
function tallest(X0, R0) { const X = X0 + 128; return R0 < 1500 ? 330 : X > 4100 && X < 5650 && R0 < 2050 ? 330 : X < 1300 && R0 > 1700 && R0 < 2400 ? 240 : Math.abs(X - 3900) < 480 && R0 > 3200 && R0 < 3900 ? 230 : Math.abs(X - 2540) < 420 && R0 > 2500 && R0 < 3200 ? 210 : Math.abs(X - 5880) < 330 && R0 > 2800 && R0 < 3400 ? 210 : 170; }
const MOVES = new Set([9]); // water
// ---------------------------------------------------------------- where you can walk
const CLIMB = [0, 1, 1, 0, 1, 0, 0, 0, 0, 1, 0, 1, 1, 0, 0, 0, 0, 1, 0];
function solid(x, y) {
  if (!NORTH && y < 1062 || y > WH - 40) return true; const h = yOf(x, y), m = heightAt.m; if (CLIMB[m]) return true;
  return Math.max(Math.abs(yOf(x + 3, y) - h), Math.abs(yOf(x - 3, y) - h), Math.abs(yOf(x, y + 3) - h), Math.abs(yOf(x, y - 3) - h)) > 5;
}
const barred = m => CLIMB[m];
