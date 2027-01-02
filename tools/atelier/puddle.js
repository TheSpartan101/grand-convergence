// What you see if you look down in the rain: wet stones, the toes of your boots, and somebody in the water who has put up a hand. 640 by 360, like the lands.
import * as K from './kit.js';
import { END, inside } from './story.js';
import { solid, rock, gold, art } from './world.js';
import { house, BLUE, RED, GOLDEN, PLUM } from './lands.js';
import { FACES } from './faces.js';
import { sk, rp } from './folk.js';
const { oval, shape, limb, curve, T, rnd, S } = K, TAU = Math.PI * 2;
const SHORE = '-136,214 -124,170 -84,150 -76,112 -34,92 -6,54 52,46 88,22 160,14 214,30 262,28 306,58 352,70 372,108 420,124 438,172 420,212 434,252 392,282 340,286 300,318 236,322 196,344 120,336 76,342 24,318 -28,322 -62,290 -112,282 -118,246';
const swell = (P, k) => { const c = [150, 186]; return P.map(([x, y]) => [c[0] + (x - c[0]) * k, c[1] + (y - c[1]) * (1 + (k - 1) * 1.5)]); };
/** The cobbles, bond and all, each a little out of line with the next. */
const cobbles = () => { const R = rnd(21), out = []; for (let r = 0; r < 15; r++) { const y = -8 + r * 26.5, w = 43; for (let i = -1; i < 17; i++) { const x = -186 + i * w + (r % 2) * w * 0.5 + (R() - 0.5) * 5, a = w - 4 - R() * 5, h = 22 - R() * 3, j = () => (R() - 0.5) * 3.4; out.push(shape(`${x + 5 + j()},${y + j()} ${x + a - 5 + j()},${y + j()} ${x + a + j() * 0.5},${y + 6} ${x + a + j() * 0.5},${y + h - 6} ${x + a - 6 + j()},${y + h + j()} ${x + 6 + j()},${y + h + j()} ${x + j() * 0.5},${y + h - 6} ${x + j() * 0.5},${y + 6}`)); } } return out; };
/** A card held in a hand, seen from in front, turned left to right like everything else in there. */
const held = (C, id, x, y, w, rot) => { const h = w * 1.2, r = rot * Math.PI / 180, q = k => [[-w / 2 - k, -h / 2 - k], [w / 2 + k, -h / 2 - k], [w / 2 + k, h / 2 + k], [-w / 2 - k, h / 2 + k]].map(([a, b]) => [x + a * Math.cos(r) - b * Math.sin(r), y + a * Math.sin(r) + b * Math.cos(r)]); gold(C, [q(3)], { R: 2.4, lw: 1.5 }); art(C, id, undefined, (g, im) => { g.translate(x, y); g.rotate(r); g.scale(-1, 1); g.drawImage(im, -w / 2, -h / 2, w, h); }); const e = q(0); C.line([...e, e[0]], 1.2); };
const ring = (C, x, y, r, a = 0.8) => { for (const [k, w, c, q] of [[1, 2.2, '#dff4ff', a], [1.05, 1.2, '#0a1c34', a * 0.7], [0.6, 1.4, '#dff4ff', a * 0.75]]) { const P = [...oval(x, y, r * k, r * k * 0.62)]; C.g.lineWidth = w; C.g.strokeStyle = c; C.g.globalAlpha = q; C.poly(P); C.g.stroke(); C.g.globalAlpha = 1; } };
const splash = (C, x, y, s) => { for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.12 + 0.76 * i / 6), L = s * (0.8 + (i % 2) * 0.5); C.line([[x + Math.cos(a) * s * 0.4, y + Math.sin(a) * s * 0.25], [x + Math.cos(a) * L, y + Math.sin(a) * L]], s * 0.16, '#eefaff', 0.9); C.fill(oval(x + Math.cos(a) * L * 1.25, y + Math.sin(a) * L * 1.25, s * 0.1), '#ffffff', 0.95); } ring(C, x, y + 1, s * 1.15, 0.75); };

/** One drop of water on a card: dark where the light goes in, bright where it comes out, and a glint. */
const drop = (C, x, y, r, seed, long = 1) => {
  const g = C.g, R = rnd(seed), n = 9, P = shape(Array.from({ length: n }, (_, i) => { const a = i / n * TAU, k = r * (0.9 + R() * 0.2); return `${x + Math.cos(a) * k},${y + Math.sin(a) * k * (Math.sin(a) < 0 ? long : 1.05)}`; }).join(' '));
  g.save(); g.shadowColor = '#04102ac0'; g.shadowBlur = r * 1.5; g.shadowOffsetX = r * 0.9; g.shadowOffsetY = r * 1.5; C.poly(P); g.fillStyle = '#0a2a4830'; g.fill(); g.restore(); // its shadow, and the glass of it
  inside(C, P, () => {
    let G = g.createLinearGradient(x - r * 0.4, y - r * long, x + r * 0.4, y + r); G.addColorStop(0, 'rgba(4,20,52,.62)'); G.addColorStop(0.42, 'rgba(40,110,160,.16)'); G.addColorStop(0.72, 'rgba(190,240,255,.3)'); G.addColorStop(1, 'rgba(246,255,255,.86)'); g.fillStyle = G; g.fillRect(x - r * 2, y - r * 4, r * 4, r * 8);
  });
  g.save(); C.poly(P); g.lineWidth = Math.max(0.7, r * 0.11); g.strokeStyle = 'rgba(6,20,48,.72)'; g.stroke(); g.restore(); C.fill(oval(x - r * 0.34, y - r * 0.42 * long, r * 0.24, r * 0.15, -0.6), '#ffffff', 0.97); C.fill(oval(x - r * 0.02, y - r * 0.6 * long, r * 0.08), '#ffffff', 0.9);
};

export default {
  /** What rain leaves on a card that has been down there. */
  'sheet-drops'(C) {
    C.to('body'); const R = rnd(77), put = []; for (const [x, y] of [[1, 1], [299, 1], [1, 359], [299, 359]]) C.fill(oval(x, y, 1), '#0a2a48', 0.12);
    for (const [x, y, r, run] of [[44, 250, 11, 120], [232, 176, 13, 150], [262, 320, 8, 60], [96, 334, 9, 70]]) { const w = r * 0.5, g = C.g, G = g.createLinearGradient(0, y - run, 0, y); G.addColorStop(0, 'rgba(190,236,255,0)'); G.addColorStop(1, 'rgba(200,240,255,.42)'); C.poly(limb(`${x - 5},${y - run},${w * 0.3} ${x + 3},${y - run * 0.6},${w * 0.6} ${x - 2},${y - run * 0.3},${w * 0.8} ${x},${y},${w}`)); g.fillStyle = G; g.fill(); C.line(curve(`${x - 5 + w * 0.5},${y - run},1 ${x + 3 + w * 0.7},${y - run * 0.6},1 ${x - 2 + w * 0.9},${y - run * 0.3},1 ${x + w},${y},1`, false, 8), 0.9, '#0a1c40', 0.5); put.push([x, y, r]); drop(C, x, y, r, r * 7, 1.5); }
    for (let i = 0, t = 0; i < 64 && t < 4000; t++) { const x = 14 + R() * 272, y = 14 + R() * 332, r = 2 + R() ** 3 * 11; if (Math.hypot((x - 150) / 105, (y - 170) / 120) < 0.72 && r > 4.4) continue; if (put.some(([a, b, c]) => Math.hypot(x - a, y - b) < (r + c) * 1.25)) continue; put.push([x, y, r]); drop(C, x, y, r, i + 3); i++; }
    return { vig: 0, bloom: 0, con: 0, sat: 1 };
  },
  /** Your feet, and a friend. */
  'wide-puddle'(C) {
    C.ink = '#0c0a1e'; C.glow = '#ffe8a8'; const g = C.g, shore = shape(SHORE);
    // The street.
    C.L = [-60, 40]; K.field(C, (x, y) => { const d = Math.hypot(x + 60, y - 40) / 420, n = K.fbm(x / 30, y / 30); return [16 + n * 14, 18 + n * 16, 38 + n * 22 - d * 8, 1]; });
    rock(C, cobbles(), ['#141430', '#2c3460', '#4c6094', '#7c98c0', '#c0cce0'], { R: 10, lw: 1.8, hatch: 0.5, amb: 0.36, gloss: 0.35, tex: (x, y) => (K.fbm(x / 7, y / 7) - 0.5) * 0.5 });
    C.light(-150, 10, 210, '#ffa83c', 0.26); C.light(440, 20, 190, '#ff9c50', 0.34); C.light(150, 380, 260, '#1c2c78', 0.3);
    // In the water: the sky, which is a long way down, and the street leaning in to look.
    const M = (g.canvas.width / S - 300) / 2, W = new C.constructor(4); W.ink = C.ink; W.glow = C.glow; W.L = [196, 60];
    K.sky(W, ['#081432', '#10305c', '#1c5c84', '#44949c', '#a8d4b8', '#fff4cc'], { reach: 150, swirl: 1.1, band: 0.34, rays: 0.14 });
    for (const [x, y, w, h, r, a] of [[-92, 300, 74, 168, BLUE, 17], [-28, 300, 62, 150, PLUM, 9], [392, 300, 74, 176, RED, -17], [326, 300, 62, 148, GOLDEN, -9]]) { const q = W.g; q.save(); q.translate(x, y); q.rotate(a * Math.PI / 180); q.translate(-x, -y); house(W, x, y, w, h, r); q.restore(); }
    { const str = curve('-110,86,1 -30,104,1 60,62,1 150,46,1 240,60,1 330,100,1 410,80,1', false, 16); W.line(str, 2, '#141028'); str.forEach(([x, y], i) => { if (i % 9 !== 4) return; const c = [['#ffdc7c', '#ffb040'], ['#ff9c80', '#f05c50'], ['#a0f0e0', '#40b8b0']][(i / 9 | 0) % 3]; W.light(x, y + 9, 34, c[1], 0.7); solid(W, [oval(x, y + 9, 8, 9)], ['#70301c', c[1], c[0], '#ffffff', '#ffffff'], { R: 7, lw: 1.5, hatch: 0 }); }); }
    W.light(150, 170, 180, '#fff0c0', 0.42);
    // You, as far as anybody can tell. Left is right, and it thought of waving first.
    { const B = new C.constructor(1); B.who = 'you'; FACES.you(B); const im = B.layers.find(l => l.name === 'body').cv, q = W.g; q.save(); q.translate(150, 172); q.scale(-0.86, 0.86); q.shadowColor = '#060618cc'; q.shadowBlur = 26; q.drawImage(im, -150 - M, -172 - M, 300 + 2 * M, 360 + 2 * M); q.restore(); W.light(168, 112, 96, '#ffe8b8', 0.3); }
    { const SL = rp('#1f8f83'), SKN = sk('#c98f66'); W.L = [196, -20]; solid(W, [limb('62,330,30 40,262,26 46,206,22')], SL, { R: 20, lw: 2.5, hatch: 0.25, amb: 0.42 }); solid(W, [limb('32,206,10 47,201,11 62,204,10')], rp('#e0a03c'), { R: 8, lw: 2.3, amb: 0.42 }); K.hand(W, 47, 176, 62, -8, -1, SKN, { spread: 1.5, curl: 0.05 });
      solid(W, [limb('244,340,30 276,300,26 270,262,20')], SL, { R: 20, lw: 2.5, hatch: 0.25, amb: 0.42 }); const ids = ['heron', 'kitefox', 'hollowstag', 'inkwell', 'papercrow']; ids.forEach((id, i) => held(W, id, 268 + (i - 2) * 23, 214 + Math.abs(i - 2) ** 1.7 * 5, 50, (i - 2) * 14)); K.hand(W, 268, 262, 46, 4, 1, SKN, { spread: 0.5, curl: 0.55 }); }
    // Water never holds quite still: every line of it is a little to one side of the next.
    g.save(); C.poly(shore); g.clip(); { const im = W.layers.length > 1 ? (W.flat(), W.cv ?? W.layers[0].cv) : W.layers[0].cv, w = im.width, h = im.height, m = g.getTransform(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#081432'; g.fillRect(0, 0, w, h); const y0 = M * S | 0, y1 = (M + 360) * S; for (let y = y0; y < y1; y += 2) { const u = (y / S - M), edge = Math.min(1, Math.abs(u - 150) / 190) ** 1.4, d = (Math.sin(u * 0.34) * 1.1 + Math.sin(u * 0.13 + 2) * 2.2 + Math.sin(u * 0.9) * 0.2) * (0.35 + edge * 2.1) * S; g.drawImage(im, 0, y, w, 2, d, y, w, 2); } g.setTransform(m); }
    g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(20,96,124,.16)'; g.fillRect(-180, -10, 660, 380); // a little of the colour of the water
    { const R = rnd(9); for (let i = 0; i < 44; i++) { const a = R() * TAU, k = 0.62 + R() * 0.36, x = 150 + Math.cos(a) * 275 * k, y = 184 + Math.sin(a) * 158 * k, L = 16 + R() * 40; C.line(curve(`${x - L},${y},1 ${x - L * 0.3},${y - 2},1 ${x + L * 0.4},${y + 1.6},1 ${x + L},${y - 0.4},1`, false, 7), 1 + R() * 1.6, i % 3 ? '#c8f0f4' : '#ffe0a0', 0.34 + R() * 0.34); } }
    for (const [x, y, r, a] of [[92, 66, 17, 0.7], [222, 312, 26, 0.75], [-52, 176, 22, 0.7], [352, 196, 24, 0.7], [66, 312, 15, 0.6], [306, 88, 13, 0.6]]) ring(C, x, y, r, a);
    g.restore();
    // Where the water stops.
    C.line([...shore, shore[0]], 0.1); g.save(); g.lineJoin = 'round'; for (const [k, w, c, a] of [[1, 7, '#060818', 0.8], [0.992, 3.2, '#9cd8e8', 0.85], [0.984, 1.3, '#ffffff', 0.8]]) { C.poly(swell(shore, k)); g.lineWidth = w; g.strokeStyle = c; g.globalAlpha = a; g.stroke(); } g.restore();
    for (const [x, y, s, f] of [[-140, 74, 1.1, 1], [436, 322, 1.2, -1], [-146, 334, 1, -1], [440, 50, 1, 1]]) { const P = shape(T('-30,1 -22,-7 -8,-6 0,-12 14,-10 18,-4 32,-3 28,5 14,6 6,12 -10,8 -20,10', x, y, s, 0, f)); C.fill(P, '#174a74'); inside(C, P, () => { C.light(x + f * 9 * s, y - 3 * s, 13 * s, '#ffd890', 0.9); }); g.save(); C.poly(P); g.lineWidth = 1.8; g.strokeStyle = '#9cd8e8'; g.stroke(); g.restore(); }
    // Still falling.
    for (const [x, y, s] of [[14, 84, 11], [286, 150, 9], [-96, 232, 10], [376, 262, 12], [178, 326, 9], [-60, 30, 9], [408, 92, 9]]) splash(C, x, y, s);
    { const R = rnd(33); for (let i = 0; i < 90; i++) { const x = -175 + R() * 650, y = R() * 350, dx = (x - 150) * 0.05, L = 12 + R() * 16; C.line([[x + dx, y - L], [x, y]], 1.5, '#e4f6ff', 0.4 + R() * 0.3); } }
    // The one of you that is dry.
    C.L = [-60, -60]; const BT = ['#1c0c0c', '#54281c', '#94512c', '#dc9850', '#ffe8b0']; for (const f of [-1, 1]) { const x = 150 + f * 44; solid(C, [shape(`${x - 27},392! ${x - 29},352 ${x - 22},326 ${x - 8},314 ${x + 8},314 ${x + 22},326 ${x + 29},352 ${x + 27},392!`)], BT, { R: 20, lw: 2.6, hatch: 0.4, amb: 0.4, gloss: 0.8 }); C.line(curve(`${x - 26},346,1 ${x - 10},332,1 ${x + 10},332,1 ${x + 26},346,1`, false, 8), 2.4); for (const y of [347, 357]) { C.line([[x - 9, y], [x + 9, y + 5]], 2.6, '#f0cc80'); C.line([[x + 9, y], [x - 9, y + 5]], 2.6, '#f0cc80'); } C.fill(oval(x - 9, 322, 6, 2.6, -0.5), '#fff6dc', 0.75); }
    return { ...END, vig: 0.4 };
  },
};
