// A card's own page, below its name: where it sits best, what it has learnt and done, what it can wear, and where there is another.
import { G, on, esc, asset, papered, land, save, cardHTML, nameField, setInspectExtra, inspect, faceOf } from './core.js';
import { faceHTML } from './faces.js';
import { isBred } from '../engine/breed.js';
import { HOLDS } from '../data/world.js';
import { CARD } from '../data/cards.js';
import * as P from '../game/progress.js';
import * as Gr from '../game/growth.js';
import { homeOf, sendProblem } from '../game/home.js';
import { deedsOf } from '../game/life.js';
import { numbers, next } from '../game/rank.js';
import { area } from './encounters.js';
import { knows } from './bonds.js';
import { family } from './family.js';
import { rankHTML } from './ranks.js';
import * as snd from './audio.js';

const lines = (l, cls) => `<ul class="${cls}">${l.map(x => `<li>${x}</li>`).join('')}</ul>`;
/** Its best corner on a small painted board. Only the two edges that look inwards have anything to do there, so only those are shown. */
const seatHTML = (id, v) => {
  const a = P.analyse(id, v), home = Object.keys(HOLDS).find(h => HOLDS[h].faction === CARD[id].faction && HOLDS[h].faction !== 'none') || 'title';
  return `<section class="bestseat"><figure class="laid" aria-hidden="true" style="background-image:url(${asset('table', 'board-' + home)})"><img src="${asset('cards', id)}" ${isBred(id) ? `data-bred="${id}"` : ''} alt="" style="${area(a.seat)}">${a.inward.map(([d, n]) => `<span class="d${d}" style="${area(a.seat + [-3, 1, 3, -1][d])}"><u>${n}</u></span>`).join('')}</figure><div><h3>Strengths</h3>${lines(a.strong, 'pros')}<h3>Weaknesses</h3>${lines(a.weak, 'cons')}</div></section>`;
};
/** Who has one, and where: a face if it is somebody's, and the place if it is not. */
const pictured = ([kind, id]) => (kind === 'who' ? faceHTML(id ? faceOf(id) : 'stranger') : `<img src="${kind === 'card' ? asset('cards', id) : land(id)}" alt="">`);
const leadsHTML = (id, title) => { const l = P.sources(id); return `<section class="leads"><h3>${title}</h3><ul>${l.map(s => `<li>${pictured(s.pic)}<span><b>${esc(s.name)}</b>${s.sub ? `<small>${esc(s.sub)}</small>` : ''}</span></li>`).join('')}</ul></section>`; };
const lifeHTML = id => {
  const q = G.S.stats[id], l = deedsOf(G.S, id), n = (k, t) => `<div><dt>${t}</dt><dd>${k}</dd></div>`;
  return `<section class="jotted onpaper" ${papered('hud-note')}>${nameField(id, 'insp')}${q ? `<dl class="served">${n(q.p, 'Played')}${n(q.w, 'Won')}${n(q.c, 'Captured with its own edges')}</dl>` : ''}${l.length ? `<h3>What it has done</h3><ul>${l.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : q?.p ? '' : '<p>Nothing to its name yet. Take it to a table.</p>'}</section>`;
};
/** Everything it could be printed in, tried on it. What is not earned yet is there to be seen, and says how. */
const looksHTML = id => {
  const S = G.S, now = S.finish[id] || 'plain', won = S.stats[id]?.w || 0;
  return `<section class="wardrobe"><h3>What it wears</h3><div>${Object.entries(P.FINISHES).map(([k, v]) => { const ok = P.finishOpen(S, id, k); return `<button class="${now === k ? 'on' : ''}" aria-pressed="${now === k}" ${ok ? '' : 'disabled'} data-do="finish:${id}:${k}"><span aria-hidden="true">${cardHTML(id, { plain: true, rank: 1, cls: 'fin-' + k })}</span><b>${v.name}</b><small>${ok ? (now === k ? 'Wearing it' : 'Yours') : v.cup ? 'Win the Cup with it' : v.wet ? 'Beat your reflection with it' : `Win ${v.wins - won} more with it`}</small></button>`; }).join('')}</div></section>`;
};
const forkHTML = (id, e) => {
  const S = G.S, other = e.chosen && e.into.find(x => x !== e.chosen);
  return `<section class="fork"><h3>Two paths</h3><div>${e.into.map(x => `<figure class="${e.chosen && x !== e.chosen ? 'untaken' : ''}">${cardHTML(x, { lock: !S.known.includes(x), plain: true })}</figure>`).join('')}<div>${e.chosen ? `<p>You chose ${esc(CARD[e.chosen].name)}.</p>${S.owned.includes(other) ? '' : S.turned.length >= 8 || Gr.habit(S, 'second') ? `<button class="btn sm" data-do="road:${id}" ${S.shards < P.OTHER_ROAD ? 'disabled' : ''}>Walk the other road, ${P.OTHER_ROAD} shards</button>` : ''}` : `<p>${esc(e.ask)}: ${e.have} of ${e.need}</p><div class="meter"><i style="width:${(100 * e.have) / e.need}%"></i></div>${e.ready ? `<button class="btn sm" data-do="evoOpen:${id}">Choose its path</button>` : ''}`}</div></div></section>`;
};
setInspectExtra((id, hidden) => {
  if (hidden) return leadsHTML(id, 'Where to look');
  const S = G.S, own = S.owned.includes(id), e = P.evolution(S, id), home = homeOf(S, id), no = own && sendProblem(S, id), rank = own ? rankHTML(id) : '', grows = own && next(S, id);
  return `${home ? `<p class="gold"><b>Lives in ${esc(HOLDS[home.hold].name)}.</b> Visit it there. Win a match against it and it comes back with you.</p>` : ''}${grows ? rank : ''}${seatHTML(id, own ? numbers(S, id) : undefined)}${grows ? '' : rank}${own || home ? lifeHTML(id) : ''}${knows(S, id)}${own ? looksHTML(id) : ''}${e && own ? forkHTML(id, e) : ''}${isBred(id) ? family(id, own) : leadsHTML(id, own || home ? 'Where there is another' : 'Where to find it')}
  ${own ? `<p class="row"><button class="btn alt sm" data-do="homeFor:${id}" ${no ? 'disabled' : ''}>Find it a home</button><span class="dim small">${no ? esc(no) : 'It would leave your hands and live in a region you know.'}</span></p>${isBred(id) ? '' : `<p><button class="btn alt sm" data-do="pairWith:${id}">Breed this card</button></p>`}` : ''}`;
});
on({
  finish(a) { const [id, f] = a.split(':'); if (!P.finishOpen(G.S, id, f)) return; G.S.finish[id] = f; save(); inspect(id); G.refresh?.(); },
  road(id) { if (P.takeOtherRoad(G.S, id)) { save(); snd.play('concord'); inspect(id); G.refresh?.(); } },
});
