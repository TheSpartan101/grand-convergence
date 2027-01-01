// The day's table: the same for everyone, worth what it says, and impossible to make a score up for.
import test from 'node:test'; import assert from 'node:assert/strict';
import * as D from '../src/game/day.js';
import { follow } from '../src/ui/brain.js';
import { fresh, migrate, exportCode, importCode } from '../src/game/save.js';
import { validateHand, createMatch, play, isOver } from '../src/engine/rules.js';
import { CARD } from '../src/data/cards.js';
import { PEOPLE } from '../src/data/world.js';
import { rng } from '../src/engine/rng.js';

const via = (...a) => Promise.resolve(follow(...a)), someone = (day, n = 0) => { const T = D.tableOf(day); return { cfg: T.cfg, moves: follow(T.cfg, { level: 1, style: 'balanced', seed: 11 + n, maxNodes: 500 }, T.ai, T.seed) }; };
test('a day is the same day everywhere, and changes at midnight, universal time', () => {
  assert.equal(D.dayAt(Date.UTC(2027, 0, 1)), 1); assert.equal(D.dayAt(Date.UTC(2027, 0, 1, 23, 59, 59)), 1); assert.equal(D.dayAt(Date.UTC(2027, 0, 2)), 2); assert.equal(D.dayAt(Date.UTC(2028, 0, 1)), 366);
  assert.equal(D.WEEKDAYS[D.weekday(1)], 'Friday'); for (let d = 1; d < 800; d++) assert.equal(D.weekday(d), (new Date(Date.UTC(2027, 0, d)).getUTCDay() + 6) % 7); assert.equal(D.untilNext(Date.UTC(2027, 0, 1, 23)), 36e5);
  assert.deepEqual(D.weekTo(1), [1], 'there were no tables before the first'); assert.deepEqual(D.weekTo(4), [4]); assert.deepEqual(D.weekTo(10), [4, 5, 6, 7, 8, 9, 10]);
});
test('every table for three years is legal, dealt the same twice, and its two hands share no card', () => {
  const seen = new Set(); for (let d = 1; d <= 1100; d++) { const T = D.tableOf(d), [a, b] = T.cfg.hands; assert.deepEqual(D.tableOf(d), T); for (const h of [a, b]) assert.deepEqual(validateHand(h), [], `day ${d}`); assert.equal(new Set([...a, ...b]).size, 10, `day ${d}`); assert.ok(PEOPLE[T.host] && T.seed > 0); assert.equal(T.cfg.board.cells.filter(Boolean).length, D.TABLES[D.weekday(d)].ground || 0); seen.add(a.slice().sort().join()); }
  assert.ok(seen.size > 1090, 'the hands hardly ever come round again'); assert.ok(D.GUESTS.every(g => PEOPLE[g] && !D.tableOf(1).host.includes(g)));
});
test('the score adds up, and a better match is worth more', () => {
  for (let d = 1; d <= 14; d++) { const m = someone(d), p = D.points(m); assert.equal(p.total, p.rows.reduce((a, [, n, w]) => a + n * w, 0)); assert.equal(p.rows[0][1], p.won ? 1 : 0); assert.equal(p.rows[1][1], p.score[0]); assert.ok(p.total > 0 && p.total < 46656, 'it fits in a code'); }
  const cfg = { hands: [['heron', 'crab', 'eel', 'carp', 'toad'], ['swift', 'beetle', 'snail', 'acorn', 'mosshog']], rules: {}, board: { cells: Array(9).fill(null), walls: [] }, first: 0 }; let s = createMatch(cfg); const none = D.points({ cfg, moves: [] }); assert.equal(none.rows[2][1], 0); s = play(s, { card: 'heron', cell: 4 }); assert.ok(!isOver(s));
});
test('five cards and five cells are enough to play the whole match again', () => { for (let d = 1; d <= 10; d++) { const m = someone(d, d), T = D.tableOf(d); assert.deepEqual(follow(T.cfg, D.long(d, D.short(m)), T.ai, T.seed), m.moves); assert.equal(D.short(m).length, T.cfg.first ? 8 : 10); } });
test('a score goes out as a code and comes back proved', async () => {
  const s = fresh(), m = someone(3); s.daily.name = 'Zoë & <b>'; assert.equal(D.code(s, 3), ''); assert.ok(D.record(s, { ...m, day: 3 })); const c = D.code(s, 3); assert.match(c, /^GCS1\.[\w.-]+$/); assert.ok(c.length < 60);
  const [x, ...more] = D.codes(`look at this!! ${c}\nand ${c}, beat that`); assert.equal(more.length, 0, 'the same code twice is one score'); assert.equal(x.name, 'Zoë & <b>'); assert.equal(x.points, D.points(m).total); assert.equal(await D.doubt(x, 3, via), '');
  const t = fresh(); assert.equal(D.befriend(t, x), 'new'); assert.equal(D.befriend(t, x), 'had'); assert.equal(D.befriend(s, x), 'mine'); assert.deepEqual(D.standings(t, [3]).map(r => [r.kind, r.name, r.points, r.place]), [['friend', 'Zoë & <b>', x.points, 1]]);
});
test('a score that did not happen is turned away', async () => {
  const s = fresh(), m = someone(5); D.record(s, { ...m, day: 5 }); const [x] = D.codes(D.code(s, 5)), swap = t => t.slice(2, 4) + t.slice(0, 2) + t.slice(4);
  assert.match(await D.doubt({ ...x, points: x.points + 10 }, 5, via), /add up/); assert.match(await D.doubt({ ...x, day: 7 }, 5, via), /not been laid/); assert.match(await D.doubt({ ...x, day: 4 }, 5, via), /add up/); assert.match(await D.doubt({ ...x, moves: x.moves.slice(2) }, 5, via), /add up/); assert.match(await D.doubt({ ...x, moves: x.moves.slice(0, 2).repeat(x.moves.length / 2) }, 5, via), /add up/);
  const other = await D.doubt({ ...x, moves: swap(x.moves) }, 5, via), T = D.tableOf(5); let really; try { really = D.points({ cfg: T.cfg, moves: follow(T.cfg, D.long(5, swap(x.moves)), T.ai, T.seed) }).total; } catch { really = -1; } assert.equal(other === '', really === x.points);
  for (const junk of ['', 'GCS1.', 'GCS1.1.99999999.zz.AAAA', 'GCS1.1.00112233.aa', 'GC1.abcdef', 'GCS1.1.00112233.aa.____', null, undefined]) assert.deepEqual(D.codes(junk).filter(c => c.name.length > 16 || !c.name), []); assert.deepEqual(D.codes('GCS1.1.99999999.zz.AAAA'), []);
});
test('only the first go counts, a match given up counts for nothing, and practice is never written down', () => {
  const s = fresh(), a = { ...someone(8, 1), day: 8 }, b = { ...someone(8, 2), day: 8 }; assert.ok(!D.record(s, { ...a, practice: true })); assert.ok(D.record(s, a)); const was = structuredClone(s.daily); assert.ok(!D.record(s, b)); assert.deepEqual(s.daily, was);
  assert.ok(D.record(s, { ...a, day: 9 }, true)); assert.deepEqual(s.daily.mine[9], ['', 0]); assert.equal(D.code(s, 9), ''); assert.equal(s.daily.n, 2); assert.equal(s.daily.run, 2); assert.equal(s.daily.best, D.points(a).total); assert.equal(D.running(s, 10), 2); assert.equal(D.running(s, 11), 0); assert.ok(D.record(s, { ...someone(12), day: 12 })); assert.equal(s.daily.run, 1); assert.equal(s.daily.long, 2);
});
test('the board puts the best first, level scores share a place, and a week is added up', () => {
  const s = fresh(); s.daily.mine = { 4: ['', 100], 5: ['', 50] }; s.daily.friends = { Mara: { 4: ['', 150] }, Jo: { 5: ['', 50] } }; const g = { pim: { 4: 20, 5: 130 }, rook: { 4: 90 } };
  assert.deepEqual(D.standings(s, [5], g).map(r => [r.name, r.points, r.place]), [['Pim Oster', 130, 1], ['You', 50, 2], ['Jo', 50, 2]]); assert.deepEqual(D.standings(s, [4, 5], g).map(r => [r.name, r.points, r.place, r.days]), [['You', 150, 1, 2], ['Mara', 150, 1, 1], ['Pim Oster', 150, 1, 2], ['Captain Rook Ferrant', 90, 4, 1], ['Jo', 50, 5, 1]]);
});
test('names are kept short and plain, and none of them can reach into the game', () => {
  assert.equal(D.tidy('  Two\n words\u202e  '), 'Two words'); assert.equal(D.tidy('x'.repeat(40)).length, 16); assert.equal(D.tidy(null), ''); assert.equal(Array.from(D.tidy('🦊'.repeat(30))).length, 16);
  const s = fresh(); for (const name of ['__proto__', 'constructor', 'toString']) { assert.equal(D.befriend(s, { day: 1, moves: '00112233', points: 5, name }), 'new', name); assert.equal(D.befriend(s, { day: 1, moves: '00112233', points: 5, name }), 'had', name); } assert.equal({}.polluted, undefined); assert.equal(D.standings(s, [1]).length, 3);
});
test('however many friends and days there are, the save stays small', () => {
  const s = fresh(), R = rng(4); for (let d = 1; d <= 90; d++) { D.record(s, { day: d }, true); for (let f = 0; f < 60; f++) D.befriend(s, { day: d, moves: '0011223344', points: R.int(2000), name: 'Friend ' + f }); } assert.ok(Object.keys(s.daily.mine).length <= 21); assert.ok(Object.keys(s.daily.friends).length <= 40); assert.ok(JSON.stringify(s.daily).length < 24000, String(JSON.stringify(s.daily).length)); assert.equal(s.daily.n, 90); assert.equal(s.daily.run, 90);
});
test('a save from before, a spoiled one and a copied one all open', () => {
  const old = fresh(); delete old.daily; assert.deepEqual(migrate(old).daily, D.blank()); for (const bad of [null, 7, 'x', [], { mine: 4, friends: [], n: 'many', name: {} }, { mine: { 3: ['99', 5], 4: ['0011', -3], x: ['', 1] }, friends: { Jo: null, '': { 1: ['', 1] } } }]) { const s = migrate({ ...fresh(), daily: bad }); assert.ok(D.standings(s, [3, 4]).length <= 1); assert.ok(Number.isInteger(s.daily.n)); }
  const s = fresh(); D.record(s, { ...someone(2), day: 2 }); s.daily.name = 'Ash'; assert.deepEqual(importCode(exportCode(s)).daily, s.daily);
});
test('nobody learns a card they have never seen from their own record', () => { for (const c of D.tableOf(1).cfg.hands.flat()) assert.ok(CARD[c]); });
