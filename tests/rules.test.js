import test from 'node:test';
import assert from 'node:assert/strict';
import { createMatch, play, legalMoves, isLegal, isOver, winner, score, sideValue, compare, validateHand, replay, clone } from '../src/engine/rules.js';
import { NEIGHBOUR, opposite, ABILITIES } from '../src/engine/constants.js';
import { CARDS, CARD, EVOLUTIONS, CONCORDS } from '../src/data/cards.js';

// Synthetic cards make each test independent of balance changes.
let n = 0;
const card = (values, o = {}) => { const id = `t${n++}`; CARD[id] = { id, name: id, faction: 'none', element: 'stone', rarity: 'common', ability: null, values, ...o }; return id; };
const W = () => card([1, 1, 1, 1]);
/** Put cards straight on the board, bypassing play, to isolate one interaction. */
function scene({ on = {}, hand, rules = {}, ground = {}, walls = [], turn = 0, foe = [W()], placed }) {
  const cells = Array(9).fill(null); for (const k in ground) cells[k] = ground[k];
  const s = createMatch({ hands: turn ? [foe, hand] : [hand, foe], rules, board: { cells, walls }, first: turn });
  for (const k in on) { const [id, owner] = on[k], def = CARD[id]; s.cells[k] = { id, def, owner, v: def.values.slice(), shield: !!rules.abilities && def.ability === 'bulwark', silent: false, age: 0, late: false }; }
  s.placed = placed ?? Object.keys(on).length;
  return s;
}
const own = (s, i) => s.cells[i].owner;

test('every directional comparison: higher captures, equal and lower do not', () => {
  for (let d = 0; d < 4; d++) for (let a = 1; a <= 9; a++) for (let b = 1; b <= 9; b++) {
    const v = [1, 1, 1, 1], w = [1, 1, 1, 1]; v[d] = a; w[opposite(d)] = b;
    const x = card(v), s = play(scene({ on: { [NEIGHBOUR[4][d]]: [card(w), 1] }, hand: [x] }), { card: x, cell: 4 });
    assert.equal(own(s, NEIGHBOUR[4][d]), a > b ? 0 : 1, `dir ${d}: ${a} v ${b}`);
  }
});
test('board edges do not wrap', () => {
  const strong = card([9, 9, 9, 9]);
  const s = play(scene({ on: { 3: [W(), 1], 0: [W(), 1] }, hand: [strong] }), { card: strong, cell: 2 });
  assert.equal(own(s, 3), 1); assert.equal(own(s, 0), 1);
});
test('Law of Ten: every pair that sums to ten captures, both ways; eclipse keeps it', () => {
  for (let a = 1; a <= 9; a++) {
    assert.equal(compare({ converge: 1 }, a, 10 - a), 'ten');
    assert.equal(compare({ converge: 1, eclipse: 1 }, a, 10 - a), 'ten');
    assert.equal(compare({}, a, 10 - a), a > 5 ? 'higher' : null);
  }
  assert.equal(compare({ eclipse: 1 }, 2, 7), 'higher'); assert.equal(compare({ eclipse: 1 }, 7, 2), null); assert.equal(compare({ eclipse: 1 }, 4, 4), null);
});
test('four simultaneous captures, in one placement, resolve together', () => {
  const x = card([5, 5, 5, 5]);
  const s = play(scene({ on: { 1: [W(), 1], 3: [W(), 1], 5: [W(), 1], 7: [W(), 1] }, hand: [x] }), { card: x, cell: 4 });
  for (const i of [1, 3, 5, 7]) assert.equal(own(s, i), 0);
});
test('own cards are never attacked', () => {
  const x = card([9, 9, 9, 9]); const s = play(scene({ on: { 1: [W(), 0] }, hand: [x] }), { card: x, cell: 4 }); assert.equal(own(s, 1), 0);
});
test('chain: a card taken by ten strikes on; one taken by a higher number does not', () => {
  const mid = card([1, 1, 6, 9]);       // west 9 is topped by our 1; south 6 then beats cell 5
  const x = card([1, 1, 1, 1]);
  const mk = rules => play(scene({ on: { 1: [mid, 1], 4: [card([3, 1, 1, 1]), 1] }, hand: [x], rules }), { card: x, cell: 0 });
  let s = mk({ converge: 1, chain: 1 }); assert.equal(own(s, 1), 0); assert.equal(own(s, 4), 0);
  s = mk({ converge: 1 }); assert.equal(own(s, 1), 0); assert.equal(own(s, 4), 1);
  const y = card([1, 9, 1, 1]), weak = card([1, 1, 9, 5]);
  s = play(scene({ on: { 1: [weak, 1], 4: [W(), 1] }, hand: [y], rules: { converge: 1, chain: 1 } }), { card: y, cell: 0 });
  assert.equal(own(s, 1), 0); assert.equal(own(s, 4), 1);
});
test('chain runs several links deep and logs depth', () => {
  const x = card([1, 2, 1, 1]), a = card([1, 6, 1, 8]), b = card([1, 1, 7, 5]), c = card([2, 1, 1, 1]), log = [];
  const s = play(scene({ on: { 1: [a, 1], 2: [b, 1], 5: [c, 1] }, hand: [x], rules: { converge: 1, chain: 1 } }), { card: x, cell: 0 }, log);
  assert.deepEqual([1, 2, 5].map(i => own(s, i)), [0, 0, 0]);
  assert.deepEqual(log.filter(e => e.t === 'capture').map(e => e.depth), [0, 1, 2]);
});
test('walls block battle and chain', () => {
  const x = card([9, 9, 9, 9]); const s = play(scene({ on: { 1: [W(), 1], 3: [W(), 1] }, hand: [x], walls: [[0, 1]] }), { card: x, cell: 0 });
  assert.equal(own(s, 1), 1); assert.equal(own(s, 3), 0);
});
test('resonance: +1 on own element, -1 on the opposite, 0 otherwise, clamped to 1..9', () => {
  const f = card([9, 5, 1, 5], { element: 'ember' });
  const at = g => { const s = scene({ on: { 4: [f, 0] }, hand: [W()], rules: { resonance: 1 }, ground: { 4: g } }); return [0, 1, 2, 3].map(d => sideValue(s, 4, d)); };
  assert.deepEqual(at('ember'), [9, 6, 2, 6]); assert.deepEqual(at('tide'), [8, 4, 1, 4]); assert.deepEqual(at('gale'), [9, 5, 1, 5]);
});
test('kinship is +1 beside own faction only, and does not stack', () => {
  const f = () => card([3, 3, 3, 3], { faction: 'kiln' });
  const s = scene({ on: { 4: [f(), 0], 1: [f(), 0], 3: [f(), 0], 5: [f(), 1] }, hand: [W()], rules: { kinship: 1 } });
  assert.equal(sideValue(s, 4, 0), 4); assert.equal(sideValue(s, 5, 0), 3);
});
const AB = { abilities: 1 };
test('Bulwark holds once, then falls', () => {
  const b = card([1, 1, 1, 1], { ability: 'bulwark' }), x = card([9, 9, 9, 9]), y = card([9, 9, 9, 9]);
  let s = scene({ on: { 4: [b, 1] }, hand: [x, y], rules: AB, foe: [W(), W()] });
  s = play(s, { card: x, cell: 1 }); assert.equal(own(s, 4), 1); assert.equal(s.cells[4].shield, false);
  s = play(s, { card: s.hands[1][0], cell: 8 }); s = play(s, { card: y, cell: 3 }); assert.equal(own(s, 4), 0);
});
test('Riposte takes a weaker attacker, but not after being captured, and not on a tie', () => {
  const r = card([5, 5, 5, 5], { ability: 'riposte' });
  const go = v => { const x = card(Array(4).fill(v)); return play(scene({ on: { 4: [r, 1] }, hand: [x], rules: AB }), { card: x, cell: 1 }); };
  assert.equal(own(go(3), 1), 1); assert.equal(own(go(5), 1), 0); let s = go(7); assert.equal(own(s, 1), 0); assert.equal(own(s, 4), 0);
});
test('Silence removes shields and auras for good', () => {
  const b = card([1, 1, 1, 1], { ability: 'bulwark' }), x = card([5, 5, 5, 5], { ability: 'silence' });
  const s = play(scene({ on: { 4: [b, 1] }, hand: [x], rules: AB }), { card: x, cell: 1 }); assert.equal(own(s, 4), 0); assert.equal(s.cells[4].silent, true);
});
test('Gyre turns rivals clockwise before comparing', () => {
  const t = card([9, 1, 1, 1]), x = card([1, 1, 5, 1], { ability: 'gyre' });
  const s = play(scene({ on: { 4: [t, 1] }, hand: [x], rules: AB }), { card: x, cell: 1 });
  assert.deepEqual(s.cells[4].v, [1, 9, 1, 1]); assert.equal(own(s, 4), 0);
});
test('Rally, Martyr, Attune, Surge, Dread and Ripen', () => {
  const ally = card([3, 3, 3, 3]);
  let x = card([1, 1, 1, 1], { ability: 'rally' }), s = play(scene({ on: { 4: [ally, 0] }, hand: [x], rules: AB }), { card: x, cell: 1 });
  assert.equal(s.cells[4].v[0], 4);
  const m = card([1, 1, 1, 1], { ability: 'martyr' }); x = card([9, 9, 9, 9]);
  s = play(scene({ on: { 4: [m, 1], 5: [ally, 1] }, hand: [x], rules: AB }), { card: x, cell: 1 }); assert.equal(own(s, 4), 0); assert.equal(s.cells[5].v[0], 4);
  x = card([4, 4, 4, 4], { ability: 'attune', element: 'ember' });
  s = play(scene({ hand: [x], rules: { abilities: 1, resonance: 1 }, ground: { 0: 'tide' } }), { card: x, cell: 0 }); assert.equal(sideValue(s, 0, 0), 5);
  x = card([4, 4, 4, 4], { ability: 'surge' }); const four = card([4, 4, 4, 4]);
  s = play(scene({ on: { 4: [four, 1] }, hand: [x], rules: AB }), { card: x, cell: 1 }); assert.equal(own(s, 4), 0); assert.equal(sideValue(s, 1, 2), 4);
  const dr = card([2, 2, 2, 2], { ability: 'dread' });
  s = scene({ on: { 4: [four, 1], 1: [dr, 0] }, hand: [W()], rules: AB }); assert.equal(sideValue(s, 4, 0), 3);
  x = card([2, 2, 2, 2], { ability: 'ripen' });
  s = scene({ hand: [x, W(), W(), W()], foe: [W(), W(), W(), W()], rules: AB }); s = play(s, { card: x, cell: 0 });
  const seq = []; for (const c of [8, 6, 2, 5, 7]) { s = play(s, { card: s.hands[s.turn][0], cell: c }); seq.push(s.cells[0].v[0]); }
  assert.deepEqual(seq, [3, 3, 4, 4, 4]);
});
test('abilities do nothing when the rule is off', () => {
  const b = card([1, 1, 1, 1], { ability: 'bulwark' }), x = card([9, 9, 9, 9]);
  assert.equal(own(play(scene({ on: { 4: [b, 1] }, hand: [x] }), { card: x, cell: 1 }), 4), 0);
});
test('concords fire once, for one owner only', () => {
  const [a, b] = CONCORDS.flame.pair, rules = { concord: 1 };
  let s = play(scene({ on: { 4: [a, 0] }, hand: [b], rules }), { card: b, cell: 1 }); assert.deepEqual(s.concords, ['flame']); assert.equal(s.cells[4].v[0], CARD[a].values[0] + 1);
  s = play(scene({ on: { 4: [a, 1] }, hand: [b], rules }), { card: b, cell: 1 }); assert.deepEqual(s.concords, []);
});
test('terrain: ice, caldera, void, storm and dusk', () => {
  const x = card([9, 9, 9, 9]);
  let s = play(scene({ on: { 1: [W(), 1] }, hand: [x], ground: { 4: 'ice' } }), { card: x, cell: 4 }); assert.equal(own(s, 1), 1);
  s = play(scene({ hand: [x], ground: { 4: 'caldera' } }), { card: x, cell: 4 }); assert.equal(s.cells[4].v[0], 8);
  assert.equal(isLegal(scene({ hand: [x], ground: { 4: 'void' } }), { card: x, cell: 4 }), false);
  const q = card([1, 2, 3, 4]); s = play(scene({ on: { 0: [W(), 0], 8: [W(), 0] }, hand: [q], rules: { storm: 1 } }), { card: q, cell: 2 }); assert.deepEqual(s.cells[2].v, [4, 1, 2, 3]);
  s = play(scene({ hand: [q], rules: { dusk: 1 }, placed: 6 }), { card: q, cell: 2 }); assert.equal(sideValue(s, 2, 0), 2);
  s = play(scene({ hand: [q], rules: { dusk: 1 }, placed: 4 }), { card: q, cell: 2 }); assert.equal(sideValue(s, 2, 0), 1);
});
test('illegal moves are rejected and leave the state untouched', () => {
  const x = W(), s = scene({ on: { 4: [W(), 1] }, hand: [x] }), before = JSON.stringify(s.cells);
  for (const m of [{ card: x, cell: 4 }, { card: x, cell: 9 }, { card: x, cell: -1 }, { card: x, cell: 1.5 }, { card: 'nope', cell: 0 }, { card: s.hands[1][0], cell: 0 }]) { assert.equal(isLegal(s, m), false); assert.throws(() => play(s, m)); }
  assert.equal(JSON.stringify(s.cells), before);
});
test('play never mutates its input', () => {
  const x = card([9, 9, 9, 9], { ability: 'gyre' }), s = scene({ on: { 1: [W(), 1], 3: [W(), 1] }, hand: [x], rules: { abilities: 1, converge: 1, chain: 1 } }), b = JSON.stringify([s.cells, s.hands, s.turn, s.ground]);
  play(s, { card: x, cell: 4 }); assert.equal(JSON.stringify([s.cells, s.hands, s.turn, s.ground]), b);
});
test('full random matches: turns alternate, score always totals ten, never a draw, replay is identical', () => {
  let seed = 1; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, ids = CARDS.map(c => c.id);
  const all = { converge: 1, chain: 1, resonance: 1, abilities: 1, kinship: 1, concord: 1 };
  for (let g = 0; g < 1500; g++) {
    const pick = () => ids.slice().sort(() => R() - 0.5).slice(0, 5);
    const rules = { ...all, storm: g % 3 === 0, eclipse: g % 5 === 0, dusk: g % 4 === 0 };
    const cfg = { hands: [pick(), pick()], rules, first: g % 2, board: { cells: Array.from({ length: 9 }, (_, i) => (i !== 4 && R() < 0.2 ? ['ember', 'tide', 'ice', 'umbra', 'void'][(R() * 5) | 0] : null)), walls: R() < 0.3 ? [[0, 1], [4, 7]] : [] } };
    let s = createMatch(cfg), t = s.turn; const moves = [];
    while (!isOver(s)) {
      const lm = legalMoves(s), m = lm[(R() * lm.length) | 0]; moves.push(m); s = play(s, m);
      assert.equal(s.turn, 1 - t); t = s.turn; const sc = score(s); assert.equal(sc[0] + sc[1], 10);
      for (const c of s.cells) if (c) for (const v of c.v) assert.ok(v >= 1 && v <= 9);
    }
    assert.ok([0, 1].includes(winner(s)));
    assert.deepEqual(JSON.stringify(replay(cfg, moves).cells), JSON.stringify(s.cells));
  }
});
test('five-all goes to the owner of the centre', () => {
  const s = scene({ hand: [W()], foe: [], placed: 9 }); s.hands = [[W()], []];
  for (let i = 0; i < 9; i++) s.cells[i] = { id: 'x', def: {}, owner: i < 4 ? 0 : 1, v: [1, 1, 1, 1] };
  assert.deepEqual(score(s), [5, 5]); assert.equal(winner(s), 1);
});
test('hand validation', () => {
  const ok = ['wickmoth', 'orsolya', 'carp', 'heron', 'ferryman'];
  assert.deepEqual(validateHand(ok), []);
  assert.ok(validateHand(ok.slice(1)).length); assert.ok(validateHand(['wickmoth', 'wickmoth', 'carp', 'heron', 'ferryman']).length);
  assert.ok(validateHand(['orsolya', 'ysmere', 'vael', 'yew', 'ferryman']).length); assert.ok(validateHand(ok, { owned: ['wickmoth'] }).length); assert.ok(validateHand(['zzz', ...ok.slice(1)]).length);
});
test('card data is complete and consistent', () => {
  assert.equal(CARDS.length, 100); assert.equal(new Set(CARDS.map(c => c.name)).size, 100);
  for (const c of CARDS) { assert.ok(c.lore.length > 15 && c.role, c.id); assert.equal(c.values.length, 4); assert.ok(c.values.every(v => v >= 1 && v <= 9)); assert.ok(!c.ability || ABILITIES[c.ability]); }
  for (const [k, e] of Object.entries(EVOLUTIONS)) for (const i of [k, ...e.into]) assert.ok(CARD[i]);
  for (const c of Object.values(CONCORDS)) for (const i of c.pair) assert.ok(CARD[i]);
});

test('fusion: your own two cards at exactly ten become one, grow by 1, and fall together', () => {
  const rules = { converge: true, fuse: true }, pair = []; for (const a of CARDS) for (const b of CARDS) if (a !== b && a.values[1] + b.values[3] === 10 && Math.max(...a.values, ...b.values) < 9) pair.push([a, b]);
  const [a, b] = pair[0], rest = CARDS.filter(c => c !== a && c !== b && c.values[3] > b.values[1] + 1 && c.values[3] + b.values[1] + 1 !== 10), far = rest[0], other = CARDS.filter(c => ![a, b, far].includes(c)).slice(0, 7).map(c => c.id);
  let s = createMatch({ hands: [[a.id, b.id, ...other.slice(0, 3)], [far.id, ...other.slice(3, 7)]], rules, first: 0 }); s = play(s, { card: a.id, cell: 0 }); s = play(s, { card: other[3], cell: 8 }); const log = []; s = play(s, { card: b.id, cell: 1 }, log);
  assert.ok(log.some(e => e.t === 'fuse')); assert.equal(s.cells[0].mate, 1); assert.equal(s.cells[1].mate, 0); assert.deepEqual(s.cells[0].v, a.values.map(x => x + 1)); const l2 = []; s = play(s, { card: far.id, cell: 2 }, l2);
  assert.equal(s.cells[0].owner, 1); assert.equal(s.cells[1].owner, 1); assert.ok(l2.some(e => e.how === 'seam')); assert.equal(s.cells[0].mate, 1);
  const off = createMatch({ hands: [[a.id, b.id, ...other.slice(0, 3)], [far.id, ...other.slice(3, 7)]], rules: { converge: true }, first: 0 }); let t = play(off, { card: a.id, cell: 0 }); t = play(t, { card: other[3], cell: 8 }); t = play(t, { card: b.id, cell: 1 }); assert.equal(t.cells[0].mate, -1);
});
test('a child of two who share a Concord knows its parents, once a match, and matches begun before that replay as they were', async () => {
  const { hatch } = await import('../src/engine/breed.js'), { CONCORDS } = await import('../src/data/cards.js'), kid = 'x1.wickmoth.lampling', top = CARD.wickmoth.values[0]; assert.equal(hatch(kid).born, 'flame'); assert.equal(hatch('x1.wickmoth.crab').born, null); for (const c of Object.values(CONCORDS)) assert.ok(hatch(`x2.${c.pair[1]}.${c.pair[0]}`).lore === c.child && c.child);
  const go = concord => play(scene({ on: { 4: ['wickmoth', 0] }, hand: [kid], rules: { concord } }), { card: kid, cell: 1 }); let s = go(2); assert.equal(s.cells[4].v[0], top + 1); assert.deepEqual(s.concords, ['flame~']); s = go(true); assert.equal(s.cells[4].v[0], top); assert.deepEqual(s.concords, []);
});
