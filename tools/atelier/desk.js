// The writing desk: where a match by letter begins. A window at night, a board drawn in ink, and the post waiting to be let out.
import * as K from './kit.js';
import { set, part, inside } from './story.js';
const { solid, rock, gold, oval, shape, limb, curve, T, stars, sea, motes } = K, SHEET = ['#6a4a34', '#b08a5c', '#e2c48c', '#f8e6b8', '#fffbe4'], WOOD = ['#140a0c', '#3c1c18', '#743c22', '#b06c38', '#ecb870'];
const RED = ['#300610', '#8a1620', '#dc3c2c', '#ff9870', '#fff0dc'], WAX = ['#7a5a48', '#d8bc98', '#fff0d4', '#ffffff', '#ffffff'];
export default {
  'plate-desk'(C) {
    set(C, [246, 150], '#ffe0a0'); const g = C.g, lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    rock(C, [[[-10, -10], [310, -10], [310, 230], [-10, 230]]], ['#120818', '#2c1a38', '#50325c', '#8c5c74', '#e0a088'], { R: 40, lw: 0, hatch: 0.7 }); for (let i = 0; i < 9; i++) C.line([[i * 38 - 4, -10], [i * 38 - 4, 220]], 2, '#0c0410', 0.5);
    // The window: a round-headed one, with the moon's road on the water.
    const W = shape('34,196! 34,78 58,34 104,10 150,2 196,10 242,34 266,78 266,196!'); rock(C, [shape('20,206! 20,74 48,20 100,-6 150,-14 200,-6 252,20 280,74 280,206!')], WOOD, { R: 10, lw: 2 });
    inside(C, W, () => { const G = g.createLinearGradient(0, 0, 0, 200); ['#0a1038', '#1c3474', '#3c6ca8', '#a0c0c8'].forEach((c, i) => G.addColorStop(i / 3, c)); g.fillStyle = G; g.fillRect(0, 0, 300, 210); stars(C, 90, 130, '#ffffff', 12); C.light(206, 54, 70, '#fff4d0', 0.8); C.fill(oval(206, 54, 22), '#fffbe8'); C.fill(oval(199, 49, 5), '#e8dcc0', 0.8); C.fill(oval(212, 60, 4), '#e8dcc0', 0.8); sea(C, 158, ['#06122c', '#123c64', '#3c8cac', '#e0fff8'], { rows: 4, amp: 4, seed: 8, y1: 214 }); for (let i = 0; i < 9; i++) { const w = 7 + i * 2.2 + (i % 3) * 4; C.line([[206 - w, 160 + i * 4.4], [206 + w, 160 + i * 4.4]], 2.4, '#fff8dc', 0.9 - i * 0.05); } });
    for (const q of ['150,-4,5 150,90,5 150,200,5', '34,104,4.6 150,106,5 266,104,4.6']) solid(C, [limb(q)], WOOD, { R: 5, lw: 1.5 }); rock(C, [shape('8,196! 292,196! 298,214! 2,214!')], WOOD, { R: 8, lw: 1.8 });
    // The desk, and on it the match so far.
    for (let i = 0; i < 4; i++) rock(C, [[[-10, 210 + i * 40], [310, 210 + i * 40], [310, 251 + i * 40], [-10, 251 + i * 40]]], WOOD, { R: 7, lw: 1.3, hatch: 1, tex: (x, v) => (K.fbm(x / 60, v / 2.4) - 0.5) * 0.9 }); C.light(246, 226, 170, '#ffb050', 0.55);
    C.to('body'); const q = [[92, 236], [232, 228], [262, 346], [66, 352]], at = (u, v) => lerp(lerp(q[0], q[1], u), lerp(q[3], q[2], u), v); g.save(); g.shadowColor = '#05020acc'; g.shadowBlur = 20; g.shadowOffsetY = 9; C.fill(q, '#e2c48c'); g.restore(); rock(C, [q], SHEET, { R: 12, lw: 1.3, hatch: 0.3 });
    const cell = (c, r, k = 0.012) => { const u = 0.17 + c * 0.22, v = 0.14 + r * 0.24; return [at(u + k, v + k), at(u + 0.22 - k, v + k), at(u + 0.22 - k, v + 0.24 - k), at(u + k, v + 0.24 - k)]; };
    for (const [c, r, t, i] of [[0, 0, '#1f9c8c', 1], [1, 0, '#d8402c', 0], [2, 1, '#1f9c8c', 1], [1, 2, '#1f9c8c', 1], [0, 2, '#d8402c', 0]]) { const P = cell(c, r, 0.02); C.fill(P, t, 0.9); const [x, y] = lerp(P[0], P[2], 0.5); C.fill(i ? [[x, y - 9], [x + 9, y], [x, y + 9], [x - 9, y]] : oval(x, y, 8, 7.4), '#fff6dc', 0.95); }
    for (let i = 0; i < 4; i++) { C.line([at(0.16, 0.14 + i * 0.24), at(0.5, 0.143 + i * 0.24), at(0.84, 0.14 + i * 0.24)], 2.8, '#3a1c30', 0.95); C.line([at(0.17 + i * 0.22, 0.12), at(0.172 + i * 0.22, 0.5), at(0.17 + i * 0.22, 0.87)], 2.8, '#3a1c30', 0.95); }
    C.line([at(0, 0.5), at(0.5, 0.495), at(1, 0.5)], 1.6, '#8a6038', 0.55); g.save(); g.shadowColor = '#200408aa'; g.shadowBlur = 8; g.shadowOffsetY = 4; solid(C, [shape(T('0,-20 12,-17 21,-8 19,4 22,13 10,18 1,21 -11,18 -20,11 -19,-1 -21,-10 -11,-17', 240, 322, 1.1))], RED, { R: 9, lw: 1.5, gloss: 1.3 }); g.restore(); C.line(oval(240, 322, 13.5).concat([[253.5, 322]]), 2.4, '#5a0c14', 0.8); solid(C, [shape(T('0,-9! 2.6,-2.6 9,0! 2.6,2.6 0,9! -2.6,2.6 -9,0! -2.6,-2.6', 240, 322, 1.1))], RED, { R: 3, lw: 0.8 });
    // The ink, the quill, the candle.
    C.to('front'); solid(C, [shape('20,272 30,262 62,262 72,272 76,300 66,312 26,312 16,300')], ['#050a1c', '#14305c', '#2c68a0', '#98d8f0', '#ffffff'], { R: 18, lw: 1.7, gloss: 1.5 }); gold(C, [oval(46, 262, 17, 6)], { R: 4, lw: 1.2 }); C.fill(oval(46, 262, 11, 3.4), '#08040e'); C.tuft(46, 262, -1.95, 116, 17, ['#1c4c58', '#3cb0a0', '#c0fff0', '#ffffff'], 0.34, { lw: 1 });
    gold(C, [shape('222,232! 228,246 262,246 268,232!')], { R: 6, lw: 1.5 }); solid(C, [shape('235,160 246,164 256,160 257,234! 233,234!')], WAX, { R: 10, lw: 1.4 }); for (const [x, y, h] of [[236, 166, 30], [254, 168, 44]]) solid(C, [limb(`${x},${y},2.6 ${x},${y + h * 0.7},2.6 ${x},${y + h},4`)], WAX, { R: 3, lw: 0.8 }); C.light(246, 140, 84, '#ffb850', 0.55); solid(C, [shape('246,118! 255,138 254,152 246,160 238,152 237,138')], ['#e06018', '#ffa830', '#ffe070', '#fffbd8', '#ffffff'], { R: 9, lw: 0.6, hatch: 0, gloss: 1 }); C.light(246, 150, 13, '#ffffff', 0.7);
    part(C, 'papercrow', 112, 152, 196, 0); motes(C, 34, ['#ffe0a0', '#ffffff'], { r: [0.5, 1.6], seed: 21 }); return { bloom: 0.42, vig: 0.42, con: 0.34, sat: 1.14 };
  },
};
