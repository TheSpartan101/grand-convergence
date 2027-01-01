// Which parts of the game are open. Worked out from the crests, and once open, open for good.
import { STEPS } from '../data/steps.js';
import { RARITIES } from '../engine/constants.js';
const crests = s => s.turned.filter(h => h !== 'unwritten').length, TH = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'];
export const unlocked = (s, k) => s.steps.includes(k) || crests(s) >= STEPS[k].holds;
/** When something opens, in words: "your second crest". */
export const opensWith = k => `your ${TH[STEPS[k].holds]} crest`;
/** What has opened since this was last asked. Each thing is told once. */
export function opening(s) { const l = Object.keys(STEPS).filter(k => !s.steps.includes(k) && unlocked(s, k)); s.steps.push(...l); return l; }
/** How many eggs can be kept warm, how many generations a line may run to, and the finest child that will hatch. */
export const room = s => (unlocked(s, 'nest') ? 1 + unlocked(s, 'nest2') + unlocked(s, 'nest3') : 0);
export const lines = s => (unlocked(s, 'kin') ? 2 : 1);
const FINE = { common: 'nest', uncommon: 'nest', rare: 'nest2', legendary: 'nest3' };
export const tooFine = (s, rarity) => (unlocked(s, FINE[rarity]) ? '' : `${RARITIES[rarity].name} children need a warmer nest. That comes with ${opensWith(FINE[rarity])}.`);
/** A save from before things opened one by one keeps all of it. */
export function mendSteps(s, d) { s.steps = Array.isArray(d.steps) ? d.steps.filter(k => STEPS[k]) : Object.keys(STEPS); s.taught = d.taught && typeof d.taught === 'object' && !Array.isArray(d.taught) ? d.taught : d.tally?.played ? { weigh: 0, nest: 0 } : {}; } // whoever has played already is not stopped at the door
