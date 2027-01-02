// The last thing on the page after a match: how far it moved you, and what would move you next.
import { G, esc, asset, land, medalHTML, faceOf } from './core.js';
import { ACHIEVEMENTS } from '../data/world.js';
import { along, coming } from '../game/medals.js';
import { aim } from '../game/journal.js';
import { renown, traveller } from '../game/growth.js';

/** Taken before the match is settled, so that afterwards the page can say what changed. */
export const tape = s => ({ renown: renown(s), medals: along(s) });
const QUIET = ['local', 'puzzle', 'book', 'day', 'letter'];
export function leavesHTML(m, was) {
  const s = G.S; if (!was || QUIET.includes(m.kind)) return '';
  const t = traveller(s), up = t.renown - was.renown, k = coming(s, was.medals), [n, of] = k ? along(s)[k] : [], a = aim(s), full = t.next ? Math.round((100 * (t.renown - t.from)) / (t.next - t.from)) : 100, old = t.next ? Math.max(0, Math.round((100 * (was.renown - t.from)) / (t.next - t.from))) : 100;
  return `<section class="leftat"><h3>Where that leaves you</h3><div>
    <article><b class="lvl" aria-hidden="true">${t.level}</b><div><h4>${esc(t.rank)}${up > 0 ? ` <em>+${up} renown</em>` : ''}</h4><span class="gauge"><i style="width:${Math.max(3, full)}%"></i><u style="width:${Math.max(0, Math.min(old, full))}%"></u></span><p>${t.next ? `${t.next - t.renown} more renown to ${t.level < 2 ? 'your first habit' : 'the next habit'}.` : 'There is nobody better known.'}</p></div></article>
    ${k ? `<article>${medalHTML(ACHIEVEMENTS[k].of)}<div><h4>${esc(ACHIEVEMENTS[k].name)} <em>${n.toLocaleString('en-GB')} of ${of.toLocaleString('en-GB')}</em></h4><span class="gauge"><i style="width:${Math.max(3, (100 * n) / of)}%"></i></span><p>${esc(ACHIEVEMENTS[k].text)}</p></div></article>` : ''}
    <article class="on" style="background-image:linear-gradient(90deg,#1c0f22f2 30%,#1c0f2299),url(${asset('places', a.hold)})">${a.who && s.met.includes(a.who) ? `<img src="${asset('people', faceOf(a.who))}" alt="">` : ''}<div><h4>Next</h4><p>${esc(a.text)}</p></div></article></div></section>`;
}
