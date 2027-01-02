// Pixel art, painted by rule at one size: PT pixels to a tile. Colours come in short ramps that lean cool in shadow and warm in light,
// and steps between them are dithered. Alpha 200 means "this pixel gives light"; below 100 is nothing at all.
export const PT = 20;
const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
export const hex = h => (typeof h !== 'string' ? h : [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
export const mix = (a, b, t) => { const x = hex(a), y = hex(b); return [x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]; };
export const INK = [24, 15, 28];
const COOL = [26, 16, 52], WARM = [255, 232, 168];
/** Five steps, dark to light, round a colour. */
export const ramp = (c, k = 1) => [mix(c, COOL, 0.62 * k), mix(c, COOL, 0.34 * k), hex(c), mix(c, WARM, 0.24 * k), mix(c, WARM, 0.5 * k)];
const TAB = new Float32Array(65536); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { let n = (x * 374761393 + y * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); TAB[(y << 8) | x] = ((n ^ (n >>> 16)) >>> 0) / 4294967296; }
/** A fixed random number for a place, 0 to 1. Looked up, because the ground asks for millions. */
export const h2 = (x, y) => TAB[((y & 255) << 8) | (x & 255)];
/** Smooth noise, 0 to 1. */
export const vn = (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v); return (h2(a, b) * (1 - s) + h2(a + 1, b) * s) * (1 - t) + (h2(a, b + 1) * (1 - s) + h2(a + 1, b + 1) * s) * t; };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);
export const dith = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
/** Pick from a ramp by a tone 0..1, dithered where it changes. */
export const pick = (R, t, x, y, d = 0.9) => R[cl(Math.floor(t * R.length + dith(x, y) * d), 0, R.length - 1)];
/** Stones with cracks between: returns [distance to the crack, which stone]. */
export function cells(x, y) { let a = 9, b = 9, id = 0; const X = Math.floor(x), Y = Math.floor(y); for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const u = X + i, v = Y + j, d = Math.hypot(u + 0.2 + 0.6 * h2(u, v * 3 + 1) - x, v + 0.2 + 0.6 * h2(u * 5 + 2, v) - y); if (d < a) { b = a; a = d; id = h2(u * 3, v * 7); } else if (d < b) b = d; } return [b - a, id]; }

export class Px {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); }
  set(x, y, c, a = 255) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = (y * this.w + x) * 4; this.d[i] = c[0]; this.d[i + 1] = c[1]; this.d[i + 2] = c[2]; this.d[i + 3] = a; }
  a(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : this.d[(y * this.w + x) * 4 + 3]; }
  get(x, y) { const i = (y * this.w + x) * 4; return [this.d[i], this.d[i + 1], this.d[i + 2]]; }
  fill(x, y, w, h, c, a) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, c, a); return this; }
  each(f) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const r = f(x, y); if (r) this.set(x, y, r, r[3] ?? 255); } return this; }
  /** One dark pixel all the way round. */
  outline(c = INK) { const add = []; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (this.a(x, y) < 100 && (this.a(x - 1, y) > 99 || this.a(x + 1, y) > 99 || this.a(x, y - 1) > 99 || this.a(x, y + 1) > 99)) add.push([x, y]); for (const [x, y] of add) this.set(x, y, c); return this; }
  art(rows, key, ox = 0, oy = 0, flip = false) { rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const c = key[r[x]]; if (c) this.set(ox + (flip ? r.length - 1 - x : x), oy + y, c, c[3] ?? 255); } }); return this; }
}
