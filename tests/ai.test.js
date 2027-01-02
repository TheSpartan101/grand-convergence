import test from 'node:test';
import assert from 'node:assert/strict';
import { createMatch, play, isLegal, isOver, winner, legalMoves } from '../src/engine/rules.js';
import { chooseMove, view, imagineHand, solve, STYLES, TASTES } from '../src/engine/ai.js';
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

test('everybody has habits you can see, they never throw a won game for them, and the day\u2019s table has none', async () => {
  const { PEOPLE } = await import('../src/data/world.js'), { tableOf } = await import('../src/game/day.js'), { createMatch, play, legalMoves, isOver } = await import('../src/engine/rules.js'), { rng } = await import('../src/engine/rng.js'), { CARDS } = await import('../src/data/cards.js');
  assert.deepEqual(Object.keys(TASTES), Object.keys(STYLES)); for (const p of Object.values(PEOPLE)) if (p.style) assert.ok(TASTES[p.style], p.name);
  const rules = { converge: true, chain: true, abilities: true, resonance: true }, board = { cells: ['ember', null, 'tide', null, null, null, 'gale', null, 'stone'], walls: [] }, R = rng(5), seen = {}; let apart = 0, all = 0;
  for (let g = 0; g < 24; g++) { const h = R.shuffle(CARDS.map(c => c.id)); let s = createMatch({ hands: [h.slice(0, 5), h.slice(5, 10)], rules, board, first: 0 }); for (let k = 0; k < 2 + (g % 6); k++) { const L = legalMoves(s); s = play(s, L[R.int(L.length)]); } if (isOver(s)) continue;
    const pick = Object.fromEntries(Object.keys(STYLES).map(style => [style, chooseMove(s, { level: 5, style, seed: 3, maxNodes: 4000, taste: true })])); for (const [k, m] of Object.entries(pick)) { assert.deepEqual(m.card, chooseMove(s, { level: 5, style: k, seed: 3, maxNodes: 4000, taste: true }).card); (seen[k] ??= []).push(m.cell); all++; apart += m.cell !== pick.balanced.cell || m.card !== pick.balanced.card; }
    if (s.open - s.placed <= 4) { const best = solve(s, 1e7); for (const style of Object.keys(STYLES)) { const m = chooseMove(s, { level: 5, style, seed: 3, taste: true }), v = solve(play(s, m), 1e7); if (best && v && best.v > 0) assert.ok(v.v < 0 || isOver(play(s, m)), style + ' threw it away'); } } }
  assert.ok(apart > all * 0.3, 'they all play alike: ' + apart + ' of ' + all); const corners = k => seen[k].filter(c => c !== 4 && c % 2 === 0).length; assert.ok(corners('defensive') > corners('balanced'));
  for (let d = 20000; d < 20014; d++) { const T = tableOf(d); assert.equal(T.ai.taste, undefined); assert.equal(T.ai.style, { corvane: 'defensive', burr: 'defensive', nahla: 'planner', loris: 'elemental', osric: 'opportunist', sorrel: 'planner', adaeze: 'aggressive' }[T.host], 'a shared table must not change under anybody'); }
});
