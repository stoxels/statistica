// ================================================================ The Great Fork (an event of the Branching Bifurcation Forests in the Vortex, no boss)
// In this forest everything splits in two. Whoever wakes the being under the old tree and beats it has two of them, then four, then eight.
// Two halves stay tied together by a thread: left in peace, they find each other again and grow together. So: first finish one of the two.
// The big ones send cracks through the ice that fork as well, and from the second round on the whole forest leans to the light in the east and pulls everybody with it.
// It wakes Stoxel 7. The idea is bifurcation: one small step, and there are twice as many ways as before.
{
  const F9 = { hearts: 8, last: 3, hp: [7, 5, 3, 2], speed: [44, 56, 74, 92], near: 100, reach: [98, 84, 72], wide: 9, warn: .85, lunge: 190, dash: 400, lane: 15, lonely: 5.5, join: 48, grow: 1.7, blow: 86, gust: 7.5 };
  // gen: how big the first ones are (0 the biggest), ids: which branches they are, busy: how many attack at the same time, calm: how long until two halves look for each other
  const ROUND = [{ ids: [2], busy: 2, calm: 1.3 }, { ids: [1], busy: 2, calm: 1, gust: 1 }, { ids: [2, 3], busy: 3, calm: .8, gust: 1.2, fast: 1.06 }], WORD = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
  const LIGHTC = R('#8a5a1c #ffc850 #ffe89c #fffbe4'), COLD = R('#4a68a8 #86b0e8 #c8e6ff #ffffff');
  // the branches have numbers like in a family tree: number n splits into 2n and 2n + 1
  const genOf = id => Math.floor(Math.log2(id)), leaves = id => 2 ** (F9.last - genOf(id)), other = (A, m) => A.foes.find(q => q.id === (m.id ^ 1) && q.id > 1 && q.st !== 'born');
  const inside = (A, m) => { const e = within(A, m); if (e > .96) { m.x = A.x + (m.x - A.x) * .96 / e; m.y = A.y + (m.y - A.y) * .96 / e; } };
  function grow(f, id, x, y, g = 0, hp) { const gen = genOf(id), full = F9.hp[gen], m = { k: 'ghost0', go: 'fly', step: 6, speed: F9.speed[gen] * (ROUND[f.round].fast || 1) * (.92 + Math.random() * .16), id, gen, x, y, hx: x, hy: y, a: 0, ph: Math.random() * 6, dead: 0, hits: full, hp: hp || full, size: 1.9, up: 0, area: f.A, hide: 1, st: 'born', age: 0, out: [Math.cos(g), Math.sin(g)], cd: .9 + Math.random() * 1.1, turn: id & 1 ? 1 : -1, join: 0 }; f.A.foes.push(m); cellKey = ''; return m; }
  const step9 = (m, x, y, v, dt) => { const d = Math.hypot(x - m.x, y - m.y) || 1, s = Math.min(d, v * dt); m.x += (x - m.x) / d * s; m.y += (y - m.y) / d * s * .88; if (d > 2) m.a = Math.atan2(x - m.x, y - m.y); return d; };
  function walk9(f, m, dt) {
    const { A } = f; m.ph += dt * m.step; m.age += dt; m.cd -= dt; if (m.hold > 0) { m.hold -= dt; return; } if (m.st === 'born') { const k = 1 - m.age / .55; m.x += m.out[0] * 190 * k * dt; m.y += m.out[1] * 150 * k * dt; inside(A, m); if (m.age > .55) { m.st = 'come'; m.age = 0; } return; }
    if (m.st !== 'come') return; const o = other(A, m), sad = o && o.st === 'come' && m.age > F9.lonely * ROUND[f.round].calm && o.age > F9.lonely * ROUND[f.round].calm;
    if (sad) { const d = step9(m, o.x, o.y, m.speed * .8, dt); if (d < F9.join) { m.join += dt; GUARD9.once(f, 'join', 'Two halves have found each other! Hit one of them before they grow together', 4.5); if (m.join > F9.grow && m.id < o.id) merge(f, m, o); } return; } m.join = 0;
    const d = farFrom(m, hero); if (d > F9.near) step9(m, hero.x, hero.y, m.speed * (d > 240 ? 1.5 : 1), dt); else { const g = Math.atan2(m.y - hero.y, m.x - hero.x) + m.turn * dt * .6; step9(m, hero.x + Math.cos(g) * 92, hero.y + Math.sin(g) * 72, m.speed * .7, dt); turnTo(m, hero); } inside(A, m);
    for (const q of A.foes) if (q !== m && q.id < m.id) { const x = m.x - q.x, y = m.y - q.y, e = Math.hypot(x, y) || 1; if (e < 34) { m.x += x / e * 30 * dt; m.y += y / e * 30 * dt; } }
    if (m.cd <= 0 && d < 190 && A.foes.filter(q => q.busy).length < ROUND[f.round].busy) { m.busy = 1; task(m.gen < 2 ? crack(f, m) : lunge(f, m)); }
  }
  function merge(f, a, b) { const { A } = f, x = (a.x + b.x) / 2, y = (a.y + b.y) / 2; drop(A.foes, a); drop(A.foes, b); const m = grow(f, a.id >> 1, x, y, 0, Math.ceil(F9.hp[a.gen - 1] * .6)); m.out = [0, 0]; shake(4); A.rings.push({ x, y, t: 0, l: .7, r: 110, c: COLD[2] }); for (let i = 0; i < 3; i++) burst(x, y, 12 + i * 14, COLD, 16, 70); GUARD9.tell(f, 'Grown together again! Always finish one half first, then the other one has nobody left', 4); }
  // ---------------------------------------------------------------- the cracks: one, then two, then four. Between the branches there is always room
  const crack = function* (f, m) {
    const { A } = f, st = m.st = 'crack', lanes = [], g0 = aim(m, hero), go = (p, g, n) => { const l = { type: 'lane', x: p.x, y: p.y, g, u0: n ? 0 : 12, len: 2, full: F9.reach[n], w: F9.wide - n * 1.4, dash: 1, n }; lanes.push(l); if (n < (m.gen ? 1 : 2)) { const q = { x: p.x + Math.cos(g) * l.full, y: p.y + Math.sin(g) * l.full / SQ }, s = n ? .36 : .46; go(q, g - s, n + 1); go(q, g + s, n + 1); } }, off = () => !A.foes.includes(m);
    turnTo(m, hero); go({ x: m.x, y: m.y }, g0, 0); A.marks.push(...lanes); const depth = m.gen ? 2 : 3; yield* during(F9.warn, k => { for (const l of lanes) l.len = Math.max(2, l.full * clamp(k * depth * 1.15 - l.n, 0, 1)); m.white = k * 90; }); m.white = 0; if (off()) { for (const l of lanes) drop(A.marks, l); return; }
    for (let n = 0; n < depth; n++) { shake(3); for (const l of lanes) if (l.n === n) { l.len = l.full; l.dash = 0; l.type = 'thorn'; l.t = 0; l.l = .75; const dx = hero.x - l.x, dy = (hero.y - l.y) * SQ, u = dx * Math.cos(l.g) + dy * Math.sin(l.g), v = Math.abs(dy * Math.cos(l.g) - dx * Math.sin(l.g)); for (let i = 1; i < 5; i++) { const p = ahead(l, l.g, l.full * i / 5); burst(p.x, p.y, 4, COLD, 4, 60); } if (u > l.u0 && u < l.full + 4 && v < l.w + 5) hurt(hero.x - Math.cos(l.g) * 20, hero.y - Math.sin(l.g) * 20, .8); } yield* wait(.13); }
    m.busy = 0; if (!off()) { m.st = 'come'; m.hold = .8; m.cd = 1.9 + Math.random() * 1.3; }
  };
  const lunge = function* (f, m) {
    const { A } = f, st = m.st = 'lunge', off = () => !A.foes.includes(m); let g = aim(m, hero); const l = { type: 'lane', x: m.x, y: m.y, g, u0: 8, len: 50, w: F9.lane, dash: 1 }; A.marks.push(l); yield* during(.7, k => { if (off()) return; g = aim(m, hero); l.g = g; l.len = 50 + (F9.lunge - 50) * k; turnTo(m, hero); }); l.dash = 0; if (!off()) yield* wait(.34); drop(A.marks, l); let u = 0;
    while (u < F9.lunge && !off()) { const dt = yield, p = ahead(m, g, F9.dash * dt); m.x = p.x; m.y = p.y; inside(A, m); u += F9.dash * dt; if (Math.random() < dt * 40) burst(m.x, m.y, 12, COLD, 2, 30); if (farFrom(m, hero) < F9.lane + 4) hurt(m.x, m.y, .9); } m.busy = 0; if (!off()) { m.st = 'come'; m.hold = .6; m.cd = 1.5 + Math.random() * 1.3; }
  };
  // ---------------------------------------------------------------- the pull of the light
  function gusts(f, dt) {
    const s = ROUND[f.round].gust; if (!s || !f.open) { f.wind = 0; return; } f.gustT = (f.gustT ?? 4) - dt; if (f.gustT > 1.1) return void (f.wind = 0); if (f.gustT > 0) { f.wind = .25; GUARD9.once(f, 'gust', 'The whole forest leans towards the light. It is gathering, not leaving! Walk against it', 5); return; }
    f.wind = 1; const x = hero.x + F9.blow * s * dt; if (!blocked(x, hero.y)) hero.x = x; for (const m of f.A.foes) if (m.st === 'come') { m.x += F9.blow * .5 * dt; inside(f.A, m); } if (f.gustT < -2.4) f.gustT = F9.gust;
  }
  const snowing = (A, dt, k) => { if (Math.random() < dt * 90 * k) parts.push({ x: A.x - A.a * 1.2 + Math.random() * A.a * 2, y: A.y - A.b * 1.3 + Math.random() * A.b * 2.6, z: 10 + Math.random() * 60, vx: 260 + Math.random() * 120, vy: 0, vz: 30, t: 0, l: 1.1, c: COLD }); };
  // ---------------------------------------------------------------- the event itself
  const title = (f, s) => { $('foe').textContent = `The Great Fork, round ${f.round + 1} of ${ROUND.length}: ${s}`; }, count = f => { const n = f.A.foes.length; title(f, n === 1 ? 'one of them' : (WORD[n] || n) + ' of them'); };
  const forking = function* (f) {
    const { A } = f; f.last = true; /* no finale of the usual kind */ f.m.hits = 1; f.m.hp = 0; f.round = 0; A.deep = 0; A.rings.push({ x: FORK.x, y: FORK.y + 20, t: 0, l: 1.2, r: 260, c: COLD[2] }); shake(5); title(f, 'something wakes up'); GUARD9.tell(f, 'Under the old tree the ice cracks. In this forest, one never stays one for long', 5); yield* during(1.8, k => { gloom = lerp(1, .8, k); });
    for (const [n, r] of ROUND.entries()) {
      f.round = n; f.done = 0; f.total = r.ids.reduce((s, i) => s + leaves(i), 0); f.m.hits = f.total; f.m.hp = 0; f.gustT = 5; r.ids.forEach((id, i) => { const x = A.x + (r.ids.length > 1 ? (i ? 90 : -90) : 30); grow(f, id, x, A.y - 30, Math.PI / 2); for (let i = 0; i < 4; i++) burst(x, A.y - 30, 8 + i * 12, COLD, 16, 80); }); count(f); f.open = 1;
      GUARD9.tell(f, ['Beat it, and there will be two. The thread shows which halves belong together', 'A bigger one. One, two, four, eight: every time twice as many', 'This time two trees grow at once, and the wind is stronger'][n], 5.5); while (f.done < f.total) yield; f.open = 0; f.wind = 0;
      title(f, 'quiet'); A.tips = (n + 1) / ROUND.length; A.rings.push({ x: FORK.x, y: FORK.y + 20, t: 0, l: 1.3, r: 300, c: LIGHTC[2] }); flash = .2; if (f.hearts < F9.hearts) { f.hearts = Math.min(F9.hearts, f.hearts + 2); burst(hero.x, hero.y, 30, RED.slice(2), 12, 40); }
      if (n < ROUND.length - 1) { GUARD9.tell(f, n ? 'Eight lights hang in the tree now. But the ice is still humming' : 'Four lights rise into the old tree. One became four, in two steps', 4); yield* wait(3.4); }
    }
    AWAKE.add(A.boss); keepAwake(); A.won = T; flash = .45; A.msg = 'All lights hang in the old tree, and the Stoxel opens its eyes. One became two, two became four, four became eight, and in the end they all belong to the same tree'; A.msgT = T + 11; for (let i = 0; i < 6; i++) burst(FORK.x + (i - 2.5) * 40, FORK.y + 30, 20 + i * 8, LIGHTC, 26, 90); stop(true); A.tips = 1; A.props = [];
  };
  // ---------------------------------------------------------------- pictures
  const kin = m => 'kin' + m.gen + (Math.round(m.a / TAU * 8) + 16) % 8;
  function being(m) { const s = SPR[kin(m)]; if (!s) return; const k = m.st === 'born' ? Math.min(1, m.age / .4) : 1, up = Math.round(3 + Math.sin(m.ph * .7) * 2 + (m.st === 'born' ? Math.sin(Math.min(1, m.age / .55) * Math.PI) * 26 : 0)); if (m.sting > 0 || m.white > 0) { if (!s.job || s.job.done) return stamp(s, m.x, m.y, up, 1, m.sting > 0 ? 170 : m.white | 0); } k < 1 ? faint(s, m.x, m.y, k, up) : blit(s, m.x, m.y, 0, 245, up); }
  // the thread between two halves: thin, and thicker the closer they are to growing together
  function thread(a, b) { const n = Math.hypot(a.x - b.x, a.y - b.y) | 0, j = Math.max(a.join, b.join) / F9.grow, z = KINZ[a.gen] * 20; for (let i = 0; i <= n; i++) { const t = i / n, x = lerp(a.x, b.x, t), y = lerp(a.y, b.y, t) - yOf(a.x, a.y) - z + Math.sin(t * Math.PI) * 14 + Math.sin(T * 6 + i * .2) * 1.5; if (j <= 0 && (i - (T * 40 | 0)) % 9 > 4) continue; const c = COLD[j > 0 ? 3 : 1]; px(Math.round(x - camX), Math.round(y - camY), c, 1, 255); if (j > 0) for (let q = 1; q <= 1 + j * 2; q++) px(Math.round(x - camX), Math.round(y - camY) + q, COLD[2], 1, 255); } }
  MARK.thorn = ({ x, y, g, u0 = 0, len, w, t = 0, l }) => { const c = Math.cos(g), s = Math.sin(g), X1 = x + c * len, Y1 = y + s * len / SQ, k = 1 - t / l; ground(Math.min(x, X1) - w - 4, Math.min(y, Y1) - w - 4, Math.max(x, X1) + w + 4, Math.max(y, Y1) + w + 4, (X, Y, q) => { const a = X - x, b = (Y - y) * SQ, u = a * c + b * s, v = Math.abs(b * c - a * s); if (u < u0 || u > len + 2) return; const e = w * (.45 + noise(u * .2, x) * .9) * Math.min(1, k * 1.6); if (v < e) glowing(q, v < e * .4 ? COLD[3] : COLD[1], 235 * Math.min(1, k * 2) | 0, 1); }); };
  const TIPS = () => SPR.great.tips, shine = A => A.over ? Math.min(1, .7 + (T - (A.won ?? -99)) * .1) : A.tips || 0;
  Object.assign(FIGHTS, { forking: {
    hits: 1, size: 1, hearts: F9.hearts, guard: 1, event: 1, rest: 'The branches close, and it is quiet in the ice again. Catch your breath and wake them once more!',
    props(A) { A.rings = []; A.tips = 0; A.deep = 0; return []; },
    // it begins when somebody walks out on the ice, up to the sleeping Stoxel
    near(A) { return Math.hypot(hero.x - A.x, (hero.y - A.y + 20) * 1.25) < 88; },
    left() { return within(fight.A, hero) > 1.6; },
    main: forking,
    always(f, dt) { if ((f.noteT -= dt) <= 0) f.note = ''; for (const m of f.A.foes.slice()) if (f.A.foes.includes(m)) walk9(f, m, dt); gusts(f, dt); if (f.wind) snowing(f.A, dt, f.wind); if (within(f.A, hero) > 1.2) GUARD9.tell(f, 'Stay on the ice, or everything starts from the beginning', 1); },
    struck(f, m, n) {
      if (!f.open || m.st === 'born') return true; burst(m.x + (hero.x - m.x) * .3, m.y + (hero.y - m.y) * .3, 20, COLD, 10, 50); m.hp -= n; m.sting = .12; m.join = 0; m.age = Math.min(m.age, 2); { const o = other(f.A, m); if (o) { o.join = 0; o.age = Math.min(o.age, 2); } } const g = Math.atan2(m.y - hero.y, m.x - hero.x);
      if (m.hp > 0) { if (m.st === 'come') { m.x += Math.cos(g) * 12; m.y += Math.sin(g) * 10; m.hold = .22; inside(f.A, m); } return true; }
      drop(f.A.foes, m); cellKey = ''; f.A.marks = f.A.marks.filter(l => l.l || Math.hypot(l.x - m.x, l.y - m.y) > 20 || l.type !== 'lane'); f.A.deep = Math.max(f.A.deep, m.gen + 2);
      if (m.gen < F9.last) { shake(3); for (const q of [0, 1]) grow(f, m.id * 2 + q, m.x, m.y, g + (q ? 1 : -1) * 1.15); for (let i = 0; i < 3; i++) burst(m.x, m.y, 10 + i * 14, COLD, 14, 90); if (m.gen === 1) GUARD9.once(f, 'four', 'Again two out of one! Stay with one pair until it is gone', 4); }
      else { f.done++; f.m.hp = f.done; f.A.flying.push({ x0: m.x, y0: m.y, t: 0, n: Math.random() }); f.A.lights.push({ x: m.x, y: m.y, r: 190, t: 0, l: .6, c: [1, .8, .4] }); for (let i = 0; i < 3; i++) burst(m.x, m.y, 10 + i * 12, LIGHTC, 12, 60); } count(f); return true;
    },
    idle(A, dt) { A.flying ||= []; for (const l of [A.rings, A.flying]) for (let i = l.length; i--;) if ((l[i].t += dt) > (l[i].l || 1.5)) l.splice(i, 1); },
    say(A) { if (fight?.A === A) return fight.note; if (A.msgT > T) return A.msg; const E = within(A, hero); if (!A.over) return E < 1.15 && E > .5 ? 'Under the ice something taps: once, twice, four times ...' : ''; return Math.hypot(hero.x - 700, hero.y - 2110) < 44 ? 'Level 7 would start here' : E < .8 ? 'The Great Fork is full of light. All its branches belong together' : ''; },
    floor(A) {
      for (const o of A.rings) { const k = o.t / o.l, r = o.r * Math.sqrt(k); ground(o.x - r, o.y - r / SQ, o.x + r, o.y + r / SQ, (X, Y, q) => { const d = Math.hypot(X - o.x, (Y - o.y) * SQ); if (d < r && d > r - 3.5) glowing(q, o.c, 230 * (1 - k) | 0, 1); }); }
      // the cracks in the ice light up as deep as the beings have split so far
      const deep = A.over ? 9 : A.deep || 0, C = A.over ? LIGHTC : COLD; if (deep) for (const [a, b, c, d, n] of RIFTS) { if (n >= deep || a < camX - 80 || a > camX + W + 80) continue; const N = Math.hypot(c - a, d - b) | 0; for (let i = 0; i <= N; i++) { const X = Math.round(lerp(a, c, i / N) - camX), Y = Math.round(lerp(b, d, i / N) - 12 - camY); if (X < 0 || Y < 0 || X >= W - 1 || Y >= H) continue; const on = Math.sin(T * 3 - n * 1.1 - i * .05) * .5 + .5; for (let w = 0; w < (n < 2 ? 2 : 1); w++) { const q = Y * W + X + w; if (wL[q] !== 3) glowing(q, C[on > .6 ? 2 : 1], 130 + on * 110 | 0, 1); } } }
    },
    draw(A, live) {
      for (const m of A.foes) live.push({ y: m.y, f: () => being(m) }); for (const m of A.foes) { const o = other(A, m); if (o && m.id < o.id && m.st !== 'born') live.push({ y: Math.max(m.y, o.y) + 1, f: () => thread(m, o) }); }
      for (const o of A.flying || []) { const k = o.t / 1.5, e = k * k * (3 - 2 * k), x = lerp(o.x0, FORK.x + 40 + o.n * 120, e), y = lerp(o.y0 - 20, FORK.y - 150 - o.n * 70, e) - Math.sin(k * Math.PI) * 30; live.push({ y: 2e9, f: () => { disc(x - camX, y - 12 - camY, 4 * (1 - k * .4), LIGHTC[1], 1); disc(x - camX, y - 12 - camY, 2.2, LIGHTC[3], 1); } }); }
      const k = shine(A), tips = TIPS(); if (k > 0 && tips) live.push({ y: FORK.y + .5, f: () => { const s = SPR.great, X = FORK.x - s.ax - camX, Y = Math.round(FORK.y - yOf(FORK.x, FORK.y) - s.ay - camY); tips.forEach(([x, y], i) => { if (ih(i, 9) > k) return; const a = X + x, b = Y + y; if (a < -4 || b < -4 || a > W + 4 || b > H + 4) return; const on = Math.sin(T * 2 + i * 1.7); disc(a, b, on > .2 ? 1.9 : 1.3, LIGHTC[1], 1); px(Math.round(a), Math.round(b), LIGHTC[3], 1, 255); }); } });
    },
    lights(A) { const l = [], k = shine(A), z = yOf(A.x, A.y); if (k > 0) l.push([FORK.x + 70, FORK.y - 20, 190 + z, 300, 1 * k, .74 * k, .36 * k], [FORK.x, FORK.y + 50, 20 + z, 210, .5 * k, .36 * k, .16 * k]); for (const m of A.foes) l.push([m.x, m.y, 30 + z, 80, .16, .26, .46]); if (fight?.A === A) l.push([hero.x, hero.y, 24 + z, 190, .3, .3, .36]); return l; },
  } });
}
