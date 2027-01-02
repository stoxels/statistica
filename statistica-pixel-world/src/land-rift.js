// ================================================================ The land of Regression Rift: striped tablelands, cut open by a deep gorge
// Everything here is pure calculation: ask heightAt(x, y) how high the land is and paint(...) what colour it has.
// The floor of the gorge lies at about 10, the plains in the south at 44 and 84, the tablelands at 160, the plateau and the northern cliffs at 270.
const K = {
  sand: R('#3a2418 #5e3e26 #8a6238 #b4884c #d2aa66 #e6c888 #f4deaa'), road: R('#4a3426 #6e5038 #946e4a #b48c60 #cea87a #e2c49a'), trail: R('#5e4028 #84603a #a88250 #c6a068 #dcbc84'),
  rock: R('#170f1a #2a1c26 #443038 #64484a #866662 #a88a7e #c8ae9e'), tan: R('#26161c #44282a #6a4236 #946246 #b8845a #d6a874 #ecca96'), slate: R('#100d18 #1c1826 #2e2838 #463e50 #625868 #847886'),
  brick: R('#1a151e #302a34 #4e464e #6c6266 #8c8280 #aca29a'), vio: R('#2c0c58 #5a20b0 #9448f0 #c88cff #f0dcff'), hole: R('#07040e #120a20 #24123e #3c1a6c #6a2cb4 #a45cf4 #e4c0ff'),
  dead: R('#17101a #2a1e22 #44302e #5e463a #7c6450'), cloth: R('#2c1c20 #4c3030 #74503e #a07858 #c8a47c #e6cca4'), ash: R('#2a1e2a #44323e #625052 #86706a #a89286 #c8b4a2'), clay: R('#3e2618 #643e22 #906030 #b68644 #d2a65e #e4c280'),
  grass: R('#5e4a20 #86702e #b09644 #d6be68'), leaf: R('#221a2c #3c2a4a #5a3e68 #7e5a84 #a47c9e'), gold: R('#b87818 #ffc840 #fff0a0'), blue: R('#3878c8 #70b8f0 #c0e8ff #ffffff'), lamp: R('#8a3c14 #e08428 #ffc458 #fff0b4'), fire: R('#c04818 #f08828 #ffc850 #fff4c0'),
  strata: R('#7a4428 #a8683a #c88a4e #dcaa68 #b87642 #95562e #cc9458 #e8c48c #a4623a #c48650'), data: R('#0e0420 #1e0a40 #361070 #541ca0 #8038dc #b070ff #ecd0ff'), lake: R('#070516 #0c0922 #130e32 #1c1546 #2a1f60 #44338a #8a78d0'), roof: R('#15131a #262229 #3e383e #5a5254 #7a706c'), pink: R('#a83c70 #e874a0 #ffc0d0'),
};
// ---------------------------------------------------------------- where everything is (positions follow the painted map)
const CAMP = { x: 4270, y: 2060 }, GATE = { x: 3660, y: 1690 }, LAKE = { x: 1470, y: 2140, a: 770, b: 292 }, ISLET = { x: 1531, y: 2130, a: 150, b: 74 }, PLATE = { x: 4880, y: 1360, a: 900, b: 236 }, OBS = { x: 4640, y: 2060 }, SPIRE = { x: 5690, y: 3640 }, STONE5 = { x: 6260, y: 3060 };
// where The Lodestone came down (guardian of this world): centre, half width, half depth. magnetE: 1 = edge of its field, craterR: distance from the hole in the middle
const MAGNET9 = { x: 1620, y: 3270, a: 290, b: 182 }, magnetE = (x, y) => Math.hypot((x - MAGNET9.x) / MAGNET9.a, (y - MAGNET9.y) / MAGNET9.b), craterR = (x, y) => Math.hypot(x - MAGNET9.x, (y - MAGNET9.y) * 1.45) + (noise(x * .05, y * .07) - .5) * 14;
const POLE9 = [R('#4a1a14 #8c3020 #d8502c #ff8a50 #ffd0a0'), R('#14284a #205088 #3480d8 #68b8ff #c8ecff')], IRON9 = R('#14121a #26242e #403e4a #605e6c #86848e #b4b2b8');
// name, centre, size, arrival point
const PLACES = [
  ['Prediction Plateau', 4800, 1420, 800, 4759, 1510], ['The OLS Observatory', 4640, 2060, 420, 4620, 2200], ['Correlation Canyon', 4480, 3625, 260, 4480, 3700], ['Outlier Obsidian Obelisk', 6180, 3060, 400, 6060, 3130], ['The Sum of Squares Spire', 5640, 3650, 440, 5560, 3740],
  ['The Avenue of Generations', 3660, 2010, 300, 3660, 2130], ['The Colony of Vors', 6232, 1872, 300, 6226, 1960], ['The Pier Beyond the Data', 5700, 2860, 260, 5700, 2960], ['The Overfitted Path', 1565, 1300, 460, 1090, 1306], ['The Fall That Rises', 3350, 3310, 200, 3290, 3400],
  ['Gradient Descent Gorge', 3150, 2700, 620, 3190, 2720], ['Least Squares Lake', 1500, 2150, 860, 2330, 2130], ['Residual Ravine', 1700, 3040, 620, 1640, 3160], ['The Leverage Point', MAGNET9.x, MAGNET9.y, 340, 1950, 3445],
];
const ROAD = lines([curve([[3660, 1770, 24], [3900, 1890, 24], [4125, 1950, 26], [4400, 2140, 26], [4673, 2225, 34], [4950, 2130, 24], [5130, 2010, 24]])]);
let TRAIL0, TRAIL = lines(TRAIL0 = [
  [[5130, 2010, 20], [5130, 1780, 19], [5130, 1560, 18], [4980, 1490, 17], [4759, 1480, 18], [4300, 1440, 17]], [[5130, 1560, 16], [5400, 1420, 15], [5640, 1400, 15]],
  [[4673, 2225, 20], [5100, 2350, 18], [5600, 2200, 18], [5953, 1985, 18], [6180, 2200, 17], [6250, 2440, 18], [6250, 2820, 18], [6105, 2920, 18], [5960, 3180, 17], [5700, 3340, 17], [5478, 3480, 18], [5300, 3720, 17], [4900, 3810, 17], [4574, 3780, 18], [4250, 3760, 18], [3860, 3770, 19], [3420, 3800, 19], [3250, 3980, 18], [3100, 4190, 19]],
  [[3100, 4190, 18], [3200, 3800, 18], [3130, 3415, 18], [3200, 3100, 18], [3240, 2850, 17], [3190, 2585, 18], [3210, 2380, 17], [3140, 2205, 18], [3170, 1900, 16], [3130, 1600, 16], [3140, 1300, 16]], [[3660, 1770, 20], [3640, 2030, 18], [3560, 2100, 18], [3230, 2050, 18], [3165, 2050, 17]],
  [[3215, 2700, 17], [2985, 2730, 18], [2610, 2650, 18], [2400, 2560, 17], [2140, 2490, 18], [2330, 2120, 18], [2440, 1780, 18], [2380, 1660, 17], [2380, 1310, 17], [1900, 1240, 16], [1100, 1270, 16]], [[2330, 2120, 18], [2120, 2170, 17], [1820, 2160, 17], [1545, 2150, 26]],
  [[2140, 2490, 17], [1500, 2560, 17], [850, 2590, 17], [475, 2750, 18], [420, 3080, 18], [760, 3260, 16], [1200, 3200, 16], [1617, 3150, 18], [2000, 3380, 17], [2230, 3780, 17], [2420, 3910, 18], [2790, 3930, 18], [3100, 4190, 18]], [[4900, 3810, 15], [5020, 4140, 15], [5600, 4270, 15], [6130, 4020, 15], [6150, 3480, 15], [5960, 3180, 15]], [[850, 2590, 14], [420, 2300, 14], [330, 1800, 14], [700, 1660, 14]], [[1200, 3200, 14], [1500, 3600, 14], [1560, 4100, 14], [2230, 3780, 14]],
].map(curve));
// the gorge from north to south, and the violet river of data in it: x, y, half width
// The gorge runs straight from north to south, so for every height on the map its middle, half width and slant are stored in a table
const GORGE = (() => { const c = curve([[3070, 960, 100], [3110, 1400, 132], [3080, 1750, 160], [3130, 2190, 190], [3190, 2560, 178], [3110, 2900, 220], [3130, 3330, 400], [3100, 3750, 380], [3080, 4200, 400], [3060, 4560, 420]]), t = []; let i = 1; for (let y = 960; y <= 4568; y += 8) { while (i < c.length - 1 && c[i][1] < y) i++; const p = c[i - 1], q = c[i], k = clamp((y - p[1]) / (q[1] - p[1]), 0, 1); t.push([lerp(p[0], q[0], k), lerp(p[2], q[2], k), 1 / Math.hypot(1, (q[0] - p[0]) / (q[1] - p[1]))]); } return t; })();
const gorgeD = (x, y) => { const v = clamp((y - 960) / 8, 0, GORGE.length - 1.01), i = v | 0, k = v - i, p = GORGE[i], q = GORGE[i + 1]; return Math.abs(x - lerp(p[0], q[0], k)) * p[2] - lerp(p[1], q[1], k); };
const RIVER = lines([curve([[3040, 960, 24], [3030, 1400, 26], [2985, 1750, 30], [3010, 2190, 32], [3080, 2560, 30], [3010, 2900, 46], [2920, 3300, 92], [2900, 3700, 112], [2900, 4100, 104], [2900, 4560, 120]]), curve([[5560, 3040, 0], [5150, 3130, 12], [4750, 3365, 16], [4100, 3520, 22], [3560, 3560, 36], [3050, 3560, 60]]), curve([[1300, 2960, 0], [1800, 3085, 12], [2200, 3310, 16], [2560, 3590, 26], [2900, 3700, 60]])]);
let CHASM0, CHASM = lines(CHASM0 = [
  [[3720, 4400, 0], [3950, 4210, 18], [4300, 4030, 20], [4560, 3930, 16], [4900, 3700, 14], [5180, 3560, 0]], [[3560, 2520, 0], [3800, 2560, 14], [4050, 2700, 12], [4200, 2880, 0]], [[3480, 1930, 0], [3700, 1960, 8], [3840, 2080, 0]], [[2760, 2060, 0], [2560, 2020, 12], [2440, 1930, 0]], [[1050, 3420, 0], [900, 3540, 12], [820, 3480, 0]], [[1900, 3700, 0], [1750, 3840, 14], [1820, 4040, 0]], [[2700, 2960, 0], [2480, 2920, 14], [2300, 2800, 12], [2240, 2690, 0]], [[5350, 2620, 0], [5560, 2520, 12], [5820, 2560, 0]], [[6420, 3500, 0], [6300, 3660, 12], [6380, 3860, 0]],
].map(curve));
// two long walls: north of them lies the tableland, south of them the lower plains. A list of points from west to east
const WALL = { w: [[-100, 2800], [650, 2830], [1300, 2905], [1800, 3020], [2200, 3240], [2600, 3520], [3000, 3720]], e: [[3200, 3520], [3560, 3490], [4100, 3440], [4750, 3290], [5150, 3060], [5550, 2870], [6700, 2500]] };
const along = (l, x) => { for (let i = 1; i < l.length; i++) if (x <= l[i][0] || i === l.length - 1) return lerp(l[i - 1][1], l[i][1], (x - l[i - 1][0]) / (l[i][0] - l[i - 1][0])); };
const west = x => x < 3090;
// how far south of the wall a point is (negative: up on the tableland)
const south = (x, y) => y - along(west(x) ? WALL.w : WALL.e, x) + (noise(x * .0085 + 7, 5) - .5) * 150 + (noise(x * .034, y * .01) - .5) * 38;
const inGorge = (x, y) => Math.abs(x - 3110) > 900 ? 999 : gorgeD(x, y) + (noise(x * .0075 + 3, y * .0085) - .5) * 120 + (noise(x * .036, y * .04) - .5) * 30;
const SPOT = index([[OBS.x + 60, 2400, 420, 120, .3], [STONE5.x, STONE5.y, 230, 130, .8]], p => [p[0] - p[2] * 3, p[1] - p[3] * 3, p[0] + p[2] * 3, p[1] + p[3] * 3]);
const rot = (x, y) => { let b = 0; for (const p of at(SPOT, x, y)) b = Math.max(b, bump(x, y, p[0], p[1], p[2], p[3]) * p[4]); const c = lineD(CHASM, x, y), g = gorgeD(x, y), r = lineD(RIVER, x, y); if (c < 90) b = Math.max(b, .75 * (1 - Math.max(0, c) / 90)); if (g < 250) b = Math.max(b, .6 * (1 - Math.max(0, g) / 250)); if (r < 100) b = Math.max(b, .75 * (1 - Math.max(0, r) / 100)); return b; };
// the stars in the lake: points, and lines that connect them
const FITS = [[1080, 2190], [1230, 2120], [1700, 2250], [1390, 2050], [1590, 2020], [1700, 1950], [1890, 1980]], STARL = [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6]].map(([a, b]) => [...FITS[a], ...FITS[b]]);
const line = (x, y, a, b, c, d) => { const dx = c - a, dy = d - b, t = clamp(((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(x - a - dx * t, y - b - dy * t); };
// ---------------------------------------------------------------- the observatory, and the empty houses of the colony
const PARTS = [], part = (t, x, y, o) => PARTS.push({ t, x, y, id: PARTS.length, ...o }); part('gable', OBS.x, OBS.y, { w: 128, d: 60, h: 66, g: .95, wins: [-104, -74, -44, 44, 74, 104] });
for (const [x, y] of [[4060, 1760], [5480, 2380], [5820, 2300], [2560, 2360], [1980, 2640], [1180, 3380], [1940, 3580], [4960, 3960], [4480, 4180], [3780, 2360], [700, 2420], [5880, 4120], [3560, 2900]]) part('ruin', x, y, { w: 50, d: 34, h: 34, door: ih(x, 3) * 36 - 18 });
const partBox = p => [p.x - p.w - 12, p.y - p.d - 12, p.x + p.w + 12, p.y + p.d + 12]; let BUILT = index(PARTS, partBox);
function built(x, y) {
  let h = 0; built.p = null;
  for (const p of at(BUILT, x, y)) { const X = x - p.x, Y = y - p.y, ax = Math.abs(X), ay = Math.abs(Y); if (ax > p.w || ay > p.d) continue; let v; if (p.t === 'ruin') { if ((ax < p.w - 7 && ay < p.d - 6) || Y > 0 && Math.abs(X - p.door) < 12) continue; v = p.h * (1.25 - Math.max(0, noise(x * .04 + p.id * 5, y * .04) - .35) * 3) + (ih(Math.floor(x / 7), p.id) > .5 ? 5 : 0); if (v < 5) continue; } else if (p.t === 'dome') { const r = Math.hypot(X, Y); if (r > p.w) continue; v = p.h + (r < p.w - 4 ? Math.sqrt(1 - (r / (p.w - 4)) ** 2) * 46 : 0); } else v = p.h + (p.d - ay) * p.g; if (v > h) { h = v; built.p = p; } }
  return h;
}
// ---------------------------------------------------------------- the shape of the land
const QUIET = [[3660, 1730, 160, 240], [CAMP.x, CAMP.y, 60, 130], [OBS.x, OBS.y + 40, 230, 330], [SPIRE.x, SPIRE.y, 230, 330], [STONE5.x, STONE5.y, 200, 300], ...PARTS.filter(p => p.t === 'ruin').map(p => [p.x, p.y, 74, 130])], QUIETS = index(QUIET, q => [q[0] - q[3], q[1] - q[3], q[0] + q[3], q[1] + q[3]]);
const calm = (x, y) => { let k = Math.min(smooth01(16, 110, lineD(ROAD, x, y)), smooth01(14, 100, lineD(TRAIL, x, y)), smooth01(10, 80, lineD(CHASM, x, y)), smooth01(60, 160, inGorge(x, y)), smooth01(40, 130, Math.abs(south(x, y) + 10)), smooth01(1, 1.25, Math.hypot((x - LAKE.x) / LAKE.a, (y - LAKE.y) / LAKE.b))); for (const q of at(QUIETS, x, y)) k = Math.min(k, smooth01(q[2], q[3], Math.hypot(x - q[0], (y - q[1]) * 1.3))); return k; };
// table mountains in the south-west, and slim towers of rock: centre, half width, half depth, how high they rise
const MESAS = [[430, 3680, 290, 170, 150], [930, 4080, 270, 130, 112], [180, 4180, 240, 150, 84], [2060, 4240, 170, 80, 74], [6420, 4240, 190, 110, 120]];
const near = (x, y, r) => lineD(TRAIL, x, y) < r || lineD(ROAD, x, y) < r || lineD(CHASM, x, y) < r - 10 || lineD(RIVER, x, y) < r + 20, atPlate = (x, y) => Math.abs(x - PLATE.x) < PLATE.a + 130 && y < 1760;
const CRAG = (() => { const r = rng(5252), o = []; for (let t = 0; t < 2600 && o.length < 74; t++) { const tower = o.length < 26, x = 90 + r() * 6420, y = 1130 + r() * 3230, w = tower ? 18 + r() * 22 : 16 + r() * r() * 46; if (calm(x, y) < .95 || near(x, y, w + 36) || atPlate(x, y) || x < 2760 && y < 1700 || MESAS.some(m => Math.abs(m[0] - x) < m[2] + w + 50 && Math.abs(m[1] - y) < m[3] + w + 90) || PARTS.some(p => Math.hypot(p.x - x, p.y - y) < 100 + w) || o.some(c => Math.hypot(c[0] - x, c[1] - y) < c[2] + w + 60 && r() < .9)) continue; o.push([x, y, w, w * (.6 + r() * .25), tower ? 50 + r() * 80 : 14 + w * (.5 + r() * .5), tower ? 5 : 2]); }
  // the two ways in from Sampling Savanna
  let T5 = [...TRAIL0, curve([[-491, 2560, 15], [-306, 2600, 15], [-96, 2560, 15], [114, 2480, 15], [314, 2400, 15], [420, 2300, 14]]), curve([[-426, 4160, 20], [-256, 3900, 18], [-96, 3620, 18], [100, 3420, 17], [420, 3395, 16], [760, 3260, 16]])];
  // and the three from Frequency Forest: over the north-western cliffs, through the gorge, and down to Prediction Plateau
  if (NORTH) T5 = [...TRAIL0, curve([[-491, 2560, 15], [-306, 2600, 15], [-96, 2560, 15], [114, 2480, 15], [314, 2400, 15], [420, 2300, 14]]), curve([[-426, 4160, 20], [-256, 3900, 18], [-96, 3620, 18], [100, 3420, 17], [420, 3395, 16], [760, 3260, 16]]), curve([[2792, 360, 20], [2800, 490, 19], [2750, 640, 18], [2600, 820, 18], [2450, 1020, 18], [2380, 1190, 17], [2380, 1310, 16]]), curve([[3140, 1300, 16], [3130, 1160, 16], [3120, 1000, 16], [3060, 820, 16], [2920, 680, 16], [2800, 540, 16]]), curve([[5130, 350, 18], [5150, 500, 18], [5110, 680, 18], [5060, 860, 18], [5020, 1060, 18], [5000, 1260, 17], [4980, 1490, 17]])];
  // the ways to the places of the Stoxels; three old ones run differently now
  TRAIL = lines([...T5.filter(l => ![TRAIL0[4], TRAIL0[5], TRAIL0[10]].includes(l)), ...[[[3660, 1770, 20], [3660, 1960, 20], [3660, 2130, 20]], [[3660, 2106, 18], [3590, 2102, 18], [3500, 2092, 18], [3230, 2050, 18], [3165, 2050, 17]], [[3660, 2110, 16], [3820, 2130, 16], [3980, 2050, 16], [4125, 1950, 18]], [[4640, 2130, 18], [4640, 2330, 18], [4640, 2540, 18]], [[5600, 2200, 16], [5630, 2380, 16], [5700, 2540, 16], [5700, 2680, 16]], [[6180, 2200, 16], [6216, 2060, 16], [6230, 1905, 16]], [[4480, 3770, 17], [4480, 3660, 17], [4480, 3550, 17]], [[5300, 3720, 15], [5420, 3800, 15], [5500, 3870, 15]], [[1850, 2528, 15], [1850, 2440, 15]],
    [[3215, 2700, 17], [2985, 2730, 18], [2610, 2650, 18], [2400, 2560, 17], [2140, 2490, 18], [2330, 2120, 18], [2440, 1780, 18], [2380, 1660, 17], [2380, 1310, 17], [2250, 1298, 15], [2040, 1298, 15]],
    // from the west up the cliff to the beginning of the overfitted path
    [[330, 1800, 14], [560, 1745, 14], [700, 1722, 15], [758, 1690, 15], [760, 1560, 15], [762, 1440, 15], [850, 1350, 15], [970, 1306, 15], [1080, 1300, 15], [1172, 1300, 14]]].map(curve)]);
  return o.filter(c => lineD(TRAIL, c[0], c[1]) > c[2] + 24 && magnetE(c[0], c[1]) > 1.35); })();
const blockBox = c => [c[0] - c[2] - 90, c[1] - c[3] - 90, c[0] + c[2] + 90, c[1] + c[3] + 90]; let BLOCKS = index([...MESAS.map(m => [...m, 5]), ...CRAG], blockBox);
// ---------------------------------------------------------------- the places of the Stoxels, and the two gates. They came later: everything scattered by chance above keeps its place
// AVE5: avenue of the generations (12). YARD5: lamps in front of the observatory (11). RAIN5: garden on the plateau (13). PIER5: planks into the unknown (10). CROWD5: the many small stones (9).
// COURT5: squares of light (8). TWIN5: Correlation Canyon (7). BOWL5: bowl of small steps (5). FALL5: the fall that rises (6). DRY5: the dry spring (1). JETTY5: in the lake (3). OVER5: the overfitted path (2). SEED5: where everything runs together (C)
const TOWER5 = 168, HALLS5 = [[4436, 2026, 72, 44, 48, 1, [-48, 48]], [4884, 2000, 62, 42, 46, 2, [-40, 40]], [4990, 1872, 64, 42, 48, 3, [-42, 42]]], GRAVES5 = { x: 4500, y: 1838 };
const AVE5 = { x: 3660, y: 2205, gen: [1868, 1916, 1964, 2012, 2060], w: 62 }, YARD5 = { x: OBS.x, y: 2590, a: 96, b: 64, rows: [2290, 2346, 2402, 2458, 2514] }, RAIN5 = { x: 4700, y: 1405, a: 204, b: 86 }, PIER5 = { x: 5700, y0: 2660, y1: 3010, h: 166 }, COLONY5 = { x: 6232, y: 1872 }, CROWD5 = { x: 6030, y: 3062, a: 124, b: 84 }, COURT5 = { x: SPIRE.x, y: 3880, a: 224, b: 116 },
  TWIN5 = { x: 4480, y: 3625, d: 120, a: 72, b: 98, h: 92 }, BOWL5 = { x: 3262, y: 4060, a: 172, b: 114 }, FALL5 = { x: 3385, y: 3290, a: 62, b: 30 }, DRY5 = { x: 475, y: 2735, a: 116, b: 70 }, JETTY5 = { x: 1850, y0: 2450, y1: 2275, a: 56, b: 40 }, OVER5 = { x0: 1230, x1: 1900, y: 1300 }, SEED5 = { x: 3122, y: 2191, a: 128, b: 84 }, MOUND5 = [[GATE.x, 1606, 196, 66, 128]];
const MOSS5 = R('#1e2c1a #2e4626 #446436 #64864a #8eac62'), WOOD5 = R('#22160f #3c2818 #5c4028 #80603c #a68454 #c8a878'), QUARTZ5 = R('#5c5470 #8c84a0 #b8b0c4 #dcd6e0 #f6f2f4');
const inside5 = (o, x, y) => Math.hypot((x - o.x) / o.a, (y - o.y) / o.b);
// the eleven stones of the overfitted path from west to east, and the path itself, which touches every single one of them
const DOTS5 = [-60, 66, -74, 58, -64, 76, -58, 70, -76, 60, -66].map((d, i) => [OVER5.x0 + i * 67, OVER5.y + d]), WILD5 = curve([[OVER5.x0 - 64, OVER5.y, 11], ...DOTS5.map(p => [...p, 11]), [OVER5.x1 + 62, OVER5.y, 11]]), WILDI5 = lines([WILD5]);
// It lies in a trench between two ridges of rock: whoever comes from the west has to walk along it, there is no way around. Behind it a small yard with the Stoxel,
// open to the east. r: from the middle line to the foot of the rock, w: how thick the rock is, gap: half width of the way out
const WALL5 = { x0: 1190, x1: 2000, r: 112, w: 46, gap: 24, pit0: 1196, pit1: 1940, deep: 78 };
// flat ground under the places: middle, half width, half depth, how high
const FLAT5 = [[4630, 1960, 330, 170, 160], [3660, 2010, 130, 260, 160], [YARD5.x, 2400, 150, 280, 160], [RAIN5.x, RAIN5.y, 250, 112, 274], [PIER5.x, 2620, 60, 70, 160], [COLONY5.x, COLONY5.y, 250, 165, 161], [CROWD5.x + 40, CROWD5.y, 210, 110, 45], [COURT5.x, COURT5.y - 40, 260, 180, 45], [TWIN5.x, TWIN5.y, 240, 150, 45], [1610, OVER5.y, 560, 140, 270]], FLATI5 = index(FLAT5, q => [q[0] - q[2] * 1.4, q[1] - q[3] * 1.4, q[0] + q[2] * 1.4, q[1] + q[3] * 1.4]);
// where nothing wild grows, and no creature lives
const CLEAR5 = [[4620, 1960, 440, 196], [3660, 2000, 120, 290], [YARD5.x, 2440, 130, 240], [YARD5.x, YARD5.y, 190, 120], [RAIN5.x, RAIN5.y, 236, 112], [PIER5.x, 2650, 70, 90], [PIER5.x, 3010, 90, 190], [COLONY5.x, COLONY5.y, 130, 96], [CROWD5.x, CROWD5.y, 150, 106], [COURT5.x, COURT5.y - 30, 250, 170], [TWIN5.x, TWIN5.y, 290, 200], [BOWL5.x, BOWL5.y, 210, 142], [FALL5.x - 30, FALL5.y + 30, 130, 90], [DRY5.x, DRY5.y, 130, 82], [JETTY5.x, 2430, 80, 130], [1565, OVER5.y, 620, 240], [1130, OVER5.y, 150, 110], [SEED5.x, SEED5.y, 120, 80], [GATE.x, 1660, 220, 130]];
const clear5 = (x, y, k = 1) => CLEAR5.every(q => Math.hypot((x - q[0]) / q[2], (y - q[1]) / q[3]) > k);
BLOCKS = index([...MESAS.map(m => [...m, 5]), ...CRAG.filter(c => CLEAR5.every(q => Math.hypot((c[0] - q[0]) / (q[2] + c[2]), (c[1] - q[1]) / (q[3] + c[2])) > 1.05))], blockBox);
CHASM = lines(CHASM0.filter((l, i) => i !== 2));
for (const [x, y] of [[-160, -74], [0, -112], [160, -74], [-186, 46], [186, 46]]) part('ruin', COLONY5.x + x, COLONY5.y + y, { w: 50, d: 34, h: 34, door: 0 }); part('dome', OBS.x, OBS.y - 4, { w: 58, d: 58, h: TOWER5 });
// the houses around the observatory: where the gauges hang, where Trix slept, where the logbooks lie (s: kind of roof); and the walls of huts that nobody mended
for (const [x, y, w, d, h, s, wins] of HALLS5) part('gable', x, y, { w, d, h, g: .9, s, wins }); for (const [x, y, door] of [[4262, 1936, 10], [4330, 1826, -12], [4800, 1846, 0], [4176, 1850, 6]]) part('ruin', x, y, { w: 46, d: 32, h: 32, door }); BUILT = index(PARTS, partBox);
// gives the height at one of the places, or null. m goes to shape5.m
function shape5(x, y, h, m, base) {
  shape5.m = m; let X, Y, E;
  if (m === 0) for (const q of at(FLATI5, x, y)) { E = Math.hypot((x - q[0]) / q[2], (y - q[1]) / q[3]); if (E < 1.4) h = lerp(h, q[4], smooth01(1.4, 1, E)); }
  // the two gates: each in a table mountain of its own with a cleft over the tunnel, left and right alike
  for (const q of MOUND5) { X = Math.abs(x - q[0]); Y = y - q[1]; if (X > q[2] + 40 || Math.abs(Y) > q[3] + 50) continue; const dx = X - q[2], dy = Math.abs(Y) - q[3], d = (dx > 0 && dy > 0 ? Math.hypot(dx, dy) : Math.max(dx, dy)) + (noise(X * .03 + 5, y * .03) - .5) * 30 * smooth01(40, 90, X) + (noise(X * .09, y * .08 + 9) - .5) * 9, k = cliff(12 - d); if (k <= 0) continue; h += q[4] * k * (1 - .5 * Math.exp(-((X / 30) ** 2)) + .12 * Math.exp(-(((X - 74) / 34) ** 2))); if (k < .985 || X < 70) shape5.m = 5; }
  // Correlation Canyon: two walls with a way between them
  X = Math.abs(Math.abs(x - TWIN5.x) - TWIN5.d); Y = Math.abs(y - TWIN5.y); if (X < TWIN5.a + 30 && Y < TWIN5.b + 30) { const u = Math.abs(x - TWIN5.x), d = Math.max(X - TWIN5.a, Y - TWIN5.b) + Math.max(0, X + Y - TWIN5.a - TWIN5.b + 30) * .5 + (noise(u * .05 + 3, y * .035) - .5) * 20, k = cliff(10 - d); if (k > 0) { h += TWIN5.h * k; if (k < .985) shape5.m = 5; } }
  // the overfitted path: a trench with the paths left standing in it, and the ridges around it
  if (x > 1100 && x < 2240 && Math.abs(y - OVER5.y) < 230) {
    const d = Math.hypot(x - clamp(x, WALL5.x0, WALL5.x1), y - OVER5.y) - WALL5.r, rough = (noise(x * .035 + 3, y * .04) - .5) * 14 + (noise(x * .11, y * .1 + 7) - .5) * 6;
    if (d < 6 && x > WALL5.pit0 && x < WALL5.pit1) { const e = Math.min(lineD(WILDI5, x, y), Math.abs(y - OVER5.y) - 11, ...DOTS5.map(p => Math.hypot(x - p[0], (y - p[1]) * 1.25) - 17)), k = smooth01(0, 5, Math.min(e, x - WALL5.pit0, WALL5.pit1 - x)); if (k > 0) { h -= WALL5.deep * k; shape5.m = 11; } }
    const way = x > WALL5.x1 ? Math.abs(y - OVER5.y + 2) - WALL5.gap : 99, k = smooth01(0, 9, Math.min(d, WALL5.w + rough - d, x - WALL5.x0 + 14 + rough, way)); if (k > 0) { h = lerp(h, 270 + lerp(66, 26, smooth01(1170, 1420, y)) + rough * 1.2, k); shape5.m = 5; }
  }
  // the dry spring
  if (x < 640 && y > 2600 && y < 2880) { E = inside5(DRY5, x, y) + (noise(x * .04, y * .05) - .5) * .12; if (E < 1.12) h -= 9 * smooth01(1.12, .7, E); }
  // in the gorge: the bowl with its rings of steps, and the pool of the rising fall
  if (m === 16) { E = inside5(BOWL5, x, y); if (E < 1.3) { h = E < 1 ? 10 + [0, 4, 8, 13, 18, 23][Math.min(5, E * 6 | 0)] : lerp(h, 33, smooth01(1.3, 1.04, E)); shape5.m = 16; } else { E = inside5(FALL5, x, y) + (noise(x * .05, y * .06) - .5) * .2; if (E < 1) { h = 6; shape5.m = 9; } } }
  // decks of wood: the pier that ends in the air, and the jetty in the lake
  X = Math.abs(x - PIER5.x); if (X < 62 && y > PIER5.y0 - 40 && y < PIER5.y1 + 46) { const end = Math.hypot(X / 60, (y - PIER5.y1) / 44) < 1; if (end || X < 31 && y > PIER5.y0 - 30 && y < PIER5.y1) { h = y < PIER5.y0 ? lerp(h, PIER5.h, smooth01(PIER5.y0 - 30, PIER5.y0, y)) : PIER5.h; shape5.m = 21; } }
  X = Math.abs(x - JETTY5.x); if (X < 60 && y > 2230 && y < JETTY5.y0) { if (Math.hypot(X / JETTY5.a, (y - JETTY5.y1) / JETTY5.b) < 1 || X < 19 && y > JETTY5.y1) { h = lerp(158, h > 152 ? h : 158, smooth01(JETTY5.y0 - 24, JETTY5.y0, y)); shape5.m = 21; } }
  return h;
}
// colours of the places; 0: nothing special here
function paint5(x, y, m, li, n, fine, pick, light) {
  let X = x - AVE5.x, Y, E; const stone = (r, s, v) => { const p = plates(x, y * 1.5, s); return pick(r, p < 1.3 ? .22 : v + (li - .72) * .7 + (plates.id - .5) * .2 + fine); };
  if (m === 16) {
    E = inside5(BOWL5, x, y); if (E < 1.22) { const q = E * 6, f = q - Math.floor(q); if (E >= 1) return stone(K.ash, 17, .46); if (f > .9) return light(K.vio, E < .2 ? 3 : q > 5 ? 1 : 2, 2); return pick(Math.floor(q) & 1 ? K.rock : K.ash, .34 + (1 - E) * .3 + (li - .72) + (n - .5) * .2 + fine + (f < .14 ? -.14 : 0)); }
    E = inside5(SEED5, x, y); if (E < 1) { const a = Math.atan2(y - SEED5.y, x - SEED5.x) / TAU * 12 + .5, w = Math.abs(a - Math.floor(a) - .5) * E * 62; if (E > .3 && w < 1.1 + (1 - E) * 1.4) return light(K.vio, E < .55 ? 3 : E < .8 ? 2 : 1, 2); if (E < .34) return stone(K.ash, 13, .5); if (E > .96) return K.rock[1]; }
    E = inside5({ x: FALL5.x, y: FALL5.y, a: FALL5.a + 22, b: FALL5.b + 16 }, x, y); if (E < 1) return stone(K.ash, 12, .5); return 0;
  }
  // 12
  if (y > 1760 && y < 2290 && Math.abs(X) < 100) { if (Math.abs(X) < 37 && y < 2160 && y > 1766) return Math.abs(X) > 32 ? pick(K.brick, .5 + fine + (((y % 14) + 14) % 14 < 1.4 ? -.25 : 0)) : stone(K.road, 15, .6); E = Math.hypot(X / 92, (y - AVE5.y) / 64); if (E < 1) return E > .93 ? pick(K.brick, .52 + fine) : E > .7 && E < .75 ? pick(K.gold, .3) : stone(K.road, 15, .6); }
  // 11
  X = x - YARD5.x; if (Math.abs(X) < 100 && y > 2124 && y < 2670) { E = inside5(YARD5, x, y); if (E < 1) return E > .92 ? pick(K.brick, .6 + fine) : E > .68 && E < .73 ? K.slate[1] : stone(K.ash, 16, .55); if (Math.abs(X) < 25 && y < 2560) return Math.abs(X) > 21 ? pick(K.brick, .5 + fine) : stone(K.ash, 14, .55); }
  // 13
  E = inside5(RAIN5, x, y); if (E < 1.02) { if (E > .94) return pick(K.brick, .5 + fine + (((x + y) % 13) < 1.3 ? -.2 : 0)); const c = Math.hypot((x - RAIN5.x) / 52, (y - RAIN5.y - 2) / 35); if (c < 1) return stone(K.road, 13, .6); const row = ((y % 11) + 11) % 11, g = noise(x * .05, y * .07) + (noise(x * .3, y * .3) - .5) * .5; return g > .56 ? pick(MOSS5, .36 + fine * 2 + (n - .5) * .4) : pick(K.clay, .2 + (row < 3 ? -.08 : .04) + fine + (n - .5) * .16); }
  // 9: dark paving, and a way over to the one that is different
  E = inside5(CROWD5, x, y); if (E < 1) return E > .94 ? light(K.vio, 1, 2) : stone(K.slate, 18, .5); if (x > CROWD5.x + 100 && x < STONE5.x - 30 && Math.abs(y - CROWD5.y) < 15) return stone(K.slate, 13, .5);
  // 8: square tiles
  E = inside5(COURT5, x, y); if (E < 1) { if (E > .95) return pick(K.brick, .6 + fine); const u = ((x - COURT5.x) % 24 + 24) % 24, v = ((y - COURT5.y) % 24 + 24) % 24; return u < 1 || v < 1 ? K.slate[2] : pick(K.slate, .36 + (ih(Math.floor((x - COURT5.x) / 24), Math.floor((y - COURT5.y) / 24)) - .5) * .16 + (li - .72) * .6 + fine * .7); }
  // 1: mud that has dried up
  if (x < 640 && y > 2600) { E = inside5(DRY5, x, y) + (noise(x * .04, y * .05) - .5) * .12; if (E < 1) { const p = plates(x, y * 1.5, 24); return p < 2.2 ? K.sand[0] : pick(K.clay, .34 + E * .3 + (p < 4 ? -.08 : 0) + (li - .72) * .9 + (plates.id - .5) * .1 + fine); } if (E < 1.09) { const p = plates(x, y * 1.4, 15); return pick(K.tan, p < 2 ? .2 : .6 + (li - .72) + (plates.id - .5) * .3 + fine); } }
  // 2: the wild path touches every stone, the plain one goes right through the middle
  if (y < 1420 && x < 2000) { if (Math.abs(y - OVER5.y) < 11.5 && x > OVER5.x0 - 70 && x < OVER5.x1 + 74) return Math.abs(y - OVER5.y) > 9.4 ? K.tan[1] : stone(K.road, 13, .8); for (const [a, b] of DOTS5) { const d = Math.hypot(x - a, (y - b) * 1.35); if (d < 17) return d < 6 ? light(K.pink, 1, 1) : d > 14.4 ? K.tan[1] : pick(K.ash, .6 + fine); } E = lineD(WILDI5, x, y); if (E < 0) return E > -1.6 ? K.tan[2] : stone(K.ash, 9, .55); }
  return 0;
}
// planks of the two decks: seen from above, and their posts seen from the front
function deck5(x, y, row, face, up, pick) {
  const pier = y > 2600, c = pier ? PIER5.x : JETTY5.x, X = x - c, fine = (noise(x * .3, row * .4) - .5) * .2; if (!face) { const q = ((y % 9) + 9) % 9, id = ih(Math.floor(y / 9), 77); return q < 1.2 ? WOOD5[0] : pick(WOOD5, .56 + (id - .5) * .24 + fine + (noise(x * .05, Math.floor(y / 9) * 3) - .5) * .2 - (Math.abs(Math.abs(X) - 24) < 1.5 && pier ? .1 : 0)); }
  const top = (pier ? PIER5.h : 158) - up; if (top < 7) return pick(WOOD5, top < 1.5 ? .8 : .5 + fine); const u = ((X + 60) % 30 + 30) % 30, s = ((top % 46) + 46) % 46; if (u < 6) return pick(WOOD5, .34 + (u < 2 ? .16 : 0) + fine - top * .0012); if (s < 4) return pick(WOOD5, .4 + fine); if (Math.abs(u - 6 - s * .55) < 2) return pick(WOOD5, .26 + fine); return pick(K.tan, .3 + fine + (noise(x * .05, top * .05) - .5) * .2 + Math.min(.2, top * .0016));
}
// ramps: from, to, half width
const RAMP = [[5130, 1960, 5130, 1570, 30], [6250, 2450, 6250, 2810, 30], [3900, 3768, 3380, 3805, 34], [3580, 2100, 3220, 2050, 32], [3024, 2735, 2590, 2645, 32], [2400, 3905, 2810, 3935, 32], [2380, 1680, 2380, 1330, 28], [758, 1692, 762, 1430, 26]], FAR = 1010;
const cliff = d => .4 * smooth01(0, 5, d) + .6 * smooth01(20, 26, d); // two steps with a ledge between them
function rawHeight(x, y) {
  if (!NORTH && y < FAR + (noise(x * .012, 8) - .5) * 44) { rawHeight.m = 1; return 0; }
  const g = inGorge(x, y), cm = calm(x, y); let m = 0, h, base = 10 + fbm(x * .01, y * .012) * 6;
  // tableland in the north, plains in the south
  const s = south(x, y), W = west(x), low = W ? 84 : 44, soft = W ? smooth01(700, 480, x) : 0, wall = lerp(cliff(-s), smooth01(150, -150, s), soft); h = lerp(low, 160, wall); if (soft < .9 && wall > .02 && wall < .98) m = 5;
  // the northern cliffs behind the lake, and the plateau with the masts
  if (x < 2900) { const d = 1520 + (noise(x * .007, 11) - .5) * 170 + (noise(x * .035, 3) - .5) * 40 - y + smooth01(2500, 2800, x) * -500 - (y < 1060 ? smooth01(2560, 2860, x) * (1060 - y) * 1.2 : 0), k = cliff(d); if (k > 0) { h = lerp(h, 268, k); if (k < .98) m = 5; } }
  if (x > 3800) { const dx = (x - PLATE.x) / PLATE.a, dy = (y - PLATE.y) / PLATE.b, E = (dx ** 4 + (dy > 0 ? dy ** 4 : 0)) ** .25, d = (1 - E) * PLATE.b * 1.3 + (noise(x * .008 + 9, y * .008) - .5) * 60 + (noise(x * .035, y * .035) - .5) * 26, k = smooth01(0, 9, d); if (k > 0) { h = lerp(h, 272, k); if (k < .98) m = 5; } else if (d > -46) { h += 26 * smooth01(-46, 0, d) * (.4 + noise(x * .03, y * .04)); if (d > -30) m = 5; } }
  // the field of the magnet is flat, with a hole in the middle
  const E9 = magnetE(x, y); if (E9 < 1.4) { h += (fbm(x * .0032, y * .0042) * 26 - 9) * cm * smooth01(1, 1.4, E9); const r = craterR(x, y); if (r < 90) h += 5 * smooth01(90, 66, r) - 21 * smooth01(68, 26, r); } else h += (fbm(x * .0032, y * .0042) * 26 - 9) * cm;
  for (const c of at(BLOCKS, x, y)) {
    if (c[5] === 5) { const dx = Math.abs(x - c[0]) - c[2], dy = Math.abs(y - c[1]) - c[3], a = Math.atan2(y - c[1], x - c[0]), big = c[2] > 100, d = (dx > 0 || dy > 0 ? Math.hypot(Math.max(0, dx), Math.max(0, dy) * 1.25) : Math.max(dx, dy)) + (noise(x * .02 + 5, y * .025) - .5) * (big ? 70 : 10) + (noise(a * 6 + c[0], 4) - .5) * (big ? 24 : 9); if (d < 30) { const k = big ? cliff(12 - d) : .55 * smooth01(4, -2, d) + .45 * smooth01(-c[2] * .35, -c[2] * .35 - 4, d); h += c[4] * k + (d > 0 ? 9 * smooth01(30, 0, d) : 9); if (d < 16 && k < .985 || !big && k > 0) m = 5; } }
    else { const E = Math.hypot((x - c[0]) / c[2], (y - c[1]) / c[3]) + (noise(x * .05, y * .06) - .5) * .4; if (E < 1) { h += c[4] * Math.sqrt(1 - E * E) * (.75 + noise(x * .06 + 5, y * .08) * .5); m = 2; } }
  }
  // the lake and its little island
  { const E = Math.hypot((x - LAKE.x) / LAKE.a, (y - LAKE.y) / LAKE.b) + (noise(x * .008, y * .012) - .5) * .34 + (noise(x * .03, y * .04) - .5) * .07; if (E < 1.12) { const I = Math.hypot((x - ISLET.x) / ISLET.a, (y - ISLET.y) / ISLET.b) + (noise(x * .02, y * .03) - .5) * .3, b = lineD(TRAIL, x, y) + (noise(x * .09, y * .09) - .5) * 6; if (E < 1 && I > 1 && b > 8) { h = 150; m = 9; if (I > 1.15 && E < .93 && b > 16) { for (const p of FITS) if (Math.hypot(x - p[0], y - p[1]) < 4.4) m = 19; if (m === 9) for (const l of STARL) if (line(x, y, ...l) < .8) m = 19; if (m === 9 && ih(x >> 1, y >> 1) > .9988) m = 19; } } else { h = lerp(156, h, smooth01(1, 1.12, E)); if (b > 8 && (E < 1 ? I > .88 : E < 1.04)) m = 18; } } }
  h = shape5(x, y, h, m, base); m = shape5.m;
  // cracks in the ground
  { const cd = lineD(CHASM, x, y); if (cd < 14 && m !== 21) { const q = cd + (noise(x * .045, y * .06) - .5) * 26; if (q < 0) { const b = Math.min(lineD(ROAD, x, y), lineD(TRAIL, x, y)) + (noise(x * .09, y * .09) - .5) * 6; if (b > 6) { h -= 66 * smooth01(0, -5, q) * smooth01(6, 9, b); m = 11; } } } }
  { const bh = built(x, y); if (bh > 4) { h = 160 - (y > 2900 ? W ? 76 : 116 : 0) + bh; m = 4; } }
  // the gorge cuts through everything
  const k = cliff(g); if (k < 1) { if (!(k < .02 && (inside5(BOWL5, x, y) < 1.3 || inside5(FALL5, x, y) < 1.2))) { h = lerp(base, h, k); m = k > .02 ? 5 : 16; } else { h = shape5(x, y, base, 16); m = shape5.m; } }
  // side streams at the foot of the walls, and the river itself
  const rv = lineD(RIVER, x, y) + (noise(x * .028, y * .035) - .5) * 34; if (rv < 16 && m !== 21 && inside5(BOWL5, x, y) > 1.3) { const b = lineD(TRAIL, x, y) + (noise(x * .09, y * .09) - .5) * 6; if (b > 7) { const f = Math.min(h, 10); if (rv < 0) { h = f - 4; m = 9; } else if (h < 100) { h = lerp(f, h, smooth01(8, 14, rv)); m = h > 14 ? 5 : 16; } } }
  rawHeight.m = m; return h;
}
for (const r of RAMP) { r[5] = rawHeight(r[0], r[1]); r[6] = rawHeight(r[2], r[3]); }
function heightAt(x, y) {
  for (const r of RAMP) { const dx = r[2] - r[0], dy = r[3] - r[1], l = Math.hypot(dx, dy), t = ((x - r[0]) * dx + (y - r[1]) * dy) / (l * l), s = Math.abs((x - r[0]) * dy - (y - r[1]) * dx) / l; if (t > 0 && t < 1 && s < r[4] + (noise(x * .08, y * .08) - .5) * 8) { const e = lerp(r[5], r[6], t), k = Math.min(smooth01(0, .06, t), smooth01(1, .95, t)); const h = k < 1 ? lerp(rawHeight(x, y), e, k) : e; heightAt.m = 10; return h; } }
  const h = rawHeight(x, y); heightAt.m = rawHeight.m; return h;
}
// ---------------------------------------------------------------- colouring
// the river of data flows uphill, towards its own source; the lake lies still
// (the waves come from a ready-made table that repeats without a seam, 32 points per wave)
const WAVE = (() => { const t = new Float32Array(262144); for (let j = 0; j < 512; j++) for (let i = 0; i < 512; i++) { const u = i / 32, v = j / 32, a = clamp(u - 14, 0, 2) / 2, b = clamp(v - 14, 0, 2) / 2; let n = noise(u + 40, v + 40); if (a) n = lerp(n, noise(u + 24, v + 40), a); if (b) n = lerp(n, a ? lerp(noise(u + 40, v + 24), noise(u + 24, v + 24), a) : noise(u + 40, v + 24), b); t[j << 9 | i] = n; } return t; })(), wave = (u, v) => WAVE[(v * 32 & 511) << 9 | u * 32 & 511];
function moving(x, y, t) {
  const b = bay(x, y); moving.k = 0; if (x < 2400 && y < 2700) return K.lake[clamp(Math.floor(((wave(x * .012 + t * .05, y * .06 - t * .03) * .7 + wave(x * .05 - t * .06, y * .16) * .3) * .8 - .03 + b * .1) * 7), 0, 5)];
  const n = wave(x * .03, y * .016 + t * .5) * .6 + wave(x * .085 + 7, y * .04 + t * .9) * .4, bit = ih(x >> 2, (y + t * 34 | 0) >> 3) > .985, k = clamp(Math.floor((n * 1.05 - .17 + b * .1) * 7), 0, 6); moving.k = bit || k > 3 ? 6 : 0; return K.data[bit ? 6 : k];
}
const zone = (x, y) => rot(x, y) + (noise(x * .05, y * .07) - .5) * .3 > .5 ? 1 : 0, meadow = (x, y) => noise(x * .0022 + 33, y * .003 + 5);
// small letters for the walls: each is 5 rows of 3 points
const ABC = { R: [6, 5, 6, 5, 5], '²': [6, 2, 4, 6, 0], '=': [0, 7, 0, 7, 0], '.': [0, 0, 0, 0, 2], 0: [7, 5, 5, 5, 7], 9: [7, 5, 7, 1, 7], 6: [7, 4, 7, 5, 7], 5: [7, 4, 7, 1, 7] }, words = (t, u, v, z) => { const a = Math.floor(u / z), b = Math.floor(v / z); if (a < 0 || b < 0 || b > 4) return false; const c = t[Math.floor(a / 4)], i = a % 4; if (!c || i > 2) return false; const s = c === '²' ? b + 0 : b; return s < 5 && !!(ABC[c][s] >> 2 - i & 1); };
// the three charts on the cliff of the plateau; u runs to the right, v up
const CHART = [[4180, 0], [4520, 1], [5330, 2]];
function chart(x, v) { for (const [cx, k] of CHART) { const u = x - cx; if (u < -4 || u > 220 || v < -2 || v > 84) continue; if (Math.abs(u) < 1.4 || Math.abs(v) < 1.4) return K.tan[0]; if (u < 6 || v < 4) continue; const i = Math.floor(u / 13), px = i * 13 + 3 + ih(i, k) * 7, tr = k === 1 ? 10 + 56 * Math.exp(-(((u - 105) / 46) ** 2)) : 10 + u * .27; if (k !== 1 && Math.hypot(u - px, v - clamp(10 + px * .27 + (ih(i, k + 7) - .5) * 40, 7, 80)) < 2.5) return K.tan[0]; if (Math.abs(v - tr) < 1.5) return k === 0 ? K.tan[0] : K.pink[1]; if (k === 1 && Math.abs(v - 6 - 40 * Math.exp(-(((u - 118) / 34) ** 2))) < 1) return K.tan[0]; if (k === 2 && Math.abs(Math.abs(v - tr) - 7 - Math.abs(u - 105) * .09) < .9) return K.gold[1]; } return 0; }
// the field of The Lodestone: iron filings lie along the lines between its two poles, the left one red, the right one blue
function fieldOf(x, y, s, n, fine, li, e, id, pick, light) {
  const E = magnetE(x, y) + (noise(x * .05, y * .07) - .5) * .035; if (E > 1.02) return 0; const X = x - MAGNET9.x, Y = (y - MAGNET9.y) * 1.45, r = craterR(x, y), C = POLE9[X < 0 ? 0 : 1];
  if (r < 66) { if (e < 1.6 && r < 60) return light(K.vio, e < .7 ? 3 : 1, 2); return pick(IRON9, .16 + (li - .72) * 1.1 + r / 66 * .26 + fine + (noise(x * .12, y * .16) - .5) * .2); }
  const D = 165, r1 = Math.hypot(X + D, Y), r2 = Math.hypot(X - D, Y), near9 = Math.min(r1, r2); if (near9 < 17) return near9 < 9 ? light(C, near9 < 5 ? 4 : 3, 1) : near9 < 13 ? light(C, 2, 2) : pick(IRON9, .3 + fine);
  if (E > .99 && noise(x * .09, y * .13) > .3) return pick(IRON9, .46 + fine * 2 + (noise(x * .1, y * .14) - .5) * .4);
  const q = (Math.atan2(Y, X + D) - Math.atan2(Y, X - D)) / TAU * 24, w = Math.abs(q - Math.round(q)) * TAU / 24 * r1 * r2 / (2 * D), gone = noise(x * .06 + 20, y * .08) < .3, far = Math.min(1, Math.abs(X) / 60);
  if (w < .75 && !gone && far > .4) return light(C, noise(x * .05, y * .07 + 9) > .55 ? 3 : 2, 2); if (w < (far > .5 ? 2.3 : 1) + noise(x * .5, y * .7) * 1.6 && !gone && ih(x, y) > .25) return pick(IRON9, .3 + fine * 2);
  const o = noise(x * .012 + 5, y * .016), k = Math.round(far * (.16 + .2 * Math.exp(-near9 / 90)) * (1 - E ** 6 * .6) * 10) / 10; return mixc(mixc(pick(o > .56 ? K.clay : K.sand, s - .1 + (id - .5) * .08 - (e < 1 ? .2 : 0) - .2 * smooth01(100, 66, r)), IRON9[2], Math.round((1 - far) * 3) / 10), C[1], k);
}
const HAZE = hex('#7a6272');
function strata(x, up, v, dit) { // striped rock: which layer this is depends only on how high up it lies
  const w = up + (noise(x * .008, 21) - .5) * 26 + (noise(x * .05, up * .05) - .5) * 4, a = Math.floor(w / 9), id = Math.floor(ih(a, 5) * 10), c = K.strata[id], e = w / 9 - a, k = v + (e < .14 ? -.16 : e > .86 ? .1 : 0) + (noise(x * .16, up * .25) - .5) * .2 + dit; return k < .24 ? mixc(c, K.tan[0], .72) : k < .4 ? mixc(c, K.tan[0], .5) : k < .56 ? mixc(c, K.tan[1], .24) : k < .76 ? c : mixc(c, K.sand[6], .34);
}
function paint(x, y, row, face, slope, h, m, dx, dy) {
  if (m === 1) { out.e = 0; return 0; }
  const up = y - row, l = Math.hypot(dx, dy, 1), li = (dx * .55 + .72 - dy * .5) / l, dit = bay(x, row) * .09; let s = .52 + (li - .72) * .75; out.e = 0;
  const pick = (r, v) => r[clamp(Math.floor((v + dit) * r.length), 0, r.length - 1)], light = (r, v, e = 1) => { out.e = e; return r[clamp(v, 0, r.length - 1)]; }, fog = c => { const k = !NORTH && y < 1130 ? Math.round(smooth01(1130, FAR, y) * 5) / 5 : 0; return k ? mixc(c, HAZE, k * .75) : c; };
  if (m === 9) return moving(x, y, 0);
  if (m === 19) { for (const p of FITS) { const d = Math.hypot(x - p[0], y - p[1]); if (d < 4.4) return light(K.blue, d < 2 ? 3 : 1); } return ih(x >> 1, y >> 1) > .9988 ? light(K.blue, 2, 2) : light(K.blue, 0); }
  if (m === 11) { const deep = clamp((y < 1450 && x < 2100 ? 270 - up : 160 - up - (y > 2900 ? 76 : 0)) / (y < 1450 && x < 2100 ? 84 : 60), 0, 1) + (noise(x * .1, up * .08) - .5) * .5; if (deep > .74) { out.e = 1; return K.hole[clamp(Math.floor(2 + (deep - .74) * 9 + noise(x * .07, y * .1) * 2 + bay(x, row) * .6), 2, 6)]; } return strata(x, up, .6 - deep * .5, dit); }
  if (m === 4) return paintBuilt(x, y, row, face, up - (y > 2900 ? x < 3090 ? 84 : 44 : 160), h, li, pick, light);
  if (m === 21) return deck5(x, y, row, face, up, pick);
  if (m === 2) return pick(K.tan, .5 + (li - .66) + (noise(x * .2, row * .2) - .5) * .26 + (noise(x * .05, row * .16) - .5) * .2);
  const g = gorgeD(x, y);
  if (m === 5 && (face || li < .5 || slope > 3)) {
    // cliffs: charts and numbers have been carved into two of them
    if (SYMBOLS && y < 1750 && x > 4100) { const c = chart(x, up - 184); if (c) return c; } if (SYMBOLS && x > 4660 && x < 4900 && y > 2900) for (const [t, b] of [['R²=0.09', 126], ['R²=0', 96], ['R²=0.065', 66]]) if (words(t, x - 4690 - (b === 96 ? 26 : 0), b + 15 - up, 3)) return K.tan[0];
    const flute = (noise(x * .045 + 9, up * .006) - .5) * .5, c = strata(x, up, .6 + (li - .6) * .4 + flute, dit), deep = smooth01(96, 14, up) * smooth01(220, 90, Math.min(g, lineD(RIVER, x, y) + 60)); if (deep < .06) return fog(c);
    const q = Math.abs(noise(x * .021 * 1.5 + 31, up * .036 + 17) - .5); if (deep > .4 && q < .012) return light(K.vio, q < .005 ? 3 : 1, 2); return mixc(c, K.data[up < 34 ? 3 : 2], Math.round(deep * 5) / 5 * .74);
  }
  // open ground
  const n = fbm(x * .02, y * .03), fine = (noise(x * .35, y * .5) - .5) * .13, wx = x + noise(x * .04, y * .05) * 16, wy = y * 1.35 + noise(x * .04 + 9, y * .05) * 16, e = plates(wx, wy, 52), id = plates.id, bad = rot(x, y); s = .6 + (li - .72) * .85 + (n - .5) * .5 + fine;
  if (m === 18) return pick(K.clay, .3 + fine * 2); if (m === 10) return pick(K.trail, .56 + (li - .72) * .5 + fine * 2 - (((y + x * .2) % 15 + 15) % 15 < 1.6 ? .26 : ((y + x * .2) % 15 + 15) % 15 < 3.2 ? -.12 : 0));
  { const c = m === 0 || m === 16 ? paint5(x, y, m, li, n, fine, pick, light) : 0; if (c) return c; }
  if (m === 16) { // floor of the gorge
    if (lineD(TRAIL, x, y) < 0) return pick(K.ash, .5 + (n - .5) * .4 + fine - (lineD(RIVER, x, y) < 6 && ((x % 9) + 9) % 9 < 1.2 ? .3 : 0)); if (e < 3 && noise(x * .012 + 4, y * .015 + 60) > .52) return light(K.vio, e < .7 ? 3 : e < 1.5 ? 2 : 0, 2); if (chalkAt(x, y)) return light(K.data, 5); return e < 1.4 ? K.rock[0] : pick(K.rock, s - .12 + (id - .5) * .16);
  }
  if (m === 0) { const c = fieldOf(x, y, s, n, fine, li, e, id, pick, light); if (c) return c; }
  const rd = lineD(ROAD, x, y), tr = lineD(TRAIL, x, y), wear = (noise(x * .05, y * .07 + 50) - .5) * 18;
  // black cracks branch out from the gorge and the ravines
  if (slope < 4 && bad > .28 && rd > 0 && tr > 0 && e < (bad - .2) * 6 && noise(x * .012, y * .015 + 60) > .4) { if (bad > .5 && e < (bad - .45) * 5) return light(K.vio, e < .6 ? 3 : 1, 2); return K.hole[1]; }
  if (rd + wear < 0) { const p = plates(x, y * 1.5, 19); return pick(K.road, p < 1.3 && plates.id > .3 ? .34 : .58 + (li - .72) * .7 + (n - .5) * .3 + (plates.id - .5) * .16 + fine); }
  if (tr + wear * .5 < 0) return fog(pick(K.trail, .6 + (li - .72) * .8 + (n - .5) * .4 + fine)); if (chalkAt(x, y)) return K.sand[1];
  if (e < 1 && noise(x * .009 + 7, y * .012 + 3) > .4 && slope < 4) return fog(pick(K.sand, s - .3)); const o = noise(x * .005 + 70, y * .007) + (noise(x * .06, y * .08) - .5) * .16 + (bay(x, y) - .5) * .06; return fog(pick(o > .6 ? K.clay : bad + (noise(x * .014 + 40, y * .02) - .5) * .9 + (noise(x * .07, y * .09) - .5) * .4 + (bay(x, y) - .5) * .1 > .86 ? K.ash : K.sand, s - (o > .6 ? .04 : 0) + (id - .5) * .08));
}
// the observatory: stone walls, a wooden roof with a hole in it
const GILT5 = R('#2a1c1c #4c3424 #74502a #a47832 #cca044 #ecd080'), ROOFS5 = [0, K.slate, K.cloth, K.dead];
function paintBuilt(x, y, row, face, up, h, li, pick, light) {
  built(x, y); const p = built.p; if (!p) return K.brick[3]; const X = x - p.x, Y = y - p.y, fine = (noise(x * .3, row * .35) - .5) * .16, r = Math.floor(up / 8), u = x + (r & 1) * 7, br = ((up % 8) + 8) % 8 < 1 || ((u % 14) + 14) % 14 < 1 ? -.18 : (ih(Math.floor(u / 14), r) - .5) * .22;
  if (p.t === 'ruin') return pick(K.brick, .54 + br + fine); const top = p.h;
  if (p.t === 'dome') { // the dome over the door: a wall of stones, a golden ring, plates of metal, and the slit for the telescope
    const a = Math.abs(X); if (up < top) { // rings of pale stone, narrow lit windows, and cracks where the ground shook
      const v = top - up; if (v < 7) return pick(K.gold, .2 + fine); if (v < 13 || Math.abs(v - 74) < 3) return pick(K.tan, .62 + fine - X / 58 * .14); for (const w of [-30, 0, 30]) { const q = Math.abs(X - w), U = Math.abs(v - 42 - (w ? 0 : 6)); if (q < 6 && U < 15) return q > 4 || U > 12.6 ? pick(K.dead, .7) : U < .8 || q < .7 ? K.dead[1] : light(K.lamp, v > 46 ? 1 : 2); } if (Math.abs(X - 17 - Math.sin(up * .09) * 9 - noise(up * .13, 7) * 9) < 1.2 && v > 16 && v < 66) return K.hole[1];
      return pick(K.brick, .6 + br + fine - X / 58 * .16); } if (a < 11 - (up > top + 44 ? 4 : 0) && Y > -12) return a > 8.4 ? K.gold[0] : K.hole[0]; const q = Math.floor((Math.atan2(Y, X) / TAU + .5) * 18), e = (Math.atan2(Y, X) / TAU + .5) * 18 - q; if (ih(q, Math.floor(up / 15)) > .9) return K.dead[1]; return pick(GILT5, .62 - X / 58 * .3 + (ih(q, 4) - .5) * .14 - (e < .08 || ((up % 15) + 15) % 15 < 1 ? .24 : 0) + fine); }
  if (!face || up > top) { const t = p.d - Math.abs(Y) + up * .4, q = Math.floor((x + 400) / 11), hole = Math.hypot((X - 74 + noise(up * .2, 3) * 12) / 24, (up - top - 26) / 15) + (ih(q, 3) - .5) * .5; if (Y > -8 && hole < 1) return hole > .8 ? K.dead[4] : (q & 1) && ih(q, 8) > .4 ? K.dead[2] : K.hole[0]; return pick(ROOFS5[p.s || 0] || K.roof, .5 + (ih(q, Math.floor(t / 26)) - .5) * .3 + (((x + 400) % 11) < 1 || t % 26 < 1 ? -.24 : 0) + fine + (up < top + 3 ? -.2 : 0)); }
  const door = Math.abs(X); if (door < 21 && up < 46) return door > 17.5 || up > 42.5 ? pick(K.dead, .74 + fine) : up < 22 && door < 9 ? light(K.lamp, up < 10 ? 1 : 0) : K.hole[0]; for (const w of p.wins) { const a = Math.abs(X - w), b = Math.abs(up - 32); if (a < 11 && b < 11) return a > 8.6 || b > 8.6 || a < .8 || b < .8 ? pick(K.dead, .7) : ih(w, x >> 3) > .3 ? light(K.lamp, 1) : K.hole[1]; }
  return pick(K.brick, .58 + br + fine - X / p.w * .1 - (up < 6 ? .14 : 0));
}
// how high things can reach up here: this much land south of a square has to be looked at too
function tallest(X0, R0) { if (X0 > OBS.x - 340 && X0 < OBS.x + 90 && R0 > 1400 && R0 < 2150) return 420; return R0 < 1700 ? 400 : X0 < 1500 && R0 > 3000 ? 290 : 350; }
const MOVES = new Set([9]); // river and lake
// ---------------------------------------------------------------- where you can walk
const CLIMB = [0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1];
function solid(x, y) {
  if (!NORTH && y < 1072 || y > WH - 40) return true; const h = yOf(x, y), m = heightAt.m; if (CLIMB[m]) return true;
  for (const [a, b] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) if (Math.abs(yOf(x + a, y + b) - h) > 6) return true; return false;
}
const barred = m => CLIMB[m];
