// The windows where you have to make up your mind: the dial on a door, the fork a card comes to, a swap, a bed for the night, a question, and the one thing each region asks of you.
// Only how they look and what can be pressed. What pressing does is settled where the window was opened from.
import { G, $, esc, asset, land, papered, cardHTML } from './core.js';
import { faceHTML } from './faces.js';
import { CARD } from '../data/cards.js';

/** A painting across the top of a window, with its name at the foot of it. */
export const view = (pic, name, more = '', cls = '', who = '') => `<header class="view ${cls}" style="background-image:linear-gradient(#1c0f2200 42%,#1c0f2266 62%,#2b1a33f2 96%),url(${pic})">${who}<div><h2>${esc(name)}</h2>${more}</div></header>`;

/** The dial in the red door. Its nine numbers are buttons, and the hand goes to whichever one you are thinking of. */
const turn = n => (n - 1) * 40;
export const dialHTML = act => `<figure class="dialface"><img src="${asset('table', 'plate-dial')}" alt="A brass dial as wide as your arm, set in a red door. Above it is a spyhole, with somebody’s eye at it."><img class="tell" src="${asset('table', 'sheet-hand')}" alt="">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => { const a = turn(n) * Math.PI / 180; return `<button data-do="${act}:${n}" data-turn="${turn(n)}" aria-label="Turn it to ${n}" style="left:${(50 + 27.7 * Math.sin(a)).toFixed(2)}%;top:${((182 - 83 * Math.cos(a)) / 3.6).toFixed(2)}%">${n}</button>`; }).join('')}</figure>`;
export function watchDial(f = $('.dialface')) { const to = e => { const b = e.target.closest?.('button'); if (b) f.style.setProperty('--turn', b.dataset.turn + 'deg'); }; for (const e of ['pointerover', 'focusin']) f.addEventListener(e, to); }
/** The hand goes round and settles before anyone says what came of it. */
export async function turned(n, f = $('.dialface')) {
  if (!f || f.inert) return !f; f.inert = true; f.classList.add('set'); f.style.setProperty('--turn', turn(n) + 'deg');
  if (G.S.settings.motion && !matchMedia('(prefers-reduced-motion:reduce)').matches) await new Promise(r => setTimeout(r, 620)); return true;
}

/** Two roads, and the card that has come to where they part. */
export const forkedHTML = (id, e) => `${view(asset('places', 'fork'), `${CARD[id].name} is ready to change`, '', 'lofty')}<p class="asked">${esc(e.prompt)}</p>
  <div class="tworoads">${e.into.map((x, i) => `<section>${cardHTML(x, { plain: true })}<h3>${esc(CARD[x].name)}</h3><button class="btn" data-do="evolve:${x}">${esc(e.paths[i])}</button></section>`).join(`<figure>${cardHTML(id, { plain: true })}<figcaption>You keep ${esc(CARD[id].name)} either way.</figcaption></figure>`)}</div>
  <p class="dim">Neither path is stronger. The choice is for keeps, though much later there may be a way to walk the other road.</p><div class="row"><button class="btn alt" data-do="evolveLater">Not yet</button></div>`;

/** One of yours for one of theirs, both on the cloth. */
export const swapHTML = (id, F, t, hold, has, lost) => `${view(land(hold), `Trade with ${F.name}`, '', 'met', faceHTML(id))}
  <div class="barter" ${papered('hud-tray-p')}>${[[t.give, 'You give', has], [t.get, 'You get', true]].map(([c, n, ok]) => `<section class="${ok ? '' : 'wanted'}"><h3>${n}</h3>${cardHTML(c, { el: 'button', attrs: `data-do="inspectAny:${c}"`, plain: true })}<b>${esc(CARD[c].name)}</b></section>`).join('<i aria-hidden="true"></i>')}</div><p>${esc(lost)}</p>`;

/** The one thing a region asks of you. Whoever wants it done is standing by it. */
export const waysHTML = (C, hold) => `${view(asset('places', hold), C.ask, '<p>There is no wrong answer, and no going back on it.</p>')}
  <div class="ways">${Object.entries(C.ways).map(([k, w]) => `<section class="onpaper" ${papered('hud-note')}>${w.by ? faceHTML(w.by) : ''}<h3>${esc(w.act)}</h3><p>${esc(w.means)}</p><button class="btn hot" data-do="decide:${hold}.${k}">${esc(w.act)}</button></section>`).join('')}</div>`;

/** The same street, at the hour you mean to go out into it. */
const HOURS = { 7.5: ['dawn', 'Sleep until morning', 'There will be tea'], 19.4: ['lamps', 'Sit up until the lamps are lit', 'There is a good chair for it'], 23.5: ['dead', 'Wait for the dead of night', 'Some things only come out then'] };
export const hoursHTML = (hold, list) => `<div class="hours">${list.map(h => { const [c, t, s] = HOURS[h]; return `<button class="${c}" data-do="restTo:${h}"><img src="${asset('places', hold)}" alt=""><span><b>${t}</b><small>${s}</small></span></button>`; }).join('')}</div>`;
export const REST = Object.keys(HOURS).map(Number).sort((a, b) => a - b);

/** Something in front of you, and what you could do about it. */
export const askedHTML = (hold, name, ask, l) => `${view(asset('places', hold), name)}<section class="asking onpaper" ${papered('hud-note')}><p>${esc(ask)}</p><div class="row">${l.map(([t, act]) => `<button class="btn" data-do="${act}">${esc(t)}</button>`).join('')}</div></section>`;

/** A clock with a kind face, no hands, and nine numbers to press. It watches whichever one you are thinking of. */
export const clockHTML = (hold, s, act) => `${view(asset('places', hold), s.name, `<p>${esc(s.answer.ask)}</p>`)}<div class="tallclock"><svg viewBox="-100 -100 200 200" aria-hidden="true"><defs><radialGradient id="ivory" cx=".4" cy=".3"><stop offset="0" stop-color="#fffbe9"/><stop offset=".7" stop-color="#f1dfb0"/><stop offset="1" stop-color="#c99f57"/></radialGradient><linearGradient id="brass" x2="1" y2="1"><stop offset="0" stop-color="#ffe69a"/><stop offset=".5" stop-color="#b9782a"/><stop offset="1" stop-color="#6c3c14"/></linearGradient></defs>
  <circle r="98" fill="url(#brass)" stroke="#2a1420" stroke-width="2.5"/><circle r="88" fill="url(#ivory)" stroke="#5a3312" stroke-width="2"/>${Array.from({ length: 36 }, (_, i) => `<path d="M0 -87v${i % 4 ? 4 : 8}" stroke="#6b3c1a" stroke-width="${i % 4 ? 1 : 2.4}" transform="rotate(${i * 10})"/>`).join('')}
  <circle r="42" fill="none" stroke="#b9782a" stroke-width="1.2" stroke-dasharray="2 4"/>${[-17, 17].map(x => `<ellipse cx="${x}" cy="-9" rx="10" ry="11.5" fill="#fff" stroke="#3a1c10" stroke-width="2"/><g class="eye"><circle cx="${x}" cy="-8" r="5.4" fill="#2f5f74"/><circle cx="${x}" cy="-8" r="2.8" fill="#1a0d08"/><circle cx="${x - 1.8}" cy="-10" r="1.5" fill="#fff"/></g><path d="M${x - 10} ${-24}q10 -6 20 0" fill="none" stroke="#3a1c10" stroke-width="2.6" stroke-linecap="round"/>`).join('')}<path d="M-4 3q4 5 8 0" fill="none" stroke="#8a4a20" stroke-width="2.2" stroke-linecap="round"/><path d="M-16 14q16 15 32 0" fill="none" stroke="#3a1c10" stroke-width="2.8" stroke-linecap="round"/><circle cx="-27" cy="9" r="6" fill="#e58a5c" opacity=".4"/><circle cx="27" cy="9" r="6" fill="#e58a5c" opacity=".4"/></svg>
  ${s.answer.options.map((t, i) => { const a = (i * 40 * Math.PI) / 180, x = Math.sin(a), y = -Math.cos(a); return `<button data-do="${act(i)}" data-look="${(x * 4).toFixed(1)},${(y * 4).toFixed(1)}" style="left:${(50 + 33 * x).toFixed(2)}%;top:${(50 + 33 * y).toFixed(2)}%">${esc(t)}</button>`; }).join('')}</div>`;
for (const e of ['pointerover', 'focusin']) document.addEventListener(e, ev => { const b = ev.target.closest?.('.tallclock button'); if (b) { const [x, y] = b.dataset.look.split(','); b.parentNode.style.setProperty('--lx', x + 'px'); b.parentNode.style.setProperty('--ly', y + 'px'); } });
