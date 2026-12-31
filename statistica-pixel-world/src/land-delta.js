// ================================================================ The land of Data Delta: golden islands between violet rivers, cascades, crystal reefs and a great vortex
// Everything here is pure calculation: ask heightAt(x, y) how high the land is and paint(...) what colour it has.
const K = {
  sand: R('#33291f #574633 #7f6748 #a68a5e #c6aa78 #dec898 #f0e2ba'), road: R('#24202a #3c3642 #58505c #766c76 #968c92 #b6acae'), trail: R('#33282c #524242 #75605a #967e70 #b49c86 #cebaa0'), rock: R('#121018 #221e2a #363040 #504858 #6e6474 #8e8490 #b4aab0'), tan: R('#221c1c #3c302c #5c4a40 #7e6856 #a08a70 #c0aa8c #dccaac'), slate: R('#0d0b13 #181520 #272331 #3a3546 #524c60 #706a7e'),
  brick: R('#1b1a20 #2e2c36 #46434e #625e6a #827c86 #a29ca2'), dark: R('#0b0911 #15111e #221b2e #32283f #483b58 #645476'), vio: R('#2c0c58 #5a20b0 #9448f0 #c88cff #f0dcff'), hole: R('#06040c #0e0a18 #1c1230 #341a5a #6030a8 #9c58f0 #e0c0ff'), dead: R('#151118 #261f28 #3e333c #574850 #72626a'), cloth: R('#2c2420 #4a3c32 #6c5a48 #907a5e #b49c7c #d4c09c'), ash: R('#201d26 #37333e #544e5a #756e78 #979098 #bab4b6'),
  gilt: R('#3c3230 #5f4f40 #877055 #ab9270 #c8b08a #e2cea8'), slab: R('#1e1a22 #342e38 #4e4650 #6a606a #887e86 #a69ca2'), crag: R('#121118 #211f2a #34313e #4b4755 #67626f #87818c'), mossy: R('#161c1c #26302c #3a463c #54604c #707a5e #929a78'), reef: R('#17121f #2a2136 #41344e #5c4a68 #7a6684 #9a86a2'),
  grass: R('#3a3420 #605430 #8a7844 #b49c60'), leaf: R('#101c18 #1c3028 #2c483a #40624c #5a7e60'), gold: R('#b87818 #ffc840 #fff0a0'), blue: R('#3878c8 #70b8f0 #c0e8ff #ffffff'), lamp: R('#8a3c14 #e08428 #ffc458 #fff0b4'), fire: R('#c04818 #f08828 #ffc850 #fff4c0'), mag: R('#4a0c50 #8c1c8c #d048c8 #f890e8 #ffd8f8'),
  pool: R('#0c0618 #180c30 #28124e #3e1c76 #5e30a6 #9458e0 #dcb4ff'), sea: R('#0c1c26 #143038 #1f4a50 #30706e #50a09a #90dcd0 #e8fff8'), plank: R('#1c1618 #32282a #4c3c38 #6a5648 #8a7460 #aa947a'),
  lime: R('#2c3a10 #5c7a1c #98b834 #d0e870 #f8ffd0'), jade: R('#0c3a24 #1c7848 #3cc078 #90f0b0 #e8fff0'), rose: R('#5c1038 #b82868 #ff5c98 #ffa8c8 #fff0f4'), jet: R('#0a0814 #1a1630 #30284c #544878 #9080c0'), coral: R('#0c3838 #1c6868 #30a098 #68d8c8 #c8fff0'),
  bow: ['#5c0c20 #c81c3c #ff4c5c #ff9c98', '#6a2808 #d86414 #ff9838 #ffcc88', '#6a5408 #d8b01c #ffe44c #fff8b0', '#0c4c18 #20a838 #58e85c #b8ffb0', '#0c485c #1c98c0 #50d8f8 #b8f8ff', '#142868 #2c58d8 #6890ff #bcd0ff', '#3c1068 #8030d8 #b870ff #e4c4ff'].map(R),
};
// ---------------------------------------------------------------- where everything is (positions follow the painted map)
const CAMP = { x: 2900, y: 1960 }, GATE = { x: 480, y: 1400 }, EYE9 = { x: 3390, y: 2740, a: 820, b: 350 }, HUB = { x: 3400, y: 2700, a: 250, b: 118 }, ISLE = { x: 1120, y: 3190, a: 300, b: 165 }, PLIN = { x: 5680, y: 1960, a: 600, b: 270 }, GROT = { x: 6030, y: 3590 }, DAM = { x: 1375, y: 1470, a: 430 };
const REEFS = [[3650, 3740, 200, 118], [4180, 3450, 190, 108], [4130, 3980, 190, 110], [4640, 3640, 215, 118], [4780, 4070, 190, 108]];
// name, centre, size, arrival point
const PLACES = [
  ['The Imputation Cascades', 1375, 1640, 620, 1500, 1870], ['The Principal Vortex', 3390, 2700, 640, 3480, 2745], ['Dimensionality Reduction', 4300, 1900, 520, 4336, 2230], ['The Standardized Plinths', 5680, 1960, 560, 5716, 1850], ['The Outlier Isle', 1120, 3190, 480, 1190, 3225],
  ['The Cluster Reefs', 4200, 3750, 720, 4180, 3500], ['The Grotto of Varied Fits', 6000, 3600, 520, 5834, 3860],
];
const flows = ls => lines(ls.map(curve)), ROAD = flows([[[480, 1460, 30], [520, 1700, 26], [700, 1900, 24], [1100, 2080, 24], [1400, 2160, 24], [1690, 2180, 26]]]);
const TRAIL0 = [
  [[1690, 2180, 22], [1960, 2210, 22], [2330, 2070, 22], [2561, 2040, 22], [2900, 2080, 20], [3400, 2180, 20], [3900, 2230, 20], [4336, 2250, 22]], [[1690, 2180, 20], [1590, 2020, 20], [1500, 1860, 20]], [[1690, 2180, 20], [1780, 2420, 20], [1880, 2580, 20], [1960, 2920, 20], [2200, 2920, 18]], [[2396, 2840, 18], [2200, 2920, 18], [1960, 3180, 20], [1835, 3609, 20], [1560, 4000, 20], [1420, 4180, 20], [1330, 4330, 18]], [[1960, 3180, 18], [1780, 3280, 18], [1690, 3290, 18]],
  [[1835, 3609, 18], [2120, 3640, 20], [2470, 3760, 20], [2700, 3850, 20], [2880, 3840, 20]], [[2700, 3850, 18], [2560, 4120, 18], [2700, 4300, 18], [3000, 4180, 18], [2880, 3840, 18]], [[2470, 3760, 16], [2640, 3500, 16], [2860, 3420, 16]],
  [[5080, 3370, 20], [5140, 3150, 20], [5115, 2845, 20], [5130, 2580, 20]], [[5115, 2845, 18], [5600, 2790, 18], [6000, 2820, 18], [6190, 2740, 18]], [[6250, 2450, 18], [6420, 2360, 18]], [[5080, 3370, 18], [5260, 3520, 18], [5440, 3640, 18]], [[5250, 4090, 20], [5500, 4060, 20], [5720, 3950, 20], [5840, 3880, 22], [6100, 3900, 18], [6340, 4100, 18], [6000, 4280, 18], [5600, 4260, 18], [5500, 4060, 18]],
  [[5205, 2290, 20], [5379, 2280, 20], [5560, 2270, 20], [5640, 2120, 22], [5716, 1860, 22]], [[5640, 2120, 18], [5300, 2020, 18], [5060, 1890, 20]], [[4640, 1800, 20], [4560, 1660, 20], [4673, 1590, 20]], [[4640, 1800, 18], [4420, 2020, 18], [4336, 2250, 20], [4150, 2400, 20]], [[4560, 1660, 16], [4100, 1560, 16], [3500, 1600, 16], [3000, 1700, 16], [2561, 2040, 16]], [[5379, 2280, 16], [6000, 2270, 16], [6330, 1960, 16], [6360, 1760, 16], [6000, 1640, 16], [5400, 1680, 16], [5060, 1890, 16]], [[700, 1900, 16], [420, 2250, 16], [500, 2560, 16], [900, 2620, 16], [1400, 2500, 16], [1690, 2180, 16]],
].map(curve);
let TRAIL = lines(TRAIL0);
const BRIDGE = flows([[[1960, 2215, 25], [2160, 2140, 25], [2340, 2065, 25]], [[1885, 2570, 24], [1925, 2750, 24], [1965, 2930, 24]], [[1700, 3290, 24], [1520, 3240, 24], [1330, 3200, 24]], [[2110, 3638, 24], [2290, 3700, 24], [2480, 3764, 24]], [[2870, 3845, 24], [3180, 3820, 24], [3530, 3770, 24]], [[3790, 3700, 23], [3930, 3600, 23], [4070, 3505, 23]], [[4310, 3480, 23], [4420, 3530, 23], [4520, 3590, 23]], [[4680, 3710, 23], [4730, 3850, 23], [4760, 4010, 23]], [[4660, 4080, 23], [4460, 4050, 23], [4260, 4000, 23]], [[4000, 3950, 23], [3880, 3870, 23], [3760, 3800, 23]], [[4780, 3590, 23], [4930, 3480, 23], [5090, 3365, 23]], [[4900, 4075, 24], [5080, 4090, 24], [5270, 4090, 24]], [[5440, 3640, 23], [5480, 3780, 23], [5520, 3920, 23]], [[5130, 2590, 24], [5170, 2430, 24], [5205, 2280, 24]], [[5070, 1890, 24], [4850, 1845, 24], [4630, 1800, 24]], [[6190, 2750, 23], [6220, 2600, 23], [6255, 2440, 23]], [[4170, 2390, 26], [3900, 2530, 26], [3560, 2660, 26]]]);
// ---------------------------------------------------------------- water: rivers of data, lakes and the vortex
const RIVER0 = [
  [[1640, 1740, 84], [1800, 1880, 80], [2050, 2060, 66], [2360, 2260, 62], [2700, 2480, 90]], [[2720, 2650, 90], [2300, 2670, 62], [1900, 2740, 60], [1500, 2880, 80], [1200, 3040, 110]], [[2900, 2980, 100], [2700, 3260, 54], [2288, 3676, 50], [2040, 4000, 46], [1800, 4480, 50]], [[2700, 3260, 40], [2480, 3300, 34], [2200, 3480, 30], [2150, 3780, 34]], [[3080, 3020, 80], [3020, 3400, 44], [3060, 3860, 44], [3240, 4160, 48], [3440, 4480, 50]], [[3700, 2980, 120], [3860, 3240, 120], [4100, 3500, 120]],
  [[4080, 2700, 110], [4450, 2590, 74], [4760, 2420, 72], [4760, 2100, 56], [4850, 1830, 54], [4970, 1600, 50], [4900, 1300, 44], [4960, 1000, 44]], [[4930, 1680, 40], [5300, 1560, 38], [5900, 1500, 40], [6620, 1460, 42]], [[4760, 2400, 66], [5150, 2420, 60], [5560, 2510, 58], [5900, 2440, 50], [6200, 2170, 46], [6620, 2040, 50]], [[5700, 2510, 46], [6100, 2600, 48], [6620, 2620, 54]], [[4900, 3800, 80], [5300, 3780, 54], [5700, 3740, 52], [6000, 3680, 60]],
].map(curve);
let RIVER = lines(RIVER0);
const LAKES = [[960, 3340, 800, 470], [600, 3860, 900, 560], [300, 4300, 900, 420], [4220, 3730, 980, 530], [3830, 3190, 260, 260], [1400, 1690, 440, 110]], ISLES = [ISLE, HUB, ...REEFS.map(([x, y, a, b]) => ({ x, y, a, b }))];
const inE = (o, x, y) => Math.hypot((x - o.x) / o.a, (y - o.y) / o.b), jag = (x, y) => (noise(x * .006 + 11, y * .008) - .5) * .5 + (noise(x * .04, y * .05) - .5) * .09;
// how far a point is from the water (negative: inside it)
let wx = -1, wy = -1, wv = 0; const wet = (x, y) => x === wx && y === wy ? wv : (wv = wet0(x, y), wx = x, wy = y, wv);
// in the joined land the lakes in the west end at a shore, before the ground climbs to Parameter Plains
const shoreW = y => -75 + (noise(y * .011, 21) - .5) * 60;
function wet0(x, y) {
  x += (noise(y * .028, 3) - .5) * 30;
  let d = lineD(RIVER, x, y); if (d > 180) d = 180; for (const [a, b, c, e] of LAKES) if (Math.abs(x - a) < c + 200 && Math.abs(y - b) < e + 200) { let q = (Math.hypot((x - a) / c, (y - b) / e) - 1) * e; if (WEST && a < 1000) q = Math.max(q, (shoreW(y) - x) * .9); if (SOUTH && y > 4000) q = Math.max(q, (y - 4395 + (noise(x * .009, 23) - .5) * 70) * .9); if (a < 1000) q = Math.max(q, (x - 1840 + (y - 2950) * .517) * .88); d = Math.min(d, q); }
  if (Math.abs(x - EYE9.x) < 1100 && Math.abs(y - EYE9.y) < 560) d = Math.min(d, (inE(EYE9, x, y) - 1) * EYE9.b); if (y < 1610) return d < 0 && x < 1900 ? 99 : d + (noise(x * .02, y * .026) - .5) * 34;
  const n = (noise(x * .012, y * .016) - .5) * 60 + (noise(x * .05, y * .06) - .5) * 20; d += n; if (d < 60) for (const o of ISLES) if (Math.abs(x - o.x) < o.a * 1.3 && Math.abs(y - o.y) < o.b * 1.4) d = Math.max(d, (1 - inE(o, x, y)) * o.b + n * .5); return d;
}
// which part is this? 0 golden ground, 1 grey slabs, 2 mountains, 3 wet moss by the cascades, 4 reefs
function zone(x, y) { const j = jag(x, y); if (peaks9(x, y) > 24 + j * 30) return 2; for (const [a, b, c, d] of REEFS) if (Math.hypot((x - a) / c, (y - b) / d) < 1.3) return 4; if (inE(HUB, x, y) < 1.3) return 4; if (x < 2300 && y < 2140 + j * 300 && x + y * .4 < 2760 + j * 300) return 3; const s = (x - 1840 + (y - 2950) * .517) * .88; if (y > 2800 && x < 2300 && s > -80 && s < 420 + j * 200) return 1; if (x > 5280 && y > 2960 + j * 300 && x + y > 8650) return 1; if (y < 1420 + j * 260) return 1; return noise(x * .003 + 40, y * .004) + j * .5 > .7 ? 1 : 0; }
const rot = (x, y) => { const d = wet(x, y); return d < 60 ? .7 * (1 - Math.max(0, d) / 60) : 0; }, meadow = (x, y) => noise(x * .0022 + 33, y * .003 + 5);
// ---------------------------------------------------------------- mountains in the north and the massif of the grotto
const RIDGE = [[2300, 1300, 330, 130, 220], [2750, 1240, 260, 100, 170], [3300, 1200, 300, 80, 120], [4000, 1190, 340, 80, 130], [5500, 1200, 360, 90, 150], [6250, 1200, 300, 90, 170], [160, 1180, 220, 90, 120], [6240, 3320, 420, 210, 210], [5850, 3330, 300, 170, 150], [6560, 3640, 200, 200, 170], [6040, 3470, 330, 130, 220]];
function peaks9(x, y) { let h = 0; if (y > 1560 && (y < 2900 || y > 4000 || x < 5300)) return 0; const n = noise(x * .02, y * .026), fold = Math.abs(noise(x * .013 + 5, y * .01) - .5) * 2; for (const [a, b, c, d, e] of RIDGE) { const E = Math.hypot((x - a) / c, (y - b) / d) / 1.35; if (E < 1) h = Math.max(h, e * Math.min(1, (1 - E) * 1.9) ** 1.2 * (.72 + n * .35 + fold * .2)); } return h; }
// ---------------------------------------------------------------- buildings: dam, aqueducts, grotto
const PARTS = [], part = (t, x, y, o) => { const p = { t, x, y, id: PARTS.length, ...o }; PARTS.push(p); return p; };
for (const i of [0, 1, 2, 3, 4]) part('pier', DAM.x - DAM.a + i * DAM.a / 2, DAM.y - 4, { w: 30, d: 34, h: 52, b: 186 }); part('span', DAM.x, DAM.y - 26, { w: DAM.a + 26, d: 12, h: 38, b: 186 });
part('duct', 480, 2030, { w: 0, d: 0, h: 0 }); part('duct', 260, 2010, { w: 210, d: 24, h: 104 }); part('duct', 2160, 1640, { w: 170, d: 22, h: 96 }); part('duct', 2320, 1840, { w: 110, d: 20, h: 60 }); part('grot', GROT.x, GROT.y, { w: 290, d: 56, h: 188 });
const BUILT = index(PARTS, p => [p.x - p.w - 12, p.y - p.d - 12, p.x + p.w + 12, p.y + p.d + 12]);
function built(x, y) {
  let h = 0; built.p = null;
  for (const p of at(BUILT, x, y)) {
    const X = x - p.x, Y = y - p.y, ax = Math.abs(X) / p.w, ay = Math.abs(Y) / p.d; if (!(ax <= 1 && ay <= 1)) continue; let v = p.h;
    if (p.t === 'pier') v += Math.max(ax, ay) > .7 ? 8 : 0; else if (p.t === 'duct') { v += ay > .62 ? 9 : 0; if (noise(x * .02 + p.id * 9, 3) > .72) v -= 34; } else if (p.t === 'grot') v = p.h * Math.max(0, 1 - ax ** 2.2) * (.8 + noise(x * .03, y * .03) * .4); if (v > h) { h = v; built.p = p; }
  }
  return h;
}
// ---------------------------------------------------------------- the shape of the land
const near = (x, y, r) => lineD(TRAIL, x, y) < r || lineD(ROAD, x, y) < r || lineD(BRIDGE, x, y) < r;
const isl = (x, y) => { let k = 1; for (const o of ISLES) if (Math.abs(x - o.x) < o.a * 1.5 && Math.abs(y - o.y) < o.b * 1.5) k = Math.min(k, smooth01(1, 1.4, inE(o, x, y))); return k; };
function calm(x, y) {
  let k = smooth01(24, 110, wet(x, y)); if (k) k = Math.min(k, smooth01(14, 90, lineD(TRAIL, x, y))); if (k) k = Math.min(k, smooth01(14, 110, lineD(ROAD, x, y)), smooth01(20, 100, lineD(BRIDGE, x, y))); if (!k) return 0;
  return Math.min(k, smooth01(1, 1.3, inE(PLIN, x, y)), isl(x, y), smooth01(180, 320, Math.hypot(x - GATE.x, (y - GATE.y - 30) * 1.4)), smooth01(80, 180, Math.hypot(x - CAMP.x, y - CAMP.y)));
}
const CRAG = (() => { const r = rng(9191), o = []; for (let t = 0; t < 3000 && o.length < 66; t++) { const x = 90 + r() * 6420, y = 1130 + r() * 3230, w = 18 + r() * r() * 46; if (calm(x, y) < .95 || peaks9(x, y) > 4 || near(x, y, w + 34) || wet(x, y) < w + 24 || x < 1950 && x > 800 && y < 2000 || PARTS.some(p => Math.abs(p.x - x) < p.w + w + 30 && Math.abs(p.y - y) < p.d + w + 60) || o.some(c => Math.hypot(c[0] - x, c[1] - y) < c[2] + w + 60 && r() < .85)) continue; o.push([x, y, w, w * (.6 + r() * .25), 16 + w * (.5 + r() * .6)]); }
  // ways to the neighbours: three east to the Hinterlands, two west to Parameter Plains. The eastern rivers rise from springs before the border
  if (!EAST && !WEST && !SOUTH) return o; TRAIL = lines([...TRAIL0, ...EAST ? [curve([[6340, 1870, 18], [6550, 1810, 18], [6780, 1780, 18], [7016, 1800, 16]]), curve([[6190, 2740, 18], [6420, 2790, 18], [6700, 2760, 18], [6900, 2720, 18], [7076, 2700, 18]]), curve([[6340, 4100, 18], [6540, 4110, 18], [6800, 4080, 18], [7076, 4060, 16]])] : [], ...WEST ? [curve([[-416, 1840, 18], [-236, 1800, 18], [0, 1790, 18], [244, 1830, 18], [384, 1800, 18], [514, 1720, 20]]), curve([[-576, 2700, 18], [-416, 2730, 18], [-236, 2740, 18], [-16, 2700, 18], [244, 2610, 18], [500, 2560, 16]])] : [], ...SOUTH ? [[[1330, 4330, 18], [1240, 4480, 18], [1200, 4700, 18], [1300, 4920, 18], [1500, 5060, 18], [1700, 5140, 18]], [[2700, 4300, 18], [2760, 4480, 18], [2900, 4700, 18], [3060, 4880, 18], [3300, 5020, 18]], [[5600, 4260, 18], [5700, 4420, 18], [5560, 4620, 18], [5380, 4820, 18], [5200, 4980, 18], [5080, 5050, 18]], [[-1066, 5020, 18], [-856, 4920, 18], [-556, 4820, 18], [-236, 4760, 18], [44, 4740, 18], [500, 4720, 18], [900, 4740, 18], [1200, 4700, 18]]].map(curve) : []]);
  // in the south the two small rivers end in ponds, before the ground climbs to Expectation Plateau
  if (EAST || SOUTH) RIVER = lines([...RIVER0.map(l => l.filter(p => !(EAST && p[0] >= 6330) && !(SOUTH && p[1] > 4310))), ...SOUTH ? [[[1890, 4250, 56], [1850, 4300, 84]], [[3330, 4270, 54], [3370, 4310, 80]]] : []]); wx = -1; return o.filter(c => lineD(TRAIL, c[0], c[1]) > c[2] + 24); })();
const BLOCKS = index(CRAG, c => [c[0] - c[2] - 20, c[1] - c[3] - 20, c[0] + c[2] + 20, c[1] + c[3] + 20]), FAR = 1010;
function base(x, y) { return 42 + 146 * smooth01(2020, 1480, y) * smooth01(2700, 1950, x) * (y > 1560 ? lerp(1, smooth01(.9, 1.6, Math.hypot((x - 1500) / 430, (y - 1790) / 190)), smooth01(1560, 1640, y)) : 1) + 20 * smooth01(2400, 1500, y) + (fbm(x * .0019, y * .0026) - .5) * 26 * smooth01(1400, 1900, y); }
const stepAt = x => 1582 + (noise(x * .016, 5) - .5) * 40; // where the lower cascade begins
function heightAt(x, y) {
  if (y < FAR + (noise(x * .012, 8) - .5) * 44) { heightAt.m = 1; return 0; }
  const cm = calm(x, y), pk = peaks9(x, y); let m = 0, h = base(x, y);
  const tk9 = smooth01(.2, .6, cm) * smooth01(14, 0, pk); if (tk9 > 0) { const q = (h + (noise(x * .009, y * .012) - .5) * 30) / 30, f = Math.floor(q), t = q - f, s = (f + smooth01(.42, .54, t)) * 30; h = lerp(h, s, tk9); if (t > .4 && t < .56 && cm > .5) m = 5; }
  h += (cm ? (fbm(x * .008, y * .011) - .5) * 10 * cm : 0) + pk; if (pk > 26) m = 3;
  for (const c of at(BLOCKS, x, y)) { const E = Math.hypot((x - c[0]) / c[2], (y - c[1]) / c[3]) + (noise(x * .05, y * .06) - .5) * .4; if (E < 1) { h += c[4] * Math.sqrt(1 - E * E) * (.75 + noise(x * .06 + 5, y * .08) * .5); m = 2; } }
  { const e = inE(PLIN, x, y) + jag(x, y) * .25; if (e < 1.08) { const k = smooth01(1.08, 1, e), rp = smooth01(110, 30, lineD(TRAIL, x, y)); h += 28 * lerp(k, smooth01(1.1, .72, e), rp); if (e > .98 && rp < .3) m = 5; } }
  // the cascades: a lake behind the dam, a step in the middle, a basin below
  const X = Math.abs(x - DAM.x) + (noise(y * .02, 7) - .5) * 30; if (y < 1700 && y > 1120 && X < 620) {
    if (y < DAM.y) { if (Math.hypot(X / 540, (y - 1330) / 160) + (noise(x * .012, y * .02) - .5) * .2 < 1 && (y > 1180) && !(y > DAM.y - 40 && X > DAM.a)) { h = 186; m = 9; } }
    else if (X < DAM.a + 20) { const step = stepAt(x); if (y < step) { h = 112; m = 9; if (noise(x * .014 + 3, y * .02) > .72) { h = 124 + noise(x * .05, y * .06) * 26; m = 2; } } else if (X < DAM.a) { h = 16; m = 9; } }
  }
  if (m !== 9 && !(y < 1610 && X < 620) && !(m === 2 && y < 1700 && X < DAM.a)) { const d = wet(x, y); if (d < 26) { if (lineD(BRIDGE, x, y) < 0) { heightAt.m = 8; return 44; } if (d < 0) { heightAt.m = 9; return 16; } if (pk < 40) { h = lerp(Math.min(h, 42), h, smooth01(4, 26, d)); if (d < 5) m = 18; } } const bd = lineD(BRIDGE, x, y); if (bd < 60 && y > 1700 && m !== 2 && pk < 1) { h = lerp(42, h, smooth01(6, 60, bd)); if (m === 5) m = 0; } }
  const bh = built(x, y); if (bh > 4) { const p = built.p, H9 = (p.b ?? base(p.x, p.y)) + bh; if (p.t !== 'grot' || H9 > h) { h = H9; m = 4; } }
  heightAt.m = m; return h;
}
// ---------------------------------------------------------------- colouring
const WAVE = (() => { const t = new Float32Array(262144); for (let j = 0; j < 512; j++) for (let i = 0; i < 512; i++) { const u = i / 32, v = j / 32, a = clamp(u - 14, 0, 2) / 2, b = clamp(v - 14, 0, 2) / 2; let n = noise(u + 40, v + 40); if (a) n = lerp(n, noise(u + 24, v + 40), a); if (b) n = lerp(n, a ? lerp(noise(u + 40, v + 24), noise(u + 24, v + 24), a) : noise(u + 40, v + 24), b); t[j << 9 | i] = n; } return t; })(), wave = (u, v) => WAVE[(v * 32 & 511) << 9 | u * 32 & 511];
// the whirl of the vortex: for every spot its place on a spiral, worked out once
const SW = 1000, SH = 480, SPIN = new Uint16Array(SW * SH * 2); for (let j = 0; j < SH; j++) for (let i = 0; i < SW; i++) { const X = (i - SW / 2) * 2, Y = (j - SH / 2) * 2 * 2.2, r = Math.hypot(X, Y) + 1, l = Math.log(r), a = Math.atan2(Y, X) / TAU; SPIN[(j * SW + i) * 2] = ((a * 2 + l * .9 + 8) * 512 & 511); SPIN[(j * SW + i) * 2 + 1] = l * 90 & 511; }
function moving(x, y, t, row) {
  moving.k = 0; if (y < 1640 && x < 2000) { const f = y < DAM.y ? 186 : 112; if ((y < DAM.y || y < stepAt(x) + 1) && row > y - f + 1) { const n = wave(x * .17, row * .02 - t * 2.4) * .75 + (wave(x * .09 + 5, 3) - .5) * .7 + .2; return K.sea[clamp(Math.floor((n + bay(x, row) * .1) * 7), 1, 6)]; } } const i = (x - EYE9.x + SW) >> 1, j = (y - EYE9.y + SH) >> 1;
  if (i >= 0 && j >= 0 && i < SW && j < SH) { const X = (x - EYE9.x) / 960, Y = (y - EYE9.y) / 440, e = X * X + Y * Y; if (e < 1 - bay(x, y) * .16) { const q = (j * SW + i) * 2, u = (SPIN[q] + t * 46 & 511), v = (SPIN[q + 1] + t * 14 & 511), n = WAVE[v << 9 | u] * .8 + WAVE[(v * 3 & 511) << 9 | (u * 2 & 511)] * .3, k = 1 - e; return K.pool[clamp(Math.floor((n * (.75 + k * .45) - .08 + bay(x, y) * .1) * 7), 0, n > .78 - k * .1 ? 6 : 5)]; } }
  const teal = x < 2500 && y < 2500 ? smooth01(2560, 2120, x * .62 + y * .56) : 0, n = wave(x * .014 + t * .09, y * .07 - t * .04) * .7 + wave(x * .05 - t * .12, y * .17) * .3, k = Math.floor((n * .95 - .08 + teal * .1 + bay(x, y) * .1) * 7); return (teal > .5 + (bay(x, y) - .5) * .5 ? K.sea : K.pool)[clamp(k, 0, n > .72 ? 6 : 4)];
}
const HAZE = hex('#38303f'), GROUND = [K.gilt, K.slab, K.crag, K.mossy, K.reef];
function paint(x, y, row, face, slope, h, m, dx, dy) {
  if (m === 1) { out.e = 0; return 0; }
  const up = y - row, l = Math.hypot(dx, dy, 1), li = (dx * .55 + .72 - dy * .5) / l, dit = bay(x, row) * .09; let s = .52 + (li - .72) * .75; out.e = 0;
  const pick = (r, v) => r[clamp(Math.floor((v + dit) * r.length), 0, r.length - 1)], light = (r, v, e = 1) => { out.e = e; return r[clamp(v, 0, r.length - 1)]; }, fog = c => { const k = HAZY && y < 1230 ? Math.round(smooth01(1230, FAR, y) * 6) / 6 : 0; return k ? mixc(c, HAZE, k * .75) : c; };
  const fine = (noise(x * .35, y * .5) - .5) * .13;
  if (m === 9) return moving(x, y, 0, row);
  if (m === 4) return paintBuilt(x, y, row, face, h, li, pick, light);
  if (m === 2) { const n = (noise(x * .05, row * .16) - .5) * .2; return pick(K.rock, .5 + (li - .66) + (noise(x * .2, row * .2) - .5) * .26 + n); }
  if (m === 8) return pick(K.plank, face ? .2 : .6 + (((x + y * .3) % 11 + 11) % 11 < 1.4 ? -.3 : 0) + (ih(Math.floor((x + y * .3) / 11), 5) - .5) * .24 + fine);
  // the banks: dark broken rock with a glowing seam along the water
  if (face && wet(x, y - 6) < 30 && m !== 3) { const c = noise(x * .06, row * .03) * .6 + noise(x * .16, row * .08) * .3; return pick(K.rock, .06 + c * .8); }
  if (m === 18) { const teal = x * .62 + y * .56 < 2340 && y < 2300, v = noise(x * .03, y * .04); return v > .46 ? light(teal ? K.sea : K.mag, v > .72 ? (teal ? 4 : 3) : v > .58 ? (teal ? 3 : 2) : (teal ? 2 : 1), 2) : pick(K.slab, .24 + fine); }
  if ((m === 5 || !m) && slope > 2.4 && (face || m === 5)) { const n = noise(x * .06, up * .14) * .5 + noise(x * .16, row * .08) * .3; return fog(pick(K.rock, .2 + n * .7 + (li - .6) * .4)); }
  const n = fbm(x * .02, y * .03), rd = lineD(ROAD, x, y), tr = lineD(TRAIL, x, y), wear = (noise(x * .05, y * .07 + 50) - .5) * 16; s = .54 + (li - .72) * .85 + (n - .5) * .5 + fine;
  if (m === 3) { const c = noise(x * .03 + 7, y * .012 + up * .01) - .5, z = noise(x * .012, y * .02 + 80); return fog(pick(K.crag, .44 + (li - .7) * 1.15 + c * .36 + (z > .62 ? .1 : 0) + fine)); }
  if (rd + wear < 0) { const p = plates(x, y * 1.5, 24); return pick(K.road, p < 1.5 ? .22 : .56 + (li - .72) * .7 + (n - .5) * .3 + (plates.id - .5) * .2 + fine); }
  if (tr + wear * .5 < 0) return fog(pick(K.trail, .56 + (li - .72) * .8 + (n - .5) * .4 + fine));
  const jx = x + (noise(x * .05, y * .06) - .5) * 60, jy = y + (noise(x * .05 + 9, y * .06) - .5) * 44, d = wet(x, y); let z = zone(jx, jy); if (z === 0 && d < 34 + (noise(x * .02, y * .03) - .5) * 70) z = 1;
  if (chalkAt(x, y)) return GROUND[z][z ? 5 : 0];
  // cracked plates: fine in the gold, broad on the slabs
  const big = z === 1 || z === 3, e = plates(x + noise(x * .04, y * .05) * 16, y * 1.35, big ? 58 : 74), id = plates.id, gap = big ? 1.5 : 1, on = noise(x * .009 + 7, y * .012 + 3); if (e < gap && (big || on > .5)) return fog(pick(GROUND[z], s - .36)); if (big && e < 3.4 && dy > -.3) s += .09;
  const p = noise(x * .012 + 70, y * .016) + (noise(x * .08, y * .1) - .5) * .3; if (z === 1 && p > .8) return fog(pick(K.gilt, s - .12)); if (z === 3 && p < .36) return fog(pick(K.slab, s)); if (z === 4 && p > .7) return pick(K.hole, .3 + (p - .7) * .5 + fine);
  return fog(pick(GROUND[z], s + (id - .5) * (big ? .16 : .06)));
}
function paintBuilt(x, y, row, face, h, li, pick, light) {
  built(x, y); const p = built.p; if (!p) return K.brick[3]; const b = p.b ?? base(p.x, p.y), X = x - p.x, up = (face && p.t !== 'grot' ? p.y + p.d : y) - row - b, fine = (noise(x * .3, row * .35) - .5) * .16, r = Math.floor(up / 11), u = x + (r & 1) * 10, br = ((up % 11) + 11) % 11 < 1 || ((u % 20) + 20) % 20 < 1 ? -.2 : (ih(Math.floor(u / 20), r) - .5) * .18, mo = noise(x * .02 + 4, row * .03) > .58;
  if (p.t === 'grot') { const Q = y - row - b, q = Math.abs(X + (noise(row * .05, 3) - .5) * 26), w = 118 * Math.sqrt(Math.max(0, 1 - (Math.max(0, Q) / 118) ** 2)) * (.86 + noise(row * .06, x > p.x ? 5 : 9) * .28); if (face && Q < 118 && q < w) return q > w - 5 ? pick(K.rock, .16) : light(K.hole, clamp(Math.floor(2.6 - Q / 44 + (1 - q / w) * .8 + bay(x, row)), 0, 3), 2); const c = noise(x * .035, row * .022) * .7 + noise(x * .12, row * .07) * .3; return pick(K.crag, .34 + c * .42 + (face ? 0 : .06) + (li - .7) * .3); }
  if (!face) return pick(mo ? K.mossy : K.brick, .72 + (li - .7) * .3 + br * .5 + fine);
  if (p.t === 'duct') { const q = Math.abs((((X + 900) % 74) + 74) % 74 - 37), k = up < 36 ? 24 : 24 * Math.sqrt(Math.max(0, 1 - ((up - 36) / 26) ** 2)); if (q < k) return light(K.hole, up < 14 && q < k - 5 ? 2 : up < 40 ? 1 : 0, 0); if (q < k + 4) return pick(K.brick, .76 + fine); }
  return pick(mo ? K.mossy : K.brick, .5 + br + fine - X / (p.w || 1) * .08);
}
// how high things can reach up here: this much land south of a square has to be looked at too
function tallest(X0, R0) { return X0 > 5200 && R0 > 2700 ? 400 : R0 < 1700 ? 400 : 260; }
const MOVES = new Set([9]); // rivers, lakes, cascades and the vortex
// ---------------------------------------------------------------- where you can walk
const BARRED = new Set([1, 2, 4, 9]);
function solid(x, y) {
  if (!WEST && x < 18 || !EAST && x > WW - 18 || y < 1072 || !SOUTH && y > WH - 40) return true; const h = yOf(x, y); if (BARRED.has(heightAt.m) || heightAt.m === 3 && peaks9(x, y) > 40) return true;
  for (const [a, b] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) if (Math.abs(yOf(x + a, y + b) - h) > 7) return true; return false;
}
const barred = m => BARRED.has(m);
