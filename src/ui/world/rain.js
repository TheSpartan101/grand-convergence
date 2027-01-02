// What weather does to a place: the light under a raincloud, and who remembered an umbrella.
import { Px, ramp, mix, h2, INK } from './px.js';
import { rgb } from './gl.js';
const avg = c => (c[0] + c[1] + c[2]) / 3, lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), times = (c, k) => c.map(v => v * k);
/** What blows across the view in a spell: its colour, how much of it, and which way. Which way is an object, so that the view swaps it at once: eased, it would streak. */
const VEIL = { rain: { c: [0.5, 0.6, 0.74], k: 0.1, v: { x: 0.05, y: 0.02 } }, snow: { c: [0.74, 0.9, 1.14], k: 0.3, v: { x: 0.16, y: 0.07 } }, sand: { c: [1.1, 0.66, 0.28], k: 0.4, v: { x: 0.42, y: 0.03 } }, ash: { c: [0.62, 0.24, 0.17], k: 0.3, v: { x: 0.1, y: -0.06 } } };
/** The same light with the weather over it. A spell dims the sun and lights the lamps; what is always in the air was already part of the place. */
export function under(M, w) {
  const V = VEIL[w?.kind]; if (!w) return { ...M, wet: 0, rain: 0, more: 0, haze: 0, veil: VEIL.rain.c, blow: VEIL.rain.v };
  const k = w.more, o = { ...M, wet: w.wet, rain: w.kind === 'rain' ? w.fall : 0, more: k, haze: V ? V.k * k : 0, veil: V ? times(V.c, 0.12 + Math.min(1.1, avg(M.sunC) * 0.42 + avg(M.ambS))) : VEIL.rain.c, blow: (V || VEIL.rain).v }; if (!k) return o;
  const sky = avg(M.ambS), sun = avg(M.sunC), fog = avg(M.fogC);
  if (w.kind === 'rain') return { ...o, air: w.fall > 0.03 ? 'rain' : M.air, sunC: lerp(M.sunC, times([0.8, 1, 1.25], sun * 0.24), k), ambS: lerp(M.ambS, times([0.82, 1, 1.2], sky * 0.72 + sun * 0.085), k), ambG: lerp(M.ambG, times([0.86, 1, 1.16], avg(M.ambG) * 0.95), k), fogC: lerp(M.fogC, times([0.84, 1, 1.18], fog * 0.5), 0.8 * k), fog: M.fog + 0.012 * k, shaft: M.shaft * (1 - k), cloud: M.cloud * (1 - k), lamp: M.lamp * (1 + 0.45 * k) + 0.35 * k, night: Math.max(M.night, 0.5 * k), bloom: M.bloom + 0.14 * k, wind: M.wind + 0.5 * k };
  const sand = w.kind === 'sand', ash = w.kind === 'ash', snow = w.kind === 'snow';
  return { ...o, sunC: times(M.sunC, 1 - (ash ? 0.35 : snow ? 0.68 : 0.45) * k), ambS: snow ? lerp(M.ambS, times([0.78, 1, 1.3], sky * 0.95), k) : M.ambS, tint: snow ? lerp(M.tint, [0.88, 0.98, 1.16], k) : M.tint, fogC: lerp(M.fogC, sand ? rgb('#dca468', 0.8 + 0.2 * sky) : ash ? rgb('#6e3a34', 0.8) : times([0.92, 1, 1.1], Math.max(fog, sky * 1.1)), 0.8 * k), fog: M.fog + (sand ? 0.075 : 0.05) * k, shaft: M.shaft * (1 - k), cloud: M.cloud * (1 - k), lamp: M.lamp * (1 + 0.5 * k), night: Math.max(M.night, 0.25 * k), wind: M.wind + (sand ? 1.6 : 0.7) * k };
}
/** An umbrella seen from the front: a scalloped dome in gores, an edge that catches the light, and its stick. */
function dome(W, H, cols, stick, more) {
  const p = new Px(W, H), cx = (W - 1) / 2, top = 2, rim = Math.round(H * 0.46), R = cols.map(c => ramp(c)), wood = ramp('#8a5c38'), gores = 6;
  for (let y = rim - 2; y < stick; y++) { p.set(Math.round(cx), y, wood[3]); p.set(Math.round(cx) + 1, y, wood[1]); }
  for (let y = top; y <= rim + 2; y++) for (let x = 0; x < W; x++) {
    const u = (x - cx) / (W / 2 - 1), a = Math.abs(u); if (a > 1) continue; const arc = top + (rim - top) * (1 - Math.sqrt(1 - a * a)), g = Math.asin(Math.max(-1, Math.min(1, u / Math.max(0.3, Math.sqrt(Math.max(0, 1 - ((rim - y) / (rim - top + 1)) ** 2)) || 0.3)))) / Math.PI + 0.5, n = Math.max(0, Math.min(gores - 1, Math.floor(g * gores))), f = g * gores - n, low = rim + 1.6 - 2.6 * Math.sin(Math.PI * ((u + 1) * 0.5 * gores % 1));
    if (y < arc || y > low) continue; const t = 0.82 - (y - top) / (rim - top) * 0.5 - (u + 0.35) * 0.28 - (f < 0.1 || f > 0.93 ? 0.2 : 0); p.set(x, y, y > low - 1 ? R[n % R.length][4] : R[n % R.length][Math.max(0, Math.min(4, Math.floor(t * 5)))]);
  }
  p.set(Math.round(cx), 0, wood[3]); p.set(Math.round(cx), 1, wood[2]); more?.(p, cx, rim); return p.outline();
}
const CLOTHS = [['#2f5d6b'], ['#8a3b2e', '#a85240'], ['#3c4f86'], ['#5f7a3a', '#4c6430'], ['#6a4a86'], ['#2c3040'], ['#c08a3a', '#a06c2c'], ['#b4506c', '#e6d4b8']];
/** Whose umbrella, or nothing: about a third of people never have one with them. */
export function umbrella(id) {
  const n = [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7); if (h2(n, n >>> 8) < 0.34) return null;
  const i = (n >>> 3) % CLOTHS.length; return { key: i, make: () => dome(34, 34, CLOTHS[i], 31) };
}
/** The Stray Umbrella, if it has come home with you: nobody is holding it. */
export const brolly = () => dome(38, 30, ['#c23b3b', '#f0e2cc'], 24, (p, cx, rim) => {
  const C = Math.round(cx); [[-9, -6, '#e0a83a'], [8, -5, '#3f9a8a']].forEach(([a, b, c]) => { for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) p.set(C + a + x, rim + b + y, mix(c, INK, x === 2 || y === 2 ? 0.25 : 0)); });
  for (const [x, y] of [[1, 24], [1, 25], [2, 26], [3, 26], [4, 25]]) p.set(C + x, y, [170, 116, 66]); for (let y = 0; y < 3; y++) for (let x = 0; x < 2; x++) p.set(C + 6 + x, 21 + y, [255, 214, 110], 200); p.set(C + 6, 20, [200, 150, 70]); p.set(C + 7, 20, [200, 150, 70]); p.set(C + 5, 24, [200, 150, 70]);
});
