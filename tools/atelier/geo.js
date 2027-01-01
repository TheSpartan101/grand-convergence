// Shapes for the press. Points are written "x,y" or "x,y,r" on a 300 by 360 block; "!" makes a hard corner. Everything becomes plain polygons.
export const rnd = s => { s = (s * 48271) % 2147483647 || 1; return () => ((s = (s * 48271) % 2147483647) - 1) / 2147483646; };
const parse = s => (typeof s === 'string' ? s.trim().split(/\s+/).map(t => { const c = t.endsWith('!'), a = (c ? t.slice(0, -1) : t).split(',').map(Number); return { x: a[0], y: a[1], r: a[2] ?? 1, c }; }) : s);
/** Smooth curve through the points, sampled. */
export function curve(str, close = false, step = 9) {
  const P = parse(str), n = P.length, g = i => (close ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]), out = [];
  for (let i = 0; i < (close ? n : n - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), k = 0.5, t1 = { x: b.c ? c.x - b.x : (c.x - a.x) * k, y: b.c ? c.y - b.y : (c.y - a.y) * k }, t2 = { x: c.c ? c.x - b.x : (d.x - b.x) * k, y: c.c ? c.y - b.y : (d.y - b.y) * k };
    for (let j = 0; j < step; j++) { const t = j / step, t22 = t * t, t3 = t22 * t, h1 = 2 * t3 - 3 * t22 + 1, h2 = t3 - 2 * t22 + t, h3 = -2 * t3 + 3 * t22, h4 = t3 - t22; out.push([h1 * b.x + h2 * t1.x + h3 * c.x + h4 * t2.x, h1 * b.y + h2 * t1.y + h3 * c.y + h4 * t2.y, b.r + (c.r - b.r) * (t22 * (3 - 2 * t))]); } }
  if (!close) { const e = P[n - 1]; out.push([e.x, e.y, e.r]); } return out;
}
/** Closed outline. */
export const shape = s => curve(s, true);
/** A tapering limb: a curve with a thickness at each point. */
export function limb(s, step = 9) {
  const c = typeof s === 'string' ? curve(s, false, step) : s, L = [], R = [], n = c.length, at = i => c[Math.max(0, Math.min(n - 1, i))];
  const ang = i => Math.atan2(at(i + 1)[1] - at(i - 1)[1], at(i + 1)[0] - at(i - 1)[0]);
  for (let i = 0; i < n; i++) { const a = ang(i), [x, y, r] = c[i]; L.push([x + Math.sin(a) * r, y - Math.cos(a) * r]); R.push([x - Math.sin(a) * r, y + Math.cos(a) * r]); }
  const cap = (i, a0) => { const [x, y, r] = c[i], o = []; if (r > 0.5) for (let k = 1; k < 7; k++) { const a = a0 + (Math.PI * k) / 7; o.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } return o; };
  return [...L, ...cap(n - 1, ang(n - 1) - Math.PI / 2), ...R.reverse(), ...cap(0, ang(0) + Math.PI / 2)];
}
export const oval = (x, y, a, b = a, rot = 0) => { const o = [], c = Math.cos(rot), s = Math.sin(rot); for (let i = 0; i < 40; i++) { const t = (i / 40) * 6.28319, u = Math.cos(t) * a, v = Math.sin(t) * b; o.push([x + u * c - v * s, y + u * s + v * c]); } return o; };
export const poly = s => parse(s).map(p => [p.x, p.y]);
export const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
export const move = (P, x = 0, y = 0, s = 1, rot = 0, sx = s) => { const c = Math.cos(rot), q = Math.sin(rot); return P.map(([a, b, r]) => { const u = a * sx, v = b * s; return [x + u * c - v * q, y + u * q + v * c, r]; }); };
export const mirror = (P, cx = 150) => P.map(([x, y, r]) => [2 * cx - x, y, r]);
/** Tufts along an outline: fur, feathers, thatch. lean is the direction they lie, in degrees. */
export function fur(P, len, lean, seed = 1, gap = 3) { const R = rnd(seed), out = [], n = P.length, l = (lean * Math.PI) / 180; let walked = 0; for (let i = 0; i < n; i++) { const [x, y] = P[i], [u, v] = P[(i + 1) % n], d = Math.hypot(u - x, v - y); walked += d; if (walked < gap) continue; walked = 0; const L = len * (0.5 + R()), a = l + (R() - 0.5) * 0.7, w = Math.max(1.4, gap * 0.9), tx = ((u - x) / (d || 1)) * w, ty = ((v - y) / (d || 1)) * w; out.push([[x - tx, y - ty], [x + Math.cos(a) * L, y + Math.sin(a) * L], [x + tx, y + ty]]); } return out; }
/** Blades fanned from a point: wings, tails, manes, crowns. */
export function fan(x, y, n, a0, a1, l0, l1, w, sag = 0) { const o = []; for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0, a = ((a0 + (a1 - a0) * t) * Math.PI) / 180, L = l0 + (l1 - l0) * t, b = a + sag; o.push(limb([[x, y, w * 0.35], [x + Math.cos(a) * L * 0.5, y + Math.sin(a) * L * 0.5, w], [x + Math.cos(a) * L * 0.5 + Math.cos(b) * L * 0.5, y + Math.sin(a) * L * 0.5 + Math.sin(b) * L * 0.5, 0.3]].reduce((c, p, k, A) => (k ? [...c, ...[1, 2, 3, 4, 5, 6].map(j => { const q = A[k - 1], u = j / 6; return [q[0] + (p[0] - q[0]) * u, q[1] + (p[1] - q[1]) * u, q[2] + (p[2] - q[2]) * u]; })] : [p]), []))); } return o; }
/** A bare tree or an antler: branches from a seed. */
export function branch(x, y, a, len, r, depth, seed, spread = 34, bend = 10) { const R = rnd(seed), out = []; const go = (x, y, a, len, r, d) => { const k = ((R() - 0.5) * bend * Math.PI) / 90, pts = []; let cx = x, cy = y, b = a; for (let i = 0; i <= 6; i++) { pts.push([cx, cy, r * (1 - 0.34 * (i / 6))]); cx += (Math.cos(b) * len) / 6; cy += (Math.sin(b) * len) / 6; b += k / 2; } out.push(limb(pts)); const [ex, ey] = pts[6]; if (d > 0) { const n = d > 1 && R() > 0.55 ? 3 : 2; for (let i = 0; i < n; i++) go(ex, ey, b + ((i - (n - 1) / 2) * spread * (1.1 + R() * 0.7) * Math.PI) / 180, len * (0.62 + R() * 0.24), r * 0.62, d - 1); } }; go(x, y, (a * Math.PI) / 180, len, r, depth); return out; }
/** Somebody small. Every picture has someone in it. kind: stand, lamp, wave, sit, row, hat. Height s, feet at x,y. f = -1 faces left. */
export function person(x, y, s, kind = 'stand', f = 1) {
  const m = P => move(P, x, y, s / 20, 0, (f * s) / 20), sit = kind === 'sit' || kind === 'row';
  const body = [m(sit ? shape('-3,-10 0,-12 3,-10 4,-5 9,-3 9,0 -4,0') : shape('-2.6,-14 0,-15.4 2.6,-14 4.4,-6 5,0! -5,0! -4,-6')), m(oval(0.4, sit ? -14 : -17.6, 2.5, 2.8))];
  if (kind === 'hat') body.push(m(oval(0.4, -19, 5, 1)), m(poly('-2,-19 -1.6,-23 2.4,-23 2.8,-19')));
  if (kind === 'wave') body.push(m(limb('1,-13,1.1 5,-17,1 6,-22,.8'))); if (kind === 'lamp') body.push(m(limb('1,-12,1.1 6,-11,.9')));
  if (kind === 'row') body.push(m(limb('1,-10,1 7,-9,.8'))); return body;
}
