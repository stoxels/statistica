// ================================================================ The World of Statistica: what stands and lives in all zones together
// Every zone (things-NAME.js) furnishes itself in its own frame, ZT; here its things are moved to their place in the large land.
const all = f => ZT.flatMap(z => f(z)), moved = z => ([x, y, ...r]) => [x + z.ox, y + z.oy, ...r];
const AREAS = all(z => z.AREAS.map(a => ({ ...a, x: a.x + z.ox, y: a.y + z.oy, visit: moved(z)(a.visit), ...(a.trail && { trail: a.trail.map(moved(z)) }) }))), LOOK = all(z => z.LOOK.map(moved(z))).map(q => q[2] === 7000 ? [q[0], 700, 7000, 300, 640, 1] : q), START = moved(ZT[0])(ZT[0].START), SKY = ZT[0].SKY;
const FIRES = all(z => z.FIRES.map(f => ({ ...f, x: f.x + z.ox, y: f.y + z.oy }))), GATES = all(z => z.GATES.map(g => ({ ...g, x: g.x + z.ox, y: g.y + z.oy, arrive: moved(z)(g.arrive) })));
// doors of houses: the spot in front of the house, and the spot inside behind the door
const DOORS = all(z => z.DOORS.map(d => ({ ...d, x: d.x + z.ox, y: d.y + z.oy, ix: d.ix + z.ox, iy: d.iy + z.oy })));
// A zone is furnished when the hero comes near or something in it is asked for; that way the page starts fast, however many zones there are
const READY = new Set(), toDraw = [], soon = [], held = [], furnish = () => {};
function ready(z) { if (READY.has(z)) return; READY.add(z); z.furnish(); for (const k in z.SPR) SPR[z.id + ' ' + k] = z.SPR[k]; stones.push(...z.stones.map(([n, x, y]) => [n, x + z.ox, y + z.oy])); z.PICS.forEach((p, i) => { p.at = [z.n, i]; if (!p.skip) toDraw.push(p); }); }
function nearZones() { for (const z of ZT) if (!READY.has(z) && hero.x > z.ox - 2600 && hero.x < z.ox + ZW + 2600 && hero.y > z.oy - 1500 && hero.y < z.oy + ZH + 2600) return ready(z); }
// for the map: the zone the hero is in, and whether it is furnished
const zoneHere = () => { const n = owner(Math.round(hero.x), Math.round(hero.y)); return n < 0 ? (zoneAt(clamp(Math.floor(hero.x / ZW), 0, COLS - 1), clamp(Math.floor((hero.y - 800) / ZH), 0, ROWS - 1)) || ZONES[0]).n : n; }, zoneReady = n => { ready(ZT[n]); return true; };
// The background helpers draw the pictures: they build the zones once more for themselves, so a zone and a number are enough to say which one
const helperCode = () => `\nconst drawPic = (n, i) => { self.ZT ||= (0, eval)(${JSON.stringify($('zones').textContent + '\nZT')}); const z = ZT[n]; if (!z.ready) { z.ready = 1; z.furnish(); } const { w, h, ax, ay, px, em } = z.PICS[i].o; return { w, h, ax, ay, px: px.slice(), em: em.slice() }; };\n`;
function nextPic(urgent) { const l = urgent ? soon : toDraw; while (l.length) { const p = l.shift(); if (p.done || p.sent) continue; p.sent = true; return ['pic', ...p.at]; } return null; }
// true: the picture is not there yet, but on its way
function askPic(p) { if (!pool.length) return false; if (!p.sent) soon.push(p); return true; }
function gotPic(n, i, r) { ZT[n].PICS[i].take(r); for (const a of held.splice(0)) landed(...a); }
// a finished square of land waits until everything that throws a shadow on it is drawn; without helpers it is drawn on the spot
function unfinished(cx, cy, r) {
  if (!pool.length) return false; let wait = false;
  for (let j = cy - 1; j <= cy + 2; j++) for (let i = Math.max(LX, cx - 1); i <= Math.min(HX + LX - 1, cx + 1); i++) for (const { s } of cell(i, j).e) if (s.job && !s.job.done) wait = askPic(s.job);
  if (wait) held.push([cx, cy, r]), busy.add(cy * HX + cx); return wait;
}
// A square takes its things from the zone it lies in; near a border from both, each on its own patches of ground
function cell(cx, cy) {
  const c = raw(cx, cy); if (c.done) return c; c.done = 1;
  if (indoors(cy * CS)) { const z = ZT[0]; ready(z); const q = z.cell(cx - z.ox / CS, cy - z.oy / CS); for (const e of q.e) c.e.push({ ...e, x: e.x + z.ox, y: e.y + z.oy }); for (const l of q.l) c.l.push(moved(z)(l)); return c; }
  for (const z of ZT) {
    const g = ZONES[z.n], a = cx - z.ox / CS, b = cy - z.oy / CS; if (a < -3 || a > 27 || b < 0 || b > (g.south ? 20 : 18)) continue; const edge = a < 3 && z.ox > 0 || a > 21 && (g.east || g.col < COLS - 1) || b < 6 && (g.north || g.west?.north || g.east?.north) || b > 14 && g.south; if (edge && ![0, 1, 2, 3, 4].some(j => [0, 1, 2, 3, 4].some(i => owner(cx * CS + i * 64, cy * CS + j * 64) === z.n))) continue;
    ready(z); const q = z.cell(a, b), here = (x, y) => !edge || owner(x, y) === z.n, lift = (x, y) => edge ? yOf(x, y) - z.yOf(x - z.ox, y - z.oy) : 0;
    for (const e of q.e) { const x = e.x + z.ox, y = e.y + z.oy; if (here(x, y)) c.e.push({ ...e, x, y, z: e.z + lift(x, y) }); }
    for (const t of q.t) { const x = t.x + z.ox, y = t.y + z.oy; if (here(x, y)) c.t.push({ ...t, x, y, z: t.z + lift(x, y), g: z.K.grass }); }
    for (const l of q.l) c.l.push(moved(z)(l)); for (const m of q.m) if (here(m.x + z.ox, m.y + z.oy) && !solid(m.x + z.ox, m.y + z.oy)) c.m.push({ ...m, x: m.x + z.ox, hx: m.hx + z.ox, y: m.y + z.oy, hy: m.hy + z.oy });
  }
  if (cx < 0 || cx >= WW / CS || cy < 5 || (cy + 1) * CS > LANDEND) { const dry = o => inland(o.x, o.y) || shoreAt(o.x, o.y) > 22 || ownSea; c.t = c.t.filter(dry); c.e = c.e.filter(dry); shoreCell(c); } c.t.sort((a, b) => a.y - b.y); return c;
}
// On the strip between the old edge and the coast grows what grows just inside of it: plants and rocks, as in a mirror
const WILD9 = /^(tree|oak|pine|fir|dead|fern|agave|bush|rock|boul|cry|aca|mound|bones|shr|pale|weed|dry|old[TSN]|spl|gno)\d*$/, wild9 = new Map();
function isWild(s) { let v = wild9.get(s); if (v === undefined) { v = false; for (const z of ZT) if (READY.has(z)) for (const k in z.SPR) if (z.SPR[k] === s) v = WILD9.test(k); wild9.set(s, v); } return v; }
// bare: around some guardians nothing grows
const bare9 = (x, y) => AREAS.some(A => A.bare && within(A, { x, y }) < A.bare);
function shoreCell(c) {
  // bollards along the quay of the city
  const city = ZT[CITY.n]; if (c.cy === 3 && READY.has(city) && city.SPR.bol) for (let x = Math.ceil(c.cx * CS / 92) * 92; x < (c.cx + 1) * CS; x += 92) if (x > CITYX + 260 && x < CITYX + 6000) { const y = Math.round(CN9[x + MX]) + 17; if ((y / CS | 0) === 3) c.e.push({ s: city.SPR.bol, x, y, z: yOf(x, y), rad: 6, ph: 0 }); }
  const lawn = c.t.length > 0, X0 = c.cx * CS, Y0 = c.cy * CS, N = 1085, S = LANDEND - 30;
  for (const my of Y0 < N ? [2 * N, 0] : Y0 + CS > S ? [2 * S, 0] : [0]) for (const mx of X0 < 0 ? [40] : X0 >= WW ? [2 * WW - 40] : [0]) { if (!mx && !my) continue;
    const x0 = mx ? mx - X0 - CS : X0, y0 = my ? my - Y0 - CS : Y0, to = o => { if (ih(o.x + 3, o.y) < .3) return null; const x = Math.round((mx ? mx - o.x : o.x) + (ih(o.x, o.y) - .5) * 150), y = Math.round((my ? my - o.y : o.y) + (ih(o.y, o.x) - .5) * 110); return Math.floor(x / CS) === c.cx && Math.floor(y / CS) === c.cy && (!mx || x < 20 || x > WW - 20) && (my ? y < N || y > S : y >= N && y <= S) ? [x, y] : null; };
    for (let j = Math.floor((y0 - 60) / CS); j * CS < y0 + CS + 60; j++) for (let i = Math.floor((x0 - 80) / CS); i * CS < x0 + CS + 80; i++) { if (i < 0 || i >= WW / CS || j < 0 || i === c.cx && j === c.cy) continue; const q = cell(i, j);
      for (const e of [...q.e]) { const p = !e.top && !e.say && !e.far9 && to(e); if (p && isWild(e.s) && !bare9(...p) && shoreAt(...p) > 26 && shoreAt(p[0], p[1] + 14) > 16 && !ownSea && !solid(...p)) c.e.push({ ...e, x: p[0], y: p[1], z: yOf(...p), ph: p[0] * .3, far9: 1 }); }
      if (!lawn) for (const t of [...q.t]) { const p = !t.far9 && to(t); if (p && !bare9(...p) && shoreAt(...p) > 40 + 60 * beach(...p) && !ownSea && !solid(...p)) c.t.push({ ...t, x: p[0], y: p[1], z: yOf(...p), far9: 1 }); } } }
}
// ---------------------------------------------------------------- light and sky change slowly from zone to zone
const mixT = (a, b, k) => Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], k)) : lerp(a, b, k);
const mixL = (a, b, k) => k <= 0 || !b ? a : k >= 1 || !a ? b : Object.fromEntries(Object.keys(a).map(q => [q, mixT(a[q], b[q], k)]));
const rowLight = (r, t) => { const u = hero.x / ZW, n = clamp(Math.floor(u - .5), 0, COLS - 1), a = zoneAt(n, r), b = zoneAt(n + 1, r); return mixL(a && ZT[a.n].TIME[t], b && ZT[b.n].TIME[t], b ? smooth01(.28, .64, u - .5 - n) : 0); };
// how much of a row there is at the hero: 0 where its zone is missing
const rowShare = r => { const u = hero.x / ZW, n = clamp(Math.floor(u - .5), 0, COLS - 1), a = zoneAt(n, r), b = zoneAt(n + 1, r), k = b || n + 1 < COLS ? smooth01(.28, .64, u - .5 - n) : 0; return (a ? 1 - k : 0) + (b ? k : 0); };
const lightOf = t => { const v = (hero.y - 800) / ZH, r = clamp(Math.round(v), 1, Math.max(1, ROWS - 1)); if (ROWS === 1) return rowLight(0, t); const q = smooth01(.13, -.13, v - r), n = q * rowShare(r - 1), s = (1 - q) * rowShare(r); return mixL(rowLight(r, t), rowLight(r - 1, t), n + s ? n / (n + s) : q); };
const TIME = { get day() { return lightOf('day'); }, get dusk() { return lightOf('dusk'); }, get night() { return lightOf('night'); } };
const inView = z => camX + W > z.ox - 800 && camX < z.ox + ZW + 400 && camY + H > z.oy + 200 && camY < z.oy + 5300, skyB = new Uint32Array((W >> 1) * (H >> 1));
function sky() {
  const w = W >> 1, h = H >> 1, l = ZT.filter(z => inView(z) && camY - z.oy < 1200 && camY - z.oy > -900); if (!l.length) return; for (const z of l) { z.sync(); z.sky(); } if (l.length === 1) return void skyB.set(l[0].skyB);
  const e = l[1].ox - 236; for (let i = 0; i < w; i++) { const k = smooth01(-420, 420, i * 2 + camX - e); for (let j = 0; j < h; j++) { const q = j * w + i; skyB[q] = k <= 0 ? l[0].skyB[q] || l[1].skyB[q] : k >= 1 ? l[1].skyB[q] || l[0].skyB[q] : mixc(l[0].skyB[q] || l[1].skyB[q], l[1].skyB[q] || l[0].skyB[q], Math.floor(k * 10 + bay(i, j)) / 10); } }
}
function extras(live) { for (const z of ZT) if (indoors(hero.y) ? !z.n : inView(z)) { ready(z); z.sync(); const own = { push: (...l) => { for (const o of l) { o.y += z.oy; live.push(o); } } }; z.extras(own); z.drawStoxels(own); } }
const drawStoxels = () => {}, drawChalk = () => {};
// moving water: where the whole picture lies in the middle of one zone, that zone is asked directly, which is much faster
const mover = () => { const a = middle(camX, camY), b = a && middle(camX + W, camY + H + 330); return a && a === b ? { f: a.L.moving, x: a.ox, y: a.oy } : { f: moving, x: 0, y: 0 }; };
// a zone with a high mountain wants things looked for further away (REACH), and the view tilted down at its cliffs (BELOW)
const BELOW = all(z => z.BELOW.map(moved(z))), REACH = () => { for (const z of ZT) if (z.REACH && camX + W > z.ox - 200 && camX < z.ox + ZW + 200 && camY > z.oy - 500 && camY < z.oy + 4000) return [clamp(z.oy + 1720 - camY - H, z.REACH[0], 1250), z.REACH[1], lowHere()]; return [330, 0, lowHere()]; };
// how much further north things are looked for, because the land here lies deep (sunk in joined-land.js)
const lowHere = () => Math.max(sunk(camX, camY), sunk(camX + W / 2, camY), sunk(camX + W, camY), sunk(camX + W / 2, camY + H));
// ---------------------------------------------------------------- the camera at the ends of the land
// There is sea on all sides (coast.js); openSky: 0 where the land goes on to the north
const leftEdge = () => -MX, rightEdge = () => WW + MX - W, bottomEdge = () => indoors(hero.y) ? 1e9 : WH - H - 34;
const northOf = () => { const r = clamp(Math.floor((hero.y - 500) / ZH), 0, ROWS - 1), c = clamp(Math.floor(hero.x / ZW), 0, COLS - 1); let k = 0; if (r && !zoneAt(c, r) && zoneAt(c, r - 1)) return [r - 1, 0]; /* still in the zone above */ for (const z of ZONES) if (z.row === r && z.north) k = Math.max(k, smooth01(z.ox - 900, z.ox - 100, hero.x) * (z.east && !z.east.north ? smooth01(z.ox + ZW + 700, z.ox + ZW, hero.x) : 1)); return [r, k]; };
const topEdge = () => 150, openSky = () => 1 - northOf()[1];
