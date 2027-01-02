// ---------------------------------------------------------------- time of day and weather
// The day passes by itself (a whole one takes DAY9 seconds) as long as "Passing" is chosen below the picture. Fights stop the clock.
// Every world has its own kinds of weather; each spell lasts SPELL9 seconds, and which one comes is fixed by the time and the world.
// Below the ground there is neither. The pictures of the world map are taken without both (auto9 and sky9 are switched off there).
const DAY9 = 540, SPELL9 = 75, DEEP9 = /den|caves/.test(PAGE), CALM9 = matchMedia('(prefers-reduced-motion: reduce)').matches;
const WEATHER9 = { clear: 'Clear', rain: 'Cold rain', ash: 'Falling ash', snow: 'Grey snow', dust: 'Dust storm', fog: 'Fog', rift: 'Rift storm' };
const HABIT9 = { outpost: ['rain', 'fog', 'ash'], peaks: ['snow', 'fog', 'snow'], savanna: ['dust', 'ash', 'dust'], vortex: ['rift'], rift: ['rift', 'dust', 'ash'], forest: ['rain', 'fog', 'ash'], stocha: ['ash', 'rain', 'ash'], hinter: ['fog', 'dust', 'ash'], delta: ['fog', 'rain'], plains: ['dust', 'fog', 'ash'], void: ['fog', 'ash'], bay: ['rain', 'fog', 'rain'], plateau: ['dust', 'rain', 'ash'], nexus: ['rift', 'ash'] };
let auto9 = !DEEP9, age9 = DAY9 * .2, sky9 = DEEP9 ? 'clear' : 'auto', bolt9 = 0, saved9 = 0; const wet9 = { k: 'clear', s: 0 };
if (!DEEP9) try { const o = JSON.parse(localStorage.getItem('statistica-clock') || '{}'); if (o.age >= 0) age9 = o.age; if (o.still in TIME) { auto9 = false; target = o.still; } if (WEATHER9[o.sky]) sky9 = o.sky; } catch { /* a new day */ }
const keepClock = () => { if (!DEEP9) try { localStorage.setItem('statistica-clock', JSON.stringify({ age: Math.round(age9), still: auto9 ? '' : target, sky: sky9 })); } catch { /* only for this visit */ } };
// the light of the moment: [from when, which light]; between two entries it changes slowly
const HOURS9 = [[0, 'day'], [.42, 'day'], [.52, 'dusk'], [.58, 'dusk'], [.68, 'night'], [.86, 'night'], [.93, 'dusk'], [1, 'day']];
function lightNow() {
  // nights that come by themselves are a little lighter than the button, so that walking on stays easy
  const at = t => { if (t !== 'night') return TIME[t]; const a = TIME.night, b = TIME.dusk, f = (p, q) => lerp(p, q, .24); return { g: a.g, au: a.au, k: a.k, a: a.a.map((v, i) => f(v, b.a[i])), s: a.s.map((v, i) => f(v, b.s[i])) }; };
  if (!auto9) return TIME[target]; const c = age9 / DAY9 % 1, i = HOURS9.findIndex(h => h[0] > c), [a, x] = HOURS9[i - 1], [b, y] = HOURS9[i]; if (x === y) return at(x);
  const k = smooth01(a, b, c), P = at(x), Q = at(y), m = (p, q) => lerp(p, q, k), o = { g: m(P.g, Q.g), au: m(P.au, Q.au) }; for (const q of ['a', 's', 'k']) o[q] = P[q].map((v, n) => m(v, Q[q][n])); return o;
}
// what the weather should be now
function forecast9() {
  if (DEEP9 || fight || inHouse()) return 'clear'; if (sky9 !== 'auto') return sky9; const w = worldHere(), l = HABIT9[w?.id]; if (!l) return 'clear';
  const r = ih(Math.floor(age9 / SPELL9) * 7 + 3, w.nr * 13 + 1); return r < .45 ? 'clear' : l[Math.floor((r - .45) / .55 * l.length)];
}
let want9 = 'clear';
function passTime(dt) {
  if (!fight) age9 += dt; if ((saved9 += dt) > 5) { saved9 = 0; keepClock(); } if (frameNo % 15 === 0) want9 = forecast9();
  if (inHouse()) wet9.s = 0; if (wet9.k === want9) wet9.s = Math.min(want9 === 'clear' ? 0 : 1, wet9.s + dt / 5); else if ((wet9.s -= dt / 2.5) <= 0) { wet9.s = 0; wet9.k = want9; }
  // far lightning lights up the land for a moment
  bolt9 = Math.max(0, bolt9 - dt * 3.4); if (!CALM9 && wet9.s > .7 && (wet9.k === 'rift' || wet9.k === 'rain' && here9x() === 'bay') && Math.random() < dt / 8) bolt9 = .8 + Math.random() * .2;
}
const here9x = () => worldHere()?.id;
// how much of the light comes through: [all around, from the sun]
const DIM9 = { rain: [.88, .5], ash: [.9, .6], snow: [.96, .65], dust: [.96, .7], fog: [1, .55], rift: [.84, .5] };
const dim9 = n => { const d = DIM9[wet9.k]; return (d ? lerp(1, d[n], wet9.s * Math.min(1, mood.a[1] / .5)) : 1) * (1 + bolt9 * (n ? .2 : .55)); };
// a veil over the whole picture, in soft clouds that move with the wind; around the hero it is thinner. R, G, B: its colour in full light
function haze9(r, g, b, most, vx, vy) {
  const l = Math.min(1, mood.a[1] + mood.s[1] * .55) * gloom, C = (255 << 24 | Math.min(255, b * l) << 16 | Math.min(255, g * l) << 8 | Math.min(255, r * l)) >>> 0, c1 = C & 0xff00ff, c2 = C >> 8 & 255, a = Math.round(T * vx), d = Math.round(T * vy), top = most * wet9.s * 16;
  for (let j = 0; j < LH; j++) { const Y = (j * 2 + camY) >> 1, r1 = (Y + d & 255) << 8, r2 = ((Y >> 1) - d + 90 & 255) << 8; for (let i = 0; i < LW; i++) {
    const X = (i * 2 + camX) >> 1, v = ((cloudT[r1 | X - a & 255] - 170) * .6 + (cloudT[r2 | (X >> 1) - (a >> 1) + 40 & 255] - 170) * .4) / 85, near = Math.min(1, .35 + ((i - LW / 2) ** 2 + ((j - LH / 2 - 8) * 1.3) ** 2) / 9000), q = Math.floor(top * (.25 + v * .75) * near + bay(i, j)); if (q <= 0) continue;
    for (let n = 0; n < 4; n++) { const o = (j * 2 + (n >> 1)) * W + i * 2 + (n & 1), f = fb[o]; fb[o] = (255 << 24 | ((f & 0xff00ff) * (16 - q) + c1 * q >>> 4) & 0xff00ff | ((f >> 8 & 255) * (16 - q) + c2 * q >> 4) << 8) >>> 0; } } }
}
function drawWeather() {
  const { k, s } = wet9; if (s <= 0) return; const l = Math.min(1, .25 + (mood.a[1] + mood.s[1] * .55) * .85) * gloom, paint = (r, g, b) => (255 << 24 | b * l << 16 | g * l << 8 | r * l) >>> 0, wrap = (v, n) => ((v % n) + n) % n;
  const dot = (x, y, c, a) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const q = y * W + x; fb[q] = a >= 1 ? c : mixc(fb[q], c, a); };
  if (k === 'rain') {
    haze9(112, 126, 148, .3, 22, 4); const c = paint(176, 196, 216); for (let i = 0; i < 430 * s; i++) { const v = 560 + ih(i, 3) * 200, y = wrap(ih(i, 1) * 900 + T * v - camY, H + 24) - 12, x = wrap(ih(i, 2) * 1500 - T * v * .2 - camX, W + 24) - 12, n = 5 + (i & 3) * 2; for (let q = 0; q < n; q++) dot(x + q * .2, y - q, c, .42 - q * .03); }
    // drops that burst on the ground
    for (let i = 0; i < 110 * s; i++) { const t = T * 3.2 + ih(i, 8) * 9, n = Math.floor(t), f = t - n, x = wrap(ih(i, n) * W - camX, W) | 0, y = wrap(ih(n, i + 50) * H - camY, H) | 0; if (!wG[y * W + x]) continue; const r = 1 + f * 2.4; dot(x - r, y - (f < .5 ? 1 : 0), c, .6 * (1 - f)); dot(x + r, y - (f < .5 ? 1 : 0), c, .6 * (1 - f)); if (f < .35) dot(x, y - 2, c, .6); }
  } else if (k === 'ash' || k === 'snow') {
    const A = k === 'ash', N = (A ? 460 : 480) * s, C = A ? [paint(186, 178, 176), paint(122, 114, 118), paint(224, 216, 210)] : [paint(214, 216, 224), paint(166, 170, 184), paint(236, 236, 240)]; haze9(A ? 128 : 168, A ? 118 : 174, A ? 120 : 190, A ? .44 : .36, A ? 7 : 16, 2);
    for (let i = 0; i < N; i++) { const v = (A ? 22 : 44) + ih(i, 3) * 26, y = wrap(ih(i, 1) * 900 + T * v - camY, H + 8) - 4, x = wrap(ih(i, 2) * 1500 + T * (A ? 9 : 26) + Math.sin(T * (.6 + ih(i, 5)) + i) * (A ? 14 : 8) - camX, W + 8) - 4, c = C[i % 3]; dot(x, y, c, .9); if (A || i % 3 === 0) { dot(x + 1, y, c, .9); dot(x, y + 1, C[1], .8); } if (i % 5 === 0) { dot(x + 1, y + 1, c, .8); if (Math.sin(T * 3 + i) > 0) dot(x + 2, y + 1, c, .7); else dot(x - 1, y, c, .7); } }
    // a few flakes of the ash still glow
    if (A) for (let i = 0; i < 16 * s; i++) { const y = wrap(ih(i, 31) * 900 + T * 30 - camY, H), x = wrap(ih(i, 32) * 1500 + T * 12 + Math.sin(T + i) * 18 - camX, W); if (Math.sin(T * 2.3 + i * 2) > -.2) dot(x, y, K.fire[1], .9), dot(x + 1, y, K.fire[0], .9); }
  } else if (k === 'dust') {
    haze9(206, 158, 104, .78, 120, 6); const c = [paint(232, 196, 140), paint(150, 112, 76)]; for (let i = 0; i < 260 * s; i++) { const v = 330 + ih(i, 3) * 260, x = wrap(ih(i, 2) * 1500 + T * v - camX, W + 30) - 15, y = wrap(ih(i, 1) * 900 + Math.sin(T * 2 + i) * 7 + T * 24 - camY, H), n = 3 + i % 8; for (let q = 0; q < n; q++) dot(x - q, y, c[i & 1], .85 - q * .07); }
  } else if (k === 'fog') { haze9(182, 188, 200, .74, 9, 1.5); }
  else if (k === 'rift') {
    haze9(126, 70, 196, .42, 46, -9); for (let i = 0; i < 90 * s; i++) { const v = 40 + ih(i, 3) * 70, y = wrap(ih(i, 1) * 900 - T * v - camY, H), x = wrap(ih(i, 2) * 1500 + T * 60 + Math.sin(T * 1.4 + i) * 16 - camX, W), c = K.vio[1 + (i + (T * 3 | 0)) % 3]; dot(x, y, c, .95); dot(x, y - 1, c, .8); if (i % 3 === 0) { dot(x - 1, y + 1, K.vio[1], .6); dot(x + 1, y, c, .7); } }
  }
}
// ---------------------------------------------------------------- the name of the world, shown to everybody who walks into it
let inWorld9 = '', newWorld9 = 0, titleT9 = 0;
function worldName(dt) {
  titleT9 -= dt; const e = $('world'); if (titleT9 <= 1 || fight) e.style.opacity = 0; // faded out before the name of the place follows
   if (inWorld9 && frameNo % 6) return; const w = worldHere(); if (!w || w.id === inWorld9 || fight) { newWorld9 = T; return; }
  // not at once: whoever only steps over the edge and back again sees nothing
  if (inWorld9 && T - newWorld9 < .7) return; inWorld9 = w.id; titleT9 = 5.4; nameT = 0; $('name').style.opacity = 0; e.replaceChildren(Object.assign(document.createElement('small'), { textContent: w.nr && w.id !== 'caves' ? 'World ' + w.nr : w.nr ? 'Below the ground' : 'Where it begins' }), Object.assign(document.createElement('b'), { textContent: w.name })); e.style.opacity = 1;
}
// ---------------------------------------------------------------- the buttons below the picture
if (DEEP9) { $('weather').style.display = 'none'; $('times').querySelector('[data-time=auto]').remove(); }
else { $('sky').append(new Option('By itself', 'auto'), ...Object.entries(WEATHER9).map(([k, n]) => new Option(n, k))); $('sky').value = sky9; $('sky').onchange = e => { sky9 = e.target.value; want9 = forecast9(); keepClock(); e.target.blur(); }; }
const showTime = () => { for (const q of $('times').children) q.setAttribute('aria-pressed', q.dataset.time === (auto9 ? 'auto' : target)); }; showTime();
