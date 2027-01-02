// ================================================================ World 0, the Cartographers' Outpost: a castle in four terraces, open at the top, with every room of the intro and the tutorial
// Everything here is pure calculation: ask heightAt(x, y) how high the land is and paint(...) what colour it has.
const K = {
  sand: R('#1c2220 #2f3934 #4a554a #687060 #88907c #a8ac98 #c8c8b4'), earth: R('#221e1c #393129 #554839 #72614a #8f7c60 #ab9778'), turf: R('#14201f #20302b #2f453a #42604a #5a7a58 #79956a'), pale: R('#1a1c24 #282b34 #3b3f48 #52565c #6c7072 #888a86'), rock: R('#15161e #262834 #3c404c #575c66 #747a80 #949a9a #b8bcb6'),
  brick: R('#181a24 #2a2d3a #404453 #595e6c #757a86 #9498a0'), cream: R('#4c3f36 #7a6852 #a48e6e #c6b08a #dfcca4 #f1e3c2'), brown: R('#1e1714 #33271f #4e3c2e #6c5540 #8a7054 #a88e6e'), teal2: R('#141f28 #22343f #35505a #4d6e76 #6c8f94 #92b0b0'), night: R('#0e1428 #18223e #243356 #34486e #4a6188 #6a82a4'),
  plank: R('#1c1310 #31211a #4a3224 #684731 #875f41 #a67c56'), slate: R('#141420 #1f2030 #2f3145 #42465c #5a5f76 #787e92'), stucco: R('#4a4038 #72655a #9a8b78 #beae96 #dccdb2 #f0e4cc'), iron: R('#14141a #26272f #3d3f49 #595c66 #7c8088 #a4a8ac'),
  vio: R('#2c0c58 #5a20b0 #9448f0 #c88cff #f0dcff'), hole: R('#07050c #110c1c #20143a #38206a #6430b0 #9c58f0 #dcb8ff'), dead: R('#1c1618 #302725 #4a3c34 #685446 #8a7260'), cloth: R('#221e26 #3c343c #5e5254 #82746c #a89a88 #cabca4'), gold: R('#b87818 #ffc840 #fff0a0'), blue: R('#3878c8 #70b8f0 #c0e8ff #ffffff'),
  lamp: R('#8a3c14 #e08428 #ffc458 #fff0b4'), fire: R('#c04818 #f08828 #ffc850 #fff4c0'), teal: R('#0c4448 #148088 #30c8c8 #88f4ec #e0fffa'), red: R('#3a0c14 #6a1820 #a02a2c #d04a3c #f08858'), water: R('#0c1a24 #14303c #1f4854 #30666e #4c8a8c #86b8b0 #d0ece4'), sky: R('#7ab8c8 #a4d8dc #d0f0ea #fffbe4'),
  grass: R('#24382c #38543c #547450 #7c9a68'), banner: R('#142434 #203c54 #2e5876 #447c9a'), purple: R('#241038 #3e1c5e #5e2e88 #8450b0'), paper: R('#6a5438 #a08458 #cdb284 #e6d2a4 #f6eaca'), leaf: R('#16281f #24402c #3a5c3a #5a7c4a #84a060'),
  booksR: [R('#2c1210 #4c201a #743428 #985040')[2], R('#1c2c24 #2c4838')[1], R('#26304a #34466a')[1], R('#5c4420 #86662e')[1], R('#3c2430 #5a3646')[1], R('#4a3828 #6a5240')[1], R('#7a6a4c')[0]],
};
// ---------------------------------------------------------------- where everything is
const CAMP = { x: 4460, y: 3900 }, EXIT = { x: 6180, y: 3780 }, GATEH = { x: 3300, y: 3428 }, CLEAR = { x: 1050, y: 3080 }, LOOKOUT = { x: 780, y: 4060 }, FIELD = { x: 5640, y: 2960 }, STONES = { x: 5600, y: 1960 };
// name, centre, size, arrival point
const PLACES = [
  ['The Compass Hall', 3300, 2712, 560, 3300, 2790], ['The Lecture Ring', 2134, 2712, 440, 2134, 2860], ['The Branching Chamber', 4466, 2712, 420, 4466, 2800], ["The Recruits' Loft", 5121, 2712, 260, 5121, 2890],
  ['The Archive of Lost Maps', 2700, 2232, 560, 2700, 2420], ['The Sealed Vault', 1952, 2232, 190, 1960, 2390], ['The Shrine of Inference', 3650, 2232, 360, 3650, 2300], ['The Stormwatch Gallery', 4393, 2232, 400, 4393, 2300], ['The Hearthside Quarters', 5071, 2232, 300, 5071, 2400],
  ["The Professor's Schoolroom", 2339, 1822, 300, 2339, 1930], ["The Guild Master's Study", 2892, 1822, 300, 2892, 1900], ['The Hall of the First Stoxel', 3583, 1822, 400, 3560, 1920], ['The Worldclock Court', 3300, 3190, 640, 3300, 3280], ['The Long Table', 2104, 3190, 420, 2104, 3370], ['The Robing Room', 4281, 3190, 200, 4281, 3370], ['The Infirmary of the Quiet Mind', 4906, 3190, 440, 4906, 3370],
  ['The Practice Clearing', 1050, 3080, 560, 1050, 3200], ["The Wayfinder's Chart House", 2400, 3860, 300, 2520, 3960], ['Lanternfoot Village', 3500, 3860, 520, 3440, 3880], ['The Training Field', 5640, 2960, 460, 5600, 3060], ['The Silent Register', 5600, 1960, 420, 5600, 2100], ["The Stargazer's Dome", 1600, 1260, 420, 1650, 1262], ['The Lookout', 780, 4060, 360, 780, 4150], ['The Misty Valley', 4900, 3960, 620, 4900, 3980],
];
let ROAD0, TRAIL0; let ROAD = lines(ROAD0 = [[[3300, 3520, 46], [3310, 3700, 42], [3420, 3860, 38], [3860, 3990, 36], [4500, 4010, 34], [5200, 3960, 34], [5800, 3920, 34], [6180, 3860, 38]]].map(curve)), TRAIL = lines(TRAIL0 = [
  [[3310, 3690, 24], [2980, 3860, 22], [2540, 3960, 24], [2060, 3900, 22], [1600, 3640, 22], [1300, 3360, 22], [1100, 3230, 24]], [[1100, 3230, 22], [820, 3040, 20], [640, 2880, 22]], [[1600, 3640, 18], [1240, 3860, 18], [980, 4000, 18], [800, 4060, 20]], [[4500, 4010, 22], [4980, 3730, 22], [5440, 3420, 22], [5600, 3090, 26]], [[5600, 3090, 22], [5780, 2700, 20], [5640, 2360, 20], [5600, 2090, 24]], [[640, 2880, 16], [560, 2480, 16], [820, 2140, 16], [1240, 1960, 18]],
].map(curve)); let STREAM = lines([[[1420, 1500, 16], [1500, 1800, 18], [1380, 2160, 20], [1460, 2560, 22], [1530, 2960, 24], [1500, 3340, 24], [1720, 3760, 26], [1660, 4100, 28], [1820, 4480, 30]], [[1820, 4480, 30], [1850, 4720, 33], [1790, 5000, 36]]].map(curve));
// ---------------------------------------------------------------- the castle: four terraces, each one storey higher than the one in front of it
const GY = [100, 210, 320, 430], YA = [2960, 2480, 2000, 1660], YB = [3420, 2944, 2464, 1984], XA = [1700, 1700, 1800, 2060], XB = [5360, 5360, 5360, 4000], WALL = 110;
const ROOMS = [['mess', 1724, 2484, 0], ['yard', 2514, 4086, 0], ['robes', 4116, 4446, 0], ['ward', 4476, 5336, 0], ['class', 1724, 2544, 1], ['hall', 2574, 4026, 1], ['tree', 4056, 4876, 1], ['dorm', 4906, 5336, 1], ['vault', 1824, 2080, 2], ['archive', 2110, 3290, 2], ['shrine', 3320, 3980, 2], ['window', 4010, 4776, 2], ['homes', 4806, 5336, 2], ['school', 2084, 2594, 3], ['master', 2624, 3160, 3], ['first', 3190, 3976, 3]].map(([id, a, b, L]) => ({ id, a, b, L, cx: (a + b) / 2, w: (b - a) / 2 })), BYL = [0, 1, 2, 3].map(L => ROOMS.filter(r => r.L === L)), RM = Object.fromEntries(ROOMS.map(r => [r.id, r]));
const STAIRS = [[2640, 0], [3960, 0], [2700, 1], [3900, 1], [2390, 2], [3000, 2], [3400, 2]], PED = { x: 2134, y: 2590 }, OLD = { x: 3640, y: 1790 };
// the ways from one room to the next on the same floor: a gap at the southern end of the wall between them. x: middle of the wall, y: middle of the gap
const PASSES9 = BYL.flatMap((l, L) => l.slice(1).map((r, i) => ({ x: (l[i].b + r.a) / 2, w: (r.a - l[i].b) / 2, y: YB[L] - 44, L, from: l[i].id, to: r.id })));
// a runner lies in each of them, in the colour of the stairs of that floor: carpet means that it goes on there. Golden arrows point into the gap
function runner9(x, y, L, pick, fine) {
  for (const p of PASSES9) { if (p.L !== L) continue; const X = Math.abs(x - p.x), Y = Math.abs(y - p.y), R0 = L === 0 ? K.purple : L === 1 || L === 3 ? K.banner : K.red; if (X > 92 || Y > 25) continue; if (X > 88) return mod(y, 4) < 2 ? pick(K.gold, .3) : 0; if (Y > 22 || X > 85) return pick(K.gold, .3 + fine); if (Y > 18 && Y < 20) return pick(K.gold, .1); const a = X - 24 - Y * .7; if (X > 22 && Y < 14 && a > 0 && a < 50 && mod(a, 20) < 7) return pick(K.gold, .55 + fine); return pick(R0, .68 + (mod(x + y, 12) < 1 ? -.08 : 0) + fine); } return 0;
}
// round towers with pointed roofs: x, y, width, depth, floor they stand on, height, height of the roof
const TOWERS = [[3178, 3432, 44, 34, 100, 118, 70], [3422, 3432, 44, 34, 100, 118, 70], [1716, 3416, 56, 44, 100, 104, 80], [5344, 3416, 56, 44, 100, 104, 80], [1708, 2924, 42, 34, 210, 92, 64], [5352, 2924, 42, 34, 210, 92, 64], [1806, 2446, 40, 32, 320, 96, 64], [5354, 2446, 40, 32, 320, 96, 64], [2066, 1966, 38, 30, 430, 100, 62], [3994, 1966, 38, 30, 430, 100, 62]];
// furniture that is part of the land: kind, x, y, half width, half depth, height
// beds: x, y, colour of the blanket (0 blue, 1 green, 2 red, 3 patchwork)
const BEDS = [...[0, 1, 2, 3, 4, 5, 6, 7].map(i => [4540 + i * 104, 3044, i % 2]), ...[0, 1, 2, 3].map(i => [4540 + i * 104, 3206, 1 - i % 2]), [5030, 2084, 3], [5082, 2084, 3], [5236, 2084, 2], [5296, 2084, 3]];
const SEATX = [2222, 2396], SEATY = [1798, 1850];
const FURN = [];
{ const f = (t, x, y, w, d, h, o) => FURN.push({ t, x, y, w, d, h, id: FURN.length, f: GY[y >= YA[0] ? 0 : y >= YA[1] ? 1 : y >= YA[2] ? 2 : 3], ...o });
  for (const y of [2130, 2235, 2340]) for (const [a, b] of [[2150, y < 2200 ? 2322 : 2345], [y < 2200 ? 2458 : 2435, 2630], [2765, 2925], [3085, 3250]]) f('shelf', (a + b) / 2, y, (b - a) / 2, 10, 60);
  for (const [x, y] of [[3080, 2850], [3520, 2850], [3500, 2620], [2800, 2680]]) f('table', x, y, 46, 18, 17); for (const x of [2930, 3670]) for (const y of [2610, 2790]) f('pillar', x, y, 17, 13, 96);
  // the schoolroom: a low platform for the Professor, his table and the benches of the class
  f('stage', 2309, 1706, 150, 24, 7); f('desk', 2520, 1722, 44, 14, 19); for (const x of SEATX) for (const y of SEATY) f('bench', x, y, 66, 7, 10);
  // the bookcases in front of the vault door run on rails and are pushed aside
  f('shelf', 1864, 2328, 38, 10, 74); f('shelf', 2041, 2328, 36, 10, 74); f('desk', 2892, 1770, 92, 17, 24, { stone: 1 }); f('desk', 2700, 2150, 44, 16, 19); f('table', 3880, 2210, 40, 18, 18); f('table', 4600, 2300, 46, 18, 17); f('table', 4700, 2800, 44, 18, 17); f('table', 2744, 1890, 40, 15, 17); f('table', 3080, 1870, 36, 15, 17);
  // the Long Table: kitchen counter, tables and benches
  f('counter', 1890, 3066, 118, 14, 21); for (const [x, y, w] of [[2310, 3080, 120], [1930, 3196, 140], [2290, 3196, 140], [1930, 3292, 140], [2290, 3292, 140]]) { f('board', x, y, w, 14, 17); f('bench', x, y - 29, w - 8, 5, 8); f('bench', x, y + 29, w - 8, 5, 8); }
  // the infirmary: beds with their heads to the wall, and the healer's corner
  for (const [x, y, k] of BEDS) f('bed', x, y, 21, 36, 14, { k }); f('desk', 5190, 3176, 52, 16, 19); f('counter', 5030, 3176, 48, 13, 21, { herbs: 1 });
  // bunk beds in the loft, real beds and a table for the families
  for (const x of [4966, 5121, 5276]) for (const y of [2580, 2690, 2800]) f('bunk', x, y, 46, 17, 48); f('board', 4930, 2230, 56, 16, 17); f('bench', 4930, 2262, 46, 5, 8); f('bench', 4930, 2198, 46, 5, 8); f('counter', 5270, 2300, 44, 13, 21);
  // garden beds in the courtyard
  for (const x of [2790, 2930, 3070]) for (const y of [3176, 3270]) f('plot', x, y, 56, 24, 8); f('bench', 3790, 3292, 40, 6, 9); f('bench', 3560, 3150, 34, 6, 9);
  f('stage', 4466, 2520, 130, 20, 7); f('sill', 4393, 2018, 330, 9, 14); for (const x of [4210, 4393, 4576]) f('bench', x, 2064, 64, 8, 9);
  f('altar', 3680, 2050, 104, 34, 20); f('altar', 3680, 2040, 66, 22, 44); f('altar', 3680, 2030, 32, 12, 70); f('ped', PED.x, PED.y, 22, 16, 26); f('ped', OLD.x, OLD.y, 25, 18, 30); f('ped', CLEAR.x, CLEAR.y, 22, 16, 26, { f: 0 }); }
// ---------------------------------------------------------------- inside the houses of Lanternfoot
// The rooms lie far south of the land, in the dark (local y above INNER), and are reached through the doors (DOORS in the things file).
// h: number of the house in HOUSES, w: half width, d: depth; y0 is the foot of the back wall
const RIFT9 = 3 * WW,  INNER = 5632, HOMES = [{ id: 'bake', h: 3, w: 200, d: 190, name: 'The Bakery' }, { id: 'forge', h: 4, w: 210, d: 200, name: 'The Smithy' }, { id: 'trade', h: 5, w: 205, d: 190, name: "The Trader's Storehouse" }, { id: 'family', h: 6, w: 215, d: 200, name: "The Weaver's Cottage" },
  { id: 'herbs', h: 7, w: 190, d: 190, name: 'The Herb House' }, { id: 'lights', h: 8, w: 185, d: 185, name: 'The Lantern Workshop' }, { id: 'tavern', h: 9, w: 270, d: 230, name: 'The Last Lantern Inn' }, { id: 'stars', h: 10, w: 230, d: 210, name: "The Stargazer's Dome" },
  // the cellar under the Trial Hall in Probability Peaks: at is the place of its door, measured from the corner of the Outpost
  { id: 'cellar', w: 240, d: 230, name: 'The Cellar of the Fifteenth Attempt', at: [WW + 1200, 3216] },
  // the cave in the summit of the Bell Curve Massif, also in the Peaks
  { id: 'apex', w: 290, d: 270, cave: 1, name: 'The Cave in the Summit', at: [WW + 4300, 1216] },
  // the OLS Observatory in the Regression Rift, where Trix grew up: the hall under the dome and three houses next to it
  { id: 'dome5', w: 270, d: 230, name: 'The OLS Observatory', at: [RIFT9 + 4640, 2120] }, { id: 'gauges', w: 225, d: 190, name: 'The Hall of Gauges', at: [RIFT9 + 4436, 2070] }, { id: 'trix', w: 215, d: 195, name: "Trix's Room", at: [RIFT9 + 4884, 2042] }, { id: 'logs', w: 205, d: 185, name: 'The Logbook Room', at: [RIFT9 + 4990, 1914] },
  // the home of Syla in the Normal Grove, in Frequency Forest (one row of worlds further north, hence the minus)
  { id: 'grove', w: 268, d: 220, name: "Syla's Home", at: [RIFT9 + 1520, 4026 - 3840] }].map((r, i) => ({ ...r, n: i, inside: 1, cx: 512 + i % 4 * 1024, y0: 6656 + (i >> 2) * 1024 }));
{ const [B, F, T, W, G, L, I, Z, Q] = HOMES, f = (r, t, X, Y, w, d, h, o) => FURN.push({ t, x: r.cx + X, y: r.y0 + Y, w, d, h, id: FURN.length, f: GY[0], ...o }), dine = (r, X, Y, w) => { f(r, 'board', X, Y, w, 14, 17); for (const q of [-29, 29]) f(r, 'bench', X, Y + q, w - 8, 5, 8); };
  f(B, 'counter', 72, 72, 92, 13, 21, { ware: 'bread' }); f(B, 'counter', -112, 104, 50, 15, 19, { ware: 'dough' });
  f(F, 'counter', 104, 62, 72, 13, 20, { ware: 'tools' });
  f(T, 'desk', 48, 84, 54, 16, 19); f(T, 'counter', -128, 112, 46, 14, 14, { ware: 'cloth' });
  dine(W, -96, 128, 62); f(W, 'bed', 104, 44, 21, 36, 14, { k: 3 }); f(W, 'bed', 172, 44, 21, 36, 14, { k: 3 });
  f(G, 'counter', 72, 72, 84, 13, 21, { herbs: 1 }); f(G, 'bench', 140, 140, 34, 6, 9);
  f(L, 'counter', -66, 78, 84, 14, 20, { ware: 'glass' });
  f(Z, 'desk', -146, 96, 52, 18, 19); f(Z, 'desk', 156, 128, 44, 16, 19); f(Z, 'stage', 16, 92, 62, 34, 6);
  f(Q, 'desk', -172, 128, 44, 16, 19); f(Q, 'shelf', 206, 60, 26, 10, 60);
  f(I, 'counter', -138, 66, 112, 13, 22, { ware: 'mugs' }); dine(I, -146, 166, 84); dine(I, 146, 166, 84); { const [D5, G5, X5, N5] = HOMES.slice(10); f(D5, 'stage', 20, 98, 66, 38, 6); f(D5, 'desk', -186, 120, 46, 15, 19); f(D5, 'shelf', 232, 70, 26, 10, 60); f(D5, 'desk', 176, 168, 44, 14, 19);
    f(G5, 'desk', -128, 112, 46, 15, 19); f(G5, 'bench', 120, 128, 40, 6, 9); f(X5, 'desk', 92, 60, 84, 14, 20); f(X5, 'bed', -166, 62, 22, 36, 14, { k: 4 }); f(X5, 'shelf', 188, 104, 20, 9, 52);
    f(N5, 'desk', 6, 100, 64, 17, 19); f(N5, 'shelf', -170, 74, 26, 9, 56); f(N5, 'shelf', -170, 128, 26, 9, 56); }
  { const S6 = HOMES[14]; f(S6, 'desk', -166, 92, 56, 17, 19); f(S6, 'board', 176, 142, 42, 15, 17); f(S6, 'bed', -236, 168, 21, 36, 14, { k: 3 }); f(S6, 'bench', 176, 172, 34, 5, 8); }
  for (const r of HOMES) r.furn = FURN.filter(p => p.y > INNER && Math.abs(p.x - r.cx) < 500 && Math.abs(p.y - r.y0 - 100) < 400); }
const homeAt = (x, y) => { const c = Math.floor(x / 1024), r = Math.floor((y - 6144) / 1024); return c < 0 || c > 3 || r < 0 ? undefined : HOMES[r * 4 + c]; };
// 1 dark, 4 wall, 5 floor (and 3 furniture); the door is a gap in the front, where the floor goes on a little
// a cave has no straight walls: how far a spot lies inside the rock
const caveEdge = (a, Y, x, y, r) => { const n = noise(x * .03 + 5, y * .035) * 30 + noise(x * .09, y * .1) * 9, e = Math.hypot(a / (r.w - 8), (Y - 128) / 172); return Y > r.d - 60 && a < 60 ? -1 : (e - 1) * 170 + n - 10; };
function homeHeight(x, y) {
  const r = homeAt(x, y), g = GY[0]; heightAt.m = 1; if (!r) return g; const a = Math.abs(x - r.cx), Y = y - r.y0; if (a >= r.w + 9 || Y < -14 || Y >= r.d + 9) return g;
  heightAt.m = 4; if (r.cave && Y >= 0) { const q = caveEdge(a, Y, x, y, r); if (q > 0) return g + Math.min(WALL, 10 + q * 2.6) * smooth01(r.d + 6, r.d - 70, Y); } if (Y < 0) return g + WALL; if (a >= r.w) return g; if (Y >= r.d && a >= 20) return g; heightAt.m = 5; let c = g;
  for (const p of r.furn) if (Math.abs(x - p.x) <= p.w && Math.abs(y - p.y) <= p.d && p.f + p.h > c) { c = p.f + p.h; heightAt.p = p; heightAt.m = 3; } return c;
}
const FURNS = index(FURN, p => [p.x - p.w - 2, p.y - p.d - 2, p.x + p.w + 2, p.y + p.d + 2]);
// the wall in front of the Sealed Vault, with the gap for its door
const VDOOR = { x: 1952, y: 2312, w: 23, wall: 72 };
const cas = { k: 0, L: 0, r: null }, mod = (v, n) => ((v % n) + n) % n;
// k says what is there: 1 floor, 2 side wall, 3 low front wall, 4 stairs, 5 free back wall, 6 side of the stairs, 7 tower, 8 keep
function castle(x, y) {
  if (x < 1640 || x > 5420 || y < 1500 || y > 3540) return -1; cas.r = null;
  for (const t of TOWERS) { const X = (x - t[0]) / t[2], Y = (y - t[1]) / t[3], e = X * X + Y * Y; if (e < 1) { const q = Math.sqrt(e); cas.k = 7; cas.r = t; return t[4] + t[5] + (q > .9 ? 0 : (1 - q) * t[6]); } }
  { const X = Math.abs(x - 3300), Y = y - 1590; if (X < 96 && Math.abs(Y) < 60) { cas.k = 8; const rim = Math.min(96 - X, 60 - Math.abs(Y)); return 430 + 250 + (rim < 9 ? mod(x + y, 24) < 13 ? 14 : 5 : 0); } const e = Math.hypot((x - 3396) / 30, (y - 1616) / 24); if (e < 1) { cas.k = 8; return 430 + 290 + (1 - e) * 60; } }
  let L = y >= YA[0] ? 0 : y >= YA[1] ? 1 : y >= YA[2] ? 2 : y >= YA[3] ? 3 : 4;
  if (L === 4 || x < XA[L] || x >= XB[L]) { const l = L - 1; if (l >= 0 && y >= YA[l] - 18 && x >= XA[l] && x < XB[l]) { cas.k = 5; cas.L = l; return GY[l] + WALL + (mod(x, 26) < 14 ? 14 : 7); } return -1; }
  cas.L = L; const g = GY[L];
  if (L === 0 && y >= YB[0] + 16) { const X = Math.abs(x - 3300); if (X > 66) return -1; const s = Math.ceil((3536 - y) / 6) * 5.2; if (X > 56) { cas.k = 6; return Math.min(110, 42 + s); } cas.k = 4; return Math.min(100, 34 + s); }
  if (x < XA[L] + 24 || x >= XB[L] - 24) { cas.k = 2; return g + 64 + (mod(y, 26) < 14 ? 8 : 0); }
  if (y >= YB[L]) { for (const [sx, l] of STAIRS) if (l === L - 1 && Math.abs(x - sx) < 54) { cas.k = Math.abs(x - sx) < 46 ? 1 : 6; return cas.k === 1 ? g : g + 10; } if (L === 0 && Math.abs(x - 3300) < 60) { cas.k = 1; return g; } cas.k = 3; return g + (mod(x, 26) < 14 ? 14 : 7); }
  if (y < YA[L] + 116) for (const [sx, l] of STAIRS) if (l === L && Math.abs(x - sx) < 54) { const s = Math.min(WALL, Math.floor((YA[L] + 116 - y) / 6 + 1) * 5.5); if (Math.abs(x - sx) >= 46) { cas.k = 6; return g + s + 9; } cas.k = 4; return g + s; }
  if (L === 2 && x < 2080 && y >= VDOOR.y - 16 && y < VDOOR.y && Math.abs(x - VDOOR.x) > VDOOR.w) { cas.k = 9; cas.r = RM.vault; return g + VDOOR.wall; }
  let last = BYL[L][0]; for (const r of BYL[L]) { if (x >= r.a) last = r; if (x >= r.a && x < r.b) { cas.r = r; cas.k = 1; return g; } } cas.r = last; if (y < YB[L] - 88) { cas.k = 2; return g + 64; } cas.k = 1; return g;
}
// curved benches of the classroom, open at the back and with an aisle in the middle
const arcs = (x, y) => { const X = x - PED.x, Y = (y - PED.y) / .62, d = Math.hypot(X, Y); if (Y < 10 || Math.abs(X) < 36 || d > 320) return 0; for (const r of [150, 222, 294]) { if (d > r && d < r + 21) return 15; if (d > r + 25 && d < r + 34) return 8; } return 0; };
// ---------------------------------------------------------------- houses outside
// k: the trade, which decides shape and look. Number 3 to 9 can be entered (HOMES)
const HOUSES = [{ x: 600, y: 2790, w: 128, d: 66, h: 74, g: 1, guild: 1 }, { k: 'chart', x: 2400, y: 3850, w: 104, d: 54, h: 70, g: 1.05 }, { k: 'mill', x: 1800, y: 3930, w: 68, d: 42, h: 52, g: 1 },
  // Lanternfoot, the village at the foot of the gate: bakery, smithy, trader, weaver, herb house, lantern workshop, inn
  { k: 'bake', x: 3120, y: 3960, w: 84, d: 46, h: 55, g: 1 }, { k: 'forge', x: 3640, y: 4180, w: 98, d: 48, h: 60, g: .8 }, { k: 'trade', x: 3780, y: 3760, w: 84, d: 50, h: 58, g: .72 }, { k: 'weave', x: 2790, y: 3760, w: 80, d: 46, h: 44, g: 1.25 }, { k: 'herbs', x: 2960, y: 4170, w: 74, d: 54, h: 48, g: 1 }, { k: 'lights', x: 3560, y: 3670, w: 56, d: 44, h: 92, g: .9 }, { k: 'inn', x: 4130, y: 3810, w: 136, d: 56, h: 100, g: .95 },
  // the observatory on its terrace in the mountains; b: height of the ground it stands on
  { k: 'stars', x: 1650, y: 1176, w: 80, d: 58, h: 64, b: 200 }];
// height of a house at a spot measured from its middle; part tells which piece of it that is
function houseShape(p, X, Y) {
  const ax = Math.abs(X), ay = Math.abs(Y), k = p.k; let h = 0; houseShape.part = '';
  const put = (v, n) => { if (v > h) { h = v; houseShape.part = n; } }, stack = (cx, cy, w, d, v) => { if (Math.abs(X - cx) < w && Math.abs(Y - cy) < d && v > h) { put(v, 'stack'); houseShape.top = v; } };
  if (k === 'herbs') { const e = Math.hypot(X / p.w, Y / p.d); if (e < 1) put(p.h + (1 - e) * 64, 'main'); stack(34, -14, 8, 7, p.h + 54); return h; }
  if (k === 'stars') { const e = Math.hypot(X / p.w, Y / p.d); if (e < 1) put(e > .9 ? p.h + 5 : p.h + 62 * Math.sqrt(1 - (e / .9) ** 2), e > .9 ? 'rim' : 'dome'); return h; }
  if (ax <= p.w && ay <= p.d) put(k === 'trade' ? p.h + (p.w - ax) * p.g : k === 'weave' ? p.h + Math.min((p.d - ay) * p.g, p.d * p.g - 5) : p.h + (p.d - ay) * p.g, 'main');
  if (k === 'inn') { const d = Math.abs(ax - 72); if (d < 17 && Y > 0 && Y < 38) put(p.h + 34 + (17 - d) * .9, 'dormer'); for (const q of [-112, 108]) stack(q, -18, 10, 8, p.h + p.d * p.g + 20); }
  else if (k === 'bake') { const e = Math.hypot((X + p.w + 14) / 38, (Y - 12) / 30); if (e < 1) put(8 + 42 * Math.sqrt(1 - e * e), 'oven'); stack(-p.w - 14, 2, 7, 6, 80); }
  else if (k === 'forge') stack(62, -8, 19, 15, p.h + 92);
  else if (k === 'lights') { const e = Math.hypot(X / 22, (Y + 2) / 16); if (e < 1) { houseShape.base = p.h + 36; put(p.h + 76 + (e > .86 ? 0 : (1 - e) * 30), 'glass'); } }
  else if (k === 'chart') { const e = Math.hypot((X + p.w) / 36, (Y - 18) / 28); if (e < 1) put(122 + (1 - e) * 66, 'turret'); if (ax < 34 && Y > 0) { const v = p.h + 24 + (34 - ax) * .9; if (v > h) put(v, 'gable'); } stack(p.w * .6, -p.d * .35, 9, 7, p.h + p.d * p.g + 16); }
  else if (k !== 'trade') stack(p.w * .55, -p.d * .35, 9, 7, p.h + p.d * p.g + 16);
  return h;
}
const houseAt = (x, y) => { for (const p of HOUSES) { const X = x - p.x, Y = y - p.y; if (Math.abs(X) > p.w + 54 || Math.abs(Y) > p.d) continue; const h = houseShape(p, X, Y); if (h) { houseAt.p = p; return h; } } return 0; };
// a stone bridge carries the trail over the stream: middle, half length, half width
const BRIDGE = { x: 1692, y: 3700, l: 64, d: 24 }, bridgeTop = X => 35 + 15 * (1 - (X / BRIDGE.l) ** 2);
const bridgeAt = (x, y) => { const X = x - BRIDGE.x, a = Math.abs(X), b = Math.abs(y - BRIDGE.y); return a > BRIDGE.l || b > BRIDGE.d ? 0 : bridgeTop(X) + (b > BRIDGE.d - 6 ? a > BRIDGE.l - 10 ? 17 : 10 : 0); };
// the wooden platform on the hill of the Lookout: middle, half width, half depth, ground below it, height, half width of the stairs
const LOOK9 = { x: 780, y: 4010, w: 62, d: 34, base: 118, up: 60, s: 17 };
function lookoutAt(x, y) {
  const a = Math.abs(x - LOOK9.x), Y = y - LOOK9.y, b = Math.abs(Y), top = LOOK9.base + LOOK9.up; if (a <= LOOK9.w && b <= LOOK9.d) return top + (a > LOOK9.w - 7 && b > LOOK9.d - 6 ? 13 : a > LOOK9.w - 4 || Y < 4 - LOOK9.d || Y > LOOK9.d - 4 && a > LOOK9.s ? 11 : 0);
  if (Y <= LOOK9.d || Y > LOOK9.d + 66 || a > LOOK9.s + 4) return 0; return LOOK9.base + LOOK9.up - Math.floor((Y - LOOK9.d) / 6) * 5.5 + (a > LOOK9.s ? 9 : 0);
}
// ---- a terrace in the mountains with the observatory, a small lake and a waterfall: the source of the stream. UPWAY climbs to it from the western pass
const TERRACE = { x: 1540, y: 1250, rx: 340, ry: 176, z: 200 }, TARN = { x: 1424, y: 1346, rx: 66, ry: 28 }, FALL = { x: 1424, y: 1436, w: 14 }, POOL = { x: 1424, y: 1458, rx: 50, ry: 27 }, UPWAY = curve([[676, 1240, 18], [860, 1264, 17], [1060, 1240, 16], [1250, 1262, 16], [1450, 1268, 17], [1650, 1264, 19]]), UPROAD = lines([UPWAY]);
const oval = (o, x, y) => Math.hypot((x - o.x) / o.rx, (y - o.y) / o.ry);
// ---- the hidden garden between the castle and the mountains. No path and no sign lead there on purpose, only glowing mushrooms
const NOOK = { x: 4720, y: 1484, rx: 340, ry: 90, z: 64 }, SPRING = { x: 4530, y: 1482, rx: 64, ry: 25 };
// changes the height h of the mountains for both places; reshape.m is the new kind of ground (-1: as before)
function reshape(x, y, h) {
  reshape.m = -1; if (y > 1660) return h;
  if (x < 2000) {
    // the land in front of the way up stays low, so that the way is never hidden
    if (x > 700 && x < 1330 && y > 1200) { let i = 1; while (i < UPWAY.length - 1 && UPWAY[i][0] < x) i++; const p = UPWAY[i - 1], q = UPWAY[i], v = lerp(p[1], q[1], clamp((x - p[0]) / (q[0] - p[0]), 0, 1)), top = lerp(34, TERRACE.z, clamp((x - 720) / 510, 0, 1)) + Math.max(0, y - v - 10) * .5 + (noise(x * .02, y * .03) - .5) * 14; if (y > v && h > top) h = lerp(top, h, smooth01(1230, 1330, x)); }
    // gentle banks below the waterfall
    if (y > FALL.y) { const d = Math.abs(x - FALL.x - Math.max(0, y - 1500) * .27); if (d < 200) h = lerp(Math.min(h, 32 + Math.max(0, d - 24) * .75), h, Math.max(smooth01(130, 200, d), smooth01(1600, 1660, y))); }
    const d = lineD(UPROAD, x, y); if (d < 56) { const w = 1 - smooth01(4, 54, d); h = lerp(h, lerp(34, TERRACE.z, clamp((x - 720) / 510, 0, 1)), w); if (w > .5) reshape.m = 0; }
    const t = 1 - smooth01(1, 1.26, oval(TERRACE, x, y) + (noise(x * .02, y * .025) - .5) * .12); if (t > 0) { h = lerp(h, TERRACE.z + (noise(x * .02 + 5, y * .03) - .5) * 5, t); if (t > .6) reshape.m = 0; }
    const X = Math.abs(x - FALL.x); if (X < 70 && y > TARN.y && y <= FALL.y) h = lerp(TERRACE.z, h, smooth01(34, 68, X));
    if (oval(TARN, x, y) < 1 + (noise(x * .06, y * .08) - .5) * .16 || X < FALL.w - 1 + noise(y * .07, 4) * 3 && y > TARN.y && y <= FALL.y) { reshape.m = 9; return TERRACE.z - 6; }
    if (y > FALL.y && y < 1516 && (oval(POOL, x, y) < 1 + (noise(x * .07, y * .08) - .5) * .2 || X < 18)) { reshape.m = 9; return 22; }
  } else if (x > 4200 && x < 5240) {
    const t = 1 - smooth01(1, 1.2, oval(NOOK, x, y) + (noise(x * .02, y * .03) - .5) * .16); if (t > 0) { h = lerp(h, NOOK.z + (noise(x * .02, y * .03) - .5) * 5, t); if (t > .6) reshape.m = 0; }
    if (oval(SPRING, x, y) < 1 + (noise(x * .06, y * .08) - .5) * .2) { reshape.m = 9; return NOOK.z - 7; }
  } return h;
}
// ---- the Silent Register: a round paved place with a low wall; the seven stones stand on two steps in its northern half
const RING = { x: 5600, y: 1950, rx: 205, ry: 134 }, SEVEN = Array.from({ length: 7 }, (_, i) => { const a = -Math.PI / 2 + [-1.33, -.78, -.37, 0, .37, .78, 1.33][i]; return [RING.x + Math.cos(a) * RING.rx * .8, RING.y + Math.sin(a) * RING.ry * .8]; });
function ringAt(x, y) { const e = oval(RING, x, y), Y = y - RING.y; if (e >= 1) return 0; if (e > .94) return Y > 0 && Math.abs(x - RING.x) < 44 ? 34 : 34 + (Y > 0 && Math.abs(x - RING.x) < 58 ? 26 : 13); const up = e > .68 ? 10 : e > .62 ? 5 : 0; return 34 + Math.min(up, Math.max(0, Math.ceil((26 - Y) / 5))); }
// ---- the town wall: from the castle down to the cliffs, against whatever comes out of the Misty Valley. The road goes through its gate, which stands open.
// Nothing south of the road is high near the gate, or it would hide the road; that is why the southern tower stands further away
const TW = { x: 4380, w: 18, y0: 3428, a: 3958, b: 4064, h: 48 }, TWT = [[4380, 3926, 38, 31, 100, 58], [4380, 4206, 34, 28, 86, 52], [4380, 4452, 34, 28, 86, 52], [4380, 4700, 34, 28, 86, 52]];
const twBase = y => 34 + 30 * smooth01(4090, 4270, y);
// wallAt.k: 1 walkway, 2 battlement, 3 tower, 4 leaf of the gate
function wallAt(x, y) {
  const X = x - TW.x, a = Math.abs(X); if (a > 76 || y < TW.y0) return 0;
  for (const t of TWT) { const e = Math.hypot(X / t[2], (y - t[1]) / t[3]); if (e < 1) { wallAt.k = 3; wallAt.t = t; return twBase(t[1]) + t[4] + (e > .9 ? 0 : (1 - e) * t[5]); } }
  if (X < 4 - TW.w && X > -74 && (Math.abs(y - TW.a - 2) < 3 || Math.abs(y - TW.b + 2) < 3)) { wallAt.k = 4; return 34 + 44; }
  if (a > TW.w || y > TWT[0][1] && y < TW.b) return 0; const up = twBase(y) + TW.h; if (a > TW.w - 6) { wallAt.k = 2; return up + (mod(y, 26) < 14 ? 13 : 9); } wallAt.k = 1; return up;
}
// the village square, and the lookout's compass of stone at the foot of its stairs
// the Counting Stones in the Misty Valley: an old lantern in a ring of ten stones, half sunken slabs around it (fights-counting.js)
const COUNTED = { x: 5500, y: 4440, a: 330, b: 215 }, countE = (x, y) => Math.hypot((x - COUNTED.x) / COUNTED.a, (y - COUNTED.y) / COUNTED.b);
const SQUARE = { x: 3330, y: 4112, w: 122, d: 64 }, ROSE = { x: 780, y: 4170, r: 52 };
// ---------------------------------------------------------------- the shape of the land
const FAR = 1010, near = (x, y, r) => lineD(TRAIL, x, y) < r || lineD(ROAD, x, y) < r || lineD(STREAM, x, y) < r, spotsQ = [[CLEAR.x, CLEAR.y, 300], [CAMP.x, CAMP.y, 130], [EXIT.x, EXIT.y, 200], [FIELD.x, FIELD.y, 330], [STONES.x, STONES.y, 280], [LOOKOUT.x, LOOKOUT.y, 130], [2300, 3830, 330], [600, 2790, 210]];
const LEVEL = [...spotsQ, [BRIDGE.x, BRIDGE.y, 120], [1800, 3930, 170], [LOOKOUT.x, 4070, 250], [SQUARE.x, SQUARE.y, 210], [COUNTED.x, COUNTED.y, 380]]; // more level places, which the scattered crags did not know about
const quiet = (x, y) => { let q = 1; for (const [a, b, r] of LEVEL) q = Math.min(q, smooth01(r * .62, r * 1.15, Math.hypot(x - a, (y - b) * 1.25))); const cx = Math.max(1640 - x, x - 5420, 0), cy = Math.max(1500 - y, y - 3540, 0); return Math.min(q, smooth01(0, 170, Math.hypot(cx, cy)), smooth01(10, 120, lineD(TRAIL, x, y)), smooth01(10, 120, lineD(ROAD, x, y)), smooth01(0, 90, lineD(STREAM, x, y)), x > 2540 && x < 4440 && y > 3500 ? smooth01(0, 130, Math.min(...HOUSES.slice(3).map(p => Math.hypot(Math.max(0, Math.abs(x - p.x) - p.w - 20), Math.max(0, Math.abs(y - p.y - 30) - p.d - 40))))) : 1); };
// two passes lead north through the mountains to Bayesian Bay (the same lines as in land-bay.js, 3840 further south)
const PASSES = (NORTH ? [[[1000, 4100, 18], [980, 4260, 18], [900, 4540, 18], [820, 4790, 18], [700, 5040, 18], [620, 5340, 18], [700, 5640, 18], [820, 5980, 16]], [[6000, 4180, 18], [5960, 4400, 18], [5860, 4640, 18], [5800, 4920, 18], [5760, 5220, 18], [5840, 5500, 18], [5930, 5780, 18], [5860, 6040, 18], [5640, 6200, 16]], [[6240, 4180, 18], [6420, 4380, 18], [6600, 4500, 18], [6956, 4560, 18], [7556, 4580, 18], [8256, 4600, 18], [8756, 4640, 18], [9006, 4700, 18]]] : []).map(l => curve(l.map(([a, b, c]) => [a, b - 3840, c]))), PASS = index(PASSES.flatMap(p => p.slice(1).map((q, i) => [p[i], q])), ([p, q]) => [Math.min(p[0], q[0]) - 520, Math.min(p[1], q[1]) - 440, Math.max(p[0], q[0]) + 520, Math.max(p[1], q[1]) + 440]);
// the forest road north: it leaves the clearing, passes east of the guild house in full view and runs on into the western pass
const NORTHWAY = curve([[930, 3110, 20], [912, 2980, 20], [900, 2840, 20], [866, 2680, 20], [800, 2520, 20], [764, 2340, 19], [820, 2140, 18]]), NORTHROAD = lines([NORTHWAY, ...PASSES.slice(0, 1)]);
const CRAG = (() => { const r = rng(909), o = []; for (let t = 0; t < 3000 && o.length < 95; t++) { const x = 60 + r() * 6480, y = 1700 + r() * 2700, w = 14 + r() * r() * 42; if (near(x, y, w + 24) || spotsQ.some(([a, b, q]) => Math.hypot(a - x, b - y) < q * .8 + w) || x > 1600 - w && x < 5000 + w && y < 3580 + w || o.some(c => Math.hypot(c[0] - x, c[1] - y) < c[2] + w + 60)) continue; o.push([x, y, w, w * (.6 + r() * .25), 12 + w * (.5 + r() * .6)]); } 
  // the two ways into Probability Peaks: the valley road runs on, and a path leaves the training field
  ROAD = lines([...ROAD0, curve([[6180, 3860, 38], [6420, 4050, 30], [6676, 4250, 20], [7000, 4215, 18]])]); TRAIL = lines([...TRAIL0, curve([[5780, 2700, 20], [6100, 2780, 20], [6400, 2960, 20], [6660, 3180, 18], [6860, 3390, 16], [7086, 3600, 13]]), ...PASSES]);
  // the trail now meets the stream square on, at the bridge, and lanes lead round the village (all this comes after the crags, so that those stay where they were)
  STREAM = lines([[[1420, 1500, 16], [1500, 1800, 18], [1380, 2160, 20], [1460, 2560, 22], [1530, 2960, 24], [1510, 3320, 24], [1650, 3570, 25], [1692, 3700, 25], [1700, 3830, 26], [1660, 4100, 28], [1820, 4480, 30]], [[1820, 4480, 30], [1850, 4720, 33], [1790, 5000, 36]]].map(curve));
  TRAIL = lines([...[[[3310, 3690, 24], [2980, 3860, 22], [2540, 3960, 24], [2060, 3900, 22], [1880, 3750, 20], [1760, 3702, 17], [1624, 3700, 17], [1510, 3640, 20], [1300, 3360, 22], [1100, 3230, 24]], [[1510, 3640, 18], [1240, 3860, 18], [1010, 4060, 18], [880, 4160, 18], [790, 4168, 18]],
    [[3390, 3830, 20], [3360, 3970, 19], [3330, 4100, 20]], [[3330, 4120, 20], [3180, 4240, 18], [2960, 4282, 17], [2740, 4270, 17], [2630, 4130, 16], [2590, 3960, 16]], [[3330, 4120, 20], [3470, 4260, 18], [3650, 4292, 18], [3810, 4200, 16], [3870, 4000, 18]],
    [[3120, 4014, 13], [3180, 4070, 15], [3280, 4110, 18]], [[5300, 3960, 16], [5380, 4080, 15], [5490, 4170, 15], [5500, 4260, 16]], [[2790, 3812, 13], [2790, 3900, 16]], [[3560, 3720, 13], [3540, 3820, 14], [3490, 3900, 16]], [[3780, 3816, 16], [3790, 3960, 18]], [[4130, 3872, 26], [4130, 4000, 26]], [[1800, 3978, 13], [1910, 3950, 13], [2030, 3900, 16]]].map(curve), ...TRAIL0.slice(1, 2), NORTHWAY, UPWAY, ...TRAIL0.slice(3, 5), curve([[5780, 2700, 20], [6100, 2780, 20], [6400, 2960, 20], [6660, 3180, 18], [6860, 3390, 16], [7086, 3600, 13]]), ...PASSES]);
  return o.filter(c => ![[2800, 4190], [2670, 3820]].some(q => Math.hypot(c[0] - q[0], c[1] - q[1]) < c[2] + 90) && !near(c[0], c[1], c[2] + 24) && !(c[0] > 1600 - c[2] && c[0] < 5480 + c[2] && c[1] < 3580 + c[2]) && !HOUSES.some(p => Math.abs(c[0] - p.x) < p.w + c[2] + 50 && c[1] > p.y - p.d - c[2] - 40 && c[1] < p.y + p.d + c[2] + 80)); })();
const BLOCKS = index(CRAG, c => [c[0] - c[2] - 20, c[1] - c[3] - 20, c[0] + c[2] + 20, c[1] + c[3] + 20]);
// how much of the mountains is left near a pass: a wide valley with sloping sides, steeper in some places
const passK = (x, y, j) => { const d = lineD(PASS, x, y); return d > 440 ? 1 : smooth01(30, 430, d + j * .22 + (noise(x * .012 + 3, y * .015) - .5) * 70); };
// mountains stand all along the north and close the valley on both sides
const mount = (x, y) => { const j = (fbm(x * .0032, y * .004 + 3) - .5) * 460, a = smooth01(1720, 1330, y + j * .7), b = Math.max(smooth01(210, 30, x + j * .3), smooth01(6430, 6590, x + j * .2) * smooth01(2300, 1800, y + j * .2)); return Math.max(a, b * .7) * (NORTH ? passK(x, y, j) : 1); };
function heightAt(x, y) {
  if (y >= INNER) return homeHeight(x, y);
  if (!NORTH && y < FAR + (noise(x * .012, 8) - .5) * 24) { heightAt.m = 1; return 0; }
  let c = castle(x, y); if (c >= 0) { const k = cas.k; if (k === 1) { const L = cas.L; for (const p of at(FURNS, x, y)) if (Math.abs(x - p.x) <= p.w && Math.abs(y - p.y) <= p.d) { if (p.t === 'pillar' && Math.hypot((x - p.x) / p.w, (y - p.y) / p.d) > 1) continue; if (p.f + p.h > c) c = p.f + p.h; heightAt.p = p; } if (c > GY[L]) { heightAt.m = heightAt.p.t === 'stage' ? 5 : 3; return c; } if (cas.r && cas.r.id === 'class') { const a = arcs(x, y); if (a) { heightAt.m = 10; return c + a; } } } heightAt.m = k === 1 ? 5 : k === 4 ? 6 : 4; return c; }
  const hh = houseAt(x, y); if (hh) { heightAt.m = 7; return (houseAt.p.b || 34) + hh; }
  { const b = bridgeAt(x, y); if (b) { heightAt.m = 8; return b; } const l = lookoutAt(x, y); if (l) { heightAt.m = 12; return l; } const r = ringAt(x, y); if (r) { heightAt.m = 13; return r; } const w = wallAt(x, y); if (w) { heightAt.m = 14; return w; } }
  const q = quiet(x, y), s = lineD(STREAM, x, y); let h = 34, m = 0;
  if (Math.abs(x - CLEAR.x) < 23 && Math.abs(y - CLEAR.y) < 17) { heightAt.m = 3; heightAt.p = FURN.find(p => p.f === 0); return 60; }
  if (q > .02) h += ((fbm(x * .0062, y * .0085) - .32) * 58 + (noise(x * .0021 + 9, y * .003) - .3) * 40) * q; h += 84 * smooth01(390, 160, Math.hypot(x - LOOKOUT.x, (y - LOOKOUT.y) * 1.25));
  const mt = mount(x, y); if (mt > .01) { h += mt * (90 + 230 * fbm(x * .0065 + 40, y * .008)) * Math.max(.15, Math.min(1, q + .35)); if (mt > .3) m = 11; }
  h = reshape(x, y, h); if (reshape.m >= 0) { m = reshape.m; if (m === 9) { heightAt.m = 9; return h; } }
  if (s < 16) { h = lerp(h, 26, smooth01(16, 0, s)); if (s < 0) { heightAt.m = 9; return 22; } }
  for (const b of at(BLOCKS, x, y)) { const E = Math.hypot((x - b[0]) / b[2], (y - b[1]) / b[3]) + (noise(x * .05, y * .06) - .5) * .4; if (E < 1) { h += b[4] * Math.sqrt(1 - E * E) * (.75 + noise(x * .06 + 5, y * .08) * .5); m = 2; } }
  heightAt.m = m; return h;
}
// ---------------------------------------------------------------- colouring
const WAVE = (() => { const t = new Float32Array(262144); for (let j = 0; j < 512; j++) for (let i = 0; i < 512; i++) { const u = i / 32, v = j / 32, a = clamp(u - 14, 0, 2) / 2, b = clamp(v - 14, 0, 2) / 2; let n = noise(u + 40, v + 40); if (a) n = lerp(n, noise(u + 24, v + 40), a); if (b) n = lerp(n, a ? lerp(noise(u + 40, v + 24), noise(u + 24, v + 24), a) : noise(u + 40, v + 24), b); t[j << 9 | i] = n; } return t; })(), wave = (u, v) => WAVE[(v * 32 & 511) << 9 | u * 32 & 511];
function moving(x, y, t, row = 1e9) {
  // the waterfall: y - row is the height above the pool below it
  if (y > FALL.y - 3 && y <= FALL.y && Math.abs(x - FALL.x) < 20) { const u = y - row; if (u > 0 && u < TERRACE.z - 8) { const X = Math.abs(x - FALL.x), n = wave(x * .16 + 2, row * .018 - t * 1.5) * .6 + wave(x * .34, row * .05 - t * 2.3) * .4; moving.k = 0; return K.water[clamp(Math.floor((n * 1.1 + .16 - X * .014 + Math.max(0, 1 - (u - 22) / 34) * .5 + bay(x, row) * .08) * 7), 2, 6)]; } }
 const n = wave(x * .05, y * .02 - t * .32) * .65 + wave(x * .11 + 3, y * .05 - t * .5) * .35; moving.k = 0; return K.water[clamp(Math.floor((n * 1.05 - .04 + bay(x, y) * .1) * 7), 0, 6)]; }
const HEART = R('#2a1838 #4e2a5c #844a88 #b870b0 #e09cd0 #f8d4ec'), HAZE = hex('#4a5064'), MIST = hex('#8a9c9c');
const pave = (x, y, w, h) => { const r = Math.floor(y / h), u = x + (r & 1) * w * .5, c = Math.floor(u / w); pave.id = ih(c + 300, r + 700); return mod(u, w) < 1 || mod(y, h) < 1; };
const woods = (x, y) => clamp(smooth01(2300, 1350, x) * .5 + smooth01(3300, 3900, y) * smooth01(3300, 1600, x) * .2 + (noise(x * .0026 + 30, y * .0034) - .5) * .9 + .1, 0, 1) * (Math.hypot(x - CLEAR.x, (y - CLEAR.y) * 1.2) < 270 ? 0 : 1), bleak = (x, y) => smooth01(3500, 5000, x + (noise(x * .003, y * .004) - .5) * 900 + (y - 3000) * .3);
const rot = (x, y) => Math.max(0, .5 - Math.hypot(x - PED.x, y - 210 - PED.y) / 200, .5 - Math.hypot(x - CLEAR.x, y - 30 - CLEAR.y) / 300);
function paint(x, y, row, face, slope, h, m, dx, dy) {
  if (m === 1) { out.e = 0; return y >= INNER ? K.hole[0] : 0; }
  const l = Math.hypot(dx, dy, 1), li = (dx * .55 + .72 - dy * .5) / l, dit = bay(x, row) * .09, fine = (noise(x * .35, y * .5) - .5) * .13; out.e = 0;
  const pick = (r, v) => r[clamp(Math.floor((v + dit) * r.length), 0, r.length - 1)], light = (r, v, e = 1) => { out.e = e; return r[clamp(v | 0, 0, r.length - 1)]; };
  // mist lies in the valley and in front of the far mountains
  const fog = c => { const f = NORTH ? 0 : smooth01(1330, FAR, y) * .8, n = Math.max(0, fbm(x * .003 + 7, y * .007) - .56) * 1.5 * smooth01(60, 34, h), k = Math.round((Math.max(f, n) + bay(x, row) * .1) * 6) / 6; return k > 0 ? mixc(c, f > n ? HAZE : MIST, Math.min(.8, k)) : c; };
  if (y >= INNER && m !== 3) return homePaint(x, y, row, face, pick, light, fine); if (m === 9) return moving(x, y, 0, row); if (m === 14) return paintWall(x, y, row, face, pick, light, fine); if (m === 13) return paintRing(x, y, row, face, h, pick, light, fine); if (m === 3 || m === 10) return paintFurn(x, y, row, face, m, pick, light, fine);
  if (m >= 4 && m <= 6) return paintCastle(x, y, row, face, h, li, pick, light, fine); if (m === 7) return fog(paintHouse(x, y, row, face, li, pick, light, fine));
  if (m === 8) return paintBridge(x, y, row, face, h, pick, fine); if (m === 12) return paintLookout(x, y, row, face, h, pick, fine);
  const n = fbm(x * .02, y * .03), s = .52 + (li - .72) * .9 + (n - .5) * .5 + fine, steep = Math.hypot(dx, dy);
  if (m === 2 || m === 11 && (steep > .62 || face || h > 210) || steep > (y < 1660 && reshape.m === 0 ? 2.2 : 1.3)) return fog(pick(K.rock, .5 + (li - .66) * .95 + (noise(x * .07, row * .12) - .5) * .34 + (noise(x * .24, row * .24) - .5) * .2));
  if (chalkAt(x, y)) return K.paper[3];
  // the Counting Stones: rings of sunken slabs, many of them lost in the grass
  { const e = countE(x, y); if (e < .93) { const X = x - COUNTED.x, Y = (y - COUNTED.y) * 1.5, c = Math.hypot(X, Y), r = Math.floor(c / 22), an = Math.atan2(Y, X) * Math.max(1, r) * 22 / 30 + r * .4, id = ih(Math.floor(an) + 70, r + 40); if (id > (r < 3 ? .04 : .3 + e * .35)) { const j = mod(c, 22) < 1.5 || mod(an, 1) < .06; return fog(pick(K.rock, (j ? .2 : .42 + (id - .5) * .22) + (n - .5) * .4 + (li - .72) * .6 + fine)); } } }
  // cobbles in the village square, and a compass rose of stone in front of the Lookout
  { const X = x - SQUARE.x, Y = y - SQUARE.y, e = Math.hypot(X / SQUARE.w, Y / SQUARE.d) + (noise(x * .05, y * .07) - .5) * .12; if (e < 1) { const c = Math.hypot(X, Y * 1.5), r = Math.floor(c / 13), an = Math.atan2(Y * 1.5, X) * Math.max(1, r) * 13 / 17 + r * .5, j = mod(c, 13) < 1.3 || mod(an, 1) < .08; return pick(e > .92 ? K.brick : K.rock, (j ? .32 : .58 + (ih(Math.floor(an) + 90, r) - .5) * .2) + (n - .5) * .3 + fine); } }
  { const X = x - ROSE.x, Y = (y - ROSE.y) * 1.4, c = Math.hypot(X, Y); if (c < ROSE.r) { if (c > ROSE.r - 5) return pick(K.rock, .72 + (mod(Math.atan2(Y, X) * 6, 1) < .1 ? -.3 : 0) + fine); const q = star(X, Y, ROSE.r - 9); return q === 2 ? pick(Math.abs(Y) > Math.abs(X) && Y < 0 ? K.red : K.cream, (X * Y > 0 ? .56 : .78) + fine) : q ? pick(K.gold, .3) : pick(K.banner, .5 + (pave(x, y * 1.4, 15, 15) ? -.2 : 0) + fine); } }
  const rd = lineD(ROAD, x, y), tr = lineD(TRAIL, x, y) + (noise(x * .06, y * .08) - .5) * 14, bl = bleak(x, y), nook = y < 1660 && oval(NOOK, x, y) < 1.12, G = !nook && bl + (noise(x * .02, y * .026) - .5) * .5 > .52 ? K.pale : K.turf;
  // flowers all over the hidden garden, and petals under its old tree
  if (nook) { const f = ih(x >> 1, y >> 1), p = Math.hypot(x - 4800, (y - 1470) * 1.5); if (f > .93 + smooth01(30, 120, p) * .042) return p < 100 ? [HEART[3], HEART[4], HEART[5]][f * 5000 % 3 | 0] : [K.gold[1], K.stucco[5], K.vio[3], K.red[4], K.blue[1]][f * 7000 % 5 | 0]; return pick(K.turf, s + .1 + (noise(x * .5, y * .7) > .8 ? .14 : 0)); }
  if (rd < 0 && y > 3900 && Math.abs(x - TW.x) < 20) return pick(K.stucco, (mod(y, 15) < 1.4 || Math.abs(Math.abs(x - TW.x) - 17) < 1 ? .34 : .62 + (ih(Math.floor(y / 15), 77) - .5) * .16) + fine); // the threshold of the town gate
  if (rd < 0) { const j = pave(x + noise(x * .02, y * .03) * 8, y * 1.5, 24, 16); return rd > -5 + (n - .5) * 12 ? pick(K.earth, s) : fog(pick(noise(x * .02 + 4, y * .03) > .7 ? K.earth : K.rock, (j ? .3 : .55 + (pave.id - .5) * .16) + (n - .5) * .3 + fine)); }
  if (tr < 0) return fog(pick(K.earth, s + .08)); if (Math.hypot(x - CLEAR.x, (y - CLEAR.y) * 1.3) < 170 + (n - .5) * 120) return pick(K.earth, s + .03);
  if (Math.hypot(x - FIELD.x, (y - FIELD.y) * 1.4) < 270 + (n - .5) * 100) return fog(pick(K.earth, s)); if (noise(x * .012 + 70, y * .016) + (n - .5) * .4 > .74) return fog(pick(K.earth, s - .06));
  return fog(pick(G, s - .02 + (noise(x * .5, y * .7) > .8 ? .14 : 0)));
}
// ---------------------------------------------------------------- pictures on the walls
const arch = (X, w, lo, up, hi) => Math.abs(X) < w && up > lo && up < hi - (w - Math.sqrt(Math.max(0, w * w - X * X)));
const masonry = (x, up, w = 17, h = 10) => { const r = Math.floor(up / h), u = x + (r & 1) * w * .5; return mod(up, h) < 1 || mod(u, w) < 1 ? -.16 : (ih(Math.floor(u / w) + 90, r + 40) - .5) * .16; };
// an old map: sea, land and a thin frame. k chooses the colours
const chart = (X, U, w, h, k, s) => { if (Math.abs(X) > w - 2 || Math.abs(U) > h - 2) return K.plank[k ? 3 : 2]; const n = noise(X * .075 + s * 7, U * .1 + s * 3) * .7 + noise(X * .2 + s, U * .25) * .3, on = n > .5; if (Math.abs(n - .5) < .022) return k ? K.gold[0] : K.paper[0]; if (mod(X, 22) < 1 || mod(U, 18) < 1) return k ? K.teal[1] : K.paper[1]; return k ? on ? K.gold[1] : K.teal[2] : on ? K.paper[2] : K.paper[3]; };
const books = (X, up, s, glow) => { const f = Math.floor(up / 15), c = up - f * 15; if (c < 2) return K.plank[3]; const q = Math.floor(X / 4.2), t = 9 + ih(q + s * 31, f) * 4; if (glow) return c > t ? K.lamp[0] : mod(X, 4.2) < .9 ? K.lamp[0] : K.lamp[1 + (ih(q, f + s) * 2.4 | 0)]; if (c > t || ih(q + s, f + 60) < .08) return K.plank[0]; return mod(X, 4.2) < .8 ? K.plank[0] : mixc(K.booksR[ih(q + s * 7, f + 9) * 7 | 0], K.plank[0], c < 4 ? .3 : 0); };
const star = (X, U, r) => { const d = Math.hypot(X, U); if (d > r) return 0; if (Math.abs(d - r * .62) < .8) return 1; const a = Math.abs(X), b = Math.abs(U); return a * 4 + b < r * .98 || b * 4 + a < r * .98 ? 2 : Math.abs(a - b) < 1 && d < r * .7 ? 1 : 0; };
const banner = (X, up, w, lo, hi, R0, g) => { const a = Math.abs(X); if (a > w || up > hi || up < lo + a * .7 - w * .7 + 9) return 0; if (up > hi - 2.5) return K.plank[4]; if (a > w - 2 || up < lo + a * .7 - w * .7 + 11) return K.gold[0]; const s = star(X, up - (lo + hi) / 2 - 3, w * .72); return s ? K.gold[s === 2 ? 1 : 0] : R0[1 + (mod(X + 40, 8) < 4 ? 1 : 0)]; };
const lantern = (X, U) => { const a = Math.abs(X); if (a < .8 && U > 8 && U < 16) return K.iron[0]; if (a < 5 - Math.max(0, U - 5) && U > 5 && U < 9 || a < 4.6 && U > -8 && U < -5.4) return K.iron[1]; if (a < 4 && U > -6 && U < 6) return a > 3 || a < .7 ? K.iron[1] : 1; return 0; };
const torch = (X, U) => { const a = Math.abs(X); if (U > -12 && U < 0 && a < 2.2) return K.plank[1]; const w = 4.4 * Math.sqrt(Math.max(0, 1 - ((U - 5) / 9) ** 2)) * (U > 6 ? .7 : 1); return a < w ? U < 4 && a < w * .5 ? 3 : a < w * .6 ? 2 : 1 : 0; };
// the glowing Probability Tree, drawn once: 1 fine line, 2 thick branch, 3 white heart
const MURAL = (() => { const w = 330, h = 104, b = new Uint8Array(w * h), r = rng(31), dot = (x, y, q, v) => { for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) if (i * i + j * j <= q * q + .5) { const a = Math.round(x + i), c = Math.round(y + j); if (a >= 0 && c >= 0 && a < w && c < h) b[c * w + a] = Math.max(b[c * w + a], v); } };
  const ends = [], go = (x, y, a, l, t, n) => { for (let i = 0; i < l; i++) { a += (r() - .5) * .22; x += Math.sin(a) * 1.15; y += Math.cos(a) * .82; y = clamp(y, 6, 94); dot(x, y, t > 2 ? 2 : t > 1 ? 1 : 0, t > 1.4 ? 2 : 1); } if (n) for (const s of n > 3 ? [-1.15, -.45, .4, 1.1] : [-.6, .55]) go(x, y, a + s + (r() - .5) * .3, l * (.72 + r() * .3), t * .62, n - 1); else ends.push([x, y]); };
  go(165, 3, 0, 26, 4, 4); for (const s of [-1, 1]) for (const q of [1.2, 1.45]) go(165, 5, s * q, 26, 1.2, 0);
  const seen = []; for (const [x, y] of ends) { if (x < 10 || x > 320 || y < 14 || y > 90 || Math.hypot(x - 165, y - 84) < 26 || seen.some(s => Math.hypot(s[0] - x, s[1] - y) < 15)) continue; seen.push([x, y]); const k = seen.length % 3; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; dot(x + Math.cos(a) * 5, y + Math.sin(a) * 5, 0, 1); } if (k === 0) dot(x, y, 2, 2); else if (k === 1) for (let i = -3; i <= 3; i++) dot(x + i, y - 2 + Math.exp(-(i * i) / 3) * 5, 0, 2); else for (let i = -2; i <= 2; i++) for (let q = 0; q < 3 + i; q++) dot(x + i, y - 3 + q, 0, 2); } return { w, h, b }; })();
// the great window: a stormy land with the dark tower in its burning sphere, and two whirlpools
const outlook = (X, U) => { const d = Math.hypot(X, U - 66); if (d < 31) { const g = Math.abs(noise(X * .13 + 5, U * .13) - .5); if (Math.abs(X) < 3.4 - (U - 66) * .05 && U < 90) return K.hole[1]; return g < .05 ? -(d > 22 ? 1 : 2) : d > 29 ? K.lamp[0] : mixc(K.purple[2], K.lamp[0], clamp(1 - d / 34 + bay(X | 0, U | 0) * .3, 0, 1)); } const hor = 38 + noise(X * .03 + 9, 2) * 9; if (Math.abs(X) < 16 && U < hor + 12 * (1 - Math.abs(X) / 16) + mod(X, 5) && U >= hor - 2) return K.hole[1]; if (U > hor) { const n = fbm(X * .02, U * .05 + 4); if (Math.abs(X - 190 - Math.sin(U * .4) * 5 - (U - 60) * .3) < .8 && U > 50 || Math.abs(X + 230 + Math.sin(U * .5) * 6 + (U - 70) * .4) < .8 && U > 44) return K.blue[3]; return K.night[clamp(1 + n * 6 - .6 + bay(X | 0, U | 0) * .7 | 0, 1, 5)]; }
  const S = (cx, cy, r, R0) => { const a = (X - cx) / r, b = (U - cy) / (r * .34), e = Math.hypot(a, b); if (e > 1) return 0; const v = Math.sin(Math.atan2(b, a) * 2 + e * 9); return e < .16 ? R0[4] || R0[3] : v > .3 ? R0[2] : v > -.2 ? R0[1] : R0[0]; }; return S(66, 18, 58, K.vio) || S(-150, 20, 46, K.teal) || (Math.abs(noise(X * .06 + 3, U * .15) - .5) < .035 ? K.vio[1] : K.cloth[clamp(1 + noise(X * .05, U * .12) * 3.4 - .3 | 0, 0, 3)]); };
// the wall of the schoolroom, as in the main intro: shelves and old maps, a green board full of paths, dice and little maps, globes, and the glowing map of the world
const CHALK = [[-84, 52, -64, 66], [-84, 52, -64, 40], [-60, 66, -44, 73], [-60, 66, -44, 60], [-60, 40, -44, 46], [-60, 40, -44, 33], [-24, 66, -12, 66], [-24, 40, -12, 40], [-68, 66, -64, 66], [-88, 74, -58, 75], [-90, 28, -52, 27], [16, 53, 16, 47]], GREEN = R('#10241c #17342a #1f4437 #2a5646');
function schoolWall(X, up, { win, lan, pic, shelfAt, beam, pick, light, fine, br, a }) {
  let c = 0; const needle = (u, v) => { const p = u * .5 + v * .87, q = Math.abs(u * .87 - v * .5); return Math.abs(p) < 5.4 && q < 1.9 - Math.abs(p) * .33 ? p > 0 ? K.red[3] : K.iron[1] : 0; }, bx = X + 30, dash = (x0, y0, x1, y1) => { const dx = x1 - x0, dy = y1 - y0, t = clamp(((X - x0) * dx + (up - y0) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(X - x0 - dx * t, up - y0 - dy * t); };
  if (Math.abs(bx) < 70 && up > 17 && up < 84) {
    if (Math.abs(bx) > 66 || up < 21 || up > 80) return beam(up < 21 ? .8 : .66); const chalk = K.stucco[noise(X * .7, up * .7) > .42 ? 5 : 3];
    for (const s of CHALK) if (dash(...s) < .75) return chalk; for (const [x, y] of [[-86, 52], [-62, 66], [-62, 40]]) if (Math.abs(Math.hypot(X - x, up - y) - 3) < .8) return chalk;
    for (const x of [-34, 16]) for (const y of [40, 66]) { const u = X - x, v = up - y; if (x < 0) { const q = Math.max(Math.abs(u), Math.abs(v)); if (Math.abs(q - 7) < .7) return chalk; if (q < 7 && (Math.hypot(Math.abs(u) - 3.4, Math.abs(v) - 3.4) < 1.2 || y > 50 && Math.hypot(u, v) < 1.2)) return chalk; } else { const q = Math.max(Math.abs(u) - 7, Math.abs(v) - 0); if (Math.abs(u) < 14 && Math.abs(v) < 9) { if (Math.abs(u) > 12.8 || Math.abs(v) > 7.8 || Math.abs(noise(x + u * .2, y + v * .24) - .5) < .06) return chalk; } } }
    return pick(GREEN, .6 + (fbm(X * .03, up * .06) - .5) * .9 + fine);
  }
  if (Math.abs(bx) < 46 && up > 84) { if (up < 88) return beam(.82); for (const [x, r] of [[-22, 7], [22, 6.4], [0, 5.4]]) { const d = Math.hypot(bx - x, up - 96); if (d < r) return x ? noise((bx - x) * .25 + x, up * .25) > .5 ? K.leaf[4] : K.blue[d < r * .5 ? 1 : 0] : d > r - 1.4 ? K.gold[1] : Math.abs(bx + (up - 96) * .5) < 1 ? K.red[3] : K.paper[4]; if (Math.abs(bx - x) < 1.4 + (up < 90 ? 2 : 0) && up < 96) return K.gold[0]; } }
  { const d = X - 138, v = up - 55; if (Math.abs(d) < 64 && Math.abs(v) < 34) { if (Math.abs(d) > 58 || Math.abs(v) > 28) return Math.abs(d) > 57 && Math.abs(v) > 27 ? K.plank[1] : beam(.7); const n = noise(d * .06 + 21, v * .085 + 4) * .7 + noise(d * .17 + 3, v * .2) * .3, e = Math.abs(n - .52); return e < .02 ? light(K.teal, 3, 2) : n > .52 ? light([K.teal2[2], K.leaf[3], K.leaf[4], K.gold[0]], (n - .52) * 26, 1) : Math.abs(noise(d * .05 + 60, v * .07) - .5) < .016 ? light(K.lamp, 1, 2) : light(K.teal, n < .4 ? 0 : 0, 1); } }
  { const d = X + 218; if (Math.abs(d) < 32) for (const U of [30, 58]) { const v = up - U; if (v > -4 && v <= 0) return beam(.78); if (v > 0 && v < 17) { const i = Math.floor((d + 32) / 9), u = mod(d + 32, 9) - 4.5, r = Math.hypot(u, mod(v, 8) - 4); if (v < 8 + (ih(i, U) > .4 ? 8 : 0) && ih(i, U + 3) > .12) return r < 4 ? r < 1.6 ? K.paper[0] : K.paper[r < 3 ? 3 : 2] : K.paper[1]; } } }
  { const e = Math.hypot(X + 150, up - 86); if (e < 9.5) return e > 7.4 ? K.gold[e > 8.6 ? 0 : 1] : needle(X + 150, up - 86) || (e > 5.6 && Math.min(Math.abs(X + 150), Math.abs(up - 86)) < .6 ? K.plank[1] : K.paper[4]); } if (c = pic(-150, 50, 30, 21, 0, 9) || pic(-222, 92, 24, 11, 0, 4)) return c;
  if (c = lan(-111, 66) || lan(56, 66)) return c; if (c = win(230, 24, 38, 88, K.sky, 1)) return c; if (Math.abs(a - 186 - (X < 0 ? 0 : 20)) < 4 || Math.abs(X - 64) < 0) return beam(.5);
  if (up > 98) return beam(.6); if (up < 17) return X > 60 && X < 206 ? books(X + 700, up, 5) : beam(.46 + (mod(X, 15) < 1 ? -.2 : 0)); return pick(K.paper, .66 + br * .5 + fine - (up < 24 ? .1 : 0));
}
function backWall(r, X, x, up, row, pick, light, fine) {
  const id = r.id, w = r.w, a = Math.abs(X), br = masonry(x, up), side = (c, q = 13) => a > w - q, beam = v => pick(K.plank, v + fine + (mod(up + x * .1, 6) < 1 ? -.1 : 0));
  if (up > 104) return id === 'yard' ? pick(K.slate, .7 + fine) : ['hall', 'class', 'first', 'master'].includes(id) ? pick(K.brick, .8 + fine) : beam(.62);
  const win = (cx, wd, lo, hi, R0, v, e = 1) => { const d = X - cx; if (arch(d, wd, lo, up, hi)) { if (Math.abs(d) < .8 || mod(up - lo, 13) < 1) return K.iron[1]; return light(R0, v + (up - lo > (hi - lo) * .55 ? 1 : 0), e); } if (arch(d, wd + 4, lo - 4, up, hi + 4)) return pick(K.brick, .84 + fine); return 0; };
  const lan = (cx, U = 62) => { const q = lantern(X - cx, up - U); return q === 1 ? light(K.lamp, 2) : q; }, tor = (cx, U = 60) => { const q = torch(X - cx, up - U); return q > 3 ? q : q ? light(K.fire, q) : 0; }, pic = (cx, U, pw, ph, k, s) => Math.abs(X - cx) < pw && Math.abs(up - U) < ph ? chart(X - cx, up - U, pw, ph, k, s) : 0;
  const shelfAt = (cx, sw, sh, s) => { const d = X - cx; if (Math.abs(d) > sw || up > sh) return 0; if (Math.abs(d) > sw - 3 || up > sh - 3) return beam(.7); return books(d + 200, up, s); };
  const hearth = cx => { const d = Math.abs(X - cx); if (d > 44 || up > 60 && d > 26 - (up - 60) * .1) return 0; if (up > 52 && up < 58) return beam(.8); if (d < 25 && up < 36 - d * d * .012) return up < 6 + noise(x * .3, 3) * 4 ? K.plank[1] : up < 24 - d * .6 + noise(x * .25, up * .1) * 10 ? light(K.fire, 3.4 - up / 9 - d / 14) : light(K.fire, 0, 4); return pick(K.brown, .62 + masonry(x, up, 13, 9) + fine); };
  if (r.inside) return homeWall(r, X, x, up, { win, lan, tor, pic, shelfAt, hearth, beam, pick, light, fine, br, a });
  let c = 0;
  if (id === 'hall') {
    if (arch(X, 46, 0, up, 96)) { const u = noise(x * .04, up * .06); return up < 14 + u * 10 ? light(K.leaf, 4) : up < 30 + noise(x * .09, 4) * 14 ? light(K.sky, 0) : light(K.sky, clamp(1 + up / 40 + bay(x, row), 1, 3)); } if (arch(X, 58, 0, up, 107)) return pick(K.cream, .86 + (mod(Math.atan2(up - 50, X) * 14, 3) < .3 && up > 50 || up <= 50 && mod(up, 13) < 1 ? -.24 : 0) + fine);
    for (const q of [-300, 300]) if (c = pic(q, 54, 72, 28, 1, q > 0 ? 3 : 1)) return c; for (const q of [-430, -170, -100, 100, 170, 430]) if (c = banner(X - q, up, 15, 30, 100, K.banner)) return c; for (const q of [-640, 640]) if (c = win(q, 15, 34, 84, K.sky, 1)) return c;
    return pick(K.cream, .6 + br + fine - (up < 8 ? .2 : 0));
  }
  if (id === 'class') {
    for (const q of [150, 330]) if (c = win(q, 15, 32, 86, K.sky, 0)) return c; for (const q of [90, 240, -345]) if (c = tor(q)) return c; if (c = pic(-180, 60, 52, 26, 0, 5)) return c;
    for (const q of [-290, -80]) for (const U of [36, 68]) { const d = X - q, b = up - U; if (Math.abs(d) < 34 && b < 0 && b > -4) return beam(.7); if (U > 50 ? Math.abs(d) < 26 && b >= 0 && b < 13 : 0) { const e = Math.abs(mod(b, 6.5) - 3.2); return e < 2.6 ? K.paper[e < 1.2 ? 4 : 2] : K.paper[0]; } if (U < 50 && b >= 0) for (const o of [-14, 14]) { const e = Math.hypot(d - o, b - 10); if (e < 10) return e > 8 ? K.gold[0] : star(d - o, b - 10, 8) ? K.red[2] : K.paper[4]; } }
    if (a > 22 && Math.abs(X - 30) > 1 && up < 26 && (Math.abs(X - 240) < 40)) return up > 22 ? beam(.8) : mod(X, 20) < 1.4 ? beam(.2) : beam(.5); return pick(K.cream, .5 + br + fine - (up < 8 ? .18 : 0));
  }
  if (id === 'tree') {
    if (c = hearth(-320)) return c; if (c = lan(-236, 72) || lan(236, 72)) return c; if (Math.abs(X - 318) < 58) return shelfAt(318, 56, 92, 3) || pick(K.brown, .5 + br + fine);
    if (a < 172) { const i = Math.round(X + 165), v = i >= 0 && i < MURAL.w && up >= 0 && up < MURAL.h ? MURAL.b[(up | 0) * MURAL.w + i] : 0, d = Math.hypot(X, up - 86); if (d < 14) { if (d < 3.4 || Math.abs(X) < 1.6 + (86 - up) * .1 && up < 86 && up > 79) return light(K.teal, 4); return d > 8 ? light(K.vio, 2 + (Math.sin(Math.atan2(up - 86, X) * 5 + d) > 0 ? 1 : 0)) : light(K.teal, 1); } if (v) return light(K.teal, v + 1); return mixc(pick(K.brown, .38 + br * .8 + fine), K.teal[1], d < 60 ? .28 : .14); }
    if (mod(a - 178, 200) < 9 || up > 96) return beam(.56); return pick(K.brown, .54 + br + fine);
  }
  if (id === 'archive') { if (a % 200 < 6) return beam(.7); if (c = win(-300, 16, 40, 92, K.night, 3) || win(100, 16, 40, 92, K.night, 3)) return c; if (Math.abs(X + 300) < 26 || Math.abs(X - 100) < 26) return pick(K.brown, .34 + br + fine); if (up > 94) return beam(.4); return mod(a, 100) < 3 ? beam(.6) : books(X + 900, up, 1); }
  if (id === 'vault') { if (a > w - 9) return Math.abs(noise(x * .2, up * .08) - .5) < .12 ? light(K.teal, 3) : pick(K.brick, .5 + br + fine); return mod(a, 60) < 3 ? light(K.lamp, 0) : ih(Math.floor((X + 300) / 4.2), Math.floor(up / 15) + 77) > .9 ? light(K.lamp, 2) : mixc(books(X + 300, up, 4, 1), K.plank[2], .3); }
  if (id === 'shrine') {
    if (arch(X - 30, 112, 0, up, 103)) { const d = X - 30; if (arch(d, 100, 30, up, 100) && mod(d + 14, 28) > 3 && Math.abs(up - 66) > 1.5) return light(K.blue, clamp(up / 34 - .4 + bay(x, row) - Math.abs(d) / 90, 0, 3), up > 60 ? 1 : 4); return pick(K.teal2, .62 + br + fine); } if (Math.abs(X - 30) < 124) return beam(.56); if (c = lan(-126, 66) || lan(186, 66)) return c;
    if (c = shelfAt(262, 50, 90, 6)) return c; return a % 160 < 7 ? beam(.5) : pick(K.brown, .54 + br + fine);
  }
  if (id === 'window') { if (a < 332 && up > 12 && up < 102) { const q = mod(X + 333, 74); if (a > 328 || up < 17 || up > 98 || q < 5 || Math.abs(up - 60) < 2) return beam(.72); const v = outlook(X, up); return v < 0 ? light(K.lamp, -v) : (out.e = 4, v); } if (c = lan(-355, 70) || lan(355, 70)) return c; return beam(up > 98 ? .6 : up < 12 ? .5 : .56 + (mod(X, 14) < 1 ? -.2 : 0)); }
  if (id === 'robes') {
    if (c = win(270, 20, 34, 84, K.sky, 1)) return c; if (c = lan(3, 72)) return c;
    { const d = Math.abs(X + 80); if (d < 62 && up < 88) return d > 59 || up > 84 || d < 1 ? beam(.8) : d < 5 && up > 36 && up < 46 ? K.gold[0] : Math.abs(d - 30) < 22 && up > 8 && up < 78 ? beam(Math.abs(d - 30) > 20 || up < 10 || up > 76 ? .3 : .58) : beam(.68); } { const d = Math.abs(X - 90); if (d < 66 && up < 80 && X < 156) { if (d > 63 || up > 76) return beam(.8); if (up > 66 && up < 68) return K.iron[4]; const q = Math.floor((X + 500) / 9), u = mod(X + 500, 9); return up < 65 && up > 20 + ih(q, 8) * 16 && u > 1 ? pick([K.leaf, K.red, K.banner, K.brown, K.purple][ih(q, 5) * 5 | 0], .55 + (u < 4 ? .12 : -.1)) : K.plank[0]; } }
    return a % 190 < 7 ? beam(.52) : pick(K.brick, .5 + br + fine);
  }
  if (id === 'mess') {
    // kitchen on the left: a great hearth with a pot, plates and jars, strings of onions
    { const d = Math.hypot((X + 262) / 12, (up - 17) / 8.5); if (d < 1 || Math.abs(X + 262) < 1 && up > 24 && up < 38) return K.iron[d < 1 && up > 22 ? 4 : d < 1 ? 2 : 1]; if (Math.hypot((X + 262) / 10, (up - 24) / 2.4) < 1) return K.lamp[1]; } if (c = hearth(-262)) return c;
    { const d = X + 140, w2 = 58; if (Math.abs(d) < w2 && up > 30 && up < 92) { const v = mod(up - 30, 20), q = mod(d + w2, 13) - 6.5, k = ih(Math.floor((d + w2) / 13), Math.floor((up - 30) / 20) + 5); if (Math.abs(d) > w2 - 2.5 || v < 3) return beam(.76); const e = Math.hypot(q, v - 9.4); if (k > .45) return e < 5.8 ? e > 4.2 ? K.stucco[3] : e < 2.4 ? K.banner[3] : K.stucco[5] : beam(.26); return Math.abs(q) < 3.8 && v < 14 ? v > 11.4 ? K.plank[4] : [K.red[2], K.leaf[3], K.gold[0], K.teal2[4]][k * 8 | 0] : beam(.26); } }
    for (const q of [-322, -204, -68]) { const d = X - q, v = mod(up, 8) - 4; if (Math.abs(d) < 6 && up > 50 && up < 90) { const o = Math.hypot(d - (Math.floor(up / 8) % 2 ? 1.6 : -1.6), v); if (o < 3.6) return o < 1.4 ? K.gold[1] : q === -204 ? K.red[2] : K.gold[0]; if (Math.abs(d) < .8) return K.paper[1]; } }
    for (const q of [30, 170, 310]) if (c = win(q, 17, 36, 88, K.sky, 1)) return c; for (const q of [100, 240]) if (c = lan(q)) return c; if (up < 30) return beam(.5 + (mod(X, 18) < 1 ? -.24 : 0)); if (a % 188 < 7) return beam(.54); return pick(K.stucco, .56 + br * .5 + fine);
  }
  if (id === 'ward') {
    // bright walls, tall windows, shelves full of medicine, a green banner with the healers' star
    for (const q of [-352, -144, 144, 352]) if (c = win(q, 19, 38, 95, K.sky, 1)) return c; if (c = banner(X, up, 17, 34, 100, K.leaf)) return c; for (const q of [-300, -90, 90, 300]) if (c = lan(q, 74)) return c;
    for (const q of [-248, 248]) { const d = X - q, w2 = 34; if (Math.abs(d) < w2 && up > 36 && up < 94) { const v = mod(up - 36, 19), i = Math.floor((d + w2) / 7), u = mod(d + w2, 7) - 3.5, k = ih(i + q, Math.floor((up - 36) / 19)), top = 7 + k * 6; if (Math.abs(d) > w2 - 2 || v < 2.6) return beam(.76); const wide = v < top - 3 ? 2.7 : 1.2; if (Math.abs(u) < wide && v < top && k > .1) return v > top - 1.4 ? K.plank[4] : u < -1 ? K.stucco[5] : [K.leaf[4], K.red[3], K.teal[2], K.gold[1], K.blue[1], K.vio[2]][ih(i, q + Math.floor(up / 19)) * 6 | 0]; return beam(.22); } }
    if (up < 32) return pick(K.teal2, up > 29 ? .84 : .62 + (mod(X, 13) < 1 || mod(up, 10) < 1 ? -.18 : 0) + fine); if (a % 210 > 203) return beam(.56); return pick(K.stucco, .74 + br * .4 + fine);
  }
  if (id === 'homes') {
    if (c = hearth(-141)) return c; if (c = win(-40, 15, 40, 90, K.night, 3) || win(188, 15, 40, 90, K.night, 3)) return c; if (c = lan(-84, 72) || lan(20, 72) || lan(236, 72)) return c;
    // a patchwork quilt and a shelf of books
    { const d = X - 74, v = up - 66; if (Math.abs(d) < 34 && Math.abs(v) < 24) return Math.abs(d) > 32 || Math.abs(v) > 22 ? K.paper[3] : v > 19 ? beam(.8) : pick([K.red, K.banner, K.leaf, K.paper, K.purple][(Math.floor((d + 34) / 11) * 2 + Math.floor((v + 24) / 11) * 3) % 5], .56 + (mod(d + 34, 11) < 1 || mod(v + 24, 11) < 1 ? -.24 : 0) + fine); } if (c = shelfAt(136, 22, 88, 9)) return c;
    if (up < 28) return beam(.46 + (mod(X, 16) < 1 ? -.22 : 0)); return a % 130 < 6 ? beam(.52) : pick(K.stucco, .46 + br * .5 + fine);
  }
  if (id === 'dorm') { for (const q of [-240, 0, 240]) { if (c = win(q, 15, 40, 90, K.night, 3)) return c; if (Math.hypot(X - q - 1, up - 74) < 5 && Math.hypot(X - q - 4, up - 76) > 4.4) return K.blue[3]; } for (const q of [-120, 120, 330]) { const d = X - q; if (Math.abs(d) < 12 && Math.abs(up - 48) < 1.6) return beam(.8); if (Math.abs(d) < 2 && up > 49 && up < 60) return K.paper[4]; if (Math.abs(d) < 1.8 && up >= 60 && up < 67) return light(K.fire, 2); } if (up < 30) return beam(.48 + (mod(X, 16) < 1 ? -.24 : 0)); if (a % 250 < 8) return beam(.5); return pick(K.night, .5 + br + fine); }
  if (id === 'yard') {
    // the timbered front of the guild with its world clock
    { const d = Math.hypot(X, up - 58), an = Math.atan2(up - 58, X); if (d < 46 + (Math.sin(an * 14) > .2 ? 3 : 0)) { if (d > 41) return pick(K.gold, .3 + (li0(an)) * .5); if (d > 38) return K.iron[1]; const q = an / TAU * 12; if (d > 30 && Math.abs(q - Math.round(q)) < .08) return light(K.teal, 4); if (Math.abs(d - 29) < .8 || Math.abs(d - 14) < .7) return light(K.teal, 3); const u = X * Math.cos(.9) + (up - 58) * Math.sin(.9), v = Math.abs(-X * Math.sin(.9) + (up - 58) * Math.cos(.9)), u2 = X * Math.cos(2.4) + (up - 58) * Math.sin(2.4), v2 = Math.abs(-X * Math.sin(2.4) + (up - 58) * Math.cos(2.4)); if (u > 0 && u < 27 && v < 1.6 || u2 > 0 && u2 < 19 && v2 < 1.8) return light(K.gold, 1); return light(K.teal, noise(X * .09 + 3, up * .11) > .52 ? 2 : 0); } if (a < 60) return pick(K.stucco, .52 + br + fine); }
    for (const q of [-560, -400, -120, 120, 400, 560]) if (c = banner(X - q, up, 13, 38, 100, K.purple)) return c; const q = mod(a + 20, 80) - 40; if (up < 44) { if (arch(q, 17, 0, up, 38)) return a > 300 && Math.floor((a + 20) / 80) % 3 === 0 ? light(K.lamp, up < 20 ? 1 : 0) : pick(K.hole, .1 + up * .004); return arch(q, 20, 0, up, 42) ? pick(K.stucco, .8) : pick(K.stucco, .42 + br + fine); }
    if (up < 49 || up > 97) return beam(.5); if (Math.abs(Math.abs(q) - 38) < 2.4) return beam(.44); if (Math.abs(q) < 11 && up > 60 && up < 88) return Math.abs(q) > 9 || up < 62 || up > 86 || Math.abs(q) < .8 ? beam(.5) : light(K.lamp, up > 74 ? 2 : 1); if (Math.abs(Math.abs(q) - 14 - (up - 49) * .44) < 1.5) return beam(.44); return pick(K.stucco, .66 + fine);
  }
  if (id === 'school') return schoolWall(X, up, { win, lan, pic, shelfAt, beam, pick, light, fine, br, a });
  if (id === 'master') { for (const q of [-150, 150]) { const d = Math.abs(X - q), U = up - 60; if (d < 25 && U < 28 && U > -28 + d * d * .034) { if (d > 22 || U > 25 || U < -24 + d * d * .036) return K.iron[4]; const e = Math.hypot(X - q, U + 2); return Math.abs(e - 13) < 2.4 && !(X > q && Math.abs(U + 2) < 7) || U > 13 && U < 18 + mod(d, 6) && d < 10 ? K.iron[5] : K.iron[2]; } } if (c = win(0, 14, 44, 92, K.night, 3) || win(-46, 12, 48, 84, K.night, 3) || win(46, 12, 48, 84, K.night, 3)) return c; for (const q of [-232, 232]) if (c = tor(q, 58)) return c; if (c = pic(-96, 58, 24, 20, 0, 8) || pic(96, 58, 24, 20, 0, 9)) return c; return pick(K.brick, .36 + br + fine - (up < 8 ? .1 : 0)); }
  // the misty hall: arches behind arches, with light falling in from above
  { const q = mod(X + 65, 130) - 65, ray = Math.max(0, .5 - Math.abs(mod(X + up * .7 + 40, 260) - 130) / 90); if (arch(q, 46, 0, up, 98)) { if (arch(q, 34, 0, up, 82)) return arch(q, 24, 0, up, 66) ? light(K.teal2, 3.2 + up / 34 + bay(x, row), 4) : pick(K.teal2, .44 + ray * .3 + fine); return pick(K.teal2, .34 + ray * .3 + br * .5 + fine); } return pick(K.teal2, (arch(q, 52, 0, up, 104) ? .74 : .54 + br) + ray * .3 + fine); }
}
// ---------------------------------------------------------------- the houses of Lanternfoot from inside: walls, floors, things on the counters
const CRUST = R('#6a3818 #96561f #c08034 #e0ac5c #f4d694'), DOUGH = R('#b8a688 #d8c8a8 #efe4cc #fbf6e8'), CLAY9 = K.stucco.map((v, i) => mixc(v, K.lamp[0], .34)), GLASS = [K.lamp, K.teal.slice(1), K.vio.slice(1), K.leaf.slice(1).map(v => mixc(v, K.lamp[2], .35)), K.red.slice(1), K.blue];
const loaf = (u, v, k) => { const w = k > .6 ? 5.6 : 4.2, h = k > .6 ? 3.4 : 4, e = Math.hypot(u / w, (v - h) / h); return e < 1 ? CRUST[v > h && Math.abs(mod(u + v * .6 + 30, 3.6) - 1.8) < .5 ? 4 : clamp(Math.floor(1.2 + v / h * 1.6 - (u > 0 ? .5 : 0)), 1, 3)] : 0; };
function homeWall(r, X, x, up, { win, lan, tor, pic, shelfAt, hearth, beam, pick, light, fine, br, a }) {
  const id = r.id; let c = 0; if (a > r.w - 7) return beam(.44); if (r.n > 9 && id !== 'grove') return vorsWall(r, X, x, up, { lan, pic, shelfAt, beam, pick, light, fine, br, a });
  // a wall shelf: middle, half width, lowest board, boards, distance, width of one thing, what stands on it
  const rack = (cx, hw, lo, n, st, cw, fn) => { const d = X - cx, U = up - lo; if (Math.abs(d) > hw || U < 0 || U > n * st + 3) return 0; const v = mod(U, st); if (Math.abs(d) > hw - 2.5 || v < 3) return beam(.78); const i = Math.floor((d + hw) / cw), q = Math.floor(U / st); return fn(mod(d + hw, cw) - cw / 2, v - 3, ih(i + cx + 700, q + r.n * 7 + 3), i) || beam(.24); };
  const jar = (R9, t = 11) => (u, v, k) => { const top = t * (.55 + k * .45), w = v < top - 3 ? 3.4 : 1.7; return k > .1 && Math.abs(u) < w && v < top ? v > top - 1.6 ? K.plank[4] : u < -1.8 ? K.stucco[5] : R9[k * 41 % R9.length | 0] : 0; };
  const bunch = (cx, U, C) => { const d = X - cx, v = U - up; if (v < -8 || v > 17 || Math.abs(d) > 7) return 0; if (v < 0) return Math.abs(d) < .7 ? K.paper[2] : 0; const w = 1.4 + v * .34; return Math.abs(d) < w && noise(x * .7, up * .5) > .3 ? v < 3 ? K.paper[1] : C[clamp(Math.floor(noise(x * .5, up * .4) * C.length * 1.1), 0, C.length - 1)] : 0; };
  if (id === 'grove') return groveWall(X, x, up, { win, lan, pic, hearth, rack, jar, bunch, beam, pick, light, fine, br, a });
  if (id === 'cellar') {
    // fifteen niches under five arches: fourteen candles that went out, and one that still burns
    const q = Math.round(X / 90) * 90, d = Math.abs(X - q); if (Math.abs(q) < 200) { const i = clamp(Math.floor((X - q + 39) / 26), 0, 2), n = (q / 90 + 2) * 3 + i, u = X - q - (i - 1) * 26, last = n === 14;
      if (arch(u, 9, 34, up, 66)) { const v = up - 34; if (last) return Math.abs(u) < 2.4 && v < 13 ? light(K.lamp, 3) : Math.hypot(u / 2.6, (v - 18) / 5) < 1 ? light(K.fire, 3, 2) : light(K.lamp, Math.hypot(u, v - 16) < 9 ? 1 : 0, 2); return Math.abs(u) < 2.4 && v < 3 + ih(n, 5) * 7 ? K.stucco[1 + (u < 0 ? 1 : 0)] : Math.abs(u) < .7 && v < 6 + ih(n, 5) * 7 ? K.hole[2] : v > 14 + noise(x * .3, up * .2) * 14 ? K.hole[0] : K.hole[1]; }
      if (arch(u, 11, 31, up, 69)) return last ? K.gold[0] : pick(K.brick, .72 + fine); if (arch(d, 43, 0, up, 98) && !arch(d, 39, 0, up, 94)) return pick(K.cream, .5 + (mod(Math.atan2(up - 55, X - q) * 9, 2) < .3 && up > 55 || up <= 55 && mod(up, 12) < 1 ? -.22 : 0) + fine); if (arch(d, 39, 0, up, 94)) return pick(K.brick, .34 + br + fine - (up < 8 ? .1 : 0)); }
    return pick(K.brick, .48 + br + fine);
  }
  if (id === 'bake') {
    // the great bread oven
    { const d = X + 112, q = Math.abs(d), dome = 78 - q * q * .013; if (q < 62 && up < dome) { if (q < 25 && up > 20 && up < 50 - q * q * .02) return up < 25 + noise(x * .3, 3) * 5 ? light(K.fire, 1) : up < 42 - q * .5 + noise(x * .24, up * .1) * 8 ? light(K.fire, 3.6 - (up - 20) / 9 - q / 13) : light(K.fire, 0, 4); if (q < 30 && up > 16 && up < 56 - q * q * .02) return pick(K.brown, .8 + (mod(Math.atan2(up - 24, d) * 9, 2) < .3 ? -.3 : 0) + fine); if (up < 13 && q < 40) return up > 10 ? pick(K.brown, .8) : q < 36 && mod(d + 60, 9) < 7.4 && up < 9 ? K.plank[1 + (mod(d + 60, 18) < 9 ? 1 : 0)] : pick(K.brown, .4); return pick(CLAY9, (up > dome - 3 ? .74 : .56) + masonry(x, up, 15, 9) - d * .0016 + fine); } if (q < 13 && up > 70) return pick(CLAY9, .5 + masonry(x, up, 13, 8) + fine); }
    if (c = rack(70, 74, 34, 3, 19, 13, (u, v, k) => k > .14 && loaf(u, v, k))) return c; if (c = win(168, 15, 38, 88, K.sky, 1)) return c; if (c = lan(-20, 70)) return c;
    for (const q of [-30, -10]) { const d = Math.abs(X - q), e = Math.hypot(X - q, up - 34); if (q < -20 && (e < 7 && up > 27 || d < 1 && up > 38 && up < 56)) return beam(.86); }
    return up < 28 ? pick(CLAY9, .7 + (mod(X, 14) < 1 || mod(up, 14) < 1 ? -.2 : (ih(Math.floor(X / 14) + 40, up / 14 | 0) - .5) * .14) + fine) : a % 134 < 6 ? beam(.5) : pick(K.stucco, .74 + br * .4 + fine);
  }
  if (id === 'forge') {
    // the forge under its hood, tools on hooks, blades and shields on the wall
    { const d = X + 104, q = Math.abs(d); if (q < 58 - Math.max(0, up - 52) * .8 && up > 52) return pick(K.iron, (mod(up - 52, 17) < 2 ? .74 : .42) - d * .003 + fine); if (q < 50 && up < 52) { if (up < 18) return pick(K.brick, .5 + masonry(x, up, 16, 9) + fine); if (q > 42) return pick(K.brick, .64 + masonry(x, up, 9, 9) + fine); const n = noise(x * .35, up * .3); return up < 23 + n * 6 ? n > .5 ? light(K.fire, 1 + (n > .62 ? 1 : 0)) : K.hole[1] : up < 27 + noise(x * .2, 8) * 20 - q * .3 ? light(K.fire, 2 - (up - 22) / 9) : light(K.fire, 0, 4); } }
    if (Math.abs(up - 78) < 1.6 && X > -36 && X < 92) return beam(.8);
    [-24, -2, 20, 42, 64, 84].forEach((q, i) => { const d = X - q, v = 78 - up; if (c || Math.abs(d) > 9 || v < 0 || v > 34) return; if (i % 3 === 0) c = v > 4 && v < 26 && Math.abs(d) < 1.2 ? K.plank[4] : v >= 24 && v < 32 && Math.abs(d) < 6 ? K.iron[4] : 0; else if (i % 3 === 1) c = v < 28 && Math.abs(Math.abs(d) - 1 - Math.abs(v - 19) * .16) < .9 ? K.iron[5] : 0; else c = Math.hypot(d, v - 9) < 6.4 && Math.hypot(d, v - 9) > 3.6 && v < 13 ? K.iron[4] : 0; }); if (c) return c;
    { const d = X - 132, v = up - 60, e = Math.hypot(d, v); if (e < 17) return e > 14.6 ? K.iron[5] : e < 4 ? K.gold[1] : star(d, v, 13) ? K.gold[0] : pick(K.banner, .55 - d * .012); const k = (d + v) * .707, m = Math.abs(d - v) * .707, k2 = (v - d) * .707, m2 = Math.abs(d + v) * .707; for (const [k9, m9] of [[k, m], [k2, m2]]) if (Math.abs(k9) < 34 && m9 < (k9 > 0 ? 2.2 * Math.min(1, (34 - k9) / 6) : 1.6) || Math.abs(k9 + 22) < 1.6 && m9 < 6) return k9 < -21 ? K.gold[0] : m9 < .7 ? K.iron[3] : K.iron[5]; }
    if (c = win(184, 12, 44, 88, K.night, 3)) return c; if (c = tor(-184, 56)) return c; return a % 210 > 204 ? beam(.5) : pick(K.brick, .5 + br + fine);
  }
  if (id === 'trade') {
    if (c = rack(-110, 80, 26, 3, 23, 16, (u, v, k) => k < .16 ? 0 : k < .42 ? Math.hypot(u, v - 5) < 5.4 ? [K.red, K.teal, K.gold, K.purple][k * 60 & 3][Math.hypot(u + 1.6, v - 7) < 2 ? 2 : 1] : 0 : k < .7 ? Math.abs(u) < 6 && v < 12 ? Math.abs(u) > 5 || v > 10.6 || Math.abs(v - 5.5) < .8 ? K.plank[4] : K.plank[3] : 0 : Math.abs(u) < 6.4 && v < 14 ? mod(v, 4.6) < .8 ? K.hole[1] : [K.red, K.banner, K.leaf, K.purple][Math.floor(v / 4.6) + (k * 50 | 0) & 3][2] : 0)) return c;
    if (c = pic(60, 58, 58, 30, 1, 14)) return c; if (Math.abs(X - 60) < 61 && Math.abs(up - 58) < 33) return beam(.74); if (c = win(158, 16, 38, 90, K.sky, 0)) return c; if (c = lan(-14, 70) || lan(130, 70)) return c;
    return up < 26 ? beam(.52 + (mod(X, 17) < 1 ? -.22 : 0)) : a % 140 < 6 ? beam(.5) : pick(K.teal2, .62 + br * .5 + fine);
  }
  if (id === 'family') {
    if (c = hearth(-110)) return c; if (Math.abs(X + 110) < 50 && up > 58 && up < 74) { const u = mod(X + 160, 17) - 8.5, v = up - 60; if (Math.hypot(u, v - 5) < 4.6) return Math.floor((X + 160) / 17) % 2 ? K.stucco[5] : K.banner[3]; }
    // a woven hanging in bright stripes
    { const d = X - 4, v = up - 60; if (Math.abs(d) < 36 && Math.abs(v) < 32) { if (v > 29) return beam(.84); if (v < -27) return mod(d, 3) < 1.6 ? K.paper[3] : pick(K.stucco, .5); const s = Math.floor((v + 27) / 7), z = Math.abs(mod(d + (s & 1) * 6, 12) - 6); return pick([K.red, K.gold.concat(K.lamp[1]), K.banner, K.leaf, K.purple][s % 5], z < mod(v + 27, 7) * .8 ? .78 : .5 + fine); } }
    if (c = win(72, 14, 42, 90, K.night, 3) || win(138, 14, 42, 90, K.night, 3)) return c; if (c = lan(-52, 74) || lan(106, 74)) return c; if (c = rack(186, 17, 40, 2, 20, 11, jar([K.red[3], K.gold[0], K.teal[2]]))) return c;
    return up < 30 ? beam(.5 + (mod(X, 15) < 1 ? -.22 : 0)) : a % 150 < 6 ? beam(.52) : pick(K.cream, .66 + br * .4 + fine);
  }
  if (id === 'herbs') {
    [-168, -150, -72, -52, -32, 14, 34, 150, 168].forEach((q, i) => { c ||= bunch(q, 92 - i % 3 * 4, [K.leaf, K.purple.concat(K.vio[2]), [K.leaf[3], K.gold[0], K.gold[1]], [K.leaf[2], K.red[3], K.red[4]]][i % 4]); }); if (c) return c; if (Math.abs(up - 100) < 1.6) return beam(.8);
    if (c = rack(84, 62, 26, 3, 19, 11, jar([K.leaf[4], K.red[3], K.teal[2], K.gold[1], K.vio[2], K.blue[1]], 13))) return c; if (c = win(-112, 24, 34, 86, K.sky, 1)) return c; if (c = lan(-8, 62)) return c;
    // ivy has found its way in beside the window
    { const d = X + 158, n = noise(x * .16, up * .13); if (Math.abs(d) < 10 + n * 14 && n > .5 && up < 80) return K.leaf[2 + (noise(x * .5, up * .5) * 3 | 0)]; } return a % 120 < 6 ? beam(.46) : up < 24 ? pick(K.brown, .56 + masonry(x, up, 18, 9) + fine) : pick(K.stucco.map((v, i) => mixc(v, K.leaf[Math.min(4, i)], .3)), .66 + br * .4 + fine);
  }
  if (id === 'lights') {
    // finished lanterns hang in two rows, every one with glass of its own colour
    for (const [U, n, o] of [[76, 9, 0], [40, 8, 18]]) { if (Math.abs(up - U - 19) < 1.4) return beam(.84); const i = Math.floor((X + 162 - o) / 36), q = -144 + o + i * 36; if (i >= 0 && i < n && !(U < 50 && Math.abs(q) < 0)) { const g = GLASS[(i * 5 + (U > 50 ? 0 : 2)) % 6], d = X - q, v = up - U, l = lantern(d / 1.5, v / 1.5); if (l === 1) return light(g, Math.abs(d) < 3 && v < 3 ? 3 : 2); if (l) return l; if (Math.hypot(d, v * .9) < 14 + bay(x, up) * 5) return mixc(pick(K.night, .5 + br * .6 + fine), g[1], .34); } }
    return up < 22 ? beam(.42 + (mod(X, 16) < 1 ? -.2 : 0)) : a % 184 > 176 ? beam(.5) : pick(K.night, .5 + br * .6 + fine);
  }
  if (id === 'stars') {
    // the night sky painted all round, with the figures the cartographers steer by; a tall window and shelves of star charts
    if (c = win(16, 30, 26, 100, K.night, 3)) return X > -8 && ih(x >> 1, up >> 1) > .97 ? K.stucco[5] : c; for (const q of [-186, 190]) if (c = shelfAt(q, 34, 92, q > 0 ? 3 : 8)) return c; if (c = lan(-66, 58) || lan(98, 58)) return c; if (up < 22) return beam(.44 + (mod(X, 16) < 1 ? -.22 : 0)); if (up < 25 || up > 98) return pick(K.gold, .3);
    const F9 = [[[-142, 44], [-126, 62], [-108, 56], [-92, 74], [-100, 88], [-126, 62]], [[54, 84], [70, 76], [84, 80], [82, 62], [68, 60], [70, 76]], [[118, 40], [130, 58], [146, 52], [140, 74], [124, 80]]];
    for (const l of F9) for (let i = 0; i < l.length; i++) { const [a, b] = l[i], d = Math.hypot(X - a, up - b); if (d < 2.6) return light(K.gold, 2); if (i) { const [u, v] = l[i - 1], w = a - u, z = b - v, t = clamp(((X - u) * w + (up - v) * z) / (w * w + z * z), 0, 1); if (Math.hypot(X - u - w * t, up - v - z * t) < .7) return K.gold[0]; } }
    return ih(x >> 1, up >> 1) > .985 ? K.stucco[5] : pick(K.night, .34 + noise(x * .03, up * .05) * .34 + fine);
  }
  // the inn: barrels lie in a rack behind the bar, a fire, painted sign and trophies of old journeys
  for (const U of [16, 48]) for (let i = 0; i < 4; i++) { const q = -222 + i * 34 + (U > 40 ? 0 : 0), d = X - q, e = Math.hypot(d, up - U - 14); if (e < 14.6) return e > 12.6 ? K.iron[3] : e < 2.2 ? K.gold[1] : Math.abs(d) < 1.6 && up < U + 10 && up > U + 4 ? K.gold[0] : pick(K.plank, .66 - d * .01 + (mod(d, 5) < .8 ? -.2 : 0)); if (Math.abs(up - U + 1) < 2 && X > -240 && X < -104) return beam(.8); }
  if (c = rack(-62, 34, 34, 3, 17, 10, jar([K.leaf[3], K.red[2], K.gold[0], K.teal[1]], 12))) return c; if (c = hearth(150)) return c;
  { const d = X - 38, v = up - 62; if (Math.abs(d) < 46 && Math.abs(v) < 25) { if (Math.abs(d) > 43 || Math.abs(v) > 22) return beam(.8); const l = lantern(d * .55, v * .55); if (l === 1) return light(K.lamp, 3); if (l) return l; return Math.hypot(d, v) < 19 + noise(d * .2, v * .2) * 4 ? light(K.lamp, 0, 4) : pick(K.night, .5 + fine); } }
  if (c = win(230, 18, 38, 90, K.night, 3)) return c; if (c = lan(-18, 72) || lan(94, 72) || lan(200, 72)) return c; if (Math.hypot(X - 150, (up - 82) * 1.2) < 13) return Math.hypot(X - 150, (up - 82) * 1.2) > 10.6 ? K.gold[0] : pick(K.banner, .6);
  return up < 34 ? beam(.5 + (mod(X, 18) < 1 ? -.24 : 0)) : a % 128 < 7 ? beam(.5) : pick(K.stucco, .54 + br * .5 + fine);
}
// ---------------------------------------------------------------- Syla's home from inside
// a sheet of paper with a drawing: 0 a leaf, 1 a beetle, 2 a flower with its root, 3 a feather, 4 a mushroom
const sheet6 = (u, v, w, h, k, s) => { if (Math.abs(u) > w || Math.abs(v) > h) return 0; if (Math.abs(u) > w - 1 || Math.abs(v) > h - 1) return K.paper[1]; if (Math.hypot(u, v - h + 2.4) < 1.2) return K.red[2]; const y = v + 1, q = h - 5, G = [K.leaf[3], K.leaf[2], K.brown[2]], a = Math.abs(u);
  if (k === 0) { const e = (y + q * .2) / q, g = Math.sqrt(Math.max(0, 1 - e * e)) * w * .46; if (a < .6 && y > -q) return K.brown[1]; if (a < g) return (u * .8 + y * 1 + 60) % 4 < 1 ? G[1] : G[0]; }
  else if (k === 1) { const e = Math.hypot(u / (w * .36), (y + 1) / (q * .62)); if (e < 1) return a < .6 ? K.hole[1] : [K.purple[2], K.teal[1], K.red[2]][s % 3]; if (Math.hypot(u / (w * .2), (y - q * .7) / (q * .22)) < 1 || a < w * .74 && a > w * .3 && Math.abs(mod(y + 40, q * .5) - 1 - a * .12) < .8 && Math.abs(y) < q * .7) return K.hole[1]; }
  else if (k === 2) { const d = Math.hypot(u, y - q * .5); if (d < 2) return K.gold[1]; if (d < w * .42 && Math.cos(Math.atan2(y - q * .5, u) * 6) > -.2) return [K.red[3], K.purple[3], K.blue[1]][s % 3]; if (a < .7 && y < q * .5 && y > -q * .5) return G[0]; if (y < -q * .4 && y > -q && Math.abs(a - (-q * .4 - y) * .6) < .8) return K.brown[1]; if (Math.abs(y + 1 - a * .5) < 1 && a < w * .5) return G[0]; }
  else if (k === 3) { const m = u - y * .35; if (Math.abs(m) < .6 && Math.abs(y) < q) return K.brown[1]; if (Math.abs(m) < (1 - ((y - q * .2) / q) ** 2) * w * .3 && y > -q * .5) return (m + y + 60) % 3 < 1 ? K.brown[2] : K.brown[4]; }
  else { if (a < 1.6 && y < 1 && y > -q * .8) return K.brown[4]; if (Math.hypot(u / (w * .5), (y - 1) / (q * .6)) < 1 && y > 1) return ih(u + 40 >> 1, y + 40 >> 1) > .8 ? K.paper[4] : K.blue[1]; }
  return noise(u * .3 + s, v * .4) > .7 ? K.paper[3] : K.paper[4]; };
const WALL6 = [[-236, 82, 11, 14, 0], [-212, 86, 10, 11, 1], [-186, 80, 14, 16, 2], [-158, 87, 11, 11, 3], [-134, 82, 11, 15, 4], [-110, 86, 10, 11, 1], [-240, 48, 9, 13, 3], [-112, 54, 11, 14, 2], [-130, 24, 9, 10, 0], [-242, 20, 9, 11, 4], [-218, 24, 11, 9, 1], [-106, 24, 10, 11, 1]];
function groveWall(X, x, up, { win, lan, pic, hearth, rack, jar, bunch, beam, pick, light, fine, br, a }) {
  let c = 0; const ivy = (cx, w, lo, hi, s) => { const d = X - cx, n = noise(x * .15 + s, up * .13); return up > lo && up < hi && Math.abs(d) < w * (.4 + n) && n > .46 ? K.leaf[1 + (noise(x * .5, up * .5 + s) * 3.4 | 0)] : 0; };
  // on the left the wall of papers: plants, beetles, feathers, and the map of the forest; then two shelves full of jars
  if (X < -92) { if (c = pic(-174, 47, 40, 15, 1, 5)) return c; if (Math.abs(X + 174) < 42 && Math.abs(up - 47) < 17) return K.paper[1]; for (const [i, [cx, cy, w, h, k]] of WALL6.entries()) if (c = sheet6(X - cx, up - cy, w, h, k, i)) return c; }
  if (c = rack(-42, 46, 30, 3, 20, 11, (u, v, k, i) => k < .16 ? 0 : jar([K.leaf[4], K.leaf[3], K.purple[3], K.gold[1], K.teal[2], K.blue[1]], 14)(u, v, k))) return c; if (c = lan(-84, 66)) return c;
  // on the right a wall of field stones: the big window, where the same pines are counted every day, and the fire
  if (X > 14) {
    const w6 = (cx, hw) => { const d = X - cx; if (Math.abs(d) < hw && up > 34 && up < 90) { if (Math.abs(d) < 1.2 || Math.abs(up - 64) < 1.2) return beam(.7); const p = Math.abs(mod(X + 3, 13) - 6.5), t = 34 + (1 - p / 6.5) * (30 + ih(Math.floor((X + 3) / 13), 4) * 14); return light(up < t ? K.leaf : K.lamp, up < t ? 1 + (up < 44 ? 1 : 0) : up < 60 ? 3 : 2, 1); } return Math.abs(d) < hw + 5 && up > 29 && up < 95 ? beam(up < 34 ? .86 : .62) : 0; };
    if (c = w6(98, 36)) return c; if (c = ivy(20, 15, 0, 110, 3) || ivy(146, 8, 40, 110, 9)) return c; for (const [i, q] of [[0, 160], [1, 174], [2, 252]]) if (c = bunch(q, 92 - i * 3, [K.leaf, K.purple.concat(K.vio[2]), [K.leaf[3], K.gold[0], K.gold[1]]][i])) return c; if (c = hearth(212)) return c; if (Math.abs(X - 212) < 46 && up > 58 && up < 70) { const u = mod(X - 166, 15) - 7.5; if (Math.abs(u) < 3.4 && up < 62 + ih(Math.floor((X - 166) / 15), 3) * 8) return [K.red[2], K.gold[0], K.leaf[3], K.stucco[4]][Math.floor((X - 166) / 15) & 3]; }
    return noise(x * .05, up * .07) > .66 ? pick(K.leaf, .4 + fine) : pick(K.brick, .56 + masonry(x, up, 21, 13) + fine);
  }
  if (X > 4) return beam(.42); return up > 100 ? beam(.4) : up < 26 ? beam(.5 + (mod(X, 15) < 1 ? -.22 : 0)) : pick(K.brown, .5 + (mod(up, 13) < 1.2 ? -.2 : (ih(Math.floor(up / 13), Math.floor((X + 600) / 70)) - .5) * .12) + fine);
}
// ---------------------------------------------------------------- the observatory of the Vors from inside
const SIGNS5 = { V: [17, 17, 17, 10, 4], O: [14, 17, 17, 17, 14], R: [30, 17, 30, 18, 17], S: [15, 16, 14, 1, 30] };
// the land outside: a torn sky, table mountains and the glowing gorge (u from the middle, v up from the middle, both for a window of half height s)
const gorge5 = (u, v, s, light) => { const X = u / s, Y = v / s, n = fbm(u * .05 + 3, v * .09 + 8); if (Y > .05 + (noise(u * .09, 31) > .5 ? .16 : 0) + (noise(u * .2, 12) > .62 ? .1 : 0)) { if (Math.abs(X + .5 - Y * .3 - Math.sin(v * .5) * .03) < .035 && Y > .4) return light(K.vio, 3); return Y < .5 && n > .5 ? light(K.vio, 1, 2) : K.night[clamp(1 + n * 4 + bay(u | 0, v | 0) * .6 - .4 | 0, 0, 4)]; }
  const c = X * .9 + .1 + Math.sin(Y * 5) * .2, w = .1 - Y * .28; if (Math.abs(c) < w * .45) return light(K.vio, 3); if (Math.abs(c) < w) return light(K.vio, 1); return Math.abs(c) < w + .07 ? K.hole[2] : K.dead[clamp(1 + n * 3.4 - .5 - Y * .6 | 0, 0, 4)]; };
// a gauge: k says how far the needle has moved away from zero (0 to 1); dark ones have lost their light
const gauge5 = (u, v, r, k, lit, light) => { const d = Math.hypot(u, v); if (d > r) return 0; if (d > r - Math.max(1.4, r * .1)) return lit ? K.gold[d > r - .8 ? 0 : 1] : K.iron[4]; const a = mod(Math.atan2(u, v) + Math.PI * .78, TAU) / (Math.PI * 1.56), g = -Math.PI * .78 + k * Math.PI * 1.56, p = u * Math.sin(g) + v * Math.cos(g), q = Math.abs(u * Math.cos(g) - v * Math.sin(g)), F = lit ? i => light(K.lamp, i - 1, 2) : i => K.paper[i];
  if (d < r * .14) return K.iron[1]; if (p > 0 && p < r * .78 && q < Math.max(.7, r * .05)) return K.red[lit ? 3 : 2]; if (a < 1 && d > r * .66) { if (a < .14) return K.red[2]; if (Math.abs(mod(a * 10, 1) - .5) > .5 - 3 / r) return K.iron[1]; } return F(lit ? d < r * .6 ? 3 : 2 : d < r * .6 ? 2 : 1); };
// a piece of the wall is missing; outside there is the Rift. Returns 0 where the wall still stands
const breach5 = (u, v, w, h, light) => { const e = Math.hypot(u / w, v / h) + (noise(u * .13 + 40, v * .13) - .5) * .5; return e > 1.08 ? 0 : e > .96 ? K.brick[1] : gorge5(u, v, h * 1.1, light); };
// a wall full of stars, with a name on a board: the best line runs through them
const starmap5 = (u, v, w, h, s, fall, light) => { if (Math.abs(u) > w || Math.abs(v) > h) return 0; if (Math.abs(u) > w - 2.5 || Math.abs(v) > h - 2.5) return K.plank[4]; const line = fall ? -u / w * h * .62 - h * .02 : u / w * h * .5; for (let i = 0; i < 17; i++) { const x = (i + .5) / 17 * 2 * w * .88 - w * .88, y = (fall ? -x / w * h * .62 : x / w * h * .5) + (ih(i, s) - .5) * h * .5; if (Math.hypot(u - x, v - y) < 1.7) return fall ? K.red[3] : light(K.gold, 2); } if (Math.abs(v - line) < .8) return fall ? K.plank[1] : light(K.vio, 2); return fall ? K.paper[3 + (noise(u * .2, v * .2) > .6 ? 1 : 0)] : ih(u >> 1, v >> 1) > .97 ? K.stucco[4] : K.night[noise(u * .05, v * .07) > .5 ? 2 : 1]; };
function vorsWall(r, X, x, up, { lan, pic, shelfAt, beam, pick, light, fine, br, a }) {
  const id = r.id; let c = 0; const wall = (v = .5) => pick(K.brick, v + br + fine), crack = (cx, lo, hi) => up > lo && up < hi && Math.abs(X - cx - Math.sin(up * .11) * 7 - noise(up * .12, cx) * 10) < 1.1;
  if (id === 'dome5') {
    // the round window, and in front of it stands the great telescope
    { const u = X - 20, v = up - 58, d = Math.hypot(u, v); if (d < 46) return d > 43 ? K.gold[0] : Math.abs(u) < 1.1 || Math.abs(v) < 1.1 || Math.abs(d - 24) < 1 ? K.iron[1] : gorge5(u, v, 44, light); if (d < 52) return pick(K.cream, .7 + (mod(Math.atan2(v, u) * 9, 2) < .3 ? -.25 : 0) + fine); }
    if (c = starmap5(X + 118, up - 62, 44, 27, 3, 0, light)) return c; if (c = shelfAt(-216, 40, 90, 6)) return c;
    // the old machine: pipes, two dials, a lamp that stays dark
    { const d = X - 128; if (Math.abs(d) < 32 && up < 62) { if (c = gauge5(d + 14, up - 44, 10, .03, 0, light) || gauge5(d - 14, up - 44, 10, .06, 0, light)) return c; if (Math.hypot(d, up - 22) < 7) return Math.hypot(d, up - 22) > 5 ? K.iron[5] : K.red[1]; return Math.abs(d) > 29 || up > 59 ? K.iron[4] : mod(up, 10) < 1 ? K.iron[1] : pick(K.iron, .46 + fine); } if (Math.abs(Math.abs(d) - 22) < 3.4 && up >= 62) return K.iron[d < 0 ? 4 : 3]; }
    if (c = lan(-52, 74) || lan(184, 74)) return c; if (crack(-164, 20, 96)) return K.hole[1]; return up < 20 ? beam(.44) : a % 150 < 6 ? pick(K.cream, .56 + fine) : wall(.5);
  }
  if (id === 'gauges') {
    // the wall of gauges: every needle has slid to zero. The great one in the middle shows the variance
    if (c = gauge5(X, up - 58, 39, .035, 1, light)) return c; if (Math.hypot(X, up - 58) < 43) return pick(K.plank, .8 + fine); { const i = Math.round(X / 31), j = Math.round((up - 28) / 30), u = X - i * 31, v = up - 28 - j * 30; if (Math.abs(i) > 1 && Math.abs(i) < 7 && j >= 0 && j < 3) { const k = ih(i + 9, j + 4); if (c = gauge5(u, v, k > .6 ? 13 : 11, k * .09, k > .55, light)) return c; } if (up > 12 && up < 102 && Math.abs(i) < 7 && (Math.abs(u) < 1.8 || Math.abs(v) < 1.8)) return K.iron[Math.abs(u) < .8 || Math.abs(v) < .8 ? 5 : 3]; }
    return up < 12 ? beam(.5) : pick(K.slate, .36 + br * .6 + fine);
  }
  if (id === 'logs') {
    if (c = breach5(X - 142, up - 52, 46, 46, light)) return c; if (c = starmap5(X + 8, up - 62, 62, 30, 11, 1, light)) return c; if (c = shelfAt(-166, 34, 92, 14) || shelfAt(-100, 24, 60, 9)) return c; if (c = lan(-76, 78)) return c; if (crack(88, 10, 100)) return K.hole[1]; return up < 20 ? beam(.42 + (mod(X, 17) < 1 ? -.2 : 0)) : wall(.5);
  }
  // Trix's room: the missing wall, the name of the family, the map of the Rift, and a hook where a lantern used to hang
  if (c = breach5(X + 84, up - 50, 44, 44, light)) return c;
  { const u = X - 4, v = up - 78; if (Math.abs(u) < 30 && Math.abs(v) < 11) { if (Math.abs(u) > 28 || Math.abs(v) > 9) return K.gold[0]; const i = Math.floor((u + 24) / 12), p = Math.floor((mod(u + 24, 12) - 1) / 2), q = Math.floor((5 - v) / 2); if (i >= 0 && i < 4 && p >= 0 && p < 5 && q >= 0 && q < 5 && SIGNS5['VORS'[i]][q] >> 4 - p & 1) return light(K.gold, 1, 2); return pick(K.plank, .4 + fine); } }
  if (c = starmap5(X - 82, up - 66, 40, 26, 5, 0, light) || pic(164, 64, 32, 22, 0, 6)) return c; { const d = X + 20, v = up - 56; if (v > 0 && v < 9 && Math.abs(d) < 1 || Math.abs(Math.hypot(d, v) - 3.4) < .8 && (d > 0 || v < 0)) return K.iron[5]; } if (c = shelfAt(-178, 26, 62, 21)) return c;
  if (crack(-30, 12, 104) || crack(128, 60, 104)) return K.hole[1]; return up < 24 ? beam(.5 + (mod(X, 15) < 1 ? -.22 : 0)) : a % 140 < 6 ? beam(.46) : pick(K.stucco, .44 + br * .6 + fine);
}
// the cave in the summit: dark rock, crystals that grow out of the walls, and cracks in the floor that all lead to the middle
function cavePaint(r, x, y, row, face, pick, light, fine) {
  const X = x - r.cx, Y = y - r.y0, a = Math.abs(X), up = y - row - GY[0], wall = Y < 0 || face || caveEdge(a, Y, x, y, r) > 0;
  if (!wall) {
    if (Y >= r.d - 1 || a < 19 && Y > r.d - 5) return pick(K.brick, .7 + fine); const Q = (Y - 128) * 1.45, d = Math.hypot(X, Q), an = mod(Math.atan2(Q, X), TAU) / TAU * 9 + (noise(x * .02, y * .03) - .5) * 1.1, off = Math.abs(an - Math.round(an)) / 9 * TAU * d; if (d > 46 && d < 250 && off < 3.4 - d * .011) return off < 1.8 - d * .007 ? light(K.vio, d < 130 ? 3 : 2, 2) : K.hole[1];
    if (Math.abs(d - 74) < 1.6) return light(K.gold, 1, 2); const e = pave(x + noise(x * .05, y * .05) * 26, y + noise(x * .05 + 9, y * .05) * 18, 44, 30), c = pick(K.brick, .42 + (e ? -.14 : (pave.id - .5) * .12) + (noise(x * .02, y * .03) - .5) * .3 + fine); return mixc(c, K.vio[1], d < 210 ? .24 * (1 - d / 210) : 0);
  }
  if (!face && Y >= 0) return caveEdge(a, Y, x, y, r) > 40 || a > r.w - 6 || Y > r.d - 8 ? K.hole[0] : pick(K.hole, .1 + noise(x * .05, y * .06) * .16); if (a >= r.w + 4) return K.hole[0];
  // crystals in the back wall: slim pointed shapes, the ones in the middle reach highest
  if (Y < 0) for (const [cx, w, h, tilt] of [[-150, 13, 62, -.2], [-126, 10, 44, .1], [-172, 9, 36, -.4], [-44, 12, 58, -.16], [-22, 16, 88, -.05], [6, 19, 104, .02], [34, 14, 74, .12], [54, 10, 46, .3], [138, 12, 56, .1], [160, 14, 70, .2], [184, 9, 40, .4]]) { const u = X - cx - up * tilt, q = Math.abs(u); if (up >= 0 && up < h && q < w * Math.min(1, (h - up) / (w * 1.7))) return q > w * Math.min(1, (h - up) / (w * 1.7)) - 1.2 ? K.vio[0] : light(K.vio, (u < -w * .25 ? 3 : u < w * .3 ? 2 : 1) - (up < 10 ? .8 : 0), 2); }
  const n = noise(x * .04, up * .05) * .5 + noise(x * .12, up * .14) * .3 + noise(x * .02, y * .02) * .3; if (Y < 0 && Math.abs(noise(x * .02 + 3, up * .03) - .5) < .012 && up < 96) return light(K.vio, 1, 2); return pick(K.brick, .2 + n * .55 - (up > 70 ? (up - 70) * .006 : 0) + fine);
}
function homePaint(x, y, row, face, pick, light, fine) {
  const r = homeAt(x, y); if (!r) return K.hole[0]; if (r.cave) return cavePaint(r, x, y, row, face, pick, light, fine); const X = x - r.cx, Y = y - r.y0, a = Math.abs(X), id = r.id;
  if (Y < 0) { const up = r.y0 - row - GY[0]; return face && a < r.w ? backWall(r, X, x, up, row, pick, light, fine) : pick(K.plank, .34 + fine); }
  if (a >= r.w || Y >= r.d && a >= 20) return pick(K.plank, (a >= r.w ? mod(y, 40) : mod(x, 40)) < 1.4 ? .16 : a > r.w + 6 || Y > r.d + 6 ? .2 : .42 + fine);
  if (Y >= r.d - 1) return pick(K.brick, .8 + fine); if (a < 19 && Y > r.d - 20) return a > 17 || Y > r.d - 4 || Y < r.d - 18 ? K.paper[1] : pick(K.leaf, .5 + (mod(X + Y, 5) < 1.4 ? .2 : 0) + fine); // doormat
  const n = (noise(x * .02, y * .03) - .5) * .2, edge = Math.min(r.w - a, Y * .8, r.d - Y) < 8 ? -.13 : 0, slab = (R0, v, w = 40, q = 27) => pick(R0, v + (pave(x, y, w, q) ? -.18 : (pave.id - .5) * .14) + n + edge + fine), planks = (R0, v) => { const c = Math.floor(y / 11), o = x + ih(c, 3) * 90; return pick(R0, v + (mod(y, 11) < 1 || mod(o, 92) < 1 ? -.2 : (ih(c, Math.floor(o / 92)) - .5) * .14) + n + edge + fine); };
  const rug = (rx, ry, w, d, R0, v = .6) => { const e = Math.max(Math.abs(X - rx) - w, Math.abs(Y - ry) - d); if (e > 0) return 0; return e > -3 ? pick(K.gold, .2) : e > -8 ? pick(R0, v - .22) : e > -10 ? pick(K.gold, .2) : pick(R0, v + (mod(x + y, 18) < 2 || mod(x - y, 18) < 2 ? .16 : 0) + fine); };
  // a round rug, plaited in rings
  const plait = (rx, ry, w, l) => { const d = Math.hypot(X - rx, (Y - ry) * 1.5); return d > w ? 0 : pick(l[Math.floor(d / 9) % l.length], .56 + (mod(Math.atan2((Y - ry) * 1.5, X - rx) * d / 5, 1) < .24 ? -.16 : 0) + (mod(d, 9) < 1 ? -.2 : 0) + fine); };
  if (id === 'cellar') { const Q = Y - 126, d = Math.hypot(X, Q * 1.45), an = mod(Math.atan2(Q * 1.45, X) - Math.PI / 2, TAU) / TAU * 15, i = Math.round(an) % 15, off = Math.abs(an - Math.round(an)) / 15 * TAU * d; if (Math.abs(d - 104) < 2 || Math.abs(d - 58) < 1.4) return light(K.vio, 2, 2); if (d > 62 && d < 100 && off < 5) return !i ? light(K.gold, 1, 2) : off < 3.4 ? pick(K.brick, .26 + fine) : K.brick[1]; return mixc(slab(K.brick, .5, 36, 25), K.vio[1], d < 170 ? .22 * (1 - d / 170) : 0); }
  // the observatory: a compass under the dome, dust that came in through the roof, and the light that falls through the hole
  if (id === 'dome5') { const d = Math.hypot(X - 20, (Y - 150) * 1.4); if (d < 92) return Math.abs(d - 88) < 2.4 || Math.abs(d - 74) < 1 ? pick(K.gold, .3) : star(X - 20, (Y - 150) * 1.4, 70) ? pick(K.cream, .5) : pick(K.slate, .44 + fine); return slab(K.brick, .5, 44, 28); }
  // Syla's place on the floor: a plaited rug, full of papers on which something is written and crossed out
  if (id === 'grove') { for (let i = 0; i < 9; i++) { const u = X + 52 - (ih(i, 3) - .5) * 104, v = (Y - 146 - (ih(i, 5) - .5) * 56) * 1.3, g = (ih(i, 7) - .5) * 1.6, p = u * Math.cos(g) + v * Math.sin(g), q = v * Math.cos(g) - u * Math.sin(g); if (Math.abs(p) < 9 && Math.abs(q) < 7) return Math.abs(p) > 8 || Math.abs(q) > 6 ? K.paper[1] : i % 3 === 0 ? Math.abs(q + Math.sin(p * .6) * 2) < .9 ? K.red[3] : K.paper[4] : mod(q + 20, 3) < 1 && Math.abs(p) < 6.4 ? K.paper[1] : K.paper[4]; } return plait(-52, 146, 78, [K.leaf, K.paper, K.brown, K.gold.slice(0, 1).concat(K.lamp[1])]) || planks(K.plank, .6); }
  if (id === 'gauges') return rug(0, 118, 46, 46, K.red, .44) || slab(K.slate, .46, 34, 22);
  if (id === 'logs') { const s = noise(x * .05, y * .07) + Math.exp(-(((X - 142) / 70) ** 2)) * .3 > .84 ? .2 : 0; return s ? pick(K.brown, .7 + n + fine) : planks(K.plank, .46); }
  if (id === 'trix') { const d = Math.hypot(X + 52, (Y - 124) * 1.5), c = plait(70, 130, 46, [K.purple, K.paper, K.purple, K.gold.slice(0, 1).concat(K.lamp[2])]) || planks(K.plank, .52); return d < 66 ? mixc(c, K.sky[2], d < 50 + noise(x * .1, y * .1) * 16 ? .34 : .16) : c; }
  if (id === 'bake') { const s = noise(x * .06, y * .09) + noise(x * .5, y * .6) * .3 > .92 - (Math.hypot(X + 112, (Y - 108) * 1.4) < 105 ? .26 : 0) ? .16 : 0; return slab(CLAY9, .54 + s, 26, 18); }
  if (id === 'stars') { const d = Math.hypot(X, (Y - 140) * 1.4); if (d < 74) return Math.abs(d - 70) < 2.4 || Math.abs(d - 60) < 1 ? pick(K.gold, .3) : star(X, (Y - 140) * 1.4, 56) ? pick(K.gold, star(X, (Y - 140) * 1.4, 56) === 2 ? .5 : .2) : pick(K.night, .5 + fine); return planks(K.plank, .52); }
  if (id === 'forge') { const s = Math.hypot(X + 80, (Y - 60) * 1.4) < 60 + noise(x * .1, y * .1) * 40 ? -.14 : 0; return slab(K.brick, .52 + s, 38, 24); }
  if (id === 'trade') return rug(30, 130, 120, 42, K.red, .52) || planks(K.plank, .6); if (id === 'family') return plait(52, 128, 50, [K.red, K.paper, K.banner, K.leaf]) || planks(K.plank, .66);
  if (id === 'herbs') return plait(10, 134, 56, [K.leaf, K.paper, K.leaf, K.teal2]) || planks(K.brown, .58); if (id === 'lights') return rug(30, 134, 84, 26, K.purple, .6) || planks(K.night.map((v, i) => mixc(v, K.plank[i], .6)), .56);
  return rug(0, 150, 26, 62, K.red, .5) || planks(K.plank, .56);
}
// what lies on the counters of the houses
function wares(p, X, Y, pick, fine) {
  const a = Math.abs(X), top = pick(K.plank, .84 + (mod(X, 30) < 1 ? -.12 : 0) + fine); if (a > p.w - 7) return top; const cw = p.ware === 'cloth' ? 22 : 16, i = Math.floor((X + 320) / cw), u = mod(X + 320, cw) - cw / 2, k = ih(i, p.id + 2), d = Math.hypot(u, Y * 1.1);
  if (p.ware === 'bread') return k > .12 && loaf(u, (Y + 5) * -.9 + 6, k) || top;
  if (p.ware === 'dough') { const s = noise(X * .08 + 5, Y * .12) > .5 && a < p.w - 8; return k > .3 && d < 6 ? DOUGH[d > 4.6 ? 0 : u + Y < 0 ? 3 : 2] : s ? DOUGH[2] : top; }
  if (p.ware === 'tools') return k > .66 ? Math.abs(Y - u * .3) < 1 && Math.abs(u) < 6 ? K.iron[4] : u > 3 && u < 7 && Math.abs(Y - 1.5) < 3 ? K.iron[5] : top : k > .36 ? d < 5.4 && d > 3 ? K.iron[4] : top : Math.abs(Y) < 1.4 && Math.abs(u) < 7 ? u < -3 ? K.plank[2] : K.iron[5] : top;
  if (p.ware === 'cloth') return Math.abs(Y) < 11 && Math.abs(u) < 9.6 ? pick([K.red, K.banner, K.leaf, K.purple, K.gold.concat(K.lamp[1])][i % 5], .52 + (Math.abs(u) < 7 ? .14 - Math.abs(u) * .03 : -.16) + (Y > 8 ? -.16 : 0) + fine) : top;
  if (p.ware === 'glass') { const g = GLASS[k * 40 % 6 | 0]; if (k > .3 && Math.max(Math.abs(u) + Math.abs(Y) * .6, Math.abs(Y) * 1.2) < 5.4) { out.e = 1; return g[u + Y < -1 ? 3 : u + Y < 3 ? 2 : 1]; } return k < .2 && Math.abs(Y - 2) < 1 && Math.abs(u) < 6 ? K.iron[5] : top; }
  return k > .35 && d < 4.8 ? d > 3.4 ? K.iron[4] : K.lamp[1] : k > .35 && u > 4 && u < 7 && Math.abs(Y) < 1.6 ? K.iron[4] : top;
}
const li0 = an => Math.max(0, Math.cos(an - 2.2));
// ---------------------------------------------------------------- floors, walls, towers
function paintCastle(x, y, row, face, h, li, pick, light, fine) {
  castle(x, y); const { k, L, r } = cas, g = GY[L];
  if (k === 7) { const t = r, up = y - row - t[4], a = (x - t[0]) / t[2]; if (up > t[5] + 1) return pick(K.slate, .52 - a * .3 + (mod(up, 8) < 1.2 ? -.16 : 0) + (ih(Math.floor((x + (Math.floor(up / 8) & 1) * 4) / 8), Math.floor(up / 8)) - .5) * .16 + fine); if (up > t[5] - 8) return pick(K.brick, .76 - a * .3 + fine); if (Math.abs(a) < .13 && mod(up + 20, 62) > 34 && mod(up + 20, 62) < 52) return light(K.lamp, 1); return pick(K.brick, .56 - a * .34 + masonry(x, up) + fine); }
  if (k === 8) { const up = y - row - 430, X = x - 3300, turret = up > 262 || x > 3398; if (!face && !turret) return pick(K.brick, .42 + fine); if (up > 290) return pick(K.slate, .5 - (x - 3396) / 80 + (mod(up, 8) < 1.2 ? -.16 : 0) + fine); if (Math.abs(up - 236) < 3 || up > 246 && up < 252) return pick(K.brick, .8 + fine); const q = mod(X + 24, 48) - 24, f = mod(up, 66); if (!turret && Math.abs(X) < 80 && arch(q, 6, 26, f, 50)) return ih(Math.floor((X + 24) / 48) + 9, Math.floor(up / 66)) > .45 ? light(K.lamp, 1) : K.hole[1]; return pick(K.brick, .48 - X / 420 + masonry(x, up, 20, 11) + fine); }
  // the front of a low wall is, further down, the back wall of the room below it
  if (face && (k === 3 || k === 5 || k === 1 || k === 6) && (k === 5 || y > YB[L])) {
    const l = k === 5 ? L : L - 1; if (l < 0) { const up = 3436 - row - 34, X = Math.abs(x - 3300); if (up > 66) return pick(K.brick, .76 + masonry(x, up) * .5 + fine); if (up > 60) return pick(K.brick, .8 + fine); const b = mod(X - 100, 300) - 150, c = X > 170 && banner(b, up, 17, 6, 58, K.banner); if (c) return c; if (Math.abs(mod(X - 100, 150) - 75) < 3 && up > 24 && up < 46 && Math.abs(b) > 30) return light(K.lamp, 1); return pick(K.brick, .5 + masonry(x, up, 20, 11) + fine - (up < 10 ? .1 : 0)); }
    const up = (k === 5 ? YA[l] : YB[L] + 16) - row - GY[l]; if (up > WALL) return pick(K.brick, .72 + fine); for (const q of BYL[l]) if (x >= q.a && x < q.b) return backWall(q, x - q.cx, x, up, row, pick, light, fine); return pick(K.brick, .5 + masonry(x, up) + fine);
  }
  if (k === 2 || k === 3 || k === 5) { const up = y - row - g; if (face) return pick(K.brick, .6 + masonry(x, up, 13, 9) + fine); return pick(K.brick, .66 + (li - .72) * .5 + (mod(k === 2 ? y : x, 26) < 1 ? -.18 : 0) + fine); }
  if (k === 9) { const up = y - row - g, d = Math.abs(x - VDOOR.x); if (!face) return pick(K.brick, .72 + (mod(x, 26) < 1 ? -.18 : 0) + fine); if (d < 62 && up < 68 && Math.abs(noise(x * .13 + 7, up * .06) - .5) < .035 * (1.5 - d / 62)) return light(K.teal, d < 44 ? 3 : 2, 2); return pick(K.brick, .5 - (up < 6 ? .12 : 0) + masonry(x, up, 22, 12) + fine); }
  if (k === 6) return pick(K.brick, face ? .5 + fine : .84 + fine);
  if (k === 4) { const X = L === 0 && y > 3430 ? x - 3300 : x - STAIRS.reduce((b, s) => s[1] === L && Math.abs(x - s[0]) < Math.abs(x - b) ? s[0] : b, 1e9), rug = Math.abs(X) < 24 && y < 3430, e = Math.abs(Math.abs(X) - 22) < 1.4; return rug ? pick(e ? K.gold : L === 0 ? K.purple : L === 1 ? K.banner : K.red, face ? .3 : .62 + fine) : pick(L === 1 ? K.cream : K.brick, face ? .4 + fine : .76 + fine); }
  // floors
  const id = r ? r.id : L === 0 ? 'yard' : L === 1 ? 'hall' : 'shrine', cx = r ? r.cx : 0, X = x - cx, a = Math.abs(X), n = (noise(x * .02, y * .03) - .5) * .22, edge = r && Math.min(x - r.a, r.b - x, (y - YA[L]) * .8) < 9 ? -.14 : 0, slab = (R0, v, w = 40, q = 27) => { const j = pave(x, y, w, q); return pick(R0, v + (j ? -.2 : (pave.id - .5) * .12) + n + edge + fine); }, planks = (R0, v) => { const c = Math.floor(y / 11), b = mod(y, 11) < 1 || mod(x + ih(c, 3) * 90, 92) < 1; return pick(R0, v + (b ? -.2 : (ih(c, Math.floor((x + ih(c, 3) * 90) / 92)) - .5) * .14) + n + edge + fine); };
  const rug = (rx, ry, w, d, R0, v = .6) => { const p = Math.abs(x - rx) - w, q = Math.abs(y - ry) - d, e = Math.max(p, q); if (e > 0) return 0; return e > -4 ? pick(K.gold, .2) : e > -10 ? pick(R0, v - .22) : e > -12 ? pick(K.gold, .2) : pick(R0, v + (mod(x + y, 18) < 2 || mod(x - y, 18) < 2 ? .16 : 0) + fine); }; let c;
  if (y > YB[L] - 72 && y < YB[L] - 16) { const v = runner9(x, y, L, pick, fine); if (v) return v; }
  if (r && y >= YB[L] - 88 && (x < r.a || x >= r.b)) return slab(K.brick, .5);
  if (id === 'hall') { const s = star(X, (y - 2790) * 1.35, 92); if (s) return pick(s === 2 ? K.banner : K.gold, s === 2 ? (X * (y - 2790) > 0 ? .75 : .45) + fine : .3); if (Math.abs(Math.hypot(X, (y - 2790) * 1.35) - 100) < 2.4) return pick(K.gold, .3); return slab(K.cream, .66, 46, 30); }
  if (id === 'class') { const d = Math.hypot(x - PED.x, (y - PED.y) * 1.5); if (Math.abs(d - 54) < 2.4 || Math.abs(d - 62) < 1.2 || d > 54 && d < 62 && Math.sin(Math.atan2(y - PED.y, x - PED.x) * 16) > .5) return light(K.vio, d < 57 ? 3 : 2, 2); const v = slab(K.cream, .52, 44, 28); return d < 130 ? mixc(v, K.red[3], .3 * (1 - d / 130)) : v; }
  if (id === 'tree') return rug(4466, 2680, 190, 60, K.gold.concat(K.lamp[1]), .3) && rugY(x, y, pick, fine) || planks(K.plank, .6);
  if (id === 'archive') return Math.abs(x - 2700) < 50 && y > 2190 || Math.abs(y - 2412) < 24 ? rug(2700, 2412, 560, 24, K.red, .4) || rug(2700, 2330, 34, 130, K.red, .4) || planks(K.plank, .4) : planks(K.plank, .42);
  if (id === 'vault') return y > VDOOR.y ? Math.abs(y - 2341) < 1.5 || Math.abs(y - 2347) < 1.5 ? pick(K.iron, .5 + fine) : slab(K.brick, .44, 34, 22) : planks(K.plank, .62); if (id === 'shrine') return rug(3660, 2270, 130, 56, K.banner, .62) || slab(K.teal2, .52); if (id === 'window') return rug(4393, 2200, 220, 60, K.red, .5) || planks(K.plank, .62);
  if (id === 'robes') return rug(4281, 3262, 96, 44, K.red, .55) || slab(K.brick, .56); if (id === 'mess') return rug(2104, 3366, 300, 18, K.leaf, .5) || (y < 3108 && x < 2060 ? slab(K.stucco.map((v, i) => mixc(v, K.earth[i], .5)), .5, 26, 18) : planks(K.plank, .6)); if (id === 'ward') return rug(5120, 3262, 130, 40, K.leaf, .55) || slab(K.stucco.map((v, i) => mixc(v, K.teal2[i], .35)), .62, 30, 20); if (id === 'homes') return rug(5150, 2230, 70, 44, K.red, .5) || rug(4930, 2230, 96, 52, K.banner, .55) || planks(K.plank, .56);
  if (id === 'dorm') return rug(5121, 2880, 170, 18, K.night, .6) || planks(K.night.map((v, i) => mixc(v, K.plank[i], .5)), .5);
  if (id === 'school') return rug(2309, 1826, 196, 58, K.plank.map(v => mixc(v, K.lamp[1], .42)), .62) || planks(K.plank, .58);
  if (id === 'master') { const d = Math.hypot((x - 2892) / 40, (y - 1850) / 15) + (noise(x * .08, y * .1) - .5) * .4; if (d < 1) return d > .86 ? K.brick[1] : pick(K.night, .72 + (noise(x * .1, y * .3) - .5) * .5); return slab(K.brick, .38); }
  if (id === 'first') { const d = Math.hypot(x - OLD.x, (y - OLD.y) * 1.5); if (Math.abs(d - 74) < 1.6 || Math.abs(d - 92) < 2.4) return light(K.vio, 2, 2); return mixc(slab(K.teal2, .54, 48, 30), MIST, clamp(Math.round((fbm(x * .008, y * .014) - .42) * 8) / 8, 0, .5)); }
  // the courtyard, with the violet trail that leads to the gate
  { const u = 3300 + Math.sin((y - 2990) * .014) * 90 * smooth01(3400, 3200, y), d = Math.abs(x - u); if (d < 46) for (let i = 0; i < 5; i++) if (Math.abs(x - u - Math.sin(y * .03 + i * 1.3) * (13 + i * 6)) < 1) return light(K.vio, 3, 2); return slab(K.stucco.map((v, i) => mixc(v, K.brick[i], .55)), .56, 34, 22); }
}
const rugY = (x, y, pick, fine) => { const e = Math.max(Math.abs(x - 4466) - 190, Math.abs(y - 2680) - 60); return pick(K.paper, e > -5 ? .2 : e > -10 && e < -8 ? .1 : .5 + fine + (mod(x + y, 22) < 2 ? -.1 : 0)); };
function paintFurn(x, y, row, face, m, pick, light, fine) {
  if (m === 10) { const d = Math.hypot(x - PED.x, (y - PED.y) / .62), seat = mod(d - 150, 72) > 23, an = Math.atan2(y - PED.y, x - PED.x) * 26, q = Math.floor(an); if (!face && !seat) { const s = ih(q, Math.floor((d - 150) / 72)); if (mod(an, 1) > .2 && mod(an, 1) < .8 && s > .62) return s > .94 ? light(K.red, 3) : K.paper[mod(d, 5) < 1 ? 2 : 3]; } return pick(K.plank, face ? .4 + (mod(an * 2, 1) < .06 ? -.2 : 0) + fine : seat ? .66 + fine : .84 + fine); }
  heightAt(x, y); const p = heightAt.p, t = p.t, X = x - p.x, Y = y - p.y, f = p.f || 34, up = p.y + p.d - row - f, a = Math.abs(X), hh = p.h;
  if (t === 'shelf') return !face ? pick(K.plank, .66 + fine) : a > p.w - 3 || up > hh - 4 ? pick(K.plank, .74 + fine) : mod(X + p.w, 78) < 3 ? pick(K.plank, .6) : books(X + 900 + p.id * 13, up + 1, p.id);
  if (t === 'pillar') { const e = X / p.w; return !face ? pick(K.cream, .84) : up > hh - 12 || up < 10 ? pick(K.cream, .84 - e * .3 + (mod(up, 6) < 1 ? -.2 : 0)) : pick(K.cream, .66 - e * .34 + masonry(x, up, 22, 16) + fine); }
  if (t === 'bunk') { const pillow = X < -p.w + 22; if (!face) return a > p.w - 3 || Math.abs(Y) > p.d - 2 ? pick(K.plank, .8) : pillow ? pick(K.stucco, .84 + (X < -p.w + 7 ? -.2 : 0) + fine) : pick(p.id % 3 ? K.banner : K.purple, .66 + (mod(X, 13) < 1 ? -.16 : 0) + (noise(x * .09, y * .12) - .5) * .4); if (a > p.w - 5) return pick(K.plank, .66 + fine); if (up > 38 || up > 8 && up < 14) return pick(K.plank, .6 + fine); if (up >= 14 && up < 20) return pillow ? pick(K.stucco, .7) : pick(p.id % 3 ? K.banner : K.purple, .5 + fine); return up < 8 ? K.hole[1] : K.night[1]; }
  if (t === 'bed') { const Q = [K.banner, K.leaf, K.red][p.k]; if (!face) { if (a > p.w - 2.5 || Y < 3 - p.d || Y > p.d - 3) return pick(K.plank, .78 + fine); if (Y < -5) return a < p.w - 5 && Y < -8 && Y > 7 - p.d ? pick(K.stucco, .97 - a * .006 + fine) : pick(K.stucco, .78 + fine); const v = .62 + (1 - (X / p.w) ** 2) * .16 - (X > 0 ? .08 : 0) + (noise(x * .12, y * .1) - .5) * .3; return Y < 1 ? pick(K.stucco, .9 + fine) : Q ? pick(Q, v + (Math.abs(Y - 24) < 1.4 ? .2 : 0)) : pick([K.red, K.banner, K.leaf, K.paper, K.purple][(Math.floor((X + 40) / 9) * 2 + Math.floor((Y + 40) / 9) * 3 + p.id) % 5], v - (mod(X + 40, 9) < 1 || mod(Y + 40, 9) < 1 ? .2 : 0)); } return up > hh - 5 ? (Q ? pick(Q, .4 + fine) : pick(K.paper, .5)) : a > p.w - 4 || up > 5 ? pick(K.plank, .56 + fine) : K.hole[1]; }
  // a dining table: plates, bowls, mugs and bread. A kitchen counter: vegetables or herbs
  if (t === 'board') { if (face) return up > hh - 5 ? pick(K.plank, .66 + fine) : mod(X + p.w, p.w * 2 / 3) < 6 || a > p.w - 7 ? pick(K.plank, .46 + fine) : K.plank[0]; const n = 34, i = Math.floor((X + 400) / n), u = mod(X + 400, n) - n / 2, s = Y < 0 ? -1 : 1, k = ih(i + p.id * 7, s + 3), d = Math.hypot(u, (Y - s * 6.6) * 1.3); if (a < p.w - 12) { if (k > .22 && d < 5.6) return d > 4.2 ? K.stucco[3] : k > .8 ? K.stucco[5] : d < 3.2 ? [K.red[3], K.lamp[1], K.leaf[4]][k * 9 % 3 | 0] : K.stucco[5]; if (k > .3 && Math.hypot(u - 9, Y - s * 5) < 2.2) return Math.hypot(u - 9, Y - s * 5) < 1.2 ? K.plank[1] : K.iron[4]; if (i % 3 === 0 && Math.hypot((u - 15) / 7, Y / 3.4) < 1) return mod(u, 4) < 1 ? K.paper[1] : K.lamp[1]; } return pick(K.plank, .8 + (mod(Y, 7) < 1 ? -.14 : 0) + fine); }
  if (t === 'counter') { if (face) return up > hh - 4 ? pick(K.plank, .8 + fine) : mod(X + p.w, 32) < 2 || up < 3 ? pick(K.plank, .3) : pick(K.plank, .52 + fine); if (p.ware) return wares(p, X, Y, pick, fine); const i = Math.floor((X + 300) / 15), u = mod(X + 300, 15) - 7.5, k = ih(i, p.id + 2), d = Math.hypot(u, Y * 1.1); if (a < p.w - 8 && k > .2) { if (p.herbs) { if (d < 5) return k > .6 ? d > 3.6 ? K.stucco[3] : K.leaf[3 + (mod(u + Y, 3) < 1 ? 1 : 0)] : d < 3 ? [K.red[3], K.teal[2], K.vio[2]][k * 12 % 3 | 0] : 0 || pick(K.stucco, .8); } else if (d < 5.6) return k > .75 ? mod(u + 9, 3.4) < 1 ? K.paper[1] : K.lamp[1] : k > .5 ? d < 2 ? K.leaf[4] : K.leaf[3] : k > .35 ? K.red[2 + (u + Y < 0 ? 1 : 0)] : K.gold[0]; } return pick(K.plank, .84 + (mod(X, 30) < 1 ? -.12 : 0) + fine); }
  if (t === 'plot') { if (face) return pick(K.plank, .5 + (mod(X, 28) < 1.4 ? -.2 : 0) + fine); if (a > p.w - 3 || Math.abs(Y) > p.d - 3) return pick(K.plank, .8 + fine); return pick(K.earth, .3 + (mod(Y + 40, 15) < 3 ? -.16 : .06) + (noise(x * .2, y * .3) - .5) * .4); }
  if (t === 'altar') { if (!face) return pick(K.teal2, .82 + fine); const U = up; if (U > hh - 4) return pick(K.teal2, .9); return pick(K.teal2, .56 + masonry(x, U, 22, 12) + fine); }
  if (t === 'ped') { if (!face) return a < p.w - 5 && Math.abs(Y) < p.d - 4 ? light(K.vio, 3) : pick(K.iron, .8 + fine); if (up > hh - 5 || up < 5) return pick(K.iron, .74 + fine); return star(X, up - hh / 2, 8) ? K.iron[5] : pick(K.iron, .46 + masonry(x, up) * .5 + fine); }
  if (t === 'desk' && p.stone) { if (!face) return Math.abs(X - 10) < 46 && Math.abs(Y) < 12 ? chart(X - 10, Y, 46, 12, 0, 4) : pick(K.brick, .72 + fine); return up > hh - 4 ? pick(K.brick, .8) : star(X, up - 11, 9) ? K.iron[4] : Math.abs(mod(X, 46) - 23) > 21 ? pick(K.brick, .6) : pick(K.brick, .4 + fine); }
  if (t === 'stage' || t === 'bench' || t === 'sill') return pick(K.plank, face ? .4 + (mod(X, 40) < 2 ? -.2 : 0) + fine : .74 + (mod(Y + 40, 8) < 1 ? -.16 : 0) + fine);
  if (!face) { if (Math.abs(X) < p.w * .62 && Math.abs(Y) < p.d - 5) return chart(X, Y * 1.2, p.w * .62, (p.d - 5) * 1.2, p.id % 2 ? 1 : 0, p.id); return pick(K.plank, .78 + (mod(Y, 7) < 1 ? -.14 : 0) + fine); }
  return up > hh - 5 ? pick(K.plank, .62 + fine) : a > p.w - 7 ? pick(K.plank, .5 + fine) : p.t === 'desk' ? pick(K.plank, .42 + (mod(X, 30) < 1.4 ? -.2 : 0) + fine) : K.plank[0];
}
const ROOFS = [R('#2c1418 #4a2224 #6c3430 #8a4a3e #a4644e'), R('#16282a #21403c #32584c #4a7060 #688a74'), R('#241a18 #3c2c26 #58443a #745c4c #907662')];
const COPPER = R('#12302e #1e4a44 #30685c #4c8a78 #74ac94 #a4d0b4'), TILE9 = R('#4c1c10 #74301a #9c4a26 #c0683a #dc8c58'), STRAW = R('#3c2a12 #64481e #8c6a2c #b48e40 #d4b260 #ecd48c'), MOSS = R('#1c2a18 #2c4222 #44602e #64803c #8ca252'), INDIGO = R('#12163a #1c2458 #2c3a7c #4456a0 #6a80c4'), PLUM9 = K.purple.map((v, i) => mixc(v, K.slate[i + 1], .45));
function paintHouse(x, y, row, face, li, pick, light, fine) {
  houseAt(x, y); const p = houseAt.p, part = houseShape.part, X = x - p.x, Y = y - p.y, U = y - row - (p.b || 34), a = Math.abs(X), k = p.k;
  if (p.guild) return paintGuild(p, x, X, Y, U, y, row, face, li, pick, light, fine);
  const beam = v => pick(K.plank, v + fine), wall = (R0, v, w = 13, h = 8) => pick(R0, v + masonry(x, U, w, h) + fine), stripes = (n, l) => l[mod(Math.floor(X / n), l.length)];
  // roof tiles: u runs along the eaves, t up the roof
  const tiles = (R0, u, t, v = .56, w = 9, h = 7) => { const r = Math.floor(t / h), s = u + 400 + (r & 1) * w * .5, q = Math.floor(s / w); return pick(R0, v + (li - .7) * .4 + (ih(q, r) - .5) * .24 + (mod(s, w) < 1 || mod(t, h) < 1.2 ? -.2 : 0) + fine + (noise(x * .05, y * .07) > .68 ? -.1 : 0)); };
  const pane = (cx, lo, hw, h, R0 = K.lamp, v = 2) => { const d = Math.abs(X - cx), u = U - lo; if (d > hw + 2 || u < -2 || u > h + 2) return 0; return d > hw || u < 0 || u > h ? beam(.74) : d < .8 || Math.abs(u - h * .55) < .7 ? beam(.5) : light(R0, v + (u > h * .55 ? 1 : 0)); };
  const plate = (cx, lo, hw, h, R0, draw) => { const d = X - cx, u = U - lo; if (Math.abs(d) > hw || u < 0 || u > h) return 0; return Math.abs(d) > hw - 1.6 || u < 1.6 || u > h - 1.6 ? pick(K.gold, .3) : draw(d, u - h / 2) || pick(R0, .5 + fine); };
  // an open door lets the light out, a closed one shows its boards
  const door = (shut, hw = 17, h = 36) => { if (a > hw || U > h) return 0; if (a > hw - 3 || U > h - 3) return beam(.8); if (!shut) return light(K.lamp, U < 20 ? 1 : 0); return Math.abs(X - 8) < 1.6 && Math.abs(U - 16) < 1.6 ? K.gold[1] : Math.abs(U - 8) < 1.3 || Math.abs(U - 26) < 1.3 ? K.iron[2] : beam(mod(X, 6) < 1 ? .3 : .5); };
  let c = 0;
  if (part === 'stack') return face ? wall(k === 'forge' ? K.brick : K.brown, U > houseShape.top - 5 ? .8 : .56, 9, 7) : k === 'forge' ? Math.max(Math.abs(X - 62) - 19, Math.abs(Y + 8) - 15) > -6 ? pick(K.brick, .74 + fine) : Math.hypot(X - 62, Y + 8) < 7 + noise(x * .3, y * .3) * 4 ? light(K.fire, 1, 2) : light(K.fire, 0, 2) : K.hole[0];
  if (k === 'stars') {
    // a round tower of stone under a copper dome; the dome is open for the telescope
    if (part === 'dome' && !face) { const e = Math.hypot(X / p.w, Y / p.d), an = Math.atan2(Y / p.d, X / p.w), d = X + 14; if (Y > -16 && Math.abs(d) < 12 && e < .8) return Math.abs(d) > 9 ? pick(K.gold, .3) : K.hole[0]; return pick(COPPER, .5 + (li - .7) * .9 + (mod(an * 3.2, 1) < .09 ? -.2 : 0) + (mod(e * 9, 1) < .09 ? -.12 : 0) + (noise(x * .07, y * .09) - .5) * .3 + fine); }
    if (part === 'dome') return pick(COPPER, .42 + fine); if (!face || U > p.h - 2) return pick(K.stucco, .7 + (mod(X, 12) < 1 ? -.2 : 0) + fine); if (c = door(0)) return c;
    if (U > 46 && U < 60) { const q = mod(X + 10, 20) - 10; return U < 47.4 || U > 58.6 ? pick(K.gold, .3) : star(q, U - 53, 5.4) ? K.gold[1] : pick(K.night, .5 + fine); }
    for (const q of [-46, 46]) { const d = X - q; if (arch(d, 8, 14, U, 40)) return Math.abs(d) < .8 || mod(U, 9) < 1 ? K.iron[2] : light(K.lamp, 2); if (arch(d, 11, 11, U, 43)) return pick(K.stucco, .9); } return U < 9 ? wall(K.rock, .5, 14, 5) : wall(K.stucco, .6 - Math.abs(X) * .001, 16, 9);
  }
  if (k === 'inn') {
    if (part === 'dormer') { const d = Math.abs(a - 72); if (!face) return tiles(ROOFS[0], y, 20 - d, .7); return d < 6 && U > 119 && U < 134 ? d > 4.6 || d < .7 || U < 120.4 || U > 132.6 ? beam(.8) : light(K.lamp, 2) : U > 134 + (17 - d) * .9 - 2 || d > 14.6 ? beam(.8) : pick(K.stucco, .66 + fine); }
    if (!face) return tiles(ROOFS[0], x, p.d - Math.abs(Y), .64); if (U > p.h - 4) return beam(.3);
    // ground floor: open door between two lanterns, wide windows; above it a gallery and the guest rooms; in the middle the great painted sign
    if (c = door(0, 21, 38)) return c; for (const q of [-30, 30]) { const l = lantern(X - q, U - 30); if (l === 1) return light(K.lamp, 3); if (l) return l; }
    if (a < 42 && U > 53 && U < 95) { if (a > 39 || U < 56 || U > 92) return pick(K.gold, .3); const l = lantern(X / 1.9, (U - 72) / 1.9); if (l === 1) return light(K.lamp, 3); if (l) return l; for (const q of [-27, 27]) { const d = (X - q) * Math.sign(-q), u = U - 72; if (Math.abs(d) < 5.6 && u > -9 && u < 6) return light(K.lamp, u > 3 ? 3 : 1); if (Math.abs(d) < 5.6 && u >= 6 && u < 10) return K.stucco[5]; if (d > -10 && d < -5 && Math.abs(Math.hypot(d + 5.6, u + 2) - 4) < 1) return K.lamp[2]; } return Math.hypot(X, U - 72) < 17 + noise(X * .2, U * .2) * 5 ? light(K.lamp, 0, 4) : pick(K.night, .5 + fine); }
    if (U >= 42 && U < 48) return beam(.7); if (a >= 42 && U >= 48 && U < 62) { if (U > 59) return beam(.84); if (mod(X, 7) < 2.6) return beam(.62); return pick(K.stucco, .34 + fine); }
    if (U >= 62) for (const q of [-112, -84, -56, 56, 84, 112]) if (c = pane(q, 66, 8, 22)) return c; if (U < 42) for (const q of [-104, -62, 62, 104]) if (c = pane(q, 14, 14, 20)) return c;
    if (U < 10) return wall(K.brown, .56, 12, 6); if (mod(a - 14, 28) < 3 && U > 48 || mod(a - 83, 42) < 3 && a > 40 || a > p.w - 4) return beam(.44); return pick(K.stucco, .7 + fine);
  }
  if (k === 'bake') {
    if (part === 'oven') { const d = X + p.w + 14, h = U; if (Math.abs(d) < 12 && Y > 12 && h < 24 - d * d * .06) return h < 4 ? K.plank[1] : light(K.fire, 3.4 - h / 8 - Math.abs(d) / 9, 2); if (Math.abs(d) < 16 && Y > 10 && h < 30 - d * d * .05) return wall(K.brown, .74, 7, 6); return pick(CLAY9, .56 + (li - .7) * .7 + (noise(x * .1, y * .12) - .5) * .2 + fine); }
    if (!face) return tiles(TILE9, x, p.d - Math.abs(Y), .6, 11, 8); if (U > p.h - 4) return beam(.34); if (c = door(0)) return c;
    // a shop window full of bread under a striped awning, and a loaf over the door
    { const d = X - 51; if (Math.abs(d) < 30 && U > 33 - (mod(d + 30, 10) - 5) ** 2 * -.12 - 3 && U < 48) return pick(mod(d + 30, 20) < 10 ? K.red : K.stucco, .62 + (U - 40) * .012 + (mod(d + 30, 20) < 10 ? .06 : .16) + fine); if (Math.abs(d) < 27 && U > 9 && U < 40) { if (Math.abs(d) > 24.6 || U < 12) return beam(.8); const v = mod(U - 12, 11), i = Math.floor((d + 25) / 12); return v < 1.6 ? beam(.66) : loaf(mod(d + 25, 12) - 6, v - 1.6, ih(i, U > 23 ? 4 : 2)) || light(K.lamp, 1); } }
    if (c = plate(0, 38, 19, 13, K.plank, (d, u) => loaf(d / 1.9, u + 4.2, .9))) return c; if (c = pane(-50, 16, 12, 18)) return c;
    if (U < 9) return wall(K.brown, .6, 12, 6); return a > p.w - 4 || Math.abs(a - 24) < 1.6 && U > 36 ? beam(.5) : pick(CLAY9, .82 + (noise(x * .1, U * .2) - .5) * .16 + fine);
  }
  if (k === 'forge') {
    if (!face) return tiles(K.slate, x, (p.d - Math.abs(Y)) * 1.1, .42 - Math.max(0, .24 - Math.hypot(X - 62, Y + 6) / 200), 12, 9); if (U > p.h - 4) return pick(K.iron, .4); if (c = door(0)) return c;
    // the open workshop: a fire at the back, tools on hooks in front of it
    { const d = X + 58, q = Math.abs(d); if (arch(d, 31, -1, U, 46)) { if (U > 37 && mod(d + 40, 9) < 2 && U < 45) return K.iron[4]; if (U > 27 && U < 38 && mod(d + 40, 9) < 3.4 && ih(Math.floor((d + 40) / 9), 6) > .3) return K.iron[ih(Math.floor((d + 40) / 9), 8) > .5 ? 5 : 4]; const f = 15 + noise(x * .22, 5) * 14 - q * .5; if (U < 7) return U > 5 ? K.iron[3] : pick(K.brick, .4 + fine); return U < f ? light(K.fire, clamp(3.6 - (U - 6) / 6 - q / 14, 0, 3), 2) : light(K.fire, 0, 4) && mixc(K.fire[0], K.hole[1], clamp((U - f) / 26 + q / 60, .15, .85)); } if (arch(d, 36, -1, U, 52)) return pick(K.brick, .84 + (mod(Math.atan2(U - 20, d) * 9, 2) < .4 ? -.26 : 0) + fine); }
    // hammer and anvil over the door, a round shield with two swords on the wall
    if (c = plate(0, 38, 20, 16, K.red, (d, u) => u > 0 && u < 4 && d > -11 && d < 9 || u > -2 && u <= 0 && Math.abs(d) < 5 || u > -6 && u <= -2 && Math.abs(d) < 3 - Math.min(0, u + 4) * 1.6 ? K.iron[5] : 0)) return c;
    { const d = X - 56, v = U - 30, e = Math.hypot(d, v); if (e < 10) return e > 8 ? K.iron[5] : e < 2.6 ? K.gold[1] : Math.abs(d) < 1.4 || Math.abs(v) < 1.4 ? K.gold[0] : pick(K.banner, .6); if (Math.abs(Math.abs(d) - Math.abs(v)) < 1.8 && e < 25) return v < -13 ? K.gold[0] : K.iron[5]; }
    return U < 12 ? wall(K.brick, .38, 22, 6) : wall(K.brick, .6, 19, 10);
  }
  if (k === 'trade') {
    // a warehouse with its gable to the road: wide doors, a loft with a beam and a rope to pull the goods up
    if (!face) return tiles(ROOFS[1], y, p.w - a, .58); const top = p.h + (p.w - a) * p.g; if (U > top - 6) return beam(U > top - 2 ? .9 : .74); if (c = door(0)) return c;
    { const d = a - 17; if (d >= 0 && d < 21 && U < 40) return d < 2 || d > 19 || U < 3 || U > 37 || Math.abs(d - 1 - U * .5) < 1.6 ? beam(.86) : pick(K.leaf, .56 + (mod(d, 5) < 1 ? -.2 : 0) + fine); }
    if (U > 41 && U < 57 && a < 44) { if (a > 42 || U < 43 || U > 55) return pick(K.gold, .3); for (let i = 0; i < 5; i++) { const q = -24 + i * 12, e = Math.hypot(X - q, (U - 49) * 1.1); if (e < 5) return e > 3.8 ? K.gold[0] : e < 1.6 ? K.gold[0] : K.gold[1]; } return K.plank[1]; }
    { const d = X - 11; if (Math.abs(d) < 9 && U > 58 && U < 72) return Math.abs(d) > 7.4 || U < 59.6 || U > 70.4 || Math.abs(Math.abs(d) - (U - 58) * .6) < 1 ? K.lamp[0] : K.paper[1]; if (Math.abs(d) < .8 && U >= 72 && U < 95) return K.paper[4]; if (Math.abs(U - 96) < 1.8 && X > -6 && X < 16) return beam(.9); }
    if (a < 17 && U > 62 && U < 90) return a > 14.6 || U < 64.4 || U > 87.6 ? beam(.84) : light(K.lamp, 0, 1); for (const q of [-61, 61]) if (c = pane(q, 18, 10, 18)) return c;
    return U < 8 ? wall(K.brown, .54, 16, 5) : pick(K.brown, .66 + (mod(X, 9) < 1.2 ? -.24 : (ih(Math.floor(X / 9), 4) - .5) * .14) + fine);
  }
  if (k === 'weave') {
    if (!face || U > p.h - 5 - (mod(X, 7) - 3) * .4) { const t = p.d - Math.abs(Y); return pick(STRAW, .52 + (li - .7) * .4 + (noise(x * .55, y * .08) - .5) * .5 + (mod(t + noise(x * .2, 3) * 3, 13) < 1.6 && !face ? -.22 : 0) + (face ? -.16 : 0) + (t > 40 ? mod(X + t, 12) < 2 || mod(X - t, 12) < 2 ? -.2 : .12 : 0)); } if (c = door(0, 16, 32)) return c;
    // bright cloth hangs in front of the wall, flowers stand under the windows
    { const d = X - 63, e = X + 63; for (const [q, l, n] of [[d, [K.red, K.gold.concat(K.lamp[1]), K.banner], 5], [e, [K.purple, K.stucco, K.leaf], 7]]) if (Math.abs(q) < 10 && U > 5 && U < 37) return U > 34.6 ? beam(.86) : U < 8 && mod(q, 3) < 1.4 ? K.stucco[2] : pick(l[Math.floor(U / n) % 3], .66 - Math.abs(q) * .012 + (mod(q, 5) < 1 ? -.12 : 0)); }
    for (const q of [-36, 36]) { if (c = pane(q, 17, 9, 15)) return c; const d = Math.abs(X - q); if (d < 13 && U > 8 && U < 17) return U < 12.4 ? beam(.72) : ih(Math.floor(X / 2) + 60, Math.floor(U / 2)) > .55 ? [K.red[3], K.gold[1], K.vio[3], K.stucco[5]][Math.floor(X / 4) & 3] : K.leaf[3]; }
    return U < 6 ? wall(K.brown, .56, 12, 5) : pick(K.cream, .86 + (noise(x * .08, U * .15) - .5) * .14 + fine);
  }
  if (k === 'herbs') {
    // a round hut under a green roof; leaves climb up the wall
    const an = Math.atan2(Y / p.d, X / p.w), e = Math.hypot(X / p.w, Y / p.d);
    if (!face || U > p.h - 3) { const n = noise(x * .16, y * .2), f = ih(Math.floor(x / 3), Math.floor(y / 3) + 9); if (!face && f > .975) return [K.gold[1], K.stucco[5], K.red[4], K.vio[3]][f * 4000 & 3]; return pick(MOSS, .5 + (li - .7) * .7 + (n - .5) * .5 + (mod(e * 74, 12) < 1.6 ? -.16 : 0) + (mod(an * 9 + Math.floor(e * 6), 1) < .1 ? -.1 : 0) + fine); }
    if (c = door(0, 16, 33)) return c; for (const q of [-38, 38]) { const d = Math.hypot((X - q) * 1.15, U - 26); if (d < 11) return d > 9 ? beam(.8) : Math.abs(X - q) < .8 || Math.abs(U - 26) < .8 ? beam(.5) : light([K.leaf[3], K.lamp[2], K.lamp[3]], d < 5 ? 2 : 1); }
    if (a < 20 && U > 34 && U < 45) { const s = Math.floor((X + 20) / 8), u = mod(X + 20, 8) - 4; if (Math.abs(u) < 1 + (45 - U) * .28) return U > 42 ? K.paper[1] : pick([K.leaf, K.purple, K.leaf, [K.leaf[2], K.gold[0], K.gold[1]], K.leaf][s], .7 + fine); }
    const v = noise(x * .11, U * .1); if (v + noise(x * .5, U * .5) * .3 > .72 + Math.max(0, 20 - Math.abs(a - 38)) * .02) return K.leaf[2 + (noise(x * .6, U * .6) * 3 | 0)]; return U < 8 ? wall(K.rock, .5, 11, 5) : pick(K.stucco.map((v, i) => mixc(v, K.leaf[Math.min(4, i)], .3)), .72 - a * .002 + fine);
  }
  if (k === 'lights') {
    // tall and narrow; the room at the top is one big lantern
    if (part === 'glass') { const u = U - houseShape.base; if (!face) return pick(K.iron, .5 + (li - .7) + fine); if (u > 34 || u < 3) return pick(K.iron, .6 + fine); const d = X; return Math.abs(mod(d + 5, 10) - 5) > 4 || Math.abs(u - 19) < 1 ? K.iron[1] : light(GLASS[mod(Math.floor((d + 5) / 10) + (u > 19 ? 2 : 0), 3)], u > 10 && u < 28 ? 3 : 2, 1); }
    if (!face) return tiles(INDIGO, x, p.d - Math.abs(Y), .5, 8, 6); if (U > p.h - 4) return beam(.3); if (c = door(0)) return c;
    [[-36, 14, 0], [36, 14, 1], [-36, 60, 2], [-12, 60, 3], [12, 60, 0], [36, 60, 4]].forEach(([q, lo, g]) => { c ||= pane(q, lo, 8, lo < 20 ? 20 : 22, GLASS[g], 2); }); if (c) return c;
    if (U > 38 && U < 56) { if (U > 53.6) return beam(.86); const i = Math.floor((X + 54) / 18), l = lantern(mod(X + 54, 18) - 9, (U - 45) * 1.05); if (l === 1) return light(GLASS[(i * 2 + 1) % 6], 3); if (l) return l; }
    if (U < 9) return wall(K.brown, .5, 12, 5); return mod(X + 24, 24) < 2.4 || a > p.w - 4 || Math.abs(U - 57) < 1.6 ? beam(.5) : pick(INDIGO, .56 + fine);
  }
  if (k === 'chart') {
    if (part === 'turret') { const d = X + p.w, u = U; if (!face || u > 118) return u > 122 || !face ? tiles(PLUM9, Math.atan2(Y, d) * 40, u, .62) : beam(.4); if (Math.abs(d - 2) < 17 && u > 44 && u < 106) { const b = banner(d - 2, u, 14, 48, 106, K.banner); if (b) return b; } for (const q of [2]) { const v = Math.abs(d - q); if (arch(v, 8, 12, u, 36)) return v < .8 || Math.abs(u - 24) < .7 ? beam(.5) : light(K.lamp, 2); if (arch(v, 11, 9, u, 39)) return pick(K.brick, .86 + fine); } return wall(K.brick, u > 110 ? .8 : .66 - d * .006, 15, 9); }
    if (part === 'gable') { if (!face) return tiles(PLUM9, y, 34 - a, .7); }
    if (!face) return tiles(PLUM9, x, p.d - Math.abs(Y)); const top = part === 'gable' ? p.h + 24 + (34 - a) * .9 : p.h; if (U > top - 4) return beam(part === 'gable' ? .82 : .3);
    // the big compass rose in the gable, the name on a board, two wide windows with maps in them
    { const v = U - 79, e = Math.hypot(X, v); if (e < 21) return e > 18.6 ? pick(K.gold, .4) : star(X, v, 17) ? K.gold[star(X, v, 17) === 2 ? 1 : 0] : pick(K.night, .56 + fine); } if (a < 40 && U > 41 && U < 55) return a > 38 || U < 43 || U > 53 ? pick(K.gold, .3) : glyphs(X + 40, U - 44.5) ? K.gold[1] : K.plank[1];
    if (c = door(1)) return c; for (const q of [-58, 64]) { const d = Math.abs(X - q), hw = 27; if (d < hw + 3 && U > 11 && U < 47) { if (d > hw || U < 14 || U > 44) return beam(.82); const m = chart(X - q, U - 29, hw, 15, 0, q > 0 ? 8 : 3); return m === K.paper[3] ? light(K.paper, 4) : m === K.paper[2] ? light(K.lamp, 2) : m; } } for (const q of [-70, 70]) if (c = pane(q, 52, 7, 13)) return c;
    return U < 9 ? wall(K.brown, .56, 12, 6) : a > p.w - 4 || Math.abs(U - 49) < 1.8 || Math.abs(a - 36) < 1.6 && U > 49 ? beam(.46) : pick(K.stucco, .66 + fine);
  }
  // the paper mill: stone below, boards above, no light behind the closed door
  if (!face) return tiles(ROOFS[2], x, p.d - Math.abs(Y), .56, 8, 6); if (U > p.h - 4) return beam(.3); if (c = door(1)) return c; if (c = pane(-42, 26, 8, 13) || pane(42, 26, 8, 13)) return c;
  if (c = plate(0, 38, 14, 10, K.banner, (d, u) => Math.abs(d) < 8 && Math.abs(u) < 3 ? Math.abs(u) < .7 && Math.abs(d) < 6 ? K.paper[1] : K.stucco[5] : 0)) return c; return U < 21 ? wall(K.rock, .58, 14, 7) : pick(K.brown, .74 + (mod(U, 6) < 1.1 ? -.24 : 0) + fine);
}
function paintGuild(p, x, X, Y, up, y, row, face, li, pick, light, fine) {
  if (Math.abs(X - p.w * .55) < 10 && Math.abs(Y + p.d * .35) < 9 && up > p.h + (p.d - Math.abs(Y)) * p.g + 1) return face ? pick(K.brown, .56 + masonry(x, up, 9, 7) + fine) : K.hole[0];
  if (!face || up > p.h) { const T0 = p.d - Math.abs(Y), q = Math.floor((x + 400 + (Math.floor(T0 / 7) & 1) * 4) / 9), k = Math.floor(T0 / 7); return pick(K.slate, .56 + (li - .7) * .4 + (ih(q, k) - .5) * .24 + (mod(x + 400 + (k & 1) * 4, 9) < 1 || mod(T0, 7) < 1.2 ? -.2 : 0) + fine + (noise(x * .05, y * .07) > .68 ? -.1 : 0)); }
  if (up > p.h - 4) return pick(K.plank, .3); const d = Math.abs(X); if (d < 17 && up < 36) { if (d > 14 || up > 33) return pick(K.plank, .8); return light(K.lamp, up < 20 ? 1 : 0); }
  if (d < 40 && up > 42 && up < 56) return d > 38 || up < 44 || up > 54 ? pick(K.plank, .84) : glyphs(X + 40, up - 45) ? K.gold[1] : K.plank[1];
  const q = mod(X + p.w, 34) - 17, w = Math.abs(q); if (d > 26 && w < 8 && up > 18 && up < 40) return w > 6.4 || up < 20 || up > 38 || w < .8 || Math.abs(up - 30) < .7 ? pick(K.plank, .6) : light(K.lamp, 2); if (up < 10) return pick(K.brown, .56 + masonry(x, up, 12, 6) + fine); if (Math.abs(w - 16) < 2 || Math.abs(up - 41) < 2 || Math.abs(up - 11) < 1.4) return pick(K.plank, .44 + fine); return pick(K.stucco, .62 + fine);
}
// ---------------------------------------------------------------- the stone bridge and the platform of the Lookout
function paintBridge(x, y, row, face, h, pick, fine) {
  const X = x - BRIDGE.x, a = Math.abs(X), U = y - row; if (!face) { if (Math.abs(y - BRIDGE.y) > BRIDGE.d - 6 || h > bridgeTop(X) + 4) return pick(K.rock, .84 + (mod(X, 17) < 1 ? -.24 : 0) + fine); const j = pave(x, y * 1.5, 18, 13); return pick(K.rock, (j ? .36 : .6 + (pave.id - .5) * .16) + fine); }
  const crown = a < 30 ? 21 + 19 * Math.sqrt(1 - (a / 30) ** 2) : 0, ring = a < 36 ? 21 + 25 * Math.sqrt(1 - (a / 36) ** 2) : 0;
  if (y > BRIDGE.y && U < crown) return U < 25 ? K.water[1] : K.water[0]; if (y > BRIDGE.y && U < ring) return pick(K.rock, .78 + (mod(Math.atan2(U - 21, X) * 5.4, 1) < .13 ? -.3 : 0) + fine);
  return U > bridgeTop(X) + 7 ? pick(K.rock, .8 + fine) : pick(K.rock, .54 + masonry(x, U, 15, 8) + fine);
}
function paintWall(x, y, row, face, pick, light, fine) {
  wallAt(x, y); const k = wallAt.k, X = x - TW.x, U = y - row - twBase(k === 3 ? wallAt.t[1] : y);
  if (k === 3) {
    const t = wallAt.t, a = X / t[2]; let c; if (U > t[4] + 1) return pick(K.slate, .52 - a * .3 + (mod(U, 8) < 1.2 ? -.16 : 0) + (ih(Math.floor((x + (Math.floor(U / 8) & 1) * 4) / 8), Math.floor(U / 8)) - .5) * .16 + fine); if (U > t[4] - 7) return pick(K.brick, .76 - a * .3 + fine);
    if (t === TWT[0] && (c = banner(X, U, 11, 50, 88, K.banner))) return c; if (t !== TWT[0] && Math.abs(X) < 4 && U > 52 && U < 70) return light(K.lamp, 1); return pick(K.brick, .56 - a * .34 + masonry(x, U) + fine);
  }
  if (k === 4) {
    // heavy planks with iron bands, and the star of the guild on the northern leaf
    if (!face) return pick(K.plank, .86 + fine); const q = X + 44; if (Math.abs(U - 9) < 2.6 || Math.abs(U - 36) < 2.6) return mod(X, 8) < 1.6 && Math.abs(U - (U < 20 ? 9 : 36)) < 1 ? K.iron[5] : K.iron[2]; if (y < TW.a + 20 && Math.hypot(q, U - 22.5) < 10.5) { const s = star(q, U - 22.5, 10.5); return s ? K.gold[s === 2 ? 1 : 0] : K.banner[1]; }
    return pick(K.plank, mod(X, 9) < 1.2 ? .16 : .5 + (ih(Math.floor(X / 9) + 60, 4) - .5) * .2 + fine);
  }
  if (face) return pick(K.brick, .56 + masonry(x, U, 15, 8) + fine); if (k === 2) return pick(K.brick, (mod(y, 26) < 14 ? .88 : .7) + (mod(y, 26) < 1.2 ? -.3 : 0) + fine); const j = pave(x, y * 1.4, 13, 14); return pick(K.brick, (j ? .3 : .5 + (pave.id - .5) * .16) + fine);
}
function paintRing(x, y, row, face, h, pick, light, fine) {
  const X = x - RING.x, Y = y - RING.y, e = oval(RING, x, y); if (face) return e > .94 ? pick(K.brick, .56 + masonry(x, y - row, 15, 7) + fine) : pick(K.stucco, .4 + fine); if (h > 40 && e > .94) return pick(K.brick, .84 + (mod(Math.atan2(Y * 1.45, X) * 16, 1) < .08 ? -.24 : 0) + fine);
  // a light runs from the middle to every stone whose name can still be read; the seventh line is dark
  const c = Math.hypot(X, Y * 1.45); if (c > 40 && e < .8) for (let i = 0; i < 7; i++) { const [a, b] = [SEVEN[i][0] - RING.x, (SEVEN[i][1] - RING.y) * 1.45], l = Math.hypot(a, b); if ((X * a + Y * 1.45 * b) > 0 && Math.abs(X * b - Y * 1.45 * a) / l < 1.5) return i === 5 ? K.rock[1] : light(K.teal, 2, 2); }
  if (c < 40) { const q = c > 36 ? 3 : star(X, Y * 1.45, 34); return q === 3 || q === 1 ? pick(K.gold, .3) : q ? pick(K.stucco, (X * Y > 0 ? .6 : .84) + fine) : pick(K.teal2, .4 + fine); }
  const r = Math.floor(c / 17), an = Math.atan2(Y * 1.45, X) * Math.max(1, r) * 17 / 24 + r * .5, j = mod(c, 17) < 1.3 || mod(an, 1) < .06; return pick(h > 34 && e > .6 ? K.stucco.map((v, i) => mixc(v, K.brick[i], .5)) : r % 3 === 0 ? K.teal2 : K.brick, (j ? .36 : .62 + (ih(Math.floor(an) + 90, r) - .5) * .18) + fine);
}
function paintLookout(x, y, row, face, h, pick, fine) {
  const X = x - LOOK9.x, a = Math.abs(X), Y = y - LOOK9.y, U = y - row - LOOK9.base, stairs = Y > LOOK9.d, beam = v => pick(K.plank, v + fine);
  if (!face) return h > LOOK9.base + LOOK9.up + 4 || stairs && a > LOOK9.s ? beam(.9) : stairs ? beam(.76 + (mod(x, 34) < 1 ? -.2 : 0)) : beam(.7 + (mod(Y, 8) < 1 ? -.24 : (ih(Math.floor(Y / 8), Math.floor((X + 200 + ih(Math.floor(Y / 8), 2) * 60) / 48)) - .5) * .14));
  if (stairs) return a > LOOK9.s ? beam(.6) : beam(.42); if (U > LOOK9.up) return a > LOOK9.w - 7 ? beam(.74) : U > LOOK9.up + 8 ? beam(.86) : mod(X, 9) < 3 ? beam(.64) : beam(.2);
  // below the floor: posts and crossed beams, dark between them
  if (U > LOOK9.up - 7) return beam(U < LOOK9.up - 5 ? .3 : .68); if (a > LOOK9.w - 6 || Math.abs(a - 24) < 3) return beam(.6 - (X > 0 ? .06 : 0)); const d = a - 27, w = LOOK9.w - 33, v = U / (LOOK9.up - 7) * w; return a > 27 && (Math.abs(d - v) < 2.2 || Math.abs(w - d - v) < 2.2) ? beam(.52) : U < 5 ? pick(K.rock, .5 + fine) : K.hole[noise(x * .1, U * .1) > .5 ? 0 : 1];
}
const glyphs = (x, u) => u >= 0 && u < 7 && x > 5 && x < 75 && mod(x, 5) < 4 && ih(Math.floor(x / 1.7), Math.floor(u / 1.6) + 5) > .46;
// how high things can reach up here: this much land south of a square has to be looked at too
function tallest(X0, R0) { if (R0 > INNER - 300) return 240; if (X0 + CS < 1640 || X0 > 5420) return R0 < 1500 ? 440 : 330; if (R0 < 1600) return X0 + CS > 3190 && X0 < 3440 ? 740 : 580; return R0 < 2180 ? 490 : R0 < 2740 ? 380 : 310; }
const MOVES = new Set([9]);
// ---------------------------------------------------------------- where you can walk
const BARRED = new Set([1, 2, 3, 4, 7, 9, 10, 14]);
function solid(x, y) {
  if (x < 18 || !NORTH && y < 1072 || y > WH - 40 && y < INNER) return true; const h = yOf(x, y); if (BARRED.has(heightAt.m)) return true;
  for (const [a, b] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) if (Math.abs(yOf(x + a, y + b) - h) > 7) return true; return false;
}
const barred = m => BARRED.has(m);
