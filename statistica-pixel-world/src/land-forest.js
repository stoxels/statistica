// ================================================================ The land of Frequency Forest: dead woods, dark pines and black roots around a tall tower
// Everything here is pure calculation: ask heightAt(x, y) how high the land is and paint(...) what colour it has.
const K = {
  sand: R('#2a2220 #46382e #665240 #887052 #a68c66 #c2a87e #dcc69a'), road: R('#2c2830 #443e46 #625a5e #847a78 #a69a90 #c4b8a8'), trail: R('#362a26 #54433a #766050 #967c64 #b2987a #ccb494'),
  rock: R('#15121c #26222e #3c3644 #58505e #766c76 #968a8e #b8aca8'), tan: R('#201a1c #362c2a #54463e #766454 #98846c #b8a488 #d6c4a4'), slate: R('#0e0c15 #191622 #282432 #3c3648 #544c62 #726884'),
  brick: R('#1c1a24 #302d38 #4a4650 #68626a #888084 #a89e9e'), dark: R('#0b0912 #15111e #211b2e #30283f #443956 #5e5074'), vio: R('#2c0c58 #5a20b0 #9448f0 #c88cff #f0dcff'), hole: R('#07040e #120a20 #24123e #3c1a6c #6a2cb4 #a45cf4 #e4c0ff'),
  dead: R('#14101a #241c26 #3a2f36 #524448 #6e5e5c'), cloth: R('#241c24 #40323a #665248 #8c745c #b49a78 #d6be98'), ash: R('#221c28 #383040 #564c58 #766a72 #96898c #b8aaa6'),
  wood0: R('#221c1e #382e2c #50423a #6a584a #84705a #9e886c'), mead: R('#38301f #564a2e #766842 #968656 #b4a26e #d0be8a'), pine: R('#10161a #1a2426 #263432 #36463e #4a5a4a #627056'), vale: R('#4a3c28 #6c5838 #90784c #b29862 #ceb67c #e6d29c'), grove: R('#141a18 #202a22 #30402e #44563a #5c6c46 #788454'), soil: R('#1e1820 #32262c #4a383a #645048 #7e6858'),
  grass: R('#3c3a22 #5e5a30 #868044 #aea660'), leaf: R('#101c1c #1a2e2a #28443a #3a5c48 #547a58'), fir: R('#0b1216 #121e20 #1c2e2c #2a423a #3e5a4a #587460'), gold: R('#b87818 #ffc840 #fff0a0'), blue: R('#3878c8 #70b8f0 #c0e8ff #ffffff'), lamp: R('#8a3c14 #e08428 #ffc458 #fff0b4'), fire: R('#c04818 #f08828 #ffc850 #fff4c0'), pool: R('#0c1220 #141e30 #1e2e42 #2c4258 #42607a #7c9cb0 #c0d8e0'), moss: R('#16191a #242a26 #363f34 #4a5642 #647054 #848e6c'), plank: R('#1c1518 #32262a #4c3a36 #6a5246 #8a6e58 #a88c70'),
  green: R('#18261c #263a24 #3a5630 #55743c #77924c #a0b064'), crown: R('#101e16 #1c3420 #2e5029 #487234 #6c9444 #a4ba60'), bark: R('#1a1414 #30241e #4a382a #685038 #886c4c #ac9066'), frost: R('#242e3a #3c4a58 #5a6c7a #8296a2 #b0c2ca #e0ecf0'), brook: R('#14343e #1c5a62 #2c9a98 #90ece0'), glowB: R('#123264 #1c5aa4 #2f8ad4 #78ccff'), glowA: R('#5c2c10 #a05418 #d88428 #ffcc70'),
  bars: ['#4a0c10 #8a1820 #d02c30 #f05848 #ffa088', '#0c3a14 #18701f #2cb434 #64dc5c #b8f8a0', '#101e5c #2038a4 #3460e4 #6c98f8 #b8d4ff', '#5c3c08 #a87010 #eca820 #ffd050 #fff0a8', '#4c0c4c #8c1c88 #d03cc4 #f078e4 #ffc0f8', '#5c4c08 #a89014 #ecd428 #fff060 #fffcc0', '#2c1058 #5424a0 #8844dc #b478f8 #e0c0ff'].map(R),
};
// ---------------------------------------------------------------- where everything is (positions follow the painted map)
const CAMP = { x: 2560, y: 3790 }, GATE = { x: 2792, y: 4150 }, CIT = { x: 3900, y: 2560, b: 34 }, DIAL = { x: 3271, y: 2960, a: 150, b: 88 }, MEAD = { x: 3800, y: 2940, a: 1400, b: 480 }, VALE = { x: 2250, y: 2130, a: 1000, b: 440 }, HILL = { x: 1520, y: 3700, sx: 270, sy: 115, h: 300 }, HISTO = { x: 5765, y: 3720, a: 630, b: 300, b0: 22 }, VINE = { x: 3910, y: 3930, a: 960, b: 350 }, POND = { x: 640, y: 3990, a: 370, b: 160 }, HAMLET = { x: 1540, y: 4150 };
// the boss places: the ring of The Cyclops, and the mouth of The Creeper's cave between two roots (the cave itself: land-caves.js)
const STARE6 = { x: 4180, y: 1870, a: 300, b: 190 }, BURROW = { x: 4480, y: 3436 };
// The Normal Grove, as in the story of Syla: her home under the arch of stones below the hill, the hollow of the mushrooms,
// the edge where the forest turns cold, the stone with the map, and the den of the fox
const HOME6 = { x: 1520, y: 3990, w: 64, d: 36 }, HOLLOW = { x: 1130, y: 3888, a: 132, b: 74 }, FROST = { x: 2200, y: 3790, a: 250, b: 190 }, MAP6 = { x: 2010, y: 3556, a: 68, b: 42 }, DEN6 = { x: 2000, y: 3968 };
// name, centre, size, arrival point
const PLACES = [
  ['The Frequency Citadel', 3900, 2560, 420, 3900, 2760], ['Mean Meadow', 3560, 3060, 620, 3271, 3090], ['The Deviation Valley', 2250, 2150, 700, 2160, 2230], ['Village of Samples', 860, 2760, 560, 785, 2900], ['The Normal Grove', 1520, 3860, 620, 1520, 4100],
  ['Variance Vineyards', 3900, 3900, 660, 3907, 4040], ['Histo-Hold', 5765, 3760, 560, 5765, 3820], ['Poisson Pines', 5650, 2000, 800, 5560, 2300], ['The Staring Stones', 4180, 1870, 330, 4220, 1610], ['The Fuse Burrow', 4480, 3440, 170, 4492, 3520],
];
const ROAD = lines([curve([[3241, 3060, 26], [3420, 2900, 26], [3640, 2790, 28], [3900, 2745, 34]]), curve([[5130, 4190, 22], [5450, 4200, 24], [5765, 4170, 26], [5765, 4060, 24], [5765, 3900, 22]]), curve([[560, 2880, 22], [785, 2885, 26], [1100, 2905, 22], [1360, 2900, 20]])]);
let TRAIL0, TRAIL = lines(TRAIL0 = [
  [[2792, 4200, 22], [2700, 4040, 20], [2740, 3700, 20], [2897, 3400, 20], [2720, 3230, 18], [2380, 3020, 18], [1934, 2880, 19], [1360, 2900, 18]], [[785, 2900, 18], [620, 3130, 17], [900, 3330, 17], [1485, 3400, 18], [2000, 3420, 17], [2480, 3480, 18], [2740, 3640, 18]],
  [[2700, 4040, 18], [2300, 4190, 17], [1900, 4200, 17], [1540, 4185, 20], [1060, 4120, 16], [900, 3800, 16], [560, 3600, 15], [500, 3300, 15], [620, 3130, 16]],
  [[2897, 3400, 19], [3010, 3640, 18], [2990, 3860, 18], [3300, 4000, 18], [3907, 4040, 20], [4500, 4010, 18], [4860, 3920, 18], [4960, 3600, 18], [4844, 3260, 18], [4844, 2990, 19], [5000, 2730, 18], [5300, 2480, 18], [5669, 2340, 18], [6000, 2520, 17], [6277, 2990, 18], [6500, 3300, 17], [6490, 3900, 17], [6300, 4160, 17], [5765, 4190, 18]], [[4860, 3920, 17], [4960, 4120, 17], [5130, 4190, 18]],
  [[2720, 3230, 17], [2620, 2900, 17], [2686, 2520, 18], [2420, 2360, 17], [2160, 2210, 17], [2059, 2080, 18], [1700, 1860, 17], [1393, 1720, 18], [900, 1760, 16], [560, 2060, 16], [560, 2460, 16], [785, 2700, 17], [785, 2885, 18]],
  [[2897, 3400, 18], [3080, 3240, 18], [3241, 3060, 19]], [[4844, 2990, 17], [4400, 3030, 17], [3860, 2960, 17], [3640, 2790, 17]],
  [[5669, 2340, 17], [5480, 1960, 16], [5060, 1640, 16], [5300, 1340, 16], [5860, 1380, 16], [6180, 1760, 16], [6060, 2180, 16], [5669, 2340, 16]], [[2059, 2080, 15], [2500, 1700, 15], [3000, 1400, 15], [3700, 1330, 15], [4400, 1420, 15], [5060, 1640, 15]], [[1393, 1720, 14], [1500, 1380, 14], [2200, 1300, 14], [3000, 1400, 14]], [[6277, 2990, 14], [6420, 2600, 14], [6400, 2100, 14], [6180, 1760, 14]],
].map(curve));
// small footpaths of the grove, the way of the fox (always the same one), and the brook that comes down from the hill
const FOX6 = curve([[1990, 3994, 4], [1890, 4050, 4], [1740, 4094, 4], [1600, 4084, 4], [1450, 4096, 4], [1310, 4090, 4], [1196, 4034, 4]]), PATH6 = lines([FOX6, ...[[[1520, 4060, 10], [1530, 4185, 11]], [[1700, 4088, 7], [1826, 3985, 7], [1775, 3850, 6], [1650, 3772, 6], [1535, 3722, 6]], [[1270, 4076, 6], [1215, 3975, 6], [1160, 3905, 5]], [[1985, 3996, 6], [2090, 3890, 6], [2190, 3790, 6], [2160, 3650, 6], [2020, 3590, 6], [1965, 3500, 6], [1950, 3420, 6]]].map(curve)]);
const BROOK6 = curve([[1440, 3770, 1.5], [1404, 3850, 3], [1345, 3928, 4], [1250, 3988, 5], [1130, 4014, 6], [1030, 4000, 7], [920, 4010, 9]]), BROOKS = lines([BROOK6]);
// the black roots of the citadel: big ones reach every place on the map, thin ones branch off
const ROOT = (() => {
  const big = [[[3780, 2660, 17], [3300, 2740, 15], [2800, 2790, 13], [2200, 2790, 11], [1700, 2810, 9], [1300, 2720, 7], [1050, 2600, 3]], [[3760, 2560, 15], [3420, 2380, 13], [3050, 2260, 11], [2700, 2200, 7], [2450, 2020, 3]], [[3800, 2500, 13], [3500, 2150, 10], [3250, 1850, 7], [3000, 1700, 3]], [[4050, 2540, 15], [4500, 2560, 13], [4950, 2420, 11], [5420, 2430, 8], [5900, 2300, 3]], [[4040, 2500, 13], [4400, 2240, 10], [4800, 2080, 7], [5200, 2110, 3]], [[4000, 2680, 17], [4260, 2900, 15], [4520, 3200, 13], [4640, 3500, 11], [4900, 3700, 9], [5000, 4020, 8], [5360, 4120, 6], [5640, 4090, 3]], [[3850, 2700, 14], [3600, 3000, 12], [3200, 3240, 11], [2960, 3500, 9], [2860, 3760, 7], [2560, 3640, 3]], [[4520, 3200, 10], [4260, 3480, 9], [3960, 3760, 7], [3500, 3860, 4], [3260, 3780, 2]], [[3930, 2700, 10], [3960, 3000, 8], [3840, 3240, 5], [3700, 3400, 2]]], all = big.map(curve), r = rng(606);
  for (const c of all.slice()) for (let i = 9; i < c.length - 6; i += 5 + (r() * 5 | 0)) { const p = c[i], q = c[i + 1], s = r() < .5 ? -1 : 1, a = Math.atan2(q[1] - p[1], q[0] - p[0]) + s * (.5 + r() * .7), l = 60 + r() * 150, w = p[2] * (.35 + r() * .25), b = a + s * (r() - .3) * .9, m = [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l * .7, w * .7], e = [m[0] + Math.cos(b) * l, m[1] + Math.sin(b) * l * .7, .5]; all.push(curve([[p[0], p[1], w], m, e])); if (r() < .6) { const f = b - s * (.6 + r() * .6); all.push(curve([[m[0], m[1], w * .6], [m[0] + Math.cos(f) * l * .6, m[1] + Math.sin(f) * l * .4, .4]])); } }
  return lines(all);
})();
const inE = (o, x, y) => Math.hypot((x - o.x) / o.a, (y - o.y) / o.b), jag = (x, y) => (noise(x * .006 + 11, y * .008) - .5) * .3 + (noise(x * .04, y * .05) - .5) * .06, inVine = (x, y) => Math.max(Math.abs(x - VINE.x) / VINE.a, Math.abs(y - VINE.y) / VINE.b), inHold = (x, y) => Math.max(Math.abs(x - HISTO.x) / HISTO.a, Math.abs(y - HISTO.y) / HISTO.b), inPines = (x, y) => Math.max(smooth01(4250, 4800, x) * smooth01(2700, 2350, y), smooth01(5900, 6250, x) * smooth01(3500, 3000, y), smooth01(4980, 5200, x) * smooth01(4120, 4260, y));
// which part of the forest is this? 0 dead woods, 1 meadow, 2 pines, 3 valley, 4 grove, 5 vineyard
function zone(x, y) { const j = jag(x, y); if (inVine(x, y) < 1) return 5; if (inE(MEAD, x, y) + j * .3 < 1) return 1; if (inE(VALE, x, y) + j < 1) return 3; if (Math.hypot((x - HILL.x) / 900, (y - 3830) / 600) + j < 1) return 4; if (inPines(x, y) + j > .5) return 2; return 0; }
// how alive the grove is here (1 around Syla's home), and how cold (1 in the middle of the still edge)
const life6 = (x, y) => smooth01(1.12, .82, Math.hypot((x - 1490) / 640, (y - 4020) / 400) + jag(x, y) * .7), cold6 = (x, y) => smooth01(1.1, .72, inE(FROST, x, y) + jag(x, y) * .8);
const rot = (x, y) => { const d = lineD(ROOT, x, y), c = Math.hypot(x - CIT.x, (y - CIT.y) * 1.3); return Math.max(d < 60 ? .75 * (1 - Math.max(0, d) / 60) : 0, c < 520 ? .8 * (1 - c / 520) : 0); }, meadow = (x, y) => noise(x * .0022 + 33, y * .003 + 5);
// ---------------------------------------------------------------- buildings: tower, castle, village, hamlet
const PARTS = [], part = (t, x, y, o) => { const p = { t, x, y, id: PARTS.length, ...o }; PARTS.push(p); return p; };
// the citadel gets slimmer in four steps; slim side towers stand around its foot
[[176, 108, 100], [138, 84, 192], [108, 66, 278], [84, 52, 360]].forEach(([w, d, h], i) => part('tier', CIT.x, CIT.y, { w, d, h, n: i, b: CIT.b })); for (const [a, h, w] of [[.12, 128, 23], [.3, 146, 25], [.7, 146, 25], [.88, 128, 23], [1.15, 138, 24], [1.85, 138, 24]]) part('spike', Math.round(CIT.x + Math.cos(a * Math.PI) * 178), Math.round(CIT.y + Math.sin(a * Math.PI) * 108), { w, d: w * .66, h, b: CIT.b });
// Histo-Hold: four walls with corner towers, a gate in the south, and seven bars of light inside
{ const { x, y, a, b, b0 } = HISTO, o = { b: b0 }; part('wall', x, y - b, { w: a, d: 13, h: 74, ...o }); part('wall', x - a, y, { w: 14, d: b, h: 74, ...o }); part('wall', x + a, y, { w: 14, d: b, h: 74, ...o }); part('wall', x - a / 2 - 24, y + b, { w: a / 2 - 24, d: 13, h: 74, ...o }); part('wall', x + a / 2 + 24, y + b, { w: a / 2 - 24, d: 13, h: 74, ...o }); for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) part('keep', x + a * i, y + b * j, { w: 54, d: 36, h: 122, ...o }); for (const i of [-1, 1]) part('keep', x + 64 * i, y + b, { w: 32, d: 24, h: 104, ...o }); [[-300, 330, 0], [-196, 236, 1], [-92, 160, 2], [12, 128, 3], [116, 92, 4], [220, 300, 5], [324, 214, 6]].forEach(([i, h, c]) => part('bar', x + i, y - 242, { w: 38, d: 22, h, c, ...o })); }
// half the roofs of the village are gone; the hamlet below the hill is still lived in. The first of its houses is the one where Syla grew up
[[430, 2640, 80], [700, 2560, 74], [1010, 2580, 78], [1290, 2700, 76], [980, 2760, 84, 1], [540, 2790, 70], [360, 2990, 72], [1130, 3040, 78], [820, 3060, 70], [1460, 3010, 66]].forEach(([x, y, w, sign], i) => part('gable', x, y, { w, d: w * .55, h: 50 + (i % 3) * 7, g: .95, broke: .35 + ih(i, 4) * .55, door: sign ? 46 : ih(i, 6) * w * .8 - w * .4, sign })); for (const [x, y] of [[250, 2780], [660, 2700], [1240, 2860], [560, 3080]]) part('ruin', x, y, { w: 50, d: 34, h: 34, door: ih(x, 3) * 36 - 18 });
part('gable', HOME6.x, HOME6.y, { w: HOME6.w, d: HOME6.d, h: 46, g: 1, hut: 1, syla: 1, lit: 1, door: 0 }); [[1190, 4245, 52], [1345, 4285, 60], [1690, 4290, 62], [1812, 4262, 46], [1480, 4322, 52]].forEach(([x, y, w], i) => part('gable', x, y, { w, d: w * .58, h: 46, g: 1, hut: 1, lit: 1, door: i % 2 ? w * .5 : -w * .5 })); part('gable', 4180, 3660, { w: 84, d: 44, h: 48, g: .9, log: 1, broke: .75, door: -30 });
const BUILT = index(PARTS, p => [p.x - p.w - 12, p.y - p.d - 12, p.x + p.w + 12, p.y + p.d + 12]), oct = (a, b) => Math.max(a, b, (a + b) * .72);
function built(x, y) {
  let h = 0; built.p = null;
  for (const p of at(BUILT, x, y)) {
    const X = x - p.x, Y = y - p.y, ax = Math.abs(X), ay = Math.abs(Y); if (ax > p.w + 1 || ay > p.d + 1) continue; let v = 0;
    if (p.t === 'ruin') { if ((ax < p.w - 7 && ay < p.d - 6) || Y > 0 && Math.abs(X - p.door) < 12) continue; v = p.h * (1.25 - Math.max(0, noise(x * .04 + p.id * 5, y * .04) - .35) * 3) + (ih(Math.floor(x / 7), p.id) > .5 ? 5 : 0); if (v < 5) continue; }
    else if (p.t === 'gable') { v = p.h + (p.d - ay) * p.g; if (p.broke && v > p.h + 4) { const n = noise(x * .035 + p.id * 9, y * .05) + (ih(x >> 3, y >> 3) - .5) * .14; if (n < p.broke * .62 && ax < p.w - 6) v = Math.min(v, p.h - 8 - n * 20); } }
    else { const e = p.t === 'wall' || p.t === 'bar' ? 0 : oct(ax / p.w, ay / p.d); if (e > 1) continue; v = p.h; if (p.t !== 'bar') { const rim = p.t === 'wall' ? Math.min(p.w - ax, p.d - ay) : (1 - e) * p.w, u = p.t === 'wall' ? p.w > p.d ? x : y : Math.atan2(Y / p.d, X / p.w) * p.w * .8; if (rim < (p.t === 'wall' ? 5 : 8)) v += ((u % 16) + 16) % 16 < 9 ? 10 : 2; else v -= 5; } if (p.t === 'spike') v += Math.max(0, 1 - e) * 60; }
    if (v > h) { h = v; built.p = p; }
  }
  return h;
}
// ---------------------------------------------------------------- the shape of the land
const QUIET = [[GATE.x, GATE.y + 40, 170, 260], [CAMP.x, CAMP.y, 60, 130], [1460, 4180, 380, 500], [780, 2820, 660, 900], ...PARTS.filter(p => p.t === 'gable').map(p => [p.x, p.y, p.w + 30, p.w + 120])], QUIETS = index(QUIET, q => [q[0] - q[3], q[1] - q[3], q[0] + q[3], q[1] + q[3]]);
const calm = (x, y) => { let k = Math.min(smooth01(16, 120, lineD(ROAD, x, y)), smooth01(14, 100, lineD(TRAIL, x, y)), smooth01(.98, 1.2, inE(MEAD, x, y)), smooth01(1, 1.25, inVine(x, y)), smooth01(1.06, 1.35, inHold(x, y)), smooth01(1, 1.3, inE(POND, x, y)), smooth01(1, 2, Math.hypot((x - HILL.x) / 500, (y - HILL.y) / 330))); for (const q of at(QUIETS, x, y)) k = Math.min(k, smooth01(q[2], q[3], Math.hypot(x - q[0], (y - q[1]) * 1.3))); if (doors6) k = Math.min(k, smooth01(1.15, 1.6, inE(STARE6, x, y)), smooth01(110, 190, Math.hypot(x - BURROW.x, (y - BURROW.y - 30) * 1.2)), smooth01(10, 90, lineD(PATH6, x, y)), smooth01(1, 1.5, inE(HOLLOW, x, y)), smooth01(1, 1.8, inE(MAP6, x, y)), smooth01(.5, 1.1, inE(FROST, x, y))); return k; };
const near = (x, y, r) => lineD(TRAIL, x, y) < r || lineD(ROAD, x, y) < r || lineD(ROOT, x, y) < r - 16;
let doors6 = 0; // the boss places are cleared after the rocks have been placed, so that the others stay where they are
const CRAG = (() => { const r = rng(6161), o = []; for (let t = 0; t < 2600 && o.length < 60; t++) { const x = 90 + r() * 6420, y = 1130 + r() * 3230, w = 18 + r() * r() * 50; if (calm(x, y) < .95 || near(x, y, w + 34) || PARTS.some(p => Math.hypot(p.x - x, p.y - y) < p.w + 60 + w) || o.some(c => Math.hypot(c[0] - x, c[1] - y) < c[2] + w + 60 && r() < .85)) continue; o.push([x, y, w, w * (.6 + r() * .25), 16 + w * (.5 + r() * .6)]); }
  // the three ways west to The Nexus, the three south to Regression Rift, and the three north to Stochapolis
  TRAIL = lines([...TRAIL0, curve([[4400, 1420, 15], [4350, 1520, 15], [4270, 1610, 16], [4215, 1690, 18]]), curve([[4844, 3230, 14], [4740, 3380, 14], [4620, 3490, 15], [4480, 3512, 17]]), ...WEST ? [curve([[-426, 1840, 18], [-236, 1860, 18], [-36, 1880, 18], [184, 1960, 18], [384, 2010, 17], [560, 2060, 16]]), curve([[-156, 2850, 34], [44, 2862, 28], [244, 2876, 24], [560, 2880, 22]]), curve([[-236, 3220, 18], [-96, 3330, 18], [104, 3400, 18], [324, 3520, 17], [560, 3600, 15]])] : [], ...SOUTH ? [curve([[2792, 4200, 20], [2800, 4330, 19], [2750, 4480, 18], [2600, 4660, 18], [2450, 4860, 18], [2380, 5030, 17], [2380, 5150, 16]]), curve([[3140, 5140, 16], [3130, 5000, 16], [3120, 4840, 16], [3060, 4660, 16], [2920, 4520, 16], [2800, 4380, 16]]), curve([[5130, 4190, 18], [5150, 4340, 18], [5110, 4520, 18], [5060, 4700, 18], [5020, 4900, 18], [5000, 5100, 17], [4980, 5330, 17]])] : [], ...NORTH ? [curve([[1500, 1380, 15], [1480, 1180, 16], [1560, 960, 17], [1640, 700, 18], [1610, 480, 19], [1600, 400, 20]]), curve([[3000, 1400, 15], [3060, 1200, 16], [3160, 980, 17], [3280, 760, 18], [3340, 560, 20], [3343, 430, 22]]), curve([[4400, 1420, 15], [4420, 1200, 16], [4480, 980, 17], [4420, 740, 18], [4380, 520, 19], [4400, 340, 20]])] : []]);
  doors6 = 1; return o.filter(c => lineD(TRAIL, c[0], c[1]) > c[2] + 24 && inE(STARE6, c[0], c[1]) > 1.42 && Math.hypot(c[0] - BURROW.x, c[1] - BURROW.y) > 150 && lineD(PATH6, c[0], c[1]) > c[2] + 20 && lineD(BROOKS, c[0], c[1]) > c[2] + 8 && inE(HOLLOW, c[0], c[1]) > 1.5 && inE(MAP6, c[0], c[1]) > 1.9 && Math.hypot(c[0] - DEN6.x, c[1] - DEN6.y) > 110); })();
const BLOCKS = index(CRAG, c => [c[0] - c[2] - 20, c[1] - c[3] - 20, c[0] + c[2] + 20, c[1] + c[3] + 20]), FAR = 1010;
const bells = (x, y) => HILL.h * bump(x, y, HILL.x, HILL.y, HILL.sx, HILL.sy);
// large hills first; away from the paths they turn into steps with small rock faces
// in the far south the land rises towards the cliffs of Regression Rift, but not in front of its gorge
const rim = (x, y) => SOUTH && y > 4300 ? 130 * smooth01(4300, 4880, y) * smooth01(260, 700, Math.abs(x - 3060)) : 0;
function base(x, y) { return rim(x, y) + 34 + 66 * smooth01(1900, 1150, y) + 64 * smooth01(4300, 5300, x) * smooth01(2700, 1700, y) - 26 * bump(x, y, VALE.x, VALE.y, 620, 300) + (fbm(x * .0019, y * .0026) - .5) * 60 * smooth01(1, 1.5, inE(MEAD, x, y)) * smooth01(1, 1.6, inHold(x, y)) * smooth01(1, 1.5, inVine(x, y)); }
function heightAt(x, y) {
  if (!NORTH && y < FAR + (noise(x * .012, 8) - .5) * 44) { heightAt.m = 1; return 0; }
  const cm = calm(x, y); let m = 0, h = base(x, y);
  for (const p of [HISTO]) { const k = smooth01(1.3, 1.08, inHold(x, y)); if (k) h = lerp(h, p.b0, k); } { const k = smooth01(420, 250, Math.hypot(x - CIT.x, (y - CIT.y) * 1.5)); if (k) h = lerp(h, CIT.b, k); }
  if (cm > .05 && zone(x, y) !== 3) { const q = (h + (noise(x * .009, y * .012) - .5) * 26) / 34, f = Math.floor(q), t = q - f, s = (f + smooth01(.42, .54, t)) * 34; h = lerp(h, s, cm); if (t > .4 && t < .56 && cm > .5) m = 5; }
  h += (fbm(x * .008, y * .011) - .5) * 14 * cm; h += bells(x, y);
  // the clearing in front of Syla's home is flat, the hollow is a little deeper, the stone with the map lies on the grass
  { const e = Math.hypot((x - HOME6.x) / 250, (y - 4046) / 62); if (e < 1.6) h = lerp(h, base(HOME6.x, HOME6.y), smooth01(1.6, 1, e)); const q = inE(HOLLOW, x, y); if (q < 1.5) h = lerp(h, base(HOLLOW.x, HOLLOW.y) - 9, smooth01(1.5, .85, q)); const E = inE(MAP6, x, y) + (noise(x * .06, y * .08) - .5) * .12; if (E < 1.6) { h = lerp(base(MAP6.x, MAP6.y) + bells(MAP6.x, MAP6.y), h, smooth01(1, 1.6, E)); if (E < 1) { h += 5; m = 20; } } }
  for (const c of at(BLOCKS, x, y)) { const E = Math.hypot((x - c[0]) / c[2], (y - c[1]) / c[3]) + (noise(x * .05, y * .06) - .5) * .4; if (E < 1) { h += c[4] * Math.sqrt(1 - E * E) * (.75 + noise(x * .06 + 5, y * .08) * .5); m = 2; } }
  { const E = inE(POND, x, y) + (noise(x * .009, y * .013) - .5) * .34 + (noise(x * .03, y * .04) - .5) * .07; if (E < 1.14) { if (E < 1 && lineD(TRAIL, x, y) > 10) { h = 22; m = 9; } else { h = lerp(27, h, smooth01(1, 1.14, E)); if (E < 1.05) m = 18; } } }
  { const E = inE(STARE6, x, y); if (E < 1.5) { h = lerp(36, h, smooth01(1.04, 1.5, E)); if (E < 1 + (noise(x * .03, y * .04) - .5) * .07) { h = 40; m = 8; } } }
  { const E = inE(DIAL, x, y); if (E < 1.12) { h += E < 1 ? 9 : 4.5; m = 7; } }
  if (m === 0 || m === 5) { const d = lineD(ROOT, x, y); if (d < 0) { h += Math.min(6, -d * .8); m = 17; } }
  { const X = Math.abs(x - HOME6.x), Y = y - HOME6.y - HOME6.d; if (Y > -2 && Y < 34 && X < 62 || Y >= 34 && Y < 42 && X < 30) { h = base(HOME6.x, HOME6.y) + (Y < 34 ? 6 : 3); m = 19; } } // the porch and its step
  const bh = built(x, y); if (bh > 4) { h = (built.p.b ?? base(built.p.x, built.p.y)) + bh; m = 4; } else if (inHold(x, y) < 1 && m !== 4) m = 6;
  heightAt.m = m; return h;
}
// ---------------------------------------------------------------- colouring
const WAVE = (() => { const t = new Float32Array(262144); for (let j = 0; j < 512; j++) for (let i = 0; i < 512; i++) { const u = i / 32, v = j / 32, a = clamp(u - 14, 0, 2) / 2, b = clamp(v - 14, 0, 2) / 2; let n = noise(u + 40, v + 40); if (a) n = lerp(n, noise(u + 24, v + 40), a); if (b) n = lerp(n, a ? lerp(noise(u + 40, v + 24), noise(u + 24, v + 24), a) : noise(u + 40, v + 24), b); t[j << 9 | i] = n; } return t; })(), wave = (u, v) => WAVE[(v * 32 & 511) << 9 | u * 32 & 511];
function moving(x, y, t) { const n = wave(x * .014 + t * .05, y * .07 - t * .03) * .7 + wave(x * .05 - t * .06, y * .17) * .3; moving.k = 0; return K.pool[clamp(Math.floor((n * .95 - .1 + bay(x, y) * .1) * 7), 0, n > .74 ? 6 : 4)]; }
const HAZE = hex('#4e4458'), GROUND = [K.wood0, K.mead, K.pine, K.vale, K.grove, K.soil];
function paint(x, y, row, face, slope, h, m, dx, dy) {
  if (m === 1) { out.e = 0; return 0; }
  const up = y - row, l = Math.hypot(dx, dy, 1), li = (dx * .55 + .72 - dy * .5) / l, dit = bay(x, row) * .09; let s = .52 + (li - .72) * .75; out.e = 0;
  const pick = (r, v) => r[clamp(Math.floor((v + dit) * r.length), 0, r.length - 1)], light = (r, v, e = 1) => { out.e = e; return r[clamp(v, 0, r.length - 1)]; }, fog = c => { const k = !NORTH && y < 1190 ? Math.round(smooth01(1190, FAR, y) * 6) / 6 : 0; return k ? mixc(c, HAZE, k * .8) : c; };
  if (m === 9) return moving(x, y, 0);
  if (m === 4) return paintBuilt(x, y, row, face, h, li, pick, light);
  if (m === 2) { const n = (noise(x * .05, row * .16) - .5) * .2; return !face && noise(x * .06 + 3, y * .08) > .55 ? pick(K.moss, .5 + (li - .7) + n) : pick(K.rock, .5 + (li - .66) + (noise(x * .2, row * .2) - .5) * .26 + n); }
  const fine = (noise(x * .35, y * .5) - .5) * .13;
  if (m === 7) { // the sundial: a stone disc with twelve marks
    const X = (x - DIAL.x) / DIAL.a, Y = (y - DIAL.y) / DIAL.b, E = Math.hypot(X, Y), a = Math.atan2(Y, X) / TAU * 12 + 12, q = Math.abs(a - Math.round(a)); if (face) return pick(K.ash, .4 + fine); const ring = Math.abs(E - .92) < .018 || Math.abs(E - .66) < .014 || Math.abs(E - .3) < .014 || E > .66 && E < .9 && q < .035 + (Math.round(a) % 3 ? 0 : .03) || E < .66 && E > .3 && Math.abs(a * 2 - Math.round(a * 2)) < .02; return pick(K.ash, ring ? .3 : .74 + fine + (noise(x * .02, y * .03) - .5) * .3 + (E > 1 ? -.2 : 0)); }
  if (m === 8) return stareFloor(x, y, face, pick, fine, light);
  if (m === 17) { const d = lineD(ROOT, x, y), v = noise(x * .06, y * .08); if (d < -3 && Math.abs(v - .5) < .045 && noise(x * .008 + 5, y * .01) > .44) return light(K.vio, Math.abs(v - .5) < .018 ? 3 : 2, 2); return pick(K.dark, .42 + (li - .72) * 1.5 + fine * 2 + (d > -1.2 ? -.3 : 0)); }
  if (m === 6) { const p = plates(x, y * 1.4, 26); return chalkAt(x, y) ? K.brick[5] : pick(K.brick, p < 1.5 ? .26 : .5 + (plates.id - .5) * .16 + fine); }
  if (m === 5 && (face || slope > 2.4)) { const n = noise(x * .06, up * .14) * .5 + noise(x * .16, row * .08) * .3; return fog(pick(K.rock, .2 + n * .7 + (li - .6) * .4)); }
  if (m === 18) return pick(K.soil, .4 + fine * 2);
  if (m === 19) { const Y = y - HOME6.y - HOME6.d, c = Math.floor(Y / 6); return pick(K.bark, face ? .34 + fine : .74 + (Y % 6 < 1 ? -.26 : (ih(c, Math.floor((x + c * 31) / 44)) - .5) * .16) + (Y < 6 ? -.16 : 0) + fine); }
  if (m === 20) return mapStone(x, y, face, pick, fine, light);
  // open ground
  const n = fbm(x * .02, y * .03), jx = x + (noise(x * .05, y * .06) - .5) * 70, jy = y + (noise(x * .05 + 9, y * .06) - .5) * 50, z = zone(jx, jy), rd = lineD(ROAD, x, y), tr = lineD(TRAIL, x, y), wear = (noise(x * .05, y * .07 + 50) - .5) * 18, hill = bells(x, y); s = .54 + (li - .72) * .85 + (n - .5) * .55 + fine;
  if (rd + wear < 0) { const p = plates(x, y * 1.5, 19); return pick(K.road, p < 1.3 && plates.id > .3 ? .32 : .54 + (li - .72) * .7 + (n - .5) * .3 + (plates.id - .5) * .16 + fine); }
  if (tr + wear * .5 < 0) return fog(pick(K.trail, .52 + (li - .72) * .8 + (n - .5) * .4 + fine));
  // the hill of the Normal Grove: glowing outline, middle line and one sigma to each side
  if (hill > 5) { const X = Math.abs(x - HILL.x), dash = row % 14 < 8; if (SYMBOLS && Math.abs(y - HILL.y) < 2.6 && X < 610) return light(K.gold, 1 + (Math.abs(y - HILL.y) < 1 ? 1 : 0), 2); if (SYMBOLS && y > HILL.y && dash && (X < 1.6 || Math.abs(X - HILL.sx) < 1.3)) return K.vale[5]; }
  const grove = groveFloor(x, y, pick, s, fine, n, light); if (grove) return grove;
  // dashed circles for one, two and three sigma: around the sundial, and wide ones in the valley
  if (SYMBOLS && (z === 3 || z === 1)) { const o = z === 1 ? DIAL : VALE, e = z === 1 ? Math.hypot(x - DIAL.x, (y - DIAL.y) * 1.6) / 250 : Math.hypot(x - VALE.x - 700, (y - VALE.y - 210) * 1.5) / 330, k = Math.round(e), a = Math.atan2((y - o.y) * 1.5, x - o.x) * (z === 1 ? 40 : 60) * k; if (k > 0 && k < 4 && Math.abs(e - k) < .0056 && ((a % 26) + 26) % 26 < 16) return z === 1 ? K.mead[0] : K.vale[0]; }
  if (chalkAt(x, y)) return GROUND[z][z === 1 || z === 3 ? 1 : 5];
  if (z === 5) { const q = (((y - x * .22) % 58) + 58) % 58; return pick(q > 22 && q < 36 ? K.dark : K.soil, q > 22 && q < 36 ? .4 + fine * 3 : .56 + (li - .72) * .6 + (n - .5) * .3 + (q > 36 && q < 42 ? .16 : 0) + fine); }
  const bad = rot(x, y), wx = x + noise(x * .04, y * .05) * 16, e = plates(wx, y * 1.35, 56); if (bad > .42 && e < (bad - .36) * 7 && noise(x * .012, y * .015 + 60) > .42) return bad > .6 && e < 1 ? light(K.vio, 2, 2) : K.hole[1];
  if (e < 1 && (z === 0 || z === 3) && noise(x * .009 + 7, y * .012 + 3) > .5) return fog(pick(GROUND[z], s - .3));
  // fallen leaves, moss and bare patches
  const p = noise(x * .012 + 70, y * .016) + (noise(x * .08, y * .1) - .5) * .3; if (z === 0 && p > .66) return fog(pick(K.moss, s - .06)); if ((z === 0 || z === 2) && ih(x >> 1, y >> 1) > .985) return fog(pick(z ? K.plank : K.tan, .5)); if (z === 1 && p > .7) return pick(K.wood0, s + .06); if ((z === 2 || z === 4) && p > .68) return fog(pick(K.wood0, s - .1));
  const burnt = bad + (noise(x * .03, y * .04) - .5) * .7 + (bay(x, y) - .5) * .12 > .68; return fog(pick(burnt ? K.dark : GROUND[z], s + (burnt ? .06 : 0)));
}
// the ground of the living part of the Normal Grove: moss and light grass, footpaths, the brook, the hollow and the cold edge
function groveFloor(x, y, pick, s, fine, n, light) {
  if (x < 740 || x > 2560 || y < 3400 || y > 4480) return 0; const b = (bay(x, y) - .5) * .5, br = lineD(BROOKS, x, y) + (noise(x * .07, y * .07) - .5) * 3, pa = lineD(PATH6, x, y) + (noise(x * .05, y * .07 + 50) - .5) * 7, cold = cold6(x, y) + b * .5, alive = life6(x, y) + b * .5;
  if (pa < 0) return pick(cold > .5 ? K.frost : K.trail, .5 + (s - .54) * .6 + fine);
  if (br < 0) return br < -3 && noise(x * .06, y * .14) > .5 ? light(K.brook, 1, 2) : K.brook[br < -1.6 ? 1 : 0]; if (br < 4) return pick(K.green, .3 + fine * 2);
  const E = inE(HOLLOW, x, y) + (noise(x * .03, y * .04) - .5) * .3; if (E < 1 + b * .3) return pick(E < .8 ? K.leaf : K.fir, .5 + (n - .5) * .7 + fine * 1.4);
  if (cold > .5) { const e = plates(x + noise(x * .04, y * .05) * 12, y * 1.4, 34); return pick(K.frost, e < 1 && plates.id > .4 ? .94 : s - .06 + .1 * (cold - .5) * 2 + (noise(x * .016, y * .022) - .5) * .3); }
  if (alive > .5) { const p = noise(x * .012 + 70, y * .016) + (noise(x * .08, y * .1) - .5) * .3; if (p > .74) return pick(K.bark, s - .06); return pick(K.green, s + (noise(x * .01 + 4, y * .014) - .42) * .5 - (Math.abs(noise(x * .1, y * .14) - .5) < .03 ? .1 : 0)); }
  return 0;
}
// a mossy flat stone with an old map on it: all red lines on it lead to one and the same place
const WOUNDS = [[-50, -12], [-46, 8], [-30, 18], [-12, 20], [14, 21], [34, 17], [47, 7], [50, -8], [38, -18], [-34, -19], [-20, -4]];
function mapStone(x, y, face, pick, fine, light) {
  const X = x - MAP6.x, Y = y - MAP6.y; if (face) return pick(K.ash, .34 + fine);
  if (Math.abs(X) < 54 + noise(y * .3, 4) * 3 && Math.abs(Y) < 24 + noise(x * .3, 9) * 3) {
    const d = Math.hypot(X - 4, Y + 5); if (Math.abs(X - 4) < 3 - Math.max(0, -Y - 12) * .25 && Y < -3 && Y > -21) return light(K.vio, Y % 4 ? 1 : 2, 2); if (d < 4) return light(K.fire, 1, 2);
    for (const [a, b] of WOUNDS) { const u = a - 4, v = b + 5, t = clamp(((X - 4) * u + (Y + 5) * v) / (u * u + v * v), 0, 1); if (Math.hypot(X - 4 - u * t, Y + 5 - v * t) < .8) return light(K.fire, 0, 2); }
    if (Math.abs(X) > 51 || Math.abs(Y) > 22) return pick(K.sand, .5); const hill = 13 * Math.exp(-(((X + 32) / 9) ** 2)); if (Math.abs(Y - 14 + hill) < .9 && Math.abs(X + 32) < 20) return K.sand[2]; if (ih(x >> 1, y >> 2) > .9 && (X > 14 || Y < -8)) return K.moss[3]; return pick(K.sand, .78 + fine + (noise(x * .07, y * .09) - .5) * .3); }
  return noise(x * .05 + 3, y * .07) > .46 ? pick(K.green, .5 + fine) : pick(K.ash, .6 + fine);
}
// the floor of The Staring Stones: rings of old slabs, and in them a great eye that looks up. Grass and earth grow through it
function stareFloor(x, y, face, pick, fine, light) {
  const X = x - STARE6.x, Y = (y - STARE6.y) * 1.25, d = Math.hypot(X, Y), E = inE(STARE6, x, y), wild = noise(x * .016 + 40, y * .022) + (noise(x * .07, y * .09) - .5) * .4; if (face) return pick(K.ash, .3 + fine);
  if (wild > .72 && d > 60 && E > .3 || E > .9 && wild > .56) return pick(wild > .84 ? K.moss : K.wood0, .5 + fine * 2);
  const g = Math.atan2(Y, X), lid = 150 * (1 - (X / 236) ** 2), l = lid - Math.abs(Y), R1 = 96 + Math.sin(g * 9) * 1.5, k = Math.floor(d / 34), a = g / TAU * Math.max(6, k * 7) + (k & 1) * .5, joint = d % 34 < 1.6 || Math.abs(a - Math.round(a)) * TAU * d / Math.max(6, k * 7) < 1, tone = (ih(Math.round(a - .5) + 40, k) - .5) * .16;
  if (Math.abs(X) < 236 && l > -7 && l < 5) return pick(K.dark, .5 + fine * 2); // the lids
  if (l > 0 && Math.abs(X) < 236) { // white of the eye, iris with rays, pupil
    if (d < 30) return pick(K.dark, .12 + fine); if (d < 34 || Math.abs(d - R1) < 3.4) return pick(K.dark, .62 + fine);
    if (d < R1) { const ray = noise(g * 11 + 60, d * .02); return pick(EYE6, (joint ? .2 : .42) + (ray - .5) * .9 + fine); } return pick(K.ash, joint ? .52 : .84 + tone * .6 + fine); }
  if (Math.abs(E - .97) < .022 || Math.abs(d - 182) < 2) return pick(K.dark, .7 + fine); return pick(K.ash, joint ? .28 : .5 + tone + fine + (noise(x * .02, y * .03) - .5) * .24);
}
const EYE6 = R('#2a1418 #4a2224 #6e3430 #944c40 #b46c54');
function paintBuilt(x, y, row, face, h, li, pick, light) {
  built(x, y); const p = built.p; if (!p) return K.brick[3]; const b = p.b ?? base(p.x, p.y), up = (p.t === 'wall' && face ? p.y + p.d : y) - row - b, X = x - p.x, Y = y - p.y, fine = (noise(x * .3, row * .35) - .5) * .16, r = Math.floor(up / 8), u = x + (r & 1) * 7, br = ((up % 8) + 8) % 8 < 1 || ((u % 14) + 14) % 14 < 1 ? -.18 : (ih(Math.floor(u / 14), r) - .5) * .2;
  if (p.t === 'ruin') return pick(K.brick, .54 + br + fine);
  if (p.t === 'bar') { const c = K.bars[p.c], a = X / p.w; if (!face || up > p.h - 1) return light(c, 3, 2); if (Math.abs(a) > .95 || up > p.h - 3) return light(c, 4, 2); if (a > .42) return light(c, a < .47 ? 0 : 1, 2); return light(c, up / p.h + bay(x, row) * .16 > .62 ? 2 : 1, 2); }
  if (p.t === 'gable') {
    const top = p.h, wall = p.hut ? K.bark : p.log ? K.plank : p.moss ? K.ash : K.brick; if (!face && h - b < top - 4) return ih(x >> 3, 3) > .5 ? K.dead[1] : K.hole[0];
    if (!face || up > top) { const t = p.d - Math.abs(Y) + up * .4, q = Math.floor((x + 400) / 9), k = Math.floor(t / 9); if (p.hut && noise(x * .05 + p.id * 7, t * .06) + (noise(x * .2, t * .2) - .5) * .4 > (p.syla ? .5 : .6)) return pick(K.green, .5 + fine * 2 + (up < top + 3 ? -.2 : 0)); return pick(p.hut ? K.bark : p.moss ? K.moss : p.log ? K.plank : K.slate, .52 + (ih(q + (k & 1) * 7, k) - .5) * .34 + (((x + 400 + (k & 1) * 4) % 9) < 1 || ((t % 9) + 9) % 9 < 1.2 ? -.24 : 0) + fine + (up < top + 3 ? -.2 : 0)); }
    const door = Math.abs(X - p.door); if (door < 12 && up < 30) return door > 9.6 || up > 27.6 ? pick(K.plank, .8 + fine) : p.lit ? pick(K.plank, .4 + ((x % 5) < 1 ? -.2 : 0)) : K.hole[0];
    if (p.sign) { const a = Math.abs(X + 10), c = up - 34; if (a < 30 && c > -9 && c < 13) return a > 28 || c < -7 || c > 11 ? pick(K.plank, .5) : c % 5 < 1.6 && a < 22 && ih(x >> 2, c / 5 | 0) > .25 ? K.dead[1] : K.sand[6]; }
    for (const w of [-.62, -.05, .55]) { const a = X - w * p.w, c = up - 24; if (Math.abs(w * p.w - p.door) < 24 || Math.abs(a) > 8 || Math.abs(c) > 8) continue; return Math.abs(a) > 6.4 || Math.abs(c) > 6.4 || Math.abs(a) < .8 ? pick(K.plank, .72) : p.lit ? a < -1 && c > -4 && w > 0 ? K.sand[6] : light(K.lamp, c > 2 ? 2 : 1) : K.hole[1]; }
    if (p.hut) { if (up < 11) return pick(K.ash, .5 + (up % 6 < 1 || (x + (up > 6 ? 5 : 0)) % 11 < 1 ? -.2 : (ih(Math.floor((x + (up > 6 ? 5 : 0)) / 11), up > 6 ? 1 : 0) - .5) * .2) + fine); if (Math.abs(Math.abs(X) - p.w + 3) < 3 || up > top - 4) return pick(K.bark, .34 + fine); return pick(wall, .58 + (((x % 8) + 8) % 8 < 1 ? -.24 : (ih(Math.floor(x / 8), p.id) - .5) * .14) + fine * 1.4 - X / p.w * .06); }
    if (p.log) return pick(K.plank, .5 + (((up % 9) + 9) % 9 < 1.4 ? -.22 : 0) + fine * 1.6); return pick(wall, .56 + br + fine - X / p.w * .1 - (up < 6 ? .14 : 0) + (p.moss && noise(x * .06, up * .1) > .62 ? -.12 : 0));
  }
  // castle and citadel: the wall turns away from the light to the right
  const cit = p.t === 'tier' || p.t === 'spike', pal = cit ? K.dark : K.brick, a = X / p.w, v = .56 - (p.t === 'wall' ? 0 : a * .3) + br * (cit ? .8 : 1) + fine;
  if (!face) return pick(pal, (p.t === 'spike' ? .5 : .66) + fine + (li - .7) * .3);
  if (p.t === 'wall') { if (p.w < 40) return pick(pal, .44 + br + fine); if (Math.abs(X) < p.w && up > 60 && up < 63) return pick(pal, .3); return pick(pal, v); }
  if (p.t === 'keep') { if (Math.abs(X) < 3.4 && up > p.h * .5 && up < p.h * .5 + 22) return light(K.vio, 1); if (up > p.h - 16 && up < p.h - 12) return pick(pal, .28); return pick(pal, v); }
  if (p.t === 'spike') return Math.abs(X) < 2.6 && up > 72 && up < 98 ? light(K.vio, 2) : pick(pal, v + (up > p.h - 14 && up < p.h - 11 ? -.24 : 0));
  // the four storeys: edges of the eight sides, tall pointed windows, and violet cracks low down
  const low = [0, 100, 192, 278][p.n], H = p.h - low, c = up - low, side = Math.abs(a) < .41 ? 0 : 1; if (Math.abs(Math.abs(a) - .41) < .02) return pick(pal, a < 0 ? .84 : .6); if (c > H - 14 && c < H - 10 || c < 4) return pick(pal, .24);
  if (!p.n && Math.abs(X) < 30 && up < 74) { const w = up < 40 ? 26 : 26 * Math.sqrt(Math.max(0, 1 - ((up - 40) / 32) ** 2)), q = Math.abs(X); if (q < w) return q > w - 4 ? pick(pal, .8) : light(K.hole, clamp(Math.floor(6 - up / 13 + bay(x, row)), 1, 6)); }
  for (const w of p.n ? [0, -.68, .68] : [-.68, .68]) { const q = Math.abs(X - w * p.w) * (w ? 1.5 : 1), t = c - H * .28, T = H * .42; if (q < 9 && t > -4 && t < T + 6) { const e = t > T * .6 ? 6 * (1 - (t - T * .6) / (T * .4)) : 6; if (t > 0 && q < e) return light(K.vio, q < 1 ? 1 : t < T * .5 ? 3 : 2); return pick(pal, .82 - a * .2); } }
  const cr = Math.abs(noise(x * .045 + 31, up * .028 + 17) - .5); if (cr < .02 && up < 190 && noise(x * .02, up * .012 + 7) > .5) return light(K.vio, cr < .008 ? 3 : 1, 2); return pick(pal, v - side * .06);
}
// how high things can reach up here: this much land south of a square has to be looked at too
function tallest(X0, R0) { return X0 + CS > 3680 && X0 < 4120 && R0 < 2700 ? 500 : X0 + CS > 5400 && X0 < 6150 && R0 < 3600 && R0 > 2800 ? 370 : X0 < 2500 && R0 > 3000 ? 360 : 250; }
const MOVES = new Set([9]); // the pond
// ---------------------------------------------------------------- where you can walk
const BARRED = new Set([1, 2, 4, 9]);
function solid(x, y) {
  if (!WEST && x < 18 || x > WW - 18 || !NORTH && y < 1072 || !SOUTH && y > WH - 40) return true; const h = yOf(x, y); if (BARRED.has(heightAt.m)) return true;
  for (const [a, b] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) if (Math.abs(yOf(x + a, y + b) - h) > 7) return true; return false;
}
const barred = m => BARRED.has(m);
