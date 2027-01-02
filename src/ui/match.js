// The table. Holds no rules of its own: every change on screen comes from the engine's event log.
import { ahead } from './pictures.js';
import { sofar } from './account.js';
import { view as scenery } from './choosing.js';
import { G, $, $$, on, esc, asset, land, cardHTML, backHTML, wait, sheet, closeSheet, save, inspect, papered, rulesHTML, sealPic, faceOf, keepPic } from './core.js';
import { faceHTML, pull } from './faces.js';
import { createMatch, play, isLegal, isOver, winner, score, sideValues, view, vowable, vowKept, valuesIn } from '../engine/table.js';
import { CARD, CONCORDS } from '../data/cards.js';
import { PEOPLE, HOLDS } from '../data/world.js';
import { RULES, TERRAIN, ELEMENTS } from '../engine/constants.js';
import { KEEPSAKES } from '../data/keepsakes.js';
import { TRIALS } from '../data/trials.js';
import { LAWS, RING, turnEdge, onward } from '../engine/laws.js';
import { glyph, ELEMENT } from './glyphs.js';
import { echo } from '../game/mirror.js';
import { askMove, askVow, askSolve } from './think.js';
import * as snd from './audio.js'; import { horn } from './horn.js';
import * as fx from './fx.js';
import { fusedChild, hatch, isBred } from '../engine/breed.js';
import { nick } from '../game/life.js';
import { lesson, tenLesson } from '../game/lesson.js';
import { foretell, tell } from '../game/foretell.js';
import { entrance, leave } from './entrance.js';
import { meeting } from './bonds.js'; import { opening, closing } from './deal.js';
import { settled } from '../game/rank.js';

/** Matches with nothing at stake: they are never kept half-played, and may be left at any time. */
const FREE = ['puzzle', 'letter', 'replay', 'lesson'];

/** The words for a guardian's law. */
const lawOf = id => Object.values(TRIALS).find(t => t.law === id);
/** Where the guardian will walk next, as the board stands. */
const treads = (sure = '') => `<span class="treads ${sure}" aria-hidden="true"></span>`, nextStep = () => (M.st.law === 'walk' && !isOver(M.st) ? LAWS.walk.next(M.st)[1] : -1);
/** The turning light: how far round its beam has come (M.aim holds it back while a turn is being shown), the cells it will fall on next, and how it is drawn. */
const aim = () => M.aim ?? M.st.placed, due = () => (M.st.law === 'beam' && aim() < 8 ? LAWS.beam.next({ placed: aim() }).slice(1) : []), swing = n => [-130, -90, -50, 0, 50, 90, 130, 180][n % 8] + 360 * Math.floor(n / 8);
/** The Slow Hand's arms, which lie under the cards, and on the edge a ring between each cell and the next, pointing the way it will turn; they keep clear of the numbers. */
const UNDER = { haul: 'hand-arms', weld: 'forge-rail' }, arms = () => (UNDER[M.st.law] ? `<img class="arms" src="${asset('table', UNDER[M.st.law])}" alt="">` : ''), way = ['right', 'right', 'down', 'down', 'left', 'left', 'up', 'up'];
const flow = () => (UNDER[M.st.law] ? RING.map((a, k) => { const b = RING[(k + 1) % 8], x = (a % 3 + b % 3) / 2, y = (((a / 3) | 0) + ((b / 3) | 0)) / 2, out = v => (v === 0 ? 0.24 : v === 2 ? 0.76 : 0.5); return `<i class="flow ${way[k]}" aria-hidden="true" style="left:calc(var(--pad) + ${x + out(x)}*var(--c) + ${x}*var(--gap));top:calc(var(--pad) + ${y + out(y)}*var(--c)*1.2 + ${y}*var(--gap))"></i>`; }).join('') : '');
const rays = () => (M.st.law === 'beam' && aim() < 8 ? `<span class="rays o${M.st.cells[4].owner}" aria-hidden="true"><i style="transform:rotate(${swing(aim())}deg)"><b></b><b></b></i></span>` : '');
let M = null; // { m, st, shown, sel, busy, done, token }
/** The beam over the board: whose turn it is, and one stone for every card that counts, round for yours and pointed for theirs. Places and colours belong to the player, so at a shared table they stay put when the hands change over. */
const beam = () => `<div class="beam" id="tl" role="img"><b id="sa">5</b><div><span class="turn"></span><span class="gems"></span></div><b id="sz">5</b></div>`;
function tally() {
  const e = $('#tl'); if (!e) return; const { m, st } = M, s = score(st), over = isOver(st), to = M.vowing ?? (over || M.deals || m.kind === 'replay' ? -1 : st.turn), local = m.kind === 'local', was = e.dataset.to, g = $('.gems', e), n = s[0] + s[1];
  const text = m.kind === 'replay' ? 'Replay' : over ? 'Nine cards down' : M.deals ? 'The deal' : local ? (to ? 'Player two' : 'Player one') : to === 0 ? (M.vowing === 0 ? 'Make your vow' : 'Your turn') : 'Their turn';
  e.dataset.to = to; $('.turn', e).textContent = text; e.setAttribute('aria-label', `${text}. ${myName(m)} ${s[0]}, ${foeName(m)} ${s[1]}.`);
  while (g.children.length < n) g.append(document.createElement('i')); while (g.children.length > n) g.lastChild.remove();
  [...g.children].forEach((x, i) => { const k = i < s[0] ? 'a' : 'z'; if (x.dataset.k !== k) { if (x.dataset.k) { x.classList.remove('lands'); void x.offsetWidth; x.classList.add('lands'); } x.dataset.k = k; } });
  [['#sa', s[0]], ['#sz', s[1]]].forEach(([q, v]) => { const x = $(q); if (x.textContent !== `${v}`) { x.textContent = v; x.classList.remove('bump'); void x.offsetWidth; x.classList.add('bump'); } });
  $$('.match .sit').forEach(x => x.classList.toggle('on', x.classList.contains(to ? 'z' : 'a') && to >= 0)); $('.match').dataset.to = to;
  if (to === 0 && was !== '0' && was !== undefined && !local) { const h = $('#hm'); h.classList.remove('ready'); void h.offsetWidth; h.classList.add('ready'); }
}
const foeName = m => m.vsName || PEOPLE[m.npc]?.name || (m.kind === 'local' ? 'Player two' : 'Rival');
const myName = m => (m.kind === 'local' ? 'Player one' : 'You');

const keepChip = (m, p) => (m.cfg.keep?.[p] ? `<button class="btn alt sm kc${p}" data-do="keepInfo:${m.cfg.keep[p]}" title="${KEEPSAKES[m.cfg.keep[p]].name}">${keepPic(m.cfg.keep[p])}<span>${KEEPSAKES[m.cfg.keep[p]].name}</span></button>` : '');
/** Habits that help at the table: only on the road, once each per match, and only on your turn. */
const ROAD = ['story', 'stage', 'feat', 'gauntlet', 'wild', 'home', 'trial', 'mirror'], lastMine = m => { let t = m.cfg.first, at = -1; m.moves.forEach((_, i) => { if (t === 0) at = i; t = 1 - t; }); return at; };
function aids() {
  const e = $('#aids'); if (!e) return; const { m, st } = M, on = ROAD.includes(m.kind), H = G.S.habits, used = m.used || {}, mine = on && myTurn(), left = st.open - st.placed;
  e.innerHTML = (on ? keepChip(m, 0) : '') + (on && H.includes('nerves') && !used.back ? `<button class="btn alt sm" data-do="takeBack" ${mine && lastMine(m) >= 0 ? '' : 'disabled'}>Take back</button>` : '') + (on && H.includes('count') && !used.count ? `<button class="btn alt sm" data-do="countOut" ${mine && left <= 4 ? '' : 'disabled'}>Count it out</button>` : '');
}
/** Start or resume a match. `m.moves` may already hold moves. onEnd(m) fires once when it finishes. */
export function openMatch(m, onEnd) {
  const token = {}; let st = createMatch(m.cfg); for (const mv of m.moves) st = play(st, mv);
  M = { m, st, sel: null, busy: false, token, onEnd, peek: null };
  ahead(m.cfg.hands.flat().filter(Boolean).flatMap(c => ['cards/' + c, 'stand/' + c]));
  const hot = m.kind === 'local' || m.kind === 'letter';
  const hold = HOLDS[m.hold] ? m.hold : 'title', twin = m.kind === 'mirror', sitter = (who, k) => `<div class="sit ${k}" aria-hidden="true">${faceHTML(who, { cls: twin && k === 'z' ? 'wet' : '' })}</div>`;
  const beast = m.trial ? TRIALS[m.trial].card : m.wild || (m.home && !isBred(m.home) ? m.home : null), across = m.npc || m.face ? faceOf(m.npc || m.face) : hot || beast || m.home || ['puzzle', 'lesson'].includes(m.kind) ? null : 'stranger';
  $('#app').innerHTML = `<div class="match bgd ${twin ? 'twinned' : ''} ${m.kind === 'lesson' ? 'teaching' : ''} ${m.kind === 'lesson' && !m.show ? 'alone' : ''} ${['heart', 'vow'].includes(m.lesson) ? 'counted' : ''}" style="background-image:linear-gradient(#0c061466,#0c0614a6),url(${land(hold)});${['beam', 'tray-a', 'tray-z', 'gem-a', 'gem-z', 'point'].map(k => `--${k}:url(${asset('table', 'hud-' + k)})`).join(';')}">
    <div class="side z">${across ? faceHTML(across, { cls: twin ? 'wet' : '' }) : ''}<div class="grow"><div class="who">${esc(foeName(m))}</div>${m.sub ? `<div class="sub">${esc(m.sub)}</div>` : `<div class="sub inforce" style="--n:${Object.keys(RULES).filter(k => m.cfg.rules[k]).length || 1}">${(l => (l.length ? l : ['base']).map(k => sealPic(k)).join('') + `<span>${l.map(k => RULES[k].name).join(', ') || 'Classic rules'}</span>`)(Object.keys(RULES).filter(k => m.cfg.rules[k]))}</div>`}</div>${keepChip(m, 1)}${horn('far')}<button class="btn alt sm upper" data-do="sofar" aria-label="What happened, and why">Why?</button><button class="btn alt sm" data-do="rules">Rules</button><button class="btn alt sm" data-do="leave">Leave</button></div>
    ${m.kind === 'lesson' ? '<section class="teach" id="teach" role="status"></section>' : ''}${across ? sitter(across, 'z') : beast ? `<div class="looms ${m.trial ? 'vast' : ''}" aria-hidden="true"><img src="${asset('cuts', beast)}" alt=""></div>` : ''}${hot ? '' : sitter('you', 'a')}<div class="hand theirs" id="hz"></div>${beam()}<div class="board" id="bd" style="background-image:url(${asset('table', 'board-' + hold)})"></div><div class="hand mine" id="hm"></div>
    <div class="aids" id="aids"></div><div class="side a">${horn('near')}<span class="grow say" id="s2" style="background:none;padding:0;text-align:left" role="status"></span><button class="btn alt sm" data-do="sofar" aria-label="What happened, and why">Why?</button></div><div class="say" id="sy" role="status"></div></div>`;
  M.hot = hot; snd.music(m.trial || PEOPLE[m.npc]?.keeper || m.kind === 'cup' ? 'duel' : 'match'); draw(); begins(m, across, beast, hot);
}
/** A new match opens with the two players, the needle and the deal; one taken up again goes straight on. */
async function begins(m, across, beast, hot) {
  const k = M.token, f = m.cfg.first;
  if (!m.moves.length && !m.cfg.vows && !FREE.includes(m.kind)) {
    M.busy = M.deals = true; tally(); const them = across ? asset('people', across) : beast ? asset('cuts', beast) : '';
    await opening(f, [{ name: myName(m), pic: hot ? '' : asset('people', 'you') }, { name: foeName(m), pic: them, cut: !across }], f || hot ? `${f ? foeName(m) : myName(m)} opens` : 'You open');
    if (M?.token !== k) return; M.busy = M.deals = false;
  }
  vows();
}
/** The Vow: second player first, then the opener. Vows live in cfg so replays and saves carry them. */
async function vows() {
  const { m } = M, k = M.token; if (!m.cfg.rules.vow || m.cfg.vows) return proceed();
  const local = m.kind === 'local', order = [1 - m.cfg.first, m.cfg.first], got = (M.vow = [null, null]); M.busy = true;
  for (const p of order) {
    if (p === 0 || local) { say(`${local ? `<b>${p ? 'Player two' : 'Player one'}</b>, n` : '<b>The Vow.</b> N'}ame a cell. Hold it at the end and it counts as one more.`); M.vowing = p; draw(); got[p] = await new Promise(ok => (M.vowed = ok)); M.vowing = null; snd.play('pick'); }
    else { say(`${esc(foeName(m))} is making a vow.`); draw(); const [c] = await Promise.all([askVow(M.st, got[0] ?? undefined, { ...m.ai, seed: m.seed || Date.now() % 9973 }), wait(500)]); if (M?.token !== k) return; got[p] = c; snd.play('shield'); draw(); }
    if (M?.token !== k) return;
  }
  m.cfg = { ...m.cfg, vows: got }; M.st = createMatch(m.cfg); M.busy = false; proceed();
}
export const inMatch = () => !!M; G.table = () => M; // G.table lets the end-to-end tests read the position
export function endTable() { M = null; leave(); }
const bottom = () => (M.m.kind === 'local' ? M.st.turn : 0);
function say(t) { if (M) for (const q of ['#sy', '#s2']) $(q).innerHTML = t; } // one for a tall phone and one for everything else: the page shows whichever fits, also when the phone is turned during a match
/** A card's name in the running commentary: yours by the names you gave them, everyone else's by their kind. */
const yours = c => (M?.m.kind === 'local' ? '' : typeof c === 'string' ? nick(G.S, c) : c.from === 0 ? nick(G.S, c.id) : ''), nm = c => `<b>${esc(yours(c) || hatch(c.id || c).name)}</b>`;

function cellHTML(i) {
  const c = M.st.cells[i], g = M.st.ground[i], el = ELEMENTS[g];
  const chip = c && g ? `<span class="chip el ${g}" title="${el?.name || TERRAIN[g].name}">${el ? glyph(ELEMENT, g) : g === 'ice' ? '❄' : '▲'}</span>` : '';
  const can = !c && g !== 'void' && ((M.sel !== null && !M.busy) || (M.vowing !== null && M.vowing !== undefined));
  return `<button class="cell ${due().includes(i) ? 'due' : ''} ${i === 4 ? 'heart' : ''} ${TERRAIN[g] ? g : ''} ${can ? 'can' : ''}" data-cell="${i}" data-do="cell:${i}" data-quiet="1" ${flagged(i) ? 'data-vow="1"' : ''} aria-label="${c ? '' : `Empty cell ${i + 1}${i === 4 ? ', the heart' : ''}${g ? ', ' + (el?.name || TERRAIN[g].name) : ''}${due().includes(i) ? ', lit next' : ''}`}">${c ? cardHTML(c.id, { owner: c.owner, vals: sideValues(M.st, i), ...(c.giant ? { base: c.def.values } : brought(c.from, c.id)), spent: c.def.ability === 'bulwark' && !c.shield, silent: c.silent, cls: c.giant ? `giant g-${M.st.law}` : '' }) : g ? `<span class="tl" style="background-image:url(${asset('table', 'tile-' + g)})"></span><span class="gt">${el ? `<i class="el ${g}">${glyph(ELEMENT, g)}</i>` : ''}${el?.name || TERRAIN[g].name}</span>` : ''}${chip}${flagged(i)}${nextStep() === i ? treads() : ''}</button>`;
}
/** Small flags showing who vowed which cell. */
function flagged(i) { const v = M.st.vows || M.vow; if (!v) return ''; const b = bottom(); return [0, 1].filter(p => v[p] === i).map(p => `<span class="vow v${p} ${M.st.cells[i]?.owner === p ? 'held' : ''}" title="${p === b ? 'Your vow' : 'Their vow'}"></span>`).join(''); }
function draw() {
  const { st, m } = M; snd.warmth(st.placed < 3 ? 0 : st.placed < 6 ? 1 : 2); const b = bottom(), shown = view(st, m.kind === 'local' ? b : 0), my = m.kind === 'local' ? st.hands[b] : st.hands[0], th = m.kind === 'local' ? shown.hands[1 - b] : shown.hands[1];
  $('#bd').innerHTML = arms() + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(cellHTML).join('') + [...st.walls].map(k => [(k / 9) | 0, k % 9]).map(([a, c]) => { const grown = st.law === 'walk' && !(m.cfg.board?.walls || []).some(w => Math.min(...w) === a && Math.max(...w) === c), v = c - a === 3, r = (a / 3) | 0, k = a % 3; return `<span class="${grown ? 'briar' : 'wall'} ${v ? 'flat' : ''}" style="${v ? `left:calc(var(--pad) + ${k}*(var(--c) + var(--gap)) + 6%);width:calc(var(--c) - 8%);top:calc(var(--pad) + ${r + 1}*(var(--c)*1.2 + var(--gap)) - 9px);height:12px` : `top:calc(var(--pad) + ${r}*(var(--c)*1.2 + var(--gap)) + 5%);height:calc(var(--c)*1.2 - 10%);left:calc(var(--pad) + ${k + 1}*(var(--c) + var(--gap)) - 9px);width:12px`}"></span>`; }).join('') + rays() + flow();
  welds();
  const slot = (id, o, mine, gone) => gone ? '<div class="slot gone" aria-hidden="true"></div>' : `<div class="slot ${mine && M.sel === id ? 'sel' : ''}">${id ? cardHTML(id, { owner: o, vals: brought(o, id).base, ...brought(o, id), el: 'button', attrs: mine ? `data-do="pick:${id}" data-quiet="1"` : `data-do="inspectAny:${id}"` }) : backHTML()}</div>`;
  /* a card that has been played leaves its place empty, so the others never move */ const laid = (left, from, o, mine) => (left.every(Boolean) && new Set(from).size === from.length ? from.map(id => slot(id, o, mine, !left.includes(id))) : from.map((_, i) => slot(left[i], o, mine, i >= left.length))).join('');
  $('#hm').innerHTML = laid(my, m.cfg.hands[b], b, true); $('#hm').classList.toggle('wait', !myTurn());
  $('#hz').innerHTML = laid(th, m.cfg.hands[1 - b], 1 - b, false); for (const [q, o] of [['#hm', b], ['#hz', 1 - b]]) $(q).classList.toggle('red', o === 1);
  aids(); tally(); feels(0, M.sel !== null && myTurn() ? 'think' : '');
}
/** What a player's face is doing, 0 you and 1 them: for `ms`, or until told otherwise. */
const feels = (p, mood, ms) => { for (const e of $$(p ? '.match .sit.z .face,.match .side.z .face' : '.match .sit.a .face')) pull(e, mood, ms); };
const myTurn = () => M && !M.busy && !isOver(M.st) && (M.m.kind === 'local' || M.st.turn === 0);
async function proceed() {
  const k = M.token; if (M.m.kind === 'replay') { M.busy = true; return draw(); }
  if (isOver(M.st)) return finish();
  if (M.m.judge && M.st.turn !== 0) { M.busy = true; return draw(); }
  if (M.m.kind === 'letter' && M.st.turn !== 0) { M.onEnd?.(M.m, 'sent'); return; }
  if (M.m.kind === 'local' || M.st.turn === 0) { M.busy = false; draw(); say(M.m.kind === 'local' ? `<b>${M.st.turn ? 'Player two' : 'Player one'}</b>, choose a card.` : M.m.prompt || (M.m.kind === 'story' && !G.S.tally.played ? lesson(M.st) : M.st.rules.converge && !G.S.learnt.includes('converge') && ['story', 'wild', 'stage'].includes(M.m.kind) && tenLesson(M.st) ? tenLesson(M.st) : M.m.moves.length ? 'Your turn. Choose a card.' : 'You open. Choose a card.') + (M.st.rules.storm && [2, 5].includes(M.st.placed) ? ' <b>The Stormwheel turns as soon as it lands.</b>' : '')); return; }
  const twin = M.m.kind === 'mirror', same = twin && echo(M.st, M.m.moves.at(-1)); M.busy = true; draw(); say(same ? 'It does the same.' : twin ? 'It can’t do the same. It has to think.' : `${esc(foeName(M.m))} is thinking.`); feels(1, same ? '' : 'think');
  const [mv] = await Promise.all([same || askMove(M.st, { taste: !['day', 'puzzle', 'lesson', 'book', 'mirror'].includes(M.m.kind), ...M.m.ai, seed: M.m.moves.length * 31 + (M.m.seed || Date.now() % 9973) }), wait(620)]);
  if (M?.token !== k) return; await commit(mv);
}
/** What a card's ranks have made of it at this table: its numbers before anything happened to them, and how many studs it wears. */
const brought = (who, id) => { const g = M.st.grown?.[who]?.[id]; return { base: valuesIn(M.st, who, id), rank: g ? (who === 0 ? settled(G.S, id) : 1 + 2 * g.reduce((a, b) => a + b, 0)) : 1 }; };
async function commit(mv) {
  const k = M.token, before = M.st, log = [], who = before.turn; const after = play(before, mv, log), judge = M.m.judge;
  M.busy = true; M.sel = null; M.peek = null; feels(1, ''); M.aim = before.placed; M.m.moves.push({ card: mv.card, cell: mv.cell });
  if (!FREE.includes(M.m.kind)) { G.S.live = { ...M.m, onEnd: undefined }; save(); }
  if (CARD[mv.card]?.rarity === 'legendary' && !['puzzle', 'replay', 'lesson'].includes(M.m.kind) && !(M.came ??= new Set()).has(who + mv.card)) { M.came.add(who + mv.card); /* each player's own: a rival may hold the same card */ const t = await entrance(mv.card, who, yours(mv.card) && who === 0 ? yours(mv.card) : ''); if (M?.token !== k) return leave(); if (t) { await wait(t); if (M?.token !== k) return leave(); } }
  // Show the card arriving before its battle resolves.
  const tmp = { ...before, cells: before.cells.slice(), hands: after.hands, ground: before.ground }; const mid = ({ v: valuesIn(before, who, mv.card) });
  const now = after.cells[log.reduce((i, e) => (e.t === 'haul' ? onward(i) : e.t === 'walk' && e.from === i ? e.cell : i), mv.cell)]; // wherever the board has moved it to
  tmp.cells[mv.cell] = { id: mv.card, def: CARD[mv.card], owner: who, from: who, v: mid.v, shield: CARD[mv.card].ability === 'bulwark' && !!before.rules.abilities, silent: false, age: 0, late: now?.late, lit: now?.lit, mate: -1 }; tmp.placed++;
  M.st = tmp; draw(); snd.play('place', CARD[mv.card].element); $(`[data-cell="${mv.cell}"] .card`)?.classList.add('drop'); fx.land(mv.cell, CARD[mv.card].element); if (who === 0) hail(mv.cell, yours(mv.card)); await wait(330);
  let n = 0, took = 0; const words = [];
  for (const e of log) {
    if (M?.token !== k) return; const c = M.st.cells[e.cell], el = () => $(`[data-cell="${e.cell}"]`);
    if (e.t === 'capture') {
      M.st.cells = M.st.cells.slice(); M.st.cells[e.cell] = { ...c, owner: e.to }; const by = M.st.cells[e.by]?.def.element, ten = e.how === 'ten'; took++; const hit = e.how === 'seam' ? 0 : fx.strike(e.by, e.cell, ten ? 'gold' : by, e.depth); if (hit) { await wait(hit); if (M?.token !== k) return; } if (e.depth && e.how !== 'seam') fx.bolt(e.by, e.cell, by); redo(e.cell, e.dir === 0 || e.dir === 2 ? 'flipv' : 'flip'); met(e); fx.burst(e.cell, by, e.dir, e.how === 'ten'); if (e.how === 'ten') fx.thud(); $$('#bd .weld').forEach(x => x.remove()); welds();
      const why = e.how === 'ten' ? `${e.at} + ${e.df} = 10` : e.how === 'riposte' ? 'Riposte!' : e.how === 'seam' ? 'Falls with it' : e.how === 'weld' ? 'The Forge keeps both' : e.how === 'level' ? `${e.at} meets ${e.df}` : `${e.at} ${before.rules.eclipse ? 'under' : 'beats'} ${e.df}`; badge(el(), (e.depth ? 'Chain: ' : '') + why, e.how === 'ten');
      snd.play(e.how === 'ten' ? 'ten' : 'capture', n++); words.push(`${nm(c)} taken, ${why}${e.depth ? ' by chain' : ''}`); counts(e.cell, e.to); await wait(e.depth ? 620 : 470);
    } else if (e.t === 'shield') { M.st.cells = M.st.cells.slice(); M.st.cells[e.cell] = { ...c, shield: false }; redo(e.cell, 'shake'); badge(el(), 'Bulwark holds'); snd.play('shield'); words.push(`${nm(c)} holds`); await wait(520); }
    else if (e.t === 'ward') { M.st.cells = M.st.cells.slice(); M.st.cells[e.cell] = { ...c, ward: false }; redo(e.cell, 'shake'); badge(el(), 'The buckle holds'); snd.play('shield'); words.push(`${nm(c)} holds`); await wait(520); }
    else if (e.t === 'silence') { M.st.cells = M.st.cells.slice(); M.st.cells[e.cell] = { ...c, silent: true }; redo(e.cell, 'pulse'); badge(el(), 'Silenced'); snd.play('hush'); await wait(380); }
    else if (e.t === 'turn') { M.st.cells = M.st.cells.slice(); M.st.cells[e.cell] = { ...c, v: [c.v[3], c.v[0], c.v[1], c.v[2]] }; redo(e.cell, 'turnq'); badge(el(), 'Turned'); snd.play('hush'); await wait(460); }
    else if (e.t === 'boost' || e.t === 'burn') { const d = e.t === 'burn' ? -1 : e.n || 1; M.st.cells = M.st.cells.slice(); M.st.cells[e.cell] = { ...c, v: c.v.map(x => Math.max(1, Math.min(9, x + d))) }; redo(e.cell, 'pulse'); badge(el(), e.t === 'burn' ? 'Burning, -1' : `${e.why} +${d}`); snd.play(e.t === 'burn' ? 'hush' : 'boost'); await wait(360); }
    else if (e.t === 'fuse' || e.t === 'weld') {
      if (e.t === 'weld') say('<b>The Forge welds.</b>');
      const other = M.st.cells[e.by], kid = fusedChild(c.id, other.id, e.dir), up = x => ({ ...x, v: x.v.map(q => Math.max(1, Math.min(9, q + e.n))) }); fx.weld(e.cell, e.by); snd.play('fuse'); await wait(430); if (M?.token !== k) return;
      M.st.cells = M.st.cells.map((x, i) => (i === e.cell ? { ...up(x), mate: e.by } : i === e.by ? { ...up(x), mate: e.cell } : x)); draw(); $(`[data-cell="${e.cell}"] .card`)?.classList.add('pulse'); $(`[data-cell="${e.by}"] .card`)?.classList.add('pulse'); fx.thud();
      if (kid) { const t = document.createElement('div'); t.className = 'risen'; t.innerHTML = `${cardHTML(kid, { plain: true })}<b>${esc(hatch(kid).name)}</b>`; t.setAttribute('aria-hidden', 'true'); $('.match').append(t); setTimeout(() => t.remove(), G.S.settings.motion ? 1700 / G.S.settings.speed : 300); await wait(1100); } else { badge(el(), e.t === 'weld' ? 'Welded, +1' : e.why ? `Hot Rivet, +${e.n}` : 'Fused, +1', true); await wait(600); }
      words.push(`${nm(c)} and ${nm(other)} ${e.t === 'weld' ? 'are welded' : 'fuse'}${kid ? ` into the ${esc(hatch(kid).name)}` : ''}, ${e.n > 0 ? '+' : ''}${e.n}`);
    }
    else if (e.t === 'walk') {
      const was = $(`[data-cell="${e.from}"] .card`)?.getBoundingClientRect(); M.st.cells = M.st.cells.slice(); M.st.cells[e.cell] = M.st.cells[e.from]; M.st.cells[e.from] = null; if (!e.seed) M.st.walls = new Set(M.st.walls).add(Math.min(e.from, e.cell) * 9 + Math.max(e.from, e.cell)); draw();
      const on = $(`[data-cell="${e.cell}"] .card`), now = on?.getBoundingClientRect(); say(`<b>${esc(hatch(M.st.cells[e.cell].id).name)} walks.</b>`); snd.play('storm');
      if (on && was && G.S.settings.motion) {
        const dx = was.left - now.left, dy = was.top - now.top, at = k => `translate(${dx * (1 - k)}px,${dy * (1 - k)}px)`; on.parentNode.style.zIndex = 6;
        on.animate([{ transform: at(0) }, { transform: at(0.25) + ' translateY(-9%) rotate(-3deg)' }, { transform: at(0.5) }, { transform: at(0.75) + ' translateY(-9%) rotate(3deg)' }, { transform: 'none' }], { duration: 560 / G.S.settings.speed, easing: 'ease-in-out' }); await wait(580); fx.thud();
      } else await wait(200);
    }
    else if (e.t === 'beam') { // the two cells it is pointing at are lit
      $('#bd .rays')?.classList.add('on'); for (const i of e.on) $(`[data-cell="${i}"]`)?.classList.add('lit'); snd.play('beam'); say(e.on.length ? `The light falls on ${e.on.map(i => nm(M.st.cells[i])).join(' and ')}.` : 'The light passes over.'); await wait(e.on.length ? 520 : 340);
    }
    else if (e.t === 'haul') { // the whole edge goes round by one cell, cards and gaps alike
      const was = RING.map(i => $(`[data-cell="${i}"] .card`)?.getBoundingClientRect()), st = { ...M.st, cells: M.st.cells.slice() }; turnEdge(st); M.st = st; draw(); snd.play('haul'); say(e.cell === 4 ? '<b>The Hand gathers.</b>' : '<b>The Eighth Ring turns the edge.</b>');
      if (G.S.settings.motion) { const o = { duration: 540 / G.S.settings.speed, easing: 'cubic-bezier(.5,0,.25,1)' }; was.forEach((a, k) => { const on = a && $(`[data-cell="${onward(RING[k])}"] .card`), b = on?.getBoundingClientRect(); if (on) on.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: 'none' }], o); }); $('#bd .arms')?.animate([{ transform: 'none' }, { transform: 'rotate(7deg) scale(1.03)' }, { transform: 'none' }], o); await wait(560); } else await wait(200);
    }
    else if (e.t === 'flare') { redo(e.cell, 'pulse'); badge(el(), 'Pilot Flame'); snd.play('beam'); words.push(`${nm(c)} flares up`); await wait(460); }
    else if (e.t === 'attune') { M.st.ground = M.st.ground.slice(); M.st.ground[e.cell] = e.element; redo(e.cell, 'pulse'); badge(el(), 'Attuned'); snd.play('boost'); await wait(360); }
    else if (e.t === 'kin') { M.st.cells = M.st.cells.map((x, i) => (x && (i === e.cell || i === e.by) ? { ...x, v: x.v.map(q => Math.min(9, q + 1)) } : x)); redo(e.cell, 'pulse'); redo(e.by, 'pulse'); badge(el(), 'Knows its parent +1', true); snd.play('boost'); await wait(620); }
    else if (e.t === 'concord') { M.st.cells = M.st.cells.map((x, i) => (x && (i === e.cell || i === e.by) ? { ...x, v: x.v.map(q => Math.min(9, q + 1)) } : x)); redo(e.cell, 'pulse'); redo(e.by, 'pulse'); badge(el(), 'Concord: ' + CONCORDS[e.key].name, true); snd.play('concord'); words.push(`<b>Concord: ${esc(CONCORDS[e.key].name)}</b>`); const t = ['puzzle', 'replay'].includes(M.m.kind) ? 0 : await meeting(e.key); if (M?.token !== k) return leave(); await wait(t || 1150); if (M?.token !== k) return leave(); }
    else if (e.t === 'drift') { M.st.ground = after.ground; draw(); say('The ground drifts.'); snd.play('hush'); await wait(320); }
    else if (e.t === 'storm') { snd.play('storm'); M.st.cells = M.st.cells.map(x => x && M.st.keep[x.owner] !== 'vane' ? { ...x, v: [x.v[3], x.v[0], x.v[1], x.v[2]] } : x); draw(); $$('#bd .card').forEach(x => x.classList.add('turnq')); say('<b>The Stormwheel turns.</b>'); await wait(640); }
  }
  if (M?.token !== k) return; M.st = after; M.aim = null; draw(); if (before.law === 'beam' && G.S.settings.motion) $('#bd .rays i')?.animate([{ transform: `rotate(${swing(before.placed)}deg)` }, { transform: `rotate(${swing(after.placed)}deg)` }], { duration: 620 / G.S.settings.speed, easing: 'ease-in-out' });
  if (took > 1) fx.haul(took); if (words.length) { say(words.join('. ') + '.'); await wait(260); } if (M?.token !== k) return; if (judge) { M.busy = true; draw(); return judge(after, log, mv); } proceed();
}
/** The two numbers that met, one on each card, stand out while the blow lands. */
function met(e) { if (e.dir === undefined || e.how === 'seam' || !G.S.settings.motion) return; for (const [cell, d] of [[e.by, e.dir], [e.cell, (e.dir + 2) % 4]]) $(`[data-cell="${cell}"] .card > b.${'nesw'[d]}`)?.classList.add('clash'); }
function redo(i, cls) { const e = $(`[data-cell="${i}"]`); if (!e) return; const t = document.createElement('div'); t.innerHTML = cellHTML(i); e.replaceWith(t.firstChild); $(`[data-cell="${i}"] .card`)?.classList.add(cls); }
/** A card with a name is announced by it. */
function hail(i, name) { const e = name && $(`[data-cell="${i}"]`); if (!e) return; const s = Object.assign(document.createElement('span'), { className: 'hail', textContent: name }), r = e.getBoundingClientRect(), on = $('#bd').parentNode, b = on.getBoundingClientRect(); s.style.left = r.left - b.left + r.width / 2 + 'px'; s.style.top = r.bottom - b.top - r.height * 0.14 + 'px'; s.setAttribute('aria-hidden', 'true'); on.append(s); setTimeout(() => s.remove(), 1500); } // beside the board, not in it: the board is redrawn as play goes on
function welds() { $('#bd').insertAdjacentHTML('beforeend', M.st.cells.map((c, i) => (c && c.mate > i ? `<span class="weld o${c.owner} ${c.mate - i === 1 ? 'side' : 'over'}" style="--r:${(i / 3) | 0};--k:${i % 3}"></span>` : '')).join('')); }
/** A stone crosses from the card that was taken to the beam, and the score changes when it gets there. */
function counts(cell, to) {
  feels(to, 'glad', 1700); feels(1 - to, 'cross', 1700);
  const k = M.token, s = score(M.st), gem = $('#tl .gems')?.children[to === 0 ? s[0] - 1 : s[0]]; if (cell === undefined || !gem || !fx.carry(cell, gem, to, () => M?.token === k && tally())) tally();
  if (M.m.kind !== 'replay') { const e = $(`.match .sit.${to ? 'a' : 'z'}`); if (e) { e.classList.remove('hurt'); void e.offsetWidth; e.classList.add('hurt'); } }
}
function badge(el, t, ten) { if (!el) return; const s = document.createElement('span'); s.className = 'why' + (ten ? ' ten' : ''); s.textContent = t; const r = el.getBoundingClientRect(), b = $('#bd').getBoundingClientRect(); s.style.left = r.left - b.left + r.width / 2 + 'px'; s.style.top = r.top - b.top + r.height / 2 + 'px'; $('#bd').append(s); const w = s.offsetWidth / 2 + 6, x = r.left + r.width / 2; /* never over the edge of the screen */ s.style.left = Math.max(w, Math.min(innerWidth - w, x)) - b.left + 'px'; setTimeout(() => s.remove(), 1100); }
function finish() { const m = M.m, st = M.st; M.busy = true; draw(); const w = winner(st); feels(w, 'glad', 9000); feels(1 - w, 'cross', 9000); const kept = [0, 1].filter(p => vowKept(st, p)); if (kept.length) say(kept.map(p => `${p === bottom() ? 'Your' : 'Their'} vow is kept, +1.`).join(' ')); if (score(st)[0] === score(st)[1]) { $('[data-cell="4"] .card')?.classList.add('pulse'); $('[data-cell="4"]')?.classList.add(w === 0 ? 'win' : 'lose'); say('<b>Level.</b> The heart decides.'); fx.burst(4, st.cells[4]?.def.element, undefined, true); } closing(st.cells.map(c => c?.owner), w); snd.play(m.kind === 'local' || w === 0 ? 'win' : 'lose'); const k = M.token, cb = M.onEnd; setTimeout(() => { if (M?.token === k) cb?.(m, 'over'); }, G.S.settings.motion ? Math.max(800, 1250 / G.S.settings.speed) : 300); }

/** Preview: what would this placement do, straight from the engine. */
function peek(i) {
  clearPeek(); if (!myTurn() || M.sel === null || !isLegal(M.st, { card: M.sel, cell: i })) return; M.peek = i; const e = $(`[data-cell="${i}"]`), log = [], me = M.st.turn, f = foretell(log, play(M.st, { card: M.sel, cell: i }, log), i, me), cls = (c, n) => $(`[data-cell="${c}"]`)?.classList.add(n);
  if (!G.S.settings.hints) return;
  e.insertAdjacentHTML('beforeend', cardHTML(M.sel, { owner: me, vals: brought(me, M.sel).base, ...brought(me, M.sel), cls: 'ghost' })); e.classList.add(f.lost ? 'lose' : 'win'); for (const c of f.won) cls(c, 'win'); for (const c of f.gone) cls(c, 'lose');
  if (f.walks.length) { $$('#bd .treads').forEach(x => x.classList.add('no')); for (const w of f.walks) $(`[data-cell="${w.cell}"]`)?.insertAdjacentHTML('beforeend', treads('sure')); } if (f.beam) { $('#bd .rays')?.classList.add('sure'); for (const c of f.beam.on) cls(c, 'lit'); }
  if (f.round && f.rest !== i) $(`[data-cell="${f.rest}"]`)?.insertAdjacentHTML('beforeend', '<span class="rest" aria-hidden="true"></span>'); if (f.weld) cls(onward(f.weld.by, -f.round), 'fusing'); if (f.fuse) cls(f.fuse.by, 'fusing');
  say(`${tell(f, nm(M.sel), nm, f.fuse && nm(M.st.cells[f.fuse.by]))} ${matchMedia('(hover:none)').matches ? 'Tap again to place.' : ''}`);
}
function clearPeek() { if (M) M.peek = null; $$('#bd .treads').forEach(x => (x.classList.contains('sure') ? x.replaceWith() : x.classList.toggle('no', false))); $$('.ghost,.rest').forEach(x => x.remove()); $('#bd .rays')?.classList.remove('sure'); $$('.cell.win,.cell.lose,.cell.fusing,.cell.lit').forEach(x => x.classList.remove('win', 'lose', 'fusing', 'lit')); }
// Browsers repeat pointerover for a mouse that has not moved whenever the page changes under it; only a real move may preview.
let spot = ''; document.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') spot = 'touch'; }, true);
document.addEventListener('pointermove', e => { if (!M || e.pointerType !== 'mouse') return; const at = e.clientX + ',' + e.clientY; if (at === spot) return; spot = at; const c = e.target.closest?.('.cell'); if (c && M.sel !== null && M.peek !== +c.dataset.cell) peek(+c.dataset.cell); });
document.addEventListener('keydown', e => { if (!M || $('.ov') || $('.scene') || !myTurn()) return; const h = M.st.hands[bottom()]; if (/^[1-5]$/.test(e.key) && h[e.key - 1]) { M.sel = h[e.key - 1]; snd.play('pick'); draw(); } });
on({
  pick(id) { if (!myTurn()) return; if (M.sel === id) return inspect(id); M.sel = id; snd.play('pick'); clearPeek(); draw(); say(`${nm(id)}. Choose a cell, or tap the card again to read it.`); },
  cell(i, t, e) {
    i = +i; if (M?.vowing !== null && M?.vowing !== undefined) { if (vowable(M.st.ground, i)) M.vowed(i); return; } if (M?.st.cells[i]) { G.seeAll = [M.st.cells[i].id]; return inspect(M.st.cells[i].id); }
    if (!myTurn()) return; if (M.sel === null) return say('Choose a card first.'); if (!isLegal(M.st, { card: M.sel, cell: i })) return;
    const touch = matchMedia('(hover:none)').matches && G.S.settings.hints && e.detail; if (touch && M.peek !== i) { snd.play('tap'); return peek(i); }
    commit({ card: M.sel, cell: i });
  },
  keepInfo(k) { sheet(`<div class="kept">${keepPic(k)}<div><h2>${KEEPSAKES[k].name}</h2><p>${KEEPSAKES[k].text}</p><p class="dim"><em>${KEEPSAKES[k].lore}</em></p></div></div>`, { label: KEEPSAKES[k].name }); },
  takeBack() { const m = M.m, at = lastMine(m); if (!myTurn() || at < 0 || m.used?.back) return; m.used = { ...m.used, back: 1 }; m.moves.length = at; let st = createMatch(m.cfg); for (const mv of m.moves) st = play(st, mv); M.st = st; M.sel = M.peek = M.aim = null; M.token = {}; G.S.live = { ...m, onEnd: undefined }; save(); snd.play('hush'); proceed(); say('You take it back. Nobody says anything.'); },
  async countOut() { const m = M.m, k = M.token; if (!myTurn() || m.used?.count || M.st.open - M.st.placed > 4) return; m.used = { ...m.used, count: 1 }; G.S.live = { ...m, onEnd: undefined }; save(); aids(); say('Counting.'); const x = await askSolve(M.st); if (M?.token !== k || !myTurn()) return; if (!x) return say('Too tangled to count.'); M.sel = x.card; draw(); const e = $(`[data-cell="${x.cell}"]`); e?.classList.add('win'); say(`${nm(x.card)}, on the lit cell. ${x.v > 0 ? 'That wins it.' : 'It loses all the same, but by the least.'}`); },
  inspectAny(id) { G.seeAll = [id]; inspect(id); },
  rules() { const T = lawOf(M.m.cfg.law); sheet(`${scenery(land(M.m.hold), 'Rules at this table', M.m.vsName ? `<p>${esc(M.m.vsName)} plays by them too.</p>` : '')}${M.m.moves.length ? '<p><button class="btn alt sm" data-do="sofar">What has happened so far?</button></p>' : ''}${T ? `<p><b class="gold">${esc(T.lawName)}.</b> ${esc(T.lawText)}</p>` : ''}<section class="posted onpaper atable" ${papered('sheet-notice')}>${rulesHTML(M.m.cfg.rules, M.m.cfg.board, RULES, TERRAIN)}</section>${[1, 0].map(p => M.m.cfg.keep?.[p]).map((k, i) => (k ? `<div class="kept small">${keepPic(k)}<p><b class="gold">${i ? 'You carry' : 'They carry'} the ${KEEPSAKES[k].name}.</b> ${KEEPSAKES[k].text}</p></div>` : '')).join('')}`, { label: 'Rules' }); },
  sofar() { sofar(M?.m || G.result?.m); },
  leave() { const free = M.m.kind === 'local' || FREE.includes(M.m.kind); if (free) { const cb = M.onEnd, m = M.m; M = null; return cb?.(m, 'left'); } sheet(`${scenery(land(M.m.hold), 'Leave this match?', `<p>${M.st.placed} of ${M.st.open} cards are down.</p>`)}<div class="ways3"><button data-do="close"><b>Keep playing</b><span>Back to the table.</span></button><button data-do="stepaway"><b>Step away</b><span>It waits for you on the title screen.</span></button><button class="end" data-do="giveup"><b>Give it up</b><span>It counts as a loss. You keep your cards.</span></button></div>`, { label: 'Leave match' }); },
  stepaway() { closeSheet(); const cb = M.onEnd, m = M.m; M = null; cb?.(m, 'away'); },
  giveup() { closeSheet(); const cb = M.onEnd, m = M.m; M = null; cb?.(m, 'forfeit'); },
});
/** Non-interactive playback of a recorded match. */
export async function replayMatch(rec, back) {
  const m = { cfg: rec.cfg, moves: [], kind: 'replay', npc: PEOPLE[rec.vs] ? rec.vs : null, vsName: PEOPLE[rec.vs] ? undefined : rec.vs || 'Rival', sub: 'Replay' };
  openMatch({ ...m, cfg: rec.cfg }, () => back()); const k = M.token; say('Replay');
  for (const mv of rec.moves) { await wait(700); if (M?.token !== k) return; await commit(mv); if (M?.token !== k) return; }
  say('<b>End of replay.</b>');
}
