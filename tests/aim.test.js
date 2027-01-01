import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fresh } from '../src/game/save.js';
import { aim, nextGoal } from '../src/game/journal.js';
import * as P from '../src/game/progress.js';
import { HOLDS, HOLD_ORDER, PEOPLE } from '../src/data/world.js';

const ok = s => { const a = aim(s); assert.equal(a.text, nextGoal(s)); assert.ok(HOLDS[a.hold], a.hold); assert.ok(existsSync(new URL(`../assets/places/${a.hold}.webp`, import.meta.url)), 'a painting of ' + a.hold); if (a.who) { assert.ok(PEOPLE[a.who], a.who); assert.ok(existsSync(new URL(`../assets/people/${PEOPLE[a.who].face || a.who.replace(/\d$/, '')}.webp`, import.meta.url)), 'a portrait of ' + a.who); } return a; };

test('at every point of the story there is a next thing, somewhere real', () => {
  const s = fresh(); assert.deepEqual([ok(s).hold, ok(s).who], ['lanternquay', 'pim']); s.beat.pim = 1; s.met.push('pim');
  for (let i = 0; i < 8; i++) {
    const a = ok(s); assert.ok(P.isOpen(s, a.hold), a.hold); assert.ok(!s.turned.includes(a.hold)); assert.equal(a.who, HOLDS[a.hold].keeper); assert.equal(a.of, P.KNOWN);
    for (const p of HOLDS[a.hold].people.filter(p => !PEOPLE[p].keeper)) { s.beat[p] = 1; if (ok(s).have === P.KNOWN) break; } const b = ok(s); assert.equal(b.hold, a.hold, 'it does not wander off'); assert.equal(b.have, b.of); assert.match(b.text, /is ready to play/); s.beat[a.who] = 1; s.turned.push(a.hold); s.visited.push(a.hold);
  }
  assert.equal(ok(s).hold, 'unwritten'); s.gate = true; assert.equal(ok(s).hold, 'unwritten'); s.beat.redactor = 1; assert.equal(ok(s).who, 'dealer'); s.ending = 'write'; assert.ok(HOLD_ORDER.includes(ok(s).hold));
});
