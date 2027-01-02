import test from 'node:test';
import assert from 'node:assert/strict';
import { got } from '../src/game/got.js';
import { hatch, childId, cross } from '../src/engine/breed.js';
import { CARDS } from '../src/data/cards.js';

test('what a bred card is said to have from each parent is what it has', () => {
  const ids = CARDS.map(c => c.id); let woke = 0, cut = 0, n = 0; assert.equal(got('crab'), null);
  const check = id => { const c = hatch(id); if (!c) return; const g = got(id), x = cross(id); n++; g.sides.forEach((s, k) => { assert.equal(s.n, c.values[k]); assert.deepEqual(s.was, s.from.map(p => hatch(p).values[k])); assert.ok(s.less >= 0); assert.equal(s.n + s.less, s.from.length === 1 ? s.was[0] : Math.floor((s.was[0] + s.was[1]) / 2)); });
    assert.equal(g.sides.filter(s => s.from.length === 1).length, 2); assert.equal(g.sides.reduce((a, s) => a + s.less, 0), x.trimmed); cut += !!x.trimmed; assert.equal(hatch(g.element).element, c.element);
    if (c.ability) { woke++; assert.equal(hatch(g.ability.from).ability, c.ability); assert.deepEqual(g.asleep, []); } else assert.deepEqual(g.asleep, c.bred.filter(p => hatch(p).ability)); for (const [p, d] of g.against) assert.equal(c.values.reduce((a, b) => a + b) - hatch(p).values.reduce((a, b) => a + b), d); };
  for (let i = 0; i < ids.length; i++) for (const d of ['right', 'below']) { const a = ids[i], b = ids[(i * 37 + 11) % ids.length], e = ids[(i * 13 + 5) % ids.length]; if (a === b) continue; const k = childId(a, b, d); check(k); if (e !== k) check(childId(k, e, d)); }
  assert.ok(n > 300 && woke && cut, `${n} ${woke} ${cut}`);
});
