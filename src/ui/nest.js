// The nest: choosing a pair, turning them until their edges agree, and hatching what comes of it.
import { gotHTML } from './family.js';
import { asset, backHTML, G, $, on, esc, cardHTML, caption, nameField, sheet, closeSheet, save, toast, inspect, wait, medalsWon, deep } from './core.js';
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
import { painted, PAL } from './chimera.js';
import { unlocked, lines, opensWith, room } from '../game/steps.js';
import { STEPS } from '../data/steps.js';
import { tutor } from './primer.js';
import { eggSVG, nested, shells } from './eggs.js';
import { risen, flecks } from './reveal.js';

const Q = () => (G.pair ??= { a: null, b: null, dir: 'right', at: 'a' }), TURN = ['right', 'below', 'left', 'above'];
const WHERE = { right: 'on the right', below: 'below', left: 'on the left', above: 'above' };
/** Two cards fold into the seam between them, and an egg lands in the twigs (ms; the stylesheet keeps the same time). */
const FOLDS = 760, LANDS = 1180, RESTS = 2300;
/** Three knocks from inside, and then it opens (ms; the stylesheet keeps the same time). */
const KNOCKS = [120, 560, 1000], OPENS = 1450;
const nests = S => `<div class="nests">${[0, 1, 2].map(i => { const e = S.eggs[i]; if (!e && i >= room(S)) return `<div class="nestbox">${nested('', 'twigs')}<div class="hangtag bare"><p>With ${opensWith(['nest', 'nest2', 'nest3'][i])}</p></div></div>`; if (!e) return `<div class="nestbox">${nested('', 'twigs')}<div class="hangtag bare"><p>An empty nest</p></div></div>`; const left = e.need - e.had, p = parents(e.id).map(x => called(S, x)); return `<div class="nestbox">${nested(eggSVG(e.id, e.had, e.need).replace('class="egg', `class="${G.fresh === e.id ? 'landed ' : ''}egg`), 'twigs')}<div class="hangtag"><p class="small">${esc(p[0])} and ${esc(p[1])}</p>${left > 0 ? `<p><b>${left} more ${left === 1 ? 'match' : 'matches'}</b></p>` : `<button class="btn hot" data-do="hatch:${e.id}">Hatch it</button>`}</div></div>`; }).join('')}</div>`;
function pairing(S) {
  const q = Q(), slot = k => { const id = q[k]; return `<div class="pslot ${q.at === k ? 'on' : ''}">${id ? cardHTML(id, { el: 'button', attrs: `data-do="slot:${k}"`, plain: true }) : `<button class="empty" data-do="slot:${k}">${backHTML()}<span>Choose a card</span></button>`}</div>`; };
  const light = (...l) => l.map((id, i) => { const p = PAL[hatch(id).faction]; return `--${i ? 'two' : 'one'}:${p[1]};--${i ? 'two' : 'one'}-lit:${p[2]}`; }).join(';');
  if (!q.a || !q.b) { const one = q.a || q.b, l = N.ideas(S, one);
    return `<div class="brood open"><div class="bed"><div class="lamp"></div>${nested(`<div class="pair right">${slot('a')}${slot('b')}<i class="seam"></i></div>`)}<p class="tell">${one ? 'Now choose the other one below.' : 'Choose any two of your cards below. You keep them both.'}</p></div>${l.length ? `<div class="ideas"><h2>${one ? `These make ten with ${esc(called(S, one))}` : 'These pairs make ten'}</h2><div>${l.map(i => `<button data-do="idea:${i.a}|${i.b}|${i.dir}" style="${light(i.a, i.b)}"><span class="halo"></span>${cardHTML(i.id, { veil: true, plain: true })}<small>${one ? esc(called(S, i.b)) : `${esc(called(S, i.a))} and ${esc(called(S, i.b))}`}</small></button>`).join('')}</div></div>` : ''}</div>`; }
  const x = canPair(q.a, q.b) && cross(childId(q.a, q.b, q.dir)), bad = N.layProblem(S, q.a, q.b, q.dir), t = N.tens(q.a, q.b), first = q.dir === 'left' || q.dir === 'above' ? ['b', 'a'] : ['a', 'b'];
  if (!x) return `<div class="bed"><div class="lamp"></div>${nested(`<div class="pair right">${slot('a')}${slot('b')}<i class="seam"></i></div>`)}<p class="gold tell">${esc(bad)}</p></div>`; const c = x.card;
  return `<div class="brood ${x.ten ? 'ten' : ''}" style="${light(q[first[0]], q[first[1]])}"><div class="bed"><div class="lamp"></div>${nested(`<div class="pair ${q.dir === 'left' || q.dir === 'right' ? 'right' : 'below'}">${slot(first[0])}${slot(first[1])}<i class="seam"></i><b class="join ${x.ten ? 'ten' : ''}">${x.near[0]} + ${x.near[1]} = ${x.near[0] + x.near[1]}</b></div>`)}
    <div class="chips" role="group" aria-label="Where the second card lies">${TURN.map(d => `<button data-do="lie:${d}" class="${q.dir === d ? 'on' : ''}">${esc(d[0].toUpperCase() + d.slice(1))}${t.includes(d) ? ' <span class="tenmark">10</span>' : ''}</button>`).join('')}</div></div>
    <svg class="strands" viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true">${['M0 40C46 40 52 100 100 100', 'M0 160C46 160 52 100 100 100'].map((d, i) => `<path class="${i ? 'two' : 'one'}" d="${d}"/><path class="${i ? 'two' : 'one'} run" d="${d}"/>`).join('')}</svg>
    <div class="soon"><span class="halo"></span>${cardHTML(c.id, { veil: true, plain: true })}</div>
    <div class="grow"><h2>${esc(c.name)}</h2><p class="dim">${RARITIES[c.rarity].name}, weight ${RARITIES[c.rarity].weight}</p><p>${x.ten ? (c.ability ? `<b class="gold">The edges make ten, so ${ABILITIES[c.ability].name} wakes.</b> ${ABILITIES[c.ability].text}` : 'The edges make ten, but neither parent has an ability to wake.') : t.length ? `The edges make ${x.near[0] + x.near[1]}. Lay the second card ${t.map(d => WHERE[d]).join(' or ')} and they make ten.` : 'These two never touch at ten, so no ability will wake.'}</p>${x.trimmed ? '<p class="dim">Its parents are too strong for one card to hold. Its highest numbers have been lowered to fit.</p>' : ''}${bad ? `<p class="gold">${esc(bad)}</p>` : ''}<button class="btn hot" data-do="layEgg" ${bad ? 'disabled' : ''}>Lay the egg, ${N.cost(c.id)} shards</button></div></div><details class="fromeach" ${q.whence ? 'open' : ''}><summary>What it has from each</summary>${gotHTML(c.id)}</details>`;
}
/** Before the first crest: the hollow is there, and nobody has lit the lamps for you yet. */
function shut() {
  snd.music('cup'); const L = ['nest', 'nest2', 'kin', 'nest3'];
  app().innerHTML = `<div class="screen nestp" style="--sky:url(${asset('table', 'wide-hollow')});--bough:url(${asset('table', 'bough')})">${bar('nest')}<div class="wrap"><h1>The nest</h1><p class="lede">This is where two of your cards will have a child. It opens with your first crest. Until then there is a lantern in the window, and nobody in.</p>${tutor('nest', 'You may look, though. I can show you how it will work, with two cards of my own.')}${nests(G.S)}<ol class="rungs">${L.map(k => `<li><b>With ${opensWith(k)}</b><span>${esc(STEPS[k].name)}. ${esc(STEPS[k].text)}</span></li>`).join('')}</ol><p class="row"><button class="btn hot" data-do="go:world">Back to the road</button></p></div></div>`;
}
register({
  nest() {
    const S = G.S, q = Q(); if (!unlocked(S, 'nest')) return shut(); for (const k of ['a', 'b']) if (q[k] && !S.owned.includes(q[k])) q[k] = null; snd.music('cup');
    const other = q[q.at === 'a' ? 'b' : 'a'], mark = c => other && other !== c.id && N.tens(other, c.id).length, l = S.owned.map(hatch).filter(c => generation(c.id) < Math.min(GENERATIONS, lines(S)) && c.id !== other).sort((a, b) => !!mark(b) - !!mark(a) || !!b.bred - !!a.bred || CARDS.indexOf(a) - CARDS.indexOf(b));
    app().innerHTML = `<div class="screen nestp" style="--sky:url(${asset('table', 'wide-hollow')});--bough:url(${asset('table', 'bough')})">${bar('nest')}<div class="wrap"><h1>The nest</h1><p class="lede">Lay two cards edge to edge. Their child keeps the far half of each, in its numbers and in its picture. If the edges that touch make exactly ten, an ability wakes.</p>${tutor('nest', 'You have a nest. Shall I show you how it works, with two cards of my own?')}${S.eggs.length ? nests(S) : ''}<section class="pairing" aria-live="polite">${pairing(S)}</section>
      <h2 style="margin-top:20px">${q.at === 'a' ? 'First card' : 'Second card'}</h2><p class="dim">${other ? '<span class="tenmark">10</span> marks a card that can touch the other at ten. ' : ''}${lines(S) > 1 ? 'Children can breed too, once.' : `Children can have children of their own with ${opensWith('kin')}.`}</p><div class="cards">${l.map(c => `<div class="${q[q.at] === c.id ? 'picked' : ''}">${cardHTML(c.id, { el: 'button', later: true, attrs: `data-do="mate:${c.id}"`, plain: true })}<div class="nm">${mark(c) ? '<span class="tenmark">10</span> ' : ''}${caption(c.id)}</div></div>`).join('')}</div>${S.eggs.length ? '' : `<h2 style="margin-top:22px">Your nests</h2>${nests(S)}<p class="dim">An egg hatches after two matches, or four if one of its parents was bred. It does not matter who wins.</p>`}${unlocked(S, 'show') ? '<p class="dim">Put five cards you bred in one hand and you can enter them in the Chimera Show, in the Halls.</p>' : ''}</div></div>`;
  },
});
const redo = top => { const y = $('.screen').scrollTop; G.go('nest'); $('.screen').scrollTop = top ? 0 : y; };
on({
  slot: k => { Q().at = k; redo(); }, lie: d => { Q().dir = d; redo(); }, pairWith(id) { closeSheet(); G.pair = { a: id, b: null, dir: 'right', at: 'b' }; G.go('nest'); },
  mate(id) { const q = Q(); q[q.at] = id; if (q.at === 'a' && !q.b) q.at = 'b'; if (q.a && q.b) { const t = N.tens(q.a, q.b); if (t.length && !t.includes(q.dir)) q.dir = t[0]; } redo(q.a && q.b); if (q.a && q.b) $('.pairing').scrollIntoView({ block: 'center' }); },
  idea(a) { const [x, y, d] = a.split('|'), q = Q(); if (q.b === x) Object.assign(q, { a: y, b: x, dir: { left: 'right', right: 'left', above: 'below', below: 'above' }[d], at: 'a' }); else Object.assign(q, { a: x, b: y, dir: d, at: 'b' }); redo(); $('.pairing').scrollIntoView({ block: 'center' }); },
  async layEgg() {
    const q = Q(), e = N.lay(G.S, q.a, q.b, q.dir); if (!e) return; G.pair = null; save(); const said = () => toast(`An egg. It hatches after ${e.need} matches.`), at = $('.pairing'), lair = $('.pairing .lair');
    if (G.S.settings.motion && lair) { // it is laid and kept already: this is only how it looks
      at.inert = true; lair.insertAdjacentHTML('beforeend', `<div class="newegg">${eggSVG(e.id, 0, e.need)}</div><div class="flash"></div><div class="flecks" aria-hidden="true">${flecks()}</div>`); at.classList.add('laying'); lair.scrollIntoView({ block: 'center' });
      snd.play('boost'); wait(FOLDS).then(() => at.isConnected && snd.play('opens')); wait(LANDS).then(() => at.isConnected && snd.play('place')); await wait(RESTS); if (!at.isConnected) return said();
    } else snd.play('place');
    G.fresh = e.id; said(); redo(true); G.fresh = null;
  },
  async hatch(id) {
    const S = G.S, k = hatch(id)?.born, told = k && !S.concords.includes(k); if (!N.open(S, id)) return; const got = P.sweepAch(S), c = hatch(id); save(); await Promise.race([painted(id), new Promise(r => setTimeout(r, 1500))]); // its parents' pictures may still be on their way
   
    sheet(risen(id, { sky: asset('table', 'wide-hollow'), style: `--bough:url(${asset('table', 'bough')})`, first: `<div class="eggy"><div class="within"></div>${nested(shells(id), 'twigs')}</div>`, after: `<h1>${esc(c.name)}</h1><p><em>${esc(c.lore)}</em></p>${told ? bondWon(k) : ''}${c.ability ? `<p class="gold"><b>${ABILITIES[c.ability].name} is awake.</b></p>` : ''}${medalsWon(got)}<div class="row" style="justify-content:center">${nameField(id)}</div><div class="row" style="justify-content:center;margin-top:14px"><button class="btn hot" data-do="close">Welcome it</button><button class="btn alt" data-do="inspect:${id}">Look closer</button></div>` }), { label: `${c.name} has hatched` });
    G.onClose = () => { G.onClose = null; if (G.at === 'nest') redo(true); announce(); }; deep($('.ov .babe .card'), id, OPENS / G.S.settings.speed + 1300); for (const t of KNOCKS) wait(t).then(() => snd.play('tap')); await wait(OPENS); snd.play('opens'); snd.play('concord');
  },
  askFree(id) { sheet(`<h2>Let ${esc(called(G.S, id))} go?</h2><div class="aside"><div>${cardHTML(id, { plain: true })}</div><div><p>It leaves your cards and any hand it is in. Nothing is paid back. The same two parents can always make another, but not this one: its name and history go with it.</p></div></div><div class="row"><button class="btn hot" data-do="setFree:${id}">Let it go</button><button class="btn alt" data-do="inspect:${id}">Keep it</button></div>`); },
  setFree(id) { const who = called(G.S, id); if (!N.release(G.S, id)) return; save(); closeSheet(); toast(`${who} trots off without looking back.`); G.refresh?.(); },
});
document.addEventListener('toggle', e => { if (e.target.matches?.('.fromeach') && G.pair) G.pair.whence = e.target.open; }, true); // it stays open while you try other pairs
