// ================================================================ The land of The Vortex of Possibilities: four corners of land around a hole full of stars
// Everything here is pure calculation: ask heightAt(x, y) how high the land is and paint(...) what colour it has.
// Where there is no land, paint() answers 0 and the page shows the turning star sky (see things-vortex.js).
const K = {
  sand: R('#0e0b1c #1a1630 #2a2444 #3e365a #544a72 #6e628c #8c80a8'), road: R('#1e1a30 #342e4c #504868 #70688a #928aaa #b4aec8'), trail: R('#38302e #544a42 #746858 #948670 #b2a48c'),
  rock: R('#0e0b18 #1a1628 #2a253c #3e3752 #564e6c #746c8a #9890aa'), tan: R('#16121f #28223a #3e3650 #584e68 #766a82 #968a9c #b6aab6'), slate: R('#0b0d16 #151a26 #222a38 #32404c #465862 #60747a #84989a'),
  brick: R('#14121e #26222f #3c3745 #56505c #746e78 #969098'), vio: R('#2c0c58 #5a20b0 #9448f0 #c88cff #f0dcff'), hole: R('#05040c #0c0a1a #1c1236 #341a62 #6430a8 #a064ec #e0c4ff'),
  dead: R('#110e18 #221c28 #362e38 #4e444c #6a5e62'), cloth: R('#241c30 #40344c #625268 #887688 #aea0a8 #d4cac8'), ash: R('#151220 #252034 #38324a #4e4662 #685e7c #867c98 #aaa2b8'), clay: R('#1a2220 #2a3632 #3c4a42 #526254 #6c7c68 #8a9880 #aeb8a0'),
  grass: R('#33422f #51643f #768a54 #a4b276'), leaf: R('#17241c #263a28 #3a5236 #546e46 #748c5a #9aac78'), gold: R('#b87818 #ffc840 #fff0a0'), blue: R('#3878c8 #70b8f0 #c0e8ff #ffffff'), lamp: R('#8a3c14 #e08428 #ffc458 #fff0b4'), fire: R('#c04818 #f08828 #ffc850 #fff4c0'),
  snow: R('#4a466a #6c6a90 #9290b2 #b4b4ce #cfd0e2 #e4e6f0 #f8faff'), mud: R('#0f1518 #1a2424 #283430 #38463e #4c5a4e #626e60 #7e8876'), field: R('#17241e #26382a #38503a #4e6a4a #6a865c #8aa274 #b0c096'), teal: R('#06282e #0c5058 #189090 #40d8cc #b4fff0'),
  serp: R('#0e0a20 #1c1538 #302258 #4a347e #6a50a4 #9078c8 #c4b0ec'), water: R('#10181e #18262c #22363c #30484c #466062 #688280 #9cb0a8'), pool: R('#04040e #080a1e #101634 #1c2856 #304a88 #5c86c8 #c4e4ff'),
};
// ---------------------------------------------------------------- where everything is (positions follow the painted map)
const CAMP = { x: 1220, y: 4040 }, GATE = { x: 370, y: 4120 }, EYE = { x: 3293, y: 2670, a: 1590, b: 1560 }, POOLS = [[2570, 3560, 104, 46], [4640, 3480, 104, 46]], HILL = { x: 5584, y: 3590, sx: 235, sy: 112, h: 214 }, CITY = { x: 5720, y: 1820 };
// name, centre, size, arrival point
const PLACES = [
  ['The Margin of Error Marsh', 900, 3650, 900, 1406, 3700], ['The Branching Bifurcation Forests', 950, 1950, 900, 960, 2130], ['The Singularity of Convergent Paths', 3293, 2640, 480, 3293, 2800], ['The Quantum Superposition Pools', 2570, 3570, 330, 2570, 3650],
  ['The Least Squares Serpent', 3300, 3650, 420, 3200, 3975], ['The Monte Carlo Sim-City', 5690, 1950, 760, 5860, 2000], ['The Stable Deviation Fields', 5584, 3640, 760, 5584, 3800],
  ['The House Edge', 5780, 2290, 330, 5780, 2560],
];
// the place of the guardian: the square of the Sim-City is a gaming table. tableE: 1 at the edge of the table
const TABLE9 = { x: 5780, y: 2290, a: 290, b: 190 }, FELT = R('#07211f #0b2f2a #104038 #175249 #206859 #2f8470'), RED9 = R('#2c1018 #471826 #652236 #843048'), BLACK9 = R('#0a0910 #14121c #201d2a #2e2a3a'), RAIL9 = R('#170e10 #2a1916 #43281e #5f3c28 #805636'), GOLD9 = R('#3c2410 #7a5018 #b87818 #ffc840 #fff0a0');
const tableE = (x, y) => Math.abs(x - TABLE9.x) > 640 || Math.abs(y - TABLE9.y) > 420 ? 9 : Math.hypot((x - TABLE9.x) / TABLE9.a, (y - TABLE9.y) / TABLE9.b);
// The square of the gaming table lies on one line with the cathedral: a road comes up from the south to its way in and another one runs all around it.
// ROAD is the old road first, because chance has placed the houses around that one; further down it becomes the new one
const RING9 = { x: 5780, y: 2295, a: 440, b: 305 }, ROAD9 = lines([Array.from({ length: 49 }, (_, i) => [RING9.x + Math.cos(i / 48 * TAU) * RING9.a, RING9.y + Math.sin(i / 48 * TAU) * RING9.b, 20]), curve([[5584, 2960, 20], [5600, 2860, 22], [5700, 2740, 24], [5780, 2640, 28], [5780, 2520, 34]]), curve([[5410, 2450, 22], [5270, 2400, 24], [5180, 2270, 24], [5060, 2080, 26], [4980, 1960, 26]]), curve([[6155, 2445, 20], [6290, 2440, 20], [6392, 2396, 18]])]);
let ROAD = lines([curve([[5584, 2960, 20], [5400, 2720, 22], [5306, 2475, 30], [5480, 2360, 26], [5696, 2300, 60], [5960, 2330, 24], [6230, 2430, 20]]), curve([[5306, 2475, 24], [5180, 2270, 24], [5060, 2080, 26], [4980, 1960, 26]]), curve([[5696, 2300, 30], [5690, 2140, 24], [5672, 2000, 24]])]);
const TRAIL = lines([
  [[380, 4190, 19], [600, 4225, 18], [851, 4225, 18], [1250, 4130, 17], [1630, 4150, 18], [1590, 3860, 16], [1406, 3645, 18], [1000, 3650, 16], [574, 3575, 18], [740, 3300, 16], [1148, 3150, 18], [750, 3050, 16], [350, 3115, 18]], [[1148, 3150, 17], [1080, 2800, 16], [931, 2515, 18], [1130, 2160, 17], [930, 1830, 16], [1240, 1450, 17], [1640, 1560, 18], [1960, 1500, 18]], [[1406, 3645, 18], [1640, 3560, 18], [1860, 3600, 24]], [[931, 2515, 17], [1320, 2380, 16], [1740, 2440, 20]],
  [[930, 1830, 15], [560, 1640, 15], [330, 2020, 15], [470, 2460, 15], [931, 2515, 16]], [[4900, 3890, 24], [5250, 3890, 18], [5584, 3870, 18], [5950, 3800, 17], [6120, 3500, 16], [5880, 3240, 17], [5584, 3235, 18], [5584, 2960, 19]], [[5950, 3800, 15], [6200, 4080, 15], [5800, 4260, 15], [5250, 3890, 15]], [[5584, 3235, 15], [5150, 3330, 15], [5100, 3640, 15], [5250, 3890, 15]], [[1630, 4150, 15], [2000, 4330, 14], [2280, 4380, 14]],
].map(curve));
// the floating paths: they lead round and round into the light
const WAYS = [
  [[1700, 3570, 60], [1880, 3600, 56], [2092, 3680, 58], [2350, 3850, 46], [2760, 3965, 46], [3267, 3990, 66], [3800, 3940, 46], [4363, 3800, 62], [4680, 3830, 50], [4990, 3900, 60]],
  [[5080, 2100, 60], [4900, 1880, 50], [4712, 1665, 62], [4250, 1430, 46], [3643, 1385, 64], [3100, 1470, 46], [2660, 1780, 62], [2420, 2130, 46], [2422, 2545, 62], [2700, 2960, 46], [3168, 3135, 62], [3600, 3070, 46], [3828, 2835, 60], [3800, 2510, 42], [3480, 2330, 42], [3090, 2400, 42], [2960, 2620, 44], [3080, 2760, 50], [3293, 2745, 60]],
  [[2350, 3850, 34], [2480, 3720, 34], [2570, 3620, 40]], [[4363, 3800, 34], [4560, 3680, 34], [4640, 3540, 40]], [[1700, 2440, 50], [2060, 2470, 34], [2422, 2545, 40]], [[1850, 1500, 50], [2250, 1580, 34], [2660, 1780, 40]], [[3643, 1385, 36], [3570, 1620, 32], [3400, 1850, 40]], [[3828, 2835, 36], [4080, 2680, 32], [4270, 2520, 40]], [[2422, 2545, 36], [2260, 2790, 32], [2070, 2960, 40]],
].map(curve), WAY = lines(WAYS);
// one of them is only there while somebody walks on it: the way to the northern island (Stoxel 15). Nothing is drawn there, its stones come flying (see places-vortex2.js)
const MAYBE = WAYS[6], MAYBES = lines([MAYBE]), WAYB = lines(WAYS.filter(w => w !== MAYBE)), HOVER = { m: 23, h: 12 };
// islands: centre, half width, half depth
const ISLE = [[3293, 2715, 190, 118], ...POOLS.map(p => [p[0], p[1] + 6, 228, 142]), [3380, 1900, 200, 118], [4330, 2470, 205, 124], [2010, 3000, 190, 112]];
// The Least Squares Serpent, from the neck to the tip of the tail
const SNAKE = (() => { const o = curve([[3010, 3745, 40], [3040, 3600, 45], [3150, 3490, 48], [3300, 3450, 50], [3470, 3520, 54], [3650, 3680, 56], [3900, 3760, 56], [4130, 3680, 54], [4140, 3530, 50], [3950, 3440, 46], [3760, 3350, 42], [3790, 3215, 36], [4020, 3170, 30], [4260, 3240, 22], [4460, 3230, 13], [4620, 3120, 3]]), l = []; let s = 0; for (let i = 0; i < o.length - 1; i++) { const n = Math.hypot(o[i + 1][0] - o[i][0], o[i + 1][1] - o[i][1]); l.push([o[i], o[i + 1], s, n]); s += n; } return l; })(), SNAKES = index(SNAKE, ([p, q]) => [Math.min(p[0], q[0]) - 70, Math.min(p[1], q[1]) - 70, Math.max(p[0], q[0]) + 70, Math.max(p[1], q[1]) + 70]);
// distance from the middle of its body as a share of its thickness; .s = way along the body, .w = thickness, .q = which side
function snake(x, y) { let b = 9; for (const [p, q, s, n] of at(SNAKES, x, y)) { const dx = q[0] - p[0], dy = q[1] - p[1], t = clamp(((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy), 0, 1), w = lerp(p[2], q[2], t), d = Math.hypot(x - p[0] - dx * t, (y - p[1] - dy * t) * 1.15) / w; if (d < b) { b = d; snake.s = s + n * t; snake.w = w; snake.q = Math.sign((x - p[0]) * dy - (y - p[1]) * dx); } } return b; }
const CHASM = lines([[[5000, 2720, 0], [5160, 2800, 12], [5330, 2960, 0]], [[6400, 2700, 0], [6180, 2760, 14], [5980, 2690, 0]], [[1500, 2900, 0], [1380, 2960, 12], [1300, 2860, 0]], [[700, 2820, 0], [500, 2760, 13], [300, 2850, 0]]].map(curve)), RIVER = lines([]);
// 0 marsh, 1 white forest, 2 city, 3 green fields: which corner of the land this is
const corner = (x, y) => { const j = (noise(x * .006, y * .008) - .5) * 260 + (noise(x * .04, y * .05) - .5) * 50 + (bay(x, y) - .5) * 24; return x < EYE.x ? y + j > 2870 ? 0 : 1 : y + j > 2990 ? 3 : 2; };
// ---------------------------------------------------------------- places of the Stoxels, added later. PLACED9: everything that chance has put somewhere stands already, so that nothing else moves because of them
let PLACED9 = false; const oval = (o, x, y) => Math.hypot((x - o[0]) / o[2], (y - o[1]) / o[3]), least = (l, x, y) => { let b = 9; for (const o of l) { const e = oval(o, x, y); if (e < b) b = e; } return b; };
// the marsh: lakes, boardwalks (BOARDS), wooden decks and giant lily pads that carry a traveller
const LAKES = [[851, 4005, 262, 116], [905, 3800, 130, 96], [1660, 4010, 235, 122], [1330, 3470, 215, 116], [545, 3440, 212, 92], [1282, 3078, 134, 82], [330, 3030, 205, 88]], DECKS = [[851, 3985, 80, 54], [1722, 4020, 86, 54], [1330, 3475, 104, 64], [515, 3546, 78, 28], [1250, 3142, 80, 44], [350, 3112, 66, 34]];
const PADS = [[862, 3926, 32, 24], [890, 3888, 33, 24], [866, 3849, 34, 24], [896, 3811, 33, 24], [924, 3774, 34, 24], [946, 3736, 32, 24], [962, 3706, 30, 22]];
const BOARDS = lines([[[851, 4225, 15], [851, 4100, 14], [851, 3995, 14]], [[1615, 4020, 15], [1720, 4020, 14]], [[1620, 4085, 10], [1505, 4098, 10]], [[1595, 3925, 10], [1500, 3950, 10]], [[1722, 4015, 10], [1762, 3935, 10]], [[1722, 4020, 10], [1838, 4062, 10]], [[1395, 3650, 14], [1352, 3550, 14], [1330, 3480, 14]], [[580, 3575, 14], [515, 3550, 14]], [[1148, 3150, 15], [1250, 3150, 15]], [[350, 3115, 16], [480, 3015, 14], [525, 2900, 14], [525, 2760, 14], [490, 2600, 14], [470, 2460, 15]], [[931, 2515, 15], [810, 2410, 14], [715, 2285, 15]], [[330, 2020, 14], [400, 2095, 14], [470, 2130, 14]]].map(curve));
const lakeE = (x, y) => y < 2900 || x > 1960 ? 9 : least(LAKES, x, y) + (noise(x * .03, y * .04) - .5) * .2;
// the clearing of the Great Fork: a frozen pond. Cracks run out from the old tree, and every one of them splits in two (x, y to x, y, how often split already)
const GROVE = { x: 700, y: 2150, a: 270, b: 165 }, FORK = { x: 700, y: 2046 }, groveE = (x, y) => Math.hypot((x - GROVE.x) / GROVE.a, (y - GROVE.y) / GROVE.b), ICE = R('#141a38 #223058 #34487c #4c68a0 #6c8cc0 #94b4dc #c8e0f4');
const RIFTS = (() => { const r = rng(611), o = [], go = (x, y, a, l, n) => { const m = [x + Math.sin(a + .14) * l * .5, y + Math.cos(a + .14) * l * .36], X = x + Math.sin(a) * l, Y = y + Math.cos(a) * l * .72; o.push([x, y, ...m, n], [...m, X, Y, n]); if (n < 5) { const q = .34 + r() * .2; go(X, Y, a - q, l * (.8 + r() * .1), n + 1); go(X, Y, a + q, l * (.8 + r() * .1), n + 1); } }; go(FORK.x - 4, FORK.y + 8, 0, 58, 0); go(FORK.x - 10, FORK.y + 6, -1.25, 50, 1); go(FORK.x + 6, FORK.y + 6, 1.25, 50, 1); return o.filter(s => groveE(s[2], s[3]) < .9); })(), RIFTL = lines(RIFTS.map(([a, b, c, d, n]) => [[a, b, 2.6 - n * .36], [c, d, 2.6 - n * .36]]));
// the serpent: a way over its back to an island in the middle of its coil, and a ledge in front of its head
const COIL = { x: 3915, y: 3590 }, MUZZLE = { x: 2997, y: 3900 }, LEDGE = lines([[[3885, 3960, 38], [3900, 3850, 32], [3905, 3755, 26]], [[3905, 3755, 26], [3912, 3620, 34]], [[2997, 3965, 50], [2997, 3925, 50]]].map(curve)), STAGE = { x: 4480, y: 1545, a: 98, b: 62 }, LONG = { x: 2660, y: 1754, a: 172, b: 112 }, CROSS17 = { x: 2422, y: 2545, a: 180, b: 118 }, WISH18 = { x: 3168, y: 3182, a: 214, b: 142 }, YEAR19 = { x: 3836, y: 2830, a: 218, b: 146 }, ISLE9 = [[COIL.x, COIL.y, 118, 84], [MUZZLE.x, MUZZLE.y + 28, 88, 54], [STAGE.x, STAGE.y, 158, 104], [LONG.x, LONG.y, LONG.a, LONG.b], ...[CROSS17, WISH18, YEAR19].map(o => [o.x, o.y, o.a, o.b])];
const edgeGlow = (x, y) => smooth01(-150, -20, edge(x, y)), rot = (x, y) => { const c = lineD(CHASM, x, y); return Math.max(c < 80 ? .7 * (1 - Math.max(0, c) / 80) : 0, .62 * edgeGlow(x, y)); };
// ---------------------------------------------------------------- where the land ends (negative: on land, positive: in the void)
const DEB = (() => { const r = rng(4141), o = []; for (let t = 0; t < 1400 && o.length < 88; t++) { const x = 1700 + r() * 3200, y = 1130 + r() * 3200, w = 9 + r() * r() * 40; if (Math.hypot((x - EYE.x) / EYE.a, (y - EYE.y) / EYE.b) > .95 || Math.hypot(x - EYE.x, y - EYE.y) < 330 || lineD(WAY, x, y) < w + 60 || ISLE.some(i => Math.hypot((x - i[0]) / (i[2] + w + 50), (y - i[1]) / (i[3] + w + 60)) < 1) || SNAKE.some(([p]) => Math.hypot(p[0] - x, p[1] - y) < p[2] + w + 60) || o.some(c => Math.hypot(c[0] - x, c[1] - y) < c[2] + w + 60)) continue; o.push([x, y, w, w * .6, r() * 40 - 18]); } return o.filter(d => lineD(LEDGE, d[0], d[1]) > d[2] + 20 && ISLE9.every(i => Math.hypot((d[0] - i[0]) / (i[2] + d[2] + 20), (d[1] - i[1]) / (i[3] + d[2] + 30)) > 1)); })(), DEBI = index(DEB, d => [d[0] - 60, d[1] - 60, d[0] + 60, d[1] + 60]);
const EM = 4096, ex = new Float64Array(EM).fill(-1), ev = new Float32Array(EM), ek = new Uint8Array(EM); // the last answers, because the same spot is asked for many times
function edge(x, y) { const key = y * 8192 + x, q = (y * 67 + x) & EM - 1; if (ex[q] === key) { edge.k = ek[q]; return ev[q]; } const e = edgeRaw(x, y); ex[q] = key; ev[q] = e; ek[q] = edge.k; return e; }
function edgeRaw(x, y) {
  const dx = x - EYE.x, dy = y - EYE.y, E = Math.hypot(dx / EYE.a, dy / EYE.b) || .01, ux = dx / E / EYE.a, uy = dy / E / EYE.b, small = noise(x * .035, y * .045) - .5; let e = (1 - E) * 1500 + (noise(ux * 5 + 20, uy * 5 + 20) - .5) * 300 + (noise(ux * 17 + 40, uy * 17 + 40) - .5) * 90 + small * 26;
  e = Math.max(e, 1104 - y + (noise(x * .011, 3) - .5) * 90 + small * 24); edge.k = 0;
  const w = lineD(PLACED9 ? WAYB : WAY, x, y) + small * 24 + (noise(x * .11, y * .13) - .5) * 9; if (w < e) { e = w; edge.k = 1; } if (PLACED9 && y > 3500 && y < 4050) { const w = lineD(LEDGE, x, y) + small * 20 + (noise(x * .11, y * .13) - .5) * 9; if (w < e) { e = w; edge.k = 1; } }
  for (const i of PLACED9 ? ISLES : ISLE) { const X = (x - i[0]) / i[2], Y = (y - i[1]) / i[3]; if (X * X + Y * Y < 1.6) { const v = (Math.hypot(X, Y) - 1) * i[3] + small * 28; if (v < e) { e = v; edge.k = 1; } } }
  return e;
}
// ---------------------------------------------------------------- buildings of the Sim-City: spire (steep pyramid roof), gable, dome. Their places are drawn by chance, as in a Monte Carlo test
const PARTS = [], part = (t, x, y, o) => PARTS.push({ t, x, y, id: PARTS.length, ...o });
part('gable', 5780, 1850, { w: 82, d: 44, h: 96, g: .8, ridge: 'y', big: 1 }); part('spire', 5780, 1800, { w: 46, d: 36, h: 212, sp: 138, tower: 3 });
for (const [x, y, w, h, sp] of [[5548, 1850, 32, 168, 112], [6022, 1862, 32, 156, 108], [5392, 1960, 25, 118, 84], [6196, 1990, 25, 112, 80], [5672, 1890, 17, 126, 64], [5888, 1890, 17, 126, 64], [5270, 1800, 24, 132, 82], [6310, 1830, 26, 142, 88]]) part('spire', x, y, { w, d: Math.round(w * .84), h, sp, tower: w > 28 ? 2 : 1 });
{ const r = rng(1777); for (let t = 0; t < 900 && PARTS.length < 58; t++) { const x = 4980 + r() * 1560, y = 1200 + r() * 1230, w = 22 + r() * 16 | 0, k = Math.max(0, 1 - Math.hypot((x - CITY.x) / 900, (y - CITY.y) / 760)); if (edge(x, y) > -w - 34 || lineD(ROAD, x, y) < w + 26 || lineD(TRAIL, x, y) < w + 26 || Math.hypot((x - 5696) / 250, (y - 2320) / 130) < 1 || y > 1900 && y < 2130 && Math.abs(x - 5690) < 170 || PARTS.some(p => Math.abs(p.x - x) < p.w + w + 18 && Math.abs(p.y - y) < p.d + 46 + (p.y > y ? p.h * .3 : 0))) continue; const q = r(); part(q < .42 ? 'spire' : q < .8 ? 'gable' : 'dome', x | 0, y | 0, { w, d: w * .8 | 0, h: 34 + k * 74 * r() + r() * 22, sp: 34 + r() * 40, g: .9, ridge: r() < .4 ? 'x' : 'y', tower: 1, door: (r() - .5) * 18 }); } }
for (const [x, y] of [[1500, 4020], [420, 2700], [1560, 1900], [5200, 3150], [6300, 3050], [5950, 4100], [760, 1350], [300, 3420]]) part('ruin', x, y, { w: 48, d: 34, h: 30, door: ih(x, 3) * 36 - 18 });
// three houses make room for the gaming table. They are moved afterwards, so that all the others stay where chance has put them
// and now the houses stand around the square instead of in it
for (const [i, x, y] of [[46, 5268, 2054], [21, 5556, 2672], [19, 5322, 2566], [55, 6238, 2566], [34, 6006, 2672], [33, 6330, 2540], [35, 6092, 1925], [28, 5468, 1925], [31, 6404, 2196]]) Object.assign(PARTS[i], { x, y });
const BUILT = index(PARTS, p => [p.x - p.w - 12, p.y - p.d - 12, p.x + p.w + 12, p.y + p.d + 12]);
function built(x, y) {
  let h = 0; built.p = null;
  for (const p of at(BUILT, x, y)) {
    const X = x - p.x, Y = y - p.y, ax = Math.abs(X), ay = Math.abs(Y); let v = p.h; if (ax > p.w || ay > p.d) continue;
    if (p.t === 'ruin') { if ((ax < p.w - 7 && ay < p.d - 6) || Y > 0 && Math.abs(X - p.door) < 12) continue; v = p.h * (1.25 - Math.max(0, noise(x * .04 + p.id * 5, y * .04) - .35) * 3) + (ih(Math.floor(x / 7), p.id) > .5 ? 5 : 0); if (v < 5) continue; }
    else if (p.t === 'gable') v += p.ridge === 'x' ? (p.d - ay) * p.g : (p.w - ax) * p.g; else if (p.t === 'spire') v += (1 - Math.max(ax / p.w, ay / p.d)) ** 1.15 * p.sp; else { const d = Math.hypot(ax / p.w, ay / p.d); if (d > 1) continue; v += Math.sqrt(1 - d * d) * p.w * .9 + (d < .1 ? 12 : 0); }
    if (v > h) { h = v; built.p = p; }
  }
  return h;
}
// ---------------------------------------------------------------- the shape of the land
const HILLS = [[HILL.x, HILL.y, HILL.sx, HILL.sy, HILL.h], [5060, 3480, 90, 80, 62], [6330, 3300, 120, 90, 92], [6380, 3760, 90, 80, 66], [5560, 4200, 190, 66, 48], [6100, 4330, 90, 60, 56], [5080, 4170, 110, 70, 70], [5900, 3000, 130, 60, 40]], HILLI = index(HILLS, h => [h[0] - h[2] * 3.4, h[1] - h[3] * 3.4, h[0] + h[2] * 3.4, h[1] + h[3] * 3.4]);
const bells = (x, y) => { let v = 0; for (const h of at(HILLI, x, y)) v += bump(x, y, h[0], h[1], h[2], h[3]) * h[4]; if (!PLACED9) return v; if (x < 6000) return Math.min(v, SUMMIT); return v * level9(x, y); };
// ---------------------------------------------------------------- the fields around the big hill: fieldE counts in standard deviations. 1: edge of the wheat, 2: edge of the lavender. The top is cut off flat for the mill
const SUMMIT = 196, WHEAT = R('#4a3a18 #74591f #a07e30 #c8a448 #e4c86c #f6e69c'), LAVEND = R('#221a38 #3a2c5c #574482 #7a64aa #a28ccc #cabaec'), fieldE = (x, y) => Math.hypot((x - HILL.x) / HILL.sx, (y - HILL.y) / HILL.sy);
const PATH9 = lines([[[5584, 3872, 15], [5650, 3800, 14], [5532, 3716, 13], [5584, 3628, 14]], [[5584, 3560, 12], [5630, 3470, 12], [5560, 3380, 12], [5584, 3240, 15]], [[5584, 3872, 15], [5600, 3930, 15], [5640, 3990, 24]]].map(curve)), FOLD = { x: 5610, y: 3995, a: 262, b: 100 };
// ---------------------------------------------------------------- the way out to world 5: a piece of the Rift has broken through the meadow. A table mountain with a cleft, and sand that blows out of it
const EXIT5 = { x: 6440, y: 3378 }, RIFTC = { strata: R('#7a4428 #a8683a #c88a4e #dcaa68 #b87642 #95562e #cc9458 #e8c48c #a4623a #c48650'), dark: R('#26161c #44282a #6a4236 #946246'), sand: R('#5e3e26 #8a6238 #b4884c #d2aa66 #e6c888 #f4deaa') };
const level9 = (x, y) => smooth01(1, 1.7, Math.hypot((x - 6350) / 270, (y - 3470) / 120)), DUST9 = lines([curve([[6134, 3512, 20], [6220, 3518, 30], [6330, 3512, 40], [6440, 3486, 66]]), [[6440, 3486, 44], [6440, 3380, 30]]]);
function mesa9(x, y) { if (x < 6250 || y < 3290 || y > 3480) return 0; const X = Math.abs(x - EXIT5.x); if (X < 27 + (noise(3, y * .07) - .5) * 7 && y > EXIT5.y) return 0; const E = Math.cbrt((X / 152) ** 3 + (Math.abs(y - 3394) / 64) ** 3) + (noise(x * .035, y * .045) - .5) * .34; return E > 1 ? 0 : 74 + (E < .8 ? 22 : 0) + (E < .55 ? 18 : 0) + (noise(x * .06, y * .07) - .5) * 5; }
const ISLES = [...ISLE, ...ISLE9], QUIET = [[370, 4160, 150, 230], [CAMP.x, CAMP.y, 60, 130], [CITY.x, CITY.y + 40, 640, 760], [HILL.x, HILL.y, 560, 700], ...PARTS.filter(p => p.t === 'ruin' || Math.hypot(p.x - CITY.x, p.y - CITY.y) > 500).map(p => [p.x, p.y, 74, 130])], QUIETS = index(QUIET, q => [q[0] - q[3], q[1] - q[3], q[0] + q[3], q[1] + q[3]]);
const calm = (x, y) => { let k = Math.min(smooth01(16, 110, lineD(ROAD, x, y)), smooth01(12, 90, lineD(TRAIL, x, y)), smooth01(10, 80, lineD(CHASM, x, y)), smooth01(-20, -120, edge(x, y))); if (PLACED9 && x < 1900) k = Math.min(k, smooth01(12, 70, lineD(BOARDS, x, y)), smooth01(1, 1.5, groveE(x, y))); if (PLACED9 && x > 4900) k = Math.min(k, smooth01(1.25, 1.9, tableE(x, y)), x > 6000 ? level9(x, y) : 1); for (const q of at(QUIETS, x, y)) k = Math.min(k, smooth01(q[2], q[3], Math.hypot(x - q[0], (y - q[1]) * 1.3))); return k; };
// boulders on land
const CRAG = (() => { const r = rng(9292), o = []; for (let t = 0; t < 1500 && o.length < 58; t++) { const x = 100 + r() * 6400, y = 1230 + r() * 3130, w = 18 + r() * r() * 52; if (calm(x, y) < .95 || lineD(TRAIL, x, y) < w + 30 || lineD(ROAD, x, y) < w + 40 || edge(x, y) > -w - 60 || bells(x, y) > 6 || ISLE.some(i => Math.hypot(i[0] - x, i[1] - y) < 330) || PARTS.some(p => Math.hypot(p.x - x, p.y - y) < 90 + w) || o.some(c => Math.hypot(c[0] - x, c[1] - y) < c[2] + w + 40)) continue; o.push([x, y, w, w * (.55 + r() * .25), 16 + w * (.5 + r() * .6)]); } return o.filter(c => tableE(c[0], c[1]) > 1.8 && lineD(ROAD9, c[0], c[1]) > c[2] + 60 && groveE(c[0], c[1]) > 1.6 && lakeE(c[0], c[1]) > 1.35 && lineD(BOARDS, c[0], c[1]) > c[2] + 10); })(), CRAGI = index(CRAG, c => [c[0] - c[2] * 1.4, c[1] - c[3] * 1.4, c[0] + c[2] * 1.4, c[1] + c[3] * 1.4]);
PLACED9 = true; ROAD = ROAD9; ex.fill(-1); // from here on the later places count as well
const wet = (x, y) => noise(x * .0052 + 60, y * .0088 + 14) * .72 + noise(x * .02 + 5, y * .032) * .28;
const DEEP = -70, FAR = 1010;
function heightAt(x, y) {
  if (y < FAR) { heightAt.m = 1; return DEEP; }
  const sn = snake(x, y); if (sn < 1) { const v = -34 + Math.sqrt(1 - sn * sn) * snake.w * 1.1; if (v >= 12 || !(edge(x, y) < 0 && edge.k)) { heightAt.m = 6; return v; } }
  const e = edge(x, y), way = edge.k; let m = 0, h;
  if (e > 0) { for (const d of at(DEBI, x, y)) { const E = Math.hypot((x - d[0]) / d[2], (y - d[1]) / d[3]) + (noise(x * .06, y * .08) - .5) * .5; if (E < 1) { heightAt.m = 7; return d[4] + 5 * Math.sqrt(1 - E); } } heightAt.m = x > 3320 && x < 3720 && y > 1380 && y < 1870 && lineD(MAYBES, x, y) < 0 ? HOVER.m : 1; return DEEP; }
  const cm = calm(x, y); h = 12;
  if (way) { for (const p of POOLS) { const E = Math.hypot((x - p[0]) / p[2], (y - p[1]) / p[3]) + (noise(x * .02, y * .03) - .5) * .16; if (E < 1) { heightAt.m = 9; return 6; } if (E < 1.22) { h = 12 + 7 * Math.sin((E - 1) / .22 * Math.PI); m = 14; } } }
  else {
    if (x < 1960) { // the places of the Stoxels: 19 planks, 20 a lily pad, 22 ice
      const L = lakeE(x, y), b = lineD(BOARDS, x, y), deck = y > 2900 && least(DECKS, x, y) < 1;
      if (L < 1.07) { if (b < 0 || deck) { heightAt.m = 19; return 12; } if (least(PADS, x, y) < 1) { heightAt.m = 20; return 10; } if (lineD(TRAIL, x, y) > 2) { heightAt.m = L < 1 ? 9 : 18; return L < 1 ? 5 : 9; } }
      else if (deck || b < 0 && lineD(CHASM, x, y) < 30) { heightAt.m = 19; return 12; } if (groveE(x, y) + (noise(x * .03, y * .04) - .5) * .12 < .95) { heightAt.m = 22; return 12; }
    }
    h = 12 + (fbm(x * .0026, y * .0036) * 30 - 8) * cm; const c = corner(x, y);
    // soft steps in the forest and around the city
    if (cm > 0 && (c === 1 || c === 2)) { const k = smooth01(.51, .6, fbm(x * .0022 + 150, y * .0034 + 50)); h += 24 * k * cm; }
    // the marsh: flat, with shallow dark water between the paths
    if (x < EYE.x) { const mk = smooth01(2820, 2960, y); h = lerp(h, 12, mk); if (y + (noise(x * .016, 9) - .5) * 110 > 2925 && c === 0) { const w = wet(x, y) - (1 - smooth01(.1, .8, cm)) * .5; if (cm < .12) h = 12; else if (w > .52) { h = 5; m = 9; } else if (w > .485) { h = 9; m = 18; } } }
    else h += bells(x, y);
    for (const c of at(CRAGI, x, y)) { const E = Math.hypot((x - c[0]) / c[2], (y - c[1]) / c[3]) + (noise(x * .05, y * .06) - .5) * .4; if (E < 1) { h += c[4] * Math.sqrt(1 - E * E) * (.75 + noise(x * .06 + 5, y * .08) * .5); m = 2; } }
    const cd = lineD(CHASM, x, y); if (cd < 14) { const q = cd + (noise(x * .045, y * .06) - .5) * 24; if (q < 0) { heightAt.m = 1; return DEEP; } }
    const bh = built(x, y); if (bh > 4) { h = 12 + bh; m = 4; } if (x > 6250) { const t = mesa9(x, y); if (t) { h = 12 + t; m = 21; } }
  }
  heightAt.m = m; return h;
}
// ---------------------------------------------------------------- colouring
// marsh water, and the black pools in which the stars are reflected
function moving(x, y, t) {
  if (y > 3400 && x > 2300 && y < 3700) { const p = x < 3500 ? POOLS[0] : POOLS[1], d = Math.hypot((x - p[0]) / p[2], (y - p[1]) / p[3]), v = .5 + .5 * Math.sin(d * 15 - t * 1.7), k = clamp(Math.floor((v * v * .5 * (1.1 - d * .6) + (noise(x * .03 + t * .1, y * .08) - .5) * .3 + .1 + bay(x, y) * .1) * 7), 0, 6); moving.k = k > 3 || ih(x >> 1, y >> 1) > .992 ? 6 : 0; return K.pool[moving.k && k < 4 ? 6 : k]; }
  moving.k = 0; const n = noise(x * .02 + t * .06, y * .085 - t * .04); return K.water[clamp(Math.floor((n * .72 + .02 + bay(x, y) * .12) * 7), 0, 6)];
}
const zone = (x, y) => edgeGlow(x, y) > .8 ? 1 : corner(x, y) === 3 || corner(x, y) === 0 ? 2 : 0, meadow = (x, y) => corner(x, y) === 3 ? .6 : corner(x, y) === 0 ? .5 : 0;
const arch = (u, v, w, h) => v > 0 && Math.abs(u) < (v < h ? w : w * (1 - ((v - h) / (w * 1.7)) ** 1.6));
// the gaming table: wooden rail, 37 fields like on a roulette wheel (one of them is the zero, that one belongs to the house), green cloth in the middle
const DIG9 = [[7, 5, 5, 5, 7], [2, 6, 2, 2, 7], [7, 1, 7, 4, 7], [7, 1, 3, 1, 7], [5, 5, 7, 1, 1], [7, 4, 7, 1, 7], [7, 4, 7, 5, 7], [7, 1, 2, 2, 2], [7, 5, 7, 5, 7], [7, 5, 7, 1, 7]], WHEEL9 = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
// the four suits of the cards, painted on the cloth; u and v go from -1 to 1
const suit9 = { spade: (u, v) => Math.hypot(u - .42, v + .2) < .46 || Math.hypot(u + .42, v + .2) < .46 || v > -.2 && Math.abs(u) < (1 - v) * .74 || v < -.3 && v > -1 && Math.abs(u) < .1 + (-v - .3) * .4, heart: (u, v) => Math.hypot(u - .42, v - .35) < .47 || Math.hypot(u + .42, v - .35) < .47 || v < .35 && Math.abs(u) < (v + 1) * .66, diamond: (u, v) => Math.abs(u) / .72 + Math.abs(v) < 1, club: (u, v) => Math.hypot(u, v - .5) < .43 || Math.hypot(u - .48, v + .12) < .43 || Math.hypot(u + .48, v + .12) < .43 || Math.hypot(u, v) < .3 || v < -.2 && v > -1 && Math.abs(u) < .1 + (-v - .2) * .36 };
const SUITS9 = [['spade', -172, 6], ['heart', 172, 6], ['diamond', -108, 96], ['club', 108, 96]];
function paintTable(x, y, E, fine, pick) {
  const X = (x - TABLE9.x) / TABLE9.a, Y = (y - TABLE9.y) / TABLE9.b, g = (Math.atan2(X, -Y) / TAU + 1 + .5 / 37) % 1 * 37, n = Math.floor(g), grain = (noise(g * 6, E * 40) - .5) * .3;
  if (E > 1.03) return pick(RAIL9, .5 - Y * .12 + grain + fine + (E > 1.075 ? -.25 : E < 1.045 ? .18 : 0)); if (E > 1.005 || Math.abs(E - .83) < .009) return pick(GOLD9, .56 - Y * .16 + fine * 1.4);
  if (E > .83) {
    const a = (n / 37) * TAU, side = Math.abs(g - n - .5), len = Math.hypot(Math.cos(a) * TABLE9.a, Math.sin(a) * TABLE9.b) * TAU / 37 * .92; if ((.5 - side) * len < 1) return GOLD9[2];
    if (SYMBOLS) { const t = String(WHEEL9[n]), u = Math.floor(x - TABLE9.x - Math.sin(a) * TABLE9.a * .917 + t.length * 4 - 1), v = Math.floor(y - TABLE9.y + Math.cos(a) * TABLE9.b * .917 + 5); if (u >= 0 && v >= 0 && v < 10 && u < t.length * 8 && u % 8 < 6 && DIG9[+t[u >> 3]][v >> 1] >> 2 - (u % 8 >> 1) & 1) return K.cloth[5]; }
    return pick(n ? n & 1 ? RED9 : BLACK9 : FELT.slice(2), .5 + fine * 1.6 - Y * .1);
  }
  for (const [k, i, j] of SUITS9) { const u = (x - TABLE9.x - i) / 23, v = (TABLE9.y + j - y) / 19; if (Math.abs(u) < 1.1 && Math.abs(v) < 1.1 && suit9[k](u, v)) return pick(GOLD9, .46 + fine * 1.5); }
  if (Math.abs(E - .77) < .005 || Math.abs(E - .33) < .008) return pick(GOLD9, .42 + fine); return pick(FELT, .5 + fine * 1.5 + (noise(x * .02, y * .03) - .5) * .22 - (E - .4) * .22 + (((x + y) & 3) === 0 ? .05 : 0));
}
// the floors of the last three places: fields to walk on (17), a dark stage (18), and a ring with one narrow field for every day of the year, in the colours of the seasons (19)
const YEARC = [R('#26406c #3a62a0 #5a8cd0 #94bcec'), R('#24502c #3c7a3c #62a650 #98d078'), R('#7a5414 #b4821c #e4b032 #fcdc78'), R('#6c2816 #a04424 #d06c34 #f09c58')];
function paintRound(x, y, p, fine, pick, light) {
  let o = CROSS17, e = oval([o.x, o.y, o.a, o.b], x, y); if (e < .9) { if (e > .87) return pick(GOLD9, .6 + fine); const u = x - o.x + 1407, v = y - o.y + 904, a = Math.floor(u / 14), b = Math.floor(v / 9); if (u % 14 < 1 || v % 9 < 1) return K.teal[0]; return pick(K.slate, ((a + b) & 1 ? .5 : .36) + (ih(a, b) - .5) * .12 + fine); }
  o = WISH18; e = oval([o.x, o.y, o.a, o.b], x, y); if (e < .9) { if (e > .875 || Math.abs(e - .83) < .008) return pick(GOLD9, .6 + fine); return pick(PLUMF, .44 + (plates.id - .5) * .2 + fine * 1.5 + (p < 1.3 ? -.2 : 0)); }
  o = YEAR19; e = oval([o.x, o.y, o.a, o.b], x, y); if (e > .9) return 0; if (e > .875 || Math.abs(e - .58) < .012) return pick(GOLD9, .6 + fine); if (e < .58) return pick(K.hole, .28 + fine * .9 + (p < 1.2 ? .14 : 0));
  const d = ((Math.atan2((y - o.y) / o.b, (x - o.x) / o.a) + Math.PI / 2) / TAU + 1) % 1 * 365, m = Math.floor(d / 365 * 12); if (Math.abs(d / 365 * 12 - m - .5) > .485) return GOLD9[2]; return pick(YEARC[Math.floor((m + 1) % 12 / 3)], (Math.floor(d) & 1 ? .62 : .42) + (m & 1 ? .08 : 0) + fine);
}
const PLUMF = R('#150e22 #221636 #33224e #483268 #5e4684');
const seam = (x, y, s) => Math.abs(noise(x * .021 * s + 31, y * .024 * s + 17) - .5 + (noise(x * .1, y * .1) - .5) * .12);
function paint(x, y, row, face, slope, h, m, dx, dy) {
  if (m === 1 || m === HOVER.m) { out.e = 0; return 0; }
  const up = y - row, l = Math.hypot(dx, dy, 1), li = (dx * .55 + .72 - dy * .5) / l, dit = bay(x, row) * .09; let s = .52 + (li - .72) * .75; out.e = 0;
  const pick = (r, v) => r[clamp(Math.floor((v + dit) * r.length), 0, r.length - 1)], light = (r, v, e = 1) => { out.e = e; return r[clamp(v, 0, r.length - 1)]; };
  if (m === 6) { // the serpent: rows of scales, a pale edge along the back
    if (up < -38) return 0; const d = snake(x, y); if (d > 1.05) return K.serp[1]; const u = snake.s / 9, a = Math.asin(clamp(d, 0, 1)) * snake.q * 1.2 * Math.max(2, snake.w / 9), r = Math.floor(a), f = u + (r & 1) * .5, fu = f - Math.floor(f) - .5, fa = a - r - .5, rim = Math.hypot(fu, fa), dia = Math.abs(((snake.s / 74) % 1 + 1) % 1 - .5) * 2 + d * .9;
    if (up < 0) return pick(K.serp, .16 + (up + 38) / 38 * .22 + (((snake.s / 11) % 1 + 1) % 1 < .16 ? -.12 : 0)); let v = .3 + (li - .5) * .72 - (rim > .46 ? .13 : 0) + (rim < .22 ? .06 : 0) + (d < .12 ? .12 : 0); if (dia < .62) v += .17; else if (dia < .74) v -= .12; return pick(K.serp, v);
  }
  if (m === 9) return moving(x, y, 0); if (m === 21) return paintMesa(x, y, up, face, fine9(x, row), li, pick, light);
  if (m === 7) { let c = null; for (const q of at(DEBI, x, y)) if (Math.abs(x - q[0]) < q[2] * 1.5 && Math.abs(y - q[1]) < q[3] * 1.5) c = q; if (!c) return 0; const t = (c[4] - up) / (c[2] * 1.5 + 8), u = (x - c[0]) / c[2]; if (t < .06 && !face) return pick(K.ash, .56 + (noise(x * .2, y * .25) - .5) * .5); if (t > 1 || Math.abs(u + (noise(up * .15, c[0]) - .5) * .3) > 1.1 * Math.sqrt(1 - Math.max(0, t))) return 0; return pick(K.rock, .56 - u * .25 - t * .35 + (noise(x * .2, up * .12) - .5) * .4); }
  // everything below the ground: the torn underside of floating land
  if (up < 4 && (face || up < -1)) { const deep = 26 + noise(x * .045, 7) * 40 + (noise(x * .2, 3) - .5) * 14; if (up < 0 && -up > deep) return 0; if (up < 0) { const g = seam(x, up * 1.4 + y * .1, 1.8); if (g < .011) return light(K.vio, g < .005 ? 3 : 1, 2); return pick(K.rock, .5 + up / deep * .4 + (noise(x * .13, up * .03 + 5) - .5) * .5 + (noise(x * .03, up * .12) - .5) * .3); } }
  if (m === 4) return paintBuilt(x, y, row, face, up - 12, h - 12, li, pick, light);
  if (m === 2) { const c = corner(x, y); if (c === 1 && li > .72 && !face) return pick(K.snow, .5 + (li - .72) * 1.2 + (noise(x * .2, row * .2) - .5) * .2); return pick(c === 0 ? K.mud : c === 3 ? K.clay : K.rock, .5 + (li - .66) + (noise(x * .2, row * .2) - .5) * .26 + (noise(x * .05, row * .16) - .5) * .2); }
  const e = edge(x, y), way = edge.k, n = fbm(x * .02, y * .03), fine = (noise(x * .35, y * .5) - .5) * .13; s = .56 + (li - .72) * .85 + (n - .5) * .45 + fine;
  if (!face && m === 0) { const E = tableE(x, y); if (E < 1.09) return paintTable(x, y, E, fine, pick); }
  if (m === 19) return planks(x, y, up, h, face, fine, pick, light); if (m === 20) { let p = PADS[0], b = 9; for (const q of PADS) { const E = oval(q, x, y); if (E < b) { b = E; p = q; } } const a = Math.atan2((y - p[1]) / p[3], (x - p[0]) / p[2]); return pick(K.leaf, (b > .86 ? .86 : .56 - b * .16) + fine * 1.4 + (Math.abs(((a / TAU * 11 + 11) % 1) - .5) < .05 + (1 - b) * .1 ? .16 : 0) - Y9(x, y, p) * .1); }
  if (m === 22) { const d = lineD(RIFTL, x, y), E = groveE(x, y); if (d < 0) return K.snow[5]; return pick(ICE, .44 + (noise(x * .014, y * .04) - .5) * .5 + (noise(x * .09, y * .2) - .5) * .12 + (d < 1.6 ? -.12 : 0) + smooth01(.74, .95, E) * .5 + (Math.abs(((x + y * 2.2) % 130 + 130) % 130 - 20) < 7 ? .1 : 0)); }
  if (m === 14) return pick(K.road, .62 + (li - .72) + fine * 2 - (plates(x, y * 1.4, 18) < 1.4 ? .28 : 0));
  // the stage on which the falling stars measure a circle: a smooth dark square with the circle in it
  if (!face && m === 0) { const u = Math.abs(x - STAGE.x) / STAGE.a, v = Math.abs(y - STAGE.y) / STAGE.b, q = Math.max(u, v); if (q < 1.05) { const d = Math.hypot(u, v); if (q > 1) return pick(GOLD9, .62 + fine); if (Math.abs(d - .985) < .02) return light(GOLD9, 3, 1); return pick(K.hole, (d < 1 ? .2 : .32) + fine * .8 + ((x + y * 2) % 26 < 1 ? .05 : 0)); } }
  if (way) {
    // stones of the floating paths, lighter towards the light in the middle
    const near = 1 - smooth01(200, 900, Math.hypot(x - EYE.x, y - EYE.y)), p = plates(x + noise(x * .1, y * .1) * 5, y * 1.45, 25), id = plates.id; if (up < h - 1 && face) return pick(K.road, .44 + fine * 2 + (((x + (noise(x * .05, 2) * 30 | 0)) % 13 + 13) % 13 < 1 ? -.2 : 0)); if (e > -3) return pick(K.road, .76 + fine); if (chalkAt(x, y)) return K.snow[5];
    // the round place of the long run
    { const e9 = oval([LONG.x, LONG.y, LONG.a, LONG.b], x, y); if (Math.abs(e9 - .84) < .012 || Math.abs(e9 - .62) < .01) return pick(GOLD9, .6 + fine); if (e9 < .84 && e9 > .62) return pick(K.road, .3 + fine * 1.4 + (p < 1.3 ? -.12 : 0)); }
    { const v = paintRound(x, y, p, fine, pick, light); if (v) return v; }
    if (p < 1.5) { if (noise(x * .012 + 4, y * .016 + 60) > .56 - near * .2) return light(near > .35 ? K.gold : K.vio, near > .35 ? 0 : 1, 2); return K.road[0]; } return pick(near > .25 && id > .55 ? K.trail : K.road, s - .1 + (id - .5) * .24 + near * .1);
  }
  const c = corner(x, y), wear = (noise(x * .05, y * .07 + 50) - .5) * 16, G = c === 0 ? K.mud : c === 1 ? K.snow : c === 2 ? K.slate : K.field, pl = plates(x + noise(x * .04, y * .05) * 16, y * 1.35 + noise(x * .04 + 9, y * .05) * 16, 48), id = plates.id;
  // the land breaks up near the void
  const brk = edgeGlow(x, y) + (noise(x * .012, y * .016) - .5) * .7; if (brk > .55) { if (pl < (brk - .5) * 5) return brk > .72 ? light(K.vio, pl < .6 ? 3 : 1, 2) : K.hole[1]; return pick(K.ash, s - .04 + (id - .5) * .12); }
  if (face && slope > 5) return pick(c === 1 ? K.tan : K.rock, .5 + (noise(x * .16, up * .02 + 5) - .5) * .6);
  // Sim-City: straight paving with glowing lines of code
  const city = Math.hypot((x - CITY.x) / 680, (y - 2120) / 590) + (noise(x * .02, y * .03) - .5) * .4; if (city < 1 && c === 2) { const u = lineD(ROAD, x, y) + wear * .3 < 0 ? 9 : ((x % 26) + 26) % 26, v = u === 9 && lineD(ROAD, x, y) + wear * .3 < 0 ? 9 : ((y % 17) + 17) % 17, a = Math.floor(x / 26), b = Math.floor(y / 17); if (chalkAt(x, y)) return light(K.teal, 3); if (u < 1 || v < 1) { if (v < 1 && ih(b, 4) > .8 && ih(Math.floor(x / 60), b) > .35 || u < 1 && ih(a, 9) > .84 && ih(Math.floor(y / 50), a) > .35) return light(K.teal, 2, 2); return K.slate[1]; } if (lineD(ROAD, x, y) + wear * .3 > 0 && ih(a, b) > .06 + smooth01(.7, 1, city) * .7) return pick(K.slate, .5 + (ih(a, b + 7) - .5) * .22 + fine + (li - .72) * .6); }
  if (lineD(ROAD, x, y) + wear < 0) { const p = plates(x, y * 1.5, 17); return pick(K.brick, p < 1.3 ? .22 : .58 + (plates.id - .5) * .28 + fine); }
  if (x > 6040 && y > 3330 && y < 3660) { const d = lineD(DUST9, x, y) + wear * 2.4; if (d < 0) { const q = plates(x, y * 1.4, 30); return d > -6 && bay(x, row) > -d / 6 ? pick(K.trail, .5 + fine) : pick(RIFTC.sand, .5 + (li - .72) * .8 + fine * 1.6 + (noise(x * .03, y * .12) - .5) * .3 - (q < 1.2 && d < -14 ? .24 : 0)); } }
  const tr = Math.min(lineD(TRAIL, x, y), lineD(BOARDS, x, y), x > 5000 ? lineD(PATH9, x, y) : 99); if (tr + wear * .5 < 0) return c === 0 && tr > -26 ? (((x + Math.floor(y / 40) * 7) % 9 + 9) % 9 < 1 && ih(x >> 6, y >> 6) > .3 ? K.dead[1] : pick(K.trail, .4 + fine + (n - .5) * .4)) : pick(c === 1 ? K.tan : K.trail, (c === 1 ? .82 : .55) + (li - .72) * .8 + (n - .5) * .4 + fine);
  if (chalkAt(x, y)) return c === 1 ? K.snow[0] : G[c === 3 ? 6 : 1];
  if (m === 18) return pick(K.mud, .28 + fine * 2);
  if (c === 3) { // lines of the normal curve, drawn on the big hill
    const u = (x - HILL.x) / HILL.sx, v = (y - HILL.y) / HILL.sy; if (SYMBOLS && v > -1.2 && v < 2.3 && Math.abs(u) < 2.6) { const k = Math.abs(u - Math.round(u)) * HILL.sx, z = Math.round(Math.abs(u)); if (dy > .78 && dy < 1.3 && Math.abs(u) < 2) return K.field[6]; if (z < 3 && k < (z ? 1 : 1.6) && (y % 14) > (z ? 5 : 3)) return z ? K.field[6] : K.gold[2]; }
    const E = fieldE(x, y) + (noise(x * .02, y * .03) - .5) * .07; if (E < 2.05) return paintField(x, y, E, fine, li, pick);
    const q = Math.abs(((bells(x, y) + noise(x * .01, y * .01) * 8) % 26) - 13); if (q < .5 && slope < 4 && bells(x, y) > 12) return pick(G, s - .2); const b = noise(x * .5, y * .16) + noise(x * .09, y * .13) * .5; return pick(G, s - .1 + (b - .75) * .26); }
  if (c === 1) { const d = noise(x * .012 + 80, y * .017); if (d + (noise(x * .07, y * .09) - .5) * .16 + (bay(x, y) - .5) * .06 > .72 && slope < 4) return pick(K.ash, s + .1 + (pl < 1.2 ? -.25 : 0)); return pick(K.snow, s + .06 + (noise(x * .05, y * .13) - .5) * .16); }
  if (c === 0) { const b = noise(x * .4, y * .2); return pick(noise(x * .009, y * .013 + 7) + (noise(x * .06, y * .08) - .5) * .2 + (bay(x, y) - .5) * .12 > .5 ? K.mud : K.clay, s - .16 + (b - .5) * .3); }
  if (pl < 1.1 && slope < 4) return pick(G, s - .3); return pick(noise(x * .008, y * .011) + (noise(x * .06, y * .08) - .5) * .16 + (bay(x, y) - .5) * .12 > .58 ? K.ash : G, s - .06 + (id - .5) * .1);
}
// the crops stand in rows around the hill: wheat inside, lavender outside, grassy paths between them and eight lanes through the lavender
function paintField(x, y, E, fine, li, pick) {
  const a = Math.atan2((y - HILL.y) / HILL.sy, (x - HILL.x) / HILL.sx), lane = Math.abs(((a / TAU * 8 + 8.5) % 1) - .5) * E; if (Math.abs(E - 1.02) < .035 || E > 2 || E > 1 && lane < .035) return pick(K.field, .5 + (li - .72) * .8 + fine * 2); if (E < .44) return pick(K.field, .58 + fine * 2 + (li - .72));
  const r = E * 15, f = r - Math.floor(r), G = E < 1.02 ? WHEAT : LAVEND; return pick(G, .5 + (li - .72) * .9 + (f < .3 ? -.2 : .06) + (ih(x >> 1, Math.floor(r) * 7 + (x >> 4)) - .5) * .22 + fine + (noise(x * .012 + 9, y * .016) - .5) * .24);
}
const fine9 = (x, row) => (noise(x * .2, row * .2) - .5) * .2;
// striped rock as in the Rift; at the end of the cleft the gate, with the light of the other side in it
function paintMesa(x, y, up, face, fine, li, pick, light) {
  const X = x - EXIT5.x, g = up - 12; if (!face) return pick(RIFTC.sand, .46 + (li - .72) * 1.1 + fine + (noise(x * .05, y * .07) - .5) * .3);
  if (Math.abs(X) < 30 && y < EXIT5.y + 5) { if (arch(X, g, 17, 28)) { const k = 1 - Math.hypot(X / 17, (g - 14) / 40); return light(RIFTC.sand, clamp(Math.floor(1 + k * 5 + bay(x, g + 99)), 0, 5), 1); } if (arch(X, g + 1, 22, 31)) return pick(K.road, .66 + fine + ((g + Math.floor(Math.abs(X))) % 8 < 1 ? -.3 : 0)); }
  const s = Math.floor((g + noise(x * .018, 4) * 16 + (noise(x * .11, g * .05) - .5) * 5) / 9), c = RIFTC.strata[((s % 10) + 10) % 10], crack = noise(x * .13, g * .02 + 30); if (crack > .72 || g < 3) return pick(RIFTC.dark, .55 + fine); if (crack > .66 || ((g + noise(x * .018, 4) * 16) % 9 + 9) % 9 < 1) return pick(RIFTC.dark, .9 + fine); return Math.abs(X) < 30 && bay(x, g + 99) > .45 ? pick(RIFTC.dark, .8) : c;
}
const Y9 = (x, y, p) => (y - p[1]) / p[3];
// boards lie across the way they belong to; on a deck they lie side by side. The deck of the Stoxel that never keeps still has glowing circles
function planks(x, y, up, h, face, fine, pick, light) {
  if (face && up < h - 1) return pick(C.wood, .14 + fine); const d = lineD(BOARDS, x, y), deck = least(DECKS, x, y), gx = Math.abs(lineD(BOARDS, x + 3, y) - lineD(BOARDS, x - 3, y)), gy = Math.abs(lineD(BOARDS, x, y + 3) - lineD(BOARDS, x, y - 3)), along = deck < 1 || gx < gy, u = along ? x : y, n = along ? 9 : 7, k = Math.floor(u / n);
  if (deck < 1) { const E = oval(DECKS[2], x, y); if (E < 1 && (Math.abs(E - .9) < .022 || Math.abs(E - .5) < .03) && ih(x >> 2, y >> 2) > .25) return light(K.gold, E > .7 ? 1 : 0, 2); if (deck > .93) return pick(C.wood, .36 + fine); } else if (d > -3) return pick(C.wood, .3 + fine);
  return ((u % n) + n) % n < 1 ? C.wood[0] : pick(C.wood, .58 + (ih(k, 77) - .5) * .3 + fine * 1.6 + (noise(along ? x * .5 : x * .05, along ? y * .05 : y * .5) - .5) * .2);
}
// walls and roofs; up and h count from the foot of the building
function paintBuilt(x, y, row, face, up, h, li, pick, light) {
  built(x, y); const p = built.p; if (!p) return K.brick[3]; const X = x - p.x, Y = y - p.y, w = p.w, top = p.h, fine = (noise(x * .3, row * .35) - .5) * .16;
  const bricks = (a, b) => { const r = Math.floor(up / b), u = x + (r & 1) * a / 2; return ((up % b) + b) % b < 1 || ((u % a) + a) % a < 1 ? -.15 : (ih(Math.floor(u / a), r) - .5) * .16; };
  // windows full of running digits
  const code = (q = 0) => { const a = Math.floor((x + 900) / 3), b = Math.floor(up / 4), on = ih(a, b + p.id * 31) > .42 && up % 4 >= 1 && (x + 900) % 3 >= 1; return on ? light(K.teal, ih(a, b >> 2) > .72 ? 4 : 3, 2) : light(K.teal, 1 + q); };
  if (p.t === 'ruin') return pick(K.brick, .5 + bricks(12, 7) + fine);
  if (!face || up > top && (p.t !== 'gable' || p.ridge === 'x')) {
    if (p.t === 'gable') { const k = p.ridge === 'x' ? p.d - Math.abs(Y) + up * .4 : Math.abs(X); return pick(K.tan, (p.ridge === 'x' ? Y > 0 ? .42 : .28 : X < 0 ? .46 : .24) + (k % 5 < 1 ? -.12 : 0) + fine); }
    if (p.t === 'spire') { const k = X / (w * Math.max(.12, 1 - (h - top) / p.sp)); if (h > top + p.sp * .93) return light(K.teal, 3); if (p.tower > 1 && Math.abs(k) < .16 && up % 30 > 17 && h < top + p.sp * .6) return code(); return pick(K.tan, (k < -.25 ? .52 : k < .3 ? .36 : .17) + (up % 10 < 1 ? -.1 : 0) + (Math.abs(Math.abs(k) - .28) < .05 ? .14 : 0) + fine); }
    if (h > top + w * .88) return light(K.teal, 3); return pick(K.tan, .4 - X / w * .3 + (Math.abs(((Math.atan2(Y, X) * 5) % 1 + 1) % 1) < .12 ? -.12 : 0) + fine);
  }
  let v = .46 + fine - (up < 7 ? .1 : 0) - X / w * .1 + bricks(12, 7);
  if (p.t === 'spire') {
    if (Math.abs(up - top + 3) < 2.6 || Math.abs(up - top * .5) < 1.8) return pick(K.slate, .74); if (Math.abs(X) > w - 4) return pick(K.slate, X < 0 ? .66 : .2);
    if (p.tower > 1) { const n = p.tower === 3 ? [-26, 0, 26] : [-12, 12], a = p.tower === 3 ? 8 : 6; for (const q of n) for (const [b, t] of [[p.tower === 3 ? 104 : 14, top * .5 - 26], [top * .5 + 8, top * .5 - 34]]) { if (t < 12) continue; if (arch(X - q, up - b, a, Math.max(10, b + t > top - 16 ? top - b - 24 : t))) return Math.abs(X - q) < .7 ? K.slate[0] : code(); if (arch(X - q, up - b + 2, a + 2.4, Math.max(12, b + t > top - 16 ? top - b - 22 : t + 2))) return pick(K.slate, .72); } return pick(K.slate, v); }
    if (arch(X, up - 16, w * .26, top * .5 - 34 > 8 ? top * .5 - 34 : 8)) return code(); if (top > 80 && arch(X, up - top * .5 - 6, w * .26, top * .5 - 32)) return code(); return pick(K.slate, v);
  }
  if (p.big) { if (arch(X, up, 17, 26)) return Math.abs(X) > 14 ? pick(K.slate, .8) : code(-1); if (Math.hypot(X, up - 74) < 17) return Math.hypot(X, up - 74) > 14.5 || Math.abs(X) < .8 || Math.abs(up - 74) < .8 ? pick(K.slate, .8) : code(); for (const q of [-54, 54]) if (arch(X - q, up - 14, 8, 44)) return code(); return pick(K.slate, v); }
  if (Math.abs(X - p.door) < 6 && up < 18) return up > 16.5 ? pick(K.slate, .8) : light(K.teal, up < 8 ? 2 : 1); for (let k = 0; k < 4; k++) { const b = 25 + k * 22; if (up > b && up < b + 12 && b + 14 < top + (p.t === 'gable' && p.ridge === 'y' ? (w - Math.abs(X)) * p.g - 4 : 0)) { const q = ((X + 200) % 16) - 8; if (Math.abs(q) < 2.6 && Math.abs(X) < w - 5 && ih(Math.floor((X + 200) / 16), k + p.id) > .3) return code(); } } return pick(K.slate, v);
}
// how high things can reach up here: this much land south of a square has to be looked at too
function tallest(X0, R0) { return R0 < 700 ? 400 : X0 > 4900 && R0 < 2300 ? 370 : X0 > 4700 && R0 > 2700 && R0 < 4300 ? 240 : 110; }
const MOVES = new Set([9]); // water
// ---------------------------------------------------------------- where you can walk
const CLIMB = [0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0]; // the serpent (6) lets you walk over its back
function solid(x, y) {
  if (x < 18 || x > WW - 18 || y < 1062 || y > WH - 40) return true; const h = yOf(x, y), m = heightAt.m; if (CLIMB[m]) return true;
  for (const [a, b] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) { const q = yOf(x + a, y + b); if (Math.abs(q - h) > 6) return true; } return false;
}
