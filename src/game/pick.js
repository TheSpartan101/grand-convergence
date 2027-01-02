// Choosing five cards: what each is worth on its own, the strongest five there is room for, and what may change places with what.
import { RARITIES, WEIGHT_LIMIT } from '../engine/constants.js';
import { hatch } from '../engine/breed.js';
export const weightOf = id => RARITIES[hatch(id).rarity].weight;
/** A card on its own: its four edges, a little for its best corner, and a little for an ability. */
export const power = id => { const { values: [n, e, s, w], ability } = hatch(id); return n + e + s + w + (ability ? 1.5 : 0) + Math.max(e + s, s + w, n + e, n + w) * 0.3; };
/** The strongest five different cards within a weight, or as many as there are. */
export function strongest(ids, room = WEIGHT_LIMIT) {
  const best = Array.from({ length: 6 }, () => Array(room + 1).fill(null)); best[0][0] = { at: 0, ids: [] };
  for (const id of new Set(ids)) { const w = weightOf(id), v = power(id); for (let n = 4; n >= 0; n--) for (let q = room - w; q >= 0; q--) { const b = best[n][q]; if (b && !(best[n + 1][q + w]?.at >= b.at + v)) best[n + 1][q + w] = { at: b.at + v, ids: [...b.ids, id] }; } }
  for (let n = 5; n > 0; n--) { const l = best[n].filter(Boolean).sort((a, b) => b.at - a.at); if (l.length) return l[0].ids.sort((a, b) => power(b) - power(a)); } return [];
}
/** Which of five cards could make way for another without going over the weight. */
export const canSwap = (cards, id, spare = 0) => { const w = cards.reduce((a, c) => a + weightOf(c), 0) + spare + weightOf(id); return cards.includes(id) ? [] : cards.filter(c => w - weightOf(c) <= WEIGHT_LIMIT); };
export const ORDERS = { place: 'By place', strong: 'Strongest', light: 'Lightest', fresh: 'Newest' };
/** Your cards in the order you asked for. `place` is the order of the collection, bred cards last. */
export function ordered(ids, by, all) { const l = ids.slice(); if (by === 'fresh') return l.reverse(); if (by === 'strong') return l.sort((a, b) => power(b) - power(a)); if (by === 'light') return l.sort((a, b) => weightOf(a) - weightOf(b) || power(b) - power(a)); const at = id => { const i = all.indexOf(id); return i < 0 ? 1e6 : i; }; return l.sort((a, b) => at(a) - at(b)); }
