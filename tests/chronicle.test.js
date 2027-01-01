import { CONCORDS } from '../src/data/cards.js';
import test from 'node:test'; import assert from 'node:assert/strict';
import { witness, pages, tell, PAGES } from '../src/game/chronicle.js'; import { fresh, migrate } from '../src/game/save.js'; import { sendHome, winBack } from '../src/game/home.js'; import { release } from '../src/game/nest.js'; import { PEOPLE, HOLDS } from '../src/data/world.js'; import { CHOICES } from '../src/data/choices.js'; import { SIGNS } from '../src/data/signs.js'; import { TRIALS } from '../src/data/trials.js'; import { MYSTERIES } from '../src/data/folk.js'; import { REGIONS, CAVES } from '../src/world/index.js';
const B = 'x1.mosshog.hollowstag', words = S => pages(S).flatMap(p => p.entries.map(e => [e.title, e.text].filter(Boolean).join(': ')));

test('a new save has an empty book, and what happens is written once, with when', () => {
  const S = fresh(); assert.equal(witness(S), 0); assert.deepEqual(pages(S), []); S.visited.push('lanternquay'); S.tally.played = 3; S.beat.pim = 1; S.log.push(['visit:lanternquay', 0]); assert.equal(witness(S), 1); assert.equal(witness(S), 0); S.beat.pim = 9; assert.equal(witness(S), 0);
  assert.deepEqual(pages(S).map(p => p.n), [3, 0]); assert.match(words(S)[0], /You beat Pim/);
});
test('a save from before the book is written up as one chapter without dates', () => {
  const S = fresh(); delete S.log; S.tally.played = 80; S.turned = ['lanternquay']; S.visited = ['lanternquay', 'rootholm']; S.beat = { pim: 2, hesper: 1, corvane: 1 }; const M = migrate(JSON.parse(JSON.stringify(S))); assert.deepEqual(M.log, []); assert.ok(witness(M) >= 6); assert.deepEqual(pages(M).map(p => p.n), [-1]); assert.ok(words(M).some(t => /You beat Pim Oster, .* and .*\./.test(t)), words(M).join('|')); M.tally.played = 81; M.chose.rootholm = 'cut'; witness(M); assert.equal(pages(M)[0].n, 81); assert.match(words(M)[0], /You cut the shoot/);
});
test('everything that can be written down can be read back, and nothing else can', () => {
  const S = fresh(), K = [...Object.keys(HOLDS).map(h => 'visit:' + h), ...Object.keys(CONCORDS).map(k => 'pair:' + k), ...Object.keys(HOLDS).filter(h => h !== 'unwritten').map(h => 'turn:' + h), ...Object.keys(PEOPLE).map(p => 'beat:' + p), ...Object.entries(CHOICES).flatMap(([h, c]) => Object.keys(c.ways).map(w => `chose:${h}.${w}`)), ...Object.keys(SIGNS).map(c => 'found:' + c), ...Object.keys(TRIALS).map(h => 'trial:' + h), ...Object.keys(MYSTERIES).map(m => 'myst:' + m), ...Object.keys(CAVES).map(c => 'cave:' + c), ...Object.values(REGIONS).filter(r => r.puzzle).map(r => 'seq:' + r.puzzle.id), 'bred:' + B, 'name:' + B, `home:rootholm@${B}`, 'back:' + B, 'gone:' + B, 'cup:1', 'gate:1', 'end:write', 'end:hide'];
  for (const k of K) { const e = tell(S, [k, 1, 'Salt']); assert.ok(e && e.text && !/undefined|\[object/.test(e.title + e.text), k + ' ' + JSON.stringify(e)); } for (const k of ['visit:nowhere', 'turn:toString', 'beat:', 'chose:rootholm.burn', 'home:x', 'dance:1', '']) assert.equal(tell(S, [k, 1]), null, k);
});
test('comings, goings and partings are told in order, by the name it had', () => {
  const S = fresh(); S.owned.push(B); S.known.push(B); S.names[B] = 'Salt'; S.stats[B] = { p: 1, w: 0 }; S.visited = ['rootholm']; S.turned = ['rootholm']; witness(S); S.tally.played = 5; sendHome(S, B, 'rootholm'); assert.ok(S.homes.length, 'it went'); witness(S); S.tally.played = 9; winBack(S, B); witness(S); S.tally.played = 12; sendHome(S, B, 'rootholm'); witness(S); S.tally.played = 15; winBack(S, B); witness(S); S.tally.played = 20; assert.ok(release(S, B)); witness(S); witness(S);
  const l = pages(S).filter(p => p.n).map(p => [p.n, ...p.entries.map(e => e.text)]); assert.deepEqual(l, [[20, 'You let Salt go. It looked back once.'], [15, 'Salt came back to your hand.'], [12, 'Salt went to live in Rootholm.'], [9, 'Salt came back to your hand.'], [5, 'Salt went to live in Rootholm.']]);
});
test('a creature that came with a decision is not said to have hatched', () => {
  const S = fresh(); S.chose.rootholm = 'grow'; S.owned.push(B); witness(S); assert.ok(!words(S).some(t => /hatched/.test(t)), words(S).join('|')); S.owned.push('x1.crab.ferryman'); witness(S); assert.equal(words(S).filter(t => /hatched/.test(t)).length, 1);
});
test('the book has a last page, keeps what mattered, and shrugs off a damaged save', () => {
  const S = fresh(); S.tally.played = 1; S.log = [['turn:lanternquay', 0], ...Array.from({ length: PAGES + 30 }, (_, i) => ['beat:p' + i, i])]; witness(S); assert.equal(S.log.length, PAGES); assert.equal(S.log[0][0], 'turn:lanternquay'); assert.ok(JSON.stringify(S.log).length < 12000);
  for (const bad of [null, 'x', [[1, 2]], [['visit:lanternquay']], [['visit:lanternquay', 'x']], [['<b>:1', 1]], { a: 1 }]) { const M = migrate({ ...fresh(), log: bad }); assert.deepEqual(M.log, [], JSON.stringify(bad)); }
});
test('every plate in the story is painted, every scene has a place in the story so far, and only what has been told is in it', async () => {
  const { SCENES, TALES } = await import('../src/data/world.js'), { tales } = await import('../src/game/chronicle.js'), { existsSync } = await import('node:fs'), pic = p => existsSync(new URL(`../assets/table/plate-${p}.webp`, import.meta.url));
  for (const [id, lines] of Object.entries(SCENES)) { assert.ok(TALES.some(t => t[0] === id), id); assert.ok(lines.some(l => l[2]), `${id} has a plate`); for (const l of lines) if (l[2]) assert.ok(pic(l[2]), `plate-${l[2]}`); } for (const [id, , p] of TALES) { assert.ok(SCENES[id], id); assert.ok(pic(p), `plate-${p}`); }
  const s = fresh(), names = () => tales(s).map(t => t[0]); assert.deepEqual(names(), []); s.scenes.push('opening', 'afterThree'); assert.deepEqual(names(), ['opening', 'afterThree']); s.gate = true; s.ending = 'hide'; assert.deepEqual(names(), ['opening', 'afterThree', 'gateRight', 'ending', 'endHide']); s.ending = 'write'; assert.equal(names().at(-1), 'endWrite');
});
