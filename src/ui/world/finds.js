// What flies up when something in the world gives up what it was holding: a chest that is opened, a bloom that is gathered, a puzzle that has come right.
import { Px, dith, h2, mix } from './px.js';

/** How long each goes on, in seconds, and how long before the next thing may happen. */
export const LASTS = { chest: 1.9, bloom: 1.25, right: 1.9 }, BEFORE = { chest: 820, bloom: 0, right: 900 };
const rgb = c => mix(c, c, 0);
const shard = c => new Px(7, 9).each((x, y) => { const e = Math.abs(x - 3) / 3.4 + Math.abs(y - 4) / 4.6; return e > 1 ? null : e > 0.78 ? [...mix(c, '#3a1404', 0.55), 255] : [...mix(c, x < 3 ? '#ffffff' : '#a84a08', x < 3 ? 0.55 : y > 5 ? 0.3 : 0), 200]; });
const shaft = c => new Px(20, 48).each((x, y) => { const side = 1 - Math.abs(x - 9.5) / 10, k = side * side * (0.25 + 0.75 * y / 48); return dith(x, y) + 0.5 < k * 1.55 ? [...mix(c, '#ffffff', side > 0.66 ? 0.6 : side > 0.4 ? 0.25 : 0), 200] : null; });
const mote = c => new Px(5, 5).each((x, y) => { const d = Math.abs(x - 2) + Math.abs(y - 2); return d > 2 ? null : [...mix(c, '#ffffff', d ? 0.15 : 0.8), 200]; });
const hoop = c => new Px(40, 40).each((x, y) => { const d = Math.hypot(x - 19.5, y - 19.5); return d > 19.5 || d < 15 || dith(x, y) + 0.5 > (d - 14) / 4.6 ? null : [...rgb(c), 200]; });
/** One of them, `t` seconds in. e: { k, x, z, c: colour, to: where you stand }. Draws with D, lights with L. */
export function spill(D, art, e, t, L) {
  const { k, x, z, c } = e, long = LASTS[k], left = Math.max(0, Math.min(1, (long - t) / 0.5)), up = 1 - (1 - Math.min(1, t / 0.35)) ** 3; if (t < 0 || t > long) return;
  if (k === 'bloom') {
    for (let i = 0; i < 18; i++) { const u = (t - h2(i, 5) * 0.3) / 0.9; if (u < 0 || u > 1) continue; const s = u * u * (3 - 2 * u), a = i * 2.4 + u * 7, r = Math.sin(u * Math.PI) * 0.75; D.stand(x + (e.to[0] - x) * s + Math.cos(a) * r, 0.35 + Math.sin(u * Math.PI) * 1.5 + s * 0.45, z + (e.to[1] - z) * s + Math.sin(a) * r * 0.5 + 0.05, 0.17, 0.17, art('mote' + c, () => mote(c)), { flat: true }); }
    return L(x + (e.to[0] - x) * Math.min(1, t), 1, z + 0.7, 4.5, c, 1.2 * left);
  }
  const wide = (k === 'chest' ? 1.5 : 1.7) * up * (0.35 + 0.65 * left), high = (k === 'chest' ? 3.3 : 4.4) * up; if (left > 0) D.stand(x, 0.3, z + 0.05, wide, high, art('shaft' + c, () => shaft(c)), { flat: true });
  for (let i = 0; i < 30; i++) {
    const at = t - 0.08 - i * 0.016; if (at < 0) continue; const vx = (h2(i, 11) < 0.5 ? -1 : 1) * (0.7 + h2(i, 13) * 2.2), vz = (h2(i, 23) - 0.25) * 2.4, vy = 4.6 + h2(i, 31) * 3, land = (vy + Math.sqrt(vy * vy + 2 * 12 * 0.5)) / 12, u = Math.min(at, land), y = Math.max(0.03, 0.5 + vy * u - 6 * u * u); if (at > land && left < h2(i, 41)) continue;
    const spin = at < land ? Math.abs(Math.cos(at * 9 + i)) * 0.8 + 0.2 : 0.9; D.stand(x + vx * u, y, z + 0.1 + vz * u, 0.27 * spin, 0.36, art('shard' + (i % 4 ? c : '#ffffff'), () => shard(i % 4 ? c : '#ffffff')), { flat: true });
  }
  if (k === 'right') { const r = 0.4 + t * 3.4; if (t < 1.1) D.quad([x - r, 0.04, z - r], [x + r, 0.04, z - r], [x + r, 0.04, z + r], [x - r, 0.04, z + r], art('hoop' + c, () => hoop(c)), { n: [0, 1, 0], k: -2 }); }
  L(x, 1, z + 0.8, 7, c, 2.2 * left * up);
}
