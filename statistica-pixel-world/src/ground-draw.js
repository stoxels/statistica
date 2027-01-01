// ================================================================ Shared by all worlds: turning the land into pictures
// HOVER: a kind of land that is walked on although nothing is drawn there ({ m, h }: its number and how high one stands)
const yOf = (x, y) => { const h = heightAt(Math.round(x), Math.round(y)); return typeof HOVER === 'undefined' || heightAt.m !== HOVER.m ? h : HOVER.h; };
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
