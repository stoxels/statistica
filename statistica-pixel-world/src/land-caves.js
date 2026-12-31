// ================================================================ The small caves: every room is the lair of one boss and has a door of its own somewhere in the world
// Everything here is pure calculation: ask heightAt(x, y) how high the land is and paint(...) what colour it has.
// A new cave is one more line in ROOMS (and an area in things-caves.js); the rooms lie in the dark, far apart from each other.
const K = {
  sand: R('#1e1614 #33261f #4e3a2d #6c523d #8c6d50 #ae8c68 #ceb088'), road: R('#262029 #3f3840 #5d535a #7c7074 #9a8d8c #b9aca6'), trail: R('#2a1f1c #45332b #634a3b #82644c #a08262'),
  rock: R('#0e0b12 #1c1720 #2f262e #473a40 #625154 #82706c #a8968a'), slate: R('#0e0c16 #1a1626 #2a2438 #3e364d #575066 #766d84'), brick: R('#19131c #33282e #554544 #7a655b #a08872 #c6ae90'),
  vio: R('#2c0c58 #5a20b0 #9448f0 #c88cff #f0dcff'), hole: R('#07040e #120a20 #24123e #3c1a6c #6a2cb4 #a45cf4 #e4c0ff'), dead: R('#0f0c14 #1c1720 #302731 #493d43 #64565a'), cloth: R('#2b2430 #4a3d44 #6e5d5c #918075 #b3a18d #cfbfa6'),
  dark: R('#0b0912 #15111e #211b2e #30283f #443956 #5e5074'), soil: R('#17100f #281c19 #3d2b24 #543d31 #6e5340 #8b6c52'), grass: R('#241c22 #3a2e34 #544248 #6e5a5c'), gold: R('#b87818 #ffc840 #fff0a0'), lamp: R('#8a3c14 #e08428 #ffc458 #fff0b4'), plank: R('#1c1518 #32262a #4c3a36 #6a5246 #8a6e58 #a88c70'),
  stock: R('#15121a #241f2a #37303a #4e444c #6a5c60'), blue: R('#1c5a68 #2ea0a0 #7ce0c8 #e0fff0'), black: hex('#06040b'),
};
// middle, half width, half depth, door in the north wall
const ROOMS = [{ id: 'burrow', x: 1000, y: 1760, a: 440, b: 290, gate: { x: 760, y: 1508 } }, { id: 'loom', x: 3000, y: 1760, a: 430, b: 285, gate: { x: 2760, y: 1510 }, built: 1 }];
const BURROW = ROOMS[0], LOOMS = ROOMS[1], CAMP = { x: -1e5, y: -1e5 };
const PLACES = [['The Fuse Burrow', 1000, 1760, 620, 772, 1600], ['The Loom Cellar', 3000, 1760, 620, 2772, 1604]];
const ROAD = lines([[[-900, -900, 1], [-901, -901, 1]]]), TRAIL = lines([curve([[760, 1520, 26], [780, 1600, 24], [860, 1690, 18], [960, 1750, 8]])]), CRAG = [];
// roots of the citadel come through the ceiling, run down the walls and across the floor
const ROOT = lines([[[1290, 1380, 20], [1250, 1540, 17], [1290, 1680, 13], [1400, 1800, 9], [1500, 1840, 5]], [[1090, 1330, 15], [1060, 1490, 12], [1110, 1590, 8], [1060, 1660, 3]], [[480, 1620, 17], [600, 1700, 13], [660, 1830, 9], [640, 1960, 4]], [[1520, 2010, 15], [1360, 1960, 11], [1200, 1985, 7], [1060, 1960, 3]], [[600, 1700, 7], [700, 1690, 4], [780, 1720, 2]], [[1250, 1540, 9], [1170, 1570, 5], [1130, 1640, 2]], [[930, 1330, 9], [945, 1480, 7], [900, 1560, 2]]].map(curve));
const roomAt = (x, y) => ROOMS.find(r => Math.abs(x - r.x) < r.a + 360 && Math.abs(y - r.y) < r.b + 360);
// how far outside the room a point is (negative: inside)
function edge(r, x, y) {
  const q = Math.hypot((x - r.x) / r.a, (y - r.y) / r.b); let e = (q - 1) * lerp(r.b, r.a, Math.abs(x - r.x) / (r.a * q + 1)); if (Math.abs(e) < 130) e += (noise(x * .011 + r.x, y * .013) - .5) * 60 + (noise(x * .045, y * .05) - .5) * 18;
  const g = r.gate, d = Math.abs(x - g.x); if (d < 150 && y < g.y + 130) { e = Math.min(e, Math.max(g.y + 2 - y, (d - 74) * .9 + (noise(y * .05, 3) - .5) * 14)); e = Math.max(e, g.y + 2 - y - Math.max(0, d - 66) * 1.5 + (noise(x * .04, 2) - .5) * 14 * smooth01(50, 90, d)); } return e;
}
const rot = (x, y) => { const d = lineD(ROOT, x, y); return d < 40 ? .3 * (1 - Math.max(0, d) / 40) : 0; };
// ---------------------------------------------------------------- the shape of the land
const FLOOR = 24;
function heightAt(x, y) {
  const r = roomAt(x, y); heightAt.m = 1; if (!r) return FLOOR; const e = edge(r, x, y);
  // the wall is high in the north and low in the south, where it would hide the room
  if (e > 0) return FLOOR + Math.min(lerp(12, 170, smooth01(.35, -.5, (y - r.y) / r.b)), e * 6) + (e > 8 ? (noise(x * .05, y * .06) - .5) * 14 : 0);
  heightAt.m = 0; let h = FLOOR + (fbm(x * .012, y * .016) - .5) * 9 + smooth01(-46, 0, e) * 7; const d = lineD(ROOT, x, y); if (d < 0) { h += Math.min(5, -d * .7); heightAt.m = 17; } return h;
}
// ---------------------------------------------------------------- colouring
function moving() { moving.k = 0; return 0; }
function paint(x, y, row, face, slope, h, m, dx, dy) {
  if (m === 1) { const r = roomAt(x, y); out.e = 0; if (!r || edge(r, x, y) > 150) return K.black; } // far from every room there is only darkness
  const up = y - row, l = Math.hypot(dx, dy, 1), li = (dx * .55 + .72 - dy * .5) / l, dit = bay(x, row) * .09; out.e = 0; const pick = (r, v) => r[clamp(Math.floor((v + dit) * r.length), 0, r.length - 1)], light = (r, v, e = 1) => { out.e = e; return r[clamp(v, 0, r.length - 1)]; }, fine = (noise(x * .35, y * .5) - .5) * .13, d = lineD(ROOT, x, y);
  if (Math.abs(x - LOOMS.x) < 900) return cellarPaint(x, y, row, face, m, up, li, pick, light, fine);
  const root = v0 => { const v = noise(x * .06, y * .08 + (face ? up * .02 : 0)); return d < -3 && Math.abs(v - .5) < .04 && noise(x * .012 + 5, (face ? up : y) * .014) > .5 ? light(K.vio, Math.abs(v - .5) < .016 ? 2 : 1, 2) : pick(K.dark, v0 + (d > -1.4 ? -.3 : 0) + (noise(x * .3, (face ? up : y) * .05) - .5) * .3); };
  if (m === 1) { const r = roomAt(x, y); if (!r) return K.black; const e = edge(r, x, y), dim = clamp((up - FLOOR - 30) / 125, 0, 1); if (!face && e > 9) return mixc(pick(K.rock, .3), K.black, clamp(Math.floor((e - 9) / 5 + bay(x, row)) / 5, 0, 1)); if (d < 0 && face) return mixc(root(.55), K.black, Math.floor(dim * 6 + bay(x, row)) / 7);
    // layers of earth and stone, darker towards the ceiling
    const n = noise(x * .035, up * .1) * .5 + noise(x * .13, up * .06) * .32, lay = Math.sin(up * .22 + noise(x * .015, 4) * 9) * .08, c = noise(x * .01 + 3, up * .03) > .52 ? pick(K.rock, .28 + n * .7 + lay) : pick(K.soil, .3 + n * .7 + lay); return mixc(c, K.black, Math.floor(dim * 6 + bay(x, row)) / 6); }
  const n = fbm(x * .02, y * .03), s = .48 + (li - .72) * .95 + (n - .5) * .6 + fine; if (m === 17) return root(.45 + (li - .72) * 1.4);
  if (lineD(TRAIL, x, y) + (noise(x * .05, y * .07) - .5) * 20 < 0) return pick(K.trail, s + .04); const p = noise(x * .014 + 70, y * .018) + (noise(x * .08, y * .1) - .5) * .3;
  if (ih(x >> 1, y >> 1) > .988) return pick(K.rock, .7); if (p > .64) { const q = plates(x, y * 1.4, 22); return pick(K.rock, q < 1.5 ? .2 : s - .04 + (plates.id - .5) * .16); } return pick(K.soil, s);
}
// The Loom Cellar: brick walls with niches, worn flagstones, and a great spinning wheel of bronze laid into the floor
const COURT = R('#16141e #262432 #3a3848 #525062 #6c6a7c #8a8896'), CLAY = R('#1a1218 #30202a #4a323a #66484a #84625c #a68274'), BRONZ = R('#2c1c10 #54381c #84602c #b48c44 #dcb868');
function cellarPaint(x, y, row, face, m, up, li, pick, light, fine) {
  const r = LOOMS; if (m === 1) { const e = edge(r, x, y), dim = clamp((up - FLOOR - 40) / 125, 0, 1); if (!face && e > 9) return mixc(pick(COURT, .3), K.black, clamp(Math.floor((e - 9) / 5 + bay(x, row)) / 5, 0, 1));
    const v = up - FLOOR, q = Math.floor(v / 9), u = x + (q & 1) * 10, j = ((v % 9) + 9) % 9 < 1.1 || ((u % 20) + 20) % 20 < 1.1, pil = Math.abs(((x - r.x + 1040) % 130) - 65), arch = v > 14 && v < 76 && pil > 65 - 24 && v < 52 + Math.sqrt(Math.max(0, 576 - (65 - pil) ** 2));
    const c = arch ? (Math.sin(x * .9 + noise(x * .1, v * .1) * 4) > .86 ? K.vio[1] : K.black) : pil < 11 ? pick(COURT, (j ? .3 : .62) - pil * .012 + fine) : pick(CLAY, (j ? .2 : .52 + (ih(Math.floor(u / 20), q) - .5) * .24) + fine); return mixc(c, K.black, Math.floor(dim * 6 + bay(x, row)) / 6); }
  const X = x - r.x, Y = (y - r.y) * 1.25, d = Math.hypot(X, Y), g = Math.atan2(Y, X) / TAU * 12, s = Math.abs(g - Math.round(g)) * TAU / 12 * d, tone = .5 + (li - .72) * .9 + fine, wild = noise(x * .017 + 50, y * .023) + (noise(x * .08, y * .1) - .5) * .35;
  if (wild < .77 && (Math.abs(d - 176) < 4 || Math.abs(d - 58) < 3 || d > 58 && d < 176 && s < 2 || d < 15 && d > 11)) return pick(BRONZ, tone + .06); if (Math.abs(d - 176) < 6 || Math.abs(d - 58) < 4.4) return pick(COURT, .16);
  if (wild > .8) return pick(COURT, tone - .2 + (noise(x * .2, y * .26) - .5) * .3); const w = 34, v = y * 1.35, q = Math.floor(v / w), u = x + (q & 1) * w * .5, j = ((v % w) + w) % w < 1.3 || ((u % w) + w) % w < 1.3; return pick(COURT, j ? .22 : tone + .02 + (ih(Math.floor(u / w) + 90, q) - .5) * .16 + (noise(x * .02, y * .03) - .5) * .3 - (d < 176 ? .07 : 0));
}
const tallest = () => 215, MOVES = new Set();
// ---------------------------------------------------------------- where you can walk
const barred = m => m === 1;
function solid(x, y) { if (x < 18 || x > WW - 18 || y < 1072 || y > WH - 40) return true; const h = yOf(x, y); if (heightAt.m === 1) return true; for (const [a, b] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) if (Math.abs(yOf(x + a, y + b) - h) > 7) return true; return false; }
