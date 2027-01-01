import test from 'node:test';
import assert from 'node:assert/strict';
import { createMatch, play, isOver, legalMoves, score, winner, replay, handWeight, sideValues } from '../src/engine/rules.js';
import { LAWS, RING, onward } from '../src/engine/laws.js';
import { TRIALS } from '../src/data/trials.js';
import { trialMatch, mood, trialWins } from '../src/game/trials.js';
import { settle, digest } from '../src/game/progress.js';
import { KEEPSAKES } from '../src/data/keepsakes.js';
import { chooseMove } from '../src/engine/ai.js';
import { rng } from '../src/engine/rng.js';
import { fresh } from '../src/game/save.js';
import { CARDS } from '../src/data/cards.js';
import { WEIGHT_LIMIT } from '../src/engine/constants.js';
import * as WD from '../src/world/index.js';
import * as CH from '../src/game/chronicle.js';

const T = TRIALS.rootholm, E = ['wickmoth', 'tollgull', 'mosshog', 'kitefox', 'toad'], F = ['ferryman', 'crab', 'idol', 'eel', 'slag'];
const start = (o = {}) => createMatch({ hands: [E, F], rules: {}, law: 'walk', ...o }), at = s => s.cells.findIndex(c => c?.giant), cards = R => R.shuffle(CARDS).slice(0, 5).map(c => c.id);
/** Play a whole random match, calling back after every card. */
function wild(seed, cfg, each) { const R = rng(seed), moves = []; let s = createMatch(cfg); while (!isOver(s)) { const m = R.pick(legalMoves(s)), log = [], was = s; s = play(s, m, log); moves.push(m); each?.(was, s, log, m); } return [s, moves]; }

test('the Grove stands on the board from the start and takes a cell of its own', () => {
  const s = start(); assert.equal(at(s), 0); assert.equal(s.cells[0].owner, 1); assert.equal(s.open, 8); assert.deepEqual(score(s), [5, 6]); assert.ok(!legalMoves(s).some(m => m.cell === 0));
});
test('after every card it walks one cell clockwise, and briars close behind it', () => {
  const log = [], s = play(start(), { card: 'mosshog', cell: 4 }, log); assert.equal(at(s), 1); assert.equal(s.cells[0], null); assert.ok(s.walls.has(1)); assert.deepEqual(log.filter(e => e.t === 'walk'), [{ t: 'walk', cell: 1, from: 0, owner: 1 }]);
  const t = play(s, { card: 'eel', cell: 6 }); assert.equal(at(t), 2); assert.ok(t.walls.has(1) && t.walls.has(1 * 9 + 2)); assert.equal(s.walls.size, 1, 'the earlier position is untouched');
});
test('if the way is taken it turns back, and if both ways are taken it stays', () => {
  let s = play(start(), { card: 'mosshog', cell: 1 }); assert.equal(at(s), 3, 'back the other way'); s = play(s, { card: 'eel', cell: 6 }); assert.equal(at(s), 0); const log = []; s = play(s, { card: 'toad', cell: 3 }, log); assert.equal(at(s), 0); assert.ok(!log.some(e => e.t === 'walk'));
});
test('it strikes what it arrives beside, for whoever holds it', () => {
  const log = [], s = play(start(), { card: 'toad', cell: 4 }, log), hit = log.filter(e => e.t === 'capture'); // from the top middle its south 8 meets the toad's north
  assert.equal(at(s), 1); assert.deepEqual(hit.map(e => [e.cell, e.by, e.to]), [[4, 1, 1]]); assert.equal(s.cells[4].owner, 1);
  const mine = start(); mine.cells[0].owner = 0; const t = play({ ...mine, turn: 1 }, { card: 'eel', cell: 4 }); assert.equal(t.cells[4].owner, 0, 'and for you when it is yours');
});
test('a wall it would reach across stops its blow, like any other', () => {
  const s = play(start({ board: { cells: Array(9).fill(null), walls: [[1, 4]] } }), { card: 'toad', cell: 4 }); assert.equal(at(s), 1); assert.equal(s.cells[4].owner, 0);
});
test('a match without a law is untouched by any of this', () => {
  const s = createMatch({ hands: [E, F] }); assert.equal(s.law, null); assert.equal(s.open, 9); assert.ok(s.cells.every(c => !c)); assert.throws(() => createMatch({ hands: [E, F], law: 'nothing' }), /Unknown law/);
});
test('600 random trials finish, replay exactly, keep every card and never lose the Grove', () => {
  for (let k = 0; k < 600; k++) {
    const R = rng(k + 1), ground = ['ember', 'tide', 'stone', 'gale', 'ice', 'caldera', 'void', null, null, null], cells = Array.from({ length: 9 }, (_, i) => (i === 0 ? null : R.pick(ground))), b = k % 3 ? T.board : { cells, walls: [[3, 4]] };
    const cfg = { hands: [cards(R), cards(R)], law: 'walk', first: k % 2, board: b, rules: k % 2 ? T.rules : { converge: true, chain: true, abilities: true, resonance: true, kinship: true, concord: true, fuse: true, storm: true, drift: true, dusk: true }, keep: [R.pick([null, ...Object.keys(KEEPSAKES)]), R.pick([null, ...Object.keys(KEEPSAKES)])] };
    const [s, moves] = wild(k + 99, cfg, (was, now, log, m) => {
      assert.equal(now.cells.filter(c => c?.giant).length, 1); const w = log.filter(e => e.t === 'walk' && !e.seed); assert.ok(w.length <= 1); const due = w[0]; if (due) { const d = (RING.indexOf(due.cell) - RING.indexOf(due.from) + 8) % 8; assert.ok(d === 1 || d === 7); assert.ok(log.some(e => e.t === 'haul') || ((!was.cells[due.cell] || log.some(e => e.seed && e.from === due.cell)) && due.cell !== m.cell)); } // the Eighth Ring turns the edge before the Grove walks
      assert.equal(now.cells.filter(Boolean).length, now.placed + 1); now.cells.forEach((c, i) => { if (c && c.mate >= 0) assert.equal(now.cells[c.mate].mate, i, 'a fused pair points at each other'); });
    });
    assert.ok([0, 1, -1].includes(winner(s))); assert.equal(score(s)[0] + score(s)[1], s.cells.filter(Boolean).length + s.hands[0].length + s.hands[1].length); const again = replay(cfg, moves); assert.deepEqual(again.cells.map(c => c && [c.id, c.owner, c.v]), s.cells.map(c => c && [c.id, c.owner, c.v]));
  }
});
test('the footprint shown on the board is where it goes, unless you stand there', () => {
  for (let k = 0; k < 200; k++) wild(k + 7, { hands: [cards(rng(k)), cards(rng(k + 500))], law: 'walk', rules: T.rules, first: 1 }, (was, now, log, m) => { const [, to] = LAWS.walk.next(was), w = log.find(e => e.t === 'walk'); if (to >= 0 && m.cell !== to) assert.equal(w?.cell, to); });
});
const L = TRIALS.lanternquay, lamp = (o = {}) => createMatch({ hands: [E, F], rules: {}, law: 'beam', ...o });
test('the Light stands in the middle, and its two ends go once round the edge together', () => {
  let s = lamp({ first: 1 }); assert.equal(s.cells[4].id, 'walkinglight'); assert.equal(s.cells[4].owner, 1); assert.equal(s.open, 8); const seen = [], order = [1, 0, 3, 2, 5, 6, 7, 8]; let n = 0;
  while (!isOver(s)) { const log = [], due = LAWS.beam.next(s); s = play(s, { card: s.hands[s.turn][0], cell: order[n++] }, log); const e = log.find(x => x.t === 'beam'); assert.deepEqual([4, e.cell, e.far], due, 'it falls where it said it would'); seen.push(e.cell, e.far); }
  assert.deepEqual(seen.slice(0, 4), [0, 8, 1, 7]); for (const c of RING) assert.equal(seen.filter(x => x === c).length, 2, 'every cell of the edge is lit twice');
});
test('a lit card grows and strikes again, but only for whoever holds the Light', () => {
  const s = lamp(), put = (s, id, cell, owner) => { const def = CARDS.find(c => c.id === id); s.cells[cell] = { id, def, owner, from: owner, v: def.values.slice(), shield: false, silent: false, age: 0, late: false, lit: 0, ward: false, mate: -1 }; };
  put(s, 'mosshog', 0, 1); put(s, 'toad', 8, 0); const log = [], was = s.cells[0].v.slice(), other = s.cells[8].v.slice(), t = play(s, { card: 'wickmoth', cell: 6 }, log), e = log.find(x => x.t === 'beam'); assert.deepEqual([e.cell, e.far, e.on], [0, 8, [0]]);
  assert.deepEqual(t.cells[0].v, was.map(v => Math.min(9, v + 1))); assert.deepEqual(t.cells[8].v, other, 'yours is passed over while the Light is theirs');
  const u = lamp(); u.cells[4].owner = 0; put(u, 'mosshog', 0, 0); u.cells[0].v = [9, 9, 9, 9]; put(u, 'eel', 1, 1); const l2 = [], w = play(u, { card: 'wickmoth', cell: 6 }, l2); assert.equal(w.cells[1].owner, 0, 'and for you when it is yours'); assert.ok(l2.findIndex(x => x.t === 'beam') < l2.findIndex(x => x.t === 'capture' && x.cell === 1 && x.by === 0));
});
test('600 random nights under the Light finish, replay exactly, and never draw', () => {
  for (let k = 0; k < 600; k++) {
    const R = rng(k + 5), keeps = [null, ...Object.keys(KEEPSAKES)], cfg = { hands: [cards(R), cards(R)], law: 'beam', first: k % 2, board: L.board, rules: k % 2 ? L.rules : { converge: true, chain: true, abilities: true, resonance: true, kinship: true, concord: true, fuse: true, storm: true, drift: true, dusk: true }, keep: [R.pick(keeps), R.pick(keeps)] };
    const [s, moves] = wild(k + 11, cfg, (was, now, log) => { assert.equal(now.cells[4].id, 'walkinglight'); const e = log.filter(x => x.t === 'beam'); assert.equal(e.length, 1); assert.ok(e[0].on.every(c => [e[0].cell, e[0].far].includes(c))); });
    const [a, b] = score(s); assert.equal(a + b, 11); assert.ok([0, 1].includes(winner(s))); const again = replay(cfg, moves); assert.deepEqual(again.cells.map(c => c && [c.id, c.owner, c.v]), s.cells.map(c => c && [c.id, c.owner, c.v]));
  }
});
test('the Pilot Flame: as your third card goes down, your first strikes again, if it is still yours', () => {
  const run = (keep, take) => { const logs = []; let s = createMatch({ hands: [E, F], keep: [keep, null] }); const go = (card, cell) => { const log = []; s = play(s, { card, cell }, log); logs.push(log); }; go('mosshog', 0); go('eel', 8); go('toad', 6); go('crab', take ? 1 : 5); if (take) s.cells[0].owner = 1; s.cells[0].v = [9, 9, 9, 9]; if (!s.cells[1]) { s.cells[1] = { ...s.cells[8] }; s.cells[1].owner = 1; } go('kitefox', 2); return [s, logs]; };
  const [s, logs] = run('pilot'); const f = logs[4].find(e => e.t === 'flare'); assert.deepEqual(f, { t: 'flare', cell: 0, owner: 0 }); assert.equal(s.cells[1].owner, 0); assert.ok(logs.slice(0, 4).every(l => !l.some(e => e.t === 'flare')), 'only then');
  assert.ok(!run(null)[1][4].some(e => e.t === 'flare')); assert.ok(!run('pilot', true)[1][4].some(e => e.t === 'flare'), 'not if it has been taken');
});
test('the lighthouse wakes, is played, and leaves its flame', () => {
  const s = fresh(); s.hands[0].cards = s.owned.slice(0, 5); assert.equal(mood(s, 'lanternquay'), 'asleep'); s.turned = ['lanternquay']; s.world.flags['seq:lq'] = 1; assert.equal(mood(s, 'lanternquay'), 'up'); assert.equal(mood(s, 'rootholm'), 'asleep', 'each keeps its own hours');
  let m = null; for (let k = 0; k < 900 && !m; k++) { const x = trialMatch(s, 'lanternquay'), [, moves] = wild(k, x.cfg); x.moves = moves; if (digest(x).winner === 0) m = x; } const a = settle(s, m); assert.equal(a.keepsake, 'pilot'); assert.ok(s.keeps.includes('pilot') && s.owned.includes('walkinglight')); assert.equal(mood(s, 'lanternquay'), 'rests'); assert.equal(CH.tell(s, ['trial:lanternquay', 1]).text, L.entry);
});
for (const [h, t] of Object.entries(TRIALS)) test(`${h}: everything that is said about its guardian is there to be said`, () => { for (const k of ['look', 'near', 'entry', 'name', 'lawName', 'lawText', 'hill', 'needStones', 'needCrest']) assert.ok(t[k]?.length > 4, k); for (const k of ['asleep', 'stirs', 'again', 'won', 'wonAgain', 'lost']) assert.ok(t[k]?.length, k); assert.ok(KEEPSAKES[t.keep].trial && KEEPSAKES[t.keep].hold === h); assert.ok(WD.area(h).objs.some(o => o.k === 'hill' && o.hold === h)); });
test('the guardian plays a legal hand, and gives a keepsake that exists', () => { for (const t of Object.values(TRIALS)) { assert.ok(handWeight(t.hand) <= WEIGHT_LIMIT); assert.ok(KEEPSAKES[t.keep] && LAWS[t.law] && t.lawText); } });
test('the Grove Seed walks your first card one cell on when your second goes down, and it strikes on arrival', () => {
  const run = (keep, second = { card: 'toad', cell: 8 }, o = {}) => { const log = []; let s = createMatch({ hands: [E, F], keep: [keep, null], ...o }); s = play(s, { card: 'mosshog', cell: 0 }); s = play(s, { card: 'eel', cell: 4 }); s = play(s, second, log); return [s, log]; };
  const [a, log] = run('seed'); assert.equal(a.cells[0], null); assert.equal(a.cells[1].id, 'mosshog'); assert.deepEqual(log.find(e => e.t === 'walk'), { t: 'walk', cell: 1, from: 0, owner: 0, seed: true }); assert.equal(a.cells[4].owner, sideValues(a, 1)[2] > 0 && CARDS.find(c => c.id === 'mosshog').values[2] > CARDS.find(c => c.id === 'eel').values[0] ? 0 : 1, 'it strikes south as any card would');
  assert.equal(run(null)[0].cells[0].id, 'mosshog', 'without it nothing walks'); assert.equal(run('seed', { card: 'toad', cell: 1 })[0].cells[0].id, 'mosshog', 'the way is taken'); assert.equal(run('seed', undefined, { board: { cells: Array(9).fill(null), walls: [[0, 1]] } })[0].cells[0].id, 'mosshog', 'a wall is in the way');
  let t = play(a, { card: 'crab', cell: 7 }); const at2 = t.cells.findIndex(c => c?.id === 'mosshog'); t = play(t, { card: 'wickmoth', cell: 6 }); assert.equal(t.cells.findIndex(c => c?.id === 'mosshog'), at2, 'once only');
  const d = digest({ cfg: { hands: [E, F], keep: ['seed', null] }, moves: [{ card: 'mosshog', cell: 0 }, { card: 'eel', cell: 4 }, { card: 'toad', cell: 8 }] }); if (log.some(e => e.t === 'capture' && e.by === 1)) assert.equal(d.caps.mosshog, 1, 'what it takes is its own doing');
});
test('asleep, then up, then resting; a first win gives the keepsake and the card, later ones a choice of its hand', () => {
  const s = fresh(); s.hands[0].cards = s.owned.slice(0, 5); assert.equal(mood(s, 'rootholm'), 'asleep'); s.turned = ['rootholm']; assert.equal(mood(s, 'rootholm'), 'asleep'); s.world.flags['seq:rh'] = 1; assert.equal(mood(s, 'rootholm'), 'up');
  const win = seed => { for (let k = 0; k < 400; k++) { const m = trialMatch(s, 'rootholm'); const [, moves] = wild(seed + k, m.cfg); m.moves = moves; if (digest(m).winner === 0) return m; } throw new Error('no win found'); };
  const a = settle(s, win(1)); assert.equal(a.trial, 1); assert.equal(a.keepsake, 'seed'); assert.ok(a.cards.includes('grove') && s.owned.includes('grove') && s.keeps.includes('seed') && s.ach.includes('guardian')); assert.equal(mood(s, 'rootholm'), 'rests'); assert.deepEqual(a.spoils, []);
  const b = settle(s, win(900)); assert.equal(b.trial, 2); assert.equal(b.keepsake, undefined); assert.ok(b.spoils.length && b.spoils.every(c => T.hand.includes(c))); assert.equal(trialWins(s, 'rootholm'), 2);
});
test('what the Grove takes is never counted as one of your cards’ deeds', () => {
  for (let k = 0; k < 120; k++) { const cfg = { hands: [cards(rng(k)), cards(rng(k + 50))], law: 'walk', rules: T.rules, first: k % 2 }, [, moves] = wild(k, cfg), d = digest({ cfg, moves }); for (const id of Object.keys(d.caps)) assert.ok(id === 'guardian' || cfg.hands[0].includes(id) || cfg.hands[1].includes(id), id); assert.equal(d.held.filter(x => x === 'grove').length <= cfg.hands.flat().filter(x => x === 'grove').length, true); }
});
test('an opponent knows about the law without being told: it takes a win only the Grove can give', () => {
  let found = 0; for (let k = 0; k < 300 && found < 12; k++) { const cfg = { hands: [cards(rng(k)), cards(rng(k + 900))], law: 'walk', rules: T.rules, first: 1 }, R = rng(k); let s = createMatch(cfg); while (s.open - s.placed > 2) s = play(s, R.pick(legalMoves(s))); const me = s.turn, ends = legalMoves(s).map(m => { const n = play(s, m); return [m, Math.min(...legalMoves(n).map(x => { const e = play(n, x); return winner(e) === me ? 1 : -1; }))]; }), good = ends.filter(e => e[1] === 1); if (!good.length || good.length === ends.length) continue; found++; const mv = chooseMove(s, { level: 5, seed: 1 }); assert.ok(good.some(([m]) => m.card === mv.card && m.cell === mv.cell)); } assert.ok(found >= 12);
});
test('a turn under any law, second battle and all, takes about twice as long at most', () => {
  // Short turns about, and the best of each: whatever else the machine is doing then falls on all three alike, and not on the best of them.
  const on = law => ({ s: play(createMatch({ hands: [E, F], rules: T.rules, law }), { card: 'mosshog', cell: ['beam', 'haul', 'weld'].includes(law) ? 3 : 4 }), best: 1e9 }), all = { plain: on(null), walk: on('walk'), beam: on('beam'), haul: on('haul'), weld: on('weld') }, mv = { card: 'eel', cell: 7 };
  for (const q of Object.values(all)) for (let i = 0; i < 20000; i++) play(q.s, mv); for (let r = 0; r < 80; r++) for (const q of Object.values(all)) { const t = performance.now(); for (let i = 0; i < 800; i++) play(q.s, mv); q.best = Math.min(q.best, performance.now() - t); }
  for (const k of ['walk', 'beam', 'haul', 'weld']) { const x = all[k].best / all.plain.best; assert.ok(x < (k === 'haul' ? 2.7 : 2.2), `${k}: ${x.toFixed(2)} times`); console.log(`# a turn under ${k} takes ${x.toFixed(2)} times a plain one`); }
});
test('the hill can be reached and looked at, and hides nobody in its own region', () => {
  const s = fresh(); s.turned = ['lanternquay']; s.visited = ['lanternquay', 'rootholm']; const a = WD.area('rootholm'), h = a.objs.find(o => o.k === 'hill'), [ox, oy] = WD.origin('rootholm'); assert.ok(WD.path(s, 'over', WD.arrival('rootholm'), [ox + h.x + (h.w >> 1), oy + h.y + h.h - 1], { near: true }));
  for (const o of a.objs) if (!['hill', 'land', 'house'].includes(o.k)) assert.ok(!(o.x >= h.x - 1 && o.x <= h.x + h.w && o.y < h.y + h.h), `${o.k} ${o.id || ''} stands behind the hill`);
});
const H3 = TRIALS.hollowmere, onEdge = s => RING.map(i => s.cells[i]?.id ?? null);
test('the Slow Hand draws the whole edge round one cell after every card, then strikes what has come to rest beside it', () => {
  for (let k = 0; k < 300; k++) {
    const R = rng(k + 5), cfg = { hands: [cards(R), cards(R)], law: 'haul', first: k % 2, rules: H3.rules };
    const [s, moves] = wild(k + 31, cfg, (was, now, log, m) => {
      const before = RING.map(i => (i === m.cell ? m.card : was.cells[i]?.id ?? null)), at = log.findIndex(e => e.t === 'haul'); assert.ok(at > 0 && log.filter(e => e.t === 'haul').length === 1 && log[at].cell === 4);
      assert.deepEqual(onEdge(now), RING.map((_, n) => before[(n + 7) % 8]), 'cards and gaps alike, one on'); assert.equal(now.cells[4].id, 'slowhand'); assert.equal(now.cells.filter(Boolean).length, now.placed + 1);
      const first = log.slice(at).find(e => e.t === 'capture'); if (first) assert.ok(first.by === 4 || first.by >= 0); for (const i of [1, 5, 7, 3]) assert.ok(onward(i, -1) % 2 === 0, 'what comes beside it was in a corner');
    });
    assert.ok([0, 1, -1].includes(winner(s))); assert.deepEqual(replay(cfg, moves).cells.map(c => c && [c.id, c.owner, c.v]), s.cells.map(c => c && [c.id, c.owner, c.v]));
  }
  for (let i = 0; i < 9; i++) { assert.equal(onward(onward(i), -1), i); assert.equal(onward(i, 8), i); assert.equal(onward(i, -3), onward(onward(onward(i, -1), -1), -1)); }
});
test('the Hand strikes for whoever holds it', () => {
  let for0 = 0, for1 = 0; for (let k = 0; k < 400; k++) { const cfg = { hands: [cards(rng(k)), cards(rng(k + 70))], law: 'haul', first: k % 2, rules: H3.rules }; wild(k, cfg, (was, now, log) => { const at = log.findIndex(e => e.t === 'haul'), got = log.slice(at).find(e => e.t === 'capture' && e.by === 4 && !e.depth); if (!got) return; assert.equal(got.to, log[at].owner); assert.ok([1, 3, 5, 7].includes(got.cell)); got.to ? for1++ : for0++; }); }
  assert.ok(for0 > 40 && for1 > 40, `${for0} and ${for1}`);
});
test('the Eighth Ring turns the edge once, as your second card goes down; a gap in the table or a fused pair holds it still', () => {
  const run = (keep, o = {}) => { const log = []; let s = createMatch({ hands: [E, F], keep: [keep, null], ...o }); s = play(s, { card: 'mosshog', cell: 0 }); s = play(s, { card: 'eel', cell: 4 }); return [play(s, { card: 'toad', cell: 8 }, log), log]; };
  const [a, log] = run('ring'); assert.deepEqual([a.cells[1]?.id, a.cells[7]?.id, a.cells[0], a.cells[8], a.cells[4].id], ['mosshog', 'toad', null, null, 'eel']); assert.equal(log.filter(e => e.t === 'haul').length, 1); assert.ok(!log.slice(log.findIndex(e => e.t === 'haul')).some(e => e.t === 'capture'), 'nothing is struck by being moved');
  assert.equal(run(null)[0].cells[0].id, 'mosshog'); assert.equal(run('ring', { board: { cells: [null, null, 'void', null, null, null, null, null, null], walls: [] } })[0].cells[0].id, 'mosshog', 'a gap');
  let t = play(a, { card: 'crab', cell: 3 }); t = play(t, { card: 'wickmoth', cell: 6 }); assert.equal(t.cells[1].id, 'mosshog', 'once only');
  const s = createMatch({ hands: [E, F], keep: ['ring', null] }); const u = play(play(s, { card: 'mosshog', cell: 0 }), { card: 'eel', cell: 4 }); u.cells[0].mate = 4; u.cells[4].mate = 0; assert.equal(play(u, { card: 'toad', cell: 8 }).cells[0].id, 'mosshog', 'a fused pair');
});
const H4 = TRIALS.cindermarch;
test('the Forge welds each card to the next one clockwise, both grow, and whoever holds it has both halves of a mixed pair', () => {
  let n = 0, mixed = [0, 0], alone = 0; for (let k = 0; k < 400; k++) {
    const R = rng(k + 9), cfg = { hands: [cards(R), cards(R)], law: 'weld', first: k % 2, rules: H4.rules }, [s, moves] = wild(k + 17, cfg, (was, now, log, m) => {
      const w = log.filter(e => e.t === 'weld'), j = onward(m.cell), held = now.cells[4].owner, free = was.cells[j] && was.cells[j].mate < 0; assert.equal(w.length, free ? 1 : 0, 'whenever there is somebody to weld it to'); if (!free) { alone++; return; }
      n++; assert.deepEqual([w[0].cell, w[0].by, w[0].card, w[0].to], [m.cell, j, m.card, was.cells[j].id]); assert.equal(now.cells[m.cell].mate, j); assert.equal(now.cells[j].mate, m.cell); assert.equal(now.cells[j].owner, now.cells[m.cell].owner, 'one owner'); if (w[0].mixed) { mixed[held]++; assert.equal(now.cells[j].owner, held); assert.ok(log.some(e => e.how === 'weld' && e.to === held && e.by === 4)); }
    });
    for (const [i, c] of s.cells.entries()) if (c.mate >= 0) { assert.equal(s.cells[c.mate].mate, i); assert.equal(s.cells[c.mate].owner, c.owner, 'and they stay together'); } assert.equal(s.cells[4].mate, -1, 'never itself'); assert.deepEqual(replay(cfg, moves).cells.map(c => [c.id, c.owner, c.v]), s.cells.map(c => [c.id, c.owner, c.v]));
  }
  assert.ok(n > 600 && alone > 600 && mixed[0] > 40 && mixed[1] > 40, `${n} ${alone} ${mixed}`);
});
test('a card the Eighth Ring has just moved is welded where it lies now', () => {
  let s = createMatch({ hands: [E, F], keep: ['ring', null], law: 'weld', rules: {} }); s = play(s, { card: 'mosshog', cell: 2 }); s = play(s, { card: 'eel', cell: 7 }); const log = []; s = play(s, { card: 'toad', cell: 0 }, log); assert.deepEqual([s.cells[1].id, s.cells[5].id, s.cells[6].id], ['toad', 'mosshog', 'eel']); assert.ok(!log.some(e => e.t === 'weld'), 'nothing beside it now');
});
test('the Hot Rivet joins your third card to one of your own beside it, once, and never a rival’s', () => {
  const run = (keep, cell) => { let s = createMatch({ hands: [E, F], keep: [keep, null], rules: {} }); for (const [card, c] of [['mosshog', 0], ['eel', 8], ['toad', 2], ['weaver', 6]].map(([c, i], n) => [n % 2 ? F[n >> 1] : E[n >> 1], i])) s = play(s, { card, cell: c }); const log = []; return [play(s, { card: E[2], cell }, log), log]; };
  const [a, log] = run('rivet', 1), f = log.filter(e => e.t === 'fuse'); assert.equal(f.length, 1); assert.equal(a.cells[1].mate, f[0].by); assert.equal(a.cells[f[0].by].owner, 0); assert.deepEqual(a.cells[1].v, a.cells[1].def.values.map(x => Math.min(9, x + 1))); assert.equal(run(null, 1)[1].filter(e => e.t === 'fuse').length, 0); const far = run('rivet', 4); assert.equal(far[1].filter(e => e.t === 'fuse').length, 0, 'nobody of yours beside it');
});
test('every capture is credited to the card that made it, wherever the board has moved it since, and a guardian’s to the guardian', () => {
  for (const law of ['walk', 'beam', 'haul', 'weld']) for (let k = 0; k < 120; k++) {
    const keep = [k % 4 ? null : 'ring', null], cfg = { hands: [cards(rng(k)), cards(rng(k + 50))], law, rules: H3.rules, first: k % 2, keep }, want = {}; let sure = true;
    const [, moves] = wild(k, cfg, (was, now, log, m) => { const turns = log.filter(e => e.t === 'haul' || e.t === 'walk').length, last = log.findLastIndex(e => e.t === 'haul' || e.t === 'walk'); log.forEach((e, n) => { if (e.t !== 'capture' || e.to !== 0) return; if (turns > 1 && n > log.findIndex(x => x.t === 'haul' || x.t === 'walk') && n < last) { sure = false; return; } const c = n > last && last >= 0 ? now.cells[e.by] : e.by === m.cell ? { id: m.card } : was.cells[e.by], id = c.giant ? 'guardian' : c.id; want[id] = (want[id] || 0) + 1; }); });
    if (sure) assert.deepEqual(digest({ cfg, moves }).caps, want, `${law} ${k}`);
  }
});
test('every guardian can be walked up to and looked at, and hides nobody in its own region', () => {
  for (const id of Object.keys(TRIALS)) { const s = fresh(); s.turned = Object.keys(WD.REGIONS).filter(r => r !== 'unwritten'); s.visited = s.turned.slice(); const a = WD.area(id), h = a.objs.find(o => o.k === 'hill'), [ox, oy] = WD.origin(id); assert.ok(WD.path(s, 'over', WD.arrival(id), [ox + h.x, oy + h.y], { near: true, size: [h.w, h.h] }), id);
    for (const o of a.objs) if (!['hill', 'land', 'house'].includes(o.k)) for (const [x, y] of o.spots || [[o.x, o.y]]) assert.ok(!(x >= h.x && x < h.x + h.w && y < h.y + h.h && y > h.y - 8), `${id}: ${o.k} ${o.id || o.card || ''} stands behind it`); }
});
