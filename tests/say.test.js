import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh } from '../src/game/save.js';
import { PEOPLE, HOLDS } from '../src/data/world.js';
import { TALK, TURNED } from '../src/data/talk.js';
import { greeting, aboutTurning, remembered, afterword } from '../src/game/say.js';

const LISTS = { again: 3, beaten: 4, win: 3, mem: 4 };
test('everyone you can play has a whole voice, and no line is shared', () => {
  assert.deepEqual(Object.keys(TALK).sort(), Object.keys(PEOPLE).sort()); const all = new Map();
  for (const [id, L] of Object.entries(TALK)) {
    for (const k of ['intro', 'lose']) assert.ok(L[k].length > 10, `${id} ${k}`); assert.equal(typeof L.gossip, 'string', id);
    for (const [k, n] of Object.entries(LISTS)) { assert.equal(L[k].length, n, `${id} ${k}`); L[k].forEach((t, i) => assert.equal(t.includes('{c}'), (k === 'beaten' && i === 3) || (k === 'mem' && i === 0), `${id} ${k} ${i}: names a card only where there is one to name`)); }
    const shared = /^(wren|magpie|ansel)[2-9]/.test(id) ? ['again', 'mem'] : Object.keys(LISTS);
    for (const t of [L.intro, L.lose, L.gossip, TURNED[id] || '', ...shared.flatMap(k => L[k])].filter(Boolean)) {
      assert.ok(!/['"—]/.test(t), `${id}: plain quotes or a dash in “${t}”`); assert.ok(t.length < 330, `${id}: a speech, not a line: “${t}”`); assert.ok(!/\b(a|an) \{c\}/.test(t), `${id}: “a {c}” breaks with a name`); assert.ok(!all.has(t), `${id} says what ${all.get(t)} says: ${t}`); all.set(t, id);
    }
  }
  for (const h of Object.keys(HOLDS)) for (const p of HOLDS[h].people) if (!PEOPLE[p].keeper && !/^(wren|magpie|ansel)/.test(p)) assert.ok(TURNED[p], p + ' has something to say when their Hold turns');
});
test('people talk like people: no stock phrases', () => {
  // The tells of a writing machine. Anyone may still say them once by accident; nobody may make a habit of it.
  const all = Object.entries(TALK).flatMap(([id, L]) => [L.intro, L.lose, L.gossip, TURNED[id] || '', ...L.again, ...L.beaten, ...L.win, ...L.mem]).join('\n'), n = re => (all.match(re) || []).length;
  for (const [re, most] of [[/everyone (forgets|watches|does)/gi, 0], [/is only an? /gi, 0], [/that is (all|how|what) /gi, 1], [/there is a difference/gi, 0], [/; /g, 0], [/\bsort of\b/gi, 6], [/isn’t (a|an|the) [^.]*\. It’s (a|an|the) /gi, 2]]) assert.ok(n(re) <= most, `${re} ${n(re)} times`);
});
test('after a match they talk about the match that was played', () => {
  const s = fresh(), c = 'mosshog', r = (won, score, caps = {}) => ({ won, draw: false, score, digest: { caps } }), P = PEOPLE.corvane;
  s.beat.corvane = 1; assert.equal(afterword(s, 'corvane', r(true, [6, 4]), [c]), P.lose, 'the first time has words of its own');
  s.beat.corvane = 2; assert.equal(afterword(s, 'corvane', r(true, [6, 4]), [c]), P.beaten[1]); assert.equal(afterword(s, 'corvane', r(true, [6, 4]), [c]), P.beaten[0], 'not the same thing twice running'); assert.equal(afterword(s, 'corvane', r(true, [7, 3]), [c]), '', 'and nothing at all rather than that'); assert.equal(afterword(s, 'corvane', r(true, [7, 3]), [c]), P.beaten[0]);
  assert.equal(afterword(s, 'corvane', r(true, [8, 2], { [c]: 3 }), [c]), P.beaten[3].replace('{c}', 'Mosshog')); assert.equal(afterword(s, 'corvane', r(true, [9, 1], { [c]: 3 }), [c]), P.beaten[2]);
  assert.equal(afterword(s, 'corvane', r(false, [1, 9]), [c]), P.win[2]); assert.equal(afterword(s, 'corvane', r(false, [5, 5]), [c]), P.win[1]); assert.equal(afterword(s, 'corvane', { ...r(false, [5, 5]), draw: true }), '', 'nobody claims a draw');
  for (const id of Object.keys(PEOPLE)) for (let i = 0; i < 400; i++) {
    s.beat[id] = 2; const me = (i * 7) % 11, won = me === 5 ? i % 2 === 0 : me > 5, n = i % 5, mine = i % 3 === 0 ? [] : [c], t = afterword(s, id, r(won, [me, 10 - me], { [c]: n, guardian: 5 }), mine), L = PEOPLE[id]; if (!t) continue; const star = L.beaten[3].replaceAll('{c}', id === 'dealer' ? 'MOSSHOG' : 'Mosshog');
    assert.ok(!t.includes('{')); if (t === L.beaten[1] || t === L.win[1]) assert.ok(Math.abs(10 - 2 * me) <= 2, `${id}: not close at ${me}`); if (t === L.beaten[2]) assert.ok(won && me >= 8); if (t === L.win[2]) assert.ok(!won && me <= 2); if (t === star) assert.ok(won && n >= 3 && mine.length); if (L.win.includes(t)) assert.ok(!won, id); if (L.beaten.includes(t)) assert.ok(won, id);
  }
});
test('hello changes: straight after a match, and from one visit to the next', () => {
  const s = fresh(), A = PEOPLE.pim.again, now = 1e9; assert.equal(greeting(s, 'pim', now), A[0]); assert.equal(greeting(s, 'pim', now), A[1]); assert.equal(greeting(s, 'pim', now), A[0]);
  s.history = [{ vs: 'pim', score: [6, 4], at: now - 1000 }]; assert.equal(greeting(s, 'pim', now), A[2]); assert.equal(greeting(s, 'pim', now), A[0], 'once'); assert.equal(greeting(s, 'hesper', now), PEOPLE.hesper.again[0], 'only the one you played');
  s.history[0].at = now - 36e5; s.world.flags = {}; assert.equal(greeting(s, 'pim', now), A[0], 'an hour later it is an ordinary hello');
});
test('they bring up their Hold turning once, and each match once', () => {
  const s = fresh(); assert.equal(aboutTurning(s, 'pim'), ''); s.turned = ['lanternquay']; assert.equal(aboutTurning(s, 'tamsin'), '', 'not somebody else’s Hold'); assert.equal(aboutTurning(s, 'pim'), TURNED.pim); assert.equal(aboutTurning(s, 'pim'), ''); assert.equal(aboutTurning(s, 'corvane'), '', 'the Keeper was there');
  s.beat.pim = 3; s.lostTo.pim = 1; s.history = [{ vs: 'pim', score: [9, 1], at: 0 }]; assert.equal(remembered(s, 'pim'), PEOPLE.pim.mem[1]); assert.equal(remembered(s, 'pim'), '', 'said already'); s.beat.pim = 4; assert.equal(remembered(s, 'pim'), PEOPLE.pim.mem[1]);
});
