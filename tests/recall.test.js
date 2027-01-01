import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh } from '../src/game/save.js';
import { PEOPLE } from '../src/data/world.js';
import { MEMORY } from '../src/data/memory.js';
import { recall, recallKind, between } from '../src/game/recall.js';

test('everyone you can play remembers it in their own words', () => {
  const all = new Set();
  for (const id of Object.keys(PEOPLE)) {
    const m = MEMORY[id]; assert.equal(m?.length, 4, id); assert.ok(m[0].includes('{c}'), id + ' names the card'); assert.ok(!m.slice(1).join().includes('{'), id);
    for (const t of m) { assert.ok(t.length > 8 && t.length < 190, `${id}: ${t.length}`); assert.ok(!/['"—]/.test(t), `${id}: plain quotes or a dash in “${t}”`); assert.ok(!all.has(t), 'said twice: ' + t); all.add(t); }
  }
  assert.deepEqual(Object.keys(MEMORY).filter(k => !PEOPLE[k]), []);
});
test('what they say is true', () => {
  const s = fresh(), c = s.hands[0].cards[0]; assert.equal(recall(s, 'pim'), '', 'nothing to remember yet');
  for (let won = 0; won < 7; won++) for (let lost = 0; lost < 7; lost++) for (const diff of [0, 1, 3]) for (const n of [0, 1, 2]) {
    s.beat.pim = won; s.lostTo.pim = lost; s.seen.pim = n ? { [c]: n } : {}; s.history = [{ vs: 'pim', score: [5 + diff, 5] }]; const k = recallKind(s, 'pim');
    if (!(won + lost)) assert.equal(k, null); if (k === 'up') assert.ok(won > lost); if (k === 'down') assert.ok(won < lost); if (k === 'close') assert.ok(diff <= 1); if (k === 'card') assert.ok(n > 1);
  }
  s.beat.pim = 2; s.lostTo.pim = 2; s.seen.pim = { [c]: 4 }; s.history = [{ vs: 'pim', score: [9, 1] }]; assert.equal(recallKind(s, 'pim'), 'card'); s.hands[0].cards = s.hands[0].cards.slice(1); assert.equal(recallKind(s, 'pim'), null, 'not if you left it at home');
});
test('somebody met in several places remembers all of them, and a nickname is used', () => {
  const s = fresh(), c = s.hands[0].cards[0]; s.beat = { wren1: 2, wren3: 1 }; s.lostTo = { wren2: 1 }; s.seen = { wren1: { [c]: 1 }, wren2: { [c]: 1 } }; const b = between(s, 'wren4'); assert.deepEqual([b.won, b.lost, b.card], [3, 1, c]);
  s.names[c] = 'Biscuit'; s.beat = { pim: 3, corvane: 1 }; s.lostTo = { pim: 1 }; s.seen = { pim: { [c]: 4 } }; s.history = []; for (let i = 0; i < 3 && recallKind(s, 'pim') !== 'card'; i++) s.beat.pim++; assert.match(recall(s, 'pim'), /^Biscuit again! I drew Biscuit/);
  s.beat = { dealer: 4 }; s.seen = { dealer: { [c]: 4 } }; for (let i = 0; i < 3 && recallKind(s, 'dealer') !== 'card'; i++) s.beat.dealer++; assert.match(recall(s, 'dealer'), /^BISCUIT\. YES\./);
});
