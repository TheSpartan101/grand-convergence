import test from 'node:test';
import assert from 'node:assert/strict';
import { sides, meets, sum, verdict } from '../src/game/beside.js';
import { createMatch, play } from '../src/engine/rules.js';
import { CARDS, CARD } from '../src/data/cards.js';

const N = id => CARD[id].values;
test('what two cards are said to do to each other is what happens on a board', () => {
  const rules = { converge: false, chain: false, abilities: false }, board = { cells: Array(9).fill(null), walls: [] }, ids = CARDS.map(c => c.id).slice(0, 40), spare = CARDS.map(c => c.id).slice(-8);
  for (let i = 0; i < ids.length; i += 2) { const [a, b] = [ids[i], ids[i + 1]], m = meets(N(a), N(b));
    for (let d = 0; d < 4; d++) { const at = 4 + [-3, 1, 3, -1][d], go = (x, xc, y, yc) => { let s = createMatch({ hands: [[x, ...spare.slice(0, 4)], [y, ...spare.slice(4)]], rules, board, first: 0 }); s = play(s, { card: x, cell: xc }); s = play(s, { card: y, cell: yc }); return s.cells[xc].owner === 1; };
      assert.equal(go(b, at, a, 4), m[d] > 0, `${a} laid by ${b}, side ${d}`); assert.equal(go(a, 4, b, at), m[d] < 0, `${b} laid by ${a}, side ${d}`); } }
});
test('the words agree with the numbers', () => {
  const say = (a, b) => verdict(['crab', a, 'One'], ['crab', b, 'Two']);
  assert.match(say([9, 9, 9, 9], [1, 1, 1, 1]), /^One is 32 higher in all\. One takes Two from every side\.$/); assert.match(say([3, 3, 3, 3], [3, 3, 3, 3]), /^They add up to the same and weigh the same\. Neither can take the other\.$/);
  assert.match(say([5, 1, 5, 1], [2, 3, 2, 3]), /One takes Two when Two lies above or below\. Two takes One when Two lies to the right or to the left\./); assert.deepEqual(sides([5, 1, 4, 2], [4, 1, 5, 2]), [1, 0, -1, 0]); assert.equal(sum([1, 2, 3, 4]), 10);
});
