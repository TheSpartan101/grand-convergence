import test from 'node:test'; import assert from 'node:assert/strict';
import { strongest, power, weightOf, canSwap, ordered } from '../src/game/pick.js'; import { CARDS } from '../src/data/cards.js'; import { validateHand } from '../src/engine/rules.js'; import { rng } from '../src/engine/rng.js';
const IDS = CARDS.map(c => c.id), sum = (l, f) => l.reduce((a, c) => a + f(c), 0);
test('the strongest five really are: nothing else that fits is stronger', () => {
  for (let k = 0; k < 20; k++) { const R = rng(k + 1), own = IDS.filter(() => R() < 0.11).slice(0, 11), five = strongest(own); let best = 0;
    const go = (i, l) => { if (l.length === 5) { if (sum(l, weightOf) <= 11) best = Math.max(best, sum(l, power)); return; } for (let j = i; j < own.length; j++) go(j + 1, [...l, own[j]]); }; go(0, []);
    if (best) { assert.deepEqual(validateHand(five, { owned: own }), []); assert.ok(Math.abs(sum(five, power) - best) < 1e-9); } else assert.ok(five.length < 5); }
});
test('a card changes places only with one that leaves room for it, and orders lose nothing', () => {
  const five = strongest(IDS); for (const id of IDS) for (const out of canSwap(five, id)) assert.ok(sum(five.map(c => (c === out ? id : c)), weightOf) <= 11);
  for (const by of ['place', 'strong', 'light', 'fresh']) assert.deepEqual(ordered(IDS, by, IDS).sort(), IDS.slice().sort());
});
