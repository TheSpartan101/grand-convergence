// How a match has gone, move by move: the page behind "What happened?", at the table and after it.
import { G, esc, asset, land, sheet, sealPic } from './core.js';
import { view } from './choosing.js';
import { account } from '../game/account.js';
import { nick } from '../game/life.js';
import { hatch } from '../engine/breed.js';

const AT = ['top left', 'top middle', 'top right', 'middle left', 'the centre', 'middle right', 'bottom left', 'bottom middle', 'bottom right'];
const called = m => (id, who) => (m.kind !== 'local' && who === 0 && nick(G.S, id)) || hatch(id).name, pic = id => (id ? `<img src="${asset('cards', id)}" alt="">` : '');
/** One thing that happened: the two cards, the two numbers, and why. */
const line = n => `<li class="${n.kind === 'base' ? '' : 'lawful'}">${n.at && n.by && n.of ? `<span class="duelled" aria-hidden="true">${pic(n.by)}<b>${n.at}</b><b>${n.df}</b>${pic(n.of)}</span>` : `<span class="duelled" aria-hidden="true">${sealPic(n.kind === 'caldera' ? 'resonance' : n.kind)}</span>`}<span>${esc(n.text)}</span></li>`;
export function accountHTML(m) {
  const l = account(m, called(m)); if (!l) return '<p>This version of the game cannot read that match.</p>'; if (!l.length) return '<p>Nothing yet. The first card is still to come.</p>';
  const names = m.kind === 'local' ? ['Player one', 'Player two'] : ['You', m.vsName || 'They'];
  return `<ol class="telling" reversed>${l.map((x, i) => `<li class="o${x.who}" value="${i + 1}"><header>${pic(x.card)}<div><h3>${esc(called(m)(x.card, x.who))}</h3><p>${esc(names[x.who])}, ${AT[x.cell]}</p></div>${x.took ? `<b>${x.took} taken</b>` : ''}</header>${x.notes.length ? `<ul>${x.notes.map(line).join('')}</ul>` : '<p class="dim">It took nothing.</p>'}</li>`).reverse().join('')}</ol>`;
}
export const sofar = m => m && sheet(`${view(land(m.hold), 'What happened', '<p>Every card so far, the newest first, and the numbers that met.</p>')}${accountHTML(m)}`, { over: true, label: 'What happened' });
