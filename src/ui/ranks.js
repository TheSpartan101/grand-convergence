// How a card's ranks look, and where its owner chooses what each one brings.
import { G, $, on, esc, asset, papered, save, inspect, toast, cardHTML } from './core.js';
import { hatch } from '../engine/breed.js';
import { called } from '../game/life.js';
import * as K from '../game/rank.js';
import * as P from '../game/progress.js';
import * as snd from './audio.js';
import { raise } from './reveal.js';

const cap = t => t[0].toUpperCase() + t.slice(1), knots = (at, got) => `<span class="knots" aria-hidden="true">${Array.from({ length: 5 }, (_, i) => `<i class="${i < at ? 'on' : i < got ? 'due' : ''}"></i>`).join('')}</span>`;
/** The part of a card's own page about its ranks. */
export function rankHTML(id) {
  const S = G.S, at = K.settled(S, id), got = K.earned(S, id), has = K.learnt(S, id), goal = got < K.TOP ? K.needs(id, got + 1) : 0, what = K.next(S, id), v = K.numbers(S, id), from = G.growing?.id === id ? G.growing.from : null;
  const edge = (d, on, to, go) => `<button class="g${d}" data-do="${go}" ${on ? '' : 'disabled'} aria-label="${cap(K.EDGES[d])}, ${v[d]}${on ? ' becomes ' + to : ''}"><b>${v[d]}</b>${on ? `<i>${to}</i>` : ''}</button>`;
  const pick = !what ? '' : `<div class="growing"><div class="rose4"><img src="${asset('cards', id)}" ${hatch(id).bred ? `data-bred="${id}"` : ''} alt="">${[0, 1, 2, 3].map(d => (what === 'plus' ? edge(d, v[d] < 9, v[d] + 1, `grow:${id}:${K.plus(d)}`) : from === null ? edge(d, v[d] > 1, v[d] - 1, `growFrom:${id}:${d}`) : d === from ? `<button class="g${d} from" data-do="growFrom:${id}:-1" aria-label="${cap(K.EDGES[d])}, the point comes from here. Press to choose another"><b>${v[d]}</b><i>${v[d] - 1}</i></button>` : edge(d, v[d] < 9, v[d] + 1, `grow:${id}:${K.move(from, d)}`))).join('')}</div>
    <p><b>Ready for rank ${at + 1}.</b> ${what === 'plus' ? 'Choose an edge to raise by one.' : from === null ? 'Move a point. Which edge can spare it?' : `From the ${K.EDGES[from]}. Which edge should have it?`}</p></div>`;
  return `<section class="rank" ${papered('hud-tray-p')}><h3>Rank ${at}${got > at ? `, and ready for ${got}` : ` of ${K.TOP}`} ${knots(at, got)}</h3>${pick}${goal ? `<div class="meter" role="img" aria-label="${has} of ${goal} towards rank ${got + 1}"><i style="width:${100 * Math.min(1, has / goal)}%"></i></div><p class="small dim">${has} of ${goal} towards rank ${got + 1}. One for a match, two more for winning it, and one for each capture with its own edges.</p>` : at < got ? '' : '<p class="small dim">It has nothing left to learn.</p>'}${at > 1 ? `<p><button class="btn alt sm" data-do="regrow:${id}" ${S.shards < K.REGROW ? 'disabled' : ''}>Choose again, ${K.REGROW} shards</button></p>` : ''}</section>`;
}
/** Said on the page a match ends on. */
export const roseHTML = l => (l?.length ? l.map(id => `<div class="risers rose lit-${hatch(id).rarity}"><div class="stagebox"><div class="burst"></div><div class="babe">${cardHTML(id)}</div></div><div><h3>${esc(called(G.S, id))} has earned rank ${K.earned(G.S, id)}</h3>${knots(K.settled(G.S, id), K.earned(G.S, id))}<p>You choose what that brings.</p><button class="btn hot sm" data-do="inspect:${id}">Choose now</button></div></div>`).join('') : '');
/** What each of your cards took from the match: what it gained, and how far that brings it towards its next rank. */
export function learnHTML(l) {
  if (!l?.length) return ''; const S = G.S;
  return `<section class="lessons"><h2>What they learnt</h2><div>${l.map(([id, n]) => { const r = K.earned(S, id), has = K.learnt(S, id), lo = K.needs(id, r), hi = r < K.TOP ? K.needs(id, r + 1) : 0, at = x => (hi ? Math.max(0, Math.min(100, (100 * (x - lo)) / (hi - lo))) : 100); return `<button class="${has - n < lo ? 'up' : ''}" data-do="inspect:${id}" aria-label="${esc(called(S, id))} learnt ${n}. Rank ${r}${hi ? `, ${has} of ${hi} towards the next` : ', nothing left to learn'}">${cardHTML(id)}<b>+${n}</b><span class="learn"><i style="width:${at(has)}%"></i><u style="width:${at(has - n)}%"></u></span><small>Rank ${r}</small></button>`; }).join('')}</div></section>`;
}
/** Across the top of the collection: everybody who is waiting. */
export const readyHTML = S => { const l = K.ready(S); return l.length ? `<section class="risers"><h2>Ready to grow</h2><div class="chips">${l.map(id => `<button data-do="inspect:${id}">${esc(called(S, id))}, rank ${K.earned(S, id)}</button>`).join('')}</div></section>` : ''; };
on({
  growFrom(a) { const [id, d] = a.split(':'); G.growing = +d < 0 ? null : { id, from: +d }; inspect(id); },
  grow(a) { const [id, n] = a.split(':'), was = K.numbers(G.S, id); if (!K.grow(G.S, id, +n)) return; G.growing = null; const got = P.sweepAch(G.S); save(); const top = K.settled(G.S, id) === K.TOP; snd.play(top ? 'concord' : 'boost'); inspect(id); G.refresh?.(); raise($('.ov:not(.under) .insp .card'), id, K.numbers(G.S, id).map((v, d) => v - was[d]), top ? 'Master' : ''); if (!top) return; const say = `${called(G.S, id)} is a master.${got.length ? ' Achievement: Nothing left to teach it' : ''}`; if (G.S.settings.motion) setTimeout(() => toast(say), 2600); else toast(say); }, // the stamp comes down first
  regrow(id) { if (!K.regrow(G.S, id)) return; G.growing = null; save(); snd.play('hush'); inspect(id); G.refresh?.(); },
});
