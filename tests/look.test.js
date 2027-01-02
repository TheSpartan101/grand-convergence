import test from 'node:test'; import assert from 'node:assert/strict';
import { around, heading, nameOf, where, SEE } from '../src/world/look.js'; import * as WD from '../src/world/index.js'; import { fresh } from '../src/game/save.js';
const everywhere = [...Object.keys(WD.REGIONS), ...Object.keys(WD.CAVES)], late = () => { const S = fresh(); S.turned = Object.keys(WD.REGIONS).filter(r => r !== 'unwritten'); S.visited = [...S.turned]; S.beat.pim = 1; return S; };
const put = (S, id, x, y) => { const [ox, oy] = WD.REGIONS[id] ? WD.origin(id) : [0, 0]; return [S, WD.REGIONS[id] ? 'over' : id, ox + x, oy + y]; };
const standing = (S, id) => { const r = WD.REGIONS[id]; if (r) return r.start || [12, 22]; const o = WD.area(id).objs.find(q => q.to === 'out'); return [o.x, o.y - 1]; };

test('everything in the world that a picture shows has a name in words', () => {
  const S = late(); for (const id of everywhere) for (const o of WD.things(S, id)) { const n = nameOf(S, o); if (['prop', 'root'].includes(o.k)) continue; assert.ok(n?.[0] && typeof n[0] === 'string' && typeof n[1] === 'string', `${id}: ${o.k} ${o.type || o.id || ''}`); }
});
test('the eight directions are the map’s, with north up', () => {
  assert.deepEqual([[0, -3], [3, -3], [3, 0], [3, 3], [0, 3], [-3, 3], [-3, 0], [-3, -3], [0, 0]].map(a => heading(...a)), ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west', '']);
});
test('only what is there and near enough to see is listed, and each walk is as long as it says', () => {
  const S = late(); let n = 0; for (const id of everywhere) { const [s, map, x, y] = put(S, id, ...standing(S, id)), v = around(s, map, x, y); assert.ok(v.place && v.free.length, id);
    for (const t of v.things) { const o = WD.objectAt(S, map, ...t.to); assert.ok(o && o.k === t.k, `${id}: ${t.name} is where it says`); assert.ok(t.far <= Math.hypot(...SEE)); if (t.steps === null || t.k === 'house' || t.k === 'cave' || t.k === 'hill' || t.k === 'land') continue; n++; const p = WD.path(S, map, [x, y], t.to, { near: true }); assert.ok(p, `${id}: a way to ${t.name}`); if (!p.some(([a, b]) => WD.tileAt(map, a, b) === 9)) assert.ok(Math.abs(p.length - t.steps) <= 1, `${id}: ${t.name} ${p.length} / ${t.steps}`); }
    for (const t of v.ways) assert.equal(WD.path(S, map, [x, y], t.to).length, t.steps, `${id}: to ${t.name}`); }
  assert.ok(n > 40, `${n} walks checked`);
});
test('a closed road and someone who is not there yet are not given away', () => {
  const S = fresh(), v = around(...put(S, 'lanternquay', 12, 22)); assert.ok(v.things.some(t => t.name.startsWith('Pim'))); assert.equal(v.ways.length, Object.keys(WD.REGIONS).filter(r => r !== 'lanternquay' && WD.path(S, 'over', put(S, 'lanternquay', 12, 22).slice(2), WD.arrival(r))).length);
  assert.ok(!around(...put(S, 'lanternquay', 6, 11)).things.some(t => t.k === 'wild' && !WD.objectAt(S, 'over', ...t.to)));
});
test('where something is reads as a sentence would', () => {
  assert.equal(where({ steps: 0, way: 'north' }), 'right beside you, north'); assert.equal(where({ steps: 1, way: 'east' }), '1 step, east'); assert.equal(where({ steps: 7, way: 'south-west' }), '7 steps, south-west'); assert.equal(where({ steps: null, way: 'west' }), 'west, no way there from here');
});
test('asked for somewhere with no way to it, you go as near as there is ground, and never further off than you were', () => {
  const S = fresh(), from = WD.arrival('lanternquay'), off = ([x, y], to) => Math.hypot(x - to[0], y - to[1]); let got = 0, none = 0;
  for (let j = -12; j <= 12; j += 3) for (let i = -12; i <= 12; i += 3) { const to = [from[0] + i, from[1] + j], straight = WD.path(S, 'over', from, to), p = WD.path(S, 'over', from, to, { close: true });
    if (straight) { assert.deepEqual(p, straight); continue; } if (!p) { none++; continue; } got++; assert.ok(off(p.at(-1), to) < off(from, to)); for (const [x, y] of p) assert.ok(WD.walkable(S, 'over', x, y)); }
  assert.ok(got > 3, `${got} of ${got + none}`);
});

