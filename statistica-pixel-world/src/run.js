// ---------------------------------------------------------------- the run of the heroes
// One round of the run = both feet land once. A foot is on the ground for STANCE9 of the round and moves back exactly as fast as the ground
// does; in between both feet are in the air. u = where the leg is in its round: 0 lands in front, STANCE9 pushes off behind
const STANCE9 = .17, REACH9 = 9, runU = (q, ph) => { const u = (ph - Math.PI / 2) / TAU + (q > 0 ? 0 : .5); return u - Math.floor(u); };
// lowest while a foot carries the weight, highest in the jump between two steps
const runUp = ph => .5 - 2.1 * Math.cos(2 * (ph - Math.PI / 2 - STANCE9 * Math.PI));
// where the foot is while it swings forward: how far through, forward/back, height, tilt of the foot (+ = toes down). The heel kicks up behind,
// the knee drives forward, and just before landing the foot already moves back
const SWING = [[0, -REACH9, .6, .75], [.15, -10.6, 4.6, 1.2], [.36, -6, 9.2, 1.1], [.58, 2, 8.8, .5], [.78, 8.4, 5.6, -.05], [.92, 10.2, 2.2, -.26], [1, REACH9, .2, -.26]];
function runFoot(u) {
  if (u < STANCE9) { const t = u / STANCE9; return [lerp(REACH9, -REACH9, t), t > .6 ? (t - .6) * 1.5 : 0, t < .3 ? -.26 * (1 - t / .3) : t > .5 ? (t - .5) * 1.5 : 0]; }
  const t = (u - STANCE9) / (1 - STANCE9); let i = 1; while (i < SWING.length - 1 && SWING[i][0] < t) i++; const a = SWING[i - 1], b = SWING[i], k = (t - a[0]) / (b[0] - a[0]); return [1, 2, 3].map(j => lerp(a[j], b[j], k));
}
function runLeg(q, ph, b, d) {
  const [z0, up, tip] = runFoot(runU(q, ph)), fz = z0 + .8, C = Math.cos(tip), S = Math.sin(tip), x = 3.9 * q, H = V(x, 18 + b, 0), A = V(4.2 * q, 3.4 + up, fz - S * 1.2);
  // the knee always bends forward
  const dy = A[1] - H[1], dz = A[2] - H[2], D = Math.hypot(dy, dz), k = Math.max(1, D / 15.6), l1 = 7.6 * k, l2 = 8.2 * k, a = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), kn = V(4.1 * q, H[1] + dy / D * a + dz / D * h, H[2] + dz / D * a - dy / D * h);
  const on = t => [0, 1, 2].map(i => lerp(kn[i], A[i], t)), ft = V(4.4 * q, 2 + up, fz);
  return { P: [limb(H, kn, 3.5, 3.1, d.pants), limb(on(.06), A, 2.95, 2.7, d.boot), limb(on(d.slim ? .1 : .06), on(d.slim ? .2 : .34), d.slim ? 3.3 : 3.7, d.slim ? 3.3 : 3.5, d.cuff),
    ...placed([ball(0, 0, 1.7, [3.1, 2.3, 4.8], d.boot, { p: (x, y) => y < -1.2 ? HC.line : null })], ft, [0, C, S], [0, -S, C])],
    leg: { q, kn, ft: V(ft[0], ft[1] - S * 2.6, ft[2] + (C - 1) * 2.6) } };
}
// bent arms that swing against the legs; a = 1: in front, where the hand also comes up
function runArm(q, b, a) {
  const f = (a + 1) / 2, el = V((10.6 - f * .8) * q, 30.4 + b + Math.abs(a) * .6, a * 5.4 - 2), dy = lerp(-4.2, 3.4, f), dz = lerp(4.4, 6.4, f); return { el, hd: V((11.2 - f * 3.4) * q, el[1] + dy, el[2] + dz) };
}
// The shoulders turn against the hips with every step, and the arms and what they hold turn with them; the head and the hair keep looking ahead
function spun(p, a) {
  const C = Math.cos(a), S = Math.sin(a), R = [[C, 0, -S], [0, 1, 0], [S, 0, C]], fro = v => [C * v[0] + S * v[2], v[1], C * v[2] - S * v[0]], M = p.M, c = { ...p }; c.o = M ? fro(p.o) : [0, 0, 0]; c.M = M ? M.map(fro) : R; if (p.hn) c.hn = fro(p.hn);
  if (p.p) c.p = (x, y, z, i, j, k) => p.p(C * x - S * z, y, C * z + S * x, C * i - S * k, j, C * k + S * i); if (p.tx) c.tx = (x, y, z) => p.tx(C * x - S * z, y, C * z + S * x); return c;
}
const middle9 = p => { const m = p.c || (p.a ? [0, 1, 2].map(i => p.a[i] + p.d[i] / 2) : [0, 0, 0]); return p.M ? [0, 1, 2].map(i => p.o[i] + p.M[0][i] * m[0] + p.M[1][i] * m[1] + p.M[2][i] * m[2]) : m; };
function twist(P, ph) {
  const a = -.24 * Math.sin(ph - .25); return P.map(p => { if (p.flow === 2 || p.g) return p; const m = middle9(p), k = p.held || m[1] > 21 && m[1] < 42 && (Math.abs(m[0]) > 8 || m[2] > 7) ? 1 : m[1] > 42.5 ? 0 : clamp((m[1] - 17) / 14, 0, 1); return k ? spun(p, a * k) : p; });
}
// The whole figure leans into the run, turned round the hips. Long hair and capes hang behind and lift a little with every step
function turned(p, a, y0, z0) {
  const C = Math.cos(a), S = Math.sin(a), R = [[1, 0, 0], [0, C, S], [0, -S, C]], fro = v => [v[0], y0 + C * (v[1] - y0) - S * (v[2] - z0), z0 + S * (v[1] - y0) + C * (v[2] - z0)], o = fro([0, 0, 0]), M = p.M, c = { ...p };
  c.o = M ? fro(p.o) : o; c.M = M ? M.map(r => [r[0], C * r[1] - S * r[2], S * r[1] + C * r[2]]) : R; if (p.hn) c.hn = fro(p.hn);
  const to = (x, y, z) => [x, y0 + C * (y - y0) + S * (z - z0), z0 - S * (y - y0) + C * (z - z0)];
  if (p.p) c.p = (x, y, z, i, j, k) => p.p(...to(x, y, z), i, C * j + S * k, C * k - S * j); if (p.tx) c.tx = (x, y, z) => p.tx(...to(x, y, z)); return c;
}
function lean(P0, ph) {
  const P = twist(P0, ph), nod = .15 + .035 * Math.cos(2 * (ph - Math.PI / 2 - STANCE9 * Math.PI));
  const lift = .05 * Math.sin(2 * ph - 2.6), out = []; let next = 0;
  for (const p of P) { if (p.flow === 2) { next = 1; continue; } const m = p.c || (p.a ? [0, 1, 2].map(i => p.a[i] + p.d[i] / 2) : [0, 0, 0]); let q = p;
    if (next) q = turned(p, -(.3 + lift), 37, -2); else if (p.flow && m[2] < -5 && m[1] < 46) q = turned(p, -(.3 + lift) * clamp((52 - m[1]) / 14, 0, 1), 46, -7); next = 0; out.push(turned(q, nod, 18, 0)); }
  return out;
}
