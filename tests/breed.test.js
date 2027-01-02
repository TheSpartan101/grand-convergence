import test from 'node:test';
import assert from 'node:assert/strict';
import { CARDS, CARD } from '../src/data/cards.js';
import { HALVES } from '../src/data/names.js';
import { hatch, cross, childId, parents, generation, canPair, isBred } from '../src/engine/breed.js';
import { createMatch, play, legalMoves, isOver, handWeight, validateHand } from '../src/engine/rules.js';
import { RARITIES } from '../src/engine/constants.js';
import { rng } from '../src/engine/rng.js';
import * as N from '../src/game/nest.js';
import * as P from '../src/game/progress.js';
import { STEPS } from '../src/data/steps.js';
import { PEOPLE } from '../src/data/world.js';
import { existsSync } from 'node:fs';
import { fresh, migrate, exportCode, importCode } from '../src/game/save.js';

test('every card has two half names and a cut-out picture', () => { for (const c of CARDS) { assert.equal(HALVES[c.id]?.length, 2, c.id); assert.ok(existsSync(new URL(`../assets/cuts/${c.id}.webp`, import.meta.url)), c.id); } });
test('a child keeps the far half of each parent, both ways round', () => {
  for (const [a, b] of [['crab', 'heron'], ['roc', 'slowhand'], ['wickmoth', 'pyredrake']]) {
    const A = CARD[a].values, B = CARD[b].values, s = cross(`x1.${a}.${b}`), t = cross(`x2.${a}.${b}`);
    assert.deepEqual(s.near, [A[1], B[3]]); assert.deepEqual(t.near, [A[2], B[0]]); if (!s.trimmed) { assert.equal(s.card.values[3], A[3]); assert.equal(s.card.values[1], B[1]); } if (!t.trimmed) { assert.equal(t.card.values[0], A[0]); assert.equal(t.card.values[2], B[2]); }
  }
  assert.equal(childId('crab', 'heron', 'left'), 'x1.heron.crab'); assert.equal(childId('crab', 'heron', 'above'), 'x2.heron.crab');
});
test('all 19,800 first children are legal cards, and an ability wakes only at exactly ten', () => {
  let woken = 0; for (const a of CARDS) for (const b of CARDS) if (a !== b) for (const x of ['x1', 'x2']) { const r = cross(`${x}.${a.id}.${b.id}`), c = r.card; assert.ok(c.values.every(v => Number.isInteger(v) && v >= 1 && v <= 9), c.id); assert.ok(RARITIES[c.rarity]); if (c.ability) { woken++; assert.equal(r.near[0] + r.near[1], 10); } else if (r.ten) assert.ok(!a.ability && !b.ability); }
  assert.ok(woken > 1000);
});
test('lines stop at the second generation, and made-up ids are refused', () => {
  const a = 'x1.crab.heron', b = 'x2.roc.toad', g = childId(a, b, 'below'); assert.equal(generation(g), 2); assert.deepEqual(parents(g), [a, b]); assert.ok(hatch(g)); assert.equal(canPair(g, 'crab'), false); assert.equal(hatch(`x1.${g}.crab`), null);
  for (const bad of ['x1.crab.crab', 'x1.crab', 'x1.crab.nobody', 'x3.crab.heron', 'x1.crab.heron.toad', 'x1..', 'x1.__proto__.crab', 'x1.constructor.crab', 'toString', '', null, 5]) assert.equal(hatch(bad), null, String(bad));
  assert.ok(isBred(a)); assert.ok(!isBred('crab'));
});
test('bred cards play whole matches, count both homes for kinship, and weigh by rarity', () => {
  const R = rng(4), pool = N.litter(R, 60); for (let g = 0; g < 60; g++) { let s = createMatch({ hands: [0, 1].map(() => R.shuffle(pool).slice(0, 5).map(c => c.id)), rules: { converge: true, chain: true, abilities: true, kinship: true, resonance: true, vow: true }, first: g % 2, vows: [0, 8] }); while (!isOver(s)) s = play(s, R.pick(legalMoves(s))); }
  const h = ['x1.crab.heron', 'crab', 'heron', 'toad', 'mosshog']; assert.equal(handWeight(h), h.reduce((n, id) => n + RARITIES[hatch(id).rarity].weight, 0)); assert.deepEqual(validateHand(h), []);
});
const rich = () => Object.assign(fresh(), { shards: 5000, owned: CARDS.map(c => c.id), steps: Object.keys(STEPS) });
test('laying costs shards, keeps the parents, and fills at most three nests', () => {
  const s = rich(), have = s.owned.length; const c = N.cost('x1.crab.heron'); assert.ok(N.lay(s, 'crab', 'heron', 'right')); assert.equal(s.shards, 5000 - c); assert.equal(s.owned.length, have); assert.equal(N.lay(s, 'crab', 'heron', 'right'), null);
  N.lay(s, 'crab', 'heron', 'left'); N.lay(s, 'crab', 'heron', 'above'); assert.match(N.layProblem(s, 'crab', 'heron', 'below'), /full/); const p = fresh(); p.shards = 0; p.steps = Object.keys(STEPS); assert.match(N.layProblem(p, p.owned[0], p.owned[1], 'right'), /shards/); assert.match(N.layProblem(p, 'crab', 'blank', 'right'), /need both/);
});
test('eggs warm with every finished match, then hatch once', () => {
  const s = rich(); s.hands[0].cards = ['crab', 'heron', 'toad', 'mosshog', 'kitefox']; N.lay(s, 'crab', 'heron', 'right'); assert.equal(N.open(s, 'x1.crab.heron'), false); const eggs = [];
  for (let i = 0; i < 2; i++) { const m = P.storyMatch(s, 'pim'); let st = createMatch({ ...m.cfg, vows: [0, 8] }); m.cfg.vows = [0, 8]; while (!isOver(st)) { const v = legalMoves(st)[0]; m.moves.push(v); st = play(st, v); } eggs.push(P.settle(s, m).eggs.length); }
  assert.deepEqual(eggs, [0, 1]); assert.ok(N.open(s, 'x1.crab.heron')); assert.ok(s.owned.includes('x1.crab.heron')); assert.ok(P.sweepAch(s).includes('bred')); assert.equal(N.open(s, 'x1.crab.heron'), false);
});
test('children and eggs survive saving and codes; forged ones do not', () => {
  const s = rich(); s.owned.push('x2.roc.toad'); s.hands[0].cards = ['x2.roc.toad', 'crab', 'heron', 'mosshog', 'wickmoth']; N.lay(s, 'crab', 'heron', 'right'); const t = importCode(exportCode(s)); assert.ok(t.owned.includes('x2.roc.toad')); assert.equal(t.hands[0].cards[0], 'x2.roc.toad'); assert.equal(t.eggs[0].id, 'x1.crab.heron');
  const f = migrate({ ...s, owned: [...s.owned, 'x1.crab.crab', 'x9.a.b'], eggs: [{ id: '<img>' }, null] }); assert.ok(!f.owned.includes('x1.crab.crab')); assert.deepEqual(f.eggs, []); assert.deepEqual(migrate({ ...fresh(), v: 3, eggs: undefined }).eggs, []);
});
test('letting a child go removes it everywhere, and never a printed card', () => { const s = rich(); s.owned.push('x2.roc.toad'); s.hands[0].cards = ['x2.roc.toad', 'crab']; assert.ok(N.release(s, 'x2.roc.toad')); assert.deepEqual(s.hands[0].cards, ['crab']); assert.ok(!s.owned.includes('x2.roc.toad')); assert.equal(N.release(s, 'crab'), false); });
test('people bring children of their own to a rematch, at the same weight, and the same ones each time you look', () => {
  for (const npc of Object.keys(PEOPLE).filter(n => PEOPLE[n].hands?.length && !PEOPLE[n].mirror)) { const s = rich(), h = P.bringing(s, npc); assert.ok(!h.some(isBred), npc); s.beat[npc] = 1; const a = P.bringing(s, npc); assert.deepEqual(a, P.bringing(s, npc)); assert.equal(handWeight(a), handWeight(P.opponentHand(s, npc)), npc); assert.equal(new Set(a).size, 5); }
  const s = rich(); s.beat.pim = 1; assert.equal(P.bringing(s, 'pim').filter(isBred).length, 1); s.beat.pim = 3; assert.equal(P.bringing(s, 'pim').filter(isBred).length, 2);
});
test('only printed cards count towards the collection', () => { const s = fresh(); s.known = N.litter(rng(2), 60).map(c => c.id); assert.ok(!P.sweepAch(s).includes('half')); });
test('a fused pair still yours after a win leaves an egg; one of theirs does not', () => {
  const R = rng(31); let seen = 0, tries = 0; while (seen < 5 && tries++ < 1500) { const s = rich(), h = R.shuffle(CARDS).slice(0, 10).map(c => c.id), cfg = { hands: [h.slice(0, 5), h.slice(5)], rules: { converge: true, fuse: true }, first: tries % 2 }, m = { cfg, moves: [], kind: 'duel', ai: { level: 1 } }; let st = createMatch(cfg); while (!isOver(st)) { const v = R.pick(legalMoves(st)); m.moves.push(v); st = play(st, v); }
    const r = P.settle(s, m); if (!r.won) { assert.deepEqual(r.kept, []); continue; } for (const id of r.kept) { seen++; const [a, b] = parents(id); assert.ok(h.slice(0, 5).includes(a) && h.slice(0, 5).includes(b)); const x = st.cells.find(c => c.id === a), y = st.cells.find(c => c.id === b); assert.ok(x.owner === 0 && y.owner === 0 && st.cells[x.mate] === y); assert.ok(N.addEgg(s, id)); } }
  assert.ok(seen >= 5);
});

test('the nest suggests pairs you can lay today: yours, touching at ten, with something to wake, and no child you have', () => {
  const s = fresh(); s.turned = ['lanternquay', 'rootholm', 'cindermarch', 'hollowmere', 'skarnspire']; s.shards = 0; s.owned = CARDS.slice(0, 60).map(c => c.id); let n = 0;
  for (let k = 0; k < 40; k++) {
    s.tally.played = k; const l = N.ideas(s); assert.deepEqual(l, N.ideas(s), 'the same until another match is played'); assert.ok(l.length <= 3); n += l.length; const all = l.flatMap(i => [i.a, i.b]); assert.equal(new Set(all).size, all.length, 'nobody twice');
    for (const i of l) { assert.ok(s.owned.includes(i.a) && s.owned.includes(i.b)); assert.equal(i.id, childId(i.a, i.b, i.dir)); assert.ok(cross(i.id).ten && hatch(i.id).ability); assert.equal(N.layProblem({ ...s, shards: 1e6 }, i.a, i.b, i.dir), ''); }
    if (l[0]) { s.owned.push(l[0].id); assert.ok(!N.ideas(s).some(i => i.id === l[0].id), 'not one you have'); s.owned.pop(); }
  }
  assert.ok(n > 80, 'there is nearly always something: ' + n);
  for (const c of s.owned.slice(0, 20)) for (const i of N.ideas(s, c)) assert.equal(i.a, c, 'with a card chosen, pairs for that card');
  const few = fresh(); few.owned = ['wickmoth']; assert.deepEqual(N.ideas(few), []); // one card, and nothing to pair it with
});
