import test from 'node:test'; import assert from 'node:assert/strict';
import { lesson, tenLesson } from '../src/game/lesson.js'; import { createMatch, play, legalMoves, isOver } from '../src/engine/rules.js'; import { hatch } from '../src/engine/breed.js'; import { CARDS } from '../src/data/cards.js'; import { START_HAND } from '../src/data/world.js';
test('the first lesson always names a number that is there, a card that can be taken, and fits on a small phone', () => {
  let R = 5; const rnd = n => (R = (R * 48271) % 2147483647) % n, commons = CARDS.filter(c => c.rarity === 'common').map(c => c.id); let took = 0, none = 0;
  for (let g = 0; g < 120; g++) {
    const foe = commons.filter(c => !START_HAND.includes(c)).sort(() => rnd(3) - 1).slice(0, 5); let st = createMatch({ hands: [START_HAND, foe], first: g % 2 });
    while (!isOver(st)) { const L = legalMoves(st); if (st.turn === 0) { const t = lesson(st), m = / has a (\d) (.*?)\. A higher/.exec(t); assert.ok(t.length <= 92, `${t.length}: ${t}`);
      const can = L.some(mv => { const log = []; play(st, mv, log); return log.some(e => e.t === 'capture' && e.to === 0); }); if (m) { took++; assert.ok(can); const c = st.cells.find(x => x && x.owner === 1 && hatch(x.id).name === t.slice(0, m.index)); assert.ok(c, t); assert.equal(c.v[['at the top', 'on the right', 'at the bottom', 'on the left'].indexOf(m[2])], +m[1]); } else { none++; assert.ok(!can, t); } }
      st = play(st, L[rnd(L.length)], []); }
  } assert.ok(took > 100 && none > 50, `${took} ${none}`);
});
test('the lesson in tens names a number that is there, which a card in your hand really makes ten with', () => {
  let R = 11; const rnd = n => (R = (R * 48271) % 2147483647) % n, ids = CARDS.map(c => c.id); let said = 0;
  for (let g = 0; g < 150; g++) {
    const foe = ids.filter(c => !START_HAND.includes(c)).sort(() => rnd(3) - 1).slice(0, 5); let st = createMatch({ hands: [START_HAND, foe], rules: { converge: true }, first: g % 2 });
    while (!isOver(st)) { const L = legalMoves(st); if (st.turn === 0) { const t = tenLesson(st), tens = L.some(mv => { const log = []; play(st, mv, log); return log.some(e => e.t === 'capture' && e.to === 0 && e.how === 'ten'); }); assert.equal(!!t, tens);
      if (t) { said++; assert.ok(t.length <= 92, t); const m = / has a (\d) (.*?)\. A (\d) beside/.exec(t); assert.equal(+m[1] + +m[3], 10); const c = st.cells.find(x => x && x.owner === 1 && hatch(x.id).name.split(',')[0] === t.slice(0, m.index)); assert.equal(c.v[['at the top', 'on the right', 'at the bottom', 'on the left'].indexOf(m[2])], +m[1]); } }
      st = play(st, L[rnd(L.length)], []); }
  } assert.ok(said > 50, said);
});
