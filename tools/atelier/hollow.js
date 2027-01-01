// Where cards are bred: the hollow of a great tree, kept warm. The picture is 640 by 360, like the title; its middle is left quiet, because the nests stand there. The bough they sit on is painted apart.
import * as K from './kit.js';
import { set, inside } from './story.js';
import { beast, art, solid, rock, gold } from './world.js';
const { oval, shape, limb, curve, T, stars } = K, TAU = Math.PI * 2;
const BARK = ['#0c0608', '#2a1410', '#54301c', '#8c5630', '#d09858'], WOOD = ['#180c0c', '#44221a', '#7c4426', '#b87840', '#f4c888'];
const lantern = (C, x, y, s, top) => {
  C.line([[x, top], [x + 0.6, (top + y) / 2], [x, y - 17 * s]], 1.3, '#d8a860', 0.8); C.light(x, y, 62 * s, '#ffb850', 0.55); gold(C, [oval(x, y - 18 * s, 3.4 * s)], { R: 2, lw: 1 }); solid(C, [shape(T('-8,-11! 8,-11! 11,8! 6,13 -6,13 -11,8!', x, y, s))], ['#e07818', '#ffb438', '#ffe490', '#ffffff', '#ffffff'], { R: 12 * s, lw: 1.2, hatch: 0 });
  for (const q of ['-8,-11,1 -11,8,1', '0,-11,1 0,13,1', '8,-11,1 11,8,1']) gold(C, [limb(T(q, x, y, s))], { R: 1, lw: 0.6 }); gold(C, [shape(T('-11,-11! 0,-19 11,-11!', x, y, s)), shape(T('-12,8! 12,8! 7,15! -7,15!', x, y, s))], { R: 4, lw: 1.1 });
};
/** A hole where a branch once was: a worn rim, and the night beyond it. */
function knot(C, x, y, r, view) {
  const ring = (q, n) => shape(Array.from({ length: 22 }, (_, i) => { const a = i / 22 * TAU, d = q * (1 + 0.05 * Math.sin(a * 5 + n) + 0.03 * Math.sin(a * 9)); return `${(x + Math.cos(a) * d).toFixed(1)},${(y + Math.sin(a) * d * 1.06).toFixed(1)}`; }).join(' '));
  for (const [q, n] of [[1.42, 1], [1.27, 3], [1.13, 5]]) rock(C, [ring(r * q, n)], WOOD, { R: 7, lw: 1.3, hatch: 0.8, tex: (u, v) => (K.fbm(Math.atan2(v - y, u - x) * 9, Math.hypot(u - x, v - y) / 2.4) - 0.5) * 0.8 });
  const hole = ring(r, 7); solid(C, [hole], ['#060a24', '#101c50', '#1c3c84', '#3c78b4', '#90d0f0'], { R: 50, lw: 1.6, hatch: 0.1, gloss: 0 }); inside(C, hole, view); C.line(hole.slice(0, hole.length / 2), 1.6, '#a8d8ff', 0.35);
}
const shelf = (C, x0, x1, y) => { for (const x of [x0 + 9, x1 - 9]) rock(C, [[[x - 2.4, y], [x + 2.4, y], [x + 1, y + 13], [x - 1, y + 13]]], WOOD, { R: 3, lw: 1 }); rock(C, [[[x0, y], [x1, y], [x1 - 2, y + 6], [x0 + 2, y + 6]]], WOOD, { R: 3, lw: 1.2, tex: (u, v) => K.fbm(u / 22, v / 1.6) - 0.5 }); };
const glow = (C, x, y, s, c) => { C.light(x, y - 9 * s, 24 * s, c[2], 0.5); solid(C, [shape(T('-2.6,0! -1.6,-9 1.6,-9 2.6,0!', x, y, s))], ['#4c5c6c', '#a8c4c8', '#e8fff4', '#ffffff', '#ffffff'], { R: 3, lw: 0.9 }); solid(C, [shape(T('-9,-7! -7,-14 0,-18 7,-14 9,-7! 0,-5.4', x, y, s))], c, { R: 7 * s, lw: 1, gloss: 0.9 }); };
const TEAL = ['#043038', '#0c7478', '#30d0bc', '#a0fff0', '#ffffff'], ROSE = ['#380830', '#8c1c6c', '#e050a8', '#ffb0e0', '#ffffff'];
/** A mobile of torn halves that somebody has joined: two creatures on every string. */
function pairs(C, x, y, s, a, b) { C.line([[x, -10], [x, y - 22 * s]], 1, '#d8b070', 0.7); const w = 30 * s, h = w * 1.2; for (const [id, f] of [[a, -1], [b, 1]]) art(C, id, undefined, (g, im) => { g.beginPath(); g.rect(f < 0 ? x - w / 2 : x, y - h / 2, w / 2, h); g.clip(); g.drawImage(im, x - w / 2, y - h / 2, w, h); }); gold(C, [limb(`${x},${y - h / 2},1 ${x - 1.6},${y - h / 4},1.3 ${x + 1.4},${y},1 ${x - 1},${y + h / 4},1.3 ${x},${y + h / 2},1`)], { R: 1, lw: 0.5 }); for (const q of [[[x - w / 2 - 1, y - h / 2 - 1], [x + w / 2 + 1, y - h / 2 - 1]], [[x + w / 2 + 1, y - h / 2 - 1], [x + w / 2 + 1, y + h / 2 + 1]], [[x + w / 2 + 1, y + h / 2 + 1], [x - w / 2 - 1, y + h / 2 + 1]], [[x - w / 2 - 1, y + h / 2 + 1], [x - w / 2 - 1, y - h / 2 - 1]]]) gold(C, [limb(q.map(([u, v]) => `${u},${v},1.2`).join(' '))], { R: 1, lw: 0.5 }); }

export default {
  'wide-hollow'(C) {
    set(C, [150, 96], '#ffe4a0', '#0c0508'); const wall = [[-180, -10], [480, -10], [480, 372], [-180, 372]];
    rock(C, [wall], BARK, { R: 120, lw: 0, hatch: 0.5, amb: 0.2, tex: (x, y) => { const d = (x - 150) / 320, u = x + d * (y - 60) * 0.5 + K.fbm(x / 40, y / 90) * 26; return (K.fbm(u / 5.5, y / 74) - 0.5) * 1.7; } });
    const R = K.rnd(23); for (let i = 0; i < 74; i++) { const x = -176 + i * 8.9 + R() * 5, d = (x - 150) / 320, n = [0, 1, 2, 3, 4].map(k => `${(x + d * k * 34 + (R() - 0.5) * 9).toFixed(1)},${-6 + k * 94},1`).join(' '); C.line(curve(n, false, 10), 1 + R() * 1.6, '#0c0508', 0.5); if (i % 3 === 0) C.line(curve(n, false, 10).map(([a, b]) => [a + 2.2, b]), 0.8, '#e0a868', 0.22); }
    C.light(150, 130, 230, '#ff9c40', 0.34); C.light(150, 120, 120, '#ffc070', 0.1);
    knot(C, -84, 92, 47, () => { stars(C, 1, 1); const Q = K.rnd(5); for (let i = 0; i < 60; i++) C.fill(oval(-140 + Q() * 112, 36 + Q() * 90, 0.4 + Q() ** 4 * 1.3), '#fff8e0', 0.9); C.light(-66, 72, 34, '#fff4c8', 0.6); C.fill(oval(-66, 72, 12), '#fff8dc'); C.fill(oval(-61, 69, 10.5), '#1c3c84'); for (const [x, y, w, h] of [[-128, 146, 40, 30], [-92, 150, 46, 22], [-50, 148, 42, 34]]) C.fill(shape(`${x - w / 2},${y}! ${x - w / 4},${y - h * 0.8} ${x},${y - h} ${x + w / 4},${y - h * 0.8} ${x + w / 2},${y}!`), '#081430', 0.95); });
    knot(C, 392, 78, 31, () => { const Q = K.rnd(9); for (let i = 0; i < 34; i++) C.fill(oval(356 + Q() * 74, 42 + Q() * 74, 0.4 + Q() ** 4 * 1.2), '#fff8e0', 0.9); beast(C, 'skywhale', 394, 82, 44, { f: -1 }); });
    for (const [x, y, s, t] of [[22, 62, 1.05, -8], [284, 52, 0.95, -8], [-152, 150, 0.9, -8], [468, 44, 0.85, -8], [150, 30, 0.8, -8]]) lantern(C, x, y, s, t);
    for (const [x, y, s, a, b] of [[74, 42, 0.9, 'crab', 'heron'], [226, 34, 0.9, 'toad', 'calmowl'], [332, 46, 0.95, 'acorn', 'swift']]) pairs(C, x, y, s, a, b);
    // Shelves of eggs nobody has come back for yet, and of what was left behind by those that did hatch.
    shelf(C, 318, 462, 168); for (const [id, x, w] of [['egg-lantern', 338, 34], ['egg-storm', 372, 38], ['egg-root', 407, 33], ['egg-lost', 440, 36]]) beast(C, id, x, 168 - w * 0.53, w); shelf(C, 346, 466, 238); for (const [id, x, w] of [['egg-kiln', 370, 40], ['egg-choir', 446, 36]]) beast(C, id, x, 238 - w * 0.53, w); solid(C, [shape('396,238! 394,224 402,217! 407,222! 412,215! 417,222! 423,217! 427,226 424,238!')], ['#5c6c7c', '#a8c0c8', '#e8f8f0', '#ffffff', '#ffffff'], { R: 9, lw: 1.2 }); beast(C, 'lampling', 410, 212, 30);
    shelf(C, -168, -58, 222); beast(C, 'bookmoth', -148, 205, 34); for (let i = 0; i < 6; i++) rock(C, [[[-126 + i * 8, 222], [-126 + i * 8, 199 - (i * 5) % 7], [-119 + i * 8, 199 - (i * 5) % 7], [-119 + i * 8, 222]]], [['#2a0614', '#74142c', '#c02c3c', '#ec7068', '#ffd0b0'], ['#062a30', '#0e5c60', '#2c9c94', '#90dccc', '#f0fff4'], ['#2c1c08', '#7c5418', '#c8982c', '#f8dc78', '#fffbe0']][i % 3], { R: 3, lw: 0.9 }); beast(C, 'egg-none', -70, 205, 30);
    // The floor: roots, straw, lights that grow by themselves, and whoever is asleep.
    rock(C, [shape('-182,372! -182,300 -130,286 -60,300 20,312 150,318 280,312 356,298 430,284 482,298 482,372!')], ['#0c0608', '#2c1810', '#5c3818', '#a87430', '#f0cc80'], { R: 26, lw: 1.6, hatch: 0.6 }); for (let i = 0; i < 260; i++) { const x = -176 + R() * 652, y = 306 + R() * 56, a = (R() - 0.5) * 1.6, L = 7 + R() * 12; C.line([[x, y], [x + Math.cos(a) * L / 2, y + Math.sin(a) * L / 2 - 1], [x + Math.cos(a) * L, y + Math.sin(a) * L]], 0.9, ['#f0cc80', '#b88438', '#7c5020', '#fff0b8'][i % 4], 0.75); }
    for (const [x, y, s, c] of [[-166, 306, 1.5, TEAL], [-146, 312, 1, TEAL], [-44, 318, 1, ROSE], [348, 314, 1.1, TEAL], [366, 308, 1.6, ROSE], [470, 300, 1.5, TEAL]]) glow(C, x, y, s, c); beast(C, 'mosshog', -92, 296, 84); beast(C, 'hearthhound', 420, 290, 72, { f: -1 });
    for (let i = 0; i < 60; i++) C.fill(oval(-160 + R() * 620, 20 + R() * 290, 0.5 + R() ** 3 * 1.3), ['#ffe09c', '#a0fff0', '#ffc860'][i % 3], 0.5 + R() * 0.5);
    return { bloom: 0.24, vig: 0, con: 0.3, sat: 1.1 };
  },
  /** The bough, from one side of the page to the other. Cut out, so the nests can be set down on it wherever they fall. */
  bough(C) {
    set(C, [150, 60], '#ffe4a0', '#0c0508'); C.to('body'); rock(C, [shape('13,171! 44,162 96,168 150,160 206,167 258,160 287,170! 287,194! 258,200 214,194 160,202 108,195 56,202 13,196!')], WOOD, { R: 15, lw: 2, hatch: 0.9, tex: (x, y) => (K.fbm(x / 36, y / 2.6) - 0.5) * 1.5 });
    for (const [x, d] of [[12.5, -1], [287.5, 1]]) { const y = 183; solid(C, [oval(x, y, 7, 12.6)], ['#6a3a1c', '#a8703c', '#dca868', '#f8dca0', '#fff4cc'], { R: 9, lw: 2, hatch: 0.2, drop: 0 }); for (const k of [0.72, 0.46, 0.2]) { const o = oval(x - d * 0.4, y, 7 * k, 12.6 * k); C.line([...o, o[0]], 0.9, '#7c4422', 0.8); } }
    for (const q of ['21,177,1 60,172,1 130,180,1 190,172,1 250,178,1 279,175,1', '21,188,1 50,186,1 110,189,1 170,190,1 240,186,1 279,188,1']) C.line(curve(q, false, 14), 1.1, '#1c0c0c', 0.6); for (const [x, y, r] of [[99, 181, 6], [203, 180, 7]]) { C.line(oval(x, y, r, r * 0.7).concat([[x + r, y]]), 1.3, '#1c0c0c', 0.7); C.fill(oval(x, y, r * 0.5, r * 0.34), '#1c0c0c', 0.8); }
    const L = ['#0c2c14', '#2c7434', '#84cc58', '#f0ffb0']; for (const [x, y, a] of [[97, 168, -110], [104, 166, -60], [204, 166, -120], [198, 167, -70], [30, 164, -80], [272, 162, -100], [102, 196, 70], [206, 196, 110]]) K.leaf(C, x, y, a, 15, 5, L, 0.3, { lw: 0.5 }); for (const [x, y] of [[94, 198], [211, 199], [26, 198], [276, 197]]) { C.line([[x, y - 2], [x + 0.6, y + 5], [x, y + 10]], 0.9, '#4c7c34', 0.9); K.ball(C, x, y + 12, 3.2, ['#5c0f18', '#c8302c', '#ff8a68', '#ffffff'], { gloss: 1.2 }); }
    return { bloom: 0.2, vig: 0, con: 0.3, sat: 1.1 };
  },
};
