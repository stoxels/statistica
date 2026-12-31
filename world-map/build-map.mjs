// Photographs every world for world-map.html. "node build-map.mjs" takes all worlds, "node build-map.mjs delta den" only those, "node build-map.mjs list" only the list of worlds.
// Run it again after a world was changed or added (first build the world itself with statistica-pixel-world/build.mjs).
// It opens the finished world page in a hidden Firefox, draws it piece by piece without the hero, and writes
//   pictures/<id>-<column>-<row>.webp (full size), pictures/<id>-small.webp (a quarter), data/<id>.js (places, things, how the picture maps to the land)
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import http from 'node:http'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), worlds = path.join(here, '../statistica-pixel-world'), build = fs.readFileSync(path.join(worlds, 'build.mjs'), 'utf8');
const LIST = [...build.matchAll(/\{ page: '([^']+)', id: '([^']+)',(?: col: (\d+),)?(?: row: (\d+),)? name: (?:'((?:[^'\\]|\\.)+)'|"([^"]+)")/g)].map((m, i) => ({ page: m[1], id: m[2], ...(m[3] ? { col: +m[3], row: +(m[4] ?? 2) } : {}), name: (m[5] || m[6]).replace(/\\/g, ''), nr: i, start: JSON.parse(/start: (\[\d+, \d+\])/.exec(build.slice(m.index))[1]) }));
// rows of the joined land are 3840 apart; oy: where the row of a zone begins in the page
const TOPROW = Math.min(...LIST.filter(w => w.col !== undefined).map(w => w.row)); for (const w of LIST) if (w.col !== undefined) w.oy = (w.row - TOPROW) * 3840;
const ENEMIES = false; // true: monsters and bosses are in the pictures and in the lists again
const only = process.argv.slice(2), todo = only[0] === 'list' ? [] : LIST.filter(w => !only.length || only.includes(w.id)); if (!todo.length && only[0] !== 'list') throw new Error('no such world; there are: ' + LIST.map(w => w.id).join(' '));
for (const d of ['pictures', 'data']) fs.mkdirSync(path.join(here, d), { recursive: true });
const swap = (t, a, b) => { if (t.split(a).length !== 2) throw new Error('world page changed: ' + a); return t.replace(a, () => b); };
// the small changes for the photo: fixed camera, no hero, no dark corners, a sky that fits together at the seams
// zones of the joined land (col) are photographed one by one from the same page: OX is where the zone begins, PW how wide it is
function prepare(html, port, col, oy = 0) {
  html = swap(html, 'camX = Math.round(clamp(hero.x - W / 2, leftEdge(), rightEdge())) + quakeX();', 'camX = SHOT[0];'); html = swap(html, 'camY = Math.round(clamp(hy0 - H / 2 - 28, topEdge(), bottomEdge())) + quakeY(); around(); const MV = mover();', 'camY = SHOT[1]; around(); const MV = mover();');
  html = swap(html, 'castShadow(dyn, hs, hero.x, hy0, W, H, camX, camY); const live = [{ y: hero.y, f: () => sore > 0 && Math.sin(sore * 38) > .2 || blit(hs, hero.x, hero.y, 0, 245) }];', 'const live = [];'); html = swap(html, 'lx.drawImage(vig, 0, 0); ', '');
  html = swap(html, 'e.x > camX - 80 - FARSIDE && e.x < camX + W + 80 + FARSIDE && e.y > camY - 60 - FARLOW && e.y < camY + H + FARUP', 'e.x > camX - 420 && e.x < camX + W + 420 && e.y > camY - 60 - FARLOW && e.y < camY + H + Math.max(560, FARUP)');
  html = swap(html, '(camX - 130 - FARSIDE) / CS', '(camX - 430) / CS'); html = swap(html, '(camX + W + 130 + FARSIDE) / CS', '(camX + W + 430) / CS'); html = swap(html, '(camY + H + FARUP) / CS', '(camY + H + Math.max(560, FARUP)) / CS');
  html = swap(html, "for (const k of new Set(mobs.map(m => m.k + ',' + (m.size || 0)))) for (let f = 0; f < 8; f++) for (let y = 0; y < 8; y++) { const [n, z] = k.split(','); askPose([n, y, f, 0, +z]); }", ''); html = swap(html, "askPose(a, true);\n  for (let f = 0; f < STEPS[2]; f++)", "askPose(a, true); LATE++;\n  for (let f = 0; f < 8; f++)");
  if (!ENEMIES) html = swap(html, 'mobs = here9.flatMap(q => q.m).concat(areaMobs());', 'mobs = [];');
  for (let i = -1; (i = html.indexOf('function sky() {', i + 1)) > 0;) { const j = html.indexOf('\n}', i); html = html.slice(0, i) + html.slice(i, j).replace(/camX \* (\([^)]*\)|\.\d+)/g, 'camX').replace(/skyN\+\+ % \d+/, '0') + html.slice(j); }
  html = swap(html, '(function loop(now) {', 'addEventListener("load", () => photo()); (function loop(now) { return;');
  html = html.replace('<head>', `<head><script>const SHOT = [0, 560], ZONE9 = ${col ?? -1}, OY = ${oy}, ENEMIES = ${ENEMIES}, HOME9 = 'http://127.0.0.1:${port}/'; let LATE = 0; const send9 = (n, b) => fetch(HOME9 + n, { method: 'POST', mode: 'no-cors', body: b }); onerror = (m, u, l) => send9('error', m + ' line ' + l); onunhandledrejection = e => send9('error', String(e.reason) + ' ' + e.reason?.stack);</script>`);
  return html.replace('</body>', `<script>${photo}</script></body>`);
}
const photo = String.raw`
async function photo() {
  // zones are furnished on demand: here the photographed one and its neighbours, all at once
  const everyZone = () => { if (typeof ZT !== 'undefined' && ZONE9 >= 0) for (const z of ZT) if (Math.abs(z.ox - ZONE9 * ZW) <= ZW && Math.abs(z.oy - OY) <= ZH) ready(z); };
  await new Promise(r => setTimeout(r, 50));
  const S = k => new Promise(r => setTimeout(r, k)), /* at the ends of the land the sea (MX wide) is in the picture too */ first9 = ZONE9 === 0 ? MX : 0, top = OY + 560, high = ZONE9 >= 0 && OY >= (ROWS - 1) * ZH ? 4736 : 3864, OX = ZONE9 < 0 ? 0 : ZONE9 * ZW - first9, PW = ZONE9 < 0 ? WW : ZW + first9 + (ZONE9 === COLS - 1 ? MX : 0), big = mk(PW, high), g = big.getContext('2d'), D = 16, dw = Math.ceil(PW / D), dh = Math.ceil(high / D), dep = new Uint16Array(dw * dh); target = 'day'; mood = structuredClone(TIME.day); hero.y = OY + 2600;
  for (let i = 0; i < 30; i++) update(.05); parts.length = 0; T = 20.3; const xs = [], ys = []; const lit = (x, y = 2040) => { const h = hero.x, v = hero.y; hero.x = OX + x + 128; hero.y = top + y; const m = structuredClone(TIME.day); hero.x = h; hero.y = v; return m; }; for (let x = 0; x < PW;) { xs.push(x); x += JSON.stringify(lit(x)) === JSON.stringify(lit(x + 512)) ? 512 : 128; } xs.push(PW); for (let y = 0; y < high;) { ys.push(y); y += JSON.stringify(lit(3300, y)) === JSON.stringify(lit(3300, y + 256)) ? 256 : 64; } ys.push(high);
  for (let Q = 0; Q < high; Q += 256) for (let n9 = 0; n9 < xs.length - 1; n9++) for (const [i9, Y] of ys.entries()) if (Y >= Q && Y < Math.min(Q + 256, high)) { // strips with their own light share one camera position
    const X = xs[n9]; mood = lit(X, Y + 32); SHOT[0] = clamp(OX + X - 128, -MX, WW + MX - W); SHOT[1] = clamp(top + Q - 88, top, top + high - H); hero.x = OX + (X < 3300 ? 6500 : 100); frameNo++;
    everyZone(); while (typeof ZT !== 'undefined' && pool.length && ZT.some(z => z.PICS.some(p => !p.skip && !p.done))) { feed(); await S(10); }
    for (let n = 0; n < 400; n++) { camX = SHOT[0]; camY = SHOT[1]; LATE = 0; if (wish()) { await S(15); continue; } draw(); if (!LATE) break; feed(); await S(15); }
    const w = xs[n9 + 1] - X, h = Math.min(ys[i9 + 1], high) - Y; g.drawImage(lo, OX + X - SHOT[0], top + Y - SHOT[1], w, h, X, Y, w, h);
    for (let b = Math.ceil(Y / D); b * D < Y + h; b++) for (let a = Math.ceil(X / D); a * D < X + w; a++) dep[b * dw + a] = Math.max(0, wD[(b * D + top - SHOT[1]) * W + OX + a * D - SHOT[0]] - OY);
  }
  const blob = c => new Promise(r => c.toBlob(r, 'image/webp', .9)), TW = 1100, TH = 966; for (let j = 0; j * TH < high; j++) for (let i = 0; i * TW < PW; i++) { const c = mk(TW, TH); c.getContext('2d').drawImage(big, -i * TW, -j * TH); await send9('pic?' + i + '-' + j, await blob(c)); }
  const half = mk(PW / 2, high / 2), s = mk(PW / 4, high / 4); half.getContext('2d').drawImage(big, 0, 0, PW / 2, high / 2); s.getContext('2d').drawImage(half, 0, 0, PW / 4, high / 4); await send9('pic?small', await blob(s));
  everyZone(); const name = new Map(Object.entries(SPR).map(([k, v]) => [v, ZONE9 < 0 ? k : k.slice(k.indexOf(' ') + 1)])), row = (x, y) => Math.round(y - yOf(x, y)) - top, mine = (x, y) => x >= OX && x < OX + PW && row(x, y) >= 0 && row(x, y) < high, things = [], mobs9 = []; for (let j = 0; j < Math.ceil(WH / CS); j++) for (let i = OX / CS; i < Math.min(HX + LX, (OX + PW) / CS); i++) { const c = cell(i, j); for (const e of c.e) { const k = name.get(e.s); if (k && mine(e.x, e.y)) things.push([k, e.x - OX, e.y - OY, Math.round(e.y - e.z) - top, e.say || 0]); } if (ENEMIES) for (const m of c.m) mobs9.push([m.k, Math.round(m.hx) - OX, Math.round(m.hy) - OY, row(m.hx, m.hy)]); }
  const boss = [], bytes = new Uint8Array(dep.buffer); let bin = ''; for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
  await send9('data', JSON.stringify({ w: PW, h: high, dx: -first9, top: top - OY, tw: TW, th: TH, places: PLACES.filter(p => mine(p[1], p[2])).map(p => [p[0], p[1] - OX, p[2] - OY, p[3], row(p[1], p[2])]), stones: stones.filter(s => mine(s[1], s[2])).map(([n, x, y]) => [n, x - OX, y - OY, row(x, y)]), bosses: boss, gates: GATES.filter(q => mine(q.x, q.y)).map(q => [q.page, q.x - OX, q.y - OY, row(q.x, q.y), q.key || '']), things, mobs: mobs9.filter(m => !m[0].startsWith('boss_')), step: D, dw, dep: btoa(bin) })); send9('done', 'x');
}`;
async function shoot(w) {
  const t0 = Date.now(), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'stoxmap-')); let fox, size = 0, end;
  const over = new Promise((ok, bad) => { end = { ok, bad }; });
  const srv = http.createServer((q, r) => { const l = []; q.on('data', d => l.push(d)); q.on('end', () => { r.end('x'); const b = Buffer.concat(l), u = q.url.slice(1); if (q.method !== 'POST') return;
    if (u === 'error') end.bad(new Error(w.id + ': ' + b)); else if (u.startsWith('pic?')) { size += b.length; fs.writeFileSync(path.join(here, 'pictures', `${w.id}-${u.slice(4)}.webp`), b); }
    else if (u === 'data') { size += b.length; fs.writeFileSync(path.join(here, 'data', w.id + '.js'), `(window.WORLD_DATA ||= {})[${JSON.stringify(w.id)}] = ${b};\n`); } else if (u === 'done') end.ok(); }); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const file = path.join(dir, 'page.html'); fs.writeFileSync(file, prepare(fs.readFileSync(path.join(worlds, w.page), 'utf8'), srv.address().port, w.col, w.oy));
  fox = spawn('C:/Program Files/Mozilla Firefox/firefox.exe', ['--headless', '--no-remote', '--profile', dir, '--window-size=1300,1000', 'file:///' + file.replace(/\\/g, '/')], { stdio: 'ignore' });
  fox.on('exit', c => end.bad(new Error(w.id + ': Firefox closed by itself, code ' + c)));
  const late = setTimeout(() => end.bad(new Error(w.id + ': took too long')), 900000);
  try { await over; console.log(w.name, (size / 1e6).toFixed(1), 'MB', ((Date.now() - t0) / 1000).toFixed(0), 's'); } finally { clearTimeout(late); const gone = new Promise(r => fox.exitCode !== null || fox.signalCode !== null ? r() : fox.on('exit', r)); fox.kill(); await gone; srv.close(); srv.closeAllConnections?.(); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch {} }
}
for (const w of todo) await shoot(w);
// the list of worlds, with the day of the pictures; the page puts them in reading order
fs.writeFileSync(path.join(here, 'data/worlds.js'), `window.WORLDS = ${JSON.stringify(LIST.filter(w => fs.existsSync(path.join(here, 'data', w.id + '.js'))).map(w => ({ ...w, taken: Math.round(fs.statSync(path.join(here, 'data', w.id + '.js')).mtimeMs) })))};\n`);
process.exit(0);
