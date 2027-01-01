// ================================================================ The land of Distribution Den: a ruined city in a giant cave
// Everything here is pure calculation: ask heightAt(x, y) how high the land is and paint(...) what colour it has.
const K = {
  sand: R('#1c1722 #2f2831 #463c44 #615357 #7f6d6b #a08b82 #c0aa9a'), road: R('#262029 #3f3840 #5d535a #7c7074 #9a8d8c #b9aca6'), trail: R('#2e2730 #4a3f46 #67595c #867571 #a59188'),
  rock: R('#0f0c17 #1d1828 #2f283d #463c55 #615570 #82748e #a899b0'), tan: R('#1a151f #2f2730 #493c42 #685654 #89736a #ab9384 #cab49f'), slate: R('#0e0c16 #1a1626 #2a2438 #3e364d #575066 #766d84'),
  brick: R('#19131c #33282e #554544 #7a655b #a08872 #c6ae90'), vio: R('#2c0c58 #5a20b0 #9448f0 #c88cff #f0dcff'), hole: R('#07040e #120a20 #24123e #3c1a6c #6a2cb4 #a45cf4 #e4c0ff'),
  dead: R('#0f0c14 #1c1720 #302731 #493d43 #64565a'), cloth: R('#2b2430 #4a3d44 #6e5d5c #918075 #b3a18d #cfbfa6'), ash: R('#15121e #231e2e #342d42 #493f57 #61566f #7d7189 #9d90a6'), clay: R('#1c151f #33262e #4e3b40 #6e5450 #8f7064 #b0907c #cdb299'),
  grass: R('#1c3a26 #2f5a30 #4c8238 #7cae4a'), leaf: R('#10241c #1c3d26 #2e5c30 #4a803a #74a84a #a6cc64'), gold: R('#b87818 #ffc840 #fff0a0'), blue: R('#3878c8 #70b8f0 #c0e8ff #ffffff'), lamp: R('#8a3c14 #e08428 #ffc458 #fff0b4'),
  nid: R('#100d1a #1e1930 #302848 #473c62 #63557f #8778a0 #b0a2c4'), warm: R('#2a1a20 #4c3030 #744c40 #9c6c54 #c0906c #dab48c #f0d6b0'), pool: R('#0b0a26 #171444 #282068 #3f3096 #5e4ac8 #8e7cf0 #cfc4ff'), brew: R('#3a0f78 #5c1fae #8434e0 #a860f8 #c890ff #e4c4ff #fbf0ff'), black: hex('#06040b'), moss: R('#171c26 #202c32 #2c403e #3f5a4c'), oak: R('#1a0f0e #33201c #543628 #7a5238 #a0744a #c69c68'),
};
// ---------------------------------------------------------------- where everything is (positions follow the painted map)
const CAMP = { x: 1130, y: 1500 }, GATE = { x: 860, y: 1330 }, GATE3 = { x: 5560, y: 1206 }, NID = { x: 3300, y: 1250 }, POND = { x: 3320, y: 2240, a: 330, b: 165 }, CONT = { x: 4560, y: 1930, a: 330, b: 212 }, LEAP = { x: 5115, y: 1300 }, PLATE = [5880, 1640, 330, 120, 78, 0, 1], TOMB = { x: 5720, y: 3000 }, VATS = [[4230, 3440, 138], [4750, 3440, 138]], HUM = { x: 2000, y: 3960 };
// SUMMIT: the flat top of the Skewed Slopes (and its height) · ISLE: the island in Poisson's Pond, with a jetty to the south shore · DECK: the wooden platform between the two vats, with stairs in front (y2 = their foot)
const SUMMIT = { x: 330, y: 2480, h: 204 }, ISLE = { x: 3320, y: 2240, a: 98, b: 64, w: 21, y1: 2442 }, DECK = { x: 4490, y0: 3372, y1: 3495, y2: 3642, h: 112, w: 152, s: 36 };
// RINGS: the floor of The Hundred Candles (a, b: one ring; three of them) · BELLS: the row of bells in front of the Nidus, BELLCOURT: the round floor in front of them · HALVES: the avenue of columns, each half as high as the one before (y0: the tallest pair)
// SPIRE: the needle of Leptokurtic Leap (a, b: its flat top; h: how high), and its heavy tails (from, to: where a tail ends and where it breaks off, counted from the middle; up: how high it gets) · DAWN: the gate to world 3
const RINGS = { x: 4770, y: 2895, a: 104, b: 62 }, BELLCOURT = { x: 3300, y: 1792, a: 122, b: 72 }, BELLS = { x: 3300, y: 1668, gap: 62, h: 150, s: 105 }, HALVES = { x: 5425, y0: 1906, gap: 62, n: 6, h: 168, w: 92, y1: 1812, y2: 2246, side: 64 };
const SPIRE = { x: 5115, y: 1290, a: 82, b: 56, h: 262, from: 335, to: 122, up: 92, w: 27 }, DAWN = { x: 5560, y: 1196, w: 96, h: 176 };
// where things and rocks of the cave make room for these places
const tidy = (x, y) => Math.abs(x - 3300) < 290 && y > 1610 && y < 1890 || Math.abs(x - 3300) < 190 && y > 1800 && y < 1975 || Math.hypot((x - RINGS.x) / 345, (y - RINGS.y) / 215) < 1 || Math.abs(x - HALVES.x) < 130 && y > 1790 && y < 2270 || Math.abs(x - SPIRE.x) < 345 && Math.abs(y - SPIRE.y) < 110 || Math.abs(x - DAWN.x) < 125 && y < 1330;
// name, centre, size, arrival point
const PLACES = [
  ['The Tunnel', 960, 1450, 330, 900, 1500], ['The Normal Nidus', 3300, 1330, 520, 3300, 1500], ['The Discrete Quarter', 2080, 1760, 620, 2090, 2180], ["Poisson's Pond", 3320, 2240, 440, 3300, 2470], ['The Continuous Quarter', 4560, 1930, 470, 4560, 2230],
  ['Leptokurtic Leap', 5115, 1320, 330, 5100, 1470], ['Platykurtic Plate', 5880, 1640, 440, 5860, 1660], ['The Moments Mausoleum', 5720, 3100, 520, 5720, 3460], ['The Variance Vats', 4490, 3470, 460, 4490, 3700], ['The Chi-Squared Caverns', 2900, 3560, 860, 2900, 2960], ['The Skewed Slopes', 700, 2480, 560, 1080, 2640],
];
const ROAD = lines([curve([[860, 1420, 24], [1130, 1620, 26], [1340, 1900, 26], [1430, 2170, 28], [1800, 2200, 30], [2300, 2200, 30], [2760, 2130, 28], [2990, 1880, 28], [3170, 1680, 34], [3300, 1560, 44]]), curve([[3300, 1560, 44], [3480, 1690, 32], [3720, 1800, 28], [4000, 1930, 26], [4270, 1930, 22]]), curve([[2760, 2130, 26], [2900, 2380, 26], [3180, 2530, 28], [3300, 2700, 26], [3050, 2880, 24], [2900, 3000, 20]])]);
// new: after the court of the Mausoleum was enlarged the path runs further south. The rocks are strewn along the old path, so that they stay where they are
const trails = now => lines([
  ...now ? [[[5720, 3492, 17], [5722, 3440, 17], [5720, 3400, 18]], [[1130, 2740, 15], [960, 2660, 15], [770, 2620, 15], [560, 2550, 15], [430, 2500, 16], [340, 2482, 18]], [[3320, 2434, 14], [3312, 2490, 14], [3280, 2532, 15]], [[4480, 3730, 17], [4488, 3690, 17], [4490, 3640, 18]], [[3300, 1740, 16], [3300, 1690, 16], [3300, 1600, 18]], [[4770, 2345, 15], [4778, 2480, 15], [4768, 2625, 16], [4770, 2720, 16]], [[4770, 3070, 16], [4850, 3150, 15], [4985, 3240, 15], [5020, 3500, 15], [4950, 3790, 16]], [[5110, 1460, 15], [4930, 1420, 14], [4800, 1350, 14], [4776, 1294, 16]], [[5110, 1460, 15], [5310, 1420, 15], [5470, 1350, 16], [5556, 1262, 22]], [[5452, 1294, 15], [5500, 1320, 15]], [[5380, 2270, 15], [5425, 2240, 16]], [[5425, 1830, 16], [5400, 1720, 16]]] : [],
  [[1430, 2170, 18], [1230, 2450, 17], [1130, 2740, 16], [1230, 3080, 16], [1650, 3330, 17], [2010, 3530, 15]], [[1650, 3330, 15], [1560, 3700, 15], [1850, 4000, 16], [2300, 4180, 16], [2900, 4240, 16], [3500, 4190, 16], [3950, 3990, 16], [4480, 3730, 18], [4950, 3790, 17], [5400, 3580, 16], now ? [5720, 3492, 17] : [5720, 3290, 18]],
  [[3180, 2530, 18], [3600, 2540, 16], [4050, 2440, 16], [4560, 2300, 17], [4560, 2160, 16]], [[4560, 2300, 15], [5000, 2370, 15], [5380, 2270, 15], [5440, 1960, 15], [5400, 1720, 16]], [[5380, 2270, 15], [5650, 2500, 15], [6130, 2620, 15], [6200, 3080, 15], ...now ? [[6180, 3360, 15], [5985, 3484, 15], [5720, 3492, 16]] : [[6060, 3380, 15], [5720, 3290, 16]]],
  [[4870, 1930, 14], [5080, 1800, 14], [5150, 1600, 15], [5110, 1460, 15]], [[5150, 1600, 13], [5290, 1690, 13], [5400, 1720, 14]], [[3300, 2700, 16], [3720, 2960, 15], [3960, 3330, 15], [4040, 3650, 15], [4480, 3730, 17]], [[3720, 1800, 14], [4060, 1600, 13], [4500, 1520, 13], [4900, 1500, 13], [5110, 1460, 14]],
  [[1130, 1620, 14], [1450, 1330, 13], [2000, 1290, 13], [2600, 1330, 13], [2900, 1520, 13], [3170, 1600, 14]], [[4950, 3790, 14], [5120, 3960, 14], [5210, 4120, 14], [5370, 4235, 14]], ...now ? [] : [[[4480, 3730, 15], [4490, 3560, 14], [4490, 3330, 13], [4260, 3130, 13], [3960, 3330, 13]]], [[1850, 4000, 13], [2000, 3990, 14]],
].map(curve)), TRAIL0 = trails(0); let TRAIL = TRAIL0;
// the court of the Mausoleum, where the Centipede sleeps: how far it reaches south of the tomb, its burrow holes (the first one is where its tail is), and the furrow it left on the way in
const COURT = { x: 5720, y: 3215, a: 300, b: 175, s: 410 }, HOLES9 = [[5478, 3272, 40], [5484, 3108, 34], [5956, 3108, 34], [5962, 3322, 36]], FURROW = lines([curve([[5985, 3560, 8], [5900, 3478, 11], [5775, 3470, 12], [5716, 3420, 13], [5690, 3372, 13], [5610, 3356, 13], [5530, 3325, 13], [5478, 3272, 15]])]);
// the dark cracks that spread like roots from the Nidus; roads and trails cross them on natural bridges
const CHASM = lines([
  [[3010, 1470, 0], [2900, 1640, 18], [2850, 1900, 24], [2820, 2250, 22], [2700, 2540, 28], [2350, 2700, 26], [1900, 2860, 28], [1560, 3080, 26], [1300, 3400, 22], [1050, 3600, 0]], [[3590, 1470, 0], [3740, 1620, 18], [3830, 1900, 24], [3800, 2250, 22], [3770, 2500, 28], [3800, 2720, 40], [4010, 2870, 28], [4330, 2960, 22], [4560, 3100, 16], [4600, 3230, 0]],
  [[3800, 2720, 30], [4200, 2600, 20], [4700, 2620, 24], [5120, 2760, 22], [5290, 3060, 18], [5290, 3380, 0]], [[3780, 1700, 0], [4000, 1440, 16], [4380, 1330, 18], [4800, 1300, 0]], [[2880, 1700, 0], [2690, 1440, 14], [2350, 1240, 14], [2080, 1200, 0]], [[1900, 2860, 0], [1830, 3150, 14], [1850, 3420, 20], [1840, 3720, 14], [1900, 3860, 0]], [[1230, 2050, 0], [1000, 2010, 14], [760, 1850, 18], [560, 1830, 0]],
].map(curve));
const RIVER = lines([[[60, 3380, 26], [430, 3480, 24], [760, 3760, 26], [1130, 4030, 24], [1560, 4210, 26], [2000, 4340, 24], [2300, 4460, 26]], [[6560, 3700, 26], [6100, 3760, 24], [5700, 3930, 24], [5380, 4120, 24], [4900, 4190, 26], [4560, 4300, 26], [4350, 4460, 24]]].map(curve));
// how far outside the cave a point is (negative: inside)
let doors = 1; // the tunnel to world 3 is dug after the rocks have been placed, so that they stay where they are
function edge(x, y) {
  const dx = (x - 3300) / 3200, dy = (y - 2735) / 1630, a = dx ** 4, q4 = a + dy ** 4, q = Math.sqrt(Math.sqrt(q4)); let e = (q - 1) * lerp(1630, 3200, a / (q4 || 1));
  if (Math.abs(e) < 420) e += (noise(x * .0034 + 11, y * .0034 + 60) - .5) * 260 + (noise(x * .013, y * .013 + 30) - .5) * 80 + (noise(x * .05, y * .05) - .5) * 18;
  // room for the tunnel mouth and for the great buildings along the north wall
  const g = Math.hypot(x - GATE.x, (y - 1465) * 1.15) - 150; if (g < 200) { e = Math.min(e, g + (noise(x * .04, y * .04) - .5) * 24); if (y < 1360) e = Math.max(e, 1332 - y + (noise(x * .03, 2) - .5) * 26 * smooth01(40, 110, Math.abs(x - GATE.x)) - Math.max(0, Math.abs(x - GATE.x) - 70) * .9); }
  if (doors > 1 && y < 1520 && Math.abs(x - GATE3.x) < 420) { const q = Math.hypot(x - GATE3.x, (y - 1330) * 1.15) - 140; e = Math.min(e, q + (noise(x * .04, y * .04) - .5) * 24); if (y < 1240) e = Math.max(e, GATE3.y - 28 - y + (noise(x * .03, 2) - .5) * 26 * smooth01(100, 150, Math.abs(x - GATE3.x)) - Math.max(0, Math.abs(x - GATE3.x) - 104) * .9); }
  if (y < 1420 && y > 900) for (const [cx, w] of [[3300, 460], [5115, 210]]) if (Math.abs(x - cx) < w + 420) e = Math.min(e, Math.max((Math.abs(x - cx) - w) * .8 + (noise(x * .02, y * .02) - .5) * 60, 1105 - y + (noise(x * .03, 7) - .5) * 40)); return e;
}
// how strongly the violet corruption shows here: centre, reach, strength
const SPOT = index([[3300, 1420, 420, 130, 1], [4490, 3480, 380, 150, 1], [3790, 2700, 220, 120, .95], [5115, 1330, 170, 110, .9], [2900, 3560, 640, 420, .42], [5720, 3180, 340, 90, .5], [5880, 1700, 260, 110, .55], [700, 2300, 260, 260, .5], [2000, 3930, 150, 90, .8], [3320, 2240, 420, 230, .5]], p => [p[0] - p[2] * 3, p[1] - p[3] * 3, p[0] + p[2] * 3, p[1] + p[3] * 3]);
const rot = (x, y) => { let b = .56 * smooth01(.03, 0, Math.abs(noise(x * .0021 + 70, y * .0029 + 20) - .5)); for (const p of at(SPOT, x, y)) b = Math.max(b, bump(x, y, p[0], p[1], p[2], p[3]) * p[4]); const c = lineD(CHASM, x, y); if (c < 90) b = Math.max(b, .82 * (1 - Math.max(0, c) / 90)); return b; };
// ---------------------------------------------------------------- buildings, put together from simple parts
// box: half width w, half depth d · gable: box with a pointed roof · cyl / dome: radius r · vat: open drum; h = height, s = style of the wall
const PARTS = [], part = (t, s, x, y, o) => PARTS.push({ t, s, x, y, id: PARTS.length, ...o });
// The Discrete Quarter: houses on a strict grid. Their heights follow a binomial distribution: low at the sides, tall in the middle.
{ const r = rng(77), bin = [.12, .36, .74, 1, 1, .74, .36, .12]; for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) { const x = 1530 + i * 156, y = 1440 + j * 172; if (j === 2 && (i === 3 || i === 4) || r() < .05) continue; const h = 32 + bin[i] * (62 - j * 9) + r() * 12, w = 44 + r() * 9, d = 28 + r() * 5, ruin = r() < .17; part('box', 'house', x, y, { w, d, h: ruin ? 30 : h, ruin, par: 5, door: (r() - .5) * 44 }); if (!ruin && r() < .42) part('box', 'house', x + (r() - .5) * 26, y - 7, { w: w * .55, d: d * .6, h: h + 26 + r() * 10, par: 4, up: h }); } }
// single houses further out
for (const [x, y, h, ruin] of [[1330, 1430, 40, 0], [1250, 2290, 44, 1], [1560, 2370, 38, 0], [1740, 2420, 46, 1], [2080, 2370, 36, 1], [3560, 3300, 36, 1], [5010, 2520, 40, 0], [5180, 2560, 46, 1], [6090, 2320, 40, 0], [6220, 2360, 34, 1], [5800, 3700, 42, 0], [6040, 3560, 38, 1], [1000, 3260, 40, 0], [860, 3320, 32, 1], [4140, 4060, 44, 0], [4010, 4170, 34, 1], [4300, 2270, 36, 1], [5600, 3740, 38, 0], [6170, 3960, 40, 1], [1220, 3830, 34, 1]]) part('box', 'house', x, y, { w: 46, d: 38, h: ruin ? 30 : h, ruin, par: 5, door: ih(x, 3) * 40 - 20 });
// The Normal Nidus: symmetric around its middle, like the curve it is named after
{ const X = NID.x, Y = NID.y; part('box', 'nid', X, Y, { w: 250, d: 88, h: 62, par: 5, but: 1 }); part('cyl', 'nid', X, Y + 8, { r: 124, h: 84 }); part('dome', 'nid', X, Y + 8, { r: 116, h: 88, q: .78, ribs: 14, hole: 30, crack: 1 }); part('gable', 'nid', X, Y + 104, { w: 54, d: 28, h: 74, g: .8, portal: 1 }); for (const q of [-1, 1]) { part('cyl', 'nid', X + q * 66, Y + 128, { r: 8, h: 100, spike: 24 }); part('cyl', 'nid', X + q * 150, Y + 100, { r: 46, h: 82 }); part('dome', 'nid', X + q * 150, Y + 100, { r: 42, h: 86, q: 1, ribs: 10, sp: 24, broke: q < 0 }); part('cyl', 'nid', X + q * 282, Y + 34, { r: 64, h: 100 }); part('dome', 'nid', X + q * 282, Y + 34, { r: 60, h: 105, q: 1, ribs: 12, sp: 30 }); part('cyl', 'nid', X + q * 206, Y + 116, { r: 8, h: 88, spike: 22 }); part('cyl', 'nid', X + q * 340, Y + 78, { r: 9, h: 84, spike: 22 }); } }
// The Continuous Quarter: everything round, one wall flows into the next around a garden
{ const { x, y, a, b } = CONT; part('ring', 'warm', x, y, { a, b, h: 42, gap: [0, Math.PI, Math.PI / 2] }); for (const [t, r, h, q, br] of [[-1.57, 84, 62, .8], [-2.35, 46, 62, .95], [-.82, 58, 54, .85, 1], [.62, 62, 44, .85], [2.5, 50, 46, .85], [-2.9, 34, 76, 1]]) { const cx = x + Math.cos(t) * a, cy = y + Math.sin(t) * b; part('cyl', 'warm', cx, cy, { r: r + 5, h }); part('dome', 'warm', cx, cy, { r, h: h + 3, q, ribs: 0, broke: br, sp: 7 }); } }
// The Moments Mausoleum: a fortress with a tomb in its yard
{ const { x, y } = TOMB; for (const q of [-1, 1]) { part('box', 'tomb', x + q * 205, y + COURT.s, { w: 132, d: 12, h: 42, bat: 1 }); part('box', 'tomb', x + q * 330, y + (COURT.s - 200) / 2, { w: 12, d: (COURT.s + 200) / 2, h: 48, bat: 1 }); part('box', 'tomb', x + q * 330, y + COURT.s - 4, { w: 34, d: 28, h: 84, bat: 1 }); part('box', 'tomb', x + q * 330, y - 196, { w: 34, d: 28, h: 108, bat: 1 }); part('box', 'tomb', x + q * 74, y + COURT.s, { w: 20, d: 19, h: 66, bat: 1 }); part('box', 'tomb', x + q * 150, y - 78, { w: 48, d: 52, h: 46, par: 4 }); } part('box', 'tomb', x, y - 198, { w: 330, d: 12, h: 62, bat: 1 }); part('gable', 'tomb', x, y - 66, { w: 104, d: 76, h: 62, g: .56, tomb: 1 }); part('box', 'tomb', x, y - 196, { w: 28, d: 22, h: 122, bat: 1 }); }
VATS.forEach(([x, y, r], n) => { part('vat', 'vat', x, y, { r, h: 132, n }); part('cyl', 'vat', x, y, { r: r + 11, h: 13, n }); });
// the gate to world 3: a wall with a great arch, and behind it the sun rises over the savanna
part('box', 'sun', DAWN.x, DAWN.y, { w: DAWN.w, d: 15, h: DAWN.h });
const partBox = p => { const w = p.w ?? (p.r ?? p.a + 40), d = p.d ?? (p.r ?? p.b + 40); return [p.x - w - 14, p.y - d - 14, p.x + w + 14, p.y + d + 14]; }, BUILT = index(PARTS, partBox);
const FLATR = 1.45; // round buildings are seen at an angle, so their footprint is an oval
const STYLE = { house: 4, nid: 12, warm: 19, tomb: 15, vat: 13, sun: 15 };
// the highest building part above a point: height, and in built.p which one
function built(x, y) {
  let h = 0; built.p = null; built.wet = 0;
  for (const p of at(BUILT, x, y)) {
    const X = x - p.x, Y = y - p.y, ax = Math.abs(X), ay = Math.abs(Y); let v = 0, wet = 0;
    if (p.t === 'box' || p.t === 'gable') {
      if (p.but && ay < p.d + 9 && ax < p.w && ay >= p.d && ((ax + 18) % 46) < 9) v = p.h - 14; else if (ax > p.w || ay > p.d) continue;
      else if (p.ruin) { if ((ax < p.w - 7 && ay < p.d - 6) || Y > 0 && Math.abs(X - p.door) < 12) continue; v = p.h * (1.25 - Math.max(0, noise(x * .04 + p.id * 5, y * .04) - .35) * 3) + (ih(Math.floor(x / 7), p.id) > .5 ? 5 : 0); if (v < 5) continue; }
      else { v = p.h; const rim = ax > p.w - 5 || ay > p.d - 5; if (p.par && rim) v += p.par; if (p.bat) { const long = p.w > p.d * 3 ? 1 : p.d > p.w * 3 ? 2 : 0, sx = Math.floor((X + 700) / 8) & 1, sy = Math.floor((Y + 700) / 8) & 1; if (long === 1 ? sx && ay > p.d - 5 : long === 2 ? sy && ax > p.w - 5 : ay > p.d - 5 ? sx : ax > p.w - 5 && sy) v += 7; } if (p.t === 'gable') v += (p.w - ax) * p.g; }
    } else if (p.t === 'ring') {
      const E = Math.hypot(X / p.a, Y / p.b), th = Math.abs(E - 1) * lerp(p.b, p.a, Math.abs(X) / p.a); if (th > 15) continue; const t = Math.atan2(Y / p.b, X / p.a); if (p.gap.some(g => Math.abs(Math.atan2(Math.sin(t - g), Math.cos(t - g))) < (g > 1 && g < 2 ? .1 : .13))) continue; v = p.h + Math.sin(t * 9) * 5 + (th > 11 ? 3 : 0);
    } else {
      const d = Math.hypot(X, Y * FLATR); if (d > p.r) continue;
      if (p.t === 'vat') { v = d > p.r - 17 ? p.h + 9 + (noise(x * .06, y * .06) - .5) * 8 : p.h - 4; wet = d <= p.r - 17; } else if (p.t === 'cyl') v = p.h + (p.spike ? p.spike * (1 - d / p.r) : d > p.r - 4 ? 3 : 0);
      else { v = p.h + Math.sqrt(p.r * p.r - d * d) * p.q; if (p.sp && d < 4) v += p.sp * (1 - d / 5); if (p.hole && d < p.hole + (noise(x * .16, y * .16) - .5) * 22) { v -= 22; wet = 1; } }
    }
    if (v > h) { h = v; built.p = p; built.wet = wet; }
  }
  return h;
}
// ---------------------------------------------------------------- the maze of the Chi-Squared Caverns
const MZ = { x: 2060, y: 3010, w: 112, h: 100, nx: 15, ny: 11 }, PIT = [[2, 3], [11, 2], [5, 8], [12, 6], [8, 4]];
const inMaze = (i, j) => i >= 0 && j >= 0 && i < MZ.nx && j < MZ.ny && Math.hypot((i - 7) / 7.7, (j - 5) / 5.7) < 1, isPit = (i, j) => PIT.some(p => p[0] === i && p[1] === j);
const WAY = (() => { // which neighbouring cells are joined: bit 1 to the right, bit 2 downwards; dug out at random, then some extra openings so there are several ways
  const r = rng(909), o = new Uint8Array(256), seen = new Set(), st = [[7, 0]], key = (i, j) => j * 16 + i, ok = (i, j) => inMaze(i, j) && !isPit(i, j), join = (i, j, a, b) => { if (a < i || b < j) o[key(a, b)] |= a < i ? 1 : 2; else o[key(i, j)] |= a > i ? 1 : 2; }; seen.add(key(7, 0));
  while (st.length) { const [i, j] = st[st.length - 1], n = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(d => [i + d[0], j + d[1]]).filter(q => ok(...q) && !seen.has(key(...q))); if (!n.length) { st.pop(); continue; } const q = n[r() * n.length | 0]; join(i, j, ...q); seen.add(key(...q)); st.push(q); }
  for (let j = 0; j < MZ.ny; j++) for (let i = 0; i < MZ.nx; i++) if (ok(i, j)) { if (ok(i + 1, j) && r() < .24) o[key(i, j)] |= 1; if (ok(i, j + 1) && r() < .24) o[key(i, j)] |= 2; }
  const rim = (di, dj, i, j) => { while (!inMaze(i, j)) { i += di; j += dj; } di > 0 ? o[key(i - 1, j)] |= 1 : di < 0 ? o[key(i, j)] |= 1 : dj > 0 ? j ? o[key(i, j - 1)] |= 2 : o[key(i, 15)] |= 2 : o[key(i, j)] |= 2; }; rim(0, 1, 7, 0); rim(1, 0, 0, 5); rim(-1, 0, 14, 5); rim(0, -1, 7, 10); rim(0, -1, 3, 10); rim(0, -1, 11, 10); rim(0, 1, 11, 0); return o; })();
const joined = (i, j, side) => side === 0 ? i > 0 && WAY[j * 16 + i - 1] & 1 : side === 1 ? WAY[j * 16 + i] & 1 : side === 2 ? (j > 0 ? WAY[(j - 1) * 16 + i] : WAY[15 * 16 + i]) & 2 : WAY[j * 16 + i] & 2;
// the hall in the middle: three by three cells without walls between them, for the Stoxel and its eight bowls (fights-maze.js)
const HALL = { i: 6, j: 5 }, inHall = (i, j) => i >= HALL.i && i < HALL.i + 3 && j >= HALL.j && j < HALL.j + 3;
for (let j = 0; j < MZ.ny; j++) for (let i = 0; i < MZ.nx; i++) if (inHall(i, j)) WAY[j * 16 + i] |= (inHall(i + 1, j) ? 1 : 0) | (inHall(i, j + 1) ? 2 : 0);
// the walls are crooked: where a point would be if they were straight, counted from the corner of the maze
const crookX = (x, y) => x + (noise(x * .022 + 3, y * .022) - .5) * 40 + (noise(x * .1, y * .1) - .5) * 7 - MZ.x, crookY = (x, y) => y + (noise(x * .022 + 40, y * .022) - .5) * 34 + (noise(x * .1 + 9, y * .1) - .5) * 6 - MZ.y;
// returns 0 outside, 1 corridor, 2 wall, 3 pit
function maze(x, y) {
  const wx = crookX(x, y), wy = crookY(x, y), i = Math.floor(wx / MZ.w), j = Math.floor(wy / MZ.h), u = wx - i * MZ.w, v = wy - j * MZ.h, hall = inHall(i, j), l = u < 17 && !(hall && i > HALL.i), r = u > MZ.w - 17 && !(hall && i < HALL.i + 2), t = v < 14 && !(hall && j > HALL.j), b = v > MZ.h - 14 && !(hall && j < HALL.j + 2), me = inMaze(i, j); if (i < -1 || j < -1 || i > MZ.nx || j > MZ.ny) return 0;
  if (me && isPit(i, j)) return l || r || t || b ? 2 : 3;
  if (me) return (l || r) && (t || b) || l && !joined(i, j, 0) || r && !joined(i, j, 1) || t && !joined(i, j, 2) || b && !joined(i, j, 3) ? 2 : 1;
  const L = l && inMaze(i - 1, j), Q = r && inMaze(i + 1, j), O = t && inMaze(i, j - 1), B = b && inMaze(i, j + 1); return L && (!joined(i - 1, j, 1) || t || b) || Q && (!joined(i + 1, j, 0) || t || b) || O && (!joined(i, j - 1, 3) || l || r) || B && (!joined(i, j + 1, 2) || l || r) ? 2 : 0;
}
// ---------------------------------------------------------------- the shape of the land
const RAMP = [[5420, 1705, 5640, 1690, 34]];
const QUIET = [[960, 1450, 300, 380], [3300, 1330, 520, 640], [3320, 2240, 380, 470], [4560, 1930, 400, 480], [5115, 1330, 240, 330], [5880, 1640, 380, 470], [5720, 3000, 420, 520], [4490, 3470, 470, 560], [2900, 3560, 900, 980], [1780, 1760, 480, 560], [2380, 1760, 480, 560], [2000, 3960, 130, 200], ...PARTS.filter(p => p.s === 'house').map(p => [p.x, p.y, 70, 130])], QUIETS = index(QUIET, q => [q[0] - q[3], q[1] - q[3], q[0] + q[3], q[1] + q[3]]);
const hill = (x, y) => { const t = (x - 130) / 1150; return t < 0 ? 0 : 175 * t / .16 * Math.exp(1 - t / .16) * smooth01(1880, 2180, y) * smooth01(3120, 2800, y); };
const EVEN = [[3300, 1750, 280, 160], [RINGS.x, RINGS.y, 345, 220], [HALVES.x, 2030, 130, 245], [SPIRE.x, SPIRE.y, 360, 110], [DAWN.x, 1290, 130, 90]]; // no steps of rock here
const calm = (x, y) => { let k = Math.min(smooth01(16, 120, lineD(ROAD, x, y)), smooth01(14, 100, lineD(TRAIL, x, y)), smooth01(10, 80, lineD(CHASM, x, y)), smooth01(16, 80, lineD(RIVER, x, y)), smooth01(-60, -150, edge(x, y))); for (const q of at(QUIETS, x, y)) k = Math.min(k, smooth01(q[2], q[3], Math.hypot(x - q[0], (y - q[1]) * 1.3))); if (doors > 1) k = Math.min(k, smooth01(130, 230, Math.hypot(x - GATE3.x, (y - 1290) * 1.2)), smooth01(1, 1.35, Math.max(Math.abs(x - COURT.x) / 400, Math.abs(y - 3230) / 290)), ...EVEN.map(([a, b, c, d]) => smooth01(1, 1.9, ((x - a) / c) ** 4 + ((y - b) / d) ** 4 > 20 ? 9 : Math.sqrt(Math.sqrt(((x - a) / c) ** 4 + ((y - b) / d) ** 4)) + (noise(x * .012 + 4, y * .014) - .5) * .5))); return k * smooth01(14, 3, hill(x, y)); };
// pillars and lumps of rock strewn over the floor, never on a path
const CRAG = (() => { const r = rng(5151), o = []; for (let t = 0; t < 1600 && o.length < 96; t++) { const x = 200 + r() * 6200, y = 1250 + r() * 3050, w = 18 + r() * r() * 62; if (calm(x, y) < .95 || hill(x, y) > 5 || lineD(TRAIL, x, y) < w + 30 || lineD(ROAD, x, y) < w + 40 || edge(x, y) > -w - 60 || o.some(c => Math.hypot(c[0] - x, c[1] - y) < c[2] + w + 24 && r() < .8)) continue; o.push([x, y, w, w * (.5 + r() * .3), 30 + w * (.6 + r() * 1), (r() - .5) * .3, 0]); } return o; })();
doors = 2; TRAIL = trails(1); for (let i = CRAG.length; i--;) if (Math.abs(CRAG[i][0] - COURT.x) < 440 + CRAG[i][2] && Math.abs(CRAG[i][1] - 3320) < 200 + CRAG[i][3]) CRAG.splice(i, 1);
for (let i = CRAG.length; i--;) { const [x, y, w, d] = CRAG[i]; if (EVEN.some(q => Math.abs(x - q[0]) < q[2] * .9 + w + 14 && Math.abs(y - q[1]) < q[3] * .9 + d + 14)) CRAG.splice(i, 1); }
const MESA = index([PLATE, ...CRAG], c => [c[0] - c[2] - 70, c[1] - c[3] - 80, c[0] + c[2] + 70, c[1] + c[3] + 80]);
const FLAT = [[3300, 1470, 470, 170, 14], [4560, 1930, 400, 270, 12], [5720, 3105, 390, 375, 12], [2090, 1720, 760, 440, 12], [4490, 3470, 480, 230, 12], [3320, 2240, 440, 230, 14], [2900, 3560, 950, 640, 12], [3300, 1850, 320, 250, 14], [RINGS.x, RINGS.y, 380, 250, 12], [HALVES.x, 2030, 150, 270, 12], [SPIRE.x, SPIRE.y + 20, 390, 130, 12], [DAWN.x, 1290, 150, 110, 12]];
const holeE = (x, y, a, b, r) => Math.hypot(x - a, (y - b) * 1.5) / r + (noise(x * .06, y * .08) - .5) * .5;
function rawHeight(x, y) {
  const e = edge(x, y); let m = 0, h = 8 + fbm(x * .004, y * .006) * 18;
  if (e > 0) { const k = smooth01(.3, -.55, (y - 2735) / 1630), top = lerp(44, 400, k); rawHeight.m = 2; return h + smooth01(0, lerp(16, 46, k), e) * top + Math.min(e, 60) * .2 + (noise(x * .05, y * .05) - .5) * 14 * smooth01(0, 20, e); }
  const cm = calm(x, y); if (e > -46) h += 15 * smooth01(-46, 0, e) * (.5 + noise(x * .07, y * .07));
  if (cm > 0) { const n = fbm(x * .0028 + 50, y * .004 + 50), g = noise(x * .004 + 9, y * .005), tw = lerp(.005, .085, smooth01(.38, .62, g)); for (const lv of [.5, .62]) { const k = smooth01(lv - tw, lv + tw, n); h += 25 * k * cm; if (tw < .03 && k > .02 && k < .98 && cm > .35) m = 3; } }
  for (const f of FLAT) { const d = Math.hypot((x - f[0]) / f[2], (y - f[1]) / f[3]); if (d < 1.3) h = lerp(f[4], h, smooth01(1, 1.3, d)); }
  // The Skewed Slopes: a hill with the outline of a skewed distribution, steep in the west and with a long tail to the east
  const sl = hill(x, y); if (sl > 1) { const v = y + x * .35, g = 1 - Math.abs(noise(v * .011 + 3, x * .0016) * 2 - 1), g2 = 1 - Math.abs(noise(v * .034 + 60, x * .004) * 2 - 1); h += sl * (.86 + g * .2 + g2 * .07); if (sl > 7 + noise(x * .02, y * .02) * 16 + bay(x, y) * 3) m = 16; }
  if (sl > 1) { const k = smooth01(118, 62, Math.hypot(x - SUMMIT.x, (y - SUMMIT.y) * 1.3)); if (k > 0) h = lerp(h, SUMMIT.h, k); } // room for a Stoxel on the top
  for (const c of at(MESA, x, y)) {
    const dx = Math.abs(x - c[0]) - c[2] + (noise(x * .05, y * .05 + 20) - .5) * 26, dy = Math.abs(y - c[1] + (x - c[0]) * -.05) - c[3] + (noise(x * .07 + 9, 3) - .5) * 20, d = c[6] ? (Math.hypot(Math.max(0, dx + 90), Math.max(0, dy + 60) * 1.5) - 90) : (Math.hypot(dx + c[2], (dy + c[3]) * c[2] / c[3]) - c[2]) * .8;
    if (d < 40) { const top = c[4] + (x - c[0]) * c[5] + (noise(x * .03, y * .05) - .5) * (c[6] ? 5 : 12) + (c[6] ? 0 : Math.max(0, 1 + d / c[2]) * -10 + Math.min(-d, 14) * .8), talus = 22 * Math.exp(-Math.max(d, 0) / 11); if (d < 0) { h = Math.max(h, 10 + top * smooth01(1, c[6] ? -4 : -9, d)); m = 3; } else if (talus > 3) { h += talus * (.6 + noise(x * .12, y * .12)); if (talus > 9) m = 3; } }
  }
  if (y < 1700 && Math.hypot((x - 3300) / 330, (y - 1470) / 120) < 1) m = 6;
  if (Math.abs(x - TOMB.x) < 318 && y > TOMB.y - 200 && y < TOMB.y + COURT.s) { m = 7; for (const [a, b, r] of HOLES9) { const d = holeE(x, y, a, b, r); if (d < 1.6) h += 6 * smooth01(1.6, 1.12, d) - 17 * smooth01(1.1, .55, d); } }
  { const E = Math.hypot((x - CONT.x) / (CONT.a - 12), (y - CONT.y) / (CONT.b - 12)); if (E < 1) m = E < .86 + (noise(x * .03, y * .04) - .5) * .16 ? 18 : 7; }
  { const E = Math.hypot((x - POND.x) / POND.a, (y - POND.y) / POND.b) + (noise(x * .012, y * .016) - .5) * .3; if (E < 1) { h = 4; m = 9; } else if (E < 1.12) h = lerp(5, h, (E - 1) / .12); }
  // the island in the pond, and the jetty that leads to it
  if (Math.abs(x - ISLE.x) < 130 && y > ISLE.y - 90 && y < ISLE.y1) { const E = Math.hypot((x - ISLE.x) / ISLE.a, (y - ISLE.y) / ISLE.b) + (noise(x * .05, y * .06) - .5) * .16; if (E < 1) { h = lerp(5, 15, smooth01(1, .78, E)); m = 0; } if (y > ISLE.y + 44 && Math.abs(x - ISLE.x) < ISLE.w) { h = lerp(15, m === 9 ? 15 : h, smooth01(ISLE.y1 - 46, ISLE.y1, y)); m = 22; } }
  const rv = lineD(RIVER, x, y); if (rv < 24) { const w = rv + (noise(x * .03, y * .04) - .5) * 26; if (w < 12) { const b = Math.min(lineD(ROAD, x, y), lineD(TRAIL, x, y)) + (noise(x * .09, y * .09) - .5) * 6; if (b > 7) { if (w < 0) { h = Math.max(2, h - 13); m = 9; } else h = Math.max(3, h - 13 * smooth01(12, 0, w)); } } }
  if (x > 1980 && x < 3830 && y > 2940 && y < 4180) { const z = maze(x, y); if (z === 2) { h = 40 + (noise(x * .05, y * .05) - .5) * 9 + (noise(x * .2, y * .2) - .5) * 4; m = 5; } else if (z === 1) { h = 9 + (noise(x * .03, y * .03) - .5) * 5; m = 21; } else if (z === 3) { h = -62; m = 11; } }
  const bh = built(x, y); if (bh > 4) { h = 12 + bh; m = built.wet ? 14 : STYLE[built.p.s]; }
  // the platform between the vats and its stairs
  if (bh < 5 && y > DECK.y0 && y < DECK.y2) { const q = Math.abs(x - DECK.x); if (y < DECK.y1 ? q < DECK.w : q < DECK.s) { h = 12 + (y < DECK.y1 ? DECK.h : DECK.h * Math.ceil((DECK.y2 - y) / (DECK.y2 - DECK.y1) * 28) / 28); m = 22; } }
  // The Hundred Candles: three rings, each a small step lower than the one outside
  { const E = Math.hypot((x - RINGS.x) / RINGS.a, (y - RINGS.y) / RINGS.b); if (E < 3) { h = E < 1 ? 5 : E < 2 ? 9 : 13; m = 24; } }
  if (Math.hypot((x - BELLCOURT.x) / BELLCOURT.a, (y - BELLCOURT.y) / BELLCOURT.b) < 1) { h = 16; m = 24; }
  if (Math.abs(x - HALVES.x) < HALVES.w && y > HALVES.y1 && y < HALVES.y2) { h = 13; m = 24; }
  if (bh < 5 && Math.abs(x - DAWN.x) < 78 && y > DAWN.y && y < 1246) { h = y < 1228 ? 22 : y < 1237 ? 18 : 14; m = 24; }
  const cd = lineD(CHASM, x, y); if (cd < 14 && bh < 5) { const c = cd + (noise(x * .045, y * .06) - .5) * 24; if (c < 0) { const b = Math.min(lineD(ROAD, x, y), lineD(TRAIL, x, y)) + (noise(x * .09, y * .09) - .5) * 6; if (b > 6) { h = Math.min(h, 14) - 74 * smooth01(0, -5, c) * smooth01(6, 9, b); m = 11; } } }
  // Leptokurtic Leap: two long tails that rise towards a needle and break off in front of it, and the needle itself, very high and narrow
  { const X = Math.abs(x - SPIRE.x), Y = y - SPIRE.y; if (X < SPIRE.from + 20 && Math.abs(Y) < 190) {
    const rag = (noise(x * .06, y * .06) - .5) * 9, d = (Math.hypot(X / SPIRE.a, Y / SPIRE.b) - 1) * SPIRE.b * 1.15 + (noise(x * .09 + 5, y * .09) - .5) * 7;
    if (X > SPIRE.to && X < SPIRE.from && Math.abs(Y) < SPIRE.w + 30) { const t = (X - SPIRE.to) / 105, top = 12 + SPIRE.up * (Math.exp(-t) - Math.exp(-(SPIRE.from - SPIRE.to) / 105)) * 1.14, q = Math.max(Math.abs(Y) + rag - SPIRE.w, 0), e = SPIRE.to + 3 + Math.abs(rag) > X ? 1 : 0; if (q <= 0 && !e) { h = top; m = 23; } else if (top > 15) { const g = (top - 12) * Math.exp(-(q + e * 8) / 5) + 9 * Math.exp(-q / 12); if (g > 3) { h = Math.max(h, 12 + g); m = 17; } } }
    if (d < 0) { h = SPIRE.h; m = 25; } else { const g = (SPIRE.h - 12) * (.82 * Math.exp(-d / 5) + .18 * Math.exp(-d / 17)); if (g > 3 && h < 12 + g) { h = 12 + g; m = 17; } } } }
  rawHeight.m = m; return h;
}
for (const r of RAMP) { r[5] = rawHeight(r[0], r[1]); r[6] = rawHeight(r[2], r[3]); }
function heightAt(x, y) {
  for (const r of RAMP) { const dx = r[2] - r[0], dy = r[3] - r[1], l = Math.hypot(dx, dy), t = ((x - r[0]) * dx + (y - r[1]) * dy) / (l * l), s = Math.abs((x - r[0]) * dy - (y - r[1]) * dx) / l; if (t > 0 && t < 1 && s < r[4] + (noise(x * .08, y * .08) - .5) * 8) { const e = lerp(r[5], r[6], t), k = Math.min(smooth01(0, .12, t), smooth01(1, .93, t)); const h = k < 1 ? lerp(rawHeight(x, y), e, k) : e; heightAt.m = 10; return h; } }
  const h = rawHeight(x, y); heightAt.m = rawHeight.m; return h;
}
// ---------------------------------------------------------------- colouring
const seam = (x, y, s) => Math.abs(noise(x * .021 * s + 31, y * .024 * s + 17) - .5 + (noise(x * .1, y * .1) - .5) * .12);
// water, and the glowing brew in the vats and in the broken dome
function moving(x, y, t) {
  const b = bay(x, y); if (built(x, y) > 4 && built.wet) { const p = built.p, X = x - p.x, Y = (y - p.y) * 1.2, r = Math.hypot(X, Y), n = noise(X * .04 + 20 + t * .12, Y * .05 + 20), v = .5 + .5 * Math.sin(Math.atan2(Y, X) * 2 + r * .05 - t * 1.4);
    // the left vat is calm, everything gathers in its middle; the right one is stirred up to the rim
    const q = p.s !== 'vat' ? v * .34 + n * .5 + (1 - r / p.r) * .36 : p.n ? noise(X * .05 + 20 + Math.sin(Y * .06 + t * 1.6) * .5, Y * .07 + 20 - t * .6) * .62 + v * .2 : Math.exp(-((r / 44) ** 2)) * .6 + n * .24 + .03, k = clamp(Math.floor((q + b * .12) * 7), p.s === 'vat' ? 0 : 1, p.s === 'vat' ? 5 : 6); moving.k = 6; return K.brew[k]; }
  const n = noise(x * .03 + t * .22, y * .07 - t * .1) * .6 + noise(x * .08 - t * .3, y * .17 + 50) * .4, glow = bump(x, y, POND.x, POND.y - 30, 210, 90), k = clamp(Math.floor((n * .72 + glow * .4 - .06 + b * .1) * 7), 0, 6); moving.k = k > 3 ? 6 : 0; return K.pool[k];
}
// every region has its own ground: 0 worn grey stone, 1 dark slate, 2 brown earth. The middle of the cave is lighter, like on the painted map
const woods = (x, y) => .9 * bump(x, y, POND.x, POND.y, 520, 330) * smooth01(.95, 1.15, Math.hypot((x - POND.x) / POND.a, (y - POND.y) / POND.b));
const zone = (x, y) => { const j = (bay(x, y) - .5) * .05 + (noise(x * .05, y * .07) - .5) * .1, c = bump(x, y, 3300, 2350, 2100, 1000); if (noise(x * .0018 + 80, y * .0024 + 10) + j - c * .3 > .4 || rot(x, y) + j * 3 > .74) return 1; return noise(x * .0017 + 33, y * .0023 + 5) + j > .55 ? 2 : 0; };
const line = (x, y, a, b, c, d) => { const dx = c - a, dy = d - b, t = clamp(((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(x - a - dx * t, y - b - dy * t); };
const sigma2 = (x, y) => Math.min(Math.abs(Math.hypot(x, y) - 15), line(x, y, 0, 15, 24, 15), line(x, y, 25, 34, 33, 34), line(x, y, 33, 34, 33, 28), line(x, y, 33, 28, 25, 21), line(x, y, 25, 21, 34, 21)), mu = (x, y) => Math.min(line(x, y, -14, 18, -14, -26), line(x, y, -14, -8, -8, -14), line(x, y, -8, -14, 6, -14), line(x, y, 6, -14, 12, -6), line(x, y, 13, 18, 13, -10), line(x, y, 13, -10, 20, -14)), kay = (x, y, s) => Math.min(line(x, y, -s * .5, -s, -s * .5, s), line(x, y, -s * .5, 0, s * .6, s), line(x, y, -s * .5, 0, s * .6, -s));
// pointed arch: half width w, straight part up to h
const arch = (u, v, w, h) => v > 0 && Math.abs(u) < (v < h ? w : w * (1 - ((v - h) / (w * 1.7)) ** 1.6)), roundArch = (u, v, w, h) => v > 0 && Math.abs(u) < w && (v < h || Math.hypot(u, v - h) < w);
function paint(x, y, row, face, slope, h, m, dx, dy) {
  const up = y - row, l = Math.hypot(dx, dy, 1), li = (dx * .55 + .72 - dy * .5) / l, dit = bay(x, row) * .09; let s = .52 + (li - .72) * .75; out.e = 0;
  const pick = (r, v) => r[clamp(Math.floor((v + dit) * r.length), 0, r.length - 1)], light = (r, v) => { out.e = 1; return r[clamp(v, 0, r.length - 1)]; };
  if (m === 9 || m === 14) return moving(x, y, 0);
  if (m === 2) {
    // the cave wall: hanging folds of stone that vanish into the dark, with glowing seams and stalactites
    const e = edge(x, y), n = smooth01(.3, -.55, (y - 2735) / 1630); if (e > 130) return K.black; if (!face && e > 12) { const f = (e - 12) / lerp(30, 90, n) + (noise(x * .04, y * .04) - .5) * .7; if (f + bay(x, row) * .3 > .9) return K.black; return mixc(pick(K.rock, .3 + (li - .5) * .4 + (noise(x * .1, y * .1) - .5) * .3), K.black, clamp(Math.floor(f * 5) / 5, 0, 1)); }
    const wob = (noise(x * .01, up * .02) - .5) * 26, f = u => noise((u + wob) * .021, up * .0035 + 3) * 1.3 + noise((u + wob) * .062 + 40, up * .009) * .6, a = f(x - 3), b = f(x + 3); let v = .4 + (b - a) * 2.1 + (noise(x * .2, up * .05) - .5) * .26 + (noise(x * .05, up * .11) - .5) * .22 - smooth01(70, 250, up) * .3 + (up < 20 ? -.08 : 0);
    if (up > 90) { const c = Math.floor((x + 7) / 23), q = ih(c, 5), len = 40 + 190 * q ** 3, tip = 292 - len, w = 9 * clamp((up - tip) / len, 0, 1) ** .7, u = x + 7 - c * 23 - 11.5; if (up > tip && Math.abs(u) < w) v = .5 - u / 22 - smooth01(150, 290, up) * .42; else if (up > tip + 8 && Math.abs(u - 4) < w) v -= .16; }
    const sm = seam(x, up * .55, .8); if (up < 205 && sm < .011 && noise(x * .006 + 9, up * .006) > .5) { out.e = 2; return K.vio[sm < .005 ? 3 : 1]; }
    return v < .06 && up > 150 ? K.black : up > 120 ? K.rock[clamp(Math.floor(v * 7 + .3), 0, 6)] : pick(K.rock, clamp(v, .02, .9));
  }
  if (m === 11) {
    const deep = clamp(-up / 58, 0, 1) + (noise(x * .1, up * .08) - .5) * .5; if (deep > .7) { out.e = 1; return K.hole[clamp(Math.floor(2 + (deep - .7) * 9 + noise(x * .07, y * .1) * 2 + bay(x, row) * .6), 2, 6)]; }
    return pick(noise(x * .03, 8) > .6 ? K.tan : K.slate, .72 - deep * .62 + (noise(x * .22, up * .05) - .5) * .4 + (noise(x * .04, up * .2) - .5) * .2);
  }
  if (m === 5) {
    // maze walls: worn light tops, dark cracked sides
    if (!face) { const p = plates(x + noise(x * .07, y * .07) * 12, y * 1.4, 26); return pick(K.tan, p < 1.2 ? .3 : .64 + (plates.id - .5) * .18 + (li - .72) * .6 + (noise(x * .3, y * .4) - .5) * .16); }
    if (seam(x, up, 2) < .01 && rot(x, y) > .25) { out.e = 2; return K.vio[2]; } return pick(K.slate, .56 + (noise(x * .2, up * .03) - .5) * .5 + (h - up < 3 ? .3 : 0) - (up < 18 ? .2 : 0));
  }
  if (m === 17) { const u = x - LEAP.x + Math.sin(up * .045) * 5, b = noise(u * .07 + 9, up * .016), c = noise(u * .07 + 9.35, up * .016), sm = seam(x, up, 1.3); if (sm < .011) { out.e = 2; return K.vio[sm < .005 ? 3 : 1]; } if (up > SPIRE.h - 26 - noise(x * .2, 4) * 34) return pick(K.nid, .6 + (c - b) * 1.9 - clamp(u, -60, 60) * .004); return pick(K.rock, .5 + (c - b) * 1.9 - clamp(u, -30, 30) * .007 + (noise(x * .25, up * .14) - .5) * .28 + (noise(x * .05, up * .2) - .5) * .16); }
  if (m === 16) {
    // layers of stone that follow the height, tilted by the wind
    if (chalkAt(x, y)) return K.clay[5]; if (lineD(TRAIL, x, y) < 0) return pick(K.trail, .55 + (li - .72) * .8);
    const lay = h + noise(x * .006, y * .009) * 22, i = Math.floor(lay / 13), b = lay - i * 13, p = plates(x + noise(x * .07, y * .07) * 14, y * 1.4, 34);
    { const c = Math.abs(x - 640 - (y - 2300) * .55 - (noise(y * .02, 5) - .5) * 90 - (noise(y * .09, 8) - .5) * 18), z = 7 * smooth01(1960, 2150, y) * smooth01(2900, 2600, y); if (c < z) { if (c < z * .5) { out.e = 2; return K.vio[c < z * .2 ? 3 : 1]; } return K.hole[1]; } }
    return pick(ih(i, 4) > .72 ? K.clay : K.tan, (b < 2 ? .36 : p < 1.2 ? .3 : .5) + (plates.id - .5) * .08 + (ih(i, 8) - .5) * .14 + (li - .72) * 1.05 + (noise(x * .3, y * .4) - .5) * .12 + (noise(x * .012, y * .05) - .5) * .2);
  }
  if (m === 22) {
    const isle = Math.abs(x - ISLE.x) < 60 && y < 2600, step = !isle && y > DECK.y1, q = Math.abs(x - (isle ? ISLE.x : DECK.x)), rim = isle ? ISLE.w : step ? DECK.s : DECK.w, nail = (noise(x * .3, y * .4) - .5) * .14;
    // jetty and platform: planks; stairs: a light edge on every step
    if (!face || isle && up > h - 3) { if (q > rim - 4) return pick(K.oak, .78 + nail); if (step) { const d = ((DECK.y2 - y) / (DECK.y2 - DECK.y1) * 28) % 1; return pick(K.oak, h - up > .9 ? .26 + nail : d < .3 ? .76 + nail : .54 + nail); } const a = isle ? y : x, c = Math.floor(a / 9); return pick(K.oak, ((a % 9) + 9) % 9 < 1.2 ? .14 : .5 + (ih(c, 3) - .5) * .22 + nail); }
    if (step) return pick(K.oak, .34 + nail);
    if (h - up < 7) return pick(K.oak, .74 + nail); const w = ((x - DECK.x + 608) % 38) - 19; if (Math.abs(w) < 4.5) return pick(K.oak, .5 - w * .04 + nail); const br = Math.abs(Math.abs(w) - (up % 50) * .76); if (br < 2.2) return pick(K.oak, .34 + nail); return pick(K.oak, .05 + nail * .4); // posts with struts, dark behind them
  }
  // the tails of the Leap are ridges of worn crystal; the needle has a flat top with glowing seams
  if (m === 23 || m === 25) { if (face) m = 17; else { const p = plates(x + noise(x * .07, y * .07) * 10, y * 1.4, m === 25 ? 24 : 18), sm = seam(x, y, 1.1), X = Math.abs(x - SPIRE.x); if (m === 23 && Math.abs(y - SPIRE.y) < 15) return pick(K.trail, p < 1.2 ? .4 : .66 + (plates.id - .5) * .2); if (sm < .012) { out.e = 2; return K.vio[sm < .005 ? 3 : 2]; } return pick(K.nid, p < 1.3 ? .26 : .6 + (plates.id - .5) * .26 + (li - .72) * .4); } }
  if (m === 24) {
    const fine = (noise(x * .35, y * .5) - .5) * .14; if (face) return pick(K.nid, .36 + fine);
    if (y < 1300) { const p = plates(x, y * 1.4, 20); return pick(K.warm, p < 1.3 ? .4 : .7 + (plates.id - .5) * .16 + fine); }
    // the court of the bells: slabs in circles, with a rim and a ring of bronze
    if (x < 4000) { const q = Math.hypot((x - BELLCOURT.x) / BELLCOURT.a, (y - BELLCOURT.y) / BELLCOURT.b), E = q * 4, k = Math.floor(E), f = E - k, n = 8 + k * 6, a = (Math.atan2((y - BELLCOURT.y) / BELLCOURT.b, (x - BELLCOURT.x) / BELLCOURT.a) + 7) * n / TAU; if (q > .965 || Math.abs(q - .75) < .014) return pick(K.gold, .5 + fine); return pick(K.nid, f < .05 || Math.abs(a % 1 - .5) > .5 - .05 / (E + .3) ? .24 : .62 + (ih(Math.floor(a), k) - .5) * .2 + fine); }
    if (x < 5200) { const E = Math.hypot((x - RINGS.x) / RINGS.a, (y - RINGS.y) / RINGS.b), k = Math.floor(E), f = E - k, a = Math.atan2((y - RINGS.y) / RINGS.b, (x - RINGS.x) / RINGS.a), n = 12 + k * 12, g = Math.abs((((a + 7) * n / TAU) % 1) - .5); if (k > 0 && f < .045 || k === 2 && f > .965) { out.e = 2; return K.lamp[k === 1 ? 2 : 1]; } return pick(K.nid, g > .5 - .022 / (E + .2) || Math.abs(f - .5) < .012 ? .2 : .66 - k * .1 + (ih(Math.floor((a + 7) * n / TAU), k * 2 + (f > .5 ? 1 : 0)) - .5) * .16 + fine); }
    const X = Math.abs(x - HALVES.x), p = plates(x, y * 1.4, 19); if (X > HALVES.w - 5 || y > HALVES.y2 - 5 || y < HALVES.y1 + 5) return pick(K.brick, .78 + fine); return pick(X < 34 ? K.brick : K.slate, p < 1.3 ? .22 : .56 + (plates.id - .5) * .22 + fine);
  }
  if (m === 10 && !face) return pick(K.trail, .58 + (li - .72) * .5 + (fbm(x * .05, y * .07) - .5) * .4 + (noise(x * .3, y * .4) - .5) * .12);
  if (m === 3 || m === 10) {
    if (!face) { const e = fbm(x * .03, y * .045), p = plates(x + noise(x * .07, y * .07) * 12, y * 1.4, 30), pl = Math.abs(x - PLATE[0]) < 340 && Math.abs(y - PLATE[1]) < 150; if (pl && seam(x, y, .7) < .011) { out.e = 2; return K.vio[seam(x, y, .7) < .005 ? 3 : 1]; } return pick(pl || e > .56 ? K.tan : K.rock, p < 1.3 ? .22 : .54 + (plates.id - .5) * .2 + (li - .72) * .5 + (noise(x * .3, y * .4) - .5) * .2); }
    if (rot(x, y) > .24 && seam(x, up, 2) < .013) { out.e = 2; return K.vio[seam(x, up, 2) < .006 ? 3 : 1]; }
    return pick(K.rock, .5 + (noise(x * .16, up * .02 + 5) - .5) * .8 + (noise(x * .02, up * .14) - .5) * .4 - (up < 14 ? .14 : 0) + (h - up < 4 ? .2 : 0));
  }
  if (m === 4 || m === 12 || m === 13 || m === 15 || m === 19) return paintBuilt(x, y, row, face, up - 12, h - 12, dx, dy, li, pick, light);
  // open ground
  const bad = rot(x, y), zn = zone(x, y), G = zn === 1 ? K.ash : zn === 2 ? K.clay : K.sand, n = fbm(x * .02, y * .03), fine = (noise(x * .35, y * .5) - .5) * .12, wx = x + noise(x * .04, y * .05) * 16, wy = y * 1.35 + noise(x * .04 + 9, y * .05) * 16, e = plates(wx, wy, 40), id = plates.id;
  s = .53 + (li - .72) * .85 + (n - .5) * .62 + fine; if (m === 21) { const p = plates(x, y * 1.4, 22); return pick(K.slate, p < 1.3 ? .2 : .5 + (plates.id - .5) * .2 + fine + (n - .5) * .4); }
  if (m === 18) { const g = noise(x * .02 + 9, y * .03), d = Math.abs(Math.hypot((x - CONT.x) / 150, (y - CONT.y) / 92) - 1) * 100, c = Math.min(d, Math.abs(x - CONT.x) > 140 ? Math.abs(y - CONT.y) : 99, y > CONT.y + 80 ? Math.abs(x - CONT.x) : 99); if (c + (noise(x * .1, y * .1) - .5) * 8 < 13) return pick(K.warm, .66 + fine * 1.6 + (plates(x, y * 1.4, 14) < 1.3 ? -.25 : 0)); return pick(K.leaf, .42 + (g - .5) * .5 + fine * 2.4 + (li - .72) * .4); }
  if (m === 6) { const X = x - 3300, Y = (y - 1470) * 1.6, r = Math.hypot(X, Y), a = Math.atan2(Y, X), k = Math.floor(r / 26), cell = Math.floor((a + 7) * (6 + k * 5) / TAU), g = r % 26 < 1.6 || Math.abs(((a + 7) * (6 + k * 5) / TAU) % 1) * r * TAU / (6 + k * 5) < 1.4; if (g && k % 4 === 3 && r % 26 < 1.6) { out.e = 2; return K.vio[2]; } if (e < 1.6 && bad > .5 && noise(x * .017, y * .02 + 60) > .5) { out.e = 2; return K.vio[e < .7 ? 3 : 1]; } return pick(K.nid, g ? .2 : .56 + (ih(cell, k) - .5) * .2 + fine); }
  const rd = lineD(ROAD, x, y), wear = (noise(x * .05, y * .07 + 50) - .5) * 16;
  if (rd + wear < 0) { const p = plates(x + noise(x * .1, y * .1) * 4, y * 1.5, 17); if (plates.id > .1 + smooth01(-12, 0, rd + wear) * .5) { if (bad > .62 && p < 1.4 && noise(x * .03, y * .03) > .5) { out.e = 2; return K.vio[2]; } return pick(K.road, p < 1.5 ? .18 : .62 + (plates.id - .5) * .34 + (li - .72) * .6 + fine); } s += .06; }
  if (slope < 4 && bad > .36 && e < (bad - .3) * 5.2 && noise(x * .017, y * .02 + 60) > .36) { if (e < (bad - .42) * 3) { out.e = 2; return K.vio[e < .5 ? 3 : e < 1.2 ? 2 : 1]; } return K.hole[1]; }
  if (m === 7 || lineD(FURROW, x, y) < 30) {
    // burrow holes with thrown-up earth, and the furrow of the Centipede: broken paving with earth coming through
    let near = 9; if (m === 7) for (const [a, b, r] of HOLES9) near = Math.min(near, holeE(x, y, a, b, r)); if (near < .82) return near < .62 ? K.black : K.hole[near < .72 ? 0 : 1];
    const w = lineD(FURROW, x, y) + (noise(x * .06 + 9, y * .08) - .5) * 20, lump = plates(x + noise(x * .1, y * .1) * 6, y * 1.5, 9); if (near < 1.5 + (noise(x * .1, y * .14) - .5) * .5 || w < 0) { const soft = near < 1.5 ? near - .9 : -w * .03; if (w < 0 && w > -3 && near > 1.5) return pick(K.clay, .24); return pick(K.clay, .3 + soft * .14 + (li - .72) * .9 + (lump < 1.3 ? -.14 : (lump.id ?? plates.id - .5) * .3) + fine); }
    if (m === 7 && w < 16 && plates(x, y * 1.4, 15) > 1.4 && plates.id > .62) return pick(K.clay, .36 + fine); // single stones are missing beside it
  }
  if (m === 7) { const p = plates(x, y * 1.4, 15); return pick(K.brick, p < 1.4 ? .18 : .5 + (plates.id - .5) * .3 + fine); }
  { const e = lineD(TRAIL, x, y) + wear * .5; if (e < 2 && e > -2.5) return pick(K.trail, .26 + (li - .72) * .8 + (n - .5) * .3 + fine); } // a darker worn rim, so that trails can be seen on ground of the same colour
  if (lineD(TRAIL, x, y) + wear * .5 < 0) return pick(K.trail, .66 + (li - .72) * .8 + (n - .5) * .4 + fine);
  // the ground around the humming stone vibrates in rings
  { const r = Math.hypot(x - HUM.x, (y - HUM.y) * 1.7); if (r < 104 && r > 26 && r % 17 < 1.8 && noise(x * .05, y * .05) > .3) { out.e = 2; return K.vio[r < 60 ? 3 : 2]; } }
  { const d = Math.hypot((x - DAWN.x) * .8, (y - 1240) * 1.15) / 190 + (noise(x * .04, y * .05) - .5) * .9 + bay(x, y) * .1; if (d < .8) return pick(K.warm, s + .1 + (noise(x * .5, y * .2) - .5) * .2); } // sand of the savanna that the wind blew in
  if (chalkAt(x, y)) return G[G === K.ash ? 6 : 5];
  { const w = lineD(RIVER, x, y); if (w < 40) { s -= .1; if (noise(x * .05, y * .07) * .7 + noise(x * .22, y * .3) * .3 + bay(x, y) * .12 > .5 + Math.max(0, w) * .008) return pick(K.moss, s + .06 + (noise(x * .5, y * .6) - .5) * .5); } }
  if (noise(x * .009 + 7, y * .012 + 3) > .44 && slope < 4 && e < .95) return pick(G, s - .3);
  if (bad > .3) s -= (bad - .3) * .34; s -= smooth01(-190, 0, edge(x, y)) * .22; return pick(G, s + (id - .5) * .09);
}
const SUNC = R('#2a1210 #5a2a18 #8a4420 #c86a24 #e88c30 #f8b048 #ffd070 #fff4c0');
// walls, roofs and domes; up and h count from the foot of the building
function paintBuilt(x, y, row, face, up, h, dx, dy, li, pick, light) {
  built(x, y); let p = built.p; if (!p) return pick(K.brick, .4); const X = x - p.x, Y = y - p.y, fine = (noise(x * .3, row * .35) - .5) * .16, st = p.s, C0 = st === 'nid' ? K.nid : st === 'warm' ? K.warm : st === 'house' ? K.brick : K.slate;
  const bricks = (w, hh) => { const r = Math.floor(up / hh), u = x + (r & 1) * w / 2, g = ((up % hh) + hh) % hh < 1 || ((u % w) + w) % w < 1; return g ? -.2 : (ih(Math.floor(u / w), r) - .5) * .2; };
  if (p.t === 'dome') {
    const d = Math.hypot(X, Y * FLATR), z = Math.sqrt(Math.max(0, 1 - (d / p.r) ** 2)); if (h > p.h + p.r * p.q + 2) return pick(st === 'nid' ? K.nid : K.gold, st === 'nid' ? .8 : .5);
    // a hole in the dome: jagged edge, dark inside
    if (p.broke) { const b = Math.hypot(X - p.r * .34, (up - p.h - p.r * p.q * .55) * 1.1) - p.r * .3 + (noise(x * .2, row * .2) - .5) * p.r * .34; if (b < 0) return b > -2 && up < p.h + p.r * p.q * .55 ? pick(C0, .9) : K.hole[b < -p.r * .16 ? 0 : 1]; if (b < 2) return pick(C0, .16); }
    let v = .5 - X / p.r * .32 + z * .16 - Math.max(0, Y / p.r) * .12 + fine; const a = Math.atan2(Y * FLATR, X);
    if (p.crack) { const c = Math.abs(X - 14 + (noise(d * .06, 4) - .5) * 44); if (Y > 0 && c < 3.4 * (1 - d / p.r * .6)) return light(K.brew, c < 1.4 ? 4 : 1); if (d < p.hole + 16) v += .3 * (1 - (d - p.hole) / 16); }
    if (p.ribs) { const t = ((a / TAU * p.ribs) % 1 + 1) % 1, w = Math.abs(t - .5) * TAU / p.ribs * d; if (w < 1.3) return pick(C0, v + .22); if (w < 2.6) return pick(C0, v - .2); } else if (Math.floor(z * 9) !== Math.floor((z + .02) * 9)) v -= .1;
    if (st === 'warm' && noise(x * .06, y * .06 + z * 3) > .68) v -= .14; return pick(C0, v);
  }
  if (st === 'sun') {
    if (!face) return pick(K.warm, .7 + fine); const top = 92, out1 = (u, v, w, hh) => v < hh ? w - Math.abs(u) : w - Math.hypot(u, (v - hh) * .92), e = out1(X, up - 8, 54, top);
    // the other side: a low sun, a flat tree, dark hills and high grass
    if (e > 0 && up > 8) { const v = up - 8, sun = Math.hypot(X + 16, v - 50), hillH = 30 + Math.sin(X * .06 + 1) * 5, gr = 9 + noise(X * .5, 3) * 13, tx = X - 24, leaf = Math.abs(tx - 1) < 25 - Math.max(0, v - 74) * 1.7 - Math.max(0, 74 - v) * 5 && v > 69 && v < 86 - Math.abs(tx) * .2, trunk = v < 74 && Math.abs(tx + (v - 30) * .05) < 2 || v > 52 && v < 73 && Math.abs(Math.abs(tx) - (v - 52) * .6) < 1.5;
      if (v < gr) return light(SUNC, v < gr - 5 ? 0 : 1); if (leaf || trunk && v > 12) return light(SUNC, 0); if (sun < 19) return light(SUNC, 7); if (v < hillH) return light(SUNC, v > hillH - 2 ? 3 : 2); return light(SUNC, clamp(Math.floor(6.7 - sun * .036 + bay(x, row) * .9), 3, 6)); }
    if (e > -11) { const k = Math.floor(up < top + 8 ? up / 15 : Math.atan2(up - top - 8, X) * 5 + 40), line = up < top + 8 ? up % 15 < 1.2 : Math.abs((Math.atan2(up - top - 8, X) * 5 + 40) % 1) < .09; return pick(K.warm, (e > -2 ? .95 : line ? .3 : .78 + (ih(k, 5) - .5) * .16) + fine); }
    // a frieze of small suns over the arch
    if (up > h - 20 && up < h - 5) { const u = ((X + 192) % 24) - 12, r = Math.hypot(u, up - h + 12.5); if (r < 3.4) return light(K.lamp, 2); if (r < 6.5 && Math.abs(Math.atan2(up - h + 12.5, u) * 8 / TAU % 1) < .3) return K.warm[6]; }
    return pick(K.warm, (up > h - 4 || Math.abs(up - h + 22) < 1.5 ? .8 : .46) + bricks(22, 13) * .8 + fine - (up < 8 ? .12 : 0) - Math.max(0, Math.abs(X) - 80) * .006);
  }
  if (!face) { // flat tops and roofs
    if (p.t === 'gable') { const k = Math.abs(X); return pick(C0, (X < 0 ? .62 : .38) + (k < 2 ? .2 : 0) + (Math.floor(k * 1.2 + (Math.floor(y / 7) & 1) * 3) % 6 < 1 ? -.14 : 0) + (((y % 7) + 7) % 7 < 1 ? -.12 : 0) + fine); }
    if (st === 'house' && !p.ruin) { const a = Math.abs(X - (p.id % 3 - 1) * 14), b = Math.abs(Y + 4); if (a < 9 && b < 7) return a > 7.5 || b > 5.5 ? pick(K.dead, .75) : pick(K.dead, .35 + (Math.floor(X + 50) % 4 === 0 ? -.2 : 0)); }
    const rim = p.par && (Math.abs(X) > p.w - 5 || Math.abs(Y) > p.d - 5); return pick(C0, (rim || p.t === 'vat' || p.t === 'ring' || p.bat ? .74 : .5) + (li - .72) * .3 + fine + (st === 'house' && noise(x * .08, y * .08) > .66 ? -.16 : 0));
  }
  if (p.t === 'vat' || p.t === 'cyl') {
    const u = clamp(X / p.r, -1, 1), turn = Math.asin(u) * p.r; let v = .55 - u * .3 - Math.abs(u) ** 6 * .2 + fine;
    if (st === 'vat') { if (p.t === 'vat') { const hoop = [18, 66, 112].some(a => up > a && up < a + 9); if (hoop) return Math.abs(((turn + 300) % 20) - 10) < 1.5 && Math.abs((up % 48) - 22) < 3 ? K.slate[6] : pick(K.slate, v + .24 + (noise(x * .2, up * .3) - .5) * .2); if (h - up < 9) return pick(K.oak, v + .26); const g = !SYMBOLS ? 9 : p.n ? mu(X / 1.5, (up - 54) / 1.5) : sigma2((X + 14) / 1.5, (up - 50) / 1.5); if (g < 2.1) return light(K.brew, g < 1 ? 5 : 3); if (g < 3.6) return K.slate[0];
      const run = noise(turn * .05 + p.n * 9, 3), len = (run - .58) * 420; if (h - up < Math.min(len, Math.abs(X) < 62 ? 26 : 200) && Math.abs(noise(turn * .16 + p.n, up * .02) - .5) < .22) return light(K.brew, 3 + Math.floor(noise(x * .2, up * .1) * 3)); if (((turn + 304) % 19) < 1.3) v -= .26; return pick(K.oak, v + (ih(Math.floor((turn + 304) / 19), p.n + 3) - .5) * .2 + (noise(turn * .3, up * .03) - .5) * .18); } return pick(K.slate, v); }
    if (p.spike) return pick(C0, v + .1); const n = Math.round(p.r / 9), q = Math.asin(u) / Math.PI * n, w = (q - Math.round(q)) * Math.PI * p.r / n * Math.sqrt(1 - u * u * .9);
    if (h - up < 6 || Math.abs(up - (p.h - 14)) < 1.5) return pick(C0, v + .22); if (st === 'nid') { const f = up - (p.r > 100 ? 63 : p.h - 48); if (arch(w, f, 3.6, p.r > 100 ? 11 : 22)) return p.r > 100 || ih(Math.round(q), p.id) > .55 ? light(K.brew, 1 + Math.floor(f / 9)) : K.hole[0]; if (arch(w, f + 2, 5.4, p.r > 100 ? 13 : 24)) return pick(C0, v + .22); }
    else if (p.r > 40) { const f = up - 8; if (roundArch(w, f, 4.6, 14)) return ih(Math.round(q), p.id) > .6 ? light(K.lamp, 1 + Math.floor(f / 9)) : K.warm[0]; if (roundArch(w, f + 1, 6.4, 15)) return pick(C0, v + .16); }
    return pick(C0, v + bricks(st === 'nid' ? 13 : 16, 8) * .5);
  }
  if (p.t === 'ring') { const w = ((x % 30) + 30) % 30 - 15; if (h - up < 4) return pick(C0, .84); if (roundArch(w, up, 7.5, 15)) return ih(Math.floor(x / 30), 9) > .74 ? light(K.lamp, Math.floor(up / 9)) : pick(C0, .06 + up * .004); if (roundArch(w, up + 1, 9.6, 16)) return pick(C0, .74 + fine); return pick(C0, .5 + fine + X / p.a * -.12 + bricks(17, 8) * .5 + (up < 5 ? -.12 : 0)); }
  if (st === 'nid') {
    let v = .52 + fine; if (p.portal) { const v2 = up; if (arch(X, v2, 17, 30)) { const g = 1 - v2 / 62; return Math.abs(X) < 1 ? K.hole[1] : light(K.brew, Math.floor(g * 3 + bay(x, row))); } if (arch(X, v2, 22, 33)) return pick(C0, .84); if (arch(X, v2, 26, 36)) return pick(C0, .24); const rs = Math.hypot(X, v2 - 83); if (rs < 13) return rs % 5 < 1.2 || Math.abs(Math.atan2(v2 - 83, X) * 8 / TAU % 1) < .16 ? K.nid[1] : light(K.brew, 2 + Math.floor(bay(x, row) * 2)); if (rs < 16 || h - up < 5) return pick(C0, .86); }
    else { if (Y > p.d) return pick(C0, .7 + fine); const w = (Math.abs(X) + 18) % 46 - 27; if (h - up < 7) return pick(C0, .8); if (arch(w, up - 11, 6, 24)) return Math.abs(w) < .7 || (up % 11) < 1 ? K.nid[0] : ih(Math.floor((X + 400) / 46), 2) > .4 ? light(K.brew, Math.floor((up - 10) / 16)) : K.hole[1]; if (arch(w, up - 9, 8.4, 26)) return pick(C0, .74); }
    return pick(C0, v + bricks(14, 8) * .6);
  }
  if (st === 'tomb') {
    if (p.tomb) { if (Math.abs(X) < 17 && up < 34) return Math.abs(((X + 60) % 6) - 3) < 1 || up % 12 < 1.4 ? K.road[4] : K.hole[1]; if (Math.abs(X) < 21 && up < 38) return pick(C0, .86); if (h - up < 5) return pick(C0, .88); for (const q of [-50, 0, 50]) if (kay(X - q, up - (q ? 34 : 74), q ? 9 : 13) < 1.5) return light(K.brew, q ? 2 : 4); }
    else if (p.w > 26 && p.w < 50 && Math.abs(X) < 2.4 && (up % 34) > 18 && (up % 34) < 29 && up > 18) return K.hole[0]; else if (p.w > 26 && p.w < 40 && kay(X, up - 34, 8) < 1.3) return K.road[4];
    return pick(C0, .6 + bricks(15, 9) + fine - (up < 8 ? .14 : 0) + (h - up < 3 ? .2 : 0));
  }
  // houses
  const low = p.up || 0, f = up - low, lit = ih(p.id, 41) > .5; if (!p.ruin) { if (!p.up && Math.abs(X - p.door) < 7 && up < 20) return Math.abs(X - p.door) > 5.6 || up > 18.4 ? K.brick[4] : lit ? light(K.lamp, up < 10 ? 1 : 0) : K.hole[0]; for (let k = 0; k < 4; k++) { const b = (p.up ? 8 : 28) + k * 27; if (f > b && f < b + 11 && b + 17 < p.h - low) { const w = ((X + 200) % 25) - 12.5; if (Math.abs(w) < 4) return lit && ih(Math.floor((X + 200) / 25), k + p.id) > .62 ? light(K.lamp, 1 + (f - b > 5)) : K.hole[0]; if (Math.abs(w) < 5.6 && f - b < 1.6) return K.brick[4]; } } }
  return pick(K.brick, .56 + fine + (noise(x * .045, up * .05 + p.id) > .5 ? bricks(11, 6) : 0) + (h - up < 4 ? .18 : 0) - (f < 7 ? .1 : 0) + (noise(x * .02 + p.id, up * .03) - .5) * .2);
}
// how high things can reach up here: this much land south of a square has to be looked at too
function tallest(X0, R0) { const X = X0 + 128; return R0 < 1300 ? 430 : R0 < 1420 && Math.abs(X - 3300) < 600 ? 300 : X < 1500 && R0 < 3200 ? 240 : Math.abs(X - 4490) < 620 && R0 < 3600 && R0 > 3000 ? 190 : Math.abs(X - 5720) < 520 ? 180 : X < 500 || X > 6000 ? 240 : 165; }
const MOVES = new Set([9, 14]); // water and the glowing brew
// ---------------------------------------------------------------- where you can walk
const CLIMB = [0, 0, 1, 0, 1, 1, 0, 0, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0];
function solid(x, y) {
  if (x < 18 || x > WW - 18 || y < 1062 || y > WH - 40) return true; const h = yOf(x, y), m = heightAt.m; if (CLIMB[m]) return true;
  return Math.max(Math.abs(yOf(x + 3, y) - h), Math.abs(yOf(x - 3, y) - h), Math.abs(yOf(x, y + 3) - h), Math.abs(yOf(x, y - 3) - h)) > 5;
}
