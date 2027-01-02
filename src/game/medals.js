// The medals: which drawer each one lies in, and how far along you are with the ones that can be counted.
// Nothing here is saved. It is read from the same record that progress.js awards them by, and tests/medals.test.js holds the two together.
import { printed, ancestors } from './nest.js';
import { isBred } from '../engine/breed.js';
import { CARD, CONCORDS } from '../data/cards.js';
import { LESSONS } from '../data/lessons.js';
import { SIGNS } from '../data/signs.js';
import { readSigns } from './signs.js';
import { residents, HEARTHS } from './home.js';
import { isTaught } from './teach.js';
import { settled, TOP } from './rank.js';
import { written, TOTAL } from './kin.js';

/** [name, the cloth it is lined with, its medals] */
export const DRAWERS = [
  ['At the table', 'z', ['first', 'ten', 'chain3', 'deep', 'heart', 'sweep', 'humble', 'concord', 'concordAll']],
  ['The cards you keep', 'a', ['evolve', 'master', 'gilt', 'named', 'half', 'home', 'hearths']],
  ['The nest and the Book', 'p', ['bred', 'woken', 'kin', 'line', 'blood', 'rosette', 'million', 'everyone']],
  ['The road', 'a', ['taught', 'chose', 'sign', 'signs', 'guardian', 'puzzle10', 'survive5', 'cup', 'beside', 'wren', 'champion', 'end']],
];
const most = l => Math.max(0, ...l);
/** Medal → [so far, in all], for those that come bit by bit and have been begun. */
export function along(s) {
  const kids = s.known.filter(isBred), all = {
    half: [printed(s.known).length, 50], concordAll: [s.concords.length, Object.keys(CONCORDS).length], taught: [Object.keys(LESSONS).filter(id => isTaught(s, id)).length, Object.keys(LESSONS).length],
    signs: [readSigns(s).filter(x => x.state === 'yours').length, Object.keys(SIGNS).length], hearths: [HEARTHS.filter(h => residents(s, h).length).length, HEARTHS.length], puzzle10: [s.puzzles.length, 10], survive5: [s.survival, 5],
    wren: [['wren1', 'wren2', 'wren3', 'wren4'].filter(w => s.beat[w]).length, 4], gilt: [most(Object.values(s.stats).map(q => q.w || 0)), 12], million: [written(s), 1e6], everyone: [written(s), TOTAL],
    master: [most(Object.keys(s.grow).map(id => settled(s, id))), TOP], blood: [most(kids.map(c => new Set(ancestors(c).map(a => CARD[a].faction)).size)), 4],
  };
  return Object.fromEntries(Object.entries(all).filter(([, [n]]) => n > 0).map(([k, [n, of]]) => [k, [Math.min(n, of), of]]));
}
/** The three you are nearest to, nearest first. The Book of Kin's two are left to the Book: one evening there can write hundreds of thousands. */
export const nearest = s => Object.entries(along(s)).filter(([k, [n, of]]) => !s.ach.includes(k) && n < of && k !== 'everyone' && k !== 'million').sort(([, a], [, b]) => b[0] / b[1] - a[0] / a[1]).slice(0, 3).map(([k]) => k);
/** The unfinished medal this match brought nearest, or else the one you are nearest to. */
export function coming(s, was) { const now = along(s), step = k => now[k][0] / now[k][1] - (was[k]?.[0] || 0) / now[k][1], l = Object.keys(now).filter(k => !s.ach.includes(k) && now[k][0] < now[k][1] && now[k][0] > (was[k]?.[0] || 0) && k !== 'everyone' && k !== 'million').sort((a, b) => step(b) - step(a)); return l[0] || nearest(s)[0] || null; }
