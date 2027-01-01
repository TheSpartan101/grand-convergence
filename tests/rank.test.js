import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../src/game/rank.js';
import { fresh, migrate } from '../src/game/save.js';
import { CARD } from '../src/data/cards.js';
import { createMatch, play, isOver } from '../src/engine/table.js';
import { chooseMove } from '../src/engine/ai.js';
const mine = ['crab', 'heron', 'mosshog', 'wickmoth', 'lampling'], theirs = ['tollgull', 'ledgercat', 'whelp', 'acorn', 'key'];
const save = () => { const s = fresh(); s.owned = [...new Set([...s.owned, ...mine])]; return s; };
test('a card learns from its own record, the rarer the slower, and never past the fifth rank', () => {
  const s = save(); assert.equal(R.earned(s, 'crab'), 1); s.stats.crab = { p: 4, w: 4, c: 0, h: 0 }; assert.equal(R.learnt(s, 'crab'), 12); assert.equal(R.earned(s, 'crab'), 2); s.stats.crab = { p: 900, w: 900, c: 9, h: 0 }; assert.equal(R.earned(s, 'crab'), 5); assert.ok(R.needs('vael', 5) === 2 * R.needs('crab', 5));
});
test('each rank is settled by a choice: a point moved, one gained, one moved, one gained, and never off the card', () => {
  const s = save(), v = CARD.crab.values, sum = l => l.reduce((a, b) => a + b); s.stats.crab = { p: 100, w: 100, c: 0, h: 0 }; assert.equal(R.waiting(s, 'crab'), 4); const lo = v.indexOf(Math.min(...v)), hi = v.indexOf(Math.max(...v));
  assert.ok(!R.grow(s, 'crab', R.plus(lo)), 'the second rank moves a point, it does not give one'); assert.ok(!R.grow(s, 'crab', R.move(hi, hi))); assert.ok(R.grow(s, 'crab', R.move(hi, lo))); assert.equal(sum(R.numbers(s, 'crab')), sum(v)); assert.ok(R.grow(s, 'crab', R.plus(lo))); assert.equal(sum(R.numbers(s, 'crab')), sum(v) + 1);
  for (const id of Object.keys(CARD).slice(0, 100)) { const q = save(); q.owned = [id]; q.stats[id] = { p: 300, w: 300, c: 0, h: 0 }; for (let k = 0; k < 4; k++) { let done = false; for (let n = 0; n < 20 && !done; n++) done = R.grow(q, id, n); assert.ok(done, id + ' can always grow'); } assert.ok(R.numbers(q, id).every(x => x >= 1 && x <= 9), id); assert.ok(!R.next(q, id)); }
  s.shards = 50; assert.ok(R.regrow(s, 'crab')); assert.equal(s.shards, 10); assert.deepEqual(R.numbers(s, 'crab'), v); assert.equal(R.waiting(s, 'crab'), 4);
});
test('a match carries what both hands have grown by; one without it is played as printed', () => {
  const s = save(); assert.equal(R.grownFor(s, mine, theirs, 5), null, 'nobody has grown'); for (const id of mine) { s.stats[id] = { p: 300, w: 300, c: 0, h: 0 }; for (let k = 0; k < 4; k++) for (let n = 0; n < 20; n++) if (R.grow(s, id, n)) break; }
  const sum = o => Object.values(o).flat().reduce((a, b) => a + b, 0), hard = R.grownFor(s, mine, theirs, 5), easy = R.grownFor(s, mine, theirs, 1); assert.equal(sum(hard[0]), 10); assert.equal(sum(hard[1]), 8); assert.equal(sum(easy[1]), 1);
  const cfg = { hands: [mine, theirs], rules: { converge: true, chain: true }, first: 0 }, a = play(createMatch({ ...cfg, grown: hard }), { card: 'crab', cell: 4 }), b = play(createMatch(cfg), { card: 'crab', cell: 4 }); assert.deepEqual(a.cells[4].v, R.numbers(s, 'crab')); assert.deepEqual(b.cells[4].v, CARD.crab.values);
  let g = createMatch({ ...cfg, grown: hard }); while (!isOver(g)) g = play(g, chooseMove(g, { level: 3, seed: 2 })); assert.ok(g.cells.filter(Boolean).length === 9);
});
test('choices that could not have been made are dropped when a save is opened, and older saves have none', () => {
  const s = save(); s.stats.crab = { p: 8, w: 8, c: 8, h: 0 }; s.grow = { crab: [R.move(CARD.crab.values.indexOf(Math.max(...CARD.crab.values)), CARD.crab.values.indexOf(Math.min(...CARD.crab.values))), 99, 17], heron: [1], nobody: [1], wickmoth: 'x' }; const m = migrate(JSON.parse(JSON.stringify(s))); assert.deepEqual(Object.keys(m.grow), ['crab']); assert.equal(m.grow.crab.length, 1); const old = JSON.parse(JSON.stringify(save())); delete old.grow; assert.deepEqual(migrate(old).grow, {});
});
