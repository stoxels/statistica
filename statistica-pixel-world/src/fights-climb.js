// ================================================================ The Landslide on the Bell Curve Massif (an event of world 1, no boss)
// Whoever wants to climb to Stoxel 13 has to get through five waves of monsters. They come out of the Stoxel and run down the mountain path.
// A violet curtain closes the path. After every wave it moves up to the next stretch, after the fifth it is gone for good.
// The four monsters that only live in this world bring their abilities along (the ideas are in regions.js):
//   marmot: whistles, then all others are faster, until somebody hits it · cairn: throws its own stones and gets smaller with each
//   ram: charges, and nobody knows how far · eagle: circles high up and dives at its shadow; only on the ground can it be hit
// The area (things-peaks.js) brings trail (points of the path from the foot to the Stoxel) and gates (the places of the curtain, as numbers of points).
{
  const C9 = { hearts: 8, pause: 3.2, gap: .62, run: 235, hurry: 1.55, hurryFor: 3.2, whistle: 1.3, stoneR: 35, stoneWarn: 1.2, lane: 21, ramSpeed: 370, diveR: 38, diveWarn: 1.3, sit: 2 };
  const VIO = R('#2a1048 #5a24a0 #9448f0 #c890ff #f4e4ff'), GOLD9 = R('#8c5c28 #dcb45c #f4dc94 #fffbe0');
  // hits, speed when it is after the hero, size (cairns: one size for every stone they still have)
  const KIND = { slime: [2, 52, 1], rat: [1, 72, 1], beetle: [3, 48, 1], spider: [2, 64, 1], bat: [2, 74, 1], marmot: [3, 78, 1.15], ram: [4, 50, 1.15], cairn: [5, 46, [.8, 1.05, 1.3]], great: [16, 32, [.8, 1.05, 1.3, 1.7, 2.1]], eagle: [4, 120, 1.15] };
  const WAVES = [
    ['slime', 'rat', 'slime', 'rat', 'rat', 'slime'],
    ['beetle', 'marmot', 'rat', 'beetle', 'spider', 'marmot', 'spider', 'rat'],
    ['spider', 'cairn', 'bat', 'beetle', 'cairn', 'bat', 'spider', 'cairn', 'beetle', 'bat'],
    ['ram', 'bat', 'marmot', 'spider', 'ram', 'spider', 'rat', 'cairn', 'bat', 'ram', 'marmot'],
    ['eagle', 'beetle', 'ram', 'eagle', 'cairn', 'spider', 'marmot', 'bat', 'rat', 'eagle', 'cairn', 'spider', 'great'],
  ];
  // how many may be on the mountain at the same time, and how many may charge, throw or dive at once
  const CROWD = [4, 5, 5, 5, 5], SPECIAL = [1, 1, 1, 1, 1];
  const TOLD = ['Something is coming down the mountain!', 'Marmots! Their whistle makes all the others faster. Hit them first', 'Cairns throw their own stones, and shrink with every throw', 'Rams! Nobody knows how far they will charge. Step aside, not back', 'Eagles dive at their shadow. Hit them while they sit. And the Great Cairn is coming down too!'];
  const WORTH = k => KIND[k][0], ALL = WAVES.flat().reduce((n, k) => n + WORTH(k), 0), kindOf = k => (k === 'great' ? 'cairn' : k) + '0';
  const { shadow } = GUARD9;
  // the nearest point of the path: its number and how far away it is
  const nearest = (A, p) => { let b = 0, d = 1e9; for (let i = 0; i < A.trail.length; i++) { const q = A.trail[i], e = (q[0] - p.x) ** 2 + (q[1] - p.y) ** 2; if (e < d) { d = e; b = i; } } return [b, Math.sqrt(d)]; };
  const open9 = (x, y) => !solid(x, y) && !nearE(x, y, e => e.rad && Math.abs(e.x - x) < 45 && Math.hypot(x - e.x, (y - e.y) * 1.7) < e.rad);
  // ---------------------------------------------------------------- the curtain
  const across = (A, i) => { const a = A.trail[Math.max(0, i - 3)], b = A.trail[Math.min(A.trail.length - 1, i + 3)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  function curtain(A, n) { A.gate = n; const i = A.gates[n]; A.props = i === undefined ? [] : [-26, -13, 0, 13, 26].map(k => { const [u, v] = across(A, i); return { x: A.trail[i][0] + u * k, y: A.trail[i][1] + v * k, rad: 15 }; }); }
  const flash9 = (A, x, y, n = 20) => { for (let i = 0; i < 3; i++) burst(x, y, 8 + i * 14, VIO.slice(1), n, 80); };
  // ---------------------------------------------------------------- the monsters
  function send(f, name) {
    const { A } = f, [hp, speed, size] = KIND[name], k = kindOf(name), L = MON.LIST[k.slice(0, -1)], many = Array.isArray(size), top = A.trail.length - 1, [x, y] = A.trail[top], side = (Math.random() - .5) * 26;
    const m = { k, name, go: L[6], step: L[8], speed: speed * (.92 + Math.random() * .16), x: x + side, y: y + side * .4, side, a: 0, ph: Math.random() * 6, dead: 0, hits: hp, hp, sizes: many ? size : null, size: many ? size[size.length - 1] : size, stones: many ? size.length - 1 : 0, up: name === 'eagle' ? 10 : 0, area: A, at: top, run: 1, hold: 0, wait: 1 + Math.random() * 1.6, white: 200, still: 0 };
    A.foes.push(m); cellKey = ''; flash9(A, m.x, m.y, 9); A.rings.push({ x, y, t: 0, l: .9, r: 90, c: VIO });
  }
  function bye(f, m) { const { A } = f; drop(A.foes, m); cellKey = ''; if (m.mark) drop(A.marks, m.mark); f.left -= WORTH(m.name); burst(m.x, m.y, 10 + (m.up || 0), dustOf(m.k), 34, 70); burst(m.x, m.y, 14 + (m.up || 0), VIO.slice(1), 20, 60); if (m.name === 'great') { shake(6); for (let i = 0; i < 4; i++) burst(m.x + (Math.random() - .5) * 40, m.y, 10 + i * 14, DUSTC, 20, 90); } }
  // one step towards a point; along a wall it slides, and with nowhere to go it goes back to the path
  function step(m, x, y, v, dt, free) { const g = Math.atan2(y - m.y, x - m.x), nx = m.x + Math.cos(g) * v * dt, ny = m.y + Math.sin(g) * v * .8 * dt, was = [m.x, m.y]; if (free || open9(nx, ny) || !open9(m.x, m.y)) /* free: on the path nothing is in the way */ { m.x = nx; m.y = ny; } else if (open9(nx, m.y)) m.x = nx; else if (open9(m.x, ny)) m.y = ny; m.a = Math.atan2(x - m.x, y - m.y); m.still = Math.hypot(m.x - was[0], m.y - was[1]) < v * dt * .25 ? m.still + dt : 0; m.ph += dt * m.step * (v > 150 ? 1.7 : 1); }
  const clear9 = (a, b) => { const n = Math.ceil(Math.hypot(a.x - b.x, a.y - b.y) / 9); for (let i = 1; i < n; i++) if (!open9(lerp(a.x, b.x, i / n), lerp(a.y, b.y, i / n))) return false; return true; };
  // Where the monster has to go to reach the hero: straight ahead if nothing is in the way, else along the path to the point next to the hero. far: how much of the path lies between them
  function lead(f, m) { const { A } = f, i = m.at, gap = f.at[0] - i; if (farFrom(m, hero) < 240 && clear9(m, hero) || Math.abs(gap) < 3) return { x: hero.x, y: hero.y, far: 0 }; const way = gap > 0 ? 1 : -1, last = A.trail.length - 1, k = m.side * .4;
    // the next point to walk to is kept until it is reached; the nearest one would jump from side to side in a sharp bend
    if (m.goal === undefined || m.way !== way || Math.abs(m.goal - i) > 9) { m.goal = clamp(i + way * 3, 0, last); m.way = way; } while (m.goal > 0 && m.goal < last && Math.hypot(A.trail[m.goal][0] + k - m.x, A.trail[m.goal][1] + k * .5 - m.y) < 9) m.goal += way;
    const q = A.trail[m.goal]; return { x: q[0] + k, y: q[1] + k * .5, far: Math.abs(gap) * 7 }; }
  const bump = (f, m, r, back = 1) => { if (sore > 0 || farFrom(m, hero) > r) return; hurt(m.x, m.y, .8 * back); m.hold = 1.1; f.by ||= {}; f.by[m.name] = (f.by[m.name] || 0) + 1; };
  function live9(f, m, dt) {
    const { A } = f; if (m.white > 0) m.white = Math.max(0, m.white - dt * 260); if (m.busy) return; m.at = nearest(A, m)[0]; if (m.hold > 0) { m.hold -= dt; return; }
    const to = lead(f, m), d = farFrom(m, hero), fast = f.hurry > 0 && m.name !== 'marmot' ? C9.hurry : 1;
    if (m.still > 1.2) { const q = A.trail[m.at]; m.x += clamp(q[0] - m.x, -90 * dt, 90 * dt); m.y += clamp(q[1] - m.y, -90 * dt, 90 * dt); if (Math.hypot(q[0] - m.x, q[1] - m.y) < 4) { m.still = m.side = 0; m.goal = undefined; } return; }
    if (m.name === 'eagle') return eagle(f, m, dt, d);
    // down the mountain at a run, until the hero is near
    if (m.run) { if (to.far > 150) return step(m, to.x, to.y, C9.run, dt, true); m.run = 0; }
    m.wait -= dt * fast; const free = A.foes.filter(q => q.busy && !q.stars && q.name !== 'marmot').length < SPECIAL[f.wave];
    if (m.name === 'marmot' && A.foes.some(q => q.name !== 'marmot')) { /* alone it has nobody to whistle for: then it comes itself */ if (m.wait <= 0 && !to.far && d < 330) { m.busy = 1; return task(whistle(f, m)); } const g = A.gates[A.gate], above = g !== undefined && m.at > g - 8 && f.at[0] <= g; /* never where nobody can reach it */ if (d < 130 && !above) { const p = ahead(m, aim(hero, m), 60); if (nearest(A, p)[0] < g - 8) return step(m, p.x, p.y, m.speed, dt); return turnTo(m, hero); } if (d > 210 || to.far || above) step(m, to.x, to.y, m.speed, dt, to.far > 0); else turnTo(m, hero); return; }
    if (m.stones && !to.far && d < 260 && m.wait <= 0 && free) { m.busy = 1; return task(toss(f, m)); }
    if (m.stones && d < 150 && !to.far) { turnTo(m, hero); return bump(f, m, 24 * m.size); }
    if (m.name === 'ram' && !to.far && d < 210 && m.wait <= 0 && free) { m.busy = 1; return task(charge(f, m)); }
    step(m, to.x, to.y, m.speed * fast * (m.name === 'ram' && d < 90 ? .4 : 1), dt, to.far > 0); bump(f, m, m.sizes ? 12 + m.size * 8 : 18);
  }
  // the marmot stands up and whistles; a hit stops it
  const whistle = function* (f, m) { m.sing = .01; yield* during(C9.whistle, (k, dt) => { if (m.hp <= 0 || !m.sing) return; m.sing = Math.max(.01, k); turnTo(m, hero); if (Math.floor(k * 4) !== Math.floor((k - dt / C9.whistle) * 4)) f.A.rings.push({ x: m.x, y: m.y, t: 0, l: .6, r: 70, c: GOLD9 }); }); if (m.hp > 0 && m.sing) { f.hurry = C9.hurryFor; for (const q of f.A.foes) if (q !== m) burst(q.x, q.y, 20 + (q.up || 0), GOLD9, 6, 40); } m.sing = 0; m.busy = 0; m.wait = 5 + Math.random() * 2; };
  // the cairn takes its topmost stone and throws it. The great one throws three at once
  const toss = function* (f, m) { turnTo(m, hero); m.lift = .01; yield* during(.45, k => { m.lift = k; }); m.lift = 0; if (m.hp <= 0) return; m.stones--; m.size = m.sizes[m.stones]; cellKey = ''; const n = m.name === 'great' ? 3 : 1, a = Math.random() * TAU; for (let i = 0; i < n; i++) { const g = a + i * TAU / 3, r = i ? 78 : 0, q = i && f.at[1] < 44 && f.A.trail[f.at[0] + (i === 1 ? 15 : -15)]; /* on the path: before and behind the hero */ if (q) task(stoneAt(f, m, ...q)); else task(stoneAt(f, m, hero.x + Math.cos(g) * r, hero.y + Math.sin(g) * r / SQ)); } yield* wait(.9); m.busy = 0; m.wait = (m.name === 'great' ? 1.6 : 2.4) + Math.random(); };
  const stoneAt = function* (f, m, x, y) { const { A } = f, p = { type: 'pie', x, y, r: C9.stoneR, k: 0 }, o = { x: m.x, y: m.y, up: 40 }, x0 = m.x, y0 = m.y, h = 26 + m.size * 22; A.marks.push(p); A.flying.push(o); yield* during(C9.stoneWarn, k => { p.k = k; o.x = lerp(x0, x, k); o.y = lerp(y0, y, k); o.up = h * (1 - k) + Math.sin(k * Math.PI) * 90; }); drop(A.marks, p); drop(A.flying, o); burst(x, y, 6, DUSTC, 26, 80); shake(2.5); if (farFrom(p, hero) < C9.stoneR) hurt(x, y, .9); };
  // the ram scrapes the ground, then runs: the lane shows where, but not how far. Afterwards it needs a rest
  const charge = function* (f, m) {
    const { A } = f; let g = aim(m, hero); const l = m.mark = { type: 'lane', x: m.x, y: m.y, g, u0: 12, len: 90, w: C9.lane, dash: 1 }; A.marks.push(l); yield* during(.75, (k, dt) => { if (m.hp <= 0) return; let w = aim(m, hero) - g; w = Math.atan2(Math.sin(w), Math.cos(w)); g += clamp(w, -3 * dt, 3 * dt); l.g = g; l.x = m.x; l.y = m.y; l.len = 90 + 220 * k; m.a = Math.atan2(Math.cos(g), Math.sin(g) / SQ); m.ph += dt * 16; if (Math.random() < dt * 22) burst(m.x, m.y, 1, DUSTC, 2, 30); });
    l.dash = 0; yield* wait(.6); drop(A.marks, l); m.mark = null; if (m.hp <= 0) return; const far = 130 + Math.random() * 240; let u = 0;
    while (u < far && m.hp > 0) { const dt = yield, p = ahead(m, g, C9.ramSpeed * dt); if (!open9(p.x, p.y)) { shake(3); burst(m.x, m.y, 12, DUSTC, 18, 70); break; } m.x = p.x; m.y = p.y; u += C9.ramSpeed * dt; m.ph += dt * 24; if (Math.random() < dt * 40) burst(m.x, m.y, 2, DUSTC, 2, 40); if (farFrom(m, hero) < C9.lane + 1) hurt(m.x, m.y, 1.25); }
    m.stars = 1; yield* wait(1.7); m.stars = 0; m.busy = 0; m.wait = 1.6 + Math.random() * 1.4;
  };
  // the eagle flies over land and rock alike
  function eagle(f, m, dt, d) { m.up = Math.min(84, (m.up || 0) + dt * 90); m.turn = (m.turn ?? Math.random() * TAU) + dt * 1.5; m.wait -= dt; const x = hero.x + Math.cos(m.turn) * 105, y = hero.y + Math.sin(m.turn) * 72, far = Math.hypot(x - m.x, y - m.y), v = Math.min(far, (d > 260 ? 260 : 170) * dt); m.a = Math.atan2(x - m.x, y - m.y); if (far > 1) { m.x += (x - m.x) / far * v; m.y += (y - m.y) / far * v; } m.ph += dt * m.step * 1.4; if (m.wait <= 0 && d < 170 && m.up > 80 && f.A.foes.filter(q => q.busy && !q.stars && q.name !== 'marmot').length < SPECIAL[f.wave]) { m.busy = 1; task(dive(f, m)); } }
  const dive = function* (f, m) { const { A } = f, p = m.mark = { type: 'pie', x: hero.x, y: hero.y, r: C9.diveR, k: 0 }, x0 = m.x, y0 = m.y; A.marks.push(p); yield* during(C9.diveWarn, (k, dt) => { const s = Math.max(0, (k - .55) / .45) ** 2; p.k = k; if (k < .35) { p.x += (hero.x - p.x) * Math.min(1, dt * 5); p.y += (hero.y - p.y) * Math.min(1, dt * 5); } m.x = lerp(x0, p.x, s); m.y = lerp(y0, p.y, s); m.up = lerp(84 + 14 * Math.min(1, k * 2.5), 0, s); m.a = Math.atan2(p.x - x0, p.y - y0); m.ph += dt * 20; }); drop(A.marks, p); m.mark = null; m.up = 0; burst(m.x, m.y, 4, DUSTC, 18, 70); shake(2); if (farFrom(p, hero) < C9.diveR) hurt(p.x, p.y, 1); m.stars = 1; yield* wait(C9.sit); m.stars = 0; m.busy = 0; m.wait = 2.2 + Math.random() * 2; };
  // ---------------------------------------------------------------- the event itself
  const climb = function* (f) {
    const { A } = f; f.last = true; /* no finale of the usual kind */ f.left = ALL; f.hurry = 0; f.m.hits = ALL; f.m.hp = ALL;
    for (const [n, list] of WAVES.entries()) {
      f.wave = n; $('foe').textContent = `The Landslide, wave ${n + 1} of ${WAVES.length}`; GUARD9.tell(f, TOLD[n], 5.5); A.rings.push({ x: A.trail.at(-1)[0], y: A.trail.at(-1)[1], t: 0, l: 1.4, r: 170, c: VIO }); yield* during(n ? 1.2 : 1.6, k => { shake(k * 2); });
      for (const k of list) { while (A.foes.length >= CROWD[n]) yield; send(f, k); yield* wait(k === 'great' ? 0 : C9.gap); }
      while (A.foes.length) yield;
      const [x, y] = A.trail[A.gates[n]]; flash9(A, x, y, 30); shake(4); if (f.hearts < C9.hearts) { f.hearts = Math.min(C9.hearts, f.hearts + 3); burst(hero.x, hero.y, 30, RED.slice(2), 14, 40); } curtain(A, n + 1);
      if (n < WAVES.length - 1) { GUARD9.tell(f, 'Wave ' + (n + 1) + ' is beaten. The curtain moves up the path', C9.pause); yield* wait(C9.pause); }
    }
    AWAKE.add(A.boss); keepAwake(); A.won = T; flash = .5; A.msg = 'The mountain is quiet again. The way up to Stoxel 13 is free!'; A.msgT = T + 8; for (const i of A.gates) flash9(A, ...A.trail[i], 12); stop(true); A.props = []; A.flying = [];
  };
  Object.assign(FIGHTS, { climb: {
    hits: ALL, size: 1, hearts: C9.hearts, guard: 1, event: 1, rest: 'The monsters pushed you off the mountain. Catch your breath and try again!',
    warm() { const l = new Set(); for (const k in KIND) for (const s of [KIND[k][2]].flat()) l.add(kindOf(k) + ',' + s); for (const q of l) { const [k, s] = q.split(','); for (let i = 0; i < 8; i++) for (let y = 0; y < 8; y++) askPose([k, y, i, 0, +s]); } },
    props(A) { A.rings = []; A.flying = []; A.foot = Math.max(0, A.gates[0] - 14); curtain(A, 0); if (AWAKE.has(A.boss)) A.props = []; return A.props; },
    // it begins when somebody sets foot on the path; nobody who comes down from above starts it
    near(A) { const [i, d] = nearest(A, hero); return d < 40 && i > A.gates[0] * .3 && i < A.gates[0]; },
    left() { return nearest(fight.A, hero)[1] > 400; },
    main: climb,
    always(f, dt) { if ((f.noteT -= dt) <= 0) f.note = ''; const { A } = f; f.at = nearest(A, hero); f.hurry -= dt; f.m.hp = Math.max(1, f.left);
      for (const m of A.foes.slice()) { live9(f, m, dt); if (fight !== f) return; }
      // they do not stand inside each other
      for (const a of A.foes) for (const b of A.foes) if (a !== b && !a.busy && !(a.up > 9) && !(b.up > 9)) { const x = a.x - b.x, y = a.y - b.y, d = Math.hypot(x, y * SQ), r = 11 * (a.size + b.size); if (d < r && d > .1) { const k = (r - d) * dt * 5, nx = a.x + x / d * k, ny = a.y + y / d * k; if (open9(nx, ny)) { a.x = nx; a.y = ny; } } } },
    struck(f, m, n) { if (m.up > 24) { burst(m.x, m.y, m.up, WHITE, 4, 30); return true; } m.hp -= n; m.sting = .12; burst(m.x + (hero.x - m.x) * .3, m.y + (hero.y - m.y) * .3, 16, WHITE, 12, 50); if (m.sing) { m.sing = 0; GUARD9.once(f, 'hush', 'You stopped its whistle!', 2.5); } if (m.hp <= 0) { bye(f, m); return true; } if (!m.busy && m.name !== 'great') { const p = ahead(m, aim(hero, m), m.name === 'cairn' ? 5 : 19); if (open9(p.x, p.y)) { m.x = p.x; m.y = p.y; } m.hold = Math.max(m.hold, .38); } return true; },
    // the curtain stands open for somebody who is already above it
    idle(A, dt) { for (let i = A.rings.length; i--;) if ((A.rings[i].t += dt) > A.rings[i].l) A.rings.splice(i, 1); if (!A.props.length) return; const [i, d] = nearest(A, hero), above = d < 60 && i > A.gates[A.gate] + 3 || hero.y < A.trail.at(-1)[1] - 30; for (const p of A.props) p.rad = above ? 0 : 15; },
    say(A) { if (fight?.A === A) return fight.note; if (A.msgT > T) return A.msg; if (A.over || fight) return ''; const [i, d] = nearest(A, hero); return d < 90 && i < A.gates[0] ? 'A violet curtain closes the path. High above, Stoxel 13 rumbles' : ''; },
    floor(A) { if (A.props.length) { const i = A.gates[A.gate], [u, v] = across(A, i), [x, y] = A.trail[i]; ground(x - 36, y - 36, x + 36, y + 36, (X, Y, q) => { const a = X - x, b = Y - y, w = Math.abs(a * u + b * v), l = Math.abs(a * v - b * u); if (w < 28 && l < 15) glowing(q, VIO[l < 3 ? 3 : 2], (1 - l / 15) * 200 | 0, 1); }); }
      for (const o of A.rings) { const k = o.t / o.l, r = o.r * Math.sqrt(k); ground(o.x - r, o.y - r / SQ, o.x + r, o.y + r / SQ, (X, Y, q) => { const d = Math.hypot(X - o.x, (Y - o.y) * SQ); if (d < r && d > r - 3.5) glowing(q, o.c[3], 230 * (1 - k) | 0, 1); }); } },
    draw(A, live) {
      const f = fight?.A === A ? fight : null;
      if (A.props.length) { const i = A.gates[A.gate], [u, v] = across(A, i), [x0, y0] = A.trail[i]; for (const s of [-8, 0, 8]) for (let k = -30; k <= 30; k++) { const x = x0 + u * k + v * s, y = y0 + v * k - u * s; /* three sheets, so that it can be seen from the side too */ if (Math.abs(x - camX - W / 2) > W / 2 + 4) continue; live.push({ y, f: () => { const X = Math.round(x - camX), Y = Math.round(y - yOf(x, y) - camY), h = 46 - Math.abs(k) * .3 + Math.sin(k * .5 + T * 2) * 4; for (let j = 0; j < h; j++) { const n = noise(k * .13 + 9 + s, j * .07 - T * 1.1) + (noise(k * .4, j * .2 - T * 2) - .5) * .4, e = j / h; if (n < (s ? .42 : .3) + e * .3 || (e > .6 && bay(X, Y - j) < (e - .6) * 2)) continue; px(X, Y - j, VIO[n > .72 ? 4 : n > .58 ? 3 : n > .46 ? 2 : 1], 1, 255); } } }); } }
      for (const o of A.flying) { const s = own('climb stone', () => sprite(40, 40, 20, 24, [ball(0, 6, 0, [8, 6.5, 7.5], K.rock.slice(1), { tx: (x, y, z) => (noise(x * .25 + 3, y * .25 + z * .2) - .5) * .6 })], { yaw: .4, zoom: 1.4 })); if (o.up < 60) shadow(s, o.x, o.y); live.push({ y: o.y + 40, f: () => blit(s, o.x, o.y, 0, 245, Math.round(o.up)) }); }
      if (!f) return;
      for (const m of A.foes) {
        const high = MON.LIST[m.k.slice(0, -1)][3] * m.size * .55 + (m.up || 0);
        if (m.stars) live.push({ y: m.y + 30, f: () => { for (let i = 0; i < 3; i++) { const a = T * 5 + i * TAU / 3, X = Math.round(m.x + Math.cos(a) * 13 - camX), Y = Math.round(m.y - yOf(m.x, m.y) - camY - high + Math.sin(a) * 4); for (const [i9, j9] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) px(X + i9, Y + j9, FLAME[i9 || j9 ? 2 : 3], 1, 255); } } });
        // the marmot's whistle: a golden bar over its head fills up
        if (m.sing) live.push({ y: m.y + 30, f: () => { const X = Math.round(m.x - camX), Y = Math.round(m.y - yOf(m.x, m.y) - camY - high - 6); for (let i = -11; i <= 11; i++) for (let j = 0; j < 3; j++) px(X + i, Y + j, (i + 11) / 22 < m.sing ? GOLD9[j ? 1 : 2] : VIO[0], 1, 255); } });
        if (f.hurry > 0 && m.name !== 'marmot' && Math.random() < .12) parts.push({ x: m.x + (Math.random() - .5) * 16, y: m.y, z: 4 + (m.up || 0) + Math.random() * 14, vx: 0, vy: 0, vz: 16, t: 0, l: .4, c: GOLD9 });
      }
    },
    lights(A) { const l = [], [x, y] = A.trail.at(-1); if (A.props.length) { const q = A.trail[A.gates[A.gate]]; l.push([q[0], q[1], 24 + yOf(...q), 110, .5, .2, .9]); } if (fight?.A === A) { l.push([x, y, 40 + yOf(x, y), 190 + Math.sin(T * 5) * 20, .7, .25, 1.1]); for (const m of A.foes) if (m.white > 0) l.push([m.x, m.y, 14 + yOf(m.x, m.y), 60, .4, .15, .7]); } return l; },
  } });
}
