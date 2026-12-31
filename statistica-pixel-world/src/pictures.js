// ================================================================ Pictures drawn by the background helpers
// Used by the joined world (joined-things.js) and by the worlds with a page of their own (own-page.js). Both say what picsOf gives back: the pictures of zone n.
function nextPic(urgent) { const l = urgent ? soon : toDraw; while (l.length) { const p = l.shift(); if (p.done || p.sent) continue; p.sent = true; return ['pic', ...p.at]; } return null; }
// true: the picture is not there yet, but on its way
function askPic(p) { if (!pool.length || !p.at) return false; /* the helpers do not know a picture without a number: it is drawn on the spot */ if (!p.sent) soon.push(p); return true; }
function gotPic(n, i, r) { picsOf(n)[i].take(r); for (const a of held.splice(0)) landed(...a); }
// a finished square of land waits until everything that throws a shadow on it is drawn; without helpers it is drawn on the spot
function unfinished(cx, cy, r) {
  if (!pool.length) return false; let wait = false;
  for (let j = cy - 1; j <= cy + 2; j++) for (let i = Math.max(LX, cx - 1); i <= Math.min(HX + LX - 1, cx + 1); i++) for (const { s } of cell(i, j).e) if (s.job && !s.job.done) wait = askPic(s.job);
  if (wait) held.push([cx, cy, r]), busy.add(cy * HX + cx); return wait;
}
