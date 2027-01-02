import test from 'node:test'; import assert from 'node:assert/strict';
import { gentle, ORDER } from '../src/game/gentle.js'; import { RULES, rulesIn } from '../src/engine/constants.js'; import { HOLDS, PEOPLE } from '../src/data/world.js'; import { fresh } from '../src/game/save.js'; import { storyMatch, tableOf, holdOf } from '../src/game/progress.js';
test('every law has its turn to be met', () => assert.deepEqual([...ORDER].sort(), Object.keys(RULES).sort()));
test('no table on the road brings more than one thing you have not met, and in the end you meet them all', () => {
  for (const id of Object.keys(PEOPLE).filter(k => holdOf(k) && !PEOPLE[k].stages)) { const s = fresh(), H = HOLDS[holdOf(id)], all = rulesIn((PEOPLE[id].keeper && H.keeperRules) || H.rules, H.board); s.learnt = ['base'];
    for (let k = 0; k < 12; k++) { const { cfg } = storyMatch(s, id), T = tableOf(s, id), now = rulesIn(cfg.rules, cfg.board), novel = now.filter(x => !s.learnt.includes(x)); assert.ok(novel.length <= 1, id + ': ' + novel); assert.deepEqual(now, rulesIn(T.rules, T.board), 'what is offered is what is dealt'); assert.equal(T.held > 0, now.length < all.length); s.learnt.push(...novel); }
    assert.deepEqual(rulesIn(tableOf(s, id).rules, tableOf(s, id).board), all, id); }
});
test('whoever has met them all sits down to the same table as before', () => { const all = [...ORDER, 'ice', 'caldera', 'void', 'bramble']; for (const H of Object.values(HOLDS)) { const g = gentle(all, H.rules, H.board); assert.equal(g.rules, H.rules); assert.equal(g.board, H.board); } });
