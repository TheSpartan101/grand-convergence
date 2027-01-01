// The gold round a picture. Stems climb the sides, cross, put out leaves and curl round four sockets that hold the card's numbers.
// Each region has its own gold, its own stones in the corners and its own sign at the head.
import { Canvas2, curve, limb, shape, oval, mix, css, at } from './brush.js';
import { GOLD } from './wings.js';
import { solid } from './brush.js';
const KIND = {
  lantern: { gold: ['#1a1210', '#53381a', '#9a6c2a', '#d8a544', '#f8d87c', '#fffbe0'], stone: ['#123a52', '#1f7a94', '#7fe0e8'], leaf: 'reed' },
  choir: { gold: ['#0e1a1c', '#234a48', '#4f8a78', '#9ac8a0', '#dcefc4', '#ffffff'], stone: ['#5a2a52', '#d86a9a', '#ffd8e4'], leaf: 'shell' },
  root: { gold: ['#16120c', '#40341a', '#7a6a2c', '#b8a548', '#e4d884', '#fffbd8'], stone: ['#5a1a14', '#c8402a', '#ffb088'], leaf: 'oak' },
  kiln: { gold: ['#1c0d0a', '#5a2410', '#a8541c', '#e89a34', '#ffd068', '#fff6cc'], stone: ['#5a0f14', '#e8481e', '#ffd070'], leaf: 'flame' },
  storm: { gold: ['#12141e', '#343c5a', '#6a7a9c', '#a8bcd4', '#e0ecf4', '#ffffff'], stone: ['#1a2a7a', '#4a7af0', '#d0e8ff'], leaf: 'wing' },
  lost: { gold: ['#140e1a', '#3a2848', '#74547c', '#b48aa4', '#e8c8c4', '#fff4ec'], stone: ['#2a0e3a', '#8a3ac0', '#f0c8ff'], leaf: 'thorn' },
  none: { gold: ['#120c0c', '#4a4038', '#94887a', '#d4cabc', '#f8f2e6', '#ffffff'], stone: ['#3a3026', '#f0e4c8', '#ffffff'], leaf: 'reed' },
};
const LEAF = { reed: (L) => [[0, 0, 0.3], [0.3, 0.02, 0.09], [0.7, 0.05, 0.08], [1, 0.02, 0.01]], shell: () => [[0, 0, 0.1], [0.45, 0, 0.2], [0.8, 0, 0.24], [1, 0, 0.12]], oak: () => [[0, 0, 0.05], [0.25, 0, 0.2], [0.4, 0.02, 0.12], [0.6, 0.02, 0.22], [0.75, 0.02, 0.11], [0.9, 0.02, 0.12], [1, 0.02, 0.02]], flame: () => [[0, 0, 0.06], [0.3, 0.02, 0.22], [0.6, 0.12, 0.15], [0.85, 0.06, 0.07], [1, -0.08, 0.01]], wing: () => [[0, 0, 0.05], [0.4, -0.04, 0.17], [0.75, -0.02, 0.13], [1, 0.1, 0.01]], thorn: () => [[0, 0, 0.16], [0.5, 0.03, 0.07], [1, 0.14, 0.005]] };
export const SOCKET = { n: [150, 30], s: [150, 330], w: [29, 180], e: [271, 180], r: 26 };
export function frame(kind = 'none') {
  const C = new Canvas2(3), K = KIND[kind]; C.L = [70, -30]; C.ink = '#150a0c'; C.glow = '#fffbe4'; C.lit = () => 1; void GOLD;
  const g1 = (paths, o = {}) => solid(C, paths, K.gold, { R: 4, gloss: 1, hatch: 0.3, sp: 1.2, lw: 0.55, amb: 0.14, z: 60, rim: 0.7, ang: 40, ...o });
  const four = f => { for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) f((x, y) => [150 + a * (x - 150), 180 + b * (y - 180)], a * b); }, pts = (F, s, r = 1) => s.split(' ').map(t => { const [x, y, w] = t.split(',').map(Number), [u, v] = F(x, y); return `${u},${v},${w * r}`; }).join(' ');
  // Shade under the gold, so it stands off the painting.
  const g = C.g; for (const [x0, y0, x1, y1] of [[0, 0, 26, 0], [300, 0, 274, 0], [0, 0, 0, 24], [0, 360, 0, 336]]) { const G = g.createLinearGradient(x0, y0, x1, y1); G.addColorStop(0, 'rgba(12,5,14,.85)'); G.addColorStop(1, 'rgba(12,5,14,0)'); g.fillStyle = G; g.fillRect(0, 0, 300, 360); }
  const leaf = (F, x, y, a, L, k = 1) => { const c = Math.cos(a), s = Math.sin(a), P = LEAF[K.leaf](L).map(([t, d, w]) => { const u = t * L, v = d * L * k, [X, Y] = F(x + c * u - s * v, y + s * u + c * v); return `${X},${Y},${Math.max(0.25, w * L * 0.85)}`; }).join(' '); g1([limb(P)], { R: 3, lw: 0.45 }); const q = curve(P, false, 5); C.line(q.slice(0, Math.floor(q.length * 0.85)), 0.35, C.ink, 0.7); };
  // Outer bar, bevelled, with a beaded channel.
  const ring = (a, b, o) => g1([shape(`${a},${a}! ${300 - a},${a}! ${300 - a},${360 - a}! ${a},${360 - a}!`)], { hole: shape(`${b},${b}! ${300 - b},${b}! ${300 - b},${360 - b}! ${b},${360 - b}!`), ...o }); ring(0, 5.4, { R: 2.7 }); ring(7.2, 9, { R: 1, lw: 0.35, drop: 0.3 });
  four((F, s) => {
    // Long stems, over and under each other.
    for (const t of ['6,150,1.5 13,126,2.4 7,98,2.6 15,70,2.6 10,42,2.4 22,18,2.2 46,9,2 76,13,1.8 104,8,1.5 120,13,.9', '15,148,1 8,122,1.7 15,96,1.9 8,66,2 18,36,2 36,18,1.9 62,16,1.6 88,7,1.5 112,15,1 124,24,.5']) g1([limb(pts(F, t))]);
    // Curls.
    const spiral = (x, y, r0, a0, turns, w) => { const P = []; for (let i = 0; i <= 30; i++) { const t = i / 30, a = a0 + t * turns * 6.283, r = r0 * (1 - t * 0.86); const [u, v] = F(x + Math.cos(a) * r, y + Math.sin(a) * r); P.push([u, v, w * (1 - t * 0.55)]); } g1([limb(P)], { R: 2 }); const [u, v] = F(x, y); g1([oval(u, v, w * 1.15)], { R: w, lw: 0.35 }); };
    spiral(30, 31, 11.5, -2.4, 1.4, 1.9); spiral(24, 84, 7.6, 2.8, -1.3, 1.5); spiral(80, 23.5, 7.4, -1.7, 1.3, 1.4); spiral(20.5, 126, 5.4, 2.9, 1.2, 1.2);
    leaf(F, 42, 24, 0.75, 21); leaf(F, 34, 42, 1.05, 18, -1); leaf(F, 13, 104, 0.15, 15); leaf(F, 14, 62, 0.35, 14, -1); leaf(F, 58, 14, 0.55, 16); leaf(F, 100, 11, 0.7, 13, -1); void s;
    // A stone in each corner.
    const [cx, cy] = F(12.5, 12.5); g1([oval(cx, cy, 8.6)], { R: 4 }); solid(C, [oval(cx, cy, 5.6)], [C.ink, ...K.stone, '#ffffff'], { R: 6, gloss: 1.2, hatch: 0, lw: 0.5, amb: 0.3, z: 24, drop: 0 }); C.fill(oval(cx - 1.8, cy - 2.1, 1.5, 1, -0.6), '#ffffff', 0.9);
  });
  // Sockets for the numbers: a wreath of petals, a ring, and a dark cup the game colours in.
  for (const k of ['n', 's', 'w', 'e']) { const [x, y] = SOCKET[k], r = SOCKET.r, up = { n: Math.PI / 2, s: -Math.PI / 2, w: 0, e: Math.PI }[k], id = (u, v) => [u, v]; for (let i = -4; i <= 4; i++) { if (!i) continue; const a = up + i * 0.36; leaf(id, x + Math.cos(a) * (r - 3), y + Math.sin(a) * (r - 3), a + Math.sign(i) * 0.25, 12.5 - Math.abs(i) * 1.2, Math.sign(i)); } leaf(id, x + Math.cos(up) * (r - 3), y + Math.sin(up) * (r - 3), up, 15, 0); g1([oval(x, y, r + 1.5)], { hole: oval(x, y, r - 4), R: 2.8 }); C.g.save(); C.g.globalCompositeOperation = 'destination-out'; C.fill(oval(x, y, r - 4.4), '#000000'); C.g.restore(); for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283; C.fill(oval(x + Math.cos(a) * (r - 1.3), y + Math.sin(a) * (r - 1.3), 0.75), css(mix(K.gold[5], K.gold[3], i % 2)), 1); } }
  return C;
}
export { at };
/** The back of every card: eight roads to eight lit Holds, and a ninth that is only a gap in the gold. */
export function back() {
  const C = new Canvas2(8), K = KIND.lantern; C.L = [150, 180]; C.ink = '#150a14'; C.glow = '#fff6d0'; const g = C.g, G = g.createRadialGradient(150, 180, 8, 150, 180, 230); for (const [k, c] of [[0, '#7a1f2c'], [0.3, '#5a1428'], [0.7, '#2c0c22'], [1, '#14061a']]) G.addColorStop(k, c); g.fillStyle = G; g.fillRect(0, 0, 300, 360);
  for (let r = 24; r < 250; r += 11) { const n = Math.round(r * 0.5); for (let i = 0; i < n; i++) { const a = ((i + (r % 2) * 0.5) / n) * 6.283, x = 150 + Math.cos(a) * r, y = 180 + Math.sin(a) * r * 1.16; C.fill(shape(`${x},${y - 3.4} ${x + 2.4},${y} ${x},${y + 3.4} ${x - 2.4},${y}`), i % 2 ? '#e8a040' : '#c8404a', 0.2); } }
  C.lit = () => 1; const g1 = (p, o = {}) => solid(C, p, K.gold, { R: 4, gloss: 1, hatch: 0.3, sp: 1.2, lw: 0.55, amb: 0.14, z: 60, rim: 0.7, ...o }); C.L = [70, -30]; const ring = (a, b) => g1([shape(`${a},${a}! ${300 - a},${a}! ${300 - a},${360 - a}! ${a},${360 - a}!`)], { hole: shape(`${b},${b}! ${300 - b},${b}! ${300 - b},${360 - b}! ${b},${360 - b}!`), R: 3 }); ring(0, 8); ring(13, 16);
  const COL = ['#4ac8d8', '#5ad0a8', '#a8c84a', '#f0783a', '#7a9af8', '#b87ae0', '#f0c050', '#f07a9a']; for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i / 9) * 6.283, c = Math.cos(a), s = Math.sin(a) * 1.12, P = (r, d = 0) => [150 + c * r - Math.sin(a) * d, 180 + s * r + Math.cos(a) * d]; if (i === 0) { for (const k of [-1, 1]) g1([limb([[...P(104, k * 15), 1.2], [...P(112, k * 11), 1.8], [...P(124, k * 11), 1.2]])], { R: 2 }); continue; } const X = P(112); g1([limb([[...P(44), 2.6], [...P(64, 5), 1.9], [...P(80, -4), 1.9], [...P(97), 2.4]])], { R: 2 }); for (const k of [-1, 1]) g1([limb([[...P(70, k * 2), 1.4], [...P(82, k * 12), 2], [...P(76, k * 21), 1.3], [...P(66, k * 17), 0.7]])], { R: 2 }); g1([oval(X[0], X[1], 15)], { R: 4 }); solid(C, [oval(X[0], X[1], 10)], [C.ink, mix(COL[i - 1], C.ink, 0.5), COL[i - 1], mix(COL[i - 1], '#ffffff', 0.6), '#ffffff'], { R: 11, gloss: 1.2, hatch: 0, amb: 0.3, z: 24, drop: 0 }); C.fill(oval(X[0] - 3.2, X[1] - 3.6, 2.6, 1.6, -0.6), '#ffffff', 0.9); }
  g1([oval(150, 180, 44)], { R: 5, hole: oval(150, 180, 35) }); for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283; g1([limb([[150 + Math.cos(a) * 43, 180 + Math.sin(a) * 43, 2.6], [150 + Math.cos(a + 0.05) * 50, 180 + Math.sin(a + 0.05) * 50, 1.6], [150 + Math.cos(a + 0.14) * 56, 180 + Math.sin(a + 0.14) * 56, 0.3]])], { R: 2, lw: 0.4 }); } C.fill(oval(150, 180, 35), '#0c0414'); C.light(150, 180, 30, '#ff8a50', 0.3); C.line(oval(150, 180, 27).slice(3, 39), 0.8, '#f8d87c', 0.9); C.line(oval(150, 180, 22).slice(8, 36), 0.5, '#f8d87c', 0.6); C.star(150, 180, 15);
  return C;
}
