// A score, written out: the number, and what it is made of.
import { num } from './kinparts.js';
import { points } from '../game/day.js';
export const tally = p => `<table class="worth"><tbody>${p.rows.filter(([, n]) => n).map(([t, n, w]) => `<tr><th scope="row">${t}</th><td>${n > 1 ? `${n} at ${w}` : ''}</td><td>${num(n * w)}</td></tr>`).join('')}</tbody></table>`;
/** What a finished match at the day's table was worth, for the page that says who won. */
export const worthHTML = m => `<div class="scored mid"><b class="big">${num(points(m).total)}</b><span>${m.practice ? 'points, for practice' : 'points, and on the board'}</span></div>`;
