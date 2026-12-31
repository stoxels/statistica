// ================================================================ A world with a page of its own: its pictures are drawn by the background helpers too
// Each helper furnishes the world once more for itself, from the text of this page up to here; so the number of a picture is enough to say which one.
const toDraw = [], soon = [], held = [], picsOf = () => PICS;
const helperCode = () => { const t = $('game').textContent; return `\nconst drawPic = (n, i) => { const l = self.MINE9 ||= (0, eval)(${JSON.stringify('(() => {' + t.slice(0, t.indexOf('// @own' + '9')) + '\nfurnish(); return PICS; })()')}); const { w, h, ax, ay, px, em } = l[i].o; return { w, h, ax, ay, px: px.slice(), em: em.slice() }; };\n`; };
function listPics() { PICS.forEach((p, i) => { p.at = [0, i]; if (!p.skip) toDraw.push(p); }); }
