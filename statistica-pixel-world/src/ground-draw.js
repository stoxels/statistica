// ================================================================ Shared by all worlds: turning the land into pictures
const yOf = (x, y) => heightAt(Math.round(x), Math.round(y));
let out = { c: 0, e: 0 }; // paint() says here whether a spot glows
let chalkHere = NONE;
const chalkAt = (x, y) => { for (const c of chalkHere) { const i = x - c.x, j = y - c.y; if (i >= 0 && j >= 0 && i < c.w && j < c.h && c.b[j * c.w + i]) return true; } return false; };
// ---------------------------------------------------------------- drawing one square of the screen-flat land
// Rows go up the screen, so high land from further south covers what is behind it.
function drawChunk(cx, cy) {
  const X0 = cx * CS, R0 = cy * CS, R1 = R0 + CS, N = CS * CS, g = new Uint32Array(N), d = new Uint16Array(N), l = new Uint8Array(N), sh = new Uint8Array(N); if (R1 < TOP - 200) return { g, d, l, sh };
  const ya = Math.max(TOP, R0 - 72 - (typeof sunk === 'function' ? sunk(X0, R0) : 0)), yb = R1 + tallest(X0, R0), sw = CS + 4, H = new Float32Array(sw * (yb - ya + 4)), M = new Uint16Array(H.length);
  for (let y = ya - 2; y < yb + 2; y++) for (let i = 0; i < sw; i++) { const q = (y - ya + 2) * sw + i; H[q] = heightAt(X0 - 2 + i, y); M[q] = heightAt.m; }
  // sunlight comes from the left and a little from behind
  const xs = X0 - 224, ys = ya - 74, w2 = 240, h2 = (yb - ys >> 1) + 1, L = new Float32Array(w2 * h2), dark = new Uint8Array(w2 * h2);
  for (let j = 0; j < h2; j++) for (let i = 0; i < w2; i++) { const x = xs + i * 2, y = ys + j * 2; L[j * w2 + i] = y < TOP ? 0 : x >= X0 && y >= ya ? H[(y - ya + 2) * sw + x - X0 + 2] : heightAt(x, y); }
  for (let j = 37; j < h2; j++) for (let i = 112; i < w2; i++) { const h = L[j * w2 + i]; for (let k = 3; k < 230; k += k < 40 ? 4 : 9) { const a = i - Math.round(k * .475), b = j - Math.round(k * .15); if (a < 0 || b < 0) break; if (L[b * w2 + a] > h + 2 + k * .85) { dark[j * w2 + i] = 1; break; } } }
  chalkHere = STAMPS.filter(c => c.x < X0 + CS && c.x + c.w > X0 && c.y < yb && c.y + c.h > ya);
  for (let i = 0; i < CS; i++) {
    let low = R1, lowU = 1e9; const x = X0 + i;
    for (let y = yb - 1; y >= ya; y--) {
      const q = (y - ya + 2) * sw + i + 2, h = H[q], tu = y - Math.round(h); if (tu >= lowU) continue; const slope = lowU > 1e8 ? 1 : lowU - tu, top = Math.max(R0, tu); lowU = tu; if (top >= low) continue;
      const m = M[q], dx = (H[q + 2] - H[q - 2]) / 4, dy = (H[q + 2 * sw] - H[q - 2 * sw]) / 4, dk = dark[(y - ys >> 1) * w2 + (x - xs >> 1)];
      for (let r = low - 1; r >= top; r--) { const o = (r - R0) * CS + i; g[o] = paint(x, y, r, slope > 5 && r > tu, slope, h, m, dx, dy); l[o] = MOVES.has(m) ? 3 : out.e; d[o] = out.d || y; sh[o] = dk; }
      low = top;
    }
  }
  return { g, d, l, sh };
}
let STAMPS = [];
// the overview map: every 6th point of the land, from column a to b. In the joined land each zone has a map of its own
const MAPT = 560;
function mapBox(n) {
  if (typeof ZONES === 'undefined') { const s = (WW + 2 * MX) / 1100; return { x: -MX, y: MAPT, s, h: Math.ceil((WH - MAPT) / s) }; }
  if (n < 0) { const s = (WW + 900) / 1100, y = 600; return { x: -450, y, s, h: Math.min(720, Math.ceil((WH - y) / s)) }; } // -1 = all worlds together
  const z = ZONES[n], y = z.oy + (z.north ? 700 : 560), s = (ZW + 500) / 1100, end = z.south ? z.oy + ZH + 900 : Math.min(WH, z.oy + ZH + 1100); return { x: z.ox - 460, y, s, h: Math.min(720, Math.ceil((end - y) / s)), mine: (x, y) => { const o = owner(x, y); return o < 0 || o === n; } };
}
function drawMap([n, a], b) {
  const { x: X0, y: Y0, s, h } = mapBox(n), w = b - a, g = new Uint32Array(w * h), d = new Uint16Array(w * h), yb = Math.min(WH + 60, Math.round(Y0 + h * s + 900)); chalkHere = NONE;
  for (let i = 0; i < w; i++) { let low = h; const x = Math.round((a + i) * s + X0), col = []; for (let y = yb; y >= Math.max(TOP, Y0 - 60); y -= 6) col.push(heightAt(x, y), heightAt.m, y); for (let k = 0; k < col.length; k += 3) { const hh = col[k], y = col[k + 2], top = Math.max(0, Math.round((y - hh - Y0) / s)); if (top >= low) continue; const dy = ((col[k - 3] ?? hh) - (col[k + 3] ?? hh)) / 12, dx = (heightAt(x + 4, y) - heightAt(x - 4, y)) / 8; for (let r = low - 1; r >= top; r--) { g[r * w + i] = paint(x, y, r * s + Y0, low - top > 1, 1, hh, col[k + 1], dx, dy); d[r * w + i] = y; } low = top; } }
  return { g, d, w, h };
}
