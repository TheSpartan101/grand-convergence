// Two cards next to each other: which is better on each side, and who takes whom if they meet. Numbers only, before the ground and abilities have a say.
import { opposite, RARITIES } from '../engine/constants.js';
import { hatch } from '../engine/breed.js';

/** For each side, up, right, down, left: 1 if the first card is higher there, -1 if the second is, 0 if they match. */
export const sides = (a, b) => a.map((n, d) => Math.sign(n - b[d]));
/** With the second card lying on side d of the first: which of them takes the other when it is the one being laid. A tie takes nothing. */
export const meets = (a, b) => a.map((n, d) => Math.sign(n - b[opposite(d)]));
export const sum = l => l.reduce((a, n) => a + n, 0);
const UP = ['above', 'to the right', 'below', 'to the left'], list = l => (l.length < 2 ? l[0] : l.slice(0, -1).join(', ') + ' or ' + l.at(-1));
/** What you would say about them, in three sentences at most. `x` and `y` are [id, its numbers, what it is called]. */
export function verdict([i, a, p], [j, b, q]) {
  const d = sum(a) - sum(b), w = RARITIES[hatch(i).rarity].weight - RARITIES[hatch(j).rarity].weight, m = meets(a, b), win = UP.filter((_, k) => m[k] > 0), lose = UP.filter((_, k) => m[k] < 0);
  const first = d ? `${d > 0 ? p : q} is ${Math.abs(d)} higher in all${w && Math.sign(w) === Math.sign(d) ? `, and weighs ${Math.abs(w)} more` : w ? `, and weighs ${Math.abs(w)} less` : ''}.` : w ? `They add up to the same, and ${w < 0 ? p : q} weighs ${Math.abs(w)} less.` : 'They add up to the same and weigh the same.';
  const second = win.length === 4 ? `${p} takes ${q} from every side.` : lose.length === 4 ? `${q} takes ${p} from every side.` : !win.length && !lose.length ? 'Neither can take the other.' : [win.length && `${p} takes ${q} when ${q} lies ${list(win)}.`, lose.length && `${q} takes ${p} when ${q} lies ${list(lose)}.`].filter(Boolean).join(' ');
  return `${first} ${second}`;
}
