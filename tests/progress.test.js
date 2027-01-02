import test from 'node:test';
import assert from 'node:assert/strict';
import { VERSION, fresh, migrate, makeStore, exportCode, importCode } from '../src/game/save.js';
import { champ, storyMatch, settle, isOpen, available, evolve, canEvolve, mirrorHand, buy, chooseEnding, takeOtherRoad, digest, condProblems, opponentHand, whereFrom, sources, analyse } from '../src/game/progress.js';
import { createMatch, play, isOver, validateHand } from '../src/engine/rules.js';
import { chooseMove } from '../src/engine/ai.js';
import { PEOPLE, HOLDS } from '../src/data/world.js';
import { PUZZLES } from '../src/data/puzzles.js';
import { CARDS } from '../src/data/cards.js';
import { FOLK } from '../src/data/folk.js';
import { scoreMoves } from '../src/engine/ai.js';

function playOut(m, mine = 5, theirs = 1) { let s = createMatch(m.cfg); while (!isOver(s)) { const mv = chooseMove(s, { level: s.turn ? theirs : mine, maxNodes: 9000, seed: m.moves.length + 3 }); m.moves.push({ card: mv.card, cell: mv.cell }); s = play(s, mv); } return m; }
/** Play until the player wins; every loss is also settled, as in the real game. */
function beat(s, npc, opts) { for (let k = 0; k < 40; k++) { const r = settle(s, playOut(storyMatch(s, npc, opts))); if (r.won) { const st = PEOPLE[npc].stages; if (st && !opts && r.stage !== undefined) return beat(s, npc, { step: r.stage + 1 }); return r; } } throw new Error('could not beat ' + npc); }

test('save, load, export and import round-trip; damage is refused', () => {
  const box = new Map(), st = makeStore({ getItem: k => box.get(k) ?? null, setItem: (k, v) => box.set(k, v), removeItem: k => box.delete(k) });
  assert.equal(st.load(), null); const s = fresh(); s.shards = 777; s.hands[0].name = 'Ünïcode “hand”'; st.write(s);
  assert.deepEqual(st.load(), s); assert.deepEqual(importCode(exportCode(s)), s);
  assert.throws(() => importCode('nope')); assert.throws(() => importCode('GC1.@@@')); assert.throws(() => migrate({ v: 99, owned: [] }));
  const old = migrate({ v: 1, owned: ['wickmoth', 'gone'], hands: [{ name: 'x', cards: ['wickmoth', 'orsolya'] }] }); assert.ok(!old.owned.includes('gone')); assert.deepEqual(old.hands[0].cards, ['wickmoth']); assert.ok(old.settings.speed);
  const bad = makeStore({ getItem() { throw 1; }, setItem() { throw 1; } }); assert.equal(bad.load(), null); assert.equal(bad.write(s), false);
});
test('a save that will not open is never written over until the player has chosen', () => {
  const K = 'grand-convergence', make = (o, full = false) => { const box = new Map(Object.entries(o)); return { box, st: makeStore({ getItem: k => box.get(k) ?? null, setItem: (k, v) => { if (full && k !== K) throw new Error('full'); box.set(k, v); }, removeItem: k => box.delete(k) }) }; };
  const good = { ...fresh(), shards: 321 }, text = JSON.stringify(good), newer = JSON.stringify({ ...good, v: VERSION + 1, shards: 999 });
  const a = make({ [K]: text }); assert.equal(a.st.load().shards, 321); assert.equal(a.st.trouble, null); assert.equal(a.box.get(K + '.last'), text, 'a copy of what opened');
  for (const [raw, isNewer] of [['{broken', false], ['null', false], ['[]', false], [newer, true]]) {
    a.box.set(K, raw); assert.equal(a.st.load(), null, raw); assert.equal(a.st.trouble.newer, isNewer); assert.equal(a.st.trouble.spare.shards, 321); a.st.write(fresh()); assert.equal(a.box.get(K), raw, 'left alone'); assert.equal(a.box.get(K + '.last'), text);
  }
  assert.throws(() => importCode(a.st.trouble.code), /newer version/, 'its code is whole'); assert.ok(a.st.setAside()); assert.equal(a.st.trouble, null); a.st.write(good); assert.equal(a.box.get(K), text); assert.equal(a.box.get(K + '.bad'), newer); assert.equal(a.st.aside().save, null); assert.equal(a.st.swap(), null); assert.equal(a.box.get(K), text, 'a save that will not open is not swapped in');
  const mine = { ...fresh(), shards: 5 }, old = make({ [K]: JSON.stringify(mine), [K + '.bad']: text }); old.st.load(); assert.equal(old.st.aside().save.shards, 321); const s = old.st.swap(); assert.equal(s.shards, 321); old.st.write(s); assert.equal(JSON.parse(old.box.get(K)).shards, 321); assert.equal(old.st.aside().save.shards, 5, 'they changed places');
  const full = make({ [K]: '{broken' }, true); full.st.load(); assert.equal(full.st.trouble.spare, null); assert.equal(full.st.setAside(), false); full.st.write(fresh()); assert.equal(full.box.get(K), '{broken', 'no room for both: still left alone'); assert.ok(full.st.setAside(true));
  old.st.clear(); assert.equal(old.box.size, 0, 'starting over leaves nothing behind');
});
test('the whole story can be played from a new save to both endings', () => {
  const s = fresh(); let guard = 0;
  while (s.turned.length < 8 && guard++ < 60) {
    for (const [id, h] of Object.entries(HOLDS)) if (id !== 'unwritten' && isOpen(s, id) && !s.turned.includes(id)) for (const p of h.people) if (available(s, p)) { const r = beat(s, p); r.spoils[0] && s.owned.push(r.spoils[0]); s.known = [...new Set([...s.known, ...s.owned])]; }
  }
  assert.equal(s.turned.length, 8); assert.ok(isOpen(s, 'unwritten'));
  assert.ok(available(s, 'wren4')); beat(s, 'wren4'); assert.equal(champ(s), 0); assert.ok(!available(s, 'wren5')); beat(s, 'ansel4'); beat(s, 'magpie4'); assert.equal(champ(s), 2); assert.deepEqual(beat(s, 'wren5').scenes, ['champion']); assert.equal(champ(s), 3); assert.ok(s.ach.includes('champion'));
  assert.deepEqual(beat(s, 'redactor').scenes, ['redactorWin']);
  assert.deepEqual(validateHand(mirrorHand(s)), []); assert.deepEqual(beat(s, 'dealer').scenes, ['ending']);
  assert.equal(chooseEnding(s, 'write'), 'ninth'); assert.equal(chooseEnding(s, 'hide'), 'dealer'); assert.equal(s.ending, 'write');
  assert.equal(s.tally.played, s.history.length < 40 ? s.history.length : s.tally.played);
});
test('locked Holds stay locked until a neighbour turns', () => {
  const s = fresh(); assert.ok(isOpen(s, 'lanternquay')); assert.ok(!isOpen(s, 'rootholm')); s.turned.push('lanternquay'); assert.ok(isOpen(s, 'rootholm') && isOpen(s, 'ossuary') && !isOpen(s, 'cairn') && !isOpen(s, 'unwritten'));
});
test('evolution needs its goal, is a permanent choice, and the other road costs shards later', () => {
  const s = fresh(); s.owned.push('whelp'); assert.ok(!canEvolve(s, 'whelp')); assert.ok(!evolve(s, 'whelp', 'pyredrake'));
  s.stats.whelp = { p: 9, w: 3, c: 8, h: 1 }; assert.ok(canEvolve(s, 'whelp')); assert.ok(!evolve(s, 'whelp', 'roc')); assert.ok(evolve(s, 'whelp', 'pyredrake')); assert.ok(!evolve(s, 'whelp', 'kilnwarden'));
  s.shards = 999; assert.ok(!takeOtherRoad(s, 'whelp')); s.turned = Array(8).fill('x'); assert.ok(takeOtherRoad(s, 'whelp')); assert.ok(s.owned.includes('kilnwarden')); assert.equal(s.shards, 749);
});
test('shops: no purchase without funds, no duplicates', () => { const s = fresh(); s.shards = 50; assert.ok(!buy(s, 'heron', 90)); assert.ok(buy(s, 'ferryman', 40)); assert.ok(!buy(s, 'ferryman', 5)); assert.equal(s.shards, 10); });
test('feat conditions are enforced before and after the match', () => {
  assert.ok(condProblems({ rarity: 'common' }, ['wickmoth', 'heron']).length); assert.ok(!condProblems({ rarity: 'common' }, ['wickmoth']).length); assert.ok(condProblems({ plain: true }, ['duelist']).length);
  const s = fresh(); const r = beat(s, 'corvane', { kind: 'feat', level: 1 }); assert.deepEqual(r.cards, ['orsolya']); assert.ok(!beat(s, 'corvane', { kind: 'feat', level: 1 }).cards.length);
});
test('losing never takes a card', () => { const s = fresh(), n = s.owned.length; for (let k = 0; k < 6; k++) settle(s, playOut(storyMatch(s, 'pim'), 1, 5)); assert.ok(s.owned.length >= n); });
test('adaptive opponents always bring one of their own legal hands', () => { const s = fresh(); s.seen.sorrel = Object.fromEntries(s.owned.map(c => [c, 3])); assert.ok(PEOPLE.sorrel.hands.includes(opponentHand(s, 'sorrel'))); });
test('every puzzle has exactly one winning first move, and it is the recorded one', () => {
  assert.ok(PUZZLES.length >= 12);
  for (const p of PUZZLES.filter(p => p.left <= 5)) { let s = createMatch(p.cfg); for (const m of p.moves) s = play(s, m); assert.equal(s.turn, 0); const w = scoreMoves(s, { depth: p.left, exact: false }).filter(m => m.v > 0); assert.equal(w.length, 1, p.id); assert.deepEqual({ card: w[0].card, cell: w[0].cell }, p.key); }
});
test('inspector text exists for every card', () => { for (const c of CARDS) { assert.ok(whereFrom(c.id).length > 5); const a = analyse(c.id); assert.ok(a.strong.length && a.weak.length); } });
test('a card is shown in its best corner, with the two edges that look inwards', () => { for (const c of CARDS) {
  const a = analyse(c.id), two = a.inward.map(([d, n]) => { assert.equal(n, c.values[d]); return n; }), best = Math.max(...[[1, 2], [2, 3], [0, 1], [0, 3]].map(([x, y]) => c.values[x] + c.values[y]));
  assert.ok([0, 2, 6, 8].includes(a.seat)); assert.equal(two[0] + two[1], best);
  for (const [d] of a.inward) { const row = Math.floor(a.seat / 3) + [-1, 0, 1, 0][d], col = (a.seat % 3) + [0, 1, 0, -1][d]; assert.ok(row >= 0 && row < 3 && col >= 0 && col < 3, `${c.id}: edge ${d} looks off the board`); }
} });
test('wherever a card can be had there is a name and a picture to go with it', () => { for (const c of CARDS) {
  const l = sources(c.id); assert.ok(l.length >= 1 && l.length <= 3, c.id);
  for (const s of l) { assert.ok(s.name && !/undefined/.test(s.name + s.sub + s.t), c.id); assert.ok(['who', 'place', 'card'].includes(s.pic[0]), c.id); if (s.pic[0] === 'who' && s.pic[1]) assert.ok(s.pic[1] === 'you' || PEOPLE[s.pic[1]] || FOLK[s.pic[1]], s.pic[1]); }
} });
test('staged champions: only the last stage turns the Hold, and losing it starts again', () => {
  const s = fresh(); s.turned = ['lanternquay', 'ossuary', 'gloamgate']; const one = storyMatch(s, 'adaeze'); assert.equal(one.kind, 'stage'); let r; for (let k = 0; k < 40 && !r?.won; k++) r = settle(s, playOut(storyMatch(s, 'adaeze'))); assert.equal(r.stage, 0); assert.equal(r.turned, null); assert.ok(!s.beat.adaeze); assert.equal(r.spoils.length, 0);
  const two = storyMatch(s, 'adaeze', { step: 1 }); assert.equal(two.kind, 'story'); assert.notDeepEqual(two.cfg.hands[1], one.cfg.hands[1]); assert.equal(two.cfg.board.cells[4], 'caldera'); r = null; for (let k = 0; k < 40 && !r?.won; k++) r = settle(s, playOut(storyMatch(s, 'adaeze', { step: 1 }))); assert.equal(r.turned, 'cindermarch'); assert.ok(s.beat.adaeze);
});
test('two tabs share one save: the one left behind keeps nothing until it loads again', () => {
  const box = new Map(), tab = () => makeStore({ getItem: k => box.get(k) ?? null, setItem: (k, v) => box.set(k, v), removeItem: k => box.delete(k) }), kept = () => JSON.parse(box.get('grand-convergence')).shards, at = n => ({ ...fresh(), shards: n });
  const a = tab(), b = tab(); assert.equal(a.load(), null); assert.equal(b.load(), null);
  a.write(at(100)); a.write(at(500)); assert.equal(a.elsewhere, false, 'its own saves are not a surprise'); assert.equal(b.write(at(65)), true); assert.equal(b.elsewhere, true); assert.equal(kept(), 500, 'a tab opened before the first save cannot write over it');
  assert.equal(b.peek().shards, 500); assert.equal(b.swap(), null); b.write(at(65)); assert.equal(kept(), 500, 'and goes on keeping nothing');
  assert.equal(b.load().shards, 500); assert.equal(b.elsewhere, false); b.write(at(510)); assert.equal(kept(), 510, 'once it has caught up it keeps again'); assert.equal(a.behind(), true, 'and the first is the one behind');
  a.load(); a.write(at(510)); assert.equal(b.behind(), false, 'the same save twice is no quarrel');
  b.clear(); b.write(at(60)); assert.equal(kept(), 60, 'starting over works'); assert.equal(a.behind(), true); a.write(at(510)); assert.equal(kept(), 60);
  box.clear(); const c = tab(); c.load(); c.write(at(7)); box.clear(); c.write(at(8)); assert.equal(kept(), 8, 'storage emptied by hand: the game in front of you is kept');
});
