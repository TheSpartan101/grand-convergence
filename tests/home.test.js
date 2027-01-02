import { ORDER } from '../src/game/gentle.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as H from '../src/game/home.js';
import * as WD from '../src/world/index.js';
import * as P from '../src/game/progress.js';
import { addEgg } from '../src/game/nest.js';
import { fresh, migrate } from '../src/game/save.js';
import { cross } from '../src/engine/breed.js';
import { createMatch, play, isOver, validateHand } from '../src/engine/rules.js';
import { chooseMove } from '../src/engine/ai.js';
import { HOLDS, PEOPLE } from '../src/data/world.js';
import { CARDS, CARD } from '../src/data/cards.js';
import { SETTLES, VISITS, TALK, TABLES } from '../src/data/hearths.js';
import { deedsOf } from '../src/game/life.js';

const OWN = ['wickmoth', 'tollgull', 'mosshog', 'kitefox', 'toad', 'heron', 'crab', 'scarab'];
/** A save in which everyone who can appear has appeared. */
const grown = open => { const s = fresh(); s.turned = open; for (const p of Object.keys(PEOPLE)) if (p !== 'x') s.beat[p] = 1; s.gate = true; return s; };
const ready = (...a) => Object.assign(bare(...a), { learnt: [...ORDER, 'base', 'ice', 'caldera', 'void', 'bramble'] }), bare = () => { const s = fresh(); s.owned = [...OWN]; s.known = [...OWN]; s.hands[0].cards = OWN.slice(0, 5); s.visited = ['lanternquay', 'rootholm']; for (const c of OWN) s.stats[c] = { p: 1, w: 1, c: 1 }; s.tally.played = 10; return s; };

test('a card can only go somewhere you know, with room, once it has played', () => {
  const s = ready(); assert.equal(H.sendProblem(s, 'heron', 'lanternquay'), ''); assert.ok(H.sendProblem(s, 'heron', 'cairn')); assert.ok(H.sendProblem(s, 'eel', 'lanternquay')); assert.ok(H.sendProblem(s, 'heron', 'unwritten')); delete s.stats.crab; assert.ok(H.sendProblem(s, 'crab'));
  for (const c of ['heron', 'wickmoth', 'toad']) assert.ok(H.sendHome(s, c, 'lanternquay')); assert.equal(s.owned.length, 5); assert.ok(!H.sendHome(s, 'scarab', 'rootholm'), 'five cards always stay with you');
  s.owned.push('eel', 'acorn'); s.stats.eel = { p: 1 }; assert.ok(!H.sendHome(s, 'eel', 'lanternquay'), 'three is full'); assert.ok(H.sendHome(s, 'eel', 'rootholm'));
  assert.ok(!s.hands[0].cards.includes('wickmoth')); assert.match(deedsOf(s, 'heron').join(), /Went to live in/);
});
test('someone living away is still yours: nobody can give, sell or breed you another', () => {
  const s = ready(); s.shards = 9999; H.sendHome(s, 'heron', 'lanternquay'); assert.ok(H.has(s, 'heron')); assert.equal(P.grant(s, 'heron'), false); assert.equal(P.buy(s, 'heron', 10), false); assert.equal(s.shards, 9999);
  const kid = 'x1.wickmoth.mosshog'; assert.ok(cross(kid)); s.owned.push(kid); s.stats[kid] = { p: 1 }; H.sendHome(s, kid, 'rootholm'); assert.equal(addEgg(s, kid), null);
});
test('it gathers a mote every four matches, three at most', () => {
  const s = ready(); H.sendHome(s, 'heron', 'lanternquay'); assert.equal(H.collect(s, 'heron'), null); s.tally.played += 4; assert.deepEqual(H.collect(s, 'heron'), { el: 'tide', n: 1 }); s.tally.played += 99; assert.equal(H.collect(s, 'heron').n, 3); assert.equal(s.motes.tide, 4); assert.equal(H.collect(s, 'heron'), null);
});
test('it lights one square of every ordinary table there, never the heart, and champions keep their own', () => {
  for (const h of H.HEARTHS) { const s = ready(); s.visited = [...H.HEARTHS]; for (const c of ['heron', 'wickmoth', 'toad']) H.sendHome(s, c, h); const npc = HOLDS[h].people.find(p => !PEOPLE[p].keeper), T = P.tableOf(s, npc), old = HOLDS[h].board; assert.equal(T.board.cells[4], old.cells[4]); assert.ok(T.lights.length >= 1 && T.lights.length <= 3, h); for (const l of T.lights) { assert.ok(!old.cells[l.cell]); assert.equal(T.board.cells[l.cell], CARD[l.id].element); } assert.ok(T.rules.resonance); const K = P.tableOf(s, HOLDS[h].keeper); assert.equal(K.board, old); }
  const s = ready(); assert.equal(P.tableOf(s, 'pim').board, HOLDS.lanternquay.board, 'nobody there, nothing changed');
});
test('wherever they stand, every region can still be walked', () => {
  const beside = (seen, x, y) => [[0, 1], [1, 0], [0, -1], [-1, 0]].some(([a, b]) => seen.has([x + a, y + b].join()));
  for (const h of H.HEARTHS) { assert.ok(WD.bedsOf(h).length >= 6, h + ' has room'); for (let n = 0; n < 6; n++) { const s = grown([...H.HEARTHS]); s.visited = [...H.HEARTHS]; s.owned = [...OWN]; for (const c of OWN) s.stats[c] = { p: 1 }; for (const c of ['heron', 'wickmoth', 'toad']) assert.ok(H.sendHome(s, c, h)); s.tally.played = n;
    const [ox, oy] = WD.origin(h), seen = new Set([WD.arrival(h).join()]), q = [WD.arrival(h)]; for (const [x, y] of q) for (const [X, Y] of WD.steps(s, 'over', x, y)) if (X >= ox && X < ox + WD.W && Y >= oy && Y < oy + WD.H && !seen.has(`${X},${Y}`)) { seen.add(`${X},${Y}`); q.push([X, Y]); }
    const L = WD.things(s, h); assert.equal(L.filter(o => o.k === 'home').length, 3); for (const o of L) if (['home', 'npc', 'folk', 'chest', 'sign', 'lore'].includes(o.k)) { const [x, y] = WD.spotOf(s, o); assert.ok(beside(seen, ox + x, oy + y), `${h} ${n}: ${o.k} ${o.id || ''}`); } } }
});
test('a win brings it back with its history, a loss leaves it there', () => {
  const s = ready(); H.sendHome(s, 'heron', 'lanternquay'); let won = 0, lost = 0;
  for (let k = 0; k < 30 && !(won && lost); k++) { if (!H.homeOf(s, 'heron')) H.sendHome(s, 'heron', 'lanternquay'); const T = H.tableFor(s, 'lanternquay', { abilities: true }, HOLDS.lanternquay.board), hand = H.handOf('heron', k); assert.ok(!validateHand(hand).length, hand.join()); const strong = k % 2, m = { cfg: { hands: [['tollgull', 'mosshog', 'kitefox', 'crab', 'scarab'], hand], rules: T.rules, board: T.board, first: k % 2, keep: [null, null] }, moves: [], kind: 'home', home: 'heron', hold: 'lanternquay', ai: { level: 1 } };
    let st = createMatch(m.cfg); while (!isOver(st)) { const mv = chooseMove(st, { level: st.turn === (strong ? 0 : 1) ? 4 : 1, maxNodes: 4000, seed: k + m.moves.length }); m.moves.push({ card: mv.card, cell: mv.cell }); st = play(st, mv); } const r = P.settle(s, m); if (r.won) { won++; assert.ok(s.owned.includes('heron') && !H.homeOf(s, 'heron')); } else { lost++; assert.ok(H.homeOf(s, 'heron')); } assert.match(r.notes.join(), r.won ? /coming with you/ : /stays where it is/); }
  assert.ok(won && lost, `${won} won, ${lost} lost`); assert.match(deedsOf(s, 'heron').join(), /home|live|back/i);
});
test('everyone they live with has something to say, once', () => {
  const s = ready(); H.sendHome(s, 'heron', 'lanternquay'); assert.equal(H.mention(s, 'lanternquay', 'pim').id, 'heron'); assert.equal(H.mention(s, 'lanternquay', 'pim'), null); assert.ok(H.mention(s, 'lanternquay', 'hesper'));
  for (const h of H.HEARTHS) assert.match(SETTLES[h], /\{n\}/); for (const c of CARDS) assert.ok(VISITS[c.element].length); for (const t of [...TALK, ...TABLES]) assert.match(t, /\{n\}/);
});
test('people who have lost to you breed from whoever lives near them, at the same weight', () => {
  const s = ready(); s.beat.pim = 3; H.sendHome(s, 'heron', 'lanternquay'); let seen = 0; for (let n = 0; n < 12; n++) { s.tally.played = 20 + n; const h = P.bringing(s, 'pim'); assert.ok(!validateHand(h).length, h.join()); if (h.some(c => c.includes('.') && c.includes('heron'))) seen++; } assert.ok(seen > 0, 'a child of the heron turns up');
});
test('a damaged list of homes is put right, and older saves get an empty one', () => {
  const s = ready(); H.sendHome(s, 'heron', 'lanternquay'); const d = JSON.parse(JSON.stringify(s)); d.homes.push({ id: 'nope', hold: 'lanternquay' }, { id: 'heron', hold: 'rootholm' }, { id: 'mosshog', hold: 'rootholm' }, { id: 'eel', hold: 'atlantis' }, null, 7); const m = migrate(d); assert.deepEqual(m.homes.map(h => h.id), ['heron']);
  const old = JSON.parse(JSON.stringify(ready())); delete old.homes; assert.deepEqual(migrate(old).homes, []);
});
