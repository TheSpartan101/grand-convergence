// The nest: choosing a pair, turning them until their edges agree, and hatching what comes of it.
import { asset, backHTML, G, $, on, esc, cardHTML, caption, nameField, sheet, closeSheet, save, toast, inspect, wait, medalsWon } from './core.js';
import { register, bar, app } from './screens.js';
import { announce } from './encounters.js';
import * as snd from './audio.js';
import { bondWon } from './bonds.js';
import { hatch, isBred, parents, generation, cross, childId, canPair, GENERATIONS } from '../engine/breed.js';
import * as N from '../game/nest.js';
import * as P from '../game/progress.js';
import { called } from '../game/life.js';
import { CARDS } from '../data/cards.js';
import { ABILITIES, RARITIES } from '../engine/constants.js';
import { painted } from './chimera.js';

const Q = () => (G.pair ??= { a: null, b: null, dir: 'right', at: 'a' }), TURN = ['right', 'below', 'left', 'above'];
const WHERE = { right: 'on the right', below: 'below', left: 'on the left', above: 'above' };
let n = 0;
const SHELL = 'M50 6C76 6 92 50 92 78A42 42 0 0 1 8 78C8 50 24 6 50 6Z', SEAM = { beside: ['M50 0L52.3 6.7L50.1 13.5L48.1 20L45 26L51.1 30.5L53.2 37.8L54.7 44.8L55 52L49.4 56.8L46.6 63.6L44.8 70.8L46 78L49.1 84.2L52.7 90.2L54.6 97L54 104L56.8 110.5L55.2 117.5L54.1 124.4L50 130', 'H110V0Z', 'M51.1 30.5L55.6 35.3L61.4 38.4L67.9 39.8L73.6 43.1M49.4 56.8L43.5 56.3L37.8 58.1L31.9 58.9L26.9 62.1M49.1 84.2L54.4 81.9L59.7 79.7L63.9 75.6L69.3 73.3M54 104L50.3 101.6L45.8 101.6L41.8 102.9L37.8 104.5'], under: ['M0 68L5.2 65.6L10.9 64.6L16 61.4L22 62L28.6 64.1L31.5 70.3L37.7 71.2L44 72L50.1 69L56.6 70.6L61.5 66.5L66 62L71.5 62L74.6 66.6L79.5 67.1L84 69L88.2 68.7L92.5 69L96.8 68.1L100 65', 'V130H0Z', 'M22 62L19.1 58.3L16.2 54.6L16.9 49.8L14.8 45.4M44 72L42.8 78.2L43.3 84.5L43.6 90.9L41.3 96.9M66 62L64.9 56.1L64.4 50.2L60.9 45.1L60.1 39M84 69L84.9 73.5L87.7 77.2L89.3 81.5L88.9 86'] };
/** An egg: the painted shells of both homes, joined along a gold seam the way the two cards were laid. It cracks as it warms. */
export function eggSVG(id, had, need) {
  const [a, b] = parents(id).map(p => asset('table', 'egg-' + hatch(p).faction)), k = 'e' + ++n, f = had / need, [line, rest, veins] = SEAM[id[1] === '1' ? 'beside' : 'under'], shell = (u, c) => `<image href="${u}" x="-5.56" y="-1.48" width="111.1" height="133.3" clip-path="url(#${k}${c})"/>`, crack = d => `<path d="${d}" fill="none" stroke="#1c0c16" stroke-width="3.4" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${f >= 1 ? '#fff3b0' : '#5c3444'}" stroke-width="1.3" stroke-linejoin="round"/>`;
  return `<svg viewBox="0 0 100 130" class="egg ${f >= 1 ? 'ready' : ''}" aria-hidden="true"><defs><clipPath id="${k}w"><path d="${SHELL}"/></clipPath><clipPath id="${k}h"><path d="${line}${rest}"/></clipPath></defs>${shell(a, 'w')}<g clip-path="url(#${k}w)">${shell(b, 'h')}${[['#3c1a0c', 5.4, 3.1], ['#e9ac30', 3.5, 1.7], ['#fff0b4', 0.9, 0.5]].map(([c, w, v], i) => `<g fill="none" stroke="${c}" stroke-linejoin="round" stroke-linecap="round" ${i > 1 ? 'transform="translate(-.6 -.6)"' : ''}><path d="${line}" stroke-width="${w}"/><path d="${veins}" stroke-width="${v}"/></g>`).join('')}${f >= 0.5 ? crack('M50 6L43 24 54 34 44 48M54 34L68 42') : ''}${f >= 1 ? crack('M44 48L52 60 40 74M68 42L64 58 78 66M52 60L66 76') : ''}</g><path d="${SHELL}" fill="none" stroke="#1c0c16" stroke-width="1.8"/></svg>`;
}
/** Something lying in the nest: the far half is drawn behind it, the near rim in front. */
const nested = (inner, cls = '') => `<div class="lair ${cls}"><img class="far" src="${asset('table', 'nest-back')}" alt="">${inner}<img class="near" src="${asset('table', 'nest-front')}" alt=""></div>`;
const nests = S => `<div class="nests">${[0, 1, 2].map(i => { const e = S.eggs[i]; if (!e) return `<div class="nestbox">${nested('', 'twigs')}<div class="hangtag bare"><p>An empty nest</p></div></div>`; const left = e.need - e.had, p = parents(e.id).map(x => called(S, x)); return `<div class="nestbox">${nested(eggSVG(e.id, e.had, e.need), 'twigs')}<div class="hangtag"><p class="small">${esc(p[0])} and ${esc(p[1])}</p>${left > 0 ? `<p><b>${left} more ${left === 1 ? 'match' : 'matches'}</b></p>` : `<button class="btn hot" data-do="hatch:${e.id}">Hatch it</button>`}</div></div>`; }).join('')}</div>`;
function pairing(S) {
  const q = Q(), slot = k => { const id = q[k]; return `<div class="pslot ${q.at === k ? 'on' : ''}">${id ? cardHTML(id, { el: 'button', attrs: `data-do="slot:${k}"`, plain: true }) : `<button class="empty" data-do="slot:${k}">${backHTML()}<span>Choose a card</span></button>`}</div>`; };
  if (!q.a || !q.b) return `${nested(`<div class="pair right">${slot('a')}${slot('b')}</div>`)}<p class="tell">${q.a || q.b ? 'Now choose the other one below.' : 'Choose any two of your cards below. You keep them both.'}</p>`;
  const x = canPair(q.a, q.b) && cross(childId(q.a, q.b, q.dir)), bad = N.layProblem(S, q.a, q.b, q.dir), t = N.tens(q.a, q.b), first = q.dir === 'left' || q.dir === 'above' ? ['b', 'a'] : ['a', 'b'];
  if (!x) return `${nested(`<div class="pair right">${slot('a')}${slot('b')}</div>`)}<p class="gold tell">${esc(bad)}</p>`; const c = x.card;
  return `<div class="brood"><div>${nested(`<div class="pair ${q.dir === 'left' || q.dir === 'right' ? 'right' : 'below'}">${slot(first[0])}${slot(first[1])}<b class="join ${x.ten ? 'ten' : ''}">${x.near[0]} + ${x.near[1]} = ${x.near[0] + x.near[1]}</b></div>`)}
    <div class="chips" role="group" aria-label="Where the second card lies">${TURN.map(d => `<button data-do="lie:${d}" class="${q.dir === d ? 'on' : ''}">${esc(d[0].toUpperCase() + d.slice(1))}${t.includes(d) ? ' <span class="tenmark">10</span>' : ''}</button>`).join('')}</div></div>
    <div class="soon">${cardHTML(c.id, { veil: true, plain: true })}</div>
    <div class="grow"><h2>${esc(c.name)}</h2><p class="dim">${RARITIES[c.rarity].name}, weight ${RARITIES[c.rarity].weight}</p><p>${x.ten ? (c.ability ? `<b class="gold">The edges make ten, so ${ABILITIES[c.ability].name} wakes.</b> ${ABILITIES[c.ability].text}` : 'The edges make ten, but neither parent has an ability to wake.') : t.length ? `The edges make ${x.near[0] + x.near[1]}. Lay the second card ${t.map(d => WHERE[d]).join(' or ')} and they make ten.` : 'These two never touch at ten, so no ability will wake.'}</p>${x.trimmed ? '<p class="dim">Its parents are too strong for one card to hold. Its highest numbers have been lowered to fit.</p>' : ''}<p class="dim">Its element comes from ${esc(x.lead.name)}.</p>${bad ? `<p class="gold">${esc(bad)}</p>` : ''}<button class="btn hot" data-do="layEgg" ${bad ? 'disabled' : ''}>Lay the egg, ${N.cost(c.id)} shards</button></div></div>`;
}
register({
  nest() {
    const S = G.S, q = Q(); for (const k of ['a', 'b']) if (q[k] && !S.owned.includes(q[k])) q[k] = null; snd.music('cup');
    const other = q[q.at === 'a' ? 'b' : 'a'], mark = c => other && other !== c.id && N.tens(other, c.id).length, l = S.owned.map(hatch).filter(c => generation(c.id) < GENERATIONS && c.id !== other).sort((a, b) => !!mark(b) - !!mark(a) || !!b.bred - !!a.bred || CARDS.indexOf(a) - CARDS.indexOf(b));
    app().innerHTML = `<div class="screen nestp" style="--sky:url(${asset('table', 'wide-hollow')});--bough:url(${asset('table', 'bough')})">${bar('nest')}<div class="wrap"><h1>The nest</h1><p class="lede">Lay two cards edge to edge. Their child keeps the far half of each, in its numbers and in its picture. If the edges that touch make exactly ten, an ability wakes.</p>${S.eggs.length ? nests(S) : ''}<section class="pairing" aria-live="polite">${pairing(S)}</section>
      <h2 style="margin-top:20px">${q.at === 'a' ? 'First card' : 'Second card'}</h2><p class="dim">${other ? '<span class="tenmark">10</span> marks a card that can touch the other at ten. ' : ''}Children can breed too, once.</p><div class="cards">${l.map(c => `<div class="${q[q.at] === c.id ? 'picked' : ''}">${cardHTML(c.id, { el: 'button', later: true, attrs: `data-do="mate:${c.id}"`, plain: true })}<div class="nm">${mark(c) ? '<span class="tenmark">10</span> ' : ''}${caption(c.id)}</div></div>`).join('')}</div>${S.eggs.length ? '' : `<h2 style="margin-top:22px">Your nests</h2>${nests(S)}<p class="dim">An egg hatches after two matches, or four if one of its parents was bred. It does not matter who wins.</p>`}<p class="dim">Put five cards you bred in one hand and you can enter them in the Chimera Show, in the Halls.</p></div></div>`;
  },
});
const redo = top => { const y = $('.screen').scrollTop; G.go('nest'); $('.screen').scrollTop = top ? 0 : y; };
on({
  slot: k => { Q().at = k; redo(); }, lie: d => { Q().dir = d; redo(); }, pairWith(id) { closeSheet(); G.pair = { a: id, b: null, dir: 'right', at: 'b' }; G.go('nest'); },
  mate(id) { const q = Q(); q[q.at] = id; if (q.at === 'a' && !q.b) q.at = 'b'; if (q.a && q.b) { const t = N.tens(q.a, q.b); if (t.length && !t.includes(q.dir)) q.dir = t[0]; } redo(q.a && q.b); if (q.a && q.b) $('.pairing').scrollIntoView({ block: 'center' }); },
  layEgg() { const q = Q(), e = N.lay(G.S, q.a, q.b, q.dir); if (!e) return; G.pair = null; save(); snd.play('place'); toast(`An egg. It hatches after ${e.need} matches.`); redo(true); },
  async hatch(id) {
    const S = G.S, k = hatch(id)?.born, told = k && !S.concords.includes(k); if (!N.open(S, id)) return; const got = P.sweepAch(S), c = hatch(id); save(); await Promise.race([painted(id), new Promise(r => setTimeout(r, 1500))]); // its parents' pictures may still be on their way
   
    sheet(`<div class="hatching"><div class="stagebox"><div class="burst"></div><div class="eggy">${nested(eggSVG(id, 1, 1), 'twigs')}</div><div class="babe">${cardHTML(id)}</div></div><div class="after"><h1>${esc(c.name)}</h1><p><em>${esc(c.lore)}</em></p>${told ? bondWon(k) : ''}${c.ability ? `<p class="gold"><b>${ABILITIES[c.ability].name} is awake.</b></p>` : ''}${medalsWon(got)}<div class="row" style="justify-content:center">${nameField(id)}</div><div class="row" style="justify-content:center;margin-top:14px"><button class="btn hot" data-do="close">Welcome it</button><button class="btn alt" data-do="inspect:${id}">Look closer</button></div></div></div>`, { label: `${c.name} has hatched` });
    G.onClose = () => { G.onClose = null; if (G.at === 'nest') redo(true); announce(); }; for (const t of [0, 420, 800]) wait(t).then(() => snd.play('tap')); await wait(1250); snd.play('concord');
  },
  askFree(id) { sheet(`<h2>Let ${esc(called(G.S, id))} go?</h2><p>It leaves your cards and any hand it is in. Nothing is paid back. The same two parents can always make another, but not this one: its name and history go with it.</p><div class="row"><button class="btn hot" data-do="setFree:${id}">Let it go</button><button class="btn alt" data-do="inspect:${id}">Keep it</button></div>`); },
  setFree(id) { const who = called(G.S, id); if (!N.release(G.S, id)) return; save(); closeSheet(); toast(`${who} trots off without looking back.`); G.refresh?.(); },
});
