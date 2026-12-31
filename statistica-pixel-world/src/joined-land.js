// ================================================================ The World of Statistica: several zones next to each other, one land
// build.mjs puts every zone (land-NAME.js) into its own frame, ZL.NAME, with its own coordinates. This file lays them out in columns (west to
// east) and rows (north to south) and mixes heights and ground where they meet. A zone is 6656 x 4460; columns are 6656 apart (26 squares of
// 256), rows 3840 (15 squares), so the squares of all zones line up. In a row that has land north of it the sky at the top of the zone is gone:
// its land simply goes on (NORTH in land-NAME.js), and the southern end of the zone above runs into it (SOUTH).
const ZW = 6656, ZH = 3840, COLS = 1 + Math.max(...JOINED.map(j => j[1])), ROWS = 1 + Math.max(...JOINED.map(j => j[2]));
const ZONES = JOINED.map(([id, col, row], n) => ({ id, n, col, row, ox: col * ZW, oy: row * ZH, L: ZL[id] })), GRID = Array.from({ length: ROWS * COLS }, (_, i) => ZONES.find(z => z.row * COLS + z.col === i) || null);
const zoneAt = (c, r) => c < 0 || r < 0 || c >= COLS || r >= ROWS ? null : GRID[r * COLS + c]; for (const z of ZONES) { z.north = zoneAt(z.col, z.row - 1); z.south = zoneAt(z.col, z.row + 1); z.west = zoneAt(z.col - 1, z.row); z.east = zoneAt(z.col + 1, z.row); }
const K = ZONES[0].L.K, CAMP = { x: -1e5, y: -1e5 }, PLACES = ZONES.flatMap(z => z.L.PLACES.map(p => [p[0], p[1] + z.ox, p[2] + z.oy, p[3], p[4] + z.ox, p[5] + z.oy]));
PLACES.splice(ZONES[0].L.PLACES.length, 0, ['The Pass', 6560, ZONES[0].oy + 4060, 300, 6400, ZONES[0].oy + 4010]);
// ---------------------------------------------------------------- borders between columns
// The border east of column n winds from north to south, a little west of the exact edge. y counts from the top of the row.
// A border may bend to keep a place whole, and be narrower there: the one east of the Peaks goes around the place where the cave to Distribution Den used to be, the one
// east of the Savanna around the Sampling Station and the other end of that cave, the one east of the Hinterlands around the camp and its cave.
const BENDS = { peaks: y => 640 * smooth01(3820, 4160, y), savanna: y => 200 + 130 * smooth01(3250, 3500, y), hinter: y => 150 + 50 * smooth01(3450, 3620, y) + 130 * smooth01(3920, 4060, y),
  // the one east of the Delta keeps clear of its mountains; the one east of Parameter Plains stays west of the great lake and winds less beside it
  // the two beside The Nexus stay clear of the tower on the plateau and of the ring
  plateau: () => 230, nexus: () => 200, delta: () => 200, plains: y => { const k = smooth01(2600, 2950, y); return -k * (90 + .75 * ((noise(y * .004, 3) - .5) * 300 + (noise(y * .02, 9) - .5) * 70)); } }, MOST = 640;
const HALF = 300, half = (z, y) => z.id === 'savanna' ? HALF - 160 * smooth01(3780, 4050, y) : z.id === 'hinter' ? HALF - 40 - 70 * smooth01(3450, 3620, y) : z.id === 'delta' || z.id === 'nexus' ? 240 : z.id === 'plateau' ? 230 : z.id === 'plains' ? 240 - 70 * smooth01(2600, 2950, y) : HALF, border = (z, y) => { const n = z.col; return (n + 1) * ZW - 236 + (BENDS[z.id]?.(y) || 0) + (noise(y * .004 + n * 30, 3) - .5) * 300 + (noise(y * .02, 9 + n) - .5) * 70; };
// the zone at x in row r (side.a), and near a border also the one east of it (side.b) with its share
function side(r, x, y) {
  const c = clamp(Math.floor((x + 236) / ZW), 0, COLS - 1), u = x + 236 - c * ZW; side.a = zoneAt(c, r); side.b = null; const n = c && u < ZW / 2 ? c - 1 : c; if (n === COLS - 1) return 0;
  const A = zoneAt(n, r), B = zoneAt(n + 1, r); if (!A || !B) { side.a = A || B; return 0; }
  const d = (n + 1) * ZW - 236 - x; if (d > HALF + 190 || d < -HALF - 190 - MOST) return 0;
  const w = half(A, y), k = smooth01(-w, w, x - border(A, y)); if (k >= 1) { side.a = B; return 0; } side.a = A; if (k > 0) side.b = B; return k;
}
// ---------------------------------------------------------------- borders between rows
// The border lies near y = 800 of the southern row. Where the zone north of it does not exist yet, the southern one keeps its sky.
// the pattern of a border counts rows from the south, so a new northern row does not move the borders that are there already
const VMID = 800, VHALF = 240, rise = (x, y, r) => smooth01(VHALF, -VHALF, y - r * ZH - VMID - (noise(x * .004 + 60, r + 2 - ROWS) - .5) * 150 - (noise(x * .02, 11 + r - ROWS) - .5) * 40);
// The western end of a zone that has no neighbour there yet: in its south the land falls back in a long slope to the horizon of the southern neighbour
const HORIZON = 1010, coast = (z, y) => { const e = z.oy + ZH + HORIZON; return z.ox - 40 - (zoneAt(z.col - 1, z.row + 1) ? 540 : 0) * smooth01(e - 430, e, y) + (noise(y * .012, 5) - .5) * 26 * smooth01(e, e - 60, y); };
// the same at the eastern end of a zone that has no eastern neighbour there yet
const coastE = (z, y) => { const e = z.oy + ZH + HORIZON; return z.ox + ZW + 40 + (zoneAt(z.col + 1, z.row + 1) ? 540 : 0) * smooth01(e - 430, e, y) + (noise(y * .012, 6) - .5) * 26 * smooth01(e, e - 60, y); };
const onLand = (z, x, y) => (z.west || !z.col || x > coast(z, y)) && (z.east || z.col === COLS - 1 || x < coastE(z, y));
// ---------------------------------------------------------------- mixing
// Which zones meet at a point, and how much each of them counts. near: up to four zones (north-south first), share: what each counts, lots: how many.
// free: the land goes on to the north, although the zone itself would end here. Returns false where there is only sky
const near = [null, null, null, null], share = [0, 0, 0, 0]; // The Place of Verdicts lies where Stochapolis meets the forest: there the ground belongs to the city alone
const CITY = ZONES.find(z => z.id === 'stocha'), whole = (x, y) => { if (!CITY || Math.abs(y - CITY.oy - 4480) > 340) return 0; const E = Math.hypot((x - CITY.ox - 3900) / 310, (y - CITY.oy - 4480) / 190); return E < 1.75 ? smooth01(1.75, 1.3, E) : 0; };
// rooms inside houses lie south of everything, beyond the sea (INNER in land-outpost.js); all of that belongs to the first zone, the Outpost
const INNY = 13312, indoors = y => y >= INNY;
let lots = 0, free = false, kSouth = 0, kNorth = 0, kUp = 0, first = 0;
function meet(x, y) {
  if (y >= INNY) { near[0] = ZONES[0]; share[0] = 1; lots = first = 1; free = false; kUp = kNorth = kSouth = 0; return true; }
  let r = clamp(Math.round((y - VMID) / ZH), 1, Math.max(1, ROWS - 1)), d = y - r * ZH - VMID; lots = 0; free = false; kUp = kNorth = kSouth = first = 0; if (ROWS === 1) { r = 0; d = 1e9; } else if (d < -430) { r--; d = 1e9; if (r) d = y - r * ZH - VMID; }
  let N = null, NB = null, up = 0;
  if (r && d < 430) { kNorth = side(r - 1, x, y - (r - 1) * ZH); N = side.a; NB = side.b; if (N && !NB && !onLand(N, x, y)) N = null; if (N) { free = true; up = Math.max(rise(x, y, r), whole(x, y)); } }
  if (up < 1) { kSouth = side(r, x, y - r * ZH); const a = side.a, b = side.b; if (r && !N && y - r * ZH < 560) return false; /* the camera never goes there */ if (!a) { if (!N) return false; up = 1; } else {
    // a zone without a western neighbour gives way there to the end of the zone north-west of it
    if (N && !b && a.col && !a.west) up = Math.max(up, smooth01(a.ox - 40, a.ox - 340, x)); if (N && !b && a.col < COLS - 1 && !a.east) up = Math.max(up, smooth01(a.ox + ZW + 40, a.ox + ZW + 340, x)); if (!free && a.north !== b?.north && y - r * ZH < HORIZON + 0 && (a.north || b?.north)) return false; if (!b && !free && !onLand(a, x, y)) return false; near[0] = a; share[0] = (1 - kSouth) * (1 - up); lots = 1; if (b) { near[1] = b; share[1] = kSouth * (1 - up); lots = 2; } } }
  first = lots; kUp = up; if (up > 0) { near[lots] = N; share[lots++] = (1 - kNorth) * up; if (NB) { near[lots] = NB; share[lots++] = kNorth * up; } } return true;
}
// inside a mixed strip every spot still belongs to one zone: patches first, single pixels at the very end
const patch = (x, y, k) => k + 4 * k * (1 - k) * ((noise(x * .011, y * .015 + 40) - .5) * .9 + (noise(x * .06, y * .08) - .5) * .4) + (bay(x, y) - .5) * .1 > .5;
const pickOne = (x, y) => { if (lots === 1) return 0; const n = first === lots ? false : first === 0 ? true : patch(x, y, kUp), i = n ? first : 0, two = n ? lots - first === 2 : first === 2, z = near[i]; return two && patch(x, y - z.oy, n ? kNorth : kSouth) ? i + 1 : i; };
const owner = (x, y) => meet(x, y) ? near[pickOne(x, y)].n : -1;
// a zone with a horizon of its own shows its land as in a mirror behind it, where the land goes on beside it
const yIn = (z, y) => z.row === 0 && y < HORIZON + 50 ? 2 * (HORIZON + 50) - y : free && !z.north && z.row === near[0].row && first ? HORIZON + 50 + Math.abs(y - z.oy - HORIZON - 50) : y - z.oy;
function landAt(x, y) {
  if (!meet(x, y)) { landAt.m = 1; return 0; }
  if (lots === 1) { const z = near[0], h = z.L.heightAt(x - z.ox, yIn(z, y)); landAt.m = z.n << 5 | z.L.heightAt.m; return h; }
  const o = pickOne(x, y); let h = 0, m = 0; for (let i = 0; i < lots; i++) { const z = near[i]; h += share[i] * z.L.heightAt(x - z.ox, yIn(z, y)); if (i === o) m = z.n << 5 | z.L.heightAt.m; } landAt.m = m; return h;
}
// ---------------------------------------------------------------- colouring
function landPaint(x, y, row, face, slope, h, m, dx, dy) {
  if (!meet(x, y)) { out.e = 0; return 0; } let z = ZONES[m >> 5]; const ask = (z, face, m) => { const v = yIn(z, y), c = z.L.paint(x - z.ox, v, row - y + v, face, slope, h, m, dx, dy); if (out.d) out.d += y - v; return c; }; out.d = 0;
  if (lots === 1) return ask(z, face, m & 31);
  // a cliff that fades out in the strip keeps the rock of the zone it comes from, even where the other zone's grass lies on top
  if (face) { const drop = q => { const v = yIn(q, y); return Math.abs(q.L.heightAt(x - q.ox, v) - q.L.heightAt(x - q.ox, v + 4)); }; let best = drop(z) + 6, q = null; for (let i = 0; i < lots; i++) if (near[i] !== z) { const d = drop(near[i]); if (d > best) { best = d; q = near[i]; } } if (q) { q.L.heightAt(x - q.ox, yIn(q, y)); return ask(q, face, q.L.heightAt.m); } }
  const c = ask(z, face, m & 31); if (!c || face || m & 31 || out.e) return c;
  let o = null, a = 0, b = 0; for (let i = 0; i < lots; i++) if (near[i] === z) a = share[i]; else if (share[i] > b) { b = share[i]; o = near[i]; } if (!o) return c;
  const t = Math.floor(Math.min(.5, b / (a + b), a / (a + b)) * 9 + bay(x, y)) / 9 * .85; if (t <= 0) return c; const q = ask(o, false, 0); out.e = 0; return q ? mixc(c, q, t) : c;
}
const MOVES = { has: m => (m & 31) === 31 || ZONES[m >> 5].L.MOVES.has(m & 31) };
// in the middle of a zone, far from every border, there is no need to ask who owns a spot (this runs for every moving point of every picture)
const middle = (x, y) => { const c = x / ZW | 0, r = (y - 1300) / ZH | 0, u = x - c * ZW, v = y - 1300 - r * ZH; return y > 1300 && u > 700 && u < 5300 && v < 2900 ? GRID[r * COLS + c] : null; };
// near a border the answer is remembered, one place in memory for every spot in view
const OWN = new Int8Array(1 << 20), OWNK = new Int32Array(1 << 20).fill(-1); function ownerOf(x, y) { const k = y * 32768 + x, i = (y & 1023) << 10 | x & 1023; if (OWNK[i] === k) return OWN[i]; OWNK[i] = k; return OWN[i] = owner(x, y); }
function landMoving(x, y, t, row) { const q = middle(x, y); if (q) { const v = q.L.moving(x - q.ox, y - q.oy, t, row - q.oy); landMoving.k = q.L.moving.k; return v; } const n = ownerOf(x, y); if (n < 0) return 0; const z = ZONES[n], v = z.L.moving(x - z.ox, y - z.oy, t, row - z.oy); landMoving.k = z.L.moving.k; return v; }
const rot = (x, y) => { const n = owner(x, y); if (n < 0) return 0; const z = ZONES[n]; return z.L.rot(x - z.ox, y - z.oy); };
function tallest(X0, R0) { if (R0 > INNY - 300) return 240; let t = 200; for (const z of ZONES) if (X0 + CS > z.ox - 800 && X0 < z.ox + ZW + 300 && R0 > z.oy - 700 && R0 < z.oy + 5000) t = Math.max(t, z.L.tallest(X0 - z.ox, R0 - z.oy)); return t; }
// ---------------------------------------------------------------- where you can walk
// land that lies deep below the sea is seen further south than it is (pit9 in land-peaks.js)
function sunk(X0, R0) { let t = 0; for (const z of ZONES) if (z.L.pit9) t = Math.max(t, z.L.pit9(X0 - z.ox, R0 - z.oy)); return t; }
function landSolid(x, y) {
  if (y >= INNY) return ZONES[0].L.solid(x, y - ZONES[0].oy);
  if (!meet(x, y)) return true; const z = near[0];
  // places where the next zone to the south is still missing
  const R = Math.floor((y - 580) / ZH); if (R >= 0 && R < ROWS && !zoneAt(clamp(Math.floor((x - 18) / ZW), 0, COLS - 1), R)) return true;
  // the horizon, and the slope at the open western end of a zone
  for (const q of ZONES) if (q.col && !q.west && q.south && x > q.ox - 900 && x < q.ox + 60 && y < q.oy + ZH + 1072 && y > q.oy + ZH + 300 && x < coast(q, y) + 26) return true;
  for (const q of ZONES) if (q.col < COLS - 1 && !q.east && q.south && x > q.ox + ZW - 60 && x < q.ox + ZW + 900 && y < q.oy + ZH + 1072 && y > q.oy + ZH + 300 && x > coastE(q, y) - 26) return true;
  // beyond the old edges (coast.js) only steep ground and barred ground stop the hero
  if (lots === 1 && x > 18 && x < WW - 18 && y < LANDEND - 40 && y > 1075) return z.L.solid(x - z.ox, y - z.oy);
  const h = yOf(x, y), m = heightAt.m; if ((m & 31) !== 31 && ZONES[m >> 5].L.barred(m & 31, h)) return true;
  return Math.max(Math.abs(yOf(x + 3, y) - h), Math.abs(yOf(x - 3, y) - h), Math.abs(yOf(x, y + 3) - h), Math.abs(yOf(x, y - 3) - h)) > 5;
}
