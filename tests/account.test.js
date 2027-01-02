import test from 'node:test'; import assert from 'node:assert/strict';
import { account } from '../src/game/account.js'; import { createMatch, play } from '../src/engine/table.js'; import { legalMoves } from '../src/engine/rules.js'; import { HOLDS } from '../src/data/world.js'; import { RULES } from '../src/engine/constants.js'; import { CARDS } from '../src/data/cards.js'; import { rng } from '../src/engine/rng.js';
test('the account of a match agrees with the engine, for every capture, at every table', () => {
  let tens = 0, fused = 0, n = 0; const all = Object.fromEntries(Object.keys(RULES).map(k => [k, true]));
  const tables = [...Object.values(HOLDS).flatMap(H => [[H.rules, H.board], [H.keeperRules || H.rules, H.board]]), [all, HOLDS.lanternquay.board], ...['walk', 'beam', 'haul', 'weld'].map(law => [{}, HOLDS.lanternquay.board, law])];
  for (const [i, [rules, board, law]] of tables.entries()) for (let g = 0; g < 12; g++) {
    const R = rng(i * 100 + g), ids = R.shuffle(CARDS.map(c => c.id)), cfg = { hands: [ids.slice(0, 5), ids.slice(5, 10)], rules, board, first: g % 2 }; if (law) cfg.law = law; let s; try { s = createMatch(cfg); } catch { continue; } const moves = [], want = [];
    for (;;) { const l = legalMoves(s); if (!l.length) break; const mv = l[R.int(l.length)], log = []; s = play(s, mv, log); moves.push(mv); want.push(log.filter(e => e.t === 'capture')); }
    const a = account({ cfg, moves }); assert.ok(a, 'it can be read'); assert.deepEqual(a.map(x => x.took), want.map(x => x.length)); n++;
    for (const x of a) for (const q of x.notes) { assert.doesNotMatch(q.text, /undefined|null|NaN|A card/); if (/make exactly 10/.test(q.text)) { assert.equal(q.at + q.df, 10); tens++; } if (q.kind === 'fuse') fused++; }
  }
  assert.ok(n > 200 && tens > 50 && fused > 20, [n, tens, fused].join());
});
test('a match it cannot read is not guessed at', () => assert.equal(account({ cfg: { hands: [['nobody'], []], rules: {} }, moves: [{ card: 'nobody', cell: 0 }] }), null));
