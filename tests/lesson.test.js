import test from 'node:test'; import assert from 'node:assert/strict';
import { lesson } from '../src/game/lesson.js'; import { createMatch, play, legalMoves, isOver } from '../src/engine/rules.js'; import { hatch } from '../src/engine/breed.js'; import { CARDS } from '../src/data/cards.js'; import { START_HAND } from '../src/data/world.js';
test('the first lesson always names a number that is there, a card that can be taken, and fits on a small phone', () => {
  let R = 5; const rnd = n => (R = (R * 48271) % 2147483647) % n, commons = CARDS.filter(c => c.rarity === 'common').map(c => c.id); let took = 0, none = 0;
  for (let g = 0; g < 120; g++) {
    const foe = commons.filter(c => !START_HAND.includes(c)).sort(() => rnd(3) - 1).slice(0, 5); let st = createMatch({ hands: [START_HAND, foe], first: g % 2 });
    while (!isOver(st)) { const L = legalMoves(st); if (st.turn === 0) { const t = lesson(st), m = / has a (\d) (.*?)\. A higher/.exec(t); assert.ok(t.length <= 92, `${t.length}: ${t}`);
      const can = L.some(mv => { const log = []; play(st, mv, log); return log.some(e => e.t === 'capture' && e.to === 0); }); if (m) { took++; assert.ok(can); const c = st.cells.find(x => x && x.owner === 1 && hatch(x.id).name === t.slice(0, m.index)); assert.ok(c, t); assert.equal(c.v[['at the top', 'on the right', 'at the bottom', 'on the left'].indexOf(m[2])], +m[1]); } else { none++; assert.ok(!can, t); } }
      st = play(st, L[rnd(L.length)], []); }
  } assert.ok(took > 100 && none > 50, `${took} ${none}`);
});
