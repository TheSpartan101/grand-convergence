import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { CARD } from '../src/data/cards.js';
import { ACHIEVEMENTS } from '../src/data/world.js';
import { ELEMENTS, TERRAIN } from '../src/engine/constants.js';
import { KEEPSAKES } from '../src/data/keepsakes.js';

const src = readFileSync(new URL('../src/ui/screens.js', import.meta.url), 'utf8'), at = p => existsSync(new URL('../assets/' + p, import.meta.url));
test('the worked examples in the codex are true of the cards they use', () => {
  const L = [...src.match(/export const EXAMPLES = (.*);/)[1].matchAll(/\['(\w+)', '(\w+)', '(beats|ten|fuse)', '([^']+)'\]/g)]; assert.deepEqual(L.map(x => x[3]), ['beats', 'ten', 'fuse']);
  for (const [, a, b, how] of L) { const x = CARD[a].values[1], y = CARD[b].values[3]; if (how === 'beats') assert.ok(x > y && x + y !== 10, `${x} against ${y}`); else assert.equal(x + y, 10); if (how === 'ten') assert.ok(x < y, 'the lower one wins'); }
  assert.ok(L[0][4].includes(CARD[L[0][1]].name) && L[0][4].includes(CARD[L[0][2]].name));
});
test('every achievement has a figure for its medal, all different, and every element and ground its tile', () => {
  const of = Object.entries(ACHIEVEMENTS).map(([k, a]) => { assert.ok(CARD[a.of], k); assert.ok(at(`cuts/${a.of}.webp`), k); return a.of; }); assert.equal(new Set(of).size, of.length);
  assert.ok(at('table/medal.webp')); for (const k of [...Object.keys(ELEMENTS), ...Object.keys(TERRAIN)]) assert.ok(at(`table/tile-${k}.webp`), k);
});
test('every keepsake has been painted', () => { for (const k of Object.keys(KEEPSAKES)) assert.ok(at(`table/keep-${k}.webp`), k); });
test('a kept match is read back as it ended, with its biggest move in words, and one this version cannot read is left alone', async () => {
  const { finish, moment } = await import('../src/game/kept.js'), { chooseMove } = await import('../src/engine/ai.js'), { createMatch, play, isOver, score } = await import('../src/engine/table.js'), cfg = { hands: [['wickmoth', 'crab', 'heron', 'mosshog', 'lampling'], ['tollgull', 'ledgercat', 'whelp', 'acorn', 'key']], rules: { converge: true, chain: true }, first: 0 };
  let s = createMatch(cfg); const moves = []; while (!isOver(s)) { const m = chooseMove(s, { level: 2, seed: 4 }); moves.push({ card: m.card, cell: m.cell }); s = play(s, m); }
  const f = finish({ cfg, moves }); assert.equal(f.cells.filter(Boolean).length, 9); assert.deepEqual(f.cells.map(c => c.owner), s.cells.map(c => c.owner)); assert.ok(score(s)); assert.match(moment({}, f, id => id), /^(You|They) took (one|two|three|four|five|six)|^Nobody/); assert.equal(finish({ cfg, moves: [{ card: 'nobody', cell: 0 }] }), null);
});
