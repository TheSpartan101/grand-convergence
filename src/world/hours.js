// What time it is. Time passes as you walk and play, never while you stand and think, and never while the game is closed.
// It changes how the world looks and nothing else: nobody is ever too late for anything.
export const START = 14.5 * 60, STEP = 2, MATCH = 45, DAY = 1440;
/** Places that keep an hour of their own. It has been late in the evening in Gloamgate for three hundred years, and nobody has drawn the sun in the Unwritten. */
export const KEPT = { gloamgate: 21.5, unwritten: 13 };
export const minutes = s => (Number.isFinite(s.world.min) && s.world.min >= 0 ? s.world.min : START);
export const hour = (s, region) => KEPT[region] ?? (minutes(s) % DAY) / 60;
export function pass(s, m) { s.world.min = minutes(s) + m; }
/** Rest until this hour comes round again. Returns how many hours that was. */
export function until(s, h) { const now = minutes(s), at = (h * 60 - (now % DAY) + DAY) % DAY || DAY; s.world.min = now + at; return at / 60; }
const ease = (h, a, b) => { const k = Math.max(0, Math.min(1, (h - a) / (b - a))); return k * k * (3 - 2 * k); };
/** How much of each light there is at an hour; the four always add up to one. */
export function light(h) {
  const up = ease(h, 4.5, 6), full = ease(h, 6.2, 8), low = ease(h, 16.6, 18.6), gone = ease(h, 19, 20.6), day = full * (1 - low), dusk = low * (1 - gone), dawn = up * (1 - full);
  return { day, dusk, dawn, night: Math.max(0, 1 - day - dusk - dawn) };
}
/** Towards the sun, or after dark the moon: across (west is below zero), up, and towards the camera. */
export function heading(h) { const moon = h < 5.2 || h >= 19.8, t = (moon ? (((h + 12) % 24) - 12.5) / 7.4 : (h - 12.5) / 7.3) * 1.45; return [-Math.sin(t) * 0.86, 0.3 + 0.52 * Math.cos(t), 0.5]; }
const PARTS = [[4.5, 'the small hours'], [6.2, 'dawn'], [11, 'morning'], [13.5, 'the middle of the day'], [17, 'afternoon'], [19, 'evening'], [20.6, 'dusk'], [24, 'night']];
export const part = h => PARTS.find(([end]) => h < end)[1];
export const dark = h => light(h).night > 0.5;
/** The time in words, for a place. */
export const when = (s, region) => ({ gloamgate: 'late in the evening, as it always is', unwritten: 'no particular time' })[region] || part(hour(s, region));
