// The instruments. Each is worked out from scratch, one note at a time, as a list of numbers between -1 and 1: no recordings, nothing to license.
// Pure: this file knows nothing about the page, so the tests can play every instrument without a browser.
export const RATE = 22050, SPAN = 2; // samples a second; held notes repeat every SPAN seconds without a seam
export const hz = m => 440 * 2 ** ((m - 69) / 12);
const noiseFrom = seed => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2147483648 - 1; }; };
/** Add one sine that dies away by 60 dB in `d` seconds (0: it never does). Two multiplications a sample. */
function ring(x, f, g, d, phase = 0, from = 0) {
  if (f >= RATE * 0.46) return; const w = (2 * Math.PI * f) / RATE, r = d ? 10 ** (-3 / (d * RATE)) : 1, k = 2 * r * Math.cos(w), q = r * r; let b = g * Math.sin(phase - w) / r, a = g * Math.sin(phase - 2 * w) / q;
  for (let i = from; i < x.length; i++) { const y = k * b - q * a; x[i] += y; a = b; b = y; }
}
/** A struck thing: partials as [times the note, loudness, seconds to fade], and a little knock at the front. */
function struck(f, secs, parts, knock = 0, tone = 0.3) {
  const x = new Float32Array(Math.floor(RATE * secs)), n = noiseFrom(f * 7); for (const [m, g, d] of parts) ring(x, f * m, g, d);
  let low = 0; for (let i = 0; i < RATE * 0.02; i++) { low += (n() - low) * tone; x[i] += low * knock * (1 - i / (RATE * 0.02)) ** 2; } return x;
}
/** A plucked string: a burst of noise goes round and round a loop as long as the note, a little duller each time. */
function string(f, secs, { bright = 0.5, hold = 0.996, at = 0.18 } = {}) {
  const N = RATE / f - 0.5, L = Math.floor(N), fr = N - L, n = noiseFrom(f * 13), d = new Float32Array(L + 2), x = new Float32Array(Math.floor(RATE * secs)); let low = 0;
  const raw = Array.from(d, () => (low += (n() - low) * bright)), p = Math.max(1, Math.round(L * at)); for (let i = 0; i < d.length; i++) d[i] = raw[i] - raw[(i + p) % d.length]; // struck part of the way along, as a hand does
  const S = d.length; let was = 0; for (let i = 0, w = 0; i < x.length; i++) { const a = d[(w + S - L) % S], b = d[(w + S - L - 1) % S], y = a + (b - a) * fr; x[i] = y; d[w] = hold * 0.5 * (y + was); was = y; w = (w + 1) % S; } return x;
}
/** A held sound that repeats exactly: every sine in it goes round a whole number of times. `amp(n, hz)` is how loud its nth harmonic is; `pull` the cents each player is out by. */
function held(f, amp, pull = [0], top = 24) {
  const x = new Float32Array(RATE * SPAN), n = noiseFrom(f * 3); pull.forEach(c => { const base = Math.round(f * 2 ** (c / 1200) * SPAN) / SPAN; for (let h = 1; h <= top; h++) { const g = amp(h, base * h); if (g > 0.002) ring(x, base * h, g, 0, n() * Math.PI); } }); return x;
}
const peak = (f, c, w) => Math.exp(-(((f - c) / w) ** 2)), breath = (x, f, g) => { const y = hiss(SPAN, 0.45, Math.round(f)); for (let i = 0; i < x.length; i++) x[i] += g * y[i]; return x; };
/** name: [held or struck, its note as numbers] */
const MAKE = {
  harp: f => string(f, 2.2, { bright: 0.42, hold: 0.9975, at: 0.3 }),
  lute: f => string(f, 1.3, { bright: 0.62, hold: 0.993, at: 0.13 }),
  bass: f => string(f, 1.8, { bright: 0.2, hold: 0.9965, at: 0.36 }),
  box: f => struck(f, 1.9, [[1, 0.8, 1.9], [2, 0.12, 0.9], [3.01, 0.2, 0.6], [5.42, 0.13, 0.25], [8.8, 0.05, 0.1]], 0.25, 0.7),
  bell: f => struck(f, 4, [[0.5, 0.35, 4.5], [1, 0.6, 3.6], [1.19, 0.34, 2.8], [1.5, 0.2, 2], [2, 0.42, 2.2], [2.52, 0.14, 1.2], [3.01, 0.12, 0.9], [4.07, 0.09, 0.5], [5.4, 0.05, 0.3]], 0.15, 0.5),
  vibe: f => struck(f, 2.4, [[1, 0.9, 2.8], [4, 0.14, 0.9], [10, 0.05, 0.15], [1.003, 0.25, 2.4]], 0.1, 0.25),
  glass: f => struck(f, 2.8, [[1, 0.7, 3], [2.32, 0.2, 1.4], [4.25, 0.12, 0.7], [6.63, 0.05, 0.3], [1.005, 0.4, 2.6]], 0.05, 0.8),
  hammer: f => { const x = string(f, 1.6, { bright: 0.8, hold: 0.995, at: 0.1 }), y = string(f * 1.0035, 1.6, { bright: 0.8, hold: 0.995, at: 0.11 }); return x.map((v, i) => v + y[i]); },
  reed: f => held(f, (n, h) => (n % 2 ? 1 : 0.62) / n ** 1.15 * (0.5 + peak(h, 1100, 900)), [-6, 7], 20),
  flute: f => breath(held(f, n => [0, 1, 0.3, 0.13, 0.04, 0.02][n] || 0), f, 0.11),
  horn: f => held(f, (n, h) => (h < 420 ? 1 : 420 / h) ** 1.5 / n ** 0.25, [0, 3], 18),
  brass: f => held(f, (n, h) => (h < 900 ? 1 : (900 / h) ** 1.35) / n ** 0.45, [-5, 0, 6], 22),
  choir: f => held(f, (n, h) => (1 / n) * (0.12 + peak(h, 620, 260) + 0.5 * peak(h, 1040, 200) + 0.14 * peak(h, 2500, 400)) * 1.6, [-9, -3, 4, 10], 20),
  strings: f => held(f, (n, h) => (1 / n) * (h < 900 ? 1 : (900 / h) ** 1.6), [-8, 0, 7], 22),
  drum: f => { const x = new Float32Array(Math.floor(RATE * 0.5)), n = noiseFrom(5); let p = 0, l = 0; for (let i = 0; i < x.length; i++) { const t = i / RATE; p += (2 * Math.PI * f * (1 + 1.3 * Math.exp(-t * 38))) / RATE; l += (n() - l) * 0.24; x[i] = Math.sin(p) * Math.exp(-t * 9) + l * 0.9 * Math.exp(-t * 46); } return x; },
  shaker: () => { const x = new Float32Array(Math.floor(RATE * 0.12)), n = noiseFrom(11); let a = 0; for (let i = 0; i < x.length; i++) { const t = i / RATE, v = n(); x[i] = (v - a) * Math.min(1, t * 90) * Math.exp(-t * 48); a += (v - a) * 0.5; } return x; },
  snare: () => { const x = new Float32Array(Math.floor(RATE * 0.26)), n = noiseFrom(17); let a = 0, p = 0; for (let i = 0; i < x.length; i++) { const t = i / RATE, v = n(); a += (v - a) * 0.28; p += (2 * Math.PI * (176 + 90 * Math.exp(-t * 60))) / RATE; x[i] = (v - a) * 0.8 * Math.exp(-t * 21) + Math.sin(p) * 0.55 * Math.exp(-t * 26); } return x; },
  crash: () => { const x = new Float32Array(Math.floor(RATE * 2.4)), n = noiseFrom(29); let a = 0; for (let i = 0; i < x.length; i++) { const t = i / RATE, v = n(); a += (v - a) * 0.55; x[i] = (v - a) * Math.min(1, t * 220) * (0.75 * Math.exp(-t * 2.4) + 0.25 * Math.exp(-t * 11)); } return x; },
  tick: f => struck(f, 0.14, [[1, 0.8, 0.09], [2.7, 0.4, 0.05]], 0.9, 0.6),
  anvil: f => struck(f, 1.1, [[1, 0.5, 0.9], [1.58, 0.45, 0.7], [2.24, 0.4, 0.55], [2.92, 0.35, 0.4], [4.16, 0.3, 0.25], [5.43, 0.2, 0.16]], 0.8, 0.8),
  // what the world is made of
  puff: f => { const x = new Float32Array(Math.floor(RATE * 0.34)), n = noiseFrom(f); let a = 0, b = 0; for (let i = 0; i < x.length; i++) { const t = i / RATE; a += (n() - a) * Math.min(0.9, f / 4000); b += (a - b) * 0.05; x[i] = (a - b) * Math.min(1, t * 160) * Math.exp(-t * 15); } return x; },
  drip: f => { const x = new Float32Array(Math.floor(RATE * 0.3)); let p = 0; for (let i = 0; i < x.length; i++) { const t = i / RATE; p += (2 * Math.PI * f * (1 + t * 3.4)) / RATE; x[i] = Math.sin(p) * Math.min(1, t * 300) * Math.exp(-t * 20); } return x; },
  crackle: () => { const x = new Float32Array(Math.floor(RATE * 0.5)), n = noiseFrom(23); let v = 0; for (let i = 0; i < x.length; i++) { const t = i / RATE; if (n() > 0.9965 + t * 0.005) v = n(); x[i] = v * Math.exp(-t * 4); v *= 0.86; } return x; },
  rumble: f => { const x = new Float32Array(Math.floor(RATE * 1.6)), n = noiseFrom(31); let a = 0, b = 0; for (let i = 0; i < x.length; i++) { const t = i / RATE; a += (n() - a) * (f / 3500); b += (a - b) * (f / 3500); x[i] = b * Math.min(1, t * 30) * Math.exp(-t * 2.6) * (1 + 0.5 * Math.sin(t * 31) * Math.sin(t * 13)); } return x; },
};
export const HELD = new Set(['reed', 'flute', 'horn', 'brass', 'choir', 'strings']), VOICES = Object.keys(MAKE), FLAT = new Set(['shaker', 'crackle', 'snare', 'crash']); // FLAT: has no pitch of its own
/** One note, as loud at its loudest as any other instrument's. */
export function voice(name, midi) {
  const x = MAKE[name](hz(midi)); let top = 0; for (const v of x) top = Math.max(top, Math.abs(v)); const g = top ? 0.9 / top : 0, held = HELD.has(name), tail = Math.min(x.length, 600);
  for (let i = 0; i < x.length; i++) x[i] *= g; if (!held) for (let i = 0; i < tail; i++) x[x.length - 1 - i] *= i / tail; return x; // never stops dead
}
/** Instruments are worked out every third note, and the ones between are played a little faster or slower. */
export const near = (name, midi) => (FLAT.has(name) ? 60 : Math.round(midi / 3) * 3);
/** Weather and water: noise that repeats without a seam. */
export function hiss(secs, dark, seed = 1) {
  const L = Math.floor(RATE * secs), F = Math.floor(RATE * 0.5), n = noiseFrom(seed), y = new Float32Array(L + F); let a = 0, b = 0, top = 0; for (let i = 0; i < y.length; i++) { a += (n() - a) * dark; b += (a - b) * dark; y[i] = b; }
  const x = y.slice(0, L); for (let i = 0; i < F; i++) { const k = i / F; x[i] = y[i] * Math.sqrt(k) + y[L + i] * Math.sqrt(1 - k); } for (const v of x) top = Math.max(top, Math.abs(v)); return x.map(v => (v * 0.9) / top);
}
