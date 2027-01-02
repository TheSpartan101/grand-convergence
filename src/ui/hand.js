// Five cards, wherever they are chosen: on the Hands page, or from the offer of a match without leaving it. Also what you already have, beside what you have won.
import { G, on, $, $$, esc, save, asset, cardHTML, caption, backHTML, sheet, toast } from './core.js';
import * as Gr from '../game/growth.js';
import { strongest, canSwap, ordered, weightOf, ORDERS } from '../game/pick.js';
import { CARDS, CARD, EVOLUTIONS } from '../data/cards.js';
import { PEOPLE } from '../data/world.js';
import { RARITIES, WEIGHT_LIMIT } from '../engine/constants.js';
import { hatch } from '../engine/breed.js';
import * as snd from './audio.js';
const EVOLVED = new Set(Object.values(EVOLUTIONS).flatMap(e => e.into));
const IDS = CARDS.map(c => c.id), hand = () => G.S.hands[G.S.active], spare = h => Gr.loadWeight({ ...h, cards: [] });
/** The tray, the scale and what is wrong, if anything. While a card waits to come in, the tray shows which ones could make way for it. */
export function trayHTML(h, cls = '') {
  const w = Gr.loadWeight(h), bad = Gr.handIssues(G.S, h), into = G.swapIn, may = into ? canSwap(h.cards, into, spare(h)) : [];
  return `<div class="tray ${cls} ${into ? 'swapping' : ''}" style="border-image-source:url(${asset('table', 'board-tray')})"><div class="five">${[0, 1, 2, 3, 4].map(i => { const c = h.cards[i]; return c ? cardHTML(c, { el: 'button', cls: into ? (may.includes(c) ? 'mayswap' : 'stays') : '', attrs: `data-do="handOut:${c}"` }) : `<div class="empty">${backHTML()}</div>`; }).join('')}</div></div>
    <div class="scale ${w > WEIGHT_LIMIT ? 'over' : ''}"><span class="pips" aria-hidden="true">${Array.from({ length: Math.max(w, WEIGHT_LIMIT) }, (_, i) => `<i class="${i < w ? 'on' : ''} ${i >= WEIGHT_LIMIT ? 'too' : ''}"></i>`).join('')}</span><b>Weight ${w} of ${WEIGHT_LIMIT}</b><span>${h.cards.length} of 5 cards</span></div><p class="gold" role="status">${into ? `Which one makes way for ${esc(hatch(into).name)}? <button class="btn alt sm" data-do="swapNo">None of them</button>` : bad[0] ? esc(bad[0]) : '&nbsp;'}</p>`;
}
/** Everything you own, to choose from. */
export function choiceHTML(h) {
  const S = G.S, w = Gr.loadWeight(h), by = G.handBy || 'place';
  return `<div class="chips sorts" role="group" aria-label="Order">${Object.entries(ORDERS).map(([k, t]) => `<button class="${k === by ? 'on' : ''}" aria-pressed="${k === by}" data-do="handBy:${k}">${t}</button>`).join('')}</div><div class="cards pick">${ordered(S.owned, by, IDS).map(id => { const inn = h.cards.includes(id), no = !inn && h.cards.length < 5 && w + weightOf(id) > WEIGHT_LIMIT, why = id === G.swapIn ? 'Coming in' : inn ? 'In hand' : no ? 'Too heavy' : ''; return `<div class="${inn ? 'inn' : no ? 'no' : ''}" ${why ? `data-why="${why}"` : ''}>${cardHTML(id, { el: 'button', later: true, attrs: `data-do="handIn:${id}" data-hold="${id}"` })}<div class="nm">${caption(id)}</div></div>`; }).join('')}</div>`;
}
/** Press and hold a card to read it. */
export const holds = inspect => $$('[data-hold]').forEach(b => { let t; if (b.tagName !== 'BUTTON') return; b.onpointerdown = () => (t = setTimeout(() => { b.dataset.held = 1; G.held = b.dataset.hold; }, 450)); b.onpointerup = b.onpointerleave = () => clearTimeout(t); b.oncontextmenu = e => { e.preventDefault(); document.querySelector('.ov .pick') || document.querySelector('.ov') || (G.held = null); inspect(b.dataset.hold); }; });
/** Your hands as they look, to tap. Each says so if it cannot be played. */
export const decksHTML = road => { const S = G.S; return S.hands.length < 2 ? '' : `<div class="decks" role="group" aria-label="Choose a hand">${S.hands.map((h, i) => { const bad = Gr.handIssues(S, road ? h : { ...h, keep: null }).length, on = i === S.active; return `<button class="${on ? 'on' : ''}" aria-pressed="${on}" data-do="deck:${i}"><b>${esc(h.name)}</b><span class="thumbs">${h.cards.map(c => cardHTML(c, { el: 'span', plain: true })).join('')}</span><small>${bad ? (h.cards.length < 5 ? `${h.cards.length} of 5 cards` : 'Not ready') : `Weight ${Gr.loadWeight(road ? h : { cards: h.cards })} of ${WEIGHT_LIMIT}`}</small></button>`; }).join('')}</div>`; };
const inner = () => { const h = hand(); return `<div class="toptray">${trayHTML(h, 'slim')}<div class="row"><button class="btn hot" data-do="handDone">Done</button><button class="btn alt sm" data-do="autoHand">My strongest five</button></div></div><h2>Your cards</h2><p class="dim">Once the cards are dealt, these five are fixed. Tap a card to put it in, or press and hold to read it.</p>${choiceHTML(h)}`; };
export const picking = () => !!$('.picker');
export function redraw(inspect) { const s = $('.ov:not(.under) .sheet'), y = s.scrollTop; $('.picker').innerHTML = inner(); s.scrollTop = y; holds(inspect); }
const set = f => G.setHand(f);
on({
  toHands() { G.swapIn = null; sheet(`<div class="picker">${inner()}</div>`, { wide: true, hold: true, label: 'Change your hand' }); holds(G.inspect); },
  handDone() { G.swapIn = null; G.reask(); }, deck(i) { G.S.active = +i; save(); snd.play('pick'); G.reask(); }, handBy: k => { G.handBy = k; set(() => {}); }, swapNo: () => { G.swapIn = null; set(() => {}); },
  strong5() { const h = hand(); h.cards = strongest(G.S.owned, WEIGHT_LIMIT - spare(h)); save(); snd.play('pick'); G.reask(); },
  autoHand: () => { G.swapIn = null; set(h => (h.cards = strongest(G.S.owned, WEIGHT_LIMIT - spare(h)))); },
  handOut(id) { const into = G.swapIn; if (!into) return set(h => (h.cards = h.cards.filter(c => c !== id))); if (!canSwap(hand().cards, into, spare(hand())).includes(id)) return toast(`Still too heavy without ${hatch(id).name}.`); G.swapIn = null; snd.play('pick'); set(h => (h.cards = h.cards.map(c => (c === id ? into : c)))); },
  handIn(id) {
    if (G.held === id) { G.held = null; return G.inspect(id); } const h = hand(); if (h.cards.includes(id)) { G.swapIn = null; return set(x => (x.cards = x.cards.filter(c => c !== id))); } if (G.swapIn === id) { G.swapIn = null; return set(() => {}); }
    if (h.cards.length < 5 && Gr.loadWeight(h) + weightOf(id) <= WEIGHT_LIMIT) { G.swapIn = null; return set(x => x.cards.push(id)); }
    if (!canSwap(h.cards, id, spare(h)).length) return toast('Too heavy for this hand, whichever one you take out.'); G.swapIn = id; set(() => {}); if (!picking()) $('.tray').scrollIntoView({ block: 'center' });
  },
  mine(_, t) { const box = $('#mine'), open = box.hidden; box.hidden = !open; t.setAttribute('aria-expanded', open); t.textContent = open ? 'Hide my cards' : mineText(); if (open && !box.innerHTML) box.innerHTML = `<div class="cards pick tiny">${ordered(G.S.owned, 'strong', IDS).map(id => `<div>${cardHTML(id, { el: 'button', later: true, plain: true, attrs: `data-do="inspectAny:${id}"` })}<div class="nm">${caption(id)}</div></div>`).join('')}</div>`; },
});
const mineText = () => `See all my cards (${G.S.owned.length})`, kind = id => `${RARITIES[CARD[id].rarity].name}, weight ${weightOf(id)}`;
/** What they lay in front of you: every card marked as new to you, the rest of their hand and why it is not on offer, and a look at what you have. */
export function prizeHTML(m, r) {
  const rest = [...new Set(m.cfg.hands[1])].filter(c => !r.spoils.includes(c)), had = rest.filter(c => G.S.owned.includes(c)), name = esc(PEOPLE[m.npc].name);
  const others = rest.length ? `<div class="besides"><h4>The rest of their hand</h4><div class="cards pick tiny">${rest.map(c => `<div>${cardHTML(c, { el: 'button', plain: true, attrs: `data-do="inspectAny:${c}"` })}<div class="nm">${esc(hatch(c).name)}<small>${had.includes(c) ? 'Already yours' : EVOLVED.has(c) ? 'Has to be grown' : 'Not for keeps'}</small></div></div>`).join('')}</div></div>` : '';
  if (!r.spoils.length) return had.length ? `<p class="mid dim">${name} has nothing to give you: ${had.length === rest.length ? 'you have all their cards already' : 'you have what they could give already'}.</p>` : '';
  return `<div class="offered"><h3>Choose one to keep</h3><p>${name} slides their hand across the table. <b class="gold">${r.spoils.length > 1 ? 'You don’t have any of these yet.' : 'You don’t have this one yet.'}</b></p></div><div class="tray offer n${r.spoils.length}" style="border-image-source:url(${asset('table', 'board-tray')})">${r.spoils.map(c => `<div class="newone">${cardHTML(c, { el: 'button', attrs: `data-do="spoil:${c}"` })}<div class="nm">${esc(CARD[c].name)}<small>${kind(c)}</small></div><button class="btn alt sm" data-do="inspectAny:${c}" aria-label="Look closer at ${esc(CARD[c].name)}">Look closer</button></div>`).join('')}</div>${others}<p class="mid"><button class="btn alt sm" data-do="mine" aria-expanded="false" aria-controls="mine">${mineText()}</button></p><div id="mine" hidden></div>`;
}
