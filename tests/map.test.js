import test from 'node:test';
import assert from 'node:assert/strict';
import * as WD from '../src/world/index.js';
import { fresh, migrate } from '../src/game/save.js';
import { HOLDS, PEOPLE } from '../src/data/world.js';
import { FOLK, QUESTS, MYSTERIES, PLAYERS, CRESTS } from '../src/data/folk.js';
import { CARD } from '../src/data/cards.js';
import { validateHand } from '../src/engine/rules.js';
import * as J from '../src/game/journal.js';
import * as P from '../src/game/progress.js';

/** A save in which everything that can appear has appeared, so every object must be reachable. */
export function grown(open) { const s = fresh(); s.turned = open; for (const p of Object.keys(PEOPLE)) if (p !== 'x') s.beat[p] = 1; s.paths.acorn = 'blightsquire'; s.gate = open.length >= 8; s.ending = 'write'; for (const r of Object.values(WD.REGIONS)) if (r.puzzle) s.world.flags['seq:' + r.puzzle.id] = 1; return s; }
const regions = Object.keys(WD.REGIONS), all = Object.keys(HOLDS).filter(h => h !== 'unwritten');
const flood = (s, map, from) => { const seen = new Set([from.join()]), q = [from]; for (const [x, y] of q) for (const [X, Y] of WD.steps(s, map, x, y)) if (!seen.has(`${X},${Y}`)) { seen.add(`${X},${Y}`); q.push([X, Y]); } return seen; };
const beside = (seen, x, y) => [[0, 1], [1, 0], [0, -1], [-1, 0]].some(([a, b]) => seen.has([x + a, y + b].join()));

test('the player starts on dry land', () => { const s = fresh(); assert.ok(WD.walkable(s, 'over', s.world.x, s.world.y)); });
for (const id of regions) test(`${id}: everything in it can be walked to`, () => {
  const s = grown(all), [ox, oy] = WD.origin(id), start = WD.arrival(id); assert.ok(WD.walkable(s, 'over', ...start), 'arrival tile is free'); const seen = flood(s, 'over', start);
  for (const o of WD.area(id).objs) { if (o.k === 'land') continue; for (const [x, y] of o.spots || [[o.x, o.y]]) { const ok = o.k === 'house' ? seen.has(WD.doorOf(o).map((v, i) => v + [ox, oy][i]).join()) : o.k === 'cave' ? seen.has([ox + x, oy + y].join()) : Array.from({ length: WD.size(o)[0] * WD.size(o)[1] }, (_, n) => n).some(n => beside(seen, ox + x + n % WD.size(o)[0], oy + y + Math.floor(n / WD.size(o)[0]))); assert.ok(ok, `${o.k} ${o.id || o.name || o.to || o.i || o.text?.slice(0, 20) || ''} at ${x},${y}`); if (['npc', 'folk', 'sign', 'chest', 'wild', 'node', 'lore', 'site'].includes(o.k)) { const t = WD.tileAt('over', ox + x, oy + y); assert.ok(![2, 3, 6].includes(t), `${o.k} ${o.id || ''} stands on open ground, not tile ${t}`); } } }
  for (const o of WD.area(id).objs) if (o.k === 'house') { const [x, y] = WD.doorOf(o); assert.ok(!WD.area(id).objs.some(q => ['npc', 'folk'].includes(q.k) && q.x === x && q.y === y + 1), `nobody stands in front of ${o.name}`); }
  const footprint = new Map(); for (const o of WD.area(id).objs) { const [w, h] = WD.size(o); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = `${o.x + i},${o.y + j}`; assert.ok(!footprint.has(k), `${o.k} ${o.id || o.name} overlaps ${footprint.get(k)} at ${k}`); footprint.set(k, o.k + ' ' + (o.id || o.name || '')); } }
});
for (const [c, v] of Object.entries(WD.CAVES)) test(`${c}: everything inside can be walked to`, () => { const s = grown(all), a = WD.area(c), out = a.objs.find(o => o.to === 'out'), seen = flood(s, c, [out.x, out.y - 1]); assert.ok(seen.size > 20, v.name); for (const o of a.objs) assert.ok(o.k === 'cave' ? beside(seen, o.x, o.y) : beside(seen, o.x, o.y), `${o.k} ${o.id || ''}`); });
test('closed regions cannot be entered and open ones connect on foot', () => {
  const s = fresh(), seen = flood(s, 'over', [s.world.x, s.world.y]); for (const k of seen) { const [x, y] = k.split(',').map(Number); assert.equal(WD.regionAt(x, y), 'lanternquay'); }
  const g = flood(grown(all), 'over', WD.arrival('lanternquay')); for (const id of regions) assert.ok(g.has(WD.arrival(id).join()), id + ' is reachable on foot');
});
test('everyone placed exists, everyone who exists is placed, every hand is legal', () => {
  const placed = [...regions.flatMap(r => WD.area(r).objs), ...Object.keys(WD.CAVES).flatMap(c => WD.area(c).objs)], ids = placed.filter(o => o.k === 'npc').map(o => o.id);
  for (const i of ids) assert.ok(PEOPLE[i], i); assert.equal(new Set(ids).size, ids.length, 'nobody is in two places'); for (const r of regions) if (r !== 'unwritten') for (const p of HOLDS[r].people) assert.ok(ids.includes(p), `${p} is somewhere`);
  for (const o of placed) { if (o.k === 'folk') assert.ok(FOLK[o.id], o.id); if (o.give?.card) assert.ok(CARD[o.give.card], o.give.card); if (o.k === 'wild') assert.ok(CARD[o.card]); if (o.k === 'cave') assert.ok(o.to === 'out' || WD.CAVES[o.to], o.to); if (o.k === 'node') { assert.ok(WD.puzzleOf(o.set).names[o.i]); } if (o.k === 'gate') assert.ok(WD.puzzleOf(o.flag.slice(4)), o.flag); }
  for (const [id, p] of Object.entries(PLAYERS)) { assert.ok(p.hold in HOLDS); for (const h of p.hands) assert.deepEqual(validateHand(h), [], id); for (const k of ['intro', 'again', 'lose', 'win']) assert.ok(p[k], `${id} ${k}`); }
  const chests = placed.filter(o => o.k === 'chest').map(o => o.id); assert.equal(new Set(chests).size, chests.length);
});
test('every errand, trade, puzzle and mystery refers to things that exist', () => {
  const lore = new Set([...regions.flatMap(r => WD.area(r).objs), ...Object.keys(WD.CAVES).flatMap(c => WD.area(c).objs)].filter(o => o.k === 'lore').map(o => o.id).concat(Object.values(FOLK).map(f => f.clue).filter(Boolean)));
  for (const [id, m] of Object.entries(MYSTERIES)) { for (const c of m.clues) assert.ok(lore.has(c), `${id}: ${c}`); assert.ok(!m.give.card || CARD[m.give.card], id); } for (const [id, q] of Object.entries(QUESTS)) { assert.ok(q.auto || Object.values(FOLK).some(f => f.quest === id), id); if (q.give.card) assert.ok(CARD[q.give.card], id); if (q.need?.card) assert.ok(CARD[q.need.card]); if (q.need?.beat) assert.ok(PEOPLE[q.need.beat]); }
  for (const f of Object.values(FOLK)) { assert.ok(f.say.at(-1).text && !f.say.at(-1).when, f.name); if (f.trade) assert.ok(CARD[f.trade.give] && CARD[f.trade.get]); } for (const r of Object.values(WD.REGIONS)) if (r.puzzle) assert.deepEqual([...r.puzzle.order].sort(), r.puzzle.names.map((_, i) => i)); assert.equal(Object.keys(CRESTS).length, 8);
});
test('a champion waits until you are known; an old save keeps its progress', () => {
  const s = fresh(); assert.ok(!P.keeperReady(s, 'lanternquay')); for (const p of ['pim', 'hesper', 'dorrit']) s.beat[p] = 1; assert.ok(P.keeperReady(s, 'lanternquay')); assert.deepEqual(J.autoQuests(s).map(q => q.id), ['lq_road']);
  const old = fresh(); delete old.world; delete old.letters; old.v = 1; old.turned = ['lanternquay', 'rootholm']; old.beat = { corvane: 1 }; const m = migrate(JSON.parse(JSON.stringify(old))); assert.deepEqual(m.turned, old.turned); assert.ok(m.world.flags); assert.ok(P.keeperReady(m, 'lanternquay')); assert.ok(J.journal(m).regions.length === 8);
});
test('trading gives up the card everywhere and refuses what you cannot afford', () => { const s = fresh(); s.hands[0].cards = ['crab', 'wickmoth', 'tollgull', 'mosshog', 'kitefox']; assert.ok(P.trade(s, { give: 'crab', get: 'beetle' })); assert.ok(!s.owned.includes('crab') && s.owned.includes('beetle') && !s.hands[0].cards.includes('crab')); assert.ok(!P.trade(s, { give: 'crab', get: 'eel' })); });
test('every card in the game can be obtained somewhere', async () => {
  const { CARDS, EVOLUTIONS } = await import('../src/data/cards.js'), { START_CARDS, SPOILS_BLOCK } = await import('../src/data/world.js');
  const got = new Set([...START_CARDS, 'ninth', 'dealer', ...Object.values(EVOLUTIONS).flatMap(e => e.into)]), add = c => c && got.add(c);
  const { RECIPES, GIFTS, LAST_GIFT } = await import('../src/data/growth.js'); Object.keys(RECIPES).forEach(add); Object.values(GIFTS).forEach(g => add(g.card)); add(LAST_GIFT.card);
  for (const h of Object.values(HOLDS)) { h.shop?.stock.forEach(add); add(h.feat?.card); add(h.gauntlet?.card); add(h.site?.card); h.site?.choices?.forEach(c => add(c.card)); } for (const p of Object.values(PEOPLE)) for (const c of p.hands.flat()) if (!SPOILS_BLOCK.has(c)) add(c);
  for (const r of Object.values(WD.REGIONS)) { add(r.puzzle?.give.card); for (const a of [r, ...Object.values(r.caves || {})]) for (const o of a.spec.objs) { add(o.give?.card); if (o.k === 'wild') add(o.card); } } for (const q of [...Object.values(QUESTS), ...Object.values(MYSTERIES)]) add(q.give.card); for (const f of Object.values(FOLK)) add(f.trade?.get);
  assert.deepEqual(CARDS.map(c => c.id).filter(c => !got.has(c)), []);
});
test('past the edge of the world is the edge of the chart, and the sea does not run over it', async () => {
  const { groundTile, off, CP, PAD } = await import('../src/ui/world/tiles.js'); assert.ok(off(-1, 5) && off(5, -1) && off(WD.W * 3, 5) && off(5, WD.H * 3)); assert.ok(!off(0, 0) && !off(WD.W * 3 - 1, WD.H * 3 - 1));
  const [, oy] = WD.origin('lanternquay'), j = Math.floor((oy + 24) / 8), own = f => p => { let n = 0; for (let y = PAD; y < PAD + CP; y++) for (let x = PAD; x < PAD + CP; x++) n += f(p.a(x, y)); return n / (CP * CP); }, wet = own(a => a >= 60 && a <= 164); assert.equal(wet(groundTile('over', -1, j, true)), 0, 'dry past the edge'); assert.ok(wet(groundTile('over', 0, j, true)) > 0.3, 'and the harbour inside it is wet');
  // The water knows how far it is from the shore, smoothly, and a square agrees with the next one where they meet, so that no seam shows.
  const A = groundTile('over', 0, j, true), B = groundTile('over', 1, j, true); let met = 0; for (let y = PAD; y < PAD + CP; y++) for (let d = -PAD; d < PAD; d++) { const u = A.a(PAD + CP + d, y), v = B.a(PAD + d, y); assert.ok((u < 178) === (v < 178) && (u >= 178 || Math.abs(u - v) <= 14), `row ${y}, ${d}: ${u} and ${v}`); met += u < 178; } assert.ok(met > 100); assert.ok(own(a => a === 230)(A) > 0.02, 'and the jetties are marked as decks');
});
test('a save that stood where the sea or a guardian lies now is put ashore, with a way on from there', () => {
  let wet = 0; for (const [id, r] of Object.entries(WD.REGIONS)) { const sp = r.spec || {}, hills = (sp.later || []).filter(o => o.k === 'hill').map(o => [o.x, o.y, o.w, o.h]); for (const [X, Y, w, h] of [...(sp.flood || []), ...hills]) for (let x = X; x < X + w; x++) for (let y = Y; y < Y + h; y++) {
    const s = fresh(), [ox, oy] = WD.origin(id); s.turned = Object.keys(WD.REGIONS).filter(k => k !== 'unwritten'); s.visited = Object.keys(WD.REGIONS); Object.assign(s.world, { map: 'over', x: ox + x, y: oy + y }); if (WD.walkable(s, 'over', ox + x, oy + y)) { assert.equal(WD.ashore(s), false); assert.deepEqual([s.world.x, s.world.y], [ox + x, oy + y]); continue; }
    wet++; assert.ok(WD.ashore(s)); assert.ok(WD.walkable(s, 'over', s.world.x, s.world.y)); assert.ok(WD.path(s, 'over', [s.world.x, s.world.y], WD.arrival(id)), `${id} ${x},${y}`); assert.ok(Math.hypot(s.world.x - ox - x, s.world.y - oy - y) <= 9, 'not far');
  } }
  assert.ok(wet > 100, String(wet)); const s = fresh(), was = { ...s.world }; WD.ashore(s); assert.deepEqual(s.world, was);
});
