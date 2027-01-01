// Pixel art, painted by rule at one size: PT pixels to a tile. Colours come in short ramps that lean cool in shadow and warm in light,
// and steps between them are dithered. Alpha 200 means "this pixel gives light"; below 100 is nothing at all.
export const PT = 20;
const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
export const hex = h => (typeof h !== 'string' ? h : [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
export const mix = (a, b, t) => { const x = hex(a), y = hex(b); return [x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]; };
const COOL = [26, 16, 52], WARM = [255, 232, 168], INK = [24, 15, 28];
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

// --- people: 22 by 34, feet on the bottom row
const HEAD = {
  front: ['......oooooooo......', '.....ohhhhhhhho.....', '....ohiiihhhhhHo....', '...ohiiihhhhhhhHo...', '...ohiihhhhhhhhHo...', '...ohhhhhhhhhhhHo...', '...ohhshhsshhhHHo...', '...oHsssssssssSHo...', '...oHsewssswesSHo...', '...oHseessseesSHo...', '....oSssssssssSo....', '.....oSssssssSo.....', '......ooSSSSoo......'],
  back: ['......oooooooo......', '.....ohhhhhhhho.....', '....ohiiihhhhhHo....', '...ohiiihhhhhhhHo...', '...ohiihhhhhhhhHo...', '...ohhhhhhhhhhhHo...', '...ohhhhhhhhhhhHo...', '...ohhhhhhhhhhHHo...', '...oHhhhhhhhhHHHo...', '...oHHhhHhhHhHHHo...', '....oHHhHhhHHHHo....', '.....oHHoHHoHHo.....', '......ooSSSSoo......'],
  side: ['......ooooooo.......', '.....ohhhhhhho......', '....ohiiihhhhho.....', '...ohiiihhhhhhho....', '...ohiihhhhhhhho....', '...ohhhhhhhhhsso....', '...oHhhhhhhhssso....', '...oHhhhSsssssso....', '...oHHhhsssweso.....', '...oHHhSssseesso....', '....oHHSsssssso.....', '.....ooSSsssoo......', '.......oSSSo........'],
};
const BODY = {
  front: ['.....otccccccto.....', '....ocdccttcccCo....', '...ocCdccttccCcCo...', '...ocCdccttccCcCo...', '...ocCdcccccCCcCo...', '...osCdcccccCCCSo...', '...oSogttkkttgoSo...', '....oodcccccCCoo....', '.....odcccccCCo.....', '.....odccccCCCo.....', '.....oddcccCCCo.....'],
  back: ['.....otccccccto.....', '....occccccccCCo....', '...ocCccccccCCcCo...', '...ocCccccccCCcCo...', '...ocCccccccCCcCo...', '...osCccccccCCCSo...', '...oSogggggggGoSo...', '....oodccCcccCoo....', '.....odccCcccCo.....', '.....odccCccCCo.....', '.....oddcCcCCCo.....'],
  side: ['......otccdto.......', '.....occcccdto......', '.....occCCcdto......', '.....occCCCdto......', '.....occCCCdto......', '.....occCCCddo......', '.....oggsSggko......', '......ocSCcdo.......', '......occCcdo.......', '......oCcCcdo.......', '......oCCCcddo......'],
};
const LEGS = {
  front: [['.....oBbbooBbbo.....', '.....oBbbooBbbo.....', '.....oLlo..oLlo.....', '.....oooo..oooo.....'], ['.....oBbbooBbbo.....', '.....oLloooBbbo.....', '......oo...oLlo.....', '...........oooo.....'], ['.....oBbbooBbbo.....', '.....oBbboooLlo.....', '.....oLlo...oo......', '.....oooo...........']],
  side: [['......oBbbbo........', '......oBbbbo........', '......oLlllo........', '......oooooo........'], ['.....oBbobbbo.......', '....oBbo.obbbo......', '....oLo...olllo.....', '....ooo...ooooo.....'], ['......obBbbo........', '......obbBbo........', '.....olLoLlo........', '.....ooooooo........']],
};
const ROBE = { front: ['.....odcccccCCo.....', '....odcccccccCCo....', '....odccdcccCcCo....', '....oooooooooooo....'], side: ['.....oCcCccdo.......', '.....oCcCccddo......', '....oCCcCcccdo......', '....oooooooooo......'] };
/** look: [skin, hair, coat, extra]; dir 0 up, 1 right, 2 down, 3 left; step 0..2. */
export function person(look, dir, step = 0) {
  const [skin, hair, coat, extra = 'none'] = look, [hat, hc0] = extra.split(':'), q = [...look.join('')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 5), P = new Px(22, 34), view = dir === 0 ? 'back' : dir === 2 ? 'front' : 'side', flip = dir === 3;
  const S = ramp(skin), Hh = ramp(hair), C = ramp(coat), hc = hc0 || (['#8a3b2e', '#2f5d6b', '#c08a3a', '#4a3a66'][q % 4]), K = ramp(hc), trim = [[226, 178, 84], [216, 208, 190], [150, 196, 190]][(q >>> 3) % 3], legs = ramp(['#4a3a4c', '#5a4432', '#3a4656'][(q >>> 5) % 3]), boot = ramp(['#5a3826', '#3a2a34'][(q >>> 7) % 2]);
  const key = { o: INK, h: Hh[2], H: Hh[1], i: Hh[4], s: S[3], S: S[1], e: [32, 20, 40], w: [250, 246, 236], c: C[2], C: C[1], d: C[3], D: C[0], t: trim, g: [96, 60, 40], G: [70, 42, 34], k: [240, 200, 96], B: legs[1], b: legs[2], L: boot[1], l: boot[2], a: K[2], A: K[1], z: K[4], r: K[0] };
  const robe = ['hood', 'crown', 'horns', 'tall'].includes(hat) || q % 5 === 0, long = hat !== 'curls' && look[4] !== 'beard' && (!['cap', 'tricorn', 'none', 'satchel'].includes(hat) ? q % 3 !== 0 : q % 4 === 1), cape = !robe && q % 4 === 2, bob = step ? 1 : 0, ox = 1, oy = 5 + (step === 1 ? 0 : 0);
  const put = (rows, y, k = key) => P.art(rows, k, ox, y, flip), F = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P.set(ox + (flip ? 19 - x - i : x + i), y + j, c); };
  const legSet = robe ? ROBE[view === 'side' ? 'side' : 'front'] : LEGS[view === 'side' ? 'side' : 'front'][step]; put(legSet, oy + 24);
  if (cape && view !== 'front') { const by = oy + 13 - bob; if (view === 'back') { for (let y = 0; y < 13; y++) F(4 - (y > 6 ? 1 : 0), by + y, 12 + (y > 6 ? 2 : 0), 1, y === 12 ? INK : K[2]); for (let y = 1; y < 12; y++) { F(7, by + y, 1, 1, K[1]); F(12, by + y, 1, 1, K[1]); F(5, by + y, 1, 1, K[3]); F(14, by + y, 1, 1, K[1]); } } }
  if (!(cape && view === 'back')) { put(BODY[view], oy + 13 - bob); if (bob) put(BODY[view].slice(-1), oy + 23); }
  if (cape && view === 'side') for (let y = 0; y < 12; y++) { F(3 - (y > 5 ? 1 : 0), oy + 13 - bob + y, 4, 1, K[2]); F(3 - (y > 5 ? 1 : 0), oy + 13 - bob + y, 1, 1, INK); F(6, oy + 13 - bob + y, 1, 1, K[1]); } if (cape && view === 'front') { F(5, oy + 13 - bob, 10, 1, K[2]); F(6, oy + 14 - bob, 3, 1, K[3]); F(12, oy + 14 - bob, 2, 1, K[1]); for (let y = 2; y < 11; y++) { F(2, oy + 13 - bob + y, 1, 1, K[1]); F(17, oy + 13 - bob + y, 1, 1, K[0]); } }
  if (long && view === 'back') { for (let y = 0; y < 8; y++) F(5, oy + 11 - bob + y, 10, 1, y === 7 ? INK : Hh[2]); for (let y = 0; y < 7; y++) { F(4, oy + 11 - bob + y, 1, 1, INK); F(15, oy + 11 - bob + y, 1, 1, INK); F(7, oy + 11 - bob + y, 1, 1, Hh[1]); F(11, oy + 11 - bob + y, 1, 1, Hh[1]); F(13, oy + 11 - bob + y, 2, 1, Hh[1]); } }
  const hy = oy - bob; put(HEAD[view], hy);
  if (long && view !== 'back') { const side = view === 'side'; for (let y = 0; y < 9; y++) { F(side ? 4 : 3, hy + 9 + y, 2, 1, y === 8 ? INK : Hh[y % 3 ? 2 : 1]); F(side ? 3 : 2, hy + 9 + y, 1, 1, INK); if (side) F(6, hy + 9 + y, 1, 1, y === 8 ? INK : Hh[1]); if (!side) { F(15, hy + 9 + y, 2, 1, y === 8 ? INK : Hh[1]); F(17, hy + 9 + y, 1, 1, INK); } } }
  const beard = look[4] === 'beard' && view !== 'back'; if (beard) { const x = view === 'side' ? 9 : 6, w = view === 'side' ? 6 : 8; F(x, hy + 10, w, 2, Hh[3]); F(x + 1, hy + 12, w - 2, 3, Hh[2]); F(x + 2, hy + 15, w - 4, 1, Hh[1]); if (view === 'front') F(9, hy + 10, 2, 1, S[1]); }
  const mid = view === 'side' ? 9 : 10;
  if (hat === 'bun') { F(mid - 3, hy - 3, 6, 4, INK); F(mid - 2, hy - 2, 4, 3, Hh[2]); F(mid - 2, hy - 2, 2, 1, Hh[4]); } if (hat === 'wild') for (const [x, h] of [[3, 2], [5, 4], [8, 5], [11, 4], [14, 3], [16, 1]]) { F(x - 1, hy + 2 - h, 3, h + 1, INK); F(x, hy + 3 - h, 1, h + 1, Hh[3]); F(x + 1, hy + 4 - h, 1, h, Hh[2]); }
  if (hat === 'curls') { for (const [x, y] of [[3, 1], [5, -2], [8, -3], [11, -3], [14, -1], [15, 2], [2, 4]].concat(view === 'back' ? [[6, 1], [10, 1], [4, 5], [8, 5], [12, 5]] : [])) { F(x - 1, y + hy, 5, 3, INK); F(x, y + hy - 1, 3, 5, INK); } for (const [x, y] of [[3, 1], [5, -2], [8, -3], [11, -3], [14, -1], [15, 2], [2, 4]].concat(view === 'back' ? [[6, 1], [10, 1], [4, 5], [8, 5], [12, 5]] : [])) { F(x, y + hy, 3, 3, Hh[2]); F(x, y + hy, 2, 1, Hh[3]); F(x, y + hy, 1, 1, Hh[4]); F(x + 2, y + hy + 2, 1, 1, Hh[1]); } F(5, hy + 1, view === 'side' ? 8 : 10, 2, Hh[2]); if (hc0) { F(5, hy + 12, view === 'side' ? 9 : 10, 3, K[2]); F(6, hy + 12, 4, 1, K[3]); F(5, hy + 15, view === 'side' ? 9 : 10, 1, K[0]); F(view === 'back' ? 12 : 4, hy + 14, 3, 6, K[2]); F(view === 'back' ? 14 : 6, hy + 14, 1, 6, K[1]); F(view === 'back' ? 12 : 4, hy + 19, 3, 1, K[0]); } }
  if (hat === 'cap') { F(4, hy - 1, 12, 1, INK); F(3, hy, 14, 4, K[2]); F(4, hy, 6, 1, K[4]); F(4, hy + 1, 3, 2, K[3]); F(13, hy, 4, 4, K[1]); F(2, hy + 1, 1, 4, INK); F(17, hy + 1, 1, 4, INK); F(3, hy + 4, view === 'side' ? 16 : 14, 1, K[0]); if (view === 'side') F(15, hy + 3, 4, 1, K[1]); if (view === 'front') F(9, hy + 2, 2, 1, trim); }
  if (hat === 'hood' || hat === 'scarf') { if (hat === 'hood') { F(5, hy - 1, 10, 1, INK); F(4, hy, 12, 1, K[3]); F(3, hy + 1, 14, 3, K[2]); F(4, hy + 1, 5, 2, K[3]); F(3, hy + 4, 2, 9, K[2]); F(2, hy + 2, 1, 11, INK); if (view !== 'side') { F(15, hy + 3, 2, 10, K[1]); F(17, hy + 2, 1, 11, INK); } else F(5, hy + 4, 3, 8, K[1]); if (view === 'back') { F(3, hy + 3, 14, 9, K[2]); F(13, hy + 3, 4, 9, K[1]); F(6, hy + 4, 1, 7, K[3]); F(9, hy + 4, 1, 8, K[1]); } } F(5, hy + 12, view === 'side' ? 9 : 10, 2, K[2]); F(6, hy + 12, 4, 1, K[4]); F(5, hy + 14, view === 'side' ? 9 : 10, 1, K[1]); if (hat === 'scarf' && view !== 'front') { F(3, hy + 13, 3, 6, K[2]); F(3, hy + 18, 3, 1, K[0]); } else if (hat === 'scarf') { F(12, hy + 14, 3, 6, K[2]); F(14, hy + 14, 1, 6, K[1]); } }
  if (hat === 'tricorn') { F(1, hy + 2, 18, 1, INK); F(2, hy + 1, 16, 1, K[1]); F(4, hy - 3, 12, 1, INK); F(4, hy - 2, 12, 3, K[2]); F(5, hy - 2, 5, 1, K[3]); F(0, hy, 4, 2, K[2]); F(16, hy, 4, 2, K[1]); F(0, hy - 1, 2, 1, trim); F(18, hy - 1, 2, 1, trim); F(4, hy + 1, 12, 1, trim); }
  if (hat === 'brim' || hat === 'tall') { const t = hat === 'tall' ? 8 : 4; F(0, hy + 2, 20, 1, INK); F(0, hy + 1, 20, 1, K[1]); F(1, hy + 1, 10, 1, K[3]); F(5, hy - t, 10, 1, INK); F(5, hy - t + 1, 10, t, K[2]); F(6, hy - t + 1, 2, t - 1, K[3]); F(13, hy - t + 1, 2, t, K[1]); F(4, hy - t + 1, 1, t, INK); F(15, hy - t + 1, 1, t, INK); F(5, hy, 10, 1, trim); }
  if (hat === 'crown') { F(4, hy, 12, 3, [236, 186, 78]); F(4, hy, 12, 1, [255, 232, 150]); F(4, hy + 2, 12, 1, [150, 96, 44]); for (const x of [4, 7, 9, 12, 15]) { F(x, hy - (x === 9 ? 4 : 2), 1, 4, [255, 232, 150]); } F(9, hy + 1, 2, 1, [226, 70, 70]); }
  if (hat === 'horns') for (const [x, d] of [[3, -1], [16, 1]]) { F(x, hy - 1, 2, 4, K[3]); F(x + d * 2, hy - 4, 2, 4, K[2]); F(x + d * 2, hy - 7, 1, 3, K[4]); }
  if (hat === 'goggles') { F(3, hy + 3, view === 'side' ? 12 : 14, 2, [84, 52, 40]); if (view !== 'back') for (const x of view === 'side' ? [11] : [5, 11]) { F(x, hy + 2, 4, 4, [214, 164, 74]); F(x + 1, hy + 3, 2, 2, [140, 226, 238]); F(x + 1, hy + 3, 1, 1, [255, 255, 255]); } }
  if (hat === 'satchel') { if (view === 'front') { for (let i = 0; i < 9; i++) F(6 + i, hy + 14 + i, 1, 2, [226, 178, 84]); F(13, hy + 21, 5, 5, INK); F(14, hy + 22, 3, 3, [176, 110, 54]); F(14, hy + 22, 3, 1, [226, 160, 88]); } else if (view === 'side') { F(8, hy + 20, 5, 5, INK); F(9, hy + 21, 3, 3, [176, 110, 54]); } else for (let i = 0; i < 9; i++) F(14 - i, hy + 14 + i, 1, 2, [226, 178, 84]); }
  return P;
}
