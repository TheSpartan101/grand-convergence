// Reading signs. Whether a creature shows itself depends on what you carry and what you have done, never on chance.
import { SIGNS } from '../data/signs.js';
import { hatch, isBred } from '../engine/breed.js';
import { handWeight } from '../engine/rules.js';
import { residents, has } from './home.js';
import { nick } from './life.js';

const count = (h, f) => h.filter(id => f(hatch(id))).length, kin = f => c => c.faction === f || c.faction2 === f;
const TEST = {
  shards: (s, n) => s.shards >= n, element: (s, [e, n], h) => count(h, c => c.element === e) >= n, faction: (s, [f, n], h) => count(h, kin(f)) >= n, both: (s, l, h) => l.every(e => count(h, c => c.element === e)),
  living: (s, n, h, x) => residents(s, x.hold).length >= n, worn: (s, n, h) => h.some(id => (s.stats[id]?.p || 0) >= n), since: (s, n, h, x) => s.tally.played - readAt(s, x.card) >= n, streak: (s, n) => s.tally.streak >= n,
  named: (s, n, h) => h.filter(id => nick(s, id)).length >= n, bred: (s, n, h) => h.filter(isBred).length >= n, light: (s, n, h) => h.length === 5 && handWeight(h) <= n, heavy: (s, n, h) => h.length === 5 && handWeight(h) >= n,
};
/** Matches played when the sign was read, or -1. */
export const readAt = (s, card) => (s.world.flags['sign:' + card] ?? 0) - 1;
export const isRead = (s, card) => readAt(s, card) >= 0;
export function read(s, card) { if (isRead(s, card)) return false; s.world.flags['sign:' + card] = s.tally.played + 1; return true; }
/** Is the creature there to be met? Only once its sign is read, its condition met, and while it is not yet yours. */
export function shows(s, card) { const x = SIGNS[card], [k, v] = Object.entries(x.need)[0]; return !has(s, card) && isRead(s, card) && !!TEST[k](s, v, s.hands[s.active].cards, { ...x, card }); }
/** How close you are, in words, where it can be counted. */
export function nearly(s, card) {
  const x = SIGNS[card], [k, v] = Object.entries(x.need)[0], h = s.hands[s.active].cards, n = k === 'element' ? count(h, c => c.element === v[0]) : k === 'faction' ? count(h, kin(v[0])) : 0, few = (a, one, many) => `${a} more ${a === 1 ? one : many}`, holds = a => (a ? `There ${a === 1 ? 'is one' : `are ${a}`} in your hand now.` : 'There aren’t any in your hand yet.');
  if (has(s, card)) return ''; if (isRead(s, card) && shows(s, card)) return 'It’s there now. Go back to the sign and look around.';
  return { shards: () => `You have ${s.shards}.`, element: () => holds(n), faction: () => holds(n), since: () => (isRead(s, card) ? `${few(v - (s.tally.played - readAt(s, card)), 'match', 'matches')} to go.` : ''), streak: () => `You’re on ${s.tally.streak} in a row.`, light: () => `Your hand weighs ${handWeight(h)}.`, heavy: () => `Your hand weighs ${handWeight(h)}.`, worn: () => (m => (m ? `The most any card in your hand has played is ${m === 1 ? 'one match' : m + ' matches'}.` : 'Nothing in your hand has played yet.'))(Math.max(0, ...h.map(id => s.stats[id]?.p || 0))) }[k]?.() || '';
}
/** For the journal: every sign you have read. */
export const readSigns = s => Object.entries(SIGNS).filter(([c]) => isRead(s, c)).map(([card, x]) => ({ card, ...x, state: has(s, card) ? 'yours' : shows(s, card) ? 'here' : 'waiting' }));
/** Creatures whose sign you have read and who have since come out: each is mentioned once, the first time. */
export function news(s) { const l = readSigns(s).filter(x => x.state === 'here' && !s.world.flags['out:' + x.card]); for (const x of l) s.world.flags['out:' + x.card] = 1; return l; }
