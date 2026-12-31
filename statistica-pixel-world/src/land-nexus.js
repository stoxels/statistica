// ================================================================ The land of The Nexus: a huge broken arena under a storm, and in its middle the machine that once kept chance in balance
// Everything here is pure calculation: ask heightAt(x, y) how high the land is and paint(...) what colour it has.
// The plain around the arena lies at about 150, the ring of stone at 200, the floor of the arena at 60, the bottom of the fissures at 14.
const K = {
  sand: R('#16131b #28232d #3d363e #564c50 #706464 #8c7e78 #aa9c90'), warm: R('#1e1418 #3a2624 #5a3c30 #7e563e #a07450 #c09468 #dcb68a'), dust: R('#141019 #241d2c #372e40 #4c4152 #645868 #807382 #a0949e'), inlay: R('#241e24 #40363a #605250 #82706a #a08c80 #beaa98 #dccab4'), scorch: R('#0a080c #161115 #251b1c #382826 #50382f #6c4c3c'),
  road: R('#2a2328 #463b3e #64565a #847472 #a4928a #c4b2a2'), trail: R('#2c2428 #483c3e #665656 #867270 #a68e86 #c4ae9e'), rock: R('#100e16 #1e1a26 #2f2a38 #443d4c #5c5464 #787080 #9a92a0'), brick: R('#1a161c #302a32 #4b434a #6a5f62 #8c7e7a #ae9e92 #d0c0ae'), dark: R('#0b0911 #15111e #221b2e #32283f #483b58 #645476'),
  vio: R('#2c0c58 #5a20b0 #9448f0 #c88cff #f0dcff'), hole: R('#06040c #0e0a18 #1c1230 #341a5a #6030a8 #9c58f0 #e0c0ff'), lava: R('#240a10 #54140e #98300c #dc6014 #ffa030 #ffd470 #fff4c4'), dead: R('#120e16 #221a24 #3a2d38 #564650 #746270'), wood: R('#1c1212 #38221c #583628 #7c5038 #a27050 #c89870'), cloth: R('#2c2420 #4a3c32 #6c5a48 #907a5e #b49c7c #d4c09c'),
  shell: R('#2c282e #4c464a #6e6664 #928780 #b6aa9e #d8ccba #f2e8d6'), strut: R('#120c0e #241816 #3a2820 #58402e #7a5c40 #a08058'), glow: R('#8a2c0c #cc5410 #f08420 #ffb040 #ffd878 #fff4c8'), plank: R('#1a1214 #30201e #4a3228 #6a4a38 #8c684c #b08c68'), gold: R('#b87818 #ffc840 #fff0a0'), lamp: R('#8a3c14 #e08428 #ffc458 #fff0b4'), fire: R('#c04818 #f08828 #ffc850 #fff4c0'),
  grass: R('#2a2430 #40384a #5c5266 #807488'), black: R('#040308 #0a0812 #120e1c'), books: [R('#3c1418 #702428 #a43c38'), R('#18243c #2c4470 #4870a0'), R('#1c3024 #345840 #548460'), R('#3c2c14 #705020 #a87c38'), R('#2c1a3c #503070 #7c50a4')], mark: R('#7a4418 #c07828 #f0b050'),
};
// ---------------------------------------------------------------- where everything is (positions follow the painted map)
const RING = { x: 3320, y: 2760, a: 2700, b: 1330 }, APEX = { x: 3320, y: 2580 }, CRATER = { x: 3760, y: 2830, a: 330, b: 170 }, NULLPIT = { x: 4830, y: 3390, a: 170, b: 92 }, SANCTUM = { x: 4740, y: 2110, w: 270, d: 130 }, ARCHIVE = { x: 5290, y: 2620, w: 250, d: 120 }, GATE = { x: 240, y: 2520 }, CAMP = { x: 5010, y: 2420 };
// name, centre, size, arrival point
const PLACES = [
  ['The Apex of Stochastics', 3320, 2560, 560, 3320, 2830], ['The Variance Collapse Epicenter', 3780, 2840, 380, 3790, 3040], ['The Kolmogorov Cradle', 1800, 1990, 640, 1860, 2130], ['The First Cartographers\' Sanctum', 4740, 2130, 420, 4740, 2320], ['The Entropy Archives', 5290, 2640, 400, 5290, 2810],
  ['The Stochastic Constants Pillars', 4700, 3260, 330, 4560, 3300], ['The Null Event Void', 4840, 3420, 330, 4840, 3560], ['The Sample Space', 1500, 3480, 900, 1330, 3300],
];
const flows = ls => lines(ls.map(curve)), wide = ls => index(ls.map(curve).flatMap(p => p.slice(1).map((q, i) => [p[i], q])), ([p, q]) => { const w = Math.max(p[2], q[2]) + 200; return [Math.min(p[0], q[0]) - w, Math.min(p[1], q[1]) - w, Math.max(p[0], q[0]) + w, Math.max(p[1], q[1]) + w]; });
// four broad causeways lead through the ring to the middle, one from every side
const ROAD = flows([
  [[-40, 2800, 34], [330, 2790, 36], [640, 2770, 38], [1200, 2790, 38], [1900, 2740, 38], [2500, 2690, 38], [2980, 2660, 40]], [[6700, 2860, 34], [6330, 2850, 36], [6010, 2850, 38], [5600, 2880, 38], [5100, 2860, 38], [4500, 2720, 38], [4060, 2660, 38], [3660, 2630, 40]],
  [[3240, 1080, 32], [3230, 1240, 34], [3260, 1440, 38], [3310, 1800, 38], [3320, 2100, 38], [3320, 2350, 40]], [[3380, 4460, 32], [3370, 4280, 34], [3340, 4080, 38], [3290, 3700, 38], [3300, 3300, 38], [3320, 2860, 42]],
]);
const TRAIL0 = [
  // round the arena, from place to place
  [[1900, 2740, 22], [1840, 2440, 22], [1880, 2160, 22], [2240, 2010, 22], [2760, 1930, 22], [3310, 1900, 22], [3840, 1930, 22], [4260, 2120, 22], [4480, 2330, 22], [4740, 2370, 22], [5000, 2480, 22], [5010, 2700, 22], [5060, 2860, 22], [4960, 3080, 22], [4600, 3130, 22], [4470, 3340, 22], [4620, 3560, 22], [4860, 3590, 20]], [[4620, 3560, 20], [4200, 3640, 22], [3760, 3700, 22], [3290, 3700, 22], [2700, 3640, 22], [2150, 3480, 22], [1780, 3220, 22], [1740, 2960, 22], [1900, 2740, 22]],
  [[4740, 2370, 22], [4740, 2250, 22], [4740, 2130, 22]], [[5060, 2860, 20], [5290, 2840, 20], [5290, 2660, 20]], [[3300, 3300, 20], [3560, 3180, 20], [3800, 3060, 20], [4060, 2960, 20], [4240, 2690, 20]],
  // outside, all the way round the ring
  [[300, 2790, 20], [420, 2420, 20], [340, 2090, 20], [600, 1800, 20], [840, 1500, 20], [1260, 1430, 20], [1660, 1190, 20], [2120, 1240, 20], [2600, 1130, 20], [3230, 1200, 20], [3820, 1240, 20], [4400, 1130, 20], [4960, 1290, 20], [5400, 1270, 20], [5760, 1560, 20], [6230, 1840, 20], [6240, 2240, 20], [6440, 2560, 20], [6350, 2850, 20], [6420, 3220, 20], [6060, 3520, 20], [5960, 3820, 20], [5480, 3990, 20], [4960, 4270, 20], [4320, 4240, 20], [3800, 4380, 20], [3370, 4310, 20], [2700, 4370, 20], [2160, 4240, 20], [1660, 4270, 20], [1230, 4030, 20], [760, 3860, 20], [640, 3560, 20], [330, 3300, 20], [380, 3010, 20], [300, 2790, 20]], [[250, 2600, 24], [270, 2690, 22], [300, 2790, 22]],
]; let TRAIL = flows(TRAIL0);
const wayD = (x, y) => Math.min(lineD(TRAIL, x, y), lineD(ROAD, x, y));
// Smooth things that are asked for very often are worked out once every 4 steps and blended in between
const GX = -320, GY = -320, GW = Math.ceil((WW + 960) / 4), GH = Math.ceil((WH + 1400) / 4);
function coarse(fn) {
  let g = []; const node = (i, j) => { const b = g[j >> 5] || (g[j >> 5] = new Float32Array(GW * 32).fill(NaN)), q = (j & 31) * GW + i, v = b[q]; return v === v ? v : b[q] = fn(i * 4 + GX, j * 4 + GY); };
  const ask = (x, y) => { const u = (x - GX) / 4, v = (y - GY) / 4, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= GW - 1 || j >= GH - 1) return fn(x, y); const a = u - i, b = v - j, p = node(i, j); if (!a && !b) return p; const q = node(i + 1, j), r = node(i, j + 1), s = node(i + 1, j + 1); return (p + (q - p) * a) * (1 - b) + (r + (s - r) * a) * b; }; ask.clear = () => { g = []; }; return ask;
}
// ---------------------------------------------------------------- the ring, the terraces and the fissures
// how many steps outside (+) or inside (-) the middle line of the ring
const ringD = (x, y) => { const X = x - RING.x, Y = y - RING.y, k = Math.hypot(X / RING.a, Y / RING.b); return k < .02 ? -RING.b : k * (k - 1) / Math.hypot(X / RING.a ** 2, Y / RING.b ** 2); };
const ringA = (x, y) => Math.atan2((y - RING.y) / RING.b, (x - RING.x) / RING.a) / TAU + .5; // 0 to 1 once around, starting in the west
const BLOCKN = 144, apexR = (x, y) => Math.hypot(x - APEX.x, (y - APEX.y) * 1.5), inE = (o, x, y) => Math.hypot((x - o.x) / o.a, (y - o.y) / o.b);
// The fissures of the collapse: they start at the pedestal, break through the ring and run out into the plain. Where a road crosses one, it is closed to a glowing crack.
const FISSURE = [], VEINS = [];
{ const r = rng(1400), thin = (x, y, a, n, w, d) => { const p = [[x, y, w]]; for (let i = 0; i < n; i++) { a += (r() - .5) * .9; const l = 40 + r() * 46; x += Math.cos(a) * l; y += Math.sin(a) * l * .72; p.push([x, y, w * (1 - (i + 1) / n) + .8]); if (d && r() < .42) thin(x, y, a + (r() < .5 ? -1 : 1) * (.6 + r() * .5), 2 + r() * 4 | 0, w * (1 - i / n) * .7, d - 1); } if (p.length > 1) VEINS.push(p); };
  for (const [deg, reach] of [[14, 3200], [38, 2500], [66, 1900], [112, 1900], [142, 2700], [166, 3180], [205, 3000], [236, 1750], [304, 1700], [332, 2900]]) {
    const a0 = deg / 360 * TAU, p = []; let off = 0, n = Math.round(reach / 105);
    for (let i = 0; i <= n; i++) { const t = i / n, R0 = 262 + (reach - 262) * t; off += (r() - .5) * 74; off *= .93; const x = APEX.x + Math.cos(a0) * R0 - Math.sin(a0) * off, y = APEX.y + Math.sin(a0) * R0 * .74 + Math.cos(a0) * off * .74; p.push([x, y, 12 + 34 * Math.sin(Math.min(1, t * 1.25 + .16) * Math.PI) ** .7 * (1 - t * .35) * (.75 + r() * .5) - (t > .96 ? 12 : 0)]);
      if (i > 1 && i < n - 1 && r() < .3) thin(x, y, a0 + (r() < .5 ? -1 : 1) * (.6 + r() * .7), 3 + r() * 5 | 0, 5 + r() * 2, 1);
      if (i > 3 && i < n - 4 && r() < .16) { const b = a0 + (r() < .5 ? -1 : 1) * (.45 + r() * .4), q = [[x, y, 16]]; let u = x, v = y; for (let k = 1; k <= 4; k++) { u += Math.cos(b) * 84 + (r() - .5) * 50; v += Math.sin(b) * 62 + (r() - .5) * 40; q.push([u, v, 16 - k * 3.4]); } FISSURE.push(q); } }
    FISSURE.push(p);
  }
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + r() * .3; thin(APEX.x + Math.cos(a) * 236, APEX.y + Math.sin(a) * 157, a, 4 + r() * 5 | 0, 5, 1); }
  for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + r() * .3; thin(NULLPIT.x + Math.cos(a) * 164, NULLPIT.y + Math.sin(a) * 90, a, 3 + r() * 3 | 0, 5, 1); } }
const RIFTS = wide(FISSURE), VEIN = lines(VEINS), QUIETS = [[SANCTUM.x, SANCTUM.y, SANCTUM.w + 60, SANCTUM.d + 50], [ARCHIVE.x, ARCHIVE.y, ARCHIVE.w + 60, ARCHIVE.d + 50], [NULLPIT.x, NULLPIT.y, 300, 190], [GATE.x, GATE.y + 40, 190, 130]];
const near = (x, y) => { let k = 0; for (const q of QUIETS) k = Math.max(k, smooth01(1.25, 1, Math.max(Math.abs(x - q[0]) / q[2], Math.abs(y - q[1]) / q[3]))); return k; };
const cleft = coarse((x, y) => lineD(RIFTS, x, y) + (noise(x * .03, y * .04) - .5) * 26 + (noise(x * .09, y * .11) - .5) * 9 + smooth01(66, 8, wayD(x, y)) * 90 + near(x, y) * 120);
// ---------------------------------------------------------------- walls of the two ruins
const PARTS = [], part = (t, x, y, w, d, h, o) => PARTS.push({ t, x, y, w, d, h, id: PARTS.length, ...o });
{ const q = SANCTUM; part('arch', q.x, q.y - q.d, q.w, 11, 128, { sure: 1 }); part('side', q.x - q.w, q.y - 24, 11, q.d - 20, 112); part('side', q.x + q.w, q.y - 24, 11, q.d - 20, 96); part('low', q.x - q.w + 74, q.y + q.d, 74, 10, 54); part('low', q.x + q.w - 60, q.y + q.d, 60, 10, 40); part('post', q.x - 74, q.y + q.d, 14, 13, 104); part('post', q.x + 74, q.y + q.d, 14, 13, 70);
  const a = ARCHIVE; part('shelf', a.x, a.y - a.d, a.w, 12, 116, { sure: 1 }); part('side', a.x - a.w, a.y - 12, 12, a.d - 8, 96); part('side', a.x + a.w, a.y - 30, 12, a.d - 30, 108); part('low', a.x - a.w + 90, a.y + a.d, 78, 10, 46); part('low', a.x + a.w - 78, a.y + a.d, 66, 10, 34); part('shelf', a.x - 130, a.y - 14, 66, 13, 74, { sure: 1 }); part('shelf', a.x + 140, a.y - 6, 62, 13, 74, { sure: 1 });
  // single pieces of old walls out on the plain
  for (const [x, y, w, d, h] of [[900, 1330, 60, 11, 40], [960, 1370, 11, 40, 30], [2050, 1090, 70, 11, 36], [5350, 1230, 66, 11, 44], [6420, 1700, 11, 60, 40], [6460, 3560, 56, 11, 38], [5700, 4240, 70, 11, 42], [1700, 4350, 60, 11, 34], [480, 4080, 64, 11, 44], [530, 4120, 11, 40, 30], [130, 3420, 50, 11, 34], [150, 1540, 60, 11, 40]]) part('low', x, y, w, d, h); }
const BUILT = index(PARTS, p => [p.x - p.w - 12, p.y - p.d - 12, p.x + p.w + 12, p.y + p.d + 12]);
function built(x, y) { let h = 0; built.p = null; for (const p of at(BUILT, x, y)) { const ax = Math.abs(x - p.x) / p.w, ay = Math.abs(y - p.y) / p.d; if (Math.max(ax, ay) > 1) continue; const u = p.w > p.d ? x : y, n = noise(u * .03 + p.id * 9, 4), v = p.t === 'post' ? p.h + (noise(x * .1, y * .1) - .5) * 14 : p.h * (p.sure ? Math.min(1, .74 + Math.floor(n * 6) / 6 * .5) : .4 + Math.floor(n * 5) / 5 * .8); if (v > h) { h = v; built.p = p; } } return h; }
// ---------------------------------------------------------------- rocks on the plain
const CRAG = (() => { const r = rng(1431), o = []; for (let t = 0; t < 5000 && o.length < 74; t++) { const x = 60 + r() * 6520, y = 1110 + r() * 3300, big = r() < .3, w = big ? 40 + r() * 46 : 14 + r() * 20, d = ringD(x, y); if (d < w + 80 || wayD(x, y) < w + 40 || cleft(x, y) < w + 20 || near(x, y) || at(BUILT, x, y).length || Math.hypot(x - GATE.x, y - GATE.y) < 200 + w || o.some(c => Math.hypot(c[0] - x, c[1] - y) < c[2] + w + 60)) continue; o.push([x, y, w, w * (.6 + r() * .2), big ? 40 + r() * 50 : 16 + w * (.6 + r() * .6), 2]); } return o; })();
// In the joined land three trails lead to each of the four neighbours (they have the same lines). The rocks were placed before, so they stay where they were; only those on a new trail go
if (NORTH || SOUTH || WEST || EAST) { TRAIL = flows([...WEST ? TRAIL0.filter(l => l.length !== 3 || l[0][0] !== 250) : TRAIL0,
  ...WEST ? [[[-356, 2060, 18], [-196, 2040, 18], [4, 2080, 18], [184, 2110, 18], [340, 2090, 18]], [[-576, 3040, 18], [-456, 3090, 18], [-296, 3040, 20], [-176, 2900, 24], [-40, 2800, 30], [100, 2796, 34]], [[-236, 3720, 18], [-96, 3800, 18], [104, 3880, 18], [344, 3900, 18], [544, 3880, 18], [760, 3860, 18]]] : [], ...EAST ? [[[6230, 1840, 18], [6420, 1860, 18], [6620, 1880, 18], [6840, 1960, 18], [7040, 2010, 17], [7216, 2060, 16]], [[6500, 2850, 34], [6700, 2862, 28], [6900, 2876, 24], [7216, 2880, 22]], [[6420, 3220, 18], [6560, 3330, 18], [6760, 3400, 18], [6980, 3520, 17], [7216, 3600, 15]]] : [],
  ...NORTH ? [[[760, 560, 26], [720, 700, 20], [800, 880, 18], [960, 1060, 18], [1060, 1240, 18], [1260, 1430, 18]], [[3540, 395, 24], [3490, 520, 24], [3410, 680, 26], [3310, 840, 28], [3250, 980, 30], [3240, 1080, 32]], [[5700, 480, 18], [5760, 640, 18], [5700, 840, 18], [5620, 1060, 18], [5570, 1240, 18], [5600, 1410, 18]]] : [],
  ...SOUTH ? [[[1660, 4270, 18], [1480, 4400, 18], [1200, 4560, 18], [920, 4710, 18], [720, 4880, 18], [700, 5040, 17]], [[3380, 4440, 30], [3440, 4580, 24], [3560, 4720, 20], [3670, 4850, 17], [3760, 4925, 13], [3846, 5010, 13], [3844, 5085, 13], [3764, 5126, 13]], [[4860, 4265, 18], [4980, 4390, 18], [5180, 4500, 18], [5340, 4640, 18], [5440, 4800, 18], [5460, 4960, 18], [5460, 5140, 17]]] : []]); cleft.clear(); CRAG.splice(0, CRAG.length, ...CRAG.filter(c => lineD(TRAIL, c[0], c[1]) > c[2] + 28)); }
const BLOCKS = index(CRAG, c => [c[0] - c[2] - 20, c[1] - c[3] - 20, c[0] + c[2] + 20, c[1] + c[3] + 20]), FAR = 1010, FLOOR = 60, PLAIN = 150, STEPS = 6, STEPW = 44;
const cradle = (x, y) => { const a = ringA(x, y); return smooth01(.07, .085, a) * smooth01(.215, .2, a); }; // the north-western part of the ring has one high wall instead of terraces
const AISLE = [.035, .245, .29, .34, .4, .46, .545, .6, .66, .7, .8, .86, .92, .97], aisleD = (x, y) => { const a = ringA(x, y); let b = 9; for (const q of AISLE) b = Math.min(b, Math.abs(a - q)); return b * 12700; };
const blockTop = (x, y) => { // how high the ring stands here, 0 where it has fallen
  const a = ringA(x, y) * BLOCKN, i = Math.floor(a), rd = lineD(ROAD, x, y); if (rd < 20) return 0; if (rd < 128 && rd > 20) return a - i < .03 ? 84 : 92; if (a - i < .035) return 44;
  const weak = i > 12 && i < 24 || i > 124 && i < 136 || i > 62 && i < 68, v = ih(i, 7); if (v < (weak ? .5 : .06)) return 8 + ih(i, 9) * 12; return 48 + ih(i, 3) * 7 - (weak ? ih(i, 4) * 24 : 0);
};
const plainH = (x, y) => PLAIN + (fbm(x * .0019 + 7, y * .0026) - .5) * 52 * smooth01(90, 420, ringD(x, y)) * smooth01(20, 160, wayD(x, y));
function rawH(x, y) {
  if (!NORTH && y < FAR + (noise(x * .012, 8) - .5) * 24) { rawH.m = 1; return 0; }
  const D0 = ringD(x, y), D = D0 + (D0 < -56 && cradle(x, y) < .5 ? (noise(x * .03, y * .035) - .5) * 6 : 0), c = cleft(x, y); let m = 0, h;
  if (D > 40) { h = plainH(x, y); if (D < 74) h -= 0; const w = smooth01(24, 90, wayD(x, y)); h += (fbm(x * .008, y * .011) - .5) * 10 * w; const tk = w * smooth01(120, 260, D) * smooth01(.54, .62, noise(x * .0018 + 9, y * .0023)); if (tk > 0) { const q = (h + (noise(x * .009, y * .012) - .5) * 26) / 22, f = Math.floor(q), t = q - f; h = lerp(h, (f + smooth01(.42, .52, t)) * 22, tk); if (t > .4 && t < .54 && tk > .5) m = 5; } }
  else if (D > -40) { const b = blockTop(x, y); h = PLAIN + b; m = b > 20 ? 7 : b ? 5 : 0; if (b && b < 20) h += (noise(x * .05, y * .07) - .5) * 9; }
  else {
    const q = -40 - D, tr = smooth01(70, 34, lineD(ROAD, x, y)), cr = cradle(x, y); let drop = 0;
    if (q < 380) { const i = Math.floor(q / STEPW), up = (i + 1) * 15, worn = noise(x * .02 + 5, y * .025) > .7 ? 5 : 0, as = aisleD(x, y); drop = Math.min(90, up + worn); m = drop < 90 ? 6 : 0; if (as < 22 && cr < .5 && drop < 90) { drop = clamp((q + 26) * .34, 0, 90); m = 10; }
      if (cr > 0) { const wl = q < 30 ? 0 : q < 36 ? 90 : 90; if (cr > .5) { drop = wl; m = q < 30 ? 7 : 0; } } drop = lerp(drop, 90 * smooth01(-10, 340, q), tr); if (tr > .5) m = 0; } else drop = 90;
    h = PLAIN - drop; if (drop >= 90) h += (fbm(x * .006, y * .008) - .5) * 9 * smooth01(26, 90, wayD(x, y));
  }
  // rocks
  for (const b of at(BLOCKS, x, y)) { const E = Math.hypot((x - b[0]) / b[2], (y - b[1]) / b[3]) + (noise(x * .05, y * .06) - .5) * .4; if (E < 1) { h += b[4] * Math.sqrt(1 - E * E) * (.75 + noise(x * .06 + 5, y * .08) * .5); m = 2; } }
  // the place of the collapse: a scorched hollow beside the pedestal
  { const e = inE(CRATER, x, y) + (noise(x * .02, y * .026) - .5) * .4; if (e < 1.3) h -= 22 * smooth01(1, .4, e) - 7 * smooth01(1.3, 1.08, e) * smooth01(.9, 1.06, e) * smooth01(20, 60, wayD(x, y)); }
  // round steps up to the pedestal, and the pedestal itself, broken at its edge
  const p = apexR(x, y); if (p < 270) { const n = (noise(x * .05, y * .07) - .5) * 14; h = lerp(h, FLOOR, smooth01(270, 246, p)); if (p < 236) { h = FLOOR + 6; m = 8; } if (p < 196) h = FLOOR + 12; if (p < 156) h = FLOOR + 18; if (p < 98 + n * .4) { h = FLOOR + 38 + (p > 80 + n ? -8 : 0) + (noise(x * .07, y * .09) - .5) * 2; m = 12; } }
  // the hole that nothing comes back from
  const v = inE(NULLPIT, x, y) + (noise(x * .03, y * .04) - .5) * .12; if (v < 1.3) { if (v < 1) { rawH.m = 9; return 24; } h += 9 * smooth01(1.3, 1.08, v); if (v < 1.12) m = 13; }
  // the fissures: steep broken walls, light at the bottom
  if (c < 16 && p > 246) { const deep = clamp(h - 14, 0, 74), k = .3 * smooth01(5, 1, c) + .7 * smooth01(-4, -9, c); if (c < -9) { rawH.m = 9; return h - deep; } h -= deep * k; if (k > .01) m = 14; else if (c > 5 && D < -40 && m === 0) h += 3 * smooth01(16, 6, c); }
  const bh = built(x, y); if (bh > 3) { const q = built.p; h = (ringD(q.x, q.y) < 0 ? FLOOR : plainH(q.x, q.y)) + bh; m = 4; }
  rawH.m = m; return h;
}
function heightAt(x, y) { const h = rawH(x, y); heightAt.m = rawH.m; return h; }
// ---------------------------------------------------------------- colouring
const WAVE = (() => { const t = new Float32Array(262144); for (let j = 0; j < 512; j++) for (let i = 0; i < 512; i++) { const u = i / 32, v = j / 32, a = clamp(u - 14, 0, 2) / 2, b = clamp(v - 14, 0, 2) / 2; let n = noise(u + 40, v + 40); if (a) n = lerp(n, noise(u + 24, v + 40), a); if (b) n = lerp(n, a ? lerp(noise(u + 40, v + 24), noise(u + 24, v + 24), a) : noise(u + 40, v + 24), b); t[j << 9 | i] = n; } return t; })(), wave = (u, v) => WAVE[(v * 32 & 511) << 9 | u * 32 & 511];
const heat = (x, y) => smooth01(1180, 300, apexR(x, y)); // near the machine the light of the fissures is orange, further out violet
function moving(x, y, t) {
  const b = bay(x, y), X = (x - NULLPIT.x) / NULLPIT.a, Y = (y - NULLPIT.y) / NULLPIT.b, e = X * X + Y * Y;
  if (e < 1.7) { const r = Math.sqrt(e), g = Math.atan2(Y, X), n = wave(g / TAU * 16 + r * 2.4 - t * .32 + 16, r * 1.6 + t * .1) - .5, v = (r - .56) * 1.9 + n * .9 * r; moving.k = v > .42 ? 5 : 0; return v < .06 ? K.black[0] : K.hole[clamp(Math.floor((v + b * .12) * 7), 0, 6)]; }
  const n = wave(x * .017 + t * .05, y * .034 - t * .06) * .62 + wave(x * .052 - t * .09, y * .09 + t * .04) * .4, hot = heat(x, y) + (wave(x * .006, y * .008) - .5) * .5 > .42 + b * .2, v = clamp(Math.floor((n * 1.08 - (hot ? .19 : .1) + b * .1) * 7), 0, hot ? 5 : 6); moving.k = v > 2 ? 5 : 0; return (hot ? K.lava : K.hole)[v];
}
const HAZE = hex('#4c4048');
function paint(x, y, row, face, slope, h, m, dx, dy) {
  out.d = 0; if (m === 1) { out.e = 0; return 0; }
  const up = y - row, l = Math.hypot(dx, dy, 1), li = (dx * .55 + .72 - dy * .5) / l, dit = bay(x, row) * .09, D = ringD(x, y), ap = apexR(x, y), ht = heat(x, y); out.e = 0;
  const pick = (r, v) => r[clamp(Math.floor((v + dit) * r.length), 0, r.length - 1)], light = (r, v, e = 1) => { out.e = e; return r[clamp(v, 0, r.length - 1)]; }, fog = c => { const k = !NORTH && y < 1260 ? Math.round(smooth01(1260, FAR, y) * 6) / 6 : 0; return k ? mixc(c, HAZE, k * .62) : c; };
  const fine = (noise(x * .35, y * .5) - .5) * .13, hot = ht > .5 + dit * 3 + (noise(x * .02, y * .03) - .5) * .5;
  if (m === 9) { const c = moving(x, y, 0); out.e = 3; return c; }
  if (m === 4) return paintBuilt(x, y, row, face, h, li, pick, light);
  if (m === 2) return fog(pick(K.rock, .5 + (li - .66) + (noise(x * .2, row * .2) - .5) * .26 + (noise(x * .05, row * .16) - .5) * .2));
  // walls of the fissures: dark broken stone with light from below
  if (m === 14 || slope > 2.4 && face && cleft(x, y) < 18 && ap > 246) { const low = smooth01(46, 12, up), n = noise(x * .07, row * .05) * .6 + noise(x * .2, row * .12) * .4; if (low + n > 1.12 + dit) return light(ht > .42 ? K.lava : K.vio, ht > .42 ? low > .8 ? 4 : 3 : low > .8 ? 2 : 1, 1); return pick(ht > .42 ? K.warm : K.dust, .12 + n * .5 + (li - .66) * .4 + low * .16); }
  if (m === 13) { const w = Math.abs(noise(x * .045, row * .03 + 9) - .5); if (w < .05) return light(K.vio, w < .02 ? 3 : 1, 2); return pick(K.dust, .3 + (noise(x * .12, row * .09) - .5) * .5 + (face ? -.08 : .16)); }
  const n = fbm(x * .02, y * .03), a = ringA(x, y) * BLOCKN, bi = Math.floor(a), bf = a - bi;
  if (m === 7 && D > -46) { // the ring: great blocks, each with an empty round mark; the paint in the marks has long since gone
    const cr = Math.abs(noise(x * .016 + 9, y * .02 + up * .01) - .5), v = .5 + (ih(bi, 5) - .5) * .12 + (n - .5) * .3 + fine; if (cr < .012 && ih(bi, 8) > .8) return light(K.vio, cr < .005 ? 2 : 1, 2);
    if (face) { const f = up - PLAIN + 90, z = PLAIN + 48 - up; if (D < -20 && cradle(x, y) > .5) return cradleWall(x, up, bi, bf, pick, light, fine, n); if (bf < .06 || z > 9 && z < 11.5) return pick(K.brick, .16 + fine); const q = Math.hypot((bf - .53) * 84, z - 27); if (Math.abs(q - 11) < 1.5) return pick(K.brick, .2 + fine); return pick(K.brick, v + (z < 9 ? .16 : .02)); }
    if (bf < .05) return pick(K.brick, .2 + fine); const q = Math.hypot((bf - .53) * 84, D); if (Math.abs(q - 18) < 2.2) return pick(K.brick, .34 + fine); return pick(K.brick, v + .2 + (Math.abs(D) > 33 ? .12 : 0)); }
  if (m === 7) { if (face) return cradleWall(x, up, bi, bf, pick, light, fine, n); return pick(K.brick, bf < .05 ? .24 : .62 + (n - .5) * .3 + fine); }
  const ve = lineD(VEIN, x, y) + (noise(x * .08, y * .1) - .5) * 3.4, cl = cleft(x, y) - smooth01(66, 8, wayD(x, y)) * 90; // cl: where a fissure lies closed below a road
  if (m === 6) { if (ve < -.6) return light(hot ? K.lava : K.vio, hot ? 4 : 2, 2); if (face) return pick(hot ? K.warm : K.brick, .32 + fine + (noise(x * .05, row * .2) - .5) * .16); const q = ((-40 - D) % STEPW + STEPW) % STEPW; if (q < 3 || q > STEPW - 4) return pick(hot ? K.warm : K.brick, .72 + fine); const s = ((a * 3) % 1 + 1) % 1; return pick(hot ? K.warm : K.brick, s < .05 ? .3 : .52 + (ih(Math.floor(a * 3), (-D / STEPW) | 0) - .5) * .16 + (n - .5) * .3 + (li - .72) * .5 + fine); }
  if (m === 10) return pick(K.road, ((-D % 11) + 11) % 11 < 1.6 ? .34 : .62 + (n - .5) * .3 + fine);
  if (m === 12) { if (face) { const w = Math.abs(noise(x * .05, row * .03) - .5); if (w < .03) return light(K.lava, w < .012 ? 4 : 3, 1); return pick(K.warm, .42 + (noise(x * .12, row * .07) - .5) * .5 + (li - .66) * .5); } const e = plates(x, y * 1.5, 30); if (e < 2) return light(K.lava, 3, 1); return pick(K.warm, .62 + (li - .7) * .5 + (plates.id - .5) * .2 + (n - .5) * .3 + fine); }
  if (m === 8) { const e = Math.atan2((y - APEX.y) * 1.5, x - APEX.x) / TAU * 32 + 32, q = e % 1; if (face) return pick(K.warm, .34 + fine); if (ve < -.4) return light(K.lava, ve < -2 ? 4 : 3, 2); const rim = [233, 193, 153].some(r => ap < r + 3 && ap > r - 4); return pick(K.warm, rim ? .84 : q < .045 ? .26 : .6 + (ih(e | 0, ap / 40 | 0) - .5) * .16 + (n - .5) * .24 + fine); }
  // cracks glow: orange near the machine, violet further out
  if (ve < .8 && inE(CRATER, x, y) > 1) { if (ve < -3.2) return light(hot ? K.lava : K.vio, hot ? 4 : 3, 2); if (ve < -1.4) return light(hot ? K.lava : K.vio, hot ? 3 : 1, 2); return K.hole[ve < 0 ? 1 : 2]; }
  if (cl < -2 && D < 700) { const w = plates(x + noise(x * .07, y * .09) * 14, y * 1.35, 27); if (w < 1.7) return light(hot ? K.lava : K.vio, w < .8 ? hot ? 4 : 3 : 2, 2); if (w < 3) return K.hole[1]; }
  const rd = lineD(ROAD, x, y), tr = lineD(TRAIL, x, y), wear = (noise(x * .05, y * .07 + 50) - .5) * 16, s = .54 + (li - .72) * .85 + (n - .5) * .4 + fine;
  if (m === 5 && Math.abs(D) < 46) { const e = plates(x, y * 1.4, 30); return pick(K.brick, e < 2.6 ? .12 : .42 + (plates.id - .5) * .4 + (n - .5) * .4 + fine - (face ? .14 : 0)); } // where the ring has come down
  if (slope > 2.4 && face || m === 5) return fog(pick(D < 0 && hot ? K.warm : K.rock, .4 + (li - .66) * .8 + (noise(x * .05, row * .09) - .5) * .5 + fine));
  if (rd < 0) { const e = plates(x, y * 1.4, 44); if (rd > -4) return pick(hot ? K.warm : K.road, .3 + fine); return pick(hot ? K.warm : K.road, e < 1.7 ? .26 : .62 + (li - .72) * .7 + (n - .5) * .3 + (plates.id - .5) * .2 + fine); }
  if (D < -40) { // the floor of the arena: rings of great slabs around the middle, some with a band of paler stone
    if (inE(CRATER, x, y) < 1.05 + (n - .5) * .5) { const e = plates(x + noise(x * .05, y * .06) * 16, y * 1.35, 40), z = noise(x * .03, y * .04); if (e < 2.2) return light(K.lava, z > .5 ? 4 : 3, 2); return pick(K.scorch, .5 + (li - .72) * .8 + (plates.id - .5) * .3 + (n - .5) * .5); }
    for (const q of [SANCTUM, ARCHIVE]) if (Math.abs(x - q.x) < q.w && Math.abs(y - q.y) < q.d) { const i = Math.floor(x / 34), j = Math.floor(y / 24), e = Math.min(x - i * 34, (y - j * 24) * 1.4); return pick(q === SANCTUM ? (i + j & 1 ? K.inlay : K.sand) : K.wood, e < 1.6 ? .18 : q === SANCTUM ? .56 + (n - .5) * .5 + fine : .5 + (ih(i, j) - .5) * .2 + (n - .5) * .4 + fine); }
    if (tr + wear * .5 < 0) return pick(hot ? K.warm : K.trail, .58 + (li - .72) * .8 + (n - .5) * .4 + fine);
    const wob = (noise(x * .012, y * .015) - .5) * 10, rr = (ap + wob - 340) / 124, ri = Math.floor(rr), rf = (rr - ri) * 124, cnt = Math.max(12, Math.round((ri * 124 + 400) / 150 * TAU)), sa = (Math.atan2((y - APEX.y) * 1.5, x - APEX.x) / TAU + 1) * cnt + ih(ri, 6), si = Math.floor(sa), sf = (sa - si) * ap * TAU / cnt, e = Math.min(rf, sf), band = ri % 4 === 1, id = ih(si, ri + 40), pal = hot ? K.warm : band ? K.inlay : id > .78 ? K.dust : K.sand;
    if (e < 2.4) return pick(pal, .14 + fine); if (e < 5) return pick(pal, s + .13); if (band) { if (Math.abs(rf - 62) > 40 && Math.abs(rf - 62) < 43) return pick(pal, .26 + fine); const u = ((sf / 26) % 1 - .5) * 26, w = Math.abs(u) + Math.abs(rf - 62) * .8; if (w < 9) return pick(pal, w < 6 ? .3 : .2); }
    // the slabs are broken: finer cracks, and dust in the hollows
    const br = noise(x * .005 + 3, y * .007 + 8); if (br > .46) { const e2 = plates(x + noise(x * .05, y * .06) * 14, y * 1.35, 52); if (e2 < .8 + br) return pick(pal, .2 + fine); } return pick(pal, s + (id - .5) * .14 - (noise(x * .009, y * .012) > .62 ? .07 : 0));
  }
  // the plain around it: grey dry earth, darker where the storm has burnt it
  if (tr + wear * .5 < 0) return fog(pick(K.trail, .54 + (li - .72) * .8 + (n - .5) * .4 + fine));
  const z = noise(x * .0024 + 20, y * .0033 + 50) + (noise(x * .02, y * .027) - .5) * .24, pal = z > .6 ? K.sand : z < .36 ? K.dead : K.dust, e = plates(x + noise(x * .04, y * .05) * 18, y * 1.35, 92), wd = .8 + noise(x * .006 + 7, y * .008 + 3) * 2; if (e < wd) return fog(pick(pal, .14)); const e2 = plates(x + noise(x * .06 + 5, y * .07) * 12 + 900, y * 1.35, 32); if (e2 < .8 && z > .45) return fog(pick(pal, s - .22)); return fog(pick(pal, s - .02 + (plates.id - .5) * .08));
}
// the high wall of the cradle: tall panels between pillars, once full of writing, now worn smooth
function cradleWall(x, up, bi, bf, pick, light, fine, n) {
  const v = up - FLOOR, cr = Math.abs(noise(x * .013 + 4, up * .02 + bi) - .5); if (cr < .014 && ih(bi, 4) > .7) return light(K.vio, cr < .006 ? 3 : 1, 2); if (v > 134) return pick(K.brick, .72 + fine); if (v > 128 || v < 5) return pick(K.brick, .24 + fine);
  if (bf < .16 || bf > .9) { const f = bf > .5 ? bf - 1 : bf, u = (f + .1) / .26; return pick(K.brick, u < .06 || u > .94 ? .24 : v > 116 || v < 14 ? .78 + fine : .56 + Math.sin(u * 15) * .09 + fine); }
  const q = (bf - .16) / .74; if (q < .05 || q > .95 || v < 13 || v > 119) return pick(K.brick, .18 + fine); return pick(K.inlay, .4 + (n - .5) * .4 + fine + (v / 128 - .5) * .14 + (noise(x * .03, up * .05) - .5) * .3);
}
function paintBuilt(x, y, row, face, h, li, pick, light) {
  built(x, y); const p = built.p, fine = (noise(x * .3, row * .35) - .5) * .16; if (!p) return pick(K.brick, .7 + fine);
  const b = ringD(p.x, p.y) < 0 ? FLOOR : plainH(p.x, p.y), up = (face ? p.y + p.d : y) - row - b, r = Math.floor(up / 11), u = (p.w > p.d ? x : y) + (r & 1) * 12, br = ((up % 11) + 11) % 11 < 1 || ((u % 24) + 24) % 24 < 1 ? -.2 : (ih(Math.floor(u / 24), r) - .5) * .18;
  if (!face) return pick(K.brick, .84 + (li - .7) * .3 + br * .4 + fine);
  if (p.t === 'arch') { // pointed windows with the glow of candles in the niches below
    const W9 = 90, a = Math.abs((((x - p.x + W9 / 2) % W9) + W9) % W9 - W9 / 2), top = up < 62 ? 25 - a : 25 - a - Math.max(0, up - 62) ** 1.25 * .34; if (up > 20 && top > 0 && p.w - Math.abs(x - p.x) > 26) { if (top < 3) return pick(K.brick, .86 + fine); if (a < 1.6 || Math.abs(up - 52) < 1.5) return pick(K.brick, .3); const gl = up / 100 + (noise(x * .05, up * .05) - .5) * .5; return gl < .42 ? light(K.lamp, gl < .28 ? 1 : 0, 1) : K.hole[gl > .7 ? 2 : 1]; } if (top > -4 && up > 16 && p.w - Math.abs(x - p.x) > 22) return pick(K.brick, .2 + fine); }
  if (p.t === 'shelf') { // rows of books, with gaps where somebody has taken some out
    const X = x - p.x + p.w, bay9 = X % 58, lv = Math.floor((up - 5) / 17), v = (up - 5) - lv * 17; if (up < 5 || up > p.h * .74 - 4 || bay9 < 5 || X > p.w * 2 - 6) return pick(K.wood, .62 + fine - (bay9 < 1.2 ? .3 : 0)); if (v < 3) return pick(K.wood, v < 1 ? .25 : .7 + fine); const i = Math.floor(X / 5), q = ih(i, lv + p.id * 9), hh = 9 + ih(i, lv + 40) * 4.4; if (q < .2 || v - 3 > hh) return K.black[2]; const c = K.books[ih(i + 9, lv + 3) * 5 | 0]; return X % 5 < 1 ? c[0] : v - 3 > hh - 3 && v - 3 < hh - 1.6 ? K.mark[1] : c[X % 5 > 3.6 ? 1 : 2]; }
  if (p.t === 'post') { const q = Math.abs(x - p.x) / p.w; return pick(K.brick, up < 9 ? .72 + fine : .62 + Math.sin(q * 9) * .1 + fine - q * .16); }
  return pick(K.brick, .5 + br + fine + (up < 7 ? -.14 : 0));
}
// how high things can reach up here: this much land south of a square has to be looked at too
function tallest() { return 330; }
const MOVES = new Set([9]); // the light in the fissures and the Null Event Void
// ---------------------------------------------------------------- where you can walk
const rot = (x, y) => smooth01(60, 0, lineD(VEIN, x, y)), BARRED = new Set([1, 2, 4, 7, 9, 12, 13, 14]), barred = m => BARRED.has(m);
function solid(x, y) {
  if (!WEST && x < 18 || !EAST && x > WW - 18 || !NORTH && y < 1072 || !SOUTH && y > WH - 40) return true;
  const h = yOf(x, y); if (BARRED.has(heightAt.m)) return true; for (const [a, b] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) if (Math.abs(yOf(x + a, y + b) - h) > 7) return true; return false;
}
