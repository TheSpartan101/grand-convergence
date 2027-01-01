// Paints bred cards. Each parent gives the half it kept: the two creatures are cut along the same line, matched in size
// where they meet, and mended with gold. Works for grandchildren too, because a child can be cut again like any other.
import { hatch, isBred, parents } from '../engine/breed.js';
const W = 300, H = 360, LW = 420, LH = 504, cv = (w = W, h = H) => Object.assign(document.createElement('canvas'), { width: w, height: h });
export const PAL = { lantern: ['#0f2f3d', '#3d8a86', '#ffe6ae'], choir: ['#0a3550', '#2aa3a0', '#dcf7e6'], root: ['#29371b', '#9aa646', '#f6ecb8'], kiln: ['#4b1016', '#e8602b', '#ffe09a'], storm: ['#34417f', '#a9b9ea', '#fffbe4'], lost: ['#22172f', '#84609c', '#efe2f6'], none: ['#6d5a40', '#d8c39a', '#fffaf0'] };
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }, rnd = s => () => (s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 | 0, ((s ^ (s >>> 13)) >>> 0) / 4294967296);
const pics = {}, bodies = {}; let load = () => '', scene = null; export const setCuts = (f, g) => { load = f; scene = g; };
const pic = id => (pics[id] ??= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = load(id); }));
/** Where a card's creature lives, without it: the painting with the creature lifted out, and the hole healed from what surrounds it. A bred card's is its parents' two, run together where they meet. */
const art = id => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = scene(id); });
async function land(id) {
  const two = parents(id), c = cv(LW, LH), g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
  if (two) { const [a, b] = await Promise.all(two.map(land)), side = id[1] === '1', q = b.getContext('2d'), m = side ? q.createLinearGradient(LW * 0.36, 0, LW * 0.64, 0) : q.createLinearGradient(0, LH * 0.38, 0, LH * 0.66); m.addColorStop(0, '#0000'); m.addColorStop(1, '#000'); q.globalCompositeOperation = 'destination-in'; q.fillStyle = m; q.fillRect(0, 0, LW, LH); g.drawImage(a, 0, 0); g.drawImage(b, 0, 0); return c; }
  const [i, cut] = await Promise.all([art(id), pic(id)]); g.drawImage(i, 0, 0, LW, LH); g.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 8; k++) g.drawImage(cut, Math.cos(k * 0.7854) * 7, Math.sin(k * 0.7854) * 7, LW, LH); g.globalCompositeOperation = 'source-over';
  const less = [c]; for (let w = LW, h = LH; w > 6;) { w = Math.ceil(w / 2); h = Math.ceil(h / 2); const d = cv(w, h), q = d.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(less.at(-1), 0, 0, w, h); less.push(d); }
  let under = null; for (const d of less.reverse()) { // from the smallest up: each size is laid over the one below it, drawn to its own size
    const o = cv(d.width, d.height), q = o.getContext('2d'); q.imageSmoothingQuality = 'high'; if (under) q.drawImage(under, 0, 0, o.width, o.height); else { q.fillStyle = PAL[hatch(id).faction][1]; q.fillRect(0, 0, o.width, o.height); } for (let k = d === c ? 1 : 3; k--;) q.drawImage(d, 0, 0); under = o;
  } return under;
}
/** Where the creature is: its box, its middle, and how wide it is where it will be cut. */
function measure(c) {
  const s = 5, w = W / s, h = H / s, t = cv(w, h), g = t.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data, on = (x, y) => d[(y * w + x) * 4 + 3] > 90;
  let n = 0, sx = 0, sy = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (on(x, y)) { n++; sx += x; sy += y; } const cx = n ? sx / n : w / 2, cy = n ? sy / n : h / 2;
  const span = (vert, at) => { let a = 1e9, b = -1; for (let k = -2; k <= 2; k++) { const q = Math.round(at) + k; for (let i = 0; i < (vert ? w : h); i++) if (q >= 0 && (vert ? on(i, q) : on(q, i))) { a = Math.min(a, i); b = Math.max(b, i); } } return b < 0 ? [w * 0.3 * s, w * 0.7 * s] : [a * s, (b + 1) * s]; };
  return { cx: cx * s, cy: cy * s, row: span(true, cy), col: span(false, cx) };
}
/** The corners of whatever is painted on a canvas. */
function box(c) { const s = 5, w = W / s, h = H / s, t = cv(w, h), g = t.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data; let a = w, b = h, e = 0, f = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 90) { a = Math.min(a, x); e = Math.max(e, x + 1); b = Math.min(b, y); f = Math.max(f, y + 1); } return e ? [a * s, b * s, e * s, f * s] : [0, 0, W, H]; }
/** The creature alone, on nothing. */
export function body(id) {
  return (bodies[id] ??= (async () => {
    const p = parents(id), c = cv(), g = c.getContext('2d'); if (!p) { g.drawImage(await pic(id), 0, 0, W, H); return c; }
    const [A, B] = await Promise.all(p.map(body)), side = id[1] === '1', R = rnd(hash(id)), a = measure(A), b = measure(B), sa = side ? a.col : a.row, sb = side ? b.col : b.row, la = sa[1] - sa[0], lb = sb[1] - sb[0], want = Math.max(110, Math.min(200, (la + lb) / 2)), fit = l => Math.max(0.72, Math.min(1.35, want / l));
    const amp = 7, seam = Array.from({ length: 9 }, (_, i) => (i % 2 ? 1 : -1) * amp * (0.4 + R())), M = side ? W / 2 : H / 2 + 8, L = side ? H : W;
    const cut = q => { q.beginPath(); seam.forEach((o, i) => { const t = -10 + i * (L + 20) / 8; side ? q[i ? 'lineTo' : 'moveTo'](M + o, t) : q[i ? 'lineTo' : 'moveTo'](t, M + o); }); };
    const put = (img, m, s, l, first) => { const k = fit(l), mid = (s[0] + s[1]) / 2; g.save(); cut(g); if (side) { g.lineTo(first ? -20 : W + 20, H + 20); g.lineTo(first ? -20 : W + 20, -20); } else { g.lineTo(W + 20, first ? -20 : H + 20); g.lineTo(-20, first ? -20 : H + 20); } g.closePath(); g.clip(); side ? g.translate(M, H / 2) : g.translate(W / 2, M); g.scale(k, k); side ? g.translate(-m.cx, -mid) : g.translate(-mid, -m.cy); g.drawImage(img, 0, 0); g.restore(); };
    put(A, a, sa, la, true); put(B, b, sb, lb, false);
    g.save(); g.globalCompositeOperation = 'source-atop'; g.lineJoin = 'round'; for (const [w, q] of [[15, 'rgba(40,14,20,.45)'], [8, '#8a5a14'], [5.5, '#f2b93a'], [2, '#fff3bd']]) { cut(g); g.lineWidth = w; g.strokeStyle = q; g.stroke(); }
    for (let i = 1; i < 8; i++) { const t = -10 + i * (L + 20) / 8, len = 16 + R() * 26, dir = i % 2 ? 1 : -1, x = side ? M + seam[i] : t, y = side ? t : M + seam[i], e = side ? [x + dir * len, y + (R() - 0.5) * 26] : [x + (R() - 0.5) * 26, y + dir * len]; for (const [w, q] of [[5, '#8a5a14'], [3, '#f2b93a']]) { g.beginPath(); g.moveTo(x, y); g.lineTo(...e); g.lineWidth = w; g.strokeStyle = q; g.stroke(); } } g.restore(); return c;
  })());
}
let grain; const paper = () => { if (grain) return grain; const c = (grain = cv(128, 128)), g = c.getContext('2d'), d = g.createImageData(128, 128), R = rnd(99); for (let i = 0; i < d.data.length; i += 4) { const v = R() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 9; } g.putImageData(d, 0, 0); return c; };
const shadow = b => { const c = cv(), g = c.getContext('2d'); g.drawImage(b, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#1b0f20'; g.fillRect(0, 0, W, H); return c; };
/** The finished plate as a canvas: a sky mixed from both homes, then the creature. */
export async function plate(key) {
  const veil = key[0] === '?', id = veil ? key.slice(1) : key;
  const k = hatch(id), [pa, pb] = parents(id).map(hatch), P = PAL[pa.faction], Q = PAL[pb.faction], side = id[1] === '1', R = rnd(hash(id) ^ 77), B = veil ? shadow(await body(id)) : await body(id), c = cv(420, 504), g = c.getContext('2d'); g.scale(1.4, 1.4);
  let s = side ? g.createLinearGradient(0, 60, W, 300) : g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, P[0]); s.addColorStop(0.42, P[1]); s.addColorStop(0.58, Q[1]); s.addColorStop(1, Q[0]); g.fillStyle = s; g.fillRect(0, 0, W, H);
  if (scene) { g.imageSmoothingQuality = 'high'; g.drawImage(await land(id), 0, 0, W, H); }
  const cx = 150, cy = side ? 168 : 188, n = 14 + (hash(id) % 3) * 4, tilt = R(); g.save(); g.globalAlpha = k.ability ? 0.12 : 0.05; g.fillStyle = P[2]; for (let i = 0; i < n; i++) { const a = (i + tilt) / n * 6.2832, b = a + 6.2832 / n * 0.46; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 420, cy + Math.sin(a) * 420); g.lineTo(cx + Math.cos(b) * 420, cy + Math.sin(b) * 420); g.fill(); } g.restore();
  s = g.createRadialGradient(cx, cy, 10, cx, cy, 190); s.addColorStop(0, k.ability ? 'rgba(255,214,110,.9)' : 'rgba(255,240,205,.42)'); s.addColorStop(0.5, k.ability ? 'rgba(255,190,80,.3)' : 'rgba(255,240,205,.1)'); s.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = s; g.fillRect(0, 0, W, H);
  if (k.ability) { g.strokeStyle = '#ffe08a'; for (const [r, w, o] of [[132, 3, 0.8], [146, 1.5, 0.55]]) { g.globalAlpha = o; g.lineWidth = w; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); } g.globalAlpha = 1; }
  for (let i = 0; i < 22; i++) { g.globalAlpha = 0.3 + R() * 0.6; g.fillStyle = i % 2 ? P[2] : Q[2]; g.beginPath(); g.arc(R() * W, R() * H * 0.85, 0.7 + R() * 1.9, 0, 7); g.fill(); } g.globalAlpha = 1;
  g.save(); g.shadowColor = 'rgba(10,4,14,.75)'; g.shadowBlur = 22; g.shadowOffsetY = 7; const [x0, y0, x1, y1] = box(B), z = Math.max(0.96, Math.min(1.34, 262 / (x1 - x0), 296 / (y1 - y0))), lean = (v, m) => Math.max(-m, Math.min(m, v)); g.drawImage(B, 150 - 150 * z + lean((150 - (x0 + x1) / 2) * z, 20), 180 - 180 * z + lean((176 - (y0 + y1) / 2) * z, 26), W * z, H * z); g.restore();
  g.fillStyle = g.createPattern(paper(), 'repeat'); g.fillRect(0, 0, W, H); s = g.createRadialGradient(150, 170, 120, 150, 170, 260); s.addColorStop(0, 'rgba(12,4,16,0)'); s.addColorStop(1, 'rgba(12,4,16,.4)'); g.fillStyle = s; g.fillRect(0, 0, W, H); return c;
}
const urls = {}, going = {}, WAIT = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="300" height="360"%3E%3Crect width="300" height="360" fill="%233a2740"/%3E%3C/svg%3E';
/** An address to show now. An id that starts with ? is the same picture with the creature in shadow, for a child not yet hatched. If the picture is not painted yet, every place showing it is filled in when it is. */
export function plateURL(id) {
  if (urls[id]) return urls[id]; going[id] ??= plate(id).then(c => new Promise(ok => c.toBlob(b => ok(URL.createObjectURL(b)), 'image/webp', 0.86))).then(u => { urls[id] = u; document.querySelectorAll(`img[data-bred="${id}"]`).forEach(i => (i.src = u)); return u; }).catch(e => console.error('plate', id, e)); return WAIT;
}
export const painted = id => (plateURL(id), going[id]); export { isBred, urls as plates };
