// ================================================================ Boss areas: every boss has a place of its own, and the place takes part in the fight
// things-NAME.js lists the areas of a world in AREAS: { boss, play, x, y, a, b (half width and depth), visit: [x, y] }.
//   play = which fight of fights.js is played there. door: 1 = only the way in, the fight itself is in a cave with a page of its own.
// The fight starts when the hero walks in and stops when the hero leaves; then boss and place are as before.
const SQ = 1.25, RED = R('#5a0c14 #a01820 #e83028 #ff7040 #ffd0a0'), FLAME = R('#c03010 #f07820 #ffc040 #fff4b0'), SMOKE = R('#2a2630 #46404c #6a626c #8e8488'), DUSTC = R('#4a4048 #6e6264 #948480 #b8a89c'), STARE = R('#401018 #c02828 #ff6048 #ffe0c0');
const farFrom = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * SQ), within = (A, p) => Math.hypot((p.x - A.x) / A.a, (p.y - A.y) / A.b);
// Guardians that are beaten stay beaten, also after closing the page (kept in this browser). Picking one in the list below the picture brings it back
const AWAKE = new Set(); try { for (const k of JSON.parse(localStorage.getItem('statistica-guardians') || '[]')) AWAKE.add(k); } catch { /* no storage: only for this visit */ }
function keepAwake() { try { localStorage.setItem('statistica-guardians', JSON.stringify([...AWAKE])); } catch { /* the same */ } }
const OFF9 = new Set(); // things of the land that a fight has taken away for the moment (off: their name)
// an event has no boss, only a name of its own (name, and task: what it does for the traveller)
const nameOf = A => A.name || MON.LIST[A.boss.slice(0, -1)][0];
let fight = null, quake = 0, sore = 0, gloom = 1, flash = 0; const kick = { x: 0, y: 0, t: 0 };
const tint = (a, b, k) => { const n = 256 - k; return (255 << 24 | ((a >>> 16 & 255) * n + (b >>> 16 & 255) * k >> 8) << 16 | ((a >>> 8 & 255) * n + (b >>> 8 & 255) * k >> 8) << 8 | (a & 255) * n + (b & 255) * k >> 8) >>> 0; };
// pictures for the fights are drawn once, when somebody first comes near
const own = (k, make) => memo('area ' + k, () => { const s = make(); if (s.job) s.job.skip = true; s.px; return s; });
// ---------------------------------------------------------------- setting up and resetting
function fresh(A) {
  const F = FIGHTS[A.play], k = A.boss, [, , , , , , go, , step] = MON.LIST[k.slice(0, -1)] || [];
  A.m = { k, go, speed: 0, step, x: A.x, y: A.y, hx: A.x, hy: A.y, a: 0, ph: 0, dead: 0, hits: F.hits, hp: F.hits, size: F.size, up: 0, area: A }; A.foes = F.event ? [] : [A.m]; A.props = F.props(A); A.marks = []; A.booms = []; A.lights = []; A.orbs = []; A.over = !!F.guard && AWAKE.has(k); if (A.over) A.foes = A.props = []; A.sky = 0; cellKey = '';
}
const PLAYED = () => AREAS.filter(A => !A.door), nearAreas = () => PLAYED().filter(A => A.m && Math.abs(A.x - hero.x) < 1500 && Math.abs(A.y - hero.y) < 1100), areaMobs = () => nearAreas().flatMap(A => A.foes);
function begin(A) { fight = { A, m: A.m, F: FIGHTS[A.play], t: 0, out: 0, tasks: [], last: false, hearts: FIGHTS[A.play].hearts || 0 }; fight.main = fight.F.main(fight); $('life').style.opacity = 1; $('foe').textContent = nameOf(A); }
function stop(won) { const A = fight.A; $('life').style.opacity = 0; gloom = 1; fight = null; if (!won) return fresh(A); A.over = true; A.orbs = []; A.marks = A.marks.filter(m => m.keep); A.foes = []; cellKey = ''; }
// all hearts gone: the picture goes dark, the hero stands at the way in again and the boss is as before
function lose(f) { const { A } = f; stop(false); A.msg = f.F.rest || 'You need a break, and it falls asleep again. Try once more!'; A.msgT = T + 6; pass = { t: 0, x: A.visit[0], y: A.visit[1], yaw: 4, name: '' }; }
// ---------------------------------------------------------------- steps of a fight are written one after another; wait lets time pass
function* wait(s) { let t = 0; while (t < s) t += yield; }
// runs fn(share from 0 to 1, dt) for s seconds
function* during(s, fn) { let t = 0; while (t < s) { const dt = yield; t += dt; fn(Math.min(1, t / s), dt); } }
const task = g => fight.tasks.push(g), stage = f => { const k = f.m.hp / f.m.hits; return k > .6 ? 1 : k > .3 ? 2 : 3; };
const turnTo = (m, p) => { m.a = Math.atan2(p.x - m.x, p.y - m.y); }, aim = (m, p) => Math.atan2((p.y - m.y) * SQ, p.x - m.x), ahead = (m, g, u) => ({ x: m.x + Math.cos(g) * u, y: m.y + Math.sin(g) * u / SQ });
const drop = (l, o) => { const i = l.indexOf(o); if (i >= 0) l.splice(i, 1); };
// A hit throws the hero back and makes them blink. Only a guardian also takes a heart (hearts); free: this one costs nothing
function hurt(x, y, force = 1) { if (sore > 0) return; sore = 1; hero.act = null; const g = Math.atan2(hero.y - y, hero.x - x || .01); kick.x = Math.cos(g) * 330 * force; kick.y = Math.sin(g) * 260 * force; kick.t = .24; burst(hero.x, hero.y, 18, RED.slice(1), 26, 60); shake(4); if (fight) fight.hurt = (fight.hurt || 0) + 1; if (fight?.hearts && !fight.free && --fight.hearts <= 0) fight.lost = true; }
const shake = n => { quake = Math.max(quake, n); }, quakeX = () => quake > .4 ? Math.round(Math.sin(T * 71) * quake) : 0, quakeY = () => quake > .4 ? Math.round(Math.sin(T * 53 + 1) * quake * .7) : 0;
const propAt = (x, y) => { for (const A of nearAreas()) for (const p of A.props) if (p.rad && Math.hypot(p.x - x, (p.y - y) * 1.7) < p.rad) return p; return null; };
// a hit on the boss or one of its helpers
function hitFoe(m, c, x, y, n) {
  if (!fight && !m.area.over) begin(m.area); if (!fight) return; if (fight.F.struck?.(fight, m, n)) return; if (m !== fight.m) return; if (m.safe || m.up > 8) return burst(x, y, 20, SMOKE, 8, 30);
  wound(fight, n); burst(x, y, 16, c, 24, 45);
}
// weapons also reach what stands in the place, if the fight has a use for it (knock)
function knockProps(reach, sx, sy) { if (!fight?.F.knock) return; for (const p of fight.A.props) { const dx = p.x - hero.x, dy = (p.y - hero.y) * SQ, d = Math.hypot(dx, dy); if (p.rad && d < reach + 14 && (d < 16 || (dx * sx + dy * sy) / d > .2)) fight.F.knock(fight, p); } }
function wound(f, n) {
  if (f.m.safe) return; f.m.hp -= n; f.m.sting = .12; if (f.m.hp > 0) return;
  const m = f.m; for (let i = 0; i < 5; i++) burst(m.x + (Math.random() - .5) * 30, m.y, 8 + i * 12, [dustOf(m.k), FLAME, WHITE][i % 3], 40, 90); shake(6); m.dead = 1e9; f.F.fell?.(f); stop(true);
}
function updateAreas(dt) {
  quake = Math.max(0, quake - dt * 9); sore -= dt; flash = Math.max(0, flash - dt * 1.6);
  if (kick.t > 0) { kick.t -= dt; const x = hero.x + kick.x * dt, y = hero.y + kick.y * dt; if (!blocked(x, hero.y)) hero.x = x; if (!blocked(hero.x, y)) hero.y = y; }
  for (const A of PLAYED()) {
    const far = Math.abs(A.x - hero.x) > 1500 || Math.abs(A.y - hero.y) > 1100; if (far) { if (A.m && fight?.A !== A) A.m = null; continue; } if (!A.m) { fresh(A); FIGHTS[A.play].warm?.(); }
    const E = within(A, hero); if (!fight && !A.over && (FIGHTS[A.play].near ? FIGHTS[A.play].near(A) : E < (A.start || .86))) begin(A); if (A.over && E > 1.5 && !FIGHTS[A.play].guard) fresh(A);
    for (const m of A.foes) if (m.sting > 0) m.sting -= dt; for (const l of [A.booms, A.lights]) for (let i = l.length; i--;) if ((l[i].t += dt) > l[i].l) l.splice(i, 1);
    for (let i = A.marks.length; i--;) { const m = A.marks[i]; m.t = (m.t || 0) + dt; if (m.l && m.t > m.l) A.marks.splice(i, 1); } FIGHTS[A.play].idle?.(A, dt);
  }
  if (task9.length) task9.shift()();
  if (!fight) return; const f = fight; f.t += dt; f.out = (f.F.left ? f.F.left() : within(f.A, hero) > 1.3) ? f.out + dt : 0; if (f.out > .8) return stop(false); if (f.lost) return lose(f);
  if (f.main?.next(dt).done) f.main = f.F.main(f); if (fight !== f) return; for (const g of f.tasks.slice()) { if (g.next(dt).done) drop(f.tasks, g); if (fight !== f) return; }
  f.F.always(f, dt); if (fight !== f) return; if (!f.last && f.m.hp <= f.m.hits * .12) { f.last = true; f.m.hp = Math.ceil(f.m.hits * .12); f.main = f.F.finale(f); }
  $('bar').style.width = f.m.hp / f.m.hits * 100 + '%';
}
// ---------------------------------------------------------------- marks on the ground. Every point of the picture knows which spot of land it shows (wD)
function ground(x0, y0, x1, y1, fn) {
  // on a slope the land under the mark is not equally high everywhere
  const xm = clamp((x0 + x1) / 2, 1, WW - 2), ym = (y0 + y1) / 2, zs = [yOf(xm, ym), yOf(xm, y0), yOf(xm, y1), yOf(clamp(x0, 1, WW - 2), ym), yOf(clamp(x1, 1, WW - 2), ym)], zt = Math.max(zs[0], Math.min(zs[0] + 90, Math.max(...zs))), zb = Math.min(zs[0], Math.max(zs[0] - 90, Math.min(...zs))), a = Math.max(0, Math.floor(x0 - camX)), b = Math.min(W - 1, Math.ceil(x1 - camX)), c = Math.max(0, Math.floor(y0 - zt - camY - 8)), d = Math.min(H - 1, Math.ceil(y1 - zb - camY + 8));
  for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) { const q = j * W + i; if (wG[q] && wL[q] !== 3) fn(i + camX, wD[q], q); }
}
const glowing = (q, c, k, e = 4) => { fb[q] = tint(fb[q], c, k); emi[q] = e; };
const MARK = {
  // a red circle that fills like a clock: when it is full, it happens
  pie({ x, y, r, k = 0, cold }) { const C = cold ? SMOKE : RED, end = k * TAU; ground(x - r, y - r / SQ, x + r, y + r / SQ, (X, Y, q) => { const a = X - x, b = (Y - y) * SQ, d = a * a + b * b; if (d > r * r) return; const e = r - Math.sqrt(d); if (e < 2.4) return glowing(q, C[2], 220, cold ? 0 : 1); const on = (Math.atan2(a, -b) + TAU) % TAU < end; cold ? fb[q] = tint(fb[q], C[0], 60 + 130 * k) : glowing(q, C[on ? 2 : 1], on ? 120 : 62); }); },
  // a straight lane; dash: still searching. ember: burnt ground that glows
  lane({ x, y, g, u0 = 0, len, w, dash, ember, k = 1, thin }) {
    const c = Math.cos(g), s = Math.sin(g), X1 = x + c * len, Y1 = y + s * len / SQ; ground(Math.min(x, X1) - w - 2, Math.min(y, Y1) - w - 2, Math.max(x, X1) + w + 2, Math.max(y, Y1) + w + 2, (X, Y, q) => {
      const a = X - x, b = (Y - y) * SQ, u = a * c + b * s, v = Math.abs(b * c - a * s); if (u < u0 || u > len || v > w) return;
      if (ember) { const n = noise(X * .12, Y * .16) + noise(X * .3, Y * .4) * .4, h = (1 - v / w) * k; if (n * .8 > .22 + h * .42) return; const hot = h * (.7 + .3 * Math.sin(T * 7 + n * 20)); return hot > .5 ? glowing(q, FLAME[hot > .72 ? 1 : 0], 170, 1) : void (fb[q] = tint(fb[q], SMOKE[0], (70 + 80 * h) * k | 0)); }
      if (thin) return ((u - T * 50) % 14 + 14) % 14 < 9 ? glowing(q, RED[2], 150) : 0; if (dash) return w - v < 2 && ((u - T * 70) % 22 + 22) % 22 < 13 ? glowing(q, RED[2], 210, 1) : v < 1.2 && ((u - T * 70) % 22 + 22) % 22 < 13 ? glowing(q, RED[2], 150) : 0; glowing(q, w - v < 2 ? RED[3] : RED[2], w - v < 2 ? 220 : 105, w - v < 2 ? 1 : 4);
    }); },
  // a burnt crater that slowly fades
  scorch({ x, y, r, t = 0, l = 14 }) { const k = clamp((l - t) / 4, 0, 1), hot = clamp(1 - t / 2.2, 0, 1); ground(x - r, y - r / SQ, x + r, y + r / SQ, (X, Y, q) => { const d = Math.hypot(X - x, (Y - y) * SQ) / r + (noise(X * .09, Y * .12) - .5) * .5; if (d > .86) return; if (hot > 0 && d < .5 && noise(X * .2, Y * .26 + 30) > 1 - hot * .5) return glowing(q, FLAME[1], 200, 1); fb[q] = tint(fb[q], SMOKE[0], (d < .55 ? 190 : 110) * k | 0); }); },
  shade({ x, y, r, k = 1 }) { ground(x - r, y - r / SQ, x + r, y + r / SQ, (X, Y, q) => { if (Math.hypot(X - x, (Y - y) * SQ) < r) fb[q] = tint(fb[q], SMOKE[0], 170 * k | 0); }); },
};
function drawMarks() { for (const A of nearAreas()) { FIGHTS[A.play].floor?.(A); for (const m of A.marks) MARK[m.type](m); } }
// ---------------------------------------------------------------- pictures that can be larger, whiter and up in the air
function stamp(s, x, y, up = 0, k = 1, white = 0) {
  if (k === 1 && !white) return blit(s, x, y, 0, 240, Math.round(up)); const z = yOf(x, y), w = Math.round(s.w * k), h = Math.round(s.h * k), X0 = Math.round(x - s.ax * k) - camX, Y0 = Math.round(y - z - up - s.ay * k) - camY;
  for (let j = 0; j < h; j++) { const v = Math.floor(j / k) * s.w; for (let i = 0; i < w; i++) { const q = v + Math.floor(i / k), c = s.px[q], a = X0 + i, b = Y0 + j; if (c && a >= 0 && b >= 0 && a < W && b < H && !(wD[b * W + a] > y + 9)) px(a, b, white ? tint(c, 0xffe8f4ff, white * .8 | 0) : c, white > 90 ? 4 : s.em[q], 240); } }
}
const drawFoe = (s, m) => m.away || m.hide || stamp(s, m.x, m.y, m.up || 0, m.grow || 1, m.sting > 0 ? 150 : m.white || 0);
// a ball of fire that turns into smoke
function drawBoom({ x, y, r, t, l }) {
  const k = t / l, R0 = r * (1 - (1 - Math.min(1, k * 2.4)) ** 3), X = x - camX, Y = y - yOf(x, y) - camY - 8 - k * 14; for (let j = Math.floor(-R0); j <= R0 * .75; j += 1) for (let i = Math.floor(-R0); i <= R0; i++) { const d = Math.hypot(i, j * (j > 0 ? 1.35 : 1.1)) / R0; if (d > 1) continue; const n = noise((x + i) * .055, (y + j) * .055 + t * 2.2) + (noise((x + i) * .16, (y + j) * .16) - .5) * .35, v = n + (1 - d) * .55 - k * 1.15; if (v < .3) continue; const a = Math.round(X + i), b = Math.round(Y + j), hot = v - k * .55; if (hot > .42) px(a, b, FLAME[hot > .95 ? 3 : hot > .74 ? 2 : hot > .56 ? 1 : 0], 1, 255); else if (bay(a, b) > k * .8 - .1) px(a, b, SMOKE[clamp(Math.floor(v * 4), 0, 3)], 0, 230); }
}
function drawAreas(live) {
  for (const A of nearAreas()) {
    if (Math.abs(A.x - camX - W / 2) > W / 2 + A.a * 1.6 || Math.abs(A.y - camY - H / 2) > H / 2 + A.b * 2 + 120) continue; const F = FIGHTS[A.play]; F.draw(A, live);
    for (const b of A.booms) live.push({ y: b.y + b.r * .3, f: () => drawBoom(b) });
    for (const o of A.orbs) live.push({ y: o.y, f: () => { const X = o.x - camX, Y = o.y - yOf(o.x, o.y) - camY; for (let i = -4; i <= 4; i++) for (let j = -1; j <= 1; j++) px(Math.round(X + i), Math.round(Y + j), SMOKE[0], 0, 60); disc(X, Y - 15, 6, STARE[1], 1); disc(X, Y - 15, 4, STARE[2], 1); disc(X, Y - 15, 1.8, STARE[3], 1); } });
  }
}
const areaLights = () => nearAreas().flatMap(A => [...A.orbs.map(o => [o.x, o.y, 14 + yOf(o.x, o.y), 60, .7, .16, .12]), ...A.lights.map(l => { const k = 1 - l.t / l.l; return [l.x, l.y, 16 + yOf(l.x, l.y), l.r, l.c[0] * k, l.c[1] * k, l.c[2] * k]; }), ...FIGHTS[A.play].lights?.(A) || []]);
