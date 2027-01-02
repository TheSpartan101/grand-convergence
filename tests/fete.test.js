// The flags of a Hold that has been won: that every Hold has its own, and that none of it is ever in the way.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as WD from '../src/world/index.js';
import { T } from '../src/world/build.js';
import { HOLDS } from '../src/data/world.js';
import { plan, hang, glows, CLOTH, FLAGS } from '../src/ui/world/fete.js';

const IDS = Object.keys(HOLDS).filter(h => h !== 'unwritten'), look = id => { const a = WD.area(id), [ox, oy] = WD.origin(id), tile = (x, y) => WD.tileAt('over', ox + x, oy + y); return { a, tile, F: plan(a, tile) }; };
test('every Hold has its own cloth, its own badge and something said as the flags go up', () => {
  const cloth = new Set(), said = new Set(), badges = new Set();
  for (const id of IDS) {
    assert.equal(CLOTH[id].length, 4, id); cloth.add(CLOTH[id][0]); assert.ok(FLAGS[id].length < 80, id); said.add(FLAGS[id]);
    const M = { lathe() {}, stand() {}, quad() {} }; let pic = null; hang(M, (k, make) => { if (k === 'fete-' + id) pic = make(); return [0, 0, 1, 1]; }, { petals: [], poles: [], lines: [], eaves: [] }, 0, 0, id); assert.ok(pic, id); badges.add([...pic.d].join());
    let marks = 0; for (let y = 9; y < 26; y++) for (let x = 4; x < 19; x++) if (pic.a(x, y) > 99) marks++; assert.ok(marks > 200, id + ' has whole cloth behind its badge');
  }
  assert.equal(cloth.size, IDS.length); assert.equal(said.size, IDS.length); assert.equal(badges.size, IDS.length);
});
test('poles stand on the edge of a street, clear of people, doors, water and each other', () => {
  for (const id of IDS) {
    const { a, tile, F } = look(id), taken = new Set(); for (const o of a.objs) for (const [x, y] of o.spots || [[o.x, o.y]]) for (let j = 0; j < (o.h || 1); j++) for (let i = 0; i < (o.w || 1); i++) taken.add(`${x + i},${y + j}`);
    assert.ok(F.poles.length >= 5 && F.poles.length <= 16, `${id} has ${F.poles.length} poles`); assert.ok(F.lines.length >= 2, `${id} has ${F.lines.length} garlands`); assert.ok(F.petals.length > 60 && F.petals.length < 1600, `${id} has ${F.petals.length} petals`);
    for (const p of F.poles) { const q = [[p.x - 1, p.y - 1], [p.x, p.y - 1], [p.x - 1, p.y], [p.x, p.y]], paved = q.filter(([x, y]) => [T.plaza, T.road].includes(tile(x, y))).length; assert.ok(paved > 0 && paved < 4, `${id} ${p.x},${p.y} is not at an edge`); for (const [x, y] of q) { assert.ok(!taken.has(`${x},${y}`), `${id}: a pole at ${p.x},${p.y} stands on something`); assert.ok(![T.water, T.rock, T.tree].includes(tile(x, y))); } }
    for (const [i, p] of F.poles.entries()) for (const q of F.poles.slice(i + 1)) assert.ok(Math.hypot(p.x - q.x, p.y - q.y) > 2.5, `${id}: two poles together`);
    for (const [p, q] of F.lines) { assert.ok(q.x > p.x && q.x - p.x < 9.5); for (const k of [0.25, 0.5, 0.75]) { const x = p.x + (q.x - p.x) * k, y = p.y + (q.y - p.y) * k; assert.ok(!a.objs.some(o => o.k === 'house' && x > o.x && x < o.x + o.w && y > o.y && y < o.y + o.h), `${id}: a garland runs through a house`); } }
    for (const [x, y] of F.petals) assert.ok([T.plaza, T.road].includes(tile(Math.floor(x), Math.floor(y)))); assert.equal(glows(F, 0, 0).length, F.lines.length); assert.deepEqual(look(id).F, F, 'and it is the same every time');
  }
});
test('it goes up piece by piece, and nothing shows before its turn', () => {
  const { F } = look('lanternquay'), count = up => { let n = 0; const M = { lathe() { n++; }, stand() { n++; }, quad() { n++; } }; hang(M, (k, make) => (make(), [0, 0, 1, 1]), F, 0, 0, 'lanternquay', up); return n; };
  const none = count(() => 0), some = count(x => (x < 20 ? 1 : 0)), all = count(() => 1); assert.equal(none, 0); assert.ok(some > 0 && some < all); assert.ok(all < 4000, `${all} pieces`);
});
