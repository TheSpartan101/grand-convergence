// The Book of Kin: its cover and nine seals, its hundred chapters, a way to look somebody up, and the evenings that fill it.
// What is written, and how, is in game/kin.js.
import { G, $, on, esc, asset, behind, cardHTML, sheet, closeSheet, save, toast, sealPic } from './core.js';
import { register, bar, app } from './screens.js';
import * as E from './encounters.js';
import * as snd from './audio.js';
import { tutor } from './primer.js';
import { countUp, cover, num, SHORT } from './kinparts.js';
import * as K from '../game/kin.js';
import * as P from '../game/progress.js';
import { unlocked, opensWith } from '../game/steps.js';
import { ACHIEVEMENTS } from '../data/world.js';
import { CARD, CARDS } from '../data/cards.js';
import { ABILITIES, ELEMENTS, FACTIONS, RARITIES, RULES } from '../engine/constants.js';
import { STYLES } from '../engine/ai.js';
import { has } from '../game/home.js';
import { rng } from '../engine/rng.js';

const EMPTY = { cells: Array(9).fill(null), walls: [] }, seed = () => (Date.now() % 1e9) | 0;
const PARTN = ['', 'Its children', 'With anybody’s child', 'The long part'];
const Q = () => (G.look ??= { rarity: '', ability: '', chapter: '', l: null });
/** What the moth has to say about how far it has got. */
const says = (s, n) => (n >= K.TOTAL ? 'That is everybody. I have read it twice. You may have any of them, for nothing, for as long as you like.' : K.depth(s) < 3 && Object.keys(s.book).length >= CARDS.length && CARDS.every(c => K.at(s, c.id) >= K.depth(s)) ? `That is as far as it goes for now. The next part of every chapter opens with ${opensWith(K.depth(s) === 1 ? 'book2' : 'book3')}.` : n < 1000 ? `There could be ${num(K.TOTAL)} of them. At one egg a match that would take you about three thousand years, so I have thought of something quicker.` : n < 1e5 ? 'You see? A hundred and ninety-eight at a time. Now bring their children.' : n < 1e7 ? 'Thirty-nine thousand at a time. I have had to let my belt out.' : 'Nearly eight million at a time. Do not ask me to recite it.');
const sealsHTML = s => `<ol class="nineseals" aria-label="Seals: ${s.seals} of 9">${K.SEALS.map((x, i) => `<li class="${i < s.seals ? 'lit' : ''}">${sealPic('kin')}<span>${SHORT[i]}</span></li>`).join('')}</ol>`;
const pips = (s, a) => `<i class="parts" aria-label="${K.at(s, a)} of 3 parts written">${[1, 2, 3].map(l => `<b class="${K.at(s, a) >= l ? 'on' : ''}"></b>`).join('')}</i>`;
/** A card in the book, and what it would take to have it out. */
const entry = (id, later) => { const s = G.S, mine = has(s, id), bad = K.callProblem(s, id), p = K.price(s, id); return `<div>${cardHTML(id, { el: 'button', later, plain: true, attrs: `data-do="inspectAny:${id}"` })}<button class="btn ${mine ? 'alt' : ''} sm" data-do="callOut:${id}" ${bad ? 'disabled' : ''} ${bad && !mine ? `title="${esc(bad)}"` : ''}>${mine ? 'Yours' : p ? `Call out, ${p}` : 'Call out'}</button></div>`; };
const pages = (l, later = true) => `<div class="cards leaves">${l.map(id => entry(id, later)).join('')}</div>`;
const found = () => { const q = Q(); return q.l === null ? '' : q.l.length ? pages(q.l) : '<p>Nobody like that turned up. They may not be written yet, or they may not be possible.</p>'; };
const look = () => { const q = Q(); q.l = K.search(G.S, rng(seed()), { chapter: q.chapter || null, test: c => (!q.rarity || c.rarity === q.rarity) && (!q.ability || (q.ability === 'any' ? c.ability : c.ability === q.ability)) }); };
/** The page before it opens. */
const shut = () => { app().innerHTML = `<div ${behind('codex')}>${bar('cards')}<div class="wrap">${cover('<p>There is a place in it for every card there could ever be. It opens with your fifth crest.</p>')}<p class="row" style="margin-top:16px"><button class="btn" data-do="go:cards">Your collection</button></p></div></div>`; };
register({
  book() {
    const S = G.S; snd.music('cup'); E.setBack(() => G.go('book')); if (!unlocked(S, 'book')) return shut(); const lit = K.sealUp(S); save(); if (lit.length) toast(`${lit.length > 1 ? 'New seals are' : 'A seal is'} lit on the book. +${num(lit.reduce((n, k) => n + 30 * k, 0))} shards.`); const n = K.written(S), q = Q(), full = n >= K.TOTAL, on = S.live?.kind === 'book', deep = K.depth(S), done = CARDS.filter(c => K.at(S, c.id) >= deep).length;
    const sel = (k, all, o) => `<select data-look="${k}" aria-label="${all}"><option value="">${all}</option>${o.map(([v, t]) => `<option value="${v}" ${q[k] === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
    app().innerHTML = `<div ${behind('codex')}>${bar('cards')}<div class="wrap">${cover(`<p class="tallies" role="status"><b data-to="${n}">${num(n)}</b><span>of ${num(K.TOTAL)}</span></p><p>${says(S, n)}</p><p class="row"><button class="btn hot" data-do="${on ? 'resume' : 'evening'}">${on ? 'Back to the table' : full ? 'Play from the book' : 'An evening with the book'}</button><span class="dim">${full ? 'Ten cards, anybody at all.' : `${done} of ${CARDS.length} chapters are as full as they can be tonight.`}</span></p>`)}
      ${sealsHTML(S)}${tutor('book', 'Shall I show you how somebody gets into it?')}
      <h2>Look somebody up</h2><p class="dim">Call a card out and it is yours to play. Each seal takes a ninth off the price.</p><div class="row lookup">${sel('chapter', 'Anybody’s chapter', CARDS.filter(c => K.at(S, c.id)).map(c => [c.id, c.name]).sort((a, b) => a[1].localeCompare(b[1])))}${sel('rarity', 'Any rarity', Object.entries(RARITIES).map(([k, r]) => [k, r.name]))}${sel('ability', 'With or without an ability', [['any', 'Any ability'], ...Object.entries(ABILITIES).map(([k, a]) => [k, a.name])])}<button class="btn" data-do="lookUp">${q.l ? 'Turn the page' : 'Open it there'}</button></div><div id="found">${found()}</div>
      <h2>The hundred chapters</h2><p class="dim">Each begins with one printed card. Three marks: its children, then itself with anybody’s child, then everyone its children could have.</p>${Object.entries(FACTIONS).map(([f, F]) => { const l = CARDS.filter(c => c.faction === f); return l.length ? `<h3>${esc(F.name)}</h3><div class="chapters">${l.map(c => { const k = S.known.includes(c.id); return `<button class="${k ? '' : 'unmet'} ${K.at(S, c.id) === 3 ? 'whole' : ''}" data-do="chapter:${c.id}" aria-label="${k ? esc(c.name) : 'Nobody you have met'}, ${K.at(S, c.id)} of 3 parts written">${k ? `<img src="${asset('cards', c.id)}" alt="">` : '<em>?</em>'}${pips(S, c.id)}</button>`; }).join('')}</div>` : ''; }).join('')}</div></div>`;
    countUp($('.tallies b'), G.kinSeen ?? n); G.kinSeen = n;
    for (const e of document.querySelectorAll('[data-look]')) e.onchange = () => { q[e.dataset.look] = e.value; };
  },
});
/** One chapter, what is in each part, and a few of the people in it. */
function chapter(a, again) {
  const S = G.S, l = K.at(S, a), deep = K.depth(S), who = CARD[a]; if (!S.known.includes(a)) return toast('You have not met whoever begins this chapter.'); if (!again) G.leaf = K.search(S, rng(seed()), { chapter: a, n: 6, tries: 300 });
  const need = ['', `End a match with ${who.name} on your side.`, 'End a match with one of its children on your side.', 'End a match with a child of its children on your side.'];
  sheet(`<div class="tome"><header class="chapterhead">${cardHTML(a, { plain: true })}<div><h2>${esc(who.name)}</h2><ol class="three">${[1, 2, 3].map(p => `<li class="${l >= p ? 'on' : ''}"><b>${num(K.PARTS[p])}</b><span>${PARTN[p]}. ${l >= p ? 'Written.' : p > deep ? `Opens with ${opensWith(['', 'book', 'book2', 'book3'][p])}.` : p === l + 1 ? esc(need[p]) : 'After the part before it.'}</span></li>`).join('')}</ol></div></header>${G.leaf.length ? `<h3>Some of them</h3>${pages(G.leaf, false)}<p class="row"><button class="btn alt" data-do="chapter:${a}">Others</button><button class="btn alt" data-do="closeBook">Close</button></p>` : '<p class="dim">Nobody has been written here yet.</p>'}</div>`, { wide: true, label: `The chapter of ${who.name}` });
}
/** Ten cards from the book, five a side. Whoever is yours at the end writes. */
function evening(again) {
  const S = G.S, R = rng(seed()); if (!again || !G.lentKin) G.lentKin = K.evening(S, R); const hands = G.lentKin, level = Math.min(5, 2 + Math.floor(S.seals / 3)), laws = { converge: true, abilities: true }, pool = ['chain', 'kinship', 'fuse', 'vow', 'dusk', 'storm', 'eclipse', 'resonance'].filter(k => S.learnt.includes(k)); if (!again) G.kinLaws = R.shuffle(pool).slice(0, 2); for (const k of G.kinLaws) laws[k] = true; G.seeAll = [...hands[0], ...hands[1]];
  const board = laws.resonance ? (G.kinBoard = again && G.kinBoard ? G.kinBoard : { cells: Array.from({ length: 9 }, (_, i) => ([0, 2, 6, 8].includes(i) ? R.pick(Object.keys(ELEMENTS)) : null)), walls: [] }) : EMPTY, would = id => K.PARTS[Math.min(K.at(S, K.chapterOf(id)) + 1, 3)], writes = id => K.at(S, K.chapterOf(id)) < K.depth(S);
  G.pending = () => E.begin({ cfg: { hands, rules: laws, board, first: S.tally.played % 2 }, moves: [], kind: 'book', resume: 'book', vsName: 'The Archive Moth', vs: CARD.bookmoth.name, wild: 'bookmoth', ai: { level, style: R.pick(Object.keys(STYLES)) }, again: () => evening() });
  const row = (h, t) => `<h3>${t}</h3><div class="five lent">${h.map(c => `<div>${cardHTML(c, { el: 'button', plain: true, attrs: `data-do="inspectAny:${c}"` })}<small>${writes(c) ? `+${num(would(c))}` : 'Written'}</small></div>`).join('')}</div>`;
  sheet(`${cover('<p>The book lends ten cards. Whoever is yours when the last one falls writes in it, and it does not matter who brought them, or who wins.</p>')}<div class="sides"><div>${row(hands[0], 'Yours tonight')}</div><div>${row(hands[1], 'The moth’s')}</div></div><p class="dim">${E.levelText(level)} play. ${Object.keys(laws).map(k => RULES[k].name).join(', ')}.</p><div class="row"><button class="btn hot" data-do="startMatch">Deal</button><button class="btn alt" data-do="evening">Ten others</button><button class="btn alt" data-do="close">Not now</button></div>`, { wide: true, label: 'An evening with the book' });
}
on({
  evening: () => evening(), chapter: a => chapter(a), closeBook: () => closeSheet(),
  lookUp() { look(); snd.play('pick'); $('#found').innerHTML = found(); },
  callOut(id) { const bad = K.callProblem(G.S, id); if (bad) return toast(bad); K.callOut(G.S, id); const got = P.sweepAch(G.S); save(); snd.play('concord'); toast(`${G.S.names[id] || 'It'} is yours now.${got.length ? ` Achievement: ${got.map(a => ACHIEVEMENTS[a].name).join(', ')}.` : ''}`); for (const b of document.querySelectorAll(`[data-do="callOut:${CSS.escape(id)}"],[data-do="callOut:${id}"]`)) { b.disabled = true; b.textContent = 'Yours'; } },
});
