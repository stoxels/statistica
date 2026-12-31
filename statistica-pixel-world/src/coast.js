// ================================================================ The edge of the world: one continent, and the sea all around it
// Loaded after joined-land.js. The zones know more land than they show; here it ends in bays and capes, with cliffs or a beach, and behind that
// lies the sea: violet in the west and south, teal in the east. In the north one looks over the water to the horizon (SEAEND) and the sky.
// Nothing inside the old edges changes: the coast runs outside of them.
const HAZE9 = hex('#4a4164'), WET9 = hex('#120e1c'), LEVEL = 15, SEAEND = 560, CITYX = CITY ? CITY.ox : 1e9, DELTA9 = ZONES.find(z => z.id === 'delta')?.ox ?? 1e9, BAY9 = ZONES.find(z => z.id === 'bay');
const wavy = (t, s) => clamp((noise(t * .0017, s) - .5) * 1.5 + (noise(t * .0052, s + 9) - .5) * .7 + .5, 0, 1), LANDEND = WH - 900;
// the Outpost has more land in its south, below the Lookout and in the Misty Valley: room to roam and, later on, for monsters
const roomy = x => Math.max(smooth01(2050, 1750, x), smooth01(3950, 4250, x) * smooth01(6600, 6300, x));
// how far out the coast lies, for every row and every column
const CW9 = new Float32Array(WH + 200), CE9 = new Float32Array(WH + 200), CN9 = new Float32Array(WW + 2 * MX + 1), CS9 = new Float32Array(WW + 2 * MX + 1);
for (let y = 0; y < CW9.length; y++) { CW9[y] = -50 - 380 * wavy(y, 21) - 150 * smooth01(8500, 9100, y); CE9[y] = WW + 50 + 400 * wavy(y, 47); }
for (let x = 0; x < CN9.length; x++) { const X = x - MX, city = smooth01(CITYX - 500, CITYX + 200, X); CN9[x] = lerp(990 - 270 * wavy(X, 63), 960 - 34 * (ih(Math.floor(X / 460), 4) > .5 ? 1 : 0), city); CS9[x] = LANDEND + 40 + lerp(400 * wavy(X, 85), 330 + 120 * wavy(X, 85), roomy(X)); }
// islands in front of the coast: middle, half width, half depth
const ISLES = [[-800, 1560, 110, 62], [-650, 2360, 40, 26], [-770, 3420, 130, 70], [-690, 3560, 46, 28], [-790, 5480, 90, 54], [-870, 6480, 60, 40], [-760, 7400, 120, 60], [-860, 8700, 70, 44], [-860, 10100, 80, 60], [-800, 11300, 70, 44], [-700, 12560, 150, 76], [-480, 12720, 50, 28],
  [2100, 12740, 120, 50], [2330, 12800, 46, 24], [5600, 12780, 70, 34], [8800, 12760, 150, 54], [11900, 12800, 80, 36], [12100, 12730, 34, 20], [15300, 12770, 130, 52], [18700, 12800, 60, 30], [21400, 12750, 140, 56], [21640, 12820, 50, 26], [24700, 12780, 90, 40],
  [27380, 1700, 70, 50], [27300, 3100, 110, 60], [27200, 3260, 40, 26], [27420, 5200, 90, 56], [27350, 6900, 60, 40], [27400, 8200, 120, 70], [27280, 8380, 44, 28], [27380, 10200, 80, 56], [27340, 11800, 110, 64], [27160, 12640, 130, 66],
  [1500, 652, 90, 20], [4900, 640, 60, 16], [8200, 660, 110, 22], [11300, 640, 70, 16], [14600, 650, 100, 20], [18200, 640, 60, 16], [21700, 690, 90, 24], [25100, 680, 70, 20]], ISIX = index(ISLES, ([x, y, a, b]) => [x - a - 190, y - b - 190, x + a + 190, y + b + 190]);
const isleD = (x, y) => { let d = -1e3; for (const [X, Y, a, b] of at(ISIX, x, y)) { const q = Math.hypot((x - X) / a, (y - Y) / b); d = Math.max(d, (1 - q) * b * (q > 1 ? 1.4 : 1)); } return d; };
const inland = (x, y) => y >= INNY || x > 60 && x < WW - 60 && y > 1080 && y < LANDEND - 60;
// Distance to the coast (inland: more than 0) at a spot near the edge. ownSea: a zone has its ownSea sea there. Remembered, because the moving water asks for every picture
const DK9 = new Int32Array(1 << 20).fill(-1e9), DV9 = new Int16Array(1 << 20), DI9 = new Uint8Array(1 << 20), DE9 = new Uint8Array(1 << 20), DC9 = new Uint32Array(1 << 20); let tick9 = 0, last9 = -1; let isle = false, ownSea = false;
function shoreAt(x, y) {
  const k = y * 32768 + x, q = (y & 1023) << 10 | x & 1023; if (DK9[q] === k) { isle = (DI9[q] & 1) > 0; ownSea = DI9[q] > 1; return DV9[q]; }
  const c = clamp(x + MX, 0, CN9.length - 1), r = clamp(y, 0, CW9.length - 1), l = [x - CW9[r], CE9[r] - x, y - CN9[c], CS9[c] - y].sort((a, b) => a - b); // round corners
  let d = l[0] < 150 && l[1] < 150 ? 150 - Math.hypot(150 - l[0], 150 - l[1]) : l[0]; const e = isleD(x, y); isle = e > d; if (isle) d = e; d += ((noise(x * .02, y * .026) - .5) * 34 + (noise(x * .09, y * .11) - .5) * 9) * (isle || x < CITYX || y > 1080 ? 1 : .1); // the quay of the city is straight
  const m = (landAt(x, y), landAt.m), z = ZONES[m >> 5]; ownSea = (z === BAY9 || z === CITY) && (m & 31) === 9 && !(isle && d > -60) && !(z === CITY && y < 1000);
  // how much of the eastern, teal sea there is, in ninths
  DE9[q] = x < 18700 ? 0 : x > 22900 ? 9 : Math.min(9, smooth01(19300, 22300, x + (noise(x * .004, y * .006) - .5) * 900) * 9 + bay(x, y) | 0);
  DC9[q] = 0; DK9[q] = k; DV9[q] = clamp(Math.round(d), -900, 900); DI9[q] = (isle ? 1 : 0) | (ownSea ? 2 : 0); return DV9[q];
}
// some stretches of the coast are beaches, the others cliffs
const beach = (x, y) => smooth01(.5, .6, noise(x * .0019 + 7, y * .0019 + 3)) * (x > CITYX - 200 && y < 1300 ? 0 : 1), slopeW = (x, y) => isle ? 9 : 9 + 105 * beach(x, y);
function heightAt(x, y) {
  if (inland(x, y)) { const h = landAt(x, y); heightAt.m = landAt.m; return h; } if (y < SEAEND) { heightAt.m = 1; return 0; }
  const d = shoreAt(x, y); let h = landAt(x, y), m = landAt.m; if (ownSea) { heightAt.m = m; return h; }
  if (d <= 0) { heightAt.m = m & ~31 | 31; return LEVEL; }
  if (isle) { if ((m & 31) === 9) m &= ~31; h = LEVEL + 16 + Math.min(d * .5, 26) + (noise(x * .03, y * .04) - .5) * 14; }
  // the lake above the cascades has a northern shore of its own
  if (y < 1010 && (m & 31) === 9 && ZONES[m >> 5].id === 'delta' && x < DELTA9 + 3200) { const k = smooth01(1004, 990, y + (noise(x * .02, 4) - .5) * 26); if (k > 0) { m &= ~31; h += 7 * k; } }
  heightAt.m = m; return lerp(LEVEL, h, smooth01(0, slopeW(x, y), d));
}
// ---------------------------------------------------------------- colours
const SAND9 = Object.fromEntries(Object.entries({ plains: '#b88a52 #d2a468 #e6c084', delta: '#7a6450 #96805e #b49a72', hinter: '#5a4e62 #746478 #90808e', stocha: '#3a4a50 #4e6266 #688084', bay: '#4c4258 #665870 #847488', forest: '#54483e #706050 #8c7a62', outpost: '#6a6a60 #86866e #a4a286', peaks: '#8a6a4c #a88460 #c4a278', savanna: '#a8843c #c4a254 #dcc074', rift: '#b07c40 #cc9850 #e4b66c' }).map(([k, v]) => [k, v.split(' ').map(hex)]));
// This runs for every point of water in every picture, so it only looks things up (WAVE: a finished pattern of 512 x 512, 32 points to a step)
const WAVE9 = BAY9.L.WAVE, WAVE7 = CITY.L.WAVE, SEA9 = BAY9.L.K.sea, SEA7 = CITY.L.K.sea;
const w9 = (u, v) => WAVE9[(v * 32 & 511) << 9 | u * 32 & 511], MIXED = Uint32Array.from({ length: 1024 }, (_, i) => { const a = SEA9[i >> 7], b = SEA7[i >> 4 & 7], k = i & 15; return a !== undefined && b !== undefined && k < 10 ? mixc(a, b, k / 9) : 0; }), HAZY9 = Float32Array.from({ length: 141 }, (_, i) => smooth01(700, SEAEND, SEAEND + i) * 7);
const HK9 = new Float64Array(4096), HV9 = new Uint32Array(4096), haze = (c, k) => { const q = c * 8 + k, i = (c ^ c >>> 9 ^ c >>> 17) << 3 & 4095 | k & 7; if (HK9[i] === q) return HV9[i]; HK9[i] = q; return HV9[i] = mixc(c, HAZE9, Math.min(.8, k / 9)); };
function ocean(x, y, t, dry) {
  moving.k = 0; const b = bay(x, y), d = -dry, X = x < 0 ? x : -x, Y = y - BAY9.oy;
  const east = DE9[(y & 1023) << 10 | x & 1023]; let i9 = 0;
  let foam = 0, lift = 0;
  // foam: a line that comes and goes at the shore, and rows of low waves in front of it
  if (d < 110) { lift = .16 * smooth01(110, 10, d); if (d < 46) { const n = w9(X * .021, y * .03 + t * .03), f = d * .15 - t * .9 + n * 5; if (d < 4 + n * 8 + Math.sin(t * .9 + n * 6) * 3) foam = n + b * .2 > .5 ? 6 : 5; else if (n > .36 && Math.sin(f) > .8 + d * .004) foam = 5; } }
  let c = 0;
  if (east < 9) { if (foam) i9 = foam; else {
    const n = WAVE9[(Y * 1.152 - X * .064 - t * 1.28 & 511) << 9 | X * .256 + Y * .192 + t * 1.28 & 511] * .5 + WAVE9[(Y * 3.84 + X * .128 & 511) << 9 | X * 1.088 - t * 2.24 & 511] * .32 + WAVE9[(Y * .1376 + t * .256 & 511) << 9 | X * .0672 + 96 & 511] * .2, k = (n * 1.06 - .1 + lift + b * .09) * 7 | 0, top = n > .74 ? 5 : 4; i9 = k < 1 ? 1 : k > top ? top : k; } c = SEA9[i9]; }
  if (east > 0) { let e = foam; if (!foam) {
    const u = x - CITYX, v = u < 4600 ? 9200 - u : u, n = WAVE7[(y * 2.24 - t * .96 & 511) << 9 | v * .448 + t * 1.6 & 511] * .7 + WAVE7[(y * 5.44 & 511) << 9 | v * 1.6 - t * 1.92 & 511] * .3, u2 = y < 3300 ? .16 * (y < 2700 ? 1 : smooth01(3300, 2700, y)) : 0, up = lift > u2 ? lift : u2, k = Math.floor((n * .95 - .12 + up + b * .1) * 7), top = n + up * .6 > .74 ? 6 : up > .06 ? 5 : 4; e = k < 0 ? 0 : k > top ? top : k; } c = east === 9 ? SEA7[e] : MIXED[i9 << 7 | e << 4 | east]; }
  // far out the water fades into the haze of the horizon
  if (y < 700) { const k = HAZY9[y - SEAEND] + b | 0; if (k > 0) c = haze(c, k); }
  return c;
}
function paint(x, y, row, face, slope, h, m, dx, dy) {
  if (m === 1 && y < SEAEND) { out.e = 0; return 0; } if (inland(x, y)) return landPaint(x, y, row, face, slope, h, m, dx, dy);
  const d = shoreAt(x, y); if ((m & 31) === 31) { out.e = 0; out.d = 0; return ocean(x, y, 0, d); }
  const c = landPaint(x, y, row, face, slope, h, m, dx, dy); if (ownSea || !c) return c; const up = y - row - LEVEL;
  if (isle || face && d < 20) return up < 7 ? mixc(c, WET9, up < 3 ? .5 : .3) : c; // wet rock just above the water
  const b = beach(x, y); if (b < .05 || out.e) return c; const w = slopeW(x, y), k = smooth01(w * 1.25, w * .5, d + (noise(x * .03, y * .04) - .5) * 60) * b, q = Math.floor(k * 6 + bay(x, y)) / 6; if (q <= 0) return c;
  const s = SAND9[ZONES[m >> 5].id] || SAND9.peaks, v = (noise(x * .03, y * .06) - .5) * .8 + .55 + bay(x, y) * .3 - (d < 16 ? .5 : 0); return mixc(c, s[clamp(Math.floor(v * 3), 0, 2)], Math.min(1, q));
}
// Waves are slow, so in every picture only every second point of the sea is worked out anew; the others keep their colour (DC9) once more
function moving(x, y, t, row) {
  if (inland(x, y)) { const v = landMoving(x, y, t, row); moving.k = landMoving.k; return v; } if (t !== last9) { last9 = t; tick9 ^= 1; }
  const q = (y & 1023) << 10 | x & 1023; if ((x + y & 1) === tick9 && DC9[q] && DK9[q] === y * 32768 + x) { moving.k = 0; return DC9[q]; }
  const d = shoreAt(x, y); if (!ownSea && d <= 0) return DC9[q] = ocean(x, y, t, d); const v = landMoving(x, y, t, row); moving.k = landMoving.k; return v; }
// shoreAt only knows whole numbers, and the hero stands anywhere in between
const solid = (x, y) => y < SEAEND + 20 || !inland(x, y) && (shoreAt(Math.round(x), Math.round(y)) < (isle ? 1e3 : 12) || ownSea) || landSolid(x, y);
