import test from 'node:test';
import assert from 'node:assert/strict';
import { createMatch, play, legalMoves, isOver, winner, score, sideValues, replay } from '../src/engine/rules.js';
import { chooseVow, chooseMove, LEVELS } from '../src/engine/ai.js';
import { RULES } from '../src/engine/constants.js';
import { CARDS } from '../src/data/cards.js';
import { rng } from '../src/engine/rng.js';
import { randomHand } from '../tools/simlib.mjs';

test('fuzz: 4000 random matches under random rules keep every invariant', () => {
  const R = rng(99), G = ['ember', 'tide', 'stone', 'gale', 'lumen', 'umbra', 'ice', 'caldera', 'void'], keys = Object.keys(RULES);
  for (let g = 0; g < 4000; g++) {
    const rules = Object.fromEntries(keys.map(k => [k, R() < 0.5])), cells = Array.from({ length: 9 }, () => (R() < 0.3 ? R.pick(G) : null)); if (cells.filter(c => c === 'void').length > 4) continue;
    const open = cells.map((c, i) => (c === 'void' ? -1 : i)).filter(i => i >= 0), cfg = { hands: [randomHand(R), randomHand(R)], rules, board: { cells, walls: R() < 0.3 ? [[0, 1], [4, 7]] : [] }, first: g % 2, vows: rules.vow ? [R.pick(open), R.pick(open)] : null };
    let s = createMatch(cfg); const moves = []; let steps = 0;
    while (!isOver(s)) {
      const before = JSON.stringify([s.cells.map(c => c && [c.id, c.owner, c.v]), s.hands, s.ground, s.turn]), m = R.pick(legalMoves(s)), log = [], n = play(s, m, log);
      assert.equal(JSON.stringify([s.cells.map(c => c && [c.id, c.owner, c.v]), s.hands, s.ground, s.turn]), before, 'input state untouched');
      assert.ok(log.length < 60, 'a placement always settles'); assert.equal(n.turn, 1 - s.turn); for (let i = 0; i < 9; i++) if (n.cells[i]) for (const v of sideValues(n, i)) assert.ok(v >= 1 && v <= 9);
      if (!isOver(n)) assert.equal(score(n)[0] + score(n)[1], 10); const caught = log.filter(e => e.t === 'capture' && e.how !== 'riposte').map(e => e.cell); assert.equal(new Set(caught).size, caught.length, 'no card is taken twice by one placement');
      moves.push(m); s = n; assert.ok(++steps <= 9);
    }
    const [a, b] = score(s), kept = a + b - 10; assert.ok(kept >= 0 && kept <= (rules.vow ? 2 : 0)); if (a !== b) assert.equal(winner(s), a > b ? 0 : 1); assert.deepEqual(score(replay(cfg, moves)), [a, b]);
  }
});
test('a kept vow is worth one, only at the end, and only on your own cell', () => {
  const h = [CARDS.slice(0, 5).map(c => c.id), CARDS.slice(20, 25).map(c => c.id)], mk = vows => { let s = createMatch({ hands: h, rules: { vow: true }, vows, first: 0 }); for (let i = 0; i < 9; i++) { if (i < 8) assert.equal(score(s)[0] + score(s)[1], 10); s = play(s, { card: s.hands[s.turn][0], cell: i }); } return s; };
  const s = mk([8, 0]), base = [s.hands[0].length, s.hands[1].length]; for (const c of s.cells) base[c.owner]++;
  assert.equal(score(s)[0], base[0] + (s.cells[8].owner === 0 ? 1 : 0)); assert.equal(score(s)[1], base[1] + (s.cells[0].owner === 1 ? 1 : 0));
  assert.throws(() => createMatch({ hands: h, rules: { vow: true }, vows: [9, 0] })); assert.throws(() => createMatch({ hands: h, rules: { vow: true }, vows: [0, 1], board: { cells: ['void', ...Array(8).fill(null)] } }));
});
test('drift carries elements round the edge and leaves fixed ground alone', () => {
  const s0 = createMatch({ hands: [CARDS.slice(0, 5).map(c => c.id), CARDS.slice(20, 25).map(c => c.id)], rules: { drift: true }, board: { cells: ['tide', 'ice', null, null, 'lumen', null, null, null, null], walls: [] } });
  let s = play(s0, { card: s0.hands[0][0], cell: 8 }); assert.equal(s.ground[0], 'tide'); s = play(s, { card: s.hands[1][0], cell: 7 });
  assert.equal(s.ground[2], 'tide', 'tide steps past the ice'); assert.equal(s.ground[1], 'ice'); assert.equal(s.ground[4], 'lumen'); assert.equal(s0.ground[0], 'tide');
});
test('bulwark holds against a higher number but not against ten', () => {
  const wall = Object.values(CARDS).find(c => c.ability === 'bulwark'), side = wall.values[3], hi = CARDS.find(c => c.values[1] > side && c.values[1] + side !== 10 && !c.ability), ten = CARDS.find(c => c.values[1] + side === 10 && !c.ability), rest = CARDS.filter(c => ![wall, hi, ten].includes(c)).slice(0, 8).map(c => c.id), rules = { converge: true, abilities: true };
  for (const [c, owner] of [[hi, 0], [ten, 1]]) { let s = createMatch({ hands: [[wall.id, ...rest.slice(0, 4)], [c.id, ...rest.slice(4)]], rules }); s = play(s, { card: wall.id, cell: 1 }); s = play(s, { card: c.id, cell: 0 }); assert.equal(s.cells[1].owner, owner); }
});
test('opponents vow on open cells and every level solves from an odd number of cells', () => {
  const R = rng(4); for (let i = 0; i < 6; i++) { const cells = Array(9).fill(null); cells[i] = 'void'; const s = createMatch({ hands: [randomHand(R), randomHand(R)], rules: { vow: true, converge: true, veiled: i % 2 === 1 }, board: { cells, walls: [] } }), v = chooseVow(s, 1, 8, { level: 3, seed: i }); assert.notEqual(v, i); assert.ok(v >= 0 && v < 9); }
  for (const l of Object.values(LEVELS)) assert.equal(l.solve % 2, 1); void chooseMove;
});
