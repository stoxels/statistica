// ---------------------------------------------------------------- maps: the round one in the corner, the see-through one (Tab), the large one (M), and the fog
// All of them use the finished photographs of the worlds (../world-map/pictures), so nothing has to be drawn when a map opens. What stands where
// comes from ../world-map/data/atlas.js. Both are made by ../world-map/build-map.mjs: run it again after a world was changed.
// A map place is (x, r): x counts from west to east, r is the row of the picture the ground is seen in (its y minus its height).
const ATLAS = window.ATLAS9 || { worlds: [], pages: {} }, WAY9 = '../world-map/pictures/', mapC = $('mapc'), MW = mapC.width, MH = mapC.height;
const JOINT = ATLAS.worlds.filter(w => w.col !== undefined), BELOW9 = ATLAS.worlds.filter(w => w.col === undefined && w.id !== 'caves'), worldOf = id => ATLAS.worlds.find(w => w.id === id);
const worldHere = () => { const at = stoodAt(); return ATLAS.worlds.find(w => w.page === PAGE && (w.col === undefined || typeof ZONES !== 'undefined' && ZONES[zoneHere(at)].id === w.id)); };
const titled = w => (w.nr && w.id !== 'caves' ? w.nr + '  ' : '') + w.name;
// where the hero is; inside a house it is the door that counts
const stoodAt = () => inHouse() ? homeDoor() : hero, rowAt = (x, y) => y - yOf(x, y);
// ---------------------------------------------------------------- pictures: loaded once, kept until the page is closed
const photos = new Map();
function photoOf(id, size) { const k = `${id}-${size}`; let p = photos.get(k); if (!p) { photos.set(k, p = new Image()); p.onload = () => { if (onMap) soon9(); }; p.src = `${WAY9}${k}.webp`; } return p.complete && p.naturalWidth ? p : null; }
// ---------------------------------------------------------------- the fog: which squares of 64 x 64 have been seen. Every page remembers its own land, also after it is closed
const FS = 64, fogs = new Map(), fogKey = page => 'statistica-seen-' + page; let foggy = true, fogNew = false; try { foggy = localStorage.getItem('statistica-fog') !== 'off'; } catch { /* no storage: only for this visit */ }
function fogOf(page) {
  let f = fogs.get(page); if (f) return f; const p = ATLAS.pages[page] || { x: -MX, w: WW + 2 * MX, h: WH }, w = Math.ceil(p.w / FS), h = Math.ceil(p.h / FS); f = { x: p.x, w, h, seen: new Uint8Array(w * h), c: mk(w, h) }; fogs.set(page, f);
  try { const b = atob(localStorage.getItem(fogKey(page)) || ''); if (b.length === Math.ceil(w * h / 8)) for (let i = 0; i < w * h; i++) f.seen[i] = b.charCodeAt(i >> 3) >> (i & 7) & 1; } catch { /* nothing seen yet */ }
  veilOf(f, 0, 0, w, h); return f;
}
// one point per square: how thick the fog is there. The edge is soft, because every point also counts its neighbours
function veilOf(f, a, b, c, d) {
  a = Math.max(0, a); b = Math.max(0, b); c = Math.min(f.w, c); d = Math.min(f.h, d); if (c <= a || d <= b) return; const g = f.c.getContext('2d'), im = g.createImageData(c - a, d - b);
  for (let y = b; y < d; y++) for (let x = a; x < c; x++) { let n = 0; if (f.seen[y * f.w + x]) { n = 7; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (f.seen[clamp(y + j, 0, f.h - 1) * f.w + clamp(x + i, 0, f.w - 1)]) n += 2; } im.data[((y - b) * (c - a) + x - a) * 4 + 3] = 255 - n * 17; }
  g.putImageData(im, a, b);
}
const seenAt = (page, x, r) => { if (!foggy) return true; const f = fogOf(page), i = Math.floor((x - f.x) / FS), j = Math.floor(r / FS); return i >= 0 && j >= 0 && i < f.w && j < f.h && f.seen[j * f.w + i] === 1; };
// what the hero sees around them is uncovered: about as much as the picture shows
function look() {
  if (inHouse()) return; const f = fogOf(PAGE), X = (hero.x - f.x) / FS, Y = rowAt(hero.x, hero.y) / FS, A = 9, B = 6, a = Math.floor(X - A), b = Math.floor(Y - B); let any = false;
  for (let j = Math.max(0, b); j <= Math.min(f.h - 1, Y + B); j++) for (let i = Math.max(0, a); i <= Math.min(f.w - 1, X + A); i++) if (!f.seen[j * f.w + i] && Math.hypot((i + .5 - X) / A, (j + .5 - Y) / B) < 1) { f.seen[j * f.w + i] = 1; any = true; }
  if (any) { fogNew = true; seenN++; veilOf(f, a - 1, b - 1, Math.ceil(X + A) + 2, Math.ceil(Y + B) + 2); }
}
function keepSeen() { if (!fogNew) return; fogNew = false; const f = fogOf(PAGE), b = new Uint8Array(Math.ceil(f.seen.length / 8)); for (let i = 0; i < f.seen.length; i++) if (f.seen[i]) b[i >> 3] |= 1 << (i & 7); let s = ''; for (let i = 0; i < b.length; i += 4096) s += String.fromCharCode(...b.subarray(i, i + 4096)); try { localStorage.setItem(fogKey(PAGE), btoa(s)); } catch { /* only for this visit */ } }
addEventListener('pagehide', keepSeen); setInterval(keepSeen, 4000);
// the cloud pattern of the fog
const CLOUD = (() => {
  const n = 256, c = mk(n, n), g = c.getContext('2d'), im = g.createImageData(n, n), even = k => Math.hypot(k, 1 - k); // four clouds are blended so that the edges fit together; even() keeps them equally strong everywhere
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const a = x / n, b = y / n, f = (i, j) => fbm((x + i * n) / 40, (y + j * n) / 40, 4) - .5, q = ((f(1, 1) * (1 - a) + f(0, 1) * a) * (1 - b) + (f(1, 0) * (1 - a) + f(0, 0) * a) * b) / even(a) / even(b) + .5, o = (y * n + x) * 4, t = clamp((q - .3) * 2.2, 0, 1); im.data[o] = 25 + 13 * t; im.data[o + 1] = 19 + 10 * t; im.data[o + 2] = 37 + 17 * t; im.data[o + 3] = 255; }
  g.putImageData(im, 0, 0); return c;
})();
// V is a view: the land from (V.x, V.r), V.s units per point, drawn into the rectangle V.a, V.b, V.w, V.h
const sheet9 = mk(MW, MH);
function drawLand(g, V, worlds, size, thick = 1) {
  g.save(); g.beginPath(); g.rect(V.a, V.b, V.w, V.h); g.clip(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  for (const w of worlds) { const X = (w.x - V.x) / V.s, Y = (w.y - V.r) / V.s, dw = w.w / V.s, dh = w.h / V.s; if (X > V.w || Y > V.h || X + dw < 0 || Y + dh < 0) continue; const p = photoOf(w.id, size) || size !== 'tiny' && photoOf(w.id, 'tiny'); if (p) g.drawImage(p, V.a + X, V.b + Y, dw + .6, dh + .6); }
  if (V.near && V.s < 2.6) nearPhotos(g, V, V.near);
  if (foggy && worlds.length) { const f = fogOf(worlds[0].page), k = sheet9.getContext('2d'), w = Math.ceil(V.w), h = Math.ceil(V.h); k.globalCompositeOperation = 'source-over'; k.globalAlpha = 1; k.clearRect(0, 0, w, h); k.imageSmoothingEnabled = true; k.drawImage(f.c, (f.x - V.x) / V.s, -V.r / V.s, f.w * FS / V.s, f.h * FS / V.s); k.globalCompositeOperation = 'source-in'; const pat = k.createPattern(CLOUD, 'repeat'); pat.setTransform(new DOMMatrix([1, 0, 0, 1, -(V.x / V.s) % 256, -(V.r / V.s) % 256])); k.fillStyle = pat; k.fillRect(0, 0, w, h); g.globalAlpha = thick; g.drawImage(sheet9, 0, 0, w, h, V.a, V.b, w, h); }
  g.restore();
}
// Zoomed in far, the photo in full size lies on top of the small one: only the pieces in sight, and only where something has been seen
const TW9 = 1100, TH9 = 966, used9 = new Map(); let turn9 = 0;
function nearPhotos(g, V, w) {
  turn9++; for (let j = Math.max(0, Math.floor((V.r - w.y) / TH9)); j * TH9 < Math.min(w.h, V.r + V.h * V.s - w.y); j++) for (let i = Math.max(0, Math.floor((V.x - w.x) / TW9)); i * TW9 < Math.min(w.w, V.x + V.w * V.s - w.x); i++) {
    const x = w.x + i * TW9, r = w.y + j * TH9; let any = !foggy; for (let b = 0; b <= TH9 && !any; b += FS) for (let a = 0; a <= TW9 && !any; a += FS) any = seenAt(w.page, x + a, r + b); if (!any) continue;
    const k = i + '-' + j, p = photoOf(w.id, k); used9.set(w.id + '-' + k, turn9); if (p) { const cw = Math.min(TW9, w.w - i * TW9), ch = Math.min(TH9, w.h - j * TH9); g.drawImage(p, 0, 0, cw, ch, V.a + (x - V.x) / V.s, V.b + (r - V.r) / V.s, cw / V.s + .6, ch / V.s + .6); }
  }
  if (used9.size > 60) for (const [k] of [...used9].filter(q => q[1] !== turn9).sort((a, b) => a[1] - b[1]).slice(0, used9.size - 40)) { used9.delete(k); photos.delete(k); }
}
// ---------------------------------------------------------------- signs on the maps
const CAVE9 = { 'distribution-den.html': 'Gate to Distribution Den', 'vortex-of-possibilities.html': 'Whirl to The Vortex of Possibilities', 'null-hypothesis-void.html': 'Gate to the Null Hypothesis Void', 'boss-caves.html': 'A small cave', 'index.html': 'Way back up' };
// the Stoxels a guardian still keeps asleep
const keeper = (w, m) => ATLAS.worlds.flatMap(v => v.marks).find(A => A.frees?.[0] === w.id && A.frees[1] === m.t && !AWAKE.has(A.boss)) || w.marks.find(A => A.k === 'area' && A.guard === m.t && !AWAKE.has(A.boss) && Math.hypot(A.x - m.x, A.y - m.y) < 700);
const SIGN9 = {
  stone(g, X, Y, m, w, k) { const dull = keeper(w, m); g.beginPath(); g.arc(X, Y, 13 * k, 0, TAU); g.fillStyle = dull ? '#66616e' : +m.t ? '#7a3cd8' : '#d8902a'; g.fill(); g.lineWidth = 2.5 * k; g.strokeStyle = dull ? '#a8c468' : '#fff'; g.stroke(); if (k < .6) return; g.fillStyle = '#fff'; g.font = `700 ${16 * k}px "Segoe UI", sans-serif`; g.fillText(m.t, X, Y + 1); },
  area(g, X, Y, m, w, k) { const won = AWAKE.has(m.boss); g.beginPath(); for (const [a, b] of [[0, -15], [15, 0], [0, 15], [-15, 0]]) g.lineTo(X + a * k, Y + b * k); g.closePath(); g.fillStyle = won ? '#3c8c44' : m.task ? '#12889c' : '#c02c38'; g.fill(); g.lineWidth = 2.5 * k; g.strokeStyle = '#ffe0a0'; g.stroke(); if (k < .6) return; g.fillStyle = '#fff'; g.font = `700 ${18 * k}px "Segoe UI", sans-serif`; g.fillText(won ? '\u2713' : m.task ? '\u2605' : '!', X, Y + 1); },
  gate(g, X, Y, m, w, k) { g.fillStyle = '#120c18'; g.strokeStyle = '#ffc878'; g.lineWidth = 3 * k; g.beginPath(); g.arc(X, Y - k, 10 * k, Math.PI, 0); g.lineTo(X + 10 * k, Y + 10 * k); g.lineTo(X - 10 * k, Y + 10 * k); g.closePath(); g.fill(); g.stroke(); },
  // an Entangler: a ball with its equator and its needle, grey while it sleeps
  relay(g, X, Y, m, w, k) { const on = LINKED.has(m.t), r = 13 * k; g.beginPath(); g.arc(X, Y, r, 0, TAU); g.fillStyle = on ? '#1c56b0' : '#3c4350'; g.fill(); g.lineWidth = 2.5 * k; g.strokeStyle = on ? '#c8f0ff' : '#8c949e'; g.stroke(); g.lineWidth = 1.6 * k; g.beginPath(); g.ellipse(X, Y, r, r * .36, 0, 0, TAU); g.stroke(); g.strokeStyle = on ? '#ffc850' : '#b0b6be'; g.lineWidth = 3 * k; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + r * .5, Y - r * .72); g.stroke(); },
  place(g, X, Y, m, w, k) { g.beginPath(); g.arc(X, Y, 5 * k, 0, TAU); g.fillStyle = '#fbeecb'; g.fill(); g.lineWidth = 2.5 * k; g.strokeStyle = '#1c1024'; g.stroke(); } };
// Bosses (red) and events (teal) are on the large maps from the start, pale as long as nobody has been there. tally9: how many a world has
const met9 = (w, m) => seenAt(w.page, m.x, m.r), tally9 = w => { const l = w.marks.filter(m => m.k === 'area'), e = l.filter(m => m.task).length, b = l.length - e; return [b && b + (b > 1 ? ' bosses' : ' boss'), e && e + (e > 1 ? ' events' : ' event')].filter(Boolean).join(', ') || 'no boss, no event'; };
const pale9 = (g, w, m, fn) => { g.globalAlpha = m.k !== 'area' || met9(w, m) ? 1 : .62; fn(); g.globalAlpha = 1; };
function wordsOf(w, m) {
  if (m.k === 'place') return m.t; if (m.k === 'relay') return LINKED.has(m.t) ? 'Entangler, linked with you' : 'Entangler, still asleep'; if (m.k === 'gate') return CAVE9[m.t] || 'A cave'; if (m.k === 'stone') { const A = keeper(w, m), n = +m.t ? 'Stoxel ' + m.t : m.t === 'C' ? 'The Convergence Trial' : 'The Ascension Trial'; return A ? `${n}, asleep. ${A.frees ? 'It wakes up after ' + A.t + ' at the waterhole' : A.task ? 'It wakes up after ' + A.t : A.t + ' guards it'}` : n; }
  return AWAKE.has(m.boss) ? m.t + (m.task ? ' is over' : ' is beaten') : m.t + (m.task || (m.guard ? ', guardian of ' + (m.guard === 'A' ? 'the Ascension Trial' : 'Stoxel ' + m.guard) : ', a boss'));
}
function arrow(g, X, Y, k) { g.save(); g.translate(X, Y); g.rotate(Math.PI - hero.yaw / 8 * TAU); g.scale(k, k); g.fillStyle = '#fff'; g.strokeStyle = '#e01c48'; g.lineWidth = 4; g.lineJoin = 'round'; g.beginPath(); for (const [a, b] of [[0, -13], [10, 10], [0, 4], [-10, 10]]) g.lineTo(a, b); g.closePath(); g.stroke(); g.fill(); g.restore(); }
function plaque(g, t, x, y, o = {}) { const w = g.measureText(t).width / 2 + 10, h = o.h || 14; g.fillStyle = o.back || 'rgba(24,16,34,.88)'; g.strokeStyle = o.edge || '#8a6c4c'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(x - w, y - h, w * 2, h * 2, 6); g.fill(); g.stroke(); g.fillStyle = o.ink || '#fbeecb'; g.fillText(t, x, y + 1); }
// ---------------------------------------------------------------- the large map (M): one world, or all of them (shown = null)
// SPOTS9 keeps the signs for the mouse: { X, Y, reach, say, and where a click leads: open (a world) or go (a sign) }
let onMap = false, shown = null, view9 = null, SPOTS9 = [], names9 = false, hover = null; try { names9 = localStorage.getItem('statistica-names') === 'on'; } catch { /* off */ }
const keep9 = (k, v) => { try { localStorage.setItem(k, v); } catch { /* only for this visit */ } };
// relayFrom: the Entangler the hero stands on while choosing where to go (relay.js); then only the worlds with a linked one can be picked
let relayFrom = null;
// Zoom of the map of one world: cam9 is what is shown (middle x, r and units per point s), aim9 where it glides to. null: the whole world
let cam9 = null, aim9 = null, due9 = 0, wheel9 = 0, drag9 = null;
const whole9 = w => { const m = w.col === undefined ? 60 : 420; return { x: w.x + w.w / 2, r: w.y + w.h / 2, s: Math.max((w.w + 2 * m) / MW, (w.h + (w.col === undefined ? 60 : 320)) / MH) }; };
// never further out than the whole world, never beyond its edges
const within9 = c => { const f = whole9(shown), s = clamp(c.s, Math.min(1, f.s), f.s), a = (f.s - s) * MW / 2, b = (f.s - s) * MH / 2; return { s, x: clamp(c.x, f.x - a, f.x + a), r: clamp(c.r, f.r - b, f.r + b) }; };
function soon9() { due9 ||= requestAnimationFrame(() => { due9 = 0; if (!onMap) return; if (shown && aim9 && cam9) { const near = Math.abs(cam9.s - aim9.s) < aim9.s * .004 && Math.hypot(cam9.x - aim9.x, cam9.r - aim9.r) < aim9.s; if (near) { cam9 = aim9; aim9 = null; } else { for (const k of ['s', 'x', 'r']) cam9[k] += (aim9[k] - cam9[k]) * .34; soon9(); } } paintMap(); }); }
function openMap(on, w = worldHere()) { if (on && !ATLAS.worlds.length) return; onMap = on; relayFrom = null; $('map').style.display = on ? 'block' : 'none'; keys.clear(); if (on) { look(); shown = w; hover = null; cam9 = aim9 = drag9 = null; paintMap(); tellMap(null); } }
function paintMap() {
  const g = mapC.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = '#120e1c'; g.fillRect(0, 0, MW, MH); g.textAlign = 'center'; g.textBaseline = 'middle'; SPOTS9 = []; $('mapme').style.display = 'none';
  $('mapname').textContent = relayFrom ? 'Travel to which world?' : shown ? titled(shown) : 'The World of Statistica'; $('mapall').style.display = relayFrom ? 'none' : ''; $('mapall').textContent = shown ? 'World map (right-click)' : 'Back to this world'; $('mapnames').textContent = names9 ? 'Hide names' : 'Show names'; $('mapnames').style.display = shown ? '' : 'none'; shown ? paintWorld(g) : paintAll(g);
}
// a white ring that pulses around the hero, and the words next to it
function markMe(X, Y) { const e = $('mapme'), a = e.querySelector('svg'); e.style.display = 'block'; e.style.left = X / MW * 100 + '%'; e.style.top = Y / MH * 100 + '%'; a.style.transform = `rotate(${180 - hero.yaw * 45}deg)`; e.classList.toggle('left', X > MW - 210); SPOTS9.push({ X, Y, reach: 16, say: 'You are here' + (here ? ': ' + here : '') }); }
function paintWorld(g) {
  const w = shown, c9 = cam9 ||= whole9(w), s = c9.s, V = view9 = { a: 0, b: 0, w: MW, h: MH, s, x: c9.x - MW * s / 2, r: c9.r - MH * s / 2, near: w }, P = (x, r) => [(x - V.x) / s, (r - V.r) / s];
  drawLand(g, V, w.col === undefined ? [w] : JOINT, 'small', .985);
  // a little darker, so that the signs stand out; the neighbours much darker
  g.fillStyle = 'rgba(12,8,22,.2)'; g.fillRect(0, 0, MW, MH); const [x0, y0] = P(w.x, w.y), [x1, y1] = P(w.x + w.w, w.y + w.h); g.fillStyle = 'rgba(10,6,18,.62)'; g.beginPath(); g.rect(0, 0, MW, MH); g.rect(x0, y0, x1 - x0, y1 - y0); g.fill('evenodd'); g.strokeStyle = 'rgba(251,238,203,.35)'; g.lineWidth = 2; g.strokeRect(x0, y0, x1 - x0, y1 - y0);
  const told = [], list = w.marks.filter(q => q.k === 'area' || seenAt(w.page, q.x, q.r)).map(q => ({ q, p: P(q.x, q.r) })).filter(({ p }) => p[0] > -20 && p[1] > -20 && p[0] < MW + 20 && p[1] < MH + 20), order = { place: 0, gate: 1, area: 2, stone: 3, relay: 4 }; list.sort((a, b) => order[a.q.k] - order[b.q.k]);
  for (const { q, p } of list) { told.push([p[0], p[1], 15, 15]); SPOTS9.push({ X: p[0], Y: p[1], reach: q.k === 'place' ? 11 : 17, say: wordsOf(w, q), go: met9(w, q) ? q : undefined }); }
  const own = w === worldHere(), at = stoodAt(), me = own ? P(at.x, rowAt(at.x, at.y)) : null; if (me) told.push([me[0] + 50, me[1], 70, 18]);
  const free = (x, y, k) => x - k > 4 && x + k < MW - 4 && y > 16 && y < MH - 16 && !told.some(t => Math.abs(t[0] - x) < t[2] + k && Math.abs(t[1] - y) < t[3] + 13);
  if (names9) { g.font = '600 17px Georgia, serif'; for (const { q, p } of list) if (q.k === 'place') { const k = g.measureText(q.t).width / 2 + 10; for (const [a, b] of [[0, 28], [0, -28], [k + 14, 0], [-k - 14, 0], [k * .6, 48], [-k * .6, -48], [0, 66], [0, -66]]) if (free(p[0] + a, p[1] + b, k)) { told.push([p[0] + a, p[1] + b, k, 14]); plaque(g, q.t, p[0] + a, p[1] + b); break; } } }
  for (const { q, p } of list) pale9(g, w, q, () => SIGN9[q.k](g, p[0], p[1], q, w, 1));
  // the ways to the neighbours stand at the edges
  if (w.col !== undefined) { g.font = '600 18px Georgia, serif'; for (const [i, j, X, Y] of [[-1, 0, 0, MH / 2], [1, 0, MW, MH / 2], [0, -1, MW / 2, 20], [0, 1, MW / 2, MH - 20]]) { const o = JOINT.find(q => q.col === w.col + i && q.row === w.row + j), /* only while that edge is in the picture */ seen = i < 0 ? x0 >= 0 : i ? x1 <= MW : j < 0 ? y0 >= 0 : y1 <= MH; if (!o || !seen) continue; const t = i < 0 ? '\u25c0 ' + o.name : i ? o.name + ' \u25b6' : (j < 0 ? '\u25b2 ' : '\u25bc ') + o.name, k = g.measureText(t).width / 2 + 10, x = clamp(X, k + 8, MW - k - 8); plaque(g, t, x, Y, { back: 'rgba(18,42,58,.94)', edge: '#6cb8d8', ink: '#dff4ff', h: 15 }); SPOTS9.push({ X: x, Y, reach: k, high: 16, say: 'Open the map of ' + o.name, open: o }); } }
  if (me && me[0] > 0 && me[1] > 0 && me[0] < MW && me[1] < MH) markMe(...me);
}
// all worlds: the joined land on top, the worlds below the ground in a row under it
function paintAll(g) {
  view9 = null; const x0 = Math.min(...JOINT.map(w => w.x)), x1 = Math.max(...JOINT.map(w => w.x + w.w)), y0 = Math.min(...JOINT.map(w => w.y)), y1 = Math.max(...JOINT.map(w => w.y + w.h)), top = 6, bh = 566, s = Math.max((x1 - x0) / (MW - 12), (y1 - y0) / bh), lw = (x1 - x0) / s, V = { a: (MW - lw) / 2, b: top, w: lw, h: (y1 - y0) / s, s, x: x0, r: y0 };
  drawLand(g, V, JOINT, 'tiny', .93); const home = worldHere(), known = w => !foggy || visited(w), at = stoodAt();
  const relay9 = w => w.marks.find(m => m.k === 'relay'), ends = w => LINKED.has(w.id) && w !== home;
  const frame = (w, X, Y, W9, H9, words) => { if (relayFrom && !ends(w)) { g.fillStyle = 'rgba(8,6,16,.55)'; g.fillRect(X, Y, W9, H9); } const mine = w === home, hot = hover?.open === w; g.lineWidth = mine ? 4 : 1.5; g.strokeStyle = mine ? '#ffd050' : hot ? '#fff' : 'rgba(251,238,203,.3)'; if (hot) { g.fillStyle = 'rgba(255,240,200,.12)'; g.fillRect(X, Y, W9, H9); } g.strokeRect(X + 1, Y + 1, W9 - 2, H9 - 2); g.font = `600 ${W9 < 300 ? 18 : 19}px Georgia, serif`; plaque(g, titled(w), X + W9 / 2, words, { h: 16, edge: mine ? '#ffd050' : known(w) ? undefined : '#4c4560', ink: known(w) ? undefined : '#a89cb0' }); if (!relayFrom) { const t = tally9(w), none = t[0] === 'n'; g.font = '600 13px "Segoe UI", sans-serif'; plaque(g, t, X + W9 / 2, words + (w.col === undefined ? -27 : 27), { h: 10, edge: none ? '#c8862c' : 'rgba(0,0,0,0)', ink: none ? '#ffc878' : '#d8ccd8' }); } SPOTS9.push({ X: X + W9 / 2, Y: Y + H9 / 2, reach: W9 / 2, high: H9 / 2, ...(relayFrom ? { say: w === home ? 'You are here' : ends(w) ? 'Travel to ' + w.name : 'You are not linked with the Entangler of ' + w.name + ' yet', open: ends(w) ? w : null, dark: !ends(w) } : { say: (known(w) ? '' : 'Not visited yet. ') + 'Click to open the map of ' + w.name, open: w }) }); };
  const sign9 = (w, v) => { if (!relayFrom) for (const q of w.marks) if (q.k === 'area') { const X = v.a + (q.x - v.x) / v.s, Y = v.b + (q.r - v.r) / v.s; pale9(g, w, q, () => SIGN9.area(g, X, Y, q, w, .78)); SPOTS9.push({ X, Y, reach: 13, say: wordsOf(w, q), open: w }); } const m = relay9(w); if (m && (LINKED.has(w.id) || seenAt(w.page, m.x, m.r))) SIGN9.relay(g, v.a + (m.x - v.x) / v.s, v.b + (m.r - v.r) / v.s, m, w, relayFrom && ends(w) ? 1.15 : .8); };
  let me = null; for (const pass of [0, 1]) for (const w of JOINT) { if ((w === home) !== !!pass) continue; const X = V.a + (w.col * 6656 - x0) / s, Y = V.b + (w.oy + 560 - y0) / s, last = !JOINT.some(q => q.col === w.col && q.row === w.row + 1), a = w.col ? X : V.a, b = JOINT.some(q => q.col > w.col) ? V.a + ((w.col + 1) * 6656 - x0) / s : V.a + V.w, H9 = last ? V.b + V.h - Y : 3840 / s; frame(w, a, Y, b - a, H9, Y + 24); }
  for (const w of JOINT) sign9(w, V); if (home?.col !== undefined) me = [V.a + (at.x - x0) / s, V.b + (rowAt(at.x, at.y) - y0) / s];
  const W9 = 286, H9 = W9 * .585, gap = 40, X0 = MW / 2 - (BELOW9.length * (W9 + gap) - gap) / 2 + 70, Y0 = MH - H9 - 6; g.font = 'italic 18px Georgia, serif'; g.fillStyle = '#c8bcc8'; g.fillText('Below the ground', X0 - 110, Y0 + H9 / 2);
  BELOW9.forEach((w, i) => { const X = X0 + i * (W9 + gap), v = { a: X, b: Y0, w: W9, h: H9, s: w.w / W9, x: w.x, r: w.y }; drawLand(g, v, [w], 'tiny', .93); frame(w, X, Y0, W9, H9, Y0 + H9 - 22); sign9(w, v); if (w === home) me = [X + (at.x - w.x) / v.s, Y0 + (rowAt(at.x, at.y) - w.y) / v.s]; });
  if (me) markMe(...me);
}
const visited = w => { const f = fogOf(w.page), a = Math.max(0, Math.floor((w.x - f.x) / FS)), b = Math.floor(w.y / FS); let n = 0; for (let j = b; j < Math.min(f.h, b + w.h / FS); j++) for (let i = a; i < Math.min(f.w, a + w.w / FS); i++) n += f.seen[j * f.w + i]; return n > 60; };
// ---------------------------------------------------------------- the mouse on the large map
const onMapAt = e => { const r = mapC.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * MW, (e.clientY - r.top) / r.height * MH]; }, spotAt = (x, y) => SPOTS9.filter(s => Math.abs(s.X - x) < s.reach && Math.abs(s.Y - y) < (s.high || s.reach)).sort((a, b) => (a.high || 0) - (b.high || 0) || Math.hypot(a.X - x, a.Y - y) - Math.hypot(b.X - x, b.Y - y))[0];
const HELP9 = () => shown ? shown.page === PAGE ? 'Left-click: go there. Mouse wheel: zoom. Right-click: world map' : 'Click a sign to go there. Mouse wheel: zoom. Right-click: world map' : relayFrom ? 'Left-click a bright world to travel there' : 'Left-click a world to open its map';
function tellMap(s, x, y, dark) { const t = $('mapsay'), w = s?.say || (dark ? 'Not explored yet' : ''); $('maptip').textContent = HELP9(); t.textContent = w; t.style.display = w ? 'block' : 'none'; if (w) { t.style.left = clamp(x / MW * 100, 12, 88) + '%'; t.style.top = (y + (y > MH - 80 ? -46 : 24)) / MH * 100 + '%'; } }
function goTo(x, y) { for (let r = 0; r < 700; r += 5) for (let a = 0; a < 24; a++) { const X = x + Math.cos(a / 24 * TAU) * r, Y = y + Math.sin(a / 24 * TAU) * r; if (freeAt(X, Y)) cell(Math.floor(X / CS), Y / CS | 0); if (freeAt(X, Y) && !blocked(X, Y)) { hero.x = X; hero.y = Y; hero.yaw = 4; shots.length = parts.length = 0; openMap(false); return; } } }
// another page has the land of this world: the hero goes there with the same weapons
function travel(w, x, y) { if (w.page === PAGE) return goTo(x, y); keepSeen(); $('load').textContent = 'On the way to ' + w.name + '...'; $('load').style.display = 'grid'; location.href = w.page + '#' + [who, main, off, 'at', `${Math.round(x)},${Math.round(y)}`, '', linksOut()].join('|'); }
// The wheel zooms towards the mouse. One turn further out than the whole world shows all worlds, and turning in on a world there opens it.
// For such a change the wheel must have rested a moment, so that nobody slips through by accident
$('map').addEventListener('wheel', e => {
  e.preventDefault(); const t = performance.now(), rested = t - wheel9 > 280; wheel9 = t; if (!e.deltaY || drag9?.on) return; const [X, Y] = onMapAt(e), d = clamp(e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode ? 100 : 1), -160, 160);
  if (!shown) { const s = !relayFrom && d < 0 && rested && spotAt(X, Y); if (s?.open) openMap(true, s.open); return; }
  const c = aim9 || cam9; if (d > 0 && c.s >= whole9(shown).s - .001) { if (rested) openMap(true, null); return; }
  const s = within9({ ...c, s: c.s * Math.exp(d * .0024) }).s; aim9 = within9({ s, x: c.x + (X - MW / 2) * (c.s - s), r: c.r + (Y - MH / 2) * (c.s - s) }); soon9();
}, { passive: false });
// holding the left button moves the zoomed map; a click is only a click when the mouse stayed in place
mapC.addEventListener('pointerdown', e => { drag9 = null; if (e.button || !shown || !cam9 || cam9.s >= whole9(shown).s - .001) return; const [X, Y] = onMapAt(e); aim9 = null; drag9 = { X, Y, x: cam9.x, r: cam9.r, on: false }; mapC.setPointerCapture(e.pointerId); });
mapC.addEventListener('pointermove', e => { if (!drag9 || !(e.buttons & 1) || !shown) return; const [X, Y] = onMapAt(e); if (!drag9.on && Math.hypot(X - drag9.X, Y - drag9.Y) < 7) return; if (!drag9.on) { drag9.on = true; tellMap(null); } cam9 = within9({ s: cam9.s, x: drag9.x - (X - drag9.X) * cam9.s, r: drag9.r - (Y - drag9.Y) * cam9.s }); mapC.style.cursor = 'grabbing'; soon9(); });
mapC.addEventListener('pointerup', () => { if (drag9?.on) mapC.style.cursor = 'pointer'; else drag9 = null; });
mapC.addEventListener('click', e => {
  if (drag9?.on) { drag9 = null; return; }
  const [X, Y] = onMapAt(e), s = spotAt(X, Y); if (relayFrom) { if (s?.open) relayGo(s.open.id); return; } if (s?.open) return openMap(true, s.open); if (s?.go) return travel(shown, ...(s.go.to || [s.go.x, s.go.y])); if (!view9 || shown.page !== PAGE) return;
  // high land further south hides what is behind it, so the first ground that is met from the south is the one in the picture
  const x = view9.x + X * view9.s, r = view9.r + Y * view9.s; if (!seenAt(PAGE, x, r)) return; for (let y = Math.min(WH - 20, r + 1300); y > r - 200; y -= 4) if (rowAt(x, y) <= r) return goTo(x, y);
});
mapC.addEventListener('contextmenu', e => { e.preventDefault(); if (shown) openMap(true, null); });
mapC.addEventListener('mousemove', e => { if (drag9?.on) { if (e.buttons & 1) return; drag9 = null; } const [X, Y] = onMapAt(e), s = spotAt(X, Y), old = hover; hover = s || null; if (!shown && old?.open !== s?.open) { paintMap(); hover = s || null; } tellMap(s, X, Y, shown && !s && !seenAt(shown.page, view9.x + X * view9.s, view9.r + Y * view9.s)); mapC.style.cursor = s?.open || s?.go || shown?.page === PAGE ? 'pointer' : 'default'; });
mapC.addEventListener('mouseleave', () => tellMap(null));
$('mapall').onclick = e => { openMap(true, shown ? null : worldHere()); e.target.blur(); }; $('mapx').onclick = () => openMap(false); $('mapb').onclick = e => { openMap(!onMap); e.target.blur(); };
$('mapnames').onclick = e => { names9 = !names9; keep9('statistica-names', names9 ? 'on' : 'off'); paintMap(); e.target.blur(); };
const fogWords = () => { $('fogb').textContent = foggy ? 'Fog of war: on' : 'Fog of war: off'; }; $('fogb').onclick = e => { foggy = !foggy; keep9('statistica-fog', foggy ? 'on' : 'off'); fogWords(); lastMini = ''; if (onMap) paintMap(); e.target.blur(); };
// ---------------------------------------------------------------- the round map in the corner
const mini = $('mini'), MR = mini.width / 2, MINIS = 7; let lastMini = '';
const landHere = () => typeof ZONES === 'undefined' ? ATLAS.worlds.filter(w => w.page === PAGE) : JOINT;
function drawMini() {
  const at = stoodAt(), r = rowAt(at.x, at.y), k = [Math.round(at.x / 3), Math.round(r / 3), hero.yaw, seenN, AWAKE.size, LINKED.size, photos.size, [...photos.values()].filter(p => p.complete).length].join(); if (k === lastMini) return; lastMini = k;
  const g = mini.getContext('2d'), V = { a: 0, b: 0, w: MR * 2, h: MR * 2, s: MINIS, x: at.x - MR * MINIS, r: r - MR * MINIS }; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, MR * 2, MR * 2); g.save(); g.beginPath(); g.arc(MR, MR, MR - 7, 0, TAU); g.clip(); g.fillStyle = '#120e1c'; g.fillRect(0, 0, MR * 2, MR * 2); drawLand(g, V, landHere(), 'small'); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const w of landHere()) for (const m of w.marks) { const X = (m.x - V.x) / MINIS, Y = (m.r - V.r) / MINIS; if (m.k !== 'place' && Math.hypot(X - MR, Y - MR) < MR && seenAt(PAGE, m.x, m.r)) SIGN9[m.k](g, X, Y, m, w, .8); } g.restore();
  for (const [w, c] of [[9, '#1c1024'], [5, '#8a6c4c'], [1.5, '#e4c678']]) { g.beginPath(); g.arc(MR, MR, MR - 6, 0, TAU); g.lineWidth = w; g.strokeStyle = c; g.stroke(); } arrow(g, MR, MR, 1);
}
mini.onclick = () => openMap(true);
// ---------------------------------------------------------------- the see-through map over the picture (Tab): the edges of the ground one can walk on, the hero always in the middle
const over = $('over'), OS = 3, OC = 512, plots = new Map(); let overlay = false;
// one square of 512 x 512 as a drawing: every free piece of 16 x 16 sits where it is seen, with a line where it meets a wall
function plot(i, j) {
  const k = i + ',' + j; let p = plots.get(k); if (p) return p; const n = OC / 16, X0 = i * OC, Y0 = j * OC, R = new Float32Array(n * (n + 1)); let lo = 1e9, hi = -1e9, any = false;
  for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) if (freeAt(X0 + a * 16 + 8, Y0 + b * 16 + 8)) { any = true; for (const c of [b, b + 1]) if (!R[c * n + a]) { const r = rowAt(X0 + a * 16 + 8, Y0 + c * 16); R[c * n + a] = r; lo = Math.min(lo, r); hi = Math.max(hi, r); } }
  p = { c: null }; if (any) {
    p.r = lo - 16; p.h = hi - lo + 32; const c = p.c = mk(Math.ceil(OC / OS) + 2, Math.ceil(p.h / OS) + 2), g = c.getContext('2d'); g.scale(1 / OS, 1 / OS);
    for (const line of [false, true]) { g.fillStyle = line ? 'rgba(206,224,255,.95)' : 'rgba(110,140,226,.3)'; for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) { const x = X0 + a * 16 + 8, y = Y0 + b * 16 + 8; if (!freeAt(x, y)) continue; const t = R[b * n + a] - p.r, h = Math.max(4, R[(b + 1) * n + a] - R[b * n + a]), q = a * 16; if (!line) { g.fillRect(q, t, 16, h); continue; } if (!freeAt(x - 16, y)) g.fillRect(q, t, 6, h + 3); if (!freeAt(x + 16, y)) g.fillRect(q + 10, t, 6, h + 3); if (!freeAt(x, y - 16)) g.fillRect(q, t, 16, 6); if (!freeAt(x, y + 16)) g.fillRect(q, t + h - 3, 16, 6); } }
  }
  plots.set(k, p); if (plots.size > 400) plots.delete(plots.keys().next().value); return p;
}
// The ground of the see-through map is put together on a sheet that is a little larger than the picture. It is made anew only after some steps,
// or when new land was seen or drawn; in between it is just moved along
const EDGE = 48, sheetO = mk(over.width + 2 * EDGE, over.height + 2 * EDGE); let sheetAt = null, seenN = 0;
function layGround(x0, r0) {
  const w = sheetO.width, h = sheetO.height, g = sheetO.getContext('2d'), t = performance.now(), l = []; let more = false; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h);
  for (let j = Math.max(0, Math.floor(r0 / OC)); j * OC < r0 + h * OS + 700; j++) for (let i = Math.floor(x0 / OC); i * OC < x0 + w * OS; i++) if (j * OC < WH) l.push([i, j, Math.hypot(i * OC + OC / 2 - x0 - w * OS / 2, j * OC + OC / 2 - r0 - h * OS / 2)]);
  // new squares come a few at a time, the nearest first, so that the game keeps running smoothly
  for (const [i, j] of l.sort((a, b) => a[2] - b[2])) { if (!plots.has(i + ',' + j) && performance.now() - t > 4) { more = true; continue; } const p = plot(i, j); if (p.c) g.drawImage(p.c, (i * OC - x0) / OS, (p.r - r0) / OS); }
  if (foggy) { const f = fogOf(PAGE); g.globalCompositeOperation = 'destination-out'; g.imageSmoothingEnabled = true; g.drawImage(f.c, (f.x - x0) / OS, -r0 / OS, f.w * FS / OS, f.h * FS / OS); }
  sheetAt = { x0, r0, more, seenN, foggy };
}
let lastOver = '';
function drawOver() {
  const w = over.width, h = over.height, at = stoodAt(), r = rowAt(at.x, at.y), x0 = at.x - w / 2 * OS, r0 = r - h / 2 * OS, q = sheetAt;
  const stale = !q || q.more || q.seenN !== seenN || q.foggy !== foggy || Math.abs(q.x0 + EDGE * OS - x0) > EDGE * OS || Math.abs(q.r0 + EDGE * OS - r0) > EDGE * OS, k = [Math.round(x0), Math.round(r0), hero.yaw, AWAKE.size, LINKED.size].join(); if (!stale && k === lastOver) return; lastOver = k; if (stale) layGround(x0 - EDGE * OS, r0 - EDGE * OS);
  const g = over.getContext('2d'); g.clearRect(0, 0, w, h); g.drawImage(sheetO, (sheetAt.x0 - x0) / OS, (sheetAt.r0 - r0) / OS); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const o of landHere()) for (const m of o.marks) { const X = (m.x - x0) / OS, Y = (m.r - r0) / OS; if (m.k !== 'place' && X > -20 && Y > -20 && X < w + 20 && Y < h + 20 && seenAt(PAGE, m.x, m.r)) SIGN9[m.k](g, X, Y, m, o, .9); } arrow(g, w / 2, h / 2, 1.1);
}
function switchOver(on = !overlay) { overlay = on; over.style.display = on ? 'block' : 'none'; lastOver = lastMini = ''; $('overb').setAttribute('aria-pressed', on); }
$('overb').onclick = e => { switchOver(); e.target.blur(); };
// called once per picture
function mapsLive() { if (!ATLAS.worlds.length) return; if (!(frameNo % 6)) look(); mini.style.display = overlay || onMap ? 'none' : 'block'; if (onMap) return; if (overlay) drawOver(); else if (!(frameNo % 3)) drawMini(); }
fogWords();
