// ================================================================ The land of Hypothesis Hinterlands: cracked ground, two shrines, runestones, mountains and a deep gorge
// Everything here is pure calculation: ask heightAt(x, y) how high the land is and paint(...) what colour it has.
const K = {
  sand: R('#3a3026 #5e4e38 #86704c #ac9264 #ccb27e #e2cc9a #f2e2ba'), road: R('#221f28 #383440 #524c58 #6e6672 #8c848c #aca4a6'), trail: R('#2e2630 #4a3e48 #685862 #88767a #a69496 #c2b2ae'), rock: R('#14111a #252030 #3a3344 #554c5c #726878 #928894 #b8aeb2'), tan: R('#221c1e #3a3030 #584a46 #7a685c #9c8874 #bca890 #d8c8ae'), slate: R('#0e0c14 #1a1722 #2a2634 #3e384a #565066 #746c84'),
  dark: R('#0b0911 #15121d #221d2c #322b40 #473e58 #625874'), vio: R('#2c0c58 #5a20b0 #9448f0 #c88cff #f0dcff'), hole: R('#07040e #100a1a #1e1230 #341a5a #6030a8 #9c58f0 #e0c0ff'), dead: R('#141018 #241d28 #3a303c #524652 #6e606a'), cloth: R('#2e2620 #4c4032 #6e5e48 #928062 #b6a282 #d6c6a4'), ash: R('#211d28 #38323e #554d5a #766e7a #988f98 #bcb2b4'),
  brick: R('#1c1822 #302a38 #4a4252 #686070 #888090 #a8a0ac'), mauve: R('#2b2630 #453e49 #625863 #807380 #9e9098 #bbaeb1'), gilt: R('#4c4030 #6e5c42 #947e5c #b69e74 #cfb88a #e4d2a6'), mount: R('#1a1722 #2c2736 #423b4e #5a5166 #746a7c #92889a'), pine: R('#12161a #1e2428 #2e3434 #40463e #565a4c #70705c'), grove: R('#1a1c1e #2a2e2a #3e4438 #565a48 #706f58 #8a876c'),
  grass: R('#3a3424 #5e5434 #867848 #ae9c64'), leaf: R('#0e1614 #18241e #26382c #38503a #50684a'), fir: R('#0a0f12 #11191b #1a2627 #273634 #394a42 #526052'), gold: R('#b87818 #ffc840 #fff0a0'), blue: R('#3878c8 #70b8f0 #c0e8ff #ffffff'), lamp: R('#8a3c14 #e08428 #ffc458 #fff0b4'), fire: R('#c04818 #f08828 #ffc850 #fff4c0'), pool: R('#14121c #211f2c #32303e #4a4856 #686674 #94929e #d4d2da'), moss: R('#171b17 #252c20 #38422c #505c3a #6e7a4c'), plank: R('#1c1618 #32282a #4c3c38 #6a5648 #8a7460 #aa947a'),
};
// ---------------------------------------------------------------- where everything is (positions follow the painted map)
const CAMP = { x: 5760, y: 3900 }, GATE = { x: 2587, y: 1740 }, ALPHA = { x: 1190, y: 3060 }, BETA = { x: 2464, y: 2720 }, ALEPH = { x: 5900, y: 3040 }, BASE8 = { x: 5760, y: 3900, a: 440, b: 225 }, PEAK = { x: 4560, y: 1520, h: 330, sx: 330, sy: 150 }, FALL = { x: 3900, w: 250, y: 3150 }, POOL8 = { x: 3900, y: 3310, a: 440, b: 185 };
// name, centre, size, arrival point
const PLACES = [
  ['The Zeta-Zero Alignment', 1390, 1960, 620, 1386, 2110], ['Alpha Shrine', 1190, 3060, 420, 1190, 3260], ['Beta Shrine', 2464, 2720, 380, 2464, 2890], ['The Trail of Significance', 3300, 2900, 520, 3212, 2960], ['0.05 Summit', 4560, 1520, 420, 4560, 1580], ['0.01 Spire', 5420, 1500, 380, 5250, 1800],
  ['The Falsifiability Falls', 3900, 3300, 520, 3640, 3560], ['The Aleph Grove', 5900, 3040, 460, 5800, 3170], ['Field Research Base', 5760, 3900, 520, 5700, 3960],
];
const ROAD = lines([curve([[760, 4400, 44], [1300, 4020, 42], [1936, 3585, 40], [2500, 3260, 38], [3212, 2960, 36], [3700, 2720, 34], [4060, 2590, 32], [4400, 2560, 28]])]);
const RAMP = lines([[[2560, 3960, 26], [2820, 4130, 26], [3200, 4270, 26], [3500, 4240, 26], [3740, 4080, 24]], [[4900, 3820, 24], [4800, 4020, 24], [4600, 4180, 24], [4340, 4240, 24], [4250, 4000, 20]]].map(curve));
const TRAIL0 = [
  [[2587, 1800, 24], [2620, 2000, 22], [2900, 2120, 22], [3168, 2240, 22], [3600, 2330, 22], [3900, 2420, 22], [4060, 2590, 22]], [[2587, 1810, 20], [2200, 1990, 20], [1800, 2090, 20], [1386, 2120, 22], [900, 2100, 20], [560, 2260, 18], [420, 2700, 18], [568, 3190, 20], [860, 3290, 20], [1190, 3270, 26], [1600, 3300, 20], [1936, 3585, 22]], [[2620, 2000, 18], [2560, 2400, 18], [2700, 2700, 18], [2884, 2799, 20], [3080, 2990, 20]], [[2700, 2700, 18], [2464, 2880, 24], [2300, 3080, 18], [2360, 3330, 18]],
  [[4400, 2560, 24], [4560, 2700, 20], [4760, 2710, 22], [4960, 2715, 24], [5160, 2760, 22], [5240, 2978, 20], [5560, 3120, 20], [5880, 3180, 22]], [[4400, 2560, 24], [4560, 2300, 20], [4700, 2050, 20], [4811, 1849, 20], [4600, 1760, 20], [4400, 1660, 18], [4470, 1570, 18], [4560, 1550, 24]], [[4811, 1849, 18], [5150, 1880, 18], [5700, 1900, 18], [6120, 2050, 18], [6200, 2500, 18], [6240, 2900, 18], [5880, 3180, 20]], [[5240, 2978, 18], [5080, 3300, 18], [4960, 3560, 18], [4884, 3800, 20]], [[4884, 3800, 20], [5180, 3900, 22], [5400, 3925, 24], [5620, 3965, 24]], [[5880, 3180, 18], [6300, 3350, 18], [6440, 3800, 18], [6300, 4260, 18], [5700, 4320, 18], [5200, 4180, 18], [4900, 3820, 18]],
  [[1936, 3585, 18], [2435, 3890, 20], [2560, 3960, 22]], [[568, 3190, 16], [360, 3600, 16], [420, 4060, 16], [760, 4300, 18]], [[2620, 2000, 14], [3000, 1700, 14], [3400, 1700, 14], [3700, 1950, 14], [4300, 1980, 14], [4700, 2050, 14]], [[560, 2260, 14], [360, 1800, 14], [560, 1500, 14], [1300, 1440, 14], [2000, 1480, 14], [2587, 1810, 16]], [[4560, 2700, 14], [4420, 2820, 14]], [[2435, 3890, 14], [2700, 3600, 14], [3020, 3300, 14], [3212, 2960, 14]],
].map(curve);
let TRAIL1 = TRAIL0, TRAIL = lines(TRAIL0);
const RIVER0 = [curve([[6600, 2220, 46], [6000, 2300, 46], [5456, 2440, 50], [5060, 2560, 54], [4940, 2740, 58], [4640, 2880, 66], [4260, 2970, 96], [3960, 3050, 110], [3900, 3190, 120]]), curve([[3930, 3440, 60], [4060, 3700, 46], [3990, 4000, 46], [4060, 4240, 50], [4080, 4470, 56]])], BRIDGE = lines([curve([[4800, 2712, 26], [4960, 2715, 26], [5120, 2740, 26]]), curve([[6190, 2150, 24], [6200, 2280, 24], [6205, 2420, 24]])]);
let RIVER = lines(RIVER0); const RIVER1 = SOUTH ? curve([[3930, 3440, 60], [4060, 3700, 46], [3990, 4000, 46], [4050, 4180, 34], [4085, 4290, 16], [4070, 4360, 0]]) : RIVER0[1];
// violet cracks: from the shrines, along the runestones, and down from the mountains
const MONO = [[616, 1960, 44, 150], [910, 1850, 50, 180], [1386, 1950, 78, 270], [1800, 1850, 50, 180], [2150, 1960, 42, 160]];
const VEIN = (() => {
  const big = [[[616, 1985, 7], [760, 1930, 9], [910, 1885, 9], [1120, 1950, 11], [1386, 1990, 14], [1600, 1930, 11], [1800, 1885, 9], [1990, 1940, 8], [2150, 1985, 6]], [[1386, 1990, 10], [1300, 2220, 8], [1420, 2420, 3]], [[1190, 3120, 14], [880, 3240, 10], [560, 3360, 5], [300, 3330, 2]], [[1240, 3130, 14], [1560, 3230, 11], [1860, 3420, 8], [2080, 3480, 3]], [[1180, 3140, 12], [1130, 3440, 8], [900, 3680, 3]], [[1150, 3020, 10], [860, 2860, 7], [640, 2780, 2]], [[1250, 3020, 10], [1560, 2880, 6], [1760, 2900, 2]], [[2480, 2790, 11], [2620, 3040, 8], [2700, 3180, 4]], [[2430, 2780, 10], [2120, 2860, 7], [1900, 2980, 2]], [[2520, 2760, 10], [2820, 2660, 6], [3040, 2740, 2]],
    [[4240, 1770, 6], [4200, 1880, 9], [4320, 2080, 9], [4540, 2240, 11], [4480, 2420, 10], [4430, 2600, 5]], [[5300, 1640, 9], [5160, 1900, 9], [4860, 2120, 10], [4540, 2240, 11]], [[3860, 1680, 7], [3980, 1960, 8], [4200, 2160, 8], [4540, 2240, 9]], [[5560, 1700, 7], [5640, 2000, 6], [5520, 2200, 2]], [[6180, 1720, 7], [6060, 1960, 6], [5900, 2120, 2]], [[5880, 3110, 9], [5640, 3020, 6], [5440, 2860, 2]], [[5940, 3110, 9], [6200, 3180, 6], [6420, 3120, 2]]], all = big.map(curve), r = rng(808);
  for (const c of all.slice()) for (let i = 5; i < c.length - 4; i += 4 + (r() * 4 | 0)) { const p = c[i], q = c[i + 1], s = r() < .5 ? -1 : 1, a = Math.atan2(q[1] - p[1], q[0] - p[0]) + s * (.5 + r() * .7), l = 34 + r() * 90, b = a + s * (r() - .4), m = [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l * .7, p[2] * .4]; all.push(curve([[p[0], p[1], p[2] * .6], m, [m[0] + Math.cos(b) * l, m[1] + Math.sin(b) * l * .7, .4]])); } return lines(all);
})();
const inE = (o, x, y) => Math.hypot((x - o.x) / o.a, (y - o.y) / o.b), jag = (x, y) => (noise(x * .006 + 11, y * .008) - .5) * .5 + (noise(x * .04, y * .05) - .5) * .09;
// the deep gorge: how far inside it a point lies (negative = inside); the north side bends round the waterfall
const gorge = (x, y) => { const X = Math.abs(x - 3900); if (y < 3060 || X > 900) return 99; const q = Math.min(1, Math.max(0, X - 300) / 400), j = X < 290 && y < 3300 ? 0 : (noise(x * .012, y * .012) - .5) * 90 + (noise(x * .05, y * .05) - .5) * 26; return Math.max(FALL.y + 330 * q * q - y, X - 700) + j; };
const GILT = [[5760, 3900, 470, 260], [3100, 2480, 1300, 420], [2350, 4150, 760, 330], [4900, 3250, 420, 260], [4700, 2560, 560, 200], [5640, 2620, 420, 200], [2100, 2560, 520, 260], [2900, 3420, 360, 200]], FOREST = [[150, 2500, 330, 560], [160, 3850, 380, 620], [2960, 1800, 260, 110], [3950, 2130, 280, 90], [5330, 2230, 330, 100], [420, 1350, 520, 200], [1900, 1300, 700, 150]];
// which part is this? 0 violet-grey ground, 1 golden ground, 2 mountains, 3 pine woods, 4 the Aleph Grove
function zone(x, y) { const j = jag(x, y); if (peaks8(x, y) > 26 + j * 30) return 2; if (Math.hypot((x - ALEPH.x) / 520, (y - ALEPH.y - 20) / 300) + j < .9) return 4; for (const [a, b, c, d] of FOREST) if (Math.hypot((x - a) / c, (y - b) / d) + j < 1) return 3; for (const [a, b, c, d] of GILT) if (Math.hypot((x - a) / c, (y - b) / d) + j * 1.2 < 1) return 1; return 0; }
const rot = (x, y) => { const d = lineD(VEIN, x, y); return d < 46 ? .75 * (1 - Math.max(0, d) / 46) : 0; }, meadow = (x, y) => noise(x * .0022 + 33, y * .003 + 5);
// ---------------------------------------------------------------- mountains: the climbable summit, the needle and their neighbours
const RIDGE = [[5420, 1500, 230, 105, 360, 1], [5300, 1580, 110, 70, 150, 1], [5560, 1560, 120, 70, 170, 1], [3960, 1500, 270, 120, 230, 0], [3480, 1380, 240, 100, 150, 0], [6280, 1600, 260, 130, 260, 0], [5900, 1330, 260, 90, 190, 0], [5010, 1330, 200, 90, 180, 0], [3000, 1300, 240, 80, 90, 0]];
function peaks8(x, y) {
  if (y > 2060 || x < 2500) return 0; const n = noise(x * .02, y * .026), fold = Math.abs(noise(x * .011 + 5, y * .008) - .5) * 2; let h = 0;
  for (const [a, b, c, d, e, sharp] of RIDGE) { const E = Math.hypot((x - a) / c, (y - b) / d) / 1.45; if (E < 1) h = Math.max(h, e * (sharp ? (1 - E) ** 1.7 : (1 - E) ** 1.15) * (.82 + n * .3) + (1 - E) * 26 * fold); }
  const s = PEAK.h * bump(x, y, PEAK.x, PEAK.y, PEAK.sx, PEAK.sy); if (s > 2) h = Math.max(h, s + (fold - .4) * 24 * smooth01(8, 60, s) * smooth01(14, 70, lineD(TRAIL, x, y)) * smooth01(PEAK.h - 4, PEAK.h - 60, s)); return h * smooth01(1.02, .97, y / 2030);
}
// ---------------------------------------------------------------- shrines, runestones, markers
const PARTS = [], part = (t, x, y, o) => { const p = { t, x, y, id: PARTS.length, ...o }; PARTS.push(p); return p; };
part('shrine', ALPHA.x, ALPHA.y, { w: 104, d: 30, h: 250, eye: 1 }); part('shrine', BETA.x, BETA.y, { w: 84, d: 26, h: 196 }); for (const [s, w, h] of [[ALPHA, 104, 176], [BETA, 84, 140]]) for (const i of [-1, 1]) part('post', s.x + i * (w + 10), s.y + 12, { w: 17, d: 13, h });
for (const [x, y, w, h] of MONO) part('mono', x, y, { w, d: w * .55, h }); for (const [x, y, w, h] of [[3180, 2170, 28, 62], [3930, 2500, 36, 84], [1560, 4330, 34, 78], [4560, 1490, 22, 74], [2150, 3300, 26, 52], [2960, 2880, 26, 56], [1300, 3850, 28, 58]]) part('mono', x, y, { w, d: w * .55, h, small: 1 });
const BUILT = index(PARTS, p => [p.x - p.w - 12, p.y - p.d - 12, p.x + p.w + 12, p.y + p.d + 12]);
function built(x, y) {
  let h = 0; built.p = null;
  for (const p of at(BUILT, x, y)) {
    const X = x - p.x, Y = y - p.y, ax = Math.abs(X) / p.w, ay = Math.abs(Y) / p.d; if (ax > 1 || ay > 1) continue; let v = p.h;
    if (p.t === 'shrine') v = p.h * (.7 + .3 * Math.sqrt(Math.max(0, 1 - ax ** 1.5))) + (ax < .05 ? 12 : 0);
    else if (p.t === 'post') { const e = Math.hypot(ax, ay); if (e > 1) continue; v += (1 - e) * 60; }
    else { const e = Math.max(ax + ay * .12, ay) + (noise(x * .08 + p.id * 7, y * .1) - .5) * .12; if (e > 1) continue; v = p.h * (.9 + X / p.w * (p.id & 1 ? .1 : -.1)) - Math.max(0, e - .72) * 40 + (noise(x * .06, p.id * 3) - .5) * 10; }
    if (v > h) { h = v; built.p = p; }
  }
  return h;
}
// ---------------------------------------------------------------- the shape of the land
const STEPS8 = [[ALPHA.x, ALPHA.y + 10, 178, 84], [BETA.x, BETA.y + 8, 146, 70]], QUIET = [[GATE.x, GATE.y + 40, 170, 280], [ALPHA.x, ALPHA.y + 20, 240, 420], [BETA.x, BETA.y + 20, 210, 360], [1386, 1960, 860, 1040], [ALEPH.x, ALEPH.y, 260, 460], [CAMP.x, CAMP.y, 600, 760], ...PARTS.filter(p => p.small).map(p => [p.x, p.y, 60, 140])], QUIETS = index(QUIET, q => [q[0] - q[3], q[1] - q[3], q[0] + q[3], q[1] + q[3]]);
const calm = (x, y) => { let k = Math.min(smooth01(14, 110, lineD(ROAD, x, y)), smooth01(14, 90, lineD(TRAIL, x, y)), smooth01(16, 90, lineD(RAMP, x, y)), smooth01(20, 110, lineD(RIVER, x, y)), smooth01(10, 90, gorge(x, y))); for (const q of at(QUIETS, x, y)) k = Math.min(k, smooth01(q[2], q[3], Math.hypot(x - q[0], (y - q[1]) * 1.4))); return k; };
const near = (x, y, r) => lineD(TRAIL, x, y) < r || lineD(ROAD, x, y) < r || lineD(RIVER, x, y) < r || lineD(RAMP, x, y) < r || lineD(VEIN, x, y) < r - 20;
const CRAG = (() => { const r = rng(8181), o = []; for (let t = 0; t < 3000 && o.length < 74; t++) { const x = 90 + r() * 6420, y = 1130 + r() * 3230, w = 18 + r() * r() * 50; if (calm(x, y) < .95 || peaks8(x, y) > 4 || near(x, y, w + 34) || gorge(x, y) < w + 40 || o.some(c => Math.hypot(c[0] - x, c[1] - y) < c[2] + w + 60 && r() < .85)) continue; o.push([x, y, w, w * (.6 + r() * .25), 16 + w * (.5 + r() * .6)]); }
  if (WEST) TRAIL = lines(TRAIL1 = [...TRAIL0, curve([[-316, 1870, 18], [-106, 1810, 18], [124, 1780, 18], [360, 1800, 16]]), curve([[-466, 2740, 18], [-236, 2790, 18], [44, 2760, 18], [244, 2720, 18], [420, 2700, 18]]), curve([[-316, 4100, 18], [-116, 4110, 18], [144, 4080, 18], [420, 4060, 16]])]); // three ways west to Data Delta
  if (SOUTH) { TRAIL = lines(TRAIL1 = [...TRAIL1, curve([[760, 4400, 26], [720, 4540, 20], [800, 4720, 18], [960, 4900, 18], [1060, 5080, 18], [1260, 5270, 18]]), curve([[3540, 4235, 24], [3490, 4360, 24], [3410, 4520, 26], [3310, 4680, 28], [3250, 4820, 30], [3240, 4920, 32]]), curve([[5700, 4320, 18], [5760, 4480, 18], [5700, 4680, 18], [5620, 4900, 18], [5570, 5080, 18], [5600, 5250, 18]])]); RIVER = lines([RIVER0[0], RIVER1]); } // three ways south to The Nexus; the middle one climbs out of the gorge, where its stream seeps away
  // in the joined land three ways lead east to Stochapolis, and the river comes out of a spring before the border
  if (!EAST) return o; TRAIL = lines([...TRAIL1, curve([[6120, 2050, 18], [6320, 1965, 18], [6500, 1930, 18], [6700, 1960, 18], [6880, 2060, 18], [6986, 2200, 20]]), curve([[6300, 3350, 18], [6470, 3260, 18], [6640, 3180, 18], [6780, 3100, 18], [6916, 3000, 20]]), curve([[6440, 3800, 18], [6560, 3900, 18], [6700, 4010, 18], [6840, 4070, 18], [6956, 4080, 20]])]); RIVER = lines([RIVER0[0].filter(p => p[0] < 6400), RIVER1]);
  return o.filter(c => lineD(TRAIL, c[0], c[1]) > c[2] + 24); })();
const BLOCKS = index(CRAG, c => [c[0] - c[2] - 20, c[1] - c[3] - 20, c[0] + c[2] + 20, c[1] + c[3] + 20]), FAR = 1010, FLOOR = 10;
function base(x, y) { return 44 + 120 * smooth01(1500, 2950, y) - 84 * smooth01(3250, 4250, y) + (fbm(x * .0019, y * .0026) - .5) * 44 * smooth01(700, 1000, Math.hypot(x - 3900, (y - 3200) * 1.3)); }
function heightAt(x, y) {
  if (y < FAR + (noise(x * .012, 8) - .5) * 44) { heightAt.m = 1; return 0; }
  const cm = calm(x, y), pk = peaks8(x, y); let m = 0, h = base(x, y);
  const tk8 = smooth01(.2, .6, cm) * smooth01(14, 0, pk); if (tk8 > 0) { const q = (h + (noise(x * .009, y * .012) - .5) * 30) / 32, f = Math.floor(q), t = q - f, s = (f + smooth01(.42, .54, t)) * 32; h = lerp(h, s, tk8); if (t > .4 && t < .56 && cm > .5) m = 5; }
  h += (fbm(x * .008, y * .011) - .5) * 12 * cm + pk; if (pk > 26) m = 3;
  for (const c of at(BLOCKS, x, y)) { const E = Math.hypot((x - c[0]) / c[2], (y - c[1]) / c[3]) + (noise(x * .05, y * .06) - .5) * .4; if (E < 1) { h += c[4] * Math.sqrt(1 - E * E) * (.75 + noise(x * .06 + 5, y * .08) * .5); m = 2; } }
  const g = gorge(x, y), rp = lineD(RAMP, x, y);
  if (g < 0 || rp < 60) { const top = h, low = FLOOR + (noise(x * .012, y * .016) - .5) * 5, fall = Math.abs(x - FALL.x) < FALL.w && y < 3300; let v = g >= 0 ? top : g < -46 || fall ? low : g < -20 ? lerp(low, top, .42) + (noise(x * .05, y * .06) - .5) * 14 : lerp(low, top, .78) + (noise(x * .05, y * .06) - .5) * 12; const up = SOUTH ? smooth01(4270, 4700, y) : 0; if (up) v = lerp(v, top, up); if (g < 0 && up < .62 + (noise(x * .03, y * .04) - .5) * .5) m = g < -46 || fall ? 11 : 10; if (rp < 60) { const k = smooth01(56, 4, rp), t = x < 3900 ? smooth01(2900, 3480, x) : smooth01(4860, 4400, x); v = lerp(v, lerp(base(x, y), FLOOR, t), k); if (rp < 10) m = 14; } h = v; }
  if (h < 60 && inE(POOL8, x, y) + (noise(x * .02, y * .03) - .5) * .2 < 1 && y > 3153) { heightAt.m = 9; return 4; }
  { const d = Math.min(lineD(RIVER, x, y), y < 3200 ? (Math.hypot((x - FALL.x) / 236, (y - 3140) / 130) - 1) * 130 : 999) + (noise(x * .02, y * .026) - .5) * 26; if (d < 24) { const low = g < 0; if (d < 0 && !(low && y < 3300)) { if (lineD(BRIDGE, x, y) < 0) { heightAt.m = 8; return base(x, y) + 3; } heightAt.m = 9; return low ? 4 : h - 11; } if (d < 14 && !low) { h -= 5 * smooth01(14, 0, d); if (!m) m = 18; } } if (!(g < 0) && lineD(BRIDGE, x, y) < 0 && d < 24) { heightAt.m = 8; return base(x, y) + 3; } }
  for (const [a, b, c, d] of STEPS8) { const e = Math.max(Math.abs(x - a) - c, (Math.abs(y - b) - d) * 1.2); if (e < 0) { h = base(a, b) + Math.min(3, Math.floor(-e / 15) + 1) * 6; m = 7; } }
  const bh = built(x, y); if (bh > 4) { const p = built.p; h = base(p.x, p.y) + peaks8(p.x, p.y) + bh; m = 4; }
  heightAt.m = m; return h;
}
// ---------------------------------------------------------------- colouring
const WAVE = (() => { const t = new Float32Array(262144); for (let j = 0; j < 512; j++) for (let i = 0; i < 512; i++) { const u = i / 32, v = j / 32, a = clamp(u - 14, 0, 2) / 2, b = clamp(v - 14, 0, 2) / 2; let n = noise(u + 40, v + 40); if (a) n = lerp(n, noise(u + 24, v + 40), a); if (b) n = lerp(n, a ? lerp(noise(u + 40, v + 24), noise(u + 24, v + 24), a) : noise(u + 40, v + 24), b); t[j << 9 | i] = n; } return t; })(), wave = (u, v) => WAVE[(v * 32 & 511) << 9 | u * 32 & 511];
function moving(x, y, t) { const foam = y > 3150 && y < 3280 && Math.abs(x - FALL.x) < FALL.w + 30 ? .42 * (1 - (y - 3150) / 130) : 0, n = wave(x * .016 + t * .22, y * .07 - t * .05) * .7 + wave(x * .05 + t * .3, y * .17) * .3; moving.k = 0; return K.pool[clamp(Math.floor((n * .95 - .06 + foam + bay(x, y) * .1) * 7), 0, n + foam > .74 ? 6 : 4)]; }
const HAZE = hex('#4a4056'), GROUND = [K.mauve, K.gilt, K.mount, K.pine, K.grove];
function paint(x, y, row, face, slope, h, m, dx, dy) {
  if (m === 1) { out.e = 0; return 0; }
  const up = y - row, l = Math.hypot(dx, dy, 1), li = (dx * .55 + .72 - dy * .5) / l, dit = bay(x, row) * .09; let s = .52 + (li - .72) * .75; out.e = 0;
  const pick = (r, v) => r[clamp(Math.floor((v + dit) * r.length), 0, r.length - 1)], light = (r, v, e = 1) => { out.e = e; return r[clamp(v, 0, r.length - 1)]; }, fog = c => { const k = HAZY && y < 1230 ? Math.round(smooth01(1230, FAR, y) * 6) / 6 : 0; return k ? mixc(c, HAZE, k * .75) : c; };
  const fine = (noise(x * .35, y * .5) - .5) * .13;
  // the waterfall runs over the edge of the gorge
  if (y > 3130 && y < 3330 && Math.abs(x - FALL.x) < FALL.w - 6 && (face || m === 11) && row > FALL.y - 175 && y < 3200) return pick(K.pool, .5 + (noise(x * .13, row * .02) - .5) * .7);
  if (m === 9) return moving(x, y, 0);
  if (m === 4) return paintBuilt(x, y, row, face, h, li, pick, light);
  if (m === 2) { const n = (noise(x * .05, row * .16) - .5) * .2; return pick(K.rock, .5 + (li - .66) + (noise(x * .2, row * .2) - .5) * .26 + n); }
  if (m === 10 || (m === 11 && face) || face && gorge(x, y - 40) < 60 && gorge(x, y) < 30) { const c = noise(x * .045, row * .012) * .6 + noise(x * .14, row * .05) * .3, mo = noise(x * .02 + 9, row * .03); return !face && mo > .5 || mo > .66 ? pick(K.moss, .2 + c * .7) : pick(K.rock, .08 + c * .8 + (face ? 0 : .16)); }
  if (m === 8) return pick(K.plank, face ? .2 : .6 + (((x % 10) + 10) % 10 < 1.3 ? -.3 : 0) + (ih(Math.floor(x / 10), 5) - .5) * .24 + fine);
  if (m === 7) { const j = ((x % 38) + 38) % 38 < 1; return pick(K.slate, face ? .4 + (j ? -.16 : 0) + fine : .74 + (j ? -.2 : 0) + fine + (noise(x * .02, y * .03) - .5) * .2); }
  if ((m === 5 || !m) && (face && slope > 2.4 || m === 5 && slope > 2.4)) { const n = noise(x * .06, up * .14) * .5 + noise(x * .16, row * .08) * .3; return fog(pick(K.rock, .2 + n * .7 + (li - .6) * .4)); }
  const n = fbm(x * .02, y * .03), rd = lineD(ROAD, x, y), tr = lineD(TRAIL, x, y), wear = (noise(x * .05, y * .07 + 50) - .5) * 16, ve = lineD(VEIN, x, y) + (noise(x * .11, y * .15) - .5) * 8; s = .54 + (li - .72) * .85 + (n - .5) * .5 + fine;
  if (ve < 0 && m !== 11) { const v = Math.abs(noise(x * .045, y * .06) - .5); return ve < -2.4 && v < .075 ? light(K.vio, v < .03 ? 3 : 2, 2) : ve < -3 ? K.hole[2] : K.hole[1]; }
  if (rd + wear < 0) { const p = plates(x, y * 1.5, 27); return pick(K.road, p < 1.5 ? .2 : .56 + (li - .72) * .7 + (n - .5) * .3 + (plates.id - .5) * .22 + fine + (p < 3.4 ? .1 : 0)); }
  if (m === 14 || tr + wear * .5 < 0) return fog(pick(K.trail, .54 + (li - .72) * .8 + (n - .5) * .4 + fine));
  if (m === 11) { const p = plates(x, y * 1.4, 40); return pick(K.slate, (p < 1.2 ? .24 : .46) + (n - .5) * .5 + (plates.id - .5) * .14 + fine); }
  if (m === 3) { const c = noise(x * .03 + 7, y * .012 + up * .01) - .5, z = noise(x * .012, y * .02 + 80); return fog(pick(K.mount, .42 + (li - .7) * 1.15 + c * .34 + (z > .62 ? .1 : 0) + fine)); }
  if (m === 18) return pick(K.mauve, .34 + fine * 2);
  const jx = x + (noise(x * .05, y * .06) - .5) * 60, jy = y + (noise(x * .05 + 9, y * .06) - .5) * 44, z = zone(jx, jy);
  if (chalkAt(x, y)) return GROUND[z][z === 1 ? 0 : 5];
  // the ground is broken into big plates, wide open near the violet cracks
  const wx = x + noise(x * .04, y * .05) * 16, e = plates(wx, y * 1.35, 64), id = plates.id, bad = rot(x, y); if (e < 1 + bad * 5 && noise(x * .009 + 7, y * .012 + 3) > .42 - bad * .5) return fog(pick(GROUND[z], s - .32));
  if (e < 3 && dy > -.2 && noise(x * .009 + 7, y * .012 + 3) > .46) s += .07; const p = noise(x * .012 + 70, y * .016) + (noise(x * .08, y * .1) - .5) * .3; if (z === 1 && p > .76) return pick(K.mauve, s + .06); if (z === 0 && p > .87) return fog(pick(K.gilt, s - .1)); if (z === 4 && p > .5) return pick(K.grove, s - .1);
  return fog(pick(bad > .5 + dit ? K.dark : GROUND[z], s + (id - .5) * .1 + (bad > .5 + dit ? .08 : 0)));
}
function paintBuilt(x, y, row, face, h, li, pick, light) {
  built(x, y); const p = built.p; if (!p) return K.slate[3]; const b = base(p.x, p.y) + peaks8(p.x, p.y), X = x - p.x, Y = y - p.y, up = (p.t === 'shrine' && face ? p.y + p.d : y) - row - b, a = X / p.w, fine = (noise(x * .3, row * .35) - .5) * .16;
  if (p.t === 'mono') { const n = noise(x * .05 + p.id * 9, up * .035), cr = Math.abs(noise(x * .04 + p.id * 3, up * .03 + 9) - .5); if (face && !p.small && up < 60 && cr < .03) return light(K.vio, cr < .012 ? 3 : 2, 2); return pick(K.slate, (face ? .52 - a * .3 : .8 + (li - .7) * .3) + (n - .5) * .3 + (cr < .016 ? -.24 : 0) + fine + (face && Math.abs(a) > .86 ? .1 : 0)); }
  if (p.t === 'post') return pick(K.slate, (face ? .56 - a * .3 : .6 + (li - .7) * .5) + fine + ((((up % 44) + 44) % 44) < 4 ? .16 : 0) + ((((up % 44) + 44) % 44) > 40 ? -.2 : 0));
  // the shrine: a pointed frame with a hollow panel; the first one watches with a glowing eye, the second one is crossed out
  if (!face) return pick(K.slate, .8 + (li - .7) * .4 + fine); const top = p.h * (.7 + .3 * Math.sqrt(Math.max(0, 1 - Math.abs(a) ** 1.5))), e = Math.min(p.w - Math.abs(X), top - up);
  if (e < 5) return pick(K.slate, .84 + fine); if (e < 14) return pick(K.slate, .56 + fine - a * .1); if (e < 18) return pick(K.slate, .2); if (up < 26) return pick(K.slate, (up > 22 ? .84 : .5) + fine);
  const cy = p.h * .6, Q = up - cy, r = Math.hypot(X, Q);
  if (p.eye) { const lid = 25 * (1 - (X / 48) ** 2), q = Math.abs(Q); if (Math.abs(X) < 48 && q < lid) return q > lid - 3.4 ? light(K.vio, 3) : r < 6 ? light(K.vio, 4) : r < 11 ? light(K.vio, 0) : r < 17 ? light(K.vio, 3) : r < 20 ? light(K.vio, 1) : light(K.hole, 3); const an = Math.atan2(Q, X) / TAU * 20, ray = Math.abs(an - Math.round(an)); if (r > 34 && r < (Math.round(an) & 1 ? 56 : 72) && q > lid + 4 && ray < .11) return light(K.vio, r < 50 ? 3 : 2, 2); const glow = Math.max(0, 1 - r / 110); if (glow > .2 + bay(x, row) * .5) return light(K.hole, glow > .55 ? 3 : 2); }
  else { const u = Math.abs(X), v = Math.abs(Q); if (u < 36 && v < 40) { const k = Math.abs(u * 1.1 - v); if (k < 4.4) return pick(K.slate, k > 3 ? .25 : .95); const o = Math.abs(Math.hypot(u, v) - 26); if (o < 1.6) return pick(K.slate, .8); } }
  return pick(K.slate, .3 + (noise(x * .04, up * .05) - .5) * .2 + fine);
}
// how high things can reach up here: this much land south of a square has to be looked at too
function tallest(X0, R0) { return R0 < 1700 && X0 > 2600 ? 560 : X0 < 2900 ? 460 : 330; }
const MOVES = new Set([9]); // river and pool
// ---------------------------------------------------------------- where you can walk
const BARRED = new Set([1, 2, 4, 9, 10]);
function solid(x, y) {
  if (!WEST && x < 18 || !EAST && x > WW - 18 || y < 1072 || !SOUTH && y > WH - 40) return true; const h = yOf(x, y); if (BARRED.has(heightAt.m)) return true;
  for (const [a, b] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) if (Math.abs(yOf(x + a, y + b) - h) > 7) return true; return false;
}
const barred = m => BARRED.has(m);
