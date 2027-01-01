// The pieces of the Book of Kin that other pages show: its cover, the door to it, and what was written tonight.
import { G, esc, asset, sealPic } from './core.js';
import * as K from '../game/kin.js';
import { unlocked } from '../game/steps.js';
import { CARD } from '../data/cards.js';
export const num = n => n.toLocaleString('en-GB');
/** The nine seals, in few letters. */
export const SHORT = ['10', '100', '1,000', '10,000', '100,000', '1 million', '10 million', '100 million', 'Everyone'];
export const cover = inner => `<header class="sign kincover" style="background-image:linear-gradient(90deg,#1c0f22f2 26%,#1c0f2299 58%,#1c0f2210),url(${asset('table', 'room-book')})"><div><h1>The Book of Kin</h1>${inner}</div></header>`;
/** On the page after a match: who wrote, and how many. */
export const wroteHTML = (r, before) => (r.wrote?.length ? `<section class="wrote"><h2>Written tonight: <b class="count" data-to="${r.wrote.reduce((n, w) => n + w.n, 0)}">${num(r.wrote.reduce((n, w) => n + w.n, 0))}</b></h2><div>${r.wrote.map(w => `<figure><img src="${asset('cards', w.a)}" alt=""><figcaption>${esc(CARD[w.a].name)}<small>+${num(w.n)}</small></figcaption></figure>`).join('')}</div>${r.sealed?.length ? `<p class="newseals">${r.sealed.map(k => `<span>${sealPic('kin')}<b>${SHORT[k - 1]}</b></span>`).join('')}<em>${r.sealed.length > 1 ? 'New seals on the book' : 'A new seal on the book'}. +${num(r.sealed.reduce((n, k) => n + 30 * k, 0))} shards.</em></p>` : ''}<p class="dim">The Book of Kin has ${num(before)} of ${num(K.TOTAL)}. ${r.kind === 'book' ? '' : 'You will find it with your cards.'}</p></section>` : '');
/** Run a number up to what it is now, quickly at first. Nothing moves if the player has asked for stillness. */
export function countUp(e, from = 0) {
  if (!e) return; const to = +e.dataset.to, ms = 1100, t0 = performance.now(); if (!G.S.settings.motion || from >= to) { e.textContent = num(to); return; }
  const step = t => { if (!e.isConnected) return; const k = Math.min(1, (t - t0) / ms), q = 1 - (1 - k) ** 4; e.textContent = num(k === 1 ? to : Math.round(from + (to - from) * q)); if (k < 1) requestAnimationFrame(step); }; e.textContent = num(from); requestAnimationFrame(step);
}
/** On the collection page: the way in. */
export const kinDoor = () => { const S = G.S, n = K.written(S); return unlocked(S, 'book') ? `<button class="sign kindoor" data-do="go:book" style="background-image:linear-gradient(90deg,#1c0f22f0 24%,#1c0f2288 56%,#1c0f2200),url(${asset('table', 'room-book')})"><div><h2>The Book of Kin</h2><p>${num(n)} of the ${num(K.TOTAL)} cards there could ever be.</p></div></button>` : ''; };
