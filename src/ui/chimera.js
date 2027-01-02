// Paints bred cards. Each parent gives the half it kept: the two creatures are broken along the same crack, matched in size
// where they meet, and mended with gold. Works for grandchildren too, because a child can be cut again like any other.
import { hatch, isBred, parents } from '../engine/breed.js';
import { stack, turn } from './facing.js';
const W = 300, H = 360, LW = 420, LH = 504, cv = (w = W, h = H) => Object.assign(document.createElement('canvas'), { width: w, height: h });
export const PAL = { lantern: ['#0f2f3d', '#3d8a86', '#ffe6ae'], choir: ['#0a3550', '#2aa3a0', '#dcf7e6'], root: ['#29371b', '#9aa646', '#f6ecb8'], kiln: ['#4b1016', '#e8602b', '#ffe09a'], storm: ['#34417f', '#a9b9ea', '#fffbe4'], lost: ['#22172f', '#84609c', '#efe2f6'], none: ['#6d5a40', '#d8c39a', '#fffaf0'] };
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }, rnd = s => () => (s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 | 0, ((s ^ (s >>> 13)) >>> 0) / 4294967296);
const drawn = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; }); // once it is here
const pics = {}, bodies = {}; let load = async () => '', scene = null, kin = { of: () => null }; /* `kin` says which Concord a child was born of, if that has been found, and where the picture of that place is */ export const setCuts = (f, g, h) => { load = f; scene = g; if (h) kin = h; };
const pic = id => (pics[id] ??= load(id).then(drawn));
/** Where a card's creature lives, without it: the painting with the creature lifted out, and the hole healed from what surrounds it. A bred card's is its parents' two, run together where they meet. */
const art = id => scene(id).then(drawn);
export async function land(id, before = null) {
  const two = parents(id), c = cv(LW, LH), g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
  if (two) { const [a, b] = await Promise.all(two.map(q => land(q))), side = id[1] === '1', q = b.getContext('2d'), m = side ? q.createLinearGradient(LW * 0.36, 0, LW * 0.64, 0) : q.createLinearGradient(0, LH * 0.38, 0, LH * 0.66); m.addColorStop(0, '#0000'); m.addColorStop(1, '#000'); q.globalCompositeOperation = 'destination-in'; q.fillStyle = m; q.fillRect(0, 0, LW, LH); g.drawImage(a, 0, 0); g.drawImage(b, 0, 0); return c; }
  const [i, cut] = await Promise.all([art(id), pic(id)]); g.drawImage(i, 0, 0, LW, LH); g.globalCompositeOperation = 'destination-out'; for (const q of [cut, before]) if (q) for (let k = 0; k < 8; k++) g.drawImage(q, Math.cos(k * 0.7854) * 7, Math.sin(k * 0.7854) * 7, LW, LH); g.globalCompositeOperation = 'source-over';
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
  return { cx: cx * s, cy: cy * s, n: n || 1, row: span(true, cy), col: span(false, cx), across: y => span(true, y / s) };
}
/** The corners of whatever is painted on a canvas. */
function box(c) { const s = 5, w = W / s, h = H / s, t = cv(w, h), g = t.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data; let a = w, b = h, e = 0, f = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 90) { a = Math.min(a, x); e = Math.max(e, x + 1); b = Math.min(b, y); f = Math.max(f, y + 1); } return e ? [a * s, b * s, e * s, f * s] : [0, 0, W, H]; }
/** A crack from one point to another: the way between is broken in half, and each half in half again, a little further off the line each time. */
const crack = (R, a, b, wild, deep) => { let P = [a, b]; for (let k = 0, o = wild; k < deep; k++, o *= 0.56) P = P.flatMap((q, i) => { if (!i) return [q]; const u = P[i - 1], n = (R() - 0.5) * 2 * o, l = Math.hypot(q[0] - u[0], q[1] - u[1]) || 1; return [[(u[0] + q[0]) / 2 - ((q[1] - u[1]) / l) * n, (u[1] + q[1]) / 2 + ((q[0] - u[0]) / l) * n], q]; }); return P; };
/** Gold that has run into a crack: a strip as wide at each point as it is told to be. */
const strip = (g, P, wide) => { const E = P.map((q, i) => { const u = P[Math.max(0, i - 1)], v = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, w = wide(i / (P.length - 1)) / 2; return [(-(v[1] - u[1]) / l) * w, ((v[0] - u[0]) / l) * w]; }); g.beginPath(); P.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0] + E[i][0], q[1] + E[i][1])); for (let i = P.length; i--;) g.lineTo(P[i][0] - E[i][0], P[i][1] - E[i][1]); g.closePath(); g.fill(); };
/** The mend: shadow under it, its dark edge, the gold, and the light along one side. Small cracks run off into both creatures, and the gold has pooled where they meet. Where a parent was mended before, `again`, the new gold is finer and runs off less, so four creatures can still be told apart. */
function mend(g, seam, side, R, again) {
  const n = seam.length - 1, knots = [], veins = [[seam, t => (5.4 + 2.6 * Math.sin(t * 19 + knots.length) + 1.6 * Math.sin(t * 47)) * (again ? 0.78 : 1)]];
  for (let i = 3; i < n - 1; i += (again ? 9 : 3) + Math.floor(R() * 4)) { const [x, y] = seam[i], d = R() < 0.5 ? 1 : -1, a = (side ? 0 : Math.PI / 2) + (d < 0 ? Math.PI : 0) + (R() - 0.5) * 1.7, L = (20 + R() ** 1.6 * 52) * (again ? 0.6 : 1), to = [x + Math.cos(a) * L, y + Math.sin(a) * L], P = crack(R, [x, y], to, L * 0.17, 3); knots.push([x, y, 3.4 + R() * 2.6]); veins.push([P, t => 3.6 * (1 - t) ** 0.8 + 0.4]); if (L > 34) { const [u, v] = P[3 + Math.floor(R() * 3)], b = a + (R() < 0.5 ? 0.9 : -0.9), l = L * (0.34 + R() * 0.3); veins.push([crack(R, [u, v], [u + Math.cos(b) * l, v + Math.sin(b) * l], l * 0.16, 2), t => 2.5 * (1 - t) + 0.4]); knots.push([u, v, 2.3]); } }
  const all = (more, c, dx = 0, dy = 0, part = 1) => { g.fillStyle = c; g.save(); g.translate(dx, dy); for (const [P, w] of veins) strip(g, P, t => Math.max(0.3, w(t) * part + more)); for (const [x, y, r] of knots) { g.beginPath(); g.ellipse(x, y, r * part + more / 2, (r * part + more / 2) * 0.86, 0.6, 0, 7); g.fill(); } g.restore(); };
  g.save(); g.globalCompositeOperation = 'source-atop'; g.lineJoin = 'round'; for (const [w, a] of [[44, 0.1], [26, 0.14], [14, 0.2]]) { g.strokeStyle = `rgba(255,196,96,${a})`; g.lineWidth = w; g.beginPath(); seam.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...q)); g.stroke(); }
  all(7, 'rgba(36,10,18,.34)', 1.6, 2.4); all(2.6, '#4e260c'); const G = side ? g.createLinearGradient(0, 0, W * 0.3, H) : g.createLinearGradient(0, 0, W, H * 0.3); for (let i = 0; i <= 10; i++) G.addColorStop(i / 10, ['#e09c26', '#ffd764', '#c9821c', '#f4bc40'][i % 4]); all(0, G); all(0, '#fff0b0', -0.7, -0.8, 0.36);
  g.fillStyle = '#fffdf0'; for (const [x, y, r] of knots) if (r > 3.6) { g.beginPath(); g.arc(x - r * 0.3, y - r * 0.34, r * 0.24, 0, 7); g.fill(); } g.restore();
}
/** Cut the same way twice, a card loses its inner half altogether: what shows is one grandparent, and the other is gone. So each side is [who shows, who would be lost]. */
export const keeps = id => parents(id).map((q, i) => { const t = parents(q); return t && q[1] === id[1] ? [t[i], t[1 - i]] : [q, null]; });
const leaves = id => parents(id)?.flatMap(leaves) ?? [id];
/** Who needs setting in the gold, one place for each side. `scraps` are those too small to make out. Cousins can share a grandparent: nobody is set twice, or set at all if they show on the other side. */
export const unseen = (who, scraps = []) => { const seen = who.flatMap(([k], i) => leaves(k).filter(q => q !== scraps[i])), L = who.map(([, l], i) => l || scraps[i] || null); return L.map((l, i) => (l && !seen.includes(l) && L.indexOf(l) === i ? l : null)); };
/** Cut the other way, both grandparents show, but sometimes one is no more than a foot or a bit of chain. Which of them, if so. */
const mends = {}; // how far down each child made one above the other was mended
function scrap(c, m, q, side, first) {
  const s = 5, w = W / s, h = H / s, t = cv(w, h), g = t.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data, n = [0, 0]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const off = side ? y * s - (mends[q] ?? H / 2 + 8) : x * s - W / 2; if (d[(y * w + x) * 4 + 3] > 90 && Math.abs(off) > 14 && (side ? x * s < m.cx : y * s < m.cy) === first) n[+(off > 0)]++; } // the old mend itself is nobody
  const k = n[0] < n[1] ? 0 : 1; return n[k] < (n[0] + n[1]) * 0.3 ? parents(q)[k] : null;
}
/** Who was set in the gold of each card painted so far. */
export const cameos = {};
/** Whoever would be lost is set in the mend as a cameo: the whole creature, small, on a light ground, in a ring of the same gold. */
async function cameo(g, x, y, r, id) {
  const cut = await pic(id), [a, b, e, f] = box(cut), h = Math.max(e - a, f - b) * 0.5, cx = (a + e) / 2, cy = (b + f) / 2, [dark, mid, pale] = PAL[hatch(id).faction], ring = (q, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, q, 0, 7); g.stroke(); };
  g.save(); g.shadowColor = 'rgba(20,6,12,.8)'; g.shadowBlur = 9; g.shadowOffsetY = 3; g.fillStyle = '#4e260c'; g.beginPath(); g.arc(x, y, r + 5.4, 0, 7); g.fill(); g.restore();
  g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); let s = g.createRadialGradient(x, y - r * 0.15, r * 0.1, x, y, r * 1.1); s.addColorStop(0, '#fffdf0'); s.addColorStop(0.45, pale); s.addColorStop(0.85, mid); s.addColorStop(1, dark); g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2); g.shadowColor = 'rgba(20,6,12,.55)'; g.shadowBlur = 4; g.drawImage(cut, x - cx * r / h, y - cy * r / h, W * r / h, H * r / h); g.shadowColor = 'transparent'; s = g.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.3, x, y, r); s.addColorStop(0, 'rgba(255,248,220,.14)'); s.addColorStop(0.6, 'rgba(20,6,12,0)'); s.addColorStop(1, 'rgba(20,6,12,.55)'); g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
  const G = g.createLinearGradient(x - r, y - r, x + r, y + r); for (const [t, c] of [[0, '#fff0b0'], [0.3, '#f4bc40'], [0.6, '#c9821c'], [0.8, '#ffd764'], [1, '#a8640f']]) G.addColorStop(t, c); ring(r + 2, 5.6, '#4e260c'); ring(r + 2, 4, G); g.strokeStyle = '#fffbe0'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, r + 2.6, 3.4, 4.9); g.stroke();
  for (let k = 0; k < 4; k++) { const t = 0.785 + k * 1.571, u = x + Math.cos(t) * (r + 3.4), v = y + Math.sin(t) * (r + 3.4); g.fillStyle = '#4e260c'; g.beginPath(); g.arc(u, v, 4, 0, 7); g.fill(); g.fillStyle = '#ffd764'; g.beginPath(); g.arc(u, v, 2.9, 0, 7); g.fill(); g.fillStyle = '#fffdf0'; g.beginPath(); g.arc(u - 0.9, v - 1, 0.9, 0, 7); g.fill(); }
}
/** The place on the seam, nearest to where it was wanted, that has most of the creature round it. */
function setting(c, seam, side, want, taken) {
  const t = cv(W / 5, H / 5), q = t.getContext('2d', { willReadFrequently: true }); q.drawImage(c, 0, 0, W / 5, H / 5); const d = q.getImageData(0, 0, W / 5, H / 5).data; let best = null, top = -1e9;
  for (const [x, y] of seam) { const at = side ? y : x; if (x < 52 || x > W - 52 || y < 60 || y > H - 72 || (taken && Math.hypot(x - taken[0], y - taken[1]) < 62)) continue; let n = 0, m = 0; for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const u = Math.round(x / 5) + i, v = Math.round(y / 5) + j; if (i * i + j * j > 26 || u < 0 || v < 0 || u >= W / 5 || v >= H / 5) continue; m++; if (d[(v * (W / 5) + u) * 4 + 3] > 90) n++; } const score = n / m - Math.abs(at - want) / 150; if (score > top) { top = score; best = [x, y]; } }
  return best || (side ? [W / 2, want] : [want, H / 2 + 8]);
}
/** The creature alone, on nothing. Kept at a size that stands being shown large; only the last few dozen are held on to. */
const S = 1.6, HOLD = 36, mirrored = q => { const c = cv(q.width, q.height), g = c.getContext('2d'); g.translate(q.width, 0); g.scale(-1, 1); g.drawImage(q, 0, 0); return c; }; // turned round, so that somebody's face shows (facing.js)
export function body(id) {
  const old = Object.keys(bodies); if (!bodies[id] && old.length >= HOLD) delete bodies[old[0]];
  return (bodies[id] ??= (async () => {
    const p = parents(id), c = cv(W * S, H * S), g = c.getContext('2d'); g.scale(S, S); g.imageSmoothingQuality = 'high'; if (!p) { g.drawImage(await pic(id), 0, 0, W, H); return c; }
    const who = keeps(id), side = id[1] === '1', about = side ? turn(who[0][0], who[1][0], hash(id)) : -1, [A, B] = await Promise.all(who.map(([k], i) => body(k).then(q => (i === about ? mirrored(q) : q)))), R = rnd(hash(id)), a = measure(A), b = measure(B), how = side ? '' : stack(who[0][0], who[1][0]), [, top, , foot] = how ? box(how === 'hat' ? B : A) : [0, 0, 0, 0], tall = foot - top; if (how === 'hat') { b.cy = top - 4; b.row = b.across(top + tall * 0.16); } if (how === 'feet') { a.cy = foot - tall * 0.07; a.row = a.across(foot - tall * 0.2); } const sa = side ? a.col : a.row, sb = side ? b.col : b.row, la = sa[1] - sa[0], lb = sb[1] - sb[0], want = Math.max(110, Math.min(200, (la + lb) / 2)), fit = l => Math.max(0.72, Math.min(1.35, want / l)), ka = fit(la), kb = fit(lb), less = (a.n * ka * ka) / (b.n * kb * kb), q = Math.max(0.78, Math.min(1.28, less < 0.5 ? (0.5 / less) ** 0.25 : less > 2 ? (2 / less) ** 0.25 : 1)); // neither half may be a scrap beside the other
    const M = side ? W / 2 : how === 'hat' ? 126 : how === 'feet' ? 244 : H / 2 + 8, whole = Math.min(1.15, how === 'hat' ? (H - 8 - M) / (tall + 6) : (M - 8) / (tall * 0.95 || 1)), KA = how === 'feet' ? whole : how ? Math.max(0.72, Math.min(1.35, 170 / la)) : ka * q, KB = how === 'hat' ? whole : how ? Math.max(0.72, Math.min(1.35, 170 / lb)) : kb / q; if (!side) mends[id] = M; const L = side ? H : W, seam = Array.from({ length: 6 }, (_, i) => { const t = -10 + i * (L + 20) / 5, o = M + (i % 2 ? 1 : -1) * 9 * (0.35 + R()); return side ? [o, t] : [t, o]; }).flatMap((q, i, all) => (i ? crack(R, all[i - 1], q, 7, 3).slice(1) : [q]));
    const cut = (q, d) => { q.beginPath(); seam.forEach((o, i) => q[i ? 'lineTo' : 'moveTo'](o[0], o[1] + d)); };
    const put = (img, m, s, k, first, d = 0) => { const mid = (s[0] + s[1]) / 2; g.save(); cut(g, d); if (side) { g.lineTo(first ? -20 : W + 20, H + 20); g.lineTo(first ? -20 : W + 20, -20); } else { g.lineTo(W + 20, first ? -20 : H + 20); g.lineTo(-20, first ? -20 : H + 20); } g.closePath(); g.clip(); side ? g.translate(M, H / 2) : g.translate(W / 2, M); g.scale(k, k); side ? g.translate(-m.cx, -mid) : g.translate(-mid, -m.cy); g.drawImage(img, 0, 0, W, H); g.restore(); };
    if (how === 'hat') { put(B, b, sb, KB, false, -16); put(A, a, sa, KA, true, 6); } else { put(A, a, sa, KA, true, how ? 16 : 0); put(B, b, sb, KB, false, how ? -6 : 0); } // whoever is worn or stood on is in front, with the gold along its edge
    mend(g, seam, side, R, who.some(([k]) => isBred(k)));
    const lost = unseen(who, who.map(([k, l], i) => (!l && isBred(k) ? scrap(i ? B : A, i ? b : a, k, side, !i) : null))), both = lost[0] && lost[1]; cameos[id] = lost.filter(Boolean); let first = null; for (const i of [0, 1]) if (lost[i]) { const at = setting(c, seam, side, side ? (both ? [204, 268][i] : 244) : (both ? [92, 208][i] : [92, 208][i]), first); first = at; await cameo(g, at[0], at[1], both ? 25 : 28, lost[i]); }
    return c;
  })());
}
let grain; const paper = () => { if (grain) return grain; const c = (grain = cv(128, 128)), g = c.getContext('2d'), d = g.createImageData(128, 128), R = rnd(99); for (let i = 0; i < d.data.length; i += 4) { const v = R() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 9; } g.putImageData(d, 0, 0); return c; };
const shadow = b => { const c = cv(b.width, b.height), g = c.getContext('2d'); g.drawImage(b, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#1b0f20'; g.fillRect(0, 0, c.width, c.height); return c; };
/** The finished plate as a canvas: a sky mixed from both homes, then the creature. Or only what is `'behind'` it, or only the `'creature'`, for a card that is seen in depth. */
export async function plate(key, part = '') {
  const veil = key[0] === '?', id = veil ? key.slice(1) : key;
  const k = hatch(id), [pa, pb] = parents(id).map(hatch), P = PAL[pa.faction], Q = PAL[pb.faction], side = id[1] === '1', R = rnd(hash(id) ^ 77), B = veil ? shadow(await body(id)) : await body(id), c = cv(420, 504), g = c.getContext('2d'); g.scale(1.4, 1.4); let s; if (part !== 'creature') {
  s = side ? g.createLinearGradient(0, 60, W, 300) : g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, P[0]); s.addColorStop(0.42, P[1]); s.addColorStop(0.58, Q[1]); s.addColorStop(1, Q[0]); g.fillStyle = s; g.fillRect(0, 0, W, H);
  const born = kin.of(id); if (born) { g.imageSmoothingQuality = 'high'; g.drawImage(await kin.at(born).then(drawn), 0, 0, W, H); } else if (scene) { g.imageSmoothingQuality = 'high'; g.drawImage(await land(id), 0, 0, W, H); }
  const cx = 150, cy = side ? 168 : 188, n = 14 + (hash(id) % 3) * 4, tilt = R(); g.save(); g.globalAlpha = k.ability ? 0.12 : 0.05; g.fillStyle = P[2]; for (let i = 0; i < n; i++) { const a = (i + tilt) / n * 6.2832, b = a + 6.2832 / n * 0.46; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 420, cy + Math.sin(a) * 420); g.lineTo(cx + Math.cos(b) * 420, cy + Math.sin(b) * 420); g.fill(); } g.restore();
  s = g.createRadialGradient(cx, cy, 10, cx, cy, 190); s.addColorStop(0, k.ability ? 'rgba(255,214,110,.9)' : 'rgba(255,240,205,.42)'); s.addColorStop(0.5, k.ability ? 'rgba(255,190,80,.3)' : 'rgba(255,240,205,.1)'); s.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = s; g.fillRect(0, 0, W, H);
  if (k.ability) { g.strokeStyle = '#ffe08a'; for (const [r, w, o] of [[132, 3, 0.8], [146, 1.5, 0.55]]) { g.globalAlpha = o; g.lineWidth = w; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); } g.globalAlpha = 1; }
  if (born) for (const [w, c, o] of [[9, '#3a1a0c', 0.5], [5.5, '#d9962a', 0.95], [1.8, '#fff3b8', 1]]) { g.globalAlpha = o; g.strokeStyle = c; g.lineWidth = w; for (const d of [-1, 1]) { g.beginPath(); g.arc(cx + (side ? d * 46 : 0), cy + (side ? 0 : d * 46), 92, 0, 7); g.stroke(); } } g.globalAlpha = 1; // two rings, linked
  for (let i = 0; i < 22; i++) { g.globalAlpha = 0.3 + R() * 0.6; g.fillStyle = i % 2 ? P[2] : Q[2]; g.beginPath(); g.arc(R() * W, R() * H * 0.85, 0.7 + R() * 1.9, 0, 7); g.fill(); } g.globalAlpha = 1; }
  if (part !== 'behind') { g.save(); g.shadowColor = 'rgba(10,4,14,.75)'; g.shadowBlur = 22; g.shadowOffsetY = 7; const [x0, y0, x1, y1] = box(B), z = Math.max(0.96, Math.min(1.34, 262 / (x1 - x0), 296 / (y1 - y0))), lean = (v, m) => Math.max(-m, Math.min(m, v)); g.drawImage(B, 150 - 150 * z + lean((150 - (x0 + x1) / 2) * z, 20), 180 - 180 * z + lean((176 - (y0 + y1) / 2) * z, 26), W * z, H * z); g.restore(); } if (part === 'creature') return c;
  g.fillStyle = g.createPattern(paper(), 'repeat'); g.fillRect(0, 0, W, H); s = g.createRadialGradient(150, 170, 120, 150, 170, 260); s.addColorStop(0, 'rgba(12,4,16,0)'); s.addColorStop(1, 'rgba(12,4,16,.4)'); g.fillStyle = s; g.fillRect(0, 0, W, H); return c;
}
const named = id => id + (kin.of(id[0] === '?' ? id.slice(1) : id) ? '+' : ''), /* painted again once its parents' Concord is found */ urls = {}, going = {}, WAIT = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="360"><rect width="300" height="360" fill="#2a1a34"/></svg>'); // encoded, because it is written into pages between quotes
/** An address to show now. An id that starts with ? is the same picture with the creature in shadow, for a child not yet hatched. If the picture is not painted yet, every place showing it is filled in when it is. */
export function plateURL(id) {
  const K = named(id); if (urls[K]) return urls[K]; going[K] ??= plate(id).then(c => new Promise(ok => c.toBlob(b => ok(URL.createObjectURL(b)), 'image/webp', 0.86))).then(u => { urls[K] = u; document.querySelectorAll(`img[data-bred="${id}"]`).forEach(i => (i.src = u)); return u; }).catch(e => console.error('plate', id, e)); return WAIT;
}
export const painted = id => (plateURL(id), going[named(id)]); export { isBred, urls as plates };
