// Formulas, Greek letters and graphs in the landscape. The user wants none for now; single ones may come back later where they fit.
const SYMBOLS = false;
// The caves between neighbouring worlds that one can also walk between. Closed since 2027-01-01 (the user's wish, "for now"); true opens them all again, with their signs
const SHORTCUTS = false, CUTS = ['city', 'lands', 'delta', 'plains', 'bay', 'plateau'], openGate = g => SHORTCUTS || g.page !== 'index.html' || !CUTS.includes(g.key);
// ================================================================ Shared by all worlds: helpers for describing land
// A world is a pair of files: land-NAME.js (shape and colours: heightAt, paint, solid) and things-NAME.js (what stands and lives there).
// The page, its helpers in the background (workers) and build.mjs all use this same file.
const CS = 256, TOP = 640, U = 3, P2 = (x, y) => [x * U, 1060 + (y - 372) * U];
const ih = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const smooth01 = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const curve = pts => { const o = []; for (let i = 0; i < pts.length - 1; i++) { const p = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]]; for (let k = 0; k < 12; k++) { const t = k / 12; o.push([0, 1, 2].map(d => .5 * (2 * p[1][d] + (p[2][d] - p[0][d]) * t + (2 * p[0][d] - 5 * p[1][d] + 4 * p[2][d] - p[3][d]) * t * t + (3 * p[1][d] - p[0][d] - 3 * p[2][d] + p[3][d]) * t * t * t))); } } o.push(pts[pts.length - 1]); return o; };
// lists sorted into squares of land, so each point only looks at what is near it
const CZ = 128, CO = 9, CW = Math.ceil(WW / CZ) + 1 + CO * 2, CR = Math.ceil(WH / CZ) + 4 + CO * 2, NONE = []; // CO: extra squares on every side, because zones reach over their border
function index(items, box) { const l = Array.from({ length: CW * CR }, () => NONE); for (const it of items) { const [a, b, c, d] = box(it); for (let j = Math.max(0, Math.floor(b / CZ) + CO); j <= Math.min(CR - 1, Math.floor(d / CZ) + CO); j++) for (let i = Math.max(0, Math.floor(a / CZ) + CO); i <= Math.min(CW - 1, Math.floor(c / CZ) + CO); i++) { const q = j * CW + i; if (l[q] === NONE) l[q] = []; l[q].push(it); } } return l; }
const at = (l, x, y) => l[clamp(Math.floor(y / CZ) + CO, 0, CR - 1) * CW + clamp(Math.floor(x / CZ) + CO, 0, CW - 1)];
const lines = ls => index(ls.flatMap(p => p.slice(1).map((q, i) => [p[i], q])), ([p, q]) => [Math.min(p[0], q[0]) - 180, Math.min(p[1], q[1]) - 180, Math.max(p[0], q[0]) + 180, Math.max(p[1], q[1]) + 180]);
const lineD = (ix, x, y) => { let b = 1e9; for (const [p, q] of at(ix, x, y)) { const dx = q[0] - p[0], dy = q[1] - p[1], t = clamp(((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1), d = Math.hypot(x - p[0] - dx * t, (y - p[1] - dy * t) * 1.25) - lerp(p[2], q[2], t); if (d < b) b = d; } return b; };
// distance to the nearest edge between dry-earth plates
function plates(x, y, s) { const cx = Math.floor(x / s), cy = Math.floor(y / s); let a = 1e9, b = 1e9, id = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const X = cx + i, Y = cy + j, d = Math.hypot((X + .1 + ih(X, Y) * .8) * s - x, (Y + .1 + ih(Y + 71, X) * .8) * s - y); if (d < a) { b = a; a = d; id = ih(X + 5, Y + 9); } else if (d < b) b = d; } plates.id = id; return b - a; }
const bump = (x, y, cx, cy, sx, sy) => Math.exp(-((x - cx) ** 2 / (2 * sx * sx) + (y - cy) ** 2 / (2 * sy * sy)));
