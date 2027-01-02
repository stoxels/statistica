// ================================================================ Puzzles and trials that stand in every world
// A puzzle is a Stoxel as in the intro: a tangle of dark bands with glowing seams above a carved slab with a grid of light.
// The Convergence Trial is a seed that has not sprouted yet, held by three loose rings; once it is solved, it is a shining tree inside three green rings, the Ascension Trial a violet star on golden steps
// with a beam of light. Both follow the marks the game already uses on its level map.
const SX = {
  band: R('#160824 #2c0e48 #4a1870 #72289c #a044c8'), seam: R('#6a0c30 #c01c44 #f04058 #ff9a88'), slab: R('#1b1722 #35303e #544c5c #766c7a #9a909a #bcb2b6'), tile: R('#0a4048 #127078 #2cb8b4 #9cfff0'), bolt: R('#7a3cf0 #b888ff #f4e8ff'),
  leaf: R('#0c3018 #185a28 #2c8c34 #58bc40 #a8f060'), bark: R('#241612 #4a2e20 #7a4e30 #aa7844'), moss: R('#1a2c18 #2e4a22 #4c6e2e #76963e'), pale: R('#3a3440 #6a6068 #9c8f8c #c8baa8 #ece0c6'), gold: R('#7a4c10 #c88a20 #ffd050 #fff2b0'), star: R('#3c1480 #6c2cd0 #a464f8 #d8acff #fff4ff'),
};
const sxOrbit = (p, a, b, c = [0, 0, 0]) => { const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b); return { ...p, o: c, M: [[ca, 0, sa], [sa * sb, cb, -ca * sb], [-sa * cb, sb, ca * cb]] }; };
// ---------------------------------------------------------------- pictures
// a turning thing: the first picture is drawn at once, the others little by little while you walk
function spinner(n, make) {
  const a = make(0), got = [later(() => render(...a), { w: a[0], h: a[1], ax: a[2], ay: a[3] })]; let g = null, k = 1;
  return (t, work) => { if (k < n && work) { const t0 = performance.now(); g = g || renderG(...make(k)); while (performance.now() - t0 < 1.2) { const r = g.next(); if (r.done) { got[k++] = r.value; g = null; break; } } } return got[got.length === n ? Math.floor(t) % n : 0]; };
}
const slabTop = (x, z) => { const a = Math.floor((x + 15) / 5), b = Math.floor((z + 15) / 5), u = (((x + 15) % 5) + 5) % 5, v = (((z + 15) % 5) + 5) % 5; if (Math.abs(x) > 15 || Math.abs(z) > 15) return null; const l = ih(a, b + 3) > .55 ? 2 : 1; return u < .7 || v < .7 ? { glow: SX.tile.slice(0, 1) } : { glow: SX.tile.slice(l, l + 1) }; };
const slabP = [box(0, 1.6, 0, 21, 2, 21, SX.slab, { rd: .6, tx: (x, y, z) => (noise(x * .3, z * .3) - .5) * .3 }), box(0, 6, 0, 18, 3.4, 18, SX.slab, { rd: .5, p: (x, y, z, nx, ny) => ny > .7 ? slabTop(x, z) : ny < .3 && y > 4 && y < 7.6 && zig((Math.abs(nx) > .5 ? z : x) + 40, 4.4) < .32 ? SX.slab.slice(0, 1) : null, tx: (x, y, z) => (noise(x * .3 + 9, z * .3 + y) - .5) * .25 })];
// turn, tilt, size, and how far the band hangs off the middle: uneven, so it looks tangled and not like a ball
const BANDS = [[.1, .3, 15.5, 3.5], [1.1, 1.25, 13, -4.5], [2.2, 1.95, 15, 3], [2.8, .8, 11.5, -5], [1.6, 2.65, 14, 4], [.5, 1.55, 11, 4.5], [2.5, 1.4, 16, -1]];
const knotP = BANDS.flatMap(([a, b, r, c], i) => [sxOrbit(ring(c, 0, 0, r, i % 3 ? 2.1 : 1.6, SX.band), a, b), sxOrbit(ring(c, 0, 0, r + (i % 3 ? 1.75 : 1.35), .6, SX.seam.slice(0, 3), { e: 1 }), a, b)]).concat(ball(0, 0, 0, 3, SX.seam.slice(1), { e: 1 }));
const discP = [cone(0, 3.4, 22, 20.5, 1, SX.slab, { tx: (x, y, z) => (noise(x * .3, z * .3 + y) - .5) * .35, p: (x, y, z, nx, ny) => { const d = Math.hypot(x, z); if (ny > .6 && d > 15.6 && d < 17.4) return { glow: SX.gold.slice(1, 2) }; return noise(x * .16 + 7, z * .16) > .52 ? SX.moss : null; } }), ...[.4, 1.9, 3.4, 5].map(a => limb(V(0, 4, 0), V(Math.cos(a) * 10, 2.6, Math.sin(a) * 10), 2, .8, SX.bark))];
const LEAVES = [[0, 35, 0, 8.4], [-7.4, 29, 2, 6], [7.2, 30, -1, 6.2], [1, 29, 6.4, 5.6], [0, 30, -6.4, 5.6]];
const treeP = [limb(V(0, 3, 0), V(-1.4, 13, .6), 2.8, 2, SX.bark), limb(V(-1.4, 13, .6), V(.8, 25, 0), 2, 1.5, SX.bark), limb(V(-1, 17, 0), V(-7, 26, 2), 1.2, .8, SX.bark), limb(V(0, 19, 0), V(7, 27, -1), 1.2, .8, SX.bark), ...LEAVES.map(([x, y, z, r]) => ball(x, y, z, r, SX.leaf, { tx: (a, b, c) => (noise(a * .55 + 30, b * .55 + c * .4) - .5) * .8 - .12, p: (a, b, c) => noise(a * .6 + 80, b * .6 + c * .5) > .84 ? { glow: SX.leaf.slice(3) } : null }))];
const gyroP = k => [[0, .5, 21], [2.1, 1.15, 18.6], [4.2, 1.85, 16.4]].map(([a, b, r], i) => sxOrbit(ring(0, 0, 0, r, .7, SX.leaf.slice(2, 4), { e: 1 }), a + (i & 1 ? -1 : 1) * k * Math.PI, b, [0, 25, 0]));
const stepsP = [[23, 2], [17.5, 6], [12, 10]].map(([w, y], i) => box(0, y, 0, w, 2.2, w, SX.pale, { rd: .35, tx: (x, q, z) => (noise(x * .3 + i * 9, z * .3 + q) - .5) * .25, p: (x, q, z, nx, ny) => ny > .6 && Math.max(Math.abs(x), Math.abs(z)) > w - 1.8 ? SX.gold.slice(1) : i === 2 && ny > .6 && Math.max(Math.abs(x), Math.abs(z)) < 7.5 ? { glow: SX.gold.slice(Math.max(Math.abs(x), Math.abs(z)) < 5 ? 3 : 2, Math.max(Math.abs(x), Math.abs(z)) < 5 ? 4 : 3) } : null })).concat([-1, 1].flatMap(a => [-1, 1].flatMap(b => [box(a * 20.4, 10, b * 20.4, 1.9, 7, 1.9, SX.pale, { rd: .3 }), box(a * 20.4, 20, b * 20.4, 2.2, 4, 2.2, SX.gold, { tip: 1.5, rd: .2 })])));
const spike = (a, b, c) => ball(0, 0, 0, [Math.max(a, b, c) + 1, Math.max(a, b, c) + 1, Math.max(a, b, c) + 1], SX.star, { min: .12, cut: (x, y, z) => (Math.abs(x) / a + Math.abs(y) / b + Math.abs(z) / c - 1) * Math.min(a, b, c) * .8 });
const starP = [spike(4.6, 17, 4.6), spike(12, 4.4, 4), spike(4, 4.4, 12), sxOrbit(spike(7.4, 3.2, 3.2), .785, 0), sxOrbit(spike(7.4, 3.2, 3.2), 2.356, 0)];
const GREYZ = R('#1c1a20 #302e36 #4a4850 #67656c #86848a'), SLIMEZ = R('#4a5c3c #6c8448 #94ac5a #c0d680'), dulled = (P, over = SLIMEZ) => P.map(p => ({ ...p, m: GREYZ, e: 0, p: (x, y, z, nx, ny) => ny > -.2 && noise(x * .13 + 7, z * .13 + y * .05) > .5 ? over : null }));
// not solved yet: a closed seed over the dark stone, held by three rings that do not fit together yet
const SEEDC = R('#3a2010 #7a4818 #c08828 #ffd468 #fff6c8'), RINGZ = R('#2a2220 #54423a #86684c #b8946a #e0c294');
const seedP = [ball(0, 24, 0, [8.6, 12.4, 8.6], SEEDC.slice(0, 4), { p: (x, y, z) => { const a = Math.atan2(z, x) / TAU * 5 + (y - 24) * .035; return Math.abs(a - Math.round(a)) < .085 ? { glow: SEEDC.slice(3) } : null; } }), limb(V(0, 35, 0), V(2.4, 41, 0), 1.7, .5, SX.bark), limb(V(2, 40, 0), V(6.4, 43.4, 1), 1.5, .5, SX.leaf.slice(2), { e: 1 })];
const looseP = k => [[0, .75, 22], [2.1, 1.95, 18.4], [4.2, 1.3, 15]].map(([a, b, r], i) => sxOrbit(ring(0, 0, 0, r, 1.15, RINGZ, { cut: (x, y, z) => { const q = Math.abs(Math.atan2(z, x)); return (.42 - q) * r; } }), a + (i & 1 ? -1 : 1) * k * TAU, b, [0, 25, 0]));
let sxKnot, sxGyro, sxSeed, sxStar;
// ---------------------------------------------------------------- setting them up
// put: which puzzles stand on something of their own (used by the outpost): name to [x, y, height, no slab]
function placeStoxels(put = {}, say = n => 'Level ' + n + ' would start here') {
  const O = { yaw: .785, pitch: .5, zoom: 1.45 };
  SPR.lvS = sprite(98, 74, 49, 44, slabP, O); SPR.lvC = sprite(80, 60, 40, 36, discP, { ...O, zoom: 1.55 }); SPR.lvA = sprite(112, 96, 56, 60, stepsP, { ...O, zoom: 1.4 }); for (const k of ['lvS', 'lvC', 'lvA']) { SPR[k] = snug(SPR[k]); SPR[k].front = 26; }
  // a Stoxel that a guardian still keeps asleep: no light, no movement, slime (or what else the world puts in cover) all over it
  if (put.asleep) { SPR.lvSz = snug(sprite(98, 74, 49, 44, dulled(slabP, put.cover), O)); SPR.knotz = snug(sprite(100, 100, 50, 50, dulled(knotP, put.cover), { yaw: .5, pitch: .3, zoom: 2.05 })); SPR.lvSz.front = 26; if (put.asleep.A) { SPR.lvAz = snug(sprite(112, 96, 56, 60, dulled(stepsP, GREYZ), { ...O, zoom: 1.4 })); SPR.starz = snug(sprite(76, 100, 38, 50, dulled(starP, GREYZ), { yaw: .2, pitch: .22, zoom: 2.5 })); SPR.lvAz.front = 26; } if (put.asleep.C) { SPR.lvCz = snug(sprite(80, 60, 40, 36, dulled(discP, put.cover), { ...O, zoom: 1.55 })); SPR.seedz = snug(sprite(104, 118, 52, 92, dulled([...seedP, ...looseP(0)], put.cover), { yaw: .3, pitch: .32, zoom: 2 })); SPR.lvCz.front = 26; } }
  // a Stoxel with a crust of its own
  for (const n in put.covers) { SPR['lvSz' + n] = snug(sprite(98, 74, 49, 44, dulled(slabP, put.covers[n]), O)); SPR['lvSz' + n].front = 26; SPR['knotz' + n] = snug(sprite(100, 100, 50, 50, dulled(knotP, put.covers[n]), { yaw: .5, pitch: .3, zoom: 2.05 })); }
  sxKnot = spinner(12, k => [100, 100, 50, 50, knotP, { yaw: k / 12 * TAU, pitch: .3, zoom: 2.05 }]);
  sxSeed = spinner(16, k => [104, 118, 52, 92, [...seedP, ...looseP(k / 16)], { yaw: .3, pitch: .32, zoom: 2 }]);
  sxGyro = spinner(12, k => [104, 118, 52, 92, [...treeP, ...gyroP(k / 12)], { yaw: .3, pitch: .32, zoom: 2 }]);
  sxStar = spinner(10, k => [76, 100, 38, 50, starP, { yaw: k / 10 * TAU / 4, pitch: .22, zoom: 2.5 }]);
  for (const [n, x, y] of BAKED.stones) {
    const own = put[n], dull = put.asleep?.[n], s = { n, x, y, k: +n ? 'S' : n, up: dull ? 34 : 62, slab: !own, dull: !!dull, by: put.by?.[n], own: put.covers?.[n] ? n : '' }; if (own) [s.x, s.y, s.up] = own; if (!own || own[3] !== 0) PUZZLES.push(s); stones.push([n, s.x, s.y]);
    const text = dull || (+n ? say(n) : n === 'C' ? 'The Convergence Trial would start here' : 'The Ascension Trial would start here');
    if (own) { if (own[3] !== 0) home(s.x, s.y + 24).e.push({ s: GHOST, x: s.x, y: s.y + 24, z: 0, rad: 0, ph: 0, say: own[4] || text }); } else add('lv' + s.k + (dull ? 'z' + s.own : ''), x, y, s.k === 'A' ? 30 : 26, { say: text }); if (dull) continue;
    if (s.k === 'S') { lamp(s.x, s.y + 14, s.up - 14, 130, .62, .16, .46); if (!own) lamp(s.x, s.y + 6, 12, 74, .06, .4, .38); } else if (s.k === 'C') lamp(x, y + 14, 44, 140, .42, .28, .1); else { lamp(x, y + 14, 60, 170, .34, .24, .2); }
  }
}
const PUZZLES = [];
// A world with a page of its own has no neighbours to get ready, so there is little to do here (joined-things.js does more)
const nearZones = () => {}, mover = () => ({ f: moving, x: 0, y: 0 }), leftEdge = () => 0, rightEdge = () => WW - W, topEdge = () => 560, bottomEdge = () => WH - H - 34, openSky = () => 1;
// cut away the empty border of a picture
const snug = s => { if (s.job) s.job.skip = true; return later(() => cutSnug(s)); }; // nobody looks at the uncut picture
function cutSnug(s) { let a = s.w, b = 0, c = s.h, d = 0; for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) if (s.px[j * s.w + i]) { a = Math.min(a, i); b = Math.max(b, i); c = Math.min(c, j); d = Math.max(d, j); } if (b < a) return s; const w = b - a + 1, h = d - c + 1, px = new Uint32Array(w * h), em = new Uint8Array(w * h); for (let j = 0; j < h; j++) { px.set(s.px.subarray((j + c) * s.w + a, (j + c) * s.w + a + w), j * w); em.set(s.em.subarray((j + c) * s.w + a, (j + c) * s.w + a + w), j * w); } return { ...s, w, h, ax: s.ax - a, ay: s.ay - c, px, em }; }
// ---------------------------------------------------------------- the ring of stone that joins Parameter Plains and the Null Hypothesis Void
const ringP = [box(0, 2, 0, 27, 2.4, 11, SX.slab, { rd: .6, tx: (x, y, z) => (noise(x * .3, z * .3) - .5) * .4 }), box(0, 5.6, 0, 21, 2, 8, SX.slab, { rd: .5 }), sxOrbit(ring(0, 0, 0, 23, 4, SX.slab, { tx: (x, y, z) => (noise(x * .3 + 9, z * .3 + 20) - .5) * .5, p: (x, y, z) => { const a = Math.atan2(z, x), k = ((a / TAU * 14 + 20) % 1); return k < .07 ? SX.slab.slice(0, 1) : Math.abs(Math.hypot(x, z) - 23) < 1 && k > .3 && k < .75 ? { glow: SX.tile.slice(2, 3) } : null; } }), 0, 1.5708, [0, 30, 0]), ...[-1, 1].map(q => box(q * 25, 13, 2, 3.4, 12, 4, SX.slab, { tip: 1.3, rd: .6, tilt: -q * .1 }))], RINGC = R('#04181c #0a4048 #127078 #2cb8b4 #7cf0e0 #eafffb');
function ringGate(x, y) { SPR.ring = snug(sprite(150, 150, 75, 124, ringP, { yaw: 0, pitch: .18, zoom: 2 })); add('ring', x, y, 0); for (const q of [-1, 1]) { blocker(x + q * 50, y, 22); blocker(x + q * 32, y - 6, 16); } blocker(x, y - 22, 24); lamp(x, y + 30, 30, 210, .08, .6, .56); }
function ringSwirl(live, x, y) { const z = yOf(x, y), X = x - camX, Y = Math.round(y - z - camY) - 58; if (X < -60 || X > W + 60 || Y < -60 || Y > H + 60) return; live.push({ y: y - 1, f: () => { for (let j = -41; j <= 41; j++) for (let i = -41; i <= 41; i++) { const a = X + i, b = Y + j, r = Math.hypot(i, j); if (r > 41 || a < 0 || b < 0 || a >= W || b >= H || wD[b * W + a] > y + 9) continue; const g = Math.atan2(j, i), n = noise(20 + Math.cos(g + r * .09 - T * 1.1) * 2.4 + r * .02, 20 + Math.sin(g + r * .09 - T * 1.1) * 2.4), k = clamp(Math.floor((n * 1.1 + .3 * (1 - r / 41) - .12 + bay(a, b) * .12) * 6), 0, 5); px(a, b, RINGC[k], k > 2 ? 1 : 0, 255); } } }); }
// ---------------------------------------------------------------- every picture: turning, lightning, light
function drawStoxels(live) {
  for (const s of PUZZLES) {
    const z = yOf(s.x, s.y), X = s.x - camX, Y = Math.round(s.y - z - camY); if (X < -90 || X > W + 90 || Y < -70 || Y > H + 250) continue; const q = s.x * .013;
    const dot = (a, b, c, l = 255) => { if (a >= 0 && b >= 0 && a < W && b < H && !(wD[b * W + a] > s.y + 9)) px(a, b, c, 1, l); };
    const up9 = s.dull && AWAKE.has(s.by); if (up9) { s.rise = Math.min(1, (s.rise ?? 0) + .012); s.up = 34 + 28 * s.rise; live.push({ y: s.y + .5, f: () => blit(SPR['lv' + s.k], s.x, s.y, 0, 240, 0, z) }); } else if (s.dull) s.rise = 0; // its guardian is beaten: it rises and shines like the others
    if (s.dull && !up9) live.push({ y: s.y + 1, f: () => s.k === 'A' ? blit(SPR.starz, s.x, s.y, 0, 245, 44, z) : s.k === 'C' ? blit(SPR.seedz, s.x, s.y, 0, 245, 8, z) : blit(SPR['knotz' + s.own], s.x, s.y, 0, 245, 34, z) }); else if (s.k === 'S') live.push({ y: s.y + (s.slab ? 1 : 17), f: () => {
      const up = Math.round(s.up) + Math.round(Math.sin(T * 1.6 + q) * 3), cy = Y - up; blit(sxKnot(T * 4 + q, true), s.x, s.y, 0, 235, up, z);
      // lightning crackles around the tangle, small splinters drift beside it
      const g = Math.floor(T * 9 + q * 7); for (let i = 0; i < 4; i++) { if (ih(g, i + 2) < .3) continue; let a = ih(g, i * 3) * TAU, r = 34 + ih(g, i + 9) * 6, u = X + Math.cos(a) * r, v = cy + Math.sin(a) * r; for (let k = 1; k < 5; k++) { const a2 = a + k * .17, r2 = r + (ih(g + k, i * 5) - .4) * 11, u2 = X + Math.cos(a2) * r2, v2 = cy + Math.sin(a2) * r2; for (let t = 0; t <= 6; t++) { const A = Math.round(lerp(u, u2, t / 6)), B = Math.round(lerp(v, v2, t / 6)); dot(A, B, SX.bolt[k & 1 ? 2 : 1]); if (k < 3) dot(A + 1, B, SX.bolt[0]); } u = u2; v = v2; } }
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + T * .35, r = 40 + ih(i, 5) * 9, A = Math.round(X + Math.cos(a) * r), B = Math.round(cy + Math.sin(a * 1.7 + i) * 32), c = SX.band[i % 3 + 1]; for (let k = 0; k < (i % 3 ? 4 : 1); k++) if (A >= 0 && B >= 0 && A + 1 < W && B + 1 < H && !(wD[(B + (k >> 1)) * W + A + (k & 1)] > s.y + 9)) px(A + (k & 1), B + (k >> 1), c, 0, 255); }
    } });
    else if (s.k === 'C') {
      // solved: the tree. Nothing sets this yet, the trials cannot be played here
      const won = s.solved; live.push({ y: s.y + 1, f: () => blit((won ? sxGyro : sxSeed)(T * (won ? 5 : 3) + q, true), s.x, s.y, 0, 245, won ? 2 : 4 + Math.round(Math.sin(T * 1.5 + q) * 2), z) });
      live.push({ y: s.y + 2, f: () => { for (let i = 0; i < 12; i++) { const t = (T * .22 + ih(i, 4)) % 1, a = i * 2.4 + t * 3, r = 38 * (1 - t) + 6; dot(Math.round(X + Math.cos(a) * r), Math.round(Y - 6 - t * 44 + Math.sin(a) * r * .5), won ? SX.leaf[t < .7 ? 3 : 4] : SEEDC[t < .7 ? 2 : 3]); } } }); // sparks gather in the middle
    } else live.push({ y: s.y + 1, f: () => {
      // the beam rises out of the top step and fades into the sky; thin rays climb beside it
      const y0 = Y - 16; for (let k = 0; k < 230; k++) { const b = y0 - k, fade = 1 - k / 230, wd = 9 + k * .025 + Math.sin(T * 2 + k * .05); if (b < 0 || b >= H) continue; for (let i = -Math.ceil(wd); i <= wd; i++) { const a = X + i, p = b * W + a; if (a < 0 || a >= W || wD[p] > s.y + 9 || !fb[p]) continue; const v = fade * (1.15 - Math.abs(i) / wd * .8) + (noise(i * .5 + 20, k * .03 - T * 1.4) - .5) * .5; if (v < bay(a, b) * .55 + .2) continue; fb[p] = mixc(fb[p], SX.gold[v > .75 ? 3 : 2], v > .75 ? .5 : .32); emi[p] = 1; } }
      for (let i = 0; i < 4; i++) { const a = X + [-19, -14, 14, 19][i], h = 40 + 22 * Math.sin(T * 1.3 + i * 2); for (let k = 0; k < h; k++) if (bay(a, y0 - k) > k / h) dot(a, y0 - k, SX.gold[2]); }
      blit(sxStar(T * 5, true), s.x, s.y, 0, 255, 72 + Math.round(Math.sin(T * 1.4 + q) * 3), z);
      for (let i = 0; i < 14; i++) { const t = (T * .3 + ih(i, 8)) % 1; dot(Math.round(X + (ih(i, 3) - .5) * 44 + Math.sin(T * 2 + i) * 2), Math.round(y0 - t * 110), SX.gold[t < .5 ? 3 : 1]); }
    } });
  }
}
