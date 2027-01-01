// Breeding. A child is worked out entirely from its id, so it needs no storage, cannot be forged, and is the same card
// for everyone who meets it. id = "x1.A.B" (A on the left, B on the right) or "x2.A.B" (A above, B below); A and B may be ids too.
//   1. The child keeps each parent's far half: from the left parent its west number, from the right parent its east.
//   2. The other two sides meet in the middle, rounded down.
//   3. The higher of the two touching numbers is dominant: that parent gives the element.
//   4. If the touching numbers make exactly ten, an ability wakes: the dominant parent's, or the other's if it has none.
//   5. It belongs to both parents' factions, and its weight follows from its strength.
import { CARD, CARDS, CONCORDS, CONCORD_KEY } from '../data/cards.js';
import { HALVES } from '../data/names.js';
export const GENERATIONS = 2; // a child may have children; a grandchild may not
/** What an ability is worth in printed numbers, from the simulator: a Bulwark card is as strong as a plain one with 6 more. */
export const WORTH = { bulwark: 6, dread: 3, attune: 2, gyre: 1, surge: 1, riposte: 1, silence: 1, reach: 2, tithe: 1, rally: 1, martyr: 0, ripen: 1 };
const LIMIT = [18, 20, 22, 25], RARE = ['common', 'uncommon', 'rare', 'legendary'];
export const isBred = id => /^x[12]\./.test(id);
/** The two ids inside a bred id, or null. */
export function parents(id) {
  if (!isBred(id)) return null; const t = id.split('.'); let k = 0;
  const take = () => { const w = t[k++]; if (w === undefined || w === '') return null; if (/^x[12]$/.test(w)) { const a = take(), b = a && take(); return b ? `${w}.${a}.${b}` : null; } return w; };
  k = 1; const a = take(), b = a && take(); return b && k === t.length ? [a, b] : null;
}
export const generation = id => { const p = parents(id); return p ? 1 + Math.max(generation(p[0]), generation(p[1])) : 0; };
export const childId = (a, b, dir) => (dir === 'right' ? `x1.${a}.${b}` : dir === 'left' ? `x1.${b}.${a}` : dir === 'below' ? `x2.${a}.${b}` : `x2.${b}.${a}`);
export const canPair = (a, b) => a !== b && !!hatch(a) && !!hatch(b) && Math.max(generation(a), generation(b)) < GENERATIONS;
/** The child two fused cards would have: `dir` is where the second lies from the first. Null if their line has ended. */
export const fusedChild = (a, b, dir) => (canPair(a, b) ? childId(a, b, ['above', 'right', 'below', 'left'][dir]) : null);
const half = (c, k) => (HALVES[c.id] || c.halves)[k];
/** Everything about a pairing before it happens. Pure. */
export function cross(id) {
  const p = parents(id); if (!p || p[0] === p[1]) return null; const A = hatch(p[0]), B = hatch(p[1]); if (!A || !B || generation(id) > GENERATIONS) return null;
  const side = id[1] === '1', near = side ? [A.values[1], B.values[3]] : [A.values[2], B.values[0]], mid = k => Math.floor((A.values[k] + B.values[k]) / 2);
  const v = side ? [mid(0), B.values[1], mid(2), A.values[3]] : [A.values[0], mid(1), B.values[2], mid(3)], lead = near[1] > near[0] ? B : A, other = lead === A ? B : A, ten = near[0] + near[1] === 10, ability = ten ? lead.ability || other.ability : null;
  const born = CONCORD_KEY[A.id + '+' + B.id] || null; // the Concord its parents share, if they do
  let trimmed = 0; const power = () => v.reduce((a, b) => a + b, 0) + (ability ? WORTH[ability] : 0); while (power() > LIMIT[3]) { v[v.indexOf(Math.max(...v))]--; trimmed++; }
  const rarity = RARE[LIMIT.findIndex(x => power() <= x)], fs = [...new Set([lead.faction, lead.faction2, other.faction, other.faction2])].filter(f => f && f !== 'none');
  return { near, ten, lead, trimmed, card: { id, name: `${half(A, 0)} ${half(B, 1)}`, halves: [half(A, 0), half(B, 1)], faction: fs[0] || 'none', faction2: fs[1] || null, element: lead.element, rarity, kind: 'Chimera', values: v, ability, role: ability ? 'Woken child' : 'Child', lore: born ? CONCORDS[born].child : tale(A, B, id), bred: p, born, homes: [A.faction, B.faction] } };
}
const TALES = [(a, b) => `Half of it wants to go home to the ${a}. The other half is the ${b}, and is already there.`, (a, b) => `It has the ${a}’s manners and the ${b}’s appetite. Meals are brief.`, (a, b) => `Ask it what it is and it says “${a}”. Ask again and it says “${b}”. It has stopped finding this funny.`, (a, b) => `The seam still shines. On cold nights the ${a} side warms the ${b} side.`, (a, b) => `It dreams the ${a}’s dreams and wakes up hungry for whatever a ${b} eats.`, (a, b) => `The ${b} does the thinking. The ${a} does the worrying.`, (a, b) => `Neither the ${a} nor the ${b} will admit whose idea this was.`];
const tale = (A, B, id) => { let h = 7; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return TALES[h % TALES.length](half(A, 0) + ' ' + half(A, 1), half(B, 0) + ' ' + half(B, 1)); };
/** The card for any id. Bred cards are worked out the first time they are asked for, then kept with the rest. */
export function hatch(id) { if (typeof id !== 'string') return null; if (Object.hasOwn(CARD, id)) return CARD[id]; if (id.length > 90) return null; const x = isBred(id) && cross(id); return x ? (CARD[id] = x.card) : null; }
export const PAIRINGS = CARDS.length * (CARDS.length - 1) * 2; // four ways round for every pair, before grandchildren
