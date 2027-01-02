// ================================================================ The Mind Reader (an event of Stochapolis in The Payoff Matrix Arena, no boss)
// An old machine plays against everybody who enters the arena. Three fields on the floor pay coins. When the time is up, the hero gets the coins of the field
// they stand on, unless the machine has struck exactly this one. It does not guess, it remembers: over every field burns a lamp for each of the last five visits,
// and it strikes the field with the most lamps (if two have the same number: the one visited last, its newest lamp blinks).
//   round 1: all fields pay the same · round 2: one field pays much more, which tempts the hero into a habit, and dice roll through the arena
//   round 3: it also knows the order. An arrow shows where the hero went last time from here, and this field is struck as well. One field always stays safe
// The idea is the mixed strategy of game theory: whoever has a habit can be read, and against somebody who watches it pays to be hard to predict.
{
  const M9 = { hearts: 5, r: 56, keep: 5, strike: .5, after: 1.5, die: 300, dieWarn: .85, dieHit: 19 };
  const FIELD = [[-190, 18], [0, 108], [190, 18]], NAME = ['left', 'middle', 'right'], HOUSE = [0, -118]; // measured from the middle of the arena; HOUSE: the machine
  const STAGE = [{ until: 8, pay: [2, 2, 2], time: 4, dice: 0 }, { until: 20, pay: [1, 2, 4], time: 3.8, dice: 1 }, { until: 32, pay: [4, 2, 2], time: 3.8, dice: 1, order: 1 }], ALL = 32;
  const TOLD = ['Stand on one of the three fields until the time is up. The machine strikes the field where it has seen you most often', 'Now the right field pays four coins. Count the lamps before you get greedy. And mind the dice!', 'It has learned your order too. The arrow shows where you went from here last time. Go somewhere else!'];
  const TILE = [R('#0c3a48 #187890 #38b8d0 #98ecf4'), R('#4a3008 #a06c14 #e8b030 #ffe490'), R('#341058 #6c2cb0 #a460ec #dcb4ff')], COIN = R('#6a3c08 #c07c18 #f4c03c #fff0a0'), BOLT = R('#3c1480 #8848f0 #d0a8ff #ffffff');
  const fieldAt = (A, i) => ({ x: A.x + FIELD[i][0], y: A.y + FIELD[i][1] }), standsOn = A => FIELD.findIndex((_, i) => farFrom(fieldAt(A, i), hero) < M9.r), count = (f, i) => f.seen.filter(q => q === i).length;
  // the field with the most lamps, and among equals the one visited last
  const favourite = f => { let b = -1; for (let i = 0; i < 3; i++) if (count(f, i) && (b < 0 || count(f, i) > count(f, b) || count(f, i) === count(f, b) && f.seen.lastIndexOf(i) > f.seen.lastIndexOf(b))) b = i; return b; };
  // where the hero went the last time from the field they stand on now
  const habit = f => { const l = f.all, now = l[l.length - 1]; for (let j = l.length - 2; j >= 0; j--) if (l[j] === now) return l[j + 1]; return -1; };
  const targets = f => [...new Set([favourite(f), STAGE[f.stage].order ? habit(f) : -1])].filter(i => i >= 0);
  // ---------------------------------------------------------------- dice roll straight through the arena, towards where the hero is
  const die9 = () => own('die', () => sprite(44, 44, 22, 30, [box(0, 9, 0, 9, 9, 9, C.cream, { rd: 1.6, p: (x, y, z) => { const a = Math.abs(z) > 8.4 ? [x, y - 9] : Math.abs(x) > 8.4 ? [z, y - 9] : [x, z]; return [[0, 0], [-4.6, -4.6], [4.6, 4.6], [-4.6, 4.6], [4.6, -4.6]].some(([u, v]) => Math.hypot(a[0] - u, a[1] - v) < 1.7) ? HC.line : null; } })], { yaw: .5, zoom: 1.1 }));
  const dice = function* (f) {
    const { A } = f; yield* wait(.5 + Math.random() * .6); const side = Math.random() < .5 ? -1 : 1, x = A.x + side * 275, y = clamp(hero.y, A.y - 50, A.y + 75), o = { x, y }, g = Math.atan2((hero.y - y) * SQ, hero.x - x), lane = { type: 'lane', x, y, g, u0: 0, len: 540, w: 15, dash: 1 }; A.marks.push(lane);
    yield* during(M9.dieWarn, k => { if (k > .55) lane.dash = 0; }); const d = { x, y, up: 0, hit: 0 }; A.dice.push(d); let u = 0; while (u < 540) { const dt = yield; u += M9.die * dt; Object.assign(d, ahead(o, g, u)); d.up = Math.abs(Math.sin(u * .045)) * 16; lane.u0 = u; if (!d.hit && farFrom(d, hero) < M9.dieHit) { d.hit = 1; hurt(d.x, d.y, .7); } } drop(A.marks, lane); drop(A.dice, d); burst(d.x, d.y, 10, WHITE, 16, 60);
  };
  // ---------------------------------------------------------------- the event itself
  const title = f => { f.m.hp = Math.min(f.coins, ALL); $('foe').textContent = `The Mind Reader, round ${f.stage + 1} of 3: ${f.coins} of ${STAGE[f.stage].until} coins`; };
  function strike(f, i) { const { A } = f, p = fieldAt(A, i); A.bolts.push({ ...p, t: 0 }); A.lights.push({ ...p, r: 260, t: 0, l: .6, c: [1, .7, 1.5] }); A.marks.unshift({ type: 'scorch', keep: 1, ...p, r: 40, l: 5 }); for (let k = 0; k < 3; k++) burst(p.x, p.y, 4 + k * 12, BOLT, 16, 90); }
  const playing = function* (f) {
    const { A } = f; f.last = true; /* no finale of the usual kind */ f.m.hits = ALL; f.coins = 0; f.seen = []; f.all = []; f.stage = 0; title(f); GUARD9.tell(f, 'The old machine wakes up. "A new player! Nobody has ever surprised me"', 3); yield* wait(2.8);
    for (const [n, s] of STAGE.entries()) {
      f.stage = n; f.pay = s.pay; title(f); GUARD9.tell(f, TOLD[n], 6.5); yield* wait(n ? 2.6 : 1.2);
      while (f.coins < s.until) {
        f.open = 1; for (let i = 0; i < s.dice; i++) task(dice(f)); yield* during(s.time, k => { f.k = k; }); f.open = 0; f.k = 0;
        const at = standsOn(A), l = targets(f); for (const i of l) strike(f, i); if (l.length) shake(5);
        if (at < 0) GUARD9.tell(f, 'You stood on no field: no coins, and nothing to remember', 2.4);
        else if (l.includes(at)) { const p = fieldAt(A, at); hurt(p.x, p.y + 4, .8); if (f.lost) return; GUARD9.tell(f, at === favourite(f) ? `"I knew it! You like the ${NAME[at]} field best"` : `"I knew it! From there you always go to the ${NAME[at]} field"`, 2.6); }
        else { const p = fieldAt(A, at); f.coins += f.pay[at]; for (let i = 0; i < f.pay[at]; i++) A.coins.push({ x: p.x + (i - (f.pay[at] - 1) / 2) * 14, y: p.y, t: -i * .12 }); burst(p.x, p.y, 20, COIN.slice(1), 16, 60); title(f); GUARD9.tell(f, l.length ? ['"Hm. I did not expect that"', '"Missed! How did you know?"', '"That is not like you at all!"'][f.all.length % 3] : '"Aha. I will remember that"', 2.2); }
        if (at >= 0) { f.all.push(at); f.seen.push(at); if (f.seen.length > M9.keep) f.seen.shift(); } yield* wait(M9.after);
      }
      if (n < 2) { if (f.hearts < M9.hearts) { f.hearts = Math.min(M9.hearts, f.hearts + 2); burst(hero.x, hero.y, 30, RED.slice(2), 14, 40); } GUARD9.tell(f, n ? '"Impossible. Then I must look more closely"' : '"Beginner\'s luck. Let us raise the stakes"', 2.4); yield* wait(2.4); }
    }
    f.open = 0; GUARD9.tell(f, '"I have watched you the whole time, and I still do not know what you will do next..."', 3); for (let i = 0; i < 5; i++) { burst(A.x + HOUSE[0] + (Math.random() - .5) * 40, A.y + HOUSE[1] + 8, 30 + Math.random() * 50, SMOKE, 16, 50); shake(3); yield* wait(.5); }
    AWAKE.add(A.boss); keepAwake(); A.won = T; flash = .5; A.msg = 'The machine gives up. Whoever has a habit can be read, so against somebody who watches it pays to be hard to predict. Stoxel ' + A.guard + ' wakes up!'; A.msgT = T + 12; const s = GUARD9.stoneOf(A); for (let i = 0; i < 4; i++) burst(s.x, s.y, 10 + i * 16, COIN.slice(1), 22, 90); stop(true);
  };
  // ---------------------------------------------------------------- pictures
  const IRON = R('#15161e #262a36 #3e4454 #5e6678 #8a92a0 #b8bec4'), BRASS = R('#3a2210 #6e4418 #a87428 #d8a848 #f4d88c');
  const house9 = on => own('reader' + (on ? 1 : 0), () => sprite(130, 170, 65, 140, [box(0, 5, 0, 24, 5, 15, IRON, { rd: 1 }), box(0, 31, 0, 18, 22, 11, IRON, { rd: 1.4, p: (x, y, z) => z > 9 && Math.abs(Math.abs(x) - 14) < 1 ? BRASS : z > 9 && y < 20 && Math.abs(x) < 10 && Math.abs((y + 40) % 3) < 1 ? HC.line : null }), ring(0, 38, 11, 9.5, 1.9, BRASS), ball(0, 38, 9, [8.4, 8.4, 5], on ? BOLT : IRON.slice(0, 3), { e: on ? 1 : 0, p: (x, y, z) => z > 11 && Math.hypot(x, y - 38) < 3 ? HC.line : null }), box(0, 55, 0, 14, 3, 9, BRASS, { rd: .8 }), ...[-9, 0, 9].flatMap((x, i) => [limb(V(x, 57, 0), V(x, 63, 0), 1.2, 1.2, IRON), ball(x, 66, 0, 3.4, on ? TILE[i] : IRON.slice(0, 3), { e: on ? 1 : 0 })]), ...[-1, 1].flatMap(q => [limb(V(q * 18, 42, 0), V(q * 28, 34, 3), 2.6, 2.2, IRON), limb(V(q * 28, 34, 3), V(q * 27, 22, 8), 2.2, 1.8, BRASS), ball(q * 27, 20, 8, 3.4, IRON)])], { yaw: 0, pitch: .32, zoom: 1.35 }));
  const coin9 = (X, Y, t) => { const w = Math.abs(Math.cos(t)) * 6.6 + 1; for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) { const d = Math.hypot(i / w, j / 7.6); if (d < 1) px(Math.round(X + i), Math.round(Y + j), COIN[d > .78 ? 0 : d > .55 ? 1 : i < 0 ? 3 : 2], 1, 255); } };
  Object.assign(FIGHTS, { reader: {
    hits: ALL, size: 1, hearts: M9.hearts, guard: 1, event: 1, rest: '"I told you so," says the machine. Take a break, and try to be less like yourself!',
    warm() { task9.push(() => house9(0), () => house9(1), die9); },
    props(A) { A.dice = []; A.coins = []; A.bolts = []; return []; },
    left() { const { A } = fight; return within(A, hero) > 1.45; },
    main: playing,
    always(f, dt) { if ((f.noteT -= dt) <= 0) f.note = ''; },
    idle(A, dt) { for (const l of [A.coins, A.bolts]) for (let i = l.length; i--;) if ((l[i].t += dt) > (l === A.coins ? 1 : .4)) l.splice(i, 1); },
    say(A) { if (fight?.A === A) return fight.note; if (A.msgT > T) return A.msg; if (A.over) return Math.hypot(hero.x - A.x - HOUSE[0], hero.y - A.y - HOUSE[1] - 26) < 44 ? 'The machine is silent. Its last card says: no idea' : GUARD9.sayAfter(A); return hero.x > A.x + 300 && hero.x < A.x + 520 && Math.abs(hero.y - A.y) < 90 ? 'A machine waits in the arena. It says it knows what you will do before you do' : ''; },
    floor(A) {
      const f = fight?.A === A ? fight : null, lit9 = f?.pay && !f.lost; for (let i = 0; i < 3; i++) { const p = fieldAt(A, i), c = TILE[i], r = M9.r, here = f && farFrom(p, hero) < r, turn = f?.open ? f.k * TAU : 0;
        ground(p.x - r, p.y - r / SQ, p.x + r, p.y + r / SQ, (X, Y, q) => { const a = X - p.x, b = (Y - p.y) * SQ, d = Math.hypot(a, b); if (d > r) return; if (!lit9) { if (d > r - 3) glowing(q, c[1], A.over ? 90 : 150, 0); return; } if (d > r - 4) return glowing(q, c[(Math.atan2(a, -b) + TAU) % TAU < turn ? 3 : 1], 235, 1); if (here || d < r - 9 && d > r - 11) glowing(q, c[2], here ? 90 : 120, 4); }); }
      // the arrow: where the hero went last time from here
      if (f?.open && STAGE[f.stage].order) { const now = f.all[f.all.length - 1], to = habit(f); if (to >= 0) { const a = fieldAt(A, now), b = fieldAt(A, to); if (now === to) { ground(a.x - 30, a.y - 26, a.x + 30, a.y + 26, (X, Y, q) => { const d = Math.hypot(X - a.x, (Y - a.y) * SQ); if (d > 21 && d < 27 && (Math.atan2(Y - a.y, X - a.x) + TAU + T * 3) % 2.1 < 1.5) glowing(q, RED[3], 230, 1); }); } else { const g = aim(a, b), L = farFrom(a, b), c = Math.cos(g), s = Math.sin(g); ground(Math.min(a.x, b.x) - 12, Math.min(a.y, b.y) - 12, Math.max(a.x, b.x) + 12, Math.max(a.y, b.y) + 12, (X, Y, q) => { const u = (X - a.x) * c + (Y - a.y) * SQ * s, v = Math.abs((Y - a.y) * SQ * c - (X - a.x) * s); if (u < 34 || u > L - 14) return; const tip = L - 14 - u; if (tip < 22 ? v < tip * .62 : v < 3.5 && ((u - T * 60) % 18 + 18) % 18 < 11) glowing(q, RED[3], 230, 1); }); } } }
    },
    draw(A, live) {
      const f = fight?.A === A ? fight : null, hx = A.x + HOUSE[0], hy = A.y + HOUSE[1], pic = house9(f ? 1 : 0); GUARD9.shadow(pic, hx, hy); live.push({ y: hy + 10, f: () => blit(pic, hx, hy, 0, 245) });
      if (f?.pay) for (let i = 0; i < 3; i++) { const p = fieldAt(A, i), z = yOf(p.x, p.y), n = f.pay[i];
        // the coins it pays, and above them the lamps: one for every visit the machine remembers
        if (f.open) for (let k = 0; k < n; k++) live.push({ y: p.y - 24, f: () => coin9(p.x - camX + (k - (n - 1) / 2) * 18, p.y - z - camY - 30 + Math.sin(T * 3 + k) * 2, T * 3 + k) });
        const c = count(f, i), red = f.stage === 0 && favourite(f) === i, last = f.seen[f.seen.length - 1] === i; live.push({ y: p.y - 23, f: () => { for (let k = 0; k < M9.keep; k++) { const X = p.x - camX + (k - 2) * 17, Y = p.y - z - camY - 58, on = k < c && !(last && k === c - 1 && T * 3 % 1 > .6); disc(X, Y, 7, IRON[0], 0); disc(X, Y, 5.6, on ? (red ? RED[2] : COIN[2]) : IRON[2], on ? 1 : 0); if (on) disc(X - 1.5, Y - 1.5, 2, red ? RED[4] : COIN[3], 1); } } }); }
      for (const d of A.dice || []) { GUARD9.shadow(die9(), d.x, d.y); live.push({ y: d.y, f: () => stamp(die9(), d.x, d.y, d.up) }); }
      for (const q of A.coins || []) if (q.t > 0) live.push({ y: 1e8, f: () => coin9(lerp(q.x, hero.x, q.t * q.t) - camX, lerp(q.y, hero.y, q.t * q.t) - yOf(q.x, q.y) - camY - 30 - Math.sin(q.t * Math.PI) * 46, T * 14) });
      for (const b of A.bolts || []) live.push({ y: b.y + 2, f: () => { let X = b.x - camX; const Y = b.y - yOf(b.x, b.y) - camY, w = 5 * (1 - b.t / .4); for (let j = 0; j < 320; j++) { if (j % 13 === 0) X += (ih(j, b.t * 30 | 0) - .5) * 24 * Math.min(1, j / 40); for (let i = -w - 2 | 0; i <= w + 2; i++) px(Math.round(X + i), Math.round(Y - j), BOLT[Math.abs(i) < w * .5 ? 3 : Math.abs(i) < w ? 2 : 1], 1, 255); } } });
      // the people of the city come to watch and hop when something happens
      if (f) for (let i = 0; i < 26; i++) { const g = Math.PI * (1.06 + .88 * (i + .5) / 26), e = [.66, .76, .86][i % 3], x = Math.round(A.x + Math.cos(g) * 560 * e), y = Math.round(A.y + Math.sin(g) * 330 * e), s = SPR['stocha man' + i % 4]; if (!s || Math.abs(x - camX - W / 2) > W / 2 + 30) continue; const hop = f.open ? 0 : Math.max(0, Math.sin(T * 11 + i * 1.9)) * 7; live.push({ y, f: () => blit(s, x, y, 0, 225, Math.round(hop)) }); }
    },
    lights(A) { const z = yOf(A.x, A.y); if (A.over) return GUARD9.stoneLight(A); if (fight?.A !== A) return [[A.x + HOUSE[0], A.y + HOUSE[1] + 20, 40 + z, 90, .24, .12, .4]]; return [[A.x, A.y + 20, 90 + z, 360, .34, .32, .4], [A.x + HOUSE[0], A.y + HOUSE[1] + 20, 50 + z, 150, .5, .3, .9], ...FIELD.map((_, i) => { const p = fieldAt(A, i), c = TILE[i][2]; return [p.x, p.y, 24 + z, 120, (c & 255) / 560, (c >> 8 & 255) / 560, (c >> 16 & 255) / 560]; })]; },
  } });
}
