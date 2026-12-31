// ---------------------------------------------------------------- the Entanglers: one in every world, for travelling fast
// An Entangler is a round plate of dark stone with a ball of light above it: the Bloch ball, the usual picture of a quantum bit. Its needle shows the state.
// Whoever steps onto a sleeping one wakes it and is linked with it. Between linked ones the hero can travel: on the way out the hero is spread over a wave,
// in many places at once and nowhere for sure; at the other end the wave collapses, and the hero is in one place again.
// Where they stand, measured in the frame of their own world. page: a world with a page of its own
const RELAY9 = {
  outpost: { x: 3560, y: 3290 }, peaks: { x: 1926, y: 2750 }, den: { x: 3148, y: 2040, page: 'distribution-den.html' }, savanna: { x: 6150, y: 3230 }, vortex: { x: 2040, y: 3030, page: 'vortex-of-possibilities.html' }, rift: { x: 4830, y: 2300 }, forest: { x: 3510, y: 2980 },
  stocha: { x: 3520, y: 3830 }, hinter: { x: 5758, y: 3980 }, delta: { x: 5640, y: 2085 }, plains: { x: 1358, y: 2300 }, void: { x: 1500, y: 4130, page: 'null-hypothesis-void.html' }, bay: { x: 5738, y: 2120 }, plateau: { x: 6046, y: 3760 }, nexus: { x: 3078, y: 2880 },
};
const RELAYS = Object.entries(RELAY9).flatMap(([id, q]) => { const z = typeof ZT === 'undefined' ? null : ZT.find(z => z.id === id); return q.page ? q.page === PAGE ? [{ id, x: q.x, y: q.y }] : [] : z ? [{ id, x: q.x + z.ox, y: q.y + z.oy }] : []; });
// linked ones stay linked, also after closing the page. The way to another page carries the list along, for browsers that keep the memory of every page apart
const LINKED = new Set(), link9 = l => { for (const id of l) if (Object.hasOwn(RELAY9, id)) LINKED.add(id); }, keepLinks = () => keep9('statistica-relays', [...LINKED].join()), linksOut = () => [...LINKED].join();
try { link9((localStorage.getItem('statistica-relays') || '').split(',')); } catch { /* only for this visit */ }
for (const R of RELAYS) R.lit = LINKED.has(R.id) ? 1 : 0;
// ---------------------------------------------------------------- the ground around it stays free, only the four prongs stand in the way
const PRONG9 = [[-42, -19], [42, -19], [-42, 19], [42, 19]], patchR = new Map(); for (const R of RELAYS) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const k = (Math.floor(R.x / CS) + i) + ',' + ((R.y / CS | 0) + j); patchR.set(k, [...patchR.get(k) || [], R]); }
const cellR = cell; cell = (i, j) => {
  const c = cellR(i, j), l = patchR.get(i + ',' + j); if (!l) return c; const clear = R => o => o.relay || o.say || Math.hypot(o.x - R.x, (o.y - R.y) * 1.3) > 80;
  for (const R of l) { if (!c.e.every(clear(R))) c.e = c.e.filter(clear(R)); if (!c.t.every(clear(R))) c.t = c.t.filter(clear(R)); c.l = c.l.filter(o => Math.hypot(o[0] - R.x, (o[1] - R.y) * 1.3) > 80); if (!R.set) { R.set = true; for (const [a, b] of PRONG9) home(R.x + a, R.y + b).e.push({ s: GHOST, x: R.x + a, y: R.y + b, z: 0, rad: 7, ph: 0, relay: 1 }); } } return c;
};
// ---------------------------------------------------------------- pictures: plate and prong, each asleep and awake
const QR = { stone: R('#10141f #1e2536 #323d56 #4c5a78 #7484a4 #a4b2cc'), brass: R('#3c2410 #7a4c1c #b87c2c #ecb84c #ffe49c'), dull: R('#231f22 #3e3738 #5c5250 #7c706a #9c9088'), light: R('#143a7c #2a78d8 #6cc4ff #c8f0ff #ffffff'), grey: R('#2c3038 #444a54 #646c78 #8c949e #b0b6be'), needle: R('#b86a10 #ffb030 #ffe890') };
const plate9 = on => memo('plate' + on, () => render(156, 92, 78, 48, [cone(0, 2.2, 36, 35, 1, QR.stone, { tx: (x, y, z) => (noise(x * .3 + 5, z * .3 + y) - .5) * .4 }), cone(1.6, 4.2, 32.5, 31.5, .8, QR.stone, { tx: (x, y, z) => (noise(x * .22, z * .22 + 8) - .5) * .3, p: (x, y, z, nx, ny) => {
  if (ny < .6) return null; const d = Math.hypot(x, z), a = Math.atan2(z, x) / TAU, t = a * 24 - Math.round(a * 24), big = Math.round(a * 24) % 6 === 0, g = i => on ? { glow: QR.light.slice(i, i + 1) } : QR.stone.slice(0, 2);
  // a dial like the unit circle: 24 marks, two axes, and a ring in the middle to stand on
  if (Math.abs(d - 30) < .9) return on ? QR.brass.slice(1) : QR.dull; if (d > (big ? 22.5 : 25.5) && d < 28 && Math.abs(t) * d * TAU / 24 < (big ? .95 : .6)) return g(big ? 3 : 2); if (Math.abs(d - 15) < .85) return g(2); if (Math.abs(d - 11.6) < .5) return on ? QR.brass.slice(1) : QR.dull; if (d < 22 && d > 16 && (Math.abs(x) < .5 || Math.abs(z) < .5)) return g(1); if (d < 3 && d > 1.6) return g(2);
  return on || noise(x * .12 + 9, z * .12) < .58 ? null : QR.dull; } })], { yaw: .5, pitch: .5, zoom: 1.5 }));
const prong9 = (side, on) => memo('prong' + side + on, () => render(40, 62, 20, 54, [box(0, 2, 0, 4.4, 2.4, 4.4, QR.stone, { rd: .6 }), limb(V(0, 3, 0), V(side * 3.4, 13, 0), 2.4, 1.9, on ? QR.brass : QR.dull), limb(V(side * 3.4, 13, 0), V(-side * 1, 24, 0), 1.9, 1.1, on ? QR.brass : QR.dull), ball(-side * 1.4, 26.4, 0, [2, 3, 2], on ? QR.light.slice(1) : QR.grey, on ? { e: 1 } : {})], { yaw: 0, pitch: .4, zoom: 1.5 }));
// ---------------------------------------------------------------- the ball. half: -1 only its far side, 1 only the near side (the hero can stand inside)
// turn: how far it is turned; th, ph: where the needle points (th 0: straight up); lit: 0 asleep, 1 awake
const KET9 = { '|': [2, 2, 2, 2, 2], '0': [7, 5, 5, 5, 7], '1': [2, 6, 2, 2, 7], '>': [4, 2, 1, 2, 4] };
function dotR(a, b, c, y, e = 1) { a = Math.round(a); b = Math.round(b); if (a >= 0 && b >= 0 && a < W && b < H && !(wD[b * W + a] > y + 12)) px(a, b, c, e, 255); }
function drawBall(X, Y, r, half, turn, th, ph, lit, y) {
  if (r < 1) return; const C = i => mixc(QR.grey[Math.max(0, i - 1)], QR.light[i], lit), e = lit > .4 ? 1 : 0, put = (a, b, c, col, big) => { const d = c * .92 + b * .39; if (d * half < 0) return; const u = X + a * r, v = Y - b * r * .92 + c * r * .39; dotR(u, v, col(d), y, e); if (big) { dotR(u + 1, v, col(d), y, e); dotR(u, v + 1, col(d), y, e); dotR(u + 1, v + 1, col(d), y, e); } };
  const n = Math.ceil(r * 5), shade9 = d => C(d > .5 ? 3 : d > 0 ? 2 : 1); for (let i = 0; i < n; i++) { const g = i / n * TAU, c = Math.cos(g), s = Math.sin(g); put(c, 0, s, shade9, half > 0); for (const q of [turn, turn + TAU / 6, turn + TAU / 3]) put(c * Math.cos(q), s, c * Math.sin(q), shade9); if (half > 0) dotR(X + c * r, Y - s * r, C(2), y, e); }
  const a = Math.sin(th) * Math.cos(ph), b = Math.cos(th), c = Math.sin(th) * Math.sin(ph), gold = i => mixc(QR.grey[i + 1], QR.needle[i], lit); for (let i = 0; i <= r; i++) { const k = i / r * .93; put(a * k, b * k, c * k, () => gold(1), true); } if ((c * .92 + b * .39) * half >= 0) for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j < 10) dotR(X + a * r * .93 + i, Y - b * r * .86 + c * r * .36 + j, gold(i + j < -1 ? 2 : 1), y, e);
  // the two states a quantum bit can be found in stand at the poles
  if (half > 0 && lit > .9 && !beam && r > 20 && r < 34) for (const [t, v] of [['|0>', Y - r - 10], ['|1>', Y + r + 5]]) [...t].forEach((q, m) => KET9[q].forEach((row, j) => { for (let i = 0; i < 3; i++) if (row >> 2 - i & 1) dotR(X - 5 + m * 4 + i, v + j, QR.light[3], y); }));
}
// ---------------------------------------------------------------- travelling. beam: { R, way: 'out' or 'in', t, to: id of the other end }
let beam = null; const OUT9 = 2.3, IN9 = 1.9, relayNear = d => fight || inHouse() ? null : RELAYS.find(R => Math.hypot(R.x - hero.x, (R.y - hero.y) * 1.5) < d);
// how far the hero is spread (0: in one place) and how much of them is there at all
const spread9 = () => !beam ? 0 : beam.way === 'out' ? smooth01(.55, 1.8, beam.t) : 1 - smooth01(.3, 1.25, beam.t), there9 = () => beam.way === 'out' ? 1 - smooth01(1.75, 2.15, beam.t) : smooth01(.05, .5, beam.t);
// the land at the other end is drawn ahead: while travelling, and already when the mouse points at a world in the choice
const aheadR = () => beam?.next || (relayFrom && hover?.open ? RELAYS.find(R => R.id === hover.open.id) : null);
function relayGo(id) { const R = relayNear(60); if (!R || R.id === id || !LINKED.has(id) || beam) return; openMap(false); shots.length = 0; hero.act = null; beam = { R, way: 'out', t: 0, to: id, x: hero.x, y: hero.y, next: RELAYS.find(q => q.id === id) }; }
function arriveBy(id) { const R = RELAYS.find(q => q.id === id); if (!R) return; hero.x = R.x; hero.y = R.y; hero.yaw = 0; R.lit = 1; LINKED.add(id); keepLinks(); beam = { R, way: 'in', t: 0, wait: 0, x: R.x, y: R.y }; veil = 1; }
function updateRelays(dt) {
  for (const R of RELAYS) if (LINKED.has(R.id) && R.lit < 1) { R.lit = Math.min(1, R.lit + dt / 1.5); if (R.lit === 1) R.woke = 0; }
  if (!beam) { const R = relayNear(56); if (R && !LINKED.has(R.id)) { LINKED.add(R.id); keepLinks(); lastMini = lastOver = ''; R.pulse = T; const n = $('name'); n.textContent = 'Entangler linked'; n.style.opacity = 1; nameT = 3; burst(R.x, R.y, 30, QR.light.slice(1), 50, 80); } return; }
  const b = beam; keys.clear(); hero.act = null; hero.yaw = 0; b.t += dt;
  if (b.way === 'out') { const k = smooth01(0, .4, b.t); hero.x = lerp(b.x, b.R.x, k); hero.y = lerp(b.y, b.R.y, k); veil = smooth01(OUT9 - .35, OUT9, b.t); if (b.t < OUT9 + .05) return;
    if (b.next) return arriveBy(b.to); if (b.left) return; b.left = true; keepSeen(); $('load').textContent = 'Nowhere for sure...'; $('load').style.display = 'grid'; location.href = (RELAY9[b.to].page || 'index.html') + '#' + [who, main, off, 'relay', b.to, '', linksOut()].join('|'); }
  else { // the picture stays dark until the land at the other end is drawn
    if (b.wait < 6 || stats.miss && b.wait < 900) { b.wait++; b.t = 0; veil = 1; if (b.wait > 12) { $('load').textContent = 'Nowhere for sure...'; $('load').style.display = 'grid'; } return; } $('load').textContent = 'Drawing the land...'; veil = 1 - smooth01(0, .35, b.t); if (b.t >= 1.25 && !b.shown) { b.shown = true; flash = Math.max(flash, .3); b.R.pulse = T; burst(hero.x, hero.y, 24, QR.light.slice(1), 40, 70); } if (b.t > IN9) beam = null; }
}
// one copy of the hero, only as thick as it is likely to be there; the colours turn to light
function ghostR(s, x, y, share, blue) {
  const X0 = Math.round(x) - s.ax - camX, Y0 = Math.round(y - yOf(hero.x, hero.y)) - s.ay - camY; if (share <= .02) return;
  for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { const c = s.px[j * s.w + i], a = X0 + i, b = Y0 + j; if (!c || a < 0 || b < 0 || a >= W || b >= H || bay(a, b) >= share || wD[b * W + a] > y + 12) continue; const v = (c & 255) + (c >> 8 & 255) + (c >> 16 & 255); px(a, b, blue > 0 ? mixc(c, QR.light[v > 480 ? 3 : v > 230 ? 2 : v > 90 ? 1 : 0], blue) : c, 0, 255); }
}
function drawTraveller() {
  const s = pose(gearUp(), 0, 0, 0, 0), k = spread9(), n = there9(), x = hero.x, y = hero.y, X = x - camX, Y = y - yOf(x, y) - camY;
  for (const i of [-3, 3, -2, 2, -1, 1, 0]) { const p = Math.exp(-i * i / 4.5), jit = k * .3 * Math.sin(T * 17 + i * 2.3); ghostR(s, x + i * k * 36, y, n * (i ? k * (p * .8 + jit) : 1 - k * .45 + jit), k * .75); }
  if (k <= .02) return;
  // the wave packet above their heads: the bell curve says how likely the hero is where, the wave inside it runs
  const sig = 10 + k * 60, amp = 46 * Math.sqrt(10 / sig) * 1.5 * Math.min(1, n + .25) * smooth01(0, .15, k); let u = null; for (let i = -170; i <= 170; i++) { const d = Math.exp(-i * i / (2 * sig * sig)), v = d * amp * Math.cos(i * .22 - T * 16); if (d * amp < .7) { u = null; continue; } const b = Y - 72 - v * .8; if (i & 1) { dotR(X + i, Y - 72 - d * amp * .8 - 3, QR.needle[1], y); } const a = u ?? b; for (let q = Math.min(a, b); q <= Math.max(a, b); q++) dotR(X + i, q, QR.light[d > .6 ? 2 : 1], y); u = b; }
}
function drawRelays(live) {
  for (const R of RELAYS) {
    const X = R.x - camX, z = yOf(R.x, R.y), Y = Math.round(R.y - z - camY); if (X < -220 || X > W + 220 || Y < -120 || Y > H + 160) continue; const on = R.lit > .5 ? 1 : 0, busy9 = beam?.R === R, t = busy9 ? beam.t : 0;
    // the ball hangs above the head; for the way out it comes down around the hero, at the other end it rises again
    const down = !busy9 ? 0 : beam.way === 'out' ? smooth01(.05, .5, t) : 1 - smooth01(1.3, IN9, t), wild = busy9 ? spread9() : 0, up = lerp(lerp(40, 88, smooth01(0, 1, R.lit)), 34, down) + (R.lit > .9 ? Math.sin(T * 1.7 + R.x) * 3 * (1 - down) : 0), size = lerp(lerp(17, 25, R.lit), 41, down) * (busy9 && beam.way === 'out' ? 1 - .85 * smooth01(1.85, 2.2, t) : busy9 ? .3 + .7 * smooth01(0, .5, t) : 1);
    if (busy9) R.turn = (R.turn || 0) + .03 + wild * .28; else R.turn = (R.turn || 0) + R.lit * .012; const th = R.lit < 1 ? lerp(Math.PI * .93, .5, smooth01(0, 1, R.lit)) : lerp(.5 + Math.sin(T * .7) * .3, Math.PI / 2, wild), ph = R.lit < .1 ? .6 : T * .8 + wild * R.turn * 3;
    // everything lies on the plate, so it is drawn before the hero
    live.push({ y: R.y - 60, f: () => { const s = plate9(on); s.front = 80; blit(s, R.x, R.y, 0, 240, 0, z); if (on) { const g = Math.floor(T * (busy9 ? 40 : 9)); for (let i = 0; i < 5; i++) { const a = (g + i) / 72 * TAU * (i & 1 ? 1 : 1); dotR(X + Math.cos(a) * 45, Y - 3 + Math.sin(a) * 21, QR.light[4 - (4 - i >> 1)], R.y + 40); } } } });
    for (const [a, b] of PRONG9) live.push({ y: R.y + b, f: () => blit(prong9(Math.sign(a), on), R.x + a, R.y + b, 0, 240, 0, z) });
    if (R.pulse && T - R.pulse < 1.1) { const q = (T - R.pulse) / 1.1; live.push({ y: R.y - 59, f: () => { for (let k = 0; k < 2; k++) for (let i = 0; i < 260; i++) { const a = i / 260 * TAU, r = (q * 190 + 20) * (1 - k * .16); if (bay(i, k) > q) dotR(X + Math.cos(a) * r, Y + Math.sin(a) * r * .48, QR.light[k ? 2 : 3], R.y + 100); } } }); }
    // thin arcs from the prongs to the ball, when it works hard or wakes up
    const hot = Math.max(wild, R.lit > 0 && R.lit < 1 ? 1 : 0, down * .6); if (hot > .05) live.push({ y: R.y + 21, f: () => { const g = Math.floor(T * 16); PRONG9.forEach(([a, b], n) => { if (ih(g, n) > hot) return; let u = X + a - Math.sign(a) * 2, v = Y + b * 1 - 38; for (let k = 1; k <= 6; k++) { const e = k / 6, p = lerp(X + a, X + a * .4 * size / 41, e) + (ih(g + k, n) - .5) * 9, w = lerp(Y + b - 38, Y - up, e) + (ih(g, k * 7 + n) - .5) * 9; for (let i = 0; i <= 8; i++) dotR(lerp(u, p, i / 8), lerp(v, w, i / 8), QR.light[k & 1 ? 3 : 2], R.y + 40); u = p; v = w; } }); } });
    live.push({ y: R.y - 20, f: () => drawBall(X, Y - up, size, -1, R.turn, th, ph, R.lit, R.y + 40) }, { y: R.y + 20.5, f: () => drawBall(X, Y - up, size, 1, R.turn, th, ph, R.lit, R.y + 40) });
    // sparks rise from the plate
    if (R.lit > .9) live.push({ y: R.y + 19, f: () => { for (let i = 0; i < 10; i++) { const q = (T * (.25 + wild) + ih(i, 6)) % 1, a = i * 2.4; dotR(X + Math.cos(a) * 24 * (1 - q * .5), Y - 6 - q * 58 + Math.sin(a) * 11, QR.light[q < .6 ? 3 : 1], R.y + 40); } } });
  }
  if (beam && (beam.way === 'out' ? beam.t > .55 : beam.t < 1.25)) live[0].f = drawTraveller; // the first one is the hero (draw in world.js)
}
const relayLights = () => RELAYS.filter(R => R.lit > .05 && Math.abs(R.x - hero.x) < 900 && Math.abs(R.y - hero.y) < 700).map(R => { const k = R.lit * (1 + (beam?.R === R ? spread9() * .9 : 0) + Math.sin(T * 2) * .05); return [R.x, R.y + 10, 40 + yOf(R.x, R.y), 170, .16 * k, .4 * k, .78 * k]; });
// ---------------------------------------------------------------- words, and the choice where to go
function relaySay() { if (beam) return ''; const R = relayNear(110); if (!R) return ''; if (!LINKED.has(R.id)) return 'An Entangler, asleep. Step onto it to wake it'; if (R.lit < 1 || !relayNear(60)) return R.lit < 1 ? 'The Entangler wakes up. You are linked with it now' : ''; return LINKED.size > 1 ? 'Press E to travel to another Entangler' : 'You are linked with this Entangler. Find a second one, then you can travel between them'; }
function relayKey() { const R = relayNear(60); if (!R || beam || onMap || R.lit < 1 || LINKED.size < 2) return; openMap(true, null); relayFrom = R; paintMap(); tellMap(null); }
$('say').onclick = relayKey;
