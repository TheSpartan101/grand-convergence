// Your reflection. Where the streets are wet it is in the puddle at your feet, a little late, and if you stand still it has brought cards.
// It holds your own five turned left to right, and does whatever you do in the square opposite, for as long as it can.
import { HOLDS } from '../data/world.js';
import { weather } from '../world/weather.js';
import { numbers } from './rank.js';
import { hatch } from '../engine/breed.js';

export const WET = 0.5, FEW = 3; // how wet the ground has to be, and how many matches you have to have won before it thinks you worth the trouble
export const MIRROR = {
  name: 'Your reflection', lawName: 'Back to front',
  lawText: 'It holds your own five cards, turned left to right. Whatever you play, it plays the same card in the square opposite, for as long as it can. The middle column has no square opposite, so there it has to think for itself.',
  first: ['There is a puddle round your feet that wasn’t there a moment ago. You are in it, upside down, waving.', 'You check your hands. Neither of them is waving.', 'It sits down on the far side of the water and lays out five cards. They are yours, the wrong way round.'],
  again: ['Your reflection is sitting down already. It has been practising, presumably whenever you were.'],
  lost: ['Your reflection is looking pleased with itself. You have never liked that look on you.'],
  won: ['Your reflection looks at the board for a long time. Then it shrugs, exactly the way you do.', 'It breathes on the other side of the water and writes something with one finger. It comes out back to front. It says WELL PLAYED.', 'Your five cards are wet when you pick them up, and they stay wet. It suits them.'],
  wonAgain: ['It tips its hat to you. You aren’t wearing a hat.'],
  beaten: ['You have been beaten by yourself. You would like to talk to somebody about it, but the only one here is you.'],
};
export const won = s => s.world.flags.mirror || 0, lost = s => s.world.flags.mirrorlost || 0;
/** Will it come, if you stand still here? Only out of doors, and only where the ground is wet. */
export const comes = (s, map, region) => map === 'over' && s.tally.won >= FEW && !!HOLDS[region] && weather(s, region).wet >= WET;
/** The square opposite: left for right, and the middle column for itself. */
export const across = cell => cell - (cell % 3) * 2 + 2;
const turned = ([n, e, s, w]) => [n, w, s, e];
/** What it has to add to each card to hold yours back to front, ranks and all; and your own ranks, which it has not forgotten are yours. */
export function bothWays(s, hand) {
  const A = {}, B = {}; for (const id of hand) { const v = hatch(id).values, now = s.owned.includes(id) ? numbers(s, id) : v, back = turned(now); if (now.some((x, i) => x !== v[i])) A[id] = now.map((x, i) => x - v[i]); if (back.some((x, i) => x !== v[i])) B[id] = back.map((x, i) => x - v[i]); }
  return [A, B];
}
/** The laws of the place, without the ones that would move the squares about or have to be sworn first. */
export const laws = region => { const { storm, drift, vow, ...rest } = HOLDS[region].rules; return void [storm, drift, vow], rest; };
/** It gets better as you do, and it practises whenever it has been beaten. */
export const sharp = s => Math.max(1, Math.min(5, 2 + Math.floor(s.turned.length / 3) + Math.min(2, won(s)) + (s.settings.skill || 0)));
export function mirrorMatch(s, region) {
  const hand = s.hands[s.active].cards.slice();
  return { cfg: { hands: [hand, hand.slice()], rules: laws(region), first: 0, grown: bothWays(s, hand), keep: [s.hands[s.active].keep || null, null] }, moves: [], kind: 'mirror', face: 'you', hold: region, resume: 'world', vsName: MIRROR.name, vs: MIRROR.name, ai: { level: sharp(s), style: 'balanced' } };
}
/** The same again in the square opposite, if that square is free and the card has not been used. */
export function echo(st, last) {
  const cell = last && across(last.cell); if (!last || st.cells[cell] || st.ground?.[cell] === 'void' || !st.hands[st.turn].includes(last.card)) return null;
  return { card: last.card, cell };
}
