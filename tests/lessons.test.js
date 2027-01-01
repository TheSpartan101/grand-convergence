import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { LESSONS, CHAPTERS, LESSON_FOR } from '../src/data/lessons.js';
import { STEPS } from '../src/data/steps.js';
import { stepCfg, judge, learn, taughtAll } from '../src/game/teach.js';
import { opening, unlocked, room, lines, tooFine } from '../src/game/steps.js';
import { createMatch, legalMoves, play, handWeight } from '../src/engine/rules.js';
import { RULES, TERRAIN, WEIGHT_LIMIT } from '../src/engine/constants.js';
import { fresh, migrate, exportCode, importCode } from '../src/game/save.js';
import { CARD, CARDS } from '../src/data/cards.js';
import { childId, hatch } from '../src/engine/breed.js';
import * as N from '../src/game/nest.js';
import * as P from '../src/game/progress.js';

test('every position in every lesson has an answer, and something to get wrong', () => {
  for (const [id, L] of Object.entries(LESSONS)) for (const [n, q] of (L.steps || []).entries()) {
    const s = createMatch(stepCfg(id, n)), all = legalMoves(s), right = all.filter(m => { const log = []; return judge(id, n, play(s, m, log), log, m); }), at = `${id} ${n + 1}`;
    assert.ok(right.length, `${at} cannot be done`); assert.ok(q.ask && q.yes, at); assert.equal(s.turn, 0, at); for (const [, c] of q.laid) assert.ok(CARD[c], at);
    if (id === 'guardian') continue; assert.ok(right.length <= all.length / 2, `${at}: ${right.length} of ${all.length} are right, so there is nothing to find out`); assert.ok(q.no, at);
  }
});
test('every law and every kind of ground has a lesson, and every lesson a chapter', () => {
  for (const k of [...Object.keys(RULES), ...Object.keys(TERRAIN)]) assert.ok(LESSONS[LESSON_FOR[k]], k); for (const [k, L] of Object.entries(LESSONS)) { assert.ok(CHAPTERS[L.in], k); assert.ok(L.steps || L.kind, k); assert.ok(L.name && L.text, k); }
  for (const s of Object.values(STEPS)) { assert.ok(existsSync(new URL(`../assets/${s.pic.join('/')}.webp`, import.meta.url)), s.name); assert.ok(!s.lesson || LESSONS[s.lesson]); }
});
test('a hand can be made in the lesson on weight, and the first thing tried is too heavy', () => { const L = LESSONS.weigh; let ok = 0; const go = (h, i) => { if (h.length === 5) { ok += h.includes(L.must) && handWeight(h) <= WEIGHT_LIMIT; return; } for (let j = i; j < L.from.length; j++) go([...h, L.from[j]], j + 1); }; go([], 0); assert.ok(ok >= 2 && ok <= 20, ok); assert.ok(handWeight(L.from.slice(0, 5)) > WEIGHT_LIMIT); });
test('the lesson in the nest wakes an ability one way round, and not the way it starts', () => { const [a, b] = LESSONS.nest.pair; assert.ok(hatch(childId(a, b, 'right')).ability); assert.ok(!hatch(childId(a, b, 'below')).ability); });
test('a lesson is worth something once, and all of them an achievement', () => { const s = fresh(), had = s.shards; assert.ok(learn(s, 'takes')); assert.ok(!learn(s, 'takes')); assert.equal(s.shards, had + 5); assert.ok(!learn(s, 'nonsense')); assert.ok(!P.sweepAch(s).includes('taught')); Object.keys(LESSONS).forEach(k => learn(s, k)); assert.ok(taughtAll(s)); assert.ok(P.sweepAch(s).includes('taught')); });
const HOLDS = ['lanternquay', 'cindermarch', 'ossuary', 'rootholm', 'skarnspire'];
test('a new game begins with the nest shut, and each crest opens more of it', () => {
  const s = fresh(); s.shards = 5000; const [a, b] = ['mosshog', 'crab']; assert.match(N.layProblem(s, a, b, 'right'), /first crest/); assert.equal(room(s), 0); assert.ok(!N.addEgg(s, 'x1.crab.heron')); assert.deepEqual(opening(s), []);
  s.turned.push(HOLDS[0]); assert.deepEqual(opening(s).sort(), ['advanced', 'draft', 'nest']); assert.deepEqual(opening(s), []); assert.equal(room(s), 1); assert.equal(lines(s), 1); assert.equal(N.layProblem(s, a, b, 'right'), ''); assert.ok(N.lay(s, a, b, 'right')); assert.match(N.layProblem(s, a, b, 'below'), /egg in the nest already/);
  s.turned.push(HOLDS[1]); assert.ok(opening(s).includes('nest2')); assert.equal(room(s), 2); s.turned.push(HOLDS[2]); assert.ok(opening(s).includes('kin')); assert.equal(lines(s), 2); s.turned.push(HOLDS[3]); assert.deepEqual(opening(s), ['nest3']); assert.equal(room(s), 3);
});
test('fine children wait for a warmer nest, and a child of a child for the third crest', () => {
  const s = fresh(); s.shards = 5000; s.owned = CARDS.map(c => c.id); const want = r => { for (const a of CARDS) for (const b of CARDS) if (a !== b && hatch(childId(a.id, b.id, 'right')).rarity === r) return [a.id, b.id, 'right']; };
  s.turned.push(HOLDS[0]); assert.equal(N.layProblem(s, ...want('uncommon')), ''); assert.match(N.layProblem(s, ...want('rare')), /second crest/); assert.match(N.layProblem(s, ...want('legendary')), /fourth crest/); const kid = 'x1.toad.mosshog'; s.owned.push(kid); assert.match(N.layProblem(s, kid, 'swift', 'right'), /third crest/);
  s.turned.push(...HOLDS.slice(1, 4)); assert.equal(N.layProblem(s, ...want('legendary')), ''); assert.equal(tooFine(s, 'legendary'), ''); assert.ok(!/crest/.test(N.layProblem(s, kid, 'swift', 'right')));
});
test('a save from before this keeps everything open; a new one remembers what it has been told', () => {
  const old = JSON.parse(JSON.stringify(fresh())); delete old.steps; delete old.taught; const m = migrate(old); assert.deepEqual(m.steps.sort(), Object.keys(STEPS).sort()); assert.ok(unlocked(m, 'nest3')); assert.deepEqual(opening(m), []); assert.deepEqual(m.taught, {});
  const s = fresh(); assert.deepEqual(migrate(JSON.parse(JSON.stringify(s))).steps, []); s.turned.push(HOLDS[0]); opening(s); learn(s, 'nest'); const t = importCode(exportCode(s)); assert.deepEqual(t.steps.sort(), ['advanced', 'draft', 'nest']); assert.equal(t.taught.nest, 1); assert.deepEqual(migrate({ ...s, steps: ['nest', '<img>'], taught: [] }).steps, ['nest']);
});
