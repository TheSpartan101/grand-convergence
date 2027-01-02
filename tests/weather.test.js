import test from 'node:test';
import assert from 'node:assert/strict';
import { SKY, spell, weather, sky } from '../src/world/weather.js';
import { HOLDS } from '../src/data/world.js';
import { fresh } from '../src/game/save.js';
const at = min => { const s = fresh(); s.world.min = min; return s; };

test('every land has a sky, and nowhere else does', () => { for (const id of Object.keys(HOLDS)) assert.ok(SKY[id], id); assert.ok(SKY.unwritten); assert.deepEqual(weather(at(900), 'nowhere'), { kind: 'none', fall: 0, more: 0, wet: 0 }); });
test('a journey begins dry, and the first rain comes in as the lamps are lit', () => {
  assert.equal(weather(fresh(), 'lanternquay').fall, 0); assert.equal(weather(fresh(), 'lanternquay').wet, 0); const old = fresh(); delete old.world.min; assert.equal(weather(old, 'lanternquay').fall, 0);
  const w = weather(at(18 * 60), 'lanternquay'); assert.ok(w.fall > 0.8 && w.wet === 1, JSON.stringify(w)); assert.match(sky(at(18 * 60), 'lanternquay'), /raining hard/); assert.match(sky(at(20 * 60), 'lanternquay'), /stopped raining/); assert.equal(sky(at(23.5 * 60), 'lanternquay'), '');
});
test('weather comes and goes smoothly, and always within its bounds', () => {
  for (const id of Object.keys(SKY)) { let was = weather(at(0), id); for (let m = 2; m < 1440 * 12; m += 2) { const w = weather(at(m), id); for (const k of ['fall', 'more', 'wet']) { assert.ok(w[k] >= 0 && w[k] <= 1, `${id} ${m} ${k} ${w[k]}`); assert.ok(Math.abs(w[k] - was[k]) < 0.14, `${id} jumps at ${m}: ${k} ${was[k]} to ${w[k]}`); } was = w; } }
});
test('it rains sometimes and is dry more often, except where it never stops', () => {
  const share = (id, f) => { let n = 0, all = 0; for (let m = 1440; m < 1440 * 60; m += 10) { all++; if (f(weather(at(m), id))) n++; } return n / all; };
  for (const id of ['lanternquay', 'rootholm', 'skarnspire']) { const k = share(id, w => w.fall > 0.15); assert.ok(k > 0.08 && k < 0.32, `${id} ${k}`); assert.ok(share(id, w => w.wet > 0.3) < 0.62, id); }
  assert.equal(share('hollowmere', w => w.fall > 0.3 && w.wet === 1), 1); assert.equal(share('gloamgate', w => w.wet > 0.8 && w.fall === 0), 1); assert.equal(share('unwritten', w => w.fall || w.wet), 0); assert.equal(share('ossuary', w => w.wet), 0);
});
test('a spell stays inside its own part of the day, and the same place always has the same weather', () => { for (const id of Object.keys(SKY)) for (let n = 0; n < 200; n++) { const e = spell(id, n); assert.deepEqual(e, spell(id, n)); if (e) assert.ok(e[0] >= n * 360 && e[1] <= (n + (SKY[id].first && n < 4 ? 2 : 1)) * 360 + 1e-6 && e[1] > e[0] && e[2] > 0.5 && e[2] <= 1, `${id} ${n} ${e}`); } assert.equal(spell('lanternquay', -1), null); });
test('the weather says what it is doing, without a full stop, and never an empty boast', () => { for (const id of Object.keys(SKY)) for (let m = 0; m < 1440 * 6; m += 15) { const t = sky(at(m), id), w = weather(at(m), id); assert.ok(!/[.]$|undefined/.test(t), t); if (w.more > 0.2) assert.ok(t.length > 8, `${id} ${m}`); } });
