// The pieces of the Book of Kin that other pages show: its cover, the door to it, and what was written tonight.
import { G, esc, asset, sealPic } from './core.js';
import * as K from '../game/kin.js';
import { unlocked } from '../game/steps.js';
import { CARD } from '../data/cards.js';
export const num = n => n.toLocaleString('en-GB');
/** The nine seals, in few letters. */
export const SHORT = ['10', '100', '1,000', '10,000', '100,000', '1 million', '10 million', '100 million', 'Everyone'];
export const cover = inner => `<header class="sign kinpic kincover" style="--pic:url(${asset('table', 'room-book')})"><div><h1>The Book of Kin</h1>${inner}</div></header>`;
/** On the page after a match: who wrote, and how many. After an evening with the book this is the prize, and is shown in full. After any other match it is a strip near the foot of the page. */
const sealed = r => (r.sealed?.length ? `<p class="newseals">${r.sealed.map(k => `<span>${sealPic('kin')}<b>${SHORT[k - 1]}</b></span>`).join('')}<em>${r.sealed.length > 1 ? 'New seals on the book' : 'A new seal on the book'}. +${num(r.sealed.reduce((n, k) => n + 30 * k, 0))} shards.</em></p>` : '');
const sum = r => r.wrote.reduce((n, w) => n + w.n, 0);
export const wroteHTML = (r, now) => (r.wrote?.length ? `<section class="wrote"><h2>Written tonight: <b class="count" data-to="${sum(r)}">${num(sum(r))}</b></h2><div>${r.wrote.map(w => `<figure><img src="${asset('cards', w.a)}" alt=""><figcaption>${esc(CARD[w.a].name)}<small>+${num(w.n)}</small></figcaption></figure>`).join('')}</div>${sealed(r)}<p class="dim">The Book of Kin has ${num(now)} of ${num(K.TOTAL)}.</p></section>` : '');
export const wroteStrip = (r, now) => (r.wrote?.length ? `<section class="wrote strip"><div>${r.wrote.map(w => `<img src="${asset('cards', w.a)}" alt="${esc(CARD[w.a].name)}">`).join('')}</div><p><b>+${num(sum(r))}</b> in the Book of Kin, which has ${num(now)}.</p>${sealed(r)}</section>` : '');
/** Run a number up to what it is now, quickly at first. Nothing moves if the player has asked for stillness. */
export function countUp(e, from = 0) {
  if (!e) return; const to = +e.dataset.to, ms = 1100, t0 = performance.now(); if (!G.S.settings.motion || from >= to) { e.textContent = num(to); return; }
  const step = t => { if (!e.isConnected) return; const k = Math.min(1, (t - t0) / ms), q = 1 - (1 - k) ** 4; e.textContent = num(k === 1 ? to : Math.round(from + (to - from) * q)); if (k < 1) requestAnimationFrame(step); }; e.textContent = num(from); requestAnimationFrame(step);
}
/** On the collection page: the way in. */
export const kinDoor = () => { const S = G.S, n = K.written(S); return unlocked(S, 'book') ? `<button class="sign kinpic kindoor" data-do="go:book" style="--pic:url(${asset('table', 'room-book')})"><div><h2>The Book of Kin</h2><p>${num(n)} of the ${num(K.TOTAL)} cards there could ever be.</p></div></button>` : ''; };
