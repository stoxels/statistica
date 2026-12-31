const $ = id => document.getElementById(id), KIND = { sword: 'Swords', dagger: 'Daggers', axe: 'Axes', mace: 'Maces', greatsword: 'Greatswords', greatmaul: 'Great mauls', wand: 'Wands', sceptre: 'Sceptres', staff: 'Staffs', bow: 'Bows', shield: 'Shields', arcane: 'Off-hand items' };
const got = new Map(), asked = new Set(), queue = [], pool = [], cards = {}, Z = 1.84, two = t => /^great|staff|bow/.test(t); let yaw = 7, main = 'sword3', off = 'shield4', act = null, auto = true, walk = false, slow = 1, fly = [], last = null, wait = 0;
// one piece on its own for its card
const drawPiece = id => { const q = GEAR.get(id), z = { sword: 2.1, dagger: 3, axe: 2.5, mace: 2.4, greatsword: 1.45, greatmaul: 1.65, wand: 3, sceptre: 2.6, staff: 1.4, bow: 1.8, shield: 3, arcane: 3 }[q.type], mid = { shield: 0, bow: 0, arcane: /lantern|charm/i.test(q.name) ? -4 : 5, staff: 4 }[q.type] ?? q.len * .45 - 1; return render(76, 84, 38, 42 + mid * z, q.make(), { yaw: 0, pitch: .05, zoom: z, line: 2.4 }); };
const url = URL.createObjectURL(new Blob([$('land').textContent, `\nconst drawPiece = ${drawPiece};\nonmessage = e => { const a = e.data, r = a.length === 1 ? drawPiece(a[0]) : drawPose(...a, ${Z}); postMessage([a.join(), r], [r.px.buffer, r.em.buffer]); };`], { type: 'text/javascript' }));
for (let i = 0; i < Math.min(6, Math.max(1, (navigator.hardwareConcurrency || 4) - 1)); i++) { const w = new Worker(url); w.onmessage = e => { const [k, s] = e.data; got.set(k, s); w.busy = 0; if (cards[k]) paint(cards[k], s); feed(); }; pool.push(w); }
function feed() { for (const w of pool) if (!w.busy && queue.length) { w.busy = 1; w.postMessage(queue.shift()); } }
function ask(a, front) { const k = a.join(); if (!asked.has(k)) { asked.add(k); queue[front ? 'unshift' : 'push'](a); } }
const paint = (cv, s) => cv.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(s.px.buffer), s.w, s.h), 0, 0);
const kind = () => `${$('cls').value}|${main}|${off}`;
function want() { const k = kind(), l = []; for (let i = 0; i < 6; i++) l.push([k, yaw, 0, 0, i + 1]); l.push([k, yaw, 0, 0, 0]); if (walk) for (let f = 0; f < 8; f++) l.push([k, yaw, f, 1, 0]); for (const a of l) ask(a, true); feed(); }
function gear(id) {
  const t = id.replace(/\d+$/, ''); if (t === 'shield' || t === 'arcane') { off = off === id ? '' : id; if (off && two(main.replace(/\d+$/, ''))) main = 'sword3'; } else { main = id; if (two(t)) off = ''; }
  for (const c of document.querySelectorAll('.card')) c.setAttribute('aria-pressed', c.dataset.id === main || c.dataset.id === off); change();
}
function change() { const a = GEAR.get(main).name, b = off && GEAR.get(off).name; $('has').textContent = b ? `${a} and ${b.toLowerCase()}` : a; $('world').href = 'index.html#' + kind(); act = null; fly = []; wait = .3; want(); }
function attack() { if (!act) act = { t: 0, a: ATTACK[GEAR.get(main).type], done: false }; }
for (const t in KIND) {
  const s = document.createElement('section'), h = document.createElement('h2'), r = document.createElement('div'), a = document.createElement('a'); s.id = t; h.textContent = KIND[t]; r.className = 'row'; s.append(h, r); $('list').append(s); a.href = '#' + t; a.textContent = KIND[t]; $('names').append(a);
  GEAR.list[t].forEach((q, i) => { const id = t + i, b = document.createElement('button'), cv = document.createElement('canvas'), im = document.createElement('img'), n = document.createElement('span'); b.className = 'card'; b.dataset.id = id; cv.width = 76; cv.height = 84; im.src = ORIG[id]; im.alt = 'original picture'; n.textContent = q.name; b.append(cv, im, n); b.onclick = () => { gear(id); $('try').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); b.blur(); }; r.append(b); cards[id] = cv; ask([id]); });
}
const heroes = Object.keys(HEROES).filter(k => !HEROES[k].base && SETS[k]); for (const k of heroes) $('who').append(new Option(HEROES[k].name, k));
const classes = () => { const w = $('who').value; $('cls').replaceChildren(new Option('No class', w), ...Object.keys(HEROES).filter(k => HEROES[k].base === w).map(k => new Option(HEROES[k].name, k))); };
classes(); $('who').onchange = e => { classes(); change(); e.target.blur(); }; $('cls').onchange = e => { change(); e.target.blur(); };
const cv = $('stage'), cx = cv.getContext('2d'), buf = document.createElement('canvas'); let ph = 0, t0 = performance.now();
const stamp = (s, x, y) => { buf.width = s.w; buf.height = s.h; paint(buf, s); cx.drawImage(buf, Math.round(x), Math.round(y)); };
function frame(t1) {
  const dt = Math.min(.05, (t1 - t0) / 1000) * slow; t0 = t1; ph += dt * 11; const k = kind(), a = yaw / 8 * TAU, W = GEAR.get(main); let step = 0;
  if (auto && !act && (wait -= dt) < 0) attack();
  // the attack only starts once all its pictures are there
  if (act && act.t === 0 && ![1, 2, 3, 4, 5, 6].every(i => got.has([k, yaw, 0, 0, i].join()))) step = 0;
  else if (act) { act.t += dt * 1000; let q = act.t, i = 0; while (i < 6 && q > act.a.ms[i]) q -= act.a.ms[i++]; if (i === 6) { act = null; wait = .45; } else { step = i + 1; if (i >= act.a.hit && !act.done) { act.done = true; if (act.a.shoot) fly.push({ d: 44, a: yaw, arrow: act.a.shoot === 'arrow', c: GEAR.glowOf(W) || HEROES[$('who').value].magic }); } } }
  const s = got.get([k, yaw, walk && !step ? Math.floor(ph / TAU * 8) & 7 : 0, walk && !step ? 1 : 0, step].join()) || got.get([k, yaw, 0, 0, 0].join()) || last; if (s) last = s;
  cx.fillStyle = '#6d6462'; cx.fillRect(0, 0, 408, 272); cx.fillStyle = '#5d5553'; cx.beginPath(); cx.ellipse(204, 206, 46, 19, 0, 0, TAU); cx.fill(); if (s) stamp(s, 204 - 136, 206 - 200);
  for (const f of fly) { f.d += dt * (f.arrow ? 460 : 300); const b = f.a / 8 * TAU, x = 204 + Math.sin(b) * f.d, y = 206 + Math.cos(b) * f.d * .42; if (f.arrow) { const n = ['arrow:' + (W.spark || ''), f.a, 0, 0, 0]; ask(n, true); feed(); const q = got.get(n.join()); if (q) stamp(q, x - q.w / 2, y - q.h * .78); } else { const h = '#' + [0, 8, 16].map(i => (f.c[1] >> i & 255).toString(16).padStart(2, '0')).join(''); cx.fillStyle = h; for (const [r, o] of [[7, 0], [5, 9], [3, 17]]) { cx.beginPath(); cx.arc(Math.round(x - Math.sin(b) * o), Math.round(y - 52 - Math.cos(b) * o * .42), r, 0, TAU); cx.fill(); } cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(Math.round(x), Math.round(y - 52), 3.4, 0, TAU); cx.fill(); } }
  fly = fly.filter(f => f.d < 330); requestAnimationFrame(frame);
}
const turn = d => { yaw = (yaw + d + 8) % 8; act = null; wait = .25; want(); }, flip = (id, f) => $(id).onclick = e => { e.target.setAttribute('aria-pressed', f()); e.target.blur(); };
$('left').onclick = () => turn(1); $('right').onclick = () => turn(-1); $('hit').onclick = attack; $('bare').onclick = () => { if (off) gear(off); };
flip('auto', () => auto = !auto); flip('walk', () => { walk = !walk; want(); return walk; }); flip('slow', () => { slow = slow === 1 ? .25 : 1; return slow < 1; });
addEventListener('keydown', e => { if (e.target.tagName === 'SELECT') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); attack(); } if (e.key === 'ArrowLeft') turn(-1); if (e.key === 'ArrowRight') turn(1); });
gear('sword3'); requestAnimationFrame(frame);
