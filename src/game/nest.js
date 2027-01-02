// The nest: laying, warming and hatching eggs, and letting children go. Rules of inheritance live in engine/breed.js.
import { hatch, isBred, parents, generation, cross, canPair, childId, GENERATIONS } from '../engine/breed.js';
import { CARD, CARDS } from '../data/cards.js';
import { rng } from '../engine/rng.js';
import { add, forget } from './life.js';
import { has, homeOf } from './home.js';
import { unlocked, lines, opensWith, room, tooFine } from './steps.js';
export const WARMTH = [0, 2, 4], COST = { common: 20, uncommon: 35, rare: 55, legendary: 90 };
export const bredOwned = s => s.owned.filter(isBred), printed = l => l.filter(id => !isBred(id));
export const cost = id => COST[hatch(id).rarity] * generation(id);
/** Why this egg cannot be laid now, or ''. */
export function layProblem(s, a, b, dir) {
  if (!unlocked(s, 'nest')) return `The nest opens with ${opensWith('nest')}.`; if (!a || !b) return 'Choose two cards.'; if (a === b) return 'A card cannot be paired with itself.'; if (!s.owned.includes(a) || !s.owned.includes(b)) return 'You need both cards.';
  if (!canPair(a, b)) return `A line ends after ${GENERATIONS} generations.`; if (Math.max(generation(a), generation(b)) >= lines(s)) return `A child can have children of its own once you have ${opensWith('kin')}.`; const id = childId(a, b, dir);
  if (s.owned.includes(id)) return 'You already have this child.'; if (homeOf(s, id)) return 'This child is yours already, and has a home of its own.'; if (s.eggs.some(e => e.id === id)) return 'This egg is already in a nest.'; if (s.eggs.length >= room(s)) return ['', 'There is an egg in the nest already.', 'Both nests are full.', 'All three nests are full.'][room(s)]; const fine = tooFine(s, hatch(id).rarity); if (fine) return fine;
  return s.shards < cost(id) ? `This costs ${cost(id)} shards. You have ${s.shards}.` : '';
}
export function lay(s, a, b, dir) { if (layProblem(s, a, b, dir)) return null; const id = childId(a, b, dir); s.shards -= cost(id); return addEgg(s, id); }
export function addEgg(s, id, need = WARMTH[generation(id)]) { if (s.eggs.length >= room(s) || has(s, id) || s.eggs.some(e => e.id === id) || !cross(id)) return null; const e = { id, need, had: 0 }; s.eggs.push(e); return e; }
/** Every finished match warms every egg, won or lost. Returns the eggs that have just become ready. */
export function warm(s) { const out = []; for (const e of s.eggs) if (e.had < e.need && ++e.had === e.need) out.push(e.id); return out; }
export const readyEggs = s => s.eggs.filter(e => e.had >= e.need);
export function open(s, id) { const i = s.eggs.findIndex(e => e.id === id && e.had >= e.need); if (i < 0) return false; s.eggs.splice(i, 1); const k = hatch(id).born; if (k && !s.concords.includes(k)) s.concords.push(k); if (!s.owned.includes(id)) s.owned.push(id); if (!s.known.includes(id)) s.known.push(id); add(s, id, { k: 'born', n: s.tally.played }); return true; }
/** Let a child go. It leaves your cards and hands; the same pair can always make it again. */
export function release(s, id) { if (!isBred(id) || !s.owned.includes(id)) return false; s.owned = s.owned.filter(c => c !== id); for (const h of s.hands) h.cards = h.cards.filter(c => c !== id); delete s.stats[id]; delete s.finish[id]; delete s.grow[id]; forget(s, id); return true; }
/** The arrangements of b around a that touch at exactly ten. */
/** A few pairs of this player's own cards that would touch at ten, wake something, and make a child they have not got. With `one`, pairs for that card. The choice stays put until the next match. */
export function ideas(s, one = null, n = 3) {
  const free = { ...s, shards: Infinity, eggs: [] }, able = s.owned.filter(c => hatch(c) && generation(c) < Math.min(GENERATIONS, lines(s))), R = rng(7 + 31 * (s.tally?.played || 0)), l = R.shuffle(able).slice(0, 40), used = new Set(), out = [];
  for (const a of one ? [one] : l) { if (out.length >= n) break; if (!one && used.has(a)) continue;
    for (const b of l) { if (a === b || used.has(b)) continue; const dir = tens(a, b).find(d => hatch(childId(a, b, d)).ability && !layProblem(free, a, b, d) && !s.eggs.some(e => e.id === childId(a, b, d))); if (!dir) continue; out.push({ a, b, dir, id: childId(a, b, dir) }); used.add(b); if (!one) { used.add(a); break; } if (out.length >= n) break; } }
  return out;
}
export const tens = (a, b) => (canPair(a, b) ? ['right', 'below', 'left', 'above'].filter(d => cross(childId(a, b, d)).ten) : []);
/** Printed ancestors, for the family tree and the deep-blood achievement. */
export const ancestors = id => (isBred(id) ? parents(id).flatMap(ancestors) : [id]);
/** People you have beaten breed their own cards before a rematch: one child, and two once you have beaten them three times. Same weight as what it replaces. A creature of yours living `near` is the parent they like best. */
export function theirChildren(hand, pool, wins, key, near = []) {
  if (!wins) return hand; const R = rng([...key].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, wins * 7919)), out = hand.slice(), from = [...new Set([...pool.filter(c => !isBred(c)), ...near])];
  for (let n = 0; n < (wins >= 3 ? 2 : 1); n++) { const at = R.shuffle([0, 1, 2, 3, 4].filter(i => !isBred(out[i]) && CARD[out[i]].rarity !== 'legendary')); if (!at.length) break; let best = null;
    for (const i of at) { for (const a of from) for (const b of from) if (a !== b) for (const x of ['x1', 'x2']) { const c = hatch(`${x}.${a}.${b}`); if (!c || c.rarity !== CARD[out[i]].rarity || out.includes(c.id)) continue; const v = c.values, w = v.reduce((p, q) => p + q, 0) + (c.ability ? 3 : 0) + R() * 2 + (near.includes(a) || near.includes(b) ? 40 : 0); if (!best || w > best.w) best = { w, i, id: c.id }; } if (best) break; }
    if (best) out[best.i] = best.id; }
  return out;
}
/** A field of random children for the Chimera Show. */
export function litter(R, n = 70) { const out = new Set(); while (out.size < n) { const [a, b] = R.shuffle(CARDS).slice(0, 2); out.add(`x${1 + R.int(2)}.${a.id}.${b.id}`); } return [...out].map(hatch); }
