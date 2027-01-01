// ================================================================ The places of Stoxels 17, 18 and 19 in The Vortex of Possibilities, on the last round of the floating path
// 17: a crossing where lost lights take one random step after the other (random walk). 18: three doors, one prize, and the question whether to change one's mind.
// 19: a wheel with one field for every day of the year, on which 23 travellers light a candle on their birthday.
Object.assign(SAYS, {
  17: 'Each of these lights tosses a coin before every step. Nobody can say where one of them will end up, but how far the crowd gets is no secret. Level 17 would start here',
  18: 'One door hides a treasure, two hide a goat. Stand in front of a door to choose it. Level 18 would start here',
  19: 'A year has 365 days, and only 23 travellers light a candle here. Still, in about every second round two of them share a birthday. Level 19 would start here',
});
const DOORC = [R('#3a0c14 #6a1820 #a02a2c #d04a3c #f08858'), R('#06282e #0c5058 #189090 #40d8cc #b4fff0'), R('#241038 #4a2080 #7a3cc0 #ac74ec #e0c4ff')], GOATC = R('#6a6070 #98909c #c4bcc0 #e4deda #fbf8f0'), HORN = R('#3c3024 #6a5840 #9a8660'), GLASSC = R('#1c2438 #34445c #5c7890 #a0c4d8');
// ---------------------------------------------------------------- pictures
// a signpost whose arms point everywhere
const post17 = [limb(V(0, 0, 0), V(0, 56, 0), 2, 1.6, PLANKC), ...[[50, .2], [43, 2.5], [36, 1.1], [29, -.9], [22, 3.5], [15, -.2]].map(([y, a], i) => ({ ...box(0, 0, 0, 11, 2.9, .9, i % 3 === 1 ? THATCH : PLANKC.slice(1), { rd: .3 }), o: [Math.cos(a) * 9, y, Math.sin(a) * 9], M: [[Math.cos(a), 0, Math.sin(a)], [0, 1, 0], [-Math.sin(a), 0, Math.cos(a)]] })), ball(0, 58, 0, 2.6, BRONZE)];
// a door that stands all by itself. open: the leaf is swung to the side, behind it there is darkness or golden light
const door18 = (c, open, gold) => [...[-1, 1].map(q => box(q * 19, 27, 0, 3.6, 27, 4.4, K.ash, { rd: .5, tx: (x, y, z) => (noise(x * .3, y * .3 + z * .2) - .5) * .3 })), box(0, 56.6, 0, 25, 4, 5.4, K.ash, { rd: .7 }), ball(0, 63, 0, 3.6, c, {}), box(0, 1, 0, 26, 1.6, 8, K.ash, { rd: .4 }),
  open ? box(0, 28, -2, 15.6, 25, .8, K.hole, { rd: .1, p: (x, y) => gold ? { glow: [K.gold[Math.hypot(x / 15, (y - 24) / 26) < .55 ? 2 : Math.hypot(x / 15, (y - 24) / 26) < .95 ? 1 : 0]] } : K.hole.slice(0, 2) }) : box(0, 28, 0, 15.6, 25, 1.8, c.slice(0, 4), { rd: .3, p: (x, y, z) => { if (z < .8) return null; const u = Math.abs(x), v = Math.abs(Math.abs(y - 28) - 12); if (Math.hypot(x - 11, y - 27) < 1.8) return K.gold; return Math.abs(u - 11.5) < .7 && v < 10 || Math.abs(v - 9.6) < .7 && u < 12 ? c.slice(0, 2) : u < 11.5 && v < 9.6 ? c.slice(0, 3) : null; } }),
  ...(open ? [{ ...box(0, 0, 0, 14, 25, 1.4, c, { rd: .3 }), o: [26, 28, 11], M: [[.5, 0, .866], [0, 1, 0], [-.866, 0, .5]] }] : [])];
const goat18 = [ball(0, 11, -2, [4.2, 4.6, 7.4], GOATC), limb(V(0, 13, 4), V(0, 18, 7), 2.4, 2, GOATC), ball(0, 19.4, 9, [2.1, 2.3, 3.8], GOATC), limb(V(0, 17.4, 11.4), V(0, 13.6, 11), .9, .4, GOATC.slice(0, 3)), ...[-1, 1].flatMap(q => [limb(V(q * 1.3, 21, 7.6), V(q * 3.4, 26.4, 5.4), 1, .5, HORN), limb(V(q * 2, 20, 7.6), V(q * 5, 19, 7), .9, .5, GOATC), ball(q * 1.9, 20, 10.4, .7, HIDE), limb(V(q * 2.4, 9, 3), V(q * 2.4, 0, 3), 1.2, .9, GOATC), limb(V(q * 2.4, 9, -7), V(q * 2.4, 0, -7), 1.2, .9, GOATC)]), limb(V(0, 14, -9), V(0, 17, -11), 1.1, .5, GOATC)];
const chest18 = [box(0, 6, 0, 13, 6, 8, PLANKC, { rd: .6, p: (x, y, z) => Math.abs(Math.abs(x) - 9) < 1.3 || Math.abs(y - 11) < 1 ? GOLD9.slice(1) : null }), ...Array.from({ length: 16 }, (_, i) => ball((ih(i, 5) - .5) * 21, 12.4 + ih(i, 6) * 3.4, (ih(i, 7) - .5) * 12, 2.5, K.gold)), { ...box(0, 0, 0, 13, 6, 1.6, PLANKC, { rd: .6 }), o: [0, 18, -10], M: [[1, 0, 0], [0, .94, -.34], [0, .34, .94]] }];
// the birthday cake of the year wheel: two layers with cream and 23 candles
const cake19 = [cone(0, 3, 27, 26, .6, K.ash), limb(V(0, 2, 0), V(0, 9, 0), 9, 8, K.ash), cone(9, 11, 23, 23, .5, GOLD9), cone(11, 20, 19, 19, 1, R('#7a3a4c #b05c70 #dc8c98 #f4bcc0'), { p: (x, y, z) => y > 17.4 - Math.abs(Math.sin(Math.atan2(z, x) * 7)) * 3 ? PAPER9.slice(2) : null }), cone(20, 28, 12, 12, 1, R('#7a3a4c #b05c70 #dc8c98 #f4bcc0'), { p: (x, y, z) => y > 25.6 - Math.abs(Math.sin(Math.atan2(z, x) * 5)) * 2.6 ? PAPER9.slice(2) : null }), ...Array.from({ length: 23 }, (_, i) => { const a = i < 15 ? i / 15 * TAU : (i - 15) / 8 * TAU, r = i < 15 ? 15.6 : 8.6, y = i < 15 ? 20 : 28; return limb(V(Math.cos(a) * r, y, Math.sin(a) * r), V(Math.cos(a) * r, y + 5, Math.sin(a) * r), .6, .6, i & 1 ? K.blue : PAPER9); })];
const jar18 = [cone(0, 5, 11, 10, .6, K.ash), cone(5, 7, 10, 10, .4, GOLD9), cone(7, 51, 8.2, 8.2, .3, GLASSC, { p: (x, y, z, nx) => nx > .55 && nx < .75 ? GLASSC.slice(3) : GLASSC.slice(0, 2) }), cone(51, 54, 10, 9, .4, GOLD9), ball(0, 56, 0, 2.6, GOLD9)];
// ---------------------------------------------------------------- putting them up
const DOORX = [-96, 0, 96], DOORY = WISH18.y - 78, PLATEY = WISH18.y - 40, CAKE = { x: YEAR19.x - 62, y: YEAR19.y + 12 };
function places11() {
  SPR.post17 = snug(sprite(110, 130, 55, 112, post17, { yaw: .3, pitch: .3, zoom: 1.6 })); add('post17', CROSS17.x - 72, CROSS17.y - 54, 7, { say: 'Six arms, six directions. Whoever lives here tosses a coin instead of reading them' });
  DOORC.forEach((c, i) => { ['c', 'g', 't'].forEach((k, j) => { SPR['door18' + k + i] = snug(sprite(130, 150, 52, 126, door18(c, j, j === 2), { yaw: 0, pitch: .24, zoom: 1.55 })); }); for (const q of [-26, 0, 26]) blocker(WISH18.x + DOORX[i] + q, DOORY, 13); });
  SPR.goat18 = snug(sprite(60, 64, 30, 50, goat18, { yaw: .5, pitch: .34, zoom: 1.5 })); SPR.chest18 = snug(sprite(60, 64, 30, 46, chest18, { yaw: .2, pitch: .4, zoom: 1.35 })); SPR.jar18 = snug(sprite(50, 110, 25, 96, jar18, { yaw: 0, pitch: .24, zoom: 1.45 }));
  words9(WISH18.x, PLATEY + 12, () => PLAY18.s === 0 ? 'Three doors. Behind one of them is the treasure. Stand on the plate in front of a door' : PLAY18.s === 1 ? 'A good choice. Perhaps' : PLAY18.s === 2 ? 'This one was a goat. Stay where you are, or change to the other closed door?' : PLAY18.pick === PLAY18.prize ? PLAY18.moved ? 'The treasure! Changing was the right thing to do' : 'The treasure! Staying was the right thing to do, this time' : 'A goat. It is friendly, at least');
  for (const [q, w] of [[-1, 0], [1, 1]]) { const x = WISH18.x + q * 158, y = WISH18.y + 12; add('jar18', x, y, 13); home(x, y + 20).e.push(Object.defineProperty({ s: GHOST, x, y: y + 20, z: 0, rad: 0, ph: 0 }, 'say', { get: () => `${w ? 'Those who changed their mind' : 'Those who stayed with their door'}: ${TALLY18[w][0]} of ${TALLY18[w][1]} found the treasure`, enumerable: true })); lamp(x, y + 8, 40, 90, w ? .6 : .2, w ? .44 : .3, w ? .14 : .5); }
  lamp(WISH18.x, DOORY + 50, 40, 230, .2, .15, .14);
  SPR.cake19 = snug(sprite(110, 100, 55, 76, cake19, { yaw: 0, pitch: .5, zoom: 1.45 })); add('cake19', CAKE.x, CAKE.y, 0); for (const q of [-16, 0, 16]) blocker(CAKE.x + q, CAKE.y, 20); lamp(CAKE.x, CAKE.y + 14, 46, 130, .3, .2, .08);
  lamp(CROSS17.x, CROSS17.y, 30, 190, .16, .4, .42); lamp(YEAR19.x, YEAR19.y + 20, 24, 220, .3, .26, .2);
  add('sign', CROSS17.x - 130, CROSS17.y + 46, 5, { say: 'North: The Long Run. South-east: the three doors. South-west: a lonely island. West: the forest' }); add('sign', YEAR19.x - 8, YEAR19.y + 62, 5, { say: 'North: the last round into the light. South-west: the three doors. East: a lonely island' });
}
// ---------------------------------------------------------------- what moves there
const WALK17 = { n: 34, round: -1, step: 0, p: [] }, step17 = .45, N17 = 54, CELL17 = [14, 9];
// how many found the treasure and how many tried, for staying and for changing: 60 honest games each, played before anybody came
const PLAY18 = { s: 0, t: 0, prize: 1, pick: 0, goat: 0, on: -1, held: 0, free: true, wisp: { x: WISH18.x, y: PLATEY, to: 0, plan: 0 }, moved: false }, TALLY18 = [0, 1].map(w => { let n = 0; for (let i = 0; i < 60; i++) { const hit = Math.floor(ih(i, 301 + w) * 3) === Math.floor(ih(i, 401 + w) * 3); if (hit !== !!w) n++; } return [n, 60]; });
function play18(dt) {
  const P = PLAY18, w = P.wisp, here = Math.abs(hero.x - WISH18.x) < 150 && hero.y > DOORY && hero.y < WISH18.y + 20, plate = p => { for (let i = 0; i < 3; i++) if (Math.hypot(p.x - WISH18.x - DOORX[i], (p.y - PLATEY) * 1.4) < 30) return i; return -1; };
  // as long as nobody is there, a small light plays; a traveller who comes takes over with a new game
  if (here && !P.mine) { if (P.s) { P.s = 0; P.prize = Math.random() * 3 | 0; } P.mine = true; P.t = 0; P.on = -1; } else if (!here && P.mine && Math.hypot(hero.x - WISH18.x, hero.y - WISH18.y) > 230) { P.mine = false; P.s = 0; P.t = 0; w.to = Math.random() * 3 | 0; }
  P.t += dt; if (!P.mine) { const x = WISH18.x + DOORX[w.to], d = x - w.x; w.x += clamp(d, -95 * dt, 95 * dt); w.y = PLATEY + (Math.abs(d) > 32 ? 15 : 0); }
  const on = plate(P.mine ? hero : w); if (on !== P.on) { P.on = on; P.held = 0; } else P.held += dt; if (on < 0) P.free = true;
  const end = () => { const k = P.moved ? 1 : 0; TALLY18[k][1]++; if (P.pick === P.prize) { TALLY18[k][0]++; burst(WISH18.x + DOORX[P.pick], DOORY + 16, 30, K.gold, 26, 90); } P.s = 3; P.t = 0; };
  if (P.s === 0 && on >= 0 && P.held > .45 && P.t > .6 && P.free) { P.pick = on; P.moved = false; P.s = 1; P.t = 0; burst(WISH18.x + DOORX[on], PLATEY, 4, DOORC[on].slice(2), 8, 40); }
  else if (P.s === 1 && P.t > 1) { const l = [0, 1, 2].filter(i => i !== P.pick && i !== P.prize); P.goat = l[Math.random() * l.length | 0]; P.s = 2; P.t = 0; P.held = 0; burst(WISH18.x + DOORX[P.goat], DOORY + 14, 10, GOATC, 10, 50); if (!P.mine) w.to = Math.random() < .5 ? P.pick : 3 - P.pick - P.goat; }
  else if (P.s === 2 && on >= 0 && on !== P.goat) { if (on !== P.pick && P.held > .45) { P.pick = on; P.moved = true; end(); } else if (on === P.pick && P.held > 4.5) end(); }
  else if (P.s === 3 && P.t > 4.5) { P.s = 0; P.t = 0; P.free = false; P.prize = Math.random() * 3 | 0; if (!P.mine) { P.free = true; w.to = (w.to + 1 + (Math.random() * 2 | 0)) % 3; } }
}
// 19: who lights a candle when, and on which day. twin: the first candle that falls on a day that is already taken
const ROUND19 = 30, GAP19 = .8, day19 = (n, i) => Math.floor(ih(n * 31 + i, 517) * 365), twin19 = n => { const seen = new Map(); for (let i = 0; i < 23; i++) { const d = day19(n, i); if (seen.has(d)) return [seen.get(d), i, d]; seen.set(d, i); } return null; }, spot19 = d => { const a = d / 365 * TAU - Math.PI / 2; return [YEAR19.x + Math.cos(a) * YEAR19.a * .73, YEAR19.y + Math.sin(a) * YEAR19.b * .73]; };
function alive11(live) {
  const near = (o, a = 260, b = 260) => Math.abs(o.x - camX - W / 2) < W / 2 + a && Math.abs(o.y - camY - H / 2) < H / 2 + b, dt = Math.min(.1, Math.max(0, T - (alive11.t ?? T))); alive11.t = T; const dot = (x, y, c, near = 1e9, e = 1) => { const a = Math.round(x), b = Math.round(y); if (a >= 0 && b >= 0 && a < W && b < H && !(wD[b * W + a] > near)) px(a, b, c, e, 255); };
  const flame = (x, y, z, c, s) => { const X = x - camX + Math.sin(T * 9 + s) * .6, Y = y - 12 - z - camY; disc(X, Y, 3.2, c[0], 1); disc(X, Y - 2, 2.2, c[1], 1); dot(X, Y - 5, c[1], y + 20); disc(X, Y - 1, 1, c[2], 1); };
  // 17: every light goes one field further in a random direction, again and again. Then all of them come home and start anew
  if (near(CROSS17, 320)) {
    const L = (N17 * step17) + 7, n = Math.floor(T / L), t = T - n * L, k = Math.min(N17, t / step17), s = Math.floor(k), f = smooth01(0, .6, k - s), home9 = smooth01(N17 * step17 + 3.5, L - .6, t), W7 = WALK17; if (W7.round !== n || W7.step > s) { W7.round = n; W7.step = 0; W7.p = Array.from({ length: W7.n }, () => [[0, 0]]); }
    while (W7.step <= s && W7.step < N17) { W7.step++; W7.p.forEach((q, i) => { const [a, b] = q[q.length - 1], d = Math.floor(ih(i * 71 + W7.step, n + 733) * 4); q.push([a + [1, -1, 0, 0][d], b + [0, 0, 1, -1][d]]); }); }
    const at9 = ([a, b]) => [CROSS17.x + a * CELL17[0], CROSS17.y + b * CELL17[1]];
    // the ring shows how far the crowd has come, on average: quickly at first, then slower and slower
    live.push({ y: -1e9 + 4, f: () => { const r = Math.sqrt(k) * (1 - home9); if (r > .4) ground(CROSS17.x - 150, CROSS17.y - 100, CROSS17.x + 150, CROSS17.y + 100, (X, Y, q) => { const d = Math.hypot((X - CROSS17.x) / CELL17[0], (Y - CROSS17.y) / CELL17[1]) - r; if (Math.abs(d) < .11) glowing(q, K.teal[4], 190, 4); else if (d < 0 && d > -1.4) glowing(q, K.teal[2], 60 * (1 + d / 1.4) | 0, 4); }); } });
    W7.p.forEach((q, i) => { const m = Math.min(s, q.length - 1), a = q[m], b = q[Math.min(m + 1, q.length - 1)], [x0, y0] = at9([lerp(a[0], b[0], f), lerp(a[1], b[1], f)]), x = lerp(x0, CROSS17.x, home9), y = lerp(y0, CROSS17.y, home9), c = i ? K.teal.slice(2) : K.gold, hop = Math.sin(f * Math.PI) * 5 * (1 - home9);
      live.push({ y: -1e9 + 5, f: () => { if (home9) return; const N = i ? 6 : 26; for (let j = Math.max(0, m - N); j < m; j++) { const [u, v] = at9(q[j]), [g, h] = at9(q[j + 1]), w = (j - m + N) / N; for (let e = 0; e < 14; e += i ? 2 : 1) if (bay(e + j * 3, i) < w + .2) dot(lerp(u, g, e / 14) - camX, lerp(v, h, e / 14) - 12 - camY, c[i ? 0 : 1]); } } });
      live.push({ y: y + 1, f: () => flame(x, y, 9 + hop, c, i) }); });
  }
  // 18
  if (near(WISH18, 420, 300)) {
    play18(dt); const P = PLAY18, open = i => P.s === 3 || P.s === 2 && i === P.goat;
    live.push({ y: -1e9 + 4, f: () => { for (let i = 0; i < 3; i++) { const x = WISH18.x + DOORX[i], on = P.s > 0 && P.pick === i, c = DOORC[i]; ground(x - 32, PLATEY - 24, x + 32, PLATEY + 24, (X, Y, q) => { const d = Math.hypot(X - x, (Y - PLATEY) * 1.4); if (d < 29 && d > 25) glowing(q, c[on ? 4 : 3], on ? 230 : 110, 4); else if (d < 25 && on) glowing(q, c[3], 90 + Math.sin(T * 5) * 30 | 0, 4); }); } } });
    for (let i = 0; i < 3; i++) { const x = WISH18.x + DOORX[i], o = open(i), win = i === P.prize; live.push({ y: DOORY, f: () => blit(SPR['door18' + (o ? win ? 't' : 'g' : 'c') + i], x, DOORY, 0, 245) }); if (o) live.push({ y: DOORY + 12, f: () => blit(win ? SPR.chest18 : SPR.goat18, x, DOORY + 12, 0, 245, win ? 0 : Math.round(Math.abs(Math.sin(T * 3 + i)) * 2)) });
      // the lantern of the chosen door
      if (P.s && P.pick === i) live.push({ y: DOORY + 2, f: () => { const Y = DOORY - 12 - 112 - camY + Math.sin(T * 3) * 2; disc(x - camX, Y, 5, K.gold[0], 1); disc(x - camX, Y, 3.4, K.gold[1], 1); disc(x - camX - 1, Y - 1, 1.4, K.gold[2], 1); } }); }
    if (!P.mine) live.push({ y: P.wisp.y + 1, f: () => flame(P.wisp.x, P.wisp.y, 20 + Math.sin(T * 2) * 3, K.blue, 2) });
    // the two glass columns fill up to the share of games that were won
    [-1, 1].forEach((q, w) => { const x = WISH18.x + q * 158, y = WISH18.y + 12, c = w ? K.gold : K.blue, h = TALLY18[w][0] / TALLY18[w][1] * 60; live.push({ y: y + 1, f: () => { const X = Math.round(x - camX), Y = Math.round(y - 12 - 14 - camY); for (let j = 0; j < h; j++) for (let e = -9; e <= 9; e++) { const top = j > h - 2; dot(X + e, Y - j, top ? c[2] : ih(e + 40 + (w << 6), j - Math.floor(T * 5) & 255) > .95 ? c[2] : c[e > 4 || bay(e + 9, j) > .7 ? 0 : 1], y + 12); } } }); });
  }
  // 19: one candle after the other flies to its day. If a day is taken already, both burn golden
  if (near(YEAR19, 300)) {
    const n = Math.floor(T / ROUND19), t = T - n * ROUND19, tw = twin19(n), hit = tw ? tw[1] * GAP19 + 1.5 : 1e9, out = smooth01(ROUND19 - 2, ROUND19 - .4, t);
    for (let i = 0; i < 23; i++) { const k = (t - i * GAP19) / 1.5; if (k < 0 || bay(i, 3) < out) continue; const [x1, y1] = spot19(day19(n, i)), g = Math.min(1, k), x = lerp(CAKE.x, x1, g), y = lerp(CAKE.y, y1, g), z = lerp(50, 13, g) + Math.sin(g * Math.PI) * 46, pair = tw && (i === tw[0] || i === tw[1]) && t > hit, c = pair ? K.gold : K.blue;
      live.push({ y: g < 1 ? 1e8 : y + 1, f: () => { if (g === 1) for (let q = 0; q < 11; q++) { dot(x - camX, y - 12 - q - camY, PAPER9[4], y + 12); dot(x + 1 - camX, y - 12 - q - camY, PAPER9[2], y + 12); } flame(x, y, z, c, i); } }); }
    if (tw && t > hit && !out) { const [x, y] = spot19(tw[2]), a = t - hit; live.push({ y: y + 2, f: () => { const X = Math.round(x - camX), Y = Math.round(y - 12 - camY), h = Math.min(1, a * 2) * 96; for (let j = 0; j < h; j++) for (let e = -3; e <= 3; e++) if (bay(e + 9, j) > j / 96 + Math.abs(e) * .12 - .1) dot(X + e, Y - j, K.gold[Math.abs(e) < 2 ? 2 : 1], y + 12); } }); if (a < 2) live.push({ y: -1e9 + 4, f: () => ground(YEAR19.x - 190, YEAR19.y - 125, YEAR19.x + 190, YEAR19.y + 125, (X, Y, q) => { const d = Math.hypot(X - x, (Y - y) * 1.5); if (Math.abs(d - a * 170) < 3) glowing(q, K.gold[2], 200 * (1 - a / 2) | 0, 4); }) }); }
    live.push({ y: CAKE.y + 1, f: () => { for (let i = 0; i < 23; i++) { if (t > i * GAP19 && !out) continue; const a = i < 15 ? i / 15 * TAU : (i - 15) / 8 * TAU, r = (i < 15 ? 15.6 : 8.6) * 1.45, z = (i < 15 ? 27 : 35) * 1.27, X = CAKE.x + Math.cos(a) * r - camX, Y = CAKE.y + Math.sin(a) * r * .48 - 12 - z - camY; disc(X, Y, 1.3, K.fire[2], 1); dot(X, Y - 2, K.fire[3], CAKE.y + 30); } } });
  }
}
