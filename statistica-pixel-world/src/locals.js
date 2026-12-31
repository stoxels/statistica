// Monsters that live only in one world: about half of the places for monsters go to them. Each kind has neighbourhoods of its own, so you meet several of it together.
const LOCALS = Object.fromEntries(REGIONS.map(r => [r.id, Object.keys(r.mon)])), chance9 = (x, y) => { const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return v - Math.floor(v); };
// id: the world; old: who would stand here otherwise; wall(x, y): true where nobody can stand
function local(id, old, x, y, wall) {
  if (chance9(x, y) > .52) return old; let best = -1, n = old; for (const [i, k] of LOCALS[id].entries()) { const v = noise(x * .0021 + i * 37 + 5, y * .0029 + i * 19) + chance9(x + i * 7, y) * .16; if (v > best) { best = v; n = k; } }
  const w = MON.LIST[n][2] * .34; for (let i = 0; i < 8; i++) if (wall(x + Math.cos(i * .785) * w, y + Math.sin(i * .785) * w * .6)) return old; return n;
}
