import test from 'node:test';
import assert from 'node:assert/strict';
import { person, FW, FH } from '../src/ui/world/figure.js';
import { LOOKS, FOLK } from '../src/data/folk.js';
import { furnish, build, THINGS } from '../src/ui/world/dressing.js';
import { Mesh } from '../src/ui/world/build3d.js';
import { Px } from '../src/ui/world/px.js';
import * as WD from '../src/world/index.js';
import { T } from '../src/world/build.js';

const everyone = [...Object.entries(LOOKS), ...Object.entries(FOLK).map(([k, v]) => [k, v.look])], on = (p, x, y) => p.a(x, y) > 99;
test('everyone can be drawn from every side, in every step, whole and with their feet on the ground', () => {
  for (const [id, look] of everyone) for (const dir of [0, 1, 2, 3]) for (const step of id === 'you' || dir === 1 ? [0, 1, 2, 3, 4, 5] : [0]) {
    const p = person(look, dir, step, id), what = `${id}, facing ${dir}, step ${step}`; assert.deepEqual([p.w, p.h], [FW, FH]); let n = 0, foot = 0; for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) if (on(p, x, y)) { n++; foot = y; } assert.ok(n > 500, what + ' is hardly there'); assert.ok(foot >= FH - 3, what + ' floats');
    for (let y = 0; y < FH; y++) for (const x of [0, FW - 1]) if (on(p, x, y)) assert.ok(p.get(x, y).reduce((a, b) => a + b) < 260, `${what} is cut off at the side, row ${y}`); for (let x = 0; x < FW; x++) if (on(p, x, 0)) assert.ok(p.get(x, 0).reduce((a, b) => a + b) < 260, what + ' is cut off at the top');
  }
});
test('no two people look the same, and walking left is walking right the other way about', () => {
  const seen = new Map(); for (const [id, look] of everyone) { const k = Buffer.from(person(look, 2, 0, id).d).toString('base64'); assert.ok(!seen.has(k), `${id} is the image of ${seen.get(k)}`); seen.set(k, id); }
  const [r, l] = [1, 3].map(d => person(LOOKS.you, d, 1, 'you')); let same = 0, all = 0; for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const a = on(r, x, y), b = on(l, FW - 1 - x, y); if (a || b) all++; if (a && b) same++; } assert.ok(same / all > 0.9);
});
const KIND = { lanternquay: 'gable', rootholm: 'cap', ossuary: 'flat', hollowmere: 'spire', gloamgate: 'gate', cairn: 'snow', cindermarch: 'brick', skarnspire: 'tower', unwritten: 'paper' };
test('the furniture of a town is where it belongs and never where anyone walks in', () => {
  for (const id of Object.keys(WD.REGIONS)) {
    const a = WD.area(id), tile = (x, y) => (x < 0 || y < 0 || x >= a.w || y >= a.h ? T.rock : a.t[y * a.w + x]), make = () => furnish(a, tile, KIND[id], { lamps: id === 'lanternquay' }), F = make(); assert.deepEqual(make(), F, id + ' is furnished alike every time');
    for (const o of F.still) { assert.ok(THINGS[o.k], o.k); const h = a.objs.find(q => q.k === 'house' && o.x >= q.x - 0.5 && o.x <= q.x + q.w + 0.5 && Math.floor(o.z) === q.y + q.h); assert.ok(h, `${id}: ${o.k} stands against a house`); assert.ok(Math.abs(o.x - (h.x + (h.w >> 1) + 0.5)) > 0.9, `${id}: ${o.k} is in the doorway of ${h.name}`); }
    for (const o of [...F.afloat, ...F.ducks]) assert.equal(tile(Math.floor(o.x), Math.floor(o.z)), T.water, `${id}: a ${o.k || 'duck'} on dry land`); for (const [x, z] of F.posts) assert.equal(tile(Math.floor(x), Math.floor(z)), T.plank, id + ': a mooring post in the sea'); for (const s of F.strings) assert.ok(s.b[0] > s.a[0], id + ': a string runs somewhere');
    const m = new Mesh(8192), lamps = build(m, (k, make) => { const p = make(); assert.ok(p instanceof Px, k); return { u0: 0, v0: 0, u1: 1, v1: 1, x: 0, y: 0, w: p.w, h: p.h }; }, F, 0, 0, { roof: ['#aa3322', '#2244aa'] }); assert.ok(lamps.every(l => l.every(v => v !== undefined && (typeof v === 'string' || Number.isFinite(v)))), id);
  }
  const F = furnish(WD.area('lanternquay'), (x, y) => WD.area('lanternquay').t[y * WD.area('lanternquay').w + x], 'gable', { lamps: true }); assert.ok(F.afloat.length >= 2 && F.posts.length > 8 && F.still.length > 6 && F.strings.length >= 2, 'the harbour has boats, posts, goods and lanterns');
});
