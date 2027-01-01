// ================================================================ The Lost Lights (an event of world 2 in the maze of the Chi-Squared Caverns, no boss)
// Eight lights belong in the bowls around the sleeping Stoxel, and all of them are lost in the maze. By chance alone one would expect two in every
// quarter of it, but every time they are spread differently: what is found is compared with what was expected, and that is the idea of the chi-squared test.
// A Variance Ghost follows the hero through the corridors. It never stops and gets faster with every light, but a hit holds it up.
// After every second light the caverns move: crystals close some ways and open others. There is always more than one way, and never none.
// The last step is the way back: with all eight lights burning, the hero has to return to the Stoxel.
{
  const L9 = { lights: 8, hearts: 6, rest: 5, speed: 60, faster: 5, touch: 25, take: 26, hold: 1.1, hits: 3, back: 5, gates: 8, dark: .5, apart: 3, lost: 22, again: 14 };
  const GOLDL = R('#7a4410 #e09a28 #ffd868 #fff8d0'), COLDL = R('#1c1040 #4a2c9c #9468f0 #dcc4ff'), KIND = 'ghost0';
  // how many lights lie in the four quarters; which quarter gets which number is drawn anew every time
  const SPREAD = [[4, 2, 1, 1], [3, 3, 2, 0], [4, 3, 1, 0], [5, 1, 1, 1], [3, 3, 1, 1]], QUARTER = ['north-west', 'north-east', 'south-west', 'south-east'], WORD = ['no light', 'one light', 'two lights', 'three lights', 'four lights', 'five lights'];
  // ---------------------------------------------------------------- the maze as cells
  const key = (i, j) => j * 16 + i, free9 = (i, j) => inMaze(i, j) && !isPit(i, j), DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  // the spot of land that belongs to a place in the maze (in cells, .5 is the middle of one): the crooked walls are followed step by step
  const spot9 = (i, j) => { const X = i * MZ.w, Y = j * MZ.h; let x = MZ.x + X, y = MZ.y + Y; for (let n = 0; n < 8; n++) { x += (X - crookX(x, y)) * .8; y += (Y - crookY(x, y)) * .8; } return { x, y }; };
  const middle = memo9(k => spot9((k & 15) + .5, (k >> 4) + .5)), cellOf = p => key(Math.floor(crookX(p.x, p.y) / MZ.w), Math.floor(crookY(p.x, p.y) / MZ.h)), inside = p => { const i = Math.floor(crookX(p.x, p.y) / MZ.w), j = Math.floor(crookY(p.x, p.y) / MZ.h); return inMaze(i, j); };
  function memo9(f) { const M = new Map(); return k => { if (!M.has(k)) M.set(k, f(k)); return M.get(k); }; }
  // an edge has the name of its left or upper cell and a direction: 0 to the right, 1 downwards
  const edgeOf = (i, j, [a, b]) => a ? key(a > 0 ? i : i - 1, j) * 2 : key(i, b > 0 ? j : j - 1) * 2 + 1, open9 = (e, shut) => WAY[e >> 1] & (e & 1 ? 2 : 1) && !shut.has(e);
  // how many steps every cell is away from this one
  function steps(from, shut) { const D = new Map([[from, 0]]), q = [from]; for (let n = 0; n < q.length; n++) { const k = q[n], i = k & 15, j = k >> 4; for (const d of DIRS) { const a = i + d[0], b = j + d[1], m = key(a, b); if (!free9(a, b) || D.has(m) || !open9(edgeOf(i, j, d), shut)) continue; D.set(m, D.get(k) + 1); q.push(m); } } return D; }
  const CELLS = () => { const o = []; for (let j = 0; j < MZ.ny; j++) for (let i = 0; i < MZ.nx; i++) if (free9(i, j)) o.push(key(i, j)); return o; }, mixed = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const quarter = k => (k & 15) === 7 || (k >> 4) === 5 ? -1 : ((k & 15) > 7 ? 1 : 0) + ((k >> 4) > 5 ? 2 : 0);
  const HOME = () => key(HALL.i + 1, HALL.j + 1), gridFar = (a, b) => Math.abs((a & 15) - (b & 15)) + Math.abs((a >> 4) - (b >> 4));
  // the eight bowls around the Stoxel (things-den.js puts them there)
  const mid9 = () => { const [, x, y] = stones.find(s => s[0] === '3'); return { x, y }; }, bowl = n => { const c = mid9(), g = (n + .5) / 8 * TAU; return { x: c.x + Math.cos(g) * BOWLS.a, y: c.y + Math.sin(g) * BOWLS.b }; };
  // ---------------------------------------------------------------- lights and ways
  function hide9() {
    const want = mixed(SPREAD[Math.random() * SPREAD.length | 0].slice()), D = steps(HOME(), new Set()), out = [];
    for (const gap of [L9.apart, 2, 1]) { out.length = 0; for (let q = 0; q < 4; q++) { let n = want[q]; for (const k of mixed(CELLS().filter(k => quarter(k) === q && !inHall(k & 15, k >> 4) && D.get(k) > 3))) { if (!n) break; if (out.some(o => gridFar(o.cell, k) < gap)) continue; out.push({ cell: k, q, ...middle(k), ph: Math.random() * 6 }); n--; } } if (out.length === L9.lights) break; }
    return { want, out };
  }
  // new crystals in the ways: never next to the hero or the ghost, and every cell can still be reached
  function shift9(f) {
    const { A } = f, now = [cellOf(hero), cellOf(f.ghost)]; for (const g of A.gates) g.out = 1; A.shut = new Set(); const all = [];
    for (const k of CELLS()) for (const d of [0, 1]) { const i = k & 15, j = k >> 4, m = key(i + (d ? 0 : 1), j + (d ? 1 : 0)); if (WAY[k] & (d ? 2 : 1) && free9(m & 15, m >> 4) && !inHall(i, j) && !inHall(m & 15, m >> 4) && now.every(c => gridFar(c, k) > 2 && gridFar(c, m) > 2)) all.push(k * 2 + d); }
    const old = new Set(A.gates.map(g => g.e)), n = CELLS().length; for (const e of mixed(all)) { if (A.shut.size >= L9.gates) break; if (old.has(e)) continue; A.shut.add(e); if (steps(HOME(), A.shut).size < n) { A.shut.delete(e); continue; }
      const i = (e >> 1) & 15, j = e >> 5, side = !(e & 1), a = [], many = side ? 6 : 5; for (let q = 0; q < many; q++) { const t = .17 + .66 * (q + .5) / many, p = side ? spot9(i + 1, j + t) : spot9(i + t, j + 1); a.push({ gate: 1, x: p.x, y: p.y, rad: 0, n: q }); } A.gates.push({ e, a, k: 0, out: 0 }); A.props.push(...a); }
    f.way = null; shake(6);
  }
  // crystals grow and sink; they only stand in the way once they are half out of the ground
  function gates(A, dt) { for (const g of A.gates.slice()) { const was = g.k; g.k = clamp(g.k + (g.out ? -dt : dt) * 1.1, 0, 1); for (const p of g.a) { p.k = g.k; p.rad = g.k > .5 ? 17 : 0; if (!g.out && was <= .5 && g.k > .5) burst(p.x, p.y, 4, COLDL, 5, 50); } if (g.out && g.k <= 0) { drop(A.gates, g); A.props = A.props.filter(p => !g.a.includes(p)); } } }
  // ---------------------------------------------------------------- the ghost
  function appear(f) { const { ghost: m, A } = f, D = steps(cellOf(hero), A.shut), far = [...D].filter(([k, n]) => n > 8 && !inHall(k & 15, k >> 4)).sort((a, b) => a[1] - b[1]), k = (far[far.length * .6 | 0] || [...D].pop())[0], p = middle(k); m.x = p.x; m.y = p.y; m.left = L9.hits; m.white = 200; m.hold = 1; f.way = null; burst(m.x, m.y, 20, COLDL, 20, 70); }
  function vanish(f, s) { const m = f.ghost; for (let i = 0; i < 3; i++) burst(m.x, m.y, 12 + i * 12, COLDL, 18, 80); m.away = true; m.gone = s; }
  function follow(f, dt) {
    const { ghost: m, A } = f; if (m.white > 0) m.white = Math.max(0, m.white - dt * 220); if (m.gone > 0) { if ((m.gone -= dt) <= 0) { m.away = false; appear(f); } return; } m.up = 7 + Math.sin(T * 2.4) * 4; m.ph += dt * m.step; if (m.hold > 0) { m.hold -= dt; return; }
    const at = cellOf(m), to = cellOf(hero); if (!f.way || f.wayTo !== to) { f.wayTo = to; f.way = steps(to, A.shut); f.goal = null; }
    let p = hero; if (at !== to && f.way.has(at)) { const i = at & 15, j = at >> 4; if (!f.goal || f.goalFrom !== at) { f.goalFrom = at; f.goal = DIRS.filter(d => free9(i + d[0], j + d[1]) && open9(edgeOf(i, j, d), A.shut)).map(d => key(i + d[0], j + d[1])).sort((a, b) => (f.way.get(a) ?? 1e9) - (f.way.get(b) ?? 1e9))[0]; } p = middle(f.goal); }
    const v = (L9.speed + L9.faster * f.found) * dt, d = Math.hypot(p.x - m.x, p.y - m.y) || 1; m.x += (p.x - m.x) / d * Math.min(v, d); m.y += (p.y - m.y) / d * Math.min(v, d) * .9; const a = Math.atan2(p.x - m.x, p.y - m.y), w = a - m.a; m.a += Math.atan2(Math.sin(w), Math.cos(w)) * Math.min(1, dt * 7);
    if (sore <= 0 && farFrom(m, hero) < L9.touch) { hurt(m.x, m.y, .7); vanish(f, L9.back); GUARD9.once(f, 'hit', 'It got you. Now it starts again from far away', 3.5); }
  }
  // ---------------------------------------------------------------- the event itself
  const left9 = f => { const n = [0, 0, 0, 0]; for (const l of f.A.lost) n[l.q]++; return 'Still missing: ' + n.map((c, q) => c ? WORD[c] + ' in the ' + QUARTER[q] : '').filter(Boolean).join(', '); };
  function take(f, l) {
    const { A } = f; drop(A.lost, l); const n = f.found++; f.seek = 0; f.count[l.q]++; A.flying.push({ x0: l.x, y0: l.y, t: 0, n }); f.m.hp = f.found; for (let i = 0; i < 3; i++) burst(l.x, l.y, 10 + i * 10, GOLDL.slice(1), 14, 70); A.rings.push({ x: l.x, y: l.y, t: 0, l: .8, r: 90 }); A.lights.push({ x: l.x, y: l.y, r: 260, t: 0, l: .8, c: [1.1, .8, .3] });
    $('foe').textContent = `The Lost Lights: ${f.found} of ${L9.lights}`; const c = f.count[l.q], q = QUARTER[l.q];
    GUARD9.tell(f, f.found === L9.lights ? 'All eight are burning! Now go back to the Stoxel in the middle' : c === 2 ? `The second light in the ${q}. That is as many as one would expect there` : c > 2 ? `Already ${WORD[c]} in the ${q}. Two were expected!` : `The first light in the ${q}. Two would be expected there`, f.found === L9.lights ? 1e9 : 4);
    if (f.found < L9.lights && f.found % 2 === 0) { if (f.hearts < L9.hearts) { f.hearts++; burst(hero.x, hero.y, 30, RED.slice(2), 10, 40); } f.soon = 1.6; }
  }
  const search = function* (f) {
    const { A } = f; f.last = true; /* no finale of the usual kind */ f.found = 0; f.count = [0, 0, 0, 0]; f.m.hits = L9.lights; f.m.hp = 0; const h = hide9(); A.lost = h.out; f.want = h.want; $('foe').textContent = 'The Lost Lights: 0 of ' + L9.lights;
    yield* during(1.4, k => { gloom = lerp(1, L9.dark, k); }); GUARD9.tell(f, 'Eight lights are lost in this maze. By chance you would expect two in every quarter of it', 5.5); yield* wait(L9.rest);
    const m = f.ghost = { k: KIND, go: 'fly', step: 7, speed: 0, x: hero.x, y: hero.y, a: 0, ph: 0, dead: 0, hits: 1, hp: 1, size: 1.7, up: 8, area: A, away: false, hold: 0, gone: 0 }; appear(f); A.foes.push(m); cellKey = ''; GUARD9.tell(f, 'Something else is in here. A ghost follows you! A few hits send it away for a while', 5);
    while (f.found < L9.lights) { const dt = yield; if (f.soon > 0 && (f.soon -= dt) <= 0) { shift9(f); GUARD9.tell(f, 'The caverns move! Crystals close some ways, and others are open again', 4); } }
    for (const g of A.gates) g.out = 1; A.shut = new Set(); f.way = null; const c = mid9(); while (Math.hypot(hero.x - c.x, hero.y - c.y) > 78 || A.flying.length) yield;
    vanish(f, 1e9); const n = f.count, list = QUARTER.map((q, i) => `${q} ${n[i]}`).join(', '); AWAKE.add(A.boss); keepAwake(); A.won = T; flash = .5; A.msg = `Expected: two in every quarter. Found: ${list}. Is that still chance? The chi-squared test can tell. Stoxel ${A.guard} wakes up!`; A.msgT = T + 12; for (let i = 0; i < 8; i++) { const b = bowl(i); burst(b.x, b.y, 12, GOLDL.slice(1), 14, 70); } const keep = A.gates; stop(true); A.gates = keep;
  };
  // ---------------------------------------------------------------- pictures
  // a light on the ground: a bright ball with a thin beam, so that it shows above the walls
  function light9(x, y, up, r, beam) {
    const X = Math.round(x - camX), Y = Math.round(y - yOf(x, y) - camY - up); if (X < -20 || X > W + 20 || Y < -20 || Y > H + 130) return;
    for (let k = 0; k < beam; k++) { const b = Y - k; if (b < 0 || b >= H) continue; for (let i = -2; i <= 2; i++) { const a = X + i; if (a < 0 || a >= W || bay(a, b + Math.floor(T * 12)) > (1 - k / beam) * (i ? .45 : .95)) continue; fb[b * W + a] = tint(fb[b * W + a], GOLDL[2], 150); emi[b * W + a] = 1; } }
    disc(X, Y, r, GOLDL[1], 1); disc(X, Y, r * .72, GOLDL[2], 1); disc(X - 1, Y - 1, r * .36, GOLDL[3], 1);
  }
  const flame9 = (n, x, y) => { const X = Math.round(x - camX), Y = Math.round(y - yOf(x, y) - camY) - 17; for (let k = 0; k < 13; k++) { const w = (1 - k / 13) * 4.4 * (.8 + .2 * Math.sin(T * 9 + n)), s = Math.sin(T * 7 + n * 2 + k * .5) * k * .14; for (let i = -Math.ceil(w); i <= w; i++) if (Math.abs(i) <= w) px(Math.round(X + i + s), Y - k, GOLDL[Math.abs(i) < w * .4 && k < 8 ? 3 : Math.abs(i) < w * .75 ? 2 : 1], 1, 255); } };
  Object.assign(FIGHTS, { maze: {
    hits: L9.lights, size: 1, hearts: L9.hearts, guard: 1, event: 1, rest: 'The ghost has worn you out, and the lights are scattered again. Catch your breath and try once more!',
    warm() { for (let i = 0; i < 8; i++) for (let y = 0; y < 8; y++) askPose([KIND, y, i, 0, 1.7]); for (let i = 0; i < 3; i++) SPR['gate' + i].px; },
    props(A) { A.rings = []; A.gates = []; A.shut = new Set(); A.lost = []; A.flying = []; return []; },
    // it begins when somebody steps up to the Stoxel
    near(A) { const c = mid9(); return Math.hypot(hero.x - c.x, hero.y - c.y) < 62; },
    left() { return !inside(hero); },
    main: search,
    always(f, dt) {
      const { A } = f; if ((f.noteT -= dt) <= 0) f.note = f.found >= 4 && f.found < L9.lights ? left9(f) : ''; gates(A, dt);
      for (const o of A.flying.slice()) if ((o.t += dt) > 1.3) { drop(A.flying, o); const b = bowl(o.n); burst(b.x, b.y, 16, GOLDL.slice(1), 12, 50); f.lit = (f.lit || 0) + 1; }
      for (const l of A.lost.slice()) if (Math.hypot(l.x - hero.x, (l.y - hero.y) * SQ) < L9.take) take(f, l);
      // nobody finds a light for a while: a hint in which direction the nearest one is
      if (A.lost.length && (f.seek = (f.seek || 0) + dt) > L9.lost) { f.seek = L9.lost - L9.again; const l = A.lost.slice().sort((a, b) => farFrom(a, hero) - farFrom(b, hero))[0], g = Math.round(aim(hero, l) / TAU * 8 + 8) % 8; GUARD9.tell(f, 'Something glimmers in the ' + ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'][g] + '. That must be the nearest light', 5); }
      if (f.ghost) follow(f, dt);
    },
    struck(f, m) { if (m.away || m !== f.ghost) return true; m.sting = .12; m.hold = Math.max(m.hold, L9.hold); burst(m.x + (hero.x - m.x) * .3, m.y + (hero.y - m.y) * .3, 20, COLDL.slice(1), 14, 50); if (--m.left <= 0) { vanish(f, L9.back + 2); GUARD9.once(f, 'away', 'It is gone, but only for a while', 3); } return true; },
    idle(A, dt) { for (let i = A.rings.length; i--;) if ((A.rings[i].t += dt) > A.rings[i].l) A.rings.splice(i, 1); if (fight?.A !== A && A.gates.length) gates(A, dt); },
    say(A) { if (fight?.A === A) return fight.note; if (A.msgT > T) return A.msg; return A.over ? GUARD9.sayAfter(A) : ''; },
    floor(A) { for (const o of A.rings) { const k = o.t / o.l, r = o.r * Math.sqrt(k); ground(o.x - r, o.y - r / SQ, o.x + r, o.y + r / SQ, (X, Y, q) => { const d = Math.hypot(X - o.x, (Y - o.y) * SQ); if (d < r && d > r - 3.5) glowing(q, GOLDL[2], 230 * (1 - k) | 0, 1); }); } },
    draw(A, live) {
      const f = fight?.A === A ? fight : null, lit = A.over ? 8 : f?.lit || 0; for (let n = 0; n < lit; n++) { const b = bowl(n); live.push({ y: b.y + 1, f: () => flame9(n, b.x, b.y) }); }
      for (const g of A.gates) for (const p of g.a) live.push({ y: p.y, f: () => { const s = SPR['gate' + p.n % 3]; blit(s, p.x, p.y, 0, 245, Math.round((g.k - 1) * 46)); } });
      for (const l of A.lost) live.push({ y: l.y, f: () => light9(l.x, l.y, 17 + Math.sin(T * 2 + l.ph) * 4, 6, 110) });
      for (const o of A.flying) { const b = bowl(o.n), k = smooth01(0, 1, o.t / 1.3), x = lerp(o.x0, b.x, k), y = lerp(o.y0, b.y, k); live.push({ y: y + 400, f: () => light9(x, y, 18 + Math.sin(k * Math.PI) * 120, 5, 0) }); }
    },
    lights(A) {
      const l = [], f = fight?.A === A ? fight : null, lit = A.over ? 8 : f?.lit || 0; for (let n = 0; n < lit; n++) { const b = bowl(n); l.push([b.x, b.y, 22 + yOf(b.x, b.y), 64, .5, .32, .1]); } if (A.over) l.push(...GUARD9.stoneLight(A));
      for (const o of A.lost) l.push([o.x, o.y, 18 + yOf(o.x, o.y), 150, .9, .62, .2]); for (const g of A.gates) { const p = g.a[g.a.length >> 1]; l.push([p.x, p.y, 16 + yOf(p.x, p.y), 90, .34 * g.k, .14 * g.k, .6 * g.k]); }
      if (f) { l.push([hero.x, hero.y, 26 + yOf(hero.x, hero.y), 190, .42, .34, .26]); const m = f.ghost; if (m && !m.away) l.push([m.x, m.y, 26 + yOf(m.x, m.y), 110, .2, .34, .62]); } return l;
    },
  } });
}
