// ================================================================ The Dry Season at the Waterhole (an event of world 3, no boss)
// The violet river has made the animals of the savanna ill. They come to the last clean water, and whoever drinks makes it violet too.
// The hero keeps them away from it for four waves. A hit does not kill anybody: it drives the violet out, and the animal runs off, healthy again.
// The bar at the top is the clean water. If it is all spoilt, or the hero has no hearts left, the event starts again.
// Before each wave three scouts arrive. They are a sample: where most of them come from, most of the others will probably come from too.
// The four animals that only live in this world bring their abilities along (the ideas are in regions.js):
//   hyena: hunts the hero, and always attacks from the same side · ostrich: never runs straight, always in a curve to one side
//   giraffe: stands far off and calls, then all others hurry, until somebody hits it · elephant: calm until somebody comes close or hits it, then it stomps a wide ring
{
  const D9 = { hearts: 8, water: 100, back: 15, side: 128, dash: 420, laneW: 20, call: 1.5, hurry: 1.6, hurryFor: 3.4, stompR: 104, stompWarn: 1.15, near: 1.34, pause: 3 };
  const VIO = R('#2a1048 #5a24a0 #9448f0 #c890ff #f4e4ff'), GOLD9 = R('#8c5c28 #dcb45c #f4dc94 #fffbe0'), CLEAN9 = R('#1c4a56 #42908e #a4dccc #f0fffa');
  // hits, speed, size, how much water it spoils in a second
  const KIND = { mosquito: [1, 74, 1, 1.1], hyena: [3, 82, 1.1, 0], ostrich: [3, 100, 1.15, 1.7], giraffe: [4, 60, 1.25, 0], elephant: [6, 34, 1.4, 2.4], old: [14, 28, 2.1, 3.2] };
  const WAVES = [
    ['mosquito', 'mosquito', 'mosquito', 'hyena', 'mosquito', 'mosquito', 'hyena', 'mosquito'],
    ['mosquito', 'ostrich', 'mosquito', 'ostrich', 'hyena', 'ostrich', 'mosquito', 'hyena', 'ostrich'],
    ['ostrich', 'mosquito', 'mosquito', 'giraffe', 'hyena', 'ostrich', 'mosquito', 'giraffe', 'hyena', 'ostrich', 'mosquito'],
    ['mosquito', 'ostrich', 'mosquito', 'elephant', 'hyena', 'mosquito', 'giraffe', 'elephant', 'mosquito', 'old'],
  ];
  const CROWD = [5, 5, 5, 5], TOLD = ['They come to drink, and everyone who drinks spoils the water. Keep them away!', 'Ostriches never run straight. They always come around in a curve', 'A giraffe calls from far away, and all others hurry. Hit it to silence it', 'Elephants stay calm until you come close. Leave the ring when they stomp!'];
  // the four ways to the water, and how likely each is in every wave: one is always the favourite, but which one is drawn anew
  const WAYS = [['west', Math.PI], ['north', -Math.PI / 2], ['east', 0], ['south', Math.PI / 2]], ODDS = [.62, .2, .12, .06];
  const kindOf = k => (k === 'old' ? 'elephant' : k) + '0', ill = A => A.foes.filter(m => !m.well);
  const wetE = (A, p) => Math.hypot((p.x - A.x) / A.pa, (p.y - A.y) / A.pb), open9 = (x, y) => !solid(x, y);
  // what the water looks like is decided by the land itself (moving in land-savanna.js)
  const water = (foul, clean) => { const q = typeof ZL === 'undefined' ? null : ZL.savanna?.moving; if (q) { q.foul = foul; q.clean = clean; } };
  let blue9 = false; const paintBar = on => { if (on === blue9) return; blue9 = on; $('bar').style.background = on ? 'linear-gradient(#a4e8dc, #2f9a92 55%, #17525a)' : ''; };
  // ---------------------------------------------------------------- the animals
  function draw9(f) { let u = Math.random(); for (let i = 0; i < 4; i++) if ((u -= ODDS[i]) < 0) return f.order[i]; return f.order[0]; }
  function send(f, name) {
    const { A } = f, [hp, speed, size, gulp] = KIND[name], k = kindOf(name), L = MON.LIST[k.slice(0, -1)], way = draw9(f), g = WAYS[way][1] + (Math.random() - .5) * .5, x = A.x + Math.cos(g) * A.pa * 2.35, y = A.y + Math.sin(g) * A.pb * 3;
    const m = { k, name, go: L[6], step: L[8], speed: speed * (.93 + Math.random() * .14), gulp, x, y, a: 0, ph: Math.random() * 6, dead: 0, hits: hp, hp, size, up: 0, area: A, hold: 0, wait: 1.2 + Math.random(), white: 190, turn: Math.random() < .5 ? -1 : 1, far: 1, still: 0, goal: g + (Math.random() - .5) * .7 };
    A.foes.push(m); cellKey = ''; burst(x, y, 14, VIO.slice(1), 14, 60); A.rings.push({ x, y, t: 0, l: .8, r: 70, c: VIO }); return way;
  }
  // healthy again: the violet leaves it, and it trots away
  function heal(f, m) { const { A } = f; m.well = 1; m.busy = 0; m.sing = 0; m.hold = .35; if (m.mark) drop(A.marks, m.mark); m.mark = null; for (let i = 0; i < 3; i++) burst(m.x, m.y, 12 + i * 12 * m.size, VIO.slice(1), 20, 80); burst(m.x, m.y, 20, CLEAN9.slice(1), 12, 40); if (m.name === 'old') shake(5); }
  function step(m, x, y, v, dt) { const g = Math.atan2(y - m.y, x - m.x), nx = m.x + Math.cos(g) * v * dt, ny = m.y + Math.sin(g) * v * .8 * dt, was = [m.x, m.y], free = m.well || m.far; if (free || open9(nx, ny) || !open9(m.x, m.y)) { m.x = nx; m.y = ny; } else if (open9(nx, m.y)) m.x = nx; else if (open9(m.x, ny)) m.y = ny; m.a = Math.atan2(x - m.x, y - m.y); m.still = Math.hypot(m.x - was[0], m.y - was[1]) < v * dt * .25 ? m.still + dt : 0; m.ph += dt * m.step * (v > 140 ? 1.6 : 1); }
  const bump = (f, m, r) => { if (sore > 0 || farFrom(m, hero) > r) return; hurt(m.x, m.y, .8); m.hold = Math.max(m.hold, .8); };
  function live9(f, m, dt) {
    const { A } = f, E = wetE(A, m), hurry = f.hurry > 0 && m.name !== 'giraffe' ? D9.hurry : 1; if (m.white > 0) m.white = Math.max(0, m.white - dt * 240); if (m.hold > 0) { m.hold -= dt; return; }
    if (m.well) { const g = Math.atan2((m.y - A.y) / A.pb, (m.x - A.x) / A.pa); step(m, A.x + Math.cos(g) * A.pa * 4, A.y + Math.sin(g) * A.pb * 4, 150, dt); if (E > 2.9) { drop(A.foes, m); cellKey = ''; } return; }
    if (m.far && E < 1.75) m.far = 0; m.sips = false; if (m.busy) return; m.wait -= dt * hurry; const d = farFrom(m, hero);
    if (m.name === 'hyena') return hyena(f, m, dt, d, hurry); if (m.name === 'giraffe') return giraffe(f, m, dt, E);
    if (m.gulp >= 2 && m.wait <= 0 && !m.far && (d < 92 * Math.sqrt(m.size) || m.angry)) { m.busy = 1; m.angry = 0; return task(stomp(f, m)); }
    // to the edge of the water; the ostrich runs around it at the same time
    if (m.name === 'ostrich' && E > 1.3) m.goal = Math.atan2((m.y - A.y) / A.pb, (m.x - A.x) / A.pa) + m.turn * clamp((E - 1.1) * 1.1, 0, 1.15);
    const x = A.x + Math.cos(m.goal) * A.pa * 1.13, y = A.y + Math.sin(m.goal) * A.pb * 1.16, edge = Math.hypot(x - m.x, y - m.y) < 9 || E < 1.26 && m.still > .15;
    if (edge) { m.sips = true; m.a = Math.atan2(A.x - m.x, A.y - m.y); if (m.go === 'fly') m.ph += dt * m.step; f.m.hp -= m.gulp * hurry * dt; if (Math.random() < dt * 7) burst(m.x + (A.x - m.x) * .16, m.y + (A.y - m.y) * .16, 5, VIO.slice(1), 3, 26); } else step(m, x, y, m.speed * hurry, dt);
    if (m.name !== 'mosquito' && !m.sips) bump(f, m, 12 + m.size * 7);
  }
  // it walks to its favourite side of the hero, always the same one, and from there it leaps
  function hyena(f, m, dt, d, hurry) {
    const x = hero.x + f.bias * D9.side, y = hero.y, ready = Math.hypot(x - m.x, y - m.y) < 26 || m.still > 1; if (ready && m.wait <= 0 && d < 260 && !f.A.foes.some(q => q.leap)) { m.busy = 1; m.leap = 1; return task(leap(f, m)); }
    if (!ready) step(m, x, y, m.speed * hurry * (d > 300 ? 1.7 : 1), dt); else { turnTo(m, hero); m.still = Math.max(0, m.still - dt * .2); }
  }
  const leap = function* (f, m) {
    const { A } = f; let g = aim(m, hero); const l = m.mark = { type: 'lane', x: m.x, y: m.y, g, u0: 12, len: 90, w: D9.laneW, dash: 1 }; A.marks.push(l); yield* during(.6, k => { if (m.well) return; g = aim(m, hero); l.g = g; l.x = m.x; l.y = m.y; l.len = 90 + 150 * k; turnTo(m, hero); }); l.dash = 0; yield* wait(.42); drop(A.marks, l); m.mark = null; let u = 0;
    while (u < 235 && !m.well) { const dt = yield, p = ahead(m, g, D9.dash * dt); if (!open9(p.x, p.y)) break; m.x = p.x; m.y = p.y; m.up = Math.sin(Math.min(1, u / 235) * Math.PI) * 14; u += D9.dash * dt; m.ph += dt * 20; if (farFrom(m, hero) < D9.laneW + 2) hurt(m.x, m.y, 1); }
    m.up = 0; m.leap = 0; if (m.well) return; burst(m.x, m.y, 3, DUSTC, 10, 50); f.leaps = (f.leaps || 0) + 1; if (f.leaps === 2) GUARD9.once(f, 'bias', 'Have you noticed? The hyenas always attack from the ' + (f.bias < 0 ? 'left' : 'right') + '. That is called a bias', 5); yield* wait(.8); m.busy = 0; m.wait = 1.4 + Math.random();
  };
  function giraffe(f, m, dt, E) { const { A } = f; if (E > 1.95) return step(m, A.x + Math.cos(m.goal) * A.pa * 1.8, A.y + Math.sin(m.goal) * A.pb * 1.8, m.speed, dt); turnTo(m, hero); if (m.wait <= 0 && ill(A).length > 1) { m.busy = 1; task(call(f, m)); } }
  const call = function* (f, m) { m.sing = .01; yield* during(D9.call, (k, dt) => { if (m.well || !m.sing) return; m.sing = Math.max(.01, k); turnTo(m, hero); if (Math.floor(k * 4) !== Math.floor((k - dt / D9.call) * 4)) f.A.rings.push({ x: m.x, y: m.y, t: 0, l: .6, r: 80, c: GOLD9 }); }); if (!m.well && m.sing) { f.hurry = D9.hurryFor; for (const q of ill(f.A)) if (q !== m) burst(q.x, q.y, 20, GOLD9, 6, 40); } m.sing = 0; m.busy = 0; m.wait = 4.6 + Math.random() * 2; };
  const stomp = function* (f, m) { const { A } = f, r = D9.stompR * Math.sqrt(m.size / 1.4), p = m.mark = { type: 'pie', x: m.x, y: m.y, r, k: 0 }; A.marks.push(p); turnTo(m, hero); yield* during(D9.stompWarn, k => { p.k = k; if (!m.well) m.up = k > .55 ? Math.sin((k - .55) / .45 * Math.PI) * 16 : 0; }); drop(A.marks, p); m.mark = null; m.up = 0; if (m.well) return; shake(5); for (let i = 0; i < 3; i++) burst(m.x, m.y, 3, DUSTC, 20, 80 + i * 30); A.rings.push({ x: m.x, y: m.y, t: 0, l: .5, r, c: GOLD9 }); if (farFrom(p, hero) < r) hurt(m.x, m.y, 1.3); yield* wait(.9); m.busy = 0; m.wait = 2.6 + Math.random(); };
  // ---------------------------------------------------------------- the event itself
  const season = function* (f) {
    const { A } = f; f.last = true; /* no finale of the usual kind */ f.hurry = 0; f.bias = Math.random() < .5 ? -1 : 1; f.m.hits = f.m.hp = D9.water;
    for (const [n, list] of WAVES.entries()) {
      f.wave = n; const o = f.order = [0, 1, 2, 3]; for (let i = 3; i; i--) { const j = Math.random() * (i + 1) | 0; [o[i], o[j]] = [o[j], o[i]]; } if (o[0] === 3) [o[0], o[1]] = [o[1], o[0]]; // hardly ever from the south, where the view is worst
      $('foe').textContent = `The Dry Season, wave ${n + 1} of ${WAVES.length}`; GUARD9.tell(f, TOLD[n], 5); yield* wait(n ? 1.4 : 2);
      const from = []; for (const k of list.slice(0, 3)) { from.push(send(f, k)); yield* wait(.35); }
      const most = from.find(w => from.filter(v => v === w).length > 1); yield* wait(1.7); GUARD9.tell(f, most === undefined ? 'Three scouts, three directions. That sample does not help much' : `Most scouts came from the ${WAYS[most][0]}. Probably most of the others will too`, 4.5); yield* wait(1.6);
      for (const k of list.slice(3)) { while (ill(A).length >= CROWD[n]) yield; send(f, k); yield* wait(k === 'old' ? 0 : .8); }
      while (ill(A).length) yield;
      f.m.hp = Math.min(D9.water, f.m.hp + D9.back); if (f.hearts < D9.hearts) { f.hearts = Math.min(D9.hearts, f.hearts + 3); burst(hero.x, hero.y, 30, RED.slice(2), 14, 40); } A.rings.push({ x: A.x, y: A.y, t: 0, l: 1.4, r: 230, c: CLEAN9 });
      if (n < WAVES.length - 1) { GUARD9.tell(f, 'Wave ' + (n + 1) + ' is over. The spring washes out some of the violet', D9.pause); yield* wait(D9.pause); }
    }
    AWAKE.add(A.boss); keepAwake(); A.won = T; flash = .4; A.msg = 'The dry season is over. The water stays clean, and the herds come back to drink. East of here, in the Regression Rift, Stoxel 11 wakes up!'; A.msgT = T + 10; for (let i = 0; i < 6; i++) burst(A.x + (i - 2.5) * 60, A.y, 8, CLEAN9.slice(1), 22, 90); stop(true); A.props = [];
  };
  // afterwards healthy animals stand around the water: name, angle, distance, size
  const GUESTS = [['elephant', -2.5, 1.36, 1.4], ['elephant', -2.05, 1.42, .95], ['giraffe', -.95, 1.42, 1.25], ['ostrich', -.35, 1.3, 1.1], ['ostrich', -.12, 1.42, 1], ['bison', 2.75, 1.36, 1.1], ['giraffe', .55, 1.42, 1.1]];
  const guests = A => GUESTS.map(([n, g, e, size], i) => { const L = MON.LIST[n], x = A.x + Math.cos(g) * A.pa * e, y = A.y + Math.sin(g) * A.pb * e; return { k: n + '0', name: 'guest', go: L[6], step: L[8], speed: 0, x, y, a: Math.atan2(A.x - x, A.y - y), ph: i, dead: 0, hits: 1, hp: 1, size, up: 0, area: A, tame: 1 }; });
  Object.assign(FIGHTS, { drought: {
    hits: D9.water, size: 1, hearts: D9.hearts, guard: 1, event: 1, rest: 'They have pushed you away from the water. Catch your breath and try again!',
    warm() { for (const k in KIND) for (let i = 0; i < 8; i++) for (let y = 0; y < 8; y++) askPose([kindOf(k), y, i, 0, KIND[k][2]]); },
    props(A) { A.rings = []; water(0, AWAKE.has(A.boss)); return []; },
    // it begins when somebody steps up to the water
    near(A) { return wetE(A, hero) < D9.near; },
    left() { return within(fight.A, hero) > 1.25; },
    main: season,
    always(f, dt) {
      if ((f.noteT -= dt) <= 0) f.note = ''; const { A } = f; f.hurry -= dt; paintBar(true);
      for (const m of A.foes.slice()) { live9(f, m, dt); if (fight !== f) return; }
      for (const a of A.foes) for (const b of A.foes) if (a !== b && !a.busy && !a.well && !b.well && !a.sips) { const x = a.x - b.x, y = a.y - b.y, d = Math.hypot(x, y * SQ), r = 10 * (a.size + b.size); if (d < r && d > .1) { const k = (r - d) * dt * 5, nx = a.x + x / d * k, ny = a.y + y / d * k; if (open9(nx, ny)) { a.x = nx; a.y = ny; } } }
      water(1 - clamp(f.m.hp / D9.water, 0, 1), false); if (f.m.hp <= 0) { this.rest = 'All the water is violet. It will take a while to clear up, then try again!'; f.lost = true; } else this.rest = 'They have pushed you away from the water. Catch your breath and try again!';
      if (f.m.hp < 35) GUARD9.once(f, 'low', 'Only little clean water is left!', 3);
    },
    struck(f, m, n) {
      if (m.well || m.tame) return true; m.hp -= n; m.sting = .12; burst(m.x + (hero.x - m.x) * .3, m.y + (hero.y - m.y) * .3, 16, VIO.slice(2), 12, 50); if (m.sing) { m.sing = 0; GUARD9.once(f, 'hush', 'The giraffe is silent. The others slow down', 2.5); } if (m.hp <= 0) { heal(f, m); return true; }
      if (m.gulp >= 2) m.angry = 1; else if (!m.busy) { const p = ahead(m, aim(hero, m), 20); if (open9(p.x, p.y)) { m.x = p.x; m.y = p.y; } m.hold = Math.max(m.hold, .4); } return true;
    },
    idle(A, dt) { for (let i = A.rings.length; i--;) if ((A.rings[i].t += dt) > A.rings[i].l) A.rings.splice(i, 1); if (fight?.A !== A) paintBar(false); if (A.over && !A.foes.length) { A.foes = guests(A); water(0, true); cellKey = ''; } if (A.over) for (const m of A.foes) m.a += Math.sin(T * .4 + m.ph * 2) * dt * .04; },
    say(A) { if (fight?.A === A) return fight.note; if (A.msgT > T) return A.msg; return A.over ? GUARD9.sayAfter(A) : ''; },
    floor(A) { for (const o of A.rings) { const k = o.t / o.l, r = o.r * Math.sqrt(k); ground(o.x - r, o.y - r / SQ, o.x + r, o.y + r / SQ, (X, Y, q) => { const d = Math.hypot(X - o.x, (Y - o.y) * SQ); if (d < r && d > r - 3.5) glowing(q, o.c[3], 230 * (1 - k) | 0, 1); }); } },
    draw(A, live) {
      const f = fight?.A === A ? fight : null; if (!f) return;
      for (const m of A.foes) {
        const high = MON.LIST[m.k.slice(0, -1)][3] * m.size * .55 + (m.up || 0);
        if (m.sing) live.push({ y: m.y + 30, f: () => { const X = Math.round(m.x - camX), Y = Math.round(m.y - yOf(m.x, m.y) - camY - high - 6); for (let i = -11; i <= 11; i++) for (let j = 0; j < 3; j++) px(X + i, Y + j, (i + 11) / 22 < m.sing ? GOLD9[j ? 1 : 2] : VIO[0], 1, 255); } });
        // whoever is still ill smokes violet
        if (!m.well && Math.random() < .16) parts.push({ x: m.x + (Math.random() - .5) * 18 * m.size, y: m.y, z: 6 + (m.up || 0) + Math.random() * 22 * m.size, vx: 0, vy: 0, vz: 14, t: 0, l: .55, c: f.hurry > 0 && m.name !== 'giraffe' ? GOLD9 : VIO.slice(1) });
      }
    },
    lights(A) { const l = [], z = yOf(A.x, A.y); if (A.over) l.push([A.x, A.y, 30 + z, 210, .06, .22, .22], ...GUARD9.stoneLight(A)); if (fight?.A === A) for (const m of A.foes) if (!m.well) l.push([m.x, m.y, 14 + yOf(m.x, m.y), 54, .26, .1, .46]); return l; },
  } });
}
