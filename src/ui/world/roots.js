// The old root of Rootholm, dot by dot: the sawn stump in each of its states, and the line that runs from it across the wood.
import { Px, ramp, pick, h2, vn, mix } from './px.js';
const BARK = ramp('#7a5638'), WOOD = ramp('#d0a268'), GREY = ramp('#a39a90'), MOSS = ramp('#5f9440'), LEAF = ramp('#7cc24a'), SAP = [255, 226, 130], W = 20, H = 34;
const line = X => 17 + 3.1 * Math.sin(X * 0.052) + 1.6 * Math.sin(X * 0.131 + 1);
/** One tile of the root, `i` tiles from the stump. Neighbouring tiles join. state: '' an old furrow, 'grow' alive, 'cut' sawn into rounds. */
export function strip(i, state) {
  const p = new Px(W, H), X0 = i * W;
  if (state === 'cut') { // a round of the root laid flat in every tile, each with its rings and a rim of bark
    const cx = 9.5 + (h2(i, 3) - 0.5) * 3, cy = 17 + (h2(i, 7) - 0.5) * 5, r = 7.2 + h2(i, 11) * 1.6;
    return p.each((x, y) => { const u = x - cx, v = (y - cy) * 1.36, d = Math.hypot(u, v), a = Math.atan2(v, u); if (d < r) { const ring = Math.sin((d + 0.5 * Math.sin(a * 3 + i)) * 2.5); if (d > r - 1.3) return BARK[2]; if (Math.abs(a - 0.6 - i) < 0.09 && d > 2) return BARK[1]; return pick(WOOD, 0.62 - u * 0.02 - v * 0.03 + ring * 0.2, x, y); } const e = Math.hypot(u, (y - 2.4 - cy) * 1.36); return e < r ? BARK[d < r + 1.4 ? 1 : 0] : e < r + 1.6 ? [34, 40, 26, 130] : null; });
  }
  if (state !== 'grow') return p.each((x, y) => { const d = Math.abs(y - line(X0 + x)) / (2.6 + 1.4 * vn((X0 + x) * 0.16, 4)); return d < 1 && h2(X0 + x, y) > 0.25 + d * 0.4 ? [70, 62, 40, 150] : null; }); // where it used to be, nothing has ever quite filled in
  const thick = X => 6.3 + 1.1 * Math.sin(X * 0.09 + 2) + 0.9 * vn(X * 0.2, 9);
  p.each((x, y) => { const X = X0 + x, c = line(X), t = thick(X), v = (y - c) / t; if (Math.abs(v) < 1) { const lit = 0.72 - v * 0.55 + (vn(X * 0.16, y * 0.9) - 0.5) * 0.45, groove = Math.abs(Math.sin(y * 1.25 + Math.sin(X * 0.11) * 2.2)) < 0.2; if (v < -0.1 && vn(X * 0.13, y * 0.22 + 5) > 0.55) return pick(MOSS, lit + 0.08, x, y); return pick(BARK, lit - (groove ? 0.26 : 0), x, y); } return v >= 1 && v < 1.42 ? [26, 34, 24, 150] : null; }); // a shadow along its near side lifts it off the ground
  for (let k = 0; k < 2; k++) if (h2(i * 5 + k, 21) > 0.35) { const s = k ? 1 : -1, x0 = 3 + h2(i, 30 + k) * 13; let x = x0, y = line(X0 + x0) + s * thick(X0 + x0) * 0.8; for (let n = 0; n < 9; n++) { p.set(Math.round(x), Math.round(y), BARK[s < 0 ? 3 : 1]); if (n < 5) p.set(Math.round(x), Math.round(y) + 1, BARK[1]); x += 0.7 + h2(i + n, k) * 0.5; y += s * (n < 4 ? 0.9 : 0.35); } } // small feeders running off it
  return p;
}
/** What grows along it: a spray of leaves, or an open flower that gives light. */
export function sprout(n) {
  const p = new Px(16, 20), stem = y => 8 + Math.sin(y * 0.3 + n) * 1.2; for (let y = 8; y < 20; y++) p.set(Math.round(stem(y)), y, LEAF[1]);
  for (const [y, s] of [[16, -1], [13, 1], [11, -1]]) for (let k = 1; k < 5; k++) { p.set(Math.round(stem(y) + s * k), Math.round(y - k * 0.5), LEAF[k < 3 ? 3 : 2]); p.set(Math.round(stem(y) + s * k), Math.round(y - k * 0.5) + 1, LEAF[1]); }
  if (n % 2 === 0) p.each((x, y) => { const u = x - stem(8), v = y - 6, d = Math.hypot(u, v * 1.1), a = Math.atan2(v, u), r = 4.2 + 1.3 * Math.cos(a * 5 + n); return d < 1.5 ? [...SAP, 200] : d < r ? (n % 4 ? [[236, 150, 196], [255, 196, 222]] : [[150, 196, 255], [206, 230, 255]])[d < r - 1.6 ? 1 : 0] : null; });
  return p.outline([30, 46, 26]);
}
/** A curling shoot: a stem from x0,y0 up to y1, drifting east, with pairs of leaves and a bud that gives light. */
function shoot(p, x0, y0, y1, drift) {
  const at = y => x0 + drift * ((y0 - y) / (y0 - y1)) ** 2, dark = [24, 44, 24], leaf = (bx, by, d, len) => { for (let k = 0; k <= len; k++) { const half = Math.round(Math.sin((k / len) * 2.9 + 0.15) * len * 0.3), y = by - k * 0.5; for (let q = -half - 1; q <= half + 1; q++) p.set(Math.round(bx + d * k), Math.round(y + q), Math.abs(q) > half ? dark : q < 0 ? LEAF[4] : q === 0 ? LEAF[1] : LEAF[2]); } };
  for (let y = y0; y >= y1; y--) { const x = Math.round(at(y)); p.set(x - 2, y, dark); p.set(x - 1, y, LEAF[3]); p.set(x, y, LEAF[2]); p.set(x + 1, y, LEAF[1]); p.set(x + 2, y, dark); }
  const n = Math.max(2, Math.round((y0 - y1) / 6)); for (let k = 0; k < n; k++) { const y = y0 - 3 - k * ((y0 - y1 - 5) / (n - 0.4)); leaf(at(y) + (k % 2 ? 1 : -1), y, k % 2 ? 1 : -1, 9 - k); }
  const bx = Math.round(at(y1)), by = y1 - 1; for (let v = -4; v <= 4; v++) for (let u = -4; u <= 4; u++) { const d = Math.hypot(u, v); if (d < 2.4) p.set(bx + u, by + v, d < 1.3 ? [255, 250, 214] : SAP, 200); else if (d < 3.6) p.set(bx + u, by + v, [214, 168, 62]); else if (d < 4.3) p.set(bx + u, by + v, dark); }
}
/** The stump, its sawn face turned towards you. state: '' old, 'shoot' waiting for you, 'grow', 'cut', and 'jar', the other end of it, where somebody has left water. */
export function stump(state) {
  const p = new Px(52, 56), cx = 23, cy = 41, face = state === 'cut' ? WOOD : state === 'grow' ? ramp('#b58d58') : GREY;
  p.each((x, y) => { // the trunk of it goes back into the ground behind the face
    const u = (x - cx) / 17.5, v = (y - cy) / 13.6, d = Math.hypot(u, v), a = Math.atan2(v, u); if (d < 0.87) { const w = d + 0.03 * Math.sin(a * 4 + 1), ring = Math.sin(w * 42), crack = (Math.abs(a + 0.5) < 0.045 || Math.abs(a - 2.3) < 0.04) && d > 0.16; return crack ? BARK[0] : pick(face, 0.6 - u * 0.1 - v * 0.24 + ring * 0.17, x, y); } if (d < 1) return pick(BARK, 0.62 - v * 0.4, x, y);
    const e = Math.hypot((x - cx - 3) / 18.5, (y - cy + 8) / 14.5); if (e < 1 && y < cy + 8) return vn(x * 0.3, y * 0.3) > 0.5 && y < cy - 4 ? pick(MOSS, 0.72 - (y - 18) * 0.025, x, y) : pick(BARK, 0.7 - (y - 20) * 0.025 - (Math.abs(Math.sin(x * 0.9)) < 0.25 ? 0.2 : 0), x, y); return null; });
  if (state === 'grow') p.each((x, y) => { const c = 45 + 2.2 * Math.sin(x * 0.16), v = (y - c) / 7; return x > 32 && Math.abs(v) < 1 ? (v < -0.2 && vn(x * 0.2, y * 0.3) > 0.5 ? pick(MOSS, 0.75 - v * 0.4, x, y) : pick(BARK, 0.66 - v * 0.5, x, y)) : null; });
  p.outline(); if (state === 'shoot') shoot(p, 17, 27, 8, 7); if (state === 'grow') { shoot(p, 14, 28, 13, 3); shoot(p, 27, 27, 7, 8); }
  if (state === 'cut') for (const [x, y, h] of [[16, 33, 10], [26, 37, 12], [32, 31, 7]]) for (let k = 0; k < h; k++) { p.set(x, y + k, mix('#e8a83a', SAP, k / h), k > h - 4 ? 200 : 255); p.set(x + 1, y + k, k > h - 4 ? SAP : mix('#b8742a', SAP, k / h)); } // sap
  if (state === 'jar') { p.each((x, y) => { const u = x - 45, v = y - 47; if (Math.abs(u) > 5 || v < -8 || v > 7) return null; if (v < -6) return Math.abs(u) < 4 ? [150, 176, 186] : null; if (Math.abs(u) === 5 || v === 7) return [60, 88, 104]; return v < -3 ? (u < -2 ? [226, 242, 246] : [184, 212, 220]) : u < -2 ? [196, 234, 248] : v === -3 ? [232, 250, 255] : [96, 158, 190]; }); p.outline(); }
  return p;
}
/** The growing end of the root, come up out of the paper and stopped. */
export function tip() {
  const p = new Px(52, 56); p.each((x, y) => { const c = 46 - Math.max(0, x - 8) ** 1.72 * 0.055, t = 7.4 - x * 0.09, v = (y - c) / t; return x < 36 && Math.abs(v) < 1 ? (v < -0.15 && vn(x * 0.16, y * 0.3) > 0.46 ? pick(MOSS, 0.74 - v * 0.4, x, y) : pick(BARK, 0.66 - v * 0.5 - (Math.abs(Math.sin(y * 1.2 + x * 0.3)) < 0.2 ? 0.2 : 0), x, y)) : null; });
  p.outline(); shoot(p, 17, 38, 22, -4); shoot(p, 33, 33, 8, 8); return p;
}
/** Which picture a stump or a far end of the root wants. */
export const endArt = (far, st) => (far ? (st === 'grow' ? ['tip', tip] : ['jar', () => stump('jar')]) : [st, () => stump(st)]);
const flats = {}; /** The same pictures as small canvases, for the flat view. */
export const flat = (key, make) => { if (flats[key]) return flats[key]; const p = make(), c = (flats[key] = Object.assign(document.createElement('canvas'), { width: p.w, height: p.h })); c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(p.d), p.w, p.h), 0, 0); return c; };
