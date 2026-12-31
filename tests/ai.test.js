import test from 'node:test';
import assert from 'node:assert/strict';
import { createMatch, play, isLegal, isOver, winner, legalMoves } from '../src/engine/rules.js';
import { chooseMove, view, imagineHand, solve, STYLES } from '../src/engine/ai.js';
import { validateHand } from '../src/engine/rules.js';
import { rng } from '../src/engine/rng.js';
import { randomHand } from '../tools/simlib.mjs';

const rules = { converge: true, chain: true, abilities: true, kinship: true, resonance: true };
function duel(a, b, N, seed, r = rules) {
  const R = rng(seed); let w = 0;
  for (let g = 0; g < N; g++) {
    let s = createMatch({ hands: [randomHand(R), randomHand(R)], rules: r, first: g % 2 });
    while (!isOver(s)) { const m = chooseMove(s, { ...[a, b][s.turn], seed: R.int(1e9) }); assert.ok(isLegal(s, m)); s = play(s, m); }
    if (winner(s) === 0) w++;
  }
  return w / N;
}
test('every style plays legal matches to completion, open and veiled', () => {
  for (const style of Object.keys(STYLES)) { duel({ level: 3, style }, { level: 1, style }, 6, 4); duel({ level: 2, style }, { level: 1, style }, 4, 4, { ...rules, veiled: true }); }
});
test('higher levels beat lower levels', () => {
  assert.ok(duel({ level: 3 }, { level: 1 }, 80, 2) > 0.55); assert.ok(duel({ level: 4 }, { level: 2 }, 60, 3) > 0.6);
});
test('under veiled rules the AI cannot see the hand: its choice is the same whatever you hold', () => {
  const R = rng(8);
  for (let g = 0; g < 8; g++) {
    const mine = randomHand(R), a = randomHand(R), b = randomHand(R), v = { ...rules, veiled: true };
    const m1 = chooseMove(createMatch({ hands: [mine, a], rules: v }), { level: 3, seed: g }), m2 = chooseMove(createMatch({ hands: [mine, b], rules: v }), { level: 3, seed: g });
    assert.deepEqual(m1, m2);
  }
  const s = createMatch({ hands: [randomHand(R), randomHand(R)], rules: { veiled: true } }); assert.deepEqual(view(s, 0).hands[1], Array(5).fill(null));
});
test('imagined hands are legal hands', () => {
  const R = rng(5), s = createMatch({ hands: [randomHand(R), randomHand(R)], rules: {} });
  for (let k = 0; k < 200; k++) { const h = imagineHand(s, 0, 5, R); assert.deepEqual(validateHand(h), []); assert.ok(!h.some(x => s.hands[0].includes(x))); }
});
test('the solver agrees with brute force at the end of a match', () => {
  const R = rng(12);
  const brute = s => isOver(s) ? winner(s) : legalMoves(s).map(m => brute(play(s, m))).some(w => w === s.turn) ? s.turn : 1 - s.turn;
  for (let g = 0; g < 25; g++) {
    let s = createMatch({ hands: [randomHand(R), randomHand(R)], rules, first: g % 2 });
    while (s.open - s.placed > 4) s = play(s, R.pick(legalMoves(s)));
    assert.equal(solve(s).v > 0, brute(s) === s.turn);
  }
});
