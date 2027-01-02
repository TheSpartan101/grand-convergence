// What flies up when something in the world gives up what it held, and where each card is shown to come from.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spill, LASTS, BEFORE } from '../src/ui/world/finds.js';
import { CARDS } from '../src/data/cards.js';
import { HOLDS } from '../src/data/world.js';
import { ELEMENTS } from '../src/engine/constants.js';
import { readFileSync } from 'node:fs';

const draw = (e, t) => { const out = [], art = (k, make) => { const p = make(); assert.ok(p.d.some(v => v), k); return [0, 0, 1, 1]; }, all = q => assert.ok(q.flat().every(Number.isFinite)); spill({ stand: (...q) => { all(q.slice(0, 5)); assert.ok(q[1] >= 0, 'nothing goes into the ground'); out.push(q); }, quad: (...q) => { all(q.slice(0, 4)); out.push(q); } }, art, e, t, (...q) => all(q.slice(0, 4))); return out.length; };
test('a chest, a bloom and a puzzle each send something up, and then it is over', () => {
  for (const k of Object.keys(LASTS)) { const e = { k, c: '#ffc24a', x: 5.5, z: 7.5, to: [5.5, 8.6] }; assert.ok(draw(e, 0.4) > 5, k); for (let t = 0; t < LASTS[k]; t += 0.05) draw(e, t); assert.equal(draw(e, LASTS[k] + 0.01), 0, k + ' is over'); assert.equal(draw(e, -0.1), 0); assert.ok(BEFORE[k] < LASTS[k] * 1000); }
});
test('every card has a homeland to be shown in, and every bloom a colour', () => {
  const src = readFileSync(new URL('../src/ui/reveal.js', import.meta.url), 'utf8'), H = Object.fromEntries([...src.match(/HOMES = \{([^}]*)\}/)[1].matchAll(/(\w+): '(\w+)'/g)].map(m => [m[1], m[2]]));
  for (const c of CARDS) assert.ok(HOLDS[H[c.faction]], c.id); const b = readFileSync(new URL('../src/ui/world/walk.js', import.meta.url), 'utf8').match(/BLOOM = \{([^}]*)\}/)[1]; for (const e of Object.keys(ELEMENTS)) assert.ok(b.includes(e + ':'), e);
});
