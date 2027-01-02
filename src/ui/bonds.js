// Two creatures who know each other. Each of the eleven Concords has a painting, kept under places/pair-<key>: it opens across the table the first time
// the two meet, hangs on the page the match ends on, and stays in the codex. A pair you hold both cards of, and have not put together yet, hangs there in the dark.
import { G, on, esc, asset, cardHTML, backHTML, sheet, closeSheet } from './core.js';
import { here } from './pictures.js';
import { CARD, CONCORDS } from '../data/cards.js';
import * as snd from './audio.js';
import { leave } from './entrance.js';
import { hatch, isBred } from '../engine/breed.js';
import { unmet } from '../game/progress.js';

const art = k => asset('places', 'pair-' + k), low = id => CARD[id].name.replace(/^The /, 'the '), names = k => `${CARD[CONCORDS[k].pair[0]].name} and ${low(CONCORDS[k].pair[1])}`, backs = n => Array.from({ length: n }, () => `<div class="duo" aria-hidden="true">${backHTML()}${backHTML()}</div>`).join('');
/** On the page a match ends on. */
export const bondWon = k => `<figure class="bondart"><img src="${art(k)}" alt="${esc(names(k))}"><figcaption><small>Concord discovered</small><h3>${esc(CONCORDS[k].name)}</h3><p>${esc(CONCORDS[k].text)}</p></figcaption></figure>`;
/** On a card's own page: who it turned out to know. */
export const knows = (S, id) => (S.concords.includes(hatch(id).born) ? `<button class="knows" data-do="bond:${hatch(id).born}"><img src="${art(hatch(id).born)}" alt=""><span><small>Knows both its parents: beside either, +1 each</small><b>Born of ${esc(CONCORDS[hatch(id).born].name)}</b></span></button>` : '') + Object.keys(CONCORDS).filter(k => S.concords.includes(k) && CONCORDS[k].pair.includes(id)).map(k => `<button class="knows" data-do="bond:${k}"><img src="${art(k)}" alt=""><span><small>Knows ${esc(low(CONCORDS[k].pair.find(x => x !== id)))}</small><b>${esc(CONCORDS[k].name)}</b></span></button>`).join('');
/** The codex's page of pairs. */
export function bondPage(S) {
  const got = Object.keys(CONCORDS).filter(k => S.concords.includes(k)), near = unmet(S), left = Object.keys(CONCORDS).length - got.length - near.length;
  return `<p class="dim">Some pairs share a history. Bring the two together under one owner, side by side, and both gain +1. The clues are in what the cards say about themselves, and in what people say about them.</p>
    ${got.length ? `<div class="bonds">${got.map(k => `<button class="bond" data-do="bond:${k}"><img src="${art(k)}" alt=""><span><b>${esc(CONCORDS[k].name)}</b>${esc(CONCORDS[k].text)}<small>${esc(names(k))}</small></span></button>`).join('')}</div>` : ''}
    ${near.length ? `<h2>Yours, and not yet introduced</h2><p class="dim">You own both cards of ${near.length === 1 ? 'this pair' : `each of these ${near.length} pairs`}. Nobody will say which they are.</p><div class="bonds">${near.map(k => `<div class="bond near"><img src="${art(k)}" alt=""><span>“${esc(CONCORDS[k].text)}”</span></div>`).join('')}</div>` : ''}
    ${left ? `<section class="drawer" style="border-image-source:url(${asset('table', 'hud-tray-p')})"><header><h2>${left} still to be found</h2></header><div class="pairs un">${backs(left)}</div></section>` : ''}`;
}
/** What came of it. */
const heirs = k => { const S = G.S, l = S.known.filter(c => isBred(c) && hatch(c).born === k), [a, b] = CONCORDS[k].pair; return l.length ? `<h3 class="heirs">What came of it</h3><div class="duo">${l.map(c => cardHTML(c, { el: 'button', attrs: `data-do="inspect:${c}"`, plain: true })).join('')}</div>` : S.owned.includes(a) && S.owned.includes(b) ? `<p class="heirs">Their child would know them both. <button class="btn sm" data-do="together:${k}">Take them to the nest</button></p>` : ''; };
on({ together(k) { const [a, b] = CONCORDS[k].pair; closeSheet(); G.pair = { a, b, dir: 'right', at: 'b' }; G.go('nest'); }, bond(k) { const c = CONCORDS[k]; if (!c || !G.S.concords.includes(k)) return; sheet(`<figure class="bondart"><img src="${art(k)}" alt="The painting of ${esc(names(k))}"><figcaption><h2>${esc(c.name)}</h2><p>${esc(c.text)}</p></figcaption></figure><div class="duo">${c.pair.map(x => cardHTML(x, { el: 'button', attrs: `data-do="inspect:${x}"`, plain: true })).join('')}</div>${heirs(k)}`, { wide: true, label: c.name }); } });

const LAST = 3000, HOLD = 2500;
/** The first time two of them meet at a table: each brings half of the picture, and the halves join. Resolves to the time to wait, 0 when there is nothing to show. */
export async function meeting(k) {
  const S = G.S, c = CONCORDS[k]; if (!c || !S.settings.motion || S.concords.includes(k) || !here('places', 'pair-' + k)) return 0;
  const o = document.createElement('div'), pace = S.settings.speed || 1, half = `<span><img src="${art(k)}" alt=""></span>`; o.className = 'meet'; o.setAttribute('aria-hidden', 'true'); o.style.cssText = `--dur:${LAST / pace}ms`; o.innerHTML = `<figure>${half}${half}<i></i><figcaption><b>${esc(c.name)}</b><em>${esc(c.text)}</em></figcaption></figure>`;
  await Promise.race([Promise.all([...o.querySelectorAll('img')].map(i => i.decode().catch(() => 0))), new Promise(r => setTimeout(r, 300))]); leave(); document.body.append(o); setTimeout(() => snd.play('concord'), 560 / pace); setTimeout(() => o.remove(), LAST / pace + 60); return HOLD;
}
