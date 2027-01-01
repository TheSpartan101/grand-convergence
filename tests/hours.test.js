import test from 'node:test';
import assert from 'node:assert/strict';
import { START, STEP, KEPT, hour, pass, until, light, heading, part, dark } from '../src/world/hours.js';
import { fresh } from '../src/game/save.js';

test('a journey starts in the afternoon, and older saves do too', () => { const s = fresh(); assert.equal(hour(s, 'lanternquay'), START / 60); delete s.world.min; assert.equal(hour(s, 'rootholm'), 14.5); s.world.min = NaN; pass(s, STEP); assert.equal(hour(s, 'rootholm') * 60, START + STEP); });
test('time passes round midnight and never runs backwards', () => { const s = fresh(); let last = s.world.min ?? START; for (let i = 0; i < 2000; i++) { pass(s, 7); assert.ok(s.world.min > last); last = s.world.min; const h = hour(s, 'lanternquay'); assert.ok(h >= 0 && h < 24); } });
test('some places keep an hour of their own', () => { const s = fresh(); pass(s, 600); assert.equal(hour(s, 'gloamgate'), KEPT.gloamgate); assert.ok(dark(hour(s, 'gloamgate'))); assert.ok(!dark(hour(s, 'unwritten'))); });
test('resting brings you to the hour you asked for, and always takes some time', () => { const s = fresh(); assert.equal(until(s, 7), 16.5); assert.equal(hour(s, 'cairn'), 7); assert.equal(until(s, 7), 24, 'asked again, you sleep the day round'); assert.equal(until(s, 21), 14); assert.ok(dark(hour(s, 'cairn'))); });
test('the light always adds up, and changes smoothly', () => { let was = light(0); for (let h = 0; h <= 24; h += 0.05) { const l = light(h % 24), sum = l.day + l.dusk + l.dawn + l.night; assert.ok(Math.abs(sum - 1) < 1e-9, `${h}`); for (const k in l) { assert.ok(l[k] >= 0 && l[k] <= 1); assert.ok(Math.abs(l[k] - was[k]) < 0.08, `${k} jumps at ${h}`); } was = l; } assert.ok(light(13).day === 1 && light(1).night === 1); });
test('the sun comes up in the east, goes down in the west, and something is always above the ground', () => { assert.ok(heading(7)[0] > 0.5); assert.ok(heading(17.5)[0] < -0.5); for (let h = 0; h < 24; h += 0.1) assert.ok(heading(h)[1] > 0.25, `${h}: ${heading(h)[1]}`); });
test('every hour has a name', () => { for (let h = 0; h < 24; h += 0.25) assert.ok(part(h).length > 3); assert.deepEqual([part(3), part(5), part(9), part(12), part(15), part(18), part(20), part(23)], ['the small hours', 'dawn', 'morning', 'the middle of the day', 'afternoon', 'evening', 'dusk', 'night']); });
