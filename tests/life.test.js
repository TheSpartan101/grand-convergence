import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, migrate, exportCode, importCode, VERSION } from '../src/game/save.js';
import * as L from '../src/game/life.js';
import * as P from '../src/game/progress.js';
import * as N from '../src/game/nest.js';
import { createMatch, play, isOver, legalMoves, winner } from '../src/engine/rules.js';
import { chooseMove } from '../src/engine/ai.js';
import { rng } from '../src/engine/rng.js';
import { CARDS } from '../src/data/cards.js';
import { HOLDS } from '../src/data/world.js';

const json = x => JSON.parse(JSON.stringify(x));
function playOut(m, pick) { if (m.cfg.rules.vow) m.cfg.vows = [0, 8]; let s = createMatch(m.cfg); while (!isOver(s)) { const v = pick(s); m.moves.push({ card: v.card, cell: v.cell }); s = play(s, v); } return m; }
const sharp = s => chooseMove(s, { level: s.turn ? 1 : 4, maxNodes: 4000, seed: s.placed + 1 });

test('names: yours only, tidied, short, and taken back by leaving the field empty', () => {
  const s = fresh(); assert.equal(L.called(s, 'crab'), CARDS.find(c => c.id === 'crab').name); assert.ok(!L.rename(s, 'roc', 'Big')); s.owned.push('crab');
  assert.ok(L.rename(s, 'crab', '  Old \n\u0007 Pinch  ')); assert.equal(L.called(s, 'crab'), 'Old Pinch'); L.rename(s, 'crab', '🦀'.repeat(40)); assert.equal([...L.nick(s, 'crab')].length, L.NAME_MAX);
  L.rename(s, 'crab', '   '); assert.equal(L.nick(s, 'crab'), ''); assert.ok(!('crab' in s.names)); L.rename(s, 'crab', CARDS.find(c => c.id === 'crab').name); assert.equal(L.nick(s, 'crab'), '');
});
test('every deed written down is one the replay shows', () => {
  const R = rng(11), seen = {};
  for (let g = 0; g < 500; g++) {
    const s = fresh(), hands = [0, 1].map(() => R.shuffle(CARDS).slice(0, 5).map(c => c.id)), cfg = { hands, rules: { converge: true, chain: true, abilities: g % 2 === 0, fuse: true }, first: g % 2 }, m = playOut({ cfg, moves: [], npc: 'pim', kind: 'story' }, st => R.pick(legalMoves(st)));
    s.owned = [...new Set([...s.owned, ...hands[0]])]; s.tally.played = g + 1; let st = createMatch(cfg); const best = {}; let nine = new Set();
    for (const v of m.moves) { const log = [], who = st.turn; st = play(st, v, log); const c = log.filter(e => e.t === 'capture' && e.to === 0); if (who === 0) { best[v.card] = c.length; for (const e of c) if (e.how === 'ten' && e.at === 1 && e.df === 9) nine.add(st.cells[e.by].id); } }
    for (const [id, d] of L.record(s, m, { won: winner(st) === 0, turned: null })) {
      seen[d.k] = (seen[d.k] || 0) + 1; assert.ok(hands[0].includes(id)); assert.equal(d.n, g + 1); const t = L.deedText(s, d); assert.ok(t.endsWith('.') && !/undefined|NaN|null/.test(t), t); assert.ok(t.includes('Pim'), t);
      if (d.k === 'many') assert.equal(d.c, best[id]); if (d.k === 'nine') assert.ok(nine.has(id)); if (d.k === 'close' || d.k === 'pair') assert.equal(winner(st), 0);
      if (d.k === 'close') assert.ok(best[id] > 0 && d.sc[0] - d.sc[1] <= 2); if (d.k === 'pair') { const at = st.cells.findIndex(c => c?.id === id && c.from === 0); assert.equal(st.cells[st.cells[at].mate].id, d.with); }
    }
  }
  for (const k of ['many', 'close', 'pair']) assert.ok(seen[k] > 3, `${k} came up ${seen[k]}`);
  // A one against a nine is rare in random play, so it is also set up by hand: their 9 faces east, your 1 faces west.
  const nine = CARDS.find(c => c.values[1] === 9 && !c.ability), one = CARDS.find(c => c.values[3] === 1 && c.id !== nine?.id) || null; const A = nine || CARDS.find(c => c.values[1] === 9), B = one; assert.ok(A && B);
  const rest = CARDS.filter(c => c !== A && c !== B).map(c => c.id), cfg = { hands: [[B.id, ...rest.slice(0, 4)], [A.id, ...rest.slice(4, 8)]], rules: { converge: true }, first: 1 }, got = L.deedsIn({ cfg, moves: [{ card: A.id, cell: 0 }, { card: B.id, cell: 1 }], vs: 'pim' }); assert.deepEqual(got, [[B.id, { k: 'nine', vs: 'pim' }]]);
});
test('a history keeps the first of each kind, the greatest haul, and every Hold it helped turn', () => {
  const s = fresh(); assert.ok(L.add(s, 'crab', { k: 'many', c: 3, n: 1 })); assert.ok(!L.add(s, 'crab', { k: 'many', c: 3, n: 2 })); assert.ok(L.add(s, 'crab', { k: 'many', c: 5, n: 3 }));
  assert.ok(L.add(s, 'crab', { k: 'turn', holds: ['lanternquay'], n: 4 })); assert.ok(L.add(s, 'crab', { k: 'turn', holds: ['cairn'], n: 9 })); assert.ok(!L.add(s, 'crab', { k: 'turn', holds: ['cairn'], n: 9 }));
  assert.equal(s.deeds.crab.length, 2); assert.deepEqual(L.deedsOf(s, 'crab'), ['Took five cards at a stroke in your 3rd match.', 'Was in your hand when Lanternquay and Cairn Vigil turned.'].map(t => t.replace('Cairn Vigil', HOLDS.cairn.name)));
  assert.match(L.deedText(s, { k: 'first', vs: 'Wild Roc', n: 12 }), /12th match, against a wild Roc\.$/); assert.match(L.deedText(s, { k: 'first', vs: null, n: 21 }), /21st match\.$/); assert.match(L.deedText(s, { k: 'first', vs: 'Survival round 3', n: 111 }), /111th match, in Survival round 3\.$/);
});
test('matches with friends, puzzles and letters leave no mark; real ones do', () => {
  const s = fresh(), m = playOut(P.storyMatch(s, 'pim'), sharp); for (const kind of ['local', 'puzzle', 'letter']) P.settle(s, { ...json(m), kind }); assert.deepEqual(s.deeds, {});
  let r; for (let k = 0; k < 20 && !r?.won; k++) r = P.settle(s, playOut(P.storyMatch(s, 'pim'), sharp)); assert.ok(r.won); assert.ok(r.deeds.some(([, d]) => d.k === 'first')); for (const id of s.hands[0].cards) assert.ok(s.deeds[id].some(d => d.k === 'first' && d.vs === 'pim' && d.n === s.tally.played));
});
test('hatching, growing and letting go', () => {
  const s = fresh(); s.steps = ['nest', 'nest2', 'nest3']; s.shards = 500; s.owned.push('crab', 'whelp'); s.tally.played = 7; const [a, b] = s.owned; const e = N.lay(s, a, b, 'right'); e.had = e.need; assert.ok(N.open(s, e.id)); assert.deepEqual(L.deedsOf(s, e.id), ['Hatched after your 7th match.']);
  L.rename(s, e.id, 'Ember'); assert.ok(N.release(s, e.id)); assert.ok(!s.names[e.id] && !s.deeds[e.id], 'a new child of the same pair is not the same child');
  L.rename(s, 'whelp', 'Spark'); s.stats.whelp = { p: 9, w: 9, c: 30, h: 9 }; assert.ok(P.evolve(s, 'whelp', 'pyredrake')); assert.deepEqual(L.deedsOf(s, 'pyredrake'), ['Grew out of Spark, after your 7th match.']);
});
test('an older save gets its histories from the matches it kept, and only from those that still replay', () => {
  const s = fresh(); for (let k = 0; k < 12; k++) P.settle(s, playOut(P.storyMatch(s, 'pim'), sharp)); const truth = json(s.deeds), old = json(s); delete old.names; delete old.deeds; old.v = 4;
  const m = migrate(json(old)); assert.equal(m.v, VERSION); for (const [id, l] of Object.entries(truth)) assert.deepEqual(m.deeds[id].map(d => d.k).sort(), l.map(d => d.k).sort(), id);
  for (const l of Object.values(m.deeds)) for (const d of l) { assert.equal(d.n, undefined, 'match numbers are not guessed'); assert.ok(!/undefined/.test(L.deedText(m, d))); }
  const bent = json(old); for (const h of bent.history) h.score = [9, 1, 0]; assert.deepEqual(migrate(bent).deeds, {}); const broken = json(old); broken.history[0].cfg = null; broken.history[1].moves = 5; assert.ok(migrate(broken)); const long = json(old); long.stats[s.hands[0].cards[0]].w += 5; assert.ok(!migrate(long).deeds[s.hands[0].cards[0]]?.some(d => d.k === 'first'), 'a first win older than the record is not claimed');
});
test('names and histories travel in save codes, and nonsense is dropped', () => {
  const s = fresh(); L.rename(s, s.owned[0], 'Ünï “B” <i>'); L.add(s, s.owned[0], { k: 'first', vs: 'pim', n: 3 }); const t = importCode(exportCode(s)); assert.deepEqual(t.names, s.names); assert.deepEqual(t.deeds, s.deeds);
  const bad = json(fresh()); bad.names = { nobody: 'x', crab: 7, toad: 'y'.repeat(99) }; bad.deeds = { nobody: [{ k: 'first' }], crab: 'hello', toad: [null, { k: 'stole' }, { k: 'turn' }, { k: 'pair', with: 'gone' }, { k: 'first' }, { k: 'first' }] }; const m = migrate(bad); assert.deepEqual(m.names, { toad: 'y'.repeat(16) }); assert.deepEqual(m.deeds, { toad: [{ k: 'first' }] });
});
test('someone can remember a bred card you let go long ago', () => { const s = fresh(); s.seen.pim = { 'x2.roc.toad': 9 }; assert.ok(L.called(s, 'x2.roc.toad').length > 2); });
test('histories stay small even if every card had done everything', () => {
  const s = fresh(), one = { born: {}, grew: { from: 'kettleknight' }, first: { vs: 'foreman' }, nine: { vs: 'foreman' }, many: { c: 5, vs: 'foreman' }, close: { sc: [5, 5], vs: 'foreman' }, pair: { with: 'kettleknight', vs: 'foreman' }, turn: { holds: ['lanternquay'] }, home: { hold: 'lanternquay' }, back: { hold: 'lanternquay' } };
  for (const c of CARDS) { s.names[c.id] = 'x'.repeat(16); /* nobody printed is ever called out of the book */ s.deeds[c.id] = L.DEEDS.filter(k => k !== 'called').map(k => ({ k, ...one[k], n: 999 })); for (const t of L.deedsOf(s, c.id)) assert.ok(!/undefined/.test(t)); } const n = JSON.stringify({ a: s.names, b: s.deeds }).length; assert.ok(n < 50000, `${n} bytes`);
});
test('a rosette goes to the card that took most, is counted, and survives a pasted save', () => {
  const R = rng(5); for (let g = 0; g < 200; g++) { const hands = [0, 1].map(() => R.shuffle(CARDS).slice(0, 5).map(c => c.id)), cfg = { hands, rules: { converge: true, chain: true, abilities: true, fuse: true }, first: g % 2 }, m = playOut({ cfg, moves: [] }, st => R.pick(legalMoves(st))); let st = createMatch(cfg), top = 0; const took = {}; for (const v of m.moves) { const log = [], who = st.turn; st = play(st, v, log); if (who === 0) top = Math.max(top, took[v.card] = log.filter(e => e.t === 'capture' && e.to === 0).length); } const [id, n] = L.bestOf(m); assert.ok(hands[0].includes(id)); assert.equal(n, top); if (top) assert.equal(took[id], top); }
  const s = fresh(), kid = 'x1.crab.heron'; s.owned.push(kid); assert.equal(L.rosettes(s, kid), 0); L.add(s, kid, { k: 'rosette', c: 1, n: 12 }); assert.match(L.deedsOf(s, kid)[0], /^Won best in show in your 12th match\.$/); L.add(s, kid, { k: 'rosette', c: 1, n: 15 }); L.add(s, kid, { k: 'rosette', c: 1, n: 19 }); assert.equal(L.rosettes(s, kid), 3); assert.equal(s.deeds[kid].length, 1); assert.match(L.deedsOf(s, kid)[0], /^Won best in show, 3 times\. The first was in your 12th match\.$/); assert.ok(P.sweepAch(s).includes('rosette'));
  L.mend(s); assert.equal(L.rosettes(s, kid), 3); s.deeds[kid] = [{ k: 'rosette', c: 'lots' }]; L.mend(s); assert.equal(L.rosettes(s, kid), 0);
});
