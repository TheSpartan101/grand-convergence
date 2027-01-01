// The Halls: every mode outside the adventure. Each builds an ordinary match for the same table and engine.
import { behind, G, $, $$, on, esc, asset, cardHTML, sheet, closeSheet, save, toast, faceOf, rulesHTML, sealPic, medalsWon } from './core.js';
import { register, bar, app } from './screens.js';
import * as E from './encounters.js';
import { openMatch, endTable } from './match.js';
import * as snd from './audio.js';
import { CARD, CARDS } from '../data/cards.js';
import { PEOPLE } from '../data/world.js';
import { PUZZLES } from '../data/puzzles.js';
import { RULES, TERRAIN, ELEMENTS, WEIGHT_LIMIT, RARITIES } from '../engine/constants.js';
import { validateHand, handWeight, createMatch, play, isOver, winner, score, replay } from '../engine/rules.js';
import { chooseMove, STYLES } from '../engine/ai.js';
import { rng } from '../engine/rng.js';
import * as P from '../game/progress.js';
import { addEgg, litter, NESTS } from '../game/nest.js';

const EMPTY = { cells: Array(9).fill(null), walls: [] };
const FULL = { converge: true, chain: true, abilities: true, resonance: true, kinship: true, concord: true, vow: true, fuse: true };
const page = html => { app().innerHTML = `<div class="screen" ${behind()}>${bar('halls')}<div class="wrap">${html}</div></div>`; };
const seed = () => (Date.now() % 1e9) | 0;
export function randomHand(R, limit = WEIGHT_LIMIT, pool = CARDS) { for (;;) { const h = R.shuffle(pool).slice(0, 5).map(c => c.id), w = handWeight(h); if (w <= limit && w >= limit - 1) return h; } }
const evens = R => { const b = { cells: Array(9).fill(null), walls: [] }; for (const i of R.shuffle([0, 1, 2, 3, 5, 6, 7, 8]).slice(0, 2)) b.cells[i] = R.pick(Object.keys(ELEMENTS)); return b; };
/** The sign over a room in the Halls: its name, what happens there, its picture, and someone from the cards to show you in. */
const room = (who, name, text, pic) => `<header class="sign hall" style="background-image:linear-gradient(90deg,#1c0f22f0 30%,#1c0f2280 70%,#1c0f2226),url(${asset('table', 'room-' + pic)})"><div><h1>${name}</h1><p>${text}</p></div><img src="${asset('cuts', who)}" alt=""></header>`;
/** A match by letter as it stands: the board from your own side, whose turn it is, and the score. */
const bare = () => `<figure class="laid" style="background-image:url(${asset('table', 'board-unwritten')})"></figure>`, standing = x => { if (!x.cfg.hands[1]) return { board: bare(), says: 'Waiting for them to join' }; const s = replay(x.cfg, x.moves), sc = score(s), w = isOver(s) ? winner(s) : null, me = x.me === 1 ? s.cells.map(c => c && { ...c, owner: 1 - c.owner }) : s.cells; return { board: E.laid('unwritten', x.cfg.board, me) || bare(), mine: !isOver(s) && s.turn === x.me, says: isOver(s) ? (w === x.me ? 'You won' : w === null ? 'Level' : 'They won') : s.turn === x.me ? 'Your move' : 'Their move', score: `${sc[x.me]} to ${sc[1 - x.me]}` }; };
const inforce = C => rulesHTML(C.rules, { cells: C.cells }, RULES, TERRAIN, G.S.learnt);
const home = () => { E.setBack(() => G.go('halls')); G.go('halls'); };

register({
  halls() {
    const S = G.S; snd.music('cup'); E.setBack(() => G.go('halls'));
    const PIC = { duelClassic: 'duelist', duelFull: 'thunderhead', 'go:puzzles': 'key', draft: 'mask', show: 'sphinx', survival: 'pyredrake', cup: 'chandelier', 'go:custom': 'blank', 'go:letters': 'papercrow' }, it = (d, n, t, tag = '') => `<button class="item pic" data-do="${d}"><span class="art" style="background-image:url(${asset('cards', PIC[d])})"></span><div class="grow"><h3>${n}</h3><p class="dim">${t}</p></div>${tag ? `<span class="tag">${tag}</span>` : ''}</button>`;
    page(`<h1>The Halls</h1><p class="dim">Matches with nothing riding on them but shards and pride.</p><div class="cols" style="margin-top:16px"><div class="list">${it('duelClassic', 'Classic', 'Higher wins, nothing else. The game as it was first dealt.')}${it('duelFull', 'Advanced', 'The Law of Ten, chains, abilities, resonance, kinship, the Vow and Fusion.')}${it('go:puzzles', 'Fine print', 'Positions with exactly one winning move.', `${S.puzzles.length} of ${PUZZLES.length}`)}${it('draft', 'Draft duel', 'Fifteen cards face up. Take turns choosing five each, then play.')}${it('show', 'The Chimera Show', 'Nothing but bred cards on either side. Win, and take home an egg from the other table.')}</div><div class="list">${it('survival', 'Survival', 'One hand, one life, harder every time.', `Best ${S.survival}`)}${it('cup', 'The Nine Lamps Cup', 'Eight players, three rounds.', S.cups ? `Won ${S.cups}` : '')}${it('go:custom', 'Your own table', 'Choose the rules, build the board, play a rival or a friend beside you.')}${it('go:letters', 'By letter', 'Play a friend anywhere by sending codes back and forth.')}</div></div>`);
  },
  puzzles() {
    const S = G.S; E.setBack(() => G.go('puzzles'));
    page(`${room('key', 'Fine print', 'It is your move. One placement wins against perfect play; every other loses. Each position has been checked by exhaustive search.', 'fine')}<div class="cols" style="margin-top:16px;gap:12px">${PUZZLES.map((p, i) => `<button class="item pz ${S.puzzles.includes(p.id) ? 'solved' : ''}" data-do="puzzle:${i}">${E.laid('unwritten', p.cfg.board, replay(p.cfg, p.moves).cells)}<div class="grow"><h3>${esc(p.name)}</h3><p class="dim">${p.left} cells left. ${Object.keys(RULES).filter(k => p.cfg.rules[k]).map(k => RULES[k].name).join(', ')}.</p></div>${S.puzzles.includes(p.id) ? '<span class="tag done">Solved</span>' : ''}</button>`).join('')}</div><p><button class="btn alt" data-do="go:halls">Back to the Halls</button></p>`);
  },
  custom() {
    const C = (G.custom ??= { rules: { converge: true, chain: true, abilities: true }, cells: Array(9).fill(null), walls: [], brush: 'ember', foe: 'ai', level: 3, style: 'balanced', theirs: 'random' });
    const brushes = [...Object.keys(ELEMENTS), ...Object.keys(TERRAIN)];
    page(`${room('blank', 'Your own table', 'Choose the rules, build the board, and play a rival, or a friend beside you.', 'bench')}<div class="cols own" style="margin-top:14px"><div><h2>Laws</h2><p class="dim">Light the seals you want to play by.</p><div class="seals">${Object.entries(RULES).map(([k, r]) => `<label><input type="checkbox" id="r-${k}" data-r="${k}" aria-describedby="inforce" ${C.rules[k] ? 'checked' : ''}>${sealPic(k)}<b>${r.name}</b></label>`).join('')}</div><h3>At this table</h3><div id="inforce">${inforce(C)}</div></div><div><h2>Board</h2><p class="dim">Pick a ground, then tap cells. Tap again to clear.</p><div class="brushes">${brushes.map(b => `<button class="${C.brush === b ? 'on' : ''}" aria-pressed="${C.brush === b}" data-do="brush:${b}"><img src="${asset('table', 'tile-' + b)}" alt="">${ELEMENTS[b]?.name || TERRAIN[b].name}</button>`).join('')}</div><div class="edit" style="background-image:url(${asset('table', 'board-title')})">${C.cells.map((c, i) => `<button data-do="paint:${i}" aria-label="Cell ${i + 1}: ${c || 'plain'}" ${c ? `style="background-image:url(${asset('table', 'tile-' + c)})"` : ''}>${c ? `<span>${ELEMENTS[c]?.name || TERRAIN[c].name}</span>` : ''}</button>`).join('')}</div><h2 style="margin-top:22px">Players</h2><label class="set">Against<select id="cfoe">${[['ai', 'A computer rival'], ['local', 'A friend at this screen']].map(([v, n]) => `<option value="${v}" ${C.foe === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>${C.foe === 'ai' ? `<label class="set">Strength<select id="clevel">${[1, 2, 3, 4, 5].map(v => `<option value="${v}" ${C.level === v ? 'selected' : ''}>${E.levelText(v)}</option>`).join('')}</select></label><label class="set">Temperament<select id="cstyle">${Object.keys(STYLES).map(v => `<option value="${v}" ${C.style === v ? 'selected' : ''}>${v[0].toUpperCase() + v.slice(1)}</option>`).join('')}</select></label>` : ''}<label class="set">Their hand<select id="ctheirs"><option value="random">Random and fair</option>${G.S.hands.map((h, i) => `<option value="${i}" ${C.theirs === String(i) ? 'selected' : ''} ${validateHand(h.cards).length ? 'disabled' : ''}>${esc(h.name)}</option>`).join('')}</select></label><p class="row" style="margin-top:16px"><button class="btn hot" data-do="playCustom">Deal</button><button class="btn alt" data-do="go:halls">Back to the Halls</button></p></div></div>`);
    $$('[data-r]').forEach(e => (e.onchange = () => { C.rules[e.dataset.r] = e.checked; $('#inforce').innerHTML = inforce(C); snd.play(e.checked ? 'boost' : 'hush'); }));
    for (const [id, k, f] of [['cfoe', 'foe', String], ['clevel', 'level', Number], ['cstyle', 'style', String], ['ctheirs', 'theirs', String]]) if ($('#' + id)) $('#' + id).onchange = e => { C[k] = f(e.target.value); if (k === 'foe') keep(); };
  },
  letters() {
    const L = Object.values((G.S.letters ??= {}));
    page(`${room('inkwell', 'By letter', 'Play a friend who is somewhere else. You make a code, send it any way you like, and they send one back. Every code is played through the rules when it arrives, so an altered move is refused.', 'post')}<div class="desk"><img class="writing" src="${asset('table', 'plate-desk')}" alt=""><div><h2>Write first</h2><p>You play your active hand, <b>${esc(G.S.hands[G.S.active].name)}</b>, with advanced rules. Your friend moves first.</p><p><button class="btn hot" data-do="newLetter">Make an invitation</button></p></div><div><h2>A letter has come</h2><textarea id="lcode" aria-label="Match code" placeholder="Paste the code your friend sent"></textarea><p class="row"><button class="btn" data-do="openLetter">Open it</button><button class="btn alt" data-do="go:halls">Back to the Halls</button></p></div></div>${L.length ? `<h2>Matches in the post</h2><div class="mailbag">${L.map(x => { const q = standing(x); return `<article>${q.board}<div class="grow"><h3>${q.says}</h3><p class="dim">${q.score ? `${q.score}. ` : ''}Match ${esc(x.id)}, ${x.moves.length === 1 ? '1 card' : `${x.moves.length} cards`} played.</p><p class="row"><button class="btn ${q.mine ? 'hot' : 'alt'} sm" data-do="showLetter:${esc(x.id)}">${q.mine ? 'Play' : 'Open'}</button><button class="btn alt sm" data-do="dropLetter:${esc(x.id)}">Remove</button></p></div></article>`; }).join('')}</div>` : ''}`);
  },
});
const keep = () => { const y = $('.screen').scrollTop; G.go(G.at); $('.screen').scrollTop = y; };
const duel = (rules, title, board) => { let level = Math.min(5, 1 + Math.floor(G.S.turned.length / 2)); E.ask(() => ({ title, rules, board: board || EMPTY, level, note: 'A fair random rival.', start: () => { const R = rng(seed()), b = board || (rules.resonance ? evens(R) : EMPTY); G.S.duels = (G.S.duels || 0) + 1; E.begin({ cfg: { hands: [E.activeHand().slice(), randomHand(R)], rules, board: b, first: G.S.duels % 2 }, moves: [], kind: 'duel', resume: 'halls', vsName: 'A stranger', vs: 'A stranger', ai: { level, style: R.pick(Object.keys(STYLES)) }, again: () => duel(rules, title, board) }); } })); };

// --- Survival
const TWISTS = [{ converge: true }, { converge: true, chain: true }, { converge: true, chain: true, abilities: true }, { ...FULL }, { ...FULL, storm: true }, { ...FULL, eclipse: true }, { ...FULL, veiled: true }, { ...FULL, dusk: true, storm: true }];
function survive(step = 0) { const rules = TWISTS[Math.min(step, TWISTS.length - 1) === TWISTS.length - 1 ? step % 4 + 4 : step], level = Math.min(5, 1 + Math.floor(step / 2)); E.ask(() => ({ title: `Survival, round ${step + 1}`, rules, board: EMPTY, level, note: `Best so far: ${G.S.survival}.`, start: () => { const R = rng(seed()); E.begin({ cfg: { hands: [E.activeHand().slice(), randomHand(R, Math.min(WEIGHT_LIMIT, 6 + step))], rules, board: rules.resonance ? evens(R) : EMPTY, first: step % 2 }, moves: [], kind: 'survival', step, resume: 'halls', vsName: `Challenger ${step + 1}`, vs: `Survival round ${step + 1}`, ai: { level, style: R.pick(Object.keys(STYLES)) } }, survived); } })); }
const survived = (r, m) => { if (r.won) { survive(m.step + 1); return stay(); } };
/** Show the Halls behind a follow-up dialog, so closing it lands somewhere sensible. */
function stay() { G.at = 'halls'; endTable(); page('<h1>The Halls</h1><p><button class="btn alt" data-do="go:halls">Back to the Halls</button></p>'); return true; }

// --- Cup: the other matches are really played, by the same engine
const FIELD = ['pim', 'tamsin', 'imre', 'bly', 'tacet', 'jonna', 'rook', 'sable', 'burr', 'nahla', 'loris', 'corvane', 'wren1', 'adaeze', 'osric', 'sorrel', 'isaura'];
const CUP = { converge: true, chain: true, abilities: true, kinship: true, vow: true };
function simulate(a, b, sd) { const R = rng(sd); let s = createMatch({ hands: [PEOPLE[a].hands[0], PEOPLE[b].hands[0]], rules: CUP, first: sd % 2, vows: [R.pick([0, 2, 4, 6, 8]), R.pick([0, 2, 4, 6, 8])] }); while (!isOver(s)) { const L = PEOPLE[s.turn ? b : a]; s = play(s, chooseMove(s, { level: Math.min(3, L.level), style: L.style, seed: R.int(1e9), maxNodes: 6000 })); } return winner(s) === 0 ? a : b; }
function cupScreen() {
  const S = G.S; if (!S.cup) { const R = rng(seed()), strong = S.turned.length, pool = R.shuffle([...FIELD].sort((a, b) => PEOPLE[a].level - PEOPLE[b].level).slice(0, 8 + strong)); S.cup = { round: 0, field: ['you', ...pool.slice(0, 7)], log: [] }; save(); }
  const C = S.cup, foe = PEOPLE[C.field[1]].name, lit = C.round * 3, was = Math.min(lit, G.lampsSeen ?? lit); G.lampsSeen = lit;
  E.setBack(() => G.go('halls')); G.at = 'cup'; snd.music('cup'); const rest = Array.from({ length: C.field.length / 2 - 1 }, (_, i) => `${PEOPLE[C.field[i * 2 + 2]].name} against ${PEOPLE[C.field[i * 2 + 3]].name}`);
  page(`${lampHall(lit, was, `<figure class="near-seat"><img src="${asset('people', 'you')}" alt=""><figcaption>You</figcaption></figure><figure class="far-seat"><img src="${asset('people', faceOf(C.field[1]))}" alt=""><figcaption>${esc(foe)}</figcaption></figure>`, `<h1>The Nine Lamps Cup</h1><p>${CUPROUNDS[C.round]}. You against ${esc(foe)}.</p><button class="btn hot" data-do="cupPlay">Play ${esc(foe)}</button>`)}
    <div class="cupside"><section><h2>The draw</h2>${ladder(C)}</section><section><h2>How it goes</h2><p>Eight players, three rounds. Lose once and you are out. Three lamps are lit for every match you win, and when all nine burn the Cup is yours: 150 shards, and the five cards in your hand may wear the Nocturne finish.</p>${rest.length ? `<h3>Also playing</h3><ul>${rest.map(x => `<li>${esc(x)}.</li>`).join('')}</ul>` : ''}${C.log.length ? `<h3>So far</h3><ul>${C.log.map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}</section></div><div class="row"><button class="btn alt" data-do="go:halls">Back to the Halls</button></div>`);
}
const CUPROUNDS = ['First round', 'Semi-final', 'Final'];
/** The hall, with so many of its nine lamps burning. Those not burning when you were last here are lit one after another. */
function lampHall(lit, was, seats, words, cls = '') {
  return `<header class="lamphall ${cls}" style="background-image:linear-gradient(#0d061400 54%,#0d0614e0 84%),url(${asset('table', 'plate-cup')})"><div class="lampset" role="img" aria-label="${lit} of nine lamps lit">${Array.from({ length: 9 }, (_, i) => `<i class="${i < lit ? 'lit' : ''} ${i < lit && i >= was ? 'fresh' : ''}" style="--k:${i - was};--hang:${[0, 15, 27, 34, 37, 34, 27, 15, 0][i]}"><img src="${asset('table', 'lamp-out')}" alt="">${i < lit ? `<img src="${asset('table', 'lamp-lit')}" alt="">` : ''}</i>`).join('')}</div>${seats}<div class="words">${words}</div></header>`;
}
/** The draw, from the eight at the bottom to the Cup at the top. Whoever has lost is dimmed. A cup begun before draws were kept shows what it can. */
function ladder(C) {
  const rounds = [...(C.past || []), C.field], from = C.round + 1 - rounds.length, name = x => (x === 'you' ? 'You' : PEOPLE[x].name);
  const seat = (r, i) => { const L = rounds[r - from], x = L?.[i], next = rounds[r - from + 1], out = x && next && !next.includes(x); return `<span class="${x ? '' : 'open'} ${out ? 'out' : ''} ${x === 'you' ? 'me' : ''}"><img src="${x ? asset('people', x === 'you' ? 'you' : faceOf(x)) : asset('frames', 'back')}" alt=""><b>${x ? esc(name(x)) : '&nbsp;'}</b></span>`; };
  return `<div class="ladder" role="img" aria-label="${esc(rounds.map((L, k) => `${CUPROUNDS[k + from]}: ${L.map(name).join(', ')}`).join('. '))}"><img class="prizecup" src="${asset('table', 'lamp-cup')}" alt="">${[2, 1, 0].map(r => `<div class="tier t${r}">${Array.from({ length: 4 >> r }, (_, i) => `<div class="${r < C.round ? 'done' : r === C.round && i === 0 ? 'now' : ''}">${seat(r, i * 2)}${seat(r, i * 2 + 1)}</div>`).join('')}</div>`).join('')}</div>`;
}
/** All nine are burning. */
function champion(hand, got) {
  stay(); G.lampsSeen = undefined; G.nineHand = hand; snd.play('concord');
  sheet(`<div class="ninewon">${lampHall(9, 6, '', `<img class="prizecup" src="${asset('table', 'lamp-cup')}" alt="The Cup">`, 'won')}<h1>All nine lamps are lit</h1><p>You have won the Nine Lamps Cup, and 150 shards. The gallery is on its feet. Somebody has dropped a hat on the board.</p>${medalsWon(got)}<h3>These five may wear the Nocturne finish</h3><div class="five">${hand.map(c => cardHTML(c, { el: 'button', attrs: `data-do="inspect:${c}"`, plain: true, cls: 'fin-noct' })).join('')}</div><div class="row"><button class="btn hot" data-do="wearNine">Wear it now</button><button class="btn alt" data-do="go:halls">Leave them as they are</button></div></div>`, { hold: true, wide: true, label: 'You have won the Nine Lamps Cup' });
  return true;
}
register({ cup: cupScreen });
function cupDone(r) {
  const S = G.S, C = S.cup; if (!C) return; if (!r.won) { S.cup = null; G.lampsSeen = undefined; toast('Out of the Cup. There is always another.'); return; }
  const next = ['you']; for (let i = 2; i < C.field.length; i += 2) { const w = simulate(C.field[i], C.field[i + 1], seed() + i), l = w === C.field[i] ? C.field[i + 1] : C.field[i]; next.push(w); C.log.unshift(`${PEOPLE[w].name} beat ${PEOPLE[l].name}.`); }
  C.log = C.log.slice(0, 4); (C.past ??= []).push(C.field); C.round++; C.field = next;
  if (C.round > 2) { S.cups++; S.shards += 150; for (const c of G.result.m.cfg.hands[0]) (S.stats[c] ??= { p: 0, w: 0, c: 0, h: 0 }).cup = true; S.cup = null; const got = P.sweepAch(S); save(); return champion(G.result.m.cfg.hands[0].slice(), got); }
  save(); G.go('cup'); return true;
}
// --- The Chimera Show: lent hands of random children. The prize is an egg from the losing table.
function show() {
  const R = rng(seed()), pool = litter(R), hands = [randomHand(R, WEIGHT_LIMIT, pool), randomHand(R, WEIGHT_LIMIT, pool)], level = Math.min(5, 2 + Math.floor(G.S.turned.length / 2)); G.S.shows = (G.S.shows || 0) + 1; G.seeAll = hands[0];
  G.pending = () => E.begin({ cfg: { hands, rules: FULL, board: evens(R), first: G.S.shows % 2 }, moves: [], kind: 'show', resume: 'halls', vsName: 'A proud breeder', vs: 'The Chimera Show', ai: { level, style: R.pick(Object.keys(STYLES)) }, again: () => show() }, shown);
  sheet(`<h1>The Chimera Show</h1><p>Every card here is a child of two others, and no two shows are the same. You play these five. Win, and choose one of theirs to take home as an egg.</p><div class="five">${hands[0].map(c => cardHTML(c, { el: 'button', attrs: `data-do="inspectAny:${c}"`, plain: true })).join('')}</div><p class="dim">${E.levelText(level)} opponent. Advanced rules.</p><div class="row"><button class="btn hot" data-do="startMatch">Deal</button><button class="btn alt" data-do="show">Another five</button><button class="btn alt" data-do="close">Not now</button></div>`, { wide: true, label: 'The Chimera Show' });
}
function shown(r, m) {
  if (!r.won) return; stay(); const l = m.cfg.hands[1], room = G.S.eggs.length < NESTS; G.result = { m, r, show: room ? l : null }; G.seeAll = l;
  sheet(`<h1>Best in show</h1><p>${room ? 'Choose one of theirs. It comes to you as an egg and hatches after two matches.' : 'All three of your nests are full, so there is nowhere to put a prize. Hatch one first next time.'}</p><div id="prize"><div class="five">${l.map(c => cardHTML(c, { el: 'button', attrs: `data-do="${room ? 'showEgg' : 'inspectAny'}:${c}"`, plain: true })).join('')}</div></div><div class="row" style="margin-top:16px"><button class="btn hot" data-do="show">Show again</button><button class="btn alt" data-do="go:nest">The nest</button><button class="btn alt" data-do="go:halls">The Halls</button></div>`, { hold: true, wide: true, label: 'Best in show' }); return true;
}
// --- Draft: a shared face-up pool, alternating picks
function draftScreen() {
  const D = G.draft; E.setBack(() => G.go('halls')); G.at = 'draft';
  const tray = l => `<div class="tray slim" style="border-image-source:url(${asset('table', 'board-tray')})">${l}</div>`, slot = '<div class="empty"></div>';
  page(`${room('mask', 'Draft duel', `<b>${D.mine.length < 5 ? 'Choose a card. Your rival answers from what is left.' : 'Both hands are full.'}</b> Weight does not matter here; both of you see everything.`, 'draft')}<div class="cols" style="margin:12px 0"><div><h3>Yours</h3>${tray(`<div class="five">${[0, 1, 2, 3, 4].map(i => (D.mine[i] ? cardHTML(D.mine[i], { owner: 0 }) : slot)).join('')}</div>`)}</div><div><h3>Theirs</h3>${tray(`<div class="five">${[0, 1, 2, 3, 4].map(i => (D.theirs[i] ? cardHTML(D.theirs[i], { owner: 1 }) : slot)).join('')}</div>`)}</div></div>${D.mine.length < 5 ? `<div class="cards pick">${D.pool.map(c => `<div>${cardHTML(c, { el: 'button', attrs: `data-do="draftPick:${c}"`, plain: true })}<div class="nm">${esc(CARD[c].name)}</div></div>`).join('')}</div>` : '<button class="btn hot" data-do="draftGo">Deal</button>'}`);
}
register({ draft: draftScreen });
const worth = (c, have) => { const v = CARD[c].values; return v.reduce((a, b) => a + b, 0) + (CARD[c].ability ? 2 : 0) + Math.max(v[1] + v[2], v[2] + v[3], v[0] + v[1], v[0] + v[3]) * 0.35 + have.filter(h => CARD[h].faction === CARD[c].faction).length * 0.7; };
// --- Puzzles
function openPuzzle(i) {
  const p = PUZZLES[i]; openMatch({ cfg: p.cfg, moves: p.moves.map(m => ({ ...m })), kind: 'puzzle', vsName: p.name, sub: 'You to move and win', prompt: 'Find the one move that wins.', ai: { level: 5, style: 'planner', maxNodes: 4e6 }, seed: 5 }, (m, how) => {
    if (how === 'left') return G.go('puzzles'); const won = winner(replay(m.cfg, m.moves)) === 0, first = m.moves[p.moves.length], right = first.card === p.key.card && first.cell === p.key.cell, S = G.S; let sh = 0;
    if (won && !S.puzzles.includes(p.id)) { S.puzzles.push(p.id); sh = 25; S.shards += sh; P.sweepAch(S); save(); }
    sheet(`<h1>${won ? 'Solved' : 'Not this time'}</h1><p>${won ? `${sh ? '<span class="gold">+25 shards.</span> ' : ''}That was the only winning move on the table.` : right ? 'Your first move was the right one. The win slipped away afterwards.' : 'That first move cannot win against best play.'}</p><div class="row"><button class="btn" data-do="puzzle:${i}">${won ? 'Play it again' : 'Try again'}</button>${PUZZLES[i + 1] ? `<button class="btn ${won ? 'hot' : 'alt'}" data-do="puzzle:${i + 1}">Next puzzle</button>` : ''}<button class="btn alt" data-do="go:puzzles">All puzzles</button></div>`, { hold: true, label: 'Puzzle result' });
  }); snd.music('unwritten');
}
// --- Letters
const enc = o => 'GCL1.' + btoa(JSON.stringify(o)), dec = t => { t = t.trim(); if (!t.startsWith('GCL1.')) throw new Error('A match code starts with GCL1.'); try { return JSON.parse(atob(t.slice(5))); } catch { throw new Error('That code is damaged or incomplete.'); } };
export { enc, dec };
function letterView(x) { const flip = x.me === 1, cfg = flip ? { ...x.cfg, hands: [x.cfg.hands[1], x.cfg.hands[0]], first: 1 - x.cfg.first } : x.cfg; openMatch({ cfg, moves: x.moves.map(m => ({ ...m })), kind: 'letter', vsName: 'Your friend', sub: `By letter, match ${x.id}` }, (m, how) => { x.moves = m.moves.map(q => ({ card: q.card, cell: q.cell })); if (how === 'left') { save(); return G.go('letters'); } const w = how === 'over' ? winner(replay(m.cfg, m.moves)) : null; if (how === 'over') x.done = true; save(); letterCode(x, w === null ? 'Your move is made. Send this code to your friend.' : w === 0 ? 'You win. Send this last code so they can see how it ended.' : 'They win this one. Send this code if they have not seen the end.'); }); }
function letterCode(x, text) { const c = enc({ id: x.id, cfg: x.cfg, moves: x.moves }); sheet(`<h2>Match ${esc(x.id)}</h2><p>${text}</p><textarea id="lout" readonly aria-label="Code to send">${c}</textarea><p class="row"><button class="btn" data-do="copyLetter">Copy code</button><button class="btn alt" data-do="go:letters">Done</button></p>`, { hold: true, label: 'Match code' }); }
const LR = { converge: true, chain: true, abilities: true, kinship: true };

on({
  duelClassic: () => duel({}, 'Classic', EMPTY), duelFull: () => duel(FULL, 'Advanced'), survival: () => survive(0), cup: () => G.go('cup'),
  wearNine() { for (const c of G.nineHand || []) G.S.finish[c] = 'noct'; save(); G.go('halls'); toast('All five wear Nocturne now. You can change it on each card.'); },
  cupPlay() { const foe = G.S.cup.field[1]; E.ask(() => ({ title: PEOPLE[foe].name, npc: foe, rules: CUP, board: EMPTY, level: PEOPLE[foe].level, start: () => { const m = P.storyMatch(G.S, foe, { kind: 'cup', rules: CUP, board: EMPTY, level: Math.min(5, PEOPLE[foe].level + (G.S.cup.round > 1 ? 1 : 0)) }); m.resume = 'halls'; E.begin(m, cupDone); } })); },
  show: () => show(), showEgg(id) { const r = G.result?.show; if (!r?.includes(id)) return; const e = addEgg(G.S, id, 2); G.result.show = null; save(); if (!e) return toast('There was no room in the nest.'); snd.play('concord'); $('#prize').innerHTML = '<p class="gold"><b>The egg is in your nest.</b> It hatches after two more matches.</p>'; },
  draft() { const R = rng(seed()); G.draft = { pool: R.shuffle(CARDS.filter(c => RARITIES[c.rarity].weight < 4)).slice(0, 15).map(c => c.id), mine: [], theirs: [], R }; G.go('draft'); },
  draftPick(c) { const D = G.draft; if (D.mine.length >= 5 || !D.pool.includes(c)) return; D.mine.push(c); D.pool = D.pool.filter(x => x !== c); const t = D.pool.map(x => [worth(x, D.theirs) + D.R() * 1.5, x]).sort((a, b) => b[0] - a[0])[0][1]; D.theirs.push(t); D.pool = D.pool.filter(x => x !== t); G.go('draft'); },
  draftGo() { const D = G.draft; E.begin({ cfg: { hands: [D.mine, D.theirs], rules: FULL, board: evens(D.R), first: 1 }, moves: [], kind: 'draft', resume: 'halls', vsName: 'The other drafter', vs: 'Draft duel', ai: { level: Math.min(5, 2 + Math.floor(G.S.turned.length / 3)), style: 'balanced' } }); },
  puzzle: i => { closeSheet(); openPuzzle(+i); }, brush: b => { G.custom.brush = b; keep(); }, paint: i => { const C = G.custom; C.cells[i] = C.cells[i] === C.brush ? null : C.brush; keep(); },
  playCustom() {
    const C = G.custom, hand = E.activeHand(), bad = E.handProblem(), R = rng(seed()); if (bad) return toast(bad); if (C.cells.filter(c => c === 'void').length > 5) return toast('Leave at least four cells open.');
    const theirs = C.theirs === 'random' ? randomHand(R) : G.S.hands[+C.theirs]?.cards.slice() || randomHand(R), board = { cells: C.cells.slice(), walls: [] }, m = { cfg: { hands: [hand.slice(), theirs], rules: { ...C.rules }, board, first: R.int(2) }, moves: [], kind: C.foe === 'local' ? 'local' : 'duel', resume: 'halls', vsName: C.foe === 'local' ? 'Player two' : 'Your rival', vs: 'Your own table', ai: { level: C.level, style: C.style } };
    E.setBack(() => G.go('custom')); if (C.foe === 'local') openMatch(m, (mm, how) => { if (how !== 'over') return G.go('custom'); const r = P.settle(G.S, mm); save(); sheet(`<h1>${r.draw ? 'A level board' : `Player ${r.won ? 'one' : 'two'} wins`}</h1><p style="font-size:22px"><b>${r.score[0]} to ${r.score[1]}</b></p><div class="row"><button class="btn hot" data-do="playCustom">Play again</button><button class="btn alt" data-do="go:custom">Change the table</button></div>`, { hold: true, label: 'Result' }); }); else E.begin(m);
  },
  newLetter() { const bad = E.handProblem(); if (bad) return toast(bad); const id = Math.random().toString(36).slice(2, 7), x = { id, me: 0, cfg: { hands: [E.activeHand().slice(), null], rules: LR, board: EMPTY, first: 1 }, moves: [] }; G.S.letters[id] = x; save(); letterCode(x, 'Send this invitation to your friend. They open it in The Halls, By letter.'); },
  openLetter() {
    try {
      const d = dec($('#lcode').value), S = G.S; let x = S.letters[d.id]; if (typeof d.id !== 'string' || !/^[a-z0-9]{1,8}$/.test(d.id) || !d.cfg?.hands || !Array.isArray(d.moves)) throw new Error('That code is damaged or incomplete.');
      if (!x) { if (d.cfg.hands[1]) throw new Error('This match belongs to two other players.'); const bad = E.handProblem(); if (bad) throw new Error(bad); if (validateHand(d.cfg.hands[0]).length) throw new Error('The hand in that invitation is not legal.'); x = { id: d.id, me: 1, cfg: { hands: [d.cfg.hands[0], E.activeHand().slice()], rules: LR, board: EMPTY, first: 1 }, moves: [] }; }
      else { if (!d.cfg.hands[1]) throw new Error('You are already in this match. Open it from the list.'); if (validateHand(d.cfg.hands[1]).length || JSON.stringify(d.cfg.hands[x.me]) !== JSON.stringify(x.cfg.hands[x.me]) || (x.cfg.hands[1] && JSON.stringify(x.cfg.hands) !== JSON.stringify(d.cfg.hands))) throw new Error('The hands in that code do not match this game.'); if (JSON.stringify(d.moves.slice(0, x.moves.length)) !== JSON.stringify(x.moves)) throw new Error('That code rewrites moves already played, so it was refused.'); if (d.moves.length > x.moves.length + 1) throw new Error('That code contains more than one new move.'); x.cfg = { ...x.cfg, hands: d.cfg.hands }; replay(x.cfg, d.moves); x.moves = d.moves.map(m => ({ card: m.card, cell: m.cell })); }
      S.letters[d.id] = x; save(); letterView(x);
    } catch (e) { toast(e.message.startsWith('Illegal') ? 'That code contains an illegal move, so it was refused.' : e.message); }
  },
  showLetter(id) { const x = G.S.letters[id]; if (!x) return; if (!x.cfg.hands[1]) return letterCode(x, 'Still waiting for your friend’s first move. This is the invitation.'); const s = replay(x.cfg, x.moves); if (isOver(s) || s.turn !== x.me) return letterCode(x, isOver(s) ? 'This match is finished.' : 'It is your friend’s turn. Send this code if you have not yet.'); letterView(x); },
  dropLetter(id) { delete G.S.letters[id]; save(); keep(); }, async copyLetter() { try { await navigator.clipboard.writeText($('#lout').value); toast('Code copied'); } catch { $('#lout').select(); toast('Select and copy the code above'); } },
});
G.resumeHall = m => { const after = { survival: survived, cup: cupDone, show: shown }[m.kind]; home(); E.begin(m, after); };
