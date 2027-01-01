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
const CAMP = { x: 6060, y: 3560 }, GATE = { x: 6300, y: 4230 }, POST = { x: 950, y: 2210 }, HOLE = { x: 2460, y: 3080, a: 780, b: 410 }, CAVE = { x: 2460, y: 2930 }, SQ = { x: 4870, y: 1990 }, TOWN = { x: 4765, y: 2930 }, LAB = { x: 5870, y: 3180 }, POOL = { x: 5900, y: 2680, a: 190, b: 88 };
// name, centre, size, arrival point
const PLACES = [
  ['The Sampling Station', 5930, 3300, 480, 5890, 3420], ['Frequency Town', 4765, 2900, 520, 4765, 3054], ['The Bimodal Assembly', 4870, 1930, 620, 4870, 2050], ["The Outlier's Eye", 2470, 3080, 720, 2470, 3150], ['Normal Distribution Bluffs', 3900, 3700, 620, 3900, 3900],
  ['The Central Limit Post', 950, 2250, 400, 960, 2350], ['The Monolith Field', 2760, 1300, 1000, 2760, 1330], ['The Waterhole', 5900, 2680, 330, 5880, 2810], ['The Burnt Sample', 1900, 4400, 360, 1900, 4205],
  ['The Strata Gardens', 5900, 2160, 250, 5800, 2262], ['The Cluster Kraals', 1450, 2590, 240, 1450, 2700], ['The Counted Row', 740, 3310, 230, 860, 3352], ['The Marked Shoal', 2990, 4335, 240, 2900, 4210], ['The Two Million Ballots', 4830, 3960, 210, 4760, 3860], ['The Thirty Lanterns', 3720, 2690, 230, 3745, 2800],
  ['The Unseen Herd', 1130, 1300, 330, 1060, 1436], ["The Giant's Bootstrap", 430, 1400, 260, 470, 1484],
];
// the place of the guardian: a round patch of dry grass above the cliff, and scorched earth all around it. emberE: 1 at the edge of the patch
const EMBER9 = { x: 1900, y: 4410, a: 300, b: 190 }, BURN9 = R('#141016 #1f191e #2c2426 #3c3130 #50423c #66564a');
const emberE = (x, y) => Math.abs(x - EMBER9.x) > 640 || Math.abs(y - EMBER9.y) > 410 ? 9 : Math.hypot((x - EMBER9.x) / EMBER9.a, (y - EMBER9.y) / EMBER9.b);
// the same with a ragged edge: the ground is burnt from 1 to 1.42, and under the sleeping guardian below .2
const burnE = (x, y) => { const E = emberE(x, y); return E > 2 ? 9 : E + ((noise(x * .02, y * .027) - .5) * .34 + (noise(x * .09, y * .12) - .5) * .14) * smooth01(0, .5, E); }, burnt = (x, y) => { const q = burnE(x, y); return q < .2 || q > 1 && q < 1.42; };
// the small places with a Stoxel, and a few others worth a detour: centre, half width, half depth of the flat ground there
const SCENE = { nine: { x: 2640, y: 1304, a: 165, b: 56 }, fell: { x: 3560, y: 1372, a: 165, b: 56 }, strata: { x: 5900, y: 2160, a: 220, b: 112 }, kraal: { x: 1450, y: 2590, a: 215, b: 122 }, count: { x: 740, y: 3310, a: 205, b: 72 }, shoal: { x: 2990, y: 4335, a: 215, b: 102 }, rule: { x: 3900, y: 3925, a: 345, b: 64 }, mail: { x: 4830, y: 3960, a: 185, b: 84 }, lamps: { x: 3720, y: 2690, a: 200, b: 92 }, hours: { x: 4760, y: 2965, a: 150, b: 80 }, tally: { x: 4760, y: 2780, a: 112, b: 96 }, lab: { x: 5870, y: 3345, a: 232, b: 84 } };
const sceneE = (q, x, y) => Math.hypot((x - q.x) / q.a, (y - q.y) / q.b), sceneAt = (x, y, m = 1) => { for (const k in SCENE) { const q = SCENE[k]; if (Math.abs(x - q.x) < q.a * m && Math.abs(y - q.y) < q.b * m && sceneE(q, x, y) < m) return k; } return ''; };
// places that came later. They are left out while the old stones are strewn, so that everything else stays where it was
const NEW9 = { post: { x: 950, y: 2285, a: 240, b: 88 }, bone: { x: 1130, y: 1300, a: 285, b: 104 }, boot: { x: 430, y: 1400, a: 185, b: 84 } };
const NEWWAY = [curve([[708, 1360, 13], [610, 1446, 13], [470, 1484, 13]]), curve([[716, 1400, 13], [800, 1440, 14], [960, 1438, 14], [1150, 1424, 14], [1380, 1480, 14], [1560, 1600, 14], [1720, 1630, 14], [1815, 1720, 14], [1805, 1860, 14], [1765, 1990, 14]])], NEWWAYS = lines(NEWWAY);
const free9 = (c, k) => NEW9 && !Object.values(NEW9).some(q => Math.hypot((c[0] - q.x) / (q.a + c[2] + k), (c[1] - q.y) / (q.b + c[2] + k)) < 1.1) && lineD(NEWWAYS, c[0], c[1]) > c[2] + k;
// the footprints of the giant: he came out of the north-east with two boots and went on to the south-west with one. x, y, direction, left or right, bare
const PRINT9 = (() => { const o = [], way = curve([[1040, 985, 0], [900, 1090, 0], [760, 1180, 0], [620, 1290, 0], [500, 1400, 0], [370, 1510, 0], [280, 1630, 0], [240, 1770, 0], [225, 1910, 0], [180, 2050, 0]]); let left = 40, n = 0; for (let i = 1; i < way.length; i++) { const [a, b] = way[i - 1], [c, d] = way[i], l = Math.hypot(c - a, d - b); while (left < l) { const k = left / l, g = Math.atan2(d - b, c - a), q = n++ & 1 ? 1 : -1, x = a + (c - a) * k - Math.sin(g) * 21 * q, y = b + (d - b) * k + Math.cos(g) * 21 * q; if (Math.hypot((x - 430) / 150, (y - 1400) / 105) > 1) o.push([x, y, g, q, x < 430 && q > 0 ? 1 : 0]); left += 82; } left -= l; } return o; })(), PRINTS = index(PRINT9, p => [p[0] - 45, p[1] - 45, p[0] + 45, p[1] + 45]);
// 1 on the edge of a footprint, less inside
function printE(x, y) { let b = 9; for (const [X, Y, g, q, bare] of at(PRINTS, x, y)) { const dx = x - X, dy = (y - Y) * 1.2, u = dx * Math.cos(g) + dy * Math.sin(g), v = (dy * Math.cos(g) - dx * Math.sin(g)) * q; if (Math.abs(u) > 42 || Math.abs(v) > 24) continue; b = Math.min(b, Math.hypot((u - 6) / (bare ? 19 : 23), v / (bare ? 11.5 : 13)), Math.hypot((u + 21) / 11, v / 10)); if (bare) for (let i = 0; i < 5; i++) b = Math.min(b, Math.hypot(u - 31 + i * i * .7, v + 9.5 - i * 5) / (i ? 3.4 : 4.6)); } return b; }
// the floor beside the whirl where The Wormhole sleeps: 1 at the edge. Circles are cut into it like the orbits of stars. Nearly all stars keep close to the middle, one does not
const WORM9 = { x: 2640, y: 3225, a: 370, b: 170 }, wormE = (x, y) => Math.abs(x - WORM9.x) > 620 || Math.abs(y - WORM9.y) > 300 ? 9 : Math.hypot((x - WORM9.x) / WORM9.a, (y - WORM9.y) / WORM9.b);
const ORBIT9 = [[.33, .4], [.33, 2.6], [.33, 4.4], [.6, 1.1], [.6, 2.2], [.6, 3.9], [.6, 5.6], [.97, .62, 1]].map(([e, a, far]) => [WORM9.x + Math.cos(a) * e * WORM9.a, WORM9.y + Math.sin(a) * e * WORM9.b, far ? 11 : 7, far]);
const KRAAL9 = [[0, 14, 72], [-142, -44, 46], [138, -46, 46], [-146, 60, 38], [142, 58, 36]]; // the first one is the one that was drawn
const JETTY9 = [2990, 4232, 4352, 52]; // middle, from, to, half width
// the living bar chart on the market square of Frequency Town: how many stand in each lane, width of a lane, depth of one place, where the lanes start
const HOURS9 = { n: [1, 3, 6, 5, 3, 2, 1], w: 32, d: 19, foot: 52 };
// the Tally Tower: three flights of stairs that go to and fro over its front, and a flat top with the Stoxel
const TALLY9 = { x: 4760, y: 2850, w: 62, d: 26, step: 56, top: 70 };
const tallyH = (x, y) => { const X = x - TALLY9.x, q = TALLY9.y - y; if (Math.abs(X) > TALLY9.w || q <= 0 || q > 3 * TALLY9.d + TALLY9.top) return -1; const k = Math.floor(q / TALLY9.d); if (k > 2) return 16 + 3 * TALLY9.step; const u = clamp((X + 40) / 80, 0, 1); return 16 + TALLY9.step * (k + (k === 1 ? 1 - u : u)); };
// the way into The Vortex of Possibilities: a whirl of stars in the crater, and a path of slabs that floats round and round into its light
const MAEL = { x: 2460, y: 2930, a: 285, b: 140 }, maelE = (x, y) => Math.abs(x - MAEL.x) > 620 || Math.abs(y - MAEL.y) > 320 ? 9 : Math.hypot((x - MAEL.x) / MAEL.a, (y - MAEL.y) / MAEL.b);
const COIL9 = lines([Array.from({ length: 61 }, (_, i) => { const u = i / 60, a = 1.3 + u * 7.4, e = 1.14 * (1 - u) ** .85; return [MAEL.x + Math.cos(a) * e * MAEL.a, MAEL.y + Math.sin(a) * e * MAEL.b, lerp(21, 17, u)]; })]);
const ROAD = lines([curve([[6300, 4260, 26], [6090, 3960, 26], [5800, 3600, 26], [5400, 3400, 24], [5150, 3130, 24], [4960, 2980, 26], [4765, 2950, 40]]), curve([[4765, 2950, 36], [4866, 2880, 26], [4872, 2720, 24], [4868, 2540, 24], [4960, 2360, 24], [5020, 2200, 26], [4870, 2030, 50]])]);
let TRAIL0, WAY, TRAIL = lines(TRAIL0 = [
  [[4960, 2980, 18], [5320, 2800, 17], [5640, 2540, 17], [5850, 2270, 17], [5500, 2110, 17], [5100, 2130, 18]], [[4870, 2030, 20], [4480, 2090, 18], [4160, 1920, 17], [3860, 1600, 17], [3600, 1420, 17], [3060, 1330, 17], [2520, 1290, 17], [2100, 1560, 17], [1760, 2000, 17], [1610, 2370, 17]],
  [[1610, 2370, 16], [1250, 2440, 16], [960, 2370, 17], [700, 2700, 16], [980, 3230, 17], [1160, 3720, 16], [1690, 4130, 17], [2300, 4230, 16], [2980, 4180, 17], [3500, 4070, 16], [3900, 3910, 17], [4500, 3850, 16], [5100, 3780, 16], [5800, 3600, 18]],
  [[1610, 2370, 15], [1760, 2700, 16], [2060, 3090, 17], [2500, 3200, 20], [2900, 3190, 17], [3300, 3020, 16], [3800, 2960, 16], [4300, 3010, 16], [4765, 2950, 20]], [[2500, 3200, 16], [2660, 3480, 16], [2860, 3800, 16], [2980, 4180, 16]], [[1610, 2370, 14], [2200, 2260, 14], [2800, 2280, 14], [3400, 2320, 14], [4000, 2420, 14], [4720, 2520, 15]], [[3400, 2320, 13], [3300, 1900, 13], [3500, 1600, 13], [3600, 1420, 13]], [[5850, 2270, 13], [6150, 2500, 13], [6180, 2860, 13], [5980, 3080, 13], [5890, 3420, 14], [5800, 3600, 15]],
].map(curve));
const AVENUE = lines([curve([[4160, 1920, 14], [3860, 1600, 19], [3600, 1420, 20], [3060, 1330, 20], [2520, 1290, 20], [2100, 1560, 19], [1760, 2000, 14]])]);
let RIVER0; // the violet river: from the monoliths into the crater and out again
let RIVER = lines(RIVER0 = [[[3070, 1090, 16], [3290, 1300, 22], [3100, 1500, 26], [2830, 1660, 30], [3080, 1880, 34], [3560, 2060, 38], [3680, 2210, 40], [3420, 2470, 40], [3140, 2700, 40], [2960, 2900, 34], [2700, 3080, 0]], [[2250, 3130, 0], [2080, 3270, 34], [1840, 3470, 36], [1420, 3700, 32], [1080, 4010, 30], [820, 4240, 28], [700, 4460, 28]]].map(curve));
let CHASM0, CHASM = lines(CHASM0 = [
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
for (const [x, y, w, d, h, ridge, ruin] of [[4430, 2700, 46, 30, 50, 'x'], [4545, 2680, 38, 30, 64, 'y'], [4850, 2690, 44, 32, 70, 'y'], [4960, 2700, 42, 30, 46, 'x'], [5070, 2740, 40, 30, 40, 'x', 1], [4350, 2800, 40, 32, 58, 'y'], [4470, 2820, 44, 30, 42, 'x'], [5010, 2840, 42, 30, 60, 'y'], [5130, 2880, 40, 30, 44, 'x'], [4310, 2920, 44, 30, 40, 'x', 1], [4440, 2935, 38, 30, 54, 'y'], [4380, 3100, 44, 30, 46, 'x'], [4520, 3120, 40, 32, 52, 'y'], [4660, 3150, 44, 30, 40, 'x'], [4850, 3150, 40, 32, 50, 'y'], [4990, 3190, 44, 30, 40, 'x', 1], [4600, 2580, 40, 28, 44, 'x', 1], [4970, 2582, 40, 28, 38, 'x']]) part(ruin ? 'box' : 'gable', 'town', x, y, { w, d, h: ruin ? 32 : h, g: ridge === 'x' ? .95 : .85, ridge, ruin, door: ih(x, y) * 30 - 15 });
part('spire', 'town', 4300, 2720, { w: 24, d: 20, h: 92, sp: 52 });
// The Central Limit Post, and walls that were left out in the grass
part('box', 'post', POST.x, 2190, { w: 84, d: 40, h: 178, bat: 1, keep: 1 }); part('gone', '', 0, 0);
for (const [x, y] of [[5500, 4060], [3300, 2560], [1300, 1700], [600, 3500], [1950, 2050], [4150, 1300], [5750, 1500], [3050, 3560], [1300, 4260], [5350, 2380], [6250, 1950]]) part('box', 'dark', x, y, { w: 52, d: 36, h: 32, ruin: 1, door: ih(x, 3) * 40 - 20 });
// the Sampling Station: a long house for the researchers, with a wing on each side
part('gable', 'lab', LAB.x, LAB.y, { w: 116, d: 38, h: 50, g: .95, ridge: 'x', door: 0 }); for (const q of [-1, 1]) part('gable', 'lab', LAB.x + q * 104, LAB.y + 14, { w: 36, d: 44, h: 58, g: .95, ridge: 'y', door: 0 });
// the rest of The Central Limit Post: two towers beside the keep, walls, and two arms around the court
for (const q of [-1, 1]) { part('spire', 'post', POST.x + q * 114, 2198, { w: 29, d: 27, h: 124, sp: 58, flag: 1 }); part('box', 'post', POST.x + q * 178, 2204, { w: 38, d: 13, h: 60, bat: 1 }); part('spire', 'post', POST.x + q * 234, 2206, { w: 23, d: 21, h: 84, sp: 44 }); part('box', 'post', POST.x + q * 240, 2260, { w: 10, d: 36, h: 42, bat: 1 }); part('box', 'post', POST.x + q * 240, 2312, { w: 20, d: 18, h: 64, bat: 1 }); }
for (const p of PARTS.splice(0)) if (p.t !== 'gone' && !(p.x === 4850 && p.y === 2690)) PARTS.push(p); // this house had to make room for the tower and the road beside it; the others keep their numbers and with them their looks
const BUILT = index(PARTS, p => { const { w, d } = p; return [p.x - w - 14, p.y - d - 14, p.x + w + 14, p.y + d + 14]; });
function built(x, y) {
  let h = 0; built.p = null;
  for (const p of at(BUILT, x, y)) {
    const X = x - p.x, Y = y - p.y, ax = Math.abs(X), ay = Math.abs(Y); let v = p.h;
    {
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
// The Normal Distribution Bluffs: one mountain of rock columns, and its upper edge is the bell curve. s: one standard deviation, as on the floor in front of it.
// A stair runs along the whole curve, from one tail over the top to the other; behind it stand higher columns, in front of it lower ones
const BELL9 = { x: 3900, s: 106, h: 205, a: 3776, b: 3824, front: 3850, back: 3690, w: 21 }, bellH = x => BELL9.h * Math.exp(-(((x - BELL9.x) / BELL9.s) ** 2) / 2);
// the column a point belongs to: number, row, middle
const column9 = (x, y) => { const j = y >= BELL9.b ? 9 : Math.floor((y - BELL9.back) / 17.2), off = (j & 1) * BELL9.w / 2, i = Math.floor((x + off) / BELL9.w); return [i, j, (i + .5) * BELL9.w - off]; };
function bluff(x, y) {
  const X = Math.abs(x - BELL9.x); if (X > 345 || y < BELL9.back || y > BELL9.front) return -1; if (y >= BELL9.a && y < BELL9.b) return 16 + bellH(x);
  const [i, j, c] = column9(x, y), H = bellH(c), far = Math.abs(c - BELL9.x); if (H < 7) return -1;
  if (j === 9) return y > BELL9.b + 12 + ih(i, 31) * 14 ? -1 : 16 + Math.max(4, H - 5 - H * far / BELL9.s ** 2 * 11 - ih(i, 3) * Math.min(12, H * .14));
  return 16 + H * (.4 + .15 * j) + (4 + ih(i, j + 60) * 24) * Math.min(1, H / 90);
}
// this is how the field was before; the boulders of the whole land were strewn around it, so it still counts for them
const COLS0 = (() => { const r = rng(626), o = []; for (let t = 0; t < 5000 && o.length < 215; t++) { const x = 900 + r() * 4300, y = 1095 + r() ** 1.3 * 560, bell = Math.exp(-(((x - 2950) / 780) ** 2)); if (r() > .25 + bell * .75 || r() > .3 + bell && y > 1300) continue; const w = 15 + r() * 15, H = (34 + 250 * bell * (.25 + r() * .75)) * (1 - (y - 1095) / 1100); if (lineD(TRAIL, x, y) < w + 22 || lineD(RIVER, x, y) < w + 14 || lineD(CHASM, x, y) < w + 8 || o.some(c => Math.abs(c[0] - x) < c[2] + w + 22 && Math.abs(c[1] - y) < 52)) continue; o.push([x | 0, y | 0, w, w * .44, H, (r() - .5) * .08, o.length]); } return o; })();
// round heaps of boulders out in the grass
let PATHS9; const CRAG = (() => { const r = rng(8181), o = []; for (let t = 0; t < 1500 && o.length < 62; t++) { const x = 100 + r() * 6400, y = 1300 + r() * 3050, w = 20 + r() * r() * 60; if (calm(x, y) < .95 || lineD(TRAIL, x, y) < w + 30 || lineD(ROAD, x, y) < w + 40 || HERD.some(h => Math.hypot(h[0] - x, h[1] - y) < 190) || COLS0.some(c => Math.hypot(c[0] - x, c[1] - y) < w + 70) || o.some(c => Math.hypot(c[0] - x, c[1] - y) < c[2] + w + 30 && r() < .8)) continue; o.push([x, y, w, w * (.55 + r() * .25), 16 + w * (.45 + r() * .5)]); }
  // the two ways in from Probability Peaks: the southern trail, and a path that comes down from the high plateau
  // ... and the two ways out to Regression Rift: from the waterhole up to the lake, and a fork from the cave road past the table mountains
  const ways = [curve([[-76, 4330, 18], [144, 4290, 18], [344, 4160, 17], [584, 3890, 17], [824, 3600, 16], [994, 3290, 17]]), curve([[-671, 3085, 16], [-546, 3010, 16], [-346, 2860, 16], [-96, 2760, 16], [144, 2680, 16], [424, 2670, 16], [700, 2700, 16]]), curve([[6165, 2560, 15], [6350, 2600, 15], [6560, 2560, 15], [6770, 2480, 15], [6970, 2400, 15], [7076, 2300, 14]]), curve([[6230, 4160, 20], [6400, 3900, 18], [6560, 3620, 18], [6756, 3420, 17], [7076, 3395, 16], [7416, 3260, 16]]),
  // in the joined land three trails come down from The Nexus, between the monoliths and around them
  ...NORTH ? [curve([[1660, 430, 18], [1480, 560, 18], [1200, 720, 18], [920, 870, 18], [720, 1040, 18], [700, 1200, 17], [710, 1380, 16], [830, 1550, 16], [1000, 1695, 16], [1160, 1845, 16], [1390, 1885, 16], [1530, 2020, 16], [1560, 2160, 16], [1610, 2300, 16]]), curve([[3380, 600, 30], [3440, 740, 24], [3560, 880, 20], [3670, 1010, 17], [3760, 1085, 13], [3846, 1170, 13], [3844, 1245, 13], [3764, 1286, 13], [3722, 1350, 13], [3700, 1430, 14], [3600, 1420, 16]]), curve([[4860, 425, 18], [4980, 550, 18], [5180, 660, 18], [5340, 800, 18], [5440, 960, 18], [5460, 1120, 18], [5460, 1300, 17], [5470, 1520, 16], [5570, 1700, 16], [5585, 1860, 16], [5540, 2010, 16], [5500, 2110, 16]])] : []]; WAY = lines(ways); TRAIL = lines(PATHS9 = [...TRAIL0.slice(0, -1), curve([[5850, 2270, 13], [6150, 2500, 13], [6180, 2860, 13], [6130, 3040, 13], [6078, 3200, 13], [6062, 3340, 13], [5980, 3455, 14], [5800, 3600, 15]]), ...ways,
    // short paths to the small places
    curve([[2500, 3200, 16], [2536, 3140, 16], [2540, 3074, 15]]), [[2980, 4185, 14], [2990, 4240, 14]], curve([[985, 3320, 13], [930, 3352, 13], [740, 3354, 13]]), curve([[1440, 2430, 13], [1360, 2500, 13], [1365, 2650, 13], [1450, 2694, 13]]), curve([[5850, 2270, 14], [5900, 2236, 15]]), curve([[4790, 3828, 13], [4830, 3900, 13]]), curve([[3790, 2960, 13], [3770, 2860, 13], [3730, 2770, 13]]), curve([[3440, 4082, 14], [3420, 3960, 14], [3450, 3850, 14], [3540, 3800, 14], [3600, 3800, 14]]), curve([[4200, 3800, 14], [4270, 3800, 14], [4350, 3830, 14], [4400, 3862, 14]])]);
  // the river rises at the foot of the giants now, and both rivers run into the whirl; two cracks made room
  RIVER = lines([curve([[3232, 1222, 10], [3292, 1300, 22], [3100, 1500, 26], [2830, 1660, 30], [3080, 1880, 34], [3560, 2060, 38], [3680, 2210, 40], [3420, 2470, 40], [3140, 2700, 40], [2960, 2850, 36], [2690, 2910, 34]]), curve([[2250, 2990, 32], [2170, 3150, 34], [2080, 3270, 34], [1840, 3470, 36], [1420, 3700, 32], [1080, 4010, 30], [820, 4240, 28], [700, 4460, 28]])]);
  CHASM = lines([...CHASM0.slice(0, 9), curve([[3590, 1262, 0], [3556, 1196, 12], [3470, 1110, 0]])]);
  return o.filter(c => !(Math.abs(c[0] - BELL9.x) < 400 + c[2] && c[1] > 3600 && c[1] < 3890 + c[2]) && !Object.values(SCENE).some(q => Math.hypot((c[0] - q.x) / (q.a + c[2] + 20), (c[1] - q.y) / (q.b + c[2] + 20)) < 1.2) && lineD(RIVER, c[0], c[1]) > c[2] + 20 && !(Math.abs(c[0] - 2640) < 640 + c[2] && c[1] < 1300 + c[2]) && lineD(TRAIL, c[0], c[1]) > c[2] + 24 && emberE(c[0], c[1]) > 1.6 + c[2] / 190); })();
// The Monolith Field. Nine giants stand in a row, the tallest in the middle: x, y, half width, half depth, height, number, lying.
// Each shows one sample: wild marks for what was drawn, and a golden one for their mean. The golden marks all lie at almost the same height.
const MEAN9 = 84, GIANT = [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((i, n) => { const b = Math.exp(-i * i / 5.4); return [2640 + i * (118 + 14 * b) + (n % 2 ? 6 : -4), 1186 + (n % 3 - 1) * 8, 25 + 25 * b, 13, 124 + 208 * b, n, 0]; });
GIANT.push([3432, 1302, 62, 30, 26, 9, 1], [3568, 1294, 50, 28, 22, 10, 1], [3654, 1310, 19, 17, 13, 11, 1]); // the tenth one fell and broke
const GIANTS = index(GIANT, c => [c[0] - c[2] - 24, c[1] - c[3] - 24, c[0] + c[2] + 24, c[1] + c[3] + 24]);
// weathered stones around them, lower and lower the further out they stand
const COLS = (() => { const r = rng(2718), o = []; for (let t = 0; t < 6000 && o.length < 46; t++) { const x = 1240 + r() * 3300, y = x > 1960 && x < 3330 ? 1420 + r() * 230 : 1110 + r() * 500, far = Math.abs(x - 2640) / 1500, w = 15 + r() * 11, H = (62 + r() * 92) * (1 - far * .5); if (r() < far * .55 || lineD(TRAIL, x, y) < w + 26 || lineD(RIVER, x, y) < w + 18 || lineD(CHASM, x, y) < w + 12 || Object.values(SCENE).some(q => Math.hypot((x - q.x) / (q.a + w + 14), (y - q.y) / (q.b + w + 14)) < 1) || PARTS.some(p => Math.abs(p.x - x) < 100 && Math.abs(p.y - y) < 90) || Math.hypot(x - 1720, y - 1700) < 170 || GIANT.some(c => Math.abs(c[0] - x) < c[2] + w + 60 && y < c[1] + 110) || o.some(c => Math.abs(c[0] - x) < c[2] + w + 58 && Math.abs(c[1] - y) < 96) || CRAG.some(c => Math.hypot(c[0] - x, c[1] - y) < c[2] + w + 22)) continue; o.push([x | 0, y | 0, w, w * .5, H, (r() - .5) * .14, o.length]); } return o.filter(c => free9(c, 24)); })(), COLI = index(COLS, c => [c[0] - 50, c[1] - 50, c[0] + 50, c[1] + 50]);
CRAG.splice(0, CRAG.length, ...CRAG.filter(c => free9(c, 20))); Object.assign(SCENE, NEW9); TRAIL = lines([...PATHS9, ...NEWWAY]);
// two cracks end before the walls of the post now
CHASM = lines([...CHASM0.slice(0, 4), curve([[1262, 2262, 0], [1350, 2190, 14], [1500, 2060, 0]]), curve([[640, 2420, 0], [540, 2444, 13], [420, 2400, 0]]), ...CHASM0.slice(6, 9), curve([[3590, 1262, 0], [3556, 1196, 12], [3470, 1110, 0]])]);
const MESA = index(CRAG, c => [c[0] - c[2] - 110, c[1] - c[3] - 110, c[0] + c[2] + 110, c[1] + c[3] + 110]);
const FAR = 1010; // beyond FAR there is only sky
function rawHeight(x, y) {
  if (!NORTH && y < FAR) { rawHeight.m = 1; return 0; }
  let m = 0, h = 10 + fbm(x * .0026, y * .0036) * 34; const cm = calm(x, y); h = lerp(16, h, .25 + cm * .75); if (y < 1130) h = NORTH ? h + 104 * smooth01(1090, 540, y) : lerp(8, h, smooth01(FAR, 1130, y));
  // long soft steps in the land
  if (cm > 0) { const n = fbm(x * .0022 + 150, y * .0034 + 50), tw = lerp(.012, .09, smooth01(.3, .55, noise(x * .004 + 9, y * .005))), k = smooth01(.56 - tw, .56 + tw, n); h += 26 * k * cm; if (tw < .03 && k > .02 && k < .98 && cm > .35) m = 3; }
  // the crater: steep all around, gentle where a path leads in
  { const E = Math.hypot((x - HOLE.x) / HOLE.a, (y - HOLE.y) / HOLE.b) + (noise(x * .007, y * .009) - .5) * .13; if (E < 1.25) { const s = lerp(.7, .968, smooth01(24, 120, Math.min(lineD(TRAIL, x, y), lineD(RIVER, x, y) + 20))), k = 1 - smooth01(s, 1, E); h = lerp(h, 22, 1 - smooth01(1, 1.25, E)); h += E > 1 ? 7 * (1 - smooth01(1, 1.12, E)) : 7 * smooth01(.9, 1, E); h -= 62 * k; if (k > .02) m = k < .97 && s > .9 ? 3 : 16; } }
  // the whirl: a funnel, and the slabs that float in it
  { const E = maelE(x, y); if (E < 1.7) { h = lerp(-36, h, smooth01(1.15, 1.7, E)); if (E < 1.3) m = 16; const e = E + (noise(x * .03, y * .04) - .5) * .1, d = lineD(COIL9, x, y) + (noise(x * .1, y * .12) - .5) * 5, last = Math.hypot(x - MAEL.x, (y - MAEL.y) * 1.4); if (d < 0 && E < 1.3 && last >= 30) { rawHeight.m = 20; return -36; } if (e < 1) { if (last < 30) { rawHeight.m = 21; return -36; } rawHeight.m = 9; return -36 - 34 * Math.min(1, (1 - e) * 5); } } }
  for (const c of at(MESA, x, y)) {
    { const dx = (x - c[0]) / c[2], dy = (y - c[1]) / c[3], E = Math.hypot(dx, dy) + (noise(x * .05, y * .06) - .5) * .4; if (E < 1) { h += c[4] * Math.sqrt(1 - E * E) * (.75 + noise(x * .06 + 5, y * .08) * .5); m = 2; } }
  }
  { const E = Math.hypot((x - POOL.x) / POOL.a, (y - POOL.y) / POOL.b) + (noise(x * .014, y * .018) - .5) * .3; if (E < 1) { h = 4; m = 9; } else if (E < 1.35) { h = lerp(6, h, (E - 1) / .35); if (E < 1.16) m = 18; } }
  const rv = lineD(RIVER, x, y); if (rv < 24 && maelE(x, y) > .98) { const w = rv + (noise(x * .03, y * .04) - .5) * 30; if (w < 14) { const b = Math.min(lineD(ROAD, x, y), lineD(TRAIL, x, y)) + (noise(x * .09, y * .09) - .5) * 6; if (b > 7) { if (w < 0) { h -= 13; m = 9; } else h -= 13 * smooth01(14, 0, w); } } }
  const cd = lineD(CHASM, x, y); if (cd < 14) { const c = cd + (noise(x * .045, y * .06) - .5) * 24; if (c < 0) { const b = Math.min(lineD(ROAD, x, y), lineD(TRAIL, x, y)) + (noise(x * .09, y * .09) - .5) * 6; if (b > 6) { h = Math.min(h, 12) - 74 * smooth01(0, -5, c) * smooth01(6, 9, b); m = 11; } } }
  // the guardian's place is almost flat, without cracks and steps
  { const E = emberE(x, y); if (E < 2) { h = lerp(lerp(24, 30, smooth01(.5, 1.3, E)), h, smooth01(1.4, 2, E)); if (E < 1.6) m = 0; } }
  { const k = sceneAt(x, y, 1.6); if (k) { const q = SCENE[k], E = sceneE(q, x, y); h = lerp(h, 16, smooth01(1.6, 1.08, E)); if (E < 1.3) m = 0;
    if (k === 'shoal') { const e = Math.hypot((x - q.x) / 190, (y - q.y) / 84) + (noise(x * .02, y * .026) - .5) * .16; if (Math.abs(x - JETTY9[0]) < JETTY9[3] && y > JETTY9[1] && y < JETTY9[2]) { rawHeight.m = 23; return 18; } if (e < 1) { rawHeight.m = 9; return 4; } if (e < 1.2) { h = lerp(6, 16, (e - 1) / .2); m = 18; } } } }
  if (m === 0 && y > 940 && y < 2100 && x < 1100 && !sceneAt(x, y, 1)) { const E = printE(x, y); if (E < 1) h -= 5 * smooth01(1, .55, E); }
  if (Math.abs(x - BELL9.x) < 420 && y > 3630 && y < 3895) { h = lerp(h, 16, smooth01(420, 350, Math.abs(x - BELL9.x)) * smooth01(3630, 3690, y) * smooth01(3895, 3862, y)); const b = bluff(x, y); if (b >= 0) { rawHeight.m = y >= BELL9.a && y < BELL9.b ? 26 : 25; return b; } }
  { const b = tallyH(x, y); if (b >= 0) { rawHeight.m = 27; return b; } }
  for (const c of at(GIANTS, x, y)) { const X = x - c[0], Y = y - c[1], ax = Math.abs(X), ay = Math.abs(Y); if (ax < c[2] + (c[6] ? (noise(y * .13, c[5] * 7 + (X > 0 ? 3 : 0)) - .5) * 22 : 0) && ay < c[3]) { rawHeight.m = 19; return 16 + (c[6] ? c[4] + X * (c[5] % 2 ? .22 : -.2) + (noise(x * .1, y * .1 + c[5]) - .5) * 6 : c[4] + X * (c[5] % 2 ? .22 : -.2) - Math.max(0, ax - c[2] + 11) * 1.9 + (noise(x * .13, c[5]) - .5) * 9); } if (!c[6] && ax < c[2] + 13 && ay < c[3] + 9) { rawHeight.m = 24; return 28; } }
  for (const c of at(COLI, x, y)) { const X = x - c[0], Y = y - c[1]; if (Math.abs(X) < c[2] + (noise(y * .2, c[6]) - .5) * 2 && Math.abs(Y) < c[3]) { h = 12 + c[4] + X * c[5] * 3 + (noise(x * .14, y * .14 + c[6]) - .5) * 9; m = 12; } else if (m === 0 && Math.abs(X) < c[2] + 13 && Math.abs(Y) < c[3] + 12) h += 5 * smooth01(13, 0, Math.max(Math.abs(X) - c[2], Math.abs(Y) - c[3])); }
  const bh = built(x, y); if (bh > 4) { h = 14 + bh; m = 4; }
  rawHeight.m = m; return h;
}
function heightAt(x, y) {
  const h = rawHeight(x, y); heightAt.m = rawHeight.m; return h;
}
// ---------------------------------------------------------------- colouring
const seam = (x, y, s) => Math.abs(noise(x * .021 * s + 31, y * .024 * s + 17) - .5 + (noise(x * .1, y * .1) - .5) * .12);
// the violet river and the clean waterhole
const EYE9 = R('#3a2246 #7a4850 #b87a4c #e8b860 #f8dc98 #fff8e0');
function moving(x, y, t) {
  const b = bay(x, y); if (Math.abs(x - POOL.x) < 260 && Math.abs(y - POOL.y) < 130) { const n = noise(x * .03 + t * .16, y * .08 - t * .08) * .6 + noise(x * .09 - t * .22, y * .2 + 50) * .4, E = Math.hypot((x - POOL.x) / POOL.a, (y - POOL.y) / POOL.b); moving.k = 0; const bad = moving.foul ? E + (n - .5) * .5 - 1.12 + moving.foul * 1.3 : 0; if (bad > 0) { const s = clamp(Math.floor((n * .9 + Math.min(.2, bad) - .1 + b * .1) * 7), 0, 6); moving.k = s > 3 ? 6 : 0; return K.rot2[s]; } if (moving.clean && noise(x * .9 + t * .6, y * .9) > .9 && n > .5) { moving.k = 6; return K.water[6]; } return K.water[clamp(Math.floor((n * .8 + E * .22 - .08 + b * .1) * 7), 0, 6)]; }
  if (Math.abs(x - 2990) < 240 && Math.abs(y - 4335) < 120) { const n = noise(x * .02 + t * .12, y * .06 - t * .07) * .6 + noise(x * .07 - t * .16, y * .16 + 50) * .4, E = Math.hypot((x - 2990) / 190, (y - 4335) / 84); moving.k = 0; return K.water[clamp(Math.floor((n * .7 + E * .34 - .12 + b * .1) * 7), 0, 6)]; }
  const Z = maelE(x, y); if (Z < 1.12) { // the whirl: arms that turn inwards, violet outside, golden around the light
    const a = Math.atan2((y - MAEL.y) / MAEL.b, (x - MAEL.x) / MAEL.a), l = Math.log(Z + .05), v = .5 + .5 * Math.sin(a * 3 - l * 5.4 + t * 1.5), n = noise(Math.cos(a - l * 1.8 + t * .5) * 3 + 20, Math.sin(a - l * 1.8 + t * .5) * 3 + l * 5 + t * .7 + 40), q = v * .5 + n * .62 + b * .14, near9 = smooth01(.46, .12, Z) + (n - .5) * .16 + (v - .5) * .24;
    if (near9 > .42) { moving.k = 6; return EYE9[clamp(Math.floor((q * .7 + near9 * .5 - .1) * 6), 0, 5)]; } const s = clamp(Math.floor((q * .95 - .24) * 7), 0, 6); moving.k = s > 3 ? 6 : 0; if (n > .5 && noise(x * .9, y * .9 + 7) > .93) { moving.k = 6; return K.vio[4]; } return K.hole[s]; }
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
  if (m === 25 || m === 26) return paintBluff(x, y, face, up, m, li, pick, light);
  if (m === 27) return paintTally(x, y, face, up, h, li, pick, light);
  if (m === 19 || m === 24) return paintGiant(x, y, row, face, up, m, li, pick);
  if (m === 20) { const p = plates(x + noise(x * .1, y * .1) * 4, y * 1.5, 19); if (face) { const deep = clamp((-36 - up) / 34, 0, 1); return deep > .5 ? K.hole[1] : pick(K.rock, .5 - deep * .8 + (noise(x * .2, up * .2) - .5) * .3); } const gold = smooth01(.62, .1, maelE(x, y)); return p < 1.4 ? K.rock[1] : plates.id > .88 ? light(K.vio, 2) : pick(gold > plates.id ? K.road : K.rock, .62 + (plates.id - .5) * .3 + (noise(x * .3, y * .4) - .5) * .14); }
  if (m === 21) { const d = Math.hypot(x - MAEL.x, (y - MAEL.y) * 1.4) / 30; return light(EYE9, d < .55 ? 5 : d < .8 ? 4 : 3); }
  if (m === 23) return pick(K.dead, face ? .3 : (((y % 9) + 9) % 9 < 1.2 || Math.abs(Math.abs(x - JETTY9[0]) - JETTY9[3] + 3) < 1 ? .2 : .72 + (ih(Math.floor(y / 9), 5) - .5) * .24 + (noise(x * .06, y * .5) - .5) * .2));
  if (m === 4) return paintBuilt(x, y, row, face, up - 14, h - 14, li, pick, light);
  if (m === 2) { const c = noise(x * .035, y * .05); return pick(c > .5 ? K.tan : K.ash, .5 + (li - .66) * 1 + (noise(x * .2, row * .2) - .5) * .26 + (noise(x * .05, row * .16) - .5) * .2 - (up < 10 ? .06 : 0)); }
  if (m === 3 && face) { const g = bad > .3 && crack(x, up, 2); if (g) return g; return pick(bad > .3 ? K.rock : K.tan, .52 + (noise(x * .16, up * .02 + 5) - .5) * .7 + (noise(x * .02, up * .14) - .5) * .4 + (h - up < 4 ? .2 : 0)); }
  if (m === 16 && !face && wormE(x, y) < 1.1) { const c = paintOrbit(x, y, pick, light); if (c) return c; }
  if (m === 0 && !face && x < 1100 && y > 940 && y < 2100 && !sceneAt(x, y, 1)) { const E = printE(x, y); if (E < 1) return pick(K.trail, .2 + (li - .72) * .9 + E * .16 + (noise(x * .3, y * .4) - .5) * .16); if (E < 1.22) return pick(K.sand, .86 + (noise(x * .3, y * .4) - .5) * .2); }
  if (m === 0) { const k = sceneAt(x, y, 1.2), c = k && paintScene(k, x, y, li, pick, light); if (c) return c; }
  // the avenue past the giants: pale slabs, some of them gone
  if (m === 0 && y < 1700 && x > 2000 && x < 3900) { const d = lineD(AVENUE, x, y) + (noise(x * .05, y * .07 + 50) - .5) * 9; if (d < 0) { const p = plates(x + noise(x * .1, y * .1) * 4, y * 1.5, 18); if (plates.id > .06 + smooth01(-10, 0, d) * .5) return pick(K.road, p < 1.4 ? .2 : .62 + (plates.id - .5) * .3 + (li - .72) * .7 + (noise(x * .3, y * .4) - .5) * .12); } }
  // open ground
  const zn = zone(x, y), G = zn === 1 ? K.ash : zn === 2 ? K.clay : K.sand, n = fbm(x * .02, y * .03), fine = (noise(x * .35, y * .5) - .5) * .13, wx = x + noise(x * .04, y * .05) * 16, wy = y * 1.35 + noise(x * .04 + 9, y * .05) * 16, e = plates(wx, wy, 46), id = plates.id;
  s = .6 + (li - .72) * .85 + (n - .5) * .5 + fine; if (m === 16 || m === 3) { if (slope < 4 && bad > .3 && e < 3 && noise(x * .011 + 4, y * .014 + 60) > .57) { out.e = 2; return K.vio[e < .7 ? 3 : e < 1.5 ? 2 : 0]; } if (e < 1.4) return pick(K.rock, .12); return pick(K.rock, s - .06 + (id - .5) * .13 + (noise(x * .006, y * .009) - .5) * .25); }
  if (m === 18) return pick(K.clay, .34 + fine * 2);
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
// ---------------------------------------------------------------- the giants of the Monolith Field, and what lies on the ground at the small places
const mod9 = (a, b) => ((a % b) + b) % b;
function paintGiant(x, y, row, face, up, m, li, pick) {
  let c = null; for (const q of at(GIANTS, x, y)) if (Math.abs(x - q[0]) < q[2] + 14 && Math.abs(y - q[1]) < q[3] + 10 && (!c || Math.abs(x - q[0]) < Math.abs(x - c[0]))) c = q; if (!c) return K.rock[2]; const X = x - c[0], u = X / c[2], n = c[5], glow = (r, i, e = 1) => { out.e = e; return r[i]; };
  if (m === 24) return pick(K.rock, (face ? .34 : .62) + (mod9(x + (face ? 0 : y), 24) < 1.2 ? -.16 : 0) + (noise(x * .2, row * .2) - .5) * .2);
  const rough = (noise(x * .16 + n * 9, up * .06) - .5) * .2 + (noise(x * .035 + n * 5, up * .025) - .5) * .28;
  if (c[6]) { // broken pieces on the ground: the marks look up into the sky
    if (!face) { const Y = y - c[1]; if (Math.abs(Y) < 3 && n === 9 && Math.abs(X - 22) < 3.2) return glow(K.gold, 1); for (let j = 0; j < 5; j++) if (Math.abs(X - (ih(n, j) - .5) * c[2] * 1.6) < 2.4 && Math.abs(Y - (ih(n, j + 9) - .5) * 30) < 5) return K.vio[1]; if (Math.abs(Math.abs(Y) - c[3] + 4) < .8) return K.rock[2]; return pick(K.rock, .7 + rough); }
    return pick(K.rock, .4 + rough - (up < 26 ? .1 : 0)); }
  if (!face) return pick(K.rock, .8 + rough); const v = up - 28, side = u > .62, edge9 = Math.abs(u - .62) < .03, X9 = X + c[2] * .19, w9 = c[2] * .62;
  if (side) return pick(K.rock, .2 + rough * .6); if (edge9 || u < -.95) return pick(K.rock, .74 + rough * .5);
  // a sunken field with a frame, and the marks of the sample in it
  if (Math.abs(X9) < w9 && v > 14 && v < c[4] - 34) {
    if (Math.abs(X9) > w9 - 2.2 || v < 16.2 || v > c[4] - 36.2) return pick(K.rock, .2); const mean = MEAN9 + (ih(n, 77) - .5) * 9; if (Math.abs(v - mean) < 2.6 && Math.abs(X9) < w9 - 5) return glow(K.gold, Math.abs(v - mean) < 1.2 ? 2 : 1, 2); if (Math.abs(v - mean) < 4.6 && Math.abs(X9) < w9 - 4) return K.rock[0];
    for (let j = 0, all = 5 + c[4] / 42; j < all; j++) { const a = 24 + mod9(ih(n, 3) + j * .618, 1) * (c[4] - 74), b = (ih(n, j + 30) - .5) * (w9 - 9) * 1.5; if (Math.abs(v - a) < 1.8 && Math.abs(X9 - b) < 6) return Math.abs(v - mean) < 9 ? K.rock[1] : glow(K.vio, Math.abs(v - a) < .8 ? 3 : 2, 2); }
    return pick(K.rock, .47 + rough + (Math.abs(X9) < .8 ? -.14 : 0)); }
  return pick(K.rock, .64 + rough - (mod9(v, 62) < 1.2 ? .14 : 0) - (v < 10 ? .1 : 0) + (noise(x * .05 + n, 3) - .5) * .1);
}
const TEAL9 = R('#101c24 #1c323c #2c4c56 #42686e #628c8c #90b4ac'), BALL9 = R('#5a1a14 #9c3420 #d85c30 #f49058');
// the rock below one, two and three standard deviations: warm, blue, violet, like the floor in front of it
const SIGMA9 = [R('#1c1614 #362a24 #5a4838 #80684e #a88c68 #ccb48c #e8d8b0'), R('#0e181c #1a2c32 #2a464c #42686a #649088 #94bcae #c0dccc'), R('#16121f #282038 #423656 #645278 #8c769e #b8a4c4 #d8c8dc')];
function paintBluff(x, y, face, up, m, li, pick, light) {
  const X = x - BELL9.x, a = Math.abs(X), z = Math.min(2, Math.floor(a / BELL9.s)), C = SIGMA9[z], line9 = Math.min(a, Math.abs(a - BELL9.s), Math.abs(a - 2 * BELL9.s)), fine = (noise(x * .3, (face ? up : y) * .35) - .5) * .16;
  if (m === 26 && !face) { // the stair along the curve: treads as high as they are drawn, wide where it is flat
    if (line9 < 1.8) return light(K.gold, a < 3 ? 2 : 1); const H = bellH(x), f = mod9(H, 6.5), e = Math.min(y - BELL9.a, BELL9.b - y), wide = H * a / BELL9.s ** 2; if (e < 4) return pick(C, .3 + fine);
    if (wide > .12 && f < Math.min(3, wide * 2.2)) return pick(K.road, .28); return pick(K.road, (mod9(y + ih(Math.floor(H / 6.5), 5) * 20, 16) < 1.1 ? .36 : .66 + (ih(Math.floor(H / 6.5), Math.floor((y + ih(Math.floor(H / 6.5), 5) * 20) / 16)) - .5) * .2) + (X < 0 ? .06 : -.05) + fine); }
  const [i, j] = column9(x, y), u = mod9(x + (j & 1) * BELL9.w / 2, BELL9.w) / BELL9.w;
  if (!face) return pick(C, (u < .08 || u > .94 ? .3 : .55) + (ih(i, j) - .5) * .16 + fine); if (j === 9 && line9 < 1.5) return light(K.gold, 1);
  const cut9 = 30 + ih(i, 8) * 22; return pick(C, (u < .07 ? .1 : u < .34 ? .66 : u < .7 ? .5 : .3) + (mod9(up + ih(i, j) * 40, cut9) < 1.4 ? -.2 : 0) + (ih(i, Math.floor((up + ih(i, j) * 40) / cut9)) - .5) * .12 + (noise(x * .1, up * .03) - .5) * .2 + fine - (up < 24 ? .08 : 0));
}
function paintTally(x, y, face, up, h, li, pick, light) {
  const X = x - TALLY9.x, q = TALLY9.y - y, k = Math.floor(q / TALLY9.d), fine = (noise(x * .3, (face ? up : y) * .35) - .5) * .14, rim = TALLY9.w - Math.abs(X);
  if (!face) {
    if (k > 2) { const Y = q - 3 * TALLY9.d, e = Math.min(rim, TALLY9.top - Y); if (e < 5) return pick(K.road, .86 + fine); if (e < 7 && e > 5.6) return light(K.gold, 1); return pick(K.road, (mod9(X + (Math.floor(Y / 15) & 1) * 10, 20) < 1.2 || mod9(Y, 15) < 1.2 ? .32 : .6 + (ih(Math.floor((X + 90) / 20), Math.floor(Y / 15)) - .5) * .18) + fine); }
    const f = mod9(q, TALLY9.d); if (f < 2.4 || rim < 2.4) return pick(K.road, .9); if (Math.abs(X) > 40) return pick(K.road, .58 + fine + (mod9(X, 11) < 1 || mod9(f, 9) < 1 ? -.2 : 0)); const s = mod9(X + 40, 8) * (k === 1 ? -1 : 1) + (k === 1 ? 8 : 0); return pick(K.road, s < 1.6 ? .26 : s < 3 ? .84 : .64 + fine); }
  if (h - up < 3.5) return pick(K.road, .9); const v = up - 16, row9 = Math.floor(v / 21), r = mod9(v, 21), g = Math.floor((X + 60) / 24), b = mod9(X + 60, 24) - 4;
  // tally marks all over the front: four strokes, and the fifth one across them
  if (v > 5 && r > 4 && r < 17 && b > 0 && b < 17 && h - up > 6 && ih(g + 7, row9 + k * 5) > .22) { const all = ih(g, row9 + 40 + k) > .3 ? 5 : 1 + Math.floor(ih(g, row9 + 50) * 4); if (b < Math.min(4, all) * 4 && b % 4 < 1.5 || all === 5 && Math.abs(b - 1 - (r - 4) * 1.05) < 1) return pick(K.gold, .5); }
  const c = Math.floor(up / 8), w = x + (c & 1) * 8; return pick(K.brick, (up % 8 < 1 || mod9(w, 16) < 1 ? .3 : .56 + (ih(Math.floor(w / 16), c) - .5) * .16) - X / TALLY9.w * .08 + fine);
}
// the orbits on the floor beside the whirl, and the stars that are set into them
function paintOrbit(x, y, pick, light) {
  for (const [X, Y, r, far] of ORBIT9) { const d = Math.hypot(x - X, (y - Y) * 1.3); if (d < r) return light(far ? K.gold : K.vio, d < r * .5 ? 2 : 1); if (d < r + 2.5) return K.rock[0]; }
  const E = wormE(x, y), wide = .006 + .004 * Math.abs(Math.sin(Math.atan2(y - WORM9.y, x - WORM9.x))); if (noise(x * .02 + 9, y * .03) > .74) return 0; for (const e of [.33, .6, .97]) { const d = Math.abs(E - e); if (d < wide) return pick(K.rock, .92); if (d < wide * 2.4) return pick(K.rock, .2); } return 0;
}
const SOIL9 = R('#241812 #3a2618 #543820 #6e4c2a #8a6438'), VIOL9 = R('#241a38 #382858 #543c80 #7458a4 #9880c4 #bca8dc');
function paintScene(k, x, y, li, pick, light) {
  const q = SCENE[k], X = x - q.x, Y = y - q.y, fine = (noise(x * .35, y * .5) - .5) * .12, sand9 = noise(x * .035 + 11, y * .05 + 3) + (noise(x * .12, y * .16) - .5) * .3, sh = (li - .72) * .8 + fine;
  if (k === 'nine') { const Z = Y * 1.7, r = Math.hypot(X, Z); if (r > 92) return 0; if (r > 87) return pick(K.rock, .3 + fine); if (Math.abs(r - 76) < 1.5) return light(K.gold, 1); const i = Math.floor(r / 22), n = 6 + i * 7, t = Math.atan2(Z, X) / 6.2832 * n + i * .37; return pick(K.road, (mod9(r, 22) < 1.4 || mod9(t, 1) < 1.3 * n / (6.2832 * r + 9) ? .24 : .6 + (ih(Math.floor(t) + 40, i) - .5) * .26) + sh); }
  if (k === 'strata') { // four beds side by side, each with soil of its own, and a pale path in front of them
    const bx = mod9(X + 184, 92), i = Math.floor((X + 184) / 92); if (Math.abs(X) < 184 && Y > -92 && Y < 26) { if (bx < 5 || bx > 87 || Y < -88 || Y > 22) return pick(K.rock, .62 + fine); return pick([SOIL9, K.clay, K.ash, SOIL9][i], .4 + (mod9(Y, 13) < 4 ? -.16 : .1) + fine * 1.4); }
    if (Math.abs(X) < 190 && Y >= 26 && Y < 100) return sand9 > .74 ? 0 : pick(K.road, (mod9(X + (Math.floor(Y / 19) & 1) * 14, 28) < 1.2 || mod9(Y, 19) < 1.2 ? .3 : .64 + (ih(Math.floor(X / 28), Math.floor(Y / 19)) - .5) * .18) + sh); return 0; }
  if (k === 'kraal') { for (const [a, b, r] of KRAAL9) { const d = Math.hypot(X - a, (Y - b) * 1.5); if (d < r + 3) { if (r > 70 && Math.abs(d - 48) < 1.4) return light(K.gold, 1); return pick(r > 70 ? K.trail : SOIL9, (r > 70 ? .62 : .58) + sh + (plates(x, y * 1.4, 22) < 1.1 ? -.12 : 0)); } } return 0; }
  if (k === 'count') { if (Math.abs(X) > 186 || Y < -36 || Y > -2) return 0; const i = Math.floor((X + 186) / 24.8), g = mod9(X + 186, 24.8); if (g < 1.6 || Y < -34 || Y > -4) return pick(K.road, .2 + fine); return i % 4 === 3 ? pick(K.gold, .3 + fine * 2) : pick(K.road, .62 + (ih(i, 4) - .5) * .16 + sh); }
  if (k === 'rule') { // the floor under the bluffs: one, two and three standard deviations to both sides of the middle
    const a = Math.abs(X); if (a > 322 || Y < -42 || Y > 46) return 0; if (a > 317 || Y < -38 || Y > 42) return pick(K.rock, .34 + fine); if (a < 2.6) return light(K.gold, a < 1.2 ? 2 : 1); if (Math.abs(a - 106) < 2 || Math.abs(a - 212) < 2) return pick(K.rock, .2); if (sand9 > .8) return 0;
    const p = plates(x, y * 1.45, 15), v = .56 + (plates.id - .5) * .32 + sh; return p < 1.2 ? K.rock[1] : pick(a < 106 ? K.road : a < 212 ? K.water : VIOL9, a < 106 ? v + .06 : a < 212 ? v * .8 : v); }
  if (k === 'hours') { // seven lanes, one for every hour; the filled part is as long as the queue
    const n = HOURS9.n.length, u = X + n * HOURS9.w / 2, i = Math.floor(u / HOURS9.w), v = HOURS9.foot - Y; if (i < 0 || i >= n || v < -5 || v > 6 * HOURS9.d + 6) return 0; if (v < 0) return light(K.gold, 1); const e = mod9(u, HOURS9.w), top = HOURS9.n[i] * HOURS9.d; if (e < 1.6 || e > HOURS9.w - 1.6) return pick(K.road, .84);
    if (v > top) return pick(K.brick, .3 + fine); if (top - v < 2) return pick(K.road, .9); return pick(HOURS9.n[i] === 6 ? K.gold : K.water, (HOURS9.n[i] === 6 ? .3 : .46) + (mod9(v, HOURS9.d) < 1.2 ? -.16 : 0) + (plates(x, y * 1.4, 9) < 1 ? -.1 : 0) + sh); }
  if (k === 'lab') { // the round place in front of the station: ten balls that were drawn lie in it, three of them red
    const Z = Y * 1.6, r = Math.hypot(X, Z); if (r > 96) return Math.abs(X) < 21 && Y < 0 ? pick(K.road, (mod9(Y, 12) < 1.2 ? .3 : .62) + sh) : 0; if (r > 91) return pick(K.rock, .36 + fine); for (let i = 0; i < 10; i++) { const a = (i + .5) / 10 * 6.2832, d = Math.hypot(X - Math.cos(a) * 76, Z - Math.sin(a) * 76); if (d < 10) return d > 8.4 ? K.rock[1] : pick(i % 3 === 1 ? BALL9 : K.cloth, .86 - d * .03 - (X - Math.cos(a) * 76) * .02); }
    if (Math.abs(r - 60) < 1.4) return pick(TEAL9, .6); const i = Math.floor(r / 20), n = 7 + i * 7, q9 = Math.atan2(Z, X) / 6.2832 * n + i * .4; return pick(K.road, (mod9(r, 20) < 1.3 || mod9(q9, 1) < 1.3 * n / (6.2832 * r + 9) ? .3 : .64 + (ih(Math.floor(q9) + 40, i) - .5) * .2) + sh); }
  if (k === 'post') { // the court: large slabs, and a pale way from the gate to the seed
    if (Math.abs(X) > 224 || Y < -62 || Y > 66) return 0; const ragged = sand9 - Math.max(0, Y - 30) * .012; if (ragged < .24) return 0; const way = Math.abs(X) < 30 + (noise(x * .05, y * .07) - .5) * 8, p = plates(x + noise(x * .1, y * .1) * 4, y * 1.5, way ? 15 : 24); return p < 1.4 ? K.brick[1] : pick(way ? K.road : K.brick, (way ? .56 : .6) + (plates.id - .5) * .28 + sh); }
  if (k === 'bone') { const d = Math.hypot(X / 262, Y / 92) + (noise(x * .03, y * .045) - .5) * .5; return d < .92 ? pick(K.ash, .6 - d * .12 + sh + (noise(x * .5, y * .7) > .8 ? .2 : 0)) : 0; }
  if (k === 'boot') { const d = Math.hypot(X / 150, (Y - 8) / 62) + (noise(x * .04, y * .06) - .5) * .4; return d < .9 ? pick(K.trail, .5 + d * .14 + sh) : 0; }
  if (k === 'mail') { const d = Math.hypot(X / 150, (Y + 4) / 62) + (noise(x * .04, y * .06) - .5) * .4; return d < .85 ? pick(K.trail, .42 + d * .16 + sh) : 0; }
  if (k === 'lamps') { const d = Math.hypot(X / 120, (Y - 4) / 58) + (noise(x * .05, y * .07) - .5) * .4; return d < .9 ? pick(K.clay, .2 + d * .3 + sh) : 0; }
  return 0;
}
// The Central Limit Post. The front of its keep is a board full of pegs: balls fall in at the top, every peg sends them left or right by chance,
// and at the bottom they always pile up to the same hill. BOARD9: half width, floor of the piles, top of the piles, first and last row of pegs; the falling balls are in things-savanna.js
const ROOFP = R('#17122a #2a2048 #43336c #60498f #8468b2 #b098d4'), BOARD9 = { x: POST.x, y: 2230, w: 63, bin: 14, a: 40, b: 84, lo: 92, hi: 148, row: 8 }, PILE9 = [1, 8, 28, 56, 70, 56, 28, 8, 1].map(n => 3 + n / 70 * 38);
function paintPost(p, X, up, x, bricks, fine, pick, light) {
  const top = p.h, wall = .56 + bricks(17, 10) + fine - X / p.w * .1 - (up < 9 ? .12 : 0);
  if (p.keep) {
    if (up > top - 10) return pick(K.brick, .64 + bricks(16, 9) + fine); if (up > top - 17) return pick(K.brick, Math.floor((X + 600) / 9) & 1 ? .16 : .8);
    if (arch(X, up, 13, 18)) return Math.abs(X) > 11 ? pick(K.brick, .9) : Math.abs(X % 5) < .8 || up % 7 < 1 ? K.slate[2] : light(K.lamp, up < 10 ? 1 : 0); if (arch(X, up, 17, 19)) return pick(K.brick, .84);
    const B = BOARD9, a = Math.abs(X); if (a < B.w + 6 && up > B.a - 6 && up < B.hi + 9) {
      if (a > B.w + 1 || up < B.a || up > B.hi + 4) { if (up > B.hi + 4 && a < 9) return K.hole[1]; return pick(C.wood, .6 + fine + (a > B.w + 4.6 || up < B.a - 4.6 || up > B.hi + 7.6 ? -.3 : 0)); }
      // the funnel
      if (up > B.hi - 6 && a < 16 && a > 4 + (up - B.hi + 6) * .5 && a < 7 + (up - B.hi + 6) * .5) return light(K.gold, 0);
      const u = X + B.bin * 4.5, i = clamp(Math.floor(u / B.bin), 0, 8), e = u - i * B.bin, v = up - B.a; if (up < B.b + 2 && (e < 1 || e > B.bin - 1)) return pick(C.wood, .7);
      if (v < PILE9[i]) { const r = Math.floor(v / 4), s = (((e + (r & 1) * 2) % 4) + 4) % 4 - 2, d = Math.hypot(s, v - r * 4 - 2); return d < 1.9 ? pick(K.gold, d < .9 && s < .4 ? .95 : .5) : K.hole[1]; }
      if (up >= B.lo && up < B.hi - 8) { const r = Math.floor((up - B.lo) / B.row), o = u + (r & 1 ? 0 : B.bin / 2), s = ((o % B.bin) + B.bin) % B.bin - B.bin / 2; if (Math.hypot(s, up - B.lo - r * B.row - 4) < 1.7) return K.cloth[4]; }
      return pick(K.slate, .2 + fine * .6); }
    for (const q of [-77, 77]) if (Math.abs(X - q) < 3 && up > 60 && up < 130 && up % 35 > 12) return light(K.vio, 2); return pick(K.brick, wall);
  }
  if (p.t === 'spire') {
    if (top - up < 3 || Math.abs(up - top + 22) < 1.4) return pick(K.brick, .9); if (arch(X, up - top + 19, 5, 9)) return light(K.lamp, 1);
    // a long banner with a golden hill on it
    if (p.flag && up > 24 + Math.abs(X) * .8 && up < top - 28 && Math.abs(X) < 13) { const v = up - 52; return Math.abs(X) > 11 || Math.abs(v - 26 * Math.exp(-X * X / 26)) < 1.5 && Math.abs(X) < 10 ? pick(K.gold, .55) : pick(ROOFP, .62 + Math.sin(X * .7 + up * .06) * .14 + fine); } return pick(K.brick, wall - (X > p.w * .5 ? .12 : 0));
  }
  if (top - up < 3) return pick(K.brick, .86); if (p.w > 30 && arch((((X + 200) % 25) + 25) % 25 - 12.5, up - 26, 2, 11)) return K.hole[0]; return pick(K.brick, wall);
}
// walls, roofs and the tent; up and h count from the foot of the building
function paintBuilt(x, y, row, face, up, h, li, pick, light) {
  built(x, y); const p = built.p; if (!p) return K.brick[3]; const X = x - p.x, Y = y - p.y, fine = (noise(x * .3, row * .35) - .5) * .16, ROOF9 = p.s === 'lab' ? TEAL9 : p.s === 'post' ? ROOFP : K.roof, C0 = p.s === 'town' || p.s === 'lab' ? K.plaster : p.s === 'post' ? K.brick : K.slate, lit = ih(p.id, 41) > .45;
  const bricks = (w, hh) => { const r = Math.floor(up / hh), u = x + (r & 1) * w / 2; return ((up % hh) + hh) % hh < 1 || ((u % w) + w) % w < 1 ? -.18 : (ih(Math.floor(u / w), r) - .5) * .2; };
  if (!face || (p.t === 'gable' || p.t === 'spire') && h > p.h + 2 && (p.t === 'spire' || p.ridge === 'x')) {
    if (p.t === 'gable') { if (p.ridge === 'x') { const t = p.d - Math.abs(Y), r = Math.floor((t + up * .4) / 4); return pick(ROOF9, (Y > 0 ? .56 : .4) + (t > p.d - 1.5 ? .24 : 0) + (((x + (r & 1) * 4) % 8 + 8) % 8 < 1 || ((t + up * .4) % 4) < .9 ? -.12 : 0) + fine + (noise(x * .05, y * .08 + p.id) > .72 ? -.22 : 0)); } const k = Math.abs(X), r = Math.floor(k / 4); return pick(ROOF9, (X < 0 ? .62 : .36) + (k < 1.5 ? .2 : 0) + (k % 4 < 1 || ((y + (r & 1) * 3) % 7 + 7) % 7 < 1 ? -.12 : 0) + fine + (noise(x * .06, y * .06 + p.id) > .74 ? -.22 : 0)); }
    if (p.t === 'spire') { const k = X / (p.w * Math.max(.12, 1 - (h - p.h) / p.sp)); return pick(ROOF9, (k < -.25 ? .66 : k < .3 ? .5 : .28) + (up % 9 < 1 ? -.12 : 0) + fine); }
    return pick(C0, .72 + (li - .72) * .3 + fine);
  }
  if (p.s === 'post') return paintPost(p, X, up, x, bricks, fine, pick, light);
  if (p.ruin) return pick(C0, .56 + bricks(12, 7) + fine); const w = p.w, top = p.h; let v = .54 + fine - (up < 7 ? .1 : 0) - X / w * .06;
  if (p.t === 'spire') { if (Math.abs(up - top + 3) < 2.4 || Math.abs(up - top * .55) < 1.6) return pick(C0, .84); if (p.tower) for (const b of [22, 78]) { if (arch(X, up - b - (b > 50 ? top - 128 : 0), 7, 26)) return Math.abs(X) < .8 ? K.slate[0] : light(b > 50 ? K.lamp : K.vio, b > 50 ? 1 : 2); if (arch(X, up - b + 2 - (b > 50 ? top - 128 : 0), 9.6, 28)) return pick(C0, .82); } else if (Math.abs(X) < 2.2 && (up % 30) > 14 && (up % 30) < 25) return lit ? light(K.lamp, 1) : K.hole[0]; return pick(C0, v + bricks(12, 7) * .8 + (X > w * .55 ? -.14 : 0)); }
  if (p.big) { if (arch(X, up, 13, 20)) return K.hole[0]; for (const q of [-36, 36]) if (arch(X - q, up - 12, 6, 24)) return light(K.vio, 1); return pick(C0, v + bricks(12, 7) * .8); }
  if (Math.abs(X - p.door) < 6.5 && up < 19) return Math.abs(X - p.door) > 5.2 || up > 17.4 ? pick(K.dead, .9) : lit ? light(K.lamp, up < 9 ? 1 : 0) : K.hole[0];
  for (let k = 0; k < (p.s === 'lab' ? 1 : 3); k++) { const b = 26 + k * 24; if (up > b && up < b + 10 && b + 13 < top + (p.ridge === 'y' ? (w - Math.abs(X)) * p.g - 4 : 0)) { const q = ((X + 200) % 20) - 10; if (Math.abs(q) < 3.6 && Math.abs(X) < w - 6) return Math.abs(q) < .6 ? K.dead[1] : lit && ih(Math.floor((X + 200) / 20), k + p.id) > .45 ? light(K.lamp, 1 + (up - b > 5)) : K.hole[0]; } }
  // in Frequency Town every house keeps a tally next to its door: how often it was opened today
  if (p.s === 'town') { const n = 2 + Math.floor(ih(p.id, 91) * 9), u = (X - p.door) * (p.door > 0 ? -1 : 1) - 11, g = Math.floor(u / 13), a = u - g * 13; if (u > 0 && u < Math.ceil(n / 5) * 13 && up > 5 && up < 15 && Math.abs(X) < w - 3) { const all = Math.min(5, n - g * 5); if (a < Math.min(4, all) * 2.5 && a % 2.5 < 1.1 || all === 5 && Math.abs(a - 1 - (up - 5) * .85) < .7) return K.cloth[5]; } }
  if (p.s === 'lab' && p.ridge === 'y') { const d = Math.hypot(X, up - 64); if (d < 10) return d > 8.4 ? pick(K.gold, .4) : ih(Math.floor((X + 30) / 4), Math.floor(up / 4)) > .7 ? BALL9[2] : K.cloth[5]; } // a round window full of balls
  if (p.s === 'lab' && Math.abs(up - top + 1.5) < 1.5) return pick(K.road, .86);
  // timber frames in the town, plain stone in the city
  if (p.s === 'town' && (Math.abs(up - 23) < 1.3 || Math.abs(Math.abs(X) - w + 1.5) < 1.5 || h - up < 2.5 || Math.abs(Math.abs(X) - Math.abs(((up - 23) * .8 + 60) % 60) ) < .9 && up > 23 && up < 46)) return pick(K.dead, .62); return pick(C0, v + (p.s === 'town' ? (noise(x * .05, up * .05 + p.id) > .56 ? bricks(10, 6) - .04 : 0) : bricks(12, 7)));
}
// how high things can reach up here: this much land south of a square has to be looked at too
function tallest(X0, R0) { const X = X0 + 128; return R0 < 1500 ? 360 : X > 4100 && X < 5650 && R0 < 2050 ? 330 : X < 1300 && R0 > 1700 && R0 < 2400 ? 240 : Math.abs(X - 3900) < 480 && R0 > 3150 && R0 < 3900 ? 290 : Math.abs(X - 4842) < 260 && R0 > 2300 && R0 < 2900 ? 230 : Math.abs(X - 2540) < 420 && R0 > 2500 && R0 < 3200 ? 210 : Math.abs(X - 5880) < 330 && R0 > 2800 && R0 < 3400 ? 210 : 170; }
const MOVES = new Set([9]); // water and the whirl
// ---------------------------------------------------------------- where you can walk
const CLIMB = [0, 1, 1, 0, 1, 0, 0, 0, 0, 1, 0, 1, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 1];
function solid(x, y) {
  if (!NORTH && y < 1062 || y > WH - 40) return true; const h = yOf(x, y), m = heightAt.m; if (CLIMB[m]) return true;
  return Math.max(Math.abs(yOf(x + 3, y) - h), Math.abs(yOf(x - 3, y) - h), Math.abs(yOf(x, y + 3) - h), Math.abs(yOf(x, y - 3) - h)) > 5;
}
const barred = m => CLIMB[m];
