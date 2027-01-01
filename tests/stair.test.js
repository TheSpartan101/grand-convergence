import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import * as T from '../src/game/stair.js';
import { fresh, migrate, exportCode, importCode } from '../src/game/save.js';
import * as P from '../src/game/progress.js';
import { createMatch, play, isOver, legalMoves, validateHand, handWeight } from '../src/engine/rules.js';
import { RULES, WEIGHT_LIMIT } from '../src/engine/constants.js';
import { CARD } from '../src/data/cards.js';
import { rng } from '../src/engine/rng.js';

const json = x => JSON.parse(JSON.stringify(x));
function playOut(m, R) { if (m.cfg.rules.vow) m.cfg.vows = [0, 8]; let s = createMatch(m.cfg); while (!isOver(s)) { const v = R.pick(legalMoves(s)); m.moves.push({ card: v.card, cell: v.cell }); s = play(s, v); } return m; }

test('sixteen residents, each a real card with a picture to stand on the stair, and something to say both times', () => {
  assert.equal(T.RESIDENTS.length, T.STOREY * 2); assert.equal(T.LANDINGS.length, T.STOREY); assert.equal(new Set(T.RESIDENTS.map(r => r.id)).size, 16);
  for (const r of T.RESIDENTS) { assert.ok(CARD[r.id], r.id); assert.ok(existsSync(new URL(`../assets/cuts/${r.id}.webp`, import.meta.url)), r.id); assert.ok(r.foot > 290 && r.foot <= 360, r.id); for (const t of [r.first, r.again]) assert.ok(t.length > 12 && t.length < 80 && /[.?!]$/.test(t), t); assert.notEqual(r.first, r.again); }
  assert.equal(T.resident(0).says, T.RESIDENTS[0].first); assert.equal(T.resident(16).says, T.RESIDENTS[0].again); assert.equal(T.resident(33).id, T.RESIDENTS[1].id);
});
test('the laws wake in the order they always did, and every landing says what is new', () => {
  assert.deepEqual(Object.keys(T.lawsAt(0)), ['converge']); assert.deepEqual(T.newAt(1), ['chain']); assert.deepEqual(T.newAt(2), ['abilities']); assert.deepEqual(T.newAt(4), ['storm']); assert.deepEqual(T.newAt(6), ['veiled']);
  for (let n = 0; n < 40; n++) { for (const k of Object.keys(T.lawsAt(n))) assert.ok(RULES[k], k); assert.ok(T.levelAt(n) <= 5); } assert.deepEqual(T.lawsAt(8), T.lawsAt(4)); assert.deepEqual(T.lawsAt(11), T.lawsAt(7));
});
test('a climb: the resident always brings its own card, weights rise to the limit, and leaving changes nothing', () => {
  const s = fresh(), R = rng(3); T.setOut(s, s.hands[0].cards, 42);
  for (let n = 0; n < 24; n++) {
    const C = s.stair, lim = Math.min(WEIGHT_LIMIT, 6 + n); assert.equal(C.step, n); assert.equal(C.foe[0], T.resident(n).id); assert.deepEqual(validateHand(C.foe, { limit: lim }), []); assert.ok(handWeight(C.foe) >= lim - 1); assert.equal(C.board.cells.filter(Boolean).length, n < 3 ? 0 : 2);
    const a = T.stairMatch(s), b = T.stairMatch(importCode(exportCode(s))); assert.deepEqual(json(a), json(b)); const m = playOut(a, R); assert.equal(m.step, n); T.goUp(s, m, n + 7); assert.deepEqual(s.stair.spoils, m.cfg.hands[1]);
  }
});
test('a trade is one card for one card, within the weight limit, once a landing, and never touches what you own', () => {
  const s = fresh(), R = rng(9), owned = json(s.owned), hands = json(s.hands); T.setOut(s, s.hands[0].cards, 5); assert.ok(!T.trade(s, s.stair.foe[0], s.stair.hand[0])); let done = 0;
  for (let n = 0; n < 30; n++) {
    T.goUp(s, T.stairMatch(s), n); const C = s.stair, had = C.hand.slice();
    for (const x of C.spoils) for (const y of T.couldLeave(C, x)) assert.deepEqual(validateHand(had.map(c => (c === y ? x : c))), []);
    const take = C.spoils.find(x => T.couldLeave(C, x).length); if (!take) continue; const leave = T.couldLeave(C, take)[0]; assert.ok(!T.trade(s, 'nobody', leave)); assert.ok(!T.trade(s, take, 'nobody')); assert.ok(T.trade(s, take, leave)); done++;
    assert.ok(s.stair.hand.includes(take) && !s.stair.hand.includes(leave) && s.stair.hand.length === 5); assert.ok(!T.trade(s, take, had[0])); assert.deepEqual(s.owned, owned); assert.deepEqual(s.hands, hands);
  }
  assert.ok(done > 20);
});
test('borrowed cards win for you but earn nothing for themselves', () => {
  const s = fresh(), R = rng(2); T.setOut(s, s.hands[0].cards, 5); T.goUp(s, T.stairMatch(s), 1); const C = s.stair, take = C.spoils.find(x => !s.owned.includes(x) && T.couldLeave(C, x).length); assert.ok(take); T.trade(s, take, T.couldLeave(C, take)[0]);
  for (let n = 0; n < 12; n++) P.settle(s, playOut(T.stairMatch(s), R)); assert.ok(!s.stats[take]); assert.ok(!s.deeds[take]); assert.ok(!s.owned.includes(take)); assert.ok(s.survival >= 2);
});
test('matches left half-way before climbs were kept carry on, and a damaged climb is dropped', () => {
  const s = fresh(); T.setOut(s, s.hands[0].cards, 5); for (let n = 0; n < 5; n++) T.goUp(s, T.stairMatch(s), n); const m = json(T.stairMatch(s)); s.live = m; s.stair = null; T.carryOn(s); assert.equal(s.stair.step, 5); assert.deepEqual(json(T.stairMatch(s)).cfg, m.cfg); T.mendStair(s); assert.equal(s.stair.step, 5);
  const old = json(fresh()); delete old.stair; assert.equal(migrate(old).stair, null);
  for (const bad of [7, [], {}, { ...s.stair, step: -1 }, { ...s.stair, step: 1e9 }, { ...s.stair, hand: ['crab'] }, { ...s.stair, foe: ['a', 'b', 'c', 'd', 'e'] }, { ...s.stair, hand: ['orsolya', 'ysmere', 'yew', 'vael', 'caelith'] }, { ...s.stair, style: 'rude' }, { ...s.stair, board: { cells: [1, 2] } }]) { const t = { stair: json(bad) }; T.mendStair(t); assert.equal(t.stair, null, JSON.stringify(bad).slice(0, 60)); }
});
