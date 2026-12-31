// ---------------------------------------------------------------- pictures of heroes and creatures for one step of a walk
function small(h, ...a) { tinyFace = true; const P = h.make(...a); tinyFace = false; return P; }
// mv: 0 standing, 1 walking (8 pictures), 2 running (12 pictures)
const STEPS = [1, 8, 12];
function lift(s) { for (let i = 0; i < s.px.length; i++) { const c = s.px[i]; if (!c || s.em[i]) continue; const a = c & 255, b = c >> 8 & 255, d = c >> 16 & 255; if (a + b + d < 110) continue; const f = v => Math.min(255, v * 1.14 + 6) | 0; s.px[i] = (255 << 24 | f(d) << 16 | f(b) << 8 | f(a)) >>> 0; } return s; }
// ---------------------------------------------------------------- holding and attacking
// A look is written as "stox_actuary|sword3|shield5" (hero, main hand, other hand). The main hand is the hero's right hand (x < 0).
// Each step of an attack: where the hand is, where the weapon points, turn of the body, crouch, step forward, spread of the feet
const ATTACK = {
  sword: { ms: [70, 80, 45, 60, 80, 70], hit: 2, reach: 38, keys: [[[-12, 31, 3], [-.7, .75, -.1], -.2, 0, 0, 1], [[-12.5, 34, -1], [-.75, .5, -.6], -.45, -.6, -1, 2], [[-7, 30, 12], [-.45, .25, .9], .1, -1.4, 4, 5], [[2, 26, 13.4], [.8, -.12, .6], .45, -1.8, 5, 5.5], [[2.6, 25.6, 13], [.9, -.2, .38], .5, -1.6, 4.5, 5], [[-7, 24, 10], [-.1, .75, .65], .15, -.5, 2, 2]] },
  dagger: { ms: [60, 70, 45, 70, 60, 60], hit: 2, reach: 30, stab: 1, keys: [[[-11, 27, 2], [-.2, .25, .95], -.25, -.4, 0, 1], [[-11.5, 28, -5], [-.15, .1, 1], -.55, -1, -2, 2], [[-4, 30, 13], [.02, .02, 1], .3, -1.6, 6, 6], [[-3.6, 30, 14], [.02, 0, 1], .35, -1.8, 7, 6.5], [[-6, 29, 11], [-.05, .15, 1], .2, -1, 4, 4], [[-10, 26, 7], [-.2, .4, .85], 0, -.4, 1, 1.5]] },
  axe: { ms: [80, 90, 45, 70, 90, 80], hit: 3, reach: 34, keys: [[[-12.5, 38, 5], [-.2, .95, .2], -.15, .3, 0, 1], [[-13, 43, 1], [-.12, .7, -.75], -.3, .8, -1, 2], [[-10.5, 39, 10], [-.1, .75, .65], 0, -.6, 3, 4.5], [[-7, 26, 13], [.05, -.35, .95], .25, -2.4, 6, 6], [[-7, 25, 12.5], [.05, -.45, .9], .25, -2.4, 6, 6], [[-10, 25, 9], [-.2, .5, .8], .05, -.8, 2, 2]] },
  greatsword: { ms: [90, 100, 50, 60, 100, 90], hit: 2, reach: 52, two: -5.4, keys: [[[-8, 29, 9], [-.6, .75, -.25], -.25, -.3, 0, 1.5], [[-9, 29, 6], [-.8, .4, -.5], -.6, -1, -1, 3], [[-4.5, 28, 12.5], [-.5, .12, .86], 0, -1.8, 4, 5.5], [[3, 26, 12.5], [.86, -.15, .5], .5, -2, 6, 6], [[4, 25, 11.5], [.97, -.2, .1], .6, -2, 5.5, 6], [[-4, 26, 11], [-.1, .85, .45], .15, -.8, 2, 3]] },
  greatmaul: { ms: [100, 130, 50, 90, 130, 90], hit: 3, reach: 46, two: -6, keys: [[[-8, 31, 10], [-.4, .85, -.1], -.2, 0, 0, 1.5], [[-8, 35, 11], [-.4, .72, -.62], -.4, .8, -1.5, 3], [[-5, 35, 13], [-.12, .72, .68], 0, -.4, 3, 5], [[-2, 25, 13], [.05, -.42, .9], .2, -3, 7, 6.5], [[-2, 24.4, 13], [.05, -.46, .88], .2, -3, 7, 6.5], [[-5, 26, 11], [-.25, .75, .6], 0, -1, 2, 3]] },
  wand: { ms: [70, 80, 60, 70, 80, 60], hit: 2, shoot: 'bolt', keys: [[[-12, 32, 5], [-.3, .9, .3], -.1, 0, 0, 0], [[-12.5, 36, 2], [-.35, .85, -.4], -.25, .4, -1, 1.5], [[-6, 33, 13], [-.08, .3, .95], .15, -.6, 3, 4], [[-5.5, 32, 14], [-.02, .1, 1], .25, -.8, 4, 4.5], [[-6, 32, 13.4], [-.05, .22, .97], .2, -.6, 3, 4], [[-10, 28, 9], [-.2, .6, .75], .05, 0, 1, 1]] },
  staff: { ms: [90, 100, 50, 80, 110, 80], hit: 3, shoot: 'bolt', reach: 40, two: -8, keys: [[[-10, 29, 8], [-.2, .97, .1], -.15, 0, 0, 1], [[-10, 34, 7], [-.4, .85, -.35], -.35, .6, -1, 2.5], [[-6, 32, 12], [-.12, .72, .68], 0, -.6, 3, 5], [[-3, 28, 12.5], [.04, .12, 1], .25, -1.8, 5, 6], [[-3, 28, 12.5], [.04, .18, .98], .25, -1.8, 5, 6], [[-8, 27, 9], [-.12, .92, .4], .05, -.4, 1, 2]] },
  bow: { ms: [90, 90, 150, 60, 120, 80], hit: 3, shoot: 'arrow', pull: [0, 4.5, 8.5, 0, 0, 0], arrow: [1, 1, 1, 0, 0, 0], keys: [[null, 0, -.3, 0, 0, 1], [null, 0, -.5, 0, 0, 3], [null, 0, -.62, -.5, 0, 5], [[-5, 34.4, 5.4], 0, -.62, -.5, 0, 5], [[-9, 34, 1.4], 0, -.58, -.3, 0, 4.6], [[-11, 26, 3], 0, -.2, 0, 0, 2]] },
};
ATTACK.mace = ATTACK.sceptre = ATTACK.axe;
const HOLD = { one: [[-12.6, 23.5, 4.4], [-.42, .88, .2]], small: [[-12.4, 23.5, 5], [-.34, .72, .62]], two: [[-10, 26, 7.6], [-.42, .78, -.46]], staff: [[-13, 25, 5], [-.05, 1, .05]], bow: [[12.8, 23.5, 4.6], [.22, .94, .28]] };
const holdOf = t => t === 'bow' ? HOLD.bow : t === 'staff' ? HOLD.staff : /^great/.test(t) ? HOLD.two : /dagger|wand/.test(t) ? HOLD.small : HOLD.one;
// Bends the arm so the hand reaches a point: shoulder -> elbow -> hand
function reach(q, b, t) {
  const S = [7.4 * q, 36 + b, 0], v = t.map((a, i) => a + (i === 1 ? b : 0) - S[i]), D = Math.hypot(...v) || 1, n = v.map(a => a / D), d = Math.min(D, 17), k = Math.max(1, d / 14.2), l1 = 6.6 * k, l2 = 8.2 * k, a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  let p = [.75 * q, -.65, -.3]; const e = p[0] * n[0] + p[1] * n[1] + p[2] * n[2]; p = p.map((c, i) => c - n[i] * e); const L = Math.hypot(...p) || 1; p = p.map(c => c / L);
  const el = S.map((c, i) => c + n[i] * a + p[i] * h), gr = S.map((c, i) => c + n[i] * d), f = gr.map((c, i) => c - el[i]), fl = Math.hypot(...f) || 1; return { el, gr, hd: gr.map((c, i) => c - f[i] / fl * 1.1) };
}
const unit = v => { const l = Math.hypot(...v) || 1; return v.map(a => a / l); };
// The bright trail behind a fast weapon: a few curved strands, widest at the blade
function trail(a, b, len, col, stab) {
  const P = [], at = (t, r) => { const u = unit(a[1].map((v, i) => lerp(v, b[1][i], t))); return a[0].map((v, i) => lerp(v, b[0][i], t) + u[i] * r); }, n = 8, row = stab ? [[1, .4, 1.2]] : Array.from({ length: Math.max(4, Math.min(8, Math.round(len * .2))) }, (_, i, a) => { const u = i * 1.5 / len; return [1 - u, u * 2.1, 1.25]; });
  row.forEach(([k, from, w], j) => { for (let i = 0; i < n; i++) { const t0 = lerp(from, .97, i / n), t1 = lerp(from, .97, (i + 1) / n); P.push(limb(at(t0, len * k), at(t1, len * k), w * (i / n) ** .8 + .1, w * ((i + 1) / n) ** .8 + .1, [col[j < row.length * .4 ? 2 : 1]], { e: 1 })); } });
  return P;
}
const WIND = R('#a8bcd4 #dce8f4 #ffffff');
// Hero with gear in the hands. step -1 = standing or walking, 0..5 = step of an attack
function armed(kind, yaw, ph, mv, step) {
  const [h, main, off] = kind.split('|'), W = main ? GEAR.get(main) : null, O = off ? GEAR.get(off) : null, t = W && W.type, isBow = t === 'bow', A = W && step >= 0 ? ATTACK[t] : null, key = A && A.keys[step], H = W ? holdOf(t) : null, hands = {}; let B = 0, turn = key ? key[2] * (isBow && yaw > 2 && yaw < 6 ? 1.6 : 1) : 0;
  const cam = a => [-Math.sin(a), .42, Math.cos(a)], sway = s => s * (RUN ? 3.4 : 1.5), pump = s => RUN ? s * 1.5 : 0, aim = [-Math.sin(turn), 0, Math.cos(turn)];
  // where the main hand (or the bow hand) and the other hand want to be
  const want = (q, s) => {
    if (isBow) { if (key) { const up = step === 5 ? .4 : 1, g = [lerp(12.5, 7.4 + aim[0] * 5.6, up), lerp(24, 34, up), lerp(5, aim[2] * 16, up)]; if (yaw === 4) { g[0] += aim[2] * 8 * up; g[2] -= aim[0] * 8 * up; } return q > 0 ? g : key[0] || hands[1].gr.map((c, i) => c - aim[i] * (2.2 + A.pull[step]) - (i === 1 ? B : 0)); } return q > 0 ? [H[0][0], H[0][1] - pump(s), H[0][2] - (RUN ? sway(s) : -sway(s))] : null; }
    if (q < 0) return W ? key ? key[0] : [H[0][0], H[0][1] + pump(s), H[0][2] + sway(s)] : null;
    if (A && A.two && !O) return key[0].map((v, i) => v + unit(key[1])[i] * A.two);
    if (O) return O.type === 'shield' ? key ? [13.2, 26, .6] : [12, 25.5, 6.5 - sway(s) * .6] : [11.6, 25, 8 - sway(s) * .5];
    return key ? [12.4, 27, -1.5 - step % 3] : t && /^great/.test(t) ? null : null;
  };
  ACT = { dip: key ? key[3] : 0, leg: key ? key[5] : 0, arm: (q, b, s) => { B = b; if (isBow && key && !hands[1]) hands[1] = reach(1, b, want(1, s)); const w = want(q, s); return w ? hands[q] = reach(q, b, w) : null; } };
  let P; try { P = small(HEROES[h], ph, mv, 0); } finally { ACT = null; }
  const own = P.length, v = cam(yaw / 8 * TAU + 0), look = cam(yaw / 8 * TAU + turn);
  if (isBow) {
    const g = hands[1].gr, fw = key ? unit([aim[0], step === 5 ? -.3 : 0, aim[2]]) : unit([.55, -.25, .8]), tilt = yaw > 2 && yaw < 6 ? .75 : .3, up = key ? unit([tilt * aim[2], 1, -tilt * aim[0]]) : H[1], pull = A && A.pull[step] ? A.pull[step] : 0;
    // the bow's own x axis points at the target: the flat side is the direction at right angles to that
    const side = [fw[1] * up[2] - fw[2] * up[1], fw[2] * up[0] - fw[0] * up[2], fw[0] * up[1] - fw[1] * up[0]]; P.push(...placed(W.make(pull), g.map((c, i) => c - fw[i] * 3.4), up, side));
    if (A && A.arrow[step]) { const from = g.map((c, i) => c - fw[i] * (3.4 + 1.6 + pull)); P.push(...placed(GEAR.arrow(17, W.spark), from, fw, look)); }
    if (step === 3) P.push(limb(g.map((c, i) => c + fw[i] * 6), g.map((c, i) => c + fw[i] * 15), 1.3, .1, W.spark ? GEAR.glowOf(W) : WIND, { e: 1 }));
  } else if (W) {
    const dir = unit(key ? key[1] : RUN ? [H[1][0], H[1][1], H[1][2] - .15 * Math.sin(ph)] : H[1]), g = hands[-1].gr, prev = key && step > 0 ? A.keys[step - 1] : null;
    // the flat side turns towards the viewer, with the cutting edge leading the swing
    let face = look; const ex = [dir[1] * face[2] - dir[2] * face[1], dir[2] * face[0] - dir[0] * face[2], dir[0] * face[1] - dir[1] * face[0]], lead = key ? unit((A.keys[Math.min(step + 1, 3)][1]).map((c, i) => c - A.keys[Math.max(0, Math.min(step, 2))][1][i])) : [-.5, 0, .85]; if (ex[0] * lead[0] + ex[1] * lead[1] + ex[2] * lead[2] < 0) face = face.map(c => -c);
    P.push(...placed(W.make(), g, dir, face));
    const L = W.len + (W.type === 'staff' ? 2 : 0), glow = GEAR.glowOf(W) || WIND;
    if (key && !(A.shoot && t === 'wand') && (step === 2 || step === 3)) P.push(...trail([prev[0].map((c, i) => c + (i === 1 ? B : 0)), unit(prev[1])], [g, dir], L, glow, A.stab));
    if (A && A.shoot === 'bolt' && step >= A.hit - 1 && step <= A.hit + 1) { const r = [2, 4.2, 2.6][step - A.hit + 1], c = W.spark ? glow : HEROES[h].magic, q = g.map((a, i) => a + dir[i] * (L + 1.5)); P.push(ball(...q, r, c, { e: 1 })); if (step === A.hit) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, u = unit([dir[2], 0, -dir[0]]), d = [u[0] * Math.cos(a), Math.sin(a), u[2] * Math.cos(a)]; P.push(limb(q.map((c, k) => c + d[k] * 4), q.map((c, k) => c + d[k] * 7.4), .9, .1, c, { e: 1 })); } }
  }
  if (O) { const g = hands[1].gr; if (O.type === 'shield') P.push(...placed(O.make(), g, [.06, 1, .1], key ? [.9, .05, .42] : [.45, .05, .9])); else { const hang = /lantern|charm/i.test(O.name); P.push(...placed(O.make(), [g[0], g[1] + (hang ? -1.4 : 1.2), g[2] + 1], [0, 1, 0], [.25, 0, 1])); } }
  for (const p of P.slice(own)) p.held = 1;
  return { P, turn, push: key ? key[4] : 0 };
}
// the anchor must be a whole number, the world places pictures pixel by pixel
const AW = 136, AH = 140, AX0 = 68, AY0 = 100;
// a = step of the attack + 1, 0 = none. Heroes without a weapon keep their old spell pose
function drawPose(kind, yaw, fr, mv, cast, zoom = .92) {
  if (mv === 2) { RUN = true; try { return drawPose(kind, yaw, fr / 12 * 8, 1, cast, zoom); } finally { RUN = false; } }
  const o = { yaw: yaw / 8 * TAU }, ph = fr / 8 * TAU, m = MON.LIST[kind.slice(0, -1)]; if (m) return drawMonster(kind, yaw, fr, cast || 1);
  if (kind.startsWith('arrow:')) return lift(render(48, 64, 24, 50, placed(GEAR.arrow(17, kind.slice(6)), [0, 26, -8], [0, 0, 1], [0, 1, .3]), { ...o, pitch: .42, zoom: .92, line: 9 }));
  if (kind.includes('|')) { const [h, w] = kind.split('|'), q = armed(kind, yaw, ph, mv, w && cast ? cast - 1 : -1), k = zoom / .92, a = o.yaw; if (RUN) q.P = lean(q.P, ph); return lift(render(AW * k | 0, AH * k | 0, Math.round((AX0 + Math.sin(a) * q.push * .92) * k), Math.round((AY0 + Math.cos(a) * q.push * .38) * k), q.P, { yaw: a + q.turn, pitch: .42, zoom, floor: true, line: 3 })); }
  return lift(render(60, 82, 30, 70, RUN ? lean(small(HEROES[kind], ph, mv, cast), ph) : small(HEROES[kind], ph, mv, cast), { ...o, pitch: .42, zoom: .92, floor: true, line: 3 }));
}
