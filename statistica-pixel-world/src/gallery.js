const $ = id => document.getElementById(id), Z = 2, got = new Map(), asked = new Set(), queue = [], pool = [], cards = []; let yaw = 1, spin = false, walk = true;
const url = URL.createObjectURL(new Blob([$('land').textContent, '\nonmessage = e => { const [k, y, f] = e.data, r = drawMonster(k, y, f, 2); postMessage([e.data.join(), r], [r.px.buffer, r.em.buffer]); };'], { type: 'text/javascript' }));
for (let i = 0; i < Math.min(6, Math.max(1, (navigator.hardwareConcurrency || 4) - 1)); i++) { const w = new Worker(url); w.onmessage = e => { got.set(e.data[0], e.data[1]); w.busy = 0; feed(); }; pool.push(w); }
function feed() { for (const w of pool) if (!w.busy && queue.length) { w.busy = 1; w.postMessage(queue.shift()); } }
function ask(k, y, f) { const n = [k, y, f].join(); if (!asked.has(n)) { asked.add(n); queue.push([k, y, f]); } }
const see = new IntersectionObserver(es => { for (const e of es) e.target.on = e.isIntersecting; }, { rootMargin: '300px' });
// a monster gets a row of its own with all its looks; the bosses have one look each and share one section
const section = (id, name) => { const s = document.createElement('section'), h = document.createElement('h2'), r = document.createElement('div'); h.textContent = name; r.className = 'row'; s.id = id; s.append(h, r); $('list').append(s); return r; };
const link = (nav, id, name) => { const a = document.createElement('a'); a.href = '#' + id; a.textContent = name; $(nav).append(a); };
// the monsters of the regions come first, one row for each world
const NEW = new Set(); for (const r of REGIONS) { const row = section('world-' + r.id, r.name); row.classList.add('new'); link('rnames', 'world-' + r.id, r.name.replace('World ', '')); for (const k in r.mon) { const [name, , w, hh] = MON.LIST[k], c = document.createElement('div'), cv = document.createElement('canvas'), h = document.createElement('h3'), p = document.createElement('p'); NEW.add(k); c.className = 'card new'; c.id = k; cv.width = w * Z; cv.height = hh * Z; cv.style.width = w * 2.2 + 'px'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', name); h.textContent = name; p.textContent = r.mon[k]; c.append(h, cv, p); row.append(c); see.observe(c); cards.push({ k: k + 0, c, cv, last: '' }); } }
let bossRow;
for (const k in MON.LIST) { if (NEW.has(k)) continue;
  const [name, , w, hh, , , , , , looks = 3] = MON.LIST[k], boss = k.startsWith('boss_'); if (boss && !bossRow) bossRow = section('bosses', 'Bosses'); const r = boss ? bossRow : section(k, name); link(boss ? 'bnames' : 'names', k, name);
  for (let v = 0; v < looks; v++) { const c = document.createElement('div'), cv = document.createElement('canvas'), im = document.createElement('img'); c.className = 'card'; cv.width = w * Z; cv.height = hh * Z; im.src = ORIG[k + v]; im.alt = name + ', original picture ' + (v + 1); if (boss) { const h = document.createElement('h3'); h.textContent = name; c.id = k; c.classList.add('boss'); c.append(h); } c.append(cv, im); r.append(c); see.observe(c); cards.push({ k: k + v, c, cv, last: '' }); }
}
function show(fr) {
  for (const q of cards) if (q.c.on) {
    ask(q.k, yaw, fr); if (walk) for (let f = 0; f < 8; f++) ask(q.k, yaw, f); const n = [q.k, yaw, fr].join(), s = got.get(n); if (!s || q.last === n) continue; q.last = n;
    q.cv.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(s.px.buffer), s.w, s.h), 0, 0);
  } feed();
}
let n = 0; setInterval(() => { n++; if (spin && n % 8 === 0) yaw = (yaw + 1) % 8; show(walk ? n % 8 : 0); }, 110);
$('left').onclick = () => yaw = (yaw + 1) % 8; $('right').onclick = () => yaw = (yaw + 7) % 8; $('spin').onclick = e => { spin = !spin; e.target.setAttribute('aria-pressed', spin); }; $('walk').onclick = e => { walk = !walk; e.target.setAttribute('aria-pressed', walk); };
