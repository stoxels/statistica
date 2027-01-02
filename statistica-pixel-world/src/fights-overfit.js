// ================================================================ The Wild Path (an event of Regression Rift on The Overfitted Path, no boss)
// Long ago somebody built a path that touches every one of eleven old stones. Around it the ground is gone, and violet curtains close the plain way in the middle,
// so the hero has to walk every bend. Each stone lights up when the hero steps on it. What gets in the way is noise, and there are two kinds:
//   a wriggler crawls along the path, swells up and then shoots forward: hit it first, or step back
//   a residual hangs over the trench, straight above or below the hero, and darts at the path. It gets stuck there for a moment: then it can be hit
// At the end new stones fall. The wild path misses nearly all of them, the plain way passes close to every one. That is overfitting: to fit the old data
// so closely that nothing new fits any more. Afterwards the curtains are gone for good, and the plain way is open.
// The area (things-rift.js) brings trail (points of the wild path from west to east), dots (the stones), yard (the Stoxel) and out (the way out), measured from the middle.
{
  const W9 = { hearts: 6, pause: 2.6, touch: 21, see: 82, swell: .8, rush: 250, far: 78, hover: 1.15, lock: .38, dart: 620, reach: 17, stuck: 1.9, high: 104 };
  // until: how many stones have to shine before the curtain falls; list: w = wriggler from ahead, b = from behind, r = residual; crowd: how many at once; rush: how many wrigglers may swell up at the same time
  const STAGE = [{ until: 4, list: 'wwwww', crowd: 2, rush: 1, speed: 62, gap: 1.2 }, { until: 8, list: 'rwrwbrwr', crowd: 3, rush: 1, speed: 70, gap: 1.1 }, { until: 11, list: 'wrbrwrbwrr', crowd: 4, rush: 2, speed: 78, gap: .9 }];
  const TOLD = ['This path touches every single stone. So walk it: every stone has to shine', 'Residuals! They dart at the path from above and below. Step aside, then hit them while they are stuck', 'The last stones. Now the noise comes from both sides'];
  const VIO = R('#2a1048 #5a24a0 #9448f0 #c890ff #f4e4ff'), NOISE = R('#4a1030 #94204c #e04c78 #ff90a8 #ffe0e0'), GOLDC = R('#7a4a10 #d89428 #ffd468 #fff6cc'), NEW9 = R('#1c4a90 #3878c8 #70b8f0 #e0f6ff'), KIND = 'ghost0', WORDS = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven'];
  // where the new stones land, measured from the middle: all of them near the plain way, and where the wild one is far on the other side
  const FRESH = [[-330, 17], [-203, 14], [-131, -19], [-2, -16], [70, 20], [200, 18], [331, 14]];
  const dotAt = (A, i) => ({ x: A.x + A.dots[i][0], y: A.y + A.dots[i][1] }), level = A => yOf(Math.round(A.x + A.dots[0][0]), Math.round(A.y + A.dots[0][1]));
  const nearest = (A, p) => { let b = 0, d = 1e9; for (let i = 0; i < A.trail.length; i++) { const q = A.trail[i], e = (q[0] - p.x) ** 2 + (q[1] - p.y) ** 2; if (e < d) { d = e; b = i; } } return [b, Math.sqrt(d)]; };
  const spotOf = (A, at) => { const i = clamp(Math.floor(at), 0, A.trail.length - 2), k = clamp(at - i, 0, 1); return { x: lerp(A.trail[i][0], A.trail[i + 1][0], k), y: lerp(A.trail[i][1], A.trail[i + 1][1], k) }; }, STEP9 = 6; // so far apart are two points of the trail
  // ---------------------------------------------------------------- the curtains: on the plain way beside every stone, across the wild path, and at the way out
  const gateAt = (A, n) => { const s = STAGE[n].until - 1, i = nearest(A, dotAt(A, s))[0], to = s + 1 < A.dots.length ? nearest(A, dotAt(A, s + 1))[0] : A.trail.length - 1; return Math.round(lerp(i, to, s + 1 < A.dots.length ? .22 : .5)); };
  const across = (A, i) => { const a = A.trail[Math.max(0, i - 2)], b = A.trail[Math.min(A.trail.length - 1, i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  // veils: middle, direction, half length. props: what really stands in the way
  function close9(A, n) {
    A.gate = n; A.veils = A.dots.map(([x]) => ({ x: A.x + x, y: A.y, u: .8, v: .6, l: 15 }) /* hung at a slant, else one would only see their edge */); A.props = A.veils.map(q => ({ x: q.x, y: q.y, rad: 16 }));
    if (n < STAGE.length) { const i = gateAt(A, n), [x, y] = A.trail[i], [u, v] = across(A, i); A.veils.push({ x, y, u, v, l: 16 }); A.props.push({ x, y, rad: 15 }); }
    const x = A.x + A.out[0], y = A.y + A.out[1]; A.veils.push({ x, y, u: .35, v: .94, l: 28 }); for (const k of [-18, -6, 6, 18]) A.props.push({ x, y: y + k, rad: 15, out: 1 });
  }
  const puff = (x, y, c, n = 14) => { for (let i = 0; i < 3; i++) burst(x, y, 6 + i * 12, c.slice(1), n, 70); };
  // ---------------------------------------------------------------- the noise
  const make = (A, o) => { const m = { k: KIND, go: 'fly', step: 6, speed: 0, a: 0, ph: Math.random() * 6, dead: 0, size: 1, up: 0, area: A, hide: 1, hold: 0, white: 1, ...o }; m.hits = m.hp; A.foes.push(m); cellKey = ''; return m; };
  function send(f, c, r) {
    const { A } = f, i = f.at[0];
    if (c === 'r') { const side = f.side = -(f.side || 1), m = make(A, { kind: 'r', hp: 2, x: hero.x, y: A.y + side * W9.high, side, st: 'hover', t: .3 }); return puff(m.x, m.y, NOISE, 6); }
    // never beyond the curtain, and never right in front of the hero; where there is no room on one side it comes from the other
    const last = A.gate < STAGE.length ? gateAt(A, A.gate) - 4 : A.trail.length - 1, room = [i - 4, last - i], back = (c === 'b' ? room[0] : room[1]) * STEP9 < 110 ? c !== 'b' : c === 'b', at = back ? Math.max(3, i - 34) : Math.min(last, i + 38), p = spotOf(A, at);
    make(A, { kind: 'w', hp: 2, ...p, at, st: 'crawl', v: r.speed * (.9 + Math.random() * .2) }); puff(p.x, p.y, NOISE, 8);
  }
  function wriggle(f, m, dt) {
    const { A } = f, way = Math.sign(f.at[0] - m.at) || 1, d = farFrom(m, hero); m.ph += dt * 9; m.white = Math.max(0, m.white - dt * 2);
    if (m.hold > 0) m.hold -= dt;
    else if (m.st === 'crawl') { if (d < 24) m.at -= way * m.v * .6 * dt / STEP9; /* it does not crawl into the hero */ if (d < W9.see && Math.abs(f.at[0] - m.at) * STEP9 < 130) { if (A.foes.filter(q => q.st === 'swell' || q.st === 'rush').length < STAGE[Math.min(A.gate, 2)].rush) { m.st = 'swell'; m.t = 0; m.way = way; } } else m.at += way * m.v * dt / STEP9; }
    else if (m.st === 'swell') { m.t += dt; if (m.t > W9.swell) { m.st = 'rush'; m.t = 0; m.way = way; } }
    else { m.t += W9.rush * dt; m.at += m.way * W9.rush * dt / STEP9; if (Math.random() < dt * 40) burst(m.x, m.y, 4, NOISE.slice(1), 2, 30); if (m.t > W9.far) { m.st = 'crawl'; m.hold = 1; } }
    m.at = clamp(m.at, 1, (A.gate < STAGE.length ? gateAt(A, A.gate) : A.trail.length) - 2); const p = spotOf(A, m.at); m.x = p.x; m.y = p.y;
    /* only while it shoots forward does it hurt */ if (m.st === 'rush' && sore <= 0 && farFrom(m, hero) < 18) { hurt(m.x, m.y, .5); m.st = 'crawl'; m.hold = 1.1; m.at = clamp(m.at - way * 5, 1, A.trail.length - 2); }
  }
  function residual(f, m, dt) {
    const { A } = f; m.ph += dt * 5; m.t += dt; m.white = Math.max(0, m.white - dt * 2);
    if (m.st === 'hover') {
      // it stays straight above or below the hero; shortly before it darts, it has made up its mind
      if (m.t < W9.hover - W9.lock) { const k = Math.min(1, dt * 6); m.x += (hero.x - m.x) * k; m.y += (A.y + m.side * W9.high - m.y) * k; m.to = { x: m.x, y: hero.y }; }
      if (m.t >= W9.hover) { m.st = 'dart'; }
    } else if (m.st === 'dart') {
      const s = W9.dart / SQ * dt, g = m.to.y - m.y, n = Math.sign(g) * Math.min(Math.abs(g), s); m.y += n; if (!m.hit && farFrom(m, hero) < W9.reach) { m.hit = 1; hurt(m.x, m.y - m.side * -8, .4); } if (Math.abs(g) <= s) { m.st = 'stuck'; m.t = 0; shake(2); burst(m.x, m.y, 4, NOISE.slice(1), 14, 60); GUARD9.once(f, 'stuck', 'It is stuck in the path. Hit it now!', 2.5); }
    } else if (m.st === 'stuck') { if (m.t > W9.stuck) { m.st = 'rise'; m.t = 0; m.hit = 0; m.side = -m.side; } }
    else { const y = A.y + m.side * W9.high; m.y += clamp(y - m.y, -150 * dt, 150 * dt); m.x += (hero.x - m.x) * Math.min(1, dt * 2); if (Math.abs(y - m.y) < 3) { m.st = 'hover'; m.t = -.5 * Math.random(); } }
  }
  // ---------------------------------------------------------------- the event itself
  const title = f => { f.m.hp = f.lit; $('foe').textContent = `The Wild Path: ${f.lit} of ${f.A.dots.length} stones shine`; };
  const wild = function* (f) {
    const { A } = f; f.last = true; /* no finale of the usual kind */ f.m.hits = A.dots.length; f.lit = 0; f.open = 1; title(f);
    for (const [n, r] of STAGE.entries()) {
      const list = [...r.list]; let next = n ? .6 : 1.6; GUARD9.tell(f, TOLD[n], 5.5);
      while (f.lit < r.until || list.length || A.foes.length) { const dt = yield; next -= dt; if (list.length && next <= 0 && A.foes.length < r.crowd) { send(f, list.shift(), r); next = r.gap; } if (!list.length && !A.foes.length) GUARD9.once(f, 'on' + n, 'It is quiet. Go on to the next stone', 3); }
      const q = A.veils[A.dots.length]; puff(q.x, q.y, VIO, 20); shake(3); close9(A, n + 1); if (n < STAGE.length - 1) { if (f.hearts < W9.hearts) { f.hearts = Math.min(W9.hearts, f.hearts + 2); burst(hero.x, hero.y, 30, RED.slice(2), 14, 40); } GUARD9.tell(f, `The curtain falls. ${WORDS[f.lit][0].toUpperCase() + WORDS[f.lit].slice(1)} stones shine`, W9.pause); yield* wait(W9.pause); }
    }
    f.open = 0; GUARD9.tell(f, 'All eleven stones shine. What a long way for a path so short! But look, new stones are falling', 6); yield* wait(1.6); A.fresh = [];
    for (const [x, y] of FRESH) { const s = { x: A.x + x, y: A.y + y, t: 0 }; A.fresh.push(s); yield* during(.5, k => { s.t = k; }); puff(s.x, s.y, NEW9, 8); }
    yield* wait(1); AWAKE.add(A.boss); keepAwake(); A.won = T; flash = .4; A.msg = 'The wild path bends away from the new stones, the plain way passes close to all of them. To follow the old data too closely is called overfitting. The curtains fall, Stoxel ' + A.guard + ' wakes up!'; A.msgT = T + 12;
    for (const q of A.veils) puff(q.x, q.y, VIO, 10); for (let i = 0; i < 4; i++) burst(A.x + A.yard[0], A.y + A.yard[1], 10 + i * 16, GOLDC.slice(1), 22, 90); stop(true); A.props = []; A.veils = [];
  };
  // ---------------------------------------------------------------- pictures
  // a ragged ball of noise with one eye; k: how large, hot: about to shoot
  function blob(A, m) {
    const X = m.x - camX, Y = m.y - level(A) - camY - (m.kind === 'r' ? (m.st === 'stuck' ? 7 : 12 + Math.sin(m.ph) * 2) : 9 + Math.abs(Math.sin(m.ph)) * 2), hot = m.st === 'swell' ? m.t / W9.swell : m.st === 'rush' || m.st === 'dart' ? 1 : m.st === 'hover' ? clamp(m.t / W9.hover, 0, 1) : 0, r = (m.kind === 'r' ? 9 : 10) * (1 + hot * .3), g = Math.floor(T * 14), white = m.sting > 0 || m.white > bay(X | 0, Y | 0);
    for (let j = -r * 1.5 | 0; j <= r * 1.5; j++) for (let i = -r * 1.5 | 0; i <= r * 1.5; i++) { const a = Math.atan2(j, i), d = Math.hypot(i, j), e = r * (.82 + .5 * ih(Math.floor((a + Math.PI) / TAU * 13), g + (m.ph | 0))); if (d > e) continue; const k = d / e; px(Math.round(X + i), Math.round(Y + j), white ? NOISE[4] : k > .84 ? NOISE[0] : NOISE[clamp(Math.floor(3.4 - k * 2.6 + hot * .9 - j / r * .6), 1, 4)], k > .84 ? 0 : 1, 255); }
    const t = Math.atan2(hero.y - m.y, hero.x - m.x), ex = X + Math.cos(t) * 3, ey = Y + Math.sin(t) * 2; if (m.st === 'stuck') { for (const q of [-1, 1]) for (let k = -2; k <= 2; k++) px(Math.round(X + k), Math.round(Y + k * q), NOISE[0], 0, 255); } else { disc(ex, ey, 3.6, NOISE[4], 1); disc(ex + Math.cos(t), ey + Math.sin(t), 1.7, VIO[0], 0); }
  }
  // the line from a residual to the path, as in a chart, and where it will land
  function aimLine(A, m) { if (!m.to) return; const on = m.t > W9.hover - W9.lock || m.st === 'dart', z = level(A) + camY, X = Math.round(m.x - camX), a = Math.round(Math.min(m.y, m.to.y) - z), b = Math.round(Math.max(m.y, m.to.y) - z), C = on ? RED : NOISE; for (let j = a; j <= b; j++) if (on || ((j + T * 40 | 0) % 8 + 8) % 8 < 4) for (let i = 0; i < (on ? 2 : 1); i++) px(X + i, j, C[on ? 3 : 2], 1, 255); for (let k = 0; k < 60; k++) { const g = k / 60 * TAU; if (on || k % 6 < 3) px(Math.round(X + Math.cos(g) * W9.reach), Math.round(m.to.y - z + Math.sin(g) * W9.reach / SQ), C[on ? 3 : 2], 1, 255); } }
  function veil(q, live) {
    if (Math.abs(q.x - camX - W / 2) > W / 2 + 40) return; for (const s of q.l > 20 ? [-8, 0, 8] : [-3, 3]) for (let k = -q.l; k <= q.l; k++) { const x = q.x + q.u * k + q.v * s, y = q.y + q.v * k - q.u * s; live.push({ y, f: () => { const X = Math.round(x - camX), Y = Math.round(y - yOf(q.x, q.y) - camY), h = (q.l > 20 ? 44 : q.l > 15 ? 38 : 27) + Math.sin(k * .5 + T * 2) * 3; for (let j = 0; j < h; j++) { const n = noise(k * .13 + 9 + s + q.x, j * .07 - T * 1.1) + (noise(k * .4, j * .2 - T * 2) - .5) * .4, e = j / h; if (n < .14 + e * .36 || e > .6 && bay(X, Y - j) < (e - .6) * 2) continue; px(X, Y - j, VIO[n > .72 ? 4 : n > .58 ? 3 : n > .46 ? 2 : 1], 1, 255); } } }); }
  }
  const lights9 = A => A.over ? A.dots.length : fight?.A === A ? fight.lit || 0 : 0;
  Object.assign(FIGHTS, { overfit: {
    hits: 11, size: 1, hearts: W9.hearts, guard: 1, event: 1, rest: 'The noise pushed you off the path, and the stones go dark again. Catch your breath and walk it once more!',
    props(A) { A.fresh = null; close9(A, 0); return A.props; },
    // it begins at the first stone; whoever was set down in the yard does not start it
    near(A) { const p = dotAt(A, 0); return hero.x < p.x + 24 && Math.hypot(hero.x - p.x, hero.y - p.y) < 30; },
    left() { const { A } = fight; return hero.x < A.x - 440 || Math.abs(hero.y - A.y) > 190 || hero.x > A.x + 620; },
    main: wild,
    always(f, dt) {
      if ((f.noteT -= dt) <= 0) f.note = ''; const { A } = f; f.at = nearest(A, hero);
      if (f.open && f.lit < A.dots.length) { const p = dotAt(A, f.lit); if (Math.hypot(hero.x - p.x, (hero.y - p.y) * 1.25) < W9.touch) { f.lit++; title(f); puff(p.x, p.y, GOLDC, 10); A.lights.push({ x: p.x, y: p.y, r: 170, t: 0, l: .7, c: [1, .75, .3] }); } }
      for (const m of A.foes.slice()) { m.kind === 'r' ? residual(f, m, dt) : wriggle(f, m, dt); if (fight !== f) return; }
    },
    struck(f, m, n) { m.hp -= n; m.sting = .12; burst(m.x, m.y, 12, NOISE.slice(1), 10, 50); if (m.hp <= 0) { drop(f.A.foes, m); cellKey = ''; puff(m.x, m.y, NOISE, 16); return true; } if (m.kind === 'w') { m.at = clamp(m.at - (Math.sign(f.at[0] - m.at) || 1) * 4, 1, f.A.trail.length - 2); m.st = 'crawl'; m.hold = .45; } return true; },
    // the way out also opens for somebody who stands in the yard already
    idle(A) { if (A.over) { if (!A.fresh) A.fresh = FRESH.map(([x, y]) => ({ x: A.x + x, y: A.y + y, t: 1 })); return; } const inside = hero.x > A.x + 385 && hero.x < A.x + A.out[0] + 14 && Math.abs(hero.y - A.y) < 118 && fight?.A !== A; for (const p of A.props) if (p.out) p.rad = inside ? 0 : 15; },
    say(A) {
      if (fight?.A === A) return fight.note; if (A.msgT > T) return A.msg; const dx = hero.x - A.x, dy = hero.y - A.y;
      if (A.over) return Math.hypot(dx - A.yard[0], dy - A.yard[1]) < 60 ? 'The wild path touches every old stone. The plain one is right about the new ones. Level ' + A.guard + ' would start here' : '';
      if (Math.hypot(dx - A.out[0], dy - A.out[1]) < 60 && dx > A.out[0]) return 'A violet curtain. The path begins on the other side, in the west. Go around the rocks'; return dx < -340 && dx > -430 && Math.abs(dy) < 50 ? 'Curtains close the plain way in the middle. Only the wild path is open' : '';
    },
    floor(A) { if (!A.over) for (const q of A.veils || []) { if (Math.abs(q.x - camX - W / 2) > W / 2 + 40) continue; const r = q.l + 8; ground(q.x - r, q.y - r, q.x + r, q.y + r, (X, Y, p) => { const a = X - q.x, b = Y - q.y, w = Math.abs(a * q.u + b * q.v), l = Math.abs(a * q.v - b * q.u); if (w < q.l && l < 9 && Math.abs(yOf(X, Y) - yOf(q.x, q.y)) < 9) glowing(p, VIO[l < 2 ? 3 : 2], (1 - l / 9) * 190 | 0, 1); }); }
      const n = lights9(A), next = fight?.A === A && fight.open ? fight.lit : -1; A.dots.forEach((_, i) => { if (i >= n && i !== next) return; const p = dotAt(A, i); if (Math.abs(p.x - camX - W / 2) > W / 2 + 20) return; const r = i < n ? 15 : 15 + Math.sin(T * 5) * 2; ground(p.x - r, p.y - r, p.x + r, p.y + r, (X, Y, q) => { const d = Math.hypot(X - p.x, (Y - p.y) * 1.35); if (d < r && d > r - 3 || i < n && d < 6) glowing(q, GOLDC[i < n ? 2 : 1], i < n ? 220 : 150 + 90 * Math.sin(T * 5) | 0, 1); }); }); },
    draw(A, live) {
      for (const q of A.veils || []) if (!A.over) veil(q, live); for (const m of A.foes) { live.push({ y: m.kind === 'r' && m.st !== 'stuck' ? 1e8 : m.y + 2, f: () => blob(A, m) }); if (m.kind === 'r' && (m.st === 'hover' && m.t > .1 || m.st === 'dart')) live.push({ y: 1e8 - 1, f: () => aimLine(A, m) }); }
      // the new stones, and how far each is from the plain way
      for (const s of A.fresh || []) live.push({ y: s.y + 1, f: () => { const z = level(A) + camY, X = s.x - camX, Y = s.y - z - 5 - (1 - s.t) * 190 + Math.sin(T * 2 + s.x) * 1.2; if (X < -9 || X > W + 9) return; if (s.t >= 1) for (let j = Math.min(s.y, A.y); j < Math.max(s.y, A.y); j += 3) px(Math.round(X), Math.round(j - z), NEW9[3], 1, 255); for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) { const d = Math.abs(i) + Math.abs(j) * 1.1; if (d < 7) px(Math.round(X + i), Math.round(Y + j), NEW9[d < 2 ? 3 : d < 4.5 ? 2 : j > 2 ? 0 : 1], 1, 255); } } });
    },
    lights(A) { const l = [], z = level(A), n = lights9(A); for (let i = 0; i < n; i++) { const p = dotAt(A, i); l.push([p.x, p.y, 14 + z, 74, .5, .34, .12]); } if (fight?.A === A) { l.push([hero.x, hero.y, 26 + z, 190, .32, .3, .32]); for (const m of A.foes) l.push([m.x, m.y, 12 + z, 64, .6, .16, .26]); } for (const s of A.fresh || []) if (s.t >= 1) l.push([s.x, s.y, 12 + z, 44, .1, .24, .44]); if (!A.over) l.push([A.x + A.out[0], A.y + A.out[1], 22 + z, 100, .4, .16, .7]); return l; },
  } });
}
