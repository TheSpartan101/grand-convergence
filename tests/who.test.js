import test from 'node:test'; import assert from 'node:assert/strict'; import { existsSync } from 'node:fs';
import { TRAVELLERS, CALLS, ORIGINS, WORDS } from '../src/data/travellers.js'; import { PEOPLE, HOLDS, HOLD_ORDER } from '../src/data/world.js';
import { look, call, about, said, storySoFar } from '../src/game/who.js'; import { fresh, migrate } from '../src/game/save.js'; import { person } from '../src/ui/world/figure.js';
const here = f => existsSync(new URL(`../assets/${f}.webp`, import.meta.url));
test('everybody you can be has a portrait, a set of expressions and a figure of their own', () => { const seen = new Set(); for (const [k, v] of Object.entries(TRAVELLERS)) { assert.ok(here('people/' + k), k); assert.ok(here('moods/' + k), k); seen.add(Buffer.from(person(v.slice(1), 2, 0, k).d).toString('base64')); } assert.equal(seen.size, Object.keys(TRAVELLERS).length); });
test('a save from before has the face it always had, and nonsense in a save does no harm', () => {
  const old = JSON.parse(JSON.stringify(fresh())); for (const k of ['name', 'look', 'call', 'from']) delete old[k]; const s = migrate(old); assert.deepEqual([s.name, s.look, s.call, s.from], ['', 'you', 'they', '']);
  const odd = migrate({ ...fresh(), name: { a: 1 }, look: '__proto__', call: 'constructor', from: 7 }); assert.deepEqual([odd.name, odd.look, odd.call, odd.from], ['', 'you', 'they', '']);
  const mine = migrate({ ...fresh(), name: '  Ada\n the   Very Long Winded ', look: 'you3', call: 'she', from: 'cairn' }); assert.deepEqual([mine.name, mine.look, mine.call, mine.from], ['Ada the Very Lon', 'you3', 'she', 'cairn']);
});
test('people use the name and the words you asked for', () => {
  const s = { ...fresh(), name: 'Ada' }; assert.equal(about(s, '{N}? {Theyre} good. I like {them}.'), 'Ada? They’re good. I like them.'); assert.equal(about({ ...s, call: 'he' }, '{Theyre} {their}'), 'He’s his'); assert.equal(call({}), 'they'); assert.equal(look({}), 'you');
  for (const c of Object.keys(CALLS)) for (const [p, ...l] of WORDS) { assert.ok(PEOPLE[p], p); for (const t of l) assert.doesNotMatch(about({ ...s, call: c }, t), /[{}]|undefined/); }
});
test('the story so far never gets ahead of the player', () => {
  const s = fresh(), all = HOLD_ORDER.filter(h => h !== 'unwritten'); assert.deepEqual(Object.keys(ORIGINS).sort(), [...all].sort()); assert.deepEqual(said(s), []); assert.doesNotMatch(storySoFar(s).join(' '), /Ninth|Champion|grey/);
  for (let n = 1; n <= 8; n++) { s.turned = all.slice(0, n); const t = storySoFar(s).join(' '); assert.doesNotMatch(t, /undefined|Ninth|You are the Champion/); if (n < 8) assert.ok(t.includes(HOLDS[all[n - 1]].name)); }
  s.beat.wren5 = 1; assert.match(storySoFar(s).join(' '), /red door/); s.ending = 'write'; assert.match(storySoFar(s).join(' '), /wrote the Ninth/); s.ending = 'hide'; assert.doesNotMatch(storySoFar(s).join(' '), /wrote/);
});
