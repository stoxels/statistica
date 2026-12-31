// ================================================================ The land of Expectation Plateau: a golden tableland above a stormy lake, with a deep canyon and a mountain that carries a shining crystal
// Everything here is pure calculation: ask heightAt(x, y) how high the land is and paint(...) what colour it has.
// The lake lies at 10, the floor of the canyon at 16, the land in the south at about 112, the tableland in the north at 200, the summit at 640.
const K = {
  sand: R('#45301f #74532f #a37c45 #c89f5e #e0bf7c #efd79c #f8eabc'), road: R('#3a2d28 #5c4838 #806850 #a08468 #bea284 #d8c2a0'), trail: R('#553c28 #7a5a3a #a07c50 #c09a68 #d8b886 #ecd29e'), rock: R('#17121a #2a222c #453a42 #665860 #8a7a7a #ae9c92 #d0c0ac'), tan: R('#2a1c1e #4a3230 #704e40 #987052 #bc946c #dab88c #f0d8b0'), slate: R('#0a0910 #13121c #1f1d29 #302d3b #464252 #646072'),
  brick: R('#1c181e #322c30 #4e4648 #6e6462 #908474 #b2a48e #d2c4a6'), dark: R('#0b0911 #15111e #221b2e #32283f #483b58 #645476'), vio: R('#2c0c58 #5a20b0 #9448f0 #c88cff #f0dcff'), hole: R('#06040c #0e0a18 #1c1230 #341a5a #6030a8 #9c58f0 #e0c0ff'), dead: R('#17111a #2a1f28 #463430 #665044 #88705a'), ash: R('#1f1a28 #383045 #564a62 #766880 #988aa0 #bcb0c2'),
  pale: R('#54402c #846a48 #b0926a #d0b48a #e8d2a8 #f6e8c6'), umber: R('#3a281e #604230 #88623e #ac8454 #cca470 #e2c290'), dust: R('#2a2028 #4a3a3e #6c5650 #907666 #b0967e #ceb698'), rot: R('#1e1622 #342636 #50404c #705e62 #94807a #b8a494'), floor: R('#140e1e #251a34 #3b2b4c #574266 #765c80 #9a80a0'),
  strata: R('#7c4c2c #aa7242 #ce9658 #e2b676 #bc8048 #965e34 #d2a464 #eccc94 #a66c3e #c68e54'), sea: R('#0b0f1a #141c2a #1f2c3e #2e3f54 #43586e #6c8696 #c4d4d8'), pool: R('#0e0a18 #1a1428 #2b2340 #40375c #5c5280 #8a80ac #d2c8ec'), wet: R('#241c22 #3c3032 #584842 #766252 #947c64 #b49a7c'),
  grass: R('#5a4820 #86702e #ae9644 #d4be6a'), lawn: R('#22281e #343c28 #4c5434 #6a7042 #8c9054 #b0b070'), cloth: R('#2c2420 #4a3c32 #6c5a48 #907a5e #b49c7c #d4c09c'), plank: R('#1c1416 #33251f #4e3a2c #6e543e #90724f #b09468'), gold: R('#b87818 #ffc840 #fff0a0'), lamp: R('#8a3c14 #e08428 #ffc458 #fff0b4'), fire: R('#c04818 #f08828 #ffc850 #fff4c0'), blue: R('#3878c8 #70b8f0 #c0e8ff #ffffff'),
};
// ---------------------------------------------------------------- where everything is (positions follow the painted map)
const CAMP = { x: 5420, y: 4120 }, GATE = { x: 5960, y: 4190 }, MU = { x: 4105, y: 1600, a: 900, b: 470, c: 360, h: 440 }, BASIN = { x: 2920, y: 2380, a: 560, b: 250 }, TOWER = { x: 6120, y: 3640 }, CRACK = { x: 3900, y: 2110 }, PROOF = { x: 5290, y: 1740 }, SPIRES = [[2130, 1760], [1720, 1840], [2500, 1700]], WEIR = { x: 4870, y: 3966 };
// name, centre, size, arrival point
const PLACES = [
  ['Peak Mu, The Expectation Summit', 4105, 1700, 900, 4330, 2130], ['The Standard Deviation Spires', 2130, 1760, 620, 2330, 1960], ['The Variance Valley of the Plateau', 2920, 2380, 560, 2900, 2440], ['The Lake of Large Numbers', 900, 3300, 900, 1480, 2900], ['The Aqueduct', 5150, 2030, 500, 5145, 2160],
  ['The Integration Bridge', 4620, 2860, 420, 5040, 3130], ['Integrator\'s Canyon', 3750, 3150, 520, 3760, 3200], ['The Old Bridge', 2980, 3560, 420, 2640, 3180], ['The Tower of Iterated Expectations', 6120, 3640, 460, 6010, 3830], ['The Weighted Average Weir and Hamlet', 4650, 3850, 620, 4640, 3950],
];
const flows = ls => lines(ls.map(curve)), wide = ls => index(ls.map(curve).flatMap(p => p.slice(1).map((q, i) => [p[i], q])), ([p, q]) => { const w = Math.max(p[2], q[2]) + 400; return [Math.min(p[0], q[0]) - w, Math.min(p[1], q[1]) - w, Math.max(p[0], q[0]) + w, Math.max(p[1], q[1]) + w]; });
const ROAD = flows([[[5970, 4260, 30], [5820, 4090, 28], [5580, 3900, 26], [5330, 3620, 26], [5180, 3330, 26], [5060, 3130, 28]]]);
let TRAIL0, ALONE = true, TRAIL = flows(TRAIL0 = [
  // the south: over the weir to the old bridge, down into the canyon, to the shore, round the tower
  [[5580, 3900, 22], [5260, 3950, 22], [5000, 3950, 20]], [[4785, 3950, 20], [4640, 3940, 22], [4300, 3970, 20], [3800, 3950, 20], [3450, 3960, 20], [3285, 3930, 26]], [[4640, 3940, 20], [4600, 3880, 20]], [[4590, 3740, 20], [4540, 3600, 20], [4540, 3480, 20]], [[4540, 3480, 20], [4320, 3405, 20], [4070, 3300, 20], [3820, 3200, 20], [3560, 3200, 16]],
  [[4540, 3480, 18], [4820, 3400, 18], [5180, 3340, 18]], [[4300, 3970, 16], [4180, 4180, 16], [3720, 4270, 16], [3300, 4290, 18]], [[3450, 3960, 16], [3420, 4120, 16], [3300, 4290, 16]], [[5820, 4090, 18], [6240, 4040, 18], [6420, 3720, 18], [6380, 3320, 18], [6080, 3040, 18], [5600, 3060, 18], [5150, 3260, 18]], [[5820, 4090, 16], [5620, 4180, 16], [5430, 4170, 18]],
  // the tableland: from the bridge west along the edge, round by the spires and back through the valley
  [[4215, 2608, 26], [4000, 2630, 22], [3769, 2660, 22], [3400, 2770, 20], [3076, 2830, 20], [2720, 2930, 20], [2389, 2950, 20], [1742, 2960, 20], [1480, 2720, 20], [1540, 2440, 20], [1690, 2300, 20], [2000, 2310, 20], [2330, 2280, 20], [2560, 2140, 20], [2792, 2020, 20], [2920, 2170, 20], [2890, 2440, 20], [3090, 2600, 20], [3400, 2770, 20]], [[2389, 2950, 20], [2540, 3090, 22], [2676, 3205, 28]], [[2330, 2280, 18], [2310, 2130, 18], [2250, 2050, 18]],
  [[4215, 2608, 20], [4000, 2490, 20], [3828, 2410, 20], [3560, 2340, 18], [3260, 2290, 18], [2920, 2170, 18]], [[4215, 2608, 20], [4560, 2500, 20], [4820, 2380, 20], [5069, 2290, 20], [5500, 2280, 18], [5950, 2180, 18], [6300, 2060, 18]], [[5069, 2290, 18], [4720, 2210, 20], [4400, 2170, 22], [4118, 2190, 20], [3850, 2230, 20], [3828, 2410, 20]],
  [[5069, 2290, 18], [5145, 2150, 18], [5145, 1960, 18], [5172, 1830, 18], [5212, 1740, 16], [5290, 1630, 16], [5500, 1540, 16], [6000, 1500, 16], [6360, 1740, 16], [6300, 2060, 16]], [[5500, 1540, 16], [5080, 1210, 16], [4200, 1130, 16], [3300, 1180, 16], [3000, 1500, 16], [2792, 2020, 16]], [[1690, 2300, 16], [1420, 2040, 16], [1360, 1640, 16], [1700, 1300, 16], [2300, 1240, 16], [3000, 1300, 16], [3300, 1180, 16]],
]);
// In the joined land: three trails north to Data Delta, three south to Probability Peaks, and two west around the lake to Bayesian Bay (the neighbours have the same lines)
const NEWTRAIL = [...EAST ? [[[6300, 2060, 18], [6460, 2040, 18], [6660, 2080, 18], [6840, 2110, 18], [6996, 2090, 18]], [[6080, 3040, 18], [6200, 3090, 18], [6360, 3040, 20], [6480, 2900, 24], [6616, 2800, 30], [6756, 2796, 34]], [[6420, 3720, 18], [6560, 3800, 18], [6760, 3880, 18], [7000, 3900, 18], [7200, 3880, 18], [7416, 3860, 18]]] : [], ...NORTH ? [[[1330, 490, 18], [1240, 640, 18], [1200, 860, 18], [1300, 1080, 18], [1500, 1220, 18], [1700, 1300, 18]], [[2700, 460, 18], [2760, 640, 18], [2900, 860, 18], [3060, 1040, 18], [3300, 1180, 18]], [[5600, 420, 18], [5700, 580, 18], [5560, 780, 18], [5380, 980, 18], [5200, 1140, 18], [5080, 1210, 18]]] : [], ...NORTH && WEST ? [[[-1066, 1180, 18], [-856, 1080, 18], [-556, 980, 18], [-236, 920, 18], [44, 900, 18], [500, 880, 18], [900, 900, 18], [1200, 860, 18]]] : [], ...SOUTH ? [[[3300, 4290, 18], [3080, 4470, 18], [2700, 4590, 18], [2350, 4700, 18], [2290, 4800, 18], [2430, 4910, 18], [2520, 5020, 18], [2540, 5140, 16], [2500, 5240, 16]], [[5620, 4180, 18], [5670, 4330, 18], [5600, 4500, 18], [5480, 4700, 18], [5420, 4900, 18], [5330, 5120, 18], [5120, 5360, 16]], [[900, 4580, 18], [900, 4760, 18], [890, 4960, 18], [875, 5160, 18], [900, 5340, 16], [1050, 5480, 16], [1140, 5600, 16], [1250, 5740, 16]]] : [], ...SOUTH && WEST ? [[[-236, 4380, 18], [-56, 4500, 18], [300, 4560, 18], [900, 4580, 18], [1600, 4600, 18], [2100, 4640, 18], [2350, 4700, 18]]] : []];
// the way up to the crystal
const CLIMB = flows([[[4350, 2150, 26], [4430, 2020, 26], [4330, 1890, 26], [4170, 1800, 26], [4115, 1700, 28]]]);
// ---------------------------------------------------------------- lake, canyon and water
// Smooth things that are asked for very often are worked out once every 4 steps and blended in between
const GX = -320, GY = -320, GW = Math.ceil((WW + 960) / 4), GH = Math.ceil((WH + 1400) / 4);
function coarse(fn) {
  let g = []; const node = (i, j) => { const b = g[j >> 5] || (g[j >> 5] = new Float32Array(GW * 32).fill(NaN)), q = (j & 31) * GW + i, v = b[q]; return v === v ? v : b[q] = fn(i * 4 + GX, j * 4 + GY); };
  const ask = (x, y) => { const u = (x - GX) / 4, v = (y - GY) / 4, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= GW - 1 || j >= GH - 1) return fn(x, y); const a = u - i, b = v - j, p = node(i, j); if (!a && !b) return p; const q = node(i + 1, j), r = node(i, j + 1), s = node(i + 1, j + 1); return (p + (q - p) * a) * (1 - b) + (r + (s - r) * a) * b; }; ask.clear = () => { g = []; }; return ask;
}
const along = (l, x) => { for (let i = 1; i < l.length; i++) if (x <= l[i][0] || i === l.length - 1) return lerp(l[i - 1][1], l[i][1], clamp((x - l[i - 1][0]) / (l[i][0] - l[i - 1][0]), 0, 1)); };
const SEA = wide([[[-300, 700, 1420], [-300, 1800, 1290], [-250, 2900, 1330], [-200, 4300, 1330]], [[-200, 4300, 1250], [1000, 4300, 1190], [2050, 4310, 1090]], [[-200, 5200, 1500], [1700, 5200, 1450]]]);
let CUT = [[2350, 4100, 300], [2900, 3600, 330], [3250, 3340, 262], [3720, 3140, 246], [4500, 2890, 236], [5200, 2660, 216], [6000, 2450, 200], [6900, 2290, 190]], VALE = wide([CUT]); const GULLY = wide([[[3760, 3180, 130], [4060, 3300, 84], [4320, 3405, 60], [4540, 3482, 34]]]);
const RIVER0 = [[6900, 2300, 26], [6000, 2465, 30], [5200, 2690, 34], [4500, 2930, 40], [3980, 3080, 44], [3600, 3090, 40], [3300, 3230, 46], [2950, 3560, 62], [2500, 3960, 90]]; let RIVER = flows([RIVER0]); const STREAM = flows([[[3990, 3640, 16], [4210, 3720, 28], [4480, 3800, 32], [4720, 3830, 34], [4850, 3880, 38], [4875, 3990, 40], [4930, 4130, 36], [5060, 4260, 40], [5180, 4320, 76], [5250, 4330, 90]]]);
const midY = x => along(CUT, x), southOf = (x, y) => x > 2350 && y > midY(x);
const bend = (a, b, r) => a < -r || b < -r ? Math.max(a, b) : Math.hypot(a + r, b + r) - r; // the larger of two distances, with a round corner
const shore = coarse((x, y) => {
  const n = (noise(x * .021 + 9, y * .026) - .5) * 64 + (noise(x * .06, y * .07) - .5) * 14; let d = clamp(lineD(SEA, x, y), -900, 900) + (noise(x * .0062 + 4, y * .008) - .5) * 190 + n; if (ALONE) return d;
  // in the joined land the lake has a shore on every side, so one can walk around it
  const N = NORTH ? 1130 + (noise(x * .004 + 8, 5) - .5) * 110 - y + n : -999, w = WEST ? 390 + (noise(y * .0022 + 8, 7) - .5) * 300 + (noise(y * .008 + 8, 17) - .5) * 90 - x + n : -999, s = SOUTH ? y - 4400 + (noise(x * .003 + 8, 9) - .5) * 130 + n : -999;
  return Math.max(d, bend(d, N, 280), bend(d, s, 240), bend(w, N, 330), bend(w, s, 520));
});
const gap = coarse((x, y) => Math.min(lineD(VALE, x, y), lineD(GULLY, x, y)) + wobble(x, y)); function wobble(x, y) { return (noise(x * .009 + 3, y * .011) - .5) * 84 + (noise(x * .036, y * .044) - .5) * 26; }
const RUFF = (x, y) => (noise(x * .022, y * .03) - .5) * 22, inE = (o, x, y) => Math.hypot((x - o.x) / o.a, (y - o.y) / o.b), jag = (x, y) => (noise(x * .006 + 11, y * .008) - .5) * .5 + (noise(x * .04, y * .05) - .5) * .09, meadow = (x, y) => noise(x * .0022 + 33, y * .003 + 5);
const climbD = (x, y) => Math.abs(x - 4280) < 420 && y > 1500 && y < 2400 ? lineD(CLIMB, x, y) : 1e9, wayD = (x, y) => Math.min(lineD(TRAIL, x, y), lineD(ROAD, x, y), climbD(x, y));
// violet cracks: from the summit down the mountain and far out over the plateau
const VEIN = (() => { const r = rng(1313), L = []; const run = (x, y, a, n, w, d, l0 = 44) => { const p = [[x, y, w]]; for (let i = 0; i < n; i++) { a += (r() - .5) * .8; const l = l0 + r() * 50; x += Math.cos(a) * l; y += Math.sin(a) * l * .72; p.push([x, y, w * (1 - (i + 1) / n) + .9]); if (d && r() < .4) run(x, y, a + (r() < .5 ? -1 : 1) * (.6 + r() * .5), 2 + r() * 3 | 0, w * (1 - i / n) * .7, d - 1); } if (p.length > 1) L.push(p); };
  for (let i = 0; i < 17; i++) { const a = i / 17 * TAU + r() * .2; run(MU.x + Math.cos(a) * 80, MU.y + 10 + Math.sin(a) * 36, a, 11 + r() * 7 | 0, 7, 1, 60); }
  for (const [x, y, n, l, w] of [[2900, 2330, 8, 8, 7], [3240, 2450, 4, 5, 6], [2600, 2420, 4, 5, 6], [4235, 2600, 6, 5, 7], [5030, 3110, 7, 7, 7], [2670, 3190, 3, 4, 5], [3290, 3920, 6, 6, 6], [2130, 1790, 6, 5, 6], [1720, 1870, 3, 4, 5], [2500, 1730, 3, 4, 5], [5290, 1760, 4, 4, 5], [6120, 3680, 3, 4, 5], [3990, 3650, 4, 4, 6], [3650, 3180, 4, 5, 6]]) for (let i = 0; i < n; i++) run(x, y, i / n * TAU + r() * .8, l, w, 1); return lines(L); })();
const HURT = [[2920, 2380, 520], [4235, 2600, 260], [5030, 3110, 300], [2130, 1760, 420], [1720, 1840, 260], [2500, 1700, 260], [PROOF.x, PROOF.y, 230]];
const rot = (x, y) => { let k = 0; for (const [a, b, c] of HURT) if (Math.abs(x - a) < c && Math.abs(y - b) < c) k = Math.max(k, smooth01(1, .25, Math.hypot(x - a, (y - b) * 1.5) / c)); return k; };
// which part is this? 0 golden sand, 1 pale flats, 2 brown earth, 3 dusty ground of the valley, 4 ground that has gone grey
function zone(x, y) { const j = jag(x, y); if (inE(BASIN, x, y) < .98 + j * .4) return 3; if (rot(x, y) > .4 + j * 1.3) return 4; const n = noise(x * .0021 + 20, y * .0029 + 50) + j * .3; return n > .62 ? 1 : n < .34 ? 2 : 0; }
// ---------------------------------------------------------------- buildings: the empty houses of the hamlet, pillars of the aqueduct, the weir
const PARTS = [], part = (t, x, y, o) => { const p = { t, x, y, id: PARTS.length, ...o }; PARTS.push(p); return p; }, HOUSES = [[4330, 3610, 74, 46, 62], [4740, 3650, 66, 44, 56], [4980, 3740, 78, 46, 66], [4110, 3840, 62, 40, 48], [4460, 4110, 80, 48, 62], [4690, 4150, 60, 42, 50], [4000, 4090, 66, 42, 44]];
for (const [x, y, w, d, h] of HOUSES) { const q = ih(x, 5) * w - w * .5; part('wall', x, y - d, { w, d: 8, h }); part('wall', x - w, y, { w: 8, d, h: h * .92 }); part('wall', x + w, y, { w: 8, d, h: h * .8 }); part('wall', (x - w + x + q - 17) / 2, y + d, { w: (q - 17 + w) / 2, d: 8, h: h * .74 }); part('wall', (x + w + x + q + 17) / 2, y + d, { w: (w - q - 17) / 2, d: 8, h: h * .6 }); }
for (const [x, y, h] of [[5146 - 66, 2010, 70], [5715, 2138, 62], [5800, 2156, 34], [5890, 2170, 50]]) part('post', x, y, { w: 17, d: 15, h });
for (const [x, y, w, d, h] of [[1560, 2600, 60, 11, 38], [6330, 2860, 11, 46, 40], [6260, 2900, 60, 11, 34], [3560, 4100, 58, 11, 36], [5900, 1330, 64, 11, 42], [5950, 1370, 11, 40, 30], [6080, 1990, 60, 11, 36]]) part('wall', x, y, { w, d, h, low: 1 });
const BUILT = index(PARTS, p => [p.x - p.w - 12, p.y - p.d - 12, p.x + p.w + 12, p.y + p.d + 12]);
function built(x, y) {
  let h = 0; built.p = null;
  for (const p of at(BUILT, x, y)) { const ax = Math.abs(x - p.x) / p.w, ay = Math.abs(y - p.y) / p.d; if (Math.max(ax, ay) > 1) continue; let v = p.h; if (p.t === 'wall') { const u = p.w > p.d ? x : y; v *= .5 + Math.floor(noise(u * .034 + p.id * 9, 4) * 4) / 4 * .75; } else v += Math.max(ax, ay) < .7 ? 5 : 0; if (v > h) { h = v; built.p = p; } }
  return h;
}
// ---------------------------------------------------------------- bridges: from, to, half width, how far they rise in the middle; the two halves of the aqueduct; two small crossings
const DECK = [['old', 2690, 3222, 3268, 3912, 46, 0], ['int', 4240, 2624, 5030, 3106, 36, 46], ['aq', 4640, 1918, 5075, 2008, 15, 0], ['aq', 5212, 2036, 5640, 2122, 15, 0], ['weir', 4780, 3948, 5005, 3948, 17, 0], ['slab', 4590, 3735, 4600, 3890, 20, 0]].map(([t, a, b, c, d, w, s]) => ({ t, a, b, dx: c - a, dy: d - b, w, s, l: Math.hypot(c - a, d - b) }));
function deck(x, y) { for (const p of DECK) { const t = ((x - p.a) * p.dx + (y - p.b) * p.dy) / (p.l * p.l); if (t < 0 || t > 1) continue; const s = ((y - p.b) * p.dx - (x - p.a) * p.dy) / p.l; if (Math.abs(s) > p.w) continue; deck.p = p; deck.t = t; deck.s = s; return lerp(p.ha, p.hb, t) + p.s * 4 * t * (1 - t); } return -1; }
// ---------------------------------------------------------------- the shape of the land
// big things that stand on the ground and that nobody can walk through: centre, half width, half height
const FEET = [[MU.x, MU.y - 14, 128, 58], [TOWER.x, TOWER.y - 6, 112, 56], [CRACK.x, CRACK.y - 10, 120, 34], [PROOF.x, PROOF.y - 4, 46, 18], ...SPIRES.map(([x, y], i) => [x, y - 4, i ? 96 : 150, i ? 34 : 46])];
const QUIET = [[GATE.x, GATE.y + 40, 160, 280], [CAMP.x, CAMP.y, 80, 170], ...FEET.map(f => [f[0], f[1] + 14, f[2] + 40, f[2] + 170]), ...PARTS.filter(p => p.w < 90).map(p => [p.x, p.y, 70, 150]), [5145, 2010, 90, 190]], QUIETS = index(QUIET, q => [q[0] - q[3], q[1] - q[3], q[0] + q[3], q[1] + q[3]]);
const calm = coarse((x, y) => {
  let k = Math.min(smooth01(24, 120, gap(x, y)), smooth01(40, 150, shore(x, y))); if (k) k = Math.min(k, smooth01(14, 100, lineD(TRAIL, x, y)), smooth01(14, 110, lineD(ROAD, x, y)), smooth01(10, 90, lineD(STREAM, x, y))); if (!k) return 0;
  k = Math.min(k, smooth01(1.02, 1.3, inE(BASIN, x, y)), smooth01(1, 1.12, muE(x, y))); for (const p of DECK) if (p.t === 'aq') { const t = clamp(((x - p.a) * p.dx + (y - p.b) * p.dy) / (p.l * p.l), 0, 1); k = Math.min(k, smooth01(30, 130, Math.hypot(x - p.a - p.dx * t, y - p.b - p.dy * t))); }
  for (const q of at(QUIETS, x, y)) k = Math.min(k, smooth01(q[2], q[3], Math.hypot(x - q[0], (y - q[1]) * 1.3))); return k;
});
function muE(x, y) { return Math.hypot((x - MU.x) / MU.a, (y - MU.y) / (y > MU.y ? MU.b : MU.c)); }
const base = (x, y) => {
  let h = (southOf(x, y) ? 112 : 200) + (fbm(x * .0019, y * .0026) - .5) * 44 * Math.min(smooth01(1, 1.5, inE(BASIN, x, y)), smooth01(1, 1.3, muE(x, y)));
  // towards the neighbours the land comes down in long slopes
  if (WEST && x < 900) h = lerp(h, 72 + (h - 200) * .5, smooth01(900, 340, x)); if (NORTH && y < 1090) h = lerp(h, 84 + (h - 200) * .4, smooth01(1090, 520, y)); if (SOUTH && y > 4230) { const s = smooth01(2400, 3100, x); h = lerp(h, 46 + (fbm(x * .0019, y * .0026) - .5) * 24, smooth01(lerp(4230, 4440, s), lerp(4390, 4960, s), y)); } return h;
};
// smaller peaks around the foot of the mountain: place, half width, half height, height
const FLANK = [[3440, 1840, 250, 170, 150], [3660, 1960, 170, 110, 110], [4760, 1770, 230, 150, 140], [4620, 1960, 120, 80, 70], [3300, 1600, 230, 150, 130], [4900, 1500, 240, 150, 130], [4090, 2010, 130, 80, 80]];
function mountain(x, y) {
  if (x < 2980 || x > 5230 || y < 1130 || y > 2160) return 0; const nr = smooth01(8, 100, climbD(x, y)), E = muE(x, y) + (noise(x * .009 + 5, y * .012) - .5) * .16 * nr; let h = 0;
  if (E < 1) { const a = Math.atan2(y - MU.y, x - MU.x), c = Math.cos(a), s = Math.sin(a), f = 1 - Math.abs(noise(c * 4.4 + 9 + E * .5, s * 4.4 + 9) - .5) * 3.4, g = 1 - Math.abs(noise(c * 11 + 30, s * 11 + 30 + E * 2.2) - .5) * 3; h = MU.h * Math.min(1, (1 - E) / .73) ** 1.14 + (f * 62 + g * 22 - 26) * smooth01(1, .72, E) * smooth01(.22, .5, E) * nr; }
  for (const [a, b, c, d, H] of FLANK) { const e = Math.hypot((x - a) / c, (y - b) / d); if (e < 1) { const q = Math.atan2(y - b, x - a); h += H * (1 - e) ** 1.1 * (.86 + (noise(Math.cos(q) * 3 + a, Math.sin(q) * 3 + 9 + e) - .5) * .7) * smooth01(0, 80, climbD(x, y)); } } return Math.max(0, h);
}
const CRAG = (() => { const r = rng(1331), o = []; for (let t = 0; t < 3400 && o.length < 76; t++) { const slim = o.length < 14, x = 1100 + r() * 5400, y = 1120 + r() * 3240, w = slim ? 15 + r() * 14 : 17 + r() * r() * 46; if (calm(x, y) < .92 || wayD(x, y) < w + 32 || o.some(c => Math.hypot(c[0] - x, c[1] - y) < c[2] + w + 70 && r() < .9)) continue; o.push([x, y, w, w * (.6 + r() * .25), slim ? 40 + r() * 44 : 14 + w * (.45 + r() * .5), slim ? 5 : 2]); } return o; })();
// rocks in the surf
const REEF = (() => { const r = rng(78), o = []; for (let t = 0; t < 3000 && o.length < 46; t++) { const x = 250 + r() * 3000, y = 1200 + r() * 3200, w = 12 + r() * r() * 34, d = shore(x, y); if (d > -w - 16 || d < -210 || gap(x, y) < 60 || o.some(c => Math.hypot(c[0] - x, c[1] - y) < c[2] + w + 40)) continue; o.push([x, y, w, w * .62, 24 + w * (.5 + r() * .8), 2]); } return o; })();
// towards The Nexus the canyon narrows and ends in a spring, so that one can walk around it
if (EAST) { CUT = [...CUT.slice(0, 7), [6260, 2410, 150], [6440, 2378, 96], [6570, 2354, 34]]; VALE = wide([CUT]); RIVER = flows([[[6420, 2380, 2], [6260, 2414, 22], ...RIVER0.slice(1)]]); gap.clear(); }
if (NORTH || SOUTH || WEST || EAST) { ALONE = false; shore.clear(); calm.clear(); TRAIL = flows([...TRAIL0, ...NEWTRAIL]); const keep = (l, f) => l.splice(0, l.length, ...l.filter(f)); keep(CRAG, c => lineD(TRAIL, c[0], c[1]) > c[2] + 28); keep(REEF, c => shore(c[0], c[1]) < -c[2] - 10); }
// low table mountains in the empty corners
const MESA = [[1900, 2660, 150, 64, 52], [2240, 2560, 90, 44, 36], [5650, 1860, 150, 70, 56], [6420, 1330, 150, 90, 70], [5780, 2440, 0, 0, 0], [2640, 1130, 170, 60, 52], [1500, 1270, 0, 0, 0], [6460, 4330, 130, 80, 58], [3720, 3780, 120, 56, 42], [5480, 3380, 130, 56, 46], [5700, 3560, 100, 50, 38], [3500, 2540, 110, 50, 40], [5560, 2520, 0, 0, 0], [6120, 1800, 130, 60, 48]].filter(m => m[2]);
const BLOCKS = index([...MESA.map(m => [...m, 5]), ...CRAG, ...REEF], c => [c[0] - c[2] - 60, c[1] - c[3] - 60, c[0] + c[2] + 60, c[1] + c[3] + 60]), FAR = 1010, wall13 = d => .4 * smooth01(0, 7, d) + .32 * smooth01(17, 24, d) + .28 * smooth01(36, 43, d);
const streamH = (x, y) => base(x, y) - (y < WEIR.y ? 10 : 36);
function rawH(x, y) {
  if (!NORTH && y < FAR + (noise(x * .012, 8) - .5) * 24) { rawH.m = 1; return 0; }
  const d = shore(x, y), g = gap(x, y);
  if (d < 0 && !(g < 0 && southOf(x + 200, y))) { for (const c of at(BLOCKS, x, y)) { const E = Math.hypot((x - c[0]) / c[2], (y - c[1]) / c[3]) + (noise(x * .05, y * .06) - .5) * .4; if (E < 1 && c[5] === 2) { rawH.m = 2; return 8 + c[4] * Math.sqrt(1 - E * E) * (.75 + noise(x * .06 + 5, y * .08) * .5); } } rawH.m = 9; return 10; }
  if (d < 0) { rawH.m = 9; return 10; }
  const cm = calm(x, y); let m = 0, h = base(x, y);
  // low steps in the ground, as if it had sunk piece by piece
  const tk = smooth01(.3, .8, cm) * smooth01(.5, .62, noise(x * .0016 + 9, y * .0021)); if (tk > 0) { const q = (h + (noise(x * .009, y * .012) - .5) * 30) / 24, f = Math.floor(q), t = q - f; h = lerp(h, (f + smooth01(.42, .54, t)) * 24, tk); if (t > .4 && t < .56 && tk > .5) m = 5; }
  h += cm ? (fbm(x * .008, y * .011) - .5) * 9 * cm : 0;
  for (const c of at(BLOCKS, x, y)) {
    if (c[5] === 5) { const dx = Math.abs(x - c[0]) - c[2], dy = Math.abs(y - c[1]) - c[3], big = c[2] > 60, d = (dx > 0 || dy > 0 ? Math.hypot(Math.max(0, dx), Math.max(0, dy) * 1.25) : Math.max(dx, dy)) + (noise(x * .02 + 5, y * .025) - .5) * (big ? 56 : 9) + (noise(x * .06 + 5, y * .07) - .5) * (big ? 16 : 5); if (d < 26) { const k = big ? wall13(8 - d) : .55 * smooth01(4, -2, d) + .45 * smooth01(-c[2] * .35, -c[2] * .35 - 4, d); h += c[4] * Math.min(k, 1) * (big ? smooth01(0, .3, cm) : 1) + (d > 0 ? 6 * smooth01(26, 0, d) * cm : 6 * cm); if (k > .01 && k < .985 || !big && k > 0) m = 5; } }
    else { const E = Math.hypot((x - c[0]) / c[2], (y - c[1]) / c[3]) + (noise(x * .05, y * .06) - .5) * .4; if (E < 1) { h += c[4] * Math.sqrt(1 - E * E) * (.75 + noise(x * .06 + 5, y * .08) * .5); m = 2; } }
  }
  // the sunken valley: ledges of rock, soft where a path goes in
  { const e = inE(BASIN, x, y) + jag(x, y) * .34; if (e < 1.12) { const q = (1.02 - e) * 250, tr = smooth01(70, 24, wayD(x, y)), k = lerp(.5 * smooth01(0, 9, q) + .5 * smooth01(56, 66, q), smooth01(-20, 130, q), tr); h -= 64 * k; if (tr < .4 && k > .02 && k < .985 && (q < 10 || q > 55)) m = 5; } }
  const pk = mountain(x, y); if (pk) { h += pk; if (pk > 12) { m = climbD(x, y) < 6 || muE(x, y) < .27 ? 12 : 3; if (m === 12) h -= pk - (muE(x, y) < 1 ? MU.h * Math.min(1, (1 - muE(x, y)) / .73) ** 1.14 : 0); } }
  // stream with its weir
  if (y > 3580 && x > 3900 && x < 5400) { const s = lineD(STREAM, x, y) + RUFF(x, y) * (Math.abs(y - WEIR.y) < 60 ? .2 : 1); if (s < 34) { const top = streamH(x, y); if (y >= WEIR.y && y < WEIR.y + 9 && s < 6) { const q = ((x - 4868 + 260) % 26 + 26) % 26; rawH.m = q < 19 ? 9 : 4; return base(x, y) - (q < 19 ? 9 : 2); } if (s < 0) { rawH.m = 9; return top; } h = lerp(top + 3, h, smooth01(0, 30, s)); if (s < 9) m = 18; } }
  // the canyon: walls with ledges, a floor, and one way down through the gully
  if (g < 0) {
    const w = wobble(x, y), a = lineD(VALE, x, y) + w, b = lineD(GULLY, x, y) + w, F = 16 + fbm(x * .012, y * .015) * 7, dg = smooth01(4530, 3900, x); let k = 0; const top = h;
    if (a < 0) { k = wall13(-a); h = lerp(top, F, k); } if (b < 0) { const q = wall13(-b) * dg; if (q > k) { k = q; h = lerp(top, F, q); } }
    const deep = a < 0 && (b >= 0 || k >= dg) ? 1 : dg, c = k / (deep || 1); m = deep > .08 && c > .02 && c < .985 ? 5 : 16;
    const s = lineD(RIVER, x, y) + RUFF(x, y); if (h < 60 && s < 12) { if (s < 0) { rawH.m = 9; return 10; } h = lerp(12, h, smooth01(2, 12, s)); if (m === 16) m = 18; }
  }
  // the cliffs above the lake; in the south there is one place where the land comes down to the water
  if (d < 260) { const so = southOf(x, y) ? smooth01(1, .62, Math.hypot((x - 3260) / 330, (y - 4300) / 190)) : 0; if (d < 70 || so) { const hard = wall13(d - 1), k = lerp(hard, smooth01(0, 230, d) * .94 + .06 * smooth01(0, 5, d), so), H = lerp(13, h, k); if (H < h - .5) { h = H; if (so < .3 && k > .01 && k < .985 && m !== 16) m = 5; else if (so >= .3 && d < 90 && m !== 2) m = 17; } } }
  const bh = built(x, y); if (bh > 3) { const p = built.p; h = base(p.x, p.y) + bh; m = 4; }
  rawH.m = m; return h;
}
for (const p of DECK) { p.ha = rawH(p.a, p.b); p.hb = rawH(p.a + p.dx, p.b + p.dy); if (p.t === 'aq') { p.g = base(p.a + p.dx / 2, p.b + p.dy / 2); p.ha = p.hb = 200 + 104; } if (p.t === 'weir' || p.t === 'slab') p.ha = p.hb = Math.max(p.ha, p.hb); }
const RAIL = { old: 10, int: 8 };
function heightAt(x, y) {
  const h = rawH(x, y), d = deck(x, y); heightAt.m = rawH.m; if (d < 0 || d < h - (RAIL[deck.p.t] ? 34 : 5) || d < h + 3 && rawH.m !== 9 && deck.p.t !== 'old' && deck.p.t !== 'int') return h;
  const p = deck.p, r = RAIL[p.t]; if (p.t === 'aq') { heightAt.m = 14; return Math.abs(deck.s) < 7 ? d - 5 : d; } heightAt.m = 8; if (r && p.w - Math.abs(deck.s) < r && deck.t > .015 && deck.t < .985) { heightAt.m = 13; const u = deck.t * p.l % 88; return d + (u < 17 ? 24 : 15); } return d;
}
// ---------------------------------------------------------------- colouring
const WAVE = (() => { const t = new Float32Array(262144); for (let j = 0; j < 512; j++) for (let i = 0; i < 512; i++) { const u = i / 32, v = j / 32, a = clamp(u - 14, 0, 2) / 2, b = clamp(v - 14, 0, 2) / 2; let n = noise(u + 40, v + 40); if (a) n = lerp(n, noise(u + 24, v + 40), a); if (b) n = lerp(n, a ? lerp(noise(u + 40, v + 24), noise(u + 24, v + 24), a) : noise(u + 40, v + 24), b); t[j << 9 | i] = n; } return t; })(), wave = (u, v) => WAVE[(v * 32 & 511) << 9 | u * 32 & 511];
// how far out in the lake a spot is, in steps of 2: worked out once per spot, because it is asked for every picture
const OUTW = 1700, OUT = new Uint8Array(OUTW * ((WH >> 1) + 420)); function seaD(x, y) { const q = (y >> 1) * OUTW + (x >> 1); if (x < 0) return 200; return OUT[q] || (OUT[q] = clamp(Math.round(-shore(x, y) / 2), 1, 250)); }
function moving(x, y, t, row) {
  const b = bay(x, y);
  if (y > 3580 && x > 3900) { // the stream, and where it falls through the weir
    if (y >= WEIR.y && y < WEIR.y + 10 && row > y - 104) { const n = wave(x * .15, row * .02 - t * 1.9) * .75 + (wave(x * .08 + 5, 3) - .5) * .7 + .2; return K.pool[clamp(Math.floor((n + b * .1) * 7), 3, 6)]; }
    const f = y > WEIR.y && y < WEIR.y + 46 ? .3 * (1 - (y - WEIR.y) / 46) : 0, n = wave(x * .02 - t * .1, y * .06 - t * .05) * .62 + wave(x * .06 - t * .13, y * .17) * .34; return K.pool[clamp(Math.floor((n * .95 + f + b * .1) * 7), 1, n + f > .7 ? 6 : 4)]; }
  const mouth = x < 2200 ? -9 : ((x - 2770) * .75 - (y - 3710) * .66) / 330; // where the river runs out into the lake the two waters mix
  if (mouth > .5 || mouth > -.6 && mouth + (wave(x * .02 - t * .05, y * .045) - .5) * 1.5 > (b - .5) * .4) { // the river at the bottom of the canyon shines
    const n = wave(x * .014 + t * .09, y * .045 + t * .03) * .62 + wave(x * .05 + t * .12, y * .15) * .36; return K.hole[clamp(Math.floor((n * 1.05 + b * .1) * 7), 2, 6)]; }
  const s = seaD(x, y) * 2;
  if (s < 90) { const n = wave(x * .021, y * .03 + t * .03), f = s * .11 - t * 1.1 + n * 5, w = Math.sin(f); if (s < 9 + n * 18 + Math.sin(t * 1.1 + n * 6) * 5) return K.sea[n + b * .2 > .42 ? 6 : 5]; if (w > .72 + s * .003 && n > .34) return K.sea[w > .9 ? 6 : 5]; }
  // rows of waves that roll towards the cliffs, with foam on the highest
  const n = wave(x * .0113 + y * .0071 - t * .06, y * .034 - x * .0037) * .5 + wave(x * .031 + y * .017 - t * .1, y * .11 + x * .009) * .32 + wave(x * .0027 - y * .0013 - t * .01, y * .0046 + x * .0011 + 3) * .24, c = wave(x * .0237 + y * .0191 - t * .16 + 9, y * .07 - x * .0123); return K.sea[clamp(Math.floor((n * 1.14 - .14 + b * .09) * 7), 0, n > .66 && c > .56 ? 6 : n > .6 ? 5 : 4)];
}
const HAZE = hex('#8d7a88'), GROUND = [K.sand, K.pale, K.umber, K.dust, K.rot];
// what can be seen below a bridge or through an arch: the land north of it, looked up once for every column
let ux = -1, uy = -1; const UN = [];
function under(x, y, row, aqua) {
  if (ux !== x || uy !== y) { ux = x; uy = y; UN.length = 0; for (let k = 0; k < 120; k++) { const Y = y - k * 3; UN.push([Y, rawH(x, Y), rawH.m]); } }
  let q = UN.length - 1; for (let k = 0; k < UN.length; k++) if (UN[k][0] - UN[k][1] <= row) { q = k; break; } const [Y, h, m] = UN[q], dx = (rawH(x + 2, Y) - rawH(x - 2, Y)) / 4, dy = (rawH(x, Y + 2) - rawH(x, Y - 2)) / 4, face = row > Y - h + 3, shade = aqua ? 0 : .26, r = Y - 1; if (m === 9) { const c = moving(x, r, 0, row); out.e = 3; out.d = r; return c; }
  const c = paint(x, r, row, face, face ? 9 : 1, h, m, dx, dy), e = out.e; out.d = r; out.e = e; return e ? c : mixc(c, K.dark[1], shade);
}
function paint(x, y, row, face, slope, h, m, dx, dy) {
  out.d = 0; if (m === 1) { out.e = 0; return 0; }
  const up = y - row, l = Math.hypot(dx, dy, 1), li = (dx * .55 + .72 - dy * .5) / l, dit = bay(x, row) * .09; let s = .52 + (li - .72) * .75; out.e = 0;
  const pick = (r, v) => r[clamp(Math.floor((v + dit) * r.length), 0, r.length - 1)], light = (r, v, e = 1) => { out.e = e; return r[clamp(v, 0, r.length - 1)]; }, fog = c => { const k = !NORTH && y < 1260 ? Math.round(smooth01(1260, FAR, y) * 6) / 6 : 0; return k ? mixc(c, HAZE, k * .62) : c; };
  const fine = (noise(x * .35, y * .5) - .5) * .13;
  if (m === 9) return moving(x, y, 0, row);
  if (m === 4) return paintBuilt(x, y, row, face, h, li, pick, light);
  if (m === 8 || m === 13 || m === 14) return paintDeck(x, y, row, face, h, m, li, pick, light, fine);
  if (m === 2) { const n = (noise(x * .05, row * .16) - .5) * .2, wet = shore(x, y) < 0; return fog(pick(wet ? K.rock : K.tan, .5 + (li - .66) + (noise(x * .2, row * .2) - .5) * .26 + n - (wet && up < 20 ? .2 : 0))); }
  const ve = m === 17 || m === 18 ? 9 : lineD(VEIN, x, y) + (noise(x * .08, y * .1) - .5) * 3.4;
  if (m === 3) { // the mountain: warm at the foot, grey and violet towards the summit, folds in light and shadow
    const H = h - 200, n = noise(x * .03 + 7, y * .012 + up * .01) - .5, hi = smooth01(170, 400, H + n * 130 + dit * 300), v = .5 + (li - .66) * 1.02 + n * .24 + (noise(x * .11, row * .09) - .5) * .16 + fine;
    if (ve < 1.4) { if (ve < -3) return light(K.vio, ve < -5 ? 3 : 2, 2); if (ve < -1.2) return light(K.vio, 1, 2); return K.hole[ve < 0 ? 2 : 1]; } return fog(pick(hi > .5 ? K.ash : hi > .16 ? K.dust : K.umber, v)); }
  // striped walls: every layer has its own colour; dark and wet above the lake, violet light at the bottom of the canyon
  if ((m === 5 || !m || m === 18 || m === 16) && slope > 2.4 && (face || m === 5)) { const can = gap(x, y) < 20, sea = !can && shore(x, y) < 90, v = up + (noise(x * .011, y * .02) - .5) * 18 + (noise(x * .07, up * .1) - .5) * 4, c = K.strata[((Math.floor(v / 9.5) % 10) + 10) % 10], cr = noise(x * .085, row * .012) * .6 + noise(x * .2, row * .05) * .4, w = cr < .36 ? .62 : clamp((can || sea ? .5 * smooth01(130, 16, up) : .1) + (.62 - li) * .7 + dit * 1.4 + (cr < .44 ? .2 : 0), 0, .7);
    if (can && up < 74 && cr < .4 + (74 - up) * .0012 && noise(x * .05 + 9, row * .03) > .5) return light(K.vio, up < 34 ? 1 : 0, 1); return fog(mixc(c, can ? K.hole[2] : sea ? K.sea[1] : K.dark[2], Math.round(w * 8) / 8)); }
  const n = fbm(x * .02, y * .03), rd = lineD(ROAD, x, y), tr = Math.min(lineD(TRAIL, x, y), climbD(x, y)), wear = (noise(x * .05, y * .07 + 50) - .5) * 16; s = .56 + (li - .72) * .85 + (n - .5) * .4 + fine;
  if (m === 18) { const v = noise(x * .03, y * .04); if (h < 40) return v > .55 ? light(K.vio, v > .7 ? 2 : 1, 1) : pick(K.floor, .3 + fine); return pick(K.wet, .34 + fine); }
  if (m === 17) { const d = shore(x, y), w = Math.sin(d * .24 + n * 7); return pick(d < 40 ? K.wet : K.dust, s - (d < 40 ? .1 : 0) + (w > .9 ? .16 : 0)); }
  if (m === 12) { // the climb and the platform below the crystal
    const top = muE(x, y) < .27; if (top) { const e = plates(x, y * 1.4, 34); if (ve < 0) return light(K.vio, ve < -3 ? 3 : 2, 2); return pick(K.ash, e < 1.5 ? .16 : .62 + (plates.id - .5) * .2 + (li - .72) + fine); } if (tr > -2.5) return pick(K.dust, .3 + fine); if (((y + 900) % 7) < 1.6) return pick(K.dust, .46 + (li - .66) * .5 + fine); return pick(K.dust, .66 + (li - .66) * .7 + (n - .5) * .3 + fine); }
  if (ve < .8 && !(rd < -4)) { if (ve < -3.4) return light(K.vio, ve < -5.4 ? 3 : 2, 2); if (ve < -1.6) return light(K.vio, 1, 2); return K.hole[ve < 0 ? 1 : 2]; }
  if (m === 16) { if (tr + wear * .5 < 0) return pick(K.floor, .72 + (li - .72) * .8 + fine); const e = plates(x + noise(x * .04, y * .05) * 16, y * 1.35, 46); return pick(K.floor, e < 1.3 ? .14 : s - .06 + (plates.id - .5) * .14); }
  if (rd + wear < 0) { const p = plates(x, y * 1.5, 24); return pick(K.road, p < 1.5 ? .26 : .62 + (li - .72) * .7 + (n - .5) * .3 + (plates.id - .5) * .2 + fine); }
  if (tr + wear * .5 < 0) return fog(pick(K.trail, .58 + (li - .72) * .8 + (n - .5) * .4 + fine));
  for (const [a, b, w, d] of HOUSES) if (Math.abs(x - a) < w && Math.abs(y - b) < d) { const e = plates(x, y * 1.4, 26); return pick(noise(x * .03, y * .04) > .5 ? K.umber : K.brick, e < 1.4 ? .2 : .56 + (plates.id - .5) * .2 + fine); }
  if (Math.abs(x - PROOF.x) < 420 && Math.abs(y - PROOF.y - 50) < 190) for (const [a, b, r0] of SCORCH) { const q = Math.hypot(x - a, (y - b) * 1.6) / r0, z = noise(x * .06, y * .08); if (q < 1.1) { if (q < .5 + (z - .5) * .5) return pick(K.dark, .3 + (n - .5) * .5 + fine); if (Math.abs(q - .72) < .03 || Math.abs(q - .98) < .024) return pick(K.dark, .62); } }
  const jx = x + (noise(x * .05, y * .06) - .5) * 60, jy = y + (noise(x * .05 + 9, y * .06) - .5) * 44, z = zone(jx, jy); if (chalkAt(x, y)) return GROUND[z][z ? 5 : 1];
  // the cracked plates: large ones, each broken into smaller ones
  const e = plates(x + noise(x * .04, y * .05) * 18, y * 1.35, 98), id = plates.id, on = noise(x * .006 + 7, y * .008 + 3), wd = .8 + on * 2.2; if (e < wd) return fog(pick(GROUND[z], z === 4 ? .08 : .2)); if (e < wd + 1.8 && dy > -.3) s += .09;
  if (on > .42 || z > 2) { const e2 = plates(x + noise(x * .06 + 5, y * .07) * 12 + 900, y * 1.35, 31); if (e2 < .85) return fog(pick(GROUND[z], s - .24)); s += (plates.id - .5) * .05; }
  return fog(pick(GROUND[z], s + (id - .5) * .12));
}
// burnt rings around the proof stone: somebody was at work here
const SCORCH = [[5110, 1700, 66], [5400, 1850, 74], [5480, 1690, 56]];
// bridges and aqueduct: blocks of stone, round arches you can look through
function paintDeck(x, y, row, face, h, m, li, pick, light, fine) {
  if (deck(x, y) < 0) return pick(K.brick, .4 + fine); const p = deck.p, u = deck.t * p.l, s = deck.s, top = lerp(p.ha, p.hb, deck.t) + p.s * 4 * deck.t * (1 - deck.t), z = y - row, down = top - z;
  if (face && down > -1) {
    let open = -1; // how far inside an opening this spot is
    if (p.t === 'aq') { const w = 72, a = ((u + 900) % w) - w / 2, q = z - p.g; open = q < 44 ? 25 - Math.abs(a) : 25 - Math.hypot(a, q - 44); if (z < p.g - 6) open = 30; }
    else if (p.t === 'old') { const q = z - 14, a = u - p.l * .5, f = r => 1 - Math.hypot(a / r, q / 118); open = f(262) * 118; for (const c of [-1, 1]) { const b = Math.abs(a - c * 318); if (q > 40) open = Math.max(open, q < 84 ? 24 - b : 24 - Math.hypot(b, q - 84)); } }
    else if (p.t === 'int') open = down - 24 - 170 * Math.abs(2 * deck.t - 1) ** 3.2;
    else if (p.t === 'slab') open = down - 9;
    if (open > 8 || open > 0 && p.t === 'slab') return under(x, y, row, p.t === 'aq'); if (open > 0) return pick(K.brick, .8 + fine); if (open > -3 && p.t !== 'aq') return pick(K.brick, .2);
    const r = Math.floor(down / 12), q = ((u + (r & 1) * 14) % 28 + 28) % 28, wv = p.t === 'int' ? Math.abs(noise(u * .03 + 5, z * .04) - .5) : 1; if (wv < .03 && deck.t > .5) return light(K.vio, wv < .014 ? 2 : 1, 2); if (p.t === 'aq' && down < 9) return pick(K.brick, down > 7 ? .2 : .78 + fine);
    return pick(p.t === 'int' ? K.rock : K.brick, ((down % 12 + 12) % 12 < 1.2 || q < 1.2 ? .22 : .5 + (ih(Math.floor((u + (r & 1) * 14) / 28), r) - .5) * .2) + fine - (p.t === 'old' && z < 60 ? .14 : 0));
  }
  if (m === 14) return Math.abs(s) < 7 ? light(K.vio, noise(u * .05, s * .3) > .5 ? 2 : 1, 1) : pick(K.brick, .84 + fine); const pal = p.t === 'int' ? K.rock : K.brick; if (m === 13) return pick(pal, face ? .5 + fine : (u % 88 < 17 ? .94 : .84) + fine);
  const a = Math.floor(u / 30), b = Math.floor((s + 200 + (a & 1) * 15) / 30), e = Math.min(u - a * 30, s + 200 + (a & 1) * 15 - b * 30), wv = p.t === 'int' ? Math.abs(noise(u * .02 + 3, s * .05) - .5) : 1; if (wv < .022) return light(K.vio, 2, 2); return pick(pal, e < 1.5 ? .26 : .62 + (ih(a, b) - .5) * .2 + (noise(x * .02, y * .03) - .5) * .24 + fine);
}
function paintBuilt(x, y, row, face, h, li, pick, light) {
  built(x, y); const p = built.p, fine = (noise(x * .3, row * .35) - .5) * .16; if (!p) return pick(K.brick, (face ? .5 : .8) + fine); // the pillars of the weir
  const b = base(p.x, p.y), up = (face ? p.y + p.d : y) - row - b, r = Math.floor(up / 10), u = (p.w > p.d ? x : y) + (r & 1) * 10, br = ((up % 10) + 10) % 10 < 1 || ((u % 20) + 20) % 20 < 1 ? -.2 : (ih(Math.floor(u / 20), r) - .5) * .18, sandy = noise(x * .02 + 4, row * .03) > .56;
  if (!face) return pick(sandy ? K.road : K.brick, .84 + (li - .7) * .3 + br * .4 + fine);
  if (p.t === 'wall' && p.w > 44 && !p.low) { const q = Math.abs((((x - p.x + 900) % 58) + 58) % 58 - 29); if (q < 7 && up > 17 && up < 36 && p.w - Math.abs(x - p.x) > 14) return K.hole[up < 20 ? 2 : 1]; if (q < 9.5 && up > 14 && up < 39 && p.w - Math.abs(x - p.x) > 12) return pick(K.brick, .84 + fine); }
  return pick(sandy ? K.road : K.brick, .52 + br + fine + (up < 7 ? -.14 : 0));
}
// how high things can reach up here: this much land south of a square has to be looked at too
function tallest(X0, R0) { return X0 > 2700 && X0 < 5250 && R0 > 600 && R0 < 2100 ? 720 : R0 > 3400 && X0 > 2900 ? 240 : 330; }
const MOVES = new Set([9]); // lake, river and stream
// ---------------------------------------------------------------- where you can walk
const BARRED = new Set([1, 2, 3, 4, 9, 13, 14]), barred = m => BARRED.has(m);
function solid(x, y) {
  if (!WEST && x < 18 || !EAST && x > WW - 18 || !NORTH && y < 1072 || !SOUTH && y > WH - 40) return true; for (const f of FEET) if (Math.abs(x - f[0]) < f[2] && Math.hypot((x - f[0]) / f[2], (y - f[1]) / f[3]) < 1) return true;
  const h = yOf(x, y); if (BARRED.has(heightAt.m)) return true; for (const [a, b] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) if (Math.abs(yOf(x + a, y + b) - h) > 7) return true; return false;
}
