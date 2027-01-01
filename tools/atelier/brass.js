// What lies over the world while you walk in it: a medallion for each button, the board the place's name hangs on, its chain, and the scroll that brings news.
// The medallions are seen at forty pixels, so each is one bold thing on one colour.
import * as K from './kit.js';
const { solid, rock, gold, oval, cloth, shape, limb, ball, curve, rnd, T } = K, X = 150, Y = 180;
const start = (C, L = [88, 84], glow = '#fff3c8') => { C.L = L; C.ink = '#170a12'; C.glow = glow; C.to('body'); }, out = (o = {}) => ({ bloom: 0.2, vig: 0, con: 0.34, sat: 1.2, ...o });
const PAPER = ['#6a4428', '#b88a58', '#ecd0a0', '#fff2d4', '#ffffff'], RED = ['#2c060e', '#7c1620', '#c8382c', '#f88454', '#ffe0b0'], EGG = ['#3c2450', '#7c5494', '#c8a0d0', '#f6e0f0', '#ffffff'], TWIG = ['#1a0c08', '#4a2814', '#8c5628', '#cc9450', '#f8d898'], HIDE = ['#1e0c0a', '#54281a', '#9c5a30', '#d89858', '#ffe0a8'];
const inside = (C, P, f) => { const g = C.g; g.save(); C.poly(P); g.clip(); f(g); g.restore(); };
/** A ring of gold round a pool of enamel, deep at the edge and bright behind whatever stands in it. */
const medallion = (cols, draw) => C => {
  start(C); const P = oval(X, Y, 112); gold(C, [oval(X, Y, 130)], { R: 15, lw: 2.4, gloss: 1.2, hole: oval(X, Y, 106) });
  inside(C, P, g => { const G = g.createRadialGradient(X - 16, Y - 24, 8, X, Y, 112); G.addColorStop(0, cols[2]); G.addColorStop(0.5, cols[1]); G.addColorStop(1, cols[0]); g.fillStyle = G; g.fillRect(0, 0, 300, 360); g.globalAlpha = 0.16; g.fillStyle = cols[2]; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(a) * 130, Y + Math.sin(a) * 130); g.lineTo(X + Math.cos(a + 0.2) * 130, Y + Math.sin(a + 0.2) * 130); g.fill(); } g.globalAlpha = 1; });
  C.L = [88, 84]; draw(C); inside(C, P, g => { g.lineWidth = 10; g.strokeStyle = '#0a041066'; C.poly(P); g.stroke(); }); C.line(P.concat([P[0]]), 2.2, C.ink);
  for (let i = 0; i < 4; i++) { const a = 0.7854 + i * 1.5708; ball(C, X + Math.cos(a) * 119, Y + Math.sin(a) * 119, 10, cols.slice(0, 3).concat('#ffffff'), { hatch: 0, gloss: 1.6, lw: 1.8 }); } return out();
};
/** One card, seen from the back, turned about its foot. */
const card = (C, x, y, s, rot, face = RED, star = true) => { const q = str => shape(T(str, x, y, s, rot)); gold(C, [q('-36,-96! 36,-96! 40,-92 40,0 36,4! -36,4! -40,0 -40,-92')], { R: 6, lw: 2.2 }); solid(C, [q('-31,-87! 31,-87! 31,-5! -31,-5!')], face, { R: 24, hatch: 0, lw: 1.6 }); if (star) gold(C, [q('0,-74! 6,-52! 22,-46! 6,-40! 0,-18! -6,-40! -22,-46! -6,-52!')], { R: 5, lw: 1.6 }); };
const both = f => { f(1); f(-1); };
const plank = C => { start(C, [150, 60]); const box = (x, y, w, h, r) => shape(`${x + r},${y}! ${x + w - r},${y}! ${x + w},${y + r}! ${x + w},${y + h - r}! ${x + w - r},${y + h}! ${x + r},${y + h}! ${x},${y + h - r}! ${x},${y + r}!`);
  gold(C, [box(6, 112, 288, 136, 16)], { R: 7, lw: 2.2 }); rock(C, [box(17, 123, 266, 114, 11)], ['#0c0710', '#1e1120', '#2c1a2a', '#3c2634', '#543a42'], { R: 14, hatch: 0.25, lw: 2, drop: 0, tex: (x, y) => (K.fbm(x / 90, y / 5) - 0.5) * 0.34 }); gold(C, [box(24, 130, 252, 100, 8)], { R: 1.6, lw: 0.7, hole: box(26.4, 132.4, 247.2, 95.2, 7) });
  for (const x of [22, 278]) for (const y of [128, 232]) { gold(C, [oval(x, y, 12)], { R: 7, lw: 1.8, gloss: 1.3 }); ball(C, x, y, 4.6, RED, { hatch: 0, gloss: 1.6, lw: 1 }); } return out({ bloom: 0.12 }); };
const scroll = C => { start(C, [150, 60]); cloth(C, ['26,124! 274,124! 274,236! 26,236!'], ['#a87844', '#dcb478', '#f6dcaa', '#fff0cc', '#fffaf0'], [], { R: 30, hatch: 0, lw: 2 }); for (const y of [133, 227]) C.line([[30, y], [270, y]], 1.6, '#a8702c', 0.8);
  for (const x of [25, 275]) { solid(C, [shape(`${x - 13},118! ${x + 13},118! ${x + 13},242! ${x - 13},242!`)], ['#8a5c30', '#c89858', '#f0d09c', '#fff0d0', '#ffffff'], { R: 14, lw: 2.2, hatch: 0 }); for (const y of [118, 242]) gold(C, [shape(`${x - 16},${y - 5}! ${x + 16},${y - 5}! ${x + 16},${y + 5}! ${x - 16},${y + 5}!`)], { R: 5, lw: 1.8 }); } return out({ bloom: 0.1 }); };
/** The page people's words are written on: thick paper in a narrow gold frame, a line of ink inside it, and a stone at each corner. */
const page = C => { start(C, [150, 60]); const box = (x, y, w, h) => shape(`${x},${y}! ${x + w},${y}! ${x + w},${y + h}! ${x},${y + h}!`); gold(C, [box(5, 105, 290, 150)], { R: 6, lw: 2.2 }); C.fill(box(12.4, 112.4, 275.2, 135.2), C.ink); solid(C, [box(14, 114, 272, 132)], ['#b08a58', '#e4c894', '#f8e8c4', '#fdf3da', '#fffaec'], { R: 20, hatch: 0, lw: 0, drop: 0, tex: (x, y) => (K.fbm(x / 120, y / 26) - 0.5) * 0.12 }); C.line(box(21, 121, 258, 118).concat([[21, 121]]), 1.5, '#b07c38', 0.85); for (const d of [0, 1]) for (const e of [0, 1]) { const fx = x => (d ? 300 - x : x), fy = y => (e ? 360 - y : y); gold(C, [oval(fx(13), fy(113), 12)], { R: 7, lw: 2, gloss: 1.3 }); ball(C, fx(13), fy(113), 5.2, ['#04282c', '#149084', '#a0ffe4', '#ffffff'], { hatch: 0, gloss: 1.6, lw: 1 }); } return out({ bloom: 0.08 }); };
export default {
  'hud-journal': medallion(['#2c0812', '#8c1c28', '#e8683c'], C => {
    both(d => solid(C, [shape(T('0,-38! 40,-56 80,-44! 84,46! 42,36 0,56!', X, Y + 2, 1, 0, d))], ['#1c0a10', '#44202c', '#7c4438', '#b87848', '#f0c080'], { R: 14, lw: 2.6, hatch: 0 }));
    both(d => solid(C, [shape(T('0,-40! 34,-58 72,-48! 74,34! 36,24 0,44!', X, Y - 2, 1, 0, d))], PAPER, { R: 26, lw: 2.4, hatch: 0 }));
    for (let i = 0; i < 4; i++) both(d => C.line(curve(T(`12,${-26 + i * 15},1 36,${-40 + i * 15},1 62,${-34 + i * 15},1`, X, Y, 1, 0, d), false, 8), 3.4, '#8a4a34', 0.85)); C.line([[X, Y - 42], [X, Y + 44]], 3, '#4a2018'); solid(C, [shape(`${X + 14},${Y + 30}! ${X + 32},${Y + 24}! ${X + 32},${Y + 84}! ${X + 23},${Y + 74}! ${X + 14},${Y + 88}!`)], RED, { R: 8, lw: 2.2, hatch: 0 });
  }),
  'hud-map': medallion(['#04222c', '#0c6470', '#48c8b8'], C => {
    const fold = (x, a, b, c) => solid(C, [[[x, Y - 50 + a], [x + 52, Y - 50 + b], [x + 52, Y + 50 + b], [x, Y + 50 + a]]], c, { R: 30, lw: 2.6, hatch: 0 }); fold(72, 0, 14, PAPER); fold(124, 14, 0, ['#4e3018', '#98683c', '#d4b07c', '#f4dcae', '#ffffff']); fold(176, 0, 14, PAPER);
    for (let i = 0; i < 6; i++) { const t = i / 5; C.fill(oval(90 + t * 92, Y + 34 - t * 46 - Math.sin(t * 6) * 13, 5.2), '#8a2c20'); } C.line([[186, Y - 32], [212, Y - 6]], 8, '#b81c1c'); C.line([[212, Y - 32], [186, Y - 6]], 8, '#b81c1c'); C.fill(shape(`84,${Y - 22}! 96,${Y - 36}! 108,${Y - 18}!`), '#3c8050'); C.fill(shape(`194,${Y + 32}! 206,${Y + 18}! 218,${Y + 36}!`), '#3c8050');
  }),
  'hud-cards': medallion(['#100c34', '#3a3494', '#9c94f4'], C => { card(C, 158, 236, 0.96, 17, ['#101c34', '#1c4a70', '#3c94b0', '#a4ecec', '#ffffff'], false); card(C, 146, 242, 1.16, -5); }),
  'hud-hands': medallion(['#06220f', '#1c6a3c', '#7ccc64'], C => { const F = [['#101c34', '#1c4a70', '#3c94b0', '#a4ecec', '#ffffff'], ['#201038', '#54348c', '#9c74d0', '#e0c4f8', '#ffffff'], ['#3a2008', '#9c6414', '#ecb438', '#fff0a0', '#ffffff'], ['#0c2a1a', '#1c6a4c', '#4cb47c', '#c0f4c0', '#ffffff'], RED]; for (let i = 0; i < 5; i++) { const a = -52 + i * 26; card(C, 150 + Math.sin(a * 0.0175) * 26, 262 - Math.cos(a * 0.0175) * 26, 0.86, a, F[i], false); } gold(C, [shape('112,246 150,224 188,246 176,266 150,272 124,266')], { R: 12, lw: 2.4, gloss: 1.2 }); ball(C, 150, 247, 9, RED, { hatch: 0, gloss: 1.6, lw: 1.6 }); }),
  'hud-nest': medallion(['#2c1404', '#a45c14', '#ffc850'], C => {
    solid(C, [shape(`${X},${Y - 78} ${X + 38},${Y - 40} ${X + 48},${Y + 10} ${X + 30},${Y + 50} ${X - 30},${Y + 50} ${X - 48},${Y + 10} ${X - 38},${Y - 40}`)], EGG, { R: 44, lw: 2.8, hatch: 0, gloss: 0.9 }); for (const [x, y, r] of [[-22, -22, 6], [20, -44, 5], [24, 0, 7], [-10, 4, 5], [-2, -58, 4]]) C.fill(oval(X + x, Y + y, r, r * 0.8), '#6c3c84', 0.8);
    C.line([[X - 36, Y - 10], [X - 16, Y - 24], [X - 6, Y - 6], [X + 10, Y - 28], [X + 22, Y - 12], [X + 41, Y - 26]], 9, '#5a2c0c'); C.line([[X - 36, Y - 10], [X - 16, Y - 24], [X - 6, Y - 6], [X + 10, Y - 28], [X + 22, Y - 12], [X + 41, Y - 26]], 5, '#ffd24c'); const R = rnd(11);
    for (let k = 0; k < 20; k++) { const y = Y + 30 + (k % 5) * 10, w = 78 - Math.abs(k % 5 - 1.5) * 9, j = () => (R() - 0.5) * 16; solid(C, [limb(`${X - w},${y - 12 + j()},3.4 ${X - w * 0.3},${y + 8 + j() * 0.5},5.4 ${X + w * 0.4},${y + 8 + j() * 0.5},5.4 ${X + w},${y - 12 + j()},3`)], TWIG, { R: 6, lw: 1.5, hatch: 0 }); }
  }),
  'hud-more': medallion(['#14141e', '#48506c', '#a8b4cc'], C => {
    gold(C, [limb(`${X - 52},${Y - 18},6 ${X - 44},${Y - 66},6 ${X},${Y - 84},6.4 ${X + 44},${Y - 66},6 ${X + 52},${Y - 18},6`)], { R: 6, lw: 2.2 }); solid(C, [shape(`${X - 62},${Y - 26} ${X},${Y - 34} ${X + 62},${Y - 26} ${X + 74},${Y + 40} ${X + 50},${Y + 68} ${X - 50},${Y + 68} ${X - 74},${Y + 40}`)], HIDE, { R: 30, lw: 2.8, hatch: 0.3 }); solid(C, [shape(`${X - 64},${Y - 28} ${X},${Y - 38} ${X + 64},${Y - 28} ${X + 60},${Y + 8} ${X},${Y + 34} ${X - 60},${Y + 8}`)], ['#2c100c', '#743820', '#c0743c', '#f0b870', '#fff0c8'], { R: 20, lw: 2.6, hatch: 0.3 });
    gold(C, [shape(`${X - 15},${Y + 10}! ${X + 15},${Y + 10}! ${X + 15},${Y + 46}! ${X},${Y + 54}! ${X - 15},${Y + 46}!`)], { R: 7, lw: 2.2, gloss: 1.3 }); C.fill(oval(X, Y + 28, 5), '#2a0e0a'); C.fill([[X - 2.4, Y + 28], [X + 2.4, Y + 28], [X + 3.6, Y + 42], [X - 3.6, Y + 42]], '#2a0e0a');
  }),
  'hud-look': medallion(['#0a1030', '#243c8c', '#74a8f0'], C => {
    const lid = shape(`${X - 88},${Y}! ${X - 44},${Y - 44} ${X},${Y - 56} ${X + 44},${Y - 44} ${X + 88},${Y}! ${X + 44},${Y + 40} ${X},${Y + 50} ${X - 44},${Y + 40}`); gold(C, [lid], { R: 10, lw: 2.6, gloss: 1.2 }); const in2 = shape(`${X - 70},${Y - 1}! ${X - 36},${Y - 32} ${X},${Y - 42} ${X + 36},${Y - 32} ${X + 70},${Y - 1}! ${X + 36},${Y + 28} ${X},${Y + 36} ${X - 36},${Y + 28}`); solid(C, [in2], ['#8a94b0', '#d8e0ec', '#ffffff', '#ffffff'], { R: 20, lw: 2.4, hatch: 0 });
    inside(C, in2, () => { ball(C, X, Y - 3, 34, ['#3a1404', '#a8480c', '#ffb02c', '#fff0a0', '#ffffff'], { hatch: 0, lw: 2.2 }); C.fill(oval(X, Y - 3, 16), '#12061a'); C.fill(oval(X - 11, Y - 15, 8), '#ffffff'); });
  }),
  'hud-plank': plank, 'hud-scroll': scroll, 'hud-page': page,
  'hud-chain': C => { start(C); for (let i = 0; i < 5; i++) { const y = 60 + i * 60; gold(C, [oval(X, y, i % 2 ? 9 : 21, 38)], { R: 7, lw: 2.4, hole: i % 2 ? undefined : oval(X, y, 9, 26) }); } return out(); },
};
