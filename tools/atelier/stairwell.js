// The stairwell of Survival: one storey of a tower that has more. The landings are where the game stands people, so both read the same list.
import * as K from './kit.js';
import { set, inside } from './story.js';
import { LANDINGS } from '../../src/game/stair.js';
const { solid, rock, gold, cloth, oval, shape, limb, stars } = K;
const WALL = ['#0e0810', '#2c1824', '#4c2c34', '#7c4c44', '#b88464'], STEP = ['#1c0e14', '#4c2c30', '#8c5c4c', '#cc9870', '#ffe0ac'], UNDER = ['#08040a', '#1c1018', '#341e26', '#5c3834', '#8c6050'], RED = ['#2a0614', '#74142c', '#c02c3c', '#ec7068', '#ffd0b0'], TEAL = ['#062a30', '#0e5c60', '#2c9c94', '#90dccc', '#f0fff4'];
const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
/** A bowl of fire on a bracket. */
function brazier(C, x, y, s) {
  C.light(x, y - 12 * s, 44 * s, '#ff9c38', 0.6); gold(C, [limb(`${x},${y + 14 * s},1.6 ${x},${y},2`), shape(K.T('-10,-2! 10,-2! 7,5 0,8 -7,5', x, y, s))], { R: 4, lw: 1.1 });
  solid(C, [shape(K.T('0,-28! 5,-18 9,-12 7,-3 0,-1 -7,-3 -9,-12 -4,-16', x, y, s))], ['#c83c08', '#ff7c14', '#ffb434', '#fff09c', '#ffffff'], { R: 7 * s, lw: 0.8, hatch: 0, gloss: 0.6 }); C.fill(shape(K.T('1,-15! 4,-9 3,-4 0,-3 -3,-4 -3,-9', x, y, s)), '#fffbe0', 0.85);
}
/** Steps from one landing up to the next, drawn from the far end so each stands in front of the one above it. */
function flight(C, [x0, y0], [x1, y1], w) {
  const f = Math.sign(x1 - x0), a = x0 + f * w, b = x1 - f * w, n = 6, dx = (b - a) / n, dy = (y1 - y0) / (n + 1);
  for (let i = n - 1; i >= 0; i--) { const x = a + i * dx, y = y0 + (i + 1) * dy; rock(C, [box(Math.min(x, x + dx) - 1, y, Math.abs(dx) + 2, 17)], UNDER, { R: 5, lw: 1.1, hatch: 0.6 }); rock(C, [box(Math.min(x, x + dx) - 1.6, y - 1, Math.abs(dx) + 3.2, 5.4)], STEP, { R: 3, lw: 1, hatch: 0.3 }); }
}
function landing(C, [x, y], w) {
  rock(C, [shape(`${x - w + 4},${y + 8}! ${x + w - 4},${y + 8}! ${x + w * 0.5},${y + 24} ${x},${y + 31} ${x - w * 0.5},${y + 24}`)], UNDER, { R: 12, lw: 1.5, hatch: 0.7 }); rock(C, [box(x - w, y - 1, w * 2, 11)], STEP, { R: 6, lw: 1.5, hatch: 0.4 }); C.line([[x - w + 2, y + 1], [x, y + 0.6], [x + w - 2, y + 1]], 1.3, '#fff0c0', 0.7); gold(C, [box(x - w - 1, y + 9, w * 2 + 2, 2.6)], { R: 2, lw: 0.8 });
  gold(C, [oval(x, y + 20, 7.4, 6.4)], { R: 5, lw: 1.1 }); C.fill(oval(x, y + 20, 5.4, 4.6), '#1c0e14');
}
export default {
  'plate-stair'(C) {
    set(C, [232, 30], '#ffc878', '#12080c'); rock(C, [box(-12, -12, 324, 384)], WALL, { R: 90, lw: 0, hatch: 0.5 });
    const R = (n => () => ((n = (n * 16807) % 2147483647) / 2147483647))(41); for (let r = 0; r < 23; r++) for (let c = -1; c < 9; c++) { const x = c * 38 + (r % 2) * 19, y = r * 16.5 - 6, v = R(); if (v < 0.5) rock(C, [box(x + 1, y + 1, 36, 14.5)], v < 0.12 ? ['#1a0c14', '#40222c', '#6c3e40', '#9c6450', '#d8a078'] : WALL, { R: 7, lw: 0.9, hatch: 0.4 }); else C.line([[x, y], [x + 19, y + 0.6], [x + 38, y]], 0.8, '#0c0608', 0.6); }
    C.fill(box(-12, -12, 324, 384), '#12060e', 0.34); C.light(238, 40, 150, '#ff9a40', 0.6); C.light(150, 330, 190, '#ff7c40', 0.22);
    // Three windows: the same night outside, a little higher up each time.
    for (const [x, y, s, m] of [[152, 250, 1, 0], [216, 146, 0.9, 1], [34, 46, 0.86, 2]]) { const g = shape(K.T('-20,26! -20,-8 -14,-24 0,-33! 14,-24 20,-8 20,26!', x, y, s)); rock(C, [shape(K.T('-26,31! -26,-10 -18,-30 0,-41! 18,-30 26,-10 26,31!', x, y, s))], STEP, { R: 9, lw: 1.6, hatch: 0.4 }); solid(C, [g], ['#0a1638', '#142c5c', '#24508c', '#4c8cc0', '#a0d8f0'], { R: 40, lw: 1.3, gloss: 0, hatch: 0.2 }); inside(C, g, () => { stars(C, 260, 300, '#fff8e0', 11 + m); if (m === 1) { C.light(x + 5, y - 8, 20, '#fff4c8', 0.8); C.fill(oval(x + 5, y - 8, 7.5), '#fffbe8'); } for (const k of [0, 1, 2]) C.fill(oval(x - 16 + k * 15, y + 27 - m * 3, 13, 6), m === 2 ? '#c0d8f0' : '#40689c', 0.55); }); gold(C, [limb(`${x},${y - 30 * s},1 ${x},${y + 25 * s},1`), limb(`${x - 19 * s},${y - 3},1 ${x + 19 * s},${y - 3},1`)], { R: 1.4, lw: 0.6 }); }
    // The way on, at the top right: open, and lit from beyond.
    rock(C, [shape('196,89! 196,46 206,20 236,6! 266,20 276,46 276,89!')], STEP, { R: 13, lw: 2, hatch: 0.5 }); const d = shape('206,89! 206,50 214,30 236,18! 258,30 266,50 266,89!'); solid(C, [d], ['#8c2c04', '#e87818', '#ffb83c', '#fff0a0', '#ffffff'], { R: 34, lw: 1.6, hatch: 0, gloss: 0.4 }); inside(C, d, () => { C.light(236, 62, 46, '#fff8d0', 0.9); for (let i = 0; i < 6; i++) { const w = 40 - i * 4; rock(C, [box(236 - w / 2, 84 - i * 6, w, 6.6)], ['#8c4414', '#d88030', '#ffc468', '#fff0b0', '#ffffff'], { R: 4, lw: 0.9, hatch: 0 }); } }); C.light(236, 60, 70, '#ffd880', 0.45);
    C.to('body'); cloth(C, ['92,8! 126,8! 126,52! 109,42! 92,52!'], RED, [], { R: 9, lw: 1.5 }); gold(C, [limb('88,8,2 130,8,2')], { R: 2, lw: 0.9 }); gold(C, [shape(K.T('0,-9! 2.2,-2.6 9,-2.6! 3.4,1.4 5.4,8! 0,4 -5.4,8! -3.4,1.4 -9,-2.6! -2.2,-2.6', 109, 25, 0.95))], { R: 4, lw: 0.8 });
    for (const [x, y] of [[92, 126], [286, 158], [14, 236], [292, 272], [88, 268]]) brazier(C, x, y, 0.72);
    for (let i = LANDINGS.length - 1; i > 0; i--) { const a = LANDINGS[i - 1], b = LANDINGS[i], turn = Math.abs(b[0] - a[0]) < 60; if (!turn) flight(C, a, b, 25); else { const f = i === 3 ? 1 : -1, e = a[0] + f * 25; for (let k = 5; k >= 0; k--) { const y = a[1] - (k + 1) * (a[1] - b[1]) / 7, x = e + f * (k < 3 ? k * 9 : (5 - k) * 9) ; rock(C, [box(f > 0 ? x : x - 17, y, 17, 12)], UNDER, { R: 5, lw: 1, hatch: 0.5 }); rock(C, [box(f > 0 ? x - 1 : x - 18, y - 1, 19, 4.6)], STEP, { R: 3, lw: 0.9, hatch: 0.3 }); } } }
    for (let i = LANDINGS.length - 1; i >= 0; i--) landing(C, LANDINGS[i], 27); flight(C, LANDINGS[7], [236, 89 - 1], 27);
    C.to('front'); rock(C, [box(-12, 350, 324, 30)], STEP, { R: 9, lw: 1.8, hatch: 0.5 }); cloth(C, ['-12,353! 44,352! 62,360 60,372! -12,372!'], TEAL, [], { R: 8, lw: 1.3 }); K.motes(C, 46, ['#ffd070', '#ff9c40', '#fff0b0'], { r: [0.4, 1.3], seed: 8 });
    return { bloom: 0.34, vig: 0.5, con: 0.32, sat: 1.14 };
  },
};
