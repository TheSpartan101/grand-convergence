import test from 'node:test'; import assert from 'node:assert/strict';
import { CARDS } from '../src/data/cards.js'; import { childId, hatch } from '../src/engine/breed.js'; import { keeps, unseen } from '../src/ui/chimera.js';
const names = id => id.split('.').filter(t => !/^x[12]$/.test(t)).sort();
test('whichever way a grandchild is joined, each grandparent either shows or is set in the gold', () => {
  for (let i = 0; i < 400; i++) { const [a, b, c, d] = [0, 1, 2, 3].map(k => CARDS[(i * 37 + k * (11 + i % 7)) % CARDS.length].id); if (new Set([a, b, c, d]).size < 4) continue;
    for (const [p, q, r] of [['right', 'right', 'right'], ['below', 'below', 'below'], ['right', 'below', 'right'], ['below', 'right', 'right'], ['right', 'right', 'below'], ['below', 'below', 'right']]) { const id = childId(childId(a, b, p), childId(c, d, q), r), k = keeps(id); assert.ok(hatch(id)); assert.deepEqual(k.flatMap(([show, lost]) => [...names(show), ...(lost ? [lost] : [])]).sort(), [a, b, c, d].sort(), id); assert.equal(!!k[0][1], p === r, id); assert.equal(!!k[1][1], q === r, id); } }
});
test('a child of two printed cards loses nobody, and a printed parent of a grandchild is never lost', () => {
  assert.deepEqual(keeps('x1.crab.heron'), [['crab', null], ['heron', null]]); assert.deepEqual(keeps('x1.x1.crab.heron.toad'), [['crab', 'heron'], ['toad', null]]); assert.deepEqual(keeps('x2.toad.x2.crab.heron'), [['toad', null], ['heron', 'crab']]);
});
test('a grandparent shared by both sides is set in the gold once, and not at all if they show', () => {
  const who = id => unseen(keeps(id)); assert.deepEqual(who('x1.x1.crab.heron.x1.toad.roc'), ['heron', 'toad']);
  assert.deepEqual(who('x1.x1.crab.heron.x1.heron.roc'), ['heron', null], 'lost from both sides'); assert.deepEqual(who('x1.x1.crab.heron.x1.crab.roc'), ['heron', null], 'the crab shows on the left'); assert.deepEqual(who('x1.crab.x1.crab.heron'), [null, null], 'bred back to its own parent');
  assert.deepEqual(unseen(keeps('x1.x2.crab.heron.x2.toad.roc'), ['heron', null]), ['heron', null], 'a scrap is set too'); assert.deepEqual(unseen(keeps('x1.x2.crab.heron.x2.heron.roc'), ['heron', null]), [null, null], 'unless they show on the other side');
});
