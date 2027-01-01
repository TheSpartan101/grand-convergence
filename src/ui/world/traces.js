// What creatures leave behind: small marks lying on the ground, drawn dot by dot.
import { Px, h2 } from './px.js';
const C = { ink: [38, 30, 62], burn: [30, 18, 22], hot: [255, 130, 48], chalk: [244, 240, 226], rope: [196, 156, 96], ropeD: [128, 92, 56], red: [206, 62, 46], cream: [250, 236, 206], wet: [70, 96, 118], sand: [132, 92, 58], wool: [248, 246, 250], woolD: [196, 196, 222], moss: [86, 130, 62], brass: [240, 190, 86] };
const W = 28, H = 20, hyp = (x, y, a, b, r = 1.4) => Math.hypot(x - a, (y - b) * r);
const LOOK = {
  paws(x, y) { for (const [a, b] of [[5, 15], [11, 11], [16, 13], [22, 8]]) { if (hyp(x, y, a, b) < 2.2) return C.ink; for (const [i, j] of [[-2, -3], [0, -4], [2, -3]]) if (x === a + i && (y === b + j || y === b + j + 1)) return C.ink; } return null; },
  rope(x, y) { const m = 10 + 4 * Math.sin(x * 0.34), d = Math.abs(y - m); if (x < 21 && d < 1.7) return (x + y) % 4 < 2 ? C.rope : C.ropeD; if (hyp(x, y, 23, 8, 1) < 4) return x + y < 30 ? [255, 226, 140] : C.brass; return x === 23 && y === 12 ? C.ropeD : null; },
  arrow(x, y) { if (Math.abs(y - (17 - x * 0.5)) < 0.9 && x > 4 && x < 23) return C.ropeD; if (x > 20 && x < 26 && Math.abs(y - (17 - x * 0.5)) < (26 - x) * 0.7) return C.red; if (x < 8 && x > 1 && Math.abs(Math.abs(y - (17 - x * 0.5)) - (7 - x) * 0.5) < 0.9) return C.cream; return null; },
  ring(x, y) { for (let i = 0; i < 11; i++) { if (i === 2) continue; const a = i / 11 * 6.283, u = 13.5 + Math.cos(a) * 11, v = 9.5 + Math.sin(a) * 7, d = hyp(x, y, u, v, 1); if (d < 1.75) return d < 0.8 ? C.cream : C.red; } return hyp(x, y, 13.5, 9.5, 1.5) < 7 && h2(x, y) < 0.3 ? C.moss : null; },
  marks(x, y) { for (const [a, n] of [[3, 1], [7, 1], [16, 0], [22, 1]]) if (n && x >= a && x < a + 2 && y > 4 && y < 15) return C.sand; return (y === 4 || y === 16) && x > 1 && x < 26 && !(x > 11 && x < 20) ? C.sand : null; },
  keyhole(x, y) { const d = hyp(x, y, 14, 10, 1); if (hyp(x, y, 14, 7, 1) < 2.6 || (y >= 7 && y < 14 && Math.abs(x - 14) < 1 + (y - 7) * 0.28)) return [22, 14, 26]; return d < 8 ? (x + y < 21 ? [252, 244, 222] : [214, 196, 166]) : d < 9 ? [120, 96, 84] : null; },
  chalk(x, y) { if (x > 2 && x < 25 && (y === 1 || y === 18)) return C.wet; const d = ['#.#.##.###', '###..#...#', '..#.#...#.', '..#.###.#.'], a = (x - 4) >> 1, b = (y - 5) >> 1; if (d[b]?.[a] === '#') return C.chalk; return x > 2 && x < 25 && y > 1 && y < 18 ? [64, 74, 92] : null; },
  spiral(x, y) { const u = x - 14, v = (y - 10) * 1.35, r = Math.hypot(u, v), a = (Math.atan2(v, u) + 6.283) % 6.283, t = (r - a / 6.283 * 3.6) % 3.6; return r < 12.5 && t >= 0 && t < 1.3 ? [54, 78, 92] : r < 12.5 && t >= 1.3 && t < 2 ? [168, 214, 214] : null; },
  shadow(x, y) { const b = hyp(x, y, 24, 3, 1) < 3.3 || (Math.abs(y - (21 - x * 0.74)) < (x < 11 ? 1.5 : x < 19 ? 3.4 : 2) && x > 2 && x < 21 && !(x < 10 && Math.abs(y - (21 - x * 0.74)) < 0.6)); return b && (x + y) % 2 === 0 ? [22, 12, 40] : b ? [40, 26, 66] : null; },
  scorch(x, y) { const d = hyp(x, y, 14, 10, 1.3); return d > 5.6 && d < 8.6 ? (h2(x, y) < 0.22 ? C.hot : C.burn) : d >= 8.6 && d < 10 && h2(x, y) < 0.5 ? [86, 54, 48] : null; },
  wool(x, y) { for (const [a, b, r] of [[11, 10, 4], [16, 8, 4.4], [19, 12, 3.4], [13, 13, 3]]) if (hyp(x, y, a, b, 1) < r) return x + y < a + b ? C.wool : C.woolD; if (Math.abs(x - y - 2) < 1 && x > 3) return [92, 70, 62]; return (x === 7 || x === 23 || x === 26) && y % 5 < 2 ? [150, 196, 232] : null; },
  bars(x, y) { return (y > 3 && y < 8 && x > 2 && x < 20) || (y > 10 && y < 15 && x > 7 && x < 26) ? [12, 8, 16] : null; },
  scald(x, y) { for (const a of [8, 20]) { const d = hyp(x, y, a, 11, 1.3); if (d < 4.6) return d > 3.2 ? C.burn : d > 2 ? [120, 62, 46] : [226, 214, 206]; } return (x === 8 || x === 20) && y < 5 || (x === 9 || x === 21) && y > 2 && y < 5 ? [232, 236, 244] : null; },
  print(x, y) { const s = hyp(x, y, 12, 11, 1.2), t = [[20, 3], [23, 7], [24, 11], [22, 15]].some(([a, b]) => hyp(x, y, a, b, 1) < 2); return s < 8 ? (s > 6.4 ? C.hot : s > 5.4 ? [180, 60, 30] : C.burn) : t ? C.hot : null; },
  shade2(x, y) { const u = x - 13, v = (y - 10) * 1.5, b = Math.hypot(u / 1.5, v) < 7 || (x > 21 && Math.abs(y - 10) < (x - 20) * 0.9); return b && (x + y * 3) % 4 !== 0 ? [58, 66, 112] : null; },
  lines(x, y) { const k = Math.abs(y - 5.5) < 1.5 || Math.abs(y - 14.5) < 1.5; return k && x < 25 ? (h2(x, y) < 0.16 ? [255, 240, 150] : C.burn) : x > 24 && h2(x, y) < 0.25 ? [255, 240, 150] : null; },
};
export const trace = look => new Px(W, H).each((x, y) => LOOK[look](x, y));
/** The same mark as a small canvas, for the flat view. */
const flats = {}; export const traceFlat = look => { if (flats[look]) return flats[look]; const p = trace(look), c = (flats[look] = Object.assign(document.createElement('canvas'), { width: W, height: H })); c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(p.d), W, H), 0, 0); return c; };
