// ================================================================ The Counting (an event of the Cartographers' Outpost in the Misty Valley, no boss)
// Somebody in the mist counts the figures that walk there and never gets to the end. Nobody can see them all at once. The hero marks ten of them with the
// light of the old lantern, the mist mixes them with all the others, and then ten step up to the ten stones. As large as the share of marked ones
// among these ten is, so large is the share of the hero's ten among all of them. That is the idea of mark and recapture.
// Three crowds: the first only lunges, the second also comes from behind, in the third the bell of the voice strikes where the hero stands.
{
  const C9 = { hearts: 6, marks: 10, see: 128, lunge: 205, dash: 430, lane: 17, near: 108, bellR: 58, bellWarn: 1.2, bellPause: 3.4, stones: 10 };
  // how many figures are in the mist at once, hits until one is marked, speed, how many lunge at the same time
  const CROWD = [{ many: 4, hp: 1, speed: 54, lunges: 1, every: 1 }, { many: 5, hp: 1, speed: 62, lunges: 2, every: .8, behind: 1 }, { many: 6, hp: 2, speed: 66, lunges: 2, every: .7, behind: 1, bell: 1 }];
  // how many there can be, how many of ten carry the light then, and what share that is
  const ALL = [[20, 5, 'twenty', 'Five', 'half'], [25, 4, 'twenty-five', 'Four', 'two fifths'], [50, 2, 'fifty', 'Two', 'one fifth'], [100, 1, 'one hundred', 'One', 'one tenth']];
  const PALE = R('#2c3a42 #56707a #8eaab2 #c4dce0 #f2ffff'), GOLDC = R('#7a4a10 #d89428 #ffd468 #fff6cc'), FOGC = hex('#93a6a8'), KIND = 'ghost0', WORDS = 'one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
  const pic = k => { const s = SPR['outpost ' + k]; return GUARD9.shown(s) ? s : null; }, mixed = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const stoneAt = (A, i, e = .8) => { const g = (i + .5) / C9.stones * TAU - Math.PI / 2; return { x: A.x + Math.cos(g) * A.a * e, y: A.y + Math.sin(g) * A.b * e }; }, gone = (A, p) => within(A, p) > 1.08;
  // ---------------------------------------------------------------- the figures
  function come(f, r) { const { A } = f, g = Math.random() * TAU, m = { k: KIND, go: 'fly', step: 6, speed: r.speed * (.9 + Math.random() * .2), x: A.x + Math.cos(g) * A.a, y: A.y + Math.sin(g) * A.b, a: 0, ph: Math.random() * 6, dead: 0, hits: r.hp, hp: r.hp, size: 1.3, up: 0, area: A, hide: 1, st: 'come', vis: 0, hold: 0, cd: .8 + Math.random() * 1.6, r, turn: Math.random() < .5 ? -1 : 1 }; A.foes.push(m); cellKey = ''; return m; }
  const glide = (m, x, y, v, dt) => { const d = Math.hypot(x - m.x, y - m.y) || 1, s = Math.min(d, v * dt); m.x += (x - m.x) / d * s; m.y += (y - m.y) / d * s * (d < 5 ? 1 : .88); if (d > 2) m.a = Math.atan2(x - m.x, y - m.y); return d; };
  function walk9(f, m, dt) {
    const { A } = f; m.ph += dt * m.step; if (m.hold > 0) { m.hold -= dt; return; }
    if (m.st === 'flee') { const g = Math.atan2((m.y - A.y) / A.b, (m.x - A.x) / A.a); glide(m, A.x + Math.cos(g) * A.a * 1.5, A.y + Math.sin(g) * A.b * 1.5, 175, dt); if (gone(A, m)) m.vis -= dt * 2; else m.vis = Math.min(1, m.vis + dt); if (m.vis <= 0) { drop(A.foes, m); cellKey = ''; } return; }
    if (m.st === 'stone') { const p = stoneAt(A, m.place + (f.turn9 || 0), .66); glide(m, p.x, p.y, 150, dt); m.vis = Math.min(1, m.vis + dt * 1.6); if (Math.hypot(p.x - m.x, p.y - m.y) < 4) turnTo(m, A); return; }
    if (m.st !== 'come') return; m.vis = Math.min(1, m.vis + dt * 1.2); m.cd -= dt; if (within(A, m) > 1.03) return void glide(m, A.x, A.y, m.speed * 1.5, dt); /* nobody is lured out of the ring */ const d = farFrom(m, hero);
    if (d > C9.near) glide(m, hero.x, hero.y, m.speed * (d > 260 ? 1.7 : 1), dt); else { const g = Math.atan2(m.y - hero.y, m.x - hero.x) + m.turn * dt * .5; glide(m, hero.x + Math.cos(g) * 96, hero.y + Math.sin(g) * 76, m.speed * .7, dt); turnTo(m, hero); }
    if (m.cd <= 0 && d < C9.near + 30 && A.foes.filter(q => q.busy).length < m.r.lunges) { m.busy = 1; task(m.r.behind && Math.random() < .4 ? sneak(f, m) : lunge(f, m)); }
  }
  // it breaks off when the figure is marked in the meantime
  const lunge = function* (f, m, far = C9.lunge) {
    const { A } = f, st = m.st = 'lunge'; let g = aim(m, hero); const l = { type: 'lane', x: m.x, y: m.y, g, u0: 8, len: 60, w: C9.lane, dash: 1 }, off = () => m.st !== st; A.marks.push(l); yield* during(.7, k => { if (off()) return; g = aim(m, hero); l.g = g; l.len = 60 + (far - 60) * k; turnTo(m, hero); }); l.dash = 0; if (!off()) yield* wait(.36); drop(A.marks, l); let u = 0;
    while (u < far && !off()) { const dt = yield, p = ahead(m, g, C9.dash * dt); m.x = p.x; m.y = p.y; u += C9.dash * dt; if (Math.random() < dt * 40) burst(m.x, m.y, 14, PALE.slice(1), 2, 30); if (farFrom(m, hero) < C9.lane + 4) hurt(m.x, m.y, .9); }
    m.busy = 0; if (!off()) { m.st = 'come'; m.hold = .7; m.cd = 1.7 + Math.random() * 1.6; }
  };
  // it dissolves and steps out of the mist behind the hero
  const sneak = function* (f, m) {
    m.st = 'fade'; yield* during(.5, k => { if (m.st === 'fade') m.vis = 1 - k; }); if (m.st !== 'fade') { m.busy = 0; return; } m.away = true; yield* wait(.5); const d = [Math.sin(hero.yaw * TAU / 8), Math.cos(hero.yaw * TAU / 8)]; m.x = hero.x - d[0] * 92; m.y = hero.y - d[1] * 74; m.away = false; for (let i = 0; i < 2; i++) burst(m.x, m.y, 8 + i * 14, PALE.slice(1), 14, 50); GUARD9.once(f, 'behind', 'Some of them dissolve and step out of the mist behind you', 4);
    yield* during(.3, k => { if (m.st === 'fade') m.vis = k; }); if (m.st === 'fade') yield* lunge(f, m, 170); else m.busy = 0;
  };
  // the bell of the voice: a circle closes where the hero stands
  const bell9 = function* (f) { const { A } = f, p = { type: 'pie', x: hero.x, y: hero.y, r: C9.bellR, k: 0 }; A.marks.push(p); yield* during(C9.bellWarn, k => { p.k = k; }); drop(A.marks, p); shake(4); A.rings.push({ x: p.x, y: p.y, t: 0, l: .6, r: C9.bellR * 1.5, c: PALE[3] }); for (let i = 0; i < 3; i++) burst(p.x, p.y, 4 + i * 8, PALE.slice(1), 20, 70); if (farFrom(p, hero) < C9.bellR) hurt(p.x, p.y, .8); };
  function bells(f, dt) { if ((f.bell = (f.bell ?? 2.5) - dt) > 0) return; f.bell = C9.bellPause; task(bell9(f)); GUARD9.once(f, 'bell', 'The voice grows angry. Leave the red circle before it is full!', 4); }
  // ---------------------------------------------------------------- the event itself
  const title = (f, s) => { $('foe').textContent = `The Counting, crowd ${f.round + 1} of ${CROWD.length}: ${s}`; };
  const counting = function* (f) {
    const { A } = f; f.last = true; /* no finale of the usual kind */ f.m.hits = C9.marks; f.m.hp = 0; f.round = 0; f.marked = 0; title(f, 'the lantern is lit'); burst(A.x, A.y, 70, GOLDC.slice(1), 20, 70); A.rings.push({ x: A.x, y: A.y, t: 0, l: 1.2, r: 260, c: GOLDC[2] });
    yield* during(1.6, k => { f.see = lerp(330, C9.see, k); f.fog = lerp(.6, 1, k); gloom = lerp(1, .74, k); }); GUARD9.tell(f, 'The lantern burns, and the voice falls silent. Then somebody asks: "How many are we? I always lose count"', 6); yield* wait(4.6);
    const plan = mixed(ALL.slice()).slice(0, CROWD.length);
    for (const [n, r] of CROWD.entries()) {
      f.round = n; f.marked = 0; f.m.hp = 0; f.open = 1; title(f, '0 of 10 marked'); GUARD9.tell(f, ['You will never see all of them at once. Mark ten: every hit leaves your light on a figure', 'Another crowd, and nobody knows how large it is. Mark ten again', 'The last crowd. These take two hits, and the voice has found its bell'][n], 5.5); let next = 0;
      while (f.marked < C9.marks) { const dt = yield; next -= dt; const now = A.foes.filter(m => m.st !== 'flee').length; if (next <= 0 && now < Math.min(r.many, C9.marks - f.marked + 1)) { come(f, r); next = r.every; } if (r.bell) bells(f, dt); }
      f.open = 0; for (const m of A.foes) { m.st = 'flee'; m.hold = 0; } title(f, 'they mix'); GUARD9.tell(f, 'Ten carry your light now. The mist closes, and they mix with all the others', 4); yield* during(2.2, k => { f.see = lerp(C9.see, 62, k); f.fog = lerp(1, 1.25, k); }); while (A.foes.length) yield; yield* wait(.5);
      // which three numbers stand on the big stones
      const right = plan[n], others = mixed(ALL.filter(q => q !== right)).slice(0, 2); A.ask = [right, ...others].sort((a, b) => a[0] - b[0]);
      for (let tries = 0; ; tries++) {
        const lit = mixed(Array.from({ length: C9.stones }, (_, i) => i < right[1])); f.turn9 = 0; lit.forEach((on, i) => { const m = come(f, r), p = stoneAt(A, i, 1.02); Object.assign(m, { st: 'stone', place: i, mark: on, x: p.x, y: p.y, step: 3 }); });
        title(f, 'how many?'); yield* during(1.6, k => { f.see = lerp(62, 420, k); f.fog = lerp(1.25, .8, k); }); f.pick = null; f.ready = 1;
        GUARD9.tell(f, tries ? `You marked ten. Here stand ten, and ${right[3].toLowerCase()} of them ${right[1] > 1 ? 'carry' : 'carries'} your light: ${right[4]}. So your ten are ${right[4]} of them all` : n ? 'Ten step up to the stones. How many carry your light? Hit the big stone with the right number' : 'Ten of them step up to the ten stones. Count those with your light: that share of all is yours too. How many are there? Hit the big stone with your answer', 9);
        while (f.pick === null) { const dt = yield; if (!f.note) GUARD9.tell(f, 'How many are there in all? Hit the right stone', 1e9); if (n) f.turn9 += dt * (n > 1 ? .32 : .2); if (r.bell) bells(f, dt); }
        f.ready = 0; if (f.pick === right) break;
        // wrong: three without a light attack, and then ten others step up
        sore = 0; const s = A.props[A.ask.indexOf(f.pick)]; hurt(s.x, s.y, .7); if (f.lost) return; GUARD9.tell(f, `"No," says the voice, "we are not ${f.pick[2]}." ${f.pick[0] < right[0] ? 'There must be more' : 'There must be fewer'}`, 3.5); const angry = A.foes.filter(m => !m.mark).slice(0, 3); for (const m of A.foes) if (!angry.includes(m)) m.st = 'flee'; yield* wait(.8); for (const m of angry) { m.busy = 1; task(lunge(f, m)); yield* wait(.55); } yield* wait(1.4); for (const m of A.foes) { m.st = 'flee'; m.hold = 0; } yield* during(.8, k => { f.see = lerp(420, 62, k); }); while (A.foes.length) yield;
      }
      const s = A.props[A.ask.indexOf(right)]; A.rings.push({ x: s.x, y: s.y, t: 0, l: 1.3, r: 300, c: GOLDC[2] }); flash = .25; for (let i = 0; i < 4; i++) burst(s.x, s.y, 14 + i * 14, GOLDC.slice(1), 20, 80); if (f.hearts < C9.hearts) { f.hearts++; burst(hero.x, hero.y, 30, RED.slice(2), 12, 40); }
      title(f, right[2]); GUARD9.tell(f, `Right! ${right[3]} of ten ${right[1] > 1 ? 'carry' : 'carries'} your light, that is ${right[4]}. So your ten are ${right[4]} of them all: there are ${right[2]}`, 6); for (const m of A.foes) m.mark = 1; yield* wait(3.2); for (const m of A.foes) m.st = 'flee'; A.ask = null; yield* during(1.4, k => { f.see = lerp(420, C9.see, k); f.fog = lerp(.8, 1, k); }); while (A.foes.length) yield; yield* wait(.6);
    }
    AWAKE.add(A.boss); keepAwake(); A.won = T; flash = .5; A.msg = 'The voice laughs: "So that is how many we are!" The mist lifts. You never saw them all, and still you know their number. That is called mark and recapture'; A.msgT = T + 12; for (let i = 0; i < 6; i++) burst(A.x + (i - 2.5) * 70, A.y, 20, GOLDC.slice(1), 26, 90); stop(true); A.ask = null; A.props = [];
  };
  // ---------------------------------------------------------------- pictures
  // a figure: pale and half made of mist, its hem sways and dissolves; with the hero's light it glows golden
  function figure(x, y, a, vis, ph, lit, sting, up = 0) {
    const s = pic('misty' + ((Math.round(a / TAU * 8) + 16) % 8)); if (!s || vis <= 0) return; const X0 = Math.round(x - s.ax - camX), Y0 = Math.round(y - yOf(x, y) - camY - s.ay - 3 - Math.sin(ph * .5) * 2 - up);
    for (let j = 0; j < s.h; j++) { const low = clamp((j - s.ay * .55) / (s.ay * .45), 0, 1), sway = Math.round(Math.sin(ph * .8 + j * .16) * 2.6 * low), b = Y0 + j; if (b < 0 || b >= H) continue; for (let i = 0; i < s.w; i++) { const q = j * s.w + i, c = s.px[q], p = X0 + i + sway; if (!c || p < 0 || p >= W) continue; const o = b * W + p; if (wD[o] > y + 9 || bay(p, b) > vis * (1.06 - low * .75)) continue; px(p, b, sting ? tint(c, PALE[4], 170) : lit ? tint(c, GOLDC[1], 120) : c, s.em[q] ? 1 : 0, 245); } }
    if (lit) { const X = X0 + s.ax, Y = Y0 + s.ay - 30; disc(X, Y, 4, GOLDC[1], 1); disc(X, Y, 2.8, GOLDC[2], 1); disc(X, Y - 1, 1.4, GOLDC[3], 1); }
  }
  // the numbers on the big stones, dots of three by five
  const DOT = { 0: 31599, 1: 11415, 2: 29671, 5: 31183 }, number = (n, x, y, up) => { const t = String(n), k = 3, w = t.length * 4 * k - k, X = Math.round(x - camX - w / 2), Y = Math.round(y - yOf(x, y) - camY - up); for (const [e, c] of [...t].entries()) for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (DOT[c] >> (14 - j * 3 - i) & 1) for (let b = -1; b <= k; b++) for (let a = -1; a <= k; a++) { const edge = a < 0 || b < 0 || a === k || b === k, P = X + e * 4 * k + i * k + a, Q = Y + j * k + b; if (P < 0 || Q < 0 || P >= W || Q >= H) continue; if (!edge) px(P, Q, GOLDC[j < 2 ? 3 : 2], 1, 255); else if (emi[Q * W + P] !== 1) px(P, Q, GOLDC[0], 0, 255); } };
  // the mist itself, drawn over everything: thick in the valley, thin around the hero and the lantern
  const TEX = new Uint8Array(65536); for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { const a = Math.min(i, 255 - i), b = Math.min(j, 255 - j); TEX[j << 8 | i] = (noise(a * .045 + 3, b * .07 + 8) * .7 + noise(a * .12 + 40, b * .17 + 2) * .3) * 255; }
  function mist(A, thick, see) {
    const z = yOf(A.x, A.y), ax = A.x - camX, ay = A.y - z - camY, hx = hero.x - camX, hy = hero.y - z - camY - 14, a0 = 1 / (A.a * 1.55), b0 = 1 / (A.b * 1.6), u = T * 9 | 0, v = T * 3 | 0;
    for (let j = 0; j < H; j++) { const Y = (j - ay) * b0, Y2 = Y * Y; if (Y2 > 1) continue; const hY = (j - hy) * SQ, lY = (j - ay + 20) * SQ, V = (j + camY & 255) << 8, V2 = (j + camY + v & 255) << 8; for (let i = 0; i < W; i++) { const X = (i - ax) * a0, e = X * X + Y2; if (e > 1) continue; const q = j * W + i; if (!fb[q]) continue; const dh = Math.sqrt((i - hx) * (i - hx) + hY * hY), dl = Math.sqrt((i - ax) * (i - ax) + lY * lY), c = Math.min(1, Math.max(0, Math.min((dh - see) / 70, (dl - see * .55) / 60))); if (c <= 0) continue;
      let k = thick * c * Math.min(1, (1 - e) * 2.2) * (.5 + (TEX[V | (i + camX + u & 255)] + TEX[V2 | (i + camX - u >> 1 & 255)]) / 420); k = Math.floor(k * 7 + bay(i, j)) / 7; if (k <= 0) continue; if (emi[q] === 1) k *= .6; fb[q] = tint(fb[q], FOGC, Math.min(215, k * 190) | 0); } }
  }
  const BIG = [[-122, -56], [0, -84], [122, -56]];
  Object.assign(FIGHTS, { counting: {
    hits: C9.marks, size: 1, hearts: C9.hearts, guard: 1, event: 1, rest: 'The voice loses count and starts again from one. Catch your breath and light the lantern once more!',
    warm() { for (let i = 0; i < 8; i++) SPR['outpost misty' + i]?.px; },
    props(A) { A.rings = []; A.ask = null; return BIG.map(([x, y], i) => ({ big: i, x: A.x + x, y: A.y + y, rad: 15 })); },
    // it begins when somebody steps up to the lantern
    near(A) { return Math.hypot(hero.x - A.x, (hero.y - A.y) * 1.2) < 44; },
    left() { return within(fight.A, hero) > 1.65; },
    main: counting,
    always(f, dt) { if ((f.noteT -= dt) <= 0) f.note = ''; if (within(f.A, hero) > 1.2 && f.noteT < 1e8) GUARD9.tell(f, 'Stay near the lantern, or the mist swallows its light', 1); for (const m of f.A.foes.slice()) walk9(f, m, dt); },
    struck(f, m, n) {
      burst(m.x + (hero.x - m.x) * .3, m.y + (hero.y - m.y) * .3, 22, m.mark ? GOLDC.slice(1) : PALE.slice(1), 10, 50); if (m.mark || !f.open || m.st === 'flee' || m.st === 'stone') return true; m.hp -= n; m.sting = .12;
      if (m.hp > 0) { const p = ahead(m, aim(hero, m), 18); m.x = p.x; m.y = p.y; if (m.st === 'come') m.hold = .35; return true; }
      m.mark = 1; m.st = 'flee'; m.hold = .25; m.vis = 1; f.marked = Math.min(C9.marks, f.marked + 1); f.m.hp = f.marked; title(f, `${f.marked} of ${C9.marks} marked`); f.A.lights.push({ x: m.x, y: m.y, r: 200, t: 0, l: .6, c: [1, .75, .3] }); for (let i = 0; i < 3; i++) burst(m.x, m.y, 10 + i * 12, GOLDC.slice(1), 12, 60); if (f.marked >= C9.marks) f.open = 0; return true;
    },
    knock(f, p) { if (!f.ready || !f.A.ask || p.big === undefined) return; f.pick = f.A.ask[p.big]; f.ready = 0; burst(p.x, p.y, 30, GOLDC.slice(1), 18, 60); shake(3); },
    shot(f, p) { this.knock(f, p); },
    idle(A, dt) { for (let i = A.rings.length; i--;) if ((A.rings[i].t += dt) > A.rings[i].l) A.rings.splice(i, 1); A.lift = A.over ? Math.min(1, (A.lift ?? (A.won ? 0 : 1)) + dt * .35) : 0; },
    say(A) { if (fight?.A === A) return fight.note; if (A.msgT > T) return A.msg; const E = within(A, hero); if (A.over) return E < .3 ? 'The old lantern burns quietly. Nobody has to start again from one' : ''; if (E > 1.5) return ''; const c = Math.floor(T / 1.1) % 23; return c < 20 ? `A voice in the mist: "... ${WORDS[c]} ..."` : 'A voice in the mist: "... no. Somebody moved. Once more"'; },
    floor(A) { for (const o of A.rings) { const k = o.t / o.l, r = o.r * Math.sqrt(k); ground(o.x - r, o.y - r / SQ, o.x + r, o.y + r / SQ, (X, Y, q) => { const d = Math.hypot(X - o.x, (Y - o.y) * SQ); if (d < r && d > r - 3.5) glowing(q, o.c, 230 * (1 - k) | 0, 1); }); } },
    draw(A, live) {
      const f = fight?.A === A ? fight : null; for (const m of A.foes) if (!m.away) live.push({ y: m.y, f: () => figure(m.x, m.y, m.a, m.vis, m.ph, m.mark, m.sting > 0) });
      if (f || A.over) live.push({ y: A.y + 1, f: () => { const X = A.x - camX, Y = A.y - yOf(A.x, A.y) - camY - 76, r = 5 + Math.sin(T * 9) * .6; disc(X, Y, r, GOLDC[1], 1); disc(X, Y - 1, r * .7, GOLDC[2], 1); disc(X, Y - 2, r * .35, GOLDC[3], 1); } });
      if (A.ask) A.ask.forEach((q, i) => { const p = A.props[i]; if (p) live.push({ y: 2e9, f: () => number(q[0], p.x, p.y, 84 + Math.sin(T * 2 + i) * 2) }); });
      // afterwards some of them stay, each with a light
      if (A.over) for (const i of [1, 3, 4, 6, 8]) { const p = stoneAt(A, i, .66); live.push({ y: p.y, f: () => figure(p.x, p.y, Math.atan2(A.x - p.x, A.y - p.y), .8 * (A.lift ?? 1), T * 2 + i, 1, 0) }); }
      const thick = f ? f.fog ?? .6 : .6 * (1 - (A.lift || 0)); if (thick > .02) live.push({ y: 1e9, f: () => mist(A, thick, f ? f.see ?? 330 : 66) });
    },
    lights(A) { const l = [], f = fight?.A === A ? fight : null, z = yOf(A.x, A.y); if (f || A.over) l.push([A.x, A.y, 76 + z, 300, 1, .72, .3], [A.x, A.y + 10, 14 + z, 130, .5, .34, .14]); if (f) l.push([hero.x, hero.y, 26 + yOf(hero.x, hero.y), 210, .4, .38, .34]); for (const m of A.foes) if (m.mark && !m.away) l.push([m.x, m.y, 26 + yOf(m.x, m.y), 74, .5 * m.vis, .34 * m.vis, .1 * m.vis]); if (A.ask) A.props.forEach(p => l.push([p.x, p.y + 8, 60 + yOf(p.x, p.y), 90, .5, .36, .14])); return l; },
  } });
}
