import test from 'node:test';
import assert from 'node:assert/strict';
import { ACHIEVEMENTS } from '../src/data/world.js';
import { CONCORDS } from '../src/data/cards.js';
import { LESSONS } from '../src/data/lessons.js';
import { ABILITIES } from '../src/engine/constants.js';
import { fresh } from '../src/game/save.js';
import { sweepAch } from '../src/game/progress.js';
import { DRAWERS, along, nearest, coming } from '../src/game/medals.js';
import { HEARTHS } from '../src/game/home.js';

test('every medal lies in one drawer, and no drawer holds a medal there is not', () => {
  const all = DRAWERS.flatMap(d => d[2]); assert.equal(new Set(all).size, all.length); assert.deepEqual([...all].sort(), Object.keys(ACHIEVEMENTS).sort());
});
test('a new game has nothing under way but the cards it was given, and nothing is called nearly yours that has not been begun', () => {
  const s = fresh(), w = along(s); for (const [k, [n, of]] of Object.entries(w)) { assert.ok(ACHIEVEMENTS[k], k); assert.ok(n > 0 && n <= of, k); } for (const k of ['signs', 'hearths', 'wren', 'taught', 'puzzle10', 'survive5', 'gilt', 'master', 'blood', 'concordAll']) assert.equal(w[k], undefined, k); assert.ok(nearest(s).every(k => w[k]));
});
test('a medal counted as full is one the game would strike, and one short of full is one it would not', () => {
  const sets = {
    concordAll: (s, n) => { s.concords = Object.keys(CONCORDS).slice(0, n); }, puzzle10: (s, n) => { s.puzzles = Array.from({ length: n }, (_, i) => 'p' + i); }, taught: (s, n) => { for (const id of Object.keys(LESSONS).slice(0, n)) s.taught[id] = 1; },
    hearths: (s, n) => { s.homes = HEARTHS.slice(0, n).map((hold, i) => ({ id: 'c' + i, hold, told: [] })); },
  };
  for (const [k, put] of Object.entries(sets)) { const s = fresh(); put(s, 1); const of = along(s)[k][1]; put(s, of - 1); assert.deepEqual(along(s)[k], [of - 1, of], k); assert.ok(!sweepAch(s).includes(k), k); put(s, of); assert.deepEqual(along(s)[k], [of, of], k); assert.ok(sweepAch(s).includes(k), k); }
});
test('the three nearest come nearest first, without what is done and without the Book’s own two', () => {
  const s = fresh(); s.survival = 4; s.puzzles = Array(7).fill(0).map((_, i) => 'p' + i); s.stats.heron = { p: 9, w: 9, c: 0, h: 0 }; s.beat = { wren1: 1 }; assert.deepEqual(nearest(s), ['survive5', 'gilt', 'puzzle10']); s.ach.push('survive5'); assert.deepEqual(nearest(s).slice(0, 2), ['gilt', 'puzzle10']); assert.ok(!nearest(s).includes('million') && !nearest(s).includes('everyone'));
});
test('the Inkwell in the margin has read as many abilities as there are', () => { assert.equal(Object.keys(ABILITIES).length, 12); });

test('after a match, the medal it moved furthest is the one that is mentioned, and a won one never is', () => {
  const s = fresh(), now = along(s); assert.equal(now.half[0], 7); assert.equal(coming(s, { ...now, half: [5, 50] }), 'half'); assert.equal(coming(s, now), nearest(s)[0] || null);
  s.ach.push('half'); assert.equal(coming(s, { ...now, half: [5, 50] }), null, 'a medal already won was called the next one');
});
