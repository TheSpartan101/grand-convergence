// The lessons, as you meet them: at the table, in the nest, or as a page to read. The Archive Moth does the talking.
// A lesson never touches your cards, your hands or a match you have left half-played. What counts as right is in game/teach.js.
import { G, $, on, esc, asset, cardHTML, sealPic, keepPic, sheet, closeSheet, save, toast } from './core.js';
import { openMatch, endTable } from './match.js';
import { eggSVG, nested } from './eggs.js';
import * as snd from './audio.js';
import { ACHIEVEMENTS } from '../data/world.js';
import { LESSONS, CHAPTERS, LESSON_FOR } from '../data/lessons.js';
import { STEPS } from '../data/steps.js';
import { stepCfg, judge, learn, isTaught } from '../game/teach.js';
import { unlocked } from '../game/steps.js';
import { cross, childId, hatch } from '../engine/breed.js';
import { ABILITIES, RARITIES, TERRAIN, WEIGHT_LIMIT } from '../engine/constants.js';
import { handWeight } from '../engine/rules.js';
import * as P from '../game/progress.js';

const ids = Object.keys(LESSONS), EDGE = ['top', 'right', 'bottom', 'left'];
const moth = (cls = '') => `<img class="moth ${cls}" src="${asset('cuts', 'bookmoth')}" alt="">`;
const PICS = { weigh: ['cards', 'orsolya'], rank: ['cards', 'mosshog'], grow: ['cards', 'lampling'], nest: ['table', 'egg-lantern'], guardian: ['places', 'guard-rootholm'] };
const pic = id => { const L = LESSONS[id]; return PICS[id] || L.pic ? `<img src="${asset(...(PICS[id] || L.pic))}" alt="">` : L.keep ? keepPic(L.keep) : TERRAIN[id] ? sealPic(id, 'tile') : id === 'bramble' ? sealPic('bramble') : sealPic(id === 'heart' ? 'heart' : L.of || id); };
/** Has the player come across this yet? The moth begins with what is already in front of you. */
const met = id => { const S = G.S, L = LESSONS[id]; return L.in === 'table' || S.learnt.includes(id) || { rank: S.tally.played > 2, grow: S.tally.played > 2, keep: S.keeps.length, nest: unlocked(S, 'nest'), book: unlocked(S, 'book'), habits: S.level > 1, bind: Object.values(S.motes).some(Boolean), homes: S.turned.length, signs: Object.keys(S.world.flags).some(f => f.startsWith('sign:')), guardian: S.turned.length, bramble: S.learnt.includes('void') }[id]; };
const nextUp = (after = -1) => { const rest = [...ids.slice(after + 1), ...ids.slice(0, after + 1)].filter(id => !isTaught(G.S, id)); return rest.find(met) || null; };

/** The codex page. */
export function lessonsHTML() {
  const S = G.S, done = ids.filter(id => isTaught(S, id)).length, n = nextUp();
  return `<header class="sign mothsign" style="background-image:linear-gradient(90deg,#1c0f22f0 30%,#1c0f2290 70%,#1c0f2240),url(${asset('places', 'in-codex')})"><div><h2>Lessons</h2><p>The Archive Moth has eaten the rulebook, and remembers all of it. Each lesson takes a minute, and nothing you own is at stake.</p><p class="row">${n ? `<button class="btn hot" data-do="lesson:${n}">${done ? 'Next' : 'Begin'}: ${esc(LESSONS[n].name)}</button>` : ''}<span class="dim">${done} of ${ids.length} done</span></p></div>${moth()}</header>
    ${Object.entries(CHAPTERS).map(([c, name]) => `<h2>${name}</h2><div class="ltiles">${ids.filter(id => LESSONS[id].in === c).map(id => `<button class="ltile ${isTaught(S, id) ? 'done' : met(id) ? '' : 'later'}" data-do="lesson:${id}">${pic(id)}<span><b>${esc(LESSONS[id].name)}</b><small>${esc(LESSONS[id].text)}</small></span>${isTaught(S, id) ? '<i class="tick" aria-label="Done"></i>' : ''}</button>`).join('')}</div>`).join('')}`;
}
/** An offer to be shown something, at the head of the page it is about. Said once; it goes when it is taken up or waved away. */
export const tutor = (id, text) => (G.S.taught[id] === undefined ? `<aside class="tutor">${moth()}<p>${text}</p><div class="row"><button class="btn sm" data-do="lesson:${id}">Show me</button><button class="btn alt sm" data-do="hush:${id}">I know this</button></div></aside>` : '');
/** Beside a law you have not met before, in the offer of a match. */
export const showMe = k => (LESSON_FOR[k] && !isTaught(G.S, LESSON_FOR[k]) ? ` <button class="btn alt sm showme" data-do="lessonHere:${LESSON_FOR[k]}">Show me</button>` : '');
/** What the last crest has opened. */
export const openedHTML = l => (l?.length ? `<section class="opened"><h2>${l.length > 1 ? 'These are open now' : 'This is open now'}</h2><div>${l.map(k => { const s = STEPS[k]; return `<article><img src="${asset(...s.pic)}" alt=""><div><h3>${esc(s.name)}</h3><p>${esc(s.text)}</p></div></article>`; }).join('')}</div>${l.includes('nest') ? '<p class="dim">You will find the nest in the bar at the top of every page. The moth will show you how it works.</p>' : ''}</section>` : '');

let T = null; // the lesson going on: { id, n, back }
const leave = () => { const b = T?.back; T = null; endTable(); closeSheet(); b?.(); };
function begin(id, back) { T = { id, n: 0, back }; G.onClose = null; closeSheet(); LESSONS[id].steps ? table() : KINDS[LESSONS[id].kind](); }
/** The end of a lesson: what it was worth, and where to go from here. */
function finish() {
  const id = T.id, first = learn(G.S, id), got = P.sweepAch(G.S); save(); const n = nextUp(ids.indexOf(id)); if (got.length) setTimeout(() => toast(`Achievement: ${got.map(a => ACHIEVEMENTS[a].name).join(', ')}`), 700);
  return `<p class="row">${n ? `<button class="btn hot" data-do="lessonNext:${n}">Next: ${esc(LESSONS[n].name)}</button>` : ''}<button class="btn ${n ? 'alt' : 'hot'}" data-do="lessonOut">${T.here ? 'Back to the match' : 'That will do'}</button>${first ? '<span class="gold">+5 shards</span>' : ''}</p>`;
}
// --- at the table
const tell = (html, cls = '') => { const e = $('#teach'); if (e) { e.className = 'teach ' + cls; e.innerHTML = `${moth()}<div>${html}</div>`; $('.btn', e)?.focus({ preventScroll: true }); } };
function table() {
  const { id, n } = T, L = LESSONS[id], q = L.steps[n], me = T;
  openMatch({ cfg: stepCfg(id, n), moves: [], kind: 'lesson', lesson: id, show: !!q.show, vsName: L.name, sub: L.steps.length > 1 ? `Lesson, ${n + 1} of ${L.steps.length}` : 'Lesson', prompt: 'Choose your card, and then a cell.', judge(after, log, mv) {
    if (T !== me) return; const ok = judge(id, n, after, log, mv), last = n === L.steps.length - 1; snd.play(ok ? 'concord' : 'hush');
    tell(ok ? `<p><b class="gold">That’s it.</b> ${esc(q.yes)}</p>${last ? finish() : '<p class="row"><button class="btn hot" data-do="lessonStep:1">Go on</button></p>'}` : `<p>${esc(q.no)}</p><p class="row"><button class="btn hot" data-do="lessonStep:0">Try again</button></p>`, ok ? 'right' : 'wrong');
  } }, () => leave());
  tell(`<p>${esc(q.ask)}</p>`);
}
// --- away from the table
const board = (html, label) => { const o = sheet(`<div class="tome">${html}</div>`, { hold: true, wide: true, label: `Lesson: ${label}` }); return o; };
const head = (id, text) => `<header class="mothsays">${moth()}<div><h2>${esc(LESSONS[id].name)}</h2><p aria-live="polite">${text}</p></div></header>`, out = '<button class="btn alt" data-do="lessonOut">Leave the lesson</button>';
const KINDS = {
  weigh() {
    const L = LESSONS.weigh, p = (T.pick ??= []), w = handWeight(p), ok = p.length === 5 && w <= WEIGHT_LIMIT && p.includes(L.must), says = ok ? esc(L.yes) : w > WEIGHT_LIMIT ? `That weighs ${w}, and ${WEIGHT_LIMIT} is the most a hand can weigh. Put something back.` : p.length === 5 && !p.includes(L.must) ? 'Light enough, but Orsolya is not in it.' : esc(L.ask);
    board(`${head('weigh', says)}<div class="scale ${w > WEIGHT_LIMIT ? 'over' : ''}"><span class="pips" aria-hidden="true">${Array.from({ length: Math.max(w, WEIGHT_LIMIT) }, (_, i) => `<i class="${i < w ? 'on' : ''} ${i >= WEIGHT_LIMIT ? 'too' : ''}"></i>`).join('')}</span><b>Weight ${w} of ${WEIGHT_LIMIT}</b><span>${p.length} of 5 cards</span></div><div class="cards pick eight">${L.from.map(c => `<div class="${p.includes(c) ? 'inn' : ''}" ${p.includes(c) ? 'data-why="In hand"' : ''}>${cardHTML(c, { el: 'button', plain: true, attrs: `data-do="lessonPick:${c}" aria-pressed="${p.includes(c)}"` })}<div class="nm">Weighs ${RARITIES[hatch(c).rarity].weight}</div></div>`).join('')}</div>${ok ? finish() : `<p class="row">${out}</p>`}`, L.name);
  },
  rank() {
    const L = LESSONS.rank, c = hatch(L.card), v = (T.v ??= c.values.slice()), at = T.at || 1, from = T.from ?? null, what = at === 1 ? 'move' : at === 2 ? 'plus' : '';
    const says = at === 1 ? (from === null ? 'A card learns by being played: one point for a match, two more for winning it, and one for each capture. This mosshog has learnt enough for its second rank. It may move one point. Choose an edge that can spare it.' : `One from the ${EDGE[from]}. Now choose the edge that should have it.`) : at === 2 ? 'The third rank is better: one more point, wherever you like.' : 'The fourth rank moves another point, and the fifth adds one more. A master steps out over its own frame. You can always choose again for a few shards, and your rivals have been practising too.';
    const edge = d => { const can = what === 'plus' ? v[d] < 9 : from === null ? v[d] > 1 : d !== from && v[d] < 9, to = v[d] + (what === 'move' && from === null ? -1 : 1); return `<button class="g${d} ${d === from ? 'from' : ''}" data-do="lessonEdge:${d}" ${can || d === from ? '' : 'disabled'} aria-label="${EDGE[d]}, ${v[d]}"><b>${v[d]}</b>${d === from ? `<i>${v[d] - 1}</i>` : can ? `<i>${to}</i>` : ''}</button>`; };
    board(`${head('rank', says)}<div class="ranked">${cardHTML(L.card, { plain: true, vals: v, base: c.values, rank: at })}${what ? `<div class="growing"><div class="rose4">${[0, 1, 2, 3].map(edge).join('')}</div><p><b>Ready for rank ${at + 1}.</b></p></div>` : ''}</div>${what ? `<p class="row">${out}</p>` : finish()}`, L.name);
  },
  nest() {
    const [a, b] = LESSONS.nest.pair, A = hatch(a), B = hatch(b), dir = T.dir || 'below', x = cross(childId(a, b, dir)), id = childId(a, b, 'right'), at = T.at || 0, first = dir === 'left' || dir === 'above' ? [b, a] : [a, b], k = hatch(id);
    const says = [x.ten ? `${x.near[0]} and ${x.near[1]} make ten, so an ability will wake in the child. Lay the egg.` : `Two of your cards can have a child. Lay them edge to edge: here ${x.near[0]} touches ${x.near[1]}. Turn the second card until the edges that touch make exactly 10.`, 'You keep both cards. The egg needs warming, and what warms it is matches: two for a first child, won or lost. Play one.', 'You can hear it in there. One more.', 'It is ready.', `It has the ${esc(A.name)}’s left side and its ${k.values[3]}, and the ${esc(B.name)}’s right side and its ${k.values[1]}. Top and bottom are half way between the two. And it woke with ${ABILITIES[k.ability].name}.`][at];
    const turn = [['right', 'To the right'], ['below', 'Below'], ['left', 'To the left'], ['above', 'Above']];
    board(`${head('nest', says)}<div class="nestle">${at === 0 ? `${nested(`<div class="pair ${dir === 'left' || dir === 'right' ? 'right' : 'below'}">${first.map(c => `<div class="pslot">${cardHTML(c, { plain: true })}</div>`).join('')}<b class="join ${x.ten ? 'ten' : ''}">${x.near[0]} + ${x.near[1]} = ${x.near[0] + x.near[1]}</b></div>`)}<div class="chips" role="group" aria-label="Where the second card lies">${turn.map(([d, n]) => `<button data-do="lessonTurn:${d}" class="${d === dir ? 'on' : ''}">${n}</button>`).join('')}</div>` : at < 4 ? nested(eggSVG(id, at - 1, 2), 'twigs') : `<div class="newborn">${cardHTML(a, { plain: true })}${cardHTML(id, { plain: true })}${cardHTML(b, { plain: true })}</div>`}</div>
      ${at === 4 ? `<p>${esc(ABILITIES[k.ability].text)} ${unlocked(G.S, 'nest') ? 'Your own nest is waiting, in the bar at the top.' : 'Your own nest opens with your first crest. There is more room in it with each crest after that.'}</p>${finish()}` : `<p class="row">${at === 0 ? `<button class="btn hot" data-do="lessonGo" ${x.ten ? '' : 'disabled'}>Lay the egg</button>` : `<button class="btn hot" data-do="lessonGo">${at === 3 ? 'Hatch it' : 'Play a match'}</button>`}${out}</p>`}`, 'The nest');
  },
  read() { const L = LESSONS[T.id]; board(`${head(T.id, esc(L.says[0]))}<div class="leafed">${L.cards ? `<div class="newborn">${[L.cards[1], L.cards[0], L.cards[2]].map(c => cardHTML(c, { plain: true })).join('')}</div>` : `<img class="${L.pic[0] === 'cuts' || L.pic[0] === 'people' ? 'whole' : ''}" src="${asset(...L.pic)}" alt="">`}<p>${esc(L.says[1])}</p></div>${finish()}`, L.name); },
};
const here = () => { const at = G.at, tab = G.codex; return () => { if (tab) G.codex = tab; G.go(at || 'codex'); }; };
on({
  lesson: id => begin(id, here()),
  /** From the offer of a match: when the lesson is over, the same offer is made again. */
  lessonHere(id) { const at = G.at || 'world', ask = G.reask; begin(id, () => { G.go(at); ask?.(); }); if (T) T.here = true; },
  lessonStep(d) { if (!T) return; T.n += +d; table(); }, lessonNext(id) { const { back, here } = T; begin(id, back); T.here = here; }, lessonOut: () => leave(),
  lessonPick(c) { const p = T.pick; T.pick = p.includes(c) ? p.filter(x => x !== c) : p.length < 5 ? [...p, c] : p; snd.play('pick'); KINDS.weigh(); },
  lessonEdge(d) { d = +d; const v = T.v, at = T.at || 1; if (at === 2) { v[d]++; T.at = 3; snd.play('concord'); } else if (T.from == null) T.from = d; else if (T.from === d) T.from = null; else { v[T.from]--; v[d]++; T.from = null; T.at = 2; snd.play('boost'); } KINDS.rank(); },
  lessonTurn(d) { T.dir = d; snd.play('pick'); KINDS.nest(); }, lessonGo() { T.at = (T.at || 0) + 1; snd.play(T.at === 4 ? 'concord' : T.at === 1 ? 'place' : 'tap'); KINDS.nest(); },
  hush(id, t) { G.S.taught[id] = 0; save(); t.closest('.tutor')?.remove(); },
});
G.lessons = ids; // the end-to-end tests walk through all of them
