// The painted squares of the chart are made over the tiles of the world. If a region is moved about, its painting has to be made again.
import test from 'node:test'; import assert from 'node:assert/strict'; import { createHash } from 'node:crypto'; import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import * as WD from '../src/world/index.js';
const file = new URL('../tools/atelier/atlas.json', import.meta.url), ids = Object.keys(WD.REGIONS).filter(id => id !== 'unwritten');
const plan = id => { const a = WD.area(id), seen = a.objs.filter(q => ['house', 'land', 'hill', 'cave'].includes(q.k)).map(q => [q.k, q.type, q.x, q.y, q.w, q.h]); return createHash('sha256').update(JSON.stringify([[...a.t], seen])).digest('hex').slice(0, 16); };
if (process.env.PAINTED) writeFileSync(file, JSON.stringify(Object.fromEntries(ids.map(id => [id, plan(id)])), null, 1) + '\n');
test('every painted square of the chart still matches the land it was painted over', () => {
  const was = JSON.parse(readFileSync(file, 'utf8')); assert.equal(ids.length, 8);
  for (const id of ids) { assert.ok(existsSync(new URL(`../assets/table/atlas-${id}.webp`, import.meta.url)), id + ' is painted'); assert.equal(plan(id), was[id], `${id} has changed: run "node tools/atelier/make.mjs wide-atlas-${id}", look at it, then "PAINTED=1 node --test tests/atlas.test.js"`); }
});
