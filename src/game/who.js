// Who you are, as far as anybody knows: the name, face and history you chose, and the story your save can tell about you so far.
import { TRAVELLERS, CALLS, ORIGINS, WORDS } from '../data/travellers.js';
import { HOLDS, PEOPLE } from '../data/world.js';

const real = h => h !== 'unwritten';
export const look = s => (Object.hasOwn(TRAVELLERS, s?.look ?? '') ? s.look : 'you');
/** The look of your walking figure, as figure.js wants it. */
export const figure = s => TRAVELLERS[look(s)].slice(1);
export const call = s => (Object.hasOwn(CALLS, s?.call ?? '') ? s.call : 'they');
/** Keep only what the game knows; anything else in a save goes back to how you began. */
export function mendWho(s) { s.look = look(s); s.call = call(s); s.from = Object.hasOwn(ORIGINS, s.from ?? '') ? s.from : ''; s.name = typeof s.name === 'string' ? [...s.name.replace(/[\p{C}\s]+/gu, ' ').trim()].slice(0, 16).join('').trim() : ''; return s; }
/** Words about you, with your name and pronouns in them. */
export function about(s, t) { const c = CALLS[call(s)], up = x => x[0].toUpperCase() + x.slice(1); return t.replace(/\{(\w+)\}/g, (_, k) => (k === 'N' ? s.name || 'That one' : c[k] ?? (c[k.toLowerCase()] ? up(c[k.toLowerCase()]) : ''))); }
/** What up to two of the people you have met across a table say: [who, words]. */
export const said = s => WORDS.filter(([p]) => s.beat[p] || s.lostTo[p]).slice(-2).map(([p, won, lost]) => [p, about(s, s.beat[p] ? won : lost)]);
/** The story so far, in a few sentences. Nothing here gets ahead of what you have seen. */
export function storySoFar(s) {
  const n = s.turned.filter(real).length, out = [], last = s.turned.filter(real).at(-1);
  out.push(`${s.from ? ORIGINS[s.from] + ' ' : ''}Somebody left you five old cards and a map with a hole in the middle. You can’t quite bring their name to mind.`);
  if (!n) out.push('So you’ve taken to the road, to win a crest from every Hold and find out what the paper is being so quiet about.');
  else if (n < 8) out.push(`You have won ${n === 1 ? 'your first crest' : `${['', '', 'two', 'three', 'four', 'five', 'six', 'seven'][n]} crests`}, ${n === 1 ? 'from' : 'the last of them from'} ${PEOPLE[HOLDS[last].keeper].name} in ${HOLDS[last].name}.${n >= 3 && s.scenes.includes('afterThree') ? ' Somebody in a grey coat would rather you stopped.' : ''}`);
  else if (!s.beat.wren5) out.push('You have won all eight crests, and there is a chair with your name on it at the Grand Championship.');
  else out.push(s.ending === 'write' ? 'You are the Champion, and the one who wrote the Ninth Hold back into the world.' : s.ending ? 'You are the Champion. You know what is in the middle of the map, and you’re keeping it to yourself.' : 'You are the Champion. There is a red door on the north side of the court, and it’s still bothering you.');
  return out;
}
