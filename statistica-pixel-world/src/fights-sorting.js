// ================================================================ The Great Sorting (an event of Frequency Forest in the yard of Histo-Hold, no boss)
// The seven bars of the stronghold are empty: their lights have run away and fly around in the yard. A hit sends a light back into the bar of its colour.
// Dashed lines on the bars show how many belong into each one this time. A light whose bar is full already wears a dark ring: leave it alone, or its bar spills over.
// Every colour comes as often as its bar is high. One light alone says nothing, but sorted and counted they show a shape: that is a frequency distribution.
// Three ways to attack: red, gold and yellow lights rush along a lane, green and pink ones burst in a circle, blue and violet ones throw sparks.
{
  const S9 = { hearts: 6, aim: .8, rush: 330, far: 190, burst: 1.15, burstR: 48, touch: 19, spark: 105, stay: 8, pause: 2.8 };
  const COL = ['#4a0c10 #8a1820 #d02c30 #f05848 #ffa088', '#0c3a14 #18701f #2cb434 #64dc5c #b8f8a0', '#101e5c #2038a4 #3460e4 #6c98f8 #b8d4ff', '#5c3408 #a86010 #ec9820 #ffc050 #ffe4a8', '#4c0c4c #8c1c88 #d03cc4 #f078e4 #ffc0f8', '#5c5408 #a89c14 #ecdc28 #fff860 #fffed0', '#2c1058 #5424a0 #8844dc #b478f8 #e0c0ff'].map(R);
  // the bars: where (from the middle of the yard), how high; and how many lights each one holds
  const BAR = [[-300, 330], [-196, 236], [-92, 160], [12, 128], [116, 92], [220, 300], [324, 214]], FULL = [8, 6, 4, 3, 2, 7, 5], FRONT = -200, HALF = 38, DEEP = 44, SHADE = R('#1a141e')[0];
  // goal: how many every bar has to hold at the end of a round; crowd: how many lights at once; rush: how many may attack at the same time; extra: how often a light comes that nobody needs
  const ROUND = [{ goal: [2, 2, 1, 1, 0, 2, 1], crowd: 4, rush: 1, every: 1, extra: .2 }, { goal: [5, 4, 2, 2, 1, 4, 3], crowd: 5, rush: 2, every: .9, extra: .45 }, { goal: FULL, crowd: 6, rush: 2, every: .8, extra: .5 }];
  const TOLD = ['The lights have left the bars! Hit one, and it flies back to its own colour. Fill every bar up to its dashed line', 'More lights. Those with a dark ring have no place left in their bar: leave them alone', 'The last round. Now every bar gets what belongs to it'], KIND = 'ghost0', WAY = ['rush', 'burst', 'spark', 'rush', 'burst', 'rush', 'spark'];
  const sum = l => l.reduce((a, b) => a + b, 0), wanted = (f, c) => f.fill[c] < f.goal[c], puff = (x, y, c, n = 14) => { for (let i = 0; i < 3; i++) burst(x, y, 8 + i * 10, COL[c].slice(1), n, 70); };
  const keepIn = (A, m) => { m.x = clamp(m.x, A.x - 450, A.x + 450); m.y = clamp(m.y, A.y - 125, A.y + 130); };
  // ---------------------------------------------------------------- the lights
  // which colour comes next: mostly one that is still missing, the common ones more often
  function choose(f, r) {
    const here = c => f.A.foes.filter(m => m.c === c).length, miss = FULL.map((_, c) => Math.max(0, f.goal[c] - f.fill[c] - here(c))), full = FULL.map((n, c) => wanted(f, c) || here(c) ? 0 : n);
    const l = sum(full) && f.A.foes.some(m => wanted(f, m.c)) && (Math.random() < r.extra || !sum(miss)) ? full : miss; let u = Math.random() * sum(l); if (!sum(l)) return -1; return l.findIndex(n => (u -= n) < 0);
  }
  function come(f, c) {
    const { A } = f; let x, y; for (let i = 0; i < 20; i++) { x = clamp(hero.x + (Math.random() - .5) * 560, A.x - 430, A.x + 430); y = A.y - 110 + Math.random() * 220; if (Math.hypot(x - hero.x, (y - hero.y) * SQ) > 130) break; }
    const m = { k: KIND, go: 'fly', step: 6, speed: 0, a: 0, ph: Math.random() * 6, dead: 0, size: 1, up: 0, area: A, hide: 1, hits: 1, hp: 1, c, x, y, st: 'roam', t: 0, cd: 1.4 + Math.random() * 1.8, age: 0, side: Math.random() * TAU, white: 1 }; A.foes.push(m); cellKey = ''; puff(x, y, c, 5);
  }
  function gone(A, m) { if (m.mark) drop(A.marks, m.mark); drop(A.foes, m); cellKey = ''; }
  function step(f, m, dt) {
    const { A } = f, way = WAY[m.c]; m.ph += dt * 5; m.t += dt; m.age += dt; m.white = Math.max(0, m.white - dt * 2);
    if (m.st === 'roam') {
      // it circles around the hero, not too close
      m.side += dt * (m.ph % 2 > 1 ? .5 : .35); const gx = hero.x + Math.cos(m.side) * 125, gy = hero.y + Math.sin(m.side) * 84, d = Math.hypot(gx - m.x, gy - m.y) || 1, v = Math.min(d, 74 * dt); m.x += (gx - m.x) / d * v; m.y += (gy - m.y) / d * v; keepIn(A, m);
      if (!wanted(f, m.c) && m.age > S9.stay) { puff(m.x, m.y, m.c, 5); return gone(A, m); }
      if ((m.cd -= dt) < 0 && f.calm <= 0 && farFrom(m, hero) < 230 && A.foes.filter(q => q.st !== 'roam').length < f.rush) {
        m.t = 0; m.st = way; if (way === 'rush') { m.g = aim(m, hero); m.mark = { type: 'lane', x: m.x, y: m.y, g: m.g, u0: 8, len: S9.far, w: 13, dash: 1 }; } else if (way === 'burst') m.mark = { type: 'pie', x: hero.x, y: hero.y, r: S9.burstR, k: 0 }; if (m.mark) A.marks.push(m.mark);
      }
    } else if (way === 'rush') {
      if (m.t < S9.aim) { if (m.t < S9.aim * .55) m.g = m.mark.g = aim(m, hero); else m.mark.dash = 0; return; } if (m.mark) { drop(A.marks, m.mark); m.mark = null; }
      const p = ahead(m, m.g, S9.rush * dt); m.x = p.x; m.y = p.y; keepIn(A, m); if (Math.random() < dt * 40) burst(m.x, m.y, 8, COL[m.c].slice(1), 2, 30); if (farFrom(m, hero) < S9.touch) { hurt(m.x, m.y, .6); m.t = 9; } if (m.t > S9.aim + S9.far / S9.rush) rest(m);
    } else if (way === 'burst') {
      m.mark.k = clamp(m.t / S9.burst, 0, 1); if (m.t > .45) { const k = Math.min(1, dt * 7); m.x = lerp(m.x, m.mark.x, k); m.y = lerp(m.y, m.mark.y, k); } if (m.t < S9.burst) return;
      shake(3); puff(m.mark.x, m.mark.y, m.c, 16); A.lights.push({ x: m.x, y: m.y, r: 170, t: 0, l: .5, c: [1, .6, .9] }); if (farFrom(m.mark, hero) < S9.burstR) hurt(m.mark.x, m.mark.y, .7); drop(A.marks, m.mark); m.mark = null; rest(m);
    } else { if (m.t < .7) return; const g = aim(m, hero); for (const q of f.round > 1 ? [-.42, 0, .42] : [-.25, .25]) A.orbs.push({ x: m.x, y: m.y, vx: Math.cos(g + q) * S9.spark, vy: Math.sin(g + q) * S9.spark / SQ, t: 0 }); rest(m); }
  }
  const rest = m => { m.st = 'roam'; m.t = 0; m.cd = 2.2 + Math.random() * 2; };
  // ---------------------------------------------------------------- the event itself
  const title = f => { f.m.hp = sum(f.fill); $('foe').textContent = `The Great Sorting, round ${f.round + 1} of 3: ${sum(f.fill)} of ${sum(f.goal)} lights`; };
  const sorting = function* (f) {
    const { A } = f; f.last = true; /* no finale of the usual kind */ f.m.hits = sum(FULL);
    for (const [n, r] of ROUND.entries()) {
      f.round = n; f.goal = r.goal; f.rush = r.rush; f.calm = 1.5; title(f); GUARD9.tell(f, TOLD[n], 6); let next = .4;
      while (FULL.some((_, c) => wanted(f, c))) { const dt = yield; next -= dt; f.calm -= dt; if (next <= 0 && A.foes.length < r.crowd) { const c = choose(f, r); if (c >= 0) come(f, c); next = r.every; } }
      for (const m of A.foes.slice()) { puff(m.x, m.y, m.c, 6); gone(A, m); } A.orbs.length = 0; shake(3); f.calm = 9;
      if (n < 2) { if (f.hearts < S9.hearts) { f.hearts = Math.min(S9.hearts, f.hearts + 1); burst(hero.x, hero.y, 30, RED.slice(2), 14, 40); } GUARD9.tell(f, n ? 'Twenty-one lights, and the shape is easy to see: red and yellow are common, pink is rare' : 'Nine lights. That is not much, but the bars begin to show a shape', S9.pause); yield* wait(S9.pause); }
    }
    yield* wait(1.2); AWAKE.add(A.boss); keepAwake(); A.won = T; flash = .5; shake(5); A.msg = 'Every light is back where it belongs. One alone says nothing, but sorted and counted they show what is common and what is rare. The Convergence Trial wakes up!'; A.msgT = T + 12;
    for (const [c, [x]] of BAR.entries()) puff(A.x + x, A.y + FRONT + 10, c, 12); const s = GUARD9.stoneOf(A); for (let i = 0; i < 4; i++) burst(s.x, s.y, 10 + i * 16, COL[3].slice(1), 22, 90); stop(true);
  };
  // ---------------------------------------------------------------- pictures
  function light9(f, m) {
    const c = COL[m.c], on = wanted(f, m.c), hot = m.st === 'roam' ? 0 : m.st === 'rush' && m.t > S9.aim ? 1 : .5 + Math.sin(T * 30) * .5, X = m.x - camX, Y = m.y - yOf(m.x, m.y) - camY - 15 - Math.sin(m.ph) * 3, r = 8.5 + hot * 2;
    for (let j = -22; j <= 13; j++) for (let i = -13; i <= 13; i++) { const u = i + (j < 0 ? Math.sin(T * 9 + j * .4 + m.ph) * -j * .12 : 0), d = j < 0 ? Math.hypot(u, j * .52) : Math.hypot(u, j); if (d < r) px(Math.round(X + i), Math.round(Y + j), m.white > .05 && m.white > bay(i & 7, j & 7) + .5 ? 0xffffffff : c[clamp(Math.floor((on ? 3.9 : 3) - d / r * 2.2 + hot * .7), 0, 4)], d / r > .86 ? 0 : 1, 255); }
    // two eyes, shut when nobody needs it
    for (const q of [-3, 3]) for (let j = on ? -2 : 0; j <= 1; j++) for (let i = 0; i < 2; i++) px(Math.round(X + q + i - .5), Math.round(Y + j), c[0], 0, 255);
    for (let k = 0; k < 72; k++) { const g = k / 72 * TAU, R1 = on ? 14 + Math.sin(T * 5 + m.ph) : 13; if (on ? k % 9 < 5 : 1) for (let w = 0; w < (on ? 1 : 3); w++) px(Math.round(X + Math.cos(g) * (R1 + w)), Math.round(Y - 1 + Math.sin(g) * (R1 + w)), on ? c[4] : SHADE, on ? 1 : 0, 255); }
  }
  // the land has the bars at their full height; what is missing of a bar is dark here, and a dashed line shows how far it has to go
  function bar9(A, c, goal) {
    const [x, h] = BAR[c], show = A.show[c] / FULL[c], X = Math.round(A.x + x - camX), Y = Math.round(A.y + FRONT - yOf(A.x, A.y) - camY); if (X < -HALF || X > W + HALF || Y < 0 || Y - h - DEEP > H) return; const from = Math.round(show * h);
    if (show < .995) for (let up = from; up < h + DEEP; up++) { const y = Y - up; if (y < 0 || y >= H) continue; for (let i = -HALF; i <= HALF; i++) { const a = X + i; if (a < 0 || a >= W) continue; const q = y * W + a; fb[q] = tint(fb[q], SHADE, Math.abs(i) > HALF - 3 || up > h - 3 && up < h ? 120 : 196); emi[q] = 0; if (up - from < 3) { fb[q] = COL[c][4]; emi[q] = 1; } } }
    if (goal) { const y = Y - Math.round(goal[c] / FULL[c] * h); for (let i = -HALF - 7; i <= HALF + 7; i++) if (((i + T * 14 | 0) % 10 + 10) % 10 < 6) for (let j = 0; j < 2; j++) px(X + i, y + j, 0xffffffff, 1, 255); }
  }
  // the same bars small, below the hearts, because from the yard the large ones are out of sight. White line: as many as belong in now
  function chart9(f) {
    const X0 = 16, Y0 = 102, step9 = 7, dot = (x, y, c) => { const q = y * W + x; fb[q] = c; emi[q] = 1; lit[q] = 255; }; for (let y = Y0 - 62; y < Y0 + 5; y++) for (let x = X0 - 6; x < X0 + 89; x++) { const q = y * W + x; fb[q] = tint(fb[q], SHADE, 214); emi[q] = 1; lit[q] = 255; }
    for (let c = 0; c < 7; c++) { const x = X0 + c * 12, on = wanted(f, c), h = Math.round(f.A.show[c] * step9), g = f.goal[c] * step9; for (let i = 0; i < 10; i++) { for (let j = 0; j < FULL[c] * step9; j++) if (j < h) dot(x + i, Y0 - j, COL[c][j % step9 === step9 - 1 ? 1 : i < 2 ? 4 : i > 7 ? 2 : 3]); else if (j < g && (i === 0 || i === 9)) dot(x + i, Y0 - j, COL[c][2]); dot(x + i, Y0 + 2, COL[c][3]); if (on || g === h) dot(x + i, Y0 - g, on ? 0xffffffff : COL[c][4]); } }
  }
  Object.assign(FIGHTS, { sorting: {
    hits: 35, size: 1, hearts: S9.hearts, guard: 1, event: 1, rest: 'All the lights are out again, and the bars are empty. Catch your breath and sort them once more!',
    props(A) { A.fill = FULL.map(() => 0); A.show = FULL.map(() => 0); A.flying = []; return []; },
    near: A => Math.abs(hero.x - A.x) < 400 && hero.y < A.y + 95 && hero.y > A.y - 210,
    left() { const { A } = fight; return Math.abs(hero.x - A.x) > 600 || hero.y > A.y + 290 || hero.y < A.y - 260; },
    main(f) { f.fill = f.A.fill; f.goal = ROUND[0].goal; f.round = 0; f.calm = 9; return sorting(f); },
    always(f, dt) {
      if ((f.noteT -= dt) <= 0) f.note = ''; const { A } = f; for (const m of A.foes.slice()) { step(f, m, dt); if (fight !== f) return; }
      for (let i = A.orbs.length; i--;) { const o = A.orbs[i]; o.x += o.vx * dt; o.y += o.vy * dt; o.t += dt; const hit = farFrom(o, hero) < 14; if (hit) hurt(o.x - o.vx * .1, o.y - o.vy * .1, .5); if (hit || o.t > 3.4) { burst(o.x, o.y, 14, STARE.slice(1), 9, 34); A.orbs.splice(i, 1); } }
    },
    struck(f, m) {
      const { A } = f, c = m.c; if (m.age < .3) return true; gone(A, m);
      if (wanted(f, c)) { f.fill[c]++; A.flying.push({ x0: m.x, y0: m.y, c, n: f.fill[c], t: 0 }); puff(m.x, m.y, c, 8); title(f); if (!wanted(f, c)) GUARD9.once(f, 'full' + f.round, 'One bar has reached its line. Lights of this colour have no place any more', 3.5); return true; }
      f.fill[c] = Math.max(0, f.fill[c] - 2); puff(A.x + BAR[c][0], A.y + FRONT + 8, c, 20); puff(m.x, m.y, c, 16); hurt(m.x, m.y, .5); title(f); GUARD9.tell(f, 'Too many of this colour! The bar spills over and loses two lights', 3); return true;
    },
    idle(A, dt) { if (A.over) { A.show = FULL.slice(); return; } for (const q of A.flying) q.t += dt * 1.6; for (const q of A.flying.filter(q => q.t >= 1)) { drop(A.flying, q); puff(A.x + BAR[q.c][0], A.y + FRONT + 6, q.c, 6); } const fly = c => A.flying.filter(q => q.c === c).length; for (let c = 0; c < 7; c++) A.show[c] += clamp(Math.max(0, A.fill[c] - fly(c)) - A.show[c], -dt * 4, dt * 4); },
    say(A) { if (fight?.A === A) return fight.note; if (A.msgT > T) return A.msg; if (A.over) return GUARD9.sayAfter(A); return Math.abs(hero.x - A.x) < 560 && hero.y < A.y + 290 && hero.y > A.y + 95 ? 'The bars of Histo-Hold are empty. Their lights fly around over the yard' : ''; },
    draw(A, live) {
      if (!A.show) return; const f = fight?.A === A ? fight : null; if (!A.over || A.show.some((n, c) => n < FULL[c])) for (let c = 0; c < 7; c++) live.push({ y: A.y + FRONT + 1, f: () => bar9(A, c, f?.goal) });
      if (f?.goal) live.push({ y: 2e9, f: () => chart9(f) }); if (f) for (const m of A.foes) live.push({ y: m.y + 2, f: () => light9(f, m) });
      for (const q of A.flying) live.push({ y: 1e8, f: () => { for (let i = 0; i < 9; i++) { const k = clamp(q.t - i * .025, 0, 1), e = k * k * (3 - 2 * k), x = lerp(q.x0, A.x + BAR[q.c][0], e), y = lerp(q.y0, A.y + FRONT, e), up = lerp(15, q.n / FULL[q.c] * BAR[q.c][1], e) + Math.sin(k * Math.PI) * 50; disc(x - camX, y - yOf(A.x, A.y) - camY - up, 6 - i * .6, COL[q.c][i < 2 ? 4 : 3 - (i > 5 ? 1 : 0)], 1); } } });
      // before it begins, some lights wander over the yard
      if (!f && !A.over) for (let i = 0; i < 9; i++) { const c = [0, 5, 1, 6, 2, 0, 3, 5, 4][i], x = A.x + Math.sin(T * .23 + i * 2.1) * 380, y = A.y + Math.sin(T * .31 + i * 1.3) * 105; live.push({ y, f: () => { const X = x - camX, Y = y - yOf(A.x, A.y) - camY - 26 - Math.sin(T * 1.7 + i) * 7; disc(X, Y, 7, COL[c][1], 1); disc(X, Y, 5, COL[c][2], 1); disc(X, Y, 2.5, COL[c][4], 1); } }); }
    },
    lights(A) { const l = [], z = yOf(A.x, A.y); if (fight?.A === A) { l.push([hero.x, hero.y, 26 + z, 200, .34, .32, .34]); for (const m of A.foes) { const c = COL[m.c][2]; l.push([m.x, m.y, 16 + z, 84, (c & 255) / 420, (c >> 8 & 255) / 420, (c >> 16 & 255) / 420]); } } return A.over ? GUARD9.stoneLight(A) : l; },
  } });
}
