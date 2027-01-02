// ================================================================ The guardians: bosses that keep a Stoxel asleep. How an area works is in areas.js, what the words mean is at the top of fights.js
// guard: beaten once = beaten for good (AWAKE), and the Stoxel behind it wakes up · hearts: how many hits the hero can take · slow(f): how fast the hero can walk
// say(A): the words at the bottom of the picture · shot(f, prop): a shot hits something that stands in the place
// ---------------------------------------------------------------- what the guardians share
const GUARD9 = (() => {
  // tell: a line at the bottom of the picture for t seconds · once: the same, but only the first time in a fight · half: half of its life is gone
  const half = f => f.m.hp <= f.m.hits * .5, tell = (f, s, t = 4) => { f.note = s; f.noteT = t; }, once = (f, k, s, t) => { if (!(f.told ||= {})[k]) { f.told[k] = 1; tell(f, s, t); } };
  // uneven edges for the puddles, looked up instead of worked out for every point
  const ROUGH = new Float32Array(4096); for (let j = 0; j < 64; j++) for (let i = 0; i < 64; i++) ROUGH[j * 64 + i] = noise(Math.min(i, 63 - i) * .13 + 5, Math.min(j, 63 - j) * .17 + 9) * .8 + noise(Math.min(i, 63 - i) * .4 + 50, Math.min(j, 63 - j) * .5 + 3) * .2;
  const rough = (x, y) => ROUGH[((y >> 1) & 63) * 64 + ((x >> 1) & 63)];
  // a puddle on the ground: s = { x, y, r, t (age), l (how long it stays) }, C = five colours from dark to light
  const blotch = (A, s, C) => { const grow = Math.min(1, s.t * 5, (s.l - s.t) * 1.6); if (grow <= 0) return; const r = s.r * grow; ground(s.x - r, s.y - r / SQ, s.x + r, s.y + r / SQ, (X, Y, q) => { const n = rough(X, Y), d = Math.hypot(X - s.x, (Y - s.y) * SQ) / r + (n - .5) * .5; if (d > .92 || (A.dry ? A.dry(X, Y) : Math.hypot((X - A.x) / A.a, (Y - A.y) / A.b) > .98)) return; const wet = rough(X + 40 + T * 3 | 0, Y + 22); fb[q] = d > .85 ? tint(fb[q], C[0], 215) : d > .74 ? tint(fb[q], C[3], 225) : wet > .62 ? tint(fb[q], C[3], 170) : tint(fb[q], C[2], 215); }); };
  // the Stoxel this guardian keeps asleep
  const stoneOf = A => { if (A.frees) { const z = ZT.find(z => z.id === A.frees[0]), [, x, y] = z.stones.find(s => s[0] === A.frees[1]); return { x: x + z.ox, y: y + z.oy }; } const all = typeof ZT === 'undefined' ? stones : ZT.flatMap(z => z.stones.map(s => [s[0], s[1] + z.ox, s[2] + z.oy])), [, x, y] = all.filter(s => s[0] === A.guard).sort((a, b) => Math.hypot(a[1] - A.x, a[2] - A.y) - Math.hypot(b[1] - A.x, b[2] - A.y))[0]; return { x, y }; };
  const shown = s => s && (!s.job || s.job.done), shadow = (s, x, y) => shown(s) && castShadow(dyn, s, x, y - yOf(x, y), W, H, camX, camY);
  // stars that turn above a dizzy head, h over the ground at x, y
  const starsAt = (live, x0, y0, h) => { for (let i = 0; i < 4; i++) { const a = T * 4 + i * TAU / 4, x = x0 + Math.cos(a) * 34; live.push({ y: y0 + 50, f: () => { const X = Math.round(x - camX), Y = Math.round(y0 - yOf(x0, y0) - camY - h + Math.sin(a) * 10); for (let k = -4; k <= 4; k++) for (const [u, v] of [[k, 0], [0, k]]) px(X + u, Y + v, FLAME[Math.abs(k) < 2 ? 3 : 2], 1, 255); disc(X, Y, 1.8, FLAME[3], 1); } }); } };
  // what it guards, in words: a Stoxel, or the Ascension Trial
  const nrOf = A => A.frees?.[1] || A.guard, wards = A => A.guard === 'A' ? 'the Ascension Trial' : A.guard === 'C' ? 'the Convergence Trial' : 'Stoxel ' + nrOf(A), Upper = s => s[0].toUpperCase() + s.slice(1);
  // beaten for good: kept in this browser, and the Stoxel wakes up
  const beaten = A => { AWAKE.add(A.boss); keepAwake(); A.won = T; A.marks = []; A.msg = MON.LIST[A.boss.slice(0, -1)][0] + ' is beaten. Behind it, ' + wards(A) + ' wakes up!'; A.msgT = T + 7; const s = stoneOf(A); flash = .6; for (let i = 0; i < 4; i++) burst(s.x, s.y, 10 + i * 16, K.vio.slice(1), 22, 90); };
  const sayAfter = A => { const s = stoneOf(A); return Math.hypot(hero.x - s.x, hero.y - s.y) < 60 ? Upper(wards(A)) + ' is awake. ' + (+nrOf(A) ? 'Level ' + nrOf(A) : 'It') + ' would start here' : ''; };
  const stoneLight = A => { const s = stoneOf(A), k = Math.min(1, (T - (A.won ?? -9)) / 2); return [[s.x, s.y + 14, 48 + yOf(s.x, s.y), 130, .62 * k, .16 * k, .46 * k], [s.x, s.y + 6, 12 + yOf(s.x, s.y), 74, .06 * k, .4 * k, .38 * k]]; };
  return { half, tell, once, rough, blotch, stoneOf, shown, shadow, starsAt, beaten, sayAfter, stoneLight };
})();
// ================================================================ The Snail in The Snail's Hollow (guardian of world 1)
// A little snail follows the hero and never gives up. It loves empty shells: lead it into one, then knock that shell into the Snail. Slime makes
// the hero slow and slowly fills the hollow; a rolling shell wipes it away. From half life on the Snail rolls itself. In the end rings of snails close in.
// Different from the original (js/combat/bosses/boss-snail.js): there the little snail is lured over a corrupted cell of the puzzle; the shell attack is new,
// the rings have an open gap instead of slow snails, and there are 3 rings instead of 10.
{
  const SLIME = R('#1c3a10 #3f7a18 #70b82a #aeea4c #e8ffa8'), SHELLC = R('#5c4038 #8c6a5c #bc9a88 #e4c8b4'), KIND = 'boss_snail0';
  const N9 = { hits: 40, hearts: 6, big: 2.4, small: .62, crawl: 34, doom: 56, doomGrow: 1, doomHalf: 6, firstDoom: 2.2, nextDoom: 4, shellHit: 7, shellRoll: 340, inside: 10, shellBack: 8, spitR: 50, spitWarn: 1.25, puddle: 24, rollSpeed: 430, dizzy: 2.8, rings: [4.2, 3.7, 3.2], ringR: 142 };
  const PLACE9 = [[78, -120, 1], [-150, -74, 5], [110, 128, 3]], BED = [6, 6], BODY = [[-38, 16, 26], [-14, 4, 34], [18, -8, 34], [48, -22, 24]];
  const pic = k => SPR['peaks ' + k];
  const { half, tell, once, blotch, shadow, starsAt, beaten, sayAfter, stoneLight } = GUARD9;
  function puddle(A, x, y, r, l) { if (within(A, { x, y }) > .97) return; const near = A.slime.find(s => farFrom(s, { x, y }) < Math.max(r, s.r) * .45 && s.r >= r * .8); if (near) { near.t = Math.min(near.t, .4); return; } if (A.slime.length > 34) A.slime.shift(); A.slime.push({ x, y, r, l, t: 0 }); }
  const dry = (A, x, y, r) => { for (const s of A.slime) if (farFrom(s, { x, y }) < s.r * .6 + r) s.t = Math.max(s.t, s.l - .35); };
  const flying = function* (f, x, y) { const { m, A } = f, p = { type: 'pie', x, y, r: N9.spitR, k: 0 }, o = { x: m.x, y: m.y, up: 60 }, x0 = m.x, y0 = m.y; A.marks.push(p); A.globs.push(o); yield* during(N9.spitWarn, k => { p.k = k; o.x = lerp(x0, x, k); o.y = lerp(y0, y, k); o.up = 60 * (1 - k) + Math.sin(k * Math.PI) * 120; }); drop(A.marks, p); drop(A.globs, o); burst(x, y, 6, SLIME.slice(1), 26, 80); shake(2); if (farFrom(p, hero) < N9.spitR) hurt(x, y, .8); puddle(A, x, y, N9.spitR, N9.puddle); };
  const spit = function* (f, n) { for (let i = 0; i < n; i++) { turnTo(f.m, hero); const p = { x: hero.x, y: hero.y }, e = within(f.A, p); if (e > 1.25) { p.x = f.A.x + (p.x - f.A.x) * 1.25 / e; p.y = f.A.y + (p.y - f.A.y) * 1.25 / e; } task(flying(f, p.x, p.y)); yield* wait(.6); } yield* wait(.5); };
  // slowly after the hero, with slime behind it. Who stays close to it for long is squashed: a circle fills, and it drops down
  const crawl = function* (f, s) { const { m, A } = f; let t = 0, close = 0, way = 0; while (t < s) { const dt = yield; t += dt; turnTo(m, hero); const d = farFrom(m, hero), g = aim(m, hero), p = ahead(m, g, N9.crawl * dt); m.ph += dt * 5; if (d > 70 && within(A, p) < .62) { m.x = p.x; m.y = p.y; way += N9.crawl * dt; if (way > 40) { way = 0; puddle(A, m.x, m.y, 34, 16); } }
    close = d < 92 ? close + dt : 0; if (close > 1.5) { const k = { type: 'pie', mine: 1, x: m.x, y: m.y, r: 112, k: 0 }; A.marks.push(k); yield* during(.95, q => { k.k = q; m.up = q > .5 ? Math.sin((q - .5) * TAU) * 34 : 0; }); m.up = 0; drop(A.marks, k); shake(6); burst(m.x, m.y, 4, DUSTC, 30, 90); if (farFrom(m, hero) < 112) hurt(m.x, m.y, 1.2); close = 0; } } };
  const stun = function* (f, s) { f.stars = s; f.m.safe = 0; f.m.up = 0; yield* during(s, (k, dt) => { f.stars = s * (1 - k); f.m.ph += dt * 1.5; }); f.stars = 0; };
  // into the shell, and off it rolls: the lane follows the hero, stands still, then the Snail comes. Whatever shell is in the way breaks
  const rolling = function* (f, n) { const { m, A } = f; m.safe = 1; m.hide = 1; f.spin = 2; once(f, 'roll', 'It pulls in its head and rolls! Step out of the lane. Afterwards it is dizzy', 4.5); yield* wait(.7);
    for (let i = 0; i < n; i++) { let g = aim(m, hero); const l = { type: 'lane', mine: 1, x: m.x, y: m.y, g, u0: 20, len: 100, w: 40, dash: 1 }, fit = () => { let u = 20; while (u < 800 && within(A, ahead(m, g, u)) < .84) u += 6; l.g = g; l.len = u; }; A.marks.push(l); yield* during(half(f) && i ? .7 : .95, (k, dt) => { let w = aim(m, hero) - g; w = Math.atan2(Math.sin(w), Math.cos(w)); g += clamp(w, -3.4 * dt, 3.4 * dt); f.spin = 2 + k * 9; fit(); }); l.dash = 0; yield* wait(.5); drop(A.marks, l);
      const x = m.x, y = m.y, c = { x, y }; let way = 0; yield* during(Math.max(.15, (l.len - 10) / N9.rollSpeed), (k, dt) => { const p = ahead(c, g, l.len * k); m.x = p.x; m.y = p.y; f.spin = 14; way += N9.rollSpeed * dt; if (way > 54) { way = 0; puddle(A, m.x, m.y, 28, 13); burst(m.x, m.y, 2, DUSTC, 5, 50); } if (farFrom(m, hero) < 54) hurt(m.x, m.y, 1.3); for (const s of A.props) if (s.shell && s.rad && farFrom(s, m) < 52) smash(f, s); }); shake(5); burst(m.x, m.y, 8, DUSTC, 22, 80); f.spin = 3; yield* wait(.25); }
    m.hide = 0; m.safe = 0; f.spin = 0; yield* stun(f, N9.dizzy); };
  // ---------------------------------------------------------------- shells and the little snail
  function smash(f, s) { if (s.full) f.next = N9.nextDoom; for (let i = 0; i < 3; i++) burst(s.x, s.y, 6 + i * 9, SHELLC, 16, 80); shake(3); s.full = 0; s.roll = null; s.rad = 0; s.gone = N9.shellBack; }
  // a hit on a shell: an empty one only sounds hollow, a full one rolls away. Roughly aimed at the Snail is good enough
  function knock9(f, s) {
    if (!s.shell || s.roll || !s.rad) return; if (!s.full) { burst(s.x, s.y, 18, SHELLC, 8, 40); if (f.doom) once(f, 'empty', 'Hollow. The little snail would love to move in', 3); return; }
    let g = Math.atan2((s.y - hero.y) * SQ, s.x - hero.x); const b = aim(s, f.m), w = Math.atan2(Math.sin(b - g), Math.cos(b - g)); if (Math.abs(w) < .75) g = b; s.roll = { vx: Math.cos(g) * N9.shellRoll, vy: Math.sin(g) * N9.shellRoll / SQ }; s.rad = 0; burst(s.x, s.y, 14, WHITE, 18, 60); shake(2);
  }
  function shells(f, dt) { const { A, m } = f; for (const s of A.props) { if (!s.shell) continue; s.cool = Math.max(0, (s.cool || 0) - dt);
    if (s.gone > 0) { if ((s.gone -= dt) <= 0) { s.gone = 0; [s.x, s.y] = s.home; s.up = 300; s.mark = { type: 'pie', cold: 1, x: s.x, y: s.y, r: 24, k: 0 }; A.marks.push(s.mark); } continue; }
    if (s.up > 0) { s.up -= dt * 330; s.mark.k = 1 - Math.max(0, s.up) / 300; if (s.up <= 0) { s.up = 0; drop(A.marks, s.mark); s.rad = 15; burst(s.x, s.y, 3, DUSTC, 18, 60); shake(2); if (Math.hypot(s.x - hero.x, (s.y - hero.y) * 1.7) < 22) hero.y = s.y + 16; } continue; }
    if (s.roll) { s.x += s.roll.vx * dt; s.y += s.roll.vy * dt; s.turn += dt * 22; dry(A, s.x, s.y, 20); if (Math.random() < dt * 40) burst(s.x, s.y, 3, SLIME.slice(1), 2, 40); if (!m.up && !f.calm && farFrom(s, m) < 62) { smash(f, s); struck9(f); if (fight !== f) return; } else if (within(A, s) > .97) smash(f, s); continue; }
    if (s.full) { s.t += dt; if (s.t > N9.inside) { s.full = 0; s.cool = 4; little(f, s.x, s.y + 12); once(f, 'out', 'It came out again! Hit the shell sooner', 3.5); } } } }
  // the shell hits the Snail: it is dizzy, whatever it was doing, and the hero gets a heart back
  function struck9(f) { const { m, A } = f; A.marks = A.marks.filter(q => !q.mine); m.safe = 0; m.hide = 0; m.up = 0; f.spin = 0; shake(8); flash = .25; A.lights.push({ x: m.x, y: m.y, r: 300, t: 0, l: .6, c: [.7, 1.2, .5] }); for (let i = 0; i < 4; i++) burst(m.x, m.y, 10 + i * 14, i & 1 ? SHELLC : SLIME.slice(1), 18, 110); if (f.hearts < N9.hearts) { f.hearts++; burst(hero.x, hero.y, 30, RED.slice(2), 14, 40); } once(f, 'hit', 'Right on target! It is dizzy, now strike', 3.5); harm(f, N9.shellHit); if (fight === f) f.main = stun(f, N9.dizzy + .6); }
  // the last bit of life is kept for the finale
  const harm = (f, n) => wound(f, f.last ? n : Math.min(n, f.m.hp - 1));
  function little(f, x, y) { const d = { k: KIND, go: 'walk', step: 9, x, y, a: 0, ph: 0, dead: 0, hits: 1, hp: 1, size: N9.small, up: 0, area: f.A, t: 0, hold: .8, cd: 0, way: 0 }; f.doom = d; f.A.foes.push(d); cellKey = ''; burst(x, y, 6, SLIME.slice(1), 14, 50); }
  function chase(f, dt) { const { A, m } = f, d = f.doom; if (!d) { if (!A.props.some(s => s.full) && (f.next -= dt) <= 0) { const p = { x: m.x + (hero.x < m.x ? -78 : 78), y: m.y + 34 }, e = within(A, p); if (e > .8) { p.x = A.x + (p.x - A.x) * .8 / e; p.y = A.y + (p.y - A.y) * .8 / e; } little(f, p.x, p.y); /* beside the Snail, where everybody sees it */ once(f, 'doom', 'A little snail follows you and never gives up. Lead it into an empty shell!', 6); } return; }
    d.t += dt; d.cd -= dt; turnTo(d, hero); if (d.hold > 0) { d.hold -= dt; return; } const v = (N9.doom + (half(f) ? N9.doomHalf : 0) + Math.min(26, d.t * N9.doomGrow)) * (d.cd > 0 ? .35 : 1), p = ahead(d, aim(d, hero), v * dt); d.ph += dt * 9; if (farFrom(d, hero) > 8 && within(A, p) < 1.35) { /* it climbs over the rim too: the way in is no safe spot */ d.x = p.x; d.y = p.y; d.way += v * dt; if (d.way > 44) { d.way = 0; puddle(A, d.x, d.y, 23, 15); } }
    for (const s of A.props) if (s.shell && s.rad && !s.full && !s.cool && farFrom(s, d) < 30) { s.full = 1; s.t = 0; drop(A.foes, d); f.doom = null; f.next = N9.nextDoom; cellKey = ''; burst(s.x, s.y, 14, SLIME.slice(2), 20, 60); once(f, 'full', 'It moved in! Now hit that shell towards the Snail', 5); return; }
    if (d.cd <= 0 && farFrom(d, hero) < 25) { if (!f.tasted) { f.tasted = 1; f.free = 1; } hurt(d.x, d.y, .8); f.free = 0; drop(A.foes, d); f.doom = null; f.next = N9.nextDoom; cellKey = ''; burst(d.x, d.y, 10, SLIME.slice(1), 26, 80); puddle(A, d.x, d.y, 26, 6); /* it bursts, so that it never hits twice in a row; a new one comes */ } }
  // ---------------------------------------------------------------- the finale: rings of snails with one gap
  const ring9 = function* (f, s, turn) { const { A } = f, n = 15, q = f.ring = { x: clamp(hero.x, A.x - 90, A.x + 90), y: clamp(hero.y, A.y + 10, A.y + 46), r: N9.ringR, n, g: Math.random() * TAU, k: 0 }; const touch = () => { for (let i = 0; i < n - 3; i++) { const g = q.g + (i + 2) / n * TAU, p = ahead(q, g, q.r); if (farFrom(p, hero) < 24) hurt(p.x, p.y, .5); } };
    yield* during(1.1, k => { q.k = k; }); let out = false; yield* during(s, (k, dt) => { if (out) return; q.r = N9.ringR * (1 - k) + 6; q.g += turn * dt; touch(); if (farFrom(q, hero) > q.r + 34) out = true; }); for (let i = 0; i < n - 3; i++) { const p = ahead(q, q.g + (i + 2) / n * TAU, q.r); burst(p.x, p.y, 6, SLIME.slice(1), 4, 60); } f.ring = null; yield* wait(.5); };
  const end9 = function* (f) { const { m, A } = f; f.calm = 1; f.tasks.length = 0; f.doom = null; f.stars = 0; m.safe = 1; m.up = 0; m.hide = 1; f.spin = 12; A.foes = [m]; cellKey = ''; A.globs.length = 0; A.marks = []; for (const s of A.props) if (s.shell && (s.rad || s.roll || s.up > 0)) smash(f, s); for (const s of A.slime) s.t = Math.max(s.t, s.l - 1.2);
    const x = m.x, y = m.y; tell(f, 'Snailgeddon! They close in from all sides. Run out through the gap', 6); yield* during(1.1, k => { m.x = lerp(x, A.x, k); m.y = lerp(y, A.y - A.b * .62, k); gloom = lerp(1, .6, k); shake(2); }); f.spin = 4; for (const [i, s] of N9.rings.entries()) yield* ring9(f, s, [0, .16, -.26][i]);
    yield* during(.4, k => { gloom = lerp(.6, 1, k); }); gloom = 1; m.hide = 0; f.spin = 0; f.calm = 0; f.next = 6; tell(f, 'It has nothing left. Finish it!', 4); yield* stun(f, 5); };
  // ---------------------------------------------------------------- waking up
  const wake = function* (f) { const { m, A } = f; tell(f, 'The Snail wakes up...', 2); yield* during(1.5, k => { f.wake = k; shake(k * 2.5); }); f.woke = 1; A.props = A.props.filter(p => p.shell); m.away = false; m.x = A.x + BED[0]; m.y = A.y + BED[1]; f.next = N9.firstDoom; cellKey = ''; shake(5); burst(m.x, m.y, 10, SLIME.slice(1), 40, 110); A.lights.push({ x: m.x, y: m.y, r: 280, t: 0, l: .8, c: [.5, 1, .5] }); yield* wait(.4); };
  const snore = () => SPR['peaks snooze' + (Math.floor(T * .3 * 4) & 3)];
  // the bubble at its nose
  function bubble(x, y) { const t = T * .3 % 1; if (t > .82) return; const R0 = 2 + 9 * Math.sin(t / .82 * 1.57), X = Math.round(x - 58 - camX), Y = Math.round(y - yOf(x, y) - camY + 8 - R0 * .3); for (let j = -12; j <= 12; j++) for (let i = -12; i <= 12; i++) { const d = Math.hypot(i, j); if (d > R0 || X + i < 0 || Y + j < 0 || X + i >= W || Y + j >= H) continue; const q = (Y + j) * W + X + i, shine = Math.hypot(i + R0 * .4, j + R0 * .4) < R0 * .22; if (d > R0 - 1.3 || shine) px(X + i, Y + j, SLIME[shine ? 4 : 3], 1, 255); else fb[q] = mixc(fb[q], SLIME[3], .28); } }
  Object.assign(FIGHTS, { snail: {
    hits: N9.hits, size: N9.big, hearts: N9.hearts, guard: 1,
    warm() { for (const s of [N9.big, N9.small]) for (let y = 0; y < 8; y++) for (let i = 0; i < 8; i++) askPose([KIND, y, i, 0, s]); },
    props(A) { A.slime = []; A.globs = []; A.m.away = true; A.m.x += BED[0]; A.m.y += BED[1]; return [...BODY.map(([i, j, rad]) => ({ x: A.x + BED[0] + i, y: A.y + BED[1] + j, rad, wake: A })), ...PLACE9.map(([i, j, turn]) => ({ shell: 1, x: A.x + i, y: A.y + j, home: [A.x + i, A.y + j], turn, rad: 15, full: 0, up: 0, gone: 0, t: 0 }))]; },
    main: function* (f) { if (!f.woke) yield* wake(f); const late = half(f); yield* crawl(f, 2.6); yield* spit(f, late ? 3 : 2); yield* crawl(f, 3); if (late) yield* rolling(f, f.m.hp < f.m.hits * .3 ? 4 : 3); },
    finale: end9,
    always(f, dt) { if ((f.noteT -= dt) <= 0) f.note = ''; if (!f.woke) return; if (!f.calm) { shells(f, dt); if (fight === f) chase(f, dt); } },
    // sword on the Snail: twice as much while it is dizzy, nothing while it is in its shell; the little one is only pushed back
    struck(f, m, n) { if (m !== f.m) { const g = aim(hero, m), p = ahead(m, g, 16); if (within(f.A, p) < .98) { m.x = p.x; m.y = p.y; } m.hold = Math.max(m.hold, .35); burst(m.x, m.y, 10, SLIME.slice(1), 8, 40); return true; }
      if (!f.woke || m.safe) { burst(m.x + (hero.x - m.x) * .5, m.y + (hero.y - m.y) * .5, 24, WHITE, 6, 50); return true; } burst(m.x + (hero.x - m.x) * .4, m.y + (hero.y - m.y) * .4, 20, SLIME.slice(1), 12, 50); harm(f, f.stars > 0 ? n * 2 : n); return true; },
    knock: knock9, shot: knock9,
    slow: f => f.A.slime.some(s => s.t > .3 && farFrom(s, hero) < s.r * .8) ? .52 : 1,
    idle(A, dt) { const f = fight?.A === A ? fight : null; for (let i = A.slime.length; i--;) { const s = A.slime[i]; if ((s.t += f ? dt : dt * 9) > s.l) A.slime.splice(i, 1); } },
    fell(f) { const { A } = f; A.slime.forEach(s => { s.t = Math.max(s.t, s.l - 1.5); }); A.globs.length = 0; beaten(A); },
    say(A) { if (fight?.A === A) return fight.note; if (A.msgT > T) return A.msg; if (A.over) return sayAfter(A); const E = within(A, hero); return E < 1.3 && E > .3 ? 'The Snail is fast asleep. Come closer and it wakes up' : ''; },
    floor(A) {
      for (const s of A.slime) blotch(A, s, SLIME);
      const f = fight?.A === A ? fight : null; if (!f) return;
      // where the little snail would like to live; and a full shell that wants to be hit
      for (const s of A.props) if (s.shell && s.rad && (f.doom && !s.full || s.full)) { const r = 30 + Math.sin(T * 5) * 2; ground(s.x - r, s.y - r / SQ, s.x + r, s.y + r / SQ, (X, Y, q) => { const d = Math.hypot(X - s.x, (Y - s.y) * SQ); if (d < r && d > r - 2.6) glowing(q, s.full ? FLAME[2] : SLIME[3], 220, 1); }); }
      const o = f.ring; if (o) { const R1 = N9.ringR + 26; ground(o.x - R1, o.y - R1 / SQ, o.x + R1, o.y + R1 / SQ, (X, Y, q) => { const a = X - o.x, b = (Y - o.y) * SQ, d = Math.hypot(a, b); if (d > R1) return; const w = Math.abs(Math.atan2(Math.sin(Math.atan2(b, a) - o.g), Math.cos(Math.atan2(b, a) - o.g))); if (w < .42 && d > 20) { if (((d - T * 60) % 26 + 26) % 26 < 13) glowing(q, SLIME[3], 130, 4); } else if (Math.abs(d - o.r) < 1.6 && d > 14) glowing(q, RED[2], 170, 1); }); }
    },
    draw(A, live) {
      const f = fight?.A === A ? fight : null, m = A.m;
      if (!A.over && !f?.woke) { const x = A.x + BED[0] + (f ? quakeX() : 0), y = A.y + BED[1], s = snore(); shadow(s, x, y); live.push({ y: y + 41, f: () => blit(s, x, y + 40, 0, 250, 40, yOf(x, y)) }); if (!f) live.push({ y: y + 42, f: () => bubble(x, y) }); } // sorted by its front edge, so that the ground does not cover it
      if (m.hide) { const s = pic('curl' + (Math.floor(T * (f?.spin || 2)) & 7)); shadow(s, m.x, m.y); live.push({ y: m.y + 26, f: () => blit(s, m.x, m.y, 0, 245, Math.round(-16 + Math.abs(Math.sin(T * 9)) * Math.min(6, f?.spin || 0)), yOf(m.x, m.y)) }); }
      for (const s of A.props) { if (!s.shell || s.gone > 0) continue; const p = pic('roll' + (Math.floor(s.turn) & 7)), wob = s.full && !s.roll ? Math.round(Math.sin(T * 24) * (s.t > N9.inside - 3 ? 2 : 1)) : 0; if (s.up < 40) shadow(p, s.x, s.y); live.push({ y: s.y, f: () => blit(p, s.x + wob, s.y, 0, 240, Math.round(s.up + (s.roll ? Math.abs(Math.sin(T * 14)) * 7 : 0))) }); }
      for (const o of A.globs) live.push({ y: o.y + 40, f: () => { const X = o.x - camX, Y = o.y - yOf(o.x, o.y) - camY - o.up; disc(X, Y, 8, SLIME[1], 1); disc(X, Y, 6, SLIME[2], 1); disc(X - 2, Y - 2, 2.4, SLIME[4], 1); } });
      if (f?.stars > 0) starsAt(live, m.x, m.y, 128);
      const o = f?.ring; if (o) for (let i = 0; i < o.n - 3; i++) { const g = o.g + (i + 2) / o.n * TAU, p = ahead(o, g, o.r), yaw = (Math.round(Math.atan2(o.x - p.x, o.y - p.y) / TAU * 8) + 16) % 8, s = pose(KIND, yaw, Math.floor(T * 9 + i) & 7, 0, N9.small); shadow(s, p.x, p.y); live.push({ y: p.y, f: () => o.k < 1 && o.r > N9.ringR - 1 && bay(i * 3, Math.floor(T * 12)) > o.k ? 0 : blit(s, p.x, p.y, 0, 245) }); }
    },
    lights(A) { const l = [], f = fight?.A === A ? fight : null, m = A.m; if (A.over) { l.push(...stoneLight(A)); } else l.push([m.x, m.y + 20, 40 + yOf(m.x, m.y), 210, .1, .36, .36]); for (const s of A.props) if (s.full) l.push([s.x, s.y, 16 + yOf(s.x, s.y), 70, .7, .6, .15]); if (f?.doom) l.push([f.doom.x, f.doom.y, 12 + yOf(f.doom.x, f.doom.y), 60, .2, .5, .15]); return l; },
  } });
}
