import { ORDER } from '../src/game/gentle.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as Ch from '../src/game/choices.js';
import * as WD from '../src/world/index.js';
import * as P from '../src/game/progress.js';
import * as J from '../src/game/journal.js';
import { sendHome, has } from '../src/game/home.js';
import { deedsOf } from '../src/game/life.js';
import { fresh, migrate } from '../src/game/save.js';
import { hatch } from '../src/engine/breed.js';
import { createMatch, play, legalMoves, isOver } from '../src/engine/rules.js';
import { CHOICES } from '../src/data/choices.js';
import { HOLDS, PEOPLE } from '../src/data/world.js';
import { FOLK } from '../src/data/folk.js';

const ready = (...a) => Object.assign(bare(...a), { learnt: [...ORDER, 'base', 'ice', 'caldera', 'void', 'bramble'] }), bare = () => { const s = fresh(); s.turned = ['lanternquay', 'rootholm']; s.visited = ['lanternquay', 'rootholm']; for (const p of ['pim', 'tamsin', 'burr', 'oona', 'hob']) s.beat[p] = 1; return s; };
const made = (h, k) => { const s = ready(); assert.ok(Ch.choose(s, h, k)); return s; };

test('a decision can be made once, after the crest, and never undone', () => {
  for (const [h, C] of Object.entries(CHOICES)) {
    const s = ready(); s.turned = ['lanternquay']; assert.ok(!Ch.canChoose(s, h)); assert.equal(Ch.choose(s, h, 'grow'), null); assert.deepEqual(s.chose, {});
    s.turned.push(h); assert.ok(Ch.canChoose(s, h)); assert.equal(Ch.choose(s, h, 'nonsense'), null); assert.equal(Ch.choose(s, h, 'toString'), null); assert.ok(Ch.canChoose(s, h));
    assert.equal(Object.keys(C.ways).length, 2); const [a, b] = Object.keys(C.ways); assert.ok(Ch.choose(s, h, a)); const after = JSON.stringify(s); assert.equal(Ch.choose(s, h, b), null); assert.equal(Ch.choose(s, h, a), null); assert.equal(JSON.stringify(s), after); assert.equal(Ch.chosen(s, h), C.ways[a]);
  }
});
test('neither way is worth more: each brings a creature of the same rarity, or the same shards', () => {
  for (const [h, C] of Object.entries(CHOICES)) { const kinds = new Set(); for (const [k, w] of Object.entries(C.ways)) {
    const s = ready(), n = s.owned.length, r = Ch.choose(s, h, k); assert.equal(r.card, w.gift); assert.equal(s.owned.length, n + 1); assert.ok(has(s, w.gift) && s.known.includes(w.gift)); assert.ok(deedsOf(s, w.gift).length); kinds.add(hatch(w.gift).rarity); P.sweepAch(s); assert.ok(s.ach.includes('chose'));
    const t = ready(); t.owned.push(w.gift); const sh = t.shards; assert.equal(Ch.choose(t, h, k).card, null); assert.equal(t.shards, sh + 60); assert.equal(t.owned.filter(c => c === w.gift).length, 1);
  } assert.equal(kinds.size, 1); }
});
test('the brambles change on ordinary tables and never on the champion’s, and residents still light them', () => {
  for (const [h, C] of Object.entries(CHOICES)) for (const [k, w] of Object.entries(C.ways)) {
    const s = made(h, k), plain = HOLDS[h].people.find(p => !PEOPLE[p].keeper && !PEOPLE[p].secret), before = JSON.stringify(HOLDS[h].board); assert.deepEqual(P.tableOf(s, plain).board.walls, w.walls); assert.deepEqual(P.tableOf(s, HOLDS[h].keeper).board, HOLDS[h].board); assert.deepEqual(P.tableOf(ready(), plain).board, HOLDS[h].board);
    const turned = w.walls.map(([a, b]) => [8 - b, 8 - a].join()).sort(); assert.deepEqual(turned, w.walls.map(x => x.join()).sort(), 'the same from both sides of the table');
    const card = s.owned.find(c => c !== w.gift); s.stats[card] = { p: 1, w: 0, c: 0, h: 0 }; assert.ok(sendHome(s, card, h)); const T = P.tableOf(s, plain); assert.equal(T.lights.length, 1); assert.deepEqual(T.board.walls, w.walls); assert.equal(JSON.stringify(HOLDS[h].board), before, 'the region’s own table is not touched');
    let st = createMatch({ hands: [s.owned.filter(c => c !== card).slice(0, 5), ['mosshog', 'beetle', 'acorn', 'weaver', 'snail']], rules: T.rules, board: T.board }); while (!isOver(st)) st = play(st, legalMoves(st)[0]);
  }
});
test('both outcomes can be seen: the root, the signpost and the words on things', () => {
  const look = s => { const o = WD.things(s, 'rootholm').filter(q => WD.present(s, q)); return { words: o.filter(q => q.text).map(q => J.words(s, q)), signs: o.filter(q => q.k === 'sign').map(q => WD.spotOf(s, q).join()) }; };
  const a = look(ready()), g = made('rootholm', 'grow'), c = made('rootholm', 'cut'), G = look(g), C = look(c); assert.equal(a.signs.length, 2); assert.equal(G.signs.length, 2); assert.equal(C.signs.length, 2);
  for (const [x, y] of [[a, G], [a, C], [G, C]]) assert.ok(x.words.filter(t => !y.words.includes(t)).length >= 5, 'at least five things read differently');
  const at = s => new Set([0, 1, 2, 3, 4, 5].map(n => { s.tally.played = n; return look(s).signs.join('|'); })); assert.equal(at(g).size, 3, 'the signpost goes on moving'); assert.equal(at(c).size, 1, 'the signpost stays put');
  for (const id of ['peg', 'jun']) { g.world.flags['seq:rh'] = c.world.flags['seq:rh'] = 1; assert.notEqual(J.saying(g, FOLK[id]), J.saying(c, FOLK[id])); } const s = made('rootholm', 'cut'); assert.match(J.saying(s, FOLK.peg), /Who’s up first/, 'the hint stays until it is not needed');
});
test('nothing either way closes a path, and the root is walked over', () => {
  for (const k of ['', 'grow', 'cut']) for (const n of [0, 1, 2]) {
    const s = k ? made('rootholm', k) : ready(); s.turned = Object.keys(HOLDS).filter(h => h !== 'unwritten'); s.tally.played = n; for (const p in PEOPLE) s.beat[p] = 1; for (const hold of ['rootholm', 'unwritten']) {
      const [ox, oy] = WD.origin(hold), start = WD.arrival(hold), seen = new Set([start.join()]), q = [start]; for (const [x, y] of q) for (const [X, Y] of WD.steps(s, 'over', x, y)) { const key = [X, Y].join(); if (!seen.has(key) && WD.regionAt(X, Y) === hold) { seen.add(key); q.push([X, Y]); } }
      for (const o of WD.things(s, hold)) { if (!WD.present(s, o) || o.k === 'land' || o.k === 'prop') continue; const [x, y] = WD.spotOf(s, o), P2 = o.k === 'house' ? [WD.doorOf(o)] : o.k === 'hill' ? [[x + (o.w >> 1), y + o.h]] : WD.underfoot(o) ? [[x, y]] : [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1], [x, y]]; assert.ok(P2.some(([a, b]) => seen.has([ox + a, oy + b].join())), `${hold} ${k} ${n}: ${o.k} ${o.id || o.name || ''} at ${x},${y}`); }
    }
  }
});
test('people mention it once each, and only those who live with it', () => {
  for (const [h, C] of Object.entries(CHOICES)) for (const k of Object.keys(C.ways)) { const s = ready(), who = Object.keys(C.talk[k]); assert.equal(Ch.remark(s, h, who[0]), ''); Ch.choose(s, h, k); for (const p of who) { assert.ok(PEOPLE[p], p); assert.equal(P.holdOf(p), h, p); assert.ok(Ch.remark(s, h, p)); assert.equal(Ch.remark(s, h, p), ''); } assert.equal(Ch.remark(s, h, 'pim'), ''); assert.deepEqual(Object.keys(C.talk.grow).sort(), who.sort()); }
});
test('the decision is saved, and nonsense in a save is dropped', () => {
  const s = made('rootholm', 'grow'), t = migrate(JSON.parse(JSON.stringify(s))); assert.deepEqual(t.chose, { rootholm: 'grow' }); assert.ok(has(t, CHOICES.rootholm.ways.grow.gift));
  for (const bad of [null, 5, 'x', [], { rootholm: 'burn' }, { rootholm: 'constructor' }, { nowhere: 'cut' }, { rootholm: { a: 1 } }, { __proto__: { rootholm: 'cut' } }]) { const d = JSON.parse(JSON.stringify(ready())); d.chose = bad; const m = migrate(d); assert.deepEqual(m.chose, {}); assert.ok(Ch.canChoose(m, 'rootholm')); }
  const old = JSON.parse(JSON.stringify(ready())); delete old.chose; assert.deepEqual(migrate(old).chose, {});
});
