// The caves: that each has its own things in it, and that none of them is ever in the way or in front of you.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as WD from '../src/world/index.js';
import { T } from '../src/world/build.js';
import { CAVERNS, plan, build, stir, roof } from '../src/ui/world/delve.js';

const IDS = Object.keys(WD.CAVES), look = id => { const a = WD.area(id), tile = (x, y) => WD.tileAt(id, x, y); return { a, tile, V: plan(id, a, tile) }; };
const mesh = () => ({ n: 0, stand(x, y, z, w, h) { assert.ok([x, y, z, w, h].every(Number.isFinite)); this.n++; return this; }, quad() { this.n++; return this; } });
test('all eight caves are furnished, each in its own colours, and always alike', () => {
  assert.deepEqual(Object.keys(CAVERNS).sort(), IDS.slice().sort()); assert.equal(new Set(IDS.map(id => CAVERNS[id].mood.ambS.join())).size, IDS.length); assert.equal(new Set(IDS.map(id => JSON.stringify(CAVERNS[id].wall))).size, IDS.length);
  for (const id of IDS) { const { V } = look(id); assert.ok(V.wall.length >= 6, `${id}: ${V.wall.length} on the walls`); assert.ok(V.foot.length >= 8 && V.foot.length < 80, `${id}: ${V.foot.length} on the floor`); assert.ok(V.ledge.length >= 6, `${id}: ${V.ledge.length} on the rock`); assert.ok(V.flames.length >= 4, `${id}: ${V.flames.length} lamps`); assert.deepEqual(look(id).V, V); }
});
test('nothing stands on a person, a chest or a way out, or fills a passage one step wide', () => {
  for (const id of IDS) {
    const { a, tile, V } = look(id), busy = new Set(a.objs.map(o => `${o.x},${o.y}`)), rock = (x, y) => tile(x, y) === T.rock;
    for (const o of V.foot) { const x = Math.floor(o.x), y = Math.floor(o.z); assert.ok(!busy.has(`${x},${y}`), `${id}: ${o.k} at ${x},${y} is on something`); assert.ok(![T.rock, T.water].includes(tile(x, y))); assert.ok(!(rock(x - 1, y) && rock(x + 1, y)) && !(rock(x, y - 1) && rock(x, y + 1)), `${id}: ${o.k} at ${x},${y} is in a passage`); }
    for (const o of [...V.wall, ...V.flames.map(f => ({ k: 'lamp', x: f[0], z: f[2] }))]) { const x = Math.floor(o.x - 0.01), y = Math.floor(o.z); assert.ok(rock(x, y - 1) && !rock(x, y), `${id}: ${o.k} at ${x},${y} has no wall behind it`); }
  }
});
test('the near side of a room is cut down low, so nobody is lost behind it, and nothing tall stands on it', () => {
  for (const id of IDS) {
    const { a, tile, V } = look(id), rock = (x, y) => tile(x, y) === T.rock; for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) if (!rock(x, y) && rock(x, y + 1)) assert.ok(roof(x, y + 1, !rock(x, y)) < 0.5);
    for (const o of V.ledge) for (const d of [1, 2, 3, 4]) assert.ok(rock(Math.floor(o.x), Math.floor(o.z) - d), `${id}: ${o.k} on the rock hides a room`);
    for (const o of V.wall) assert.ok(rock(Math.floor(o.x - 0.01), Math.floor(o.z) - 2), `${id}: ${o.k} hangs on a wall that has been cut down`);
  }
});
test('every picture can be painted, and what moves keeps still when it is asked to', () => {
  const kept = new Map(), art = (k, make) => { if (!kept.has(k)) { const p = make(); assert.ok(p.w > 1 && p.h > 1 && p.d.some(v => v), k); kept.set(k, [0, 0, 1, 1]); } return kept.get(k); };
  for (const id of IDS) { const { V } = look(id), M = mesh(), lamps = build(M, art, V); assert.ok(M.n > 20); for (const l of lamps) assert.ok(l.slice(0, 5).every(Number.isFinite), id); const at = (t, still) => { const D = mesh(), out = []; D.stand = (...q) => { out.push(q.slice(0, 5).join()); return D; }; stir(D, art, V, t, still, () => {}, () => true); return out.join('|'); }; assert.equal(at(1, true), at(7.3, true), id + ' keeps still'); assert.notEqual(at(1, false), ''); }
});
