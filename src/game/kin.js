// The Book of Kin: a place for every card there could ever be, all 791,980,300 of them, and a way to fill it in an evening or two.
// It has a hundred chapters, one for each printed card: everything that begins with it, on the left or above. A chapter has three parts:
//   1. its children with the other printed cards           198
//   2. itself with anybody's child                         39,600
//   3. its children, with anyone at all                    7,880,004
// Whoever is yours when a match ends writes the next part of its own chapter. A printed card can write the first, its child the second, and a child of its child the third.
// So the save holds one small number for each chapter, and no list. Cards you bred by hand are counted one by one until their part is written.
import { CARDS, CARD } from '../data/cards.js';
import { childId, generation, hatch, isBred, parents, WORTH } from '../engine/breed.js';
import { RARITIES, WEIGHT_LIMIT } from '../engine/constants.js';
import { cost } from './nest.js';
import { has } from './home.js';
import { add } from './life.js';
import { unlocked } from './steps.js';
const N = CARDS.length, KIDS = 2 * N * (N - 1);
export const PARTS = [0, 2 * (N - 1), 2 * KIDS, 2 * (N - 1) * 2 * (N + KIDS - 1)];
export const TOTAL = N + N * (PARTS[1] + PARTS[2] + PARTS[3]);
/** The nine seals on the cover. Each is ten times the one before, and the last is all of them. */
export const SEALS = [10, 100, 1e3, 1e4, 1e5, 1e6, 1e7, 1e8, TOTAL];
/** Whose chapter a card is in: the first of its printed ancestors. */
export const chapterOf = id => (isBred(id) ? chapterOf(parents(id)[0]) : id);
/** Which part of the chapter it is in; nothing for a printed card, which is the chapter's own title. */
export const partOf = id => (isBred(id) ? (generation(id) === 1 ? 1 : isBred(parents(id)[0]) ? 3 : 2) : 0);
export const at = (s, a) => s.book[a] || 0;
/** How far a chapter can be written yet. */
export const depth = s => (unlocked(s, 'book') ? 1 + unlocked(s, 'book2') + unlocked(s, 'book3') : 0);
/** Is this card in the book? */
export const inBook = (s, id) => s.known.includes(id) || (isBred(id) && !!hatch(id) && at(s, chapterOf(id)) >= partOf(id));
const loose = s => s.known.filter(id => isBred(id) && at(s, chapterOf(id)) < partOf(id)).length;
/** How many cards are in it. */
export const written = s => s.known.filter(id => !isBred(id)).length + loose(s) + Object.values(s.book).reduce((n, l) => n + PARTS.slice(0, l + 1).reduce((a, b) => a + b, 0), 0);
export const seals = s => { const n = written(s); return SEALS.filter(x => n >= x).length; };
/** Pay for any seal newly lit. Returns their numbers, from 1. */
export function sealUp(s) { const n = seals(s), out = []; while (s.seals < n) { s.seals++; s.shards += 30 * s.seals; out.push(s.seals); } return out; }
/** The cards that are yours when the last one falls, and the one you never had to play, each write the next part of a chapter. */
export function write(s, ids) {
  const out = [], deep = depth(s); for (const id of new Set(ids)) { const a = chapterOf(id), l = at(s, a); if (!hatch(id) || l >= deep || l > generation(id) || out.some(x => x.a === a)) continue; const was = written(s); s.book[a] = l + 1; out.push({ a, by: id, part: l + 1, n: written(s) - was }); } return out;
}
/** What it costs to have a card out of the book and keep it. A ninth less for every seal, and nothing at all when the book is full. */
export const price = (s, id) => Math.round((cost(id) * (SEALS.length - s.seals)) / SEALS.length);
export const callProblem = (s, id) => (!isBred(id) || !inBook(s, id) ? 'This one has not been written yet.' : has(s, id) ? 'This one is yours already.' : s.shards < price(s, id) ? `This costs ${price(s, id)} shards. You have ${s.shards}.` : '');
export function callOut(s, id) { if (callProblem(s, id)) return false; s.shards -= price(s, id); s.owned.push(id); if (!s.known.includes(id)) s.known.push(id); add(s, id, { k: 'called', n: s.tally.played }); return true; }

// --- looking things up. Nothing is listed: a card is thought of, and looked at.
const W = id => RARITIES[hatch(id).rarity].weight, power = id => { const c = hatch(id); return c.values.reduce((a, b) => a + b, 0) + (c.ability ? WORTH[c.ability] * 0.6 : 0); };
const DIR = ['right', 'below'], any = (R, l, not) => { for (let i = 0; i < 40; i++) { const x = R.pick(l); if (x !== not) return x; } return null; };
/** A card from one part of a chapter, by chance. `with_` is who may be the other ancestors. */
export function leaf(R, a, part, with_ = CARDS.map(c => c.id)) {
  const kid = (x = any(R, with_)) => { const y = any(R, with_, x); return x && y ? childId(x, y, R.pick(DIR)) : null; }; if (part === 0) return a;
  if (part === 1) { const b = any(R, with_, a); return b && childId(a, b, R.pick(DIR)); } if (part === 2) { const k = kid(); return k && childId(a, k, R.pick(DIR)); }
  const mine = kid(a), other = R() < 0.03 ? any(R, with_) : kid(); return mine && other && mine !== other ? childId(mine, other, R.pick(DIR)) : null;
}
/** Up to `n` cards that are in the book and pass a test, the strongest first. Parts are leafed through as often as they are large, but never forgotten. */
export function search(s, R, { test = () => true, chapter = null, n = 12, tries = 2500 } = {}) {
  const open = (chapter ? [chapter] : Object.keys(s.book)).filter(a => at(s, a)), got = new Map(), look = id => { if (id && !got.has(id) && test(hatch(id))) got.set(id, power(id)); };
  for (const id of s.known) if (isBred(id) && (!chapter || chapterOf(id) === chapter)) look(id); if (open.length) for (let i = 0; i < tries && got.size < n * 12; i++) { const a = R.pick(open); look(leaf(R, a, 1 + R.int(at(s, a)))); }
  return [...got].sort((a, b) => b[1] - a[1]).slice(0, n).map(x => x[0]);
}

// --- an evening with the book: it lends ten cards, five to a side, and they write while they play
/** Ten cards for a match, five a side, none heavier than the limit. As many as can be will have something to write. */
export function evening(s, R) {
  const deep = depth(s), met = CARDS.map(c => c.id).filter(id => s.known.includes(id)), used = new Set(), lent = (a, room) => { // somebody from this chapter who can write its next part, and is not too heavy
    const l = Math.min(at(s, a), 2, deep - 1); let best = null; for (let i = 0; i < (l ? 24 : 1); i++) { const id = leaf(R, a, l, met); if (!id || !hatch(id) || W(id) > room) continue; const p = power(id) + R() * 4; if (!best || p > best[1]) best = [id, p]; } return best?.[0]; };
  const todo = R.shuffle(met.filter(a => at(s, a) < deep)).sort((a, b) => (at(s, b) ? 0 : W(b)) - (at(s, a) ? 0 : W(a))), rest = R.shuffle(met.filter(a => at(s, a) >= deep)), hands = [[], []];
  const fill = h => { let w = 0; for (const l of [todo, rest, R.shuffle(met)]) for (const a of l) { if (h.length === 5) return h; if (used.has(a)) continue; const room = Math.min(4, WEIGHT_LIMIT - w - (4 - h.length)), id = room > 0 && lent(a, room); if (!id) continue; used.add(a); h.push(id); w += W(id); } return h; };
  fill(hands[0]); fill(hands[1]); return hands;
}
/** Only what makes sense in a stored or pasted save. */
export function mendBook(s) { const b = s.book && typeof s.book === 'object' && !Array.isArray(s.book) ? s.book : {}; s.book = Object.fromEntries(Object.entries(b).filter(([a, l]) => Object.hasOwn(CARD, a) && !isBred(a) && Number.isInteger(l) && l > 0 && l < PARTS.length)); s.seals = Math.min(Number.isInteger(s.seals) && s.seals > 0 ? s.seals : 0, SEALS.length); }
