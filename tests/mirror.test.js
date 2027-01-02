import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../src/game/mirror.js';
import * as P from '../src/game/progress.js';
import { fresh, migrate, exportCode, importCode } from '../src/game/save.js';
import { witness } from '../src/game/chronicle.js';
import { holdHints } from '../src/game/hints.js';
import { grow, numbers } from '../src/game/rank.js';
import { CARD } from '../src/data/cards.js';
import { HOLDS, HOLD_ORDER } from '../src/data/world.js';
import { weather } from '../src/world/weather.js';
import { createMatch, play, isOver, winner, valuesIn } from '../src/engine/table.js';
import { chooseMove } from '../src/engine/ai.js';
const mine = ['crab', 'heron', 'mosshog', 'wickmoth', 'lampling'];
const save = () => { const s = fresh(); s.owned = [...new Set([...s.owned, ...mine])]; s.hands[s.active].cards = mine.slice(); s.tally.won = 9; s.visited.push('lanternquay'); return s; };
const wet = (s, h) => { for (let m = 0; m < 60000; m += 20) { s.world.min = m; if (weather(s, h).wet >= 0.8) return m; } return null; };
/** A whole match of it: we play as `level`, it copies what it can and thinks where it must. */
const game = (s, region, level, seed) => { const m = M.mirrorMatch(s, region); let st = createMatch(m.cfg), copied = 0; while (!isOver(st)) { const e = st.turn === 1 && M.echo(st, m.moves.at(-1)), mv = e || chooseMove(st, { level: st.turn ? m.ai.level : level, seed: seed + st.placed }); if (e) { copied++; assert.equal(mv.card, m.moves.at(-1).card); assert.equal(mv.cell, M.across(m.moves.at(-1).cell)); assert.notEqual(mv.cell % 3, 1); } m.moves.push({ card: mv.card, cell: mv.cell }); st = play(st, mv); } return [m, winner(st), copied]; };

test('the square opposite is left for right, and the middle column has none', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7, 8].map(M.across), [2, 1, 0, 5, 4, 3, 8, 7, 6]); const st = createMatch(M.mirrorMatch(save(), 'lanternquay').cfg), a = play(st, { card: 'crab', cell: 0 });
  assert.deepEqual(M.echo(a, { card: 'crab', cell: 0 }), { card: 'crab', cell: 2 }); assert.equal(M.echo(play(st, { card: 'crab', cell: 4 }), { card: 'crab', cell: 4 }), null, 'it has to think about the middle'); assert.equal(M.echo(st, undefined), null);
  const b = play(a, { card: 'crab', cell: 2 }), c = play(b, { card: 'heron', cell: 5 }); assert.deepEqual(M.echo(c, { card: 'heron', cell: 5 }), { card: 'heron', cell: 3 }); const d = { ...c, ground: [...(c.ground || Array(9).fill(null))] }; d.ground[3] = 'void'; assert.equal(M.echo(d, { card: 'heron', cell: 5 }), null, 'nor can it stand on nothing');
});
test('it holds your own five the wrong way round, and what they have learnt with you', () => {
  const s = save(), look = () => { const st = createMatch(M.mirrorMatch(s, 'hollowmere').cfg); for (const id of mine) { const [n, e, q, w] = numbers(s, id); assert.deepEqual(valuesIn(st, 0, id), [n, e, q, w], id); assert.deepEqual(valuesIn(st, 1, id), [n, w, q, e], id + ' turned'); } };
  look(); s.stats.crab = { p: 300, w: 300, c: 0, h: 0 }; for (let k = 0; k < 4; k++) for (let n = 0; n < 20; n++) if (grow(s, 'crab', n)) break; assert.notDeepEqual(numbers(s, 'crab'), CARD.crab.values); look();
});
test('no law of any Hold that would move the squares, or needs a word given first, is in force', () => { for (const h of HOLD_ORDER.filter(h => HOLDS[h]?.rules)) { const l = M.laws(h); for (const k of ['storm', 'drift', 'vow']) assert.ok(!l[k], h + ' ' + k); createMatch(M.mirrorMatch(save(), h).cfg); } });
test('it comes only out of doors, where it is wet, to somebody who has won a few', () => {
  const s = save(); assert.ok(wet(s, 'lanternquay') !== null, 'it rains in the harbour'); assert.ok(M.comes(s, 'over', 'lanternquay')); assert.ok(!M.comes(s, 'tidecave', 'lanternquay')); s.tally.won = 2; assert.ok(!M.comes(s, 'over', 'lanternquay')); s.tally.won = 9;
  for (let m = 0; m < 60000; m += 20) { s.world.min = m; if (weather(s, 'lanternquay').wet === 0) break; } assert.ok(!M.comes(s, 'over', 'lanternquay'), 'not when it is dry');
});
test('beating it is remembered, lets those five wear Wet Ink, and it practises afterwards', () => {
  const s = save(); wet(s, 'lanternquay'); const before = M.sharp(s), hint = () => holdHints(s, 'lanternquay').find(h => h.id.startsWith('puddle:')); assert.equal(hint().says.length, 3); let lost = 0, r = null, copies = 0;
  for (let k = 0; k < 80 && !r; k++) { const [m, w, n] = game(s, 'lanternquay', 3, k * 13); copies += n; const x = P.settle(s, m); if (w === 0) r = x; else { assert.ok(!x.wet?.length); if (w === 1) lost++; assert.equal(M.lost(s), w === 1 ? lost : M.lost(s)); } }
  assert.ok(r, 'it can be beaten'); assert.ok(copies > 0, 'and it does copy'); assert.deepEqual([...r.wet].sort(), [...mine].sort()); for (const id of mine) assert.ok(P.finishOpen(s, id, 'wet')); assert.ok(!P.finishOpen(s, s.owned.find(id => !mine.includes(id)), 'wet')); assert.equal(M.won(s), 1); assert.ok(s.ach.includes('beside')); assert.ok(!hint(), 'nothing more to hint at'); assert.equal(M.sharp(s), Math.min(5, before + 1));
  witness(s); assert.ok(s.log.some(e => e[0] === 'mirror:1')); s.finish.crab = 'wet'; for (const t of [migrate(JSON.parse(JSON.stringify(s))), importCode(exportCode(s))]) { assert.equal(t.finish.crab, 'wet'); assert.ok(P.finishOpen(t, 'heron', 'wet')); assert.equal(M.won(t), 1); }
});
test('a save from before it existed has never met it', () => { const s = migrate(JSON.parse(JSON.stringify(save()))); assert.equal(M.won(s), 0); assert.equal(M.lost(s), 0); assert.ok(!s.ach.includes('beside')); });
