// The hints: three steps for everything there is to be stuck on, always true of the save, and never about a place nobody has shown you.
import test from 'node:test'; import assert from 'node:assert/strict';
import * as H from '../src/game/hints.js';
import { ORDERS, RIDDLES, HIDDEN, KEEPERS, NEXT, TIPS, PIM } from '../src/data/hints.js';
import { SIGNS } from '../src/data/signs.js'; import { PEOPLE, HOLDS, HOLD_ORDER } from '../src/data/world.js'; import { FOLK, QUESTS, MYSTERIES } from '../src/data/folk.js'; import { CONCORDS, CARD } from '../src/data/cards.js';
import { REGIONS, CAVES, puzzleOf, area } from '../src/world/index.js';
import { TRIALS } from '../src/data/trials.js'; import { read, nearly } from '../src/game/signs.js'; import { fresh, exportCode, importCode } from '../src/game/save.js'; import * as P from '../src/game/progress.js';

const nine = HOLD_ORDER.filter(h => h !== 'unwritten');
/** A save that has come across everything and finished none of it. */
const stuck = () => { const s = fresh(); s.beat.pim = 1; s.met.push(...Object.keys(PEOPLE)); s.visited = [...nine]; for (const c of Object.keys(SIGNS)) read(s, c); for (const c of Object.keys(CAVES)) s.world.flags['cave:' + c] = 1; for (const q of Object.keys(QUESTS)) s.world.quests[q] = 'on'; for (const m of Object.values(MYSTERIES)) s.world.clues.push(m.clues[0]); return s; };
const every = s => [H.nextHint(s), ...nine.flatMap(h => H.holdHints(s, h)), ...H.pairHints(s)];
const whole = h => { assert.ok(h.id && h.name && h.pic?.length === 2, h.id); assert.equal(h.says.length, 3, h.id); for (const t of h.says) { assert.ok(t.length > 8 && !/[{}]|undefined|NaN|null|\[object/.test(t), `${h.id}: ${t}`); assert.match(t, /[.?!”]$/, `${h.id}: ${t}`); } assert.equal(new Set(h.says).size, 3, h.id + ' says something new each time'); assert.ok(!/undefined|NaN/.test(h.now), h.id + h.now); if (h.at) { assert.ok(REGIONS[h.at.hold], h.id); assert.ok(h.at.x >= 0 && h.at.x < 44 && h.at.y >= 0 && h.at.y < 32, h.id); } };

test('three steps for every puzzle, riddle, sign, Keeper and hidden person, and for whatever comes next', () => {
  for (const h of nine) assert.ok(KEEPERS[HOLDS[h].keeper] && ORDERS[REGIONS[h].puzzle.id].says.length === 2, h); for (const h of nine) if (HOLDS[h].site) assert.equal(RIDDLES[HOLDS[h].site.id].length, 3, h); for (const [c, x] of Object.entries(SIGNS)) assert.ok(x.hint && x.more && x.tell, c);
  for (const [id, x] of Object.entries(HIDDEN)) assert.ok(PEOPLE[id] && x.says.length === 3, id); for (const [k, l] of Object.entries(NEXT)) assert.equal(l.length, 3, k); for (const l of Object.values(TIPS)) for (const [t, x] of l) assert.ok(t && x); assert.ok(PIM.length > 1);
  const all = every(stuck()); all.forEach(whole); assert.equal(new Set(all.map(h => h.id)).size, all.length, 'no two share a name to be asked by'); assert.ok(all.length > 60);
});
test('the last step gives the real answer, and the first two do not', () => {
  const s = stuck(); for (const h of nine) { const p = REGIONS[h].puzzle, x = H.holdHints(s, h).find(q => q.id === 'seq:' + p.id), names = p.order.map(i => p.names[i]); assert.equal(x.says[2].toLowerCase(), names.join(', ').toLowerCase() + '.', h); assert.ok(!names.every(n => x.says[0].toLowerCase().includes(n.toLowerCase())), h); }
  for (const c of Object.keys(SIGNS)) { const x = H.holdHints(s, SIGNS[c].hold).find(q => q.id === 'sign:' + c); assert.ok(!/\d/.test(x.says[0] + x.says[1]), c + ' keeps its number back'); assert.equal(x.says[0], SIGNS[c].hint); assert.ok(x.counts === 3 || /there now/.test(x.now), c + ' does not count aloud before it has told you what'); }
  for (const [k, c] of Object.entries(CONCORDS)) { const t = fresh(); t.turned = ['lanternquay']; t.owned.push(...c.pair.slice(0, 1)); const x = H.pairHints(t).find(q => q.id === 'pair:' + k); if (!x) continue; const other = CARD[t.owned.includes(c.pair[1]) && !t.owned.includes(c.pair[0]) ? c.pair[0] : c.pair[1]].name; assert.ok(x.says[2].includes(other), k); assert.ok(!x.says[1].includes(other), k); }
});
test('nobody is told about a place, a person or a sign they have not come across', () => {
  const s = fresh(); assert.deepEqual(H.stuckIn(s, 'lanternquay').filter(h => h !== 'lanternquay'), []); assert.ok(!H.holdHints(s, 'rootholm').length); assert.ok(!H.holdHints(s, 'lanternquay').some(h => /^(sign|who|myst|errand|keeper|pair):/.test(h.id))); assert.equal(H.pairHints(s).length, 0, 'not before there is such a thing');
  s.visited.push('ossuary'); assert.ok(!H.holdHints(s, 'ossuary').some(h => h.id.startsWith('sign:'))); read(s, 'key'); const k = H.holdHints(s, 'ossuary').find(h => h.id === 'sign:key'); assert.ok(k); const o = area('ossuary').objs.find(q => q.k === 'trace' && q.card === 'key'); assert.deepEqual([k.at.x, k.at.y], [o.x, o.y]);
});
test('what is finished with goes away', () => {
  const s = stuck(), gone = id => assert.ok(!every(s).some(h => h.id === id), id); s.world.flags['seq:lq'] = 1; gone('seq:lq'); s.owned.push('key'); gone('sign:key'); s.sites.lamp = 1; gone('site:lamp'); s.turned.push('lanternquay'); gone('keeper:lanternquay'); s.beat.smuggler = 1; gone('who:smuggler');
  const up = H.holdHints(s, 'lanternquay').find(h => h.id.startsWith('guard:')); assert.ok(up?.id.endsWith(':up'), 'the Guardian is awake now, and there is something else to say'); s.world.quests.lq_catch = 'done'; gone('errand:lq_catch');
});
test('how close you are is counted, and it is counted right', () => {
  const s = fresh(); read(s, 'key'); assert.match(nearly(s, 'key'), /^3 more matches/); s.tally.played += 2; assert.match(nearly(s, 'key'), /^1 more match to go/); s.tally.played++; assert.match(nearly(s, 'key'), /there now/); s.owned.push('key'); assert.equal(nearly(s, 'key'), '');
  for (const c of Object.keys(SIGNS)) { const t = fresh(); assert.ok(!/undefined|NaN/.test(nearly(t, c)), c); }
});
test('whatever comes next is always one of the nine things, all the way to the end', () => {
  const s = fresh(), seen = new Set(), step = () => { const h = H.nextHint(s); whole(h); seen.add(h.id.split(':')[1]); }; step(); s.beat.pim = 1; s.met.push('pim'); step();
  for (const h of nine) { s.visited.includes(h) || s.visited.push(h); for (const p of Object.keys(PEOPLE).filter(p => P.holdOf(p) === h && p !== HOLDS[h].keeper)) { s.beat[p] = 1; step(); } s.beat[HOLDS[h].keeper] = 1; s.turned.push(h); step(); }
  for (const k of ['ansel1', 'ansel2', 'ansel3', 'ansel4']) { s.beat[k] = 1; step(); } s.gate = true; step(); s.beat.redactor = 1; step(); s.ending = 'keep'; step(); for (const k of ['pim', 'wins', 'ready', 'table', 'dealer', 'home']) assert.ok(seen.has(k), `${k} of ${[...seen]}`);
});
test('what has been asked for is kept with the save, and goes no further than three', () => {
  const s = stuck(), id = 'seq:rh'; assert.equal(H.asked(s, 'sign:key'), 1, 'a sign has said its first line'); assert.equal(H.asked(s, id), 0); assert.equal(H.askedAny(s), false); for (let i = 0; i < 5; i++) H.ask(s, id); assert.equal(H.asked(s, id), 3); const t = importCode(exportCode(s)); assert.equal(H.asked(t, id), 3); assert.equal(t.shards, s.shards, 'asking is free');
});
test('everybody and everything a hint sends you to is somewhere', () => { for (const id of [...Object.keys(FOLK), ...Object.values(HOLDS).filter(h => h.keeper).map(h => h.keeper)]) assert.ok(H.whereIs(id), id); for (const h of nine) assert.ok(H.whereIs('seq:' + REGIONS[h].puzzle.id) && (!TRIALS[h] || H.whereIs('guard:' + h)) && puzzleOf(REGIONS[h].puzzle.id), h); });
test('no nudge only says over again what the line above it says', () => {
  const words = x => new Set(x.toLowerCase().replace(/[^a-z ]/g, ' ').split(/\s+/).filter(w => w.length > 4)), s = fresh(), same = [], look = () => { const h = H.nextHint(s), a = words(h.name), b = [...words(h.says[0])]; if (b.length && b.filter(w => a.has(w)).length / b.length > 0.34) same.push(`${h.name} / ${h.says[0]}`); };
  look(); s.beat.pim = 1; s.met.push('pim'); look(); for (const k of Object.keys(PEOPLE).filter(k => HOLDS.lanternquay.people.includes(k) && !PEOPLE[k].keeper)) s.beat[k] = 1; s.beat.pim = 3; look(); assert.deepEqual(same, []);
});
