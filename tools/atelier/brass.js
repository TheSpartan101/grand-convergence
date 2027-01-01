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
/** The ribbon a match ends under. Won, it is silk with a gold hem and lies on laurel; lost, it is dull, frayed at the ends, and lies on bare twigs. */
const ribbon = won => C => {
  start(C, [150, 40]); const SILK = won ? ['#02191c', '#07393c', '#0e5a58', '#1f8a7c', '#8fe8cc'] : ['#120a18', '#281a34', '#3e2c4c', '#5c4868', '#a08cac'], DEEP = won ? ['#010e10', '#04262a', '#083e40', '#12605a', '#4ca894'] : ['#0a0510', '#180e22', '#281a34', '#3c2c48', '#6c5878'], hem = won ? '#f0c860' : '#8a7890';
  both(f => {
    const x = v => 150 + f * v;
    if (won) for (let i = 0; i < 9; i++) for (const d of [-1, 1]) { const t = i / 8, a = (f > 0 ? 0 : 180) + f * d * (34 + 16 * t); K.leaf(C, x(74 + 62 * t), 178 + d * (29 - 23 * t), a, 27 - 8 * t, 7.6 - 2.4 * t, [['#3a2408', '#b07c1c', '#ffe9a0'], ['#4a2c0a', '#d89e34', '#fff6cc']][i % 2], 0.25 * d * f, { lw: 0.9 }); }
    else for (const [y, r, n] of [[-20, -26, 1], [20, 24, 2], [0, -4, 0]]) C.ribbon(curve(`${x(84)},${176 + y},2.6 ${x(112)},${176 + y * 1.5 + r * 0.16},1.8 ${x(140)},${176 + y * 1.3 + r * 0.5 + n},0.5`, false, 12), 2.4, TWIG, { strands: 2, lw: 0.8 });
    const end = won ? `${x(76)},166! ${x(140)},160! ${x(124)},182! ${x(142)},207! ${x(76)},212!` : `${x(76)},166! ${x(136)},162! ${x(130)},170! ${x(139)},176! ${x(127)},183! ${x(137)},190! ${x(129)},196! ${x(136)},207! ${x(76)},212!`;
    solid(C, [shape(end)], DEEP, { R: 18, hatch: 0.3, lw: 2 }); C.line([[x(80), 171], [x(won ? 131 : 126), 166]], 1.5, hem, 0.85); C.line([[x(80), 206], [x(won ? 133 : 128), 202]], 1.5, hem, 0.85);
    C.fill(shape(`${x(106)},204! ${x(76)},212! ${x(84)},196!`), '#060208', 0.9);
  });
  solid(C, [shape('40,154! 95,148 150,146 205,148 260,154! 260,204! 205,198 150,196 95,198 40,204!')], SILK, { R: 24, hatch: 0.22, lw: 2.2, tex: (x, y) => (K.fbm(x / 110, y / 12) - 0.5) * 0.2 });
  for (const [y, w] of [[153, 1.9], [157, 0.7], [191, 0.7], [195, 1.9]]) C.line(curve(`43,${y + 6},1 95,${y + 1.4},1 150,${y - 0.4},1 205,${y + 1.4},1 257,${y + 6},1`, false, 16), w, hem, won ? 0.95 : 0.7);
  if (won) both(f => { gold(C, [oval(150 + f * 98, 177, 7.5)], { R: 5, lw: 1.5 }); ball(C, 150 + f * 98, 177, 3.8, RED, { hatch: 0, gloss: 1.6, lw: 0.9 }); });
  return out({ bloom: won ? 0.16 : 0.06, sat: won ? 1.2 : 1 });
};
/** The page people's words are written on: thick paper in a narrow gold frame, a line of ink inside it, and a stone at each corner. */
const page = C => { start(C, [150, 60]); const box = (x, y, w, h) => shape(`${x},${y}! ${x + w},${y}! ${x + w},${y + h}! ${x},${y + h}!`); gold(C, [box(5, 105, 290, 150)], { R: 6, lw: 2.2 }); C.fill(box(12.4, 112.4, 275.2, 135.2), C.ink); solid(C, [box(14, 114, 272, 132)], ['#b08a58', '#e4c894', '#f8e8c4', '#fdf3da', '#fffaec'], { R: 20, hatch: 0, lw: 0, drop: 0, tex: (x, y) => (K.fbm(x / 120, y / 26) - 0.5) * 0.12 }); C.line(box(21, 121, 258, 118).concat([[21, 121]]), 1.5, '#b07c38', 0.85); for (const d of [0, 1]) for (const e of [0, 1]) { const fx = x => (d ? 300 - x : x), fy = y => (e ? 360 - y : y); gold(C, [oval(fx(13), fy(113), 12)], { R: 7, lw: 2, gloss: 1.3 }); ball(C, fx(13), fy(113), 5.2, ['#04282c', '#149084', '#a0ffe4', '#ffffff'], { hatch: 0, gloss: 1.6, lw: 1 }); } return out({ bloom: 0.08 }); };
const CREAM = ['#a07840', '#ecd8a4', '#fff6dc', '#ffffff', '#ffffff'];
/** The horn of the old music machine, which says how much is playing: 2 a note, 1 only waves, 0 crossed out. */
const horn = n => medallion([['#1a1218', '#54383c', '#a88878'], ['#0c1c30', '#2c5478', '#90c8e8'], ['#06241e', '#14705c', '#6ce0b0']][n], C => {
  const t = q => T(q, X - 20, Y + 2, 1.5, -12), G = (q, o = {}) => gold(C, [shape(t(q))], { R: 8, lw: 2.6, gloss: 1.2, ...o }); G('-42,-10! -24,-12 -8,-22 8,-42 14,-44 16,0 14,44 8,42 -8,22 -24,12 -42,10!', { R: 14 }); const [mx, my] = t('14,0').split(',').map(Number); C.g.save(); C.g.translate(mx, my); C.g.rotate(-12 * Math.PI / 180); solid(C, [oval(0, 0, 13, 65)], n ? ['#1a0610', '#6a1a2c', '#c8483c', '#ffb070'] : ['#120a10', '#3a2630', '#6a5058', '#b09898'], { R: 10, lw: 2.4 }); C.g.restore(); G('-52,-7! -40,-8! -40,8! -52,7!', { R: 5 }); ball(C, ...t('-56,0').split(',').map(Number), 7, RED, { hatch: 0, lw: 1.6 });
  if (n === 1) for (const [r, w] of [[40, 8], [64, 9]]) { const P = Array.from({ length: 19 }, (_, i) => { const a = -0.21 + (i / 18 - 0.5) * 1.5; return [X + 2 + Math.cos(a) * r, Y - 2 + Math.sin(a) * r, w * Math.sin(Math.PI * (0.12 + 0.76 * i / 18))]; }); solid(C, [limb(P.map(([x, y, q]) => [x, y, q + 2.6]))], ['#0a1a18', '#0a1a18'], { R: 3, lw: 0, hatch: 0, drop: 0 }); solid(C, [limb(P)], CREAM, { R: 5, lw: 0, hatch: 0, drop: 0 }); }
  if (n === 2) { const at = [X + 46, Y + 34]; for (const q of ['0,0', '44,-10']) { const [x, y] = q.split(',').map(Number); solid(C, [oval(at[0] + x - 13, at[1] + y, 17, 13, -0.3)], CREAM, { R: 8, lw: 3, hatch: 0 }); } solid(C, [shape(`${at[0] - 6},${at[1]}! ${at[0] - 6},${at[1] - 80}! ${at[0] + 48},${at[1] - 93}! ${at[0] + 48},${at[1] - 10}! ${at[0] + 38},${at[1] - 8}! ${at[0] + 38},${at[1] - 66}! ${at[0] + 4},${at[1] - 58}! ${at[0] + 4},${at[1]}!`)], CREAM, { R: 5, lw: 3, hatch: 0 }); }
  if (!n) { const L = [[X - 72, Y + 66, 12], [X, Y, 13], [X + 72, Y - 66, 12]]; solid(C, [limb(L)], ['#4a0812', '#b01c28', '#f0503c', '#ffb080', '#fff0d0'], { R: 10, lw: 2.8, hatch: 0, gloss: 1.2 }); }
});
export default {
  'hud-sound': horn(2), 'hud-hush': horn(1), 'hud-mute': horn(0),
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
  // The four that only the bar along the top needs, and the stone beside the purse.
  'hud-world': medallion(['#3a1030', '#b8486c', '#ffc88c'], C => inside(C, oval(X, Y, 107), () => {
    const GREEN = ['#08281c', '#1c6434', '#58ac44', '#c0e878', '#fffff0'], FAR = ['#14283c', '#2c6068', '#64a890', '#c0e8c0', '#ffffff'], WOOD = ['#1e0e08', '#5c341a', '#a8703c', '#e4b878', '#fff0c8'];
    ball(C, X - 58, Y - 34, 25, ['#a84410', '#f08c20', '#ffd250', '#fff4b0', '#ffffff'], { hatch: 0, lw: 2.2 }); solid(C, [shape(`20,${Y + 24} 78,${Y - 14} 138,${Y + 10} 214,${Y - 22} 286,${Y + 16} 286,310! 20,310!`)], FAR, { R: 30, lw: 2.6, hatch: 0.2 }); solid(C, [shape(`20,${Y + 54} 92,${Y + 24} 168,${Y + 40} 286,${Y + 30} 286,310! 20,310!`)], GREEN, { R: 34, lw: 2.6, hatch: 0.25 });
    solid(C, [shape(`96,310! 152,${Y + 84} 112,${Y + 62} 128,${Y + 34} 138,${Y + 34} 134,${Y + 58} 190,${Y + 82} 172,310!`)], PAPER, { R: 12, lw: 2.2, hatch: 0 });
    solid(C, [limb(`${X + 24},${Y + 84},8 ${X + 22},${Y - 84},7`)], WOOD, { R: 8, lw: 2.6, hatch: 0.2 }); solid(C, [shape(T('-62,-15! 34,-17! 56,0! 34,17! -62,15!', X + 33, Y - 52, 1, -5))], RED, { R: 10, lw: 2.6, hatch: 0 }); solid(C, [shape(T('56,-14! -34,-16! -56,0! -34,16! 56,14!', X + 12, Y - 12, 1, 5))], PAPER, { R: 10, lw: 2.6, hatch: 0 });
  })),
  'hud-halls': medallion(['#200a3c', '#6a2ca0', '#d88cf4'], C => {
    both(d => gold(C, [limb(`${X + d * 42},${Y - 46},7 ${X + d * 80},${Y - 50},7 ${X + d * 76},${Y - 6},7 ${X + d * 30},${Y + 10},5.500`)], { R: 7, lw: 2.4 }));
    gold(C, [shape(`${X - 54},${Y - 64}! ${X + 54},${Y - 64}! ${X + 46},${Y - 12} ${X + 15},${Y + 24} ${X + 11},${Y + 48}! ${X + 42},${Y + 66}! ${X + 42},${Y + 76}! ${X - 42},${Y + 76}! ${X - 42},${Y + 66}! ${X - 11},${Y + 48}! ${X - 15},${Y + 24} ${X - 46},${Y - 12}`)], { R: 26, lw: 2.8, gloss: 1.2 });
    gold(C, [oval(X, Y - 64, 56, 14)], { R: 6, lw: 2.4 }); C.fill(oval(X, Y - 63, 46, 8.5), '#4a1c0c'); ball(C, X, Y - 20, 17, RED, { hatch: 0, gloss: 1.6, lw: 2.2 });
  }),
  'hud-codex': medallion(['#34061c', '#a0205c', '#ff8cb0'], C => {
    const q = s => shape(T(s, X, Y, 1, -9)), BLUE = ['#100a34', '#342c90', '#6c70e0', '#bcc4ff', '#ffffff']; solid(C, [q('-48,-62! 66,-62! 66,78! -48,78!')], PAPER, { R: 8, lw: 2.6, hatch: 0 }); for (let i = 0; i < 3; i++) C.line(q(`-44,${69 - i * 4}! 60,${69 - i * 4}! 60.1,${69.1 - i * 4}!`), 1.6, '#8a5c34', 0.8);
    solid(C, [q('-60,-76! 56,-76! 60,-72 60,58 56,62! -60,62!')], BLUE, { R: 18, lw: 2.8, hatch: 0.15 }); solid(C, [q('-60,-76! -40,-76! -40,62! -60,62!')], ['#0a0620', '#201a5c', '#4c48a8', '#a0a4f0', '#ffffff'], { R: 9, lw: 2.4, hatch: 0 });
    for (const s of ['36,-76! 60,-76! 60,-50!', '60,36! 60,62! 36,62!']) gold(C, [q(s)], { R: 6, lw: 2 }); const star = []; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 - 0.157, r = i % 2 ? 15 : i % 4 ? 27 : 42; star.push([X + 9 + Math.sin(a) * r, Y - 9 - Math.cos(a) * r]); } gold(C, [star], { R: 9, lw: 2.4, gloss: 1.3 }); ball(C, X + 9, Y - 9, 9, RED, { hatch: 0, gloss: 1.6, lw: 1.8 });
  }),
  'hud-hints': medallion(['#06302c', '#187868', '#8ce8b8'], C => {
    // A lantern on a hook, held up to see by.
    C.g.save(); C.g.globalCompositeOperation = 'lighter'; const G = C.g.createRadialGradient(X, Y + 8, 6, X, Y + 8, 104); G.addColorStop(0, '#ffd070cc'); G.addColorStop(1, '#ffb04000'); C.g.fillStyle = G; C.g.fillRect(0, 0, 300, 360); C.g.restore();
    gold(C, [limb(K.curve(`${X - 30},${Y - 46},5 ${X - 26},${Y - 82},6 ${X},${Y - 94},6 ${X + 26},${Y - 82},6 ${X + 30},${Y - 46},5`, false, 14))], { R: 5, lw: 2.4 }); solid(C, [shape(`${X - 40},${Y - 32}! ${X + 40},${Y - 32}! ${X + 52},${Y + 16} ${X + 38},${Y + 56}! ${X - 38},${Y + 56}! ${X - 52},${Y + 16}`)], ['#d86010', '#ffac30', '#ffe488', '#ffffff', '#ffffff'], { R: 36, lw: 2.8, hatch: 0 });
    solid(C, [shape(`${X},${Y - 24}! ${X + 15},${Y + 8} ${X + 13},${Y + 34} ${X},${Y + 42} ${X - 13},${Y + 34} ${X - 15},${Y + 8}`)], ['#d03c10', '#f87820', '#ffc040', '#fff0a0', '#ffffff'], { R: 12, lw: 2, hatch: 0 }); for (const s of [-1, 1]) gold(C, [limb(`${X + s * 22},${Y - 32},3.6 ${X + s * 29},${Y + 14},3.6 ${X + s * 21},${Y + 56},3.6`)], { R: 3, lw: 1.8 });
    gold(C, [shape(`${X - 50},${Y - 30}! ${X - 20},${Y - 56} ${X},${Y - 60} ${X + 20},${Y - 56} ${X + 50},${Y - 30}!`), shape(`${X - 48},${Y + 54}! ${X + 48},${Y + 54}! ${X + 38},${Y + 76}! ${X - 38},${Y + 76}!`)], { R: 11, lw: 2.8, gloss: 1.3 });
  }),
  'hud-settings': medallion(['#0c1c30', '#2c5478', '#90c8e8'], C => {
    const cog = []; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.2, at = (d, r) => cog.push([X + Math.cos(a + d) * r, Y + Math.sin(a + d) * r]); at(-0.26, 60); at(-0.18, 84); at(0.18, 84); at(0.26, 60); }
    gold(C, [cog], { R: 17, lw: 2.8, gloss: 1.2, hole: oval(X, Y, 30) }); ball(C, X, Y, 20, RED, { hatch: 0, gloss: 1.6, lw: 2.2 });
  }),
  'hud-shard': C => {
    start(C); const AMBER = ['#6a2408', '#c8741c', '#ffc440', '#fff0a0', '#ffffff'], gem = (x, y, s, r) => { const q = t => shape(T(t, x, y, s, r)); solid(C, [q('0,-112! 50,-50! 50,44! 0,108! -50,44! -50,-50!')], AMBER, { R: 20, lw: 3.4, hatch: 0, gloss: 1 }); C.fill(q('0,-104! 16,-40! 16,40! 0,98! -43,42! -43,-48!'), '#fff6c8', 0.34); C.fill(q('16,-40! 44,-48! 44,42! 16,40!'), '#8a3408', 0.34); for (const l of ['0,-108! 16,-40! 16.1,-40!', '16,-40! 16,40! 16.1,40!', '16,40! 0,104! 0.1,104!', '16,-40! 46,-49! 46.1,-49!', '16,40! 46,43! 46.1,43!']) C.line(q(l), 2.4, '#7c3408', 0.8); };
    gem(212, 214, 0.6, 24); gem(126, 176, 1.06, -8); return out({ bloom: 0.3 });
  },
  'hud-won': ribbon(true), 'hud-lost': ribbon(false), 'hud-plank': plank, 'hud-scroll': scroll, 'hud-page': page,
  'hud-chain': C => { start(C); for (let i = 0; i < 5; i++) { const y = 60 + i * 60; gold(C, [oval(X, y, i % 2 ? 9 : 21, 38)], { R: 7, lw: 2.4, hole: i % 2 ? undefined : oval(X, y, 9, 26) }); } return out(); },
};
