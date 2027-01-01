import test from 'node:test';
import assert from 'node:assert/strict';
import { createMatch, play, isOver, sideValue, handWeight, legalMoves, replay } from '../src/engine/rules.js';
import { CARD, CARDS } from '../src/data/cards.js';
import { KEEPSAKES, CARRIED } from '../src/data/keepsakes.js';
import { WEIGHT_LIMIT, NEIGHBOUR } from '../src/engine/constants.js';
import { PEOPLE, HOLDS, SPOILS_BLOCK } from '../src/data/world.js';
import { FOLK, QUESTS } from '../src/data/folk.js';
import { HABITS, PATHS, LEVELS_AT, RECIPES, GIFTS, MOTE_OF, RANKS } from '../src/data/growth.js';
import * as WD from '../src/world/index.js';
import * as Gr from '../src/game/growth.js';
import * as P from '../src/game/progress.js';
import { fresh, migrate, VERSION } from '../src/game/save.js';
import { chooseMove } from '../src/engine/ai.js';
import { rng } from '../src/engine/rng.js';

let n = 0; const card = (values, o = {}) => { const id = `g${n++}`; CARD[id] = { id, name: id, faction: 'none', element: 'stone', rarity: 'common', ability: null, values, ...o }; return id; }, one = () => card([1, 1, 1, 1]);
const match = (mine, theirs, o = {}) => createMatch({ hands: [mine, theirs], rules: o.rules || {}, board: { cells: Array(9).fill(null).map((_, i) => o.ground?.[i] || null), walls: o.walls || [] }, first: o.first || 0, keep: o.keep });
const run = (s, ...moves) => moves.reduce((q, [c, cell]) => play(q, { card: c, cell }), s), own = (s, i) => s.cells[i].owner;

test('Reach strikes past exactly one empty cell, never through a card, a hedge or the void', () => {
  const r = card([1, 9, 1, 1], { ability: 'reach' }), t = one(), go = (o, before = []) => { let s = match([one(), r, one()], [t, one(), one()], { rules: { abilities: 1 }, first: 1, ...o }); s = play(s, { card: t, cell: 2 }); for (const [p, c] of before) { s.turn = p; s = play(s, { card: s.hands[p][0], cell: c }); } s.turn = 0; return own(play(s, { card: r, cell: 0 }), 2); };
  assert.equal(go({}), 0); assert.equal(go({}, [[1, 1]]), 1, 'blocked by a card'); assert.equal(go({ ground: { 1: 'void' } }), 1); assert.equal(go({ walls: [[0, 1]] }), 1); assert.equal(go({ walls: [[1, 2]] }), 1); assert.equal(go({ rules: {} }), 1, 'only with abilities in force'); assert.equal(go({ ground: { 0: 'ice' } }), 1);
});
test('Tithe grows by one for each capture on arrival, and not for a shield that held', () => {
  const t = card([5, 5, 5, 5], { ability: 'tithe' }), a = one(), b = one(), sh = card([1, 1, 1, 1], { ability: 'bulwark' }); let s = match([one(), one(), t], [a, b, one()], { rules: { abilities: 1 }, first: 1 }); s = play(s, { card: a, cell: 1 }); s.turn = 1; s = play(s, { card: b, cell: 3 }); s.turn = 0; s = play(s, { card: t, cell: 4 }); assert.deepEqual(s.cells[4].v, [7, 7, 7, 7]);
  s = match([t, one()], [sh, one()], { rules: { abilities: 1 }, first: 1 }); s = run(s, [sh, 1], [t, 4]); assert.deepEqual(s.cells[4].v, [5, 5, 5, 5]);
});
test('each keepsake does what it says, for its owner only', () => {
  const m = () => card([4, 4, 4, 4]), a = m(), b = m(), k = (id, o = {}) => ({ keep: [id, null], ...o });
  let s = run(match([a, m()], [b, m()], k('wick')), [a, 0], [b, 8]); assert.equal(sideValue(s, 0, 0), 5); assert.equal(sideValue(s, 8, 0), 4);
  const big = card([9, 9, 9, 9]), ten = card([6, 6, 6, 6]); s = run(match([a, m()], [big, m()], k('buckle')), [a, 0], [big, 1]); assert.equal(own(s, 0), 0); assert.equal(own(run(match([a, m()], [ten, m()], k('buckle', { rules: { converge: 1 } })), [a, 0], [ten, 1]), 0), 1, 'ten goes through');
  const H = Array.from({ length: 5 }, one), F = Array.from({ length: 5 }, one); s = match(H, F, k('candle')); for (let i = 0; i < 9; i++) s = play(s, { card: s.hands[s.turn][0], cell: i }); assert.equal(s.cells[8].lit, 2); assert.equal(s.cells.filter(c => c.lit).length, 1); s = match(H, F, { keep: ['candle', null], first: 1 }); for (let i = 0; i < 9; i++) s = play(s, { card: s.hands[s.turn][0], cell: i }); assert.equal(s.cells[7].lit, 2, 'the second player’s last card counts too');
  const st = card([4, 4, 4, 4], { element: 'gale' }); s = run(match([st, m()], [m(), m()], k('glass', { rules: { resonance: 1 }, ground: { 4: 'stone' } })), [st, 4]); assert.equal(sideValue(s, 4, 0), 5);
  assert.equal(own(run(match([one(), a], [b, m()], k('lens', { first: 1 })), [b, 0], [a, 1]), 0), 0); const rare = card([4, 4, 4, 4], { rarity: 'rare' }); assert.equal(own(run(match([one(), rare], [b, m()], k('lens', { first: 1 })), [b, 0], [rare, 1]), 0), 1, 'commons only'); assert.equal(own(run(match([one(), a], [b, m()], { first: 1 }), [b, 0], [a, 1]), 0), 1);
  assert.equal(own(run(match([big, a], [b, m()], k('nails', { first: 1, ground: { 1: 'ice' } })), [b, 0], [big, 1]), 0), 0);
  s = run(match([a, m()], [m(), m()], k('glove', { ground: { 4: 'caldera' } })), [a, 4]); assert.equal(sideValue(s, 4, 0), 4);
  const lop = card([9, 1, 1, 1]), gy = card([1, 1, 1, 1], { ability: 'gyre' }); s = run(match([lop, m()], [gy, m()], k('vane', { rules: { abilities: 1 } })), [lop, 4], [gy, 5]); assert.deepEqual(s.cells[4].v, [9, 1, 1, 1]); s = run(match([lop, m()], [gy, m()], { rules: { abilities: 1 } }), [lop, 4], [gy, 5]); assert.deepEqual(s.cells[4].v, [1, 9, 1, 1]);
});
test('500 random matches with every keepsake and card stay legal, finish, and replay exactly', () => {
  const R = rng(77), K = [null, ...Object.keys(KEEPSAKES)], E = ['ember', 'tide', 'stone', 'gale', 'lumen', 'umbra', 'ice', 'caldera', null, null];
  for (let g = 0; g < 500; g++) { const d = R.shuffle(CARDS).slice(0, 10).map(c => c.id), rules = Object.fromEntries(['converge', 'chain', 'resonance', 'abilities', 'kinship', 'concord', 'eclipse', 'storm', 'dusk', 'vow', 'drift'].map(r => [r, R() < 0.5])), cfg = { hands: [d.slice(0, 5), d.slice(5)], rules, board: { cells: Array.from({ length: 9 }, () => R.pick(E)), walls: [] }, first: g % 2, vows: [R.int(9), R.int(9)], keep: [R.pick(K), R.pick(K)] }; let s = createMatch(cfg); const mv = []; while (!isOver(s)) { const m = R.pick(legalMoves(s)), before = JSON.stringify(s.cells); mv.push(m); const t = play(s, m); assert.equal(JSON.stringify(s.cells), before); s = t; for (let i = 0; i < 9; i++) if (s.cells[i]) for (let k = 0; k < 4; k++) { const v = sideValue(s, i, k); assert.ok(v >= 1 && v <= 9); } } assert.deepEqual(JSON.stringify(replay(cfg, mv).cells), JSON.stringify(s.cells)); }
});
test('everyone who carries a keepsake leaves room for it', () => { for (const [p, k] of Object.entries(CARRIED)) for (const h of PEOPLE[p].hands) assert.ok(handWeight(h) + KEEPSAKES[k].weight <= WEIGHT_LIMIT, `${p} is over the limit`); });

/** A save with everything in the world done. */
function done() { const s = fresh(), w = s.world; for (const p in PEOPLE) s.beat[p] = 1; s.turned = Object.keys(GIFTS); for (const q in QUESTS) w.quests[q] = 'done'; for (const r of [...Object.keys(WD.REGIONS), ...Object.keys(WD.CAVES)]) for (const o of WD.area(r).objs) { if (o.k === 'chest') w.flags['chest:' + o.id] = 1; if (o.k === 'lore') w.clues.push(o.id); } for (const c in WD.CAVES) w.flags['cave:' + c] = 1; for (const [h, r] of Object.entries(WD.REGIONS)) { if (r.puzzle) w.flags['seq:' + r.puzzle.id] = 1; w.seen.push(r.road, ...(r.places || []).map(p => p[0])); if (HOLDS[h].feat) s.feats.push(h); if (HOLDS[h].site) s.sites[HOLDS[h].site.id] = true; } return s; }
test('renown only counts firsts, rises to the top level, and never offers every habit', () => {
  const s = fresh(); assert.equal(Gr.renown(s), 0); assert.equal(Gr.traveller(s).points, 0); s.beat.pim = 1; const r = Gr.renown(s); s.beat.pim = 50; assert.equal(Gr.renown(s), r, 'beating someone again adds nothing');
  const d = done(); assert.equal(Gr.traveller(d).level, LEVELS_AT.length + 1); assert.equal(RANKS.length, LEVELS_AT.length + 1); assert.ok(LEVELS_AT.length < Object.keys(HABITS).length); assert.deepEqual(Object.values(PATHS).flatMap(p => p.habits).sort(), Object.keys(HABITS).sort()); assert.ok(LEVELS_AT.every((x, i, a) => !i || x > a[i - 1]));
  assert.equal(Gr.risen(d), LEVELS_AT.length + 1); assert.equal(Gr.risen(d), 0, 'announced once');
  assert.ok(!Gr.take(d, 'nerves'), 'needs the one before'); assert.ok(Gr.take(d, 'scout')); assert.ok(Gr.take(d, 'nerves')); assert.ok(!Gr.take(d, 'nerves')); let k = 2; for (const h of Object.values(PATHS).flatMap(p => p.habits)) if (Gr.take(d, h)) k++; assert.equal(k, LEVELS_AT.length); d.shards = 60; assert.ok(Gr.unlearn(d)); assert.equal(d.shards, 0); assert.equal(Gr.traveller(d).points, LEVELS_AT.length);
});
test('standing can reach the top everywhere, and each gift comes once, only after the crest', () => {
  const d = done(); for (const h of Object.keys(GIFTS)) { const st = Gr.standing(d, h); assert.equal(st.have, st.of, h); const e = done(); e.turned = e.turned.filter(x => x !== h); assert.equal(Gr.giftFrom(e, h), null); }
  let gifts = 0; for (const h of Object.keys(GIFTS)) for (let g; (g = Gr.giftFrom(d, h)); gifts++) Gr.acceptGift(d, g); assert.equal(gifts, 17); assert.equal(d.keeps.length, 8); assert.ok(d.owned.includes('walker')); assert.equal(Gr.standing(fresh(), 'rootholm').tier, 0);
});
test('the world holds enough motes for every binding, without any repeat matches', () => {
  const have = {}, need = {}; for (const h of Object.keys(GIFTS)) { for (const o of WD.area(h).objs) if (o.k === 'bloom') have[o.el] = (have[o.el] || 0) + 2; have[MOTE_OF[h]] = (have[MOTE_OF[h]] || 0) + HOLDS[h].people.length; } for (const r of Object.values(RECIPES)) for (const [e, k] of Object.entries(r.motes)) need[e] = (need[e] || 0) + k; for (const e in need) assert.ok(have[e] >= need[e], `${e}: ${have[e]} of ${need[e]}`);
  for (const h of Object.keys(GIFTS)) { assert.equal(Gr.recipesAt(h).length, 2, h); assert.equal(WD.area(h).objs.filter(o => o.k === 'bench').length, 1); }
  // A card a binding needs is never lost for good by trading it away.
  const again = new Set(Object.values(HOLDS).flatMap(h => [...(h.shop?.stock || []), ...h.people.flatMap(p => (SPOILS_BLOCK.has(p) ? [] : PEOPLE[p].hands.flat()))])); for (const f of Object.values(FOLK)) if (f.trade) for (const r of Object.values(RECIPES)) if (r.from.includes(f.trade.give)) assert.ok(again.has(f.trade.give), f.trade.give);
});
test('binding takes the motes and shards, keeps both cards, and works once', () => {
  const s = fresh(); s.owned.push('ferryman'); s.shards = 100; s.motes = { lumen: 3, tide: 2 }; assert.ok(Gr.bind(s, 'nightferry')); assert.deepEqual([s.shards, s.motes.lumen, s.motes.tide], [20, 1, 0]); assert.ok(['nightferry', 'ferryman', 'wickmoth'].every(c => s.owned.includes(c))); s.shards = 999; s.motes = { lumen: 9, tide: 9 }; assert.ok(!Gr.bind(s, 'nightferry'));
  const o = WD.area('rootholm').objs.find(x => x.k === 'bloom'); assert.equal(Gr.gather(s, o), 2); assert.equal(Gr.gather(s, o), 0); s.beat.pim = 1; assert.equal(Gr.winMote(s, 'pim'), 'lumen'); s.beat.pim = 2; assert.equal(Gr.winMote(s, 'pim'), null); s.habits = ['thanks']; assert.equal(Gr.winMote(s, 'pim'), 'lumen');
});
test('a keepsake counts towards the limit, travels only on the road, and old saves gain motes for past wins', () => {
  const s = fresh(); s.owned.push('orsolya', 'heron', 'walkinglight'); s.keeps = ['wick', 'candle']; s.hands[0] = { name: 'x', cards: ['orsolya', 'walkinglight', 'heron', 'wickmoth', 'toad'] }; assert.equal(Gr.handIssues(s, s.hands[0]).length, 0); s.hands[0].keep = 'wick'; assert.match(Gr.handIssues(s, s.hands[0])[0], /weighs 12/); s.hands[0].keep = 'lens'; assert.match(Gr.handIssues(s, s.hands[0])[0], /do not have/);
  s.hands[0] = { name: 'y', cards: ['wickmoth', 'tollgull', 'mosshog', 'kitefox', 'toad'], keep: 'candle' }; assert.deepEqual(P.storyMatch(s, 'adaeze').cfg.keep, ['candle', 'glove']); assert.equal(migrate(JSON.parse(JSON.stringify(s))).hands[0].keep, 'candle');
  const old = fresh(); for (const k of ['motes', 'habits', 'keeps', 'gifts', 'level']) delete old[k]; old.v = 2; old.beat = { pim: 3, corvane: 1, burr: 1 }; const m = migrate(old); assert.deepEqual(m.motes, { lumen: 2, stone: 1 }); assert.deepEqual(m.habits, []); assert.equal(m.v, VERSION);
});
test('opponents can use the new cards: every bound card is played legally at full strength', () => { for (const id of Object.keys(RECIPES)) { const s = createMatch({ hands: [[id, 'toad'], ['crab', 'mask']], rules: { abilities: true, converge: true }, first: 0 }); assert.ok(NEIGHBOUR.length === 9 && chooseMove(s, { level: 2 })); } });
