import test from 'node:test';
import assert from 'node:assert/strict';
import { RECIPES, GIFTS, LAST_GIFT } from '../src/data/growth.js';
import { existsSync, readFileSync } from 'node:fs';
import { HEARSAY } from '../src/data/hearsay.js';
import { LOOMS } from '../tools/atelier/looms.js';
import { HOLDS, HOLD_ORDER, PEOPLE, START_CARDS, START_HAND, SPOILS_BLOCK } from '../src/data/world.js';
import { CARDS, CARD, EVOLUTIONS } from '../src/data/cards.js';
import { validateHand } from '../src/engine/rules.js';
const evolved = new Set(Object.values(EVOLUTIONS).flatMap(e => e.into));
test('the map is a magic square: opposite Holds make ten, every line makes fifteen', () => {
  const n = HOLD_ORDER.map(h => HOLDS[h].number);
  HOLD_ORDER.forEach((h, i) => assert.equal(HOLDS[h].cell, i));
  for (let i = 0; i < 9; i++) assert.equal(n[i] + n[8 - i], 10);
  for (const l of [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]) assert.equal(l.reduce((a, i) => a + n[i], 0), 15);
});
test('every opponent obeys the same hand limits as the player', () => {
  for (const [id, p] of Object.entries(PEOPLE)) for (const h of p.hands) if (!p.mirror) assert.deepEqual(validateHand(h), [], id);
  assert.deepEqual(validateHand(START_HAND, { owned: START_CARDS }), []);
});
test('every card in the game can be obtained', () => {
  const got = new Set(START_CARDS);
  for (const h of Object.values(HOLDS)) {
    for (const p of h.people) for (const hand of PEOPLE[p].hands) for (const c of hand) if (!evolved.has(c) && !SPOILS_BLOCK.has(c)) got.add(c);
    h.shop?.stock.forEach(c => got.add(c)); h.site?.choices?.forEach(c => c.card && got.add(c.card));
    for (const x of [h.site, h.feat, h.gauntlet]) if (x?.card) got.add(x.card);
  }
  for (const c of Object.keys(RECIPES)) got.add(c); for (const g of Object.values(GIFTS)) got.add(g.card); got.add(LAST_GIFT.card);
  for (const c of ['ninth', 'dealer']) got.add(c); // the two endings
  for (const [k, e] of Object.entries(EVOLUTIONS)) { assert.ok(got.has(k), k); e.into.forEach(i => got.add(i)); }
  assert.deepEqual(CARDS.map(c => c.id).filter(id => !got.has(id)), []);
});
test('all eight Holds can be reached from the start, and all references exist', () => {
  const seen = new Set(['lanternquay']); let grew = true;
  while (grew) { grew = false; for (const [id, h] of Object.entries(HOLDS)) if (!seen.has(id) && h.near?.some(n => seen.has(n))) { seen.add(id); grew = true; } }
  assert.equal(seen.size, 8);
  for (const h of Object.values(HOLDS)) { h.people.forEach(p => assert.ok(PEOPLE[p])); h.shop?.stock.forEach(c => assert.ok(CARD[c])); if (h.feat) assert.ok(PEOPLE[h.feat.vs] && (h.feat.card ? CARD[h.feat.card] : h.feat.shards)); }
});
test('every place that can be unknown has a rumour and a drawing, and the rumour does not name it', () => {
  assert.deepEqual(Object.keys(HEARSAY).sort(), HOLD_ORDER.filter(h => !['lanternquay', 'unwritten'].includes(h)).sort());
  for (const [h, t] of Object.entries(HEARSAY)) { assert.ok(existsSync(new URL(`../assets/table/rumour-${h}.webp`, import.meta.url)), h); assert.ok(!t.toLowerCase().includes(HOLDS[h].name.replace(/^The /, '').split(' ')[0].toLowerCase()), h); assert.ok(t.length <= 100, `${h}: ${t.length}`); }
});
test('every Hold has a table of its own, and no two Holds share a picture', () => {
  assert.deepEqual(Object.keys(LOOMS).sort(), [...HOLD_ORDER, 'title'].sort());
  const seen = new Set(Object.keys(LOOMS).map(h => readFileSync(new URL(`../assets/table/board-${h}.webp`, import.meta.url)).toString('base64'))); assert.equal(seen.size, HOLD_ORDER.length + 1);
});
