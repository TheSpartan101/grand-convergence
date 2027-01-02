// What the sky is doing. Worked out from the clock and the place, like the light, so nothing is saved and an old journey has weather too.
// It changes how the world looks and sounds and nothing else: nobody is ever kept in by it, and no match is played differently for it.
import { minutes } from './hours.js';
const SPELL = 360, EDGE = 25, SOAK = 30, DRY = 120; // the day is cut into four; each part has one spell of weather, or none
/** kind: what comes down. odds: how often. base: what is always in the air. wet: how wet the streets are when nothing is falling. */
export const SKY = {
  lanternquay: { kind: 'rain', odds: 0.4, first: [1050, 130] }, // the first rain of a journey comes in off the sea just as the lamps are being lit
  rootholm: { kind: 'rain', odds: 0.45 }, skarnspire: { kind: 'rain', odds: 0.35 },
  hollowmere: { kind: 'rain', odds: 0.5, base: 0.4, wet: 1 }, gloamgate: { kind: 'none', odds: 0, wet: 0.9 },
  ossuary: { kind: 'sand', odds: 0.3 }, cairn: { kind: 'snow', odds: 0.45, base: 0.35 }, cindermarch: { kind: 'ash', odds: 0.35, base: 0.35 },
  unwritten: { kind: 'none', odds: 0 },
};
const IDS = Object.keys(SKY), dice = (a, b) => { let n = Math.imul(a + 11, 374761393) + Math.imul(b + 5, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); n = Math.imul(n ^ (n >>> 15), 1911520717); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const cut = v => Math.max(0, Math.min(1, v)), soft = v => { const k = cut(v); return k * k * (3 - 2 * k); };
/** The spell in one part of one day: [when it starts, when it ends, how hard], or nothing. */
export function spell(region, n) {
  const R = SKY[region], i = IDS.indexOf(region); if (!R?.odds || n < 0) return null;
  if (R.first && n < 4) return Math.floor(R.first[0] / SPELL) === n ? [R.first[0], R.first[0] + R.first[1], 0.85] : null;
  if (dice(i * 7 + 1, n) >= R.odds) return null; const long = 90 + dice(i * 7 + 2, n) * 120, from = n * SPELL + dice(i * 7 + 3, n) * (SPELL - long); return [from, from + long, 0.6 + 0.4 * dice(i * 7 + 4, n)];
}
/** { kind, fall: how much is coming down, more: how much of that is a passing spell, wet: how wet the ground is }, each from 0 to 1. */
export function weather(s, region) {
  const R = SKY[region]; if (!R) return { kind: 'none', fall: 0, more: 0, wet: 0 };
  const m = minutes(s), n = Math.floor(m / SPELL), base = R.base || 0; let more = 0, wet = R.wet || 0;
  for (const k of [n - 1, n]) { const e = spell(region, k); if (!e) continue; const [a, b, hard] = e; more = Math.max(more, hard * Math.min(soft((m - a) / EDGE), soft((b - m) / EDGE))); if (R.kind === 'rain') wet = Math.max(wet, Math.min(soft((m - a) / SOAK), m < b ? 1 : 1 - soft((m - b) / DRY))); }
  return { kind: R.kind, fall: base + (1 - base) * more, more, wet };
}
const SAID = { rain: ['It is raining hard', 'It is raining'], snow: ['It is snowing hard', 'It is snowing'], sand: ['The wind is full of sand', 'The wind is picking up sand'], ash: ['Ash is coming down thick', 'Ash is coming down'] };
/** The weather in a sentence, or nothing when there is none worth mentioning. */
export function sky(s, region) {
  const w = weather(s, region);
  if (region === 'gloamgate') return 'The streets are wet, though nobody can remember it raining';
  if (region === 'hollowmere') return w.more > 0.3 ? 'It is raining harder than usual, and even the locals have noticed' : 'It is drizzling, as it does here';
  if (w.more > 0.12) return SAID[w.kind][w.more > 0.6 ? 0 : 1]; if (w.kind === 'rain' && w.wet > 0.3) return 'It has stopped raining, and everything drips'; return w.fall ? SAID[w.kind][1] + ' a little' : '';
}
