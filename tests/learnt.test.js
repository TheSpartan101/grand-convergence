import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, migrate } from '../src/game/save.js';
import { settle, storyMatch } from '../src/game/progress.js';
import { rulesIn, RULE_KEYS } from '../src/engine/constants.js';
import { createMatch, play, legalMoves, winner } from '../src/engine/rules.js';
import { HOLDS } from '../src/data/world.js';

/** Play a story match to its end with the first legal move each time. */
const finish = m => { if (m.cfg.rules.vow) m.cfg.vows = [0, 8]; let s = createMatch(m.cfg); while (winner(s) === null) { const v = legalMoves(s)[0]; m.moves.push({ card: v.card, cell: v.cell }); s = play(s, v); } return m; };

test('a new player has met no rules, and playing a match teaches the ones in it', () => {
  const s = fresh(); assert.deepEqual(s.learnt, []); const m = finish(storyMatch(s, 'hob')); settle(s, m);
  assert.deepEqual([...s.learnt].sort(), rulesIn(m.cfg.rules, m.cfg.board).sort()); assert.deepEqual([...s.learnt].sort(), ['base', 'converge'], 'one new law, not five');
  for (let k = 0; k < 6; k++) { const n = s.learnt.length; settle(s, finish(storyMatch(s, 'hob'))); assert.ok(s.learnt.length <= n + 1); } assert.ok(s.learnt.includes('bramble') && s.learnt.includes('vow'));
  const n = s.learnt.length; settle(s, finish(storyMatch(s, 'hob'))); assert.equal(s.learnt.length, n, 'nothing is learnt twice');
});
test('every rule and kind of ground in every Hold has a key', () => { for (const H of Object.values(HOLDS)) for (const r of [H.rules, H.keeperRules || H.rules]) for (const k of rulesIn(r, H.board)) assert.ok(RULE_KEYS.includes(k), k); });
test('an older save reads the rules back from the matches it kept, and ignores nonsense', () => {
  const s = fresh(); settle(s, finish(storyMatch(s, 'hob'))); const want = [...s.learnt].sort(), d = JSON.parse(JSON.stringify(s)); delete d.learnt; assert.deepEqual(migrate(d).learnt.sort(), want);
  const e = JSON.parse(JSON.stringify(fresh())); delete e.learnt; assert.deepEqual(migrate(e).learnt, []); assert.deepEqual(migrate({ ...JSON.parse(JSON.stringify(fresh())), learnt: ['base', 'base', '<b>', 7] }).learnt, ['base']);
});
