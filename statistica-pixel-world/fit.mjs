// Measures how much room each boss needs (all directions and steps) and stores the picture sizes in src/boss-sizes.json. Run: node fit.mjs [names], then node build.mjs
import fs from 'node:fs'; import vm from 'node:vm'; import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
const s = fs.readFileSync(new URL('monsters.html', import.meta.url), 'utf8'), a = s.indexOf('<script id="land">') + 18, get = () => vm.runInNewContext(s.slice(a, s.indexOf('</script>', a)) + ';({MON,render,TAU})', { console });
const file = new URL('src/boss-sizes.json', import.meta.url), W = 140, H = 136, AX = 70, AY = 102;
if (isMainThread) {
  const { MON } = get(), only = process.argv.slice(2), list = Object.keys(MON.LIST).filter(k => MON.LIST[k].auto && (!only.length || only.includes(k))), out = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {}; let left = 8;
  for (let i = 0; i < 8; i++) new Worker(new URL(import.meta.url), { workerData: list.filter((_, j) => j % 8 === i) }).on('message', ([k, v, e]) => { if (e) console.log(k, e); else out[k] = v; }).on('exit', () => { if (!--left) { fs.writeFileSync(file, JSON.stringify(out)); console.log('measured', list.length); } });
} else {
  const { MON, render, TAU } = get();
  for (const k of workerData) try {
    let x0 = W, x1 = 0, y0 = H, y1 = 0; for (let y = 0; y < 8; y++) for (let f = 0; f < 8; f++) { const r = render(W, H, AX, AY, MON.LIST[k][1](f / 8 * TAU, 0), { yaw: y / 8 * TAU, pitch: .42, zoom: 1, line: 3 }); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (r.px[j * W + i]) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; } }
    const big = x0 < 1 || y0 < 1 || x1 > W - 2 || y1 > H - 2; if (big) console.log(k, 'larger than the measuring area'); const e = n => n + (n & 1); parentPort.postMessage([k, [e(x1 - x0 + 7), e(y1 - y0 + 7), AX - x0 + 3, AY - y0 + 3]]);
  } catch (e) { parentPort.postMessage([k, 0, e.message + ' ' + (e.stack.split('\n')[1] || '')]); }
}
