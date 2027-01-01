// The nest: choosing a pair, turning them until their edges agree, and hatching what comes of it.
import { behind, G, $, on, esc, cardHTML, caption, nameField, sheet, closeSheet, save, toast, inspect, wait } from './core.js';
import { register, bar, app } from './screens.js';
import { announce } from './encounters.js';
import * as snd from './audio.js';
import { hatch, isBred, parents, generation, cross, childId, canPair, GENERATIONS } from '../engine/breed.js';
import * as N from '../game/nest.js';
import * as P from '../game/progress.js';
import { called } from '../game/life.js';
import { CARDS } from '../data/cards.js';
import { ACHIEVEMENTS } from '../data/world.js';
import { ABILITIES, RARITIES } from '../engine/constants.js';
import { PAL, painted } from './chimera.js';

const Q = () => (G.pair ??= { a: null, b: null, dir: 'right', at: 'a' }), TURN = ['right', 'below', 'left', 'above'];
const WHERE = { right: 'on the right', below: 'below', left: 'on the left', above: 'above' };
let n = 0;
/** An egg in the colours of both homes, cracking as it warms. */
export function eggSVG(id, had, need) {
  const [a, b] = parents(id).map(p => PAL[hatch(p).faction]), k = 'e' + ++n, f = had / need, side = id[1] === '1';
  const spots = [[34, 46, 8], [66, 38, 6], [58, 70, 9], [30, 82, 6], [74, 88, 7], [48, 100, 5], [50, 24, 5]].map(([x, y, r], i) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.8}" fill="${i % 2 ? a[2] : b[2]}" opacity=".55"/>`).join('');
  return `<svg viewBox="0 0 100 130" class="egg ${f >= 1 ? 'ready' : ''}" aria-hidden="true"><defs><linearGradient id="${k}" ${side ? 'x2="1" y2="0"' : 'x2="0" y2="1"'}><stop offset=".3" stop-color="${a[1]}"/><stop offset=".7" stop-color="${b[1]}"/></linearGradient><clipPath id="${k}c"><path d="M50 6C76 6 92 50 92 78A42 42 0 0 1 8 78C8 50 24 6 50 6Z"/></clipPath></defs><ellipse cx="50" cy="121" rx="36" ry="7" fill="#0006"/><g clip-path="url(#${k}c)"><rect width="100" height="130" fill="url(#${k})"/>${spots}<path d="M92 40C100 90 76 124 30 122L100 130Z" fill="#1b0f2055"/><ellipse cx="34" cy="36" rx="9" ry="17" fill="#fff" opacity=".35" transform="rotate(20 34 36)"/><path d="${side ? 'M50 0L46 20 55 38 45 58 54 78 46 98 52 130' : 'M0 66L18 61 34 71 50 61 66 71 82 61 100 66'}" fill="none" stroke="#f2b93a" stroke-width="3.5"/>${f >= 0.5 ? '<path d="M50 6L43 24 54 34 44 48M54 34L68 42" fill="none" stroke="#2a1420" stroke-width="2.6" stroke-linejoin="round"/>' : ''}${f >= 1 ? '<path d="M44 48L52 60 40 74M68 42L64 58 78 66M52 60L66 76" fill="none" stroke="#2a1420" stroke-width="2.6" stroke-linejoin="round"/>' : ''}</g></svg>`;
}
const nests = S => `<div class="nests">${[0, 1, 2].map(i => { const e = S.eggs[i]; if (!e) return '<div class="nestbox"><div class="twigs"></div><p class="dim">An empty nest</p></div>'; const left = e.need - e.had, p = parents(e.id).map(x => called(S, x)); return `<div class="nestbox"><div class="twigs">${eggSVG(e.id, e.had, e.need)}</div><p class="small">${esc(p[0])} and ${esc(p[1])}</p>${left > 0 ? `<p><b>${left} more ${left === 1 ? 'match' : 'matches'}</b></p>` : `<button class="btn hot" data-do="hatch:${e.id}">Hatch it</button>`}</div>`; }).join('')}</div>`;
function pairing(S) {
  const q = Q(), slot = k => { const id = q[k]; return `<div class="pslot ${q.at === k ? 'on' : ''}">${id ? cardHTML(id, { el: 'button', attrs: `data-do="slot:${k}"`, plain: true }) : `<button class="empty" data-do="slot:${k}">Choose a card</button>`}</div>`; };
  if (!q.a || !q.b) return `<div class="pair right">${slot('a')}${slot('b')}</div><p>${q.a || q.b ? 'Now choose the other one below.' : 'Choose any two of your cards below. You keep them both.'}</p>`;
  const x = canPair(q.a, q.b) && cross(childId(q.a, q.b, q.dir)), bad = N.layProblem(S, q.a, q.b, q.dir), t = N.tens(q.a, q.b), first = q.dir === 'left' || q.dir === 'above' ? ['b', 'a'] : ['a', 'b'];
  if (!x) return `<div class="pair right">${slot('a')}${slot('b')}</div><p class="gold">${esc(bad)}</p>`; const c = x.card;
  return `<div class="brood"><div><div class="pair ${q.dir === 'left' || q.dir === 'right' ? 'right' : 'below'}">${slot(first[0])}${slot(first[1])}<b class="join ${x.ten ? 'ten' : ''}">${x.near[0]} + ${x.near[1]} = ${x.near[0] + x.near[1]}</b></div>
    <div class="chips" role="group" aria-label="Where the second card lies">${TURN.map(d => `<button data-do="lie:${d}" class="${q.dir === d ? 'on' : ''}">${esc(d[0].toUpperCase() + d.slice(1))}${t.includes(d) ? ' <span class="tenmark">10</span>' : ''}</button>`).join('')}</div></div>
    <div class="soon">${cardHTML(c.id, { veil: true, plain: true })}</div>
    <div class="grow"><h2>${esc(c.name)}</h2><p class="dim">${RARITIES[c.rarity].name}, weight ${RARITIES[c.rarity].weight}</p><p>${x.ten ? (c.ability ? `<b class="gold">The edges make ten, so ${ABILITIES[c.ability].name} wakes.</b> ${ABILITIES[c.ability].text}` : 'The edges make ten, but neither parent has an ability to wake.') : t.length ? `The edges make ${x.near[0] + x.near[1]}. Lay the second card ${t.map(d => WHERE[d]).join(' or ')} and they make ten.` : 'These two never touch at ten, so no ability will wake.'}</p>${x.trimmed ? '<p class="dim">Its parents are too strong for one card to hold. Its highest numbers have been lowered to fit.</p>' : ''}<p class="dim">Its element comes from ${esc(x.lead.name)}.</p>${bad ? `<p class="gold">${esc(bad)}</p>` : ''}<button class="btn hot" data-do="layEgg" ${bad ? 'disabled' : ''}>Lay the egg, ${N.cost(c.id)} shards</button></div></div>`;
}
register({
  nest() {
    const S = G.S, q = Q(); for (const k of ['a', 'b']) if (q[k] && !S.owned.includes(q[k])) q[k] = null; snd.music('cup');
    const other = q[q.at === 'a' ? 'b' : 'a'], mark = c => other && other !== c.id && N.tens(other, c.id).length, l = S.owned.map(hatch).filter(c => generation(c.id) < GENERATIONS && c.id !== other).sort((a, b) => !!mark(b) - !!mark(a) || !!b.bred - !!a.bred || CARDS.indexOf(a) - CARDS.indexOf(b));
    app().innerHTML = `<div class="screen nestp" ${behind()}>${bar('nest')}<div class="wrap"><h1>The nest</h1><p class="dim">Lay two cards edge to edge. Their child keeps the far half of each, in its numbers and in its picture. If the edges that touch make exactly ten, an ability wakes.</p>${S.eggs.length ? nests(S) : ''}<section class="pairing" aria-live="polite">${pairing(S)}</section>
      <h2 style="margin-top:20px">${q.at === 'a' ? 'First card' : 'Second card'}</h2><p class="dim">${other ? '<span class="tenmark">10</span> marks a card that can touch the other at ten. ' : ''}Children can breed too, once.</p><div class="cards">${l.map(c => `<div class="${q[q.at] === c.id ? 'picked' : ''}">${cardHTML(c.id, { el: 'button', attrs: `data-do="mate:${c.id}"`, plain: true })}<div class="nm">${mark(c) ? '<span class="tenmark">10</span> ' : ''}${caption(c.id)}</div></div>`).join('')}</div>${S.eggs.length ? '' : `<h2 style="margin-top:22px">Your nests</h2>${nests(S)}<p class="dim">An egg hatches after two matches, or four if one of its parents was bred. It does not matter who wins.</p>`}</div></div>`;
  },
});
const redo = top => { const y = $('.screen').scrollTop; G.go('nest'); $('.screen').scrollTop = top ? 0 : y; };
on({
  slot: k => { Q().at = k; redo(); }, lie: d => { Q().dir = d; redo(); }, pairWith(id) { closeSheet(); G.pair = { a: id, b: null, dir: 'right', at: 'b' }; G.go('nest'); },
  mate(id) { const q = Q(); q[q.at] = id; if (q.at === 'a' && !q.b) q.at = 'b'; if (q.a && q.b) { const t = N.tens(q.a, q.b); if (t.length && !t.includes(q.dir)) q.dir = t[0]; } redo(q.a && q.b); if (q.a && q.b) $('.pairing').scrollIntoView({ block: 'center' }); },
  layEgg() { const q = Q(), e = N.lay(G.S, q.a, q.b, q.dir); if (!e) return; G.pair = null; save(); snd.play('place'); toast(`An egg. It hatches after ${e.need} matches.`); redo(true); },
  async hatch(id) {
    const S = G.S; if (!N.open(S, id)) return; const got = P.sweepAch(S), c = hatch(id); save(); await painted(id);
    sheet(`<div class="hatching"><div class="stagebox"><div class="burst"></div><div class="eggy">${eggSVG(id, 1, 1)}</div><div class="babe">${cardHTML(id)}</div></div><div class="after"><h1>${esc(c.name)}</h1><p><em>${esc(c.lore)}</em></p>${c.ability ? `<p class="gold"><b>${ABILITIES[c.ability].name} is awake.</b></p>` : ''}${got.length ? `<p class="gold">Achievement: ${got.map(a => esc(ACHIEVEMENTS[a].name)).join(', ')}</p>` : ''}<div class="row" style="justify-content:center">${nameField(id)}</div><div class="row" style="justify-content:center"><button class="btn hot" data-do="close">Welcome it</button><button class="btn alt" data-do="inspect:${id}">Look closer</button></div></div></div>`, { label: `${c.name} has hatched` });
    G.onClose = () => { G.onClose = null; if (G.at === 'nest') redo(true); announce(); }; for (const t of [0, 420, 800]) wait(t).then(() => snd.play('tap')); await wait(1250); snd.play('concord');
  },
  askFree(id) { sheet(`<h2>Let ${esc(called(G.S, id))} go?</h2><p>It leaves your cards and any hand it is in. Nothing is paid back. The same two parents can always make another, but not this one: its name and history go with it.</p><div class="row"><button class="btn hot" data-do="setFree:${id}">Let it go</button><button class="btn alt" data-do="inspect:${id}">Keep it</button></div>`); },
  setFree(id) { const who = called(G.S, id); if (!N.release(G.S, id)) return; save(); closeSheet(); toast(`${who} trots off without looking back.`); G.refresh?.(); },
});
