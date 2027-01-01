import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../src/game/kin.js';
import { CARDS } from '../src/data/cards.js';
import { STEPS } from '../src/data/steps.js';
import { childId, generation, hatch } from '../src/engine/breed.js';
import { createMatch, isOver, legalMoves, play, validateHand } from '../src/engine/rules.js';
import { rng } from '../src/engine/rng.js';
import { fresh, migrate, exportCode, importCode } from '../src/game/save.js';
import * as P from '../src/game/progress.js';

const ids = CARDS.map(c => c.id), late = (o = {}) => Object.assign(fresh(), { steps: Object.keys(STEPS), owned: [...ids], known: [...ids], shards: 5000, ...o });
test('the book has room for every card there could be, and its parts add up', () => {
  const n = CARDS.length, kids = 2 * n * (n - 1), first = n + kids; assert.deepEqual(K.PARTS, [0, 198, 39600, 7880004]); assert.equal(K.TOTAL, n + 2 * first * (first - 1)); assert.equal(K.TOTAL, 791980300);
  const all = new Set(); for (const a of ids) for (const b of ids) if (a !== b) for (const d of ['right', 'below']) all.add(childId(a, b, d)); const per = {}; for (const id of all) { assert.equal(K.partOf(id), 1); per[K.chapterOf(id)] = (per[K.chapterOf(id)] || 0) + 1; } assert.equal(all.size, kids); assert.ok(ids.every(a => per[a] === K.PARTS[1]));
});
test('a card writes the next part of its own chapter, and only as far as its own generation', () => {
  const s = late(), kid = 'x1.crab.heron', grand = 'x2.x1.crab.heron.toad', cross = 'x1.crab.x2.toad.heron'; assert.equal(K.written(s), 100); assert.deepEqual(K.write(s, ['crab']), [{ a: 'crab', by: 'crab', part: 1, n: 198 }]); assert.ok(K.inBook(s, kid) && !K.inBook(s, cross) && !K.inBook(s, 'x1.heron.crab'));
  assert.deepEqual(K.write(s, ['crab']), []); assert.equal(K.write(s, [kid])[0].n, 39600); assert.ok(K.inBook(s, cross) && !K.inBook(s, grand)); assert.deepEqual(K.write(s, [kid]), []); assert.equal(K.write(s, [grand])[0].n, 7880004); assert.ok(K.inBook(s, grand)); assert.deepEqual(K.write(s, [grand]), []); assert.equal(K.written(s), 100 + 198 + 39600 + 7880004);
  assert.equal(K.write(s, ['toad', 'x1.toad.crab']).length, 1); for (const a of ids) while (K.at(s, a) < 3) K.write(s, [[a, `x1.${a}.${a === 'crab' ? 'toad' : 'crab'}`, `x1.x1.${a}.${a === 'crab' ? 'toad' : 'crab'}.heron`][K.at(s, a)]]); assert.equal(K.written(s), K.TOTAL); assert.ok(P.sweepAch(s).includes('everyone'));
});
test('cards bred by hand are counted once, before their part is written and after', () => { const s = late(); s.known.push('x1.crab.heron', 'x1.crab.toad', 'x1.x1.crab.toad.heron'); assert.equal(K.written(s), 103); assert.equal(K.write(s, ['crab'])[0].n, 196); assert.equal(K.written(s), 100 + 198 + 1); });
test('a new game cannot write, and each step lets it write further', () => { const s = late({ steps: [] }), kid = 'x1.crab.heron'; assert.deepEqual(K.write(s, ['crab']), []); s.turned = ['a', 'b', 'c', 'd', 'e']; assert.equal(K.depth(s), 1); assert.equal(K.write(s, ['crab']).length, 1); assert.deepEqual(K.write(s, [kid]), []); s.turned.push('f'); assert.equal(K.write(s, [kid]).length, 1); });
test('calling a card out costs less with every seal, and nothing when the book is full', () => {
  const s = late(), kid = 'x1.crab.heron'; assert.match(K.callProblem(s, kid), /not been written/); assert.match(K.callProblem(s, 'crab'), /not been written/); K.write(s, ['crab']); const full = K.price(s, kid); assert.ok(full > 0); K.sealUp(s); assert.ok(K.price(s, kid) < full); const had = s.shards; assert.ok(K.callOut(s, kid)); assert.equal(s.shards, had - Math.round(full * 7 / 9)); assert.ok(s.owned.includes(kid)); assert.match(K.callProblem(s, kid), /yours already/); s.seals = 9; assert.equal(K.price(s, 'x1.crab.toad'), 0);
  const p = late({ shards: 0 }); K.write(p, ['crab']); assert.match(K.callProblem(p, kid), /shards/); assert.ok(!K.callOut(p, kid)); assert.ok(!p.owned.includes(kid));
});
test('a seal is paid for once', () => { const s = late(), had = s.shards; assert.deepEqual(K.sealUp(s), [1, 2]); assert.equal(s.shards, had + 90); assert.deepEqual(K.sealUp(s), []); });
test('an evening lends ten different cards, five a side, within the limit, who have something to write', () => {
  const R = rng(5); for (const l of [0, 1, 2]) { const s = late(); for (const a of ids) if (l) s.book[a] = l; for (let i = 0; i < 12; i++) { const [a, b] = K.evening(s, R); for (const h of [a, b]) assert.deepEqual(validateHand(h), []); assert.equal(new Set([...a, ...b].map(K.chapterOf)).size, 10); for (const id of [...a, ...b]) { assert.ok(K.inBook(s, id) || !l, id); assert.equal(generation(id), l); } const t = { ...s, book: { ...s.book } }; assert.equal(K.write(t, [...a, ...b]).length, 10); } }
  const s = late(); for (const a of ids) s.book[a] = 3; for (const h of K.evening(s, R)) assert.deepEqual(validateHand(h), []); const few = late({ owned: ids.slice(0, 12), known: ids.slice(0, 12) }); for (const h of K.evening(few, R)) for (const id of h) assert.ok(few.known.includes(id));
});
test('the last few chapters are still lent out', () => { const s = late(), R = rng(3); for (const a of ids) s.book[a] = 3; for (const a of ['orsolya', 'vael', 'crab']) s.book[a] = 2; const [a, b] = K.evening(s, R), all = [...a, ...b].map(K.chapterOf); for (const x of ['orsolya', 'vael', 'crab']) assert.ok(all.includes(x), x); });
test('what is looked up is in the book, passes the test, and comes strongest first', () => { const s = late(), R = rng(9); K.write(s, ['crab', 'heron']); K.write(s, ['x1.crab.heron']); const l = K.search(s, R, { test: c => c.rarity === 'rare' }); assert.ok(l.length > 3); for (const id of l) { assert.equal(hatch(id).rarity, 'rare'); assert.ok(K.inBook(s, id), id); } for (const id of K.search(s, R, { chapter: 'heron' })) assert.equal(K.chapterOf(id), 'heron'); assert.deepEqual(K.search(late(), R), []); });
test('matches write in the book when they are settled, win or lose, but not a friendly one', () => {
  const R = rng(4); let n = 0; for (let g = 0; g < 6; g++) { const s = late(), hands = K.evening(s, R), cfg = { hands, rules: { converge: true, abilities: true }, first: g % 2 }, m = { cfg, moves: [], kind: 'book', ai: { level: 2 } }; let st = createMatch(cfg); while (!isOver(st)) { const v = R.pick(legalMoves(st)); m.moves.push(v); st = play(st, v); }
    const r = P.settle(s, m), mine = new Set([...st.cells.filter(c => c.owner === 0).map(c => c.id), ...hands[0].filter(id => !m.moves.some(x => x.card === id))]); assert.deepEqual(new Set(r.wrote.map(w => w.by)), mine); assert.equal(r.wrote.length, r.score[0]); n += r.wrote.length; const f = late(); assert.equal(P.settle(f, { ...m, kind: 'local' }).wrote, undefined); assert.deepEqual(f.book, {}); } assert.ok(n > 15);
});
test('the book survives saving, and a made-up one is mended', () => { const s = late(); K.write(s, ['crab', 'toad']); K.sealUp(s); const t = importCode(exportCode(s)); assert.deepEqual(t.book, { crab: 1, toad: 1 }); assert.equal(t.seals, s.seals); assert.ok(JSON.stringify(Object.fromEntries(ids.map(a => [a, 3]))).length < 1700, 'the whole book fits in a few lines'); const f = migrate({ ...fresh(), book: { crab: 9, '<b>': 1, toad: 2, heron: 'x', 'x1.crab.heron': 1 }, seals: 99 }); assert.deepEqual(f.book, { toad: 2 }); assert.equal(f.seals, 9); });
